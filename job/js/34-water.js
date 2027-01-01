/* ================= in the water and on the ice =================
   The pond is deep enough to swim in, and in winter it freezes over like the lake. When it is warm people go for a swim; when there is ice they skate,
   and Job does both. Whoever is in the water or on the ice is moved from here (o.__wet): a handful of people at most, however big the village is.
   Nobody else walks through the pond any more: they go round it, as they go round a tree. */
const WET={list:[],go:[],near:[],fowl:[],t:0,nt:0,ct:0,bt:-1,ice:null,log:[],test:0,dead:false,bad:0,far:60,
 B:{pond:{w:'pond',x:0,z:0,r:0,y:0,ice:0,frozen:false,ok:false},lake:{w:'lake',x:0,z:0,r:0,y:0,ice:0,frozen:false,ok:false}}};
const WETV=new THREE.Vector3();
const wetLog=(...a)=>{WET.log.push([Math.round(T),...a]);if(WET.log.length>60)WET.log.splice(0,20);};
function wetErr(e){WET.bad++;softErr('water',e);if(WET.bad>=5)WET.dead=true;}

/* ---------- the two waters, as they are this moment ---------- */
function wetBodies(){const B=WET.B;if(WET.bt===RT)return B;WET.bt=RT;const P=B.pond,L=B.lake;
 P.x=POND.pos.x;P.z=POND.pos.z;P.r=POND.rEff||POND.r;P.y=POND.m.position.y;P.ice=P.y+.03;P.frozen=!!POND.frozen;P.ok=P.r>1.9&&P.r<5.5&&!((W.flood||0)>.08);
 L.x=LAKE.pos.x;L.z=LAKE.pos.z;L.r=LAKE.r;L.y=LAKE.m.position.y;L.ice=L.y+.03;L.frozen=!!LAKE.frozen;L.ok=LAKE.r>=3.2;return B;}
/* the height of the ice under a place, or null where there is none */
function wetIce(x,z){const B=wetBodies(),P=B.pond,L=B.lake;if(P.frozen&&Math.hypot(x-P.x,z-P.z)<P.r-.04)return P.ice;if(L.frozen&&Math.hypot(x-L.x,z-L.z)<L.r-.04)return L.ice;return null;}
const wetCold=()=>SEAS.cur==='winter'||(W.snow||0)>.05;
function wetFine(k){if(!running||S.dead||(W.rain||0)>.3||(W.night||0)>.4)return false;return k==='skate'||!wetCold();}        // falling snow stops no skater; a storm calls everybody in by itself
function wetCap(B,k){return B.w==='pond'?clamp(Math.floor(B.r*B.r/2.2),1,4):k==='skate'?clamp(Math.floor(B.r*B.r/6),2,12):clamp(Math.floor(B.r*B.r/7),1,8);}
function wetBusy(w){let n=0;for(const o of WET.list){const e=o.__wet;if(e&&e.w===w)n++;}for(const o of WET.go){const l=o.life;if(l&&l.wb===w&&l.stage==='go'&&(l.act==='dip'||l.act==='skate'))n++;}return n;}
function wetClear(x,z){if(Math.hypot(x,z)>WR-1.2)return false;for(const c of colNear(solidObstacles(),x,z)){if(c&&Math.hypot(x-c.x,z-c.z)<c.r+.35)return false;}try{if(bldAt(x,z,.4))return false;}catch(e){}return true;}

/* ---------- the pond freezes in winter, as the lake does ---------- */
function wetFreeze(){const cold=SEAS.cur==='winter';if(!!POND.frozen===cold&&(!cold||WET.ice))return;
 if(cold){if(!WET.ice){const R=POND.r+.04,g=new THREE.RingGeometry(.02,R,44,4),P=g.attributes.position,C=new Float32Array(P.count*3),a=LC('#e6f0f9'),b=LC('#a9cfe6');
    for(let i=0;i<P.count;i++){const f=Math.hypot(P.getX(i),P.getY(i))/R,k=smooth(1,.5,f);C[i*3]=lerp(a.r,b.r,k);C[i*3+1]=lerp(a.g,b.g,k);C[i*3+2]=lerp(a.b,b.b,k);}
    g.setAttribute('color',new THREE.BufferAttribute(C,3));const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.28,metalness:.05,envMapIntensity:1.2}));
    m.rotation.x=-Math.PI/2;m.position.copy(POND.m.position);m.position.y+=.03;m.receiveShadow=true;scene.add(m);WET.ice=m;}
  WET.ice.visible=true;POND.frozen=true;}
 else{if(WET.ice)WET.ice.visible=false;POND.frozen=false;}
 POND.m.visible=!cold;WET.bt=-1;wetLog('ice',cold?1:0);}
{const _sa=seasonApply;seasonApply=function(){const r=_sa.apply(this,arguments);try{wetFreeze();}catch(e){wetErr(e);}return r;};}

/* ---------- walking: round the pond, not through it ---------- */
function wetRound(p,d,tgt){const R=(POND.rEff||POND.r)-.15;if(!(R>1.2&&R<12))return;const cx=POND.pos.x-p.x,cz=POND.pos.z-p.z,dc=Math.hypot(cx,cz),R1=R+.32;if(dc>R1+3||dc<R-.2)return;
 if(tgt&&Math.hypot(tgt.x-POND.pos.x,tgt.z-POND.pos.z)<R+.1)return;                    // they mean to go in
 const proj=cx*d.x+cz*d.z;if(proj<=0)return;const lat=cx*d.z-cz*d.x;if(Math.abs(lat)>=R1)return;   // walking away, or passing clear of it
 if(tgt&&dc>R1){const near=proj-Math.sqrt(R1*R1-lat*lat);if(Math.hypot(tgt.x-p.x,tgt.z-p.z)<near+.15)return;}   // where they are going lies before the water
 const ux=cx/dc,uz=cz/dc,th=dc>R1?Math.asin(Math.min(1,R1/dc)):Math.PI/2+.12,c=Math.cos(th),s=Math.sin(th);
 const ax=ux*c-uz*s,az=ux*s+uz*c,bx=ux*c+uz*s,bz=-ux*s+uz*c;if(ax*d.x+az*d.z>=bx*d.x+bz*d.z){d.x=ax;d.z=az;}else{d.x=bx;d.z=bz;}}
{const _st=steerAround;steerAround=function(p,d,rad,tgt){const r=_st.apply(this,arguments);try{if(!WET.dead&&d&&isFinite(d.x+d.z))wetRound(p,d,tgt);}catch(e){}return r;};}

/* nobody's errand ends in the water or out on the ice: who is sent to a place there (to be with someone who is swimming, say) stops at the shore nearest to it */
const WETQ={x:0,z:0,set(x,z){this.x=x;this.z=z;return this;}};
function wetShore(x,z){let dx=x-POND.pos.x,dz=z-POND.pos.z,d=Math.hypot(dx,dz);const r=POND.rEff||POND.r;if(d<r-.05&&r<12)return d>.05?WETQ.set(POND.pos.x+dx*(r+.5)/d,POND.pos.z+dz*(r+.5)/d):WETQ.set(POND.pos.x+r+.5,POND.pos.z);
 dx=x-LAKE.pos.x;dz=z-LAKE.pos.z;d=Math.hypot(dx,dz);const R=LAKE.r;if(d<R+.25)return d>.05?WETQ.set(LAKE.pos.x+dx*(R+.7)/d,LAKE.pos.z+dz*(R+.7)/d):WETQ.set(LAKE.pos.x+R+.7,LAKE.pos.z);return null;}
{const _ng=npcGo;npcGo=function(o,x,z,run){try{if(!WET.dead&&o&&o.person&&!o.__wet){const a=o.life&&o.life.act;if(a!=='own'&&a!=='ownclaim'&&a!=='dip'&&a!=='skate'){const q=wetShore(x,z);if(q){x=q.x;z=q.z;}}}}catch(e){}return _ng.call(this,o,x,z,run);};}

/* ---------- who feels like it ---------- */
const WET_LEIS=/^(wander|explore|stroll|social|visit|play|kidplay|rest|alone|lean|gossip|music|stretch|listen|fam|home|watch|fetch|errand)$/;
function wetPick(o,k){const B=wetBodies(),p=o.g.position;let best=null,bd=1e9;
 for(let i=0;i<2;i++){const b=i?B.lake:B.pond;if(!b.ok||(k==='skate')!==b.frozen||wetBusy(b.w)>=wetCap(b,k))continue;const d=Math.hypot(p.x-b.x,p.z-b.z)-b.r;if(d<WET.far&&d<bd){bd=d;best=b;}}return best;}
function wetWant(o){const B=wetBodies(),ice=B.pond.frozen||B.lake.frozen,k=ice?'skate':'dip';if(!wetFine(k)||isBaby(o)||routine().ph==='night')return null;
 const b=o.__rb||rtnBlock(o),base={free:.24,family:.2,out:.1,play:.24,sunday:.16,lunch:.04}[b]||(b==='work'&&(!rtnTrade(o)||isElder(o))?.05:0);if(!base)return null;
 const n=npcNeeds(o);if(n.food<35||n.rest<25)return null;if(isElder(o)&&Math.random()<(ice?.7:.45))return null;
 if(Math.random()>base*(.4+1.3*rtnH(o,k)))return null;return wetPick(o,k)?k:null;}
{const _np=npcPlan;npcPlan=function(o){const f=o&&o.forcePlan,a=_np.apply(this,arguments);if(f||WET.dead||!o||!o.person)return a;
  try{if(!WET_LEIS.test(a)||!rtnFree(o)||(window.__NOAUTO&&!WET.test))return a;const k=wetWant(o);if(k){rtnClear(o);return k;}}catch(e){wetErr(e);}return a;};}
/* when the water or the ice stands empty in free hours, somebody near goes, and often takes the family along */
function wetSend(q,k){const l=q.life;try{npcLeave(q);}catch(e){}if(q.seated)q.seated=false;q.forcePlan=k;l.stage='idle';l.act=null;l.wait=T+Rn(.3,2.5);q.target=null;rtnClear(q);}
function wetLoose(q,k){const l=q&&q.life;if(!l||q.__wet||evKept(q)||!q.alive||!rtnFree(q)||isBaby(q)||q.held||q.air||q.carried||q.talking||q.seated||q.forcePlan||l.stage==='go'||T-(q.__wetT||-1e9)<240)return false;
 if(!WET_LEIS.test(l.act||'wander'))return false;const rb=q.__rb||rtnBlock(q);if(!/^(free|family|sunday|out|play)$/.test(rb)&&!(rb==='work'&&(!rtnTrade(q)||isElder(q))))return false;const n=npcNeeds(q);return n.food>=35&&n.rest>=25;}
function wetCall(){if(window.__NOAUTO&&!WET.test)return;const B=wetBodies(),ice=B.pond.frozen||B.lake.frozen,k=ice?'skate':'dip';if(!wetFine(k)||routine().ph==='night')return;const lei=/^(free|family|sunday|out|play)$/.test(rtnJobBlock());
 for(let i=0;i<2;i++){const b=i?B.lake:B.pond;if(!b.ok||(k==='skate')!==b.frozen)continue;const cap=wetCap(b,k),n=wetBusy(b.w);if(n>=Math.max(1,Math.round(cap*(lei?.7:.3)))||Math.random()<.3)continue;
  const L=nearPeople(b.x,b.z,Math.min(34,Math.ceil(b.r+24)));let best=null,bs=0;for(let j=0;j<L.length;j++){const q=L[j];if(!wetLoose(q,k))continue;const v=rtnH(q,k)*(isElder(q)?.4:1)+Math.random()*.6;if(v>bs){bs=v;best=q;}}
  if(!best)continue;wetSend(best,k);if(Math.random()<.6){let m=0;const bp=best.g.position;for(const f of rtnFam(best)){if(m>=2||n+1+m>=cap)break;if(!wetLoose(f,k)||Math.hypot(f.g.position.x-bp.x,f.g.position.z-bp.z)>14)continue;wetSend(f,k);m++;}}}}
/* to the shore on their own side */
function wetGo(o){const l=o.life,k=l.act,B=wetPick(o,k);if(!B)return false;const p=o.g.position,a0=Math.atan2(p.x-B.x,p.z-B.z)+Rn(-.5,.5);let s=null;
 for(let i=0;i<9&&!s;i++){const a=a0+(i?((i+1)>>1)*.6*(i%2?1:-1):0),x=B.x+Math.sin(a)*(B.r+.6),z=B.z+Math.cos(a)*(B.r+.6);if(wetClear(x,z))s={x,z};}
 if(!s)return false;l.wb=B.w;l.b0=s;l.tr=0;l.with=null;l.sub=null;l.haul=null;if(!WET.go.includes(o))WET.go.push(o);
 plcGo(o,s.x,s.z,k==='skate'?'going skating':'going for a swim',false);return true;}
function wetQuit(o){const l=o.life;if(!l)return;l.stage='idle';l.act=null;l.label='';l.wait=T+Rn(1,3);}
function wetAt(o){const l=o.life,k=l.act,p=o.g.position,s=l.b0||p,d=Math.hypot(s.x-p.x,s.z-p.z);
 if(d>2.4&&(l.tr=(l.tr||0)+1)<3){plcGo(o,s.x,s.z,l.label,false);l.stage='go';return;}
 const B=wetBodies()[l.wb];const i=WET.go.indexOf(o);if(i>=0)WET.go.splice(i,1);
 if(!B||!B.ok||(k==='skate')!==B.frozen||!wetFine(k)||wetBusy(B.w)>=wetCap(B,k)||Math.hypot(p.x-B.x,p.z-B.z)>B.r+4){wetQuit(o);return;}
 wetEnter(o,B,k,k);}
{const _ns=npcStart;npcStart=function(o){const r=_ns.apply(this,arguments);try{const l=o&&o.life;if(l&&l.stage==='go'&&(l.act==='dip'||l.act==='skate')){npcLeave(o);if(!wetGo(o)){l.act='wander';const [a,b]=nearHome(o,2,7);plcGo(o,a,b,'wandering',false);}}}
  catch(e){wetErr(e);try{o.life.act='wander';}catch(q){}}return r;};}
{const _na=npcArrive;npcArrive=function(o){const l=o&&o.life,a=l&&l.act;if(a==='dip'||a==='skate'){try{wetAt(o);}catch(e){wetErr(e);l.stage='do';l.until=T+2;}return;}return _na.apply(this,arguments);};}
{const _nt=npcTick;npcTick=function(o,dt){const e=o&&o.__wet;if(e){if(o.target&&e.act&&o.life&&o.life.act!==e.act)e.tg=o.target;   /* called away to something else: where they were sent is kept for when they are out */
   o.target=null;o.moving=false;return true;}return _nt.apply(this,arguments);};}
{const _tf=tFree;tFree=function(o){return _tf(o)&&!o.__wet;};}
{const _ol=ownLoose;ownLoose=function(q){return _ol.apply(this,arguments)&&!(q&&q.__wet);};}
try{Object.assign(AMB_ACTWHY,{dip:'a swim does one good',skate:'the ice will not last for ever'});}catch(e){}

/* ---------- in, round and round, and out again ---------- */
function wetEnter(o,B,k,act){const p=o.g.position,l=o.life,kid=isKid(o),eld=isElder(o),sk=rtnH(o,'skill'),sc=(o.model&&o.model.scale.y)||1;
 const e=o.__wet={k,w:B.w,act:act||null,x:p.x,z:p.z,vx:0,vz:0,yaw:o.g.rotation.y,roll:0,ph:'in',t0:T,until:T+(k==='skate'?Rn(45,95):Rn(35,70)),ck:0,s:0,sp:0,sc,sk,
  a0:Math.atan2(p.x-B.x,p.z-B.z),cx:B.x,cz:B.z,R:1,dir:Math.random()<.5?1:-1,lt:0,rt:T+Rn(7,16),rest:0,ft:T+Rn(6,16),fx:0,pt:0,ox:0,oz:0,ot:0,fast:0,tk:0,wetted:0,
  pK:lerp(1.7,3.1,sk)*(kid?.8:eld?.62:1)*(B.w==='pond'?.72:1),pS:(kid?.75:eld?.6:.95)*(.85+.3*sk),pace:0,
  an:k==='skate'?(!kid&&sk>.3&&va(o,'formal'))||'walk':'walk'};
 e.pace=k==='skate'?e.pK:e.pS;WET.list.push(o);o.target=null;o.moving=false;o._yawT=null;o.seated=true;if(l&&act){l.stage='do';l.until=T+6;l.label=(k==='skate'?'skating on the ':'swimming in the ')+B.w;}
 wetLog(k,B.w,WET.list.length);return e;}
function wetLoop(e,B){const sk=e.k==='skate',room=B.r-(sk?.75:.7);
 if(B.w==='pond'||room<3.2){e.cx=B.x;e.cz=B.z;e.R=Rn(Math.min(room,.85),room);}
 else{const R=Rn(1.6,Math.min(sk?5:3.4,room*.6)),rc=Math.random()*(room-R),a=Math.random()*TAU;e.cx=B.x+Math.sin(a)*rc;e.cz=B.z+Math.cos(a)*rc;e.R=R;}
 if(Math.random()<.35)e.dir=-e.dir;e.lt=T+Rn(9,20);}
function wetLeave(e,B,fast){e.ph='out';e.fast=fast?1:0;e.ot=T;e.fx=0;e.rest=0;let a=Math.hypot(e.x-B.x,e.z-B.z)>.3?Math.atan2(e.x-B.x,e.z-B.z):e.a0;
 for(let i=0;i<9;i++){const b=a+(i?((i+1)>>1)*.55*(i%2?1:-1):0),x=B.x+Math.sin(b)*(B.r+.95),z=B.z+Math.cos(b)*(B.r+.95);if(i===0||wetClear(x,z)){e.ox=x;e.oz=z;if(wetClear(x,z))break;}}}
function wetOff(o){const i=WET.list.indexOf(o);if(i>=0)WET.list.splice(i,1);o.__wet=null;o.seated=false;o.__wetT=T;}
function wetDone(o,how){const e=o.__wet,l=o.life,p=o.g.position;wetOff(o);o.g.rotation.x=0;o.g.rotation.z=0;o.g.rotation.order='XYZ';p.y=gY(p.x,p.z);if(o.act)o.act.timeScale=1;o.lifeAnim=null;o.lifeOnce=false;
 try{if(e&&e.act&&l&&l.act===e.act&&T-e.t0>12){const n=npcNeeds(o);n.rest=Math.min(100,n.rest+(e.k==='dip'?6:3));n.social=Math.min(100,n.social+6);
   for(const q of WET.list){const f=q.__wet;if(f&&f.w===e.w&&f.act&&q.alive&&q.spec){bondAdd(o,q,1.2);break;}}}}catch(er){}
 if(l&&e&&(!e.act||l.act===e.act)){l.stage='idle';l.act=null;l.label='';l.wait=T+Rn(1,3);}
 else if(l&&e&&e.tg&&l.stage==='go'&&!o.target){o.target=e.tg;l.until=Math.max(l.until||0,T+20);}
 o.curA=null;playObj(o,'idle');wetLog('out',how||'',WET.list.length);}
function wetMove(o,dt){const e=o.__wet,p=o.g.position,l=o.life,B=WET.B[e.w];
 if(!o.alive||o.dying>0||o.held||o.air||o.carried||!l){wetOff(o);if(o.g)o.g.rotation.order='XYZ';return;}       // in the hand, in the air, or gone: no longer ours
 if(o.downT){const y=wetIce(p.x,p.z);if(y!=null){e.x=p.x;e.z=p.z;e.vx=e.vz=0;e.yaw=o.g.rotation.y;p.y=y;return;}o.downT=0;o.upT=0;if(e.ph!=='out')wetLeave(e,B,1);}   // thrown down onto the ice: they lie on it, not under it
 if(T>e.ck){e.ck=T+1;if(o.__ev||o.__story||o.__pair||o.spec.incarnate||KS.riding===o){if(!e.tk)e.tk=T;if(T-e.tk>6){wetDone(o,'taken');return;}if(e.ph!=='out')wetLeave(e,B,1);}
  else if(e.ph!=='out'){const why=e.act&&l.act!==e.act?'act '+l.act:o.forcePlan?'plan '+o.forcePlan:T>e.until?'':!B.ok?'water':!wetFine(e.k)?'weather':routine().ph==='night'?'night':null;if(why!=null){wetLeave(e,B,/^(act|plan)/.test(why));if(why)wetLog('leave',why);}}}
 if(e.k==='skate'&&!B.frozen){e.k='dip';e.s=1;e.an='walk';e.pace=e.pS;e.fx=0;e.vx*=.3;e.vz*=.3;if(e.ph!=='out')wetLeave(e,B,1);}          // the ice is gone from under them
 else if(e.k==='dip'&&B.frozen){e.k='skate';e.pace=Math.min(e.pK,1.3);e.rest=0;if(e.ph!=='out')wetLeave(e,B,1);}
 const sk=e.k==='skate',d0=Math.hypot(e.x-B.x,e.z-B.z);let tx,tz,v0=e.pace,acc=sk?1.5:1.7;
 if(e.ph==='in'){const f=sk?Math.max(.3,(B.r-.9)/B.r):.5;tx=B.x+Math.sin(e.a0)*B.r*f;tz=B.z+Math.cos(e.a0)*B.r*f;v0=sk?1:.8;acc=4;if(d0<B.r*f+.15||T-e.t0>14){e.ph='lap';wetLoop(e,B);}}
 else if(e.ph==='lap'){if(T>e.lt)wetLoop(e,B);const ap=Math.atan2(e.x-e.cx,e.z-e.cz)+e.dir*Math.min(1.25,1.35/Math.max(.5,e.R));tx=e.cx+Math.sin(ap)*e.R;tz=e.cz+Math.cos(ap)*e.R;
  if(sk){if(T>e.ft){if(e.fx){e.fx=0;e.ft=T+Rn(10,24);}else if(e.sk>.68&&Math.hypot(e.vx,e.vz)>1){e.fx='spin';e.ft=T+1.3;}else if(e.sk<.3||(isKid(o)&&e.sk<.5)){e.fx='wob';e.ft=T+.8;}else e.ft=T+Rn(8,16);}
   if(e.fx==='spin')v0=.25;else if(e.fx==='wob')v0*=.35;}
  else{if(T>e.rt){e.rest=e.rest?0:1;e.rt=T+(e.rest?Rn(3,6):Rn(8,18));}if(e.rest)v0=0;}}
 else{tx=e.ox;tz=e.oz;if(sk)v0=d0>B.r-.6?.95:Math.min(e.pace,2.2);else v0=d0>B.r-.3?.8:Math.max(.8,e.pace)*(e.fast?1.25:1);acc=sk?2.2:2.6;
  if(d0>B.r+.5||T-e.ot>45){if(T-e.ot>45){e.x=e.ox;e.z=e.oz;}p.x=e.x;p.z=e.z;wetDone(o);return;}}
 if(o.talking)v0=0;
 {const dx=tx-e.x,dz=tz-e.z,d=Math.hypot(dx,dz)||1e-6,k=Math.min(1,dt*acc);e.vx+=(dx/d*v0-e.vx)*k;e.vz+=(dz/d*v0-e.vz)*k;}
 for(const q of WET.list){if(q===o)continue;const f=q.__wet;if(!f||f.w!==e.w)continue;const dx=e.x-f.x,dz=e.z-f.z,dd=dx*dx+dz*dz,m=sk?1.15:.95;if(dd<m*m&&dd>1e-6){const d=Math.sqrt(dd),k=(m-d)/d*Math.min(1,dt*6)*1.6;e.vx+=dx*k;e.vz+=dz*k;}}
 if(e.w==='pond')for(const q of WET.fowl){const qp=q.g.position,dx=e.x-qp.x,dz=e.z-qp.z,dd=dx*dx+dz*dz;if(dd<.72&&dd>1e-6){const d=Math.sqrt(dd),k=(.85-d)/d*Math.min(1,dt*6)*1.4;e.vx+=dx*k;e.vz+=dz*k;}}   // and round the ducks
 e.x+=e.vx*dt;e.z+=e.vz*dt;
 if(e.ph==='lap'){const lim=B.r-(sk?.5:.45),dx=e.x-B.x,dz=e.z-B.z,d=Math.hypot(dx,dz);if(d>lim){const nx=dx/d,nz=dz/d;e.x=B.x+nx*lim;e.z=B.z+nz*lim;const vn=e.vx*nx+e.vz*nz;if(vn>0){e.vx-=nx*vn;e.vz-=nz*vn;}}}
 WETV.set(e.x,0,e.z);pushOut(WETV,.3,o);if(isFinite(WETV.x+WETV.z)){e.x=WETV.x;e.z=WETV.z;}        // not through what stands in the water
 const sp=Math.hypot(e.vx,e.vz);e.sp+=(clamp(sp/Math.max(.4,e.pace),0,1)-e.sp)*Math.min(1,dt*2.5);
 if(e.fx==='spin')e.yaw+=dt*9*e.dir;
 else if(sp>.2){const dy=wrapA(Math.atan2(e.vx,e.vz)-e.yaw);e.yaw+=dy*Math.min(1,dt*(sk?5:3.5));e.roll+=(clamp(-dy*(sk?1.1:.3),-.3,.3)-e.roll)*Math.min(1,dt*4);}
 if(e.fx==='spin'||sp<=.2)e.roll*=Math.pow(.05,dt);
 const g=gY(e.x,e.z),d1=Math.hypot(e.x-B.x,e.z-B.z);let y,a,ts=1;
 if(sk){y=lerp(g,B.ice,smooth(B.r+.4,B.r-.1,d1));const on=d1<B.r+.1;a=!on?'walk':e.fx==='wob'?'flail':(e.fx==='spin'||sp<.3)?'fold':e.an;if(on&&a===e.an)ts=lerp(.42,.72,clamp(sp/3,0,1));
  if(on&&sp>1.4&&Math.abs(e.roll)>.16&&T>e.pt){e.pt=T+.5;if(camera.position.distanceTo(p)<30)emit('puff',WETV.set(e.x,B.ice+.06,e.z).clone(),new THREE.Vector3(0,.2,0),.5,.1,'#ffffff',.3,.9);}}
 else{const deep=clamp((B.y-g-.22)/.25,0,1)*(d1<B.r?1:0);e.s+=(deep-e.s)*Math.min(1,dt*2.2);y=lerp(g,B.y-lerp(.34,.06,e.sp)*e.sc+Math.sin(T*2.3+o.id)*.025,e.s);
  if(e.s<.5){a='walk';ts=.8;}else{a=e.sp>.3?(va(o,'swim')||'walk'):(va(o,'float')||va(o,'swim')||'fold');
   if(!e.wetted){e.wetted=1;if(camera.position.distanceTo(p)<34){for(let i=0;i<5;i++)emit('drop',new THREE.Vector3(e.x+Rn(-.3,.3),B.y+.08,e.z+Rn(-.3,.3)),new THREE.Vector3(Rn(-.8,.8),Rn(1,2),Rn(-.8,.8)),Rn(.4,.7),.05,'#dff2ff',0,.97);sfxAt('splash',.1,p);}}
   if(sp>.35&&T>e.pt){e.pt=T+.55;if(camera.position.distanceTo(p)<40)emit('puff',new THREE.Vector3(e.x,B.y+.06,e.z),new THREE.Vector3(0,.05,0),1,.16,'#f4fbff',.35,.96);}}}
 p.x=e.x;p.z=e.z;p.y=y;o.g.rotation.order='YXZ';o.g.rotation.y=e.yaw;o.g.rotation.x=sk?.1*e.sp:.08*e.s*e.sp;o.g.rotation.z=e.roll;
 o.target=null;o.moving=false;o._yawT=null;o.seated=true;if(e.act&&l.act===e.act){l.stage='do';l.until=T+6;}
 if(o.lifeAnim!==a)o.lifeAnim=a;if(o.amap&&o.amap[a]&&o.curA!==o.amap[a])playObj(o,a);if(o.act)o.act.timeScale=ts;}

/* ---------- thrown in, or down onto the ice ---------- */
function wetFall(o){try{if(WET.dead||!o||!o.person||!o.life||o.__wet||isBaby(o))return false;const B=wetBodies(),p=o.g.position;
  const b=Math.hypot(p.x-B.pond.x,p.z-B.pond.z)<B.pond.r?B.pond:Math.hypot(p.x-B.lake.x,p.z-B.lake.z)<B.lake.r?B.lake:null;if(!b||b.frozen)return false;
  o.air=null;npcResume(o,2);npcSay(o,pick(HELD_LINES.wet),2.6);stat('splashes');const e=wetEnter(o,b,'dip',null);e.s=1;e.wetted=1;e.until=T+60;wetLeave(e,b,0);o.life.label='swimming ashore';return true;}catch(e){wetErr(e);return false;}}
function wetLand(o){try{if(WET.dead||!o||!o.person||!o.life||o.__wet)return;const B=wetBodies(),p=o.g.position;
  const b=B.pond.frozen&&Math.hypot(p.x-B.pond.x,p.z-B.pond.z)<B.pond.r?B.pond:B.lake.frozen&&Math.hypot(p.x-B.lake.x,p.z-B.lake.z)<B.lake.r?B.lake:null;if(!b)return;
  const e=wetEnter(o,b,'skate',null);e.pace=Math.min(e.pace,1.3);e.an='walk';wetLeave(e,b,0);}catch(e){wetErr(e);}}

/* ---------- each frame, and now and then ---------- */
function wetFrame(dt){const B=wetBodies();
 for(let i=WET.list.length-1;i>=0;i--){const o=WET.list[i];if(!o.__wet){WET.list.splice(i,1);continue;}wetMove(o,dt);}
 if(!B.pond.frozen){if(WET.near.length)WET.near.length=0;return;}
 // winter: whoever just walks across the frozen pond stands on the ice, not in it
 if(RT>=WET.nt){WET.nt=RT+.3;WET.near.length=0;const L=nearPeople(B.pond.x,B.pond.z,Math.min(8,Math.ceil(B.pond.r+1.3)));for(let i=0;i<L.length;i++)WET.near.push(L[i]);}
 for(const o of WET.near){if(o.__wet||!o.alive||o.held||o.air||o.carried||!o.g)continue;const p=o.g.position;if(p.y<B.pond.ice&&Math.hypot(p.x-B.pond.x,p.z-B.pond.z)<B.pond.r-.04)p.y=B.pond.ice;}}
{const _uo=updObjects;updObjects=function(dt){const r=_uo.apply(this,arguments);if(!WET.dead)try{if(WET.list.length||POND.frozen||WET.near.length)wetFrame(Math.min(dt||0,.1));}catch(e){wetErr(e);}return r;};}
{const _uw=updWorld;updWorld=function(dt){_uw(dt);if(WET.dead)return;try{const m=WET.ice;if(m&&m.visible){const k=(POND.rEff||POND.r)/POND.r;m.scale.set(k,k,1);m.position.y=POND.m.position.y+.03;}
   // the ice takes the tone the snow round it has at this hour: it used to keep its full white through the night, and shone like a lamp in the dark
   {const a=SNW.uA.value,tn=WET.tn||(WET.tn=new THREE.Color());tn.setRGB(Math.min(1,a.r*1.5),Math.min(1,a.g*1.5),Math.min(1,a.b*1.5));if(m&&m.visible)m.material.color.copy(tn);if(SEAS.ice&&SEAS.ice.visible)SEAS.ice.material.color.copy(tn);}
   if(RT<WET.t)return;WET.t=RT+.5;wetFreeze();WET.fowl.length=0;if(WET.list.some(o=>o.__wet&&o.__wet.w==='pond')){const r=(POND.rEff||POND.r)+.5;for(const q of OBJ.list)if(q.move==='swim'&&q.alive&&!q.person&&q.g&&Math.hypot(q.g.position.x-POND.pos.x,q.g.position.z-POND.pos.z)<r)WET.fowl.push(q);}for(let i=WET.go.length-1;i>=0;i--){const o=WET.go[i],l=o.life;if(!o.alive||!l||l.stage!=='go'||(l.act!=='dip'&&l.act!=='skate'))WET.go.splice(i,1);}if(running&&RT>=WET.ct){WET.ct=RT+7;wetCall();}}catch(e){wetErr(e);}};}

/* ---------- Job: he swims across the pond rather than walk on its bed, and slides on its ice ---------- */
{const _jw=jobWater;jobWater=function(dt){const p=KS.pos,r=POND.rEff||POND.r,d=Math.hypot(p.x-POND.pos.x,p.z-POND.pos.z);
  if(WET.dead||d>r||KS.mode!=='normal'||KS.riding||(W.flood||0)>.08)return _jw.apply(this,arguments);
  if(POND.frozen){if(d>r-.05)return _jw.apply(this,arguments);if(KS.swimming){KS.swimming=false;KS.diveT=0;KS.swP=0;}KS.onIce=true;return POND.m.position.y+.04;}
  if(d>r*.82||POND.m.position.y-gY(p.x,p.z)<.42)return _jw.apply(this,arguments);                    // the shallows: he wades
  if(!KS.swimming){KS.swimming=true;KS.swimT=T;if(KS.base!=='stand')KS.base='stand';sfxJ('splash',.4);for(let i=0;i<8;i++)emit('drop',new THREE.Vector3(p.x,POND.m.position.y+.1,p.z),new THREE.Vector3(Rn(-1.3,1.3),Rn(1.4,2.8),Rn(-1.3,1.3)),Rn(.5,.9),.07,'#cfe9ff',0,.96);}
  KS.onIce=false;KS.diveT=0;KS.swP=(KS.swP||0)+((KS.walking?1:.25)-(KS.swP||0))*Math.min(1,dt*2.5);KS.swPitch=.02+KS.swP*.08;return POND.m.position.y-lerp(.36,.05,KS.swP)+Math.sin(T*2.2)*.02;};}
/* a few rounds on the ice, on the pond or on the lake */
function wetJobSkate(){try{const B=wetBodies(),L=[B.pond,B.lake].filter(b=>b.ok&&b.frozen);if(!L.length)return false;const far=b=>Math.hypot(KS.pos.x-b.x,KS.pos.z-b.z);L.sort((a,b)=>far(a)-far(b));
  const b=L.length>1&&Math.random()<.35?L[1]:L[0],a0=Math.atan2(KS.pos.x-b.x,KS.pos.z-b.z),R=b.w==='pond'?Math.max(1,b.r-.95):b.r*.58,dir=Math.random()<.5?1:-1,n=b.w==='pond'?9:8,W_=[A.walk(b.x+Math.sin(a0)*(b.r+.7),b.z+Math.cos(a0)*(b.r+.7),.4)];
  for(let i=0;i<=n;i++){const a=a0+dir*i*.9;W_.push(A.walk(b.x+Math.sin(a)*R,b.z+Math.cos(a)*R,.55));}
  const a1=a0+dir*n*.9;W_.push(A.walk(b.x+Math.sin(a1)*(b.r+.8),b.z+Math.cos(a1)*(b.r+.8),.4),A.fn(()=>{if(chatterOK())think('⛸️',pick(['Wheee— oh no— okay, okay, I\'m fine.',b.w==='pond'?'The whole pond is ICE!':'The whole lake is ICE!']));S.needs.fun=Math.min(100,(S.needs.fun||0)+10);}));
  Q(...toStand(),...W_);return true;}catch(e){wetErr(e);return false;}}
/* a swim in the pond, now and then, in place of the lake */
function wetJobDip(){try{const b=wetBodies().pond;if(!b.ok||b.frozen||wetCold()||Math.random()>.45)return false;const a0=Math.atan2(KS.pos.x-b.x,KS.pos.z-b.z),R=b.r*.5,dir=Math.random()<.5?1:-1,L=[A.walk(b.x+Math.sin(a0)*(b.r+.6),b.z+Math.cos(a0)*(b.r+.6),.3)];
  for(let i=0;i<7;i++){const a=a0+dir*i*1.05;L.push(A.walk(b.x+Math.sin(a)*R,b.z+Math.cos(a)*R,.45));if(i===3)L.push(A.wait(Rn(2,4)));}
  const a1=a0+dir*6*1.05;L.push(A.wait(Rn(2,4)),A.walk(b.x+Math.sin(a1)*(b.r+.75),b.z+Math.cos(a1)*(b.r+.75),.3),A.fn(()=>{if(chatterOK())think('💧',pick(['That was exactly what I needed.','Cold. Good cold.']));S.needs.fun=Math.min(100,(S.needs.fun||0)+12);}));
  Q(...toStand(),...L);return true;}catch(e){wetErr(e);return false;}}
setTimeout(()=>{try{Object.assign(window.__JOB,{WET});}catch(e){}},0);
