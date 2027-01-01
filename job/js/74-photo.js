/* ================= somebody you know, from a picture =================
   The player takes or picks a photo and writes a few words about the person. The picture is looked at once and let go: what stays is a short list of how they look
   (spec.lk, numbers and colours only) and what they are like. From then on they are a villager like any other: a newcomer with no friends, no enemies and no work yet.
   Their face is the village's own face, moved a little: a wider jaw, a longer nose, fuller lips. Their hair is one of a dozen cuts made here, once each, and shared by whoever wears it. */
const PHO={job:null,n:0,geo:new Map(),head:{},pic:null,busy:0,edit:null};
const PH_HS=['bald','ring','buzz','crop','short','fade','textured','quiff','slick','side','curly','afro','mohawk','bob','long','wavy','curls','pony','bun','buns','locs'];
const PH_BS=['stubble','moustache','goatee','full','long'];
const phS=lkS,phG=(x,s)=>Math.exp(-x*x/(s*s));
/* ---------- the head: how far its skin is from the middle, all the way round (measured once for men and once for women) ---------- */
function phHead(s){let H=PHO.head[s];if(H)return H;const P=lookParts(s),q=P.superhero,F=P.face||(P.face=lookFace(s)),p=q.pos,I=q.L[1]&&q.L[1].length?q.L[1]:q.L[0],ey=F.eye.y,C=[0,ey+.026,-.006],T=[];
 // triangles of the head, without the ears
 for(let i=0;i<I.length;i+=3){const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3;if((p[a+1]+p[b+1]+p[c+1])/3<ey-.16||Math.max(Math.abs(p[a]),Math.abs(p[b]),Math.abs(p[c]))>.0775&&p[a+1]<ey+.04)continue;T.push(p[a]-C[0],p[a+1]-C[1],p[a+2]-C[2],p[b]-p[a],p[b+1]-p[a+1],p[b+2]-p[a+2],p[c]-p[a],p[c+1]-p[a+1],p[c+2]-p[a+2]);}
 const NA=48,NE=26,R=new Float32Array((NA+1)*(NE+1));for(let e=0;e<=NE;e++)for(let a=0;a<=NA;a++){const el=(-62+152*e/NE)*Math.PI/180,az=a/NA*TAU,dx=Math.sin(az)*Math.cos(el),dy=Math.sin(el),dz=Math.cos(az)*Math.cos(el);let best=0;
   for(let i=0;i<T.length;i+=9){const e1x=T[i+3],e1y=T[i+4],e1z=T[i+5],e2x=T[i+6],e2y=T[i+7],e2z=T[i+8],px=dy*e2z-dz*e2y,py=dz*e2x-dx*e2z,pz=dx*e2y-dy*e2x,det=e1x*px+e1y*py+e1z*pz;if(det>-1e-12&&det<1e-12)continue;const inv=1/det,tx=-T[i],ty=-T[i+1],tz=-T[i+2],u=(tx*px+ty*py+tz*pz)*inv;if(u<-.02||u>1.02)continue;
     const qx=ty*e1z-tz*e1y,qy=tz*e1x-tx*e1z,qz=tx*e1y-ty*e1x,v=(dx*qx+dy*qy+dz*qz)*inv;if(v<-.02||u+v>1.02)continue;const t=(e2x*qx+e2y*qy+e2z*qz)*inv;if(t>best&&t<.2)best=t;}
   R[e*(NA+1)+a]=best;}
 // holes (the ears) are filled from both sides
 for(let e=0;e<=NE;e++)for(let a=0;a<=NA;a++){const i=e*(NA+1)+a;if(R[i]>.03)continue;let l=0,r=0,dl=1,dr=1;for(;dl<NA/2;dl++){l=R[e*(NA+1)+(a-dl+NA)%NA];if(l>.03)break;}for(;dr<NA/2;dr++){r=R[e*(NA+1)+(a+dr)%NA];if(r>.03)break;}R[i]=-((l*dr+r*dl)/(dl+dr)||.085);}
 for(let i=0;i<R.length;i++)R[i]=Math.abs(R[i]);
 return PHO.head[s]=H={C,ey,lip:F.lip.x,at(az,el){let a=az/TAU;a=(a-Math.floor(a))*NA;const e=clamp((el*180/Math.PI+62)/152*NE,0,NE-1e-4),a0=Math.floor(a),e0=Math.floor(e),fa=a-a0,fe=e-e0,W=NA+1;return (R[e0*W+a0]*(1-fa)+R[e0*W+a0+1]*fa)*(1-fe)+(R[(e0+1)*W+a0]*(1-fa)+R[(e0+1)*W+a0+1]*fa)*fe;}};}
/* where hair grows: high over the brow, down in front of the ears, low at the nape. rec: how far it has gone back */
function phLine(x,y,z,s,rec){const Y=y-(s==='f'?PHO.dy:0),ax=Math.abs(x),up=rec?rec*(.012+.03*phS(.014,.045,ax)*(1-phS(.06,.08,ax))):0,H=z>.02?1.7+(.065+up)*phS(.02,.075-rec*.02,z):1.635+.065*phS(-.05,.02,z);
 return phS(H-.004,H+.05-.036*phS(.03,.075,z),Y)*(1-phS(.076,.083,ax)*(1-phS(1.712,1.728,Y)));}
const PH_FIB=(()=>{const L=[],n=105;for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,r=Math.sqrt(1-y*y),a=i*2.399963;L.push([Math.cos(a)*r,y,Math.sin(a)*r]);}return L;})();
const phCurl=(x,y,z,w)=>{let m=9;for(const q of PH_FIB){const d=(x-q[0])**2+(y-q[1])**2+(z-q[2])**2;if(d<m)m=d;}return Math.sqrt(Math.max(0,1-m/(w*w)));};   // 1 in the middle of a curl, 0 between two
/* one cut: how thick the hair is in a direction, and how light or dark (locks show by the shade between them). d: direction, p: the skin there */
const PH_CUT={
 crop:{t:.0095,k:(d,a)=>[1,.8+.2*Math.cos(a*60)]},
 textured:{t:.021,k:(d,a,p,Y)=>{const r=.5+.5*Math.cos(a*19+Math.sin(a*7+d[1]*5)*1.3),top=phS(1.70,1.78,Y);return [(.42+.58*top)*(.72+.42*r),.45+.55*r];}},
 short:{t:.014,k:(d,a,p,Y)=>{const r=.5+.5*Math.cos(a*23+Math.sin(a*8+d[1]*5)*1.2),top=phS(1.69,1.78,Y);return [(.60+.40*top)*(.80+.25*r),.5+.5*r];}},
 fade:{t:.024,k:(d,a,p,Y)=>{const top=phS(1.728,1.768,Y),r=.5+.5*Math.cos(a*17+Math.sin(a*5+d[1]*6)*1.2);return [.13+.87*top*(.75+.35*r),top>.4?.45+.55*r:.62];}},
 quiff:{t:.022,k:(d,a,p,Y)=>{const top=phS(1.72,1.775,Y),f=top*phS(-.02,.07,p[2]),r=.5+.5*Math.cos(p[0]*330+Math.sin(p[2]*40)*1.1);return [.3+.7*top*(.8+.25*r)+f*1.35*(1-.35*Math.abs(p[0])/.06),.45+.55*r];}},
 slick:{t:.0125,k:(d,a,p)=>{const r=.5+.5*Math.cos(p[0]*420);return [.85+.3*r,.4+.6*r];}},
 side:{t:.021,k:(d,a,p,Y)=>{const top=phS(1.715,1.775,Y),x=p[0]-.034,part=phG(x,.0045)*top*phS(-.05,.03,p[2]),over=top*(x<0?phS(0,.03,-x)*(1-.35*phS(.04,.1,-x)):phS(0,.022,x)*.55),r=.5+.5*Math.cos(p[2]*250+p[0]*60);return [Math.max(.1,.42+over*(.85+.22*r)-part*.2),(.45+.55*r)*(1-.6*part)];}},
 curly:{t:.034,fine:1,k:(d,a,p,Y)=>{const c=phCurl(d[0],d[1],d[2],.21),top=phS(1.66,1.77,Y);return [(.34+.44*top)*(.62+.55*c),.22+.78*c];}},
 afro:{t:.062,fine:1,k:(d,a,p,Y)=>{const c=phCurl(d[0],d[1],d[2],.21);return [(.9+.12*phS(1.7,1.8,Y))*(.86+.16*c),.42+.58*c];}},
 mohawk:{t:.075,k:(d,a,p,Y)=>{const m=phG(p[0],.021),r=.5+.5*Math.cos(p[2]*230);return [.05+.95*m*(.78+.3*r)*phS(1.69,1.75,Y),.5+.5*r*m];}},
 ring:{t:.011,ring:1,k:(d,a)=>[.8,.7+.3*Math.cos(a*50)]},
 cap:{t:.016,k:(d,a,p)=>{const r=.5+.5*Math.cos(a*26+Math.sin(a*9)*1.2);return [.7+.35*r,.45+.55*r];}}};
PH_CUT.bob={...PH_CUT.cap,fall:.115,wave:0};PH_CUT.long={...PH_CUT.cap,fall:.34,wave:0};PH_CUT.wavy={...PH_CUT.cap,t:.02,fall:.33,wave:1};PH_CUT.curls={...PH_CUT.curly,t:.036,fall:.24,wave:2};
PH_CUT.pony={...PH_CUT.slick,t:.011,tail:1};PH_CUT.bun={...PH_CUT.slick,t:.011,knot:1};PH_CUT.locs={...PH_CUT.curly,t:.018,rope:1};
/* the hair itself, as one piece on the head's own bones */
function phHair(s,cut,o){const H=phHead(s),K=PH_CUT[cut]||PH_CUT.textured,P=lookParts(s),bi=n=>P.bones.indexOf(n),bH=bi('Head'),bN=bi('neck_01'),bS=bi('spine_03'),C=H.C,dy=s==='f'?PHO.dy:0;
 const NA=K.fine?64:52,up=K.fine?26:20,fall=K.fall||0,NF=fall?Math.max(4,Math.round(fall/.028)):0,rows=up+1+NF,t0=K.t*(o.hat?Math.min(1,.0085/K.t):1),pos=[],si=[],sw=[],al=[],on=[],uv=[];
 const eTop=Math.PI/2,eLow=(fall?-6:-52)*Math.PI/180,shY=(s==='f'?1.45:1.487);let n=0;const back=[];
 // behind the shoulders: how far back the clothes reach at a height
 if(fall)for(let y=1.1;y<1.6;y+=.02){let z=0;for(const q of [P.superhero,P.body])if(q)for(let i=0;i<q.n;i++)if(Math.abs(q.pos[i*3+1]-y)<.012&&Math.abs(q.pos[i*3])<.12&&q.pos[i*3+2]<z)z=q.pos[i*3+2];back.push(z);}
 const bz=y=>{const k=clamp((y-1.1)/.02,0,back.length-1.001),i=Math.floor(k);return back[i]*(1-k+i)+back[i+1]*(k-i);};
 const ring=[];
 // how much hair there is in a direction
 const grow=(p,el)=>{let m=phLine(p[0],p[1],p[2],s,o.rec||0);if(fall||K.rope){const fr=Math.abs(Math.atan2(p[0],p[2]));m=Math.max(m,phS(1.02,1.24,fr)*phS(-.4,-.1,el+.25));}
  if(o.fr&&p[2]>0){const b=(1-phS(.052,.07,Math.abs(p[0])))*phS(H.ey+.017,H.ey+.024,p[1]);m=Math.max(m,b);}return m;};
 // the rows of the piece follow the hairline, so that its edge is one smooth line
 const skinAt=(az,el)=>{const ce=Math.cos(el),R=H.at(az,el);return [C[0]+Math.sin(az)*ce*R,C[1]+Math.sin(el)*R,C[2]+Math.cos(az)*ce*R];},edge=[];
 for(let k=0;k<NA;k++){const az=k/NA*TAU,fr=Math.abs(k>NA/2?az-TAU:az);let el=1.2;while(el>eLow&&grow(skinAt(az,el),el)>.3)el-=.012;const reg=eLow+.17;edge.push(Math.max(reg,fall||K.rope?el+(reg-el)*phS(.8,1.07,fr):el));}
 const eEnd=k=>{k%=NA;return edge[(k+NA-1)%NA]*.25+edge[k]*.5+edge[(k+1)%NA]*.25;};
 for(let r=0;r<rows;r++)for(let k=0;k<=NA;k++){const az=k/NA*TAU,sa=Math.sin(az),ca=Math.cos(az);let x,y,z,m,ao,wh=1,wn=0,ws=0;
  if(r<=up){const eH=eEnd(k),el=r<=up-3?eTop+(eH-eTop)*Math.pow(r/(up-3),.92):eH-.17*(r-up+3)/3,ce=Math.cos(el),se=Math.sin(el),d=[sa*ce,se,ca*ce],R=H.at(az,el),p=[C[0]+d[0]*R,C[1]+d[1]*R,C[2]+d[2]*R],Y=p[1]-dy;
   m=grow(p,el);
   if(K.ring)m*=1-phS(1.705,1.732,Y);
   const a=Math.atan2(d[0],-d[2]*.75+d[1]*.35+.15),[tk,sh]=K.k(d,a,p,Y);let th=t0*tk;if(o.fr&&p[2]>.03&&p[1]<H.ey+.075)th=Math.max(th,.0075*(.8+.35*Math.cos(p[0]*330)));
   if(fall)th=Math.max(th,o.hat?.008+.012*phS(.02,-.1,el):.011+.012*phS(.5,-.1,el)*phS(.9,1.5,Math.abs(Math.atan2(d[0],d[2]))));
   if(!o.hat)th=Math.max(th,.0058);const e=phS(0,t0>.03?1.15:.55,m),in0=.006+.008*phS(-.3,-.75,el),off=-in0+(th+in0)*e;x=p[0]+d[0]*off;y=p[1]+d[1]*off;z=p[2]+d[2]*off;ao=sh*(.72+.28*e);
   if(cut==='afro'&&!o.hat){const q=e*.75,rr=.151,cy=C[1]+.016;const nx=d[0]*rr,ny=cy+d[1]*rr,nz=-.012+d[2]*rr*.98,c=.94+.075*sh;if(Math.hypot(nx,ny-C[1],nz)>Math.hypot(x,y-C[1],z)){x+=(nx*c-x)*q;y+=(ny-y)*q;z+=(nz*c-z)*q;}}
   if(r===up)ring.push([x,y,z]);on.push(m>.015?1:0);}
  else{const q=ring[k],j=(r-up)/NF,g=j*fall,fr=Math.abs(az>Math.PI?az-TAU:az),open=phS(1.0,1.18,fr);y=q[1]-g;const b=phS(shY+.105,shY-.035,y),swell=1+.1*phS(0,.05,g)-.12*phS(.05,.16,g);let wv=0;
   if(K.wave===1)wv=.010*Math.sin(g*62+sa*3)*phS(0,.05,g);else if(K.wave===2)wv=.014*(phCurl(sa*.9,g*6-1,ca*.9,.24)-.4);
   const lock=.5+.5*Math.cos(az*26+Math.sin(az*9)*1.2+(K.wave?g*22:0));x=q[0]*swell+sa*(wv+.004*lock);z=(q[2]-C[2])*swell+C[2]+ca*(wv+.004*lock);
   const zb=bz(y)-.014-.012*(1-Math.min(1,Math.abs(x)/.12))-.006*lock-Math.max(0,wv)*.6,xb=sa*Math.min(.118,.062+.075*Math.abs(sa))*(1-.34*j*j);x=x+(xb-x)*b;y+=(.030*Math.pow(Math.min(1,Math.abs(xb)/.1),2)-.014*lock)*phS(.55,1,j)*(fall>.2?1:.35);z=z+(Math.min(z,zb)-z)*b;
   m=open;ao=(.42+.58*lock)*(1-.25*j)*(K.wave===2?.45+.75*phCurl(sa*.9,g*6-1,ca*.9,.24):1);wh=phS(shY-.06,shY+.09,y);ws=1-wh;on.push(m>.3?1:0);}
  pos.push(x,y,z);uv.push(PHO.uv[0],PHO.uv[1]);si.push(bH,bN,bS,0);sw.push(wh,wn,ws,0);al.push(0,Math.round(255*clamp(ao,.05,1)),0,127);n++;}
 const L=[[],[],[]],W=NA+1,quad=(l,a,b,c,d)=>{if(on[a]||on[b]||on[c]||on[d])L[l].push(a,c,b,b,c,d);};
 // coarser from afar, but always with a row on the hairline itself; the coarsest leaves out whatever is half under the skin
 for(let l=0;l<3;l++){const st=l===2?4:l+1,rs=l===2?3:l+1;for(let r=0;r<rows-1;){let r2=Math.min(rows-1,r<up?Math.min(up,r+rs):r+rs);if(l&&r<up-3)r2=Math.min(r2,up-3);for(let k=0;k<NA;k+=st){const a=r*W+k,b=a+st,c=r2*W+k,d=c+st;if(l===2&&!(on[a]&&on[b]&&on[c]&&on[d]))continue;quad(l,a,b,c,d);}r=r2;}}
 const g0=phPiece(n,pos,uv,si,sw,al,L,NA),out=[g0];
 // what hangs or sits on it
 const tube=(pts,rad,seg,bend,shade)=>{const po=[],u=[],a=[],b=[],c=[],LL=[[],[],[]];pts.forEach((q,i)=>{const nx=pts[Math.min(pts.length-1,i+1)],pv=pts[Math.max(0,i-1)],dir=new THREE.Vector3(nx[0]-pv[0],nx[1]-pv[1],nx[2]-pv[2]).normalize(),sx=new THREE.Vector3(0,0,1).cross(dir);if(sx.lengthSq()<.01)sx.set(1,0,0);sx.normalize();const up2=new THREE.Vector3().crossVectors(dir,sx);
    for(let k=0;k<=seg;k++){const t=k/seg*TAU,R=rad(i/(pts.length-1),t);po.push(q[0]+(sx.x*Math.cos(t)+up2.x*Math.sin(t))*R,q[1]+(sx.y*Math.cos(t)+up2.y*Math.sin(t))*R,q[2]+(sx.z*Math.cos(t)+up2.z*Math.sin(t))*R);u.push(PHO.uv[0],PHO.uv[1]);const h=bend?phS(bend[1],bend[0],q[1]):1;a.push(bH,bS,0,0);b.push(h,1-h,0,0);c.push(0,Math.round(255*shade(i/(pts.length-1),t)),0,127);}});
   for(let l=0;l<3;l++){const st=l===2?Math.max(2,Math.ceil(seg/4)):l===1&&seg>7?2:1,rs=l===2?2:1;for(let i=0;i<pts.length-1;i+=rs)for(let k=0;k<seg;k+=st){const i2=Math.min(pts.length-1,i+rs),k2=Math.min(seg,k+st),A=i*(seg+1)+k,B=i*(seg+1)+k2,D=i2*(seg+1)+k,E=i2*(seg+1)+k2;LL[l].push(A,D,B,B,D,E);}}
   out.push(phPiece(po.length/3,po,u,a,b,c,LL,seg));};
 const zB=C[2]-H.at(Math.PI,.35);
 if(K.tail&&!o.hat||K.tail){const y=H.ey+(o.hat?-.005:.045),z=C[2]-H.at(Math.PI,Math.asin(clamp((y-C[1])/.1,-1,1)))-.006;tube([[0,y,z+.012],[0,y+.004,z-.016],[0,y-.012,z-.044],[0,y-.05,z-.062],[0,y-.1,z-.064],[0,y-.15,z-.054],[0,y-.195,z-.042],[0,y-.225,z-.036]],(j,t)=>(j<.05?.012:j<.17?.0135:.031*Math.pow(Math.sin(Math.min(1,.28+j*.8)*Math.PI),.7)+.002)*(1+.1*Math.cos(t*5)),12,[shY+.12,shY-.03],(j,t)=>j<.17?.35:.55+.45*Math.cos(t*5));}
 if(K.knot){const y=H.ey+(o.hat?-.01:.062),z=C[2]-H.at(Math.PI,Math.asin(clamp((y-C[1])/.1,-1,1)))-.012,r=.036;const Pn=[];for(let i=0;i<=8;i++)Pn.push([0,y+.004*0,z+r*.95-(i/8)*r*1.9]);tube(Pn,(j,t)=>Math.max(.001,r*Math.sin(Math.min(.999,Math.max(.03,j))*Math.PI)**.62*(1+.07*Math.cos(j*20+t*2))),14,null,(j,t)=>.55+.45*Math.cos(j*20+t*2));}
 if(K.rope){for(let k=0;k<36;k++){const az=(1.1+(TAU-2.2)*(k+.5)/36),el=(o.hat?[-.26,-.16,-.06]:[.05,.42,.8])[k%3],R=H.at(az,el)+(o.hat?.004:.012),ce=Math.cos(el),x0=Math.sin(az)*ce*R,y0=C[1]+Math.sin(el)*R,z0=C[2]+Math.cos(az)*ce*R,rr=[.094,.101,.107][k%3],x1=Math.sin(az)*rr,z1=C[2]+Math.cos(az)*rr*1.06,yE=C[1]-.115-.03*((k*7)%5)/4;
    const Q=[];for(let i=0;i<=5;i++){const j=i/5,e=phS(0,.4,j);Q.push([x0+(x1-x0)*e,y0+(yE-y0)*j,z0+(z1-z0)*e-.01*j*j]);}tube(Q,(j,t)=>.0095*(1+.12*Math.cos(j*34))*(j>.95?.7:1),5,null,(j)=>.62+.38*Math.cos(j*34));}}
 return out;}
function phPiece(n,pos,uv,si,sw,al,L,seg){const R=lookPiece({L},n,pos,uv,si,sw,al,0,seg);return R;}
/* a beard long enough to hang: over jaw and chin first, then down */
function phBeard(s){const H=phHead(s),P=lookParts(s),b=P.bones.indexOf('Head'),C=H.C,pos=[],uv=[],si=[],sw=[],al=[],L=[[],[],[]],S=20,F=5,R=11,ly=H.lip,ring=[];let n=0;
 for(let r=0;r<=R;r++)for(let k=0;k<=S;k++){const q=(k/S-.5)*2,az=q*1.18,lock=.5+.5*Math.cos(k*2.2+Math.min(r,6)*.6);let x,y,z,ao;
  if(r<=F){const j=r/F,y0=ly-.0135+.052*phS(.3,1,Math.abs(q)),y1=ly-.052,yy=y0+(y1-y0)*j,D=Math.hypot(.078,yy-C[1]),el=Math.atan2(yy-C[1],.08-.02*Math.abs(q)),R0=H.at(az,el),off=-.003+.017*phS(0,.75,j)*(1-.75*phS(.6,1,Math.abs(q)))+.003*lock*j;x=C[0]+Math.sin(az)*Math.cos(el)*(R0+off);y=C[1]+Math.sin(el)*(R0+off);z=C[2]+Math.cos(az)*Math.cos(el)*(R0+off);ao=.45+.5*lock;if(r===F)ring[k]=[x,y,z];}
  else{const j=(r-F)/(R-F),g=ring[k],w=Math.pow(1-j,.42);const q2=q*q,sw2=1+.10*Math.sin(Math.min(1,j*1.5)*Math.PI);x=g[0]*(.30+.70*w)*sw2;y=g[1]-.115*j*(1-.45*q2)-.006*lock*j;z=g[2]+(.092-g[2])*phS(0,.55,j)*(1-.55*q2)+.012*Math.sin(j*Math.PI)*(1-q2)+.004*lock*w;ao=.38+.55*lock;}
  pos.push(x,y,z);uv.push(PHO.uv[0],PHO.uv[1]);si.push(b,0,0,0);sw.push(1,0,0,0);al.push(0,Math.round(255*ao),0,127);n++;}
 for(let l=0;l<3;l++){const st=l===2?4:l+1,W=S+1;for(let r=0;r<R;r+=l?2:1)for(let k=0;k<S;k+=st){const r2=Math.min(R,r+(l?2:1)),k2=Math.min(S,k+st);L[l].push(r*W+k,r2*W+k,r*W+k2,r*W+k2,r2*W+k,r2*W+k2);}}
 return lookPiece({L},n,pos,uv,si,sw,al,0,0);}
/* ---------- the face: the village's own, moved a little ---------- */
/* f: w width, j jaw, l length, c chin, k cheeks, n nose width, o nose size, m lips, u mouth width, e eye size, d eyes apart, r ears, sm smile (each -1..1). Nobody poses for a photograph with the grim look of the village's own face: without a word about it, a little friendlier */
function phWarp(f,s){const F=lookParts(s).face||(lookParts(s).face=lookFace(s)),E=F.eye,ly=F.lip.x,U=E.y-ly,V=k=>clamp(+f[k]||0,-1,1),w=V('w'),j=V('j'),l=V('l'),c=V('c'),k=V('k'),n=V('n'),o=V('o'),m=V('m'),u=V('u'),es=V('e'),ed=V('d'),er=V('r'),sm=f.sm==null?.35:V('sm'),cy=ly-.052;
 const base=(x,y,z,out)=>{const ax=Math.abs(x),sg=x<0?-1:1,front=phS(-.01,.05,z);let X=x,Y=y,Z=z;
  const hd=phS(cy-.02,cy+.035,y);X*=1+w*.085*hd;
  {const jw=(1-phS(ly+.002,ly+.052,y))*phS(cy-.022,cy+.004,y)*phS(-.05,.0,z);X*=1+j*.17*jw*phS(.008,.035,ax);if(j<0)Z+=0;else Y-=j*.003*jw*phS(.02,.04,ax);}
  {const lo=1-phS(ly-.006,E.y-.012,y),nk=phS(cy-.05,cy-.008,y);Y-=l*(l>0?.0085:.0095)*lo*nk*phS(-.045,.01,z);}
  {const ch=(1-phS(ly-.034,ly-.010,y))*phS(cy-.03,cy-.006,y)*front;Y-=c*(c>0?.0095:.0075)*ch;Z+=c*.0045*ch*phG(ax,.03);}
  {const g=phG(ax-.05,.022)*phG(y-ly-.016,.026)*front;X+=sg*k*.0085*g;Z+=k*.0045*g;if(k>0){const q=phG(ax,.045)*phG(y-cy,.02)*phS(-.02,.03,z);Y-=k*.0065*q;Z-=k*.001*q;X+=sg*k*.006*phG(y-cy-.006,.02)*phS(.01,.04,ax)*front;}}
  {const ny=ly+.030,tip=phG(y-ny,.0135)*(1-phS(.02,.034,ax))*phS(.075,.095,z);X+=x*n*.42*tip;const br=phS(ly+.013,ly+.024,y)*(1-phS(E.y-.004,E.y+.016,y))*phG(ax,.0135)*phS(.08,.092,z);Z+=o*(.0095*br*(1-.55*phS(ny+.004,E.y,y)));Y-=o*.0032*tip*phG(ax,.012);}
  {const q=phG(y-ly,.0085)*(1-phS(F.lip.z*.7,F.lip.z*1.15,ax))*phS(.05,.075,z);Z+=m*(m>0?.0034:.0013)*q;Y+=m*(m>0?.0021:.0009)*phS(.001,.006,Math.abs(y-ly))*Math.sign(y-ly)*q*1.6;const mw=phG(y-ly,.013)*(1-phS(F.lip.z*1.1,F.lip.z*2,ax))*phS(.04,.06,z);X+=x*u*.17*mw;
   // a smile: the corners up and out, the middle a touch lower, the cheeks fuller. Below 0 it is the other way round
   const lw=F.lip.z*(1+u*.17),cn=phG(ax-lw,.0105)*phG(y-ly-.001,.0125)*phS(.03,.06,z);Y+=sm*.0056*cn;X+=sg*Math.max(0,sm)*.0036*cn;Z-=Math.max(0,sm)*.0016*cn;Y-=sm*.0012*phG(ax,.012)*phG(y-ly,.011)*front;const ck=phG(ax-.041,.015)*phG(y-ly-.030,.016)*front;Z+=Math.max(0,sm)*.0026*ck;Y+=Math.max(0,sm)*.0016*ck;}
  if(er){const q=phS(.072,.088,ax)*phG(y-E.y+.006,.034)*phG(z+.012,.04);X+=sg*er*.0075*q;Z+=er*.004*q;}
  out[0]=X;out[1]=Y;out[2]=Z;return out;};
 // the eyes stay round: they move as one with what is round them
 const e0=base(E.x,E.y,E.z,[0,0,0]),eX=e0[0]+ed*.0032,eY=e0[1],eZ=e0[2],sc=1+es*.11,q=[0,0,0];
 const f3=(x,y,z,out)=>{base(x,y,z,out);const sg=x<0?-1:1,dx=Math.abs(x)-E.x,dy=y-E.y,dz=z-E.z,r=Math.hypot(dx,dy,dz)/E.w,g=1-phS(1.25,2.5,r);if(g>0){const h=1+(sc-1)*(1-phS(1.5,2.6,r));out[0]+=(sg*(eX+dx*h)-out[0])*g;out[1]+=(eY+dy*h-out[1])*g;out[2]+=(eZ+dz*h-out[2])*g;}return out;};
 const lp=base(0,ly,.1,[0,0,0]);
 return {f:f3,eye:new THREE.Vector4(eX,eY,eZ,E.w*sc),lip:new THREE.Vector4(lp[1],F.lip.y,F.lip.z*(1+u*.17),1)};}
function phMove(lods,W,s,brow){const A=lods[0].attributes,P=A.position,N=A.normal,Q=A.aL,n=P.count,pos=new Float32Array(P.array),nor=new Float32Array(N.array),lo=phHead(s).lip-.13,a=[0,0,0],b=[0,0,0],c=[0,0,0],d=[0,0,0],h=.0012,T=lookParts(s).face,by=PHO.by[s],B=clamp(+brow||0,-1,1);
 for(let i=0;i<n;i++){const j=i*3,x=pos[j],y0=pos[j+1],z=pos[j+2];if(y0<lo)continue;let y=y0;if(Q&&Q.getX(i)===1&&B)y=by+(y-by)*(1+B*(y<by?.12:B>0?.5:.7));if(Q&&Q.getX(i)===1){const ax=Math.abs(x),k=ax<.02?1:phS(T.eye.y+.004,T.eye.y+.012,y0);y+=k*(.0010+.0037*(1-phS(.006,.046,ax))-.0018*phS(.028,.056,ax));}   // (level brows instead of frowning ones)
  if(W.fn){b[0]=nor[j];b[1]=nor[j+1];b[2]=nor[j+2];W.fn(x,y,z,a,b);pos[j]=a[0];pos[j+1]=a[1];pos[j+2]=a[2];nor[j]=b[0];nor[j+1]=b[1];nor[j+2]=b[2];continue;}
  W.f(x,y,z,a);if(Math.abs(a[0]-x)+Math.abs(a[1]-y0)+Math.abs(a[2]-z)<1e-6)continue;pos[j]=a[0];pos[j+1]=a[1];pos[j+2]=a[2];if(W.round)continue;
  W.f(x+h,y,z,b);W.f(x,y+h,z,c);W.f(x,y,z+h,d);for(let k=0;k<3;k++){b[k]=(b[k]-a[k])/h;c[k]=(c[k]-a[k])/h;d[k]=(d[k]-a[k])/h;}
  const nx=nor[j],ny=nor[j+1],nz=nor[j+2],X=(c[1]*d[2]-c[2]*d[1])*nx+(d[1]*b[2]-d[2]*b[1])*ny+(b[1]*c[2]-b[2]*c[1])*nz,Y=(c[2]*d[0]-c[0]*d[2])*nx+(d[2]*b[0]-d[0]*b[2])*ny+(b[2]*c[0]-b[0]*c[2])*nz,Z=(c[0]*d[1]-c[1]*d[0])*nx+(d[0]*b[1]-d[1]*b[0])*ny+(b[0]*c[1]-b[1]*c[0])*nz,L=Math.hypot(X,Y,Z)||1;nor[j]=X/L;nor[j+1]=Y/L;nor[j+2]=Z/L;}
 const PA=new THREE.BufferAttribute(pos,3),NA=new THREE.BufferAttribute(nor,3),out=lods.map(g=>{const q=new THREE.BufferGeometry();for(const k in g.attributes)q.setAttribute(k,k==='position'?PA:k==='normal'?NA:g.attributes[k]);q.setIndex(g.index);q.boundingSphere=g.boundingSphere.clone();q.userData.bigBS=1;return q;});if(lods.far)out.far=lods.far;return out;}

/* ---------- putting it on ---------- */
function phSetup(){if(PHO.uv)return;const a=lookFace('m').eye.y,b=lookFace('f').eye.y;PHO.dy=b-a;PHO.by={};for(const s of ['m','f']){const e=lookParts(s).eyebrows;let y=0;for(let i=0;i<e.n;i++)y+=e.pos[i*3+1];PHO.by[s]=y/e.n;}
 // one plain spot of the hair picture, as light as the whole of it: these cuts bring their own light and dark
 PHO.uv=[.5,.5];try{const Q=lookParts('m').hairlong,tx=crwTex(Q.m.material.map),K=crwTexAvg(Q),c=[0,0,0];let best=1e9;for(let y=2;y<62;y++)for(let x=2;x<62;x++){let d=0;for(const [i,j] of [[0,0],[.6,0],[0,.6],[-.6,0],[0,-.6]]){crwTx(tx,(x+i)/64,(y+j)/64,c);d+=Math.abs(c[0]-K.r)+Math.abs(c[1]-K.g)+Math.abs(c[2]-K.b);}if(d<best){best=d;PHO.uv=[x/64,y/64];}}}catch(e){softErr('hair picture',e);}}
const phGrown=s=>(s.age_stage||'adult')==='adult',phHat=s=>/^(strawhat|cap|beanie|feather)$/.test(s.acc||'');
/* nothing at all, for a bald head whose brows are painted: a speck inside the skull */
const phNone=s=>{const b=lookParts(s).bones.indexOf('Head');return lookPiece({L:[[0,1,2]]},3,[0,1.68,0,.001,1.68,0,0,1.681,0],[0,0,0,0,0,0],[b,0,0,0,b,0,0,0,b,0,0,0],[1,0,0,0,1,0,0,0,1,0,0,0],[0,255,0,128,0,255,0,128,0,255,0,128],0,0);};
/* the hair and brows of somebody, before the face is moved. null: one of the village's own kinds */
function phCutGeo(spec,s,far){const lk=spec.lk,nb=!!lk.fp&&!far,BR=nb?[]:['eyebrows'];phSetup();let c=lk.hs;if(!PH_HS.includes(c))c='textured';const hat=phHat(spec),bd=lk.bs==='long'&&s==='m'&&phGrown(spec),rec=phGrown(spec)?Math.round((+lk.rec||0)*2)/2:0,own=!!PH_CUT[c];
 const key=[s,c,own&&hat?1:0,own?rec:0,own&&lk.fr&&!hat?1:0,bd?1:0,nb?1:0].join('|');let g=PHO.geo.get(key);if(g)return g;
 if(!own&&!bd&&!nb)g=lookHairGeo(s,c==='buns'?'buns':'bald');else{lookHairGeo(s,'bald');const ex=own?phHair(s,c,{hat,rec,fr:lk.fr&&!hat}):[];if(bd)ex.push(phBeard(s));if(nb&&!ex.length&&c!=='buns')ex.push(phNone(s));g=lookJoin(s,c==='buns'?BR.concat('hairbuns'):BR,ex);}
 g.own=own;PHO.geo.set(key,g);return g;}
/* from far away: the same hair on the stand-in; somebody who was measured keeps their own head and their own colours too */
function phFar(spec,s,cut){try{const lk=spec.lk,old=()=>phCutGeo(lk.hs==='buzz'?{lk:{hs:'crop'}}:spec,s,1);if(typeof lk.fs!=='string'||!lk.fp||!fcBase(s))return {hair:old()};
  const G=phShape(spec,s,cut);if(!G.skin.eye&&G.W.fs)G.skin.eye=fpFar(spec,s,G.W);if(!G.skin.bd&&lk.fp.bd&&s==='m'&&phGrown(spec))G.skin.bd=fpBd(lk.fp.bd,s,G.skin[0].attributes.aOP);return {skin:ikFarSkin(spec,s,G.skin),hair:G.hair.fz||lk.hs!=='buzz'?G.hair:old(),
   // (measured, so that nobody changes colour when they walk away)
   ink:(c,sk)=>{if(sk){const v=fpHex(spec.skin_tone||'#c99a76').map(fpTone);return c.setRGB(v[0]*.85,v[1]*.88,v[2]*.87);}const bb=fzOf(spec)===FZ_BALD&&lk.fp.bd,g=!bb&&lk.hc&&lk.hc.g||[1,1,1],v=fzTone(fpHex(bb&&bb.c||spec.hair_color||'#5a3a22')).map((a,i)=>a*g[i]),m=Math.max(...v)||1;return c.setRGB(...v.map(a=>a*(.36+.42*a/m)));}};}catch(e){softErr('look far',e);return null;}}
const PH_FACE=['w','j','l','c','k','n','o','m','u','e','d','r','b','sm','fs'];
/* one face is worked out once and kept: somebody who walks out of sight and back does not cost it again */
/* one name for one face, for whoever makes it and whoever clears it away */
const phKey=(s,lk,cut)=>s+PH_FACE.map(k=>lk[k]==null?'':lk[k]).join(',')+(lk.fp&&lk.fp.bd?JSON.stringify(lk.fp.bd):'')+cut;
function phShape(spec,s,cut){const lk=spec.lk,fz=typeof lk.fs==='string'&&fzOf(spec),base=fz?null:phCutGeo(spec,s),own=typeof cut==='string'&&cut.startsWith('wr:'),key=phKey(s,lk,own?cut:'');let F=PHO.mv.get(key);
 if(!F){const W=phWarp(lk,s),b=lookSkinGeo(s,cut),skin=phMove(b,W,s);if(lk.fp&&lk.fp.bd&&s==='m'&&phGrown(spec))fpThick(skin,b[0].attributes.position,lk.fp.bd,s);for(const g of skin)g.setAttribute('aOP',b[0].attributes.position);if(W.fs&&W.eyes)fcLids(skin,b[0].attributes.position,W,s);F={W,skin,eyes:phMove(lookEyeGeo(s),W.e?{f:W.e,round:1}:W,s),hair:new Map()};if(W.e)for(const g of F.eyes)g.setAttribute('aOP',lookEyeGeo(s)[0].attributes.position);PHO.mv.set(key,F);}
 const hk=fz?fzKey(spec)+(own?'':cut):base;let h=F.hair.get(hk);
 if(!h&&fz){const cl=[lookCloth(s,cut,0)[1],lookSkinGeo(s,cut)[1]];cl.skin=F.skin[0];h=fzMake(spec,s,F.W,cl);if(h)F.hair.set(hk,h);}if(h&&h.scalp&&F.skin[0].attributes.aL!==h.scalp){for(const g of F.skin)g.setAttribute('aL',h.scalp);F.skin.sc=h.no;}
 if(!h){const b=base||phCutGeo(spec,s);h=phMove(b,F.W,s,lk.b);h.own=b.own;F.hair.set(hk,h);}return {W:F.W,skin:F.skin,eyes:F.eyes,hair:h};}
PHO.mv=new Map();
const PH_SKIN_F=`
 // only the lights and darks of the skin picture, softly: its own brown would stain every colour taken from a photograph
 {vec3 rl=max(texelColor.rgb,vec3(.0005))/vec3(.36,.155,.075);float rm=dot(rl,vec3(.35,.45,.2));rl=mix(vec3(rm),rl,.6);rl=pow(rl,vec3(.8));diffuseColor.rgb=diffuse*vec3(.36,.155,.075)*rl;}
 if(vBP.y<1.47){float lu=dot(texelColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(diffuse*vec3(.42,.19,.088),diffuseColor.rgb,smoothstep(.07,.13,lu));}
 if(uLk.w>.02){vec2 q=vec2(vBP.x/(uLip.z*1.02),(vBP.y-uLip.x)/.0088);float k=(1.-smoothstep(.62,1.,length(q)))*step(.045,vBP.z);diffuseColor.rgb=mix(diffuseColor.rgb,uLkC,k*uLk.w);}
 if(uLk.y>.02||uLk.z>.02){float ax=abs(vBP.x),up=vBP.y-uLip.x,fr=smoothstep(.02,.06,vBP.z);
  if(uLk.y>.02){vec2 g=vec2(vBP.x*230.,vBP.y*230.),c=floor(g);float h=fract(sin(dot(c,vec2(12.9898,78.233)))*43758.5453),h2=fract(h*57.31);float d=length(g-c-.25-.5*vec2(h,h2));float k=exp(-pow((up-.036)/.02,2.))*(1.-smoothstep(.052,.068,ax))*fr;diffuseColor.rgb*=1.-uLk.y*.42*k*step(.42,h2)*(1.-smoothstep(.16,.34,d));}
  if(uLk.z>.02){float w=0.;float b=up-.112;w+=exp(-pow(fract(b*105.+.12*sin(ax*60.))-.5,2.)*60.)*exp(-pow(b/.016,2.))*(1.-smoothstep(.035,.058,ax));   // the brow
   float nx=.017+.9*max(0.,.032-up);w+=.95*exp(-pow((ax-nx)/.0022,2.))*smoothstep(-.004,.006,up)*(1.-smoothstep(.028,.036,up));   // from the nose to the corners of the mouth
   float cx=ax-.052,cy=up-.083;w+=.8*exp(-pow(fract((cy+cx*.5*sign(cy))*170.)-.5,2.)*50.)*smoothstep(0.,.004,cx)*(1.-smoothstep(.010,.018,cx))*(1.-smoothstep(.007,.012,abs(cy)));   // the corners of the eyes
   w+=.6*exp(-pow((up-.0685-.004*cos((ax-.034)*90.))/.0017,2.))*(1.-smoothstep(.012,.017,abs(ax-.034)));diffuseColor.rgb*=1.-uLk.z*.34*clamp(w,0.,1.)*fr;}}
`;
function phSkin(m,lk,up){const ob=m.onBeforeCompile,U={uTl:{value:new THREE.Vector2(Math.cos(up||0),Math.sin(up||0))},uLk:{value:lk.fp?new THREE.Vector4():new THREE.Vector4(lk.bs==='moustache'?1:0,lk.fk||0,lk.wr||0,lk.lp?.62:0)},uLkC:{value:LC(lk.lp||'#b0524e')}};
 m.onBeforeCompile=function(sh,r){ob.call(this,sh,r);Object.assign(sh.uniforms,U);const mus=t=>t.split('return k*smoothstep(-.014').join('k*=mix(1.,smoothstep(.004,.0075,r)*(1.-smoothstep(.03,.04,ax)),uLk.x);return k*smoothstep(-.014');
  // everything on a face is painted and moved by where it would be on the village's own face; the shape of this one comes last
  sh.vertexShader='attribute vec3 aOP;uniform vec4 uLk;uniform vec2 uTl;\n'+mus(sh.vertexShader).split(LK_FACE_V).join('\n transformed=aOP;'+LK_FACE_V.replace(/\bposition\b/g,'aOP')+'\n {vec3 pD=transformed-aOP;pD.yz=vec2(pD.y*uTl.x+pD.z*uTl.y,pD.z*uTl.x-pD.y*uTl.y);transformed=position+pD;}');
  sh.fragmentShader='uniform vec4 uLk;uniform vec3 uLkC;\n'+mus(sh.fragmentShader).split(LK_FACE_F).join(PH_SKIN_F+LK_FACE_F);};
 m.customProgramCacheKey=()=>'lkskinP4';}
/* the game's skin picture is a warm brown of its own and its hair picture is dark: a colour taken from a photograph has to come out as itself */
const PH_TONE=[.96,1.80,4.0],PH_TONEH=1.75;function phTone(c){c.r=Math.pow(c.r,.9)*PH_TONE[0];c.g=Math.pow(c.g,.9)*PH_TONE[1];c.b=Math.pow(c.b,.9)*PH_TONE[2];return c;}
/* the village gives a newcomer another colour when somebody already wears theirs, and a hat of their own. Not somebody out of a photograph: they keep what they came in */
{const f=lookAssign;lookAssign=function(o,spec){if(spec&&spec.lk){if(!spec.acc)spec.acc='none';if(!spec.accC)spec.accC=OUTFIT_X[hashStr(spec.name||'')%OUTFIT_X.length];return;}return f.apply(this,arguments);};}
function phOn(spec){const k=spec&&spec.lk;return !!(k&&typeof k==='object'&&PHO.on);}PHO.on=true;
{const f=lookBody;lookBody=function(scn,bones,spec,fem,o){const L=f.apply(this,arguments);if(L&&!(o&&o.job)&&phOn(spec))try{const s=fem?'f':'m',lk=spec.lk,G=phShape(spec,s,scn.userData.look.cut),U=scn.userData.look.U;
   L.body.geometry=G.skin[0];L.body.userData.lod=G.skin;phTone(L.body.material.color);L.body.material.roughness=.84;L.body.material.envMapIntensity=.5;if(L.body.material.normalScale)L.body.material.normalScale.multiplyScalar(+spec.buff>=.4?.85:.45);phSkin(L.body.material,lk,G.W.up);if(lk.fp&&fcBase(s)){U.uBeard.value.w=0;const c=fpHex(spec.skin_tone||'#c99a76');L.body.material.color.setRGB(fpTone(c[0])/.36,fpTone(c[1])/.155,fpTone(c[2])/.075);fpSkin(L.body.material,spec,s,U);}if(ikOn(L.body.material,spec,s))U.uTat.value=0;bshPut(L.body,spec,s);L.hair.material.color.multiplyScalar(PH_TONEH);
   const E={uEye:{value:G.W.eye},uGaze:U.uGaze};L.eyes.geometry=G.eyes[0];L.eyes.userData.lod=G.eyes;if(G.W.fs){const ew=G.W.eye.w;L.eyes.material=fcEyeMat(spec.eye_color,s,U,(lk.fp&&+lk.fp.ir||6.2)/1000/ew,G.W);const q=U.uIris.value,l=q.r*.3+q.g*.59+q.b*.11;q.multiplyScalar(.5+.5*Math.exp(-l/.08));}else{L.eyes.material=lookEyeMat(spec.eye_color,E);U.uIris=E.uIris;E.uIris.value.multiplyScalar(.62);}
   L.hair.geometry=G.hair[0];L.hair.userData.lod=G.hair;if(G.hair.fz){L.hair.material=fzMat(spec,U);if(U.uSc&&G.hair.scalp){const hg=lk.hc&&lk.hc.g||[1,1,1],c=fzTone(fpHex(spec.hair_color||'#5a3a22')).map((v,i)=>v*hg[i]);U.uSc.value.set(c[0]*.62,c[1]*.62,c[2]*.62,(lk.hs==='buzz'?.84:.94)*(1-.55*wrS(.06,.3,c[0]*.3+c[1]*.59+c[2]*.11)));}}else if(G.hair.own||lk.bs==='long')L.hair.material.normalMap=null;
   if(lk.hs==='buzz'&&!G.hair.fz){const c=LC(spec.hair_color||'#5a3a22').multiplyScalar(.8);U.uBuzz.value.set(c.r,c.g,c.b,1);}else U.uBuzz.value.w=0;bshPut(L.hair,spec,s);
  }catch(e){PHO.on=false;softErr('photo look',e);}return L;};}
{const f=lookStyle;lookStyle=function(spec,fem,job){if(!job&&phOn(spec)){const h=spec.lk.hs;return h==='buzz'?(fem?'bald':'buzz'):h==='buns'?'buns':h==='bald'||h==='ring'?'bald':'short';}return f.apply(this,arguments);};}
{const f=lookDress;lookDress=function(spec,fem,job){const D=f.apply(this,arguments);if(!job&&spec.lk&&spec.lk.ct&&spec.wear==='plain'&&D.cut!=='robe'){const c=spec.lk.ct,s=fem?'f':'m';if(LK_CUT[s][c]&&!(c==='trousers'&&spec.acc==='apron'))D.cut=c;}return D;};}
/* glasses: made once for each pair, on the bridge of this one's own nose */
function phGlasses(o,scn,spec){const g=spec.lk.g;if(!g||!PH_GL.includes(g))return;let body=null,head=null;scn.traverse(m=>{if(m.isSkinnedMesh&&m.name!=='Hair'&&!body)body=m;if(m.isBone&&m.name==='Head')head=m;});if(!body||!head)return;const s=o.fem?'f':'m',W=phWarp(spec.lk,s),E=W.eye,Wf=W.f0||W.f,sk=body.skeleton,hi=sk.bones.indexOf(head);if(hi<0)return;
 const P=[],C=[],I=[],q=[0,0,0],fr=LC(spec.lk.gc||'#1c1a1a'),dk=LC('#0c0e12');const V=(x,y,z,c)=>{const p=W.nod?W.nod(E.y,[x,y,z]):[x,y,z];P.push(p[0],p[1],p[2]);C.push(c.r,c.g,c.b);return P.length/3-1;};
 const n=g==='round'?2:g==='sun'?3.2:4.2,a=g==='sun'?.0262:g==='round'?.0215:.0245,b=g==='sun'?.0215:g==='round'?.0205:.0172,t=g==='sun'?.0021:.0016,zf=E.z+Math.max(E.w*1.55,.0265),ey=E.y-(g==='sun'?.002:.0012);
 const at=(k,r)=>{const u=k/20*TAU,c=Math.cos(u),d=Math.sin(u);return [Math.sign(c)*Math.pow(Math.abs(c),2/n)*(a+r),Math.sign(d)*Math.pow(Math.abs(d),2/n)*(b+r)];};
 for(const sd of [1,-1]){const cx=sd*(E.x+.0015),wrap=x=>zf-Math.pow(Math.max(0,Math.abs(cx+x)-.012)/.05,2)*.0135,ring=[];for(let k=0;k<=20;k++){const i=at(k,-t),o2=at(k,t);ring.push([V(cx+i[0],ey+i[1],wrap(i[0])+t*.4,fr),V(cx+(i[0]+o2[0])/2,ey+(i[1]+o2[1])/2,wrap(i[0])+t*1.5,fr),V(cx+o2[0],ey+o2[1],wrap(o2[0]),fr),V(cx+(i[0]+o2[0])/2,ey+(i[1]+o2[1])/2,wrap(i[0])-t*1.2,fr)]);}
  for(let k=0;k<20;k++)for(let j=0;j<4;j++){const A=ring[k][j],B=ring[k][(j+1)%4],D=ring[k+1][j],F=ring[k+1][(j+1)%4];I.push(A,D,B,B,D,F);}
  if(g==='sun'){const m=V(cx,ey,wrap(0)+.001,dk),R=[];for(let k=0;k<=20;k++){const i=at(k,-t*.5);R.push(V(cx+i[0],ey+i[1],wrap(i[0]),dk));}for(let k=0;k<20;k++)I.push(m,R[k],R[k+1]);}
  // the arm, back to the ear
  Wf(sd*.0835,E.y+.004,-.004,q);const x0=cx+sd*(a+t*.5),y0=ey+b*.42,z0=wrap(sd*a)+.0006,x1=Math.max(Math.abs(q[0]),Math.abs(x0)-.004)*sd,y1=E.y+.0075,z1=-.012,h=t*1.25,T=[];for(const [x,y,z] of [[x0,y0,z0],[x1+sd*.0012,y0*.5+y1*.5,.045],[x1,y1,z1]])T.push([V(x-sd*t*.5,y-h,z,fr),V(x+sd*t*.7,y-h,z,fr),V(x+sd*t*.7,y+h,z,fr),V(x-sd*t*.5,y+h,z,fr)]);
  for(let k=0;k<2;k++)for(let j=0;j<4;j++){const A=T[k][j],B=T[k][(j+1)%4],D=T[k+1][j],F=T[k+1][(j+1)%4];I.push(A,D,B,B,D,F);}}
 {const x=E.x+.0015-a,T=[];for(let k=0;k<=6;k++){const u=k/6*2-1,X=u*(x+t),Y=ey+b*.18+.0028*(1-u*u),Z=zf+.0002+.0012*(1-u*u);T.push([V(X,Y-t*.8,Z,fr),V(X,Y,Z+t,fr),V(X,Y+t*.8,Z,fr),V(X,Y,Z-t,fr)]);}for(let k=0;k<6;k++)for(let j=0;j<4;j++){const A=T[k][j],B=T[k][(j+1)%4],D=T[k+1][j],F=T[k+1][(j+1)%4];I.push(A,D,B,B,D,F);}}
 const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('color',new THREE.Float32BufferAttribute(C,3));G.setIndex(I);G.computeVertexNormals();
 const m=new THREE.Mesh(G,PHO.gm||(PHO.gm=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:.15,side:THREE.DoubleSide})));m.name='Glasses';m.userData.one=1;m.applyMatrix4(new THREE.Matrix4().multiplyMatrices(sk.boneInverses[hi],body.bindMatrix));head.add(m);o._acc=(o._acc||[]).concat(m);}
const PH_GL=['round','square','sun'];
/* a cap, a woolly hat, a straw hat or a band, cut for this head. PH_RIM: how high over the eyes its edge runs, and how much higher in front, lower behind */
const PH_HATS=/^(cap|beanie|strawhat|headband)$/,PH_RIM={cap:[.034,.020,.032],beanie:[.036,.012,.044],strawhat:[.046,.013,.013],headband:[.033,.011,.011]};
function phRim(H,k,a){const f=Math.cos(a),q=PH_RIM[k],y=H.ey+q[0]+(f>0?q[1]:q[2])*f;let e=.3;for(let i=0;i<5;i++)e=Math.asin(clamp((y-H.C[1])/Math.max(.05,H.at(a,e)+.013),-.95,.95));return e;}
function phCap(o,scn,spec){let body=null,head=null;scn.traverse(m=>{if(m.isSkinnedMesh&&m.name!=='Hair'&&!body)body=m;if(m.isBone&&m.name==='Head')head=m;});if(!body||!head)return false;const s=o.fem?'f':'m',W=phWarp(spec.lk||{},s),H=phHead(s),C=H.C,sk=body.skeleton,hi=sk.bones.indexOf(head);if(hi<0)return false;
 // (mo: from afar one hat does for everybody, a little wider)
 const kind=spec.acc,wool=kind==='beanie',mo=spec.name==='~'?.004:0,q=[0,0,0],parts=[];let P=[],I=[];const V=(x,y,z)=>{W.f(x,y,z,q);P.push(q[0],q[1],q[2]);return P.length/3-1;};
 const at=(a,e,f)=>{const R=H.at(a,e)+f+mo,c=Math.cos(e);return [C[0]+Math.sin(a)*c*R,C[1]+Math.sin(e)*R,C[2]+Math.cos(a)*c*R];},done=(c,r)=>{parts.push([P,I,c,r]);P=[];I=[];},cloth=spec.accC||'#3a4a5a';
 const sew=rows=>{for(let r=0;r<rows.length-1;r++)for(let k=0,N=rows[r].length;k<N;k++){const k2=(k+1)%N,A=rows[r][k],B=rows[r][k2],D=rows[r+1][k],F=rows[r+1][k2];I.push(A,B,D,B,F,D);}},shut=L=>{for(let k=1;k<L.length-1;k++)I.push(L[0],L[k],L[k+1]);};
 if(kind==='strawhat'){const N=32,A=[...Array(N).keys()].map(k=>k/N*TAU),E=A.map(a=>at(a,phRim(H,kind,a),.011)),R0=E.map(p=>Math.hypot(p[0]-C[0],p[2]-C[2])),R=R0.map((r,k)=>Math.max(r,(R0[(k+N-1)%N]+2*r+R0[(k+1)%N])/4)),ring=(r,y)=>A.map((a,k)=>{const x=r(R[k]);return V(C[0]+Math.sin(a)*x,E[k][1]+(typeof y==='number'?y:y(a)),C[2]+Math.cos(a)*x);}),bow=t=>a=>t*t*(.016*Math.sin(a)**2-.007*Math.cos(a)**2);
  sew([ring(r=>r,-.001),ring(r=>r,.012),ring(r=>r*.985,.052),ring(r=>r*.955,.086)]);sew([ring(r=>r*.955,.086),ring(r=>r*.90,.099),ring(r=>r*.72,.105)]);{const L=ring(r=>r*.72,.105);shut(L);}
  sew([.112,.075,.036,-.002].map(d=>ring(r=>r+d,bow(Math.max(0,d)/.112))));if(!mo){sew([ring(r=>r+.112,bow(1)),ring(r=>r+.1135,a=>bow(1)(a)-.0025),ring(r=>r+.112,a=>bow(1)(a)-.005)]);sew([-.002,.036,.075,.112].map(d=>ring(r=>r+d,a=>bow(Math.max(0,d)/.112)(a)-.005)));}done('#d9b96a',.95);
  sew([ring(r=>r-.001,.001),ring(r=>r+.002,.002),ring(r=>r*.992+.002,.028),ring(r=>r*.992-.001,.029)]);done(cloth,.85);}
 else if(kind==='headband'){const N=40,lo=new Float32Array(N),R=new Float32Array(N),h=.028,f0=W.f0||W.f,hair=mo?null:scn.userData.look.ms[2],up=W.fs?W.up:0;
  for(let k=0;k<N;k++){const a=k/N*TAU,e=phRim(H,kind,a);for(const d of [0,.15,.30]){const p=at(a,e+d,.001);f0(p[0],p[1],p[2],q);if(!d)lo[k]=q[1];R[k]=Math.max(R[k],Math.hypot(q[0]-C[0],q[2]-C[2]));}}
  // it lies on the hair
  if(hair&&hair.geometry){const g=hair.userData.lod&&hair.userData.lod[0]||hair.geometry,p=g.attributes.position,c=Math.cos(up),d=-Math.sin(up),[py,pz]=FC_UP[s],X=new Float32Array(R);for(let i=0;i<p.count;i++){const x=p.getX(i),y0=p.getY(i)-py,z0=p.getZ(i)-pz,y=py+y0*c+z0*d,z=pz-y0*d+z0*c,a=Math.atan2(x-C[0],z-C[2])/TAU,b=Math.round((a-Math.floor(a))*N)%N;if(y<lo[b]-.003||y>lo[b]+h+.003)continue;const r=Math.hypot(x-C[0],z-C[2]);for(const j of [b,(b+1)%N,(b+N-1)%N])X[j]=Math.max(X[j],r-(j===b?0:.0015));}for(let k=0;k<N;k++)R[k]=Math.max(X[k]-.001,(X[(k+N-1)%N]+2*X[k]+X[(k+1)%N])/4);}
  sew([[-.003,0],[.0016,.0012],[.0032,.008],[.0034,.020],[.0016,.0268],[-.003,h]].map(([f,y])=>[...R].map((r,k)=>{const a=k/N*TAU;q[0]=C[0]+Math.sin(a)*(r+f);q[1]=lo[k]+y;q[2]=C[2]+Math.cos(a)*(r+f);if(W.fs)W.nod(q[1],q);P.push(q[0],q[1],q[2]);return P.length/3-1;})));done(cloth,.95);}
 else{const N=26,rows=[],lo=[],line=a=>phRim(H,kind,a),row=fn=>{const R=[];for(let k=0;k<N;k++)R.push(V(...fn(k/N*TAU,k)));rows.push(R);};for(let k=0;k<N;k++)lo.push(line(k/N*TAU));
  row((a,k)=>at(a,lo[k],.001));if(wool){row((a,k)=>at(a,lo[k],.0215));row((a,k)=>at(a,lo[k]+.13,.0235));row((a,k)=>at(a,lo[k]+.27,.0215));row((a,k)=>at(a,lo[k]+.285,.0145));}else row((a,k)=>at(a,lo[k],.0125));
  const st=wool?.285:0;for(let j=1;j<=7;j++){const u=j/7;row((a,k)=>{const e=lo[k]+st+(Math.PI/2-.02-lo[k]-st)*Math.pow(u,.92),p=at(a,e,(wool?.0155:.0135)+(wool?0:.0035*Math.sin(u*Math.PI)));if(wool){const w=phS(.15,1,u);p[1]+=.019*w;p[2]-=.010*w;}return p;});}
  sew(rows);shut(rows[rows.length-1]);
  if(!wool){const top=at(0,Math.PI/2,.0135),b=[];for(let k=0;k<6;k++)b.push(V(top[0]+Math.cos(k/6*TAU)*.0062,top[1]-.001,top[2]-Math.sin(k/6*TAU)*.0062));const m=V(top[0],top[1]+.0022,top[2]);for(let k=0;k<6;k++)I.push(m,b[k],b[(k+1)%6]);
   // the peak: from the front of the brim, a little curved
   const M=12,G=[];for(let r=0;r<=3;r++){const R=[];for(let k=0;k<=M;k++){const a=(k/M-.5)*2.3,e=line(a),p=at(a,e,.0115),t=r/3,l=.068*Math.pow(Math.max(0,Math.cos(a*1.36)),.7),g=Math.min(1,l/.03);R.push([p[0]*(1+.07*t*g),p[1]+.003*g-t*g*(.007+.012*Math.pow(Math.abs(a)/1.15,2)),p[2]+l*t]);}G.push(R);}
   for(const [dy,fl] of [[.0012,0],[-.0022,1]]){const X=G.map(R=>R.map(p=>V(p[0],p[1]+dy,p[2])));for(let r=0;r<3;r++)for(let k=0;k<M;k++){const A=X[r][k],B=X[r][k+1],D=X[r+1][k],F=X[r+1][k+1];if(fl)I.push(A,B,D,B,F,D);else I.push(A,D,B,B,D,F);}}}
  done(cloth,wool?.95:.85);}
 const L=parts.map(([p,i,c,r])=>{const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(p,3));G.setIndex(i);G.computeVertexNormals();const mt=accMat(c,r);if(!mo)wrDye(mt.color);mt.side=THREE.DoubleSide;const m=new THREE.Mesh(G,mt);m.name='Hat';m.castShadow=true;return m;}),m=L.length>1?new THREE.Group():L[0];if(L.length>1)for(const x of L)m.add(x);
 m.name='Hat';m.castShadow=true;m.applyMatrix4(new THREE.Matrix4().multiplyMatrices(sk.boneInverses[hi],body.bindMatrix));head.add(m);o._acc=(o._acc||[]).concat(m);if(L.length>1)lookAcc(o);return true;}
// whoever was measured holds their head up: a straw hat or a band goes along with it
function phNod(o,scn,spec){if(!spec.lk||typeof spec.lk.fs!=='string'||!o._acc)return;let h=null;scn.traverse(b=>{if(b.isBone&&b.name==='Head')h=b;});if(!h)return;const y=o.g.rotation.y,q=h.getWorldQuaternion(new THREE.Quaternion()).invert(),a=new THREE.Vector3(Math.cos(y),0,-Math.sin(y)).applyQuaternion(q).normalize();q.setFromAxisAngle(a,-FC_UP.a);for(const m of o._acc)if(m&&m.parent===h){m.position.applyQuaternion(q);m.quaternion.premultiply(q);m.updateMatrix();}}
{const f=buildAcc;buildAcc=function(o,scn,spec){if(phOn(spec)&&PH_HATS.test(spec.acc||'')&&scn&&scn.userData.look)try{if(phCap(o,scn,spec)){if(spec.lk.g)phGlasses(o,scn,spec);return;}}catch(e){softErr('hat',e);}
 const r=f.apply(this,arguments);try{if(phOn(spec)&&scn)phNod(o,scn,spec);if(phOn(spec)&&spec.lk.g&&scn&&scn.userData.look)phGlasses(o,scn,spec);}catch(e){softErr('glasses',e);}return r;};}
/* ---------- what may be written down about a look, and nothing else ---------- */
const phHex=(v,d)=>{v=String(v||'').trim();if(/^#[0-9a-f]{3}$/i.test(v))v='#'+v.slice(1).replace(/./g,c=>c+c);return /^#[0-9a-f]{6}$/i.test(v)?v.toLowerCase():d;};
const phNum=(v,a,b)=>{v=+v;return isFinite(v)?+clamp(v,a,b).toFixed(2):0;},phOne=(v,L)=>{v=String(v||'').toLowerCase().trim();return L.includes(v)?v:null;};
const PH_AI={face_width:'w',jaw_width:'j',face_length:'l',chin:'c',cheeks:'k',nose_width:'n',nose_size:'o',lips:'m',mouth_width:'u',eye_size:'e',eye_distance:'d',ears:'r',brows:'b',smile:'sm'};
function phApply(spec,j,words){const lk={},old=spec.lk&&typeof spec.lk==='object'?spec.lk:{},fem=spec.gender==='female',grown=phGrown(spec),h=phOne(j.hair,PH_HS);lk.hs=h||old.hs||(fem?'long':'textured');
 spec.hair_style=/^(bald|ring)$/.test(lk.hs)?'bald':lk.hs==='buzz'?'buzz':/^(long|wavy|curls|locs)$/.test(lk.hs)?'long':/^(pony|bun|buns)$/.test(lk.hs)?'buns':'short';
 const F=j.face&&typeof j.face==='object'?j.face:null;for(const k in PH_AI){const q=PH_AI[k],v=F&&F[k]!=null?phNum(F[k],-1,1):old[q]||0;if(v||q==='sm'&&(F&&F[k]!=null||old.sm!=null))lk[q]=v;}
 const has=k=>j[k]!==undefined;const num=(k,q,a,b)=>{const v=has(k)?phNum(j[k],a,b):old[q]||0;if(v)lk[q]=v;};num('receding','rec',0,1);num('freckles','fk',0,1);num('wrinkles','wr',0,1);if(has('fringe')?j.fringe===true:old.fr)lk.fr=1;
 const lp=has('lipstick')?phHex(j.lipstick,null):old.lp;if(lp)lk.lp=lp;const g=has('glasses')?phOne(j.glasses,PH_GL):old.g;if(g){lk.g=g;lk.gc=phHex(j.glasses_color,old.gc||'#1c1a1a');}
 if(!j.wear&&(j.top_color||j.bottom_color)&&!old.wd&&!old.ct)j.wear={top:{kind:'tee'},bottom:{kind:'jeans'}};if(old.ct&&!j.wear&&!old.wd)lk.ct=old.ct;
 if(j.wear&&typeof j.wear==='object'){lk.wd=wrRead(j.wear,old.wd||(old.ct?wrOld(spec):null),spec);if(spec.wear!=='jersey')spec.wear='plain';}else if(old.wd)lk.wd=old.wd;
 const b=has('beard')?phOne(j.beard,PH_BS):old.bs;if(!fem&&grown){if(b){lk.bs=b;if(has('beard')){spec.beard=b==='stubble'?.14:b==='long'?.9:phNum(j.beard_amount||.6,.3,1);spec.beard_style=b==='goatee'?'goatee':void 0;}}else if(has('beard')){spec.beard=0;spec.beard_style=void 0;}}
 // (what was said about a piece of clothing counts, not the colour of some spot below the chin)
 const wc=(j.wear&&typeof j.wear==='object'?j.wear:{}),wt=wc.top&&phHex(wc.top.color,null),wb=wc.bottom&&phHex(wc.bottom.color,null);
 for(const [k,q] of [['skin','skin_tone'],['hair_color','hair_color'],['eyes','eye_color'],['top_color','outfit_color'],['bottom_color','legs']]){const c=phHex(j[k],null);if(c&&!(k==='top_color'&&wt)&&!(k==='bottom_color'&&wb))spec[q]=c;}
 if(has('top_color')&&phHex(j.top_color,null)&&spec.wear!=='jersey')spec.wear='plain';
 if(has('hat')){const t=phOne(j.hat,['cap','beanie','strawhat','headband']);spec.acc=t||'none';spec.accC=t?phHex(j.hat_color,'#3a4a5a'):spec.accC||'#8a6a4a';}
 if(has('build'))spec.build=phNum(j.build,-1,2);
 // (the body itself, not its bones: the head stays as it was measured)
 if(has('build')||has('belly')){const b=has('build')?phNum(j.build,-1,2):old.bo?old.bo[0]:+spec.build||0;lk.bo=[Math.round(b*10)/10,has('belly')?Math.round(phNum(j.belly,0,1)*10)/10:old.bo&&!has('build')?old.bo[1]:Math.round(clamp((b-.6)*.4,0,.5)*10)/10];}else if(old.bo)lk.bo=old.bo;
 if(has('tattoos')){const L=ikWords(j.tattoos,old.tt);if(L)lk.tt=L;}else if(old.tt)lk.tt=old.tt;if(has('muscle')){const m=phNum(j.muscle,0,1);if(m>.15)spec.buff=m;}if(has('height')&&grown)spec.height=+(1.01+phNum(j.height,-1,1)*(fem?.07:.09)-(fem?.04:0)).toFixed(3);
 spec.lk=lk;if(typeof old.fs==='string')try{fcAfter(spec,j,old,words);}catch(e){softErr('face after',e);}return spec;}
/* ---------- looking at the picture ---------- */
const PH_HEAD=ms=>`"skin": "#hex" of the skin of the face as it is in plain daylight (allow for coloured or dim light), "hair_color": "#hex", "eyes": "#hex",
"hair": "bald" | "ring" (bald on top, hair at the sides) | "buzz" (cut down to the scalp) | "crop" (very short, even) | "textured" (short, loose) | "fade" (short sides, fuller on top) | "quiff" (brushed up at the front) | "slick" (combed back) | "side" (side parting) | "curly" (short curls) | "afro" | "mohawk" | "bob" (to the chin) | "long" (straight, past the shoulders) | "wavy" (long waves) | "curls" (long curls) | "pony" (ponytail) | "bun" | "buns" (two) | "locs",
"fringe": true if hair covers the forehead, "receding": 0-1, "hair_tips": "#hex" only if the ends of the hair clearly have another colour, else null,
"beard": "none"|"stubble"|"moustache"|"goatee"|"full"|"long", "beard_amount": 0.3-1, "beard_color": "#hex", "beard_cheeks": 0 (only along the jaw) to 1 (high on the cheeks),
"glasses": "none"|"round"|"square"|"sun", "glasses_color": "#hex", "hat": "none"|"cap"|"beanie"|"strawhat"|"headband", "hat_color": "#hex",
"freckles": 0-1, "wrinkles": 0-1, "lipstick": "#hex" or null, "eyeliner": 0-1 (how much the edge of the eyes is painted), "eye_shadow": "#hex" or null,
${ms?'"face": {"ears" (1 stick out, 0 ordinary), "smile" (0 serious, 0.4 friendly, 1 a wide smile, below 0 grim)}: each a number from -1 to 1':`"face": {"face_width","jaw_width","face_length","chin" (1 long or strong, -1 short),"cheeks" (1 full, -1 hollow),"nose_width","nose_size","lips" (1 full, -1 thin),"mouth_width","eye_size","eye_distance","ears" (1 stick out),"brows" (1 thick, -1 thin),"smile" (0 serious, 0.4 friendly, 1 a wide smile, below 0 grim)}: each a number from -1 to 1, compared with an average grown-up face (0). Two to five things usually make somebody look like themselves: give those 0.5 to 1 (or -0.5 to -1) and keep the others near 0`}`,PH_ASK=(ms,b,c)=>`"gender": "male"|"female" (which of the two body models of the game comes closest), "age": number, "age_stage": "baby"|"child"|"teen"|"adult",
${PH_HEAD(ms)},
"build": -1 (slim) to 2 (heavy), "belly": 0-1 (how far the belly stands out), "muscle": 0-1, "height": -1 (short) to 1 (tall), 0 if it cannot be told,
${WR_ASK(b)}${c?'':',\n'+IK_ASK(b)}`,PH_WHERE=`"face_box": [left, top, right, bottom] of their face with the hair, each from 0 to 1 of the width or height of the picture,
"spots": {"skin","hair","top","jacket","bottom","shoes"}: for each that can be seen [x, y] (0 to 1) of one evenly lit place where only that is`;
/* may a picture be sent at all? yes, no, or null: nobody says, so it is simply tried */
async function phoCan(){try{if(!AI.fn)return false;if(!PHO.lim)return null;if(PHO.ok!=null&&NOW()-PHO.okT<6e5)return PHO.ok;const l=await withTO(PHO.lim(),2500);if(!l)return null;PHO.okT=NOW();PHO.lim2=l.images?+(l.images.maxCount||l.images.max||l.images)||2:0;return PHO.ok=!!l.images;}catch(e){return null;}}
{const f=aiqWrap;aiqWrap=function(){try{if(AI.fn&&!AI.fn.__q&&typeof AI.fn.limits==='function')PHO.lim=AI.fn.limits.bind(AI.fn);}catch(e){}return f.apply(this,arguments);};}
const PH_WHO={m:{gender:'male',age:30,age_stage:'adult'},f:{gender:'female',age:30,age_stage:'adult'},b:{gender:'male',age:8,age_stage:'child'},g:{gender:'female',age:8,age_stage:'child'}};
// colours alone do not say who it is: the words may, or the player is asked
function phoGuess(t){t=String(t||'').toLowerCase();const f=/\b(she|her|hers|woman|girl|lady|mom|mum|mother|sister|daughter|wife|girlfriend|aunt|grandma|niece)\b/.test(t),m=/\b(he|him|his|man|boy|guy|dude|dad|father|brother|son|husband|boyfriend|uncle|grandpa|nephew)\b/.test(t);return f===m?null:{...PH_WHO[f?'f':'m'],g:1};}
function phoWho(j){return new Promise(ok=>{let k=null;choiceSheet('Who is it?','I could only see the colours of the picture.',[['m','👨','Man',''],['f','👩','Woman',''],['b','👦','Boy',''],['g','👧','Girl','']],c=>{k=c;});const t=setInterval(()=>{const el=document.getElementById('romSheet');if(!k&&el&&el.classList.contains('open'))return;clearInterval(t);ok({...PH_WHO[PH_WHO[k]?k:j.hair==='long'?'f':'m']});},200);});}
/* half an answer is worth something too: what stands there so far, closed neatly */
function phoHalf(t){t=String(t||'');const a=t.indexOf('{');if(a<0)return null;const s=t.slice(a),st=[];let q=false,esc=false,cut=0,cl='';
 for(let i=0;i<s.length;i++){const c=s[i];if(q){if(esc)esc=false;else if(c==='\\')esc=true;else if(c==='"')q=false;continue;}
  if(c==='"')q=true;else if(c==='{'||c==='[')st.push(c==='{'?'}':']');else if(c==='}'||c===']'){st.pop();if(!st.length){cut=i+1;cl='';break;}}else if(c===','){cut=i;cl=st.slice().reverse().join('');}}
 if(!cut)return null;try{const j=JSON.parse(s.slice(0,cut)+cl);return j&&typeof j==='object'&&!Array.isArray(j)?j:null;}catch(e){return null;}}
/* one question. What is written so far is handed on while it is being written (see). When the usual mind keeps silent the quick one is asked as well, and its answer holds until the better one is there */
function phoQ(q,prompt,images,help,last,see){return new Promise((ok,no)=>{const A=[],t0=askNow();let over=false,best=null,bestT=0,worst=null,iv=0;
 const end=(f,v)=>{if(over)return;over=true;clearInterval(iv);if(q.kill===stop)q.kill=null;for(const a of A)a.kill();f(v);},stop=()=>end(no,askErr('cancelled')),live=()=>A.some(b=>!b.dead);q.kill=stop;
 const start=k=>{const c=new AbortController(),a={k,dead:false,text:'',first:0,beat:0,kill(){if(a.dead)return;a.dead=true;try{c.abort();}catch(e){}}};A.push(a);
  const o=k==='q'?{modelTier:'quick'}:{modelTier:'default',effort:'low'};o.cache=false;o.signal=c.signal;if(images&&images.length)o.images=images;
  o.onText=x=>{if(over||a.dead||!x||!x.text)return;a.text=x.text;a.beat=askNow();if(!a.first)a.first=a.beat;if(see&&!best&&(k!=='q'||!A.some(b=>b.k!=='q'&&b.first&&!b.dead))){const j=phoHalf(x.text);if(j)see(j);}};
  let p;try{p=Promise.resolve(AI.fn(prompt,aiNow(o)));}catch(e){p=Promise.reject(e);}
  p.then(r=>{if(over||a.dead)return;a.dead=true;const w=String(r&&r.text||''),j=parseJSON(w)||phoHalf(w);if(!j||typeof j!=='object'||Array.isArray(j))return fail(a,askErr('empty'));
    if(k!=='q'||!live()||j.person===false)return end(ok,j);best=j;bestT=askNow();if(see)see(j,1);},e=>{if(over||a.dead)return;a.dead=true;fail(a,e);});};
 const fail=(a,e)=>{const code=String(e&&e.code||e&&e.name||'error');if(/not_granted|sampling_disabled|capability_|session_expired|refused|image_rejected/.test(code))return best?end(ok,best):end(no,e);if(!worst||code==='rate_limited')worst=e;if(live())return;if(best)return end(ok,best);
  const quick=A.some(b=>b.k==='q');if(A.length<3&&last-(askNow()-t0)>7000&&!(code==='rate_limited'&&quick))return start(quick?'d':'q');end(no,worst);};
 iv=setInterval(()=>{const n=askNow(),el=n-t0;if(best&&n-bestT>13000)return end(ok,best);if(el>help&&!A.some(a=>a.k==='q')&&!A.some(a=>!a.dead&&a.first))start('q');
  if(el>last&&!(el<last+25000&&A.some(a=>!a.dead&&a.first&&n-a.beat<4000))){let j=best;if(!j)for(const a of A){const h=phoHalf(a.text);if(h&&(!j||Object.keys(h).length>Object.keys(j).length))j=h;}j&&Object.keys(j).length>3?end(ok,j):end(no,worst||askErr('slow'));}},250);
 start('d');});}
const PH_SEE='Describe only what can be seen; do not say or guess who it is, where they are from, or anything about their health or beliefs.',PH_DEF={beard:'none',glasses:'none',hat:'none',fringe:false,receding:0,freckles:0,wrinkles:0};
/* a square out of the photo around a box in it, for a closer look */
function phoCut(cv,B,k,m,big){const S=big&&big.w>cv.width?big:{img:cv,w:cv.width,h:cv.height},w=S.w,h=S.h,cx=(B[0]+B[2])/2*w,cy=(B[1]+B[3])/2*h,s=Math.min(Math.max((B[2]-B[0])*w,(B[3]-B[1])*h)*k,w,h),c=document.createElement('canvas');c.width=c.height=Math.round(clamp(s,320,m));const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(S.img,clamp(cx-s/2,0,w-s),clamp(cy-s/2,0,h-s),s,s,0,0,c.width,c.height);return c;}
/* how somebody looks, from the picture and the words. none: nothing came of it */
async function phoAsk(q,see){const tn=q.turn,pic=q.pic,words=q.words||'',ms=!!q.M,can=pic?await phoCan():!!AI.fn;let j=null,why=can===false?AI.fn?'no_images':'none':'';if(q.stop||q.turn!==tn)return {none:0,why:'cancelled'};
 const V=q.V=pic?ikPart(pic,q.M&&q.M.face):null;
 if(can!==false){let pics=null;if(pic){pics=[pic.blob];if(V)try{pics=[await phoBlob(ikPartCv(pic,V,1100),1100)];}catch(e){q.V=null;}const B=q.near;if(B&&!q.edit&&(PHO.lim2==null||PHO.lim2>=2)){const f=Math.max((B[2]-B[0])*pic.cv.width,(B[3]-B[1])*pic.cv.height)*1.7/Math.max(pic.cv.width,pic.cv.height);if(f<.62||pic.big&&f<.9)try{pics.push(await phoBlob(phoCut(pic.cv,B,1.7,768,pic.big),768,.9));}catch(e){}}if(q.stop||q.turn!==tn)return {none:0,why:'cancelled'};}
  const prompt=q.edit?`You draw the people of a small 3D life game (friendly, simple 3D figures). One of them is to look different. This is how ${q.edit.spec.name||'the figure'} looks now: ${JSON.stringify(phBack(q.edit.spec))}
${pic?`The picture shows the person the figure should resemble. ${PH_SEE} If there are several people, take the one in the middle or in front. `:''}${words?'The player says: "'+words+'". '+(pic?'The player\'s words count for more than the picture. ':'')+(pic?'':'Change what the player asks for and leave the rest as it is. '):''}
Answer with one JSON object and nothing else, on one line without extra spaces, holding ONLY the fields that change (inside "face" and "wear" too), from this list${q.edit.spec.lk&&q.edit.spec.lk.tt?' ("tattoos" always as the whole list, with only {"n": its number} for each that stays as it is)':''}:
${PH_ASK(ms,pic)}${pic?',\n'+PH_WHERE+'\nIf there is no person in the picture answer {"person":false}.':''}`
  :`You draw the people of a small 3D life game (friendly, simple 3D figures). The player wants somebody they know to live in the game, as an ordinary villager who looks like the person in the picture.
${pics&&pics.length>1?'The second picture is a part of the first from closer by. ':''}${PH_SEE} If there are several people, take the one in the middle or in front.
Look closely: how light or dark and how warm the skin is, the colour, length and shape of the hair, the hairline, beard, brows, eyes, nose, lips and jaw, and then every piece of clothing.
${q.name?'The player calls them "'+q.name+'".':nmTaken()+'The player gave no name: choose a plain first name.'} ${words?'What the player says about them: "'+words+'". The player\'s words count for more than the picture.':'The player says nothing more about them.'}
Answer with one JSON object and nothing else, on one line without extra spaces, the fields in this order. Leave out the numbers of "face" that are 0 and whatever of "wear" is not there or plain:
{"person": true (false if there is no person in the picture, and then nothing else), ${q.name?'':'"name": short name, '}${PH_ASK(ms,pic)}${pic?',\n'+PH_WHERE:''},
"hello": the first thing they say out loud when they arrive in the village, in their own manner: one short sentence of plain spoken words, under 14 words (leave it out for a baby),
"say": [4 to 6 things only this person would say now and then, each under 16 words, plain spoken words${words?', out of what the player says about them':''}]${words?'':', "personality": a few words that would suit a friendly villager'}}`;
  try{j=await phoQ(q,prompt,pics,q.edit&&!pic?7000:11000,q.edit&&!pic?30000:40000,see);if(!j)why='empty';}catch(e){why=String(e&&e.code||e&&e.name||'error');j=null;}PHO.why=why;}
 if(!j)return {none:0,why};return j.person===false?{none:1}:ikWhole(j,q.V);}
// the look somebody has now, in the words the question uses
function phBack(s){const lk=s.lk||{},f={};for(const k in PH_AI)if(lk[PH_AI[k]])f[k]=lk[PH_AI[k]];const st=String(s.hair_style||'');return {gender:s.gender,age:s.age,skin:s.skin_tone,hair_color:s.hair_color,eyes:s.eye_color,hair:lk.hs||(/bald/.test(st)?'bald':/buzz/.test(st)?'buzz':/bun/.test(st)?'buns':/short/.test(st)?'textured':'long'),fringe:!!lk.fr,beard:lk.bs||(s.beard>0?s.beard_style==='goatee'?'goatee':s.beard<.25?'stubble':'full':'none'),glasses:lk.g||'none',hat:s.acc||'none',freckles:lk.fk||0,wrinkles:lk.wr||0,face:f,build:s.build,belly:lk.bo?lk.bo[1]:undefined,muscle:s.buff||0,wear:wrBack(s),tattoos:lk.tt?ikTell(lk.tt):undefined};}
const phoCopied=s=>{const w=s.lk&&s.lk.wd;return !!(w&&(w.g&&w.g.m||Array.isArray(w.w)&&w.w.length)||s.lk&&s.lk.tt);};
/* without the helper: the colours of the picture itself. Skin in the middle, hair above it, clothes below */
function phoColors(cv){try{const w=72,h=Math.max(24,Math.round(cv.height/cv.width*72)),c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(cv,0,0,w,h);const D=x.getImageData(0,0,w,h).data,S=[],at=(i,j)=>{const k=(j*w+i)*4;return [D[k],D[k+1],D[k+2]];};
  const isS=p=>{const [r,g,b]=p,Y=.299*r+.587*g+.114*b,cb=128-.169*r-.331*g+.5*b,cr=128+.5*r-.419*g-.081*b;return Y>28&&cb>80&&cb<128&&cr>134&&cr<176;};
  for(let j=0;j<h*.72;j++)for(let i=Math.floor(w*.18);i<w*.82;i++)if(isS(at(i,j)))S.push([i,j]);if(S.length<w*h*.012)return null;
  const q=(a,f)=>{a=a.slice().sort((x,y)=>x-y);return a[Math.floor((a.length-1)*f)];},x0=q(S.map(p=>p[0]),.08),x1=q(S.map(p=>p[0]),.92),y0=q(S.map(p=>p[1]),.05),y1=Math.min(q(S.map(p=>p[1]),.95),y0+(x1-x0)*1.6),W=x1-x0+1,H=y1-y0+1;
  const med=(ax,ay,bx,by,no,ok)=>{const L=[];for(let j=Math.max(0,Math.round(ay));j<Math.min(h,by);j++)for(let i=Math.max(0,Math.round(ax));i<Math.min(w,bx);i++){const p=at(i,j);if(no&&isS(p)||ok&&!ok(p))continue;L.push(p);}if(L.length<6)return null;return '#'+[0,1,2].map(k=>Math.round(q(L.map(p=>p[k]),.5)).toString(16).padStart(2,'0')).join('');};
  const skin=med(x0+W*.2,y0+H*.25,x1-W*.2,y1-H*.2,false,isS)||'#c99a76',hair=med(x0+W*.1,y0-H*.3,x1-W*.1,y0+H*.04,true)||'#3a2a20',top=med(x0-W*.2,y1+H*.35,x1+W*.2,y1+H*1.1,true)||'#5a6a7a';
  const hc=[1,3,5].map(k=>parseInt(hair.slice(k,k+2),16)),near=p=>Math.abs(p[0]-hc[0])+Math.abs(p[1]-hc[1])+Math.abs(p[2]-hc[2])<70;let a=0,b=0;for(let j=Math.round(y1);j<Math.min(h,y1+H*.4);j++)for(const [l,r] of [[x0-W*.35,x0],[x1,x1+W*.35]])for(let i=Math.max(0,Math.round(l));i<Math.min(w,r);i++){b++;if(near(at(i,j)))a++;}
  return {skin,hair_color:hair,top_color:top,hair:b&&a/b>.45?'long':'textured',eyes:'#4a3424',beard:'none',glasses:'none',hat:'none',face:{},box:[clamp(x0/w,0,1),clamp((y0-H*.22)/h,0,1),clamp((x1+1)/w,0,1),clamp((y1+1)/h,0,1)]};}catch(e){softErr('picture colours',e);return null;}}
/* a villager like any other, only with this look */
function phoSpec(j,q){const st=phOne(j.age_stage,['baby','child','teen','adult']),n=parseInt((/\b(\d{1,2})\s*(?:years?|yrs?|yo\b|y\/o)/i.exec(q.words||'')||[])[1]);let age=isFinite(n)&&n>0?n:clamp(Math.round(+j.age)||30,0,95);
 const s={category:'person',name:String(q.name||j.name||'').replace(/<[^>]*>|[<>{}]/g,' ').replace(/\s+/g,' ').trim().slice(0,40),gender:/^f|woman|girl/i.test(j.gender||'')?'female':'male',age,age_stage:isFinite(n)&&n>0||!st?(age<3?'baby':age<13?'child':age<18?'teen':'adult'):st,movement:'walk',relationship:'newcomer',
  personality:String(q.words||j.personality||'friendly').replace(/[<>]/g,' ').replace(/\s+/g,' ').trim().slice(0,300)};
 if(!s.name)s.name=freeName(s.gender==='female'?NAMES39.f:NAMES39.m)||'Newcomer';
 if(s.age_stage==='child'&&!(age>=3&&age<13))s.age=7;if(s.age_stage==='teen'&&!(age>=13&&age<18))s.age=15;if(s.age_stage==='adult'&&age<18)s.age=18;if(s.age_stage==='baby')s.age=Math.min(age,2);
 phApply(s,j);if(typeof j.hello==='string'&&s.age_stage!=='baby')s.hello=j.hello.slice(0,160);const L=Array.isArray(j.say)?j.say.filter(t=>typeof t==='string'&&t.trim()).slice(0,8).map(t=>t.replace(/[<>|]/g,' ').trim().slice(0,160)):[];if(L.length&&s.age_stage!=='baby')s.say=L;return s;}
/* ---------- looking twice: the colours where they were seen, the face from close by, the figure beside the photo ---------- */
const phLin=c=>LC(c),phRgb=c=>[1,3,5].map(k=>parseInt(c.slice(k,k+2),16));
function phoBox(b){if(!Array.isArray(b)||b.length<4)return null;const [x0,y0,x1,y1]=b.slice(0,4).map(v=>clamp(+v||0,0,1));return x1-x0>.015&&y1-y0>.015?[x0,y0,x1,y1]:null;}
/* the middle colour of a small spot of the photo */
function phoSpots(cv,j){const S=j.spots&&typeof j.spots==='object'?j.spots:{},out={},x=cv.getContext('2d'),B=phoBox(j.face_box),r=Math.max(3,Math.round((B?(B[2]-B[0])*.07:.012)*cv.width));for(const k of ['skin','hair','top','jacket','bottom','shoes']){const p=S[k];if(!Array.isArray(p)||!(p[0]>=0&&p[0]<=1&&p[1]>=0&&p[1]<=1))continue;try{const D=x.getImageData(clamp(Math.round(p[0]*cv.width)-r,0,Math.max(0,cv.width-r*2)),clamp(Math.round(p[1]*cv.height)-r,0,Math.max(0,cv.height-r*2)),r*2,r*2).data,C=[[],[],[]];for(let i=0;i<D.length;i+=4)for(let c=0;c<3;c++)C[c].push(D[i+c]);out[k]='#'+C.map(L=>{L.sort((a,b)=>a-b);return L[L.length>>1].toString(16).padStart(2,'0');}).join('');}catch(e){}}return out;}
/* the light of the photo is known from the skin: what it did to the skin it did to the clothes too */
function phoLight(j,m,C){const a=phHex(j.skin,null),b=m&&m.skin;if(!m||!C&&(!a||!b))return;const k=C?C.k.map(v=>clamp(v,.55,2.6)):(()=>{const A=phLin(a),B=phLin(b);return ['r','g','b'].map(c=>clamp(A[c]/Math.max(.004,B[c]),.55,2.2));})();
 const fix=(o,f,n)=>{const e=o&&phHex(o[f],null),c=m[n];if(!e||!c||o.pattern&&!/plain|heather/.test(o.pattern))return;const q=phLin(c);q.r=Math.min(1,q.r*k[0]);q.g=Math.min(1,q.g*k[1]);q.b=Math.min(1,q.b*k[2]);const h='#'+q.convertLinearToSRGB().getHexString(),x=phRgb(h),y=phRgb(e);if(Math.abs(x[0]-y[0])+Math.abs(x[1]-y[1])+Math.abs(x[2]-y[2])>120)return;o[f]='#'+x.map((v,i)=>Math.round((v+y[i])/2).toString(16).padStart(2,'0')).join('');};
 const w=j.wear&&typeof j.wear==='object'?j.wear:{};fix(w.top,'color','top');fix(w.jacket,'color','jacket');fix(w.bottom,'color','bottom');fix(w.shoes,'color','shoes');fix(j,'hair_color','hair');}
const phoSeen=m=>m&&Object.keys(m).length?'\nThe camera recorded these colours there: '+Object.keys(m).map(k=>k+' '+m[k]).join(', ')+'. The light of the photo is still in them.':'';
/* the photo and the figure side by side, laid out alike (left the head from close by, right the whole of them): what is still different? */
function phoSide(cv,B,big){const H=768,c=document.createElement('canvas');c.width=H*1.5;c.height=H;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.fillStyle='#ccd7e1';x.fillRect(0,0,c.width,H);x.drawImage(phoCut(cv,B,1.5,H,big),0,0,H,H);
 const w=H/2,ar=cv.width/cv.height;let sx=0,sw=cv.width;if(ar>.62){sw=Math.min(cv.width,cv.height*.62);sx=clamp((B[0]+B[2])/2*cv.width-sw/2,0,cv.width-sw);}const k=Math.min(w/sw,H/cv.height),dw=sw*k,dh=cv.height*k;x.drawImage(cv,sx,0,sw,cv.height,H+(w-dw)/2,(H-dh)/2,dw,dh);return c;}
async function phoCompare(q,spec,fig,m,B){const tn=q.turn,n=PHO.lim2==null?2:PHO.lim2,a=phoSide(q.pic.cv,B,q.pic.big),ms=!!q.M;let pics;if(n>=2)pics=[await phoBlob(a,1152,.88),await phoBlob(fig,1152,.88)];else{const c=document.createElement('canvas');c.width=a.width;c.height=a.height*2;const x=c.getContext('2d');x.drawImage(a,0,0);x.drawImage(fig,0,a.height,a.width,a.height);pics=[await phoBlob(c,1536,.88)];}if(q.stop||q.turn!==tn)return null;
 return phoQ(q,`You draw the people of a small 3D life game (friendly, simple 3D figures). ${n>=2?'The first picture shows a person: at the left the face from close by, at the right the photo it comes from. The second picture shows, laid out the same way,':'The upper half shows a person: at the left the face from close by, at the right the photo it comes from. The lower half shows, laid out the same way,'} the figure you have made of them so far, in plain daylight. ${PH_SEE}
Look at the two as somebody who knows the person well. What makes the figure look less like them? Go through it in this order: skin colour (lighter or darker, warmer or cooler), hair colour, style and length, beard and brows, shape of the face, glasses or hat, then every piece of clothing (kind, colour, pattern, sleeves, neck, fit, print), then the build. The figure stays a simple one: do not mind what the list below cannot express, nor the pose.${ms?' The shape of the face was measured in the photo and is right; so are its colours, unless they are clearly off.':''}${phoCopied(spec)?' What is "copied from the photo" is right as it is.':''}${q.round?' This is the second look: name only what is still clearly wrong.':''}
This is how the figure is described now: ${JSON.stringify(phBack(spec))}${phoSeen(m)}${q.words?'\nThe player says about them: "'+q.words+'". That counts for more than the photo.':''}
Answer with one JSON object and nothing else, on one line without extra spaces: {"alike": 0-10, and then ONLY the fields that have to change (inside "face", "wear" and its pieces too), with their new values}. Leave out everything that already fits; if nothing has to change answer only {"alike": number}. The fields:
${PH_ASK(ms,0,1)}`,pics,12000,36000);}
/* ---------- a picture of the figure: the head and the whole of it, in plain daylight, whatever the hour outside ---------- */
const PHF={W:1344,H:896,T:null,env:null,n:0};
function* phoFigG(spec0,turn,only){const R=renderer;let o=null,S=null;
 try{const spec=JSON.parse(JSON.stringify(spec0));if(bbIs(spec))return null;o={g:new THREE.Group(),_crwW:1,_crwNo:1,spec,alive:true,person:true,human:true,id:'~fig'};
  // what it is made of comes first, one thing after another with a breath in between. Each is kept, and the body then only has to be put together
  if(phOn(spec)){const fem=spec.gender==='female',s=fem?'f':'m',D=lookDress(spec,fem,false);if(D.c&&!WEAR.geo.has(D.c.key)){wrBody(D.c.s,D.c.m);yield 0;wrOutfit(D.c);yield 0;}phShape(spec,s,D.cut);yield 0;if(spec.lk.fs&&spec.lk.fp){fpTex(spec,s);yield 0;}
   if(D.w){if(D.w.g&&D.w.g.m){wrPrint(D.w);yield 0;}for(const x of Array.isArray(D.w.w)?D.w.w:[])if(ikCloth(x)){ikClothTex(x);yield 0;}}if(ikInks(spec)){ikInk(spec,s);yield 0;}}
  buildPersonModel(o,spec);if(!o.model)return null;
  if(o.model.userData.look&&LOOK.n>0)LOOK.n--;playObj(o,'idle');if(o.mixer)o.mixer.update(.4);S=new THREE.Scene();S.background=new THREE.Color(.80,.845,.885);S.fog=new THREE.FogExp2(0xffffff,0);yield 1;
  if(!PHF.env){const g=new THREE.SphereGeometry(50,24,12),p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const y=p.getY(i)/50,u=y>0?.62+.1*(1-y):.30;c[i*3]=u*(y>0?.95:1.02);c[i*3+1]=u;c[i*3+2]=u*(y>0?1.08:.92);}g.setAttribute('color',new THREE.BufferAttribute(c,3));const m=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide}),E=new THREE.Scene();E.add(new THREE.Mesh(g,m));PHF.env=pmrem.fromScene(E,.02);g.dispose();m.dispose();yield 1;}
  S.environment=PHF.env.texture;const X=100;
  // the same lights as outside, so that nothing has to be prepared twice; only the sky and one soft sun are lit
  let hm=0,dr=0;scene.traverseVisible(l=>{if(!l.isLight)return;const c=l.clone();c.castShadow=l.castShadow;if(l.isHemisphereLight&&!hm++){c.color.setRGB(.86,.93,1);c.groundColor.setRGB(.42,.42,.36);c.intensity=.72;c.position.set(0,1,0);}else if(l.isDirectionalLight&&!dr++){c.color.setRGB(1,.955,.89);c.intensity=2.1;c.position.set(X-2.6,4.6,5.2);c.target=new THREE.Object3D();c.target.position.set(X,1,0);S.add(c.target);}else c.intensity=0;S.add(c);});
  o.g.position.set(X,0,0);S.add(o.g);S.updateMatrixWorld(true);let hd=null;o.model.traverse(b=>{if(b.isBone&&b.name==='Head')hd=b;});const h=hd?hd.getWorldPosition(new THREE.Vector3()):new THREE.Vector3(X,1.6,0),k=Math.max(.3,h.y/1.6);
  const T0=PHF.T||(PHF.T=new THREE.WebGLRenderTarget(PHF.W,PHF.H,{encoding:THREE.sRGBEncoding})),cam=new THREE.PerspectiveCamera(16,1,.05,60),H=PHF.H,W=PHF.W;
  const shot=(x,w,y,tall,yaw,up,hh)=>{const H=hh||PHF.H;const d=tall/2/Math.tan(8*Math.PI/180),ex=R.toneMappingExposure,cc=R.getClearColor(new THREE.Color()),ca=R.getClearAlpha();cam.aspect=w/H;cam.updateProjectionMatrix();cam.position.set(X+Math.sin(yaw)*d*Math.cos(up),y+Math.sin(up)*d,Math.cos(yaw)*d*Math.cos(up));cam.lookAt(X,y,0);T0.viewport.set(x,0,w,H);T0.scissor.set(x,0,w,H);T0.scissorTest=true;
   try{R.toneMappingExposure=1;R.setRenderTarget(T0);R.render(S,cam);}finally{R.setRenderTarget(null);R.toneMappingExposure=ex;R.setClearColor(cc,ca);}};
  const hs=hd?hd.getWorldScale(new THREE.Vector3()).y/Math.max(.01,o.model.getWorldScale(new THREE.Vector3()).y)*o.model.scale.y:k,V=turn||{yaw:.30,up:.04};
  // what the graphics chip has to learn for this figure (and for the villager after it) it learns piece by piece
  {const M=[];o.model.traverse(m=>{if(m.isMesh&&m.visible)M.push(m);});for(const m of M)m.visible=false;for(const m of M){const t=performance.now();m.visible=true;shot(0,16,h.y+.05*hs,.5*hs,V.yaw,V.up,16);m.visible=false;if(performance.now()-t>9)yield 1;}for(const m of M)m.visible=true;}
  if(spec0.lk&&!(spec0.lk.hc&&spec0.lk.hc.g)){const g=phoHair(o.model,spec0,(w,x)=>shot(x,w,h.y+.03*hs,.46*hs,V.yaw,V.up,w),T0);if(g){spec0.lk.hc=Object.assign({},spec0.lk.hc,{g});yield 1;}}
  if(only)return null;
  shot(0,H,h.y+.055*hs,.52*hs,V.yaw,V.up);yield 2;shot(H,W-H,h.y*.565,h.y*1.36,.18,.06);yield 3;
  const px=new Uint8Array(W*H*4);R.readRenderTargetPixels(T0,0,0,W,H,px);const cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d'),D=x.createImageData(W,H);for(let y=0;y<H;y++)D.data.set(px.subarray((H-1-y)*W*4,(H-y)*W*4),y*W*4);for(let i=3;i<D.data.length;i+=4)D.data[i]=255;x.putImageData(D,0,0);PHF.n++;return cv;
 }catch(e){softErr('figure picture',e);return null;}finally{try{if(o&&o.model){if(o.mixer){o.mixer.stopAllAction();o.mixer.uncacheRoot(o.model);}if(S)S.remove(o.g);crwFree(o.model);}}catch(e){}}}
/* hair is lighter or darker to look at than its colour says, depending on how it is cut and how the light falls on it. So it is looked at in small: once in a colour no hair has, to know where it is, and then twice as it is. Gives how much its colour has to be changed to be seen as what it is */
function phoHair(m,spec,shot,T0){const L=m.userData.look,M=L&&L.ms&&L.ms[2],X=M&&M.material.userData.hair;if(!X)return null;const n=128,R=renderer,rd=x=>{const p=new Uint8Array(n*n*4);R.readRenderTargetPixels(T0,x,0,n,n,p);return p;},lin=v=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4);},want=fpHex(spec.hair_color||'#5a3a22'),g=[1,1,1];
 const U=[X.uHd,X.uHm,X.uHl].map(u=>u.value),V=U.map(v=>v.clone());for(const v of U)v.set(.28,0,.28);shot(n,0);U.forEach((v,i)=>v.copy(V[i]));const mk=rd(0),on=[];for(let i=0;i<n*n*4;i+=4)if(mk[i]>34&&mk[i+1]<mk[i]*.5&&mk[i+1]<mk[i+2]*.5)on.push(i);if(on.length<240)return null;
 // (very light hair cannot be shown as light as it is without losing its strands, and its hue must not run away)
 const wl=fpLum(want),lw=wl<.35?wl:.35+(wl-.35)*.55;
 for(let t=0;t<3;t++){shot(n,0);const a=rd(0),P=on.map(i=>[lin(a[i]),lin(a[i+1]),lin(a[i+2])]).sort((x,y)=>fpLum(x)-fpLum(y)),s=P.slice(Math.floor(P.length*.40),Math.ceil(P.length*.60)),c=[0,1,2].map(k=>s.reduce((x,p)=>x+p[k],0)/s.length),cl=Math.max(.002,fpLum(c)),k=clamp(lw/cl,.3,wl>.35?1.25:2);for(let i=0;i<3;i++){const h=t===1?clamp(want[i]/Math.max(.001,wl)/Math.max(.02,c[i]/cl),wl>.35?.92:.78,wl>.35?1.08:1.3):1,r=clamp(g[i]*k*h,.25,wl>.35?1.3:2.4)/g[i];g[i]*=r;for(const v of U)v.setComponent(i,v.getComponent(i)*r);}}
 for(let i=0;i<3;i++)g[i]=Math.round(g[i]*100)/100;
 return g;}
function phoFig(spec,turn){const g=phoFigG(spec,turn);let r=g.next();while(!r.done)r=g.next();return r.value;}
/* the same with the village going on in between */
async function phoFigA(spec,turn,on){const g=phoFigG(spec,turn);let r=g.next();while(!r.done){await phoFrame();if(on&&!on()){g.return(null);return null;}r=g.next();}return r.value;}
/* if nothing was drawn after the last change, the colour of the hair has not been looked at yet: that much is always done before they arrive */
async function phoTint(q){const s=q.spec,k=s&&s.lk;if(!k||!fzOf(s)||k.hc&&k.hc.g)return;const g=phoFigG(s,fcTurnOf(q),1);let r=g.next();while(!r.done){await phoFrame();if(q.stop||q.spec!==s){g.return(null);return;}r=g.next();}}
/* what was tried on and is worn by nobody goes back to the graphics chip */
function phoTidy(){try{const F=new Map(),C=new Set(),P=new Set(),N=new Set(),of=s=>{if(!phOn(s))return;const x=/^f/i.test(s.gender||'')?'f':'m',w=wrOf(s),k0=w?wrCut(w,x,+s.buff>=.4,wrHL(s)).key:'',c=w?'wr:'+k0:'',k=phKey(x,s.lk,c);if(w)C.add(k0);if(!F.has(k))F.set(k,[]);if(fzOf(s))F.get(k).push(fzKey(s));if(s.lk.fp)P.add(fpKey(s,x));ikKeys(s,k=>N.add(k));};for(const o of OBJ.list)if(o.spec&&o.spec.lk)of(o.spec);if(PHO.mk&&PHO.mk.spec)of(PHO.mk.spec);
  // (what is lent from the village's own bodies is taken off first; hair made after a photo is all its own)
  const lent=g=>{for(const n in g.attributes)if(n!=='position'&&n!=='normal')g.deleteAttribute(n);g.index=null;g.dispose();};
  for(const [k,f] of PHO.mv){const w=F.get(k);for(const [hk,h] of f.hair)if(!w||h.fz&&!w.some(q=>String(hk).startsWith(q))){f.hair.delete(hk);crwAway(h);for(const g of h)if(h.fz)g.dispose();else lent(g);}if(!w){PHO.mv.delete(k);crwAway(f.skin);if(f.skin.ink)for(const v of f.skin.ink.values())if(v)crwAway(v.l);for(const g of [...f.skin,...f.eyes])lent(g);}}
  for(const [k,x] of FP.tex)if(!P.has(k)){FP.tex.delete(k);x.dispose();}ikTidyUp(N);
  for(const [k,G] of WEAR.geo)if(!C.has(k)){WEAR.geo.delete(k);crwAway(G.cloth);crwAway(G.skin);for(const g of [...G.cloth,...G.skin])g.dispose();}
  if(!PHO.mk){if(PHF.T){PHF.T.dispose();PHF.T=null;}if(PHF.env){PHF.env.dispose();PHF.env=null;}}}catch(e){softErr('photo tidy',e);}}
/* ---------- from the photo to the figure, step by step ----------
   First the face is measured and the hair looked at, by the game itself. Then the question about everything that has to be understood and cannot be measured. Then photo and figure are looked at side by side, twice if need be.
   That takes its time, and nobody has to wait for it: the sheet can be closed, or the place chosen already, and a little bar beside "Find Job" shows how far it is. They arrive when they are finished. */
const phoFrame=()=>new Promise(r=>setTimeout(r,30)),phoOpen=()=>{const e=document.getElementById('photoSheet');return !!(e&&e.classList.contains('open'));};
function phoDraw(q,j,said){let s,h=said||j;if(!q.edit){s=phoSpec(j,q);if(!q.name&&!j.name){if(q.free)s.name=q.free;else q.free=s.name;}}else{s=JSON.parse(JSON.stringify(q.edit.spec));if(!s.lk){const b=phBack(s);if(j.hair===undefined)j.hair=b.hair;if(j.beard===undefined&&b.beard!=='none'){j.beard=b.beard;j.beard_amount=s.beard;}}phApply(s,j,!q.pic);h=Object.assign({skin:s.skin_tone,hair_color:s.hair_color,eyes:s.eye_color,hair:s.lk.hs},j);}
 if(q.M)try{fcOnto(s,q,h);}catch(e){softErr('face onto',e);}return s;}
/* who it is, as the player says: a man stays a man. The words alone only tell he or she */
function phoMix(j,w){if(!w)return j;const g=Object.assign({},j,{gender:w.gender}),st=phOne(j.age_stage,['baby','child','teen','adult']);if(!st||!w.g&&st!=='teen'&&(w.age_stage==='adult')!==(st==='adult')){g.age_stage=w.age_stage;g.age=w.age;}return g;}
function phoStop(q){if(!q)return;q.stop=1;const k=q.kill;q.kill=null;if(k)k();if(q.pic&&q.pic.big){q.pic.big.free();q.pic.big=null;}q.pic=null;q.M=null;q.G=null;q.fig=null;if(q.end)q.end(false);}
/* how far it is, from 0 to 1: on the way to b in about tau seconds, and never quite there before it is */
const phoP=q=>q.p1===undefined?0:q.p0+(q.p1-q.p0)*(1-Math.exp(-(askNow()-q.pt)/q.tau));
function phoStage(q,b,tau,say){const p=phoP(q);q.p0=p;q.p1=Math.max(p,b);q.pt=askNow();q.tau=tau*1000;if(say!==undefined){q.say=say;if(PHO.mk===q&&phoOpen())phoTell(say);}phoBar();}
/* the newest look onto the sheet, if it is open */
async function phoPut(q){if(!q.spec)return;q.nw=1;if(PHO.mk!==q||!phoOpen())return;const n=q.pn=(q.pn||0)+1,f=await phoFigA(q.spec,fcTurnOf(q),()=>q.pn===n&&!q.stop&&PHO.mk===q);if(f){q.fig=f;q.nw=0;if(phoOpen())phoTell(null,f);}}
/* the face in the photo, measured. near: where it is said to be */
async function phoLook(q,near,wait){const p=q.pic;if(!p)return null;FCE.bad='';
 // on a slow line what measures is still on its way: the question is asked first then, and the face is measured afterwards
 if(wait&&!await Promise.race([fcStart().then(()=>1,()=>1),new Promise(r=>setTimeout(r,wait,0))])){q.late=1;return null;}q.late=0;
 const M=await fcLook(p.cv,near||null,v=>{q.lk=v;},p.big);return M&&M.sure>.4?M:null;}
/* what the second look at both side by side has found. What was measured is only moved half the way */
function phoBetter(q,d){// what was copied from the photo is not repainted from hearsay
 {const k=q.spec.lk||{},w=k.wd||{},W=d.wear&&typeof d.wear==='object'?d.wear:null;if(W){for(const c of Array.isArray(w.w)?w.w:[]){const T=W[{t:'top',j:'jacket',b:'bottom'}[c.g]];if(T&&typeof T==='object')for(const f of ['color','color2','pattern','cloth'])delete T[f];}if(w.g&&w.g.m&&W.top&&typeof W.top==='object')for(const f of ['print','print_size','print_at'])delete W.top[f];
   for(const f of ['top','jacket','bottom','shoes'])if(W[f]&&typeof W[f]==='object'&&!Object.keys(W[f]).some(x=>x!=='kind'||f!=='top'&&f!=='bottom'||W[f].kind!==({top:w.t,bottom:w.b&&w.b.k})[f]))delete W[f];if(!Object.keys(W).length)delete d.wear;}delete d.tattoos;}
 const ks=Object.keys(d).filter(k=>!/^(alike|person|name|gender|age|age_stage|face_box|spots|hello|say|personality)$/.test(k));q.alike=+d.alike||0;for(const k of Object.keys(d))if(!ks.includes(k))delete d[k];if(!ks.length)return 0;
 if(q.M){const s=q.spec,half=(k,v)=>{const a=fcHx(d[k]),b=fcHx(v);if(a&&b)d[k]=fcCss(a.map((x,i)=>Math.sqrt(Math.max(.002,x)*Math.max(.002,b[i]))));};half('skin',s.skin_tone);half('hair_color',s.hair_color);half('eyes',s.eye_color);if(d.face&&typeof d.face==='object')d.face=d.face.ears!=null?{ears:d.face.ears}:undefined;}
 phApply(q.spec,d);return ks.length;}
async function phoMake(q){const turn=q.turn=(q.turn||0)+1,on=()=>!q.stop&&q.turn===turn,t0=askNow(),cv=q.pic&&q.pic.cv,sec=()=>+((askNow()-t0)/1000).toFixed(1),L=q.log=[-1,0,0,'',''];let at=-1e9,step=0;q.own=0;q.why='';q.main=0;q.round=0;q.alike=0;
 const col=cv?phoColors(cv):null,W=()=>q.who||(q.edit?null:phoGuess(q.words)),all=h=>q.edit?Object.assign({},h):phoMix(Object.assign({},PH_DEF,col||{},h),W()),mine=()=>{q.spec=phoDraw(q,all({age:W().age,age_stage:W().age_stage}),{});q.own=1;if(L[0]<0)L[0]=sec();return phoPut(q);};q.near=col&&col.box||null;
 phoStage(q,cv?.24:.1,cv?2.6:1,cv?'Measuring the face…':'One moment…');await phoFrame();if(!on())return null;
 if(cv){const t1=askNow();q.M=await phoLook(q,null,12000);if(!on())return null;L[4]=q.M?+((askNow()-t1)/1000).toFixed(1):q.late?'slow line':FCE.bad||'no face';if(q.M){const b=q.M.face,h=b[3]-b[1];q.near=[clamp(b[0],0,1),clamp(b[1]-h*.3,0,1),clamp(b[2],0,1),clamp(b[3]+h*.05,0,1)];}}
 if((col||q.M)&&W()&&!q.edit){await mine();if(!on())return null;}
 phoStage(q,.64,9,cv?'Looking at hair and clothes…':'Changing it…');
 const see=(h,whole)=>{if(!on()||h.person===false)return;const w=h.wear&&typeof h.wear==='object'?h.wear:null,n=whole?3:w&&(w.bottom||w.shoes)?2:q.edit?0:h.skin&&h.hair&&(h.gender||W())?1:0;if(n<=step||askNow()-at<900)return;step=n;at=askNow();try{const c=JSON.parse(JSON.stringify(h));q.spec=phoDraw(q,all(c),c);q.own=0;if(L[0]<0)L[0]=sec();phoPut(q);}catch(e){softErr('photo half',e);}};
 const j=await phoAsk(q,see);if(!on())return null;L[1]=sec();
 if(j.none!==undefined){q.why=j.why||'';L[3]=j.none?'nobody':q.why||'nothing';if(j.none||/refused|rejected/.test(q.why))return j;
  if(step)return {ok:1};                                                                                                       // it broke off, but most of it was there
  if(!col&&!q.M)return q.spec&&!q.edit?{ok:1}:j;if(!q.spec&&!q.edit&&!W()){if(!phoOpen()||PHO.mk!==q)return j;q.who=await phoWho(col||{});if(!on())return null;}
  if(q.edit){q.spec=phoDraw(q,all(col||{}),{});q.own=1;await phoPut(q);}else await mine();return on()?{ok:1}:null;}
 q.own=0;q.main=1;L[3]='ok';const J=all(j),B=cv&&phoBox(J.face_box);let m=null;
 // somebody else was measured, or nobody: once more, where they are said to be
 if((B||q.late)&&!FCE.bad&&(!q.M||!fcSame(q.M.face,B))){phoStage(q,.69,q.late?12:2.6,q.late?'Measuring the face…':undefined);const M=await phoLook(q,B,q.late?45000:0);if(!on())return null;q.G=null;q.M=M&&(!B||fcSame(M.face,B))?M:null;if(q.M)L[4]=+(FCE.ms/1000).toFixed(1);else if(FCE.bad)L[4]=FCE.bad;}
 if(cv){m=phoSpots(cv,J);phoLight(J,m,q.M?fpColors(q.M.r,{skin:fcHx(j.skin)}):null);}q.spec=phoDraw(q,J,j);if(cv&&(q.spec.lk.tt||J.wear)){phoStage(q,.76,5,'Looking at the clothes up close…');try{await phoInk(q,J,m,on);}catch(e){softErr('photo ink',e);}if(!on())return null;}const box=q.M?q.M.face.map((v,i,b)=>clamp(i===1?v-(b[3]-b[1])*.3:v,0,1)):B;
 if(box&&!bbIs(q.spec)&&!(q.edit&&!cv))for(let r=0;r<2;r++){phoStage(q,r?.97:.83,r?7:8,r?'Last touches…':'Comparing with the photo…');q.round=r;const fig=await phoFigA(q.spec,fcTurnOf(q),on);if(!on())return null;if(!fig)break;q.fig=fig;q.nw=0;if(PHO.mk===q&&phoOpen())phoTell(null,fig);
   let d=null;try{d=await phoCompare(q,q.spec,fig,m,box);}catch(e){}if(!on())return null;if(!d)break;const n=phoBetter(q,d);if(n)q.nw=1;if(!n||q.alike>=9)break;}
 if(q.nw||!q.fig)await phoPut(q);if(!on())return null;L[2]=sec();return {ok:1};}
/* the player's own words about what is not right yet */
async function phoFix(q,words){const turn=q.turn=(q.turn||0)+1,on=()=>!q.stop&&q.turn===turn;if(q.kill)q.kill();q.p1=undefined;phoStage(q,.9,5,'Changing it…');const pic=q.pic&&/\b(photo|picture|pic|image|real|like (?:him|her|them))\b/i.test(words)?q.pic:null,e={edit:{spec:q.spec},words,pic,M:pic&&q.M,near:q.near},w=q;let j=null;
 Object.defineProperty(e,'kill',{set(v){w.kill=v;},get(){return w.kill;}});j=await phoAsk(e);if(!on())return null;if(!j||j.none!==undefined)return {none:0,why:j&&j.why};phApply(q.spec,j,1);await phoPut(q);if(on())await phoTint(q);return on()?{ok:1}:null;}
/* called by createThing in the place of the question it would ask itself */
const phoIs=d=>typeof d==='string'&&d.indexOf('\u2063pho:')===0;
async function phoTake(desc){const q=PHO.job;if(!phoIs(desc)||!q||q.key!==desc||!q.spec){toast('That picture is gone. Choose it again.');return null;}PHO.job=null;if(PHO.mk===q)PHO.mk=null;const s=q.spec;phoStop(q);phoBar();setTimeout(phoTidy,4000);return s;}
/* the place is chosen and they are still in the making: they come when they are finished */
{const f=createThing;createThing=async function(desc,by,at){if(phoIs(desc)){const q=PHO.job;if(q&&q.key===desc&&q.busy){q.want=1;if(at)marker(at);phoBar();if(!await q.done){if(q.fail)toast(q.fail);if(PHO.job===q)PHO.job=null;if(PHO.mk===q)PHO.mk=null;phoStop(q);phoBar();return null;}}}return f.apply(this,arguments);};}
/* what came of it, for the bug report: seconds to the first figure, to the answer, to the end, how it ended, and how long the measuring took (or what kept it from it) */
function phoLog(q,how){try{const L=q.log;if(!L||q.logged)return;q.logged=1;(ASKQ.bx.f=ASKQ.bx.f||[]).push([L[0],L[1],L[2],how||L[3]||'',typeof L[4]==='string'?L[4].slice(0,24):L[4]]);if(ASKQ.bx.f.length>4)ASKQ.bx.f.shift();}catch(e){}}
/* a new look for somebody who already lives here: same person, same life */
const PH_LOOKS=['lk','skin_tone','hair_color','eye_color','outfit_color','legs','hair_style','beard','beard_style','wear','acc','accC','build','buff','height'];
function phoKeep(o,s){if(!o.alive)return false;for(const k of PH_LOOKS)if(s[k]!==undefined)o.spec[k]=s[k];else if(o.spec[k]!==undefined)void(o.spec[k]=undefined);void(o.hairColor=undefined);try{nurBody(o);}catch(e){softErr('photo body',e);}try{if(o._crw)o._cs='';pplDirty();saveWorldSoon();saveSoon();}catch(e){}setTimeout(phoTidy,4000);return true;}
/* ---------- the sheet ---------- */
async function phoPick(file){if(!file)return null;let src=null,url='';const load=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error('picture'));i.src=u;});
 try{url=URL.createObjectURL(file);src=await load(url);}catch(e){const d=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>no(new Error('picture'));r.readAsDataURL(file);});src=await load(d);}
 const w=src.naturalWidth||src.width,h=src.naturalHeight||src.height,k=Math.min(1,1680/Math.max(w,h)),cv=document.createElement('canvas');cv.width=Math.max(1,Math.round(w*k));cv.height=Math.max(1,Math.round(h*k));const x=cv.getContext('2d',{willReadFrequently:true});x.fillStyle='#fff';x.fillRect(0,0,cv.width,cv.height);x.drawImage(src,0,0,cv.width,cv.height);if(url)URL.revokeObjectURL(url);let big=null;if(k<.8)big={img:src,w,h,free(){src.src='';}};else src.src='';
 return {cv,big,blob:await phoBlob(cv,1100)};}
function phoBlob(cv,m,q){const k=Math.min(1,m/Math.max(cv.width,cv.height));let c=cv;if(k<1){c=document.createElement('canvas');c.width=Math.round(cv.width*k);c.height=Math.round(cv.height*k);const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(cv,0,0,c.width,c.height);}return new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(new Error('picture')),'image/jpeg',q||.88));}
function phoEl(){let el=document.getElementById('photoSheet');if(el)return el;const st=document.createElement('style');st.textContent=`#phoTile{display:flex;align-items:center;gap:14px;border:2px dashed rgba(22,50,74,.22);border-radius:18px;padding:10px;background:#fff;cursor:pointer;position:relative;-webkit-tap-highlight-color:transparent}#phoTile.has{border-style:solid;border-color:var(--accent)}
#phoTile input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}#phoPic{flex:0 0 84px;width:84px;height:84px;border-radius:14px;background:#e6eef5 center/cover no-repeat;display:flex;align-items:center;justify-content:center;font-size:34px}#phoTile b{font:800 15px Nunito,system-ui;color:#22303e;display:block}#phoTile small{display:block;font:600 12.5px Nunito,system-ui;color:#4a5866;margin-top:3px;line-height:1.35}
#photoSheet .sheet>*{flex-shrink:0}#photoSheet .sheet{overflow-y:auto;-webkit-overflow-scrolling:touch}#photoSheet input[type=text],#photoSheet textarea{width:100%;box-sizing:border-box;margin-top:10px;font-size:16px}#photoSheet input[type=text]{border:1.5px solid rgba(22,50,74,.12);border-radius:14px;padding:10px 12px;font:700 16px Nunito,system-ui;background:#fff;color:#22303e}
#phoWho{display:none;gap:6px;margin-top:10px;flex-wrap:wrap}#phoWho.on{display:flex}#phoMk{display:none}#photoSheet.mk #phoMk,#photoSheet.ed #phoMk{display:block}#phoMk .bx{position:relative;border-radius:18px;overflow:hidden;background:#ccd7e1 center/contain no-repeat;aspect-ratio:3/2;width:100%}#phoMk .bx>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}#phoMk .bx.no>img{display:none}
#phoTh{position:absolute;left:8px;top:8px;width:66px;height:66px;border-radius:12px;border:2px solid #fff;background:center/cover no-repeat;box-shadow:0 2px 8px rgba(10,30,60,.25);display:none}#photoSheet.mk #phoMk .bx:not(.no) #phoTh.on{display:block}#phoSay{min-height:20px;margin:8px 2px 0;font:700 14px Nunito,system-ui;color:#4a5866;text-align:center}#phoPb,#phoBar span{display:block;height:5px;border-radius:3px;background:rgba(74,88,102,.18);overflow:hidden}#phoPb{margin:10px 2px 0;display:none}#phoMk.bz #phoPb{display:block}#phoPb i,#phoBar i{display:block;height:100%;border-radius:3px;background:var(--accent);transform-origin:0 50%;transform:scaleX(.02);transition:transform .45s linear}#phoHint{display:none;margin:3px 10px 0;font:600 12.5px Nunito,system-ui;color:#6a7886;text-align:center}#phoMk.bz #phoHint{display:block}#phoEnd{display:none;margin:6px auto 0;border:0;background:none;padding:6px 14px;font:700 13px Nunito,system-ui;color:#4a5866;text-decoration:underline;text-underline-offset:3px}#photoSheet.mk #phoEnd{display:block}
#phoBar{display:flex;align-items:center;gap:8px;height:36px;padding:0 12px;border:0;border-radius:999px;color:#22303e;font:800 15px Nunito,system-ui;pointer-events:auto}#phoBar em{font-style:normal;font-size:15px;line-height:1}#phoBar span{width:46px}#phoBar[data-s=ok] span,#phoBar[data-s=no] span{width:auto;height:auto;background:none;overflow:visible}#phoBar[data-s=ok] i,#phoBar[data-s=no] i{display:none}#phoBar[data-s=ok] span::after{content:'✓';color:#1f8a4c}#phoBar[data-s=no] span::after{content:'!';color:#b3402e}
#photoSheet.mk #phoTile,#photoSheet.mk #phoName,#photoSheet.mk #phoWords,#photoSheet.mk #phoWho,#photoSheet.mk .phoAsk{display:none!important}#photoSheet:not(.mk) .phoMk{display:none!important}#photoSheet.ed:not(.mk) #phoTile{margin-top:10px}#photoSheet .phoFx{display:flex;gap:8px;margin-top:8px}#photoSheet .phoFx input{flex:1;margin-top:0!important}#photoSheet .chip:disabled{opacity:.45}#photoSheet.wt .phoNew,#photoSheet.wt .phoFx{display:none!important}#phoWho button{border:0;border-radius:999px;height:34px;padding:0 14px;font:800 13px Nunito,system-ui;background:rgba(127,127,127,.14);color:inherit}#phoWho button.on{background:var(--accent);color:#fff}#phoOpen{align-self:stretch;margin-top:10px}#phoAgain{display:none;margin:8px auto 0}#phoMk.own:not(.bz) #phoAgain{display:block}#photoSheet.ed .phoNew{display:none!important}#photoSheet:not(.ed) .phoEd{display:none!important}@media(max-height:480px){#photoSheet.mk .sheet,#photoSheet.ed .sheet{display:grid;grid-template-columns:minmax(0,46%) minmax(0,1fr);column-gap:14px;align-content:start}#photoSheet.mk .sheetHead,#photoSheet.ed .sheetHead{grid-column:1/3}#photoSheet.mk #phoMk,#photoSheet.ed #phoMk{grid-column:1;grid-row:2/8}#photoSheet.mk .sheet>:not(.sheetHead):not(#phoMk),#photoSheet.ed .sheet>:not(.sheetHead):not(#phoMk){grid-column:2}#phoTile{padding:6px 10px}#phoPic{flex-basis:58px;width:58px;height:58px;font-size:26px}#photoSheet textarea{height:46px;min-height:46px}#photoSheet input[type=text]{padding:7px 12px}}`;document.head.appendChild(st);
 el=document.createElement('div');el.id='photoSheet';el.className='sheetWrap';el.innerHTML=`<div class="sheet"><div class="sheetHead"><h2 id="phoH">📷 Somebody you know</h2><button class="chip glass" id="phoX">Close</button></div>
 <div id="phoMk"><div class="bx no"><img id="phoFigI" alt=""><span id="phoTh"></span></div><div id="phoPb"><i></i></div><div id="phoSay" role="status"></div><div id="phoHint"></div><button class="chip glass" id="phoAgain">Look at the photo again</button></div>
 <label id="phoTile"><span id="phoPic">📷</span><span><b id="phoT">Take or choose a photo</b><small id="phoS">The whole person if you can, from the front, in good light. The picture is only looked at now; it is not kept.</small></span><input type="file" accept="image/*" id="phoFile" aria-label="Take or choose a photo"></label>
 <input type="text" id="phoName" class="phoNew" maxlength="40" placeholder="Their name" autocomplete="off" autocapitalize="words">
 <textarea id="phoWords" rows="2" maxlength="300"></textarea>
 <div id="phoWho" class="phoNew" role="group" aria-label="Who is it"><button data-w="m">Man</button><button data-w="f">Woman</button><button data-w="b">Boy</button><button data-w="g">Girl</button></div>
 <div class="tr phoAsk" style="margin-top:12px"><button class="chip" id="phoDo" style="flex:1;background:var(--accent);color:#fff">Make them</button></div>
 <div class="phoFx phoMk"><input type="text" id="phoMore" maxlength="200" placeholder="Not right yet? Darker skin, a red hoodie…" autocomplete="off"><button class="chip glass" id="phoFixB">Change</button></div>
 <div class="tr phoMk phoNew" style="margin-top:10px"><button class="chip" id="phoGo" style="flex:1;background:var(--accent);color:#fff">Place them…</button><button class="chip glass" id="phoNow" style="flex:1">Drop near Job</button></div>
 <div class="tr phoMk phoEd" style="margin-top:10px"><button class="chip" id="phoOk" style="flex:1;background:var(--accent);color:#fff">Keep this look</button></div><button id="phoEnd" type="button">Stop</button></div>`;document.body.appendChild(el);
 const $1=i=>el.querySelector(i),shut=()=>{const q=PHO.mk;el.classList.remove('open');if(q&&!q.busy&&q.edit)phoDrop(q);else if(q){q.fig=null;q.nw=1;if(!q.busy)q.t1=NOW();}if(!PHO.mk){PHO.pic=null;phoTidy();}phoBar();};el.addEventListener('click',e=>{if(e.target===el&&!PHO.mk)shut();});$1('#phoX').onclick=shut;
 $1('#phoFile').addEventListener('click',()=>{try{saveNow();sheetCam(true);}catch(e){}});$1('#phoFile').addEventListener('cancel',()=>sheetCam(false));   // (the camera needs a lot of room: a phone that is short of it closes the game behind it, so everything is put down first)
 $1('#phoFile').addEventListener('change',async e=>{sheetCam(false);const f=e.target.files&&e.target.files[0];e.target.value='';if(!f)return;$1('#phoT').textContent='Opening the picture…';try{const p=await phoPick(f);PHO.pic=p;phoShow();}catch(er){PHO.pic=null;phoShow();$1('#phoT').textContent='That picture could not be opened';}});
 for(const b of el.querySelectorAll('#phoWho button'))b.onclick=()=>{PHO.w=b.dataset.w;for(const c of el.querySelectorAll('#phoWho button'))c.classList.toggle('on',c===b);};
 $1('#phoDo').onclick=()=>{const name=$1('#phoName').value.trim(),words=$1('#phoWords').value.trim(),o=PHO.edit;
  if(o){if(!o.alive){shut();return;}if(!PHO.pic&&!words){$1('#phoWords').focus();return;}if(!PHO.pic&&!AI.fn){$1('#phoT').textContent='Words alone need the Claude app. Use a photo';return;}phoRun({words,pic:PHO.pic,o,edit:{spec:JSON.parse(JSON.stringify(o.spec))}});return;}
  if(!PHO.pic){$1('#phoT').textContent='First take or choose a photo';sfx('ui');return;}const W=PH_WHO[PHO.w];if((!AI.fn||PHO.ok===false)&&!W&&!phoGuess(words)){$1('#phoT').textContent='Is it a man, a woman, a boy or a girl?';return;}
  phoRun({name,words,pic:PHO.pic,who:W,key:'\u2063pho:'+(++PHO.n)});};
 $1('#phoAgain').onclick=()=>{const q=PHO.mk;if(!q||q.busy||!q.pic)return;phoRun({name:q.name,words:q.words,pic:q.pic,who:q.who,o:q.o,edit:q.edit,key:q.key&&'\u2063pho:'+(++PHO.n)});};
 const go=place=>{const q=PHO.mk;if(!q||q.edit||q.want||!q.spec&&!q.busy)return;PHO.job=q;PHO.pic=null;q.fig=null;q.nw=1;closeSheets();$1('#phoName').value='';$1('#phoWords').value='';if(place){pendingCreate=q.key;setArmed('place');}else createThing(q.key,'visitor');phoBar();};
 $1('#phoGo').onclick=()=>go(true);$1('#phoNow').onclick=()=>go(false);
 $1('#phoEnd').onclick=()=>{const q=PHO.mk;if(!q)return;const p=q.pic,bz=q.busy,w=q.want;phoLog(q,bz?'stopped':'');q.pic=null;phoDrop(q);if(p&&p.big&&!bz)p.big.free();PHO.edit=q.edit?q.o:null;PHO.pic=bz&&!w?p:null;el.classList.remove('mk','wt');phoShow();};
 $1('#phoFixB').onclick=()=>{const q=PHO.mk,w=$1('#phoMore').value.trim();if(!q||!q.spec||q.fx||q.busy&&!q.main)return;if(!w){$1('#phoMore').focus();return;}if(!AI.fn){phoTell('Words need the Claude app');return;}$1('#phoMore').value='';$1('#phoMore').blur();q.fx=1;q.busy=1;q.main=1;phoView(q);
  phoFix(q,w).catch(e=>{softErr('photo change',e);return null;}).then(r=>{q.fx=0;if(!r||q.stop)return;phoDone(q,{ok:1},r.ok?'Like this?':r.why==='rate_limited'?PH_FULL:'That did not work. Try again in a moment.');});};
 $1('#phoMore').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$1('#phoFixB').click();}});
 $1('#phoOk').onclick=()=>{const q=PHO.mk;if(!q||!q.o||!q.spec&&!q.busy)return;PHO.edit=null;PHO.pic=null;$1('#phoWords').value='';closeSheets();if(q.busy){q.put=1;q.want=1;q.fig=null;q.nw=1;phoBar();}else{const s=q.spec,o=q.o;phoDrop(q);phoKeep(o,s);}};
 return el;}
/* what the sheet shows while somebody is being made, and after */
function phoTell(w,fig){const el=phoEl(),b=el.querySelector('#phoMk .bx');if(typeof w==='string')el.querySelector('#phoSay').textContent=w;if(fig&&fig.width){try{el.querySelector('#phoFigI').src=fig.toDataURL('image/jpeg',.86);b.classList.remove('no');}catch(e){}}const q=PHO.mk,ok=!!(q&&(q.spec||q.busy));for(const i of ['#phoGo','#phoNow','#phoOk'])el.querySelector(i).disabled=!ok;el.querySelector('#phoFixB').disabled=!(q&&q.spec)||!!q.fx||!!q.busy&&!q.main;}
const PH_FULL='Claude is busy or your usage limit is used up. Try again a little later.';
/* somebody in the making is let go */
function phoDrop(q){if(PHO.mk===q)PHO.mk=null;if(PHO.job===q)PHO.job=null;phoStop(q);phoBar();setTimeout(phoTidy,300);}
/* the sheet as it belongs to q */
function phoView(q){const el=phoEl(),b=el.querySelector('#phoMk .bx'),th=el.querySelector('#phoTh'),pic=q.pic,o=q.edit&&q.o;el.classList.add('mk');el.classList.toggle('ed',!!q.edit);el.classList.toggle('wt',!!q.want);el.querySelector('#phoH').textContent=o?'🪞 How '+(murFirst(o.spec.name)||'they')+' looks':'📷 Somebody you know';
 if(q.vw!==pic){q.vw=pic;th.classList.toggle('on',!!pic);if(pic){th.style.backgroundImage=phoThumb(pic.cv,150);b.style.backgroundImage=phoFull(pic.cv,700);}else if(!q.edit)b.style.backgroundImage='';}
 if(!q.fig&&!(q.edit&&!q.spec))b.classList.add('no');const M=el.querySelector('#phoMk');M.classList.toggle('bz',!!q.busy);M.classList.toggle('own',!q.busy&&!!q.own&&!!AI.fn&&!!pic&&!/^(none|no_images|not_granted|sampling_disabled)/.test(q.why||''));
 el.querySelector('#phoHint').textContent=q.edit?'You can close this and go on playing.':'You can close this and go on playing. They arrive when they are finished.';el.querySelector('#phoEnd').textContent=q.busy?'Stop':'Start over';phoTell(q.say||'',q.nw?null:q.fig);if(q.nw&&q.spec&&phoOpen())phoPut(q);phoBar();}
/* how far it is: on the sheet, or beside "Find Job" while the sheet is closed. A tick when they are ready to be seen */
function phoBar(){const q=PHO.mk;let b=PHO.bar;if(!q){if(b)b.style.display='none';if(PHO.iv){clearInterval(PHO.iv);PHO.iv=0;}return;}if(!PHO.iv)PHO.iv=setInterval(()=>{try{phoBar();}catch(e){softErr('photo bar',e);}},400);
 const open=phoOpen();if(!open&&!q.busy&&q.t1&&NOW()-q.t1>12e5){phoDrop(q);return;}const x='scaleX('+(q.busy?Math.max(.02,phoP(q)):1).toFixed(3)+')';if(open){document.querySelector('#phoPb i').style.transform=x;if(b)b.style.display='none';return;}
 if(!b||!b.isConnected){b=PHO.bar=document.createElement('button');b.id='phoBar';b.type='button';b.className='glass';b.innerHTML='<em>📷</em><span><i></i></span>';b.addEventListener('pointerdown',e=>e.stopPropagation());b.addEventListener('click',e=>{e.stopPropagation();const q=PHO.mk;if(q)phoSheet(q.edit?q.o:null,q);});const h=CAM17.bar;if(!h)b.style.cssText='position:fixed;left:12px;top:150px;z-index:9';(h||document.body).appendChild(b);}
 const s=q.fail?'no':q.busy?'':'ok';if(b.dataset.s!==s){b.dataset.s=s;b.setAttribute('aria-label',s==='ok'?'Somebody from a photo is ready':s?'The photo did not work':'Somebody is being made from a photo');}const d=armed==='place'&&PHO.job===q?'none':'';if(b.style.display!==d)b.style.display=d;b.querySelector('i').style.transform=x;}
/* it has come to an end, one way or the other */
function phoDone(q,r,say){const ok=!!(r&&r.ok&&q.spec);q.busy=0;q.t1=NOW();phoLog(q);if(ok){q.say=say||(!q.own?'Like this?':q.why==='rate_limited'?'Claude is busy or your usage limit is used up, so this comes only from what the photo itself shows':/^(none|no_images|not_granted|sampling_disabled)/.test(q.why)?'Only the photo itself could be used':'No answer came back, so this comes only from what the photo itself shows');
   if(q.put){const o=q.o,s=q.spec;phoDrop(q);phoKeep(o,s);return;}const w=q.want;if(q.end)q.end(true);if(w)return;if(PHO.mk===q&&phoOpen()){phoView(q);sfx('ui');}else{q.fig=null;q.nw=1;}phoBar();return;}
 q.fail=r&&r.none?'I could not find a person in that picture. Try another one':/refused|rejected/.test(r&&r.why||'')?'That picture could not be used. Try another one':r&&r.why==='rate_limited'?PH_FULL:'That did not work. Try again in a moment';if(q.want&&!q.put){if(q.end)q.end(false);return;}if(PHO.mk===q&&phoOpen())phoBack(q);else phoBar();}
/* nothing came of it: back to where the picture is chosen, which is still there */
function phoBack(q){const el=phoEl(),b=el.querySelector('#phoMk .bx'),p=q.pic,m=q.fail;q.pic=null;phoDrop(q);PHO.edit=q.edit?q.o:null;PHO.pic=p;el.classList.remove('mk','wt');if(!q.edit)b.classList.add('no');phoShow();el.querySelector('#phoT').textContent=m;el.querySelector('#phoSay').textContent='';}
function phoThumb(cv,m){const s=Math.min(cv.width,cv.height),c=document.createElement('canvas');c.width=c.height=m;c.getContext('2d').drawImage(cv,(cv.width-s)/2,Math.max(0,(cv.height-s)*.3),s,s,0,0,m,m);return 'url('+c.toDataURL('image/jpeg',.8)+')';}
function phoFull(cv,m){const k=Math.min(1,m/Math.max(cv.width,cv.height)),c=document.createElement('canvas');c.width=Math.round(cv.width*k);c.height=Math.round(cv.height*k);c.getContext('2d').drawImage(cv,0,0,c.width,c.height);return 'url('+c.toDataURL('image/jpeg',.82)+')';}
function phoRun(q){const el=phoEl();PHO.mk=q;PHO.pic=null;q.busy=1;q.nw=0;q.say='';q.done=new Promise(r=>{q.end=r;});if(!q.edit)el.querySelector('#phoMk .bx').classList.add('no');el.querySelector('#phoMore').value='';phoView(q);try{aiYieldNow();}catch(e){}
 phoMake(q).catch(e=>{softErr('photo',e);return q.stop?null:q.spec?{ok:1}:{none:0};}).then(async r=>{if(r&&r.ok&&!q.stop)try{await phoTint(q);}catch(e){softErr('photo tint',e);}if(r&&!q.stop)phoDone(q,r);});}
function phoShow(){const el=phoEl(),p=PHO.pic,b=el.querySelector('#phoPic'),t=el.querySelector('#phoTile');t.classList.toggle('has',!!p);el.querySelector('#phoT').textContent=p?'Looking good. Tap to change it':PHO.edit?'Use a photo (if you like)':'Take or choose a photo';if(p){b.style.backgroundImage=phoThumb(p.cv,168);b.textContent='';}else{b.style.backgroundImage='';b.textContent='📷';}}
/* o: somebody whose look is to be changed; nobody: a new person. from: the one behind the little bar */
/* what every figure needs once is made while the sheet is open and a picture is being chosen: one thing after another, so that nothing stops */
const PH_WARM=[()=>phSetup(),()=>phHead('m'),()=>phHead('f'),()=>fcBase('m'),()=>fcBase('f'),()=>fzTex(),()=>wrBody('m',0),()=>wrBody('f',0)];
function phoWarm(){if(PHO.wm)return;PHO.wm=1;let i=0;const one=()=>{if(i>=PH_WARM.length)return;try{PH_WARM[i++]();}catch(e){softErr('photo prepare',e);}setTimeout(one,120);};setTimeout(one,700);}
function phoSheet(o,from){const el=phoEl();closeSheets();const q=PHO.mk;fcStart().then(fcRest0,()=>{});phoWarm();
 if(q&&(from||q.busy||!o&&!q.edit)){if(PHO.job===q&&!q.want)PHO.job=null;el.classList.add('open');sfx('ui');if(q.fail&&!q.busy)phoBack(q);else phoView(q);return;}   // somebody is still in the making, or waits to be seen
 if(q)phoDrop(q);PHO.edit=o||null;PHO.pic=null;PHO.w='';el.classList.toggle('ed',!!o);el.classList.remove('mk','wt');el.querySelector('#phoMk').classList.remove('bz');for(const c of el.querySelectorAll('#phoWho button'))c.classList.remove('on');el.querySelector('#phoH').textContent=o?'🪞 How '+(murFirst(o.spec.name)||'they')+' looks':'📷 Somebody you know';el.querySelector('#phoDo').textContent=o?'Change the look':'Make them';el.querySelector('#phoSay').textContent='';
 const w=el.querySelector('#phoWords'),b=el.querySelector('#phoMk .bx');w.value='';w.placeholder=o?'What should be different? Shorter hair, rounder face, a red shirt…':'What are they like? Funny, always hungry, loves football…';b.classList.add('no');b.style.backgroundImage='';el.querySelector('#phoTh').classList.remove('on');phoShow();el.classList.add('open');sfx('ui');
 const W=el.querySelector('#phoWho');W.classList.toggle('on',!o);phoCan();if(o)setTimeout(()=>{if(PHO.edit===o&&!PHO.mk){const f=phoFig(o.spec);if(f)phoTell('',f);}},60);}
const phoMay=o=>!!(o&&o.alive&&o.person&&o.human&&!o.hostile&&!isBaby(o)&&!o.spec.model&&!o.spec.incarnate&&!o.spec.visitor&&!(o.spec.parts&&o.spec.parts.length)&&!o.pp);
(()=>{try{const sh=document.querySelector('#createSheet .sheet'),ta=document.getElementById('createIn');if(!sh||!ta)return;const b=document.createElement('button');b.id='phoOpen';b.className='chip glass';b.textContent='📷 Somebody you know, from a photo';b.onclick=e=>{e.stopPropagation();phoSheet(null);};sh.insertBefore(b,ta.nextSibling);}catch(e){softErr('photo sheet',e);}})();
/* on their page: "Look" */
{const f=renderVillage;renderVillage=function(){const r=f.apply(this,arguments);try{if(VB_TAB==='people')for(const b of document.querySelectorAll('#vbook .vbCard [data-vact="show"]')){const c=b.parentNode;if(!c||c.querySelector('.phoB'))continue;const o=OBJ.list.find(q=>String(q.id)===b.dataset.id);if(!phoMay(o))continue;const n=document.createElement('button');n.className='chip glass phoB';n.textContent='🪞 Look';n.setAttribute('aria-label','Change how '+(o.spec.name||'they')+' looks');n.onclick=e=>{e.stopPropagation();const v=document.getElementById('vbook');if(v)v.classList.remove('open');phoSheet(o);};c.appendChild(n);}}catch(e){softErr('look button',e);}return r;};}
setTimeout(()=>{try{Object.assign(window.__JOB,{PHO,phWarp,phShape,phApply,phoSpec,phoAsk,phoColors,phoSheet,phoKeep,phoPick,phoTake,phoCan,phoMake,phoFix,phoFig,phoTidy,phoRun,phoSpots,phoLight,phoHalf,phoStop,PHF,phBack,phoMay,PH_HS,PH_CUT});}catch(e){}},0);
