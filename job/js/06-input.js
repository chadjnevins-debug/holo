/* ================= long-term life: from a campfire to a village (takes weeks of real time) ================= */
const LIFE_PLAN=[
 'a stone fire pit with a log bench beside it','a small lean-to shelter made of branches and leaves','a little vegetable garden with a short wooden fence',
 'a sturdy one-room log cabin with a door, a window and a stone chimney','a rain barrel and a wooden water trough','a wooden workbench with hand tools hanging above it',
 'a small wooden fishing dock at the edge of the pond','a chicken coop with a few chickens','a stone well with a rope and bucket',
 'SETTLER:a weary traveler who wandered out of the forest and decides to stay','a second small log cabin for the newcomer','a wheat field with a scarecrow',
 'a small wooden shrine where he prays to the god of his world','SETTLER:a young family of settlers (a couple) looking for a new home','a market stall with bread, fruit and cheese',
 'a blacksmith forge with an anvil','a cobblestone village square with a lantern post','a bakery with a stone oven',
 'a small wooden chapel with a bell','a cozy tavern with a hanging sign','SETTLER:a few more villagers moving into the growing village',
 'a watchtower at the edge of the forest','a little schoolhouse for the village children','a stone bridge over the stream'];
function colonyInit(){mem.colony=mem.colony||{stage:0,hours:0,pending:[],built:[]};return mem.colony;}
function stageHours(k){return 9+k*4.5;}
function nextPlan(){const c=colonyInit();return c.stage<LIFE_PLAN.length?LIFE_PLAN[c.stage]:pick(['another cottage for a new family','a flower garden','a stone wall around the village','a windmill','a pasture with a few sheep','a fountain in the square','a woodshed full of firewood']);}
function colonyTick(h,offline){const c=colonyInit();if(S.dead)return;const n=S.needs;if(n.hunger<20||S.health<35)return;c.hours+=h*(offline?.8:1);
 if(c.hours>=stageHours(c.stage)){c.hours-=stageHours(c.stage);const item=nextPlan();c.stage++;c.pending.push(item);saveSoon();}}
function settleSpot(){const c=colonyInit();const k=(c.built.length+OBJ.list.length*.3)|0;for(let t=0;t<40;t++){const a=(k+t)*2.39996+.7,r=Math.min(WR-2.5,5.5+((k+t)%9)*.8*Math.max(1,vilR()/15));const x=Math.sin(a)*r,z=Math.cos(a)*r;
 if(Math.hypot(x-POND.pos.x,z-POND.pos.z)<POND.r+2.2)continue;if(Math.hypot(x-OAK.x,z-OAK.z)<3.6)continue;if(Math.hypot(x-BENCH.pos.x,z-BENCH.pos.z)<2.2)continue;if(OBJ.list.some(o=>o.alive&&Math.hypot(o.g.position.x-x,o.g.position.z-z)<2.6))continue;return new THREE.Vector3(x,0,z);}return new THREE.Vector3(Rn(-8,8),0,Rn(-8,8));}
async function colonyFlushAll(){const c=colonyInit();while(c.pending.length>1){await colonyFlush(false);}colonyFlush(true);}
async function colonyFlush(present){const c=colonyInit();if(!c.pending.length||!AI.fn||S.dead)return;const item=c.pending.shift();c.built.push(item.replace(/^SETTLER:/,''));saveSoon();
 const at=settleSpot();
 if(item.startsWith('SETTLER:')){const d=item.slice(8);await createThing(d,'world',at);addEvent('New arrivals: '+d+'.');note('🧳 Someone new has come to the meadow');reactAI('New people just arrived to live near him: '+d+'. React like a real person meeting them.',1.2,true);return;}
 if(present&&KS.mode==='normal'&&!KS.queue.length&&!KS.cur){KS.pos&&0;say(pick(["Alright. Today's the day I finally build "+item.replace(/^a /,'the ')+'.',"I've been planning this for a while. Time to build.","Okay. Let's make something that lasts."]));
  clearQ();const tx=at.x,tz=at.z;Q(...toStand(),A.walk(tx-1.2,tz-1.2,.3),A.fn(()=>{facePoint(at);buildSequence(item,()=>{addEvent('He built '+item+'.');addDiary('Finished building '+item+'. It feels good to make something that lasts.');setEmotion('proud',2,300);});}));}
 else{await createThing(item,'job',at);addEvent('While you were away he built '+item+'.');}
 if(c.pending.length&&!present)setTimeout(()=>colonyFlush(false),2500);}

/* ================= needs & life ================= */
let needT=0;
function updNeeds(dt){needT+=dt;if(needT<1||S.dead)return;const m=needT/60;needT=0;const n=S.needs;colonyTick(m/60,false);
 const busy=(KS.gesture&&KS.gesture.v==='practice')||KS.walking||KS.fight;
 n.energy+=(KS.sleeping?7:busy?-1.6:(KS.base==='stand'?-.5:-.25))*m;
 n.social-=(KS.sleeping?.2:(OBJ.list.some(o=>o.person&&!o.hostile)?.4:.85))*m;
 n.fun+=(busy?3:T<KS.lookSkyUntil?1.5:-.6)*m;
 n.hunger-=(busy?.12:.07)*m;n.thirst-=(busy?.16:.1)*m;
 const shelter=KS.loc==='oak';n.comfort+=((W.rain>.5||W.snow>.5)&&!shelter?-4:(KS.base==='sit'||KS.base==='lie'?1.5:.4))*m-S.char*2*m;
 for(const k in n)n[k]=clamp(n[k],0,100);
 if(n.hunger<=0||n.thirst<=0)S.health=Math.max(0,(S.health||100)-.06*m*60/60*1);else if(n.hunger>40&&n.thirst>40)S.health=Math.min(100,(S.health||100)+.08*m);
 if(S.health<=0&&!S.dead)die('He went too long without food or water.');
 if(n.thirst<35&&!KS.cur&&!KS.queue.length&&KS.mode==='normal'&&!KS.sleeping&&!KS.riding&&!KS.fight&&T>(KS.drinkCD||0)){KS.drinkCD=T+90;const a=Math.atan2(KS.pos.z-POND.pos.z,KS.pos.x-POND.pos.x);Q(...toStand(),A.walk(POND.pos.x+Math.cos(a)*(POND.r+.55),POND.pos.z+Math.sin(a)*(POND.r+.55)),A.fn(()=>facePoint(POND.pos)),A.base('kneel'),A.wait(2.5),A.fn(()=>{n.thirst=100;sfxJ('gulp');think('💧','Cold water. Perfect.');}),A.base('stand'));}
 if(n.hunger<25&&T>(KS.hungerCD||0)){KS.hungerCD=T+120;think('🍽️',pick(fdState()<2?["I'm starving. Anything to eat around here?","My stomach's growling.","Could really use some food."]:["I forgot to eat again.","My stomach's growling.","Something smells good. I should eat."]));}
}
function die(reason){S.dead={t:NOW(),reason};mem.dead=S.dead;clearQ();KS.mode='normal';KS.base='lie';KS.sleeping=false;setEmotion('sad',3,99999);addEvent('Job died. '+reason);saveNow();
 setTimeout(()=>{const g=new THREE.Group();const st=new THREE.Mesh(new THREE.BoxGeometry(.5,.8,.14),new THREE.MeshStandardMaterial({color:LC('#9a9ca2'),roughness:.9}));st.position.y=.4;g.add(st);g.position.set(KS.pos.x+1,gY(KS.pos.x+1,KS.pos.z),KS.pos.z);scene.add(g);},2500);
 openStart();}

/* ================= camera ================= */
const controls={target:new THREE.Vector3(0,.8,0),az:.42,el:.36,r:6.8,azV:0,elV:0,lastTouch:0};
function focusPoint(){if(KS.mode==='held'||KS.mode==='air')return null;const ry=KS.riding?K.anchor.position.y+.8:((KS.swimming||KS.onIce)?K.anchor.position.y:gY(KS.pos.x,KS.pos.z))+(KS.base==='lie'||KS.mode==='fallen'?.4:KS.base==='sit'?.75:1.05);return new THREE.Vector3(KS.riding?K.anchor.position.x:KS.pos.x,ry,KS.riding?K.anchor.position.z:KS.pos.z);}
function updCamera(dt){if(CAMGO){CAMGO.t+=dt;const k=Math.min(1,dt*3.2);let d=wrapA(CAMGO.az-controls.az);controls.az+=d*k;controls.el+=(CAMGO.el-controls.el)*k;controls.r+=(CAMGO.r-controls.r)*k;controls.azV=controls.elV=0;if(CAMGO.t>1.4||(Math.abs(d)<.01&&Math.abs(CAMGO.el-controls.el)<.01))CAMGO=null;}const FREE=freeTick(dt);if(WATCH.on&&!FREE&&RT-WATCH.touch>6)watchCam(dt);carryTick(dt);const fp=focusPoint();if(camFrozen()||FREE){}else if(fp)controls.target.lerp(fp,Math.min(1,dt*2.2));else controls.target.lerp(new THREE.Vector3(K.anchor.position.x,Math.min(K.anchor.position.y,KS.anchorCap||3),K.anchor.position.z),Math.min(1,dt*((KS.anchorCap||3)>3?5:.6)));
 controls.az+=controls.azV;controls.el+=controls.elV;controls.azV*=Math.pow(.86,dt*60);controls.elV*=Math.pow(.86,dt*60);if(Math.abs(controls.azV)<1e-5)controls.azV=0;if(Math.abs(controls.elV)<1e-5)controls.elV=0;
 {const sp=(SPACE.alt||0)>60;controls.el=clamp(controls.el,sp?-1.3:lerp(.04,.17,smooth(40,120,controls.r)),sp?1.45:FREE?1.5:1.35);controls.r=clamp(controls.r,2.4,(sp?60:FREE?Math.max(70,Math.min(WR*2.3,300)):30)+(KS.riding&&KS.riding.move==='fly'?10:0));}
 const t=controls.target,c=Math.cos(controls.el);let rr=controls.r;const lim=(SPACE.alt||0)>60?1e9:FREE?Math.min(WR*2.4+80,WR+210):Math.max(WR+7,Math.hypot(controls.target.x,controls.target.z)+30);for(let i=0;i<24;i++){const x=t.x+Math.sin(controls.az)*c*rr,z=t.z+Math.cos(controls.az)*c*rr;if(Math.hypot(x,z)<=lim||rr<=2.4)break;rr=Math.max(2.4,rr*.94);}if(!FREE)rr=camOcclude(t,controls.az,c,rr);
 if(controls.rE==null)controls.rE=rr;controls.rE+=(rr-controls.rE)*Math.min(1,dt*9);const re=controls.rE;camera.position.set(t.x+Math.sin(controls.az)*c*re,t.y+Math.sin(controls.el)*re,t.z+Math.cos(controls.az)*c*re);
 const minY=gY(camera.position.x,camera.position.z)+.3;if(camera.position.y<minY)camera.position.y=minY;camera.lookAt(t);sky.position.copy(camera.position);carryAfterCam();}

/* ================= input ================= */
const ptrs=new Map();let downInfo=null,pinch0=0,armed=null;
/* the spot two fingers (or the wheel) take hold of, and coming closer by so much: a tower is zoomed in on where the fingers are (93-upclose.js), everything else where the picture has its middle */
function camPin(x,y){}
function camZoom(k){controls.r*=k;}
function setNDC(x,y){ndc.set(x/innerWidth*2-1,-(y/innerHeight)*2+1);ray.setFromCamera(ndc,camera);}
function hitKnight(x,y){setNDC(x,y);if(ray.intersectObject(K.hit,false).length>0)return true;
 const a=new THREE.Vector3(KS.pos.x,(K.root?K.root.getWorldPosition(new THREE.Vector3()).y:0)+.1,KS.pos.z).project(camera),b=a.clone();const top=new THREE.Vector3(KS.pos.x,(K.root?K.root.getWorldPosition(new THREE.Vector3()).y:0)+(KS.base==='lie'?.5:1.75),KS.pos.z).project(camera);
 if(a.z>1||top.z>1)return false;const ax=(a.x*.5+.5)*innerWidth,ay=(-a.y*.5+.5)*innerHeight,bx=(top.x*.5+.5)*innerWidth,by=(-top.y*.5+.5)*innerHeight;
 const vx=bx-ax,vy=by-ay,l2=vx*vx+vy*vy||1;const t=clamp(((x-ax)*vx+(y-ay)*vy)/l2,0,1);const d=Math.hypot(x-(ax+vx*t),y-(ay+vy*t));const len=Math.sqrt(l2);
 return d<Math.min(80,Math.max(34,len*(KS.base==='lie'?.5:.24)));}   // near him counts, but never further than a finger or two: when he stands beside the camera his height on screen works out as thousands of pixels, and every touch anywhere was his
function hitObj(x,y){setNDC(x,y);const hs=ray.intersectObjects(OBJ.list.filter(o=>o.alive).map(o=>o.hit),false);return hs.length?hs[0].object.userData.obj:null;}
function hitGround(x,y){setNDC(x,y);const h=ray.intersectObject(ground,false);return h.length?h[0].point:null;}
canvas.addEventListener('pointerdown',e=>{try{audioInit();unlockVoice();}catch(_){}try{canvas.setPointerCapture(e.pointerId);}catch(_){}ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});controls.lastTouch=T;
 if(ptrs.size===2){const [a,b]=[...ptrs.values()];pinch0=Math.hypot(a.x-b.x,a.y-b.y);FREECAM.ang=null;FREECAM.pv.set(0,0,0);camPin((a.x+b.x)/2,(a.y+b.y)/2);if(downInfo){clearTimeout(downInfo.lp);holdRing(0,0,false);if(downInfo.holding){if(downInfo.npc)releaseNpcHold();else if(downInfo.obj)releaseObjHold();else if(KS.mode==='held')releaseHold();}}downInfo=null;return;}
 let onK=!armed&&!S.dead&&(KS.mode==='normal'||KS.mode==='fallen'||KS.mode==='air')&&!KS.riding&&hitKnight(e.clientX,e.clientY);
 if(onK&&KS.mode!=='air'){setNDC(e.clientX,e.clientY);if(!ray.intersectObject(K.hit,false).length&&hitObj(e.clientX,e.clientY))onK=false;}
 controls.azV=controls.elV=0;const pt0=performance.now();
 const onP=!onK&&!armed&&!S.dead?hitPerson(e.clientX,e.clientY):null;const pS=!!onP&&hitSure();   // pS: the touch began on the person, not merely near
 const onO=!onK&&!onP&&!armed&&!S.dead?hitMovable(e.clientX,e.clientY):null;
 const d0=downInfo={x:e.clientX,y:e.clientY,t:T,pt:pt0,onK,onP,pS,onO,moved:false,holding:false,swipe:false,id:e.pointerId,hist:[{t:pt0,x:e.clientX,y:e.clientY}]};
 if(onK&&KS.mode==='air'){downInfo.holding=true;startHold();moveHold(e.clientX,e.clientY);}
 else if(onK){holdRing(e.clientX,e.clientY,true);d0.lp=setTimeout(()=>{holdRing(0,0,false);if(downInfo===d0&&!d0.holding&&!d0.swipe&&!d0.moved&&d0.onK&&!S.dead&&(KS.mode==='normal'||KS.mode==='fallen')){d0.holding=true;startHold();moveHold(d0.cx||d0.x,d0.cy||d0.y);$('#hint').style.opacity=0;}},250);}
 else if(onP){holdRing(e.clientX,e.clientY,true);d0.lp=setTimeout(()=>{holdRing(0,0,false);if(downInfo===d0&&!d0.holding&&!d0.swipe&&!d0.moved&&canLift(d0.onP)){d0.holding=true;d0.npc=d0.onP;startNpcHold(d0.onP);moveNpcHold(d0.cx||d0.x,d0.cy||d0.y);}},250);}
 else if(onO){holdRing(e.clientX,e.clientY,true);d0.lp=setTimeout(()=>{holdRing(0,0,false);if(downInfo===d0&&!d0.holding&&!d0.moved&&d0.onO){d0.holding=true;d0.obj=d0.onO;startObjHold(d0.onO);moveObjHold(d0.cx||d0.x,d0.cy||d0.y);}},250);}
 closeMenu();});
canvas.addEventListener('pointermove',e=>{const p=ptrs.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;controls.lastTouch=T;
 if(ptrs.size===2){const [a,b]=[...ptrs.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);if(pinch0>0){camZoom(pinch0/d);pinch0=d;}if(freeActive())freeTwo(a,b);return;}
 if(!downInfo||downInfo.id!==e.pointerId)return;
 downInfo.cx=e.clientX;downInfo.cy=e.clientY;
 const now=performance.now();downInfo.hist.push({t:now,x:e.clientX,y:e.clientY});while(downInfo.hist.length>2&&now-downInfo.hist[0].t>140)downInfo.hist.shift();
 const onSome=downInfo.onK||(downInfo.onP&&downInfo.pS);   // a drag that begins beside a person turns the camera at once; only one that begins on them can be a flick
 if(!downInfo.moved&&!downInfo.holding&&!downInfo.swipe&&Math.hypot(e.clientX-downInfo.x,e.clientY-downInfo.y)>(onSome?14:8)){clearTimeout(downInfo.lp);holdRing(0,0,false);
  if(onSome&&now-downInfo.pt<200)downInfo.swipe=true; // a quick swipe that starts on someone may be a flick
  else{downInfo.moved=true;downInfo.onK=false;downInfo.onP=null;downInfo.onO=null;}}
 if(downInfo.swipe&&!downInfo.holding&&now-downInfo.pt>360){downInfo.swipe=false;downInfo.moved=true;downInfo.onK=false;downInfo.onP=null;}
 if(downInfo.holding){downInfo.moved=true;if(downInfo.npc)moveNpcHold(e.clientX,e.clientY);else if(downInfo.obj)moveObjHold(e.clientX,e.clientY);else moveHold(e.clientX,e.clientY);return;}
 if(downInfo.moved&&!downInfo.swipe){if(freeActive())freePan(e.clientX,e.clientY,dx,dy,now);else orbitBy(dx,dy,now);}});
function orbitBy(dx,dy,now){const ka=3.0/Math.max(320,innerWidth),ke=1.6/Math.max(480,innerHeight);const da=-dx*ka,de=dy*ke;controls.az+=da;controls.el=clamp(controls.el+de,(SPACE.alt||0)>60?-1.3:.04,(SPACE.alt||0)>60?1.45:1.1);controls.azV=controls.elV=0;
 const dtm=clamp(now-(controls.lastMove||now-16),6,60);controls.lastMove=now;const fa=da/dtm*16.7,fe=de/dtm*16.7;controls.vA=(controls.vA||0)*.4+fa*.6;controls.vE=(controls.vE||0)*.4+fe*.6;}
function swipeVel(d){const h=d.hist;if(!h||h.length<2)return null;const last=h[h.length-1];let s0=h[0];for(const q of h){if(last.t-q.t<=90){s0=q;break;}}const dt=(last.t-s0.t)/1000;if(dt<.008)return null;const x=(last.x-s0.x)/dt,y=(last.y-s0.y)/dt;return {x,y,sp:Math.hypot(x,y)};}
function endPtr(e){holdRing(0,0,false);const had=ptrs.has(e.pointerId);ptrs.delete(e.pointerId);if(ptrs.size<2){pinch0=0;FREECAM.ang=null;}if(downInfo&&downInfo.id===e.pointerId&&downInfo.moved&&!downInfo.holding)freeRelease();if(!had||!downInfo||downInfo.id!==e.pointerId)return;const d=downInfo;downInfo=null;clearTimeout(d.lp);
 if(d.holding){if(d.npc)releaseNpcHold();else if(d.obj)releaseObjHold();else if(KS.mode==='held')releaseHold();return;}
 if(d.swipe&&!d.moved){d.hist.push({t:performance.now(),x:e.clientX,y:e.clientY});const v=swipeVel(d);const far=Math.hypot(e.clientX-d.x,e.clientY-d.y);
  if(v&&v.sp>850&&far>40){if(d.onK&&(KS.mode==='normal'||KS.mode==='fallen')&&!KS.riding)flickJob(v.x,v.y);else if(d.onP&&canLift(d.onP))flickNpc(d.onP,v.x,v.y);}return;}
 if(d.moved){if(performance.now()-(controls.lastMove||0)<70){controls.azV=clamp(controls.vA||0,-.07,.07)*.85;controls.elV=clamp(controls.vE||0,-.035,.035)*.6;}controls.vA=controls.vE=0;return;}
 if(armed==='wrath'){const tp=hitPerson(e.clientX,e.clientY)||(!S.dead&&hitKnight(e.clientX,e.clientY)?'job':null);setArmed(null);if(tp)openWrath(tp);else toast('Nobody there. Wrath put away.');return;}
 if(armed){const p=hitGround(e.clientX,e.clientY);if(p){if(armed==='bolt')strike(p.x,p.z);else if(armed==='apple'){dropApple(p.x,p.z);stat('applesDropped');}else if(armed==='place'&&pendingCreate){const desc=pendingCreate;pendingCreate=null;createThing(desc,'visitor',new THREE.Vector3(p.x,0,p.z));}}if(!(STICKY_ARM[armed]&&p))setArmed(null);return;}
 if(INSPECT.on){inspectAt(e.clientX,e.clientY);return;}
 if(S.dead)return;
 if(d.onK&&KS.mode==='normal'){openMenu();return;}
 {const uf=ufoAt(e.clientX,e.clientY);if(uf){openUfo(uf);return;}}
 if(tapEvidence(e.clientX,e.clientY))return;
 const o=hitObj(e.clientX,e.clientY);if(o&&(KS.mode==='normal'||(o.person&&o.alive))){openObjMenu(o,e.clientX,e.clientY);return;}
 {const now=performance.now();if(endPtr.lastTap&&now-endPtr.lastTap.t<320&&Math.hypot(e.clientX-endPtr.lastTap.x,e.clientY-endPtr.lastTap.y)<40){endPtr.lastTap=null;clearTimeout(endPtr.walkT);if(T-(endPtr.walkAt||-9)<.8){clearQ();}recenterCam();return;}endPtr.lastTap={t:now,x:e.clientX,y:e.clientY};}
 if(INC.on&&INC.o&&!menuOpen){const p=hitGround(e.clientX,e.clientY);if(p&&Math.hypot(p.x,p.z)<WR-1)incMove(p);return;}
 if(false&&KS.mode==='normal'&&!KS.riding&&!menuOpen){const p=hitGround(e.clientX,e.clientY);if(p&&Math.hypot(p.x,p.z)<WR-1){clearTimeout(endPtr.walkT);endPtr.walkT=setTimeout(()=>{if(KS.mode!=='normal')return;if(endPtr.dbl)return;userAct();if(KS.sleeping){wake(true);say(pick(['Hm? Where are we going…','Ugh. Fine.']));}if(KS.carry||KS.fight)return;if(KS.bundle){say(pick(["Hang on, my arms are full.",'One sec, let me drop this first.']));return;}if(refuses('go where the god pointed')){marker(p);if(Math.random()<.4){let ox=2*KS.pos.x-p.x,oz=2*KS.pos.z-p.z;const r=Math.hypot(ox,oz);if(r>WR-1.5){ox*=(WR-1.5)/r;oz*=(WR-1.5)/r;}setTimeout(()=>{if(KS.mode==='normal'&&!KS.cur){Q(A.walk(ox,oz));}},1600);AUTO.owed={what:'walk where the god pointed',opposite:true,t:T+Rn(40,90)};}return;}const g=godInit();if(g.trust<40&&g.awe>70)setEmotion('scared',1,20);clearQ();endPtr.walkAt=T;Q(...toStand(),A.walk(p.x,p.z),A.fn(faceCamera));KS.nextAuto=T+25;marker(p);},0);}}}
function recenterCam(){controls.lastTouch=T;CAMGO={az:KS.yaw,el:.32,r:Math.max(3.6,Math.min(controls.r,6)),t:0};}
let CAMGO=null;
function holdRing(x,y,on){const r=$('#holdRing');if(!on){r.classList.remove('on');return;}r.style.left=x+'px';r.style.top=y+'px';r.classList.remove('on');void r.offsetWidth;r.classList.add('on');}
canvas.addEventListener('pointerup',endPtr);canvas.addEventListener('pointercancel',endPtr);
canvas.addEventListener('wheel',e=>{e.preventDefault();if(T-controls.lastTouch>.5||!(camPin.w>0))camPin(e.clientX,e.clientY);camPin.w=1;camZoom(Math.exp(e.deltaY*.001));controls.lastTouch=T;},{passive:false});
/* ---------- the god's voice: words appear in the sky, the world hushes, Job looks up ---------- */
function lookUp(sec){KS.lookSkyUntil=T+(sec||4);attend(sec||4);}
const FATE={narrating:null,t:0};
function fateCard(kind,head,narr){const c=$('#fateCard');$('#fcK').textContent=kind==='fortune'?'🍀 Fortune':'⛈️ Trouble';c.classList.toggle('trouble',kind!=='fortune');
 $('#fcH').textContent=head||(kind==='fortune'?'Fortune smiles':'Trouble comes');$('#fcN').textContent=narr||'';$('#fcN').style.whiteSpace='pre-line';c.classList.add('show');clearTimeout(FATE.t);
 const txt=((head?head.replace(/[.!?]?$/,'.')+' ':'')+String(narr||'').split('\n\n')[0]).trim();FATE.narrating=narrate(txt);
 FATE.narrating.then(()=>{clearTimeout(FATE.t);FATE.t=setTimeout(()=>c.classList.remove('show'),4000+txt.length*35);});}
async function narrate(text){let stop;const cancel=new Promise(r=>{stop=r;});FATE.stop=()=>{stop();};try{if(!VOICE.on||!text)return;if(JV.state!=='ready'||!AU.ctx){await Promise.race([new Promise(r=>setTimeout(r,2500+text.length*45)),cancel]);return;}duck(true);await Promise.race([jvSpeak(text,{narrator:true}),cancel]);}catch(e){}finally{if(FATE.stop)FATE.stop=null;}}
function stopNarration(){if(!FATE.stop)return;try{JV.turn=(JV.turn||0)+1;jvStop();VOICE.speaking=false;duck(false);}catch(e){}const f=FATE.stop;FATE.stop=null;f();}
function godSpeaks(text){const el=$('#godText');el.textContent=text.length>140?text.slice(0,137)+'…':text;el.classList.remove('show');void el.offsetWidth;el.classList.add('show');clearTimeout(godSpeaks.t);godSpeaks.t=setTimeout(()=>el.classList.remove('show'),Math.min(9000,2600+text.length*70));
 try{const c=AU.ctx;if(c){const t0=c.currentTime,g=c.createGain();g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(.16,t0+.35);g.gain.exponentialRampToValueAtTime(.001,t0+3.2);g.connect(AU.master);
  for(const [f,ty] of [[55,'sine'],[82.4,'sine'],[110,'triangle'],[329.6,'sine']]){const o=c.createOscillator();o.type=ty;o.frequency.value=f;const og=c.createGain();og.gain.value=f>300?.08:f>100?.35:1;o.connect(og);og.connect(g);o.start(t0);o.stop(t0+3.3);}}}catch(e){}
 W.flash=Math.max(W.flash||0,.12);
 if(KS.mode==='normal'&&!KS.sleeping){lookUp(3+Math.min(5,text.length/25));const g=godInit();if(!KS.walking&&!KS.queue.length&&!KS.cur){if(g.awe>75&&g.trust<35&&Math.random()<.35)Q(A.base('kneel'),A.wait(2.5),A.base('stand'));}}}
function marker(p){for(let i=0;i<10;i++){const a=i/10*TAU;emit('glow',new THREE.Vector3(p.x+Math.cos(a)*.25,(p.y||gY(p.x,p.z))+.08,p.z+Math.sin(a)*.25),new THREE.Vector3(Math.cos(a)*.3,.05,Math.sin(a)*.3),.7,.12,'#7fc4ff',0,.95);}}

/* ---------- radial menus ---------- */
const MENU=[['💬','Talk','talk'],['✋','Pat','pat'],['🌸','Flower','flower'],['👉','Poke','poke'],['🙌','High five','highfive'],['💃','Dance','dance'],['🛡️','Armor','armor']];
let menuOpen=false,menuAnchor=null;const menuEl=$('#menu');
function buildMenu(items,onPick){menuEl.innerHTML='';items.forEach(([ic,lb,k])=>{const b=document.createElement('button');b.className='mi glass';b.innerHTML=ic+'<small>'+lb+'</small>';b.addEventListener('click',ev=>{ev.stopPropagation();sfx('ui');closeMenu();onPick(k);});menuEl.appendChild(b);});}
const MENU_MAIN=[['💬','Talk','talk'],['✋','Pat','pat'],['🙌','High five','highfive'],['•••','More','more']];
function openMenu(more){if(!more&&KS.sleeping&&!DRM.on){buildMenu([['🌙','His dream','dream'],['⏰','Wake him','wakeup'],['💬','Whisper','talk']],k=>{userAct();if(k==='dream')enterDream();else if(k==='wakeup'){wake(true);}else interact(k);});menuAnchor=()=>bodyCenter();menuOpen=true;requestAnimationFrame(()=>menuEl.classList.add('open'));positionMenu();sfx('pop');return;}if(!more&&KS.swimming){buildMenu([['🤿','Dive','dive'],['💬','Talk','talk'],['🏖️','Get out','getout']],k=>{userAct();if(k==='dive'){if(!jobDive())say('Hold on, I just came up!');}else if(k==='getout'){const sh=new THREE.Vector3(KS.pos.x-LAKE.pos.x,0,KS.pos.z-LAKE.pos.z);if(sh.lengthSq()<.01)sh.set(1,0,0);sh.setLength(LAKE.r+.9);clearQ();Q(A.walk(LAKE.pos.x+sh.x,LAKE.pos.z+sh.z));}else interact(k);});menuAnchor=()=>bodyCenter();menuOpen=true;requestAnimationFrame(()=>menuEl.classList.add('open'));positionMenu();sfx('pop');return;}const items=more?[['🌸','Flower','flower'],['💃','Dance','dance'],['👉','Poke','poke'],['🛡️',ARMOR.on?'Armor off':'Armor on','armor']]:MENU_MAIN;
 buildMenu(items,k=>{if(k==='more'){setTimeout(()=>openMenu(true),60);return;}interact(k);});menuAnchor=()=>bodyCenter();menuOpen=true;requestAnimationFrame(()=>menuEl.classList.add('open'));attend(8);positionMenu();sfx('pop');}
const USE_LABEL={romance:['💞','Romance'],eat:['😋','Eat'],drink:['🥤','Drink'],ride:['🏇','Ride'],sit:['🪑','Sit'],sleep:['😴','Sleep'],play:['🎾','Play'],open:['🗝️','Open'],train:['⚔️','Train'],pet:['🤗','Pet'],talk:['💬','Talk'],hug:['🫂','Hug'],fight:['⚔️','Fight'],flee:['🏃','Run'],look:['👀','Look']};
function openObjMenu(o){const jobFree=KS.mode==='normal';const uses=jobFree?objectUses(o).filter(u=>u!=='flee'):[];const items=uses.slice(0,o.person?2:3).map(u=>[USE_LABEL[u][0],USE_LABEL[u][1],u]);if(o.person){items.unshift(['💬','Speak to '+((o.spec.name||'them').split(' ')[0]),'speakto']);items.push(['📖','Their page','vpage']);}else items.push(['🗑️','Remove','remove']);
 buildMenu(items,k=>{userAct();if(k==='speakto'){startTalk(o);return;}if(k==='vpage'){openPersonPage(o);return;}if(k==='remove'){removeObj(o);addEvent('The visitor made the '+(o.spec.name||'thing')+' vanish.');return;}clearQ();if(KS.sleeping)wake(false);if(!useObject(o,k))say("I can't really do that with it.");else if(k!=='romance'&&Math.random()<.5)say(pick(['Sure!','On it.','Okay, okay.',"Let's see…"]));});
 menuAnchor=()=>o.g.position.clone().add(new THREE.Vector3(0,Math.min(o.size.y,1.6)*.6,0));menuOpen=true;requestAnimationFrame(()=>menuEl.classList.add('open'));positionMenu();sfx('pop');}
function closeMenu(){if(!menuOpen)return;menuOpen=false;menuEl.classList.remove('open');}
function positionMenu(){if(!menuAnchor)return;const c=menuAnchor().project(camera);let x=(c.x*.5+.5)*innerWidth,y=(-c.y*.5+.5)*innerHeight;const n=menuEl.children.length,R=n<=4?84:n===5?96:110,span=n<=4?120:n===5?150:33*(n-1),hw=R*Math.sin(Math.min(90,span/2)*Math.PI/180)+30;x=clamp(x,Math.max(110,hw),innerWidth-Math.max(120,hw));   // six or more: a wider bow, or they lie on top of each other
 let top=R+102;try{const fb=FREECAM.btn&&FREECAM.btn.getBoundingClientRect();if(fb&&fb.width&&x-hw<fb.right+4)top=Math.max(top,fb.bottom+R+30);}catch(e){}y=clamp(y,Math.min(top,innerHeight-140),innerHeight-140);   // the whole bow stays on the screen, under the top bar and clear of the button below it
 [...menuEl.children].forEach((b,i)=>{const a=(-90-span/2+i*(span/Math.max(1,n-1)))*Math.PI/180;b.style.left=(x+Math.cos(a)*R)+'px';b.style.top=(y+Math.sin(a)*R)+'px';});}

/* ---------- powers ---------- */
let pendingCreate=null;
function setArmed(k){armed=k;($('#pWrath')||document.createElement('i')).classList.toggle('on',k==='wrath');$('#pBolt').classList.toggle('on',k==='bolt');($('#pApple')||document.createElement('i')).classList.toggle('on',k==='apple');$('#pCreate').classList.toggle('on',k==='place');}
$('#pBolt').addEventListener('click',()=>{audioInit();userAct();setArmed(armed==='bolt'?null:'bolt');});
$('#pMiracle').addEventListener('click',()=>{audioInit();userAct();openMiracles();});
$('#pVillage').addEventListener('click',()=>{audioInit();userAct();openVillage();});
$('#pWrath').addEventListener('click',()=>{audioInit();userAct();setArmed(armed==='wrath'?null:'wrath');});
if($('#pApple'))$('#pApple').addEventListener('click',()=>{audioInit();userAct();setArmed(armed==='apple'?null:'apple');});
$('#pRain').addEventListener('click',()=>{audioInit();userAct();const i=(WEATHERS.indexOf(W.weather)+1)%WEATHERS.length;const w=WEATHERS[i];setWeather(w);
 if(w!=='clear'){addEvent('The visitor changed the weather to '+w+'.');if(KS.mode==='normal'&&!KS.sleeping){attend(5);KS.nextAuto=Math.min(KS.nextAuto,T+3);setTimeout(()=>{if(!reactAI('The weather just turned to '+w+'. The visitor controls the weather.',.1))cannedThought(w==='snow'?'snow':'rain');},2500);}}});
$('#pTime').addEventListener('click',()=>{audioInit();userAct();presetIdx=(presetIdx+1)%PRESETS.length;$('#pTime').firstChild.nodeValue=PICON[presetIdx];$('#pTimeLbl').textContent=PLABEL[presetIdx];envTimer=0;});
$('#pCreate').addEventListener('click',()=>{audioInit();userAct();openSheet('createSheet');setTimeout(()=>$('#createIn').focus(),120);});
$('#pFate').addEventListener('click',()=>{audioInit();userAct();openSheet('fateSheet');});
document.querySelectorAll('#createSheet .ex').forEach(b=>b.addEventListener('click',()=>{$('#createIn').value=b.textContent;}));
$('#createGo').addEventListener('click',()=>{const v=$('#createIn').value.trim();if(!v)return;closeSheets();$('#createIn').value='';pendingCreate=v;setArmed('place');});
$('#createNow').addEventListener('click',()=>{const v=$('#createIn').value.trim();if(!v)return;closeSheets();$('#createIn').value='';createThing(v,'visitor');});
$('#fateGood').addEventListener('click',()=>{const v=$('#fateIn').value.trim();closeSheets();$('#fateIn').value='';fate('fortune',v);});
$('#fateBad').addEventListener('click',()=>{const v=$('#fateIn').value.trim();closeSheets();$('#fateIn').value='';fate('trouble',v);});
let toastT;function toast(t){const el=$('#toast');el.textContent=t;el.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>el.classList.remove('show'),Math.max(2200,String(t).length*50));}   // a long message stays long enough to be read
function openSheet(id){closeSheets();$('#'+id).classList.add('open');sfx('ui');}
function closeSheets(){document.querySelectorAll('.sheetWrap').forEach(s=>s.classList.remove('open'));}
document.querySelectorAll('.sheetWrap').forEach(w=>w.addEventListener('click',e=>{if(e.target===w&&w.id!=='startMenu')w.classList.remove('open');}));
document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',closeSheets));

/* ================= speech & thought display ================= */
const thinkEl=$('#think'),subEl=$('#sub');const BUB={until:0,thinkText:'',mode:null};let subT;
const capEl=$('#cap');const CAP={q:[],who:'',anchor:null,until:0,on:false,thought:false};
function capSplit(t){t=String(t).replace(/\s+/g,' ').trim();const sents=t.split(/(?<=[.!?…])\s+/);const out=[];let cur='';
 for(let s0 of sents){const pieces=s0.length>110?s0.split(/(?<=[,;:—])\s+/):[s0];for(const p of pieces){if(cur&&(cur+' '+p).length>95){out.push(cur);cur=p;}else cur=cur?cur+' '+p:p;}}if(cur)out.push(cur);return out;}
function caption(who,text,anchor,opts={}){if(!text)return;try{(window.__SAYLOG=window.__SAYLOG||[]).push({t:Math.round(RT),k:opts.thought?'thought':'cap',x:String(text).slice(0,160),a:KS.cur&&KS.cur.name||''});if(window.__SAYLOG.length>400)window.__SAYLOG.shift();}catch(e){}if(!SET_SUBS&&!opts.force)return;CAP.q=capSplit(text);CAP.who=who||'';CAP.anchor=anchor;CAP.on=true;CAP.thought=!!opts.thought;capNext();}
function capNext(){if(!CAP.q.length){capEl.classList.remove('show');CAP.on=false;return;}let c=CAP.q.shift();const isT=CAP.thought||c.startsWith('💭 ');if(c.startsWith('💭 '))c=c.slice(3);
 capEl.className=isT?'thought':'';capEl.innerHTML=(CAP.who&&!isT?'<span class="who">'+esc(CAP.who)+'</span>':'')+(isT?'💭 ':'')+esc(c.replace(/^\p{Extended_Pictographic}\s*/u,m=>isT&&m.trim()==='💭'?'':m));void capEl.offsetWidth;capEl.classList.add('show');CAP.until=RT+Math.max(1.8,c.length/13.5)+.35;}
function jobHeadAnchor(){return headWorld().clone().add(new THREE.Vector3(0,.34,0));}
function objAnchor(o){return ()=>o.g.position.clone().add(new THREE.Vector3(0,(o.size?Math.min(o.size.y,2.4):1.6)+.3,0));}
function updCaption(){if(!CAP.on)return;if(RT>CAP.until)capNext();}
function showSub(who,text,other){if(other&&who==='You')return;if(other&&who==='Fate'){subEl.className='glass show';subEl.textContent=text;clearTimeout(subT);subT=setTimeout(()=>subEl.classList.remove('show'),4000+text.length*45);return;}
 if(!other)caption('',text,jobHeadAnchor);else caption(who,text,null);}
function say(t,opts={}){if(!t)return;try{(window.__SAYLOG=window.__SAYLOG||[]).push({t:Math.round(RT),k:'say',x:String(t).slice(0,140),a:KS.cur&&KS.cur.name||''});if(window.__SAYLOG.length>400)window.__SAYLOG.shift();}catch(e){}KS.speakingUntil=T+1.6+t.length*.06;caption('',t,jobHeadAnchor);if(SET_SUBS){thinkEl.classList.remove('show');BUB.mode='talk';BUB.until=T+1.2+t.length*.06;}else{thinkEl.className='talk show';thinkEl.innerHTML='💬';BUB.until=T+1.5+t.length*.05;BUB.mode='talk';}if(!opts.silent)speakLine(t);}
function think(icon,text){try{if(text)(window.__SAYLOG=window.__SAYLOG||[]).push({t:Math.round(RT),k:'think',x:String(text).slice(0,140)});}catch(e){}if((BUB.mode==='talk'&&T<BUB.until)||CAP.on)return;if(text&&SET_SUBS){caption('',(icon?icon+' ':'')+text,jobHeadAnchor,{thought:true});}   // the words go to the box at the side; over his head only the small sign
 thinkEl.className='show';thinkEl.innerHTML=icon||'💭';BUB.thinkText=text||'';BUB.until=T+7;BUB.mode='think';}
function thinkingDots(){thinkEl.className='talk show';thinkEl.innerHTML='<span class="dots"><span>·</span><span>·</span><span>·</span></span>';BUB.until=T+30;BUB.mode='dots';}
thinkEl.addEventListener('click',()=>{if(BUB.mode==='think'&&BUB.thinkText){thinkEl.classList.remove('show');BUB.mode=null;tkOpen(true);}});
function updBubble(){updCaption();if(!BUB.mode)return;if(T>BUB.until){thinkEl.classList.remove('show');BUB.mode=null;return;}const h=headWorld().clone();h.y+=.42;const v=h.project(camera);if(v.z>1){thinkEl.style.opacity=0;return;}thinkEl.style.opacity='';
 const x=clamp((v.x*.5+.5)*innerWidth,40,innerWidth-80),y=clamp((-v.y*.5+.5)*innerHeight,110,innerHeight-140);thinkEl.style.left=x+'px';thinkEl.style.top=y+'px';}
const CANNED={rain:[['🌧️','Rain again. Bench under the oak it is.'],['🌧️','Smells like wet earth. I kind of love that.']],snow:[['❄️','Snow! My toes are going to hate this.'],['⛄','Everything goes so quiet when it snows.']],lonely:[['🥺','…anyone out there?'],['🥺','Quiet today. Too quiet.']],night:[['✨','Stars are loud tonight.'],['🌙','Moon looks like a hook tonight.']],day:[['⚔️','Good light for practice.'],['🌼','The flowers are winning this year.']],dusk:[['🌅','Best part of the day, right here.'],['🌇','Sky\'s on fire again.']],sleepy:[['😴','Could close my eyes for a bit…']]};
function cannedThought(kind){const k=kind||(KS.sleeping?null:S.needs.energy<30?'sleepy':W.night>.6?'night':W.dusk>.5?'dusk':'day');if(!k||!CANNED[k])return;const [i,t]=pick(CANNED[k]);think(i,t);}
function esc(s){const d=document.createElement('div');d.textContent=s==null?'':String(s);return d.innerHTML;}
let SET_SUBS=true;let SET_MATURE=true;try{SET_MATURE=localStorage.getItem('job.mature')!=='0';}catch(e){}

