/* ================= animation controller ================= */
const AN={acts:{},cur:null,key:''};
function clipAct(n){if(!CH.clips[n])return null;if(!AN.acts[n])AN.acts[n]=CH.mixer.clipAction(CH.clips[n]);return AN.acts[n];}
function playAnim(spec){
 const key=spec.key||spec.n;if(key===AN.key)return;
 const a=clipAct(spec.n);if(!a)return;
 const prev=AN.cur;AN.key=key;
 a.enabled=true;a.setLoop(spec.once?THREE.LoopOnce:THREE.LoopRepeat,Infinity);a.clampWhenFinished=!!spec.once;a.timeScale=spec.ts||1;a.reset();
 if((spec.ts&&spec.ts<0)||(spec.key==='lie'&&KS.lieInstant))a.time=CH.clips[spec.n].duration-.001;if(spec.key==='lie'&&KS.lieInstant){KS.lieInstant=false;spec=Object.assign({},spec,{fade:0});}else if(spec.from)a.time=spec.from*CH.clips[spec.n].duration;
 a.setEffectiveWeight(1);a.play();
 if(prev&&prev!==a){prev.crossFadeTo(a,spec.fade!=null?spec.fade:.35,false);}
 AN.cur=a;
}
function lockAnim(n,dur,o={}){KS.lock=Object.assign({n,until:T+dur,key:n+':'+(T|0)+Math.random().toFixed(3)},o);}
function desiredAnim(){
 const speaking=T<KS.speakingUntil;
 if(KS.mode==='held'){const hn=heldAnim();return {n:CH.clips[hn]?hn:'Jump_Loop',fade:.35};}
 if(KS.mode==='air')return KS.zeroG&&CH.clips.Swim_Idle_Loop?{n:'Swim_Idle_Loop',fade:.7}:{n:'Jump_Loop',fade:.15};
 if(KS.mode==='fallen'){if(KS.getUpAt&&T>KS.getUpAt)return CH.clips.LayToIdle?{n:'LayToIdle',once:true,ts:1.05,key:'getup',fade:.2}:{n:'Death01',once:true,ts:-1.5,key:'getup',fade:.1};return {n:'Death01',once:true,ts:1.7,from:.3,key:'fall',fade:.12};}
 if(KS.swimming&&KS.mode==='normal'&&!KS.riding)return {n:(KS.walking||KS.diveT)&&CH.clips.Swim_Fwd_Loop?'Swim_Fwd_Loop':'Swim_Idle_Loop',fade:.5};
 if(KS.lock&&T<KS.lock.until)return KS.lock;
 if(KS.walking&&KS.onIce&&CH.clips.Slide_Loop)return {n:'Slide_Loop',fade:.3};
 if(KS.walking)return {n:KS.run?'Jog_Fwd_Loop':(KS.bundle&&CH.clips.Walk_Carry_Loop?'Walk_Carry_Loop':'Walk_Loop'),fade:.3};
 if(KS.riding)return {n:'Sitting_Idle_Loop',fade:.4};
 const e=emotion();
 switch(KS.base){
  case 'sit':return {n:speaking?'Sitting_Talking_Loop':'Sitting_Idle_Loop',fade:.5};
  case 'lie':return {n:'Death01',once:true,ts:.85,key:'lie',fade:.4};
  case 'kneel':return {n:'Fixing_Kneeling',fade:.5};
 }
 if(KS.fight)return {n:'Sword_Idle',fade:.3};
 if(KS.gesture&&KS.gesture.v==='dance')return {n:'Dance_Loop',fade:.4};
 if(KS.gesture&&KS.gesture.v==='practice'){if(CH.clips.Sword_Regular_Combo){const ph=Math.floor(T/2.4)%4;return {n:['Sword_Regular_Combo','Sword_Idle','Sword_Heavy_Combo','Sword_Regular_C'][ph],key:'pr'+Math.floor(T/2.4),fade:.2};}return {n:'Sword_Idle',fade:.3};}
 if(e.name==='scared'&&e.i>=2)return {n:'Crouch_Idle_Loop',fade:.4};
 if(!speaking&&CH.clips.Idle_FoldArms_Loop&&/annoyed|proud|bored|indifferent|frustrated|skeptical|smug|defiant|resentful|disgust/.test(e.name))return {n:'Idle_FoldArms_Loop',fade:.6};
 if(!speaking&&CH.clips.Idle_No_Loop&&/angry|furious/.test(e.name)&&Math.sin(T*.4)>.6)return {n:'Idle_No_Loop',fade:.5};
 return {n:speaking?'Idle_Talking_Loop':'Idle_Loop',fade:.45};
}

/* ---------- procedural overlays ---------- */
const qA=new THREE.Quaternion(),qB=new THREE.Quaternion();
function charQuat(){return K.root.getWorldQuaternion(new THREE.Quaternion());}
function rotWorld(b,axisW,ang){if(!ang)return;b.parent.getWorldQuaternion(qA);const d=new THREE.Quaternion().setFromAxisAngle(axisW,ang);const local=qA.clone().invert().multiply(d).multiply(qA);b.quaternion.premultiply(local);b.updateMatrixWorld(true);}
function aimBone(b,axisL,dirW,w){if(w<=0)return;b.updateWorldMatrix(true,false);const qW=b.getWorldQuaternion(new THREE.Quaternion());const cur=axisL.clone().applyQuaternion(qW);const d=new THREE.Quaternion().setFromUnitVectors(cur.normalize(),dirW.clone().normalize());const target=d.multiply(qW);b.parent.getWorldQuaternion(qA);const local=qA.clone().invert().multiply(target);b.quaternion.slerp(local,w);b.updateMatrixWorld(true);}
function lookAtPoint(p,w,maxAng=1.1){if(w<=0)return;const h=CH.bones.Head;h.updateWorldMatrix(true,false);const hp=h.getWorldPosition(new THREE.Vector3());const to=p.clone().sub(hp).normalize();const qW=h.getWorldQuaternion(new THREE.Quaternion());const fwd=CH.headFwd.clone().applyQuaternion(qW);let d=new THREE.Quaternion().setFromUnitVectors(fwd,to);const ang=2*Math.acos(clamp(d.w,-1,1));if(ang>maxAng)d=new THREE.Quaternion().slerp(d,maxAng/ang);
 // split between neck and head
 const n=CH.bones.neck_01;const half=new THREE.Quaternion().slerp(d,.4*w);n.parent.getWorldQuaternion(qA);const nW=n.getWorldQuaternion(new THREE.Quaternion());n.quaternion.copy(qA.clone().invert().multiply(half.clone().multiply(nW)));n.updateMatrixWorld(true);
 const qW2=h.getWorldQuaternion(new THREE.Quaternion());const fwd2=CH.headFwd.clone().applyQuaternion(qW2);let d2=new THREE.Quaternion().setFromUnitVectors(fwd2,to);const a2=2*Math.acos(clamp(d2.w,-1,1));if(a2>maxAng*.7)d2=new THREE.Quaternion().slerp(d2,maxAng*.7/a2);d2=new THREE.Quaternion().slerp(d2,w*.75);
 h.parent.getWorldQuaternion(qA);h.quaternion.copy(qA.clone().invert().multiply(d2.multiply(qW2)));h.updateMatrixWorld(true);}
let attW=0,skyW=0,emoW=0;
let bundW=0,lieW=0;const OVB=['pelvis','Head','neck_01','spine_01','spine_02','spine_03','upperarm_l','upperarm_r','lowerarm_l','lowerarm_r'];
function overlays(dt){if(window.__noOv)return;
 const B=CH.bones;const cq=charQuat();const right=new THREE.Vector3(1,0,0).applyQuaternion(cq);const fwd=new THREE.Vector3(0,0,1).applyQuaternion(cq);const up=new THREE.Vector3(0,1,0);
 const e=emotion();
 // look target
 const att=KS.mode==='normal'&&!KS.sleeping&&(T<KS.attendUntil||KS.lookAt);
 attW+=((att?1:0)-attW)*Math.min(1,dt*3);
 const lookSky=T<KS.lookSkyUntil&&KS.mode==='normal';skyW+=((lookSky?1:0)-skyW)*Math.min(1,dt*1.5);
 const ew=KS.mode==='normal'&&!KS.walking&&KS.base!=='lie'?(e.i===1?.45:e.i===2?.8:1):0;emoW+=(ew-emoW)*Math.min(1,dt*2);
 // emotion posture
 const pitch={sad:.32,lonely:.28,hurt:.25,sleepy:.35,embarrassed:.3,happy:-.08,joyful:-.12,proud:-.12,excited:-.1,surprised:-.1,guilty:.34,ashamed:.4,regretful:.26,numb:.14,indifferent:.06,bored:.1,overwhelmed:.24,betrayed:.22,disgusted:-.12,contemptuous:-.1,smug:-.1,defiant:-.14,determined:-.06,hateful:.06,resentful:.08,aroused:.12,longing:.12,tender:.1}[e.name]||0;
 if(emoW>.01&&pitch)rotWorld(B.Head,right,pitch*emoW);
 if(emoW>.01&&(e.name==='sad'||e.name==='lonely'))rotWorld(B.spine_02,right,.12*emoW);
 if(emoW>.01&&e.name==='curious')rotWorld(B.Head,fwd,.25*emoW);
 if(emoW>.01&&e.name==='dizzy'){rotWorld(B.Head,right,Math.sin(T*3)*.22*emoW);rotWorld(B.Head,fwd,Math.cos(T*3)*.2*emoW);}
 if(emoW>.01&&e.name==='angry'){rotWorld(B.spine_03,right,.08*emoW);}
 if(emoW>.01){const en=e.name;
  if(en==='hateful'||en==='frustrated'){rotWorld(B.spine_03,right,.1*emoW);}
  if(en==='disgusted'){rotWorld(B.Head,UP,.28*emoW);rotWorld(B.spine_03,right,-.06*emoW);}
  if(en==='guilty'||en==='ashamed'){rotWorld(B.Head,UP,Math.sin(T*.4)*.18*emoW);rotWorld(B.spine_02,right,.1*emoW);}
  if(en==='jealous'||en==='suspicious'||en==='resentful'||en==='bitter'){rotWorld(B.Head,fwd,.14*emoW);}
  if(en==='indifferent'||en==='numb'||en==='bored'){rotWorld(B.spine_02,right,.06*emoW);}
  if(en==='anxious'||en==='overwhelmed'){rotWorld(B.Head,UP,Math.sin(T*2.3)*.08*emoW);}
  if(en==='desire'||en==='longing'||en==='aroused'||en==='tender'){rotWorld(B.Head,fwd,-.12*emoW);rotWorld(B.spine_03,right,.05*emoW);}
  if(en==='defiant'||en==='smug'||en==='proud'){rotWorld(B.spine_03,right,-.05*emoW);}}
 // resting poses while lying: asleep = arms by his sides, one hand on his belly, head to one side; awake = hands behind his head
 const lieOn=KS.base==='lie'&&AN.key==='lie'&&KS.mode==='normal'&&!S.dead&&!KS.walking;lieW+=((lieOn?1:0)-lieW)*Math.min(1,dt*1.6);
 if(lieW>.01){const wp=b=>b.getWorldPosition(new THREE.Vector3());const nk=wp(B.neck_01),pv=wp(B.pelvis),feet=pv.clone().sub(nk).normalize(),ctr=nk.clone().lerp(pv,.45);
  const sideOf=b=>{const v=wp(b).sub(ctr);v.addScaledVector(feet,-v.dot(feet));v.y=0;return v.lengthSq()>1e-6?v.normalize():right.clone();};
  const sl=sideOf(B.upperarm_l),sr=sideOf(B.upperarm_r);
  if(KS.sleeping){aimBone(B.upperarm_l,CH.axis.upperarm_l,feet.clone().addScaledVector(sl,.28).addScaledVector(up,.05),lieW);aimBone(B.lowerarm_l,CH.axis.lowerarm_l,feet.clone().addScaledVector(sl,.08).addScaledVector(up,.12),lieW);
   aimBone(B.upperarm_r,CH.axis.upperarm_r,feet.clone().addScaledVector(sr,.3).addScaledVector(up,.12),lieW);aimBone(B.lowerarm_r,CH.axis.lowerarm_r,sr.clone().multiplyScalar(-1).addScaledVector(feet,.35).addScaledVector(up,.35),lieW);
   rotWorld(B.Head,feet,.5*lieW*(KS.sleepSide||1));}
  else{const hd=feet.clone().multiplyScalar(-1);aimBone(B.upperarm_l,CH.axis.upperarm_l,sl.clone().addScaledVector(hd,.55).addScaledVector(up,.15),lieW);aimBone(B.lowerarm_l,CH.axis.lowerarm_l,sl.clone().multiplyScalar(-.85).addScaledVector(hd,.6).addScaledVector(up,-.1),lieW);
   aimBone(B.upperarm_r,CH.axis.upperarm_r,sr.clone().addScaledVector(hd,.55).addScaledVector(up,.15),lieW);aimBone(B.lowerarm_r,CH.axis.lowerarm_r,sr.clone().multiplyScalar(-.85).addScaledVector(hd,.6).addScaledVector(up,-.1),lieW);}}
 else if(KS.sleeping&&!SLP.J.on)rotWorld(B.Head,fwd,.35);
 // looking
 if(attW>.01){const tp=KS.lookAt?KS.lookAt.clone():camera.position.clone();lookAtPoint(tp,attW*(KS.base==='lie'?.4:1));}
 if(skyW>.01&&KS.base!=='lie')rotWorld(B.Head,right,-.55*skyW);
 // hurt: limp; cold: shiver
 const hurt=(S.health<45||T<(KS.limpUntil||0))&&KS.walking&&!KS.run;if(hurt)rotWorld(B.pelvis,fwd,Math.sin(T*6.3)*.07);
 const cold=(W.snow>.4||(W.rain>.6&&KS.loc!=='oak'))&&KS.mode==='normal'&&!KS.sleeping&&!OBJ.list.some(x=>x.alive&&/fire|hearth|cabin|house|shelter|hut/i.test(x.spec.name||'')&&Math.hypot(x.g.position.x-KS.pos.x,x.g.position.z-KS.pos.z)<3.5);
 if(cold){rotWorld(B.spine_03,fwd,Math.sin(T*38)*.018);rotWorld(B.Head,right,.08);}
 // two-arm carry
 bundW+=((KS.bundle?1:0)-bundW)*Math.min(1,dt*5);
 if(bundW>.01){const side=new THREE.Vector3(-1,0,0).applyQuaternion(cq);const lside=side.clone().negate();const w=bundW;
  aimBone(B.upperarm_r,CH.axis.upperarm_r,fwd.clone().multiplyScalar(.42).add(up.clone().multiplyScalar(-.85)).add(side.clone().multiplyScalar(.08)),w);
  aimBone(B.lowerarm_r,CH.axis.lowerarm_r,fwd.clone().add(up.clone().multiplyScalar(.22)).add(lside.clone().multiplyScalar(.45)),w);
  aimBone(B.upperarm_l,CH.axis.upperarm_l,fwd.clone().multiplyScalar(.42).add(up.clone().multiplyScalar(-.85)).add(lside.clone().multiplyScalar(.08)),w);
  aimBone(B.lowerarm_l,CH.axis.lowerarm_l,fwd.clone().add(up.clone().multiplyScalar(.22)).add(side.clone().multiplyScalar(.45)),w);
  rotWorld(B.spine_02,right,-.06*w);}
 // gestures
 const g=KS.gesture;if(g){const el=T-g.start;const w=smooth(0,.3,el)*(1-smooth(g.dur-.35,g.dur,el));const side=new THREE.Vector3(-1,0,0).applyQuaternion(cq);const lside=side.clone().negate();
  switch(g.v){
   case 'wave':aimBone(B.upperarm_r,CH.axis.upperarm_r,up.clone().multiplyScalar(.85).add(side.clone().multiplyScalar(.5)),w);aimBone(B.lowerarm_r,CH.axis.lowerarm_r,up.clone().add(side.clone().multiplyScalar(Math.sin(el*9)*.45)).add(fwd.clone().multiplyScalar(.1)),w);break;
   case 'highfive':aimBone(B.upperarm_r,CH.axis.upperarm_r,up.clone().add(fwd.clone().multiplyScalar(.6)).add(side.clone().multiplyScalar(.2)),w);aimBone(B.lowerarm_r,CH.axis.lowerarm_r,up.clone().add(fwd.clone().multiplyScalar(.3)),w);break;
   case 'cheer':aimBone(B.upperarm_r,CH.axis.upperarm_r,up.clone().add(side.clone().multiplyScalar(.35)),w);aimBone(B.lowerarm_r,CH.axis.lowerarm_r,up,w);aimBone(B.upperarm_l,CH.axis.upperarm_l,up.clone().add(lside.clone().multiplyScalar(.35)),w);aimBone(B.lowerarm_l,CH.axis.lowerarm_l,up,w);K.root.position.y+=Math.max(0,Math.sin(el*7))*.1*w;break;
   case 'nod':rotWorld(B.Head,right,Math.sin(el*7)*.25*w);break;
   case 'shake':rotWorld(B.Head,up,Math.sin(el*8)*.4*w);break;
   case 'laugh':rotWorld(B.spine_03,right,(-.12+Math.sin(el*14)*.05)*w);rotWorld(B.Head,right,-.25*w);break;
   case 'bow':rotWorld(B.spine_01,right,.45*w);rotWorld(B.Head,right,.2*w);break;
   case 'facepalm':aimBone(B.upperarm_r,CH.axis.upperarm_r,fwd.clone().add(up.clone().multiplyScalar(-.2)).add(side.clone().multiplyScalar(.2)),w);aimBone(B.lowerarm_r,CH.axis.lowerarm_r,up.clone().add(fwd.clone().multiplyScalar(.2)).add(lside.clone().multiplyScalar(.5)),w);rotWorld(B.Head,right,.35*w);break;
   case 'shrug':aimBone(B.lowerarm_r,CH.axis.lowerarm_r,fwd.clone().add(side.clone().multiplyScalar(.6)).add(up.clone().multiplyScalar(.3)),w);aimBone(B.lowerarm_l,CH.axis.lowerarm_l,fwd.clone().add(lside.clone().multiplyScalar(.6)).add(up.clone().multiplyScalar(.3)),w);rotWorld(B.Head,fwd,.2*w);break;
   case 'eat':case 'drink':aimBone(B.upperarm_r,CH.axis.upperarm_r,fwd.clone().multiplyScalar(.6).add(up.clone().multiplyScalar(-.6)).add(side.clone().multiplyScalar(.2)),w);aimBone(B.lowerarm_r,CH.axis.lowerarm_r,up.clone().add(fwd.clone().multiplyScalar(.15)).add(lside.clone().multiplyScalar(.55+Math.max(0,Math.sin(el*5))*.15)),w);if(KS.carry&&KS.carry.m){const s=clamp(1-el/(g.dur||3),.2,1);KS.carry.m.scale.setScalar(s*(KS.carry.baseScale||1));}break;
   case 'hold':aimBone(B.upperarm_r,CH.axis.upperarm_r,fwd.clone().multiplyScalar(.5).add(up.clone().multiplyScalar(-.8)).add(side.clone().multiplyScalar(.15)),w);aimBone(B.lowerarm_r,CH.axis.lowerarm_r,fwd.clone().add(up.clone().multiplyScalar(.35+Math.sin(el*3)*.15)),w);break;
   case 'pet':aimBone(B.upperarm_r,CH.axis.upperarm_r,fwd.clone().add(up.clone().multiplyScalar(-.5)).add(side.clone().multiplyScalar(.1)),w);aimBone(B.lowerarm_r,CH.axis.lowerarm_r,fwd.clone().add(up.clone().multiplyScalar(-.5+Math.sin(el*6)*.2)),w);break;
   case 'hug':aimBone(B.upperarm_r,CH.axis.upperarm_r,fwd.clone().add(side.clone().multiplyScalar(.2)),w);aimBone(B.lowerarm_r,CH.axis.lowerarm_r,fwd.clone().add(lside.clone().multiplyScalar(.9)),w);aimBone(B.upperarm_l,CH.axis.upperarm_l,fwd.clone().add(lside.clone().multiplyScalar(.2)),w);aimBone(B.lowerarm_l,CH.axis.lowerarm_l,fwd.clone().add(side.clone().multiplyScalar(.9)),w);break;
   case 'cry':aimBone(B.upperarm_r,CH.axis.upperarm_r,fwd.clone().add(up.clone().multiplyScalar(-.4)).add(side.clone().multiplyScalar(.1)),w);aimBone(B.lowerarm_r,CH.axis.lowerarm_r,up.clone().add(fwd.clone().multiplyScalar(.2)).add(lside.clone().multiplyScalar(.4)),w);aimBone(B.upperarm_l,CH.axis.upperarm_l,fwd.clone().add(up.clone().multiplyScalar(-.4)).add(lside.clone().multiplyScalar(.1)),w);aimBone(B.lowerarm_l,CH.axis.lowerarm_l,up.clone().add(fwd.clone().multiplyScalar(.2)).add(side.clone().multiplyScalar(.4)),w);rotWorld(B.Head,right,(.4+Math.sin(el*9)*.04)*w);rotWorld(B.spine_03,right,(.12+Math.sin(el*9)*.03)*w);break;
   case 'pray':aimBone(B.upperarm_r,CH.axis.upperarm_r,fwd.clone().add(up.clone().multiplyScalar(-.9)).add(lside.clone().multiplyScalar(.15)),w);aimBone(B.lowerarm_r,CH.axis.lowerarm_r,up.clone().add(fwd.clone().multiplyScalar(.5)).add(lside.clone().multiplyScalar(.75)),w);aimBone(B.upperarm_l,CH.axis.upperarm_l,fwd.clone().add(up.clone().multiplyScalar(-.9)).add(side.clone().multiplyScalar(.15)),w);aimBone(B.lowerarm_l,CH.axis.lowerarm_l,up.clone().add(fwd.clone().multiplyScalar(.5)).add(side.clone().multiplyScalar(.75)),w);rotWorld(B.Head,right,.45*w);break;
   case 'ponder':aimBone(B.upperarm_r,CH.axis.upperarm_r,fwd.clone().add(up.clone().multiplyScalar(-.7)),w);aimBone(B.lowerarm_r,CH.axis.lowerarm_r,up.clone().add(fwd.clone().multiplyScalar(.25)).add(lside.clone().multiplyScalar(.35)),w);rotWorld(B.Head,fwd,.18*w);rotWorld(B.Head,right,-.12*w);break;
   case 'stretch':aimBone(B.upperarm_r,CH.axis.upperarm_r,up.clone().add(side.clone().multiplyScalar(.25)),w);aimBone(B.lowerarm_r,CH.axis.lowerarm_r,up.clone().add(lside.clone().multiplyScalar(.3)),w);aimBone(B.upperarm_l,CH.axis.upperarm_l,up.clone().add(lside.clone().multiplyScalar(.25)),w);aimBone(B.lowerarm_l,CH.axis.lowerarm_l,up.clone().add(side.clone().multiplyScalar(.3)),w);rotWorld(B.spine_03,right,-.16*w);rotWorld(B.Head,right,-.2*w);break;
   case 'scratch':aimBone(B.upperarm_r,CH.axis.upperarm_r,up.clone().multiplyScalar(.6).add(side.clone().multiplyScalar(.75)),w);aimBone(B.lowerarm_r,CH.axis.lowerarm_r,up.clone().add(lside.clone().multiplyScalar(.8)).add(fwd.clone().multiplyScalar(-.2+Math.sin(el*16)*.08)),w);rotWorld(B.Head,fwd,-.12*w);break;
   case 'lookaround':rotWorld(B.Head,up,Math.sin(el*1.9)*.75*w);rotWorld(B.spine_03,up,Math.sin(el*1.9)*.18*w);break;
   case 'point':aimBone(B.upperarm_r,CH.axis.upperarm_r,(g.dir||fwd).clone().add(up.clone().multiplyScalar(.15)),w);aimBone(B.lowerarm_r,CH.axis.lowerarm_r,(g.dir||fwd).clone().add(up.clone().multiplyScalar(.2)),w);break;
  }}
}

/* ================= Job: character ================= */
const HAIR_COL='#b8915a', BROW_COL='#7e5c34';
const CH={ready:false,bones:{},rest:{},hairMeshes:[],skinMat:null};
const tq=new THREE.Quaternion(),tq2=new THREE.Quaternion(),tv=new THREE.Vector3(),tv2=new THREE.Vector3();
const GL=new THREE.GLTFLoader();
function loadGLB(p,tries=3){return loadGLB1(p).catch(e=>{if(tries>1)return new Promise(r=>setTimeout(r,700)).then(()=>loadGLB(p,tries-1));throw e;});}
function loadGLB1(p){p=p.replace(/\.glb$/,'.json');return fetch(p).then(r=>{if(!r.ok)throw new Error(p);return r.text();}).then(t=>{const s=atob(t.slice(1,-1));const u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return new Promise((res,rej)=>GL.parse(u.buffer,'',res,rej));});}
const ASSETS={};
async function loadAssets(onP){
 const files={body:'body.glb',hair:'hairlong.glb',clothes:'clothes.glb',anims:'anims.glb',anims2:'anims2.glb',female:'female.glb',fclothes:'fclothes.glb',buns:'hairbuns.glb'};
 const keys=Object.keys(files);let done=0;
 const tryLoad=async f=>{let err;for(let i=0;i<3;i++){try{return await withTO(loadGLB(f),i?45000:35000);}catch(e){err=e;await new Promise(r=>setTimeout(r,800*(i+1)));}}throw err;};
 await Promise.all(keys.map(k=>tryLoad(files[k]).then(g=>{ASSETS[k]=g;done++;onP(done/keys.length);}).catch(e=>{ASSETS[k]=null;done++;onP(done/keys.length);})));
}
function bindTo(root,bones,g){const ms=[];if(!g)return ms;g.scene.traverse(o=>{if(o.isSkinnedMesh)ms.push(o);});ms.forEach(m=>{root.add(m);m.bind(new THREE.Skeleton(m.skeleton.bones.map(b=>bones[b.name]||b),m.skeleton.boneInverses),m.bindMatrix);});return ms;}
// one body, one set of bones: skin, hair and clothes that hang on the very same bones in the very same way share a skeleton, so the bones are worked out once and not once per garment
function skelSame(a,b){const n=a.bones.length;if(b.bones.length!==n)return false;for(let i=0;i<n;i++){if(a.bones[i]!==b.bones[i])return false;const x=a.boneInverses[i].elements,y=b.boneInverses[i].elements;if(x!==y)for(let j=0;j<16;j++)if(Math.abs(x[j]-y[j])>1e-7)return false;}return true;}
function oneSkel(root){const S=[];root.traverse(m=>{if(!m.isSkinnedMesh||!m.skeleton)return;const s=m.skeleton;for(const t of S){if(t===s)return;if(skelSame(t,s)){m.skeleton=t;return;}}S.push(s);});return S;}
function neckCut(mat,cut){mat.onBeforeCompile=sh=>{sh.uniforms.uCut={value:cut};sh.vertexShader='varying float vBY;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvBY=position.y;');sh.fragmentShader='uniform float uCut;varying float vBY;\n'+sh.fragmentShader.replace('void main() {','void main() {\nif(vBY<uCut)discard;');};mat.needsUpdate=true;}
function styleHuman(root,o){
 root.traverse(m=>{if(!m.isMesh)return;m.frustumCulled=false;m.castShadow=true;m.receiveShadow=true;
  const n=m.material.name||'';
  if(/Hair/.test(n)){m.material=m.material.clone();m.material.color=LC(m.name==='Eyebrows'?o.brow:o.hair);m.material.roughness=.6;m.material.metalness=0;if(m.name!=='Eyebrows')o.hairList&&o.hairList.push(m);}
  else if(/Superhero/.test(n)){m.material=m.material.clone();m.material.roughness=.62;neckCut(m.material,o.cut);if(o.skinTint)m.material.color=LC(o.skinTint);}
  else if(/Eyes/.test(n)){m.material=m.material.clone();m.material.roughness=.05;m.material.envMapIntensity=1.6;if(o.eye)m.material.color=LC(o.eye);}
  else if(/Regular/.test(n)){m.material=m.material.clone();m.material.color=LC(o.armSkin||'#f2c7a5');m.material.roughness=.62;}
  else if(/Peasant/.test(n)&&o.outfit){m.material=m.material.clone();m.material.color=LC(o.outfit);}
 });
}
function buildJob(){
 const H=mem.hero||{};const fem=!!H.fem&&!!ASSETS.female;CH.fem=fem;const body=fem?ASSETS.female:ASSETS.body;const root=THREE.SkeletonUtils.clone(body.scene);
 const bones={};root.traverse(o=>{if(o.isBone)bones[o.name]=o;});CH.bones=bones;
 const nu=typeof lookBody==='function'&&(()=>{try{return lookBody(root,bones,{name:'Job',skin_tone:H.skin||'#f0c3a0',eye_color:H.eye||'#4a7aa8',hair_color:H.hair||HAIR_COL,hair_style:H.style||'long'},fem,{job:true,plain:!H.skin,browK:H.hair&&fem?1:.62});}catch(e){try{softErr('looks',e);}catch(_){}LOOK.on=false;return null;}})();
 const cl0=g=>g?{scene:THREE.SkeletonUtils.clone(g.scene)}:null;if(nu){CH.hairMeshes.push(nu.hair);LKT.job=root.userData.look;}else{bindTo(root,bones,cl0(fem&&/bun|up|short|tied|bob|pony/i.test(H.style||'')&&ASSETS.buns?ASSETS.buns:ASSETS.hair));bindTo(root,bones,cl0(fem&&ASSETS.fclothes?ASSETS.fclothes:ASSETS.clothes));oneSkel(root);}
 if(!nu)styleHuman(root,{hair:H.hair||HAIR_COL,brow:H.hair?(fem?H.hair:new THREE.Color(H.hair).multiplyScalar(.8).getStyle()):BROW_COL,cut:fem?1.42:1.5,hairList:CH.hairMeshes,armSkin:H.skin||'#f0c3a0',skinTint:H.skin||undefined,eye:H.eye||undefined});
 bones.Head.scale.setScalar(1.05);
 root.updateMatrixWorld(true);
 // rest data
 for(const k in bones){const b=bones[k];CH.rest[k]={wq:b.getWorldQuaternion(new THREE.Quaternion()),wp:b.getWorldPosition(new THREE.Vector3()),lq:b.quaternion.clone()};}
 CH.headFwd=new THREE.Vector3(0,0,1).applyQuaternion(CH.rest.Head.wq.clone().invert());
 CH.axis={};for(const k of ['upperarm_l','upperarm_r','lowerarm_l','lowerarm_r']){const ch=bones[k].children.find(c=>c.isBone);CH.axis[k]=ch.position.clone().normalize();}
 buildBodyExtras(root,bones);
 buildArmor(bones,root);
 buildSwords(bones);
 CH.root=root;root.position.y=.03;
 CH.mixer=new THREE.AnimationMixer(root);
 CH.clips={};(ASSETS.anims?ASSETS.anims.animations:[]).forEach(c=>CH.clips[c.name]=c);(ASSETS.anims2?ASSETS.anims2.animations:[]).forEach(c=>{if(!CH.clips[c.name])CH.clips[c.name]=c;});
 try{jogClips();}catch(e){console.warn('jog',e);}
 // measure sitting pelvis height
 const sa=CH.mixer.clipAction(CH.clips.Sitting_Idle_Loop);sa.play();CH.mixer.update(0);root.updateMatrixWorld(true);
 CH.sitPelvis=bones.pelvis.getWorldPosition(new THREE.Vector3()).y;CH.sitPelvisZ=bones.pelvis.getWorldPosition(new THREE.Vector3()).z;sa.stop();CH.mixer.update(0);
 K.char.add(root);CH.ready=true;
}

/* ---------- an easy jog ----------
   The running in the set of movements is a full sprint: seven metres a second, with strides to match. Nobody here runs that fast, and a hurrying villager at two and a half metres a
   second, played as slowly as that needs, was one long leap after another in slow motion. So what is called running here is made of the walk and that sprint: short quick steps, bent
   arms, a little hop, and whoever has a foot on the ground really stands on it. (Both begin with the left foot in front, so they can be laid on top of each other as they are.) */
function jogMake(name,P){const W=CH.clips.Walk_Loop,R=CH.sprint||CH.clips.Jog_Fwd_Loop;if(!W||!R)return null;const N=24,D=P.D,Q=THREE.Quaternion,B={},HI=/^(root|pelvis)$|thigh|calf|foot|ball/;
 const cp=b=>{const n=new THREE.Object3D();n.name=b.name;n.position.copy(b.position);n.quaternion.copy(b.quaternion);n.scale.copy(b.scale);B[b.name]=n;for(const c of b.children)if(c.isBone&&HI.test(c.name))n.add(cp(c));return n;};
 let top=CH.root;while(top&&!top.isBone){const c=top.children.find(x=>x.isBone)||top.children.find(x=>x.children.some(k=>k.isBone));if(!c)return null;top=c;}const S=new THREE.Object3D();if(top.parent&&top.parent!==CH.root){S.quaternion.copy(top.parent.quaternion);S.scale.copy(top.parent.scale);S.position.copy(top.parent.position);}S.add(cp(top));if(!B.pelvis||!B.ball_l||!B.ball_r)return null;
 const tr=c=>{const m={};for(const t of c.tracks){const i=t.name.lastIndexOf('.'),k=t.name.slice(i+1);if(k==='quaternion'||k==='position'){const n=t.name.slice(0,i);(m[n]||(m[n]={}))[k]=t.createInterpolant();}}return m;},TW=tr(W),TR=tr(R),at=(e,u,d)=>e.evaluate((u%1)*d*.99999),wy=n=>B[n].matrixWorld.elements[13];
 // the middle of the sprint's arm swing: a jogger's arms go half as far
 const mean={};for(const n in TR){if(!/arm|clavicle/.test(n)||!TR[n].quaternion)continue;const s=[0,0,0,0];let q0=null;for(let i=0;i<N;i++){const q=at(TR[n].quaternion,i/N,R.duration);if(!q0)q0=Array.from(q);const g=q[0]*q0[0]+q[1]*q0[1]+q[2]*q0[2]+q[3]*q0[3]<0?-1:1;for(let j=0;j<4;j++)s[j]+=q[j]*g;}mean[n]=new Q().fromArray(s).normalize();}
 const a=new Q(),b=new Q(),m=new Q(),names=Object.keys(TW),KQ={},KP={},low=[];
 for(let i=0;i<=N;i++){const u=i%N/N;for(const n of names){const w=TW[n],r=TR[n],bo=B[n];
   if(w.quaternion){const K=KQ[n]||(KQ[n]=new Float32Array((N+1)*4));a.fromArray(at(w.quaternion,u,W.duration));if(r&&r.quaternion){b.fromArray(at(r.quaternion,u,R.duration));let k=.5;
      if(/thigh|calf|foot|ball/.test(n))k=P.st+(P.sw-P.st)*(.5-.5*Math.cos(TAU*((/_r$/.test(n)?u+.5:u)-.25)));else if(mean[n]){b.copy(m.copy(mean[n]).slerp(b,P.arm));k=.72;}else if(/hand|thumb|index|middle|ring|pinky/.test(n))k=.8;a.slerp(b,k);}
    if(i){const o=i*4-4;if(a.x*K[o]+a.y*K[o+1]+a.z*K[o+2]+a.w*K[o+3]<0)a.set(-a.x,-a.y,-a.z,-a.w);}a.toArray(K,i*4);if(bo)bo.quaternion.copy(a);}
   if(w.position){const K=KP[n]||(KP[n]=new Float32Array((N+1)*3)),pw=Array.from(at(w.position,u,W.duration)),pr=n==='pelvis'&&r&&r.position?at(r.position,u,R.duration):pw;for(let j=0;j<3;j++)K[i*3+j]=pw[j]+(pr[j]-pw[j])*.5;if(bo)bo.position.fromArray(K,i*3);}}
  S.updateMatrixWorld(true);low.push(Math.min(wy('ball_l'),wy('ball_r')));}
 if(KP.pelvis){const K=KP.pelvis,up=new THREE.Vector3(0,1,0);B.pelvis.parent.getWorldQuaternion(a);up.applyQuaternion(a.invert());const d=[];for(let i=0;i<N;i++)d.push(P.y+Math.pow(Math.max(0,Math.cos(2*TAU*(i/N+P.at))),1.3)*P.fly-low[i]);
  for(let i=0;i<=N;i++){const j=i%N,y=(d[(j+N-1)%N]+2*d[j]+d[(j+1)%N])/4;K[i*3]+=up.x*y;K[i*3+1]+=up.y*y;K[i*3+2]+=up.z*y;}}
 const T0=new Float32Array(N+1),L=[];for(let i=0;i<=N;i++)T0[i]=i/N*D;for(const n of names){if(KQ[n])L.push(new THREE.QuaternionKeyframeTrack(n+'.quaternion',T0,KQ[n]));if(KP[n])L.push(new THREE.VectorKeyframeTrack(n+'.position',T0,KP[n]));}
 return new THREE.AnimationClip(name,D,L);}
function jogClips(){const C=CH.clips;if(CH.sprint||!C.Jog_Fwd_Loop)return;const j=jogMake('Jog_Fwd_Loop',{D:.72,st:.24,sw:.55,arm:.62,y:-.045,fly:.115,at:.02}),r=jogMake('Run_Loop',{D:.66,st:.48,sw:.82,arm:.8,y:-.045,fly:.13,at:.02});if(!j||!r)return;CH.sprint=C.Jog_Fwd_Loop;C.Jog_Fwd_Loop=j;C.Run_Loop=r;}
// how fast the legs go for a walk, a jog (2.7 metres a second at its own pace) and a run (4.8): the slower somebody jogs the shorter the steps look, not the slower
function legPace(n,v,s){return n==='Walk_Loop'?clamp(v/.9/s,.5,1.7):n==='Run_Loop'?clamp(.3+.7*v/4.8/s,.85,1.4):clamp(.3+.7*v/2.7/s,.82,1.5);}

/* ---------- armor ---------- */
const ARMOR={on:true,pieces:[],pile:null,busy:false};
const armorMat=new THREE.MeshStandardMaterial({color:LC('#dfe3ea'),metalness:1,roughness:.24,map:engCol,bumpMap:engBump,bumpScale:.004,envMapIntensity:1.35});
const trimMat=new THREE.MeshStandardMaterial({color:LC('#d8a640'),metalness:1,roughness:.3,envMapIntensity:1.2});
const plumeMat=new THREE.MeshStandardMaterial({color:LC('#2a6fdb'),roughness:.8});
const darkMat=new THREE.MeshStandardMaterial({color:LC('#1b1d22'),roughness:.6,metalness:.4});
function buildArmor(B,root){
 const wp=n=>CH.rest[n].wp.clone();
 const add=(bone,mesh,nm)=>{mesh.castShadow=true;mesh.receiveShadow=true;root.add(mesh);mesh.updateMatrixWorld(true);B[bone].attach(mesh);ARMOR.pieces.push({m:mesh,bone,name:nm,lp:mesh.position.clone(),lq:mesh.quaternion.clone(),ls:mesh.scale.clone()});return mesh;};
 const segm=(a,b,rA,rB,bone,nm,ext=0)=>{const A=wp(a),Bp=wp(b);const len=A.distanceTo(Bp)*(1+ext);const g=new THREE.CylinderGeometry(rB,rA,len,16,1);const m=new THREE.Mesh(g,armorMat);m.position.copy(A).lerp(Bp,.5);m.quaternion.setFromUnitVectors(UP,Bp.clone().sub(A).normalize());return add(bone,m,nm);};
 const ball=(at,r,bone,nm,mat=armorMat,off)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(r,16,12),mat);m.position.copy(wp(at));if(off)m.position.add(off);return add(bone,m,nm);};
 // legs
 for(const s of ['l','r']){const sx=s==='l'?1:-1;
  segm('thigh_'+s,'calf_'+s,.098,.082,'thigh_'+s,'cuisse',-.06);
  ball('calf_'+s,.068,'calf_'+s,'poleyn',armorMat,new THREE.Vector3(0,0,.03));
  segm('calf_'+s,'foot_'+s,.075,.058,'calf_'+s,'greave',-.04);
  const F=wp('foot_'+s),Bl=wp('ball_'+s);const sab=new THREE.Mesh(new THREE.BoxGeometry(.11,.075,F.distanceTo(Bl)+.12),armorMat);sab.position.copy(F).lerp(Bl,.5);sab.position.y=.05;sab.lookAt(Bl.x,.05,Bl.z+0.0001);add('foot_'+s,sab,'sabaton');
  // arms
  const pa=new THREE.Mesh(new THREE.SphereGeometry(.125,18,12,0,TAU,0,Math.PI*.55),armorMat);pa.scale.set(1.1,.85,1.05);const paW=wp('upperarm_'+s).add(new THREE.Vector3(sx*.025,.02,0));pa.position.copy(paW);pa.rotation.z=-sx*.5;add('upperarm_'+s,pa,'pauldron');
  const pr=new THREE.Mesh(new THREE.TorusGeometry(.112,.012,6,22),trimMat);pr.position.copy(paW).add(new THREE.Vector3(sx*.02,-.03,0));pr.rotation.set(Math.PI/2,0,-sx*.5);add('upperarm_'+s,pr,'pauldron');
  segm('upperarm_'+s,'lowerarm_'+s,.068,.06,'upperarm_'+s,'rerebrace',-.25);
  ball('lowerarm_'+s,.06,'lowerarm_'+s,'couter');
  segm('lowerarm_'+s,'hand_'+s,.058,.05,'lowerarm_'+s,'vambrace',-.08);
  const H=wp('hand_'+s),M2=wp('middle_01_'+s);const gt=new THREE.Mesh(new THREE.BoxGeometry(.05,.07,.1),armorMat);gt.position.copy(H).lerp(M2,.5);gt.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),M2.clone().sub(H).normalize());add('hand_'+s,gt,'gauntlet');
 }
 // torso
 const p0=wp('pelvis'),s1=wp('spine_01'),s3=wp('spine_03'),nk=wp('neck_01');
 const prof=[[.17,0],[.2,.06],[.215,.16],[.222,.26],[.215,.34],[.18,.4],[.12,.43]].map(p=>new THREE.Vector2(p[0],p[1]));
 const ch=new THREE.Mesh(new THREE.LatheGeometry(prof,32),armorMat);ch.scale.set(1,(nk.y-.03-(s1.y))/.43,.78);ch.position.set(0,s1.y,s1.z+.01);add('spine_02',ch,'breastplate');
 for(let i=0;i<3;i++){const t=new THREE.Mesh(new THREE.TorusGeometry(.2-i*.004,.008,6,30),trimMat);t.rotation.x=Math.PI/2;t.scale.set(1,.78,1);t.position.set(0,s1.y+.02+i*.045,s1.z+.01);add('spine_02',t,'breastplate');}
 const fd=new THREE.Mesh(new THREE.CylinderGeometry(.205,.24,.2,24,1),armorMat);fd.scale.z=.8;fd.position.set(0,p0.y+.02,p0.z+.01);add('pelvis',fd,'fauld');
 const bt=new THREE.Mesh(new THREE.TorusGeometry(.21,.016,6,24),darkMat);bt.rotation.x=Math.PI/2;bt.scale.set(1,.8,1);bt.position.set(0,p0.y+.11,p0.z+.01);add('pelvis',bt,'fauld');
 const gor=new THREE.Mesh(new THREE.CylinderGeometry(.085,.14,.09,20),armorMat);gor.scale.z=.85;gor.position.set(0,nk.y-.02,nk.z);add('spine_03',gor,'gorget');
 // helm
 const hd=wp('Head');const hc=new THREE.Vector3(0,hd.y+.12,hd.z+.015);
 const helm=new THREE.Group();helm.position.copy(hc);
 const shell=new THREE.Mesh(new THREE.SphereGeometry(.152,28,20),armorMat);shell.scale.set(1,1.12,1.12);helm.add(shell);
 const vis=new THREE.Mesh(new THREE.SphereGeometry(.158,28,14,-.9+Math.PI/2,1.8,Math.PI*.38,Math.PI*.42),armorMat);vis.scale.set(1,1.12,1.18);helm.add(vis);
 const slit=new THREE.Mesh(new THREE.BoxGeometry(.2,.018,.05),darkMat);slit.position.set(0,.02,.165);helm.add(slit);
 const ridge=new THREE.Mesh(new THREE.BoxGeometry(.016,.2,.3),trimMat);ridge.position.set(0,.1,0);helm.add(ridge);
 const rim=new THREE.Mesh(new THREE.TorusGeometry(.155,.01,6,28),trimMat);rim.rotation.x=Math.PI/2;rim.scale.set(1,1.12,1);rim.position.y=-.1;helm.add(rim);
 for(let i=0;i<7;i++){const pl=new THREE.Mesh(new THREE.SphereGeometry(.045-i*.003,10,8),plumeMat);const a=i/6;pl.position.set(0,.2+Math.sin(a*2.6)*.08,-.02-a*.22);pl.scale.set(.8,1,1.5);helm.add(pl);}
 helm.traverse(o=>{if(o.isMesh){o.castShadow=true;}});
 add('Head',helm,'helm');
}
function setArmorVisibleInstant(on){ARMOR.on=on;ARMOR.pieces.forEach(p=>p.m.visible=on);CH.hairMeshes.forEach(h=>h.visible=!on);}
function armorOff(){if(!ARMOR.on||ARMOR.busy)return;ARMOR.busy=true;ARMOR.on=false;const order=['helm','gauntlet','pauldron','gorget','breastplate','vambrace','couter','rerebrace','fauld','cuisse','poleyn','greave','sabaton'];
 const ps=ARMOR.pieces.slice().sort((a,b)=>order.indexOf(a.name)-order.indexOf(b.name));
 const pileC=new THREE.Vector3(KS.pos.x+Math.sin(KS.yaw+1.6)*.8,0,KS.pos.z+Math.cos(KS.yaw+1.6)*.8);
 ps.forEach((p,i)=>setTimeout(()=>{scene.attach(p.m);p.fly={v:new THREE.Vector3(Rn(-1,1),Rn(1.5,2.6),Rn(-1,1)).add(pileC.clone().sub(p.m.position).setY(0).multiplyScalar(.9)),spin:new THREE.Vector3(Rn(-6,6),Rn(-6,6),Rn(-6,6)),rest:false};flying.push(p);if(p.name==='helm'){CH.hairMeshes.forEach(h=>h.visible=true);}sfxJ('clink');if(i===ps.length-1)setTimeout(()=>{ARMOR.busy=false;saveSoon();},700);},i*110));
}
function armorOn(){if(ARMOR.on||ARMOR.busy)return;ARMOR.busy=true;ARMOR.on=true;
 ARMOR.pieces.forEach((p,i)=>setTimeout(()=>{const fi=flying.indexOf(p);if(fi>=0)flying.splice(fi,1);if(p.m.parent!==scene){scene.add(p.m);}p.m.visible=true;p.back={t:0,from:p.m.position.clone(),fq:p.m.quaternion.clone()};backing.push(p);},i*70));
 setTimeout(()=>{ARMOR.busy=false;saveSoon();},ARMOR.pieces.length*70+600);}
const flying=[],backing=[];
function updArmor(dt){
 for(const p of flying){if(!p.fly||p.fly.rest)continue;const f=p.fly;f.v.y-=9.8*dt;p.m.position.addScaledVector(f.v,dt);p.m.rotation.x+=f.spin.x*dt;p.m.rotation.y+=f.spin.y*dt;p.m.rotation.z+=f.spin.z*dt;const gy=gY(p.m.position.x,p.m.position.z)+.06;if(p.m.position.y<gy){p.m.position.y=gy;if(Math.abs(f.v.y)<1.2){f.rest=true;}else{f.v.y*=-.3;f.v.x*=.5;f.v.z*=.5;f.spin.multiplyScalar(.4);sfxJ('clink',.4);}}}
 for(let i=backing.length-1;i>=0;i--){const p=backing[i];p.back.t+=dt*2.2;const t=smooth(0,1,p.back.t);const B=CH.bones[p.bone];B.updateWorldMatrix(true,false);
  const tw=p.lp.clone().applyMatrix4(B.matrixWorld);const tqW=B.getWorldQuaternion(new THREE.Quaternion()).multiply(p.lq);
  const arc=Math.sin(t*Math.PI)*.6;p.m.position.copy(p.back.from).lerp(tw,t);p.m.position.y+=arc;p.m.quaternion.copy(p.back.fq).slerp(tqW,t);
  if(p.back.t>=1){B.add(p.m);p.m.position.copy(p.lp);p.m.quaternion.copy(p.lq);p.m.scale.copy(p.ls);backing.splice(i,1);sfxJ('clink',.5);emit('spark',tw,new THREE.Vector3(Rn(-.5,.5),Rn(.3,1),Rn(-.5,.5)),.5,.07,'#fff3c0',0,.9);if(p.name==='helm')CH.hairMeshes.forEach(h=>h.visible=false);}}
}

/* ---------- swords ---------- */
const bladeMat=new THREE.MeshStandardMaterial({color:LC('#eef1f5'),metalness:1,roughness:.14,envMapIntensity:1.4});
const leatherMat=new THREE.MeshStandardMaterial({color:LC('#4a3020'),roughness:.8});
function makeSword(){const g=new THREE.Group();const M=(geo,mat,x,y,z)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;g.add(m);return m;};
 M(new THREE.BoxGeometry(.045,.86,.009),bladeMat,0,.53,0);const tip=M(new THREE.ConeGeometry(.0325,.09,4),bladeMat,0,1.005,0);tip.scale.z=.2;
 M(new THREE.BoxGeometry(.25,.026,.034),trimMat,0,.09,0);M(new THREE.CylinderGeometry(.017,.017,.17,8),leatherMat,0,0,0);M(new THREE.SphereGeometry(.032,10,8),trimMat,0,-.1,0);return g;}
let swordHand,swordGround;
function buildSwords(B){swordHand=makeSword();const H=CH.rest.hand_r.wp.clone(),M2=CH.rest.middle_01_r.wp.clone();swordHand.position.copy(H).lerp(M2,.7).add(new THREE.Vector3(0,-.02,0));
 swordHand.quaternion.setFromUnitVectors(UP,new THREE.Vector3(0,0,1));CH.bones.hand_r.attach(swordHand);swordHand.visible=false;GRIP={p:swordHand.position.clone(),q:swordHand.quaternion.clone()};
 swordGround=makeSword();swordGround.rotation.set(Math.PI,0,.12);scene.add(swordGround);}

/* ================= bench & pond ================= */
const BENCH={};
(function(){const d=new THREE.Vector3(-OAK.x,0,-OAK.z).normalize();const p=new THREE.Vector3(OAK.x+d.x*1.9,0,OAK.z+d.z*1.9);p.y=gY(p.x,p.z);
 BENCH.pos=p;BENCH.yaw=Math.atan2(d.x,d.z);
 const g=new THREE.Group();g.position.copy(p);g.rotation.y=BENCH.yaw;scene.add(g);
 const wood=new THREE.MeshStandardMaterial({color:LC('#8a5a34'),roughness:.85});const wood2=new THREE.MeshStandardMaterial({color:LC('#6e4428'),roughness:.9});
 BENCH.h=.42;
 const seat=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,1.7,14),wood);seat.rotation.z=Math.PI/2;seat.scale.set(1,1,.62);seat.position.set(0,BENCH.h-.06,-.05);g.add(seat);
 for(const sx of [-.62,.62]){const st=new THREE.Mesh(new THREE.CylinderGeometry(.16,.19,BENCH.h-.12,10),wood2);st.position.set(sx,(BENCH.h-.12)/2,-.05);g.add(st);}
 g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});BENCH.g=g;})();
function setBenchHeight(h){BENCH.h=h;BENCH.g.children[0].position.y=h-.07;BENCH.g.children[1].scale.y=BENCH.g.children[2].scale.y=(h-.12)/(BENCH.h0||(.42-.12));BENCH.g.children[1].position.y=BENCH.g.children[2].position.y=(h-.12)/2;}
const POND={pos:new THREE.Vector3(PONDC.x,0,PONDC.z),r:PONDC.r,rEff:PONDC.r};POND.pos.y=heightRaw(POND.pos.x,POND.pos.z)+.04;
const LAKE={pos:new THREE.Vector3(LAKEC.x,LAKEC.h+.05,LAKEC.z),r:LAKEC.r,m:null};
LAKE.skT={value:0};
/* the skin of the lake, open or frozen: deep in the middle, a soft shore, wide slow swells. Nothing in it is smaller than a couple of metres, so nothing in it can sparkle, however far away it is */
function lakeSkin(M,ice){const c=h=>{const q=LC(h);return 'vec3('+[q.r,q.g,q.b].map(v=>v.toFixed(4)).join(',')+')';};M.onBeforeCompile=sh=>{sh.uniforms.uSk=LAKE.skT;
  sh.vertexShader='varying vec2 vSk;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vSk=position.xy;');
  sh.fragmentShader='varying vec2 vSk;uniform float uSk;\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n {float r=length(vSk)/'+LAKE.r.toFixed(2)+';vec2 q=vSk+vec2(sin(vSk.y*.55+1.3),sin(vSk.x*.47))*.9;float a=sin(q.x*1.05+q.y*.62'+(ice?'':'+uSk*.42')+'),b=sin(q.y*1.7-q.x*.8'+(ice?'':'-uSk*.36')+'),w=a*.6+b*.4;'+
   (ice?'float k=smoothstep(1.,.5,r+w*.13);diffuseColor.rgb*=mix('+c('#eef4fb')+','+c('#a9cfe6')+',k);'
       :'float k=smoothstep(1.03,.8,r+w*.03);diffuseColor.rgb=mix('+c('#4d98ad')+','+c('#1b5c9a')+',k)*(1.+w*.13*k);diffuseColor.a*=smoothstep(1.,.955,r);')+'}');};
 M.customProgramCacheKey=()=>'lake'+(ice?'I':'W');return M;}
(function(){const m=new THREE.Mesh(new THREE.CircleGeometry(LAKE.r,56),lakeSkin(new THREE.MeshStandardMaterial({roughness:.16,metalness:0,transparent:true,opacity:.84,envMapIntensity:1.15,side:THREE.DoubleSide,depthWrite:false})));m.rotation.x=-Math.PI/2;m.position.copy(LAKE.pos);m.renderOrder=2;scene.add(m);LAKE.m=m;
 /* the reeds: one mesh instead of 126. A stalk is thinner than a pixel from across the lake, and drawn as a solid thing it blinked with every step of the camera.
    Each is a ribbon that turns to the eye, never narrower than a pixel, and what it is thinner than that it is paler */
 const P=[],N=[],C=[],A=[],Q=[],I=[],stalk=(x,y0,z,dx,h0,h1,w,col,wet)=>{const L=Math.hypot(dx,1),b=P.length/3;for(const [h,s] of [[h0,-1],[h0,1],[h1,1],[h1,-1]]){P.push(x+dx*h,y0+h,z);N.push(0,1,0);C.push(col.r,col.g,col.b);A.push(dx/L,1/L,0);Q.push(s,w*(h===h0?1:.65),h===h0&&wet?1:0);}I.push(b,b+1,b+2,b,b+2,b+3);};
 const cG=LC('#d9c98c'),cB=LC('#94603a');for(let i=0;i<Math.round(LAKE.r*9);i++){const a=Math.random()*TAU,r=LAKE.r+Rn(-.5,.7),x=LAKE.pos.x+Math.cos(a)*r,z=LAKE.pos.z+Math.sin(a)*r,h=Rn(.6,1.3),y=gY(x,z),dx=Rn(-.15,.15);stalk(x,y,z,dx,0,h,.02,cG,r<LAKE.r);if(Math.random()<.4)stalk(x,y,z,dx,h-.05,h+.13,.034,cB,0);}
 const g=new THREE.BufferGeometry();for(const [k,v,n] of [['position',P,3],['normal',N,3],['color',C,3],['rAx',A,3],['rSd',Q,3]])g.setAttribute(k,new THREE.Float32BufferAttribute(v,n));g.setIndex(I);g.computeBoundingSphere();g.boundingSphere.radius+=1;
 const M=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,transparent:true,depthWrite:false,side:THREE.DoubleSide}),U=LAKE.reedU={uWat:{value:LAKE.pos.y},uPxH:{value:1000}};M.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);
  sh.vertexShader='attribute vec3 rAx,rSd;uniform float uWat,uPxH;varying vec3 vRd;\n'+sh.vertexShader.replace('#include <project_vertex>',`if(rSd.z>.5)transformed.y=max(transformed.y,uWat);vec4 mvPosition=viewMatrix*vec4(transformed,1.);vec3 rV=-normalize(cross((viewMatrix*vec4(rAx,0.)).xyz,mvPosition.xyz));
   float rP=max(1e-4,-2.*mvPosition.z/(projectionMatrix[1][1]*uPxH)),rH=max(rSd.y,.55*rP),rE=rH+rP;mvPosition.xyz+=rV*rSd.x*rE;vRd=vec3(rSd.x*rE/rP,rH/rP,rSd.y/rH*(1.-smoothstep(55.,85.,-mvPosition.z)));gl_Position=projectionMatrix*mvPosition;`);
  sh.fragmentShader='varying vec3 vRd;\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.a*=clamp(vRd.y+.5-abs(vRd.x),0.,1.)*vRd.z;if(diffuseColor.a<.01)discard;');};
 const reeds=new THREE.Mesh(g,M);reeds.renderOrder=3;scene.add(reeds);LAKE.reeds=reeds;})();POND.y0=POND.pos.y;
(function(){const m=new THREE.Mesh(new THREE.CircleGeometry(POND.r,40),new THREE.MeshStandardMaterial({color:LC('#3d8fd6'),roughness:.06,metalness:.25,transparent:true,opacity:.84,envMapIntensity:1.5,side:THREE.DoubleSide,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.copy(POND.pos);m.receiveShadow=true;scene.add(m);POND.m=m;
 const rim=new THREE.Mesh(new THREE.RingGeometry(POND.r-.05,POND.r+.35,40),new THREE.MeshStandardMaterial({color:LC('#7a6a4a'),roughness:1}));rim.rotation.x=-Math.PI/2;rim.position.copy(POND.pos).add(new THREE.Vector3(0,-.01,0));scene.add(rim);
 const rk=new THREE.MeshStandardMaterial({color:LC('#8d8f94'),roughness:.9,flatShading:true});for(let i=0;i<9;i++){const a=i/9*TAU+.3;const s=Rn(.15,.32);const r=new THREE.Mesh(new THREE.DodecahedronGeometry(s,0),rk);r.position.set(POND.pos.x+Math.cos(a)*(POND.r+.25),POND.pos.y,POND.pos.z+Math.sin(a)*(POND.r+.25));r.scale.y=.6;r.castShadow=true;scene.add(r);}})();

/* ================= actions ================= */

/* ---------- carrying a bundle (logs, stones, supplies) ---------- */
function makeBundle(kind){const g=new THREE.Group();
 if(kind==='stones'){const m=new THREE.MeshStandardMaterial({color:LC('#8d8a86'),roughness:.95});for(let i=0;i<4;i++){const r=new THREE.Mesh(new THREE.DodecahedronGeometry(Rn(.07,.1),0),m);r.position.set(Rn(-.12,.12),Rn(-.03,.06),Rn(-.05,.05));r.castShadow=true;g.add(r);}}
 else{const bark=new THREE.MeshStandardMaterial({color:LC('#6b4a2b'),roughness:.9}),cut=new THREE.MeshStandardMaterial({color:LC('#c9a46a'),roughness:.8});
  for(let i=0;i<5;i++){const L=Rn(.62,.78),r=Rn(.035,.05);const c=new THREE.Mesh(new THREE.CylinderGeometry(r,r,L,8),[bark,cut,cut]);c.rotation.z=Math.PI/2;c.rotation.y=Rn(-.12,.12);c.position.set(Rn(-.04,.04),(i<3?0:.075)+Rn(-.01,.01),(i<3?(i-1)*.085:(i-3.5)*.085));c.castShadow=true;g.add(c);}}
 return g;}
function holdBundle(kind){dropBundle(true);const b=makeBundle(kind);const sp=CH.bones.spine_03;sp.updateWorldMatrix(true,false);const p=new THREE.Vector3();sp.getWorldPosition(p);
 const cq=charQuat();p.add(new THREE.Vector3(0,-.22,.3).applyQuaternion(cq));b.position.copy(p);b.quaternion.copy(cq);scene.add(b);sp.attach(b);KS.bundle=b;sfxJ('thud',.25);}
function dropBundle(silent){const b=KS.bundle;KS.bundle=null;if(!b)return;const w=new THREE.Vector3();b.getWorldPosition(w);scene.attach(b);if(!silent){b.position.y=gY(w.x,w.z)+.06;dust(new THREE.Vector3(w.x,gY(w.x,w.z),w.z),6);sfxJ('thud',.4);setTimeout(()=>{if(b.parent)b.parent.remove(b);},2600);}else if(b.parent)b.parent.remove(b);}
function gatherPoint(from){
 /* the largest land: the woods at the old edge are gone, and wood comes from a grove: the nearest (now and then the next nearest), at its edge on the side he comes from */
 if(LBIG&&GROVES.length){const L=GROVES.map(g=>[Math.hypot(g.x-from.x,g.z-from.z),g]).sort((p,q)=>p[0]-q[0]),[d,g]=L[L.length>1&&Math.random()<.3?1:0];
  if(d<150){const k=(g.R+1.6)/Math.max(d,.5),t=Rn(-.5,.5),dx=(from.x-g.x)*k,dz=(from.z-g.z)*k;return [g.x+dx*Math.cos(t)-dz*Math.sin(t),g.z+dx*Math.sin(t)+dz*Math.cos(t)];}}
 const a=Math.atan2(from.x,from.z)+Rn(-.9,.9);const aSet=Math.atan2(SET.x,SET.z);let ang=a;if(Math.abs(wrapA(ang-aSet))<.6)ang+=1.2;const R=vilR()-1.5;return [Math.sin(ang)*R,Math.cos(ang)*R];}
function buildSequence(what,onDone){const home=KS.pos.clone();const bx=home.x+Math.sin(KS.yaw)*1.4,bz=home.z+Math.cos(KS.yaw)*1.4;const stone=/stone|rock|well|wall|oven|forge|fire ?pit/i.test(what||'');
 const [gx,gz]=gatherPoint(home);let trips=/house|home|cabin|hut|cottage|boat|raft|bridge|shelter|barn|shed|tower|wall/i.test(what||'')?2:1;const seq=[...toStand()];
 for(let t=0;t<trips;t++){seq.push(A.walk(gx+Rn(-1,1),gz+Rn(-1,1),.3),A.anim('PickUp_Table',.85,{once:true,fade:.2}),A.fn(()=>holdBundle(stone?'stones':'logs')),A.walk(home.x+Rn(-.4,.4),home.z+Rn(-.4,.4),.3),A.fn(()=>{facePoint(new THREE.Vector3(bx,0,bz));dropBundle(false);}),A.wait(.4));}
 seq.push(A.base('kneel'),A.fn(()=>{let k=0;const iv=setInterval(()=>{if(++k>6||KS.base!=='kneel'){clearInterval(iv);return;}sfxJ('clink',.35);dust(new THREE.Vector3(bx,gY(bx,bz),bz),3);},600);}),A.wait(3.8),A.fn(()=>{createThing(what,'job',new THREE.Vector3(bx,0,bz));onDone&&onDone();}),A.base('stand'),A.g(pick(['nod','stretch','cheer'])));
 Q(...seq);}
const GDUR={stretch:2.8,scratch:2.2,lookaround:3.2,cry:7,pray:9,ponder:5,wave:2.4,bow:2.2,nod:1.4,shake:1.6,laugh:2.2,cheer:2.2,shrug:1.8,facepalm:2.4,dance:6,highfive:1.8,practice:7,eat:3.4,drink:3,hold:6,pet:2.6,hug:2.6,point:1.8};
const A={base:(v,dur)=>({t:'base',v,dur}),g:(v,dur,o)=>Object.assign({t:'gesture',v,dur:dur||GDUR[v]||2},o||{}),walk:(x,z,stop,run)=>({t:'walk',x,z,stop:stop||.1,run}),wait:d=>({t:'wait',dur:d}),fn:f=>({t:'fn',f}),anim:(n,dur,o)=>({t:'anim',n,dur,o})};
function Q(...a){KS.queue.push(...a);}
function plannedBase(){for(let i=KS.queue.length-1;i>=0;i--)if(KS.queue[i].t==='base')return KS.queue[i].v;if(KS.cur&&KS.cur.t==='base')return KS.cur.v;return KS.base;}
function toStand(){const b=plannedBase();return b==='stand'?[]:[A.base('stand')];}
function clearQ(){KS.queue.length=0;KS.cur=null;KS.gesture=null;KS.walking=false;KS.lock=null;if(KS.carry)dropCarry();if(KS.bundle)dropBundle(false);if(KS.practice)endPractice();}
function startAction(a){a.el=0;
 if(a.t==='base'){const from=KS.base,to=a.v;
  if(from===to){a.dur=0;return;}
  if(from==='sit'){lockAnim('Sitting_Exit',1.0,{once:true,fade:.25});KS.seat=null;KS.seatH=null;a.dur=a.dur||1.0;}
  else if(from==='lie'){lockAnim('Death01',1.6,{once:true,ts:-1.5,fade:.15});a.dur=a.dur||1.6;}
  else a.dur=a.dur||.6;
  if(to==='sit'){KS.lock=null;lockAnim('Sitting_Enter',1.25,{once:true,fade:.25});a.dur=1.3;}
  if(to==='lie')a.dur=2.2;
  KS.base=to;if(to!=='lie')KS.sleeping=false;
 }
 else if(a.t==='gesture'){KS.gesture={v:a.v,start:T,dur:a.dur,dir:a.dir};if(a.v==='practice')startPractice();}
 else if(a.t==='anim'){lockAnim(a.n,a.dur,a.o||{once:true});}
 else if(a.t==='fn'){try{a.f();}catch(e){console.warn(e);}a.dur=0;}
}
function finishAction(){const a=KS.cur;KS.cur=null;if(!a)return;if(a.t==='gesture'){if(a.v==='practice')endPractice();KS.gesture=null;}if(a.t==='walk'){KS.walking=false;KS.run=false;KS.spdCur=0;}}
function processQueue(dt){
 if(!KS.cur){if(!KS.queue.length)return;KS.cur=KS.queue.shift();startAction(KS.cur);}
 const a=KS.cur;if(!a)return;a.el+=dt;
 if(a.t==='walk'){const tx=typeof a.x==='function'?a.x():a.x,tz=typeof a.z==='function'?a.z():a.z;const dx=tx-KS.pos.x,dz=tz-KS.pos.z;const dist=Math.hypot(dx,dz);if(dist<a.stop||a.el>(a.lim||(a.lim=Math.max(30,dist*.9*ojLim()+8)))){finishAction();return;}
  if(a.bestD==null||dist<a.bestD-.15||(KS.pos.x-a.bx)**2+(KS.pos.z-a.bz)**2>.36){a.bestD=dist;a.bestT=a.el;a.bx=KS.pos.x;a.bz=KS.pos.z;}else if(a.el-a.bestT>2.2){finishAction();return;} // stuck against something: give up
  KS.walking=true;const far=(a.run||dist>7)&&!KS.bundle;KS.run=far&&!(OJ.f&&(OJ.f.norun||OJ.f.chair));KS.yawT=Math.atan2(dx,dz);const turn=Math.abs(wrapA(KS.yawT-KS.yaw));const spd=ojSpd(far)*((S.health<45||T<(KS.limpUntil||0))?.62:1);const want=(turn>1.2?.25:turn>.6?.6:1)*spd*Math.min(1,.35+dist/1.1);KS.spdCur=(KS.spdCur||0)+(want-(KS.spdCur||0))*Math.min(1,dt*(want>(KS.spdCur||0)?3.2:5));const sp=Math.min(dist,KS.spdCur*dt);{const dv={x:dx/dist,z:dz/dist};if(dist>.6)steerAround(KS.pos,dv,.3,{x:tx,z:tz});KS.pos.x+=dv.x*sp;KS.pos.z+=dv.z*sp;}
  if(AN.cur&&(AN.key==='Walk_Loop'||AN.key==='Jog_Fwd_Loop'))AN.cur.timeScale=legPace(AN.key,KS.spdCur,1);
  KS.stepT-=dt*(AN.cur?AN.cur.timeScale:1);if(KS.stepT<=0){KS.stepT=KS.run?.36:.66;if(!ojIn())sfxJ('step');}
  if(Math.hypot(KS.pos.x-OAK.x,KS.pos.z-OAK.z)>3)KS.loc='meadow';return;}
 if(a.el>=(a.dur||0))finishAction();
}
const camYaw=()=>Math.atan2(camera.position.x-KS.pos.x,camera.position.z-KS.pos.z);
function faceCamera(){KS.yawT=camYaw();}
function facePoint(p){KS.yawT=Math.atan2(p.x-KS.pos.x,p.z-KS.pos.z);}
function wake(grumpy){if(KS.sleeping){KS.sleeping=false;clearQ();Q(A.base('stand'));setEmotion(grumpy?'annoyed':'sleepy',grumpy?2:1,grumpy?40:30);return true;}return false;}
function attend(sec){KS.attendUntil=Math.max(KS.attendUntil,T+sec);}
function sitBench(){const fwd=new THREE.Vector3(Math.sin(BENCH.yaw),0,Math.cos(BENCH.yaw));const front=BENCH.pos.clone().add(fwd.clone().multiplyScalar(.45));
 return [...toStand(),A.walk(front.x,front.z,.12),A.fn(()=>{KS.yawT=BENCH.yaw;KS.yaw=wrapA(KS.yaw);}),A.wait(.5),A.fn(()=>{const p=BENCH.pos.clone().add(fwd.clone().multiplyScalar(-(CH.sitPelvisZ||0)+.04));KS.slide={from:KS.pos.clone(),to:new THREE.Vector3(p.x,0,p.z),t:0};KS.seat={y:0};KS.seatH=null;KS.loc='oak';}),A.base('sit')];}
function startPractice(){KS.practice=true;if(swordHand){swordHand.visible=true;swordGround.visible=false;}}
function endPractice(){KS.practice=false;if(swordHand&&!KS.fight){swordHand.visible=false;plantSword();swordGround.visible=true;}}
function plantSword(){if(!swordGround)return;const a=KS.yaw;const x=KS.pos.x+Math.cos(a)*-.7,z=KS.pos.z-Math.sin(a)*-.7;swordGround.position.set(x,gY(x,z)+.8,z);swordGround.rotation.set(Math.PI,a,.1);}

function doAct(n,arg){
 if(KS.mode!=='normal')return;
 if(DRM.on)return;
 if(KS.sleeping&&n!=='sleep')KS.sleeping=false;
 KS.nextAuto=Math.max(KS.nextAuto,T+20);
 switch(n){
  case 'wave':case 'bow':case 'nod':case 'laugh':case 'cheer':case 'shrug':case 'facepalm':case 'hug':Q(...(KS.base==='lie'?[A.base('stand')]:[]),A.g(n));break;
  case 'shake_head':Q(A.g('shake'));break;
  case 'cry':Q(...(plannedBase()==='lie'?[A.base('stand')]:[]),A.g('cry'));KS.tearsUntil=T+7;break;
  case 'pray':Q(...toStand(),A.base('kneel'),A.g('pray'),A.base('stand'));break;
  case 'ponder':Q(...(plannedBase()==='lie'?[A.base('stand')]:[]),A.g('ponder'));break;
  case 'wonder_at_sky':KS.lookSkyUntil=T+14;break;
  case 'high_five':Q(...toStand(),A.g('highfive'));break;
  case 'dance':Q(...toStand(),A.g('dance'));break;
  case 'look_at_sky':KS.lookSkyUntil=T+10;break;
  case 'look_at_visitor':attend(40);break;
  case 'sit':case 'sit_on_bench':Q(...sitBench());break;
  case 'stand':Q(A.base('stand'));break;
  case 'kneel':Q(...toStand(),A.base('kneel'));break;
  case 'lie_down':Q(...toStand(),A.base('lie'));break;
  case 'sleep':Q(...toStand(),A.fn(()=>{if(ARMOR.on)armorOff();if(hasRitual('hide')&&chatterOK())think('🕯️','Hide when the sky is angry at night.');}),A.wait(1.2),A.base('lie'),A.fn(()=>{KS.sleeping=true;}));break;
  case 'practice_sword':Q(...toStand(),A.fn(()=>{if(!ARMOR.on)armorOn();}),A.wait(ARMOR.on?0:1.6),A.g('practice'),A.fn(()=>{try{skillUp('sword',1.1);bodyAdd('fit',.012);bodyAdd('dirt',.04);lifeInit().day.trained=true;}catch(e){}}));break;
  case 'take_off_armor':Q(...toStand(),A.fn(armorOff),A.wait(1.8));break;
  case 'put_on_armor':Q(...toStand(),A.fn(armorOn),A.wait(1.8));break;
  case 'walk_to_oak':Q(...sitBench());break;
  case 'walk_to_pond':{const a=Math.random()*TAU;Q(...toStand(),A.walk(POND.pos.x+Math.cos(a)*(POND.r+.7),POND.pos.z+Math.sin(a)*(POND.r+.7)),A.fn(()=>facePoint(POND.pos)));break;}
  case 'walk_to_meadow':Q(...toStand(),A.walk(Rn(-1.5,1.5),Rn(-.5,1.5)),A.fn(faceCamera));break;
  case 'run_around':{const pts=[0,1,2,3].map(()=>diskPointR(2,9));Q(...toStand(),...pts.map(p=>A.walk(p[0],p[1],.3,true)),A.fn(faceCamera));break;}
  case 'pick_flowers':{const [x,z]=diskPointR(1,7);Q(...toStand(),A.walk(x,z),A.base('kneel'),A.wait(4),A.fn(()=>{S.needs.fun=Math.min(100,S.needs.fun+5);}),A.base('stand'),A.fn(faceCamera));break;}
 }
}
function diskPointR(r0,r1,m){if(r1>=10&&!m)r1=r1*vilR()/15;for(let k=0;k<20;k++){const u=Math.random();const r=Math.sqrt(r0*r0+u*(r1*r1-r0*r0));const a=Math.random()*TAU;const x=Math.sin(a)*r,z=Math.cos(a)*r;if(Math.hypot(x-POND.pos.x,z-POND.pos.z)>POND.r+.6&&Math.hypot(x-OAK.x,z-OAK.z)>1)return [x,z];}return [0,1];}

