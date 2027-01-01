/* ================= up close to a tower =================
   The free view is tied to a spot on the ground, and coming closer meant coming closer to that spot. On a meadow that is where one is looking. Whoever aimed at the middle of a tower, though, had the ground a long way behind
   it in the middle of the picture, and flew straight through the house and out at the back. So now two fingers on a tower take hold of the tower: the view comes to the very storey they are on, or to the next one where
   somebody is at home, and to whoever stands there nearest to the fingers. One finger then slides up and down the house and sideways along it. Further away, or beside it, the view is back on the land. ================= */
/* who is at home on a storey (0: down in the hall) */
function hrFolk(B,f){const L=[];if(f){for(const o of HR.up){const s=o.__rise;if(s&&s.id===B.id&&s.f===f&&o.alive&&!o.held)L.push(o);}}else for(const o of pplNow()){if(!o.alive||o.held||o.__rise)continue;const p=o.g.position;if((p.x-B.x)**2+(p.z-B.z)**2<81&&bldInside(B,p.x,p.z,0))L.push(o);}return L;}
const hrMid=(B,f)=>B.y+(f?hrFy(f):0)+1;
/* how much there is of somebody to see: a baby in its crib or whoever lies under a blanket is soon overlooked */
const hrSight=o=>isBaby(o)?.15:o.life&&o.life.act==='sleep'&&o.life.stage==='do'?.55:1;
/* the storey to go to: the one the fingers are on, or the nearest where there is more to see */
function hrGoodLev(B,f){let b=f,bc=1e9;for(let g=0;g<=HR.NF;g++){let n=0;for(const o of hrFolk(B,g))n+=hrSight(o);const c=Math.abs(g-f)*.7+(n>.5?0:5)-.5*Math.min(5,n);if(c<bc){bc=c;b=g;}}return b;}
/* two fingers (or the wheel) at this spot of the screen. Nothing moves yet: the spot the view is tied to slides along the line of sight until it is as far away as what the fingers are on */
function hrGrab(px,py){HR.pin=null;if(!HR.list.length||!freeActive()||QB.k||CARRY.on||HR.look&&HR.look.o.__rise)return false;
 setNDC(px,py);const c=camera.position,V=HR_CUT.e.copy(ray.ray.direction),t=controls.target,E0=HR.eye;let B=null,q=null,n=280;
 for(const A of HR.list){if(!A.g)continue;const k=hrBox(A,c,V,A.__cw?.5:.2);if(k&&Math.max(0,k[0])<n){n=Math.max(0,k[0]);q=k;B=A;}}
 if(!B)return false;
 const P=new THREE.Vector3();let f=0,o=null;
 const h=hitObj(px,py);if(h&&!h.__rise&&h.g&&!bldInside(B,h.g.position.x,h.g.position.z,0)&&h.g.position.distanceTo(c)<n+1)o=h;                                                                                    // somebody (or something) out before the house: it is them one wants to see
 if(o){P.copy(o.g.position);P.y+=Math.min(1,(o.size?o.size.y:1.7)*.6);B=null;}
 else{const on=E0&&E0.id===B.id&&B.__lv>=0,az=Math.atan2(c.x-t.x,c.z-t.z),fx=-Math.sin(az),fz=-Math.cos(az),rx=-fz,rz=fx,vf=Math.max(.05,V.x*fx+V.z*fz),vr=V.x*rx+V.z*rz,U=s=>{P.copy(c).addScaledVector(V,s);};      // (f: away from the eye, r: to its right)
  let lim=1e9;if(on){f=B.__lv;const s=V.y<-.05?(hrMid(B,f)-.3-c.y)/V.y:n;U(clamp(s,n,q[1]));lim=1.3;}else{U(n+Math.min(3,(q[1]-n)/2));f=hrGoodLev(B,hrLevAt(B,P.y));}
  const w0=(P.x-c.x)*fx+(P.z-c.z)*fz;let best=null,bc=1e9,far=null,fc=1e9;
  if(on&&!hrFolk(B,f).some(p=>hrSight(p)>.5))f=hrGoodLev(B,f);                                                                                                                         // (everybody has left this floor meanwhile: on to the nearest one with somebody in)
  for(const p of hrFolk(B,f)){const a=(p.g.position.x-c.x)*fx+(p.g.position.z-c.z)*fz,lat=Math.abs((p.g.position.x-c.x)*rx+(p.g.position.z-c.z)*rz-vr*a/vf),k=lat+Math.max(0,a-w0)*(on?.6:.3)+(hrSees(B,p.g.position.x,p.g.position.z,az)?0:3)+(1-hrSight(p))*4;
   if(k<fc){fc=k;far=p;}if(lat<lim&&(!on||Math.abs(a-w0)<2)&&k<bc){bc=k;best=p;}}
  if(!best)best=far;const y=hrMid(B,f);                                                                                                                                                // (nobody under the fingers: then to whoever is nearest. An empty corner of a room is not what one comes closer for)
  if(best){P.x=best.g.position.x;P.z=best.g.position.z;}P.y=y;}
 const F=HR_CUT.d.copy(t).sub(c).normalize(),d=(P.x-c.x)*F.x+(P.y-c.y)*F.y+(P.z-c.z)*F.z;if(!(d>1))return false;
 t.copy(c).addScaledVector(F,d);controls.r=controls.rE=d;controls.az=Math.atan2(-F.x,-F.z);controls.el=Math.asin(clamp(-F.y,-1,1));controls.azV=controls.elV=0;
 HR.sink=0;HR.pin=P;HR.eye={id:B?B.id:0,f,x:t.x,y:t.y,z:t.z,lx:t.x,ly:t.y,lz:t.z,vy:0,hold:RT+.5};return true;}
{const f=camPin;camPin=function(x,y){const r=f.apply(this,arguments);try{hrGrab(x,y);}catch(e){HR.pin=HR.eye=null;softErr('hold of a tower',e);}return r;};}
/* closer, or further away: what the fingers are on stays under them, and by and by comes to the middle of the picture on the way in */
{const f=camZoom;camZoom=function(k){const P=HR.pin,E=HR.eye;if(!P||!E)return f.apply(this,arguments);const r=clamp(controls.r*k,2.4,300);k=r/controls.r;controls.r=r;if(k<1)k=Math.pow(k,1.8);E.x=P.x+(E.x-P.x)*k;E.y=P.y+(E.y-P.y)*k;E.z=P.z+(E.z-P.z)*k;E.hold=RT+.5;};}
/* up or down the house by so much. Once past the head of whoever stands there the next storey counts, always the way the finger goes, and that is where the view comes to rest */
function hrStep(B,E,v){E.y=clamp(E.y+v,B.y+1,hrMid(B,HR.NF)+1.5);E.w=clamp((E.w||0)+v,-.3,.3);const u=E.y-hrMid(B,E.f),m=E.f?.9:1.2;
 if(Math.abs(u)>3.2)E.f=hrLevAt(B,E.y);else if(u>m&&E.w>=.3&&E.f<HR.NF)E.f++;else if(u<-m&&E.w<=-.3&&E.f>0)E.f--;}
/* a swipe carries the view on up or down the house. It does not come to rest on a storey where nobody is in, but on the next one where somebody is, and goes along to them if they are not in the picture */
function hrRest(B,E,v){const home=g=>hrFolk(B,g).filter(o=>hrSight(o)>.5),s=v>0?1:-1;let L=home(E.f);for(const d of [s,2*s,-s,3*s,-2*s]){if(L.length)break;const g=E.f+d;if(g<0||g>HR.NF)continue;const M=home(g);if(M.length){E.f=g;L=M;}}
 const az=controls.az;let q=null,bc=1e9;for(const o of L){const p=o.g.position,a=Math.hypot(p.x-E.x,p.z-E.z)+(hrSees(B,p.x,p.z,az)?0:3);if(a<bc){bc=a;q=p;}}if(q&&bc>1.6){E.x=q.x;E.z=q.z;E.k=1.5;}}
/* walking up to a tower over the land, with one finger: the way does not go through the house and out at the back, it goes on up the wall. The view climbs to the first storey where somebody is at home, and to them */
function hrClimb(){if(HR.eye||HR.look||!HR.list.length||QB.k||CARRY.on||armed)return;const t=controls.target,p=FREECAM.pv;
 for(const B of HR.list){if(!B.g||B.stage<5)continue;const l=bldLocal(B,t.x,t.z);if(Math.abs(l[0])>B.hw||Math.abs(l[1])>B.hd)continue;
  if(p.x*(B.x-t.x)+p.z*(B.z-t.z)<=0||hrDist(B,camera.position)>HR_CUT.open||hrOnWho(t))return;
  const f=hrGoodLev(B,1),az=controls.az;let q=t,bc=1e9;for(const o of hrFolk(B,f)){const a=o.g.position,k=Math.hypot(a.x-t.x,a.z-t.z)+(hrSees(B,a.x,a.z,az)?0:4)+(1-hrSight(o))*4;if(k<bc){bc=k;q=a;}}
  HR.sink=0;HR.pin=null;HR.eye={id:B.id,f,x:q.x,y:hrMid(B,f),z:q.z,lx:t.x,ly:t.y,lz:t.z,vy:0,hold:RT+.5,k:2};p.x=p.z=0;return;}}
/* one finger: up and down the house, and along it. Seen from high above it slides over the floor instead, and from the lowest storey it goes on over the ground */
{const f=freePan;freePan=function(px,py,dx,dy,now){let E=HR.eye;const st=HR.look&&HR.look.o.__rise,t=controls.target;if(!E&&st&&st.f){E=HR.eye={id:st.id,f:st.f,x:t.x,y:t.y,z:t.z,lx:t.x,ly:t.y,lz:t.z,vy:0,hold:0};HR.look=null;}
  const B=E&&E.id?BLD.byId.get(E.id):null;if(!B){const r=f.apply(this,arguments);if(!E)try{hrClimb();}catch(e){softErr('up a tower',e);}return r;}
  const s=2*(controls.rE||controls.r)*Math.tan(camera.fov*Math.PI/360)/innerHeight,el=controls.el,az=controls.az,w=smooth(.8,1.05,el),lo=B.y+1,hi=hrMid(B,HR.NF)+1.5;let v=dy*Math.max(s,.0075)*(1-w)/Math.max(.5,Math.cos(el)),g=w;   // (close up a storey is never more than a hand's breadth of the screen away)
 
  if(v<0&&E.y+v<lo){g=Math.max(g,(E.y+v-lo)/v);v=Math.min(0,lo-E.y);}else if(E.y+v>hi)v=Math.max(0,hi-E.y);
  const a=clamp(dy*s*g/Math.max(.25,Math.sin(el)),-3,3),mx=-Math.cos(az)*dx*s-Math.sin(az)*a,mz=Math.sin(az)*dx*s-Math.cos(az)*a;
  t.x+=mx;t.y+=v;t.z+=mz;freeClamp();E.x+=mx;E.z+=mz;hrStep(B,E,v);E.lx=t.x;E.ly=t.y;E.lz=t.z;HR.pin=null;
  const q=clamp(now-(FREECAM.lt||now-16),6,60),p=FREECAM.pv;FREECAM.lt=now;p.x=p.x*.35+mx/q*650;p.z=p.z*.35+mz/q*650;p.y=now;E.vy=E.vy*.35+v/q*650;};}
{const f=freeRelease;freeRelease=function(){const E=HR.eye;if(E&&performance.now()-(FREECAM.pv.y||0)>90)E.vy=0;return f.apply(this,arguments);};}
/* a swipe that begins on somebody up there is still a swipe along the house: nobody is thrown out of their home by looking round it. A finger that rests on them picks them up as ever */
{const f=hitPerson;hitPerson=function(){const o=f.apply(this,arguments);HPX.o=o;return o;};}
{const f=hitSure;hitSure=function(){return !(HR.eye&&HPX.o&&HPX.o.__rise)&&f.apply(this,arguments);};}
/* lifted out of a flat: for as long as the finger points at that floor they hang over it, and let go of there they are back in it. Past its edge it is the meadow down below that counts, as anywhere else */
{const f=startNpcHold0;startNpcHold0=function(o){const s=o&&o.__rise,id=s&&s.id,n=s&&s.f,t=controls.target,k=HR.look;if(n&&!HR.eye&&k&&k.o===o){HR.eye={id,f:n,x:t.x,y:t.y,z:t.z,lx:t.x,ly:t.y,lz:t.z,vy:0,hold:0};HR.look=null;}
  const r=f.apply(this,arguments);HR.held=n&&NH.o===o?{o,id,f:n,on:0}:null;return r;};}
{const f=moveNpcHold;moveNpcHold=function(px,py){const H=HR.held,o=NH.o,B=H&&o&&H.o===o&&o.alive?BLD.byId.get(H.id):null;if(B&&B.g){setNDC(px,py);const d=ray.ray.direction,c=ray.ray.origin,y=B.y+hrFy(H.f),q=(y+.9-c.y)/d.y;
   if(d.y<-.02&&q>0){const x=c.x+d.x*q,z=c.z+d.z*q,l=bldLocal(B,x,z);if(Math.abs(l[0])<B.hw+.3&&Math.abs(l[1])<B.hd+.3){npcFinger(px,py);const g=carryOffset(px,py,{x,z},NH.grab.x,NH.grab.z),m=bldLocal(B,g[0],g[1]),lx=clamp(m[0],.45-B.hw,B.hw-.45);let lz=clamp(m[1],.45-B.hd,B.hd-.45);
     if(Math.abs(lx)<HR.LW+.3)lz=Math.min(lz,HR.ZL-.35);const w=bldWorld(B,lx,lz);H.on=1;CARRY.far=false;CARRY.goal.set(w.x,y+npcNeckH(o)+.4,w.z);CARRY.hasGoal=true;pushHist(NH.hist,CARRY.goal);return;}}H.on=0;}
  return f.apply(this,arguments);};}
{const f=carryRing;carryRing=function(){const r=f.apply(this,arguments),H=HR.held,m=CARRY.ring;if(H&&H.on&&m&&m.visible&&NH.o===H.o){const B=BLD.byId.get(H.id);if(B){m.position.y=B.y+hrFy(H.f)+.05;m.rotation.set(-Math.PI/2,0,0);}}return r;};}
/* back on the land: the spot slides on along the line of sight to where that meets the ground, which changes nothing of the picture. Where it meets none that one could stand on, the view sinks down by and by */
function hrLet(){const t=controls.target,c=camera.position,F=HR_CUT.d.copy(t).sub(c).normalize(),lim=Math.max(WR+4,Math.hypot(KS.pos.x,KS.pos.z)+10)-.5;HR.eye=HR.pin=null;let d=t.distanceTo(c);const d0=d;
 if(F.y<-.02)for(let i=0;i<5;i++)d=clamp((gY(c.x+F.x*d,c.z+F.z*d)+1-c.y)/F.y,1,290);
 for(let i=0;i<40&&d>d0&&Math.hypot(c.x+F.x*d,c.z+F.z*d)>lim;i++)d=Math.max(d0,d*.97);
 t.copy(c).addScaledVector(F,d);controls.r=controls.rE=Math.max(2.4,d);const s=t.y-gY(t.x,t.z)-1;HR.sink=s>.3?s:0;HR.sx=t.x;HR.sz=t.z;}
{const f=freeTick;freeTick=function(dt){const E=HR.eye,t=controls.target;
  if(!E){const s=HR.sink;if(!s)return f.apply(this,arguments);const r=f.apply(this,arguments);if(!r||CAM17.go||HR.look||Math.hypot(t.x-HR.sx,t.z-HR.sz)>30){HR.sink=0;return r;}
   HR.sink=s*Math.exp(-dt*.4-Math.hypot(t.x-HR.sx,t.z-HR.sz)*.04);if(HR.sink<.05)HR.sink=0;HR.sx=t.x;HR.sz=t.z;t.y=gY(t.x,t.z)+1+HR.sink;return r;}
  if(E.id&&(CARRY.on||NH.o)){E.x+=t.x-E.lx;E.z+=t.z-E.lz;E.lx=t.x;E.lz=t.z;t.y=E.ly;E.vy=0;E.hold=RT+.3;}                                                      // (somebody hangs from the finger: the view waits, or goes along with it at the same height)
  const x=t.x,y=t.y,z=t.z,moved=Math.abs(x-E.lx)+Math.abs(y-E.ly)+Math.abs(z-E.lz)>.05,r=f.apply(this,arguments),B=E.id?BLD.byId.get(E.id):null;
  if(!r||moved||CAM17.go||HR.look||CARRY.on&&!E.id||E.id&&(!B||!B.g||B.stage<5)){HR.eye=HR.pin=null;return r;}                                                 // (the view was taken somewhere else)
  E.x+=t.x-x;E.z+=t.z-z;const free=!ptrs.size&&RT>E.hold;
  if(B&&free){if(E.vy){const v=E.vy;hrStep(B,E,v*dt);E.vy*=Math.pow(.04,dt);if(Math.abs(E.vy)<.4){E.vy=0;hrRest(B,E,v);}}
   else if(B.__lv>=0)E.y+=(hrMid(B,E.f)-E.y)*Math.min(1,dt*2.5);}                                                                                              // (and comes to rest on a storey)
  const k=Math.min(1,dt*(E.k=Math.min(9,(E.k||9)+dt*5)));t.x=x+(E.x-x)*k;t.y=y+(E.y-y)*k;t.z=z+(E.z-z)*k;E.lx=t.x;E.ly=t.y;E.lz=t.z;
  if(free){if(!B)hrLet();else{const l=bldLocal(B,t.x,t.z);if(hrDist(B,camera.position)>HR_CUT.open*1.6||Math.abs(l[0])>B.hw+1.5||Math.abs(l[1])>B.hd+1.5)hrLet();}}
  return r;};}

/* ---------- the first look ----------
   When the game opens, the eye rests on Job, and it always did so from one and the same side. With a house on that side, or close behind him, the first thing to be seen was a wall.
   It still is that side, unless another one shows a good deal more; and from the moment of going in the view belongs to the player, as before */
const FLK={a0:0,a:0,bad0:0,bad:0,n:0};
/* how bad a look at the spot t is from the side az: a wall, a tent or a tree in between, a wall close behind it. People in the picture are a gain */
function flkBad(t,az,el,r){const sx=Math.sin(az),cz=Math.cos(az),c=Math.cos(el)*r,up=Math.sin(el)*r,H=bldAt(t.x,t.z,.2);let s=0;
 for(let d=.7;d<c+1;d+=.7){const B=bldAt(t.x+sx*d,t.z+cz*d,.35);if(B&&B!==H){s+=3;break;}}
 for(const o of solidObstacles()){if(o.r<.5&&!o.tree)continue;const dx=o.x-t.x,dz=o.z-t.z,k=(dx*sx+dz*cz)/c;if(k<.12||k>1.08)continue;const e=Math.abs(dx*cz-dz*sx);if(e>(o.tree?1.3:o.r*.95))continue;if(1+up*k<(o.tree?o.h||5:o.o?o.o._colH||1.5:o.h||(o.r>.85?2.3:1.3))+.25)s+=k>.55?1.5:1;}
 for(const a of [-.24,0,.24]){const X=-Math.sin(az+a),Z=-Math.cos(az+a);for(let d=1.2;d<24;d+=1.2){const B=bldAt(t.x+X*d,t.z+Z*d,.2);if(!B||B===H)continue;const L=B.k==='tower'?24:12;if(d<L)s+=(L-d)/L*(a?.6:1.3);break;}}
 const X=t.x+sx*c,Z=t.z+cz*c,w=Math.atan(Math.tan(camera.fov*Math.PI/360)*camera.aspect)*.9;let n=0;for(const o of pplNow()){const p=o.g.position,dx=p.x-X,dz=p.z-Z,d=dx*dx+dz*dz;if(d<6||d>520||!o.g.visible||o.__bhd||o.__rise)continue;if(Math.abs(wrapA(Math.atan2(dx,dz)-az-Math.PI))<w&&++n>5)break;}
 return s-n*.12;}
/* the best side to look from, out of a few about the one wanted */
function flkFrom(t,az,el,r,L){let b=az,bs=1e9;for(const d of L){const v=flkBad(t,az+d,el,r)+Math.abs(d)*.7;if(v<bs){bs=v;b=az+d;}}return b;}
function flkTurn(){const t=controls.target,V=JH.see;JH.see=null;if(S.dead||KS.sleeping||KS.base==='lie'||KS.riding||KS.mode!=='normal')return;
 if(V&&RT-V.t<2){const p=fAt(V.F,1.4,.35);controls.r=10;controls.el=.34;t.set(p.x,gY(p.x,p.z)+1.05,p.z);controls.az=flkFrom(t,V.F.ry,.34,10,[.2,-.2,.45,-.45,.75,-.75]);return;}
 if(bldAt(KS.pos.x,KS.pos.z,0))return;const r=controls.r,el=controls.el,a0=controls.az,own=a=>Math.abs(wrapA(a-a0))*.16+Math.abs(wrapA(a-KS.yaw))*.07,s0=flkBad(t,a0,el,r)+own(a0);FLK.n++;FLK.a0=FLK.a=a0;FLK.bad0=FLK.bad=+s0.toFixed(2);if(s0<.95)return;
 let b=a0,bs=s0-.7;for(let i=1;i<20;i++){const a=a0+(i%2?1:-1)*Math.ceil(i/2)*TAU/20,w=own(a);if(w-.72>=bs)continue;const v=w+flkBad(t,a,el,r);if(v<bs){bs=v;b=a;}}
 controls.az=FLK.a=wrapA(b);FLK.bad=+bs.toFixed(2);}
{const f=jhLook;jhLook=function(){const r=f.apply(this,arguments);try{flkTurn();}catch(e){softErr('first look',e);}return r;};}
setTimeout(()=>{try{Object.assign(window.__JOB,{hrGrab,hrLet,hrFolk,hrGoodLev,hrClimb,hrRest,FLK,flkBad,flkFrom,flkTurn});}catch(e){}},0);
