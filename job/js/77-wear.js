/* ================= clothes of today =================
   Somebody made from a photograph wore what everybody in the village wears: a peasant's shirt and trousers in the colours of the picture. Now they wear what they really had on.
   The clothes are cut here, from the shape of the body itself: a garment is the part of the body it covers, a finger further out, falling straight down from wherever it rests.
   A T-shirt, a hoodie, a jacket left open over a shirt, jeans, shorts, a skirt, a dress, trainers or boots, with their stripes, checks, zips, buttons and the picture on the chest.
   Each cut is made once and shared by whoever wears it. spec.lk.wd: what they wear (spec.lk.w is how wide their face is), a few words, numbers and colours. */
const WEAR={B:{},geo:new Map(),pr:new Map(),on:true};
const WR_K={m:{ay:1.455,az:-.068,sx:.212,ex:.463,wx:.706,ny:1.515,nz:-.035,hip:.971,knee:.542,ank:.086,lx:.114,cr:.86,wst:1.045,nr:.066},f:{ay:1.418,az:-.056,sx:.152,ex:.392,wx:.641,ny:1.478,nz:-.03,hip:.944,knee:.535,ank:.071,lx:.111,cr:.85,wst:1.055,nr:.056}};
const wrS=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);},wrL=(a,b,t)=>a+(b-a)*t;
/* the body as a measured thing: which points are arm, leg or trunk, and how far its surface is from the middle all the way round, at every height */
/* the village's own bodies are all heroes. Somebody out of a photograph has an ordinary build, unless they train: softer shoulders, thinner arms, a flatter chest. mu 1: as they are */
function wrSlim(s,q,K,arm,I,W){const n=q.n,o=q.pos,p=new Float32Array(o),f=s==='f',N=40,x0=K.sx-.03,dx=(K.wx+.02-x0)/N,cy=new Float32Array(N+1),cz=new Float32Array(N+1),cn=new Float32Array(N+1);
 for(let i=0;i<n;i++){const ax=Math.abs(o[i*3]);if(arm[i]<.75||ax<x0)continue;const r=Math.min(N,Math.max(0,Math.round((ax-x0)/dx)));cy[r]+=o[i*3+1];cz[r]+=o[i*3+2];cn[r]++;}
 for(let r=0;r<=N;r++)if(cn[r]){cy[r]/=cn[r];cz[r]/=cn[r];}else{cy[r]=K.ay;cz[r]=K.az;}for(let k=0;k<3;k++)for(let r=1;r<N;r++){cy[r]=(cy[r-1]+2*cy[r]+cy[r+1])/4;cz[r]=(cz[r-1]+2*cz[r]+cz[r+1])/4;}
 const ku=f?.86:.78,kf=f?.90:.84,sh=f?.010:.020;
 for(let i=0;i<n;i++){let x=o[i*3],y=o[i*3+1],z=o[i*3+2];const ax=Math.abs(x),a=wrS(.15,.8,arm[i]);
  if(y<(f?1.50:1.54)||ax>.12){
   // arms: thinner round their own middle, the hands stay
   if(a>0){const u=clamp((ax-x0)/dx,0,N-.001),r=Math.floor(u),g=u-r,Y=cy[r]*(1-g)+cy[r+1]*g,Z=cz[r]*(1-g)+cz[r+1]*g,k=1-(1-wrL(ku,kf,wrS(K.ex-.05,K.ex+.05,ax)))*(1-wrS(K.wx-.07,K.wx-.01,ax))*wrS(K.sx-.05,K.sx+.05,ax);y=wrL(y,Y+(y-Y)*k,a);z=wrL(z,Z+(z-Z)*k,a);}
   // the slope from the neck to the shoulder
   const tr=wrS(K.nr-.012,K.nr+.02,ax)*(1-wrS(K.sx+.10,K.sx+.20,ax))*wrS(K.ay-.06,K.ay+.04,y);y-=sh*tr*(ax>K.sx?1-.4*wrS(K.sx,K.sx+.1,ax):1);
   // chest and back, waist and hips
   const tk=(1-a)*(1-wrS(K.ny-.09,K.ny-.02,y));if(tk>0){const up=wrS(1.10,1.27,y),wa=wrS(.90,1.02,y)*(1-up),lo=1-wrS(.88,.98,y);let kx=1-(f?.035:.075)*up+(f?.03:.045)*wa,kz=1-(f?.0:.085)*up*(z>-.02?1:.7)+(f?.05:.08)*wa;x*=wrL(1,kx,tk);z=wrL(z,-.02+(z+.02)*kz,tk);
    if(lo>0&&y>.13){const sg=x<0?-1:1,cx=sg*K.lx,yy=Math.min(1,y),c=y>K.knee?wrL(-.036,-.04,(K.hip-y)/(K.hip-K.knee)):wrL(-.04,-.082,Math.min(1,(K.knee-y)/(K.knee-.1))),k=1-(f?.045:.065)*lo*wrS(.13,.24,y);x=cx+(x-cx)*wrL(1,k,wrS(.0,.03,Math.abs(x)));z=c+(z-c)*k;}}
  }p[i*3]=x;p[i*3+1]=y;p[i*3+2]=z;}
 const nr=new Float32Array(q.nor),A=new Float32Array(n*3);for(let t=0;t<I.length;t+=3){const a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3,q1=[p[b]-p[a],p[b+1]-p[a+1],p[b+2]-p[a+2]],q2=[p[c]-p[a],p[c+1]-p[a+1],p[c+2]-p[a+2]],X=q1[1]*q2[2]-q1[2]*q2[1],Y=q1[2]*q2[0]-q1[0]*q2[2],Z=q1[0]*q2[1]-q1[1]*q2[0];for(const i of [I[t],I[t+1],I[t+2]]){const w=W[i]*3;A[w]+=X;A[w+1]+=Y;A[w+2]+=Z;}}
 for(let i=0;i<n;i++){const y=o[i*3+1];if(y>(f?1.49:1.53)&&Math.abs(o[i*3])<.12)continue;const w=W[i]*3,h=Math.hypot(A[w],A[w+1],A[w+2]);if(h>1e-12){nr[i*3]=A[w]/h;nr[i*3+1]=A[w+1]/h;nr[i*3+2]=A[w+2]/h;}}
 return {pos:p,nor:nr};}
/* how far out a skin of triangles is, looking from (ox,oy,oz) along (dx,dy,dz) */
function wrRay(pos,L,ox,oy,oz,dx,dy,dz){let best=0;for(const [a,b,c] of L){const ax=pos[a*3]-ox,ay=pos[a*3+1]-oy,az=pos[a*3+2]-oz,e1x=pos[b*3]-pos[a*3],e1y=pos[b*3+1]-pos[a*3+1],e1z=pos[b*3+2]-pos[a*3+2],e2x=pos[c*3]-pos[a*3],e2y=pos[c*3+1]-pos[a*3+1],e2z=pos[c*3+2]-pos[a*3+2];
   const px=dy*e2z-dz*e2y,py=dz*e2x-dx*e2z,pz=dx*e2y-dy*e2x,det=e1x*px+e1y*py+e1z*pz;if(det>-1e-12&&det<1e-12)continue;const v=1/det,u=-(ax*px+ay*py+az*pz)*v;if(u<-.02||u>1.02)continue;const qx=-(ay*e1z-az*e1y),qy=-(az*e1x-ax*e1z),qz=-(ax*e1y-ay*e1x),w=(dx*qx+dy*qy+dz*qz)*v;if(w<-.02||u+w>1.02)continue;const r=(e2x*qx+e2y*qy+e2z*qz)*v;if(r>best)best=r;}return best;}
/* triangles sorted by the way they lie from an upright line through (0,oz): for each of NA ways round only those a look that way can meet. Whoever looks round many times looks through a few each time, not through all of them */
function wrFan(p,L,oz,NA){const F=[],q=NA/TAU,wr=d=>d-NA*Math.round(d/NA);for(let k=0;k<NA;k++)F.push([]);for(const t of L){let all=false;const A=[0,0,0];for(let j=0;j<3;j++){const i=t[j]*3,x=p[i],z=p[i+2]-oz;if(x*x+z*z<2e-4)all=true;A[j]=Math.atan2(x,z)*q;}
  const a=wr(A[1]-A[0]),b=wr(A[2]-A[0]),c=wr(A[2]-A[1]);if(Math.abs(a+c-b)>.5)all=true;const lo=Math.min(0,a,b),hi=Math.max(0,a,b),m=1.5+.04*(hi-lo),k0=Math.floor(A[0]+lo-m),k1=Math.ceil(A[0]+hi+m);if(all||k1-k0>=NA)for(const f of F)f.push(t);else for(let k=k0;k<=k1;k++)F[((k%NA)+NA)%NA].push(t);}return F;}
/* The soft shade of the body was worked out with the village's old clothes on it: under their collar it is black, and on a shirt or a bare neckline that showed as a dark patch across the chest. Below the neck it is left out, and up the neck it comes in softly */
function wrShade(s,q){const n=q.n,o=new Uint8Array(n),y0=s==='f'?1.455:1.495,lo=s==='f'?1.49:1.53;for(let i=0;i<n;i++){const y=q.pos[i*3+1],x=Math.abs(q.pos[i*3]),k=x>.13?0:wrS(y0,y0+.07,y),a=q.ao[i];o[i]=Math.round(255*(1-k)+Math.max(a,y<lo+.03?190-120*wrS(lo-.01,lo+.03,y):0)*k);}return o;}
function wrBody(s,mu){const bk=s+(mu?1:0);let B=WEAR.B[bk];if(B)return B;const P=lookParts(s),q=P.superhero,K=WR_K[s],n=q.n;let pos=q.pos,qn=q.nor;const I=q.full||(q.full=q.m.geometry.index.array),bi=x=>P.bones.indexOf(x);
 const arm=new Float32Array(n),hand=new Float32Array(n),hd=new Float32Array(n),iH=P.bones.indexOf('Head'),isA=P.bones.map(b=>/upperarm|lowerarm|hand|thumb|index|middle|ring|pinky/.test(b)?1:0),isH=P.bones.map(b=>/hand|thumb|index|middle|ring|pinky/.test(b)?1:0);
 for(let i=0;i<n;i++)for(let j=0;j<4;j++){const w=q.sw[i*4+j],b=q.si[i*4+j];arm[i]+=w*isA[b];hand[i]+=w*isH[b];if(b===iH)hd[i]+=w;}
 // points that lie on the same spot (the skin picture has seams) count as one for the shading
 const W=new Int32Array(n),M=new Map();for(let i=0;i<n;i++){const k=Math.round(pos[i*3]*5e3)+'|'+Math.round(pos[i*3+1]*5e3)+'|'+Math.round(pos[i*3+2]*5e3);const e=M.get(k);if(e===undefined){M.set(k,i);W[i]=i;}else W[i]=e;}
 if(!mu){const Z=wrSlim(s,q,K,arm,I,W);pos=Z.pos;qn=Z.nor;}
 // the body without its head, at five finenesses
 const L0=[];for(let t=0;t<I.length;t+=3){const y=(pos[I[t]*3+1]+pos[I[t+1]*3+1]+pos[I[t+2]*3+1])/3,x=Math.abs(pos[I[t]*3]+pos[I[t+1]*3]+pos[I[t+2]*3])/3;if(y>(s==='f'?1.545:1.58)&&x<.12)continue;L0.push(I[t],I[t+1],I[t+2]);}
 const YH=s==='f'?1.545:1.58,cy=(I,t)=>(pos[I[t]*3+1]+pos[I[t+1]*3+1]+pos[I[t+2]*3+1])/3,cx=(I,t)=>Math.abs(pos[I[t]*3]+pos[I[t+1]*3]+pos[I[t+2]*3])/3,head=[0,1,2,3,4].map(l=>{const o=[],J=q.L[l];for(let t=0;t<J.length;t+=3){const y=cy(J,t),x=cx(J,t);if(l?(s==='f'?y>=1.452:y>=1.505||x<=.036):y>YH&&x<.12)o.push(J[t],J[t+1],J[t+2]);}return o;});
 // the simpler ones are made beforehand (people.json): 1, 2 for the body further off, 3, 4 for the figures far away. For cloth: over the seams of the skin picture
 const LS=[L0].concat(q.B.map(x=>Array.from(x))),weld=I=>{const o=[];for(let t=0;t<I.length;t+=3){const a=W[I[t]],b=W[I[t+1]],c=W[I[t+2]];if(a!==b&&b!==c&&a!==c)o.push(a,b,c);}return o;};
 // how far the surface is, measured by looking outwards from the middle
 const T=[];for(let t=0;t<L0.length;t+=3)T.push([L0[t],L0[t+1],L0[t+2]]);
 const ray=(L,...q)=>wrRay(pos,L,...q);
 const grid=(NA,NR,at)=>{const R=new Float32Array(NA*NR);for(let r=0;r<NR;r++){const F=at(r);for(let a=0;a<NA;a++)R[r*NA+a]=F(a/NA*TAU);let any=0;for(let a=0;a<NA;a++)any=Math.max(any,R[r*NA+a]);for(let a=0;a<NA;a++)if(R[r*NA+a]<.01){let l=0,k=1;for(;k<NA/2&&!l;k++)l=Math.max(R[r*NA+(a+k)%NA],R[r*NA+(a-k+NA)%NA]);R[r*NA+a]=l||any||.05;}}return {R,NA,NR};};
 const near=(L,k,y,h)=>L.filter(t=>{const a=pos[t[0]*3+k],b=pos[t[1]*3+k],c=pos[t[2]*3+k];return Math.min(a,b,c)<y+h&&Math.max(a,b,c)>y-h;});
 const Tt=T.filter(t=>arm[t[0]]+arm[t[1]]+arm[t[2]]<1.2&&pos[t[0]*3+1]>.7),Ta=T.filter(t=>pos[t[0]*3]>K.sx-.06&&arm[t[0]]+arm[t[1]]+arm[t[2]]>.4),Tl=T.filter(t=>pos[t[0]*3]>-.01&&pos[t[0]*3+1]<1);
 const ZC=-.022,trunk=grid(48,40,r=>{const y=.72+r*.02,L=near(Tt,1,y,.001);return a=>ray(L,0,y,ZC,Math.sin(a),0,Math.cos(a));});trunk.y0=.72;trunk.dy=.02;
 const lz=y=>y>K.knee?wrL(-.036,-.04,(K.hip-y)/(K.hip-K.knee)):wrL(-.04,-.082,Math.min(1,(K.knee-y)/(K.knee-.1)));
 const leg=grid(28,32,r=>{const y=.08+r*.028,L=near(Tl,1,y,.001);return a=>Math.min(y>.8?.125:.2,ray(L,K.lx,y,lz(y),Math.sin(a),0,Math.cos(a)));});leg.y0=.08;leg.dy=.028;
 const armR=grid(20,30,r=>{const x=K.sx-.02+r*.0185,L=near(Ta,0,x,.001);return a=>Math.min(.12,ray(L,x,K.ay,K.az,0,Math.cos(a),Math.sin(a)));});armR.y0=K.sx-.02;armR.dy=.0185;
 const NQ=30,q0=.35,dq=(1.5-q0)/(NQ-1),CY=s==='f'?1.27:1.30,Tn=T.filter(t=>hd[t[0]]+hd[t[1]]+hd[t[2]]<1.2&&Math.max(pos[t[0]*3+1],pos[t[1]*3+1],pos[t[2]*3+1])>CY&&Math.abs(pos[t[0]*3])<.3),Fn=wrFan(pos,Tn,ZC,48),yoke=grid(48,NQ,r=>{const e=q0+r*dq,ce=Math.cos(e),se=Math.sin(e);return a=>ray(Fn[Math.round(a/TAU*48)%48],0,CY,ZC,Math.sin(a)*ce,se,Math.cos(a)*ce);});yoke.y0=q0;yoke.dy=dq;
 {const R=yoke.R,o=new Float32Array(R),g=(r,a)=>o[Math.min(NQ-1,Math.max(0,r))*48+(a+48)%48];for(let r=0;r<NQ;r++)for(let a=0;a<48;a++){let m=g(r,a);for(const j of [1,2,3])m=Math.max(m,.5*(g(r,a-j)+g(r,a+j)));R[r*48+a]=m;}o.set(R);for(let r=0;r<NQ;r++)for(let a=0;a<48;a++)R[r*48+a]=(g(r,a)*2+g(r,a+1)+g(r,a-1)+g(r+1,a)+g(r-1,a))/6;yoke.S=o;}   // the furrow along the spine and the hollows of the collarbones are bridged, as cloth does
 const NZ=y=>K.nz-.008+(y-K.ny+.03)*.22,Tk=T.filter(t=>hd[t[0]]+hd[t[1]]+hd[t[2]]<1.5&&Math.min(pos[t[0]*3+1],pos[t[1]*3+1],pos[t[2]*3+1])<K.ny+.08&&Math.max(pos[t[0]*3+1],pos[t[1]*3+1],pos[t[2]*3+1])>K.ny-.06&&Math.abs(pos[t[0]*3])<.14),collar=grid(24,9,r=>{const y=K.ny-.035+r*.012;return a=>ray(Tk,0,y,NZ(y),Math.sin(a),0,Math.cos(a));});collar.y0=K.ny-.035;collar.dy=.012;
 {const R=collar.R,o=collar.F=new Float32Array(R),lim=K.nr*1.3;for(let r=0;r<9;r++)for(let a=0;a<24;a++){let v=0;for(const j of [-2,-1,0,1,2])v+=Math.min(lim,o[r*24+(a+j+24)%24])*[1,2,3,2,1][j+2]/9;R[r*24+a]=v;}}
 return WEAR.B[bk]=B={yoke,CY,collar,NZ,s,P,q,K,n,pos,head,nor:qn,ao:wrShade(s,q),si:q.si,sw:q.sw,arm,hand,hd,W,L:LS,Lc:LS.map((I,l)=>l?weld(I):I),trunk,leg,arm3:armR,ZC,lz,bi};}
const wrAt=(G,R,a,y)=>{const NA=G.NA;let u=a/TAU;u=(u-Math.floor(u))*NA;const v=Math.min(G.NR-1.001,Math.max(0,(y-G.y0)/G.dy)),r=Math.floor(v),k=Math.floor(u)%NA,k2=(k+1)%NA,f=u-Math.floor(u),g=v-r;return (R[r*NA+k]*(1-f)+R[r*NA+k2]*f)*(1-g)+(R[(r+1)*NA+k]*(1-f)+R[(r+1)*NA+k2]*f)*g;};
/* how cloth falls: it rests on whatever is widest above and comes in again only slowly. dir 1: downwards the row number falls (trunk, legs), -1: along the arm it rises */
function wrFall(G,tk,slope,round,dir,top,up,low){const {R,NA,NR}=G,tf=r=>typeof tk==='function'?tk(G.y0+r*G.dy):tk,C=new Float32Array(R.length);const hull=(r,o)=>{const h=[],c=[];for(let a=0;a<NA;a++){let m=0;for(let b=-NA/4+1;b<NA/4;b++)m=Math.max(m,o[r*NA+(a+b+NA)%NA]*Math.cos(b/NA*TAU));h.push(m);}for(let a=0;a<NA;a++){let m=9;for(let b=-NA/4+2;b<NA/4-1;b++)m=Math.min(m,h[(a+b+NA)%NA]/Math.cos(b/NA*TAU));c.push(m);}return c;};
 for(let r=0;r<NR;r++){const h=hull(r,R),t=tf(r);const ro=low?wrL(round,1,wrS(low+.05,low-.02,G.y0+r*G.dy)):round;for(let a=0;a<NA;a++)C[r*NA+a]=wrL(R[r*NA+a],h[a],ro)+t;}
 const a0=dir>0?Math.min(NR-1,Math.round((top-G.y0)/G.dy)):Math.max(0,Math.round((top-G.y0)/G.dy));
 for(let r=a0-dir;r>=0&&r<NR;r-=dir)for(let a=0;a<NA;a++){const sl=low&&G.y0+r*G.dy<low?Math.min(slope,.04):slope;const k=r*NA+a,p=(r+dir)*NA;const up=Math.max(C[p+a],.5*(C[p+(a+1)%NA]+C[p+(a+NA-1)%NA]));C[k]=Math.max(C[k],up-sl*G.dy);}
 // and it does not follow the waist in and out again: from the hips it goes up without a dent
 if(up)for(let r=1;r<NR;r++)for(let a=0;a<NA;a++){const k=r*NA+a;if(G.y0+r*G.dy<top)C[k]=Math.max(C[k],C[k-NA]-up*G.dy);}
 // a little smoother, all round and along
 const D=new Float32Array(C);for(let r=0;r<NR;r++)for(let a=0;a<NA;a++){const q=(i,j)=>D[Math.min(NR-1,Math.max(0,i))*NA+(j+NA)%NA];C[r*NA+a]=Math.max(R[r*NA+a]+tf(r)*.7,(q(r,a)*2+q(r,a+1)+q(r,a-1)+q(r+1,a)+q(r-1,a))/6);}
 return C;}
/* where a point of the body goes when it is cloth. o: t thickness, fit 0 (close) to 1 (wide), legs: trousers rather than a top */
const WR_SL=[1.1,.45,.17,.075,.03,0,-.03,-.06],wrSl=f=>{const u=clamp(f,0,1)/.15,i=Math.min(6,Math.floor(u));return WR_SL[i]+(WR_SL[i+1]-WR_SL[i])*Math.min(1,u-i);};   // how fast the cloth comes in again below the chest: tight, regular, wide
function wrMove(B,o){const K=B.K,tt=y=>o.t+(o.x?o.x(y):0),sl=wrSl(o.fit),ro=wrL(.25,1,clamp(o.fit*2,0,1)),Ct=wrFall(B.trunk,tt,o.legs?Math.max(.7,sl):sl,ro,1,B.s==='f'?1.32:1.37,o.legs?0:Math.max(.12,sl*1.3+.1),o.legs||o.tuck?0:K.hip),Ca=o.legs?null:wrFall(B.arm3,o.t,Math.max(-.02,wrSl(o.fit)*.9),1,-1,K.sx+.03),Cl=o.legs?wrFall(B.leg,tt,Math.max(-.03,wrSl(o.fit)*.45),.6,1,.8):null;
 if(o.tuck)for(let r=0,G=B.trunk;r<G.NR;r++){const y=G.y0+r*G.dy,k=1-wrS(K.wst-.01,K.wst+.10,y);if(k>0)for(let a=0;a<G.NA;a++){const i=r*G.NA+a;Ct[i]=wrL(Ct[i],G.R[i]+tt(y),k);}}
 if(Ca&&o.cuff!=null){const A=B.arm3;for(let r=0;r<A.NR;r++){const x=A.y0+r*A.dy,k=wrS(K.ex-.02,K.wx-.01,x)*o.cuff;for(let a=0;a<A.NA;a++){const i=r*A.NA+a;Ca[i]=wrL(Ca[i],A.R[i]+o.t+.006,k);}}}
 const CYm=B.s==='f'?1.34:1.39,mv=(x,y,z,nx,ny,nz,arm,out)=>{const ax=Math.abs(x),sg=x<0?-1:1,t1=o.legs?tt(y):o.t;let X=x+nx*t1,Y=y+ny*t1,Z=z+nz*t1;
  // the trunk: straight out from the middle, below the armpits
  const wa=wrS(.35,.7,arm),wt=(1-wa)*(1-wrS(B.s==='f'?1.34:1.39,B.s==='f'?1.42:1.47,y));
  const kl=o.legs?1-wrS(K.cr-.03,K.cr+.07,y):0;
  if(wt>0&&kl<1){const dz=z-B.ZC,r=Math.hypot(x,dz)||1e-4,a=Math.atan2(x,dz),d=wrAt(B.trunk,Ct,a,y)-wrAt(B.trunk,B.trunk.R,a,y);const q=wt*(1-kl);const sn=o.legs||o.tuck?0:wrS(K.hip+.03,K.hip-.05,y)*wrS(.03,.07,r),h=wrL(r+d,wrAt(B.trunk,Ct,a,y),sn);X+=(x/r*h-X)*q;Y+=(y-Y)*q*wrL(1,.7,wrS(1,1.15,y));Z+=(B.ZC+dz/r*h-Z)*q;}
  const wy=(1-wa)*(1-wt)*wrS(CYm-.0,CYm+.05,y);if(wy>0){const dy=y-B.CY,dz=z-B.ZC,h=Math.hypot(x,dz)||1e-5,d=Math.hypot(h,dy)||1e-4,e=Math.atan2(dy,h),a=Math.atan2(x,dz);if(e>B.yoke.y0){const D=Math.max(d,wrAt(B.yoke,B.yoke.R,a,e))+o.t*1.15,q=wy*wrS(B.yoke.y0,B.yoke.y0+.12,e);X+=(x*D/d-X)*q;Y+=(B.CY+dy*D/d-Y)*q;Z+=(B.ZC+dz*D/d-Z)*q;}}
  if(kl>0){const cz=B.lz(y),dx=ax-K.lx,dz=z-cz,r=Math.hypot(dx,dz)||1e-4,a=Math.atan2(dx,dz),d=wrAt(B.leg,Cl,a,y)-wrAt(B.leg,B.leg.R,a,y);let qx=ax+dx/r*d;if(qx<.0045)qx=.0045;X+=(sg*qx-X)*kl;Y+=(y-Y)*kl;Z+=(z+dz/r*d-Z)*kl;}
  if(wa>0&&Ca){const dy=y-K.ay,dz=z-K.az,r=Math.hypot(dy,dz)||1e-4,a=Math.atan2(dz,dy),d=Math.max(0,wrAt(B.arm3,Ca,a,ax)-wrAt(B.arm3,B.arm3.R,a,ax));const e=1-wrS(K.wx-.01,K.wx+.03,ax);X+=(x-X)*wa;Y+=(y+dy/r*wrL(o.t,d,e)-Y)*wa;Z+=(z+dz/r*wrL(o.t,d,e)-Z)*wa;}
  out[0]=X;out[1]=Y;out[2]=Z;return out;};mv.C=Ct;mv.L=Cl;return mv;}
/* one garment out of the body: what lies inside the pattern (f>0), cut exactly along its line, moved out, with a turned hem */
function wrShell(B,o){const V={pos:[],nor:[],uv:[],si:[],sw:[],al:[],L:[[],[],[],[],[]],n:0},own=[],m=[0,0,0],base=[],weld=new Map(),lodOf=[],tb=[B.bi('thigh_l'),B.bi('thigh_r')],pb=B.bi('pelvis');
 const push=(p,nr,ao,W4,arm,key,l)=>{const i=V.n++;o.move(p[0],p[1],p[2],nr[0],nr[1],nr[2],arm,m);if(o.after)o.after(m,p,nr);V.pos.push(m[0],m[1],m[2]);base.push(p[0],p[1],p[2]);V.nor.push(0,0,0);V.uv.push(PHO.uv?PHO.uv[0]:.5,PHO.uv?PHO.uv[1]:.5);for(const [b,w] of W4){V.si.push(b);V.sw.push(w);}V.al.push(o.zone(p[0],p[1],p[2]),ao,o.sew?o.sew(p[0],p[1],arm):0,137);own.push(key);lodOf.push(l);return i;};
 const w4=(q,y,x)=>{const M=new Map(),hg=o.hang?typeof o.hang==='function'?o.hang(y):.35:1;for(const [i,k] of q)for(let j=0;j<4;j++){const w=B.sw[i*4+j]*k;if(w>0)M.set(B.si[i*4+j],(M.get(B.si[i*4+j])||0)+w);}if(o.hang){const w=(M.get(tb[0])||0)+(M.get(tb[1])||0);if(w){const sw=typeof o.hang==='function'?hg:.42*wrS(B.K.hip+.03,B.K.hip-.10,y),v=typeof o.hang==='function'?w*hg:Math.min(w,sw),s=wrS(-.10,.10,x);if(typeof o.hang==='function'){for(const b of tb)M.set(b,(M.get(b)||0)*hg);}else{M.set(tb[0],v*s);M.set(tb[1],v*(1-s));}M.set(pb,(M.get(pb)||0)+w-v);}}const L=[...M].sort((a,b)=>b[1]-a[1]).slice(0,4),s=L.reduce((a,b)=>a+b[1],0)||1;while(L.length<4)L.push([0,0]);return L.map(([b,w])=>[b,w/s]);};
 const vi=new Map(),F=new Map(),fv=i=>{let v=F.get(i);if(v===undefined){v=cf(B.pos[i*3],B.pos[i*3+1],B.pos[i*3+2],i);if(B.hd[i]>.35)v=Math.min(v,(.45-B.hd[i])*.1);F.set(i,v);}return v;};let cf=o.f;
 const whole=i=>{let j=vi.get(i);if(j===undefined){vi.set(i,j=push([B.pos[i*3],B.pos[i*3+1],B.pos[i*3+2]],[B.nor[i*3],B.nor[i*3+1],B.nor[i*3+2]],B.ao[i],w4([[i,1]],B.pos[i*3+1],B.pos[i*3]),B.arm[i],'v'+B.W[i],0));}return j;};
 for(let l=0;l<5;l++){const I=B.Lc[l>2&&o.fine?2:l],E=new Map(),rim=[];if(l===3&&o.ff){cf=o.ff;F.clear();}
  const cut=(a,b)=>{const k=Math.min(B.W[a],B.W[b])+'_'+Math.max(B.W[a],B.W[b])+'_'+l;let j=E.get(k);if(j!==undefined)return j;const fa=fv(a),fb=fv(b);let t=clamp(fa/(fa-fb),0,1);{/* exactly on the line, also where the pattern bends between two points */let t0=0,t1=1,f0=fa,f1=fb;const P=B.pos;for(let n=0;n<4;n++){let v=cf(P[a*3]+(P[b*3]-P[a*3])*t,P[a*3+1]+(P[b*3+1]-P[a*3+1])*t,P[a*3+2]+(P[b*3+2]-P[a*3+2])*t,t<.5?a:b);const hd=B.hd[a]+(B.hd[b]-B.hd[a])*t;if(hd>.35)v=Math.min(v,(.45-hd)*.1);if((v>0)===(f0>0)){t0=t;f0=v;}else{t1=t;f1=v;}t=clamp(f0===f1?(t0+t1)/2:t0+(t1-t0)*f0/(f0-f1),t0,t1);}}const q=(A,c)=>[0,1,2].map(d=>A[a*3+d]+(A[b*3+d]-A[a*3+d])*t);const nr=q(B.nor),h=Math.hypot(...nr)||1;j=push(q(B.pos),nr.map(v=>v/h),Math.round(B.ao[a]+(B.ao[b]-B.ao[a])*t),w4([[a,1-t],[b,t]],B.pos[a*3+1]*(1-t)+B.pos[b*3+1]*t,B.pos[a*3]*(1-t)+B.pos[b*3]*t),B.arm[a]+(B.arm[b]-B.arm[a])*t,'e'+k,l);E.set(k,j);return j;};
  for(let t=0;t<I.length;t+=3){const v=[I[t],I[t+1],I[t+2]],g=v.map(fv),k=(g[0]>0?1:0)+(g[1]>0?1:0)+(g[2]>0?1:0);if(!k)continue;if(k===3){V.L[l].push(whole(v[0]),whole(v[1]),whole(v[2]));continue;}
   const P=[],R=[];for(let j=0;j<3;j++){const a=v[j],b=v[(j+1)%3];if(g[j]>0)P.push(whole(a));if((g[j]>0)!==(g[(j+1)%3]>0)){const c=cut(a,b);P.push(c);R.push([c,g[j]>0]);}}
   for(let j=1;j+1<P.length;j++)if(P[0]!==P[j]&&P[j]!==P[j+1]&&P[0]!==P[j+1])V.L[l].push(P[0],P[j],P[j+1]);
   if(R.length===2&&R[0][0]!==R[1][0])rim.push(R[0][1]?[R[0][0],R[1][0]]:[R[1][0],R[0][0]]);}
  // the edge of an armhole runs evenly, whatever pieces it was cut out of
  if(o.even&&l<3){const nb=new Map(),p=V.pos,ad=(a,b)=>{const e=nb.get(a);if(e)e.push(b);else nb.set(a,[b]);};for(const [a,b] of rim){ad(a,b);ad(b,a);}const go=[...nb].filter(([i,e])=>e.length===2&&o.even(base[i*3],base[i*3+1],base[i*3+2]));
   for(let n=0;n<12;n++){const k=n&1?-.52:.5,w=go.map(([i,[a,b]])=>[0,1,2].map(d=>p[i*3+d]+((p[a*3+d]+p[b*3+d])/2-p[i*3+d])*k));go.forEach(([i],j)=>{for(let d=0;d<3;d++)p[i*3+d]=w[j][d];});}}
  // the hem: the cloth turns in towards the body
  if(l<2&&o.rim!==0)for(const [a,b] of rim){const q=[a,b].map(i=>{const j=V.n++;const k=o.rim||.8;for(let d=0;d<3;d++)V.pos.push(V.pos[i*3+d]+(base[i*3+d]-V.pos[i*3+d])*k);base.push(0,0,0);V.nor.push(0,0,0);V.uv.push(V.uv[i*2],V.uv[i*2+1]);for(let d=0;d<4;d++){V.si.push(V.si[i*4+d]);V.sw.push(V.sw[i*4+d]);}V.al.push(V.al[i*4],70,V.al[i*4+2],137);own.push('r'+own[i]);lodOf.push(l);return j;}),e=[a,b].map(i=>{const j=V.n++;for(let d=0;d<3;d++)V.pos.push(V.pos[i*3+d]);base.push(0,0,0);V.nor.push(0,0,0);V.uv.push(V.uv[i*2],V.uv[i*2+1]);for(let d=0;d<4;d++){V.si.push(V.si[i*4+d]);V.sw.push(V.sw[i*4+d]);}V.al.push(V.al[i*4],150,V.al[i*4+2],137);own.push('h'+own[i]);lodOf.push(l);return j;});V.L[l].push(e[0],q[0],e[1],e[1],q[0],q[1]);}}
 // shading: over the seams, from the finest mesh; points only a coarser one has are shaded by that one
 const N=new Map(),acc=(k,x,y,z)=>{const e=N.get(k);if(e){e[0]+=x;e[1]+=y;e[2]+=z;}else N.set(k,[x,y,z]);};
 for(let l=0;l<5;l++)for(let t=0,I=V.L[l];t<I.length;t+=3){const [a,b,c]=[I[t],I[t+1],I[t+2]];if(l&&!(lodOf[a]===l||lodOf[b]===l||lodOf[c]===l))continue;const p=V.pos,x1=p[b*3]-p[a*3],y1=p[b*3+1]-p[a*3+1],z1=p[b*3+2]-p[a*3+2],x2=p[c*3]-p[a*3],y2=p[c*3+1]-p[a*3+1],z2=p[c*3+2]-p[a*3+2],X=y1*z2-z1*y2,Y=z1*x2-x1*z2,Z=x1*y2-y1*x2;for(const i of [a,b,c])if(lodOf[i]===l)acc(own[i],X,Y,Z);}
 for(let i=0;i<V.n;i++){const e=N.get(own[i])||[0,1,0],h=Math.hypot(e[0],e[1],e[2])||1;V.nor[i*3]=e[0]/h;V.nor[i*3+1]=e[1]/h;V.nor[i*3+2]=e[2]/h;}
 return V;}
/* rows of points joined into a skin (collars, hoods, shoes, skirts): rows[r][k]=[x,y,z,ao], W(r,k,p): which bones carry it */
function wrLoft(rows,W,z,o){o=o||{};const V={pos:[],nor:[],uv:[],si:[],sw:[],al:[],L:[[],[],[],[],[]],n:0},R=rows.length,C=rows[0].length,id=(r,k)=>r*C+k;for(let r=0;r<R;r++)for(let k=0;k<C;k++){const p=rows[r][k],w=W(r,k,p);V.pos.push(p[0],p[1],p[2]);V.nor.push(0,0,0);V.uv.push(PHO.uv?PHO.uv[0]:.5,PHO.uv?PHO.uv[1]:.5);for(let j=0;j<4;j++){V.si.push(w[j]?w[j][0]:0);V.sw.push(w[j]?w[j][1]:0);}V.al.push(typeof z==='function'?z(r,k):z,Math.round(255*(p[3]==null?1:p[3])),o.h?Math.round(255*o.h(r,k)):0,137);V.n++;}
 for(let l=0;l<5;l++){const kr=l>3?(o.r2||2)*2:l>1?(o.r2||2):1,kc=l===0?1:l===1?(o.c1||2):(o.c2||4);const RE=l>1&&o.far?o.far:R;for(let r=0;r<RE-1;){const r2=Math.min(RE-1,r+kr);for(let k=0;k<C-1;k+=kc){const k2=Math.min(C-1,k+kc),a=id(r,k),b=id(r,k2),c=id(r2,k),d=id(r2,k2);if(o.flip)V.L[l].push(a,b,c,b,d,c);else V.L[l].push(a,c,b,b,c,d);}r=r2;}}
 // shading
 const N=V.nor;for(let t=0,I=V.L[0],p=V.pos;t<I.length;t+=3){const a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3,x1=p[b]-p[a],y1=p[b+1]-p[a+1],z1=p[b+2]-p[a+2],x2=p[c]-p[a],y2=p[c+1]-p[a+1],z2=p[c+2]-p[a+2],X=y1*z2-z1*y2,Y=z1*x2-x1*z2,Z=x1*y2-y1*x2;for(const i of [a,b,c]){N[i]+=X;N[i+1]+=Y;N[i+2]+=Z;}}
 if(o.close)for(let r=0;r<R;r++){const a=id(r,0)*3,b=id(r,C-1)*3;for(let d=0;d<3;d++)N[a+d]=N[b+d]=N[a+d]+N[b+d];}
 for(let i=0;i<V.n;i++){const h=Math.hypot(N[i*3],N[i*3+1],N[i*3+2])||1;N[i*3]/=h;N[i*3+1]/=h;N[i*3+2]/=h;}return V;}
/* ---------- the patterns ----------
   t thickness, f fit, s sleeve (0 none, 1 to the wrist), n neck, h hem (above the hips), r ribbed cuffs and hem */
const WR_TOP={tee:{t:.0065,f:.42,s:.36,n:'crew',h:-.065},long:{t:.0065,f:.3,s:1,n:'crew',h:-.065},tank:{t:.0055,f:.3,s:0,n:'scoop',h:-.06},polo:{t:.007,f:.4,s:.38,n:'collar',h:-.06},shirt:{t:.007,f:.45,s:1,n:'collar',h:-.09},blouse:{t:.007,f:.5,s:1,n:'v',h:-.05},sweater:{t:.0145,f:.5,s:1,n:'crew',h:-.045,r:1},hoodie:{t:.018,f:.55,s:1,n:'hood',h:-.055,r:1},dress:{t:.0065,f:.22,s:.3,n:'scoop',h:.02}};
const WR_JAC={denim:{t:.013,f:.4,h:-.03,l:'collar'},leather:{t:.013,f:.3,h:-.02,l:'collar'},bomber:{t:.02,f:.65,h:-.03,l:'rib',r:1},blazer:{t:.012,f:.28,h:-.09,l:'lapel'},coat:{t:.018,f:.35,h:.02,l:'lapel',d:.62},cardigan:{t:.014,f:.5,h:-.085,l:'none',r:1},hoodie:{t:.017,f:.55,h:-.055,l:'hood',r:1},vest:{t:.012,f:.25,h:-.03,l:'none',s:0},puffer:{t:.034,f:.6,h:-.05,l:'high',r:1}};
const WR_BOT={jeans:{t:.0075,f:.27,e:0},trousers:{t:.0075,f:.33,e:0},joggers:{t:.011,f:.45,e:.02,r:1},leggings:{t:.0035,f:0,e:.03},shorts:{t:.0085,f:.55,l:.48}};
const WR_SKIRT={skirt:{l:.5,fl:.24},pencil:{l:.55,fl:.02},pleated:{l:.45,fl:.32,pl:.075},longskirt:{l:.96,fl:.2},dress:{l:.55,fl:.26}};
const WR_SHOE=['sneakers','hightops','boots','shoes','flats','sandals','bare'];
const wrQ=(v,q)=>Math.round(v/q)*q;
/* the numbers that decide a cut, coarse enough that people share them */
function wrCut(w,s,m,hair){const K=WR_K[s],T=WR_TOP[w.t]||WR_TOP.tee,J=w.j&&WR_JAC[w.j.k]||null,b=w.b||{},sk=w.t==='dress'?'dress':WR_SKIRT[b.k]?b.k:null,H=w.h&&WR_SHOE.includes(w.h.k)?w.h.k:'sneakers';
 const fit=(d,v)=>wrQ(clamp(d-(s==='f'?.12:0)+(+v||0)*.45,0,1),.15),c={s,m:m?1:0,T:w.t in WR_TOP?w.t:'tee',tt:T.t,tf:fit(T.f,w.f),ts:wrQ(w.s==null?T.s:clamp(+w.s,0,1),.08),n:w.n||T.n,th:wrQ(K.hip+T.h,.005),tk:w.tk&&w.t!=='dress'?1:0,hr:T.r?1:0};
 if(c.ts>.88)c.ts=1;if(c.ts>0&&c.ts<.16)c.ts=.16;if(c.T==='tank'){c.ts=0;if(c.n==='scoop')c.n='tank';}if(c.T==='hoodie')c.n='hood';if(c.n==='hood'&&J)c.n=w.j.k==='hoodie'?'crew':'hood';
 if(J){c.J=w.j.k;c.jt=J.t;c.jf=fit(J.f,w.j.f);c.js=J.s===0?0:1;c.jl=J.l;c.tf=Math.min(c.tf,wrQ(Math.max(0,c.jf-.15),.15));c.jh=wrQ(K.hip+J.h,.005);c.jo=w.j.o?1:0;c.jd=J.d||0;}
 if(sk){const S=WR_SKIRT[sk],q=w.t==='dress'?w:b;if(w.tg||w.t==='dress'&&b.k==='leggings')c.tg=1;c.S=sk;c.sl=wrQ(clamp(q.l==null?S.l:+q.l,.32,1),.08);c.sf=S.fl;c.sp=S.pl||0;}
 else{const Q=WR_BOT[b.k]||WR_BOT.trousers;c.B=b.k in WR_BOT?b.k:'trousers';c.bt=Q.t;c.bf=fit(Q.f,b.f);c.bl=wrQ(b.l==null?Q.l==null?1:Q.l:clamp(+b.l,.3,1),.08);if(c.B!=='shorts'&&c.bl>.85)c.bl=1;c.be=Q.e||0;c.br=Q.r||0;}
 if(c.n==='hood'||c.jl==='hood'){if(hair)c.hl=hair;if(w.st==='-')c.ns=1;}
 c.H=H;c.x=['scarf','tie','bowtie','necklace'].filter(k=>w.x&&w.x[k]).join('+');c.key=JSON.stringify(c);return c;}
const wrKey=k=>{const G=WEAR.geo.get(k);if(G)return G.c;const c=JSON.parse(k);c.key=k;return c;};
/* all the pieces of one outfit, for one kind of body, and the skin that still shows */
function wrOutfit(c){let G=WEAR.geo.get(c.key);if(G){G.at=T;return G;}const B=wrBody(c.s,c.m),K=B.K,f=c.s==='f',out=[],cover=[],W=n=>B.bi(n),bS=W('spine_03'),bN=W('neck_01'),bP=W('pelvis');
 /* the hole for the head. Positive: cloth */
 // height of the body over (x,z) near the neck, and the slanting plane the neckline lies in
 const nk=B.nk||(B.nk=(()=>{const o=[],p=B.pos,I=B.L[0];for(let i=0;i<I.length;i+=3)if(!(p[I[i]*3+1]<1.25||Math.abs(p[I[i]*3])>.26))o.push(I[i],I[i+1],I[i+2]);return new Int32Array(o);})());
 const hgt=(x,z)=>{let y=-1;const p=B.pos,I=nk;for(let i=0;i<I.length;i+=3){const a=I[i]*3,b=I[i+1]*3,d=I[i+2]*3;if(B.hd[I[i]]>.4)continue;const x1=p[a],z1=p[a+2],x2=p[b]-x1,z2=p[b+2]-z1,x3=p[d]-x1,z3=p[d+2]-z1,D=x2*z3-x3*z2;if(Math.abs(D)<1e-9)continue;const u=((x-x1)*z3-(z-z1)*x3)/D,v=((z-z1)*x2-(x-x1)*z2)/D;if(u<-.01||v<-.01||u+v>1.01)continue;const Y=p[a+1]+u*(p[b+1]-p[a+1])+v*(p[d+1]-p[a+1]);if(Y>y&&Y<K.ny+.03)y=Y;}return y<0?K.ny-.03:y;};
 const zc=K.nz-.012,NK={crew:[.008,.030,.018],high:[.004,.020,.020],tie:[.003,.018,.022],collar:[.007,.030,.020],v:[.012,.044,.016],deep:[.014,.050,.016],scoop:[.040,.095,-.002],tank:[.036,.100,-.040]};
 const neckQ=(kind,grow)=>{const [w,fd,bk]=NK[kind]||NK.crew,g=grow||0,R=K.nr+w+g,Y0=hgt(R,zc);return (x,y,z)=>{const dz=z-zc;let r=Math.hypot(x,dz)||1e-5;const c=dz/r;if(kind==='tank'&&dz<0)r=Math.pow(Math.pow(Math.abs(x),3.5)+Math.pow(-dz,3.5),.2857);/* (a round bow behind, not a point) */return ((r-R)+(Y0-(c>0?c*c*fd:-c*c*bk)-y))*.7;};};
 // cloth lies straight over the furrow of the spine and the hollows of the collarbones: where it ends is told by where it will lie, not by the skin below it (it stood up in a point at the nape)
 const lies=(x,y,z,th)=>{const dy=y-B.CY,dz=z-B.ZC,h=Math.hypot(x,dz)||1e-5,d=Math.hypot(h,dy)||1e-4,e=Math.atan2(dy,h);if(e<B.yoke.y0+.12)return [x,y,z];const k=Math.min(1.3,(Math.max(d,wrAt(B.yoke,B.yoke.R,Math.atan2(x,dz),e))+th*1.15)/d);return [x*k,B.CY+dy*k,B.ZC+dz*k];};
 const neck=(kind,grow,th)=>{const Q=neckQ(kind,grow);return (x,y,z)=>{const ax=Math.abs(x);if(y<1.22||ax>.2)return 1;const l=lies(x,y,z,th);let q=Q(l[0],l[1],l[2]);if(z>zc&&(kind==='v'||kind==='deep'||kind==='collar')){const yv=K.ny-(kind==='v'?.155:kind==='deep'?.30:.092),w=(y-yv)/(K.ny-.03-yv)*(kind==='deep'?.082:kind==='v'?.066:.034);q=Math.min(q,(ax-w)*.95);}return q;};};
 /* walking over the cloth away from the neckline: a the way to go (0 to the front), s how far (below 0: up the neck), h how high above the cloth */
 const lying=(V,t)=>{const Y=B.yoke,p=V.pos,I=V.L[0],L=[],R=new Float32Array(Y.R.length);for(let i=0;i<I.length;i+=3){const a=I[i],b=I[i+1],d=I[i+2];if(Math.max(p[a*3+1],p[b*3+1],p[d*3+1])>B.CY&&Math.abs(p[a*3])<.32)L.push([a,b,d]);}
  const F=wrFan(p,L,B.ZC,Y.NA);for(let r=0;r<Y.NR;r++){const e=Y.y0+r*Y.dy,c=Math.cos(e),s=Math.sin(e);for(let k=0;k<Y.NA;k++){const a=k/Y.NA*TAU,b=Y.R[r*Y.NA+k]+t,h=wrRay(p,F[k],0,B.CY,B.ZC,Math.sin(a)*c,s,Math.cos(a)*c);R[r*Y.NA+k]=h>b-.05?h:h>0?b-.05:-b;}}
  // where there is no cloth (the hole for the head) it goes on as the neck does, joined on smoothly
  for(let k=0;k<Y.NA;k++){let d=0;for(let r=0;r<Y.NR;r++){const i=r*Y.NA+k,b=Y.R[i]+t;if(R[i]>0)d=R[i]-b;else{R[i]=b+d;d*=.6;}}}
  return {R,NA:Y.NA,NR:Y.NR,y0:Y.y0,dy:Y.dy};};
 const cape=(kind,grow,G)=>{const Q=neckQ(kind,grow),Y=G,E0=new Map();const at=(a,e)=>wrAt(Y,Y.R,a,e),pt=(a,e,h)=>{const D=at(a,e)+h,c=Math.cos(e);return [Math.sin(a)*c*D,B.CY+Math.sin(e)*D,B.ZC+Math.cos(a)*c*D];};
  const start=a=>{const k=Math.round(a*1e4);let e=E0.get(k);if(e!==undefined)return e;let lo=.5,hi=1.5;for(let i=0;i<22;i++){const m=(lo+hi)/2,p=pt(a,m,0);if(Q(p[0],p[1],p[2])<0)hi=m;else lo=m;}e=(lo+hi)/2;E0.set(k,e);return e;};
  return (a,s,h)=>{let e=start(a),p=pt(a,e,0),d=0;if(s<0){const u=-s,y=kind==='high'?p[1]+(K.ny+.049-.011*Math.cos(a)-p[1])*u/.052:p[1]+u*.96,z0=B.NZ(p[1]),z1=B.NZ(y),b=Math.atan2(p[0],p[2]-z0),r0=Math.hypot(p[0],p[2]-z0),yy=Math.min(y,K.ny+.057),rn=wrAt(B.collar,B.collar.R,b,yy)+.0025,r=Math.max(rn,Math.min(r0,wrAt(B.collar,B.collar.F,b,yy)+.002),wrL(r0,rn,Math.min(1,u/.034)))+h;return [Math.sin(b)*r,y,z1+Math.cos(b)*r];}
   const L=s;let sp=.02;while(d<L){const e2=e-sp;if(e2<Y.y0)break;const q=pt(a,e2,0),l=Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]);if(l>.005&&sp>.0004){sp/=2;continue;}if(d+l>=L){e-=sp*(L-d)/Math.max(l,1e-6);d=L;break;}e=e2;p=q;d+=l;}return pt(a,e,h||0);};};
 const armhole=(x,y,wd)=>{if(y<K.ay-.2)return 1;const ax=Math.abs(x),a=K.ay+.045,b=K.ay-.125;return wrL(K.sx-(f?-.006:.004),wd,wrS(b,a,y))-ax;};
 const hem=c.tk||c.S==='dress'?K.wst-(c.S?.011:.03):c.th,xe=K.sx+(K.wx-.008-K.sx)*c.ts;
 const nt=c.n==='hood'?'crew':c.n==='collar'?(/tie/.test(c.x)?'tie':'collar'):c.n,nT=neck(nt,nt==='tank'?-.003:0,c.tt);
 // where the legs part there is no body to cut the cloth out of: cut above it, and let the hem down to its length
 const cutY=h=>Math.max(h,K.cr+(f?.034:.06)),down=(h,mv)=>{const q=cutY(h)-h;return q>0?(m,p)=>{if(p[1]>1.1)return;const k=wrS(K.hip+.05,cutY(h),p[1]);if(!k)return;m[1]-=q*k;const dz=m[2]-B.ZC,d=Math.hypot(m[0],dz)||1e-4,R=wrAt(B.trunk,mv.C,Math.atan2(m[0],dz),m[1]);if(R>d&&d>.03){m[0]*=R/d;m[2]=B.ZC+dz*R/d;}}:null;};   // (as wide there as the cloth above it)
 const aw=c.T==='tank'?K.nr+(NK[nt]||NK.crew)[0]+(nt==='tank'||nt==='v'?f?.032:.044:f?.046:.060):K.sx-(f?.045:.056),even=c.ts>0?null:(x,y)=>Math.abs(armhole(x,y,aw))<.002;
 const fTop=(x,y,z)=>Math.min(y-cutY(hem),nT(x,y,z),c.ts>0?xe-Math.abs(x):armhole(x,y,aw));
 const fFar=c.ts>0||c.J||aw>K.sx-.03?null:(x,y,z)=>Math.min(y-cutY(hem),nT(x,y,z),armhole(x,y,K.sx-.012));
 const jx=c.js?K.wx-.004:0,nJ=c.J?neck(c.jl==='lapel'?(c.jo?'v':'deep'):c.jl==='high'?'high':'crew',.008,c.tt+c.jt):null,gap=y=>c.jo?wrL(.052,.030,wrS(c.jh,K.ny-.06,y)):-1;
 const fJac=c.J?(x,y,z)=>Math.min(y-cutY(c.jh),nJ(x,y,z),c.js?jx-Math.abs(x):armhole(x,y,K.sx-.03),z>B.ZC&&Math.abs(x)<.2?Math.abs(x)-gap(y):1):null;
 // under a jacket only what shows is made
 const fIn=c.J?(x,y,z)=>{const s=c.js?1:0,ax=Math.abs(x);let v=Math.max(Math.min(z-B.ZC,(c.jo?.095:c.jl==='lapel'?.085*wrS(K.ny-.34,K.ny-.1,y)+.012:-1)-ax),Math.min(y-(K.ny-.075),K.nr+.055-ax));if(!s)v=Math.max(v,ax-(K.sx-.075));return Math.min(fTop(x,y,z),v);}:fTop;
 const sleeve=(x,y)=>Math.abs(x)>K.sx+.004&&y>1.2?1:0,sew=(x,y,a)=>Math.round(255*clamp(Math.min(.5+(Math.abs(x)-K.sx-.004)*12.5,.5+(a-.25)*1.5,(y-1.2)*25),0,1));   // (sew: which side of the armhole, half is the seam)
 let MV=null,MJ=null;const e2={get M(){return MJ||MV;}};
 {const und=y=>c.tk?0:.0095*(1-wrS(hem+.03,hem+.075,y)),mv=wrMove(B,{t:c.tt,fit:c.tf,x:und,tuck:c.tk,cuff:c.ts>=1?(c.hr?1:.8):0});MV=mv;out.push(wrShell(B,{f:fIn,ff:fFar,fine:c.J&&c.jo,move:mv,zone:sleeve,sew,hang:1,even,after:down(hem,mv)}));cover.push(fTop);if(fFar)fTop.far=fFar;
  // ribbed ends pull the cloth in: over a sweater, a hoodie, a bomber
  if(c.J){const mj=wrMove(B,{t:c.tt+c.jt,fit:c.jf,x:y=>.006*(1-wrS(c.jh+.03,c.jh+.075,y))+(c.tk?.009*(1-wrS(K.wst,K.wst+.05,y)):0),cuff:(WR_JAC[c.J]||{}).r?1:.7});MJ=mj;out.push(wrShell(B,{f:fJac,fine:c.jo,move:mj,zone:()=>2,sew,hang:1,after:down(c.jh,mj)}));cover.push(c.jo?null:fJac);}}
 const top=c.J?{t:c.tt+c.jt,fit:c.jf}:{t:c.tt,fit:c.tf};
 // a point on the cloth over the shoulders, straight above (x,z)
 const over=(x,z,t)=>{let y=-1;const p=B.pos,I=nk;for(let i=0;i<I.length;i+=3){const a=I[i]*3,b=I[i+1]*3,d=I[i+2]*3;const x1=p[a],z1=p[a+2],x2=p[b]-x1,z2=p[b+2]-z1,x3=p[d]-x1,z3=p[d+2]-z1,D=x2*z3-x3*z2;if(Math.abs(D)<1e-9)continue;const u=((x-x1)*z3-(z-z1)*x3)/D,v=((z-z1)*x2-(x-x1)*z2)/D;if(u<-.01||v<-.01||u+v>1.01)continue;const Y=p[a+1]+u*(p[b+1]-p[a+1])+v*(p[d+1]-p[a+1]);if(Y>y&&Y<K.ny+.03)y=Y;}return y<0?K.ny-.03:y+t;};
 const surf=V=>{const p=V.pos,I=V.L[0],F=[];for(let t=0;t<I.length;t+=3){const a=I[t]*3,b=I[t+1]*3,d=I[t+2]*3;if(p[a+2]>B.ZC&&Math.abs(p[a])<.2&&p[a+1]>.9)F.push([a,b,d,Math.min(p[a+1],p[b+1],p[d+1]),Math.max(p[a+1],p[b+1],p[d+1])]);}return (x,y)=>{let z=-9;for(const [a,b,d,l,h] of F){if(y<l||y>h)continue;const x1=p[a],y1=p[a+1],x2=p[b]-x1,y2=p[b+1]-y1,x3=p[d]-x1,y3=p[d+1]-y1,D=x2*y3-x3*y2;if(Math.abs(D)<1e-10)continue;const u=((x-x1)*y3-(y-y1)*x3)/D,v=((y-y1)*x2-(x-x1)*y2)/D;if(u<-.02||v<-.02||u+v>1.02)continue;z=Math.max(z,p[a+2]+u*(p[b+2]-p[a+2])+v*(p[d+2]-p[a+2]));}return z;};};
 const zIn=surf(out[0]),zOut=c.J?surf(out[1]):zIn,onF=(x,y,z0)=>{let z=zOut(x,y);if(z<-1)z=zOut(x+.012,y);if(z<-1)z=zIn(x,y)+(c.J?c.jt:0);return z<-1?z0:z;};
 // what lies on the shoulders moves with them: the bones of the body right underneath, evened out
 const near=[];{const p=B.pos,S=new Set(B.L[0]);for(const i of S)if(B.hd[i]<.6&&p[i*3+1]>1.2&&Math.abs(p[i*3])<.3)near.push(i);}
 const upW=(r,k,q)=>{const p=B.pos,D=[];for(const i of near){const d=(p[i*3]-q[0])**2+(p[i*3+1]-q[1])**2+(p[i*3+2]-q[2])**2;if(D.length<9||d<D[8][0]){D.push([d,i]);D.sort((a,b)=>a[0]-b[0]);if(D.length>9)D.pop();}}
  const M=new Map();for(const [d,i] of D){const v=1/(d+2e-4);for(let j=0;j<4;j++){const w=B.sw[i*4+j]*v;if(w>0)M.set(B.si[i*4+j],(M.get(B.si[i*4+j])||0)+w);}}const L=[...M].sort((a,b)=>b[1]-a[1]).slice(0,4),s=L.reduce((a,b)=>a+b[1],0)||1;return L.map(([b,w])=>[b,w/s]);};
 const go=(N,a0,a1)=>{const R=[];for(let k=0;k<=N;k++)R.push(wrL(a0,a1,k/N));return R;};
 // along the neckline the cloth hangs on the same bones as the band or the collar that lies on it, and nothing stands out above it
 const trim=(V,G,kind,grow,all)=>{const C=cape(kind,grow,G),Q=neckQ(kind,grow),p=V.pos,done=new Map();for(let i=0;i<V.n;i++){const x=p[i*3],y=p[i*3+1],z=p[i*3+2];if(y<1.3||Math.abs(x)>.16||!all&&z>zc)continue;const v=Q(x,y,z);if(v>.03)continue;
   if(v<-.0008){const dy=y-B.CY,dz=z-B.ZC,a=Math.atan2(x,dz),h=Math.hypot(x,dz),q=C(a,.0006,clamp(Math.hypot(h,dy)-wrAt(G,G.R,a,Math.atan2(dy,h)),-.012,.002));if(Math.hypot(q[0]-x,q[1]-y,q[2]-z)<.03){p[i*3]=q[0];p[i*3+1]=q[1];p[i*3+2]=q[2];}}
   const k=1-wrS(.012,.03,v),key=Math.round(x*2e3)+'_'+Math.round(y*2e3)+'_'+Math.round(z*2e3);let w=done.get(key);if(!w)done.set(key,w=upW(0,0,[x,y,z]));const M=new Map();for(let j=0;j<4;j++){const s=V.sw[i*4+j]*(1-k);if(s>0)M.set(V.si[i*4+j],(M.get(V.si[i*4+j])||0)+s);}for(const [b,s] of w)M.set(b,(M.get(b)||0)+s*k);
   const L=[...M].sort((a,b)=>b[1]-a[1]).slice(0,4),s=L.reduce((a,b)=>a+b[1],0)||1;for(let j=0;j<4;j++){V.si[i*4+j]=L[j]?L[j][0]:0;V.sw[i*4+j]=L[j]?L[j][1]/s:0;}}};
 const tT=lying(out[0],c.tt),tJ=c.J?lying(out[1],c.tt+c.jt):tT,jk=c.jl==='lapel'?(c.jo?'v':'deep'):c.jl==='high'?'high':'crew';
 trim(out[0],tT,nt,nt==='tank'?-.003:0,/crew|scoop|tank/.test(nt));
 // [how far from the neckline, how high above the cloth, light] in a row of steps
 const lay=(C,A,St,fn)=>St.map((q,m)=>A.map((a,k)=>{const e=fn?fn(q,k,A.length-1,m):q,p=C(a,e[0],e[1]);if(e[3]){p[1]+=e[3];}p.push(e[2]);return p;}));
 // the band round the neck of a T-shirt or a sweater
 if((c.n==='crew'||c.n==='scoop'||c.n==='tank')&&!(c.J&&!c.jo&&c.jl!=='lapel')){const C=cape(c.n,0,tT),w=c.hr?.019:c.n==='crew'?.014:.008;out.push(wrLoft(lay(C,go(36,0,TAU),[[-.004,-.006,.5],[-.004,.0030,.9],[w*.5,.0042,1],[w,.0012,.9]]),upW,7,{close:1,c1:2,c2:4,r2:3}));}
 // a shirt collar: it stands up behind and lies down in front, with two points
 if(c.n==='collar'&&c.T!=='dress'){const tie=/tie/.test(c.x),C=cape(tie?'tie':'collar',0,tT),g=tie?.12:.40,N=32,pt=k=>Math.pow(Math.abs(k/N*2-1),7),bk=k=>1-Math.abs(k/N*2-1);
  out.push(wrLoft(lay(C,go(N,g,TAU-g),[[.002,-.004,.6],[-.024,.0015,.85],[-.028,.0045,1],[-.020,.0105,1],[.012,.0100,1],[.030,.0055,1],[.0315,.0015,.25]],(q,k,n,m)=>{const e=q.slice();if(m>=5)e[0]+=.034*pt(k)-.004*bk(k);if(m===4)e[0]+=.016*pt(k);return e;}),upW,7,{c1:2,c2:5}));}
 if(c.n==='high'){const C=cape('high',0,tT);out.push(wrLoft(lay(C,go(28,0,TAU),[[.004,-.003,.7],[-.030,.004,1],[-.052,.005,1],[-.050,-.004,.5]]),upW,7,{close:1,c2:3}));}
 // a hood that lies behind: it stands up softly round the neck, comes together at the throat and hangs down the back like a bag. In front its two strings
 if(c.n==='hood'||c.J&&c.jl==='hood'){const own=c.J&&c.jl==='hood',C=cape('crew',own?.008:0,own?tJ:tT),g=own&&c.jo?.50:0,N=44,A=go(N,g,TAU-g),
   PF=[[.002,-.004,.35],[-.007,.003,.55],[-.013,.009,.85],[-.010,.0155,1],[.001,.019,1],[.013,.017,1],[.022,.0115,.92],[.027,.0045,.7],[.025,-.003,.4]],PS=[[0,-.004,.35],[-.020,.004,.5],[-.036,.010,.85],[-.036,.021,1],[-.014,.031,1],[.013,.031,1],[.035,.021,.95],[.049,.008,.75],[.046,-.003,.4]],PB=[[-.002,-.004,.3],[-.024,.006,.4],[-.043,.014,.8],[-.043,.032,1],[-.012,.053,1],[.045,.060,1],[.103,.052,.96],[.146,.026,.8],[.140,-.002,.45]],dp=[0,.7,1,1,.7,.3,0,0,0],
   bk=A.map(a=>wrS(-.28,-.90,Math.cos(a))),sd=A.map(a=>wrS(.96,.25,Math.cos(a))),di=A.map(a=>g?0:wrS(.90,.998,Math.cos(a))),pr=(m,k)=>{const e=[0,1,2].map(d=>wrL(wrL(PF[m][d],PS[m][d],sd[k]),PB[m][d],bk[k]));e[0]+=.011*di[k]*dp[m];if(c.hl){const u=c.hl>1?.45:1,v=Math.max(bk[k],c.hl>1?0:sd[k]*wrS(.1,-.3,Math.cos(A[k])));e[1]=wrL(e[1],PF[m][1]*.9,u*v);if(m<5)e[0]=wrL(e[0],PF[m][0],u*v);}return e;},
   // (between the rows that are told a round line goes through them)
   M=17,line=k=>{const Q=PF.map((q,m)=>pr(m,k)),o=[];for(let r=0;r<M;r++){const u=r/(M-1)*8,i=Math.min(7,Math.floor(u)),v=u-i,a=Q[Math.max(0,i-1)],b=Q[i],d=Q[i+1],e=Q[Math.min(8,i+2)];o.push([0,1,2].map(n=>.5*(2*b[n]+(d[n]-a[n])*v+(2*a[n]-5*b[n]+4*d[n]-e[n])*v*v+(3*b[n]-a[n]-3*d[n]+e[n])*v*v*v)));}return o;},
   Ls=A.map((a,k)=>{const q=C(a,0,0),d=Math.hypot(q[0],q[1]-B.CY,q[2]-B.ZC);return line(k).map(e=>{const h=e[1]*(1+.06*Math.sin(a*5+1)*(1-di[k])),u=e[0]<0?wrS(0,.034,-e[0]):0,p=C(a,e[0],e[0]<0?0:h);/* (up the neck it stands off to the side, on the shoulder upwards: the one turns into the other) */if(e[0]<0){const n=[wrL(q[0]/d,Math.sin(a),u),wrL((q[1]-B.CY)/d,0,u),wrL((q[2]-B.ZC)/d,Math.cos(a),u)],l=Math.hypot(n[0],n[1],n[2]);for(let j=0;j<3;j++)p[j]+=n[j]/l*h;}p.push(clamp(e[2],.3,1));return p;});}),rows=[];for(let r=0;r<M;r++)rows.push(Ls.map(l=>l[r]));
  // (the bag behind hangs on the back alone: it does not follow the shoulders)
  out.push(wrLoft(rows,(r,k,p)=>{const b=bk[k]*.9;return upW(r,k,b>.02?[p[0]*(1-.6*b),wrL(p[1],K.ny-.045,b),wrL(p[2],-.115,b)]:p);},own?2:7,{close:g?0:1,c1:2,c2:4,r2:4}));
  if(!c.ns)for(const sg of [1,-1]){const q=C(sg*(g?g+.06:.34),.019,.0135),n=9,l=sg>0?.128:.114,R=[];for(let r=0;r<n;r++){const u=r/(n-1),x=q[0]+sg*.003*Math.sin(u*2.6),y=q[1]-l*u,w=r===n-1?.0052:r===n-2?.0056:.0030,z=wrL(q[2],onF(x,y,q[2])+.0036,wrS(0,.30,u));R.push([[x-w,y,z-.001,.8],[x,y,z+.0026,1],[x+w,y,z-.001,.8]]);}out.push(wrLoft(R,upW,5,{flip:1,far:1}));}}
 if(c.J&&(c.jl==='collar'||c.jl==='rib'||c.jl==='high')){const C=cape(jk,.008,tJ),N=30,g=c.jo?.62:.20,A=go(N,g,TAU-g),e=k=>Math.pow(Math.abs(k/N*2-1),6);
  if(c.jl==='collar')out.push(wrLoft(lay(C,A,[[.004,-.004,.6],[-.024,.003,.85],[-.030,.007,1],[-.020,.0145,1],[.016,.0130,1],[.044,.0065,1],[.0455,.0015,.3]],(q,k,n,m)=>{const v=q.slice();if(m>=5)v[0]+=.022*e(k);if(m===4)v[0]+=.010*e(k);return v;}),upW,2,{c1:2,c2:5}));
  else{const h=c.jl==='high'?.054:.024;out.push(wrLoft(lay(C,A,[[.006,-.003,.7],[.002,.004,.95],[-h*.6,.005,1],[-h,.003,1],[-h*.9,-.004,.5]]),upW,c.jl==='rib'?5:2,{c2:5}));}}
 // the lapels of a jacket or a coat, and the collar they grow out of
 if(c.J&&c.jl==='lapel'){const yv=K.ny-(c.jo?.155:.30),n=9,C=cape(jk,.008,tJ);for(const sg of [1,-1]){const R=[];for(let r=0;r<=n;r++){const u=r/n,y=wrL(yv-.004,K.ny-.060,u),w0=(y-yv)/(K.ny-.03-yv)*(c.jo?.066:.082)+.002,wd=wrL(.004,.050,wrS(0,.72,u))*(u>.8?.9:1),zf=x=>onF(sg*x,y,K.nz+.05);
   R.push([[sg*(w0-.003),y,zf(w0+.004)-.003,.5],[sg*(w0+.001),y,zf(w0+.004)+.006,1],[sg*(w0+wd*.5),y-.004*u,zf(w0+wd*.5)+.0075,1],[sg*(w0+wd),y-.010*u,zf(w0+wd)+.0060,1],[sg*(w0+wd+.002),y-.010*u,zf(w0+wd)-.001,.3]]);}
   out.push(wrLoft(R,upW,2,{flip:sg>0?1:0,c1:1,c2:2,r2:3}));}
  const N=28,g=.74,e=k=>Math.pow(Math.abs(k/N*2-1),5);out.push(wrLoft(lay(C,go(N,g,TAU-g),[[.006,-.004,.6],[-.018,.002,.85],[-.022,.006,1],[-.012,.0115,1],[.020,.0105,1],[.042,.0060,1],[.0435,.0010,.3]],(q,k,n2,m)=>{const v=q.slice();if(m>3)v[0]+=.010*e(k);return v;}),upW,2,{c1:2,c2:5}));}
 return wrOutfit2(c,B,out,cover,{zIn,zOut,K,f,W,bS,bN,bP,fJac,MV,MJ,upW,cape,go,tT,tJ,jk,hem,top});}
/* ---------- from the waist down, and the skin that still shows ---------- */
const WR_FT={m:[[-.15,.120,.010],[-.14,.120,.024],[-.11,.122,.034],[-.08,.121,.040],[-.05,.123,.043],[-.02,.130,.046],[.01,.132,.050],[.04,.134,.054],[.07,.134,.054],[.10,.126,.048],[.13,.112,.032],[.15,.108,.012]],f:[[-.15,.118,.010],[-.14,.118,.022],[-.11,.120,.034],[-.08,.120,.042],[-.05,.124,.044],[-.02,.128,.046],[.01,.129,.050],[.04,.128,.055],[.07,.125,.055],[.10,.111,.045],[.13,.098,.030],[.15,.094,.012]]};
const wrPt=(L,z,k)=>{for(let i=1;i<L.length;i++)if(z<=L[i][0]||i===L.length-1){const t=clamp((z-L[i-1][0])/(L[i][0]-L[i-1][0]),0,1);return L[i-1][k]+(L[i][k]-L[i-1][k])*t;}return 0;};
function wrOutfit2(c,B,out,cover,e){const {K,f,W,bS,bN,bP}=e,bT=[W('thigh_l'),W('thigh_r')],bC=[W('calf_l'),W('calf_r')],bF=[W('foot_l'),W('foot_r')],bB=[W('ball_l'),W('ball_r')],shoe=c.H,hiShoe=shoe==='boots'?(c.S||c.B==='leggings'||c.bl<1?.27:.125):shoe==='hightops'?.12:0;
 const yOf=l=>wrL(K.hip,K.ank,l),yT=c.S==='dress'||c.tk&&(!c.J||c.jo)?K.wst:Math.min(K.wst,Math.max(c.tk?0:e.hem,c.J?c.jh:0)+.075);
 // how wide the hips and both legs are together, seen from the middle, at a height
 const girth=(a,y)=>{const r=y>.78?wrAt(B.trunk,B.trunk.R,a,y):0;let m=0;if(y<K.cr+.03){const sa=Math.sin(a),ca=Math.cos(a),yy=Math.max(.1,y);for(const sg of [-1,1])for(let j=-3;j<=3;j++){const b=a+j*.35,R=wrAt(B.leg,B.leg.R,sg<0?-b:b,yy);m=Math.max(m,(sg*K.lx+R*Math.sin(b))*sa+(B.lz(yy)-B.ZC+R*Math.cos(b))*ca);}}return Math.max(r,m);};
 const tuck=(y0,d,h)=>{const p=out[0].pos;for(let i=0;i<p.length;i+=3)if(p[i+1]<y0-.001&&p[i+1]>y0-.06&&Math.abs(p[i])<.3){const q=p[i+2]-B.ZC,r=Math.hypot(p[i],q)||1,s=1-d*wrS(y0-.001,y0-h,p[i+1])/r;p[i]*=s;p[i+2]=B.ZC+q*s;}};
 const skirt=(y0,y1,t,fl,pl,zone,open,under,hug)=>{const N=44,R=Math.max(5,Math.round((y0-y1)/.05)),g=open||0,C=[],rows=[],a0=g,a1=TAU-g,ring=new Float32Array(N);let H=null;
  // (as wide as what is tucked into it really is there, all round)
  if(hug)for(let i=0,p=out[0].pos;i<p.length;i+=3)if(Math.abs(p[i+1]-y0)<.024&&Math.abs(p[i])<.3){const q=p[i+2]-B.ZC,r=Math.hypot(p[i],q),a=Math.atan2(p[i],q),k=Math.floor(a/TAU*N+N),d=Math.min(.02,r-wrAt(B.trunk,hug,a,p[i+1]));for(let j=0;j<2;j++)ring[(k+j)%N]=Math.max(ring[(k+j)%N],d);}
  // (what is tucked in lies closer once it is under the waistband: its edge would show through in places)
  if(hug)tuck(y0,.0045,.009);
  for(let r=0;r<=R;r++){const y=wrL(y0,y1,r/R),h=[],n=[];for(let k=0;k<N;k++)h.push(girth(k/N*TAU,y));for(let k=0;k<N;k++){let m=0;for(let j=-9;j<=9;j++)m=Math.max(m,h[(k+j+N)%N]*Math.cos(j/N*TAU));n.push(m+t);}if(H)for(let k=0;k<N;k++)n[k]=Math.max(n[k],H[k]+(fl-.12)*(y0-y1)/R);H=n;const u=under==null?0:wrS(under-.055-(y0-y1)/R,under+.004-(y0-y1)/R,y);let q=u>0?n.map((v,k)=>wrL(v,Math.min(v,wrAt(B.trunk,B.trunk.R,k/N*TAU,y)+.002),u)):n;if(hug&&y0-y<.13){const z=wrS(0,.13,y0-y);q=n.map((v,k)=>{const b=wrAt(B.trunk,hug,k/N*TAU,y)+.0024+Math.max(.0008,ring[k]*(1-z));return b>v?b:wrL(b,v,z);});}C.push(q);}
  if(zone===9){const m=L=>L.reduce((a,b)=>a+b,0)/L.length,r0=m(C[Math.min(R-1,Math.ceil(R*.25))]),r1=m(C[R]),k=Math.max(.02,(r1-r0)/((y0-y1)*(1-Math.min(R-1,Math.ceil(R*.25))/R)));out.sk=[y1+r1/k,k/Math.hypot(1,k),1/Math.hypot(1,k)];}
  const at=(r0,a)=>{const r=Math.round(r0);let u=a/TAU*N;u=(u%N+N)%N;const i=Math.floor(u)%N,q=u-Math.floor(u);return C[r][i]*(1-q)+C[r][(i+1)%N]*q;},row=(r,off,ao)=>{const y=wrL(y0,y1,r/R),L=[],s=wrS(0,.45,r/R);for(let k=0;k<=N;k++){const a=wrL(a0,a1,k/N),w=Math.cos(a*(pl>.05?16:8)+Math.sin(a*3)*(pl>.05?0:.9)),q=at(r,a)*(1+(pl||.028)*s*w)+off;L.push([Math.sin(a)*q,y,B.ZC+Math.cos(a)*q,ao*(1-.16*s*(.5-.5*w))]);}return L;};
  if(!open){const y=y0+.001,g0=[];for(let k=0;k<=N;k++){const a=wrL(a0,a1,k/N),q=wrAt(B.trunk,B.trunk.R,a,y)+.001;g0.push([Math.sin(a)*q,y,B.ZC+Math.cos(a)*q,.5]);}rows.push(g0);}
  for(let r=0;r<=R;r++)rows.push(row(r,0,1));rows.push(row(R,-.005,.5),row(R-.45,-.006,.42));
  const nb=[];if(hug){const P=B.pos;for(const i of new Set(B.L[0])){const y=P[i*3+1];if(y>y0-.16&&y<y0+.05&&Math.abs(P[i*3])<.27&&B.arm[i]<.3)nb.push(i);}}
  const waist=p=>{const P=B.pos,D=[];for(const i of nb){const d=(P[i*3]-p[0])**2+2*(P[i*3+1]-p[1])**2+(P[i*3+2]-p[2])**2;if(D.length<6||d<D[5][0]){D.push([d,i]);D.sort((a,b)=>a[0]-b[0]);if(D.length>6)D.pop();}}const M=new Map();let s=0;for(const [d,i] of D){const v=1/(d+3e-4);for(let j=0;j<4;j++){const w=B.sw[i*4+j]*v;if(w>0){M.set(B.si[i*4+j],(M.get(B.si[i*4+j])||0)+w);s+=w;}}}for(const [b,v] of M)M.set(b,v/(s||1));return M;};
  const wt0=(r,k,p)=>{const sa=p[0]/.17,y=p[1],q=fl<.1?lkS(-.38,.38,sa):lkS(-.6,.6,sa),h=lkS(K.hip+.02,.74,y),cc=fl<.1?lkS(.62,.46,y)*.96:lkS(.63,.40,y)*.86;const L=[[bP,1-h],[bT[0],h*(1-cc)*q],[bT[1],h*(1-cc)*(1-q)],[bC[0],h*cc*q],[bC[1],h*cc*(1-q)]].sort((x,z)=>z[1]-x[1]).slice(0,4),s=L.reduce((x,z)=>x+z[1],0);return L.map(([b,v])=>[b,v/s]);},wt=(r,k,p)=>{const L=wt0(r,k,p),z=hug?1-wrS(.02,.13,y0-p[1]):0;if(!(z>0)||!nb.length)return L;const M=waist(p);for(const [b,v] of M)M.set(b,v*z);for(const [b,v] of L)M.set(b,(M.get(b)||0)+v*(1-z));const R=[...M].sort((a,b)=>b[1]-a[1]).slice(0,4),s=R.reduce((a,b)=>a+b[1],0)||1;return R.map(([b,v])=>[b,v/s]);};
  out.push(wrLoft(rows,wt,zone,{close:g?0:1,c1:2,c2:4,r2:2,far:R+(open?1:2),h:r=>r<=R?r/R:1}));};
 let yB=0,legsTo=0;
 if(c.S){const y1=yOf(c.sl);yB=y1;if(c.tg){out.push(wrShell(B,{f:(x,y,z)=>Math.min(Math.min(K.hip-.07,y1+.24)-y,y-.098,.27-Math.abs(x)),move:wrMove(B,{t:.0025,fit:0,legs:1,x:()=>0}),zone:()=>3}));cover.push((x,y,z)=>Math.min(Math.min(K.hip-.07,y1+.24)-y,y-.098,.27-Math.abs(x)));}
  skirt(yT,y1,c.tk||c.S==='dress'?.0105:.007,c.sf,c.sp,9,0,c.S==='dress'||c.tk&&!c.J?null:Math.max(e.hem,c.J?c.jh:0),(c.S==='dress'||c.tk)&&!c.J&&e.MV?e.MV.C:null);cover.push((x,y,z)=>Math.min(yT-y,y-Math.min(K.cr+.02,y1+(c.S==='pencil'?0:.10)),.27-Math.abs(x)));}
 else{const lng=c.bl>=1,y1=lng?.098+c.be*.6:yOf(c.bl),hm=Math.max(e.hem,c.J?c.jh:0),in2=y=>c.tk&&!c.J?.0075*wrS(K.wst-.06,K.wst-.03,y):-(c.bt+.014)*wrS(hm+.004,hm+.034,y);yB=lng?.05+c.be:y1;const dn=lng&&!c.br&&c.B!=='leggings'?.05:c.br?.012:0;
  const mv=wrMove(B,{t:c.bt,fit:c.bf,legs:1,x:in2});out.push(wrShell(B,{f:(x,y,z)=>Math.min(yT-y,y-y1,.27-Math.abs(x)),move:mv,zone:()=>3,hang:y=>wrL(1,.35,wrS(yT-.18,yT-.06,y)),after:(m,p)=>{
    if(p[1]<.26&&lng){const k=wrS(.26,.098,p[1]);if(c.br){const q=wrS(.17,.115,p[1]),sg=m[0]<0?-1:1,cx=sg*.119,cz=-.082;const d=Math.hypot(m[0]-cx,m[2]-cz)||1,r=Math.min(d,.047);m[0]=wrL(m[0],cx+(m[0]-cx)/d*r,q);m[2]=wrL(m[2],cz+(m[2]-cz)/d*r,q);}else{
     // the hem falls over the shoe: round, a little wider in front
     const sg=m[0]<0?-1:1,cx=sg*.121,cz=-.074,dx=m[0]-cx,dz=m[2]-cz,d=Math.hypot(dx,dz)||1,lo=c.B==='leggings'?.0:(hiShoe?.068:.060)+.022*c.bf,r=Math.max(d,lo);m[0]=wrL(m[0],cx+dx/d*r,k);m[2]=wrL(m[2],cz+dz/d*r*(dz>0?1.08:c.B==='leggings'?1:1.22),k);}m[1]-=dn*k;}}}));
  if(c.tk&&(!c.J||c.jo))tuck(yT,.006,.016);
  cover.push((x,y,z)=>Math.min(yT-y,y-y1+(lng&&shoe!=='sandals'&&shoe!=='bare'&&shoe!=='flats'?.1:0),.27-Math.abs(x)));}
 // a long coat goes on below the hips, open in front
 if(c.jd){const y1=yOf(c.jd);skirt(c.jh+.02,y1,c.tt+c.jt+.010,.26,0,2,c.jo?.34:.05);}
 /* shoes: the outline of the foot, layer upon layer */
 if(shoe!=='bare'){const FT=WR_FT[c.s],N=22,snd=shoe==='sandals',flt=shoe==='flats',th=shoe==='sneakers'||shoe==='hightops'?.026:shoe==='boots'?.022:.013,m=.005;
  for(const sg of [1,-1]){const i=sg>0?0:1,line=(y,zb,zf,w,ao,in0)=>{const L=[];for(let k=0;k<=N;k++){const a=k/N*TAU*sg,q=Math.cos(a),s=Math.sin(a),z=wrL(zb,zf,.5+.5*Math.sign(q)*Math.pow(Math.abs(q),.85)),u=clamp((z-zb)/(zf-zb),0,1),zz=wrL(-.146,.146,u),z2=wrL(z,zz,in0?0:.0),cx=wrPt(FT,z2,1),hw=(wrPt(FT,clamp(z2,-.105,.095),2)+m)*w;L.push([sg*cx+Math.sign(s)*Math.pow(Math.abs(s),.6)*hw,y,z,ao]);}return L;};
   const legR=(y,t)=>{const L=[];for(let k=0;k<=N;k++){const a=k/N*TAU*sg,R=wrAt(B.leg,B.leg.R,sg>0?a:-a,Math.max(y,.1))+t;L.push([sg*(K.lx+(y<.12?.006:0))+Math.sin(a)*R,y,B.lz(Math.max(y,.1))+Math.cos(a)*R,1]);}return L;};
   const rows=[],zn=[],add=(r,z)=>{rows.push(r);zn.push(z);},zb=-.152,zf=.146;
   add(line(-.008,zb+.05,zf-.05,.05,.4),8);add(line(-.009,zb+.004,zf-.004,.97,.5),8);add(line(-.004,zb,zf,1.03,.8),8);add(line(th-.009,zb,zf,1.03,1),8);
   if(snd){add(line(th-.008,zb+.006,zf-.006,.94,.8),5);add(line(th-.010,zb+.05,zf-.05,.05,.6),5);}
   else{add(line(th-.008,zb+.003,zf-.004,.985,.62),4);
    if(flt){add(line(.028,zb+.004,zf-.007,.985,1),4);add(line(.043,zb+.006,.098,.97,1),4);add(line(.050,zb+.008,.066,.95,1),4);add(line(.049,zb+.016,.056,.80,.5),4);}
    else{add(line(.030,zb+.004,zf-.008,.98,.95),4);add(line(.046,zb+.006,zf-.026,.94,1),4);add(line(.060,zb+.008,.072,.86,1),4);add(line(.074,zb+.010,.018,.80,1),4);
     if(hiShoe){const top=hiShoe,n=top>.2?5:2;for(let j=0;j<=n;j++){const y=wrL(.098,top,j/n),L=legR(y,shoe==='boots'?(top>.2?.0125:.010):.009);add(L,4);}add(legR(top-.004,.002).map(p=>[p[0],p[1],p[2],.4]),4);}
     else{add(line(.090,zb+.012,-.022,.82,1),4);add(line(.088,zb+.020,-.032,.66,.45),4);}}}
   const wt=(r,k,p)=>{const y=p[1],z=p[2],cf=wrS(.095,.14,y),bl=(1-cf)*wrS(.03,.08,z);return [[bF[i],1-cf-bl],[bC[i],cf],[bB[i],bl]];};
   out.push(wrLoft(rows,wt,(r)=>zn[r],{close:1,c1:2,c2:4,r2:2,flip:1}));
   if(snd)for(const [z0,z1,h] of [[.045,.085,.048],[-.075,-.045,.078]]){const R=[];for(const z of [z0,z1]){const L=[],cx=wrPt(FT,z,1),hw=wrPt(FT,z,2)+.003,hh=h*(z===z1&&z>0?.8:1)+.004;for(let k=0;k<=10;k++){const a=(k/10-.5)*Math.PI;L.push([sg*cx+Math.sin(a)*hw,.006+Math.pow(Math.cos(a),.7)*(hh-.006),z,1]);}R.push(L);}out.push(wrLoft(R,wt,4,{flip:0,c2:2}));}}
  // socks, where the legs show
  if((c.S||!c.S&&c.bl<1)&&(shoe==='sneakers'||shoe==='hightops'||shoe==='boots')){const y1=hiShoe?hiShoe+.035:.135;out.push(wrShell(B,{f:(x,y)=>Math.min(y1-y,y-(hiShoe?hiShoe-.03:.066)),move:(x,y,z,a,b,d,r,o)=>{o[0]=x+a*.0035;o[1]=y+b*.0035;o[2]=z+d*.0035;return o;},zone:()=>8}));cover.push((x,y)=>y1-y);}
  if(!snd&&!flt)cover.push((x,y)=>(hiShoe||.082)-y);
  if(flt)cover.push((x,y,z)=>Math.min(.044-y,Math.max(z-.07,.02-y)));}
 /* round the neck */
 const zc=K.nz-.012,cl=y=>{let z=-9;const F=c.J&&!c.jo&&c.jl!=='lapel'?e.zOut:e.zIn;for(const x of [-.03,-.015,0,.015,.03])z=Math.max(z,F(x,y));return z<-1?e.lastZ==null?zc+.08:e.lastZ:e.lastZ=z;};
 const front=()=>e.cape('tie',0,e.tT)(0,.004,0);
 if(/(^|\+)tie/.test(c.x)){const p0=front(),y0=p0[1]+.010,y1=c.J&&!c.jo?K.ny-.325:K.hip+.085,R=[],n=14;for(let r=0;r<=n;r++){const u=r/n,kn=r<=3,y=kn?wrL(y0,y0-.040,r/3):wrL(y0-.043,y1,(r-4)/(n-4)),w=kn?[.0125,.0165,.0150,.0095][r]:r===n?.002:wrL(.0115,.036,Math.min(1,(r-4)/(n-6))),z=kn?Math.max(p0[2]+.002,cl(Math.min(y,p0[1]-.004)))+.001:cl(y),b=kn?[.010,.0145,.0135,.0095][r]:.0065;R.push([[-w,y,z,.55],[-w*.86,y,z+b*.6,.9],[0,y,z+b,1],[w*.86,y,z+b*.6,.9],[w,y,z,.55]]);}
  out.push(wrLoft(R,(r,k,p)=>{if(p[1]>1.36)return e.upW(r,k,p);const h=wrS(1.3,1.2,p[1]),g=wrS(1.14,1.06,p[1]);return [[bS,(1-h)],[W('spine_02'),h*(1-g)],[W('spine_01'),h*g]];},5,{c1:1,c2:2,r2:2}));}
 if(/bowtie/.test(c.x)){const p0=front(),y=p0[1]-.006,z=p0[2]+.006,R=[];for(const [x,h,d] of [[-.05,.020,-.010],[-.045,.022,-.004],[-.012,.008,.006],[0,.010,.010],[.012,.008,.006],[.045,.022,-.004],[.05,.020,-.010]])R.push([[x,y-h,z+d-.004,.8],[x,y-h*.4,z+d+.003,1],[x,y+h*.4,z+d+.003,1],[x,y+h,z+d-.004,.8]]);out.push(wrLoft(R,e.upW,5,{c1:1,c2:1}));}
 if(/scarf/.test(c.x)){const M=8,R=[],C=e.cape('crew',.004,e.tJ),A=e.go(30,0,TAU);for(let m=0;m<=M;m++){const u=m/M*TAU,cu=Math.cos(u),su=Math.sin(u);R.push(A.map(a=>{const wv=1+.14*Math.sin(a*5+u*2),p=C(a,.004-.030*su*wv,.017+.017*cu*wv);p.push(.55+.45*wrS(-1,.5,su));return p;}));}out.push(wrLoft(R,e.upW,10,{close:1,flip:1,c2:4,r2:2}));
  const L=[];for(let r=0;r<=7;r++){const y=wrL(K.ny-.05,K.hip+.16,r/7),z=Math.max(e.zOut(.045,y),e.zIn(.045,y),cl(y))+.003,x=.045+.02*r/7;L.push([[x-.042,y,z+.002,.8],[x-.03,y,z+.013,1],[x,y,z+.016,1],[x+.03,y,z+.011,1],[x+.042,y,z,.8]]);}/* it comes out from under the loop */L.unshift(L[0].map(p=>[p[0]*.8,p[1]+.052,p[2]-.026,.7]));out.push(wrLoft(L,(r,k,p)=>{const h=wrS(1.3,1.15,p[1]);return [[bS,1-h],[W('spine_02'),h]];},10,{c1:1,c2:2,r2:2}));}
 if(/necklace/.test(c.x)){const N=28,R=[],C=e.cape('crew',.004,e.tT),A=e.go(N,0,TAU);for(let m=0;m<=4;m++){const u=m/4*TAU;R.push(A.map(a=>{const p=C(a,.004+.050*wrS(.1,1,Math.cos(a))+.0024*Math.sin(u),.0022+.0024*Math.cos(u));p.push(1);return p;}));}out.push(wrLoft(R,e.upW,6,{close:1,flip:1,c2:3}));}
 // together: one cloth, and the skin with everything taken out that is covered
 const jn=wrJoin(B,out),sk=wrSkin(B,cover.filter(Boolean));const G={c,cloth:jn,skin:sk,at:T,sk:out.sk};G.cloth.plain=1;WEAR.geo.set(c.key,G);WEAR.n=(WEAR.n||0)+1;return G;}
/* the shading comes from the finest shape; where a coarser one has a side that lies quite differently (a sleeve of five sides) its points take their own, else it shows as a dark wedge */
function wrTrue(A,I,nv,hi,lo){const P=A.position.array,N=A.normal.array,own=new Float32Array(nv*3),low=new Float32Array(nv).fill(1),at=new Map(),id=new Int32Array(nv).fill(-1);let bad=0;
 for(const i of I)if(id[i]<0){const k=Math.round(P[i*3]*5e3)+'_'+Math.round(P[i*3+1]*5e3)+'_'+Math.round(P[i*3+2]*5e3),j=at.get(k);if(j===undefined)at.set(k,i);id[i]=j===undefined?i:j;}
 for(let t=0;t<I.length;t+=3){const a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3,x1=P[b]-P[a],y1=P[b+1]-P[a+1],z1=P[b+2]-P[a+2],x2=P[c]-P[a],y2=P[c+1]-P[a+1],z2=P[c+2]-P[a+2],X=y1*z2-z1*y2,Y=z1*x2-x1*z2,Z=x1*y2-y1*x2,h=Math.hypot(X,Y,Z);if(h<1e-9)continue;
  for(const q of [a,b,c]){const j=id[q/3];own[j*3]+=X;own[j*3+1]+=Y;own[j*3+2]+=Z;const d=(N[q]*X+N[q+1]*Y+N[q+2]*Z)/h;if(d<low[j])low[j]=d;}}
 const M=new Float32Array(N);for(let i=0;i<nv;i++){const j=id[i];if(j<0)continue;const w=wrS(hi,lo,low[j]),h=Math.hypot(own[j*3],own[j*3+1],own[j*3+2]);if(w<=0||h<1e-9)continue;bad++;const x=N[i*3]*(1-w)+own[j*3]/h*w,y=N[i*3+1]*(1-w)+own[j*3+1]/h*w,z=N[i*3+2]*(1-w)+own[j*3+2]/h*w,g=Math.hypot(x,y,z);if(g<1e-6)continue;M[i*3]=x/g;M[i*3+1]=y/g;M[i*3+2]=z/g;}
 return bad?new THREE.BufferAttribute(M,3):A.normal;}
function wrBuf(A,L,nv,own){const lods=[];for(let l=0;l<3;l++){const g=new THREE.BufferGeometry();for(const k in A)g.setAttribute(k,A[k]);if(own&&l)g.setAttribute('normal',wrTrue(A,L[l],nv,l>1?.85:.6,l>1?.45:.25));g.setIndex(new THREE.BufferAttribute(nv>65535?new Uint32Array(L[l]):new Uint16Array(L[l]),1));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.9,0),2);g.userData.bigBS=1;lods.push(g);}lods.far=[3,4].map(l=>nv>65535?new Uint32Array(L[l]):new Uint16Array(L[l]));return lods;}
function wrJoin(B,list){let nv=0;for(const e of list){e.at=nv;nv+=e.pos.length/3;}const pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),uv=new Float32Array(nv*2),si=new Uint8Array(nv*4),sw=new Float32Array(nv*4),al=new Uint8Array(nv*4),L=[[],[],[],[],[]];
 for(const e of list){pos.set(e.pos,e.at*3);nor.set(e.nor,e.at*3);uv.set(e.uv,e.at*2);si.set(e.si,e.at*4);sw.set(e.sw,e.at*4);al.set(e.al,e.at*4);for(let l=0;l<5;l++)for(const i of e.L[l])L[l].push(i+e.at);}
 const K=B.K,smooth=(a,b,x)=>wrS(a,b,x);for(let i=0;i<nv;i++){const x=Math.abs(pos[i*3]),y=pos[i*3+1],z=pos[i*3+2];let a=al[i*4+1]/255;   // darker where cloth meets cloth: under the arms, between the legs
  a*=1-.45*Math.exp(-(((x-K.sx+.03)/.035)**2+((y-K.ay+.09)/.05)**2));if(y<K.cr+.04&&y>.12)a*=1-.4*smooth(.05,.005,x)*smooth(K.cr-.4,K.cr,y);al[i*4+1]=Math.round(clamp(a,0,1)*255);}
 return wrBuf({position:new THREE.BufferAttribute(pos,3),normal:new THREE.BufferAttribute(nor,3),uv:new THREE.BufferAttribute(uv,2),skinIndex:new THREE.BufferAttribute(si,4),skinWeight:new THREE.BufferAttribute(sw,4),aL:new THREE.BufferAttribute(al,4)},L,nv,1);}
function wrSkin(B,cover){const q=B.q,n=B.n,hid=new Uint8Array(n),p=B.pos,ao=B.ao;for(let i=0;i<n;i++)for(const f of cover)if(f(p[i*3],p[i*3+1],p[i*3+2],i)>.013){hid[i]=1;break;}
 // for the figures far away the skin is cut off just inside the hem, and a little deeper in: with so few and so large pieces the arm would come out through the sleeve
 const X=[],ex=new Map(),dv=new Map(),dp=(x,y,z,i)=>{let v=-1;for(const f of cover)v=Math.max(v,(f.far||f)(x,y,z,i));return .013-v;},g=i=>{let v=dv.get(i);if(v===undefined)dv.set(i,v=dp(p[i*3],p[i*3+1],p[i*3+2],i));return v;};
 const cut=(a,b)=>{if(a>b){const c=a;a=b;b=c;}const k=a*65536+b;let j=ex.get(k);if(j!==undefined)return j;let t0=0,t1=1,f0=g(a),f1=g(b),t=clamp(f0/(f0-f1),0,1);for(let s=0;s<4;s++){const v=dp(lerp(p[a*3],p[b*3],t),lerp(p[a*3+1],p[b*3+1],t),lerp(p[a*3+2],p[b*3+2],t),t<.5?a:b);if((v>0)===(f0>0)){t0=t;f0=v;}else{t1=t;f1=v;}t=clamp(f0===f1?(t0+t1)/2:t0+(t1-t0)*f0/(f0-f1),t0,t1);}ex.set(k,j=n+X.length);X.push([a,b,t]);return j;};
 const clip=(J,o)=>{for(let t=0;t<J.length;t+=3){const v=[J[t],J[t+1],J[t+2]],s=v.map(i=>g(i)>0);if(!s[0]&&!s[1]&&!s[2])continue;const P=[];for(let j=0;j<3;j++){const a=v[j],b=v[(j+1)%3];if(s[j])P.push(a);if(s[j]!==s[(j+1)%3])P.push(cut(a,b));}for(let j=1;j+1<P.length;j++)o.push(P[0],P[j],P[j+1]);}};
 const L=[0,1,2,3,4].map(l=>{const o=[];if(l>2){clip(B.head[l],o);clip(B.L[l],o);return o;}const put=J=>{for(let t=0;t<J.length;t+=3)if(!(hid[J[t]]&&hid[J[t+1]]&&hid[J[t+2]]))o.push(J[t],J[t+1],J[t+2]);};put(B.head[l]);put(B.L[l]);return o;});
 const mp=new Int32Array(n+X.length).fill(-1);let nv=0;for(const I of L)for(const i of I)if(mp[i]<0)mp[i]=nv++;const pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),uv=new Float32Array(nv*2),si=new Uint8Array(nv*4),sw=new Float32Array(nv*4),al=new Uint8Array(nv*4);
 for(let i=0;i<n;i++){const j=mp[i];if(j<0)continue;for(let k=0;k<3;k++){pos[j*3+k]=p[i*3+k];nor[j*3+k]=B.nor[i*3+k];}uv[j*2]=q.uv[i*2];uv[j*2+1]=q.uv[i*2+1];for(let k=0;k<4;k++){si[j*4+k]=q.si[i*4+k];sw[j*4+k]=q.sw[i*4+k];}al[j*4+1]=ao[i];al[j*4+3]=127;}
 X.forEach(([a,b,t],i)=>{const j=mp[n+i];if(j<0)return;for(let k=0;k<3;k++){nor[j*3+k]=lerp(B.nor[a*3+k],B.nor[b*3+k],t);pos[j*3+k]=lerp(p[a*3+k],p[b*3+k],t)-nor[j*3+k]*.01;}for(let k=0;k<2;k++)uv[j*2+k]=lerp(q.uv[a*2+k],q.uv[b*2+k],t);
  const M=new Map();for(const [v,w] of [[a,1-t],[b,t]])for(let k=0;k<4;k++){const u=q.sw[v*4+k]*w;if(u>0)M.set(q.si[v*4+k],(M.get(q.si[v*4+k])||0)+u);}const W=[...M].sort((x,y)=>y[1]-x[1]).slice(0,4),s=W.reduce((x,y)=>x+y[1],0)||1;W.forEach(([e,w],k)=>{si[j*4+k]=e;sw[j*4+k]=w/s;});al[j*4+1]=Math.round(lerp(ao[a],ao[b],t));al[j*4+3]=127;});
 return wrBuf({position:new THREE.BufferAttribute(pos,3),normal:new THREE.BufferAttribute(nor,3),uv:new THREE.BufferAttribute(uv,2),skinIndex:new THREE.BufferAttribute(si,4),skinWeight:new THREE.BufferAttribute(sw,4),aL:new THREE.BufferAttribute(al,4)},L.map(I=>I.map(i=>mp[i])),nv);}
/* ---------- what it is made of ---------- */
const WR_PAT=['plain','stripes','pinstripe','plaid','check','dots','camo','floral','block','band','tiedye','heather','side','leopard'];
const WR_FRAG=`
float wrH(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
float wrN(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(wrH(i),wrH(i+vec3(1.,0.,0.)),f.x),mix(wrH(i+vec3(0.,1.,0.)),wrH(i+vec3(1.,1.,0.)),f.x),f.y),mix(mix(wrH(i+vec3(0.,0.,1.)),wrH(i+vec3(1.,0.,1.)),f.x),mix(wrH(i+vec3(0.,1.,1.)),wrH(i+vec3(1.)),f.x),f.y),f.z);}
/* a band again and again, d of the way wide; from far away it melts into its average instead of flickering */
/* (abs: where the cloth meets itself in the middle of the back there is no edge to be smoothed) */
float wrB(float x,float w,float d){float f=min(min(fwidth(x),fwidth(abs(x)))/w,2.),t=abs(fract(x/w)-.5)*2.,e=max(f*1.4,.03);return mix(1.-smoothstep(d-e,d+e,t),d,smoothstep(.3,.8,f));}
float wrLn(float d,float w){float e=max(fwidth(d),.0004);return (1.-smoothstep(w,w+e*1.5,abs(d)))*min(1.,w*3./e);}
/* two colours that melt together: as the eye sees them, or the lighter one counts for far too much */
vec3 wrM(vec3 c,vec3 d,float t){vec3 a=mix(sqrt(sqrt(c)),sqrt(sqrt(d)),t);a*=a;return a*a;}
vec3 wrP(float k,vec3 c,vec3 d,vec2 q,vec3 p){
 if(k<.5)return c;
 if(k<1.5)return wrM(c,d,wrB(q.y,.052,.46));
 if(k<2.5)return wrM(c,d,wrB(q.x,.021,.13)*.85);
 if(k<3.5){float a=wrB(q.x,.084,.42),b=wrB(q.y,.084,.42);vec3 r=wrM(c,d,.5*(a+b));vec3 l=mix(c,vec3(.8),.55);r=mix(r,l,.55*max(wrB(q.x+.042,.084,.07),wrB(q.y+.042,.084,.07)));return r;}
 if(k<4.5)return wrM(c,d,.5*(wrB(q.x,.03,.5)+wrB(q.y,.03,.5)));
 if(k<5.5){vec2 g=q/.036;g.x+=.5*mod(floor(g.y),2.);float r=length(fract(g)-.5),e=max(fwidth(q.y)/.036,.03);return wrM(c,d,mix(1.-smoothstep(.22-e,.22+e,r),.15,smoothstep(.35,.9,e)));}
 if(k<6.5){float a=wrN(p*vec3(15.,19.,15.)),b=wrN(p*vec3(17.,21.,17.)+7.3);vec3 r=mix(c,d,smoothstep(.52,.56,a));return mix(r,min(c,d)*.38,smoothstep(.62,.66,b));}
 if(k<7.5){vec2 g=q/.062;g.x+=.5*mod(floor(g.y),2.);vec2 i=floor(g),f=fract(g)-.5;f+=.16*(vec2(wrH(vec3(i,1.)),wrH(vec3(i,2.)))-.5);float r=length(f),a=atan(f.y,f.x)+6.28*wrH(vec3(i,3.)),e=max(fwidth(q.y)/.062,.03);float s=1.-smoothstep(.0,e*2.,r-.27-.08*cos(a*5.));vec3 h=mix(d,vec3(.85),.4*step(.5,wrH(vec3(i,4.))));h=mix(h,vec3(.75,.5,.08),1.-smoothstep(.06,.06+e,r));return mix(c,h,s*(1.-.6*smoothstep(.4,.9,e)));}
 if(k<8.5)return mix(c,d,smoothstep(1.262,1.265,p.y));
 if(k<9.5)return mix(c,d,smoothstep(1.205,1.208,p.y)*(1.-smoothstep(1.285,1.288,p.y)));
 if(k<10.5){float r=length(p.xy-vec2(.03,1.2)),a=atan(p.y-1.2,p.x-.03);float n=sin(a*3.+r*42.+wrN(p*16.)*3.);return mix(mix(c,d,smoothstep(-.5,.5,n)),vec3(.82),.45*smoothstep(.55,.95,abs(n)));}
 if(k<11.5)return mix(c,d,.22+.3*(wrN(p*70.)-.5)*(1.-smoothstep(.004,.012,fwidth(p.y))));
 if(k<12.5)return c;
 {vec2 g=q/.04;vec2 i=floor(g),f=fract(g)-.5+.3*(vec2(wrH(vec3(i,5.)),wrH(vec3(i,6.)))-.5);float r=length(f*vec2(1.,1.25)),e=max(fwidth(q.y)/.04,.04);return mix(c,mix(d,min(c,d)*.7,1.-smoothstep(.13,.13+e,r)),(1.-smoothstep(.3,.3+e,r))*(1.-.6*smoothstep(.4,.9,e)));}
}
`,WR_MAIN=`
{ float z=vL.x;vec3 p=vCP,c=vC;float ax=abs(p.x),fr=step(uWh.w,p.z),far=smoothstep(.004,.011,fwidth(p.y)+fwidth(p.x)*.5),ink=0.,lit=0.;
  bool arm=z<2.5&&vL.z>.5;if(z<1.5)c=arm?uPal[1]:uPal[0];vec2 q=arm?vec2(atan(p.y-uWs.y,p.z-uWs.z)*.062,ax):z>2.5&&z<3.5&&p.y<uWs.w?vec2(atan(ax-.113,p.z+.045)*.085,p.y):vec2(atan(p.x,p.z-uWh.w)*.16,p.y);if(z>8.5&&z<9.5&&uSk.y>.1){float th=atan(p.x,p.z-uWh.w)*uSk.y,s=(uSk.x-p.y)/uSk.z;q=vec2(s*sin(th),-s*cos(th));}
  // (over the shoulders it is measured along the cloth, from the front and from the back up to the seam on top: going by height alone everything there is drawn out into streaks)
  if(!arm&&z<2.5){float w=smoothstep(-.105,-.045,p.y-uWs.y-mix(.085,.055,clamp((ax-.06)/.12,0.,1.)));if(w>0.){float b=p.z+.052,x=.045+.9*ax;q=mix(q,vec2((p.x<0.?-1.:1.)*(b<0.?.503-x:x),p.y+max(0.,.07-abs(b))),w);}}
  if(z<1.5||z>6.5&&z<7.5&&uWa.w>.5||z>8.5&&z<9.5&&uWk.w>1.5)c=wrP(uWa.x,c,uWc[0],q,p);else if(z<2.5)c=wrP(uWa.y,c,uWc[1],q,p);else if(z<3.5||z>8.5&&z<9.5){c=wrP(uWa.z,c,uWc[2],q,p);if(uWa.z>11.5&&uWa.z<12.5)c=mix(c,uWc[2],1.-smoothstep(.011,.0125,abs(q.x-.085*1.5708)));}
  // how it is sewn
  if(z<.5){float k=uWk.x;
   if(k>.5&&k<2.5&&fr>.5){float lo=k<1.5?0.:1.27;if(p.y>lo){ink+=.5*wrLn(p.x-.0135,.0009)+.25*wrLn(p.x+.0135,.0008);float by=(p.y-1.02)/.082,b=length(vec2(p.x,(fract(by)-.5)*.082));lit+=.8*(1.-smoothstep(.0044,.0058,b))*(1.-far);}}
   if(k>2.5&&k<3.5&&fr>.5){float y=p.y-uWh.x,w=.105-.045*smoothstep(.07,.15,y);ink+=.45*wrLn(ax-w,.0011)*step(.045,y)*step(y,.155)+.45*wrLn(y-.155,.0011)*step(ax,.06);}
   if(uWk.x>2.5&&uWk.x<4.5&&p.y<uWh.x+.042)ink+=.22*wrB(q.x,.0085,.5)+.3*wrLn(p.y-uWh.x-.042,.0012);else if(uWk.x<2.5)ink+=.22*wrLn(p.y-uWh.x-.017,.0008);}
  if(z>.5&&z<1.5&&uWk.x>2.5&&uWk.x<4.5&&ax>uWe.x-.048)ink+=.22*wrB(q.x,.0085,.5)+.3*wrLn(ax-uWe.x+.048,.0012);else if(z>.5&&z<1.5)ink+=.22*wrLn(ax-uWe.x+(uWk.x>.5&&uWk.x<1.5?.055:.016),.0009);
  if(z>1.5&&z<2.5){float k=uWk.y,y=p.y-uWh.y;
   if(k>.5&&k<1.5){ink+=.35*wrLn(y-.04,.001)+.3*wrLn(p.y-1.335,.001)*(1.-step(uWs.x,ax));if(fr>.5&&ax<uWs.x-.02){float px=abs(ax-.098);ink+=.4*wrLn(max(px-.036,abs(p.y-1.285)-.042),.0011);lit+=.5*(1.-smoothstep(.004,.0055,length(vec2(ax-.098,p.y-1.305))));}}
   if(k>1.5&&k<3.5&&fr>.5&&ax<uWs.x){ink+=.4*wrLn((ax-.085)*.8+(p.y-1.10)*.6,.0012)*step(1.07,p.y)*step(p.y,1.15);}
   if(k>3.5&&k<4.5&&fr>.5){float lx=mix(.018,.092,smoothstep(uWh.y+.19,1.43,p.y));ink+=.45*wrLn(y-.085,.0014)*step(.055,ax)*step(ax,.135);lit+=.0;ink+=.8*(1.-smoothstep(.0055,.007,length(vec2(p.x-.012,y-.165))));}
   if(k>4.5&&k<5.5){float s=arm?ax:p.y,v=abs(fract(s/.062)-.5)*2.;ink+=.5*smoothstep(.72,1.,v);lit+=.03*(1.-smoothstep(.0,.6,v));}
   if((k>5.5||k>2.5&&k<3.5||uWk.z>9.5)&&y<.04)ink+=.24*wrB(q.x,.0085,.5);if(k>5.5&&fr>.5&&ax<.05)lit+=.0;
   if(arm)ink+=.25*wrLn(ax-uWe.y+(k>5.5||k>2.5&&k<3.5?.045:.03),.0011);}
  if(z>2.5&&z<3.5){float k=mod(uWk.z,10.),side=smoothstep(.006,.002,abs(q.x-.085*1.5708)),w=uWh.z-p.y;
   if(k>.5&&k<1.5){float fz=smoothstep(.12,.34,p.y)*(1.-smoothstep(.74,.86,p.y)),n=wrN(vec3(p.x*46.,p.y*7.,p.z*46.));c*=.86+.28*n*(1.-far*.6);c=mix(c,c*1.55+.018,.5*fz*smoothstep(-.02,.05,p.z)*(1.-smoothstep(.02,.07,abs(ax-.113))));ink+=.5*side*step(p.y,uWh.z-.04);
    if(p.y<uWs.w+.16){ink+=.3*wrLn(p.y-uWe.z-.014,.0009);}
    if(fr<.5){float bx=abs(ax-.075),by=abs(p.y-uWs.w-.075);ink+=.55*wrLn(max(bx-.047,by-.05),.0013)*step(uWs.w-.02,p.y);}else{ink+=.5*wrLn(length(vec2(ax-.158,p.y-uWh.z+.018))-.072,.0012)*step(p.y,uWh.z-.036);ink+=.4*wrLn(p.x-.016,.001)*step(uWh.z-.16,p.y)*step(p.y,uWh.z-.036);}
    if(uWe.w>.5&&uWe.w<1.5&&fr>.5){float h=wrN(vec3(p.x*34.,p.y*95.,2.)),hx=ax-.113;float a=(1.-smoothstep(.02,.045,length(vec2(hx,(p.y-.56)*1.1))))+.9*(1.-smoothstep(.015,.035,length(vec2(hx-.012,(p.y-.74)*1.2))));c=mix(c,mix(c,vec3(.5,.52,.55),.75),clamp(a,0.,1.)*smoothstep(.42,.6,h));}}
   else if(k>1.5&&k<2.5){ink+=.22*wrLn(ax-.113,.0014)*fr*step(p.y,uWs.w)+.3*side;if(fr>.5)ink+=.35*wrLn((ax-.14)*.75+(p.y-uWh.z+.09)*.6,.0012)*step(uWh.z-.14,p.y)*step(p.y,uWh.z-.03);}
   else if(k>2.5&&k<3.5){ink+=.25*side;if(p.y<uWe.z+.045)ink+=.22*wrB(q.x,.0085,.5);if(fr>.5)lit+=.9*(1.-smoothstep(.002,.003,abs(ax-.014)))*step(uWh.z-.12,p.y)*step(p.y,uWh.z-.03)*(1.-far);}
   if(k<2.5)ink+=.4*wrLn(w-.036,.001);
   if(uWk.w>.5&&uWk.w<1.5&&w<.037){c=uBt;ink=.4*(smoothstep(.030,.037,w)+smoothstep(.006,.0,w));if(fr>.5&&ax<.021){float b=max(ax-.017,abs(w-.0185)-.014);c=mix(c,uPal[6],(1.-smoothstep(-.001,.001,b))*smoothstep(-.0065,-.0045,b));}}}
  if(z>3.5&&z<4.5&&uWf.x>.5&&uWf.x<2.5){float lx=abs(ax-.128);if(p.z>-.03&&p.z<.072&&p.y>.04){ink+=.25*wrLn(lx-.021,.0012);c=mix(c,uPal[8],.9*(1.-smoothstep(.017,.019,lx))*wrB(p.z*1.+p.y*.6,.0155,.42));}if(uWf.y>.5){float s=p.z*.55+p.y*1.1;c=mix(c,uWc[3],step(.022,lx)*wrB(s-.01,.05,.26)*step(-.07,p.z)*step(p.z,.055)*step(.024,p.y));}ink+=.3*wrLn(p.z-.078-.012*cos(lx*50.),.0012);}
  if(z>3.5&&z<4.5&&uWf.x>2.5&&uWf.x<4.5){ink+=.3*wrLn(p.z-.07,.0014)*step(p.y,.07);}
  if(z<2.5)ink+=(z<1.5?.16:.3)*wrLn((vL.z-.5)*.08,.0008)*step(.01,vL.z);
  // the picture on the chest
  if(uPx.z>0.&&fr>.5&&(z<.5||z>8.5)){vec2 g=(p.xy-uPx.xy)/uPx.zw*.5+.5;if(g.x>0.&&g.x<1.&&g.y>0.&&g.y<1.){vec4 s=texture2D(uPt,g);vec3 k=s.a>.02?min(s.rgb/max(s.a,.02),vec3(1.)):s.rgb;k*=k;float m=max(k.r,max(k.g,k.b));c=mix(c,k*mix(.40,.88,pow(m,6.)),smoothstep(.1,.75,s.a)*.96);}}
  // the fall of the cloth: soft creases at the elbows, the waist, the knees
  float f=wrN(p*vec3(13.,8.,13.)+3.1),el=exp(-pow((ax-uWe2.x)/.055,2.))*step(1.25,p.y),kn=exp(-pow((p.y-uWe2.y)/.06,2.)),ws=exp(-pow((p.y-uWe2.z)/.06,2.))*step(z,2.5);
  float cr=wrN(vec3(p.x*(arm?60.:16.),p.y*(arm?18.:46.)+p.x*12.,p.z*22.));wrFo=(f-.5)*.4+(cr-.5)*(.15+.6*max(el,max(kn*step(2.5,z)*step(z,3.5),ws)));if(z>3.5&&z<8.5&&z<4.5||z>5.5&&z<6.5)wrFo=0.;
  if(z>6.5&&z<7.5||z>4.5&&z<5.5)wrFo*=.3;
  // (the creases of a sleeve run another way than those of the body: none right where they meet, or a fine light line goes round the arm there)
  if(z<2.5)wrFo*=smoothstep(0.,.25,abs(vL.z-.5));
  c*=1.+.16*wrFo;c=mix(c,vec3(.8),clamp(lit,0.,1.)*.55*step(0.,1.));c*=1.-.62*clamp(ink,0.,1.);
  c*=mix(vec3(.36,.34,.38),vec3(1.),smoothstep(0.,.95,vL.y));diffuseColor.rgb*=c;wrZ=z; }`;
/* cloth as it was read from a photograph. t: its threads, or a piece of it; r: how often it begins again and how far it is turned; h: where it begins; px: how many metres of it one point of the screen covers */
const WR_WOVEN=`
vec3 wrW(sampler2D t,vec4 r,float h,vec2 q,float px){q.y-=h;vec2 u=vec2((q.y*r.w-q.x*r.z)*r.x,(q.x*r.w+q.y*r.z)*r.y);
#if __VERSION__ >= 300
 vec2 z=vec2(textureSize(t,0));vec3 c=textureLod(t,u,log2(max(1.,.8*px*max(z.x*abs(r.x),z.y*abs(r.y))))).rgb;
#else
 vec3 c=texture2D(t,u).rgb;
#endif
 return c*c;}
`,WR_MAINW=(()=>{let t=WR_MAIN;const put=(a,b)=>{if(t.split(a).length!==2)throw new Error('cloth: '+a);t=t.replace(a,b);};put('ink=0.,lit=0.;','ink=0.,lit=0.,wpx=max(length(dFdx(p)),length(dFdy(p)));');
 put('c=wrP(uWa.x,c,uWc[0],q,p);','c=uWa.x>13.5?(arm&&uWo.w>.5?c:wrW(uWt0,uWr[0],uWo.x,q,wpx)):wrP(uWa.x,c,uWc[0],q,p);');put('c=wrP(uWa.y,c,uWc[1],q,p);','c=uWa.y>13.5?wrW(uWt1,uWr[1],uWo.y,q,wpx):wrP(uWa.y,c,uWc[1],q,p);');put('c=wrP(uWa.z,c,uWc[2],q,p);','c=uWa.z>13.5?wrW(uWt2,uWr[2],uWo.z,q,wpx):wrP(uWa.z,c,uWc[2],q,p);');return t;})(),wrWv=(w,g)=>(Array.isArray(w.w)?w.w:[]).find(x=>x&&x.g===g&&ikCloth(x))||null;
const WR_LEA=k=>k==='leather'?1:0;
function wrMat(D,spec){const w=D.w,c=D.c,K=WR_K[c.s],src=lookParts(c.s).body.m.material,m=lkClone(src);m.name='MI_Peasant_Look';m.map=null;m.normalMap=null;m.roughnessMap=null;m.metalnessMap=null;m.aoMap=null;m.skinning=true;m.side=THREE.DoubleSide;m.shadowSide=THREE.FrontSide;m.color=new THREE.Color(1,1,1);m.userData.pal=D.pal;m.userData.trim=D.trim;m.extensions={derivatives:true};
 const CP=['t','j','b'].map(g=>wrWv(w,g)),wv=CP.some(Boolean),pi=(k,i)=>CP[i]?14:Math.max(0,WR_PAT.indexOf(k||'plain')),j=w.j||{},b=w.b||{},h=w.h||{},hem=c.tk?K.wst-(c.S?.011:.03):c.S==='dress'?K.hip-1:c.th,xe=K.sx+(K.wx-.008-K.sx)*c.ts,yT=c.tk&&(!c.J||c.jo)?K.wst:Math.min(K.wst,Math.max(c.tk?0:hem,c.J?c.jh:0)+.028),shw=c.tk&&!c.S&&(!c.J||c.jo);
 const U={uPal:{value:D.pal},uTrim:{value:D.trim},uWa:{value:new THREE.Vector4(pi(w.p,0),pi(j.p,1),pi(b.p,2),/shirt|polo|hoodie|blouse/.test(c.T)&&!w.cc?1:0)},uWc:{value:D.sec},uWk:{value:new THREE.Vector4({shirt:1,polo:2,hoodie:3,sweater:4,dress:5}[c.T]||0,c.J?{denim:1,leather:2,bomber:3,blazer:4,coat:4,puffer:5,cardigan:6,hoodie:6,vest:7}[c.J]||7:0,({jeans:1,trousers:2,joggers:3}[c.B]||0),c.S==='dress'?2:shw&&w.x&&w.x.belt!==0?1:0)},
  uWh:{value:new THREE.Vector4(hem,c.jh||0,yT,-.022)},uWs:{value:new THREE.Vector4(K.sx,K.ay,K.az,K.cr)},uWe:{value:new THREE.Vector4(c.ts>=1?K.wx-.008:xe,K.wx-.004,c.S?0:c.bl>=1?.098+(c.be||0)*.6:wrL(K.hip,K.ank,c.bl||1),b.d?1:0)},uWe2:{value:new THREE.Vector4(K.ex,K.knee,K.wst+.02,0)},uWf:{value:new THREE.Vector4({sneakers:1,hightops:2,boots:3,shoes:4}[c.H]||0,h.c2?1:0,0,0)},uPt:{value:wrPrint(w)},uSk:{value:new THREE.Vector3(...((WEAR.geo.get(c.key)||{}).sk||[2,0,1]))},uBt:{value:LC(phHex(w.x&&w.x.belt,'#4a3020'))},uPx:{value:new THREE.Vector4(0,0,0,0)}};
 if(wv){CP.forEach((x,i)=>{U['uWt'+i]={value:x?ikClothTex(x):WR_NONE};});/* (round the body it is made to come out even, so that it goes on across the back) */const even=(v,i)=>{const L=Math.PI*2*(i===2&&!c.S?.085:.16),n=Math.round(L/v);return n&&Math.abs(L/n/v-1)<.15?L/n:v;};U.uWr={value:CP.map((x,i)=>{if(!x)return new THREE.Vector4(1,1,1,0);const a=(+x.a||0)*Math.PI/180;return x.m?new THREE.Vector4(-1/even(x.s,i),1/x.s,1,0):new THREE.Vector4(x.x?1/(a?x.q:even(x.q,i)):0,1/x.p,Math.cos(a),Math.sin(a));})};U.uWo={value:new THREE.Vector4(...CP.map(x=>x&&+x.h||0),w.sc?1:0)};}
 if(w.g&&w.g.m&&ikIs(w.g)){if(!c.J||c.jo)U.uPx.value.set(+w.g.x||0,+w.g.y||1.29,(+w.g.w||.16)/2,(+w.g.h||.12)/2);}
 else if(U.uPt.value&&c.jl!=='collar'&&(!c.J||c.jo)||U.uPt.value&&c.J&&c.jo){const g=w.g||{},big=g.z==='l'?1:g.z==='s'?0:.5,sm=g.at==='left'&&!c.J,a=U.uPt.value.userAsp||1,hw=Math.min(sm?.028:wrL(.05,c.J?.075:.105,big),(sm?.028:wrL(.045,.085,big))*a);U.uPx.value.set(sm?.066:0,(c.s==='f'?1.285:1.30)-(sm?-.02:.02+.03*big)-(c.n==='v'||c.n==='scoop'?.03:0),hw,hw/a);}
 const lea=c.J==='leather'?1:0,sat=c.J==='puffer'||c.J==='bomber'?1:0;
 m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U,{uLT:LOOK.T,uWl:{value:new THREE.Vector4(lea,sat,c.H==='shoes'||c.H==='boots'?1:0,w.sh?1:0)}});
  sh.vertexShader='attribute vec4 aL;\nvarying vec4 vL;varying vec3 vC,vCP;uniform vec3 uPal[11];uniform float uLT;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 vCP=position;
 {int zi=int(aL.x+.5);vC=uPal[zi];vL=vec4(aL.x,aL.yzw/255.);if(aL.x>8.5){float ph=uLT*1.9+position.x*7.+modelMatrix[3][0]*1.7;transformed.z+=sin(ph)*.011*vL.z*vL.z;transformed.x+=sin(ph*.73+1.)*.008*vL.z*vL.z;}}`).replace('#include <shadowmap_vertex>',()=>THREE.ShaderChunk.shadowmap_vertex.replace(/directionalLightShadows\[ i \]\.shadowNormalBias/g,'(directionalLightShadows[ i ].shadowNormalBias+(aL.x>8.5?.06:0.))'));
  sh.fragmentShader='varying vec4 vL;varying vec3 vC,vCP;uniform vec3 uPal[11],uWc[4];uniform vec4 uWa,uWk,uWh,uWs,uWe,uWe2,uWf,uPx,uWl;uniform vec3 uBt,uSk;uniform sampler2D uPt;'+(wv?'uniform sampler2D uWt0,uWt1,uWt2;uniform vec4 uWr[3],uWo;':'')+'float wrFo=0.,wrZ=0.,wrFd=1.;\n'+WR_FRAG+(wv?WR_WOVEN:'')+sh.fragmentShader.replace('#include <map_fragment>',wv?WR_MAINW:WR_MAIN)
   // which side of the cloth is seen is told by its shading, not by how a triangle happens to be turned: far away some are folded over
   .replace('#include <normal_fragment_begin>',()=>THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0','gl_FrontFacing||dot(vNormal,vViewPosition)>0. ? 1.0 : - 1.0'))
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 {vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);wrFd=min(smoothstep(.25,.7,abs(dot(normalize(cross(sx,sy)),normal))),smoothstep(-.12,.05,dot(normal,normalize(vViewPosition))));diffuseColor.rgb*=mix(.4,1.,wrFd);float hx=dFdx(wrFo),hy=dFdy(wrFo),k=.010*(1.-smoothstep(.004,.012,length(sx)));vec3 ra=cross(sy,normal),rb=cross(normal,sx);float dt=dot(sx,ra)*faceDirection;vec3 g=sign(dt)*(hx*ra+hy*rb)*k;normal=normalize(abs(dt)*normal-g);}`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=wrZ>5.5&&wrZ<6.5?.32:wrZ>3.5&&wrZ<4.5?mix(.62,.36,uWl.z):wrZ>4.5&&wrZ<5.5?(uWk.y>2.5&&uWk.y<3.5?.92:.6):wrZ>1.5&&wrZ<2.5?mix(mix(.9,.38,uWl.x),.55,uWl.y):wrZ>7.5&&wrZ<8.5?.7:mix(.9,.5,uWl.w);').replace('#include <metalnessmap_fragment>','float metalnessFactor=wrZ>5.5&&wrZ<6.5?.85:0.;')
   // no white gleam in folds that are turned away, and less of it along the edge of plain cloth with the sun behind
   .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n{float sp=wrFd*(wrZ>1.5&&wrZ<2.5?mix(.5,1.,max(uWl.x,uWl.y*.4)):wrZ>3.5&&wrZ<4.5||wrZ>5.5&&wrZ<6.5?1.:.5);reflectedLight.directSpecular*=sp;reflectedLight.indirectSpecular*=wrFd*mix(wrZ>1.5&&wrZ<2.5?mix(.3,1.,uWl.x):wrZ>3.5&&wrZ<4.5||wrZ>5.5&&wrZ<6.5?1.:.3,1.,smoothstep(.05,.5,dot(normal,normalize(vViewPosition))));}');};
 m.customProgramCacheKey=()=>wv?'wrcloth8w':'wrcloth8';return m;}
/* the picture on somebody's chest: a word, a number, or a few coloured squares */
let WR_NONE=null;function wrPrint(w){const g=w.g;if(!WR_NONE){WR_NONE=new THREE.DataTexture(new Uint8Array(4),1,1,THREE.RGBAFormat);WR_NONE.needsUpdate=true;}if(g&&g.m&&ikIs(g))return ikPrintTex(g);if(!g||!(g.t||g.r))return WR_NONE;const key=JSON.stringify([g.t,g.r,g.k,g.c]);let T0=WEAR.pr.get(key);if(T0)return T0;
 try{const cv=document.createElement('canvas'),x=cv.getContext('2d');if(g.r){const R=g.r,h=R.length,n=Math.max(...R.map(r=>r.length)),k=Math.max(4,Math.floor(128/Math.max(h,n)));cv.width=128;cv.height=128;const ox=(128-n*k)/2,oy=(128-h*k)/2;for(let i=0;i<h;i++)for(let j=0;j<R[i].length;j++){const c=(g.k||{})[R[i][j]];if(!c)continue;x.fillStyle=c;x.fillRect(Math.round(ox+j*k),Math.round(oy+i*k),k,k);}}
  else{const q=g.t.split(' '),L=[''];for(const s of q){const e=L[L.length-1];if(e&&(e+' '+s).length>7)L.push(s);else L[L.length-1]=e?e+' '+s:s;}const F='800 60px Arial, Helvetica, sans-serif';x.font=F;const W=Math.max(...L.map(s=>x.measureText(s).width),20)+12,H=L.length*58+6,k=Math.min(1,256/W,128/H);cv.width=Math.ceil(W*k);cv.height=Math.ceil(H*k);x.scale(k,k);x.font=F;x.fillStyle=g.c||'#ffffff';x.textAlign='center';x.textBaseline='middle';L.forEach((s,i)=>x.fillText(s,W/2,(i+.5)*58+5));}
  T0=new THREE.CanvasTexture(cv);T0.userAsp=cv.width/cv.height;T0.premultiplyAlpha=true;T0.anisotropy=2;}catch(e){softErr('print',e);T0=WR_NONE;}WEAR.pr.set(key,T0);return T0;}
/* ---------- putting it on ---------- */
/* in the sun of the village every colour comes out lighter than it was named: it is dyed darker by as much */
function wrDye(q){const m=Math.max(q.r,q.g,q.b,1e-4),k=m*wrL(WR_DYE,.88,Math.pow(m,6)),z=v=>k*Math.pow(v/m,.82);return q.setRGB(z(q.r),z(q.g),z(q.b));}
/* how much of its second colour a pattern shows: from far away only the mixture is seen */
const WR_SHARE={stripes:.46,pinstripe:.11,plaid:.42,check:.5,dots:.15,camo:.38,floral:.18,block:.4,band:.14,tiedye:.5,heather:.22,side:.08,leopard:.25};
const WR_DYE=.37,wrHL=s=>/^(long|wavy|curls|locs)$/.test((s.lk||{}).hs||'')?typeof s.lk.hr==='string'?2:1:0,wrGray=c=>c.r*.3+c.g*.59+c.b*.11,wrOf=spec=>!phOn(spec)||!WEAR.on?null:spec.lk.wd&&typeof spec.lk.wd==='object'?spec.lk.wd:spec.wear==='plain'||spec.wear==='jersey'?wrOld(spec):null;
{const f=lookDress;lookDress=function(spec,fem,job){const D=f.apply(this,arguments);let w=job?null:wrOf(spec);if(!w)return D;
  try{const s=fem?'f':'m';if(spec.wear==='jersey')w={t:'tee',f:.2,p:'band',c2:spec.accC||'#f2f2f2',g:null,b:{k:'shorts',c:spec.legs||'#f2f2f2'},h:{k:'sneakers',c:'#f2f2f2'}};
   const c=wrCut(w,s,+spec.buff>=.4,wrHL(spec)),H=(v,d)=>LC(phHex(v,d)),top=H(spec.outfit_color,'#7a8290'),b=w.b||{},j=w.j||{},h=w.h||{},x=w.x||{},bot=c.S==='dress'?top:H(spec.legs,'#3a4458'),lg=c.tg?H(w.tg||b.c||spec.legs,'#2a2a30'):bot,jc=H(j.c,'#4a5568'),sc=H(h.c,'#f0f0f0'),dk=(q,k)=>q.clone().multiplyScalar(k);
   D.pal=[top,w.sc?H(w.sc,'#ffffff'):top.clone(),jc,lg,sc,/tie/.test(c.x)?H(x.tie||x.bowtie,'#7a2230'):c.J&&(WR_JAC[c.J]||{}).l==='rib'?H(j.c2,'#'+dk(jc,.7).getHexString()):c.n==='hood'||c.jl==='hood'?w.st&&w.st!=='-'?H(w.st,'#ffffff'):(q=>q.clone().lerp(new THREE.Color(1,1,1),.05+.35*wrGray(q)))(c.jl==='hood'?jc:top):dk(jc,.7),LC(x.metal==='silver'?'#c9ccd2':'#d9b45a'),w.cc?H(w.cc,'#ffffff'):top.clone(),H(h.s,/boots|shoes|flats/.test(c.H)?'#2a2320':'#f4f2ec'),bot.clone(),H(x.scarf,'#8a3a3a')];
   if(!w.cc&&!w.p)D.pal[7].multiplyScalar(.96);D.trim=dk(bot,.9);D.sec=[H(w.c2,'#f2f2f2'),H(j.c2,'#f2f2f2'),H(b.c2,'#f2f2f2'),H(h.c2,'#f2f2f2')];
   // (from far away: both colours of a pattern in one)
   D.mix=D.pal.map(q=>q.clone());{const mx=(p,k,...L)=>{const v=WR_SHARE[p]||0;if(v)for(const i of L)D.mix[i].lerp(D.sec[k],v);};mx(w.p,0,0,1);if(/shirt|polo|hoodie|blouse/.test(c.T)&&!w.cc)mx(w.p,0,7);if(c.J)mx(j.p,1,2);mx(b.p,2,3);if(c.S==='dress')mx(w.p,0,9);else mx(b.p,2,9);
    const me=(g,...L)=>{const x=wrWv(w,g);if(x){const q=H(ikMean(x));for(const i of L)D.mix[i].copy(q);}};if(Array.isArray(w.w)){me('t',0,...(w.sc?[]:[1]),...(/shirt|polo|hoodie|blouse/.test(c.T)&&!w.cc?[7]:[]),...(c.S==='dress'?[9]:[]));if(c.J)me('j',2);if(c.S!=='dress')me('b',3,9);}}
   if(c.S&&!D.mix[9].equals(D.pal[9]))D.trim=D.mix[9].clone().multiplyScalar(.9);
   // outside in the sun everything comes out lighter than in a photograph: cloth is dyed a little deeper, white stays white
   for(const q of new Set([...D.pal,...D.sec,...D.mix,D.trim]))wrDye(q);D.cape=0;D.cut='wr:'+c.key;D.w=w;D.c=c;}catch(e){WEAR.on=false;softErr('clothes',e);}return D;};}
{const f=lookCloth;lookCloth=function(s,cut,cape){if(typeof cut==='string'&&cut.startsWith('wr:')){phSetup();return wrOutfit(wrKey(cut.slice(3))).cloth;}return f.apply(this,arguments);};}
{const f=lookSkinGeo;lookSkinGeo=function(s,cut){if(typeof cut==='string'&&cut.startsWith('wr:')){phSetup();return wrOutfit(wrKey(cut.slice(3))).skin;}return f.apply(this,arguments);};}
{const f=lookBody;lookBody=function(scn,bones,spec,fem,o){const L=f.apply(this,arguments);try{const k=scn.userData.look;if(L&&k&&typeof k.cut==='string'&&k.cut.startsWith('wr:')){const D=lookDress(spec,fem,false);if(D.cut===k.cut){const old=L.cloth.material;L.cloth.material=wrMat(D,spec);if(old&&old.dispose)old.dispose();L.cloth.userData.pal0=D.pal.map(c=>c.clone());L.cloth.userData.trim0=D.trim.clone();lookPaint(L.cloth);bshPut(L.cloth,spec,fem?'f':'m',D.c.S);}}}catch(e){WEAR.on=false;softErr('clothes on',e);}return L;};}
/* ---------- the wardrobe in words: what the picture is asked for, and how it is written down ---------- */
// (b: there is a picture, and the places in it are asked for too: the cloth and the print themselves are then taken from there, 96-ink.js)
const WR_ASK=b=>`"wear": what they have on, piece by piece, exactly as in the picture (if the legs or feet are not in it, what most likely goes with the rest):
 {"top": {"kind": "tee"|"long" (T-shirt with long sleeves)|"tank"|"polo"|"shirt" (with collar and buttons)|"blouse"|"sweater"|"hoodie"|"dress", "color": "#hex", "pattern": "plain"|"stripes"|"pinstripe"|"plaid"|"check"|"dots"|"camo"|"floral"|"block" (upper part in the second colour)|"band" (stripe across the chest)|"tiedye"|"heather"|"leopard", "color2": "#hex" of the pattern, ${b?'"cloth": [left, top, right, bottom] (0 to 1, in the first picture) of the largest piece of this cloth that lies smooth and evenly lit, with no skin, button, print or other garment in it (only if it has a pattern), ':''}"sleeve_color": "#hex" if the sleeves differ, "collar_color": "#hex" if it differs, "sleeves": 0 (none) to 1 (to the wrist; 0.35 is a T-shirt), "neck": "crew"|"v"|"scoop"|"collar"|"high", "fit": -1 (tight) to 1 (very wide), "tucked": true if tucked into the trousers or skirt, "length": for a dress 0.35 (short) to 1 (to the feet),
   "print": null | ${b?'{"box": [left, top, right, bottom] in the first picture, close round everything that is printed on the chest, all of it together, "text": only if it is nothing but a short plain word or number, "color": "#hex" of it}':'{"text": a plain word or number on the chest, "color": "#hex"} | {"rows": up to 16 strings of up to 16 characters, a small pixel picture of what is on the chest, "." for nothing, "colors": {"a": "#hex", ...}}'}, "print_size": "small"|"medium"|"large", "print_at": "middle"|"left"}${b?'':' (no brand names or logos: a plain shape in the same colours instead)'},
  "jacket": null | {"kind": "denim"|"leather"|"bomber"|"blazer"|"coat"|"cardigan"|"hoodie" (with a zip)|"vest"|"puffer", "color": "#hex", "color2": "#hex" of cuffs or pattern, "pattern": as above, ${b?'"cloth": [left, top, right, bottom] as above, ':''} "open": true if it hangs open, "fit": -1 to 1},
  "bottom": {"kind": "jeans"|"trousers"|"joggers"|"leggings"|"shorts"|"skirt"|"pencil"|"pleated"|"longskirt", "color": "#hex", "pattern": as above or "side" (stripe down the side), "color2": "#hex", ${b?'"cloth": [left, top, right, bottom] as above, ':''} "length": 0.3 to 1 (for shorts and skirts; 0.48 is the knee), "fit": -1 to 1, "ripped": true|false} (not for a dress), "tights": "#hex" of tights or leggings worn under a skirt or dress, or null,
  "shoes": {"kind": "sneakers"|"hightops"|"boots"|"shoes"|"flats"|"sandals"|"bare", "color": "#hex", "sole": "#hex", "color2": "#hex" of a stripe on them, or null},
  "belt": "#hex"|null, "tie": "#hex"|null, "bowtie": "#hex"|null, "scarf": "#hex"|null, "hood_strings": "#hex"|null (the two strings that hang from a hood), "necklace": "gold"|"silver"|null}`;
const wrTxt=(v,L)=>String(v==null?'':v).replace(/[<>{}|]/g,'').replace(/\s+/g,' ').trim().slice(0,L);
/* only what is allowed, over what they had on before */
function wrRead(j,old,spec){const W=j&&typeof j==='object'?j:{},o=old&&typeof old==='object'?JSON.parse(JSON.stringify(old)):{},P=v=>{const q=phOne(v,WR_PAT);return q==='plain'?null:q;},put=(x,k,v)=>{if(v===null||v===undefined||v===0||v===false||v==='')delete x[k];else x[k]=v;},T=W.top&&typeof W.top==='object'?W.top:null;
 // (cloth that was copied from a photograph stays until another one is asked for)
 for(const [g,x] of [['t',T],['j',W.jacket],['b',W.bottom]])if(Array.isArray(o.w)&&x&&typeof x==='object'&&['pattern','color','color2'].some(k=>k in x))o.w=o.w.filter(c=>c&&c.g!==g);
 if(T){const k=phOne(T.kind,Object.keys(WR_TOP));if(k&&k!==o.t){for(const q of ['s','n','l','f'])delete o[q];o.t=k;}
  if('pattern' in T){put(o,'p',P(T.pattern));if(!o.p)delete o.c2;}if(o.p&&phHex(T.color2,null))o.c2=phHex(T.color2,null);for(const [a,b] of [['sleeve_color','sc'],['collar_color','cc']])if(a in T)put(o,b,phHex(T[a],null));
  if(T.sleeves!=null&&isFinite(+T.sleeves))o.s=phNum(T.sleeves,0,1);if('neck' in T&&o.t!=='hoodie')put(o,'n',phOne(T.neck,['crew','v','scoop','collar','high']));if('fit' in T)put(o,'f',phNum(T.fit,-1,1));if('tucked' in T)put(o,'tk',T.tucked===true?1:0);if(T.length!=null&&o.t==='dress')o.l=phNum(T.length,.32,1);
  if('print' in T){const g=T.print;let q=null;if(g&&typeof g==='object'){if(typeof g.text==='string'&&wrTxt(g.text,12))q={t:wrTxt(g.text,12),c:phHex(g.color,'#ffffff')};else if(Array.isArray(g.rows)&&g.colors&&typeof g.colors==='object'){const K={};for(const k of Object.keys(g.colors).slice(0,8))if(k.length===1&&k!=='.'&&phHex(g.colors[k],null))K[k]=phHex(g.colors[k],null);const R=g.rows.filter(x=>typeof x==='string').slice(0,16).map(x=>x.slice(0,16).replace(/[^A-Za-z0-9.]/g,'.'));if(R.length>1&&Object.keys(K).length&&R.some(x=>[...x].some(c=>K[c])))q={r:R,k:K};}}put(o,'g',q);}
  if(o.g&&o.g.m){const z=phOne(T.print_size,['small','medium','large']);if(z){const f={small:.09,medium:.18,large:.27}[z]/Math.max(.02,o.g.w);if(f>1.25||f<.8){o.g.w=+(o.g.w*f).toFixed(3);o.g.h=+(o.g.h*f).toFixed(3);o.g.y=Math.min(o.g.y,1.43-o.g.h/2);}}}
  else if(o.g){const z=phOne(T.print_size,['small','medium','large']);if(z)put(o.g,'z',z==='small'?'s':z==='large'?'l':null);if('print_at' in T)put(o.g,'at',/left/i.test(T.print_at||'')?'left':null);}}
 if(!o.t)o.t='tee';
 if('jacket' in W){const J=W.jacket;if(!J||typeof J!=='object')delete o.j;else{const k=phOne(J.kind,Object.keys(WR_JAC)),x=o.j||{};if(k)x.k=k;if(x.k){for(const [a,b] of [['color','c'],['color2','c2']])if(a in J)put(x,b,phHex(J[a],null));if('pattern' in J)put(x,'p',P(J.pattern));if('open' in J)put(x,'o',J.open===true?1:0);if('fit' in J)put(x,'f',phNum(J.fit,-1,1));o.j=x;}}}
 const b0=W.bottom;if(b0&&typeof b0==='object'){const k=phOne(b0.kind,[...Object.keys(WR_BOT),'skirt','pencil','pleated','longskirt']),x=o.b||{};if(k&&k!==x.k){delete x.l;delete x.d;x.k=k;}if('pattern' in b0)put(x,'p',P(b0.pattern));if('color2' in b0)put(x,'c2',phHex(b0.color2,null));if(b0.length!=null&&/shorts|skirt|pencil|pleated/.test(x.k||''))x.l=phNum(b0.length,.3,1);if('fit' in b0)put(x,'f',phNum(b0.fit,-1,1));if('ripped' in b0)put(x,'d',b0.ripped===true?1:0);o.b=x;}
 if('tights' in W)put(o,'tg',phHex(W.tights,null));if(!o.b)o.b={k:'jeans'};if(!o.b.k)o.b.k='trousers';
 const h0=W.shoes;if(h0&&typeof h0==='object'){const x=o.h||{},k=phOne(h0.kind,WR_SHOE);if(k)x.k=k;for(const [a,b] of [['color','c'],['sole','s'],['color2','c2']])if(a in h0)put(x,b,phHex(h0[a],null));o.h=x;}
 if(!o.h||!o.h.k)o.h=Object.assign({k:'sneakers',c:'#e8e6e2'},o.h||{});
 const x=o.x||{};if('hood_strings' in W)o.st=phHex(W.hood_strings,null)||'-';for(const k of ['belt','tie','bowtie','scarf'])if(k in W)put(x,k,phHex(W[k],null));if('necklace' in W){const n=phOne(W.necklace,['gold','silver']);put(x,'necklace',n?1:0);put(x,'metal',n==='silver'?'silver':null);}if(Object.keys(x).length)o.x=x;else delete o.x;
 if(Array.isArray(o.w)){o.w=o.w.filter(c=>c&&(c.g==='t'||c.g==='j'&&o.j||c.g==='b'&&o.b));if(!o.w.length)delete o.w;}
 if(T&&phHex(T.color,null))spec.outfit_color=phHex(T.color,null);if(b0&&phHex(b0.color,null))spec.legs=phHex(b0.color,null);return o;}
/* the other way round: what they have on, in the words of the question */
function wrBack(spec){const w=wrOf(spec)||{},T={kind:w.t||'tee',color:spec.outfit_color,pattern:w.p||'plain'},q=(o,k,v)=>{if(v!==undefined&&v!==null)o[k]=v;};q(T,'color2',w.c2);q(T,'sleeve_color',w.sc);q(T,'collar_color',w.cc);q(T,'sleeves',w.s);q(T,'neck',w.n);q(T,'fit',w.f);T.tucked=!!w.tk;q(T,'length',w.l);const cw=g=>(Array.isArray(w.w)?w.w:[]).some(c=>c&&c.g===g)?'copied from the photo':undefined;q(T,'cloth',cw('t'));if(w.g&&w.g.m){T.print='copied from the photo';T.print_size=w.g.w<.12?'small':w.g.w>.22?'large':'medium';}else if(w.g){T.print=w.g.t?{text:w.g.t,color:w.g.c}:{rows:w.g.r,colors:w.g.k};q(T,'print_size',w.g.z==='s'?'small':w.g.z==='l'?'large':'medium');}
 const O={top:T,jacket:null};if(w.j){O.jacket={kind:w.j.k,color:w.j.c,pattern:w.j.p||'plain',open:!!w.j.o};q(O.jacket,'color2',w.j.c2);q(O.jacket,'cloth',cw('j'));}if(w.t!=='dress'){const b=w.b||{};O.bottom={kind:b.k||'jeans',color:spec.legs,pattern:b.p||'plain'};q(O.bottom,'color2',b.c2);q(O.bottom,'length',b.l);q(O.bottom,'fit',b.f);if(b.d)O.bottom.ripped=true;q(O.bottom,'cloth',cw('b'));}q(O,'tights',w.tg);
 const h=w.h||{};O.shoes={kind:h.k||'sneakers',color:h.c};q(O.shoes,'sole',h.s);q(O.shoes,'color2',h.c2);const x=w.x||{};if(w.st)O.hood_strings=w.st==='-'?null:w.st;for(const k of ['belt','tie','bowtie','scarf'])if(x[k])O[k]=x[k];if(x.necklace)O.necklace=x.metal||'gold';return O;}
/* people made from a photograph before there were these clothes: the same colours, today's cut */
function wrOld(spec){const c=spec.lk.ct,f=spec.gender==='female';return {t:c==='dress'||c==='robe'&&f?'dress':'tee',b:{k:c==='skirt'?'skirt':f?'jeans':'trousers'},h:{k:'sneakers',c:'#e8e6e2'}};}
const WR_ID=new WeakMap();let WR_IDN=0;function wrSig(s){const w=s.lk.wd;let i='';if(w&&typeof w==='object'){i=WR_ID.get(w);if(!i)WR_ID.set(w,i='~'+(++WR_IDN));}return i+(s.wear||'')+(s.legs||'');}   // has anything about their clothes changed?
