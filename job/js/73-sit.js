/* ================= sitting down =================
   Without a chair nobody could sit: "sitting alone by the lake" stood there with folded arms, a family "sitting in front of the house" half crouched as if hiding.
   Now whoever sits, rests, reads, eats or fishes on the ground sits on it: legs crossed, or knees up with the arms round them. And the words on the card fit what is there:
   no fence is mended where there is none, nobody sweeps a doorstep while sitting at the table, nobody sits outside on the seventh floor. ================= */
const GS={ok:0,bad:0,n:0,
 P:{a:{thigh_l:[.5839,.2206,-.1317,.7701],calf_l:[.8025,-.3477,.4356,.213],foot_l:[-.3646,.1346,.1247,.9129],thigh_r:[.5461,-.2116,.1918,.7875],calf_r:[.7613,.3999,-.4253,.2822],foot_r:[-.2423,.0269,-.0761,.9668]},
  b:{spine_01:[.0138,0,0,.9999],spine_02:[.0944,.0001,.0002,.9955],spine_03:[.1449,.0003,.0003,.9894],neck_01:[-.0693,-.0002,-.0003,.9976],Head:[-.1391,.0946,-.0161,.9856],upperarm_l:[.1107,.155,-.8076,.5581],lowerarm_l:[.42,.2855,-.3702,.7779],thigh_l:[.1813,.2042,-.0672,.9596],calf_l:[.8444,-.1323,.1746,.4889],foot_l:[-.3778,.0304,-.0657,.923],upperarm_r:[.1391,-.1606,.8677,.4493],lowerarm_r:[.3182,-.3073,.2667,.8562],thigh_r:[.1754,-.1364,.0835,.9714],calf_r:[.8565,.1013,-.0982,.4964],foot_r:[-.3816,.0807,.0031,.9208]}},
 D:[0,-.2115,-.4185],
 // the words that mean somebody is sitting, whatever else they do; and what people do crouched that is really sitting
 W:/^(sitting|resting|reading(?! a script)|thinking the day over|listening to (a|the) story|telling (a|the children a) story|whittling|drawing (at|in)|knitting|sewing|folding napkins|mending (clothes|the nets|nets|socks)|counting the day|taking shelter|sheltering|taking it easy|having (breakfast|supper)|eating at home)\b/,
 A:/^(home|rest|eat|eathome|alone|lean|bench|shelter|fam|jail|fishing|storytime|listen|wander)$/,NO:/^(wash|sweep|tidying|fixing|digging|picking|gather|search|petting|making a fuss|pray|kneel|building|pulling|planting|driving)/,
 K:{idle:1,fold:1,lantern:1,nod:1,no:1,talk:2,crouch:3,interact:1,work:1},LP:/^(eatb|hold|type|bzfine|bzwrite|mug|cower|phone)$/};
/* the ways to sit on the ground, made once out of the way they sit on a chair: the same breathing and the same talking hands, other legs */
function gsClips(){if(GS.ok)return GS.ok>0;const C=CH.clips,S=C&&C.Sitting_Idle_Loop,H=C&&(C.Sitting_Talking_Loop||S);if(!S||!CRW_AMAP)return false;GS.ok=-1;try{
  const q0=new THREE.Quaternion(),q1=new THREE.Quaternion(),qt=new THREE.Quaternion();
  const mk=(name,from,P)=>{C[name]=new THREE.AnimationClip(name,from.duration,from.tracks.map(t=>{const i=t.name.lastIndexOf('.'),n=t.name.slice(0,i),w=t.name.slice(i+1);
    if(n==='pelvis'&&w==='position'){const v=Float32Array.from(t.values);for(let j=0;j<v.length;j+=3)for(let k=0;k<3;k++)v[j+k]+=GS.D[k];return new THREE.VectorKeyframeTrack(t.name,Array.from(t.times),Array.from(v));}
    const p=w==='quaternion'&&P[n];if(!p)return t;const v=[];q0.fromArray(t.values,0).invert();qt.fromArray(p).normalize();
    for(let j=0;j<t.values.length;j+=4){q1.fromArray(t.values,j).premultiply(q0).premultiply(qt);v.push(q1.x,q1.y,q1.z,q1.w);}return new THREE.QuaternionKeyframeTrack(t.name,Array.from(t.times),v);}));};
  mk('Sit_ground_a',S,GS.P.a);mk('Sit_ground_b',S,GS.P.b);mk('Sit_ground_t',H,GS.P.a);GS.ok=1;}catch(e){softErr('sitting',e);}return GS.ok>0;}
/* 2: their words say they sit. 1: they sit when they would crouch. 0: neither */
function gsWant(o,l){if(o.__gsL===l.label&&o.__gsA===l.act)return o.__gsV;const s=o.__gsL=l.label,a=o.__gsA=l.act;return o.__gsV=typeof s!=='string'?0:GS.W.test(s)?2:(GS.A.test(a||'')?!GS.NO.test(s):a==='bgo'&&/television/.test(s))?1:0;}
function gsSit(o,kind){const l=o.life;if(!l||l.stage!=='do'||o.moving||o.seated&&!(o.__tvs&&kind==='crouch')||!o.person||o.bb||o.talking||o.held||o.air||o.carried||o.__ev||o.__pair||o.downT>0||o.dying>0||o.__wet||o.__sea||o.__lf)return false;
 const V=gsWant(o,l);if(!V||V===1&&kind!=='crouch')return false;if(o.__hl&&o.__hl.chair||o.ageStage==='baby')return false;return !o.lpose||GS.LP.test(o.lpose);}
function gsAct(o,n){const c=CH.clips[n],a=o.mixer.clipAction(c);a.reset();a.timeScale=1;a.setLoop(THREE.LoopRepeat,Infinity);a.clampWhenFinished=false;a.time=((o.id||0)*.37)%c.duration;a.play();if(o.act&&o.act!==a)o.act.crossFadeTo(a,.55,false);o.act=a;o.curA=n;GS.n++;}
function gsName(o,kind){return kind==='talk'?'Sit_ground_t':o.lpose||((o.id||0)*7+(o.__gsL||'').length)%5<3?'Sit_ground_a':'Sit_ground_b';}
const gsDown=o=>!!o.curA&&o.curA.charCodeAt(4)===103&&o.curA.startsWith('Sit_');   // ("Sit_g…")
// down by way of the knees, and up again the same way, when somebody can see it
{const f=playObj;playObj=function(o,kind,once){if(GS.bad<8&&!once&&GS.K[kind]&&o&&o.life&&o.mixer&&!o.moving)try{const dn=gsDown(o);if((dn||o.life.stage==='do')&&(GS.ok>0||gsClips())){const s=gsSit(o,kind);if(s){const n=gsName(o,kind);if(o.curA===n){o.__gsT=0;return;}
    if(!dn&&CRW.wk!==o&&o._vis!==false&&!o._slow&&!(o.__gsT>T-1)){o.__gsT=T+.3;return f.call(this,o,'crouch');}if(o.__gsT>T&&CRW.wk!==o)return;gsAct(o,n);return;}
   if(dn&&o._vis!==false&&!o._slow&&!o.held&&!o.air&&(!o.seated||kind==='crouch')){o.__gsT=T+.3;return f.call(this,o,'crouch');}if(o.__gsT>T&&kind!=='crouch'&&o.curA==='Crouch_Idle_Loop')return;}}catch(e){GS.bad++;softErr('sit',e);}return f.apply(this,arguments);};}
/* somebody drawn as a stand-in: are they sitting on the ground? Asked for each of them a few times a second only */
function gsFar(c,o){if(((CRW.gf=CRW.gf||0)+(o.id||0))%12===0||c.gs===undefined){const k=o.lifeAnim||'idle';c.gs=!!(GS.K[k]&&gsSit(o,k));}return c.gs;}

/* ---------- a place to sit in front of a tent: beside its steps, not in them; next to the cooking pot, not on it; not against the lamp post ---------- */
function gsYard(x,z,o){for(const Y of ydNear(x,z)){const dx=x-Y.x,dz=z-Y.z,r=Y.rec;if(dx*dx+dz*dz>9||!r)continue;const f=r.f||1,lx=dx*Y.cos-dz*Y.sin,lz=dx*Y.sin+dz*Y.cos;if(lz<.8*f)continue;
  let s=0;if(r.stp&&Math.abs(lx)<.66&&lz<.96*f+.3+r.stp*.26)s=lx>.04||lx>=-.04&&(o.id||0)%2?1:-1;else if(Math.hypot(lx+.95*f,lz-1.35*f)<.45)s=-1;else if(Math.hypot(lx-.8*f,lz-f)<.3)s=1;else continue;
  const w=s<0?ydW(Y,-Math.max(.74,.95*f-.2),1.35*f+.5):ydW(Y,Math.max(.8,.8*f),Math.max(lz,f+.45));return plcWet(w.x,w.z,.3)||bldAt(w.x,w.z,.2)?null:w;}return null;}
{const f=plcGo;plcGo=function(o,x,z,lab,run){try{const l=o.life;if(YD.n&&l&&/^(fam|home|eathome|alone|chores|garden|rest)$/.test(l.act||'')){const w=gsYard(x,z,o);if(w){x=w.x;z=w.z;}}}catch(e){softErr('yard spot',e);}return f.call(this,o,x,z,lab,run);};}

/* whoever lives in a house eats at its table, on a chair if one is free, not on the floor beside it */
{const f=plcDoor;plcDoor=function(o,act){try{const h=act==='eathome'&&o.spec.homeShared,B=typeof h==='string'&&/^b\d+$/.test(h)&&BLD.byId.get(+h.slice(1));if(B&&B.stage>=5&&B.k!=='tower'&&B.K.spots&&B.K.spots.sit&&!(o.__hl&&o.__hl.chair)&&bldGoUse(o,B,'home')){const l=o.life;l.fs=null;l.fl='eating at home';l.label='going home to eat';return;}}catch(e){softErr('table',e);}return f.apply(this,arguments);};}

/* kept in by the weather, whoever has a house sits down at its table as long as there is a chair free, not on the floor between the beds */
{const f=npcStart;npcStart=function(o){const r=f.apply(this,arguments);try{const l=o&&o.life,h=l&&l.act==='shelter'&&l.stage==='go'&&!WZ.sh&&o.spec.homeShared;if(typeof h==='string'&&/^b\d+$/.test(h)&&!isBaby(o)&&!(o.__hl&&o.__hl.chair)&&Math.random()<.75){const B=BLD.byId.get(+h.slice(1));
  if(B&&B.stage>=5&&B.k!=='tower'&&B.K.spots&&B.K.spots.sit&&bldGoUse(o,B,'home')){const w=W.snow>.5?'snow':'rain';o.run=!isElder(o);l.fs=null;l.label='going home out of the '+w;l.fl=B.k==='orphan'?'watching the '+w+' through the window':pick(['watching the '+w+' from the table','waiting at the table for the '+w+' to stop','sitting at the table at home, out of the '+w]);}}}catch(e){softErr('in from the rain',e);}return r;};}

/* ---------- words that fit the place ---------- */
const GS_FLAT={'sitting outside at home':'sitting at home','sitting outside, alone with their thoughts':'sitting alone with their thoughts','sitting in the sun':'sitting by the window','sitting in front of the house':'sitting at home','mending the fence':'fixing a loose board','patching the roof':'fixing a crooked shelf',
 'sweeping the doorstep':'sweeping the floor at home','hanging laundry':'folding the washing at home','chopping firewood at home':'tidying up at home','watering the vegetables':'watering the plants by the window','tending their vegetable patch':'watering the plants by the window','tending the garden':'watering the plants by the window','pulling weeds':'tidying up at home','watering their own patch':'watering the plants by the window','weeding the beans at home':'watering the plants by the window','watering the cabbages':'watering the plants by the window','fixing up the tent':'tidying up at home','washing up at home':'washing up at home'};
const GS_TABLE={'playing in front of the house':'playing a game at the table','playing at home':'playing a game at the table','sitting in front of the house':'sitting at the table at home','washing up at home':'peeling potatoes at home','sweeping the doorstep':'shelling peas at home','sweeping the floor at home':'shelling peas at home','stacking firewood at home':'darning socks at home','tidying up at home':'darning socks at home','whittling on the doorstep':'whittling at the table','whittling by the window':'whittling at the table','drawing in the dirt at home':'drawing at the table','helping out at home':'folding the washing at home'};
function gsAtTable(s,B){const t=GS_TABLE[s]||s;return B&&B.k!=='home'?t.replace(/ at the table( at home)?$/,' at home'):t;}
/* and that fit the weather */
const GS_WET={'hanging laundry':'taking the laundry in','watering the vegetables':'propping up the beans','watering the garden':'digging the water out of the beds','watering the flowers':'moving the flower pots in','watering their own patch':'digging a drain round the patch','watering the cabbages':'covering the cabbages','sitting in the sun':'sitting out in the rain, and not minding','airing the bedding':'getting the bedding in'};
/* and the season: nobody waters, weeds or picks berries while the snow lies */
const GS_SNOW={'tending the garden':['sweeping the snow off the beds'],'tending their vegetable patch':['sweeping the snow off their patch','sweeping a path through the snow'],'watering the vegetables':['sweeping the snow off the beds'],'watering the garden':['sweeping the snow off the beds'],'watering the cabbages':['sweeping the snow off the cabbages'],'watering the flowers':['sweeping the snow off the step'],'tending their flowers':['sweeping the snow off the step','sweeping a path through the snow'],
 'pulling weeds':['sweeping a path through the snow','sweeping the snow off the step'],'watering their own patch':['sweeping the snow off their patch','sweeping a path through the snow'],'weeding the beans at home':['sweeping the snow off the step'],'propping up the beans':['sweeping the snow off the beds'],'covering the cabbages':['sweeping the snow off the cabbages'],'carrying water to the field':['going to look after the field'],
 'gathering berries':['picking rose hips'],'gathering berries at the forest edge':['picking rose hips at the forest edge'],'gathering berries out past the trees':['picking rose hips out past the trees'],'foraging for mushrooms':['gathering pine cones'],'picking wild greens':['digging up winter roots'],'picking herbs':['gathering kindling'],'picking herbs for the sick':['cutting pine twigs for the sick'],'looking for herbs in the far meadow':['following tracks in the snow'],
 'going to count beetles':['going to count tracks in the snow'],'counting beetles':['counting tracks in the snow'],'cooling down by the water':['catching their breath'],'smelling the herbs':['looking at the frost on the herbs'],'drawing in the dirt at home':['drawing in the snow at home'],'sitting in the sun':['sitting in the winter sun']};
function gsSnow(o){if(!((SNW.k||0)>.4))return 0;const l=o&&o.life,s=l&&l.label,t=typeof s==='string'&&Object.prototype.hasOwnProperty.call(GS_SNOW,s)&&GS_SNOW[s];if(!t||!o.person||bldAt(o.g.position.x,o.g.position.z,0)&&l.stage==='do')return 0;l.label=t[(o.id||0)%t.length];return 1;}
{const f=npcStart;npcStart=function(o){const r=f.apply(this,arguments);try{gsSnow(o);}catch(e){softErr('snow words',e);}return r;};}
{const f=poseSuit;poseSuit=function(o){try{gsSnow(o);}catch(e){softErr('snow words',e);}return f.apply(this,arguments);};}
function gsWords(o){const l=o&&o.life;if(!l||l.stage!=='do'||typeof l.label!=='string'||!o.person||o.seated||!/^(home|alone|garden|chores|rest)$/.test(l.act||''))return;const s=l.label,p=o.g.position;let t=s;
 const B=GS_FLAT[s]&&bldAt(p.x,p.z);if(B&&/^(tower|home|residence|orphan)$/.test(B.k))t=GS_FLAT[s];
 else if(/^(mending the fence|patching the roof|watering the vegetables|tending their vegetable patch|tending the garden|fixing up the tent)$/.test(s)){const h=homeRec(o),lv=h?h.lvl||0:-1;
  if(s==='mending the fence')t=lv>=2?s:lv>=0?'fixing a loose tent peg':'fixing a loose board';
  else if(s==='patching the roof')t=lv>=3||lv<0?s:'patching the tent';
  else if(s==='fixing up the tent')t=lv>=0&&lv<3?s:'tidying up at home';
  else if(!(typeof CAMP!=='undefined'&&CAMP.garden&&Math.hypot(CAMP.garden.x-p.x,CAMP.garden.z-p.z)<5))t=lv>=2?(s[0]==='w'?'watering the flowers':'tending their flowers'):lv>=0?'airing the bedding':'sweeping the doorstep';}
 if((W.rain||0)>.5&&GS_WET[t]&&!bldAt(p.x,p.z))t=GS_WET[t];
 if(t!==s)l.label=t;if(t!==s&&/^(chores|garden)$/.test(l.act)||l.act==='home'&&/^(sweep|fixing)/.test(t)&&!o.lpose)poseSuit(o);else if(l.act==='home'&&/^tidying/.test(t)&&o.lifeAnim==='crouch')o.lifeAnim='work';
 else if(/^(sitting|resting)/.test(t)&&!o.lpose&&/^(work|interact)$/.test(o.lifeAnim||''))o.lifeAnim='crouch';}   // (whoever rests does not mend anything the while)
{const f=npcArrive;npcArrive=function(o){const l0=o&&o.life,eh=l0&&l0.act==='bgo'&&l0.fl==='eating at home'&&!l0.fs,r=f.apply(this,arguments);try{if(eh&&l0.stage==='do'){const C=campState();if(C.meals>0)C.meals--;else if(C.food>0)C.food=Math.max(0,C.food-.5);}if(l0&&l0.stage==='do'&&l0.act==='bgo'&&l0.why==='home'&&o.seated&&/^(eating|having)/.test(l0.label||''))poseEat(o);gsWords(o);gsSnow(o);if(l0&&l0.stage==='do'&&!o.seated&&/^sweeping (the snow|a path)/.test(l0.label||''))poseSuit(o);}catch(e){softErr('words',e);}return r;};}
/* ---------- and Job ----------
   He sat on the air: wherever there was no bench he took the pose of somebody on a chair, with nothing under him. Now he sits on the ground there; and at home he takes a chair at his own
   table, stays on it for the evening, and his wife and the children come and sit down with him while there are chairs. */
const JSD={c:null,g:0,k:0,n:0};
const jsdOn=()=>KS.base==='sit'&&!!KS.seat&&!!JSD.c&&KS.seat===JSD.c.s;
function jsdSees(o){const p=o.g.position;return Math.abs(wrapA(Math.atan2(p.x-KS.pos.x,p.z-KS.pos.z)-KS.yaw))<1.75;}
/* a free chair of this house (the one nearest to somebody, if that is asked), and where to stand before one sits down on it */
function jsdChair(B,o){try{const L=B&&B.stage>=5&&B.K.spots&&B.K.spots.sit;if(!L||B.k==='tower')return null;if(jsdOn()&&JSD.c.B===B)return JSD.c;const M=indMap(B.K),t=(o&&o.g||{position:KS.pos}).position,P=people();let b=null,bs=1e9;
  L.forEach((s,i)=>{if(typeof s[2]!=='number'||!bldSpotFree(B,'sit'+i,null))return;const w=bldWorld(B,s[0],s[1]);if(P.some(q=>q.alive&&q.g.visible!==false&&Math.abs(q.g.position.x-w.x)+Math.abs(q.g.position.z-w.z)<.45))return;
   const d=Math.hypot(w.x-t.x,w.z-t.z);if(d>=bs)return;const n=Math.hypot(s[2]-s[0],s[3]-s[1])||1,fx=(s[2]-s[0])/n,fz=(s[3]-s[1])/n;let f=null;
   for(const [a,c] of [[0,.55],[0,-.55],[-.4,.45],[-.4,-.45],[-.6,0]]){const x=s[0]+fx*a+fz*c,z=s[1]+fz*a-fx*c;if(Math.abs(x)>B.hw-.3||Math.abs(z)>B.hd-.3||M&&M.b[indCell(M,x,z)]===2)continue;f=bldWorld(B,x,z);break;}
   if(!f)return;const g=bldWorld(B,s[2],s[3]);bs=d;b={B,i,x:w.x,z:w.z,fx:f.x,fz:f.z,yaw:Math.atan2(g.x-w.x,g.z-w.z),s:{y:0}};});
  if(b){b.t=T+Math.min(60,16+Math.hypot(b.x-KS.pos.x,b.z-KS.pos.z));JSD.c=b;}return b;}catch(e){softErr('his chair',e);return null;}}
/* down on it, when he has come up to it and nobody else has sat down there meanwhile */
function jsdOnto(c,again){if(!c||jsdOn()||KS.mode!=='normal'||c.B.stage<5)return;
 if(Math.hypot(KS.pos.x-c.x,KS.pos.z-c.z)>1.3||people().some(q=>q.alive&&q.seated&&Math.abs(q.g.position.x-c.x)+Math.abs(q.g.position.z-c.z)<.4)){
  if(!again&&bldAt(KS.pos.x,KS.pos.z,0)===c.B){const n=jsdChair(c.B);if(n){const L=[A.walk(n.fx,n.fz,.15),A.fn(()=>jsdOnto(n,1))];for(const a of L)a.home=1;KS.queue.unshift(...L);}}return;}   // (somebody was quicker: another chair)
 const k=-(CH.sitPelvisZ||0)+.04;JSD.c=c;c.t=T+9;KS.yawT=c.yaw;KS.yaw=wrapA(KS.yaw);KS.slide={from:KS.pos.clone(),to:new THREE.Vector3(c.x+Math.sin(c.yaw)*k,0,c.z+Math.cos(c.yaw)*k),t:0};KS.seat=c.s;KS.seatH=BENCH.h+.005;JSD.n++;}
function jsdSit(H,home,o,d,to){if(home&&H.k==='b'){const c=jsdChair(H.B,o);if(c){if(!jsdOn())Q(...toStand(),A.walk(c.fx,c.fz,.15),A.fn(()=>jsdOnto(c)),A.base('sit'));return;}}if(o)to(o,d);Q(A.base('sit'));}
/* the others of the house sit down with him, as long as there are chairs */
function jsdTable(H,home,F){if(!home||H.k!=='b'||!jsdOn()||!F.length)return;const B=H.B;for(const o of F){const l=o&&o.life;if(!l||!o.alive||o.seated||!jhFree(o)||o.moving&&l.act!=='fam'||o.__hl&&o.__hl.chair||l.act==='bgo'&&l.why==='home'||bldAt(o.g.position.x,o.g.position.z,0)!==B)continue;
  if(!B.K.spots.sit.some((s,i)=>bldSpotFree(B,'sit'+i,o)))return;try{npcLeave(o);l.fs=null;l.stage='idle';l.act=null;if(!bldGoUse(o,B,'home'))l.wait=T+1;}catch(e){softErr('at the table',e);}}}
{const f=bldSpotFree;bldSpotFree=function(B,key,o){const c=JSD.c;if(o&&c&&c.B===B&&key==='sit'+c.i&&(jsdOn()||T<c.t&&c.t<T+90))return false;return f.apply(this,arguments);};}
/* the stars are not to be seen from the floor of a house: out of the door first */
function jsdOut(){try{const B=bldAt(KS.pos.x,KS.pos.z,0);if(!B||B.stage<5||bldBare(B)||B.K.open)return [];for(const a of [2.6,1.8,3.6]){const d=bldDoor(B,a);if(!solShut(d.x,d.z,.5)&&!plcWet(d.x,d.z,.5))return [A.walk(d.x,d.z,.3)];}}catch(e){}return [];}
/* nothing under him: on the ground, down and up by way of the knees */
function jsdGround(){return KS.base==='sit'&&KS.mode==='normal'&&!KS.seat&&!KS.seatH&&!KS.riding&&!KS.swimming&&!(KS.bedY>.05)&&!KS.sleeping&&(GS.ok>0||gsClips())&&!ojIn();}
{const f=desiredAnim;desiredAnim=function(){const r=f.apply(this,arguments);try{if(r&&r.n.charCodeAt(0)===83&&r.n.startsWith('Sitting_')){
   if(r.n==='Sitting_Exit'){if(JSD.g&&r===KS.lock&&T-JSD.g<1.3)return r.until-T>.55?{n:'Crouch_Idle_Loop',key:'gs_up',fade:.4}:{n:'Idle_Loop',fade:.45};}
   else if(jsdGround()){if(!JSD.g||T-JSD.g>1.5)JSD.k++;JSD.g=T;if(r.n==='Sitting_Enter'&&r.until-T>.8)return {n:'Crouch_Idle_Loop',key:'gs_dn',fade:.35};const n=T<KS.speakingUntil?'Sit_ground_t':JSD.k%3?'Sit_ground_a':'Sit_ground_b';return {n,fade:.5};}}}catch(e){}return r;};}
{const f=activity;activity=function(){let s=f.apply(this,arguments);try{if(typeof s==='string'&&s.startsWith('sitting ')&&jsdGround())s=s.replace(/^sitting at the table/,'sitting on the floor').replace(/^sitting on the bench/,'sitting on the ground');}catch(e){}return s;};}
setTimeout(()=>{try{gsClips();}catch(e){}try{Object.assign(window.__JOB,{GS,gsSit,gsClips});}catch(e){}},0);
