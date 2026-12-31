/* ================= bodies: nobody stands in, walks through, or keeps marching against anybody or anything =================
   Steering (12-systems.js, 13e-places.js) decides where people and animals would like to go. This is the last word each frame, after everybody has moved:
   1. every walker has a real size: people a circle, long animals a capsule as long and wide as they are;
   2. where two of them would overlap, whoever is walking gives way and slides along; whoever sits, lies or works stays put;
   3. whoever gets nowhere for a moment stops walking (no marching on the spot), looks, and then goes round, or settles for where they are if they are nearly there. */
const BDY={L:[],big:[],n:0,f:0,head:null,next:null,used:[],off:false,stat:{slid:0,held:0,round:0,gave:0},vs:[]};
/* how big somebody is, measured once and again when they grow */
function bdySize(o){const g=o.g,k=(o.size?o.size.y:1)*1000+(g.scale.x||1);if(o.__bs&&o.__bs.k===k)return o.__bs;let r=.26,h=0,c=0;
 if(o.person||o.human){const y=o.size?o.size.y:1.75;r=clamp(.26*y/1.75,.15,.34);}
 else{const ry=g.rotation.y,rx=g.rotation.x,rz=g.rotation.z;g.rotation.set(0,0,0);g.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(g);g.rotation.set(rx,ry,rz);g.updateMatrixWorld(true);
  const p=g.position,w=Math.min((b.max.x-b.min.x)/2,3),l=Math.min((b.max.z-b.min.z)/2,4);if(isFinite(w+l)&&w>0){const w2=w*.72,l2=l*.86;if(l2>=w2){r=clamp(w2,.1,1.4);h=Math.max(0,l2-r);}else r=clamp((w2+l2)/2,.1,1.4);c=clamp((b.max.z+b.min.z)/2-p.z,-l,l);}else r=clamp((o.radius||.4)*.6,.1,1.2);}
 return o.__bs={k,r,h,c};}
function bdyIn(o){if(!o.alive||o.__sea||o.dying>0||o.held||o.air||o.oheld||o.oair||o.carried||o.downT||KS.riding===o||!o.g||o.g.visible===false)return false;
 if(o.person)return o.spec.role!=='baby'&&!o.__hid;if(!o.move||o.move==='none'||o.move==='fly'||o.move==='swim'||o.spec.edible||o.spec.visitorHold)return false;return !(OWNS.ride&&OWNS.ride.has(o.id));}
/* two who are meant to be close: hugging, fighting, carrying, one bed */
function bdyClose(a,b){if(a.__pair&&a.__pair===b.__pair)return true;if(OWNS.ride&&(OWNS.ride.has(a.id)||OWNS.ride.has(b.id)))return true;return (a.lifeAnim==='lie'&&b.lifeAnim==='lie')||(a.__hold===b||b.__hold===a);}
const BDYJ={job:1,g:null,id:-7,x:0,z:0};
// one of those who move this frame: where they are, how big, which way they face, how far they came
function bdyTake(o,L){const sc=o._c;if(!bdyIn(o)){o.__px=null;if(sc)sc.bd=null;return;}const p=o.g.position;if(!isFinite(p.x+p.z))return;const s=bdySize(o),b=o.__bd||(o.__bd={o});b.now=1;if(sc)sc.bd=b;b.p=p;b.r=s.r;b.h=s.h;const ry=o.g.rotation.y;b.fx=Math.sin(ry);b.fz=Math.cos(ry);b.c=s.c;
  b.fix=o.seated||o.lifeAnim==='lie'||(o.talking&&!o.moving);b.mv=o.moving?1:0;b.lie=o.lifeAnim==='lie';b.dx=o.__px==null?0:p.x-o.__px;b.dz=o.__px==null?0:p.z-o.__pz;if(b.dx*b.dx+b.dz*b.dz>1){b.dx=b.dz=0;}L.push(b);}
// which of the 2 m squares (512 each way, the middle one is 256) a place is in; whoever is further out than that counts as standing in the outermost
function bdySq(v){const i=Math.floor(v/2)+256;return i<0?0:i>511?511:i;}
function bdyFill(){const L=BDY.L,U=BDY.used,H=BDY.head||(BDY.head=new Int32Array(512*512).fill(-1));L.length=0;BDY.big.length=0;for(let i=0;i<U.length;i++)H[U[i]]=-1;U.length=0;
 // the stand-ins of 33-crowd.js that take no step this frame stand where they stood: their record is used as it is
 const R=crwRest();for(let i=0;i<R.length;i++){const c=R[i],b=c.bd;if(b&&c.on){b.dx=0;b.dz=0;b.now=0;L.push(b);}}
 const W=crwNow();for(let i=0;i<W.length;i++)bdyTake(W[i],L);
 if(KS.mode==='normal'&&!KS.riding&&!KS.swimming&&!CAVE.on&&!DRM.on&&K.anchor.parent===scene){const b=BDYJ;b.o=null;b.p=KS.pos;b.now=1;b.r=.27;b.h=0;b.c=0;b.fx=0;b.fz=1;b.fix=KS.base==='sit'||KS.base==='lie'||KS.sleeping||!!KS.seat;b.mv=KS.walking?1:0;b.lie=KS.base==='lie';b.dx=b.px==null?0:KS.pos.x-b.px;b.dz=b.px==null?0:KS.pos.z-b.pz;if(b.dx*b.dx+b.dz*b.dz>1)b.dx=b.dz=0;L.push(b);}else BDYJ.px=null;
 const n=L.length;if(!BDY.next||BDY.next.length<n)BDY.next=new Int32Array(Math.max(1024,n*2));const X=BDY.next;for(let i=0;i<n;i++){const b=L[i];b.i=i;b.hit=0;if(b.r+b.h>1.2)BDY.big.push(b);}
 for(let i=n-1;i>=0;i--){const b=L[i];if(b.r+b.h>1.2)continue;const k=bdySq(b.p.x)*512+bdySq(b.p.z);X[i]=H[k];if(H[k]<0)U.push(k);H[k]=i;}}   // (the last in the list first, so a square hands its bodies back in the order of the list)
/* how deep a and b are in each other; the way out for a in BDY.nx, nz */
function bdyDeep(a,b){const R=a.r+b.r+(BDY.ex||0);
 if(!a.h&&!b.h){const dx=a.p.x+a.fx*a.c-(b.p.x+b.fx*b.c),dz=a.p.z+a.fz*a.c-(b.p.z+b.fz*b.c),d2=dx*dx+dz*dz;if(d2>=R*R)return 0;const d=Math.sqrt(d2),pen=R-d;if(!(pen>0))return 0;if(d>1e-4){BDY.nx=dx/d;BDY.nz=dz/d;}else{const s=(a.i%2?1:-1);BDY.nx=b.fz*s;BDY.nz=-b.fx*s;}return pen;}   // two round ones, which is nearly always
 let best=0;const test=(ax,az,bx,bz)=>{const dx=ax-bx,dz=az-bz,d2=dx*dx+dz*dz;if(d2>=R*R)return;const d=Math.sqrt(d2),pen=R-d;if(pen>best){best=pen;if(d>1e-4){BDY.nx=dx/d;BDY.nz=dz/d;}else{const s=(a.i%2?1:-1);BDY.nx=b.fz*s;BDY.nz=-b.fx*s;}}};
 const cx=b.p.x+b.fx*b.c,cz=b.p.z+b.fz*b.c,ex=a.p.x+a.fx*a.c,ez=a.p.z+a.fz*a.c;
 const onB=(x,z)=>{if(!b.h){test(x,z,cx,cz);return;}const t=clamp((x-cx)*b.fx+(z-cz)*b.fz,-b.h,b.h);test(x,z,cx+b.fx*t,cz+b.fz*t);};
 onB(ex,ez);if(a.h){onB(ex+a.fx*a.h,ez+a.fz*a.h);onB(ex-a.fx*a.h,ez-a.fz*a.h);
  const t=clamp((cx-ex)*a.fx+(cz-ez)*a.fz,-a.h,a.h);test(ex+a.fx*t,ez+a.fz*t,cx,cz);if(b.h)for(const s of [-1,1]){const bx=cx+b.fx*b.h*s,bz=cz+b.fz*b.h*s,u=clamp((bx-ex)*a.fx+(bz-ez)*a.fz,-a.h,a.h);test(ex+a.fx*u,ez+a.fz*u,bx,bz);}}
 return best;}
function bdyPair(a,b,dt){const dx=a.p.x-b.p.x,dz=a.p.z-b.p.z,m=a.r+a.h+b.r+b.h+Math.abs(a.c)+Math.abs(b.c),d2=dx*dx+dz*dz;if(d2>(m+.3)*(m+.3)||Math.abs(a.p.y-b.p.y)>1.6||floorsApart(a.o,b.o))return;if(a.fix&&b.fix)return;
 // two who are standing about keep a little room between them: with a skirt, a pack or somebody crouching, half a metre apart is inside each other. Walkers still pass as close as before
 let ex=0;if(!a.mv&&!b.mv&&!a.fix&&!b.fix&&!a.h&&!b.h){const A=a.o,B=b.o;if(A&&B&&A.person&&B.person&&!A.__ev&&!B.__ev&&!A.__rise&&!B.__rise)ex=(a.r+b.r)*.5;}
 if(!ex&&d2>m*m)return;if(a.o&&b.o&&bdyClose(a.o,b.o))return;
 if((a.job&&b.o&&b.o===KS.fight)||(b.job&&a.o&&a.o===KS.fight))return;BDY.ex=ex;const pen=bdyDeep(a,b);BDY.ex=0;if(pen<=.004)return;const nx=BDY.nx,nz=BDY.nz,sp=ex&&pen<=ex?.3:1.1;
 // whoever walked into the other gives way; two walkers share it; whoever stands about steps aside only when nobody walks
 let wa=a.fix?0:a.mv?1:.12,wb=b.fix?0:b.mv?1:.12;if(a.job&&!a.mv)wa*=.3;if(b.job&&!b.mv)wb*=.3;const am=-(a.dx*nx+a.dz*nz),bm=b.dx*nx+b.dz*nz;if(a.mv&&b.mv){wa=.15+Math.max(0,am)*40;wb=.15+Math.max(0,bm)*40;}
 if(a.h>.3&&!b.h)wa*=.55;if(b.h>.3&&!a.h)wb*=.55;const w=wa+wb;if(w<=0)return;
 const pa=Math.min(pen*wa/w,Math.sqrt(a.dx*a.dx+a.dz*a.dz)+sp*dt),pb=Math.min(pen*wb/w,Math.sqrt(b.dx*b.dx+b.dz*b.dz)+sp*dt);a.p.x+=nx*pa;a.p.z+=nz*pa;b.p.x-=nx*pb;b.p.z-=nz*pb;
 if(a.mv&&am>0){a.hit=1;a.by=b;}if(b.mv&&bm>0){b.hit=1;b.by=a;}}
/* things: the same list everyone steers by, but nobody gets deeper into a thing than the spot they are heading for, and long animals are kept out at both ends */
function bdyThings(b){const o=b.o;if(!o||b.fix)return;if(o.person)return;const p=b.p,x0=p.x,z0=p.z;if(!b.h&&b.r<.3)return;const L=solidObstacles();
 for(let e=-1;e<=1;e+=b.h>.15?1:3){const v=BDY.v||(BDY.v={x:0,z:0});const ox=b.h>.15?b.fx*(b.c+b.h*e):0,oz=b.h>.15?b.fz*(b.c+b.h*e):0;v.x=p.x+ox;v.z=p.z+oz;const r=Math.min(b.r,.6);
  for(const c of colNear(L,v.x,v.z)){if(c.f||c.o&&(c.o===o))continue;const dx=v.x-c.x,dz=v.z-c.z,d=Math.hypot(dx,dz),m=c.r+r;if(d>=m||d<1e-4)continue;v.x+=dx/d*(m-d);v.z+=dz/d*(m-d);b.wall=1;}
  if(solPush(v,Math.min(b.r,.9),o.target&&o.target.x,o.target&&o.target.z))b.wall=1;
  if(BLD.list.length&&!bldAt(p.x,p.z,-.2))try{bldPush(v,Math.min(.3,r));}catch(err){}
  p.x=v.x-ox;p.z=v.z-oz;}
 const mx=p.x-x0,mz=p.z-z0,l=Math.hypot(mx,mz),lim=Math.hypot(b.dx,b.dz)+.05;if(l>lim){p.x=x0+mx/l*lim;p.z=z0+mz/l*lim;}if(l>.002&&b.mv)b.hit=Math.max(b.hit,1);}
/* (the first round looks for whoever is near enough to touch and writes them down; the second only goes through what was written down. Nobody gets more than a few centimetres nearer in between) */
function bdyNigh(a,b){const dx=a.p.x-b.p.x,dz=a.p.z-b.p.z,m=a.r+a.h+b.r+b.h+Math.abs(a.c)+Math.abs(b.c)+.5;return dx*dx+dz*dz<m*m;}
function bdyBig(b,L,Q,dt){for(let i=0;i<L.length;i++){const q=L[i];if(q===b||(q.r+q.h>1.2&&q.i<b.i)||!bdyNigh(b,q))continue;Q.push(b,q);bdyPair(b,q,dt);}}
function bdyNear(b,L,Q,dt){const H=BDY.head,X=BDY.next,cx=bdySq(b.p.x),cz=bdySq(b.p.z);
 for(let i=-1;i<=1;i++){const x=cx+i;if(x<0||x>511)continue;for(let j=-1;j<=1;j++){const z=cz+j;if(z<0||z>511)continue;
  for(let k=H[x*512+z];k>=0;k=X[k]){const c=L[k];if(c!==b&&(!c.now||c.i>b.i)&&bdyNigh(b,c)){Q.push(b,c);bdyPair(b,c,dt);}}}}}
function bdyAfter(b,dt){bdyThings(b);const o=b.o;if(o){if(o.move!=='none'&&(b.hit||b.h)){bchFix(b.p,!b.o);}bdyStuck(b,o,dt);o.__px=b.p.x;o.__pz=b.p.z;}else{b.px=b.p.x;b.pz=b.p.z;}}
/* (a call for each body, not one loop for all of them: see obStep in 04-world.js) */
function bdySolve(dt){if(BDY.off||!OBJ.list.length)return;BDY.f++;bdyFill();const L=BDY.L,Q=BDY.pq||(BDY.pq=[]),G=BDY.big;BDY.n=L.length;Q.length=0;
 for(let i=0;i<G.length;i++)bdyBig(G[i],L,Q,dt);
 for(let i=0;i<L.length;i++){const b=L[i];if(!b.now||b.r+b.h>1.2)continue;bdyNear(b,L,Q,dt);}
 for(let i=0;i<Q.length;i+=2)bdyPair(Q[i],Q[i+1],dt);
 for(let i=0;i<L.length;i++){const b=L[i];if(b.now)bdyAfter(b,dt);}}
/* walking, and getting nowhere? then stop, and think again */
function bdyStuck(b,o,dt){if(o._slow&&o._ld>0)return;if(!o.moving||!o.target||o.hostile||o.__ev&&o.__ev.crowd){o.__go=1;return;}const want=(o.curSpeed||0)*dt;if(want<.0015){return;}
 const gone=o.__px==null?want:Math.hypot(b.p.x-o.__px,b.p.z-o.__pz);o.__go=(o.__go==null?1:o.__go)+(Math.min(1.2,gone/want)-(o.__go==null?1:o.__go))*Math.min(1,dt*4);if(o.__go>.3)return;
 BDY.stat.held++;o.__go=.75;o._v=0;const p=b.p,t=o.target,left=Math.hypot(t.x-p.x,t.z-p.z),q=b.by;o.__tries=(T-(o.__tryT||-99)<7?(o.__tries||0):0)+1;o.__tryT=T;
 const near=o.person?1.5:.8+b.r+b.h;if(left<near||(o.__tries>=5&&left<4)||o.__tries>=8){BDY.stat.gave++;o.target=null;o.moving=false;o.__tries=0;if(!o.person)o.t=Rn(2,5);return;}   // near enough: this will do
 if(!(b.hit&&q)||o.__tries>2){const w=pthFor(o,t.x,t.z);if(w>0)return;if(!w){o.__wait=T+.15;o.__tries--;return;}}
 if(b.hit&&q){// somebody is in the way: wait a moment for one who is walking, go round one who is not. Everyone passes on the same side
  const waits=q.mv&&o.__tries<2;o.__wait=T+(waits?Rn(.35,.9):.15);if(!waits)bdyRound(o,p,t,q.p.x,q.p.z,q.r+q.h+b.r+.45);}
 else{o.__wait=T+.2;let c=null,cd=1e9;for(const s of colNear(solidObstacles(),p.x,p.z)){if(s.f)continue;const d=Math.hypot(s.x-p.x,s.z-p.z)-s.r;if(d<cd&&d<1.4){cd=d;c=s;}}if(c)bdyRound(o,p,t,c.x,c.z,c.r+b.r+.5);else if(o.person){const s=o.__tries%2?1:-1;const dx=t.x-p.x,dz=t.z-p.z,l=Math.hypot(dx,dz)||1;bdyVia(o,p.x-dz/l*1.4*s-dx/l*.4,p.z+dx/l*1.4*s-dz/l*.4,2.2);}}
}
function bdyVia(o,x,z,sec){BDY.stat.round++;if(o.person){const N=o.__nav||(o.__nav={t:T,x:0,z:0,wp:null,until:0,n:0});N.wp={x,z};N.until=T+sec;N.t=T;}else o.__via={x,z,t:T+sec};}
function bdyRound(o,p,t,cx,cz,R){const a0=Math.atan2(p.x-cx,p.z-cz),at=Math.atan2(t.x-cx,t.z-cz),df=wrapA(at-a0);let s=Math.abs(df)>2.6?-1:Math.sign(df)||-1;if(o.__tries%3===2)s=-s;   // head on: keep to the right; otherwise the shorter way
 for(const k of [s,-s]){const a=a0+k*1.15,x=cx+Math.sin(a)*R,z=cz+Math.cos(a)*R;if((Math.hypot(x,z)>WR-.5&&!bchIn(x,z,.25))||plcWet(x,z,.2))continue;let bad=solShut(x,z,.24);if(!bad)for(const c of colNear(solidObstacles(),x,z))if(!c.f&&(c.x-x)**2+(c.z-z)**2<(c.r+.2)**2){bad=true;break;}if(!bad){bdyVia(o,x,z,2.6);return;}}}
{const _uo=updObjects;updObjects=function(dt){const r=_uo.apply(this,arguments);try{bdySolve(Math.min(dt,.1));}catch(e){if(!BDY.bad){BDY.bad=1;softErr('bodies',e);}}return r;};}
/* standing and looking for a moment instead of pushing: the legs stop too */
{const _nw=npcWalk;npcWalk=function(o,p,d,dist,dt){if(o.__wait>T){o._v=0;const dy=wrapA(Math.atan2(d.x,d.z)-o.g.rotation.y);o.g.rotation.y+=dy*Math.min(1,dt*2.5);o._bt=T;return 0;}return _nw.apply(this,arguments);};}
setTimeout(()=>{try{Object.assign(window.__JOB,{BDY,bdySolve,bdySize});}catch(e){}},0);
