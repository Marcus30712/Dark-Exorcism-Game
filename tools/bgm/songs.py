"""곡마다: def 이름(S, B) — S=Song, B=마디 길이(초). 반복용으로 앞뒤가 이어지게 마디 단위로만 쓴다."""
from synth import *
def ch(root,kind='m'):
    r=m(root);return {'m':[r,r+3,r+7],'M':[r,r+4,r+7],'d':[r,r+3,r+6],'7':[r,r+4,r+7,r+10],'d7':[r,r+3,r+6,r+9],'m6':[r,r+3,r+7,r+8]}[kind]
def mel(S,fn,t0,b,seq,**k):
    """seq = 'a4:2 b4:1 -:1 …' 박 단위"""
    t=t0
    for q in seq.split():
        n,d=q.split(':');d=float(d)
        if n!='-':fn(t,m(n),d*b,**k)
        t+=d*b
    return t
# ── 시작 화면: 오르골 자장가가 낡은 저택에 울린다. d단조 3/4, 느리게 ──
def title(S,b,bars,t0):
    P=[('d3','m'),('d3','m'),('bb2','M'),('a2','7'),('d3','m'),('g2','m'),('a2','7'),('d3','m'),('f2','M'),('c3','M'),('bb2','M'),('f2','M'),('g2','m'),('d3','m'),('a2','7'),('a2','7')]
    M=['a5:2 f5:1','e5:1 f5:1 d5:1','d5:2 f5:1','e5:3','a5:2 f5:1','g5:1 bb5:1 a5:1','g5:1 e5:1 c#5:1','d5:3','c6:2 a5:1','g5:1 a5:1 bb5:1','d6:2 bb5:1','a5:3','bb5:1 a5:1 g5:1','f5:2 d5:1','e5:1 f5:1 e5:1','c#5:2 a4:1']
    for i in range(bars):
        t=t0+i*3*b;r,k=P[i%16];c=ch(r,k);S.pizz(t,c[0],.3)
        for j,q in enumerate((1,2)):S.harp(t+q*b,c[j+1]+12,1.4,.09,-.3,.25);S.harp(t+q*b,c[0]+12,1.4,.06,-.3,.25)
        S.strings(t,[x+12 for x in c[:3]],3*b,.05,0,.7,.7,1300)
        if i%32<16 or 1:mel(S,lambda t,p,d:S.box(t,p,2.4,.17,.15),t,b,M[i%16])
        if i%32>=16:mel(S,lambda t,p,d:S.violin(t,p-12,d*.96,.055,.25),t,b,M[i%16])
        if i%8==0:S.bell(t,m('d3'),7,.10,-.4)
# ── 1막 안개 낀 런던 골목: 시계 초침, 살금살금 걷는 콘트라바스, 하프시코드. g단조 4/4 ──
L1=[('g2','m'),('g2','m'),('eb2','M'),('d2','7'),('g2','m'),('c2','m'),('a2','d'),('d2','7')]
A1=['g4:1 -:.5 bb4:.5 d5:1 c#5:.5 d5:.5','eb5:.5 d5:.5 bb4:1 g4:2','g4:1 -:.5 bb4:.5 eb5:1 d5:1','c5:.5 bb4:.5 a4:1 f#4:2','g4:.5 a4:.5 bb4:.5 c5:.5 d5:1 g5:1','f5:.5 eb5:.5 c5:1 eb5:2','eb5:.5 c5:.5 a4:1 c5:1 bb4:1','a4:1 f#4:1 d4:2']
def act1(S,b,bars,t0):
    for i in range(bars):
        t=t0+i*4*b;r,k=L1[i%8];c=ch(r,k)
        for q in range(8):S.tick(t+q*b/2,1-q%2,.05,.35 if q%2 else -.35)
        for q,p in((0,c[0]),(1,c[1]),(2,c[2]),(3,c[1])):S.pizz(t+q*b,p+(0 if q else 0),.34)
        for q in(1,3):[S.harp(t+q*b,x+24,.7,.055,.35,.7) for x in c[:3]]
        S.strings(t,[c[0]+24,c[1]+24],4*b,.035,0,.8,.8,1200)
        sec=(i//8)%3
        if sec!=1:mel(S,lambda t,p,d:S.harp(t,p+(12 if sec==2 else 0),1.2,.2,-.1,.8),t,b,A1[i%8])
        if sec>=1:mel(S,lambda t,p,d:S.violin(t,p,d*.95,.07,.2),t,b,A1[i%8])
        if i%8==0:S.bell(t,m('g2')+12,7,.1,-.5)
        if i%2:S.drum(t+3*b,.14)
def boss_kit(S,t,b,v=1,fill=0):
    for q in(0,1.5,2,3.5):S.drum(t+q*b,.5*v)
    for q in(1,3):S.snare(t+q*b,.24*v)
    for q in range(8):S.tick(t+q*b/2,1,.05*v)
    if fill:[S.timp(t+(3+j/4)*b,38+j*2 if j<2 else 43,.3*v,.6) for j in range(4)]
# ── 1막 보스 하이드 씨: 같은 가락을 두 배로 몰아친다 ──
def boss1(S,b,bars,t0):
    for i in range(bars):
        t=t0+i*4*b;r,k=L1[i%8];c=ch(r,k);boss_kit(S,t,b,1,i%4==3)
        for q in range(8):S.stac(t+q*b/2,[c[0]+12 if q%2==0 else c[(q//2)%3]+24],b*.3,.2,0);S.bass(t+q*b/2,c[0]-(0 if c[0]>36 else -0),b*.42,.16)
        if i%4==0:S.organ(t,[c[0],c[0]+12,c[1]+12,c[2]+12],4*b*.95,.13,0,1)
        else:S.organ(t,[x+12 for x in c[:3]],b*1.4,.09,0,1)
        sec=(i//8)%3
        mel(S,lambda t,p,d:S.violin(t,p+(12 if sec==1 else 0),d*.92,.13,.1),t,b,A1[i%8])
        if sec==2:mel(S,lambda t,p,d:S.organ(t,[p+12],d*.9,.1,0,1),t,b,A1[i%8])
        if sec==1:S.choir(t,[x+24 for x in c[:3]],4*b,.09)
        if i%8==0:S.cym(t,2,.16);S.bell(t,m('g2')+12,5,.14)
        if i%8==7:S.cym(t+2*b,2*b,.12,1)
# ── 4막 안개 낀 부두: 손풍금 뱃노래 6/8, 파도 ──
L4=[('e2','m'),('e2','m'),('d3','M'),('e2','m'),('g2','M'),('d3','M'),('b2','7'),('e2','m')]
A4=['e4:2 g4:1 b4:2 a4:1','g4:1 f#4:1 g4:1 e4:3','d5:2 a4:1 f#4:2 a4:1','b4:1 a4:1 f#4:1 e4:3','b4:2 d5:1 g5:2 f#5:1','e5:1 d5:1 b4:1 a4:3','b4:2 c5:1 b4:1 a4:1 f#4:1','e4:6']
def act4(S,b,bars,t0):
    S.noise(0,S.n/SR,250,1100,.10,.105,-.3);S.noise(0,S.n/SR,120,500,.10,.08,.3,2)
    for i in range(bars):
        t=t0+i*6*b;r,k=L4[i%8];c=ch(r,k);S.pizz(t,c[0]+(12 if c[0]<40 else 0),.4);S.pizz(t+3*b,c[2],.28)
        for q in(1,2,4,5):S.reed(t+q*b,[x+12 for x in c[:3]],b*.55,.045,-.25)
        sec=(i//8)%3
        if sec!=2:mel(S,lambda t,p,d:S.reed(t,[p+12],d*.95,.085,.1),t,b,A4[i%8])
        if sec>=1:mel(S,lambda t,p,d:S.violin(t,p+12,d*.96,.075,.35),t,b,A4[i%8])
        if sec==2:mel(S,lambda t,p,d:S.flute(t,p+24,d*.9,.06,-.3),t,b,A4[i%8])
        S.drum(t,.22);S.drum(t+3*b,.12)
        if i%8==0:S.bell(t,m('e3'),6,.13,.6)
        if i%8==4:S.strings(t,[m('e2'),m('b2')],12*b,.05,0,1.2,1.5,500)
# ── 10막 백작의 성: 오르간 토카타와 합창. c단조 ──
LX=[('c3','m'),('ab2','M'),('f2','m'),('g2','7'),('c3','m'),('eb3','M'),('d3','d7'),('g2','7')]
AX=['c5:1.5 b4:.25 c5:.25 g4:2','ab4:1 c5:1 eb5:2','f5:1 eb5:.5 d5:.5 c5:1 ab4:1','b4:1 d5:1 g5:2','g5:1.5 f5:.25 g5:.25 eb5:2','bb4:1 eb5:1 g5:2','f5:1 d5:1 ab4:1 f4:1','g4:2 b4:2']
def bossX(S,b,bars,t0):
    for i in range(bars):
        t=t0+i*4*b;r,k=LX[i%8];c=ch(r,k);boss_kit(S,t,b,1,i%4==3)
        ar=[c[0],c[1],c[2],c[0]+12,c[2],c[1],c[2],c[0]+12]*2
        for q in range(16):S.organ(t+q*b/4,[ar[q]+12],b*.22,.10,.2,1,.35)
        for q in range(8):S.bass(t+q*b/2,c[0]-12 if c[0]>42 else c[0],b*.4,.17);S.stac(t+q*b/2,[c[0]+12,c[2]+12],b*.26,.13,-.2)
        S.organ(t,[c[0]-12 if c[0]>45 else c[0]],4*b*.97,.14,0,1)
        sec=(i//8)%3
        S.choir(t,[x+24 for x in c[:3]],4*b,.10 if sec else .05)
        mel(S,lambda t,p,d:(S.violin(t,p+(12 if sec==2 else 0),d*.94,.12,.1),S.strings(t,[p],d*.9,.08,0,.05,.12,3000)),t,b,AX[i%8])
        if i%4==0:S.timp(t,m('c2'),.6);S.cym(t,2,.15)
        if i%8==0:S.bell(t,m('c3'),6,.2)
        if i%8==7:S.cym(t+2*b,2*b,.14,1)

# ── 2막 황무지: 바람, 류트, 외로운 나무 피리. a단조 ──
L2=[('a2','m'),('g2','M'),('f2','M'),('e2','7'),('a2','m'),('c3','M'),('d3','m'),('e2','7')]
A2=['a4:1.5 b4:.5 c5:1 e5:1','d5:2 b4:1 g4:1','c5:1.5 a4:.5 f4:1 a4:1','g#4:3 -:1','a4:1 c5:1 e5:1 a5:1','g5:1.5 e5:.5 c5:2','f5:1 e5:.5 d5:.5 a4:1 d5:1','b4:1 g#4:1 e4:2']
def act2(S,b,bars,t0):
    S.noise(0,S.n/SR,300,900,.10,.07,-.4);S.noise(0,S.n/SR,700,1900,.05,.11,.5,1.7)
    for i in range(bars):
        t=t0+i*4*b;r,k=L2[i%8];c=ch(r,k);sec=(i//8)%3
        for q,p in enumerate((c[0],c[2],c[0]+12,c[1]+12,c[2]+12,c[1]+12,c[0]+12,c[2])):S.harp(t+q*b/2,p,1.8,.14,-.3+.08*q,.35)
        S.strings(t,[c[0],c[2]],4*b,.05,0,1,1,900)
        if sec!=2:mel(S,lambda t,p,d:S.flute(t,p,d*.95,.15,.15),t,b,A2[i%8])
        if sec>=1:mel(S,lambda t,p,d:S.violin(t,p-(12 if sec==1 else 0),d*.96,.07 if sec==1 else .11,-.2),t,b,A2[i%8])
        if i%4==0:S.drum(t,.25);S.drum(t+2.5*b,.12)
        if i%8==6:S.bell(t,m('a3'),5,.07,.6)
# ── 3막 늑대 고갯길: 사냥 나팔과 말발굽. d단조 6/8 ──
L3=[('d3','m'),('d3','m'),('c3','M'),('d3','m'),('f2','M'),('c3','M'),('bb2','M'),('a2','7')]
A3=['d4:2 d4:1 a4:3','f4:2 e4:1 d4:3','e4:2 g4:1 c5:3','a4:2 f4:1 d4:3','c5:2 a4:1 f4:2 a4:1','g4:2 e4:1 c4:3','d5:2 bb4:1 f4:2 d4:1','c#4:2 e4:1 a4:3']
def act3(S,b,bars,t0):
    for i in range(bars):
        t=t0+i*6*b;r,k=L3[i%8];c=ch(r,k);sec=(i//8)%3
        for q,v in((0,.34),(2,.14),(3,.26),(5,.14)):S.drum(t+q*b,v);S.tick(t+q*b,0,.10,.2)
        for q in range(6):S.stac(t+q*b,[c[(0,2,1,0,2,1)[q]]+12],b*.45,.15 if q%3 else .22,-.2)
        S.pizz(t,c[0],.34);S.pizz(t+3*b,c[2]-12,.26)
        if sec!=1:mel(S,lambda t,p,d:S.horn(t,p,d*.93,.15,-.1),t,b,A3[i%8]);
        if sec==0 and i%8 in(3,):S.horn(t+3*b,m('a4'),2.6*b,.05,.7)
        if sec>=1:mel(S,lambda t,p,d:S.violin(t,p+12,d*.95,.09,.25),t,b,A3[i%8])
        S.strings(t,[x+12 for x in c[:3]],6*b,.045,0,.5,.5,1500)
# ── 5막 폐허 수도원: 무너진 오르간과 낮은 합창. e단조 ──
L5=[('e3','m'),('c3','M'),('a2','m'),('b2','7'),('e3','m'),('g2','M'),('f#2','d'),('b2','7')]
A5=['e5:2 g5:1 f#5:1','e5:2 c5:2','c5:1 b4:1 a4:2','b4:2 d#5:2','g5:2 b5:1 a5:1','g5:1 d5:1 b4:2','a5:1 f#5:1 c5:2','b4:3 -:1']
def act5(S,b,bars,t0):
    for i in range(bars):
        t=t0+i*4*b;r,k=L5[i%8];c=ch(r,k);sec=(i//8)%3
        S.organ(t,[c[0],c[1]+12,c[2]+12],4*b*.98,.11);S.choir(t,[c[0]+12,c[2]+12],4*b,.09 if sec else .05,0,.8)
        if sec!=1:mel(S,lambda t,p,d:S.organ(t,[p],d*.96,.15,.2),t,b,A5[i%8])
        if sec==1:mel(S,lambda t,p,d:S.choir(t,[p,p-12],d*.95,.17,-.1,.12),t,b,A5[i%8])
        if sec==2:mel(S,lambda t,p,d:S.violin(t,p,d*.96,.08,-.3),t,b,A5[i%8])
        for q in(1,2,3):S.pizz(t+q*b,c[q%3]+12,.13,.3)
        if i%4==0:S.bell(t,m('e3'),7,.17,-.5)
        if i%8==5:S.box(t+2.5*b,m('b6'),1.4,.04,.7)   # 물방울
# ── 6막 역병 마을: 절뚝이는 왈츠. f단조 3/4 ──
L6=[('f2','m'),('f2','m'),('c3','7'),('f2','m'),('db3','M'),('ab2','M'),('g2','d'),('c3','7')]
A6=['c5:1.5 db5:.5 c5:1','ab4:2 f4:1','g4:1.5 ab4:.5 bb4:1','ab4:3','f5:1.5 eb5:.5 db5:1','c5:2 ab4:1','bb4:1 db5:1 g4:1','e4:1 g4:1 c5:1']
def act6(S,b,bars,t0):
    for i in range(bars):
        t=t0+i*3*b;r,k=L6[i%8];c=ch(r,k);sec=(i//8)%3
        S.pizz(t,c[0],.4)
        for q in(1,1.92+(i%2)*.16):S.reed(t+q*b,[x+12 for x in c[:3]],b*.4,.06,-.3);S.tick(t+q*b,0,.06,.3)
        if i%4==3:S.drum(t+2.5*b,.2)
        if sec!=1:mel(S,lambda t,p,d:S.clar(t,p,d*.93,.13,.1),t,b,A6[i%8])
        if sec>=1:mel(S,lambda t,p,d:S.violin(t,p+(12 if sec==2 else 0),d*.95,.09,.3),t,b,A6[i%8])
        S.strings(t,[c[0]+12,c[1]+12],3*b,.04,0,.5,.5,1100)
        if i%16==0:S.bell(t,m('f3'),6,.1,.5)
# ── 7막 알프스 빙하: 유리 같은 첼레스타. b단조 ──
L7=[('b2','m'),('g2','M'),('d3','M'),('a2','M'),('b2','m'),('e3','m'),('g2','M'),('f#2','7')]
A7=['f#5:1 d5:1 b5:2','b5:1 a5:.5 g5:.5 d5:2','f#5:1 a5:1 d6:2','c#6:1 e5:1 a5:2','b5:1 d6:1 f#6:2','g6:1 e6:1 b5:2','d6:1 b5:1 g5:2','f#5:1 a#5:1 c#6:2']
def act7(S,b,bars,t0):
    S.noise(0,S.n/SR,1800,4200,.022,.09,.4)
    for i in range(bars):
        t=t0+i*4*b;r,k=L7[i%8];c=ch(r,k);sec=(i//8)%3
        S.strings(t,[c[0]+12,c[2]+12,c[1]+24],4*b,.07,0,1.1,1.1,2600)
        for q in range(8):S.box(t+q*b/2,c[(0,1,2,1,2,0,1,2)[q]]+(24 if q<5 else 36),1.6,.07,-.5+q*.14)
        mel(S,lambda t,p,d:S.box(t,p,2.6,.19,.1),t,b,A7[i%8])
        if sec>=1:mel(S,lambda t,p,d:S.flute(t,p-12,d*.95,.08,-.25),t,b,A7[i%8])
        if sec==2:S.choir(t,[c[1]+24,c[2]+24],4*b,.07)
        S.pizz(t,c[0],.3);S.pizz(t+2.5*b,c[2],.15)
# ── 8막 북해 절벽: 거센 현악과 바람. f#단조 ──
L8=[('f#2','m'),('d3','M'),('a2','M'),('e3','M'),('f#2','m'),('b2','m'),('c#3','7'),('c#3','7')]
A8=['f#5:1.5 g#5:.5 a5:2','f#5:1 d5:1 a4:2','c#5:1.5 d5:.5 e5:2','g#4:1 b4:1 e5:2','a5:1.5 g#5:.5 f#5:2','d5:1 f#5:1 b5:2','g#5:1 f5:1 c#5:2','b4:1 g#4:1 f4:1 -:1']
def act8(S,b,bars,t0):
    S.noise(0,S.n/SR,260,1000,.13,.13,-.4);S.noise(0,S.n/SR,900,2600,.05,.17,.4,2)
    for i in range(bars):
        t=t0+i*4*b;r,k=L8[i%8];c=ch(r,k);sec=(i//8)%3
        S.strings(t,[c[0],c[2],c[1]+12],4*b*.96,.11,0,.1,.2,2400,2/b)
        for q in range(8):S.stac(t+q*b/2,[c[(0,2,1,2)[q%4]]+12],b*.24,.13,.3)
        if sec!=1:mel(S,lambda t,p,d:S.strings(t,[p,p-12],d*.92,.12,0,.05,.15,3400),t,b,A8[i%8])
        if sec>=1:mel(S,lambda t,p,d:S.horn(t,p-12,d*.93,.13,-.3),t,b,A8[i%8])
        S.timp(t,c[0] if c[0]<45 else c[0]-12,.3)
        if i%2:S.timp(t+3*b,c[2]-12,.2)
        if i%8==0:S.cym(t,2.2,.09)
# ── 9막 지하 묘지: 뼈 두드리는 소리. bb단조 ──
L9=[('bb2','m'),('bb2','m'),('gb2','M'),('f2','7'),('bb2','m'),('eb3','m'),('c3','d'),('f2','7')]
A9=['bb4:.5 -:.5 db5:.5 -:.5 f5:1 e5:.5 f5:.5','db5:.5 c5:.5 bb4:1 -:2','bb4:.5 db5:.5 gb5:1 f5:.5 db5:.5 bb4:1','a4:1 c5:1 f4:2','f5:.5 gb5:.5 f5:.5 db5:.5 bb4:2','gb5:1 eb5:1 bb4:2','gb5:.5 eb5:.5 c5:1 gb4:2','f4:1 a4:1 c5:1 -:1']
def act9(S,b,bars,t0):
    for i in range(bars):
        t=t0+i*4*b;r,k=L9[i%8];c=ch(r,k);sec=(i//8)%3
        S.strings(t,[c[0],c[0]+12],4*b,.08,0,.4,.5,700)
        for q,p in((0,c[0]),(1.5,c[0]),(2,c[2]),(3.5,c[1])):S.pizz(t+q*b,p,.32)
        for q in(.5,1,2.5,3,3.25):S.bone(t+q*b,c[int(q*4)%3]+24,.08,-.4)
        mel(S,lambda t,p,d:S.bone(t,p+12,.24,.1),t,b,A9[i%8])
        if sec>=1:mel(S,lambda t,p,d:S.clar(t,p-12,d*.9,.11,.25),t,b,A9[i%8])
        if sec==2:S.choir(t,[c[0]+12,c[1]+12],4*b,.09,0,.9)
        if i%8==0:S.bell(t,m('bb2')+12,7,.12,.4)
# ── 10막 백작의 성: 느린 하프시코드 행진. 보스 곡과 같은 가락 ──
def act10(S,b,bars,t0):
    for i in range(bars):
        t=t0+i*4*b;r,k=LX[i%8];c=ch(r,k);sec=(i//8)%3
        for q,v in((0,.34),(1.5,.12),(2,.24),(3,.12),(3.5,.12)):S.drum(t+q*b,v);S.snare(t+q*b,v*.28)
        S.pizz(t,c[0]-12 if c[0]>42 else c[0],.36);S.pizz(t+2*b,c[2]-12,.26)
        for q in range(8):S.harp(t+q*b/2,c[(0,1,2,1)[q%4]]+12,1.1,.10,.35,.8)
        S.strings(t,[c[0],c[2],c[1]+12],4*b*.97,.07,0,.4,.4,1500)
        if sec!=1:mel(S,lambda t,p,d:(S.harp(t,p,1.5,.24,-.15,.85),S.harp(t,p+12,1.2,.09,-.15,.85)),t,b,AX[i%8])
        if sec>=1:mel(S,lambda t,p,d:S.violin(t,p,d*.95,.10,.15),t,b,AX[i%8])
        if sec==2:S.choir(t,[x+12 for x in c[:3]],4*b,.08)
        if i%8==0:S.bell(t,m('c3'),6,.15,-.4)
# ── 보스 2~9막: 그 막의 가락을 몰아치되, 보스마다 앞에 나서는 소리가 다르다 ──
def bossof(L,A,beats,lead,extra,organ=.09):
    def fn(S,b,bars,t0):
        for i in range(bars):
            t=t0+i*beats*b;r,k=L[i%8];c=ch(r,k);sec=(i//8)%3
            if beats==4:boss_kit(S,t,b,1,i%4==3);n=8;u=.5
            elif beats==6:
                n=6;u=1
                for q in(0,3):S.drum(t+q*b,.5)
                for q in(2,5):S.drum(t+q*b,.22)
                if i%2:S.snare(t+3*b,.26)
                for q in range(6):S.tick(t+q*b,1,.04)
                if i%8==7:[S.timp(t+q*b,43-q%2*5,.32,.5) for q in range(3,6)]
            else:
                n=6;u=.5
                S.drum(t,.5);S.snare(t+b,.18);S.snare(t+2*b,.22)
                if i%8==7:[S.timp(t+(1.5+q/2)*b,41,.3,.5) for q in range(3)]
            lo=c[0] if c[0]<46 else c[0]-12
            for q in range(n):S.bass(t+q*u*b,lo,b*u*.85,.15);S.stac(t+q*u*b,[c[(0,1,2,1,0,2,1,2)[q]]+12],b*u*.55,.18,.2)
            if organ:S.organ(t,[lo,c[1]+12,c[2]+12],beats*b*.95 if i%2==0 else b*1.2,organ,0,1)
            mel(S,lambda t,p,d:lead(S,t,p,d,sec),t,b,A[i%8]);extra(S,t,b,c,i,sec)
            if i%8==0:S.cym(t,2,.14)
            if i%8==7:S.cym(t+(beats-2)*b,2*b,.11,1)
    return fn
def _pair(f1,v1,f2,v2,o1=0,o2=12):
    def lead(S,t,p,d,sec):
        if sec!=1:getattr(S,f1)(t,p+o1,d*.93,v1,-.1)
        if sec!=0:getattr(S,f2)(t,p+o2,d*.93,v2,.2)
    return lead
def _bonelead(S,t,p,d,sec):S.bone(t,p+12,.26,-.1);S.organ(t,[p],d*.9,.12,0,1) if sec!=1 else S.violin(t,p+12,d*.93,.13,.2)
def _boxlead(S,t,p,d,sec):S.box(t,p,1.6,.2,.2);S.horn(t,p-12,d*.93,.17,-.1) if sec!=1 else S.strings(t,[p],d*.9,.13,0,.04,.12,3400)
x2=lambda S,t,b,c,i,sec:(S.choir(t,[c[1]+24,c[2]+24],4*b,.09) if sec else None,[S.harp(t+q*b/4,c[(0,1,2)[q%3]]+24,.6,.09,.4,.8) for q in range(16)])
x3=lambda S,t,b,c,i,sec:(S.horn(t,c[0]+12,5*b,.08,.5),S.noise(t,6*b,500,1800,.05,.3) if i%4==0 else None)
x4=lambda S,t,b,c,i,sec:(S.noise(t,12*b,200,1000,.16,.4) if i%4==0 else None,S.reed(t,[x+12 for x in c[:3]],2.6*b,.06,-.3),S.reed(t+3*b,[x+12 for x in c[:3]],2.6*b,.05,-.3))
x5=lambda S,t,b,c,i,sec:(S.choir(t,[x+12 for x in c[:3]],4*b,.13),S.bell(t,m('e3'),4,.16) if i%4==0 else None)
x6=lambda S,t,b,c,i,sec:(S.anvil(t,.16,-.3),S.anvil(t+1.5*b,.09,.3),S.cym(t+2*b,.35,.10),[S.tick(t+q*b/4,q%2,.06,.3) for q in range(12)])
x7=lambda S,t,b,c,i,sec:(S.timp(t,m('b1'),.6),S.timp(t+2*b,m('b1'),.45),S.anvil(t+3*b,.10,.4))
x8=lambda S,t,b,c,i,sec:(S.strings(t,[c[1]+24,c[2]+24],4*b*.95,.08,0,.05,.15,4200,4/b),S.noise(t,8*b,400,2400,.09,.6) if i%2==0 else None)
x9=lambda S,t,b,c,i,sec:([S.bone(t+q*b/2,c[(0,2,1,2)[q%4]]+24,.08,.4) for q in range(8)],S.choir(t,[c[0]+12,c[1]+12],4*b,.12) if sec else None,S.bell(t,m('bb2')+12,5,.14) if i%8==0 else None)
boss2=bossof(L2,A2,4,_pair('violin',.15,'flute',.13,0,12),x2)
boss3=bossof(L3,A3,6,_pair('horn',.19,'violin',.14),x3,.06)
boss4=bossof(L4,A4,6,_pair('reed',.14,'violin',.13,12,12),x4,.07)
boss5=bossof(L5,A5,4,_pair('violin',.13,'violin',.13),x5,.15)
boss6=bossof(L6,A6,3,_pair('clar',.17,'violin',.14),x6,.08)
boss7=bossof(L7,A7,4,_boxlead,x7,.07)
boss8=bossof(L8,A8,4,_pair('violin',.15,'horn',.17,0,-12),x8,.06)
boss9=bossof(L9,A9,4,_bonelead,x9,.09)
# ── 숨은 막 1 유령 열차: 바퀴 소리와 기적. d단조 4/4 ──
LT=[('d3','m'),('d3','m'),('bb2','M'),('a2','7'),('d3','m'),('g2','m'),('e3','d'),('a2','7')]
AT=['d5:1 a4:.5 d5:.5 f5:1 e5:1','d5:.5 e5:.5 f5:.5 g5:.5 a5:2','bb5:1 a5:.5 g5:.5 f5:1 d5:1','e5:1 c#5:1 a4:2','a5:1 f5:.5 a5:.5 d6:2','bb5:1 g5:1 d5:2','g5:.5 f5:.5 e5:1 bb4:1 g4:1','a4:1 c#5:1 e5:2']
def train(S,b,bars,t0):
    for i in range(bars):
        t=t0+i*4*b;r,k=LT[i%8];c=ch(r,k);sec=(i//8)%3
        for q in range(16):S.snare(t+q*b/4,(.17,.05,.08,.12)[q%4],.09)          # 칙칙폭폭
        for q in(0,.75,2,2.75):S.drum(t+q*b,.34);S.anvil(t+q*b,.035,.4)
        for q in range(8):S.stac(t+q*b/2,[c[(0,2,1,2)[q%4]]+12],b*.26,.16,-.25);S.bass(t+q*b/2,c[0]-(12 if c[0]>50 else 0),b*.4,.12)
        if sec!=1:mel(S,lambda t,p,d:S.reed(t,[p],d*.92,.17,.1),t,b,AT[i%8])
        if sec>=1:mel(S,lambda t,p,d:S.violin(t,p,d*.94,.12,.25),t,b,AT[i%8])
        if i%8==3:S.organ(t+2*b,[m('a4'),m('c#5'),m('e5')],1.3*b,.10,.6,0,.8)     # 기적
        if i%8==7:S.cym(t+2*b,2*b,.09,1)
# ── 숨은 막 2 가면무도회: 우아하지만 어딘가 비뚤어진 왈츠. a단조 3/4 ──
LB=[('a2','m'),('e3','7'),('a2','m'),('c3','M'),('d3','m'),('a2','m'),('b2','7'),('e3','7')]
AB=['e5:1.5 f5:.5 e5:1','d5:1 b4:1 g#4:1','c5:1 e5:1 a5:1','g5:2 e5:1','f5:1.5 e5:.5 d5:1','c5:2 a4:1','b4:1 d#5:1 f#5:1','g#5:1 e5:1 d5:1']
def ball(S,b,bars,t0):
    for i in range(bars):
        t=t0+i*3*b;r,k=LB[i%8];c=ch(r,k);sec=(i//8)%3
        S.pizz(t,c[0],.42);S.bass(t,c[0],b*.7,.09)
        for q in(1,2):S.strings(t+q*b,[x+12 for x in c[:3]],b*.4,.11,-.2,.03,.15,2400);S.harp(t+q*b,c[2]+12,.8,.09,.3,.7)
        if sec!=1:mel(S,lambda t,p,d:S.violin(t,p,d*.95,.15,.15),t,b,AB[i%8])
        if sec==1:mel(S,lambda t,p,d:S.clar(t,p,d*.94,.15,-.1),t,b,AB[i%8])
        if sec>=1:mel(S,lambda t,p,d:S.box(t,p+12,1.5,.10,.4),t,b,AB[i%8])
        if i%8==7:S.violin(t+2*b,m('f5'),b*.9,.05,-.5)                               # 어긋난 한 음
        if i%8==0:S.cym(t,1.4,.05)
# ── 숨은 막 3 뒤집힌 저택: 시작 화면의 자장가를 거꾸로 뒤집은 가락. d단조 4/4, 느리게 ──
LH=[('d3','m'),('bb2','M'),('g2','m'),('a2','7'),('d3','m'),('f2','M'),('e3','d'),('a2','7')]
AH=['d5:2 a5:1 f5:1','f5:1.5 d5:.5 bb4:2','g4:1 bb4:1 d5:2','c#5:3 -:1','a5:1 f5:1 d5:2','c5:1 a4:1 f4:2','g4:1 bb4:1 e5:2','a4:2 c#5:1 -:1']
def house(S,b,bars,t0):
    S.noise(0,S.n/SR,180,520,.05,.07,-.4)
    for i in range(bars):
        t=t0+i*4*b;r,k=LH[i%8];c=ch(r,k);sec=(i//8)%3
        S.strings(t,[c[0],c[2]],4*b,.07,0,1.2,1.2,900);S.strings(t,[c[1]+24,c[1]+25] if i%4==3 else [c[1]+24],4*b,.022,.4,1.4,1.4,2600)
        mel(S,lambda t,p,d:S.box(t,p,2.8,.2,.15),t,b,AH[i%8])
        if sec==1:mel(S,lambda t,p,d:S.box(t+.5*b,p-12,2.2,.08,-.5),t,b,AH[i%8])
        if sec==2:mel(S,lambda t,p,d:S.choir(t,[p-12],d*.95,.10,-.2,.3,.85),t,b,AH[i%8])
        for q in(0,1,2,3):S.tick(t+q*b,q%2,.05,.5 if q%2 else -.5)
        S.pizz(t,c[0],.24)
        if i%4==2:S.pizz(t+2.5*b,c[0]-12 if c[0]>42 else c[0],.3);S.drum(t+2.5*b,.16);S.drum(t+2.8*b,.10)   # 위층의 발소리
        if i%8==0:S.bell(t,m('d3'),7,.12,-.4)
# ── 곁가지 막 · 이발소 지하실(v0.77): 가위가 짤깍이고 숫돌띠에 면도칼을 간다. 능청스러운 클라리넷. b단조 4/4 ──
LC=[('b2','m'),('b2','m'),('g2','M'),('f#2','7'),('b2','m'),('e2','m'),('c#3','d'),('f#2','7')]
AC=['f#5:.5 g5:.5 f#5:.5 d5:.5 b4:1 -:1','d5:.5 e5:.5 d5:.5 a#4:.5 b4:1 f#4:1','b4:.5 d5:.5 g5:1 f#5:.5 d5:.5 g4:1','e5:.5 f#5:.5 e5:.5 c#5:.5 a#4:2','f#5:.5 g5:.5 f#5:.5 d5:.5 b5:1 a5:1','g5:1.5 f#5:.5 e5:1 b4:1','g5:.5 e5:.5 c#5:1 e5:.5 g5:.5 b5:1','a#5:1 f#5:.5 c#5:.5 f#5:2']
def barber(S,b,bars,t0):
    for i in range(bars):
        t=t0+i*4*b;r,k=LC[i%8];c=ch(r,k);sec=(i//8)%3
        for q in(0,1.5,2,3.5):S.drum(t+q*b,.42)
        for q in(1,3):S.pizz(t+q*b,c[2],.3);[S.harp(t+q*b,x+12,.5,.075,.35,.75) for x in c[:3]]
        for q in(0,2):S.pizz(t+q*b,c[0],.42);S.bass(t+q*b,c[0]-(12 if c[0]>50 else 0),b*.8,.13)
        for q in range(8):S.snare(t+q*b/2,(.10,.055)[q%2],.13 if q%2==0 else .07)              # 숫돌띠: 쓱 싹
        for q in(1.5,3.25,3.5):S.tick(t+q*b,1,.16,-.45);S.anvil(t+q*b+.018,.045,-.45)            # 가위: 짤깍
        for q in range(8):S.stac(t+q*b/2,[c[(0,1,2,1)[q%4]]+12],b*.24,.13,-.2)
        if sec!=1:mel(S,lambda t,p,d:S.clar(t,p,d*.86,.2,.12),t,b,AC[i%8])
        if sec==1:mel(S,lambda t,p,d:S.violin(t,p,d*.92,.17,.2),t,b,AC[i%8]);S.reed(t,[x+12 for x in c[:3]],b*1.3,.05,-.35);S.reed(t+2*b,[x+12 for x in c[:3]],b*1.3,.05,-.35)
        if sec==2:mel(S,lambda t,p,d:S.violin(t,p-12,d*.94,.13,.35),t,b,AC[i%8]);mel(S,lambda t,p,d:S.box(t,p+12,1,.07,-.35),t,b,AC[i%8])
        if i%4==3:S.violin(t+2*b,m('c#5'),1.7*b,.07,-.55,m('f#4'))                                # 의자가 돌며 삐걱
        if i%8==7:S.timp(t+3*b,42,.3,.7);S.timp(t+3.5*b,38,.34,.7);S.cym(t+2*b,2*b,.07,1)
        if i%8==0:S.cym(t,1.3,.07)
# ── 곁가지 막 · 잠든 마을(v0.77): 자장가 하나를 두 목소리가 삼도로 겹쳐 부르고, 하프가 나비처럼 파닥인다. f단조 3/4 ──
LV=[('f2','m'),('c3','m'),('db3','M'),('ab2','M'),('bb2','m'),('f2','m'),('g2','d'),('c3','7')]
AV=['c5:2 f5:1','eb5:1.5 d5:.5 c5:1','db5:1 f5:1 ab5:1','c6:2 ab5:1','bb5:1.5 ab5:.5 f5:1','ab5:1 g5:1 f5:1','db5:1 g5:1 bb5:1','g5:2 e5:1']
AW=['ab4:2 c5:1','c5:1.5 bb4:.5 g4:1','f4:1 db5:1 f5:1','ab5:2 eb5:1','db5:1.5 c5:.5 bb4:1','c5:1 bb4:1 ab4:1','bb4:1 db5:1 g5:1','e5:2 c5:1']
def village(S,b,bars,t0):
    S.noise(0,S.n/SR,240,700,.035,.06,.3)
    for i in range(bars):
        t=t0+i*3*b;r,k=LV[i%8];c=ch(r,k);sec=(i//8)%3
        S.pizz(t,c[0],.42);S.bass(t,c[0]-(12 if c[0]>50 else 0),b*1.4,.1)
        S.drum(t,.36);S.drum(t+.34*b,.2);S.drum(t+2*b,.16)                                        # 자는 사람의 심장
        for q in range(6):S.harp(t+q*b/2,c[(0,1,2,2,1,0)[q] if i%2==0 else (2,1,0,1,2,1)[q]]+(24 if q%2 else 12),.9,.085,.3 if q%2 else -.3,.55)   # 파닥임
        S.strings(t,[x+12 for x in c[:3]],3*b,.05,0,.5,.6,1900,7.5)                              # 가늘게 떠는 날개
        if sec==0:mel(S,lambda t,p,d:S.box(t,p,2,.2,.15),t,b,AV[i%8])
        if sec>=1:mel(S,lambda t,p,d:S.flute(t,p,d*.95,.17,-.3),t,b,AV[i%8]);mel(S,lambda t,p,d:S.violin(t,p,d*.95,.095,.35),t,b,AW[i%8])
        if sec==2:S.choir(t,[c[0]+24,c[2]+12],3*b*.96,.075,0,.3);mel(S,lambda t,p,d:S.box(t,p+12,1.4,.08,.45),t,b,AV[i%8])
        if i%4==3:S.violin(t+1*b,m('ab5'),1.9*b,.045,-.55,m('g5'))                                # 하품
        if i%8==0:S.bell(t,m('f3'),5,.1,-.4)
        if i%8==7:S.cym(t+b,2*b,.06,1)
# ── 곁가지 막 · 분필 동그라미의 밤(v0.79): 멈춘 방아의 톱니가 저절로 맞물리고, 낮은 현이 기어온다. 셋째와 넷째 음 사이가 벌어진 우크라이나 민요의 음계. c단조 4/4 ──
LM=[('c3','m'),('c3','m'),('ab2','M'),('g2','7'),('c3','m'),('f2','m'),('d3','d'),('g2','7')]
AM=['c5:1 eb5:.5 d5:.5 c5:1 g4:1','f#4:.5 g4:.5 c5:1 d5:.5 eb5:.5 f#5:1','g5:1 f#5:.5 eb5:.5 d5:1 c5:1','b4:1 d5:.5 c5:.5 b4:1 g4:1','g5:1 f#5:.5 g5:.5 ab5:1 g5:1','f5:.5 eb5:.5 d5:.5 c5:.5 f5:1 ab5:1','f#5:1 eb5:1 d5:.5 c5:.5 a4:1','b4:1 g4:1 d5:1 b4:1']
def chalk(S,b,bars,t0):
    S.noise(0,S.n/SR,160,480,.04,.05,-.3)
    for i in range(bars):
        t=t0+i*4*b;r,k=LM[i%8];c=ch(r,k);sec=(i//8)%3
        for q,v in((0,.3),(1.5,.16),(2,.24),(3.5,.13)):S.bone(t+q*b,46 if q in(0,2) else 53,v,-.45 if q<2 else .45)          # 나무 톱니: 덜컥, 덜컥
        for q in range(8):S.tick(t+q*b/2,0 if q%4 else 1,.045,.5 if q%2 else -.5)
        for q in(0,2.5):S.pizz(t+q*b,c[0]-(12 if c[0]>50 else 0)+12,.36);S.bass(t+q*b,c[0]-(12 if c[0]>50 else 0),b*1.1,.15)
        for q in range(8):S.stac(t+q*b/2,[c[0]+(0,0,7,0,8,7,0,6)[q]+(12 if c[0]<46 else 0)],b*.3,.15,-.2,2400)                    # 기어오는 낮은 현
        S.drum(t,.4);S.drum(t+2.5*b,.24)
        if sec==0:mel(S,lambda t,p,d:S.clar(t,p-12,d*.92,.2,.15),t,b,AM[i%8])
        if sec>=1:mel(S,lambda t,p,d:S.violin(t,p-(12 if sec==1 else 0),d*.94,.15,.2),t,b,AM[i%8])
        if sec==2:mel(S,lambda t,p,d:S.clar(t,p-12,d*.92,.12,-.35),t,b,AM[i%8]);S.choir(t,[c[0]+12,c[2]+12],4*b*.95,.07,0,.5)
        if i%8==6:S.strings(t,[c[0]+24,c[1]+24,c[2]+24],8*b*.96,.05,.2,3,.6,2600,9)                                             # 눈꺼풀이 들린다
        if i%8==7:S.cym(t+2*b,2*b,.08,1);S.timp(t+3*b,43,.26,.7);S.timp(t+3.5*b,36,.3,.7)
        if i%8==0:S.bell(t,m('c4'),6,.1,.4)
# ── 곁가지 막 · 방황하는 배(v0.79): 손풍금 뱃노래를 유령들이 부른다. 닻줄 감는 박자, 삐걱이는 뱃전, 좌우로 흔들리는 화음. e단조 6/8 ──
LN=[('e3','m'),('d3','M'),('e3','m'),('b2','m'),('c3','M'),('g2','M'),('a2','m'),('b2','7')]
AN=['e5:2 b4:1 e5:1 f#5:1 g5:1','f#5:2 d5:1 a4:3','g5:2 f#5:1 e5:2 b4:1','d5:1 e5:1 f#5:1 b4:3','e5:2 g5:1 c6:2 b5:1','b5:1 a5:1 g5:1 d5:3','c5:2 e5:1 a5:2 g5:1','f#5:2 d#5:1 b4:3']
def ship(S,b,bars,t0):
    S.noise(0,S.n/SR,200,950,.055,.11,.2);S.noise(0,S.n/SR,900,2600,.018,.17,-.4,2)                                           # 파도와 바람
    for i in range(bars):
        t=t0+i*6*b;r,k=LN[i%8];c=ch(r,k);sec=(i//8)%3;side=-.55 if i%2 else .55
        S.drum(t,.5);S.drum(t+3*b,.3);S.snare(t+3*b,.09,.12);S.snare(t+5*b,.05,.08)                                            # 영차: 닻줄을 감는다
        S.pizz(t,c[0],.4);S.pizz(t+3*b,c[2],.28);S.bass(t,c[0]-(12 if c[0]>50 else 0),2.6*b,.14)
        for q in(1,2,4,5):S.reed(t+q*b,[x+12 for x in c[:3]],b*.5,.05,side*.5)
        S.strings(t,[c[0]+12,c[2]+12],6*b,.06,side,.9,.9,1500)                                                                  # 좌우로 흔들리는 화음
        if sec==0:mel(S,lambda t,p,d:S.reed(t,[p],d*.94,.16,.1),t,b,AN[i%8])
        if sec==1:mel(S,lambda t,p,d:S.violin(t,p,d*.94,.16,.2),t,b,AN[i%8]);mel(S,lambda t,p,d:S.reed(t,[p-12],d*.9,.07,-.3),t,b,AN[i%8])
        if sec==2:mel(S,lambda t,p,d:S.choir(t,[p-12],d*.97,.15,-.15,.12,.7),t,b,AN[i%8]);mel(S,lambda t,p,d:S.reed(t,[p],d*.94,.1,.3),t,b,AN[i%8])
        if i%4==3:S.violin(t+2*b,m('b3'),3.4*b,.055,-.5,m('a3'))                                                                 # 뱃전이 삐걱
        if i%8==0:S.bell(t,m('e5'),2.4,.09,.35);S.bell(t+1.2*b,m('e5'),2.4,.07,.35)                                             # 시각을 알리는 배의 종
        if i%8==7:S.cym(t+3*b,3*b,.08,1);S.timp(t+4*b,40,.24,.6)
# ── 곁가지 막 · 빙하의 틈(v0.83): 젖은 손끝으로 문지른 유리잔이 노래하고 얼음 천장에서 물방울이 떨어진다. 가지를 타고 미끄러지는 빠른 현. 중간의 라장조가 차갑다. c#단조 4/4 ──
def rim(S,t,p,d,v=.1,pan=0):
    """유리잔: 조금 낮게 들어와 천천히 차오르고 파르르 떤다"""
    T=S.T(d+.8);F=f(p)*(1-.011*np.exp(-T*6));ph=2*np.pi*np.cumsum(F)/SR
    x=(np.sin(ph)+.32*np.sin(ph*1.0032+1)+.14*np.sin(2.76*ph)*np.exp(-T*1.4))*(.84+.16*np.sin(2*np.pi*5.3*T+p))
    S.put(t,x*S.env(len(T),min(.2,d*.35),.8),v,pan,.6)
def drop(S,t,p,v=.2,pan=0):
    """물방울: 톡 떨어져 또르르 올라간다"""
    T=S.T(.22);F=f(p)*(1+.75*(1-np.exp(-T*38)));S.put(t,np.sin(2*np.pi*np.cumsum(F)/SR)*np.exp(-T*26)*S.env(len(T),.002,.05),v,pan,.75)
LR=[('c#3','m'),('c#3','m'),('a2','M'),('e3','M'),('f#2','m'),('d3','M'),('g#2','7'),('g#2','7')]
AR=['g#5:2 c#6:1 b5:1','g#5:1.5 a5:.5 g#5:1 e5:1','e5:1 a5:1 c#6:1.5 b5:.5','b5:2 g#5:2','a5:1.5 g#5:.5 f#5:1 a5:1','f#5:1 a5:1 d6:2','c6:1 d#6:1 f#6:1 d#6:1','c6:2 g#5:1 f#5:1']
def rift(S,b,bars,t0):
    S.noise(0,S.n/SR,1500,4200,.02,.08,.35);S.noise(0,S.n/SR,220,700,.03,.06,-.4)                                              # 틈으로 새는 바람
    for i in range(bars):
        t=t0+i*4*b;r,k=LR[i%8];c=ch(r,k);sec=(i//8)%3;lo=12 if c[0]>50 else 0
        S.drum(t,.42);S.drum(t+2.5*b,.24);S.bass(t,c[0]-lo,b*1.6,.14)
        for q in range(8):S.stac(t+q*b/2,[c[(0,0,2,0,1,0,2,1)[q]]+(12 if c[0]<46 else 0)],b*.22,.15,-.15,2600)                   # 미끄러지는 가지
        for q in(0,1.5,3):S.pizz(t+q*b,c[0]-lo+12,.3)
        for q in range(8):S.harp(t+(q+.5)*b/2,c[(2,1,0,1,2,0,1,2)[q]]+24+(12 if q%4==3 else 0),.7,.05,.4 if q%2 else -.4,.8)     # 흩날리는 눈
        mel(S,lambda t,p,d:rim(S,t,p,d,.09 if sec==1 else .15,.1),t,b,AR[i%8])
        if sec==1:mel(S,lambda t,p,d:S.violin(t,p-12,d*.94,.16,.25),t,b,AR[i%8])
        if sec==2:S.choir(t,[c[1]+12,c[2]+12],4*b*.95,.08,-.1,.4);mel(S,lambda t,p,d:S.box(t,p,1.6,.12,-.3),t,b,AR[i%8])
        for q,p,z in((1.75,'c#6',-.6),(3.25,'g#5',.6),(3.5,'g#6',.6)):
            if (i*3+int(q*4))%5<2:drop(S,t+q*b,m(p)-(i%3)*2,.14,z)
        if i%4==3:S.violin(t+2*b,m('c#4'),1.8*b,.05,.5,m('b3'))                                                                   # 얼음이 삐걱
        if i%8==6:S.strings(t,[c[0]+12,c[1]+12,c[2]+12],8*b*.96,.05,.2,2.4,.6,2600,9)
        if i%8==7:S.cym(t+2*b,2*b,.08,1);S.timp(t+3*b,44,.26,.7);S.timp(t+3.5*b,37,.3,.7)
        if i%8==0:S.bell(t,m('c#4'),6,.1,.4);S.cym(t,1.4,.05)
# ── 곁가지 막 · 종 없는 암초(v0.83): 안개 속의 느린 뱃노래. 노를 젓는 박자, 멀리서 우는 뱃고동, 제때를 놓치는 종. 여섯째 음이 높은 도리아 가락. g단조 6/8 ──
LF=[('g2','m'),('f2','M'),('g2','m'),('d3','m'),('eb3','M'),('bb2','M'),('c3','m'),('d3','7')]
AF=['g4:2 a4:1 bb4:2 d5:1','c5:2 a4:1 f4:3','g4:2 bb4:1 d5:2 f5:1','e5:1 d5:1 c5:1 d5:3','g5:2 f5:1 eb5:2 d5:1','d5:1 c5:1 bb4:1 f4:3','eb5:2 d5:1 c5:2 bb4:1','a4:2 f#4:1 d4:3']
def reef(S,b,bars,t0):
    S.noise(0,S.n/SR,180,800,.06,.09,-.25);S.noise(0,S.n/SR,700,2200,.02,.13,.4,1.5)                                           # 바위를 핥는 물
    for i in range(bars):
        t=t0+i*6*b;r,k=LF[i%8];c=ch(r,k);sec=(i//8)%3;lo=12 if c[0]>50 else 0
        S.drum(t,.5);S.drum(t+3*b,.32);S.snare(t+2.5*b,.055,.24);S.snare(t+5.5*b,.055,.24)                                      # 노가 물을 가른다
        S.pizz(t,c[0]-lo+12,.36);S.pizz(t+3*b,c[2],.3);S.pizz(t+5*b,c[1],.18);S.bass(t,c[0]-lo,2.7*b,.15)
        for q in(1,2,4,5):S.harp(t+q*b,c[1+q%2]+12,.7,.07,.3,.6)
        S.strings(t,[c[0]+12,c[2]+12],6*b,.055,-.2,.8,.8,1400)
        if sec==0:mel(S,lambda t,p,d:S.clar(t,p,d*.94,.2,.1),t,b,AF[i%8]);S.reed(t,[c[0]+12],5.6*b,.04,-.4)
        if sec==1:mel(S,lambda t,p,d:S.violin(t,p,d*.94,.17,.2),t,b,AF[i%8]);mel(S,lambda t,p,d:S.reed(t,[p-12],d*.9,.08,-.3),t,b,AF[i%8])
        if sec==2:mel(S,lambda t,p,d:S.choir(t,[p-12],d*.97,.15,-.15,.12,.7),t,b,AF[i%8]);mel(S,lambda t,p,d:S.violin(t,p+12 if p<69 else p,d*.94,.1,.3),t,b,AF[i%8])
        if i%4==2:S.horn(t+.5*b,m('g3'),2.2*b,.09,-.6);S.horn(t+3*b,m('f#3') if i%8==6 else m('f3'),2.6*b,.09,-.6)                # 안개 속의 뱃고동
        if i%2==0:S.bell(t+(0,2.5,1,4)[(i//2)%4]*b,m('g4'),4,.11,.5)                                                              # 제때를 놓치는 종
        if i%8==7:S.cym(t+3*b,3*b,.08,1);S.timp(t+4*b,43,.26,.7);S.timp(t+5*b,38,.3,.7)
        if i%8==0:S.cym(t,1.5,.05)
# ── 곁가지 막 · 무너지는 성(v0.84): 백작의 성 가락(AX)이 쫓기듯 빨라진다. 두 박마다 거인의 걸음, 말 달리는 현, 갑옷 부딪는 쇳소리, 쏟아지는 돌. c단조 4/4 ──
LK=[('c3','m'),('c3','m'),('ab2','M'),('bb2','M'),('f2','m'),('c3','m'),('d3','d7'),('g2','7')]
AK=['c5:.75 b4:.25 c5:.5 d5:.5 eb5:1 g4:1','c5:.75 b4:.25 c5:.5 eb5:.5 g5:2','ab5:1 g5:.5 f5:.5 eb5:1 c5:1','d5:1 f5:1 bb5:1.5 ab5:.5','g5:.5 f5:.5 eb5:.5 f5:.5 c5:1 ab4:1','g4:.5 c5:.5 eb5:.5 g5:.5 c6:2','ab5:.5 f5:.5 d5:.5 b4:.5 ab4:1 f5:1','eb5:.5 d5:.5 b4:.5 d5:.5 g4:2']
def castle(S,b,bars,t0):
    S.noise(0,S.n/SR,60,240,.05,.11,-.2)                                                                                        # 땅이 우르릉
    for i in range(bars):
        t=t0+i*4*b;r,k=LK[i%8];c=ch(r,k);sec=(i//8)%3;lo=c[0]-12 if c[0]>42 else c[0]
        for q in(0,2):S.timp(t+q*b,36 if q else 34,.5,.9);S.drum(t+q*b,.62)                                                       # 거인의 걸음
        for q in(1,3):S.snare(t+q*b,.2,.13);S.snare(t+(q+.75)*b,.07,.07)
        for q in range(4):
            for u,v in((0,.2),(.5,.13),(.75,.15)):S.stac(t+(q+u)*b,[c[(0,2,1,2)[q]]+12],b*.2,v,-.15,2900)                        # 말 달리는 현
        for q in range(8):S.bass(t+q*b/2,lo,b*.4,.17)
        for q in range(16):S.harp(t+q*b/4,c[(0,1,2,1,2,1,0,2)[q%8]]+(24 if q%8>3 else 12),.5,.055 if sec!=1 else .035,.4,.85)    # 백작의 하프시코드
        S.anvil(t+1.5*b,.085,-.5)
        if i%2:S.anvil(t+3.5*b,.075,.5);S.anvil(t+3.75*b,.05,.5)                                                                  # 갑옷이 부딪는다
        if sec==0:mel(S,lambda t,p,d:(S.horn(t,p-12,d*.93,.2,-.1),S.strings(t,[p],d*.9,.09,.1,.03,.1,3200)),t,b,AK[i%8])
        if sec==1:mel(S,lambda t,p,d:(S.violin(t,p,d*.93,.17,.15),S.clar(t,p-12,d*.9,.1,-.3)),t,b,AK[i%8]);S.strings(t,[c[1]+24,c[2]+24],4*b*.96,.05,-.3,.1,.2,3000,11)
        if sec==2:S.choir(t,[x+12 for x in c[:3]],4*b*.97,.12,0,.12,.7);mel(S,lambda t,p,d:(S.violin(t,p+12 if p<78 else p,d*.93,.12,.2),S.horn(t,p-12,d*.93,.18,-.2)),t,b,AK[i%8])
        if i%4==1:S.noise(t+2.5*b,.9,140,900,.24,3,.5);S.drum(t+2.6*b,.4)                                                         # 쏟아지는 돌
        if i%4==3:S.noise(t+1.2*b,1.1,110,700,.24,2.3,-.5);S.drum(t+1.3*b,.42)
        if i%8==0:S.cym(t,2,.13)
        if i%8==7:S.cym(t+2*b,2*b,.13,1);[S.timp(t+(2+q/4)*b,43-q%2*5,.24+.03*q,.45) for q in range(8)]
# 이름: (함수, 분당 박, 마디당 박, 마디 수, 고른 곡 설명) — 마디 수는 24의 배수(여덟 마디 × 세 가지 옷)라야 돌아와도 이어진다
SONGS={
 'title':(title,96,3,32,'시작 화면·클럽: 낡은 저택의 오르골'),
 's01':(act1,104,4,24,'런던 골목: 시계 초침과 하프시코드'),'b01':(boss1,164,4,48,'하이드 씨'),
 's02':(act2,84,4,24,'황무지: 바람과 나무 피리'),'b02':(boss2,152,4,48,'흡혈 귀부인'),
 's03':(act3,230,6,48,'고갯길: 사냥 나팔과 말발굽'),'b03':(boss3,340,6,72,'폭풍 사냥꾼'),
 's04':(act4,212,6,48,'부두: 손풍금 뱃노래'),'b04':(boss4,330,6,72,'바다뱀'),
 's05':(act5,80,4,24,'수도원: 무너진 오르간과 합창'),'b05':(boss5,156,4,48,'악몽'),
 's06':(act6,132,3,48,'역병 마을: 절뚝이는 왈츠'),'b06':(boss6,216,3,72,'증기 인간'),
 's07':(act7,92,4,24,'빙하: 유리 같은 첼레스타'),'b07':(boss7,144,4,48,'산의 왕'),
 's08':(act8,120,4,24,'절벽: 거센 현악과 바람'),'b08':(boss8,168,4,48,'록'),
 's09':(act9,100,4,24,'지하 묘지: 뼈 두드리는 소리'),'b09':(boss9,160,4,48,'앙쿠'),
 's10':(act10,88,4,24,'백작의 성: 하프시코드 행진'),'b10':(bossX,150,4,48,'밤의 백작'),
 'h01':(train,144,4,48,'유령 열차: 바퀴 소리와 기적'),'h02':(ball,168,3,72,'가면무도회: 비뚤어진 왈츠'),'h03':(house,80,4,24,'뒤집힌 저택: 뒤집힌 자장가'),
 'h04':(barber,144,4,48,'이발소 지하실: 가위와 숫돌띠'),'h05':(village,138,3,48,'잠든 마을: 쌍둥이의 자장가'),
 'h06':(chalk,138,4,48,'분필 동그라미의 밤: 저절로 도는 방아'),'h07':(ship,252,6,48,'방황하는 배: 유령들의 뱃노래'),
 'h08':(rift,132,4,48,'빙하의 틈: 유리잔과 물방울'),'h09':(reef,216,6,48,'종 없는 암초: 안개 속의 뱃노래'),
 'h10':(castle,176,4,48,'무너지는 성: 쫓기는 백작의 행진')}
TUNES={'s01':(L1,A1,4),'s02':(L2,A2,4),'s03':(L3,A3,6),'s04':(L4,A4,6),'s05':(L5,A5,4),'s06':(L6,A6,3),'s07':(L7,A7,4),'s08':(L8,A8,4),'s09':(L9,A9,4),'s10':(LX,AX,4),'h01':(LT,AT,4),'h02':(LB,AB,3),'h03':(LH,AH,4),'h04':(LC,AC,4),'h05':(LV,AV,3),'h06':(LM,AM,4),'h07':(LN,AN,6),'h08':(LR,AR,4),'h09':(LF,AF,6),'h10':(LK,AK,4)}
