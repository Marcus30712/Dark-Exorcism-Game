export const hash=(a,b=0,c=0)=>{let h=Math.imul(a|0,374761393)^Math.imul(b|0,668265263)^Math.imul(c|0,2147483647-91);h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return (h>>>0)/4294967296};
export const mix=(a,b,t)=>{t=t<0?0:t>1?1:t;const f=s=>Math.round(((a>>s)&255)*(1-t)+((b>>s)&255)*t);return (f(16)<<16)|(f(8)<<8)|f(0)};
export const mul=(c,k)=>mix(0,c,Math.min(1,k));
export const inPoly=(P,x,y)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,b]=P[i],[d,e]=P[j];if((b>y)!==(e>y)&&x<(d-a)*(y-b)/(e-b)+a)c=!c}return c};
// 칸마다 fn(x,y) => null | {c,nx,ny,e} 로 칠한다
export const paint=(pb,x0,y0,x1,y1,z,fn,o={})=>{x0=Math.max(0,Math.floor(x0));y0=Math.max(0,Math.floor(y0));x1=Math.min(pb.w,Math.ceil(x1));y1=Math.min(pb.h,Math.ceil(y1));
 for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const q=fn(x,y);if(!q)continue;pb.brush({z:q.z??z,occ:q.occ??o.occ??0,emis:q.e||0,nx:q.nx||0,ny:q.ny||0,mat:q.mat??o.mat??null});pb.put(x,y,q.c)}};
export const rect=(pb,x,y,w,h,z,c,o={})=>paint(pb,Math.round(x),Math.round(y),Math.round(x+w),Math.round(y+h),z,()=>({c,...o}));
export const poly=(pb,P,z,c,o={})=>{const X=P.map(p=>p[0]),Y=P.map(p=>p[1]);paint(pb,Math.min(...X),Math.min(...Y),Math.max(...X)+1,Math.max(...Y)+1,z,(x,y)=>inPoly(P,x+.5,y+.5)?(typeof c==='function'?c(x,y):{c,...o}):null)};
export const round=(pb,x,y,w,h,z,c,o={})=>paint(pb,Math.round(x),Math.round(y),Math.round(x+w),Math.round(y+h),z,(px)=>{const t=(px+.5-x)/w*2-1;return{c,nx:t*.9,...o}});
export const ell=(pb,cx,cy,rx,ry,z,c,o={})=>paint(pb,cx-rx,cy-ry,cx+rx+1,cy+ry+1,z,(x,y)=>{const a=(x+.5-cx)/rx,b=(y+.5-cy)/ry;return a*a+b*b<=1?{c,nx:a*.9,ny:b*.9,...o}:null});
export const line=(pb,x0,y0,x1,y1,z,c,w=1,o={})=>{const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1)*1.5;for(let i=0;i<=n;i++)rect(pb,x0+(x1-x0)*i/n-(w-1)/2,y0+(y1-y0)*i/n-(w-1)/2,w,w,z,c,o)};
export const noise=(x,y,s=0)=>{const X=Math.floor(x),Y=Math.floor(y),f=x-X,g=y-Y,u=f*f*(3-2*f),v=g*g*(3-2*g);return (hash(X,Y,s)*(1-u)+hash(X+1,Y,s)*u)*(1-v)+(hash(X,Y+1,s)*(1-u)+hash(X+1,Y+1,s)*u)*v};
