"""어둠 퇴마록 배경음 악기(numpy 합성). 씨앗 고정: 같은 코드면 같은 소리."""
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
SR=44100
f=lambda m:440*2**((m-69)/12)
N=dict(c=0,d=2,e=4,f=5,g=7,a=9,b=11)
def m(s):
    """'a4' 'eb3' 'f#5' → midi"""
    k=N[s[0]];i=1
    while s[i] in '#b':k+=1 if s[i]=='#' else -1;i+=1
    return 12*(int(s[i:])+1)+k
class Song:
    def __init__(s,sec,seed=1):
        s.n=int(SR*sec);s.dry=np.zeros((2,s.n));s.wet=np.zeros((2,s.n));s.r=np.random.default_rng(seed);s.ks={}
    def put(s,t,x,v=1,pan=0,wet=.35):
        i=int(t*SR)
        if i>=s.n or i<0:return
        x=x[:s.n-i];L=np.cos((pan+1)*np.pi/4);R=np.sin((pan+1)*np.pi/4)
        for c,g in((0,L),(1,R)):s.dry[c,i:i+len(x)]+=x*v*g*(1-wet*.5);s.wet[c,i:i+len(x)]+=x*v*g*wet
    def T(s,d):return np.arange(int(SR*d))/SR
    def env(s,n,a,r,curve=1):
        e=np.ones(n);a=max(1,int(a*SR));r=max(1,int(r*SR));a=min(a,n);r=min(r,n);e[:a]*=np.linspace(0,1,a);e[-r:]*=np.linspace(1,0,r)**curve;return e
    def lp(s,x,fc,o=2,k='low'):return sosfilt(butter(o,min(fc,SR*.45),k,fs=SR,output='sos'),x)
    # 하프시코드·류트: 줄 튕김
    def harp(s,t,p,d=1.6,v=.3,pan=0,br=.5,wet=.35):
        k=(p,round(d,2),br)
        if k not in s.ks:
            F=f(p);n=int(SR*d);D=int(round(SR/F));b=s.r.uniform(-1,1,D);b-=b.mean();b=s.lp(np.tile(b,3),1200+9000*br)[D:2*D];
            # 고리를 한 바퀴씩 낮은 통과로 돌린다
            out=np.empty((int(n*1.06)//D+2)*D);cur=b;g=.996-max(0,p-60)*.0009
            for i in range(int(n*1.06)//D+2):
                out[i*D:(i+1)*D]=cur;cur=g*(.5+.5*br*.6)*cur+g*(.5-.5*br*.6)*np.roll(cur,1)
            rt=F*(D+.5-.3*br)/SR;out=np.interp(np.arange(n)*rt,np.arange(len(out)),out);x=out*s.env(n,.001,min(.15,d/2));s.ks[k]=x/max(1e-6,abs(x).max())
        s.put(t,s.ks[k],v,pan,wet)
    # 오르골·첼레스타
    def box(s,t,p,d=2.2,v=.2,pan=0,wet=.5):
        T=s.T(d);F=f(p);x=np.sin(2*np.pi*F*T)*np.exp(-T*2.6)+.35*np.sin(2*np.pi*F*3.01*T)*np.exp(-T*6)+.18*np.sin(2*np.pi*F*5.43*T)*np.exp(-T*11);x*=s.env(len(T),.002,.05);s.put(t,x,v,pan,wet)
    # 종
    def bell(s,t,p,d=6,v=.25,pan=0,wet=.6):
        T=s.T(d);F=f(p);x=sum(a*np.sin(2*np.pi*F*r*T+i)*np.exp(-T*q) for i,(r,a,q) in enumerate(((.5,.7,.5),(1,1,.8),(1.19,.6,1.1),(1.5,.4,1.5),(2,.5,1.7),(2.74,.3,2.6),(3.76,.18,4),(5.4,.1,6))));x*=s.env(len(T),.003,.4);s.put(t,x*.4,v,pan,wet)
    # 파이프 오르간
    def organ(s,t,ps,d,v=.12,pan=0,full=0,wet=.5):
        T=s.T(d+.12);x=0
        for p in ps:
            F=f(p)
            for r,a in((.5,.5+.3*full),(1,1),(2,.55),(3,.18+.25*full),(4,.3),(6,.08+.18*full),(8,.12+.12*full)):
                if F*r<14000:x=x+a*np.sin(2*np.pi*F*r*(1+.0006*np.sin(r*3.1))*T+r*p)
        x=x*s.env(len(T),.05,.14)*(1+.03*np.sin(2*np.pi*5.4*T));s.put(t,x*.25,v,pan,wet)
    # 현악 합주
    def strings(s,t,ps,d,v=.12,pan=0,a=.35,rel=.5,fc=2200,trem=0,wet=.5):
        T=s.T(d+rel);out=np.zeros((2,len(T)))
        for p in np.atleast_1d(ps):
            F=f(p)
            for i in range(4):
                det=1+(i-1.5)*.0032+.0011*np.sin(2*np.pi*(4.6+i*.35)*T+i*2+p);ph=np.cumsum(F*det)/SR+s.r.random();x=2*(ph%1)-1;out[i%2]+=x
        e=s.env(len(T),a,rel)
        if trem:e=e*(.55+.45*np.abs(np.sin(np.pi*trem*T)))
        for c in(0,1):s.put(t,s.lp(out[c]*e,fc)*.22,v,pan+(c*2-1)*.45,wet)
    # 짧게 끊는 현
    def stac(s,t,ps,d=.18,v=.2,pan=0,fc=3200):s.strings(t,ps,d,v,pan,.008,.09,fc,0,.25)
    # 합창 '아'
    def choir(s,t,ps,d,v=.1,pan=0,a=.5,wet=.65):
        T=s.T(d+.7);x=np.zeros(len(T))
        for p in ps:
            F=f(p)
            for i in range(3):
                ph=np.cumsum(F*(1+(i-1)*.004+.004*np.sin(2*np.pi*(5+.3*i)*T+i+p)))/SR+s.r.random();x+=2*(ph%1)-1
        y=0
        for fc,bw,g in((700,130,1),(1120,160,.55),(2600,260,.22)):y=y+g*sosfilt(butter(2,[fc-bw,fc+bw],'band',fs=SR,output='sos'),x)
        s.put(t,y*s.env(len(T),a,.7)*.5,v,pan,wet)
    # 독주 바이올린: 미끄러짐과 떨림
    def violin(s,t,p,d,v=.16,pan=.15,frm=None,wet=.45):
        T=s.T(d+.12);F=f(p)*np.ones(len(T))
        if frm is not None:k=np.clip(T/.09,0,1);F=f(frm+(p-frm)*(k*k*(3-2*k)))
        F=F*(1+.0065*np.sin(2*np.pi*5.7*T)*np.clip((T-.12)/.25,0,1));ph=np.cumsum(F)/SR;x=2*(ph%1)-1;x=s.lp(x,4200);x=x+.5*sosfilt(butter(2,[380,620],'band',fs=SR,output='sos'),x);s.put(t,x*s.env(len(T),.05,.12)*.4,v,pan,wet)
    # 나무 피리
    def flute(s,t,p,d,v=.14,pan=-.2,wet=.5):
        T=s.T(d+.1);F=f(p)*(1+.005*np.sin(2*np.pi*4.9*T)*np.clip(T/.4,0,1));ph=2*np.pi*np.cumsum(F)/SR;x=np.sin(ph)+.22*np.sin(2*ph)+.08*np.sin(3*ph);n=s.lp(s.r.normal(0,1,len(T)),f(p)*2.4)*.05;s.put(t,(x+n)*s.env(len(T),.07,.12),v,pan,wet)
    # 아코디언·손풍금
    def reed(s,t,ps,d,v=.09,pan=0,wet=.25):
        T=s.T(d+.05);x=0
        for p in np.atleast_1d(ps):
            for det in(.997,1.004):ph=f(p)*det*T;x=x+np.sign(np.sin(2*np.pi*ph))*.5+(2*(ph%1)-1)*.5
        s.put(t,s.lp(x*s.env(len(T),.03,.06),2600)*.3,v,pan,wet)
    # 낮은 현 뜯기
    def pizz(s,t,p,v=.35,pan=0,d=.8):
        T=s.T(d);F=f(p);x=(np.sin(2*np.pi*F*T)+.5*np.sin(4*np.pi*F*T)*np.exp(-T*8)+.2*np.sin(6*np.pi*F*T)*np.exp(-T*14))*np.exp(-T*5)*s.env(len(T),.004,.1);s.put(t,x,v,pan,.2)
    # 사냥 나팔
    def horn(s,t,p,d,v=.15,pan=0,wet=.5):
        T=s.T(d+.12);F=f(p)*(1+.012*np.exp(-T*22)*-1);ph=2*np.pi*np.cumsum(F)/SR;e=s.env(len(T),.045,.12);b=np.clip(T/.09,0,1)*(.75+.25*np.exp(-T*2));x=sum(np.sin(h*ph)*(1/h**.75)*b**(h*.35) for h in range(1,9));s.put(t,s.lp(x,2600)*e*.42,v,pan,wet)
    # 클라리넷: 홀수 배음
    def clar(s,t,p,d,v=.13,pan=0,wet=.4):
        T=s.T(d+.08);F=f(p)*(1+.003*np.sin(2*np.pi*5*T)*np.clip(T/.3,0,1));ph=2*np.pi*np.cumsum(F)/SR;x=sum(np.sin(h*ph)*a for h,a in((1,1),(2,.06),(3,.42),(5,.22),(7,.1),(9,.05)));s.put(t,x*s.env(len(T),.035,.08)*.55,v,pan,wet)
    # 뼈 실로폰
    def bone(s,t,p,v=.2,pan=0):
        T=s.T(.5);F=f(p);x=(np.sin(2*np.pi*F*T)*np.exp(-T*13)+.45*np.sin(2*np.pi*F*3*T)*np.exp(-T*24)+.2*np.sin(2*np.pi*F*6.2*T)*np.exp(-T*45))*s.env(len(T),.001,.05);s.put(t,x,v,pan,.4);s.tick(t,1,v*.25,pan)
    def bass(s,t,p,d,v=.25):
        T=s.T(d);F=f(p);x=np.tanh(1.6*(np.sin(2*np.pi*F*T)+.4*np.sin(4*np.pi*F*T)+.2*np.sin(6*np.pi*F*T)))*s.env(len(T),.02,.1);s.put(t,x,v,0,.12)
    # 타악기
    def timp(s,t,p=38,v=.5,d=1.3):
        T=s.T(d);F=f(p);x=np.sin(2*np.pi*np.cumsum(F*(1+.12*np.exp(-T*30)))/SR)*np.exp(-T*3.6)+.4*np.sin(2*np.pi*F*1.5*T)*np.exp(-T*6);x+=s.lp(s.r.normal(0,1,len(T)),900)*np.exp(-T*50)*.8;s.put(t,x*s.env(len(T),.001,.1),v,0,.4)
    def drum(s,t,v=.5):
        T=s.T(.4);x=np.sin(2*np.pi*np.cumsum(48+70*np.exp(-T*28))/SR)*np.exp(-T*9)+s.lp(s.r.normal(0,1,len(T)),1400)*np.exp(-T*70)*.5;s.put(t,x,v,0,.15)
    def snare(s,t,v=.2,d=.16):
        T=s.T(d);x=s.lp(s.r.normal(0,1,len(T)),1200,2,'high')*np.exp(-T*26)+np.sin(2*np.pi*190*T)*np.exp(-T*30)*.5;s.put(t,x*.5,v,.1,.3)
    def tick(s,t,hi=1,v=.12,pan=0):
        T=s.T(.05);x=sosfilt(butter(2,[2200+900*hi,3800+1400*hi],'band',fs=SR,output='sos'),s.r.normal(0,1,len(T)))*np.exp(-T*130);s.put(t,x*3,v,pan,.35)
    def anvil(s,t,v=.15,pan=0):
        T=s.T(.7);x=sum(a*np.sin(2*np.pi*q*T) for q,a in((1240,1),(2093,.6),(3170,.5),(4711,.3)))*np.exp(-T*9);s.put(t,x*.4,v,pan,.45)
    def cym(s,t,d=1.6,v=.12,rise=0):
        T=s.T(d);x=s.lp(s.r.normal(0,1,len(T)),4500,2,'high');e=(T/d)**2.4 if rise else np.exp(-T*2.6);s.put(t,x*e*s.env(len(T),.002,.04)*.5,v,-.1,.4)
    def noise(s,t,d,lo,hi,v=.05,lfo=.1,pan=0,ph=0):
        T=s.T(d);x=sosfilt(butter(2,[lo,hi],'band',fs=SR,output='sos'),s.r.normal(0,1,len(T)))*(.55+.45*np.sin(2*np.pi*lfo*T+ph));s.put(t,x*s.env(len(T),.8,.8),v,pan,.3)
    def out(s,room=2.6,dark=3800):
        n=int(SR*room);r=np.random.default_rng(9);o=[]
        for c in(0,1):
            h=s.lp(r.normal(0,1,n)*np.exp(-np.arange(n)/SR*(6.2/room)),dark);h/=np.sqrt((h**2).sum());o.append(s.dry[c]+fftconvolve(s.wet[c],h)[:s.n]*.9)
        x=np.array(o);x=np.array([s.lp(c,28,2,'high') for c in x]);return x
def eq(x):
    # 휴대폰 스피커에서도 가락이 들리게: 낮은 소리를 덜고 가운데와 높은 소리를 올린다
    n=x.shape[1];X=np.fft.rfft(x,axis=1);fr=np.fft.rfftfreq(n,1/SR);g=np.interp(np.log2(np.maximum(fr,1)),np.log2([1,60,120,220,450,1200,3000,6000,12000,22050]),[.2,.34,.42,.62,1,1.45,1.8,1.4,.95,.7]);return np.fft.irfft(X*g,n,axis=1)
def level(x,db=-18):
    x=eq(x)
    x=x*10**((db-20*np.log10(np.sqrt((x**2).mean())+1e-12))/20);return np.tanh(x*1.05)/1.05 if abs(x).max()>.95 else x
