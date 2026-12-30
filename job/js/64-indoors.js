/* ---------- indoors, people walk round the furniture ----------
   Every kind of building knows where its tables, beds, counters and shelves stand (bldMake notes it down from the first one of a kind). From that comes a little floor plan of 25 cm squares, and for each place somebody
   wants to go to, the way there from everywhere in the room, worked out once and kept. A square with furniture on it can be crossed, but only when there is no other way: nobody is ever walled in. */
const IND={S:.25,MAX:140};
function indMap(K){if(K.__ind!==undefined)return K.__ind;const F=K.furn;if(!F||!F.length||K.open)return K.__ind=null;
 const S=IND.S,hw=K.w/2,hd=K.d/2,w=Math.max(1,Math.round(K.w/S)),d=Math.max(1,Math.round(K.d/S)),n=w*d,b=new Uint8Array(n),sx=K.w/w,sz=K.d/d,dx=K.doorX||0,dw=(K.doorW||1.5)/2;let any=0;
 for(const f of F){const m=.13,q=.27;for(let j=Math.max(0,Math.floor((f[2]-q+hd)/sz));j<d&&-hd+j*sz<f[3]+q;j++)for(let i=Math.max(0,Math.floor((f[0]-q+hw)/sx));i<w&&-hw+i*sx<f[1]+q;i++){const x=-hw+(i+.5)*sx,z=-hd+(j+.5)*sz,ox=Math.max(f[0]-x,x-f[1]),oz=Math.max(f[2]-z,z-f[3]),o=Math.max(ox,oz);if(o>=q)continue;const c=j*w+i,v=o<m?2:1;if(v>b[c]){b[c]=v;if(v===2)any++;}}}
 if(!K.nofront)for(let j=0;j<d;j++)for(let i=0;i<w;i++){const x=-hw+(i+.5)*sx,z=-hd+(j+.5)*sz;if(z>hd-.6&&Math.abs(x-dx)<dw-.1)b[j*w+i]=0;}   // (the doorway is always open)
 return K.__ind=any?{w,d,n,b,sx,sz,hw,hd,f:new Map()}:null;}
const indCell=(M,x,z)=>clamp(Math.floor((z+M.hd)/M.sz),0,M.d-1)*M.w+clamp(Math.floor((x+M.hw)/M.sx),0,M.w-1);
/* for every square, the next one on the way to square g */
function indField(M,g){let P=M.f.get(g);if(P)return P;if(M.f.size>=IND.MAX)M.f.clear();const {w,d,n,b}=M,D=new Int32Array(n).fill(1e9);P=new Int16Array(n).fill(-1);const Q=[[g]];D[g]=0;P[g]=g;
 for(let c=0;c<Q.length;c++){const L=Q[c];if(!L)continue;for(let q=0;q<L.length;q++){const a=L[q];if(D[a]!==c)continue;const ax=a%w,az=(a/w)|0;
   for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){if(!i&&!j)continue;const x=ax+i,z=az+j;if(x<0||z<0||x>=w||z>=d)continue;const e=z*w+x,k=b[a]===2?14:b[a]?1.5:1;let v=c+Math.round((i&&j?14:10)*k);if(i&&j&&(b[az*w+x]===2||b[z*w+ax]===2))v+=60;if(v<D[e]){D[e]=v;P[e]=a;(Q[v]||(Q[v]=[])).push(e);}}}Q[c]=null;}
 M.f.set(g,P);return P;}
/* is the straight line free? What stands right beside the start (the chair just left) or the end (the chair to sit on) does not count */
function indClear(M,ax,az,bx,bz,end){const L=Math.hypot(bx-ax,bz-az),n=Math.ceil(L/.12);for(let i=1;i<n;i++){const s=i/n*L;if(s<.4||(end&&L-s<.5))continue;if(M.b[indCell(M,ax+(bx-ax)*i/n,az+(bz-az)*i/n)]===2)return false;}return true;}
/* a point to walk toward first, or null when the straight line will do */
function indWay(B,px,pz,tx,tz,o){if(IND.off||B.k==='tower')return null;const M=indMap(B.K);if(!M)return null;const C=o&&o.__iw;if(C&&C.b===B.id&&T<C.t&&C.x===tx&&C.z===tz)return C.w;
 const [ax,az]=bldLocal(B,px,pz),[bx,bz]=bldLocal(B,tx,tz);let r=null;
 if(!indClear(M,ax,az,bx,bz,true)){const g=indCell(M,bx,bz),P=indField(M,g);let c=indCell(M,ax,az),best=-1,last=c;for(let i=0;i<40&&c!==g;i++){c=P[c];if(c<0)break;if(i<3)last=c;const x=-M.hw+(c%M.w+.5)*M.sx,z=-M.hd+(((c/M.w)|0)+.5)*M.sz;if(Math.hypot(x-ax,z-az)<(o?.42:.62))continue;if(!indClear(M,ax,az,x,z,false))break;best=c;}
  if(best<0)best=last;if(best!==g)r=bldWorld(B,-M.hw+(best%M.w+.5)*M.sx,-M.hd+(((best/M.w)|0)+.5)*M.sz);}
 if(o)o.__iw={b:B.id,x:tx,z:tz,t:T+.2,w:r};return r;}
/* the same for somebody who follows a planned way (20-homes.js), which knows about walls and doors but not about tables: to the next point of it, or first to the door when that point is outside */
function indVia(o,p,w){if(IND.off||!BLD.list.length||!o.person)return null;const B=bldAt(p.x,p.z,0);if(!B||bldBare(B)||B.K.open||!B.K.furn)return null;const [x,z]=bldLocal(B,w.x,w.z);if(Math.abs(x)<B.hw&&Math.abs(z)<B.hd)return indWay(B,p.x,p.z,w.x,w.z,o);
 if(B.K.nofront)return null;const q=bldWorld(B,B.K.doorX||0,B.hd-.3);return indWay(B,p.x,p.z,q.x,q.z,o);}
