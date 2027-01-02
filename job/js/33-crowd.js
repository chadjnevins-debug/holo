/* ================= a village of thousands =================
   Every villager used to carry a whole body all the time: sixty-five bones, four skinned shapes and an animation
   player of their own. That is fine for two hundred people and far too much for two thousand.
   Now only the people nearest the camera have that body - and anyone something is happening to: held, thrown,
   talked to, carried, falling. Everyone else is a "stand-in": the same person, living the same life by the same
   rules, but
     - drawn as a simple figure in their own shape, hair and colours, made once from the real shapes; all stand-ins
       of one kind go to the graphics chip as a single piece, however many there are;
     - thinking and walking in coarser steps (04-world.js), and drawn gliding between them.
   Come closer and the real body is put back on, nearest first, a few a frame. A village smaller than the number of
   bodies allowed (CRW.cap) never sees any of this.
   A character with a made body of their own keeps that body as a stand-in: only its hidden skeleton is put away,
   and the poses come from one shared model instead.
   If anything here goes wrong the whole thing switches itself off and everybody gets their body back. */
const CRW={on:true,ph:0,now:[],rest:[],none:[],nowF:-1,nowP:[],npF:-1,npV:-1,lv:1,rv:0,recs:[],oth:[],oV:-1,oL:null,oN:-1,oC:-1,pk:null,cap:MOBILE?100:280,cell:.075,cell2:.15,far:MOBILE?30:44,vb:2,vk:new Map(),ok:false,bad:0,t:0,wq:[],wi:0,list:[],tmp:[],full:0,st:null,H:0,tex:null,data:null,free:[],top:0,dirty:0,rr:0,
 vars:new Map(),accs:new Map(),txc:new Map(),pose:{},mat:null,keep:null,uPal:{value:null},uPalH:{value:1},n:{wake:0,drop:0,lazy:0,inst:0,fail:0},fr:new THREE.Frustum(),pm:new THREE.Matrix4(),sp:new THREE.Sphere(new THREE.Vector3(),1.3)};
try{const c=+localStorage.getItem('job.crowdCap');if(c>=8&&c<=5000)CRW.cap=c;if(localStorage.getItem('job.crowd')==='0')CRW.on=false;}catch(e){}
CRW.budHi=MOBILE?120:160;CRW.budLo=40;CRW.bud=CRW.budHi;CRW.rs=0;CRW.over=0;   // how many far-off walkers may take a step in one frame (see crwSteps)
const CRW_AMAP={idle:'Idle_Loop',walk:'Walk_Loop',run:'Jog_Fwd_Loop',dash:'Run_Loop',attack:'Punch_Jab',death:'Death01',hit:'Hit_Chest',talk:'Idle_Talking_Loop',dance:'Dance_Loop',sit:'Sitting_Idle_Loop',sitTalk:'Sitting_Talking_Loop',work:'Fixing_Kneeling',chop:'Sword_Attack',crouch:'Crouch_Idle_Loop',pick:'PickUp_Table',interact:'Interact',lie:'Death01',flail:'Jump_Loop',chop2:'TreeChopping_Loop',water:'Farm_Watering',harvest:'Farm_Harvest',plant:'Farm_PlantSeed',fold:'Idle_FoldArms_Loop',eat:'Consume',nod:'Yes',no:'Idle_No_Loop',getup:'LayToIdle',lantern:'Idle_Lantern_Loop'};
function crwReady(){if(CRW.ok)return true;if(!CRW.on||CRW.bad)return false;try{if(!LOOK.on||!LOOK.F||!CH.clips||!CH.clips.Idle_Loop)return false;}catch(e){return false;}return CRW.ok=true;}
// someone the game builds itself (not Job in another body, not a ready-made model)
function crwIs(o){return !!(o&&o.person&&o.human&&o.g&&o.spec&&!o.spec.model&&!o.spec.incarnate);}
// a real body at once, whatever the distance / a real body sooner than their distance alone would give them
function crwMust(o){return !!(o.held||o.air||o.talking||o.carried||o.__sea&&!o.__sea.folk||o.__wet||o.downT||o.dying>0||o.flash>0||KS.riding===o||o._crwNeed>RT);}
function crwWant(o){return !!(o.vpose||o.__pair||o.__story||o.hostile||o.__ev);}
function crwNeed(o,secs){if(o&&crwIs(o)){o._crwNeed=RT+(secs||20);if(o._crw&&o.alive)crwWake(o);}}

/* ---------- putting a body away, and putting it back on ---------- */
// what stands where the body was: the size and the lift every other part of the game reads off it
function crwStub(o,k,y){const st=new THREE.Group();st.name='standIn';st.userData.crw=1;st.scale.setScalar(k);st.position.y=y;o.g.add(st);
 o.model=st;o.mixer=null;o.act=null;o.curA=null;o.handR=null;o.__head=undefined;o.__vb=null;o.__pb=null;o._acc=null;o._crw=1;o._slow=true;o._vis=false;
 // the few things looked at every frame are kept in a small record of their own: the villager itself carries hundreds of fields and is slow to read
 o._c={o,g:o.g,st,p:o.g.position,on:true,slow:true,ld:Math.random(),th:1,j:.8+((o.id||0)*.6180339887%1)*.4,due:0,w:false,no:false,bd:o.__bd||null,sx:0,sy:0,sz:0,sr:0,wp:(o.id||0)*1.7%6.28,wa:0,vis:false,lv:0,snap:true};o._ld=0;CRW.list.push(o);return st;}
// asked by buildPersonModel: true = a stand-in was made instead of a body
function crwLazy(o,spec,fem){if(o._crwW||!o.g||!spec||spec.incarnate)return false;
 if(!crwReady()||CRW.full<CRW.cap||ppHas(spec)){CRW.full++;return false;}
 const age=spec.age_stage||'adult',adult=age==='adult'||age==='teen',k=grwO(o,spec);o.__gk=k;
 crwStub(o,k*(adult?(+spec.height||1):1),.03*k);o.size=new THREE.Vector3(.6,1.8*k*(+spec.height||1),.4);o.human=true;o.ageStage=age;o.fem=fem;o.clips=CH.clips;o.amap=Object.assign({},CRW_AMAP);o._c.ld=9;CRW.n.lazy++;pplDirty();return true;}   // (their first step at once: it is what puts them on the map of bodies)
// what only this one body owned goes back to the graphics chip; what all bodies share stays
function crwFree(m){try{if(!CRW.keep){const S=CRW.keep=new Set();for(const k in ASSETS){const a=ASSETS[k];if(a&&a.scene)a.scene.traverse(x=>{if(x.geometry)S.add(x.geometry);});}}
 const K=CRW.keep,sk=new Set();m.traverse(x=>{if(x.isSkinnedMesh&&x.skeleton)sk.add(x.skeleton);const g=x.geometry;if(!g)return;const look=!!x.userData.lod;
  if(!look&&!K.has(g)&&!(g.userData&&g.userData.bigBS))g.dispose();
  if(look||!x.isSkinnedMesh){const a=Array.isArray(x.material)?x.material:[x.material];for(const q of a)if(q&&q.dispose)q.dispose();}});
 for(const s of sk)if(s.dispose)s.dispose();}catch(e){}}
// somebody out of a photograph has shapes of their own: these are made ahead, so that they are not missing from the picture for a moment when their body is put away
function crwFit(o){if(o._cv||o._cvBad||o.pp||!phOn(o.spec))return true;if(CRW.vb<=0)return false;try{return crwDress(o);}catch(e){o._cvBad=1;o._crwNeed=1e12;crwErr('dress',e);return true;}}
function crwDrop(o){const m=o.model;if(o._crw||!m||!o.mixer||!crwIs(o)||!crwReady())return false;
 try{if(o.prop){if(o.prop.parent)o.prop.parent.remove(o.prop);o.prop=null;}}catch(e){}
 try{o.mixer.stopAllAction();o.mixer.uncacheRoot(m);}catch(e){}
 if(m.userData.look&&LOOK.n>0)LOOK.n--;crwFree(m);if(m.parent)m.parent.remove(m);
 const st=crwStub(o,1,0);st.scale.copy(m.scale);st.position.copy(m.position);crwMoved(o,o._c,1);
 if(o.pp){o.pp.B={};o.pp.ch=null;o.pp.hid=[];if(o.pp.H)o.pp.H.visible=false;}   // (shown again, and posed, the moment they are in view: crwAfter)
 CRW.full--;CRW.n.drop++;return true;}
function crwWake(o){if(!o._crw)return false;const st=o.model;let ok=false;
 o._crwW=1;try{if(st&&st.parent)st.parent.remove(st);o.model=null;o._crw=0;buildPersonModel(o,o.spec);ok=!!(o.model&&o.mixer);}catch(e){crwErr('body back',e);}o._crwW=0;
 if(!ok){// it did not work: they stay as they were, and are not tried again for a while
  try{if(o.model&&o.model!==st&&o.model.parent)o.model.parent.remove(o.model);}catch(e){}o.model=st;o.mixer=null;o._crw=1;if(st&&!st.parent)o.g.add(st);o._crwNo=RT+30;o._crwNeed=0;CRW.n.fail++;return false;}
 if(o._c){const c=o._c;c.on=false;o._c=null;crwMoved(o,c,0);}else CRW.lv++;
 const i=CRW.list.indexOf(o);if(i>=0)CRW.list.splice(i,1);
 if(st)o.model.position.y=st.position.y;
 o.handR=null;o.__head=undefined;o._fc=0;o._far=undefined;o._cm=null;o._slow=false;o._ld=0;o._mt=0;
 try{const k=lookOf(o);if(k)lookLod(k,1e6);}catch(e){}
 if(o.__pk){try{o.model.traverse(b=>{if(b.isBone&&b.name==='hand_r')o.handR=b;});propOn(o.handR,o.__pk,o);}catch(e){}}
 if(o.rprop)o.rprop.visible=true;if(o.wmesh)o.wmesh.visible=true;
 CRW.full++;CRW.n.wake++;crwPose(o);return true;}
/* the body that comes back is at once in the middle of what the stand-in was doing. (It used to start out standing: whoever looked into a tent or a house at night saw every sleeper stand upright in bed
   and sink down, and a family sitting on the grass got up and sat down again) */
function crwPose(o){if(!o.alive||!o.mixer||o.held||o.air||o.downT>0||o.dying>0||o.flash>0)return;CRW.wk=o;try{const k=o.moving?moveKind(o):o.lifeOnce&&o.lifeAnim!=='lie'?'idle':o.lifeAnim||'idle';
 o.mixer.stopAllAction();o.act=null;o.curA=null;playObj(o,k,!!o.lifeOnce&&k==='lie');if(!o.act)playObj(o,'idle');const a=o.act;if(a&&a.loop===THREE.LoopOnce)a.time=a.getClip().duration*.98;o.mixer.update(0);}catch(e){crwErr('pose',e);}finally{CRW.wk=null;}}
// one of them has changed from body to stand-in (1) or back (0): the two lists of crwSplit() follow, without being made afresh
function crwMoved(o,c,toStandIn){if(!c||CRW.oC!==CRW.lv||CRW.oL!==OBJ.list||CRW.oN!==OBJ.list.length){CRW.lv++;return;}
 if(toStandIn){const i=CRW.oth.indexOf(o);if(i<0){CRW.lv++;return;}CRW.oth.splice(i,1);CRW.recs.push(c);}else{const i=CRW.recs.indexOf(c);if(i<0){CRW.lv++;return;}CRW.recs.splice(i,1);CRW.oth.push(o);}}
function crwForget(o){if(o._crow!=null){CRW.free.push(o._crow);o._crow=null;}o._cv=null;}
function crwErr(where,e){CRW.bad++;try{softErr('crowd '+where,e);}catch(_){}if(CRW.bad>=4&&CRW.on){CRW.on=false;CRW.ok=false;try{for(const V of CRW.vars.values())if(V.im)V.im.visible=false;}catch(_){}}}
// what they carried is remembered, so it is back in their hand when the body is
{const f=propOn;propOn=function(hand,kind,who){const r=f.apply(this,arguments);if(who)who.__pk=kind;return r;};}
{const f=propOff;propOff=function(who){if(who)who.__pk=null;return f.apply(this,arguments);};}
{const f=removeObj;removeObj=function(o){const r=f.apply(this,arguments);try{if(o){crwForget(o);CRW.lv++;if(o._c){o._c.on=false;o._c=null;}if(o._crw){const i=CRW.list.indexOf(o);if(i>=0)CRW.list.splice(i,1);}}}catch(e){}return r;};}
// a made body with its skeleton put away is posed here, not from bones that are not there
{const f=ppSync;ppSync=function(o){if(o&&o._crw)return;return f.apply(this,arguments);};}

/* ---------- the stand-in shapes: every kind of body, hair, dress and hat once, made from the real ones ---------- */
// a hidden body of each sex strikes the poses once. From then on any shape can be put into them by arithmetic alone
function crwPoser(s){if(CRW.pose[s])return CRW.pose[s];
 const o={g:new THREE.Group(),_crwW:1,fem:s==='f',spec:{category:'person',name:'~stand-in '+s,gender:s==='f'?'female':'male',age_stage:'adult',acc:'none',accC:'#888888',height:1,build:0,beard:0,hair_style:'long',hair_color:'#5a3a22',skin_tone:'#f0c3a0',outfit_color:'#5a4632',eye_color:'#3a6aa8',ageChecked:1}};
 buildPersonModel(o,o.spec);const L=o.model&&o.model.userData.look;if(!L)throw new Error('no look');if(LOOK.n>0)LOOK.n--;
 const body=L.ms[0],sk=body.skeleton,bm=body.bindMatrix,mx=new THREE.AnimationMixer(o.model),inv=new THREE.Matrix4(),M=new THREE.Matrix4(),B={},v1=new THREE.Vector3(),v2=new THREE.Vector3(),sc=new THREE.Vector3();for(const b of sk.bones)B[b.name]=b;
 const kid=(n,par)=>B[n]||(B[par]&&B[par].children.find(c=>c.isBone))||null;
 const set=(n,t)=>{const c=CH.clips[CRW_AMAP[n]]||CH.clips.Idle_Loop;mx.stopAllAction();const a=mx.clipAction(c);a.reset();a.play();mx.setTime(Math.max(0,Math.min(t,c.duration-.02)));o.g.updateMatrixWorld(true);inv.copy(o.model.matrixWorld).invert();return c;};
 const rd=(b,p,q)=>{M.multiplyMatrices(inv,b.matrixWorld);if(q)M.decompose(p,q,sc);else p.setFromMatrixPosition(M);};
 const grab=()=>{const m=new Float32Array(sk.bones.length*16);for(let i=0;i<sk.bones.length;i++){M.multiplyMatrices(inv,sk.bones[i].matrixWorld).multiply(sk.boneInverses[i]).multiply(bm);M.toArray(m,i*16);}
  // ...where the bones are that hats, scarves and packs hang on
  const R={};for(const n of ['Head','neck_01','neck_02','spine_03','spine_02','pelvis','spine_01'])if(B[n])R[n]=M.multiplyMatrices(inv,B[n].matrixWorld).toArray(new Float32Array(16));
  // ...and what a made body needs of the pose: hips, head, and which way arms and legs point
  const C=ppPose();rd(B.pelvis,C.pp,C.pq);rd(B.Head,v1,C.hq);const dir=(a,b,out)=>{if(!a||!b)return;rd(a,v1);rd(b,v2);out.subVectors(v2,v1);if(out.lengthSq()>1e-8)out.normalize();else out.set(0,-1,0);};
  dir(B.upperarm_l,kid('hand_l','lowerarm_l'),C.aL);dir(B.upperarm_r,kid('hand_r','lowerarm_r'),C.aR);dir(B.thigh_l,kid('foot_l','calf_l'),C.lL);dir(B.thigh_r,kid('foot_r','calf_r'),C.lR);return {m,C,R};};
 // the two ends of a stride: where the feet are furthest apart, and half a cycle later
 let bt=0,bd=-1e9,wd=1;{const fl=kid('foot_l','calf_l'),fr=kid('foot_r','calf_r');if(fl&&fr&&CH.clips.Walk_Loop){wd=CH.clips.Walk_Loop.duration;for(let i=0;i<24;i++){const t=wd*i/24;set('walk',t);rd(fl,v1);rd(fr,v2);const d=v1.z-v2.z;if(d>bd){bd=d;bt=t;}}}}
 const P={n:sk.bones.length,o,mx};set('idle',0);P.stand=grab();set('walk',bt);P.w1=grab();set('walk',(bt+wd/2)%wd);P.w2=grab();set('sit',0);P.sit=grab();P.gnd=P.sit;try{const c=gsClips()&&CH.clips.Sit_ground_a;if(c){mx.stopAllAction();const a=mx.clipAction(c);a.reset();a.play();mx.setTime(0);o.g.updateMatrixWorld(true);inv.copy(o.model.matrixWorld).invert();P.gnd=grab();CRW.gnd=1;}}catch(e){}   // (73-sit.js; without it they keep the way they sit on a chair)
 {const c=CH.clips[CRW_AMAP.lie];set('lie',c?c.duration:0);P.lie=grab();}
 mx.stopAllAction();o.g.updateMatrixWorld(true);   // back as it was built: hats are fitted on it later
 // skin and hair come out darker than the colour asked for, because the pictures they are painted with are not white
 const Q=lookParts(s);P.skinK=crwTexAvg(Q.superhero);P.hairK=crwTexAvg(Q.hairlong||Q.eyebrows);
 return CRW.pose[s]=P;}
// a picture the shapes are painted with, small, to read colours off
function crwTex(map){if(!map||!map.image)return null;let t=CRW.txc.get(map);if(t!==undefined)return t;t=null;try{const N=256,cv=document.createElement('canvas');cv.width=cv.height=N;const cx=cv.getContext('2d');cx.drawImage(map.image,0,0,N,N);t={d:cx.getImageData(0,0,N,N).data,N,flip:!!map.flipY};}catch(e){t=null;}CRW.txc.set(map,t);return t;}
const _crw3=[0,0,0];
function crwTx(t,u,v,out){u-=Math.floor(u);v-=Math.floor(v);if(t.flip)v=1-v;const N=t.N,q=(Math.min(N-1,Math.floor(v*N))*N+Math.min(N-1,Math.floor(u*N)))*4,d=t.d;out[0]=Math.pow(d[q]/255,2.2);out[1]=Math.pow(d[q+1]/255,2.2);out[2]=Math.pow(d[q+2]/255,2.2);return out[0]*.3+out[1]*.59+out[2]*.11;}
function crwTexAvg(part){const out=new THREE.Color(1,1,1);try{const t=crwTex(part&&part.m&&part.m.material&&part.m.material.map);if(!t)return out;const I=part.L[2]||part.L[0],seen=new Set();let r=0,g=0,b=0,n=0;
  for(let k=0;k<I.length;k++){const i=I[k];if(seen.has(i))continue;seen.add(i);crwTx(t,part.uv[i*2],part.uv[i*2+1],_crw3);r+=_crw3[0];g+=_crw3[1];b+=_crw3[2];n++;}
  if(n&&isFinite(r+g+b)&&r+g+b>.02*n)out.setRGB(r/n,g/n,b/n);}catch(e){}return out;}
/* Some thirty shapes are drawn in a picture of the village, each for a handful of people, and each had two lists of its own (where they stand, how they move) that were sent one after the other in the
   middle of the drawing. Now everybody stands on one sheet, which is sent once: its first line says for each shape where its people begin, the lines after it have three dots for each of them. */
const CWS={on:!window.__noWho&&renderer.capabilities.isWebGL2&&renderer.capabilities.floatVertexTextures,W:252,N:84,D:1,H:0,a:null,t:null,ids:0,n:0,u:{value:null},uD:{value:1}};
const cwsOn=()=>CWS.on&&!!BNS.lines;
// room for n people and all the shapes there are
function cwsRoom(n){const D=Math.max(1,Math.ceil(CWS.ids/(CWS.W*4))),h=D+Math.ceil(n/CWS.N);if(CWS.t&&D===CWS.D&&h<=CWS.H)return;CWS.D=CWS.uD.value=D;CWS.H=Math.max(h+2,CWS.H,8);if(h>CWS.H-2)CWS.H=h*2;CWS.a=new Float32Array(CWS.W*CWS.H*4);
 if(CWS.t)CWS.t.dispose();CWS.t=new THREE.DataTexture(CWS.a,CWS.W,CWS.H,THREE.RGBAFormat,THREE.FloatType);CWS.t.needsUpdate=true;CWS.u.value=CWS.t;}
// before the drawing begins (82-bones.js asks)
function cwsSend(){if(!CWS.n)return;const n=CWS.n;CWS.n=0;BNS.lines(CWS.t,CWS.a,CWS.W,0,CWS.D+Math.ceil(n/CWS.N));}
function crwMat(){if(CRW.mat)return CRW.mat;const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.86,metalness:0,side:THREE.DoubleSide}),one=cwsOn();m.name='StandIn';
 m.onBeforeCompile=sh=>{sh.uniforms.uPal=CRW.uPal;sh.uniforms.uPalH=CRW.uPalH;if(one){sh.uniforms.uWho=CWS.u;sh.uniforms.uWhoD=CWS.uD;}
  sh.vertexShader='attribute vec3 pW1,pW2,pSit,pGnd,pLie,nLie,aZ,aM;uniform sampler2D uPal;uniform float uPalH;varying vec3 vCw,vTr;varying float vHt;\n'+(one?`uniform highp sampler2D uWho;uniform float uWhoD;vec4 iA;mat4 iM;float iC;
void whoIs(){int n=int(aZ.x+.5),v=n/16,k=v/4,l=int(uWhoD+.5);vec4 d=texelFetch(uWho,ivec2(k%252,k/252),0);int w=v-k*4,i=gl_InstanceID+int((w==0?d.x:w==1?d.y:w==2?d.z:d.w)+.5);ivec2 q=ivec2((i%84)*3,l+i/84);
 vec4 a=texelFetch(uWho,q,0),b=texelFetch(uWho,q+ivec2(1,0),0),c=texelFetch(uWho,q+ivec2(2,0),0);iM=mat4(a.x,0.,-a.y,0.,0.,a.z,0.,0.,a.y,0.,a.x,0.,b.x,b.y,b.z,1.);iA=vec4(a.w,b.w,c.x,c.y);iC=float(n-v*16);}
#define USE_INSTANCING
#define instanceMatrix iM
`:'attribute vec4 iA;\n#define iC aZ.x\n')+(one?sh.vertexShader.replace('void main() {','void main() {\n whoIs();'):sh.vertexShader)
   .replace('#include <beginnormal_vertex>','vec3 objectNormal=iA.y>1.5?nLie:vec3(normal);')
   .replace('#include <begin_vertex>',`vec3 transformed=vec3(position);
 if(iA.y>1.5)transformed=pLie;else if(iA.y>1.1)transformed=pGnd;else if(iA.y>.5)transformed=pSit;else if(iA.w>.01){float w=sin(iA.z);transformed+=iA.w*(w>0.?(pW1-position)*w:(pW2-position)*(-w));}
 {float rw=(iA.x+.5)/uPalH;vec3 c=texture2D(uPal,vec2((iC+.5)/16.,rw)).rgb;c*=c;if(aZ.y>.004){vec3 s=texture2D(uPal,vec2(7.5/16.,rw)).rgb;c=mix(c,s*s,aZ.y);}
  vCw=c*aM;vHt=aZ.z;vTr=vCw;if(aZ.z>.5){vec3 t=texture2D(uPal,vec2(13.5/16.,rw)).rgb;vTr=t*t*aM;}}`);
  sh.fragmentShader='varying vec3 vCw,vTr;varying float vHt;\n'+sh.fragmentShader.replace('#include <map_fragment>','{vec3 cw=vCw;if(vHt>.85)cw=mix(cw,vTr,smoothstep(.9,.905,vHt)*(1.-smoothstep(.965,.97,vHt)));diffuseColor.rgb*=cw;}');};
 m.customProgramCacheKey=()=>one?'standin5':'standin4';return CRW.mat=m;}
/* a shape is gathered point by point: where the point is in each pose, how it is lit standing and lying, which colour it takes and how dark.
   Points of one kind that lie closer together than "cell" become one point, and triangles that shrink to nothing are left out.
   d: 0 standing 3 its normal 6,9 the two ends of a stride 12 sitting 15 lying 18 its normal 21 shade (r g b) 24 how much shirt shows 25 height on a skirt 26 colour place 27 sitting on the ground */
function crwGather(){return {C:new Map(),cl:[],tri:[],seen:new Set()};}
function crwPoint(G,d,cell,tag){const key=tag+'|'+d[26]+'|'+Math.round(d[0]/cell)+'|'+Math.round(d[1]/cell)+'|'+Math.round(d[2]/cell);let q=G.C.get(key);if(q==null){q=G.cl.length;G.C.set(key,q);const k=new Float64Array(31);k[26]=d[26];G.cl.push(k);}
 const k=G.cl[q];for(let j=0;j<26;j++)k[j]+=d[j];k[27]+=d[27];k[28]+=d[28];k[29]+=d[29];k[30]++;return q;}
function crwTri(G,a,b,c){if(a===b||b===c||a===c)return;const lo=Math.min(a,b,c),hi=Math.max(a,b,c),mid=a+b+c-lo-hi,key=lo+'|'+mid+'|'+hi;if(G.seen.has(key))return;G.seen.add(key);G.tri.push(a,b,c);}
function crwShape(G){const N=G.cl.length;if(!N||!G.tri.length)return null;const one=cwsOn(),ix=one?CWS.ids++:0;const F=n=>new Float32Array(N*n),ps=F(3),nr=F(3),w1=F(3),w2=F(3),st=F(3),gd=F(3),li=F(3),ln=F(3),az=F(3),am=F(3);
 for(let q=0;q<N;q++){const k=G.cl[q],d=1/k[30],o=q*3;for(let j=0;j<3;j++){ps[o+j]=k[j]*d;w1[o+j]=k[6+j]*d;w2[o+j]=k[9+j]*d;st[o+j]=k[12+j]*d;gd[o+j]=k[27+j]*d;li[o+j]=k[15+j]*d;am[o+j]=k[21+j]*d;}
  let l=Math.hypot(k[3],k[4],k[5]);if(l<1e-6)nr[o+1]=1;else for(let j=0;j<3;j++)nr[o+j]=k[3+j]/l;l=Math.hypot(k[18],k[19],k[20]);if(l<1e-6)ln[o+1]=1;else for(let j=0;j<3;j++)ln[o+j]=k[18+j]/l;az[o]=k[26]+16*ix;az[o+1]=k[24]*d;az[o+2]=k[25]*d;}
 const geo=one?new THREE.InstancedBufferGeometry():new THREE.BufferGeometry(),BA=(a,n)=>new THREE.BufferAttribute(a,n);if(one){geo.instanceCount=0;geo._maxInstanceCount=1e9;}geo.setAttribute('position',BA(ps,3));geo.setAttribute('normal',BA(nr,3));geo.setAttribute('pW1',BA(w1,3));geo.setAttribute('pW2',BA(w2,3));geo.setAttribute('pSit',BA(st,3));geo.setAttribute('pGnd',BA(gd,3));geo.setAttribute('pLie',BA(li,3));geo.setAttribute('nLie',BA(ln,3));geo.setAttribute('aZ',BA(az,3));geo.setAttribute('aM',BA(am,3));
 geo.setIndex(new THREE.BufferAttribute(N>65535?new Uint32Array(G.tri):new Uint16Array(G.tri),1));geo.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.9,0),4);
 const V={geo,im:null,iA:null,ix,a:null,cap:0,n:0,tris:G.tri.length/3,pts:N};crwRoom(V,48);return V;}
const crwSS=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
// kind: 0 clothes, 1 skin, 2 hair - the simplest version of the real shape. Bodies bring lists of their own for this (lods.far), in which nothing that is covered can come through;
// where there are none, points that lie close together become one
// lv: 0 the finer shape for the middle distance, 1 the coarse one for far away. apr: with an apron painted on the front. null: not made yet, no time left this frame
// (lods.plain: cloth without the village's own picture on it, whose colours are only those of its parts)
// (bo: a build of their own, somebody out of a photograph)
function crwVar(lods,s,kind,lv,apr,bo){let slot=CRW.vk.get(lods);if(!slot)CRW.vk.set(lods,slot={});const vkey=(apr?'a':'n')+lv+(lods.sc||'')+(bo?'b'+bo.join():'');let V=slot[vkey];if(V)return V;if(CRW.vb<=0)return null;CRW.vb--;const CELL=lv?CRW.cell2:CRW.cell,P=crwPoser(s),Q=lookParts(s),g=lods[2],A=g.attributes,own=lods.far&&lods.far[lv],I=own||g.index.array,pos=A.position.array,nor=A.normal.array,si=A.skinIndex.array,sw=A.skinWeight.array,al=A.aL.array,uv=A.uv.array,names=Q.bones;
 const src=kind===0?Q.body:kind===1?Q.superhero:(Q.hairlong||Q.eyebrows),tx=lods.plain?null:crwTex(src&&src.m&&src.m.material&&src.m.material.map),K=kind===1?P.skinK:kind===2?P.hairK:null,kl=K?Math.max(.02,K.r*.3+K.g*.59+K.b*.11):1,l0=s==='f'?.36:.2,l1=s==='f'?.45:.27;
 const cellOf=names.map(n=>/hand|arm|clavicle|thumb|index|middle|ring|pinky/i.test(n)?CELL*.6:/head|neck/i.test(n)?CELL*.7:CELL),AP=apr?LC('#ece4d2').multiplyScalar(.82):null;
 const used=new Int32Array(A.position.count).fill(-1),G=crwGather(),d=new Float64Array(30),NV=A.position.count,tS=new Float32Array(NV),tL=new Float32Array(NV),tN=new Float32Array(NV);
 if(tx){const W=[[1/3,1/3,1/3,1,1,1],[.64,.18,.18,2,0,0],[.18,.64,.18,0,2,0],[.18,.18,.64,0,0,2]];
  for(let t=0;t+2<I.length;t+=3){const a=I[t],b=I[t+1],c=I[t+2],zn=al[a*4];for(const w of W){const u=uv[a*2]*w[0]+uv[b*2]*w[1]+uv[c*2]*w[2],v=uv[a*2+1]*w[0]+uv[b*2+1]*w[1]+uv[c*2+1]*w[2],lin=Math.max(crwTx(tx,u,v,_crw3),0);let sh,li=0;
    if(kind===0){const lu=Math.sqrt(lin);let ref=((al[a*4+3]||127)*w[0]+(al[b*4+3]||127)*w[1]+(al[c*4+3]||127)*w[2])/255;if(zn===2){li=crwSS(l0,l1,lu);ref+=(.54-ref)*li;}sh=clamp(lu/ref,.42,1.7);}else sh=clamp(lin/kl,.45,1.7);
    if(w[3]){tS[a]+=sh*w[3];tL[a]+=li*w[3];tN[a]+=w[3];}if(w[4]){tS[b]+=sh*w[4];tL[b]+=li*w[4];tN[b]+=w[4];}if(w[5]){tS[c]+=sh*w[5];tL[c]+=li*w[5];tN[c]+=w[5];}}}}
 let bi=-1;const put=(i,Ms,at,nat)=>{let x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2];if(bo){if(bi!==i){bi=i;bshAt(x,y,z,bo,s,_crwB,kind===0?al[i*4]:null);}x+=_crwB[0];y+=_crwB[1];z+=_crwB[2];}const a=nor[i*3],b=nor[i*3+1],c=nor[i*3+2];let X=0,Y=0,Z=0,A1=0,B1=0,C1=0;
  for(let j=0;j<4;j++){const w=sw[i*4+j];if(!w)continue;const e=si[i*4+j]*16;X+=w*(Ms[e]*x+Ms[e+4]*y+Ms[e+8]*z+Ms[e+12]);Y+=w*(Ms[e+1]*x+Ms[e+5]*y+Ms[e+9]*z+Ms[e+13]);Z+=w*(Ms[e+2]*x+Ms[e+6]*y+Ms[e+10]*z+Ms[e+14]);if(nat>=0){A1+=w*(Ms[e]*a+Ms[e+4]*b+Ms[e+8]*c);B1+=w*(Ms[e+1]*a+Ms[e+5]*b+Ms[e+9]*c);C1+=w*(Ms[e+2]*a+Ms[e+6]*b+Ms[e+10]*c);}}
  d[at]=X;d[at+1]=Y;d[at+2]=Z;if(nat>=0){const l=Math.hypot(A1,B1,C1)||1;d[nat]=A1/l;d[nat+1]=B1/l;d[nat+2]=C1/l;}};
 for(let t=0;t<I.length;t++){const i=I[t];if(used[i]>=0)continue;let bj=0,bw=-1;for(let j=0;j<4;j++)if(sw[i*4+j]>bw){bw=sw[i*4+j];bj=si[i*4+j];}
  put(i,P.stand.m,0,3);put(i,P.w1.m,6,-1);put(i,P.w2.m,9,-1);put(i,P.sit.m,12,-1);put(i,P.gnd.m,27,-1);put(i,P.lie.m,15,18);
  const ao=al[i*4+1]/255,sT=tN[i]?tS[i]/tN[i]:1,lT=tN[i]?tL[i]/tN[i]:0;let zn,li=0,ht=0,mr,mg,mb;
  if(kind===0){zn=al[i*4];li=zn===2?lT:0;const sh=1+(sT-1)*(zn===8?.4:.72),a=crwSS(0,.9,ao);mr=(.4+.6*a)*sh;mg=(.38+.62*a)*sh;mb=(.42+.58*a)*sh;if(zn>=9)ht=al[i*4+2]/255;
   if(AP&&pos[i*3+2]>0&&(zn===0||zn===2||zn===5||zn===9)){const y=pos[i*3+1],wd=y<1.04?.13+(1.04-y)*.2:.095;if(Math.abs(pos[i*3])<wd&&y<1.268&&y>.558){const q=(.4+.6*a)*(1+(sT-1)*.25);zn=15;li=0;ht=0;mr=AP.r*q;mg=AP.g*q;mb=AP.b*q;}}}
  else if(kind===1){zn=11;const a=crwSS(0,.85,ao);mr=(.62+.38*a)*sT;mg=(.5+.5*a)*sT;mb=(.46+.54*a)*sT;if(lods.sc&&al[i*4+3]>127){zn=12;mr=mg=mb=.62;}
   // (a beard: over 150 hair, below that only its shadow in hundredths)
   if(lods.bd){const b=lods.bd[i];if(b>150){zn=12;mr=mg=mb=.66+.22*a;}else if(b){const q=1-b/100;mr*=q;mg*=q;mb*=q;}}
   if(lods.tt){const q=lods.tt;mr*=q[i*3]/255;mg*=q[i*3+1]/255;mb*=q[i*3+2]/255;}}
  else{zn=12;const brow=al[i*4]>.5;mr=mg=mb=(brow?.85:.42+.66*crwSS(0,.9,ao))*sT;}
  d[21]=mr;d[22]=mg;d[23]=mb;d[24]=li;d[25]=ht;d[26]=zn;used[i]=crwPoint(G,d,own?.004:cellOf[bj]||CELL,lods.plain&&zn===2&&pos[i*3+2]>0?bj+(pos[i*3]<0?'<':'>'):bj);/* (the two sides of an open jacket do not grow together) */}
 for(let t=0;t+2<I.length;t+=3)crwTri(G,used[I[t]],used[I[t+1]],used[I[t+2]]);
 // (somebody out of a photograph: eyes and brows, they go with the head)
 if(kind===1&&lods.eye){const hb=names.indexOf('Head'),e=hb*16;if(hb>=0)for(const q of lods.eye){const id=q.p.map(([x,y,z])=>{for(const [M,at,nat] of [[P.stand.m,0,3],[P.w1.m,6,-1],[P.w2.m,9,-1],[P.sit.m,12,-1],[P.gnd.m,27,-1],[P.lie.m,15,18]]){for(let k=0;k<3;k++){d[at+k]=M[e+k]*x+M[e+4+k]*y+M[e+8+k]*z+M[e+12+k];if(nat>=0)d[nat+k]=M[e+8+k];}}d[21]=d[22]=d[23]=q.m;d[24]=d[25]=0;d[26]=11;return crwPoint(G,d,.002,'eye');});for(let k=1;k<id.length;k++)crwTri(G,id[0],id[k],id[k+1<id.length?k+1:1]);}}
 V=crwShape(G)||{geo:null,im:null,n:0,cap:0,tris:0,pts:0,none:1};slot[vkey]=V;if(!V.none)CRW.vars.set(V,V);return V;}
// shapes that nobody wears any more (somebody out of a photograph has been given another look, or is gone)
function crwAway(lods){const S=CRW.vk.get(lods);if(!S)return;CRW.vk.delete(lods);let n=0;for(const k in S){const V=S[k];if(!V||V.none)continue;V.gone=1;n++;CRW.vars.delete(V);if(V.im){if(V.im.parent)V.im.parent.remove(V.im);if(V.im.dispose)V.im.dispose();}if(V.geo)V.geo.dispose();}
 if(n)for(const o of OBJ.list)if(o._cv&&o._cv.some(a=>a.some(V=>V.gone)))o._cv=null;}
// a hat, a scarf, an apron or a pack: fitted once on the hidden body, then carried by the bone it hangs on. null: nothing to draw
function crwAccVar(s,acc,lv){const key=s+'|'+acc+'|'+lv;let V=CRW.accs.get(key);if(V!==undefined)return V;if(CRW.vb<=0)return undefined;CRW.vb--;V=null;CRW.accs.set(key,V);const CELL=lv?CRW.cell2:CRW.cell;
 const P=crwPoser(s),o=P.o,MARK='#ff00fe',mk=LC(MARK),G=crwGather(),d=new Float64Array(30),L=new THREE.Matrix4(),N3=new THREE.Matrix3(),v=new THREE.Vector3(),n=new THREE.Vector3(),inv=new THREE.Matrix4();
 P.mx.stopAllAction();o._acc=null;o.g.updateMatrixWorld(true);const [kd,hst]=acc.replace(/^[~^]/,'').split('.');buildAcc(o,o.model,{acc:kd,hst,far:lv+1,lk:acc[0]==='~'?{}:acc[0]==='^'?{fs:'A'+'P'.repeat(FC_LEN-1)}:void 0,accC:MARK,name:'~',gender:o.spec.gender,age_stage:'adult'});const list=o._acc||[];o._acc=null;o.g.updateMatrixWorld(true);
 const ap=(R,x,y,z,at)=>{d[at]=R[0]*x+R[4]*y+R[8]*z+R[12];d[at+1]=R[1]*x+R[5]*y+R[9]*z+R[13];d[at+2]=R[2]*x+R[6]*y+R[10]*z+R[14];},an=(R,x,y,z,at)=>{const a=R[0]*x+R[4]*y+R[8]*z,b=R[1]*x+R[5]*y+R[9]*z,c=R[2]*x+R[6]*y+R[10]*z,l=Math.hypot(a,b,c)||1;d[at]=a/l;d[at+1]=b/l;d[at+2]=c/l;};
 let mi=0;for(const root of list){let bone=root.parent;while(bone&&!bone.isBone)bone=bone.parent;if(!bone||!P.stand.R[bone.name])continue;inv.copy(bone.matrixWorld).invert();
  root.traverse(m=>{if(!m.isMesh||!m.geometry||!m.geometry.attributes.position)return;mi++;L.multiplyMatrices(inv,m.matrixWorld);N3.getNormalMatrix(L);const few=!!root.userData.few,A=m.geometry.attributes,ix=m.geometry.index,mc=m.material&&m.material.color||mk,vc=m.material&&m.material.vertexColors&&A.color?A.color:null,ids=new Int32Array(A.position.count),use=few&&ix?new Uint8Array(A.position.count):null;if(use)for(let i=0;i<ix.count;i++)use[ix.getX(i)]=1;
   for(let i=0;i<A.position.count;i++){if(use&&!use[i])continue;v.fromBufferAttribute(A.position,i).applyMatrix4(L);if(A.normal)n.fromBufferAttribute(A.normal,i).applyMatrix3(N3).normalize();else n.set(0,1,0);
    for(const [pn,at,nat] of [['stand',0,3],['w1',6,-1],['w2',9,-1],['sit',12,-1],['gnd',27,-1],['lie',15,18]]){const R=P[pn].R[bone.name];ap(R,v.x,v.y,v.z,at);if(nat>=0)an(R,n.x,n.y,n.z,nat);}
    let cr=mc.r,cg=mc.g,cb=mc.b;if(vc){cr*=vc.getX(i);cg*=vc.getY(i);cb*=vc.getZ(i);}
    if(Math.abs(cr-mk.r)+Math.abs(cg-mk.g)+Math.abs(cb-mk.b)<.06){d[21]=d[22]=d[23]=1;d[26]=14;}else{d[21]=cr;d[22]=cg;d[23]=cb;d[26]=15;}d[24]=0;d[25]=0;ids[i]=crwPoint(G,d,few?.003:CELL*.55,'a'+mi);}
   const cnt=ix?ix.count:A.position.count;for(let t=0;t+2<cnt;t+=3){const a=ix?ix.getX(t):t,b=ix?ix.getX(t+1):t+1,c=ix?ix.getX(t+2):t+2;crwTri(G,ids[a],ids[b],ids[c]);if(m.material&&m.material.side===THREE.DoubleSide)crwTri(G,ids[a]+0,ids[c],ids[b]);}});}
 for(const root of list){try{if(root.parent)root.parent.remove(root);root.traverse(m=>{if(m.geometry)m.geometry.dispose();if(m.material&&m.material.dispose)m.material.dispose();});}catch(e){}}
 V=crwShape(G);CRW.accs.set(key,V);if(V)CRW.vars.set(V,V);return V;}
// room for more of them (twice as many each time it runs out)
function crwRoom(V,cap){
 if(V.geo.isInstancedBufferGeometry){const a=new Float32Array(cap*12);if(V.a)a.set(V.a.subarray(0,V.n*12));V.a=a;V.cap=cap;
  if(!V.im){const im=V.im=new THREE.Mesh(V.geo,crwMat());im.visible=false;im.frustumCulled=false;im.castShadow=false;im.receiveShadow=true;im.matrixAutoUpdate=false;im.raycast=function(){};im.name='standIns';im.userData.keep=1;im.userData.soft=1;scene.add(im);}return;}
 const old=V.im,iA=new THREE.InstancedBufferAttribute(new Float32Array(cap*4),4);iA.setUsage(THREE.DynamicDrawUsage);V.geo.setAttribute('iA',iA);
 const im=new THREE.InstancedMesh(V.geo,crwMat(),cap);im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);im.count=0;im.frustumCulled=false;im.castShadow=false;im.receiveShadow=true;im.matrixAutoUpdate=false;im.raycast=function(){};im.name='standIns';im.userData.keep=1;im.userData.soft=1;
 if(old){im.instanceMatrix.array.set(old.instanceMatrix.array.subarray(0,V.n*16));iA.array.set(V.iA.array.subarray(0,V.n*4));if(old.parent)old.parent.remove(old);try{old.dispose();}catch(e){}}
 scene.add(im);V.im=im;V.iA=iA;V.cap=cap;}
/* ---------- colours: one row of a small picture for each person ---------- */
function crwRowNew(){if(CRW.free.length)return CRW.free.pop();if(CRW.top>=CRW.H){const H=Math.max(256,CRW.H*2),d=new Uint8Array(H*64);if(CRW.data)d.set(CRW.data);if(CRW.tex)CRW.tex.dispose();
  const t=new THREE.DataTexture(d,16,H,THREE.RGBAFormat);t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;t.needsUpdate=true;CRW.data=d;CRW.tex=t;CRW.H=H;CRW.uPal.value=t;CRW.uPalH.value=H;}
 return CRW.top++;}
const _crwC=new THREE.Color(),_crwB=[0,0,0];
function crwInk(row,i,c){let r=c.r,g=c.g,b=c.b;if(i!==15&&typeof mghCol==='function'){const q=mghCol(r,g,b);r=q.r;g=q.g;b=q.b;}const d=CRW.data,j=(row*16+i)*4;d[j]=Math.round(Math.sqrt(clamp(r,0,1))*255);d[j+1]=Math.round(Math.sqrt(clamp(g,0,1))*255);d[j+2]=Math.round(Math.sqrt(clamp(b,0,1))*255);d[j+3]=255;}
function crwSig(s,o){return [s.outfit_color,o&&o.hairColor||s.hair_color,s.skin_tone,s.role,s.job,s.cls,s.acc,s.accC,s.elder?1:0,s.hair_style,s.age_stage,s.visitor?1:0,s.lk?s.lk.hs+(s.lk.fr||0)+(s.lk.bs||'')+(s.lk.ct||'')+(s.lk.bo||'')+ikSig(s)+wrSig(s)+(typeof s.lk.fs==='string'?s.lk.fs+(s.lk.hr||'')+(s.lk.hc&&s.lk.hc.g||'')+(s.lk.fp&&s.lk.fp.bd?s.lk.fp.bd.c+s.lk.fp.bd.l:''):''):''].join('|');}
// which shapes and which colours this person's stand-in has. false: a shape is still to be made and this frame has done enough - next frame
function crwDress(o){const spec=o.spec,fem=!!o.fem,s=fem?'f':'m',P=crwPoser(s),D=lookDress(spec,fem,false),style=lookStyle(spec,fem,false),baby=spec.role==='baby'||spec.age_stage==='baby';
 const apr=spec.acc==='apron',acc=spec.acc&&spec.acc!=='none'&&!apr&&!baby&&!(spec.acc==='pack'&&spec.dis&&spec.dis.chair)?(spec.acc==='hood'?'scarf':spec.acc):null,me=phOn(spec)?phFar(spec,s,D.cut):null,hat=!me&&acc&&!spec.lk&&LOOK.on&&LOOK.F&&HAT_ALL.test(acc),lS=me&&me.skin||lookSkinGeo(s,D.cut),lH=me&&me.hair||(hat&&HAT_ON.test(acc)?hatHair:lookHairGeo)(s,style==='buzz'?'short':style),lC=me&&me.cloth||lookCloth(s,D.cut,D.cape),cv=[];
 const bo=me?bshOf(spec):null;for(let lv=0;lv<2;lv++){const a=[crwVar(lS,s,1,lv,false,bo),crwVar(lH,s,2,lv,false,bo),crwVar(lC,s,0,lv,apr,bo)];if(acc){const h=crwAccVar(s,phOn(spec)?(typeof spec.lk.fs==='string'?(PH_HATS.test(acc)||/^(flowers|feather)$/.test(acc))?'^':'':PH_HATS.test(acc)?'~':'')+acc:hat&&!HAT_ON.test(acc)?acc+'.'+(style==='bald'||style==='buns'?style:'long'):acc,lv);if(h===undefined)return false;if(h)a.push(h);}if(!a[0]||!a[1]||!a[2])return false;cv.push(a);}
 o._cv=cv;if(o._crow==null)o._crow=crwRowNew();const row=o._crow;
 for(let i=0;i<11;i++)crwInk(row,i,(D.mix||D.pal)[i]);
 const c=_crwC.copy(LC(spec.skin_tone||'#f0c3a0')),l=c.r*.3+c.g*.59+c.b*.11;if(l<.12)c.multiplyScalar(Math.pow(.12/Math.max(.02,l),.55));if(me&&me.ink)me.ink(c,1);else{if(phOn(spec))phTone(c);c.multiply(P.skinK);}crwInk(row,11,c);
 if(me&&me.ink&&me.hair.fz)me.ink(c,0);else c.copy(LC(o.hairColor||spec.hair_color||'#5a3a22')).multiplyScalar(phOn(spec)?PH_TONEH:1).multiply(P.hairK);crwInk(row,12,c);crwInk(row,13,D.trim);{const ht=phOn(spec)&&PH_HATS.test(spec.acc||'');_crwC.copy(LC(spec.accC||(ht?'#3a4a5a':'#c9822e')));if(ht)wrDye(_crwC);crwInk(row,14,_crwC);}crwInk(row,15,_crwC.setRGB(1,1,1));o._cs=crwSig(spec,o);CRW.dirty=1;return true;}

/* ---------- a made body with its skeleton put away: the poses of the shared model, at this body's size ---------- */
const _cq1=new THREE.Quaternion(),_cq2=new THREE.Quaternion(),_cq3=new THREE.Quaternion(),_cq4=new THREE.Quaternion(),_cv1=new THREE.Vector3(),_cv2=new THREE.Vector3();
function crwPp(o,mode,ph,amp,ox,oy,oz){const P=o.pp,H=P.H;if(!H)return;if(o.__rise&&o.__rise.w)oy+=o.__rise.w;   // on a floor of a tower (41-tower.js)
 const Z=crwPoser(o.fem?'f':'m'),R=Z.stand.C,k=o.model.scale.y,C=mode===2?Z.lie.C:mode===1?Z.sit.C:mode===1.25?Z.gnd.C:R;
 let w=0,W=null;if(!mode&&amp>.01){w=Math.sin(ph)*amp;W=w>0?Z.w1.C:Z.w2.C;w=Math.abs(w);}
 const yaw=o.g.rotation.y,cs=Math.cos(yaw),sn=Math.sin(yaw),lx=ox*cs-oz*sn,lz=ox*sn+oz*cs;
 const Dp=_cq1.copy(C.pq).multiply(_cq2.copy(R.pq).invert()),Di=_cq3.copy(Dp).invert(),lim=kk=>{_cv1.copy(C[kk]);if(W)_cv1.lerp(W[kk],w).normalize();return _cv1.applyQuaternion(Di);};
 if(P.quad){P.lie=lerp(P.lie||0,mode===2?1:0,.12);H.position.set(lx,P.hip*(1-.55*P.lie)+oy,lz);H.quaternion.setFromAxisAngle(_cv2.set(0,0,1),P.lie*1.45);
  const G=P.groups,sw=(g,kk)=>{if(g)g.quaternion.setFromUnitVectors(R[kk],lim(kk));};sw(G.legFL,'lL');sw(G.legBR,'lL');sw(G.legFR,'lR');sw(G.legBL,'lR');}
 else{H.position.set(lx+C.pp.x*k,(.03+C.pp.y)*k*P.ry+oy,lz+C.pp.z*k);H.quaternion.copy(Dp);for(const [gn,kk] of P.map){const g=P.groups[gn];if(g)g.quaternion.setFromUnitVectors(R[kk],lim(kk));}}
 const hd=P.groups.head;if(hd){_cq2.copy(C.hq).multiply(_cq4.copy(R.hq).invert());hd.quaternion.copy(Di).multiply(_cq2);}}

/* ---------- whose turn it is ---------- */
// Asked once a frame by updObjects (04-world.js): everybody with a body and every thing and animal takes a step, and so does each stand-in
// whose turn has come - five times a second while walking, once a second while staying put. The others stand as they stood: nothing about
// them is looked at this frame, here or in the systems that follow the stepping (they ask crwNow() and crwRest()).
function crwSteps(dt){const L=OBJ.list,out=CRW.now,rest=CRW.rest;out.length=0;rest.length=0;CRW.nowF=THRONG.f;
 if(!CRW.on||!CRW.list.length){for(let i=0;i<L.length;i++)out.push(L[i]);return out;}
 // everything that is not a stand-in, from a list kept ready (made afresh whenever anything comes, goes, or changes between body and stand-in)
 crwSplit();const O=CRW.oth,R=CRW.recs;for(let i=0;i<O.length;i++)out.push(O[i]);
 // a very large village all on the move at once (everybody running in from the rain): only so many far-off walkers take their step in one
 // frame. The others take theirs in the next, first in line (the round starts where the last one had to stop), and walk a little slower for it
 const n=R.length,B=CRW.bud;let st=CRW.rs,used=0,first=-1;if(!(st<n))st=0;
 for(let k=0;k<n;k++){let i=st+k;if(i>=n)i-=n;const c=R[i];
  if(c.due){c.due=0;c.th=(c.o.target?.2:1)*c.j;}
  if(c.slow){c.ld+=dt;if(c.ld<c.th){rest.push(c);continue;}
   if(c.o.target){if(used>=B){if(first<0)first=i;rest.push(c);continue;}used++;}
   const lim=c.th*1.25;c.o._ld=c.ld>lim?lim:c.ld;c.ld=0;}   // (each keeps a pace a little their own, so they do not all step on the same frame)
  c.due=1;out.push(c.o);}
 CRW.rs=first<0?0:first;
 if(first>=0){CRW.over++;const f=window.__fpsE||30,tg=coolPaced()&&COOL.rate<30?COOL.rate:30;if(f<tg*.8){if(CRW.bud>CRW.budLo)CRW.bud-=2;}else if(f>tg*.93&&CRW.bud<CRW.budHi)CRW.bud++;}   // still too slow: fewer a frame; room to spare: more again (measured against the pace asked for: at an even 20 a second, 20 is on time, not slow)
 return out;}
// two lists kept ready: the stand-ins' records (CRW.recs), and everything else there is (CRW.oth)
function crwSplit(){const L=OBJ.list;if(CRW.oV!==PPL.v||CRW.oL!==L||CRW.oN!==L.length||CRW.oC!==CRW.lv){CRW.oV=PPL.v;CRW.oL=L;CRW.oN=L.length;CRW.oC=CRW.lv;const O=CRW.oth,R=CRW.recs;O.length=0;R.length=0;for(let i=0;i<L.length;i++){const o=L[i],c=o._c;if(c)R.push(c);else O.push(o);}}}
function crwRecs(){crwSplit();return CRW.recs;}
// the people among those who took a step this frame: everyone with a body, and the stand-ins whose turn it was. For the systems that look in
// on each villager (is their work, their crime, their courting due?): those near you every frame as ever, those far off about once a second
function pplNow(){if(!CRW.on||CRW.nowF!==THRONG.f||!CRW.rest.length)return pplAll();if(CRW.npF!==THRONG.f||CRW.npV!==PPL.v){CRW.npF=THRONG.f;CRW.npV=PPL.v;const A=CRW.nowP,L=CRW.now;A.length=0;for(let i=0;i<L.length;i++){const o=L[i];if(o.person&&o.alive&&!o.hostile&&!(o.dying>0)&&!o.spec.incarnate)A.push(o);}}return CRW.nowP;}
// everyone who took (or is taking) a step this frame / the stand-ins who did not
function crwNow(){return CRW.nowF===THRONG.f?CRW.now:OBJ.list;}
function crwRest(){return CRW.nowF===THRONG.f?CRW.rest:CRW.none;}

/* ---------- every frame ---------- */
// four times a second: who is nearest gets the bodies
function crwRank(){CRW.t=RT+.3;crwSplit();const L=CRW.tmp,K=CRW.kq||(CRW.kq=[]),c=camera.position,O=CRW.oth,R=CRW.recs;L.length=0;K.length=0;let full=0;
 // those with a body are asked themselves; the stand-ins answer from their records (what they are up to is noted there a few times a second)
 for(let i=0;i<O.length;i++){const o=O[i];if(!o.alive||!crwIs(o)||o._crw||!o.mixer)continue;full++;const p=o.g.position,dx=p.x-c.x,dy=p.y-c.y,dz=p.z-c.z;let d=(dx*dx+dy*dy+dz*dz)*.72;if(crwWant(o))d*=.2;if(crwMust(o))d=-1;L.push(o);K.push(d);}
 const nb=L.length;
 for(let i=0;i<R.length;i++){const r=R[i];if(!r.on)continue;const p=r.p,dx=p.x-c.x,dy=p.y-c.y,dz=p.z-c.z;let d=dx*dx+dy*dy+dz*dz;if(r.w)d*=.2;if(r.no)d=1e12;L.push(r.o);K.push(d);}
 CRW.full=full;const Q=CRW.wq;Q.length=0;CRW.wi=0;const n=L.length;
 if(n<=CRW.cap){for(let i=nb;i<n;i++){const o=L[i];if(o._crw&&!(o._crwNo>RT))Q.push(o);}}
 else if(n<=8192){let P=CRW.pk;if(!P||P.length<n)P=CRW.pk=new Float64Array(Math.max(512,n*2));
  for(let i=0;i<n;i++){const d=K[i];P[i]=Math.floor((d<0?0:d>1e9?1e9:d+1)*100)*8192+i;}const S=P.subarray(0,n);S.sort();
  // the nearest get (or keep) a body; whoever has one and is no longer among them gives it up
  for(let i=0;i<n;i++){const j=S[i]%8192,want=i<CRW.cap||K[j]<0;if(j>=nb){if(want){const o=L[j];if(o._crw&&!(o._crwNo>RT))Q.push(o);}}else if(!want&&crwFit(L[j]))crwDrop(L[j]);}}
 else{const I=L.map((o,i)=>i).sort((a,b)=>K[a]-K[b]);for(let i=0;i<n;i++){const j=I[i],o=L[j],want=i<CRW.cap||K[j]<0;if(want){if(o._crw&&!(o._crwNo>RT))Q.push(o);}else if(!o._crw&&crwFit(o))crwDrop(o);}}
 L.length=0;
 // someone's clothes or hair may have changed since their stand-in was dressed: a few are looked at each time round
 const D=CRW.list;for(let n=0;n<24&&D.length;n++){const o=D[CRW.rr++%D.length];if(!o||o.pp)continue;if(!o._cv)crwFit(o);else if(o._cs!==crwSig(o.spec,o))crwDress(o);}}
function crwBefore(dt){if(!CRW.on){// switched off: bodies back for everyone, a few a frame
  if(CRW.list.length){let n=0;for(let i=CRW.list.length-1;i>=0&&n<3;i--){const o=CRW.list[i];if(!o.alive||!o.g.parent){CRW.list.splice(i,1);CRW.lv++;continue;}if(o._crwNo>RT)continue;crwWake(o);n++;}}return;}
 if(!crwReady())return;if(RT>=CRW.t||RT<CRW.t-2)crwRank();
 // one in four is looked at each frame (a tenth of a second is soon enough to notice a hand closing on someone)
 const L=CRW.list,jx=KS.pos.x,jz=KS.pos.z,sl=THRONG.slow,ph=(CRW.ph=(CRW.ph+1)&3);
 for(let i=L.length-1;i>=0;i--){if((i&3)!==ph)continue;const o=L[i];if(!o._crw){L.splice(i,1);CRW.lv++;continue;}if(!o.g.parent||(!o.alive&&!(o.dying>0))){L.splice(i,1);CRW.lv++;if(o._c){o._c.on=false;o._c=null;}crwForget(o);continue;}
  const no=o._crwNo>RT;if(!no&&crwMust(o)){crwWake(o);continue;}const p=o.g.position,s2=sl&&!o.hostile&&(p.x-jx)*(p.x-jx)+(p.z-jz)*(p.z-jz)>25;if(o._slow!==s2)o._slow=s2;const c=o._c;if(c){c.slow=s2;c.w=crwWant(o);c.no=no;}}
 const Q=CRW.wq,t0=performance.now();let n=0;while(CRW.wi<Q.length&&n<(MOBILE?2:4)){const o=Q[CRW.wi++];if(!o.alive||!o._crw)continue;crwWake(o);n++;if(performance.now()-t0>4)break;}}
// after everyone has moved: the stand-ins in view are handed to the graphics chip
function crwAfter(dt){if(!CRW.ok||!CRW.on)return;CRW.vb=2;const L=CRW.list,F=CRW.fr,S=CRW.sp;if(!L.length&&!CRW.n.inst)return;
 CRW.pm.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);F.setFromProjectionMatrix(CRW.pm);for(const V of CRW.vars.values())V.n=0;const cp=camera.position,F2=CRW.far*CRW.far;
 if(CRW.st!==STYLE){CRW.st=STYLE;for(const o of L)if(o._cv&&!o.pp)crwDress(o);}
 let inst=0;const k8=Math.min(1,dt*8),k6=Math.min(1,dt*6);
 const RC=crwRecs();for(let i=0;i<RC.length;i++)if(RC[i].on)inst+=crwShow(RC[i],dt,k8,k6,F,S,cp,F2);
 CRW.gf=(CRW.gf||0)+1;CRW.n.inst=inst;if(CRW.dirty&&CRW.tex){CRW.tex.needsUpdate=true;CRW.dirty=0;}
 if(cwsOn()){let n=0,b=0;for(const V of CRW.vars.values())n+=V.n;cwsRoom(n);const A=CWS.a,o=CWS.D*CWS.W*4;for(const V of CRW.vars.values()){const im=V.im;if(!im)continue;im.visible=V.n>0;V.geo.instanceCount=V.n;if(V.n){A[V.ix]=b;A.set(V.a.subarray(0,V.n*12),o+b*12);b+=V.n;}}CWS.n=b;return;}
 for(const V of CRW.vars.values()){const im=V.im;if(!im)continue;im.count=V.n;im.visible=V.n>0;if(V.n){const m=im.instanceMatrix;m.updateRange.offset=0;m.updateRange.count=V.n*16;m.needsUpdate=true;V.iA.updateRange.offset=0;V.iA.updateRange.count=V.n*4;V.iA.needsUpdate=true;}}}
/* one stand-in: where it glides to, what it does, and into the lists of what is drawn (1: it is in the picture) */
function crwShow(c,dt,k8,k6,F,S,cp,F2){const o=c.o,st=c.st,g=c.g,p=c.p,k=st.scale.y*(g.scale.y||1);
  S.center.set(p.x,p.y+.9*k+(st.position.y>1?st.position.y:0),p.z);S.radius=k>1?1.3*k:1.3;
  if(!(g.visible&&st.visible!==false&&F.intersectsSphere(S))||(o.__bhd?bhdHid(o):o.__rise&&hrAbove(o))){if(c.vis){c.vis=false;c.snap=true;o._vis=false;if(o.pp&&o.pp.H)o.pp.H.visible=false;}return 0;}
  if(!c.vis){c.vis=true;o._vis=true;}
  if(o.rprop&&o.rprop.visible)o.rprop.visible=false;if(o.wmesh&&o.wmesh.visible)o.wmesh.visible=false;
  // where they are drawn glides after where they really are, at their own pace
  let sx=c.sx,sy=c.sy,sz=c.sz,gl=false;if(c.snap||(sx-p.x)*(sx-p.x)+(sz-p.z)*(sz-p.z)>9){c.snap=false;sx=p.x;sy=p.y;sz=p.z;c.sr=g.rotation.y;}
  else{const dx=p.x-sx,dz=p.z-sz,l=Math.hypot(dx,dz);if(l>1e-4){const sp=o.speed||1,v=(o.run?sp*1.8:sp)*1.3*dt+.002;gl=l>.03;if(l<=v){sx=p.x;sz=p.z;}else{sx+=dx/l*v;sz+=dz/l*v;}}sy+=(p.y-sy)*k8;c.sr+=wrapA(g.rotation.y-c.sr)*k8;}
  c.sx=sx;c.sy=sy;c.sz=sz;const mv=o.moving||gl;c.wa+=((mv?1:0)-c.wa)*k6;if(mv){c.wp+=dt*4.7*clamp((o.curSpeed||o.speed||1)/(1.15*st.scale.y),.6,2.2);if(c.wp>628)c.wp-=628.3185307;}
  const hc=!!(o.__hl&&o.__hl.chair),la=mv&&!hc?null:o.lifeAnim,gs=!mv&&!hc&&la!=='lie'&&gsFar(c,o),mode=la==='lie'&&!mv?2:gs&&CRW.gnd?1.25:(hc||gs||la==='sit'||la==='sitTalk')?1:0,up=hc&&hlLift(o)?.12*k:gs&&mode===1?-.41*k:0,uf=gs?mode===1?.21*k:0:up+(mode===1?st.position.z:0),ux=uf*Math.sin(c.sr),uz=uf*Math.cos(c.sr);   // (up: into a wheelchair, 53-health.js; down, and 1.25: on the ground, 73-sit.js)
  if(o.pp){if(!o.pp.H.visible)o.pp.H.visible=true;crwPp(o,mode,c.wp,hc?0:c.wa,sx-p.x+ux,sy-p.y+up,sz-p.z+uz);return 0;}
  let CVS=o._cv;if(!CVS){if(o._cvBad||CRW.vb<=0)return 0;try{if(!crwDress(o))return 0;}catch(e){o._cvBad=1;o._crwNeed=1e12;crwErr('dress',e);return 0;}CVS=o._cv;}
  const yw=c.sr,cs=Math.cos(yw)*k,sn=Math.sin(yw)*k,y=sy+st.position.y+up,row=o._crow,ph=c.wp,wa=hc?0:c.wa;
  const cd=(sx-cp.x)*(sx-cp.x)+(y-cp.y)*(y-cp.y)+(sz-cp.z)*(sz-cp.z);let lv=c.lv;if(lv?cd<F2*.8:cd>F2*1.2)c.lv=lv=1-lv;const CV=CVS[lv],nv=mode===2&&CV.length>3&&o.life&&o.life.act==='sleep'?3:CV.length;   // (asleep: hat, scarf and pack are put away for the night)
  for(let j=0;j<nv;j++){const V=CV[j];if(V.none)continue;if(V.n>=V.cap)crwRoom(V,V.cap*2);if(V.a){const e=V.a,q=V.n++*12;e[q]=cs;e[q+1]=sn;e[q+2]=k;e[q+3]=row;e[q+4]=sx+ux;e[q+5]=y;e[q+6]=sz+uz;e[q+7]=mode;e[q+8]=ph;e[q+9]=wa;continue;}
   const e=V.im.instanceMatrix.array,q=V.n*16;e[q]=cs;e[q+1]=0;e[q+2]=-sn;e[q+3]=0;e[q+4]=0;e[q+5]=k;e[q+6]=0;e[q+7]=0;e[q+8]=sn;e[q+9]=0;e[q+10]=cs;e[q+11]=0;e[q+12]=sx+ux;e[q+13]=y;e[q+14]=sz+uz;e[q+15]=1;
   const a=V.iA.array,r=V.n*4;a[r]=row;a[r+1]=mode;a[r+2]=ph;a[r+3]=wa;V.n++;}
  return 1;}
{const _uo=updObjects;updObjects=function(dt){try{crwBefore(dt);}catch(e){crwErr('before',e);}const r=_uo.apply(this,arguments);try{crwAfter(dt);}catch(e){crwErr('after',e);}return r;};}

/* ================= thousands of homes =================
   Past a couple of hundred homes, each still being eight pieces to draw (and a dozen things to place every frame) is what a phone spends most of its picture time on.
   So the homes near where the player is looking stay exactly as they are. Those far off are put away whole and drawn together instead: every tent as one piece, every door as one,
   every stone ring as one, bedrolls, lamp posts, walls, roofs and windows the same, and every lamp's glow at night as one. Each keeps its own place, its turn and its colours.
   Only what one home alone has (its flowers, wherever they happened to grow) waits until that home is near.
   A home that is picked up, torn by a storm, looked into, or simply comes near has its real self back at once. A village under the mark never meets any of this. ================= */
const HOM={on:true,min:220,cap:MOBILE?90:180,act:false,dead:false,bad:0,t:0,st:null,far:new Map(),sets:new Map(),wait:new Map(),ok:new Set(),vm:new Map(),G:null,d:null,s:null,lx:1e9,lz:1e9,lit:0,sw:0,max:160,v:new THREE.Vector3(),m4:new THREE.Matrix4(),one:new THREE.Color(1,1,1)};
try{const v=+localStorage.getItem('job.homeCap');if(v>=10&&v<=4000)HOM.cap=v|0;}catch(e){}
function homErr(e){HOM.bad++;softErr('far homes',e);if(HOM.bad>3&&!HOM.dead){HOM.dead=true;try{homBack(true);}catch(_){}}}
// the same shape has the same mark, whichever home it was made for (and the same shape in the same colours, for the joined small things)
function homKey(ge){const u=ge.userData;if(u.homK)return u.homK;const P=ge.attributes&&ge.attributes.position;if(!P||P.isInterleavedBufferAttribute||!P.count)return null;const a=P.array;let h=2166136261;for(let i=0;i<a.length;i++)h=Math.imul(h^Math.round(a[i]*1000),16777619);return u.homK=P.count+'.'+(h>>>0)+(ge.index?'.'+ge.index.count:'');}
function homKeyC(ge){const u=ge.userData;if(u.homC&&u.homCS===STYLE)return u.homC;const k=homKey(ge),C=ge.attributes.color;if(!k||!C)return null;const a=C.array;let h=2166136261;for(let i=0;i<a.length;i++)h=Math.imul(h^Math.round(a[i]*255),16777619);u.homCS=STYLE;return u.homC=k+'~'+(h>>>0);}
function homRoom(S,cap){const im=new THREE.InstancedMesh(S.geo,S.mat,cap);im.instanceColor=new THREE.BufferAttribute(new Float32Array(cap*3),3);const o=S.im;
 if(o){im.instanceMatrix.array.set(o.instanceMatrix.array.subarray(0,S.n*16));im.instanceColor.array.set(o.instanceColor.array.subarray(0,S.n*3));scene.remove(o);o.dispose();}
 im.count=S.n;im.visible=S.n>0;im.frustumCulled=false;im.castShadow=!!S.cast;im.receiveShadow=!!S.recv;im.matrixAutoUpdate=false;im.userData.noGrass=1;im.raycast=function(){};scene.add(im);S.im=im;S.cap=cap;S.dirty=1;}
// what a part is drawn as when far: [mark, must it be there, is it a window, are its colours on itself]; nothing for a part that cannot be drawn together with others
function homKind(c,win){const m=c.material,ge=c.geometry;if(!m||Array.isArray(m)||!ge||!ge.attributes||m.map||m.alphaMap||m.transparent||m.opacity<1)return null;const fl=(c.castShadow?'c':'')+(c.receiveShadow?'r':'');
 if(c.userData.mgh){if(!m.vertexColors||!m.isMeshStandardMaterial)return null;const k=homKeyC(ge);return k?['v'+k+'|'+m.uuid+fl,false,false,true]:null;}
 if(m.vertexColors||!m.color||!(m.isMeshStandardMaterial||m.isMeshBasicMaterial))return null;const gk=homKey(ge);if(!gk)return null;const em=m.emissive?m.emissive.getHex():0,w=c===win;
 if(!ge.boundingSphere)ge.computeBoundingSphere();const must=w||m.isMeshBasicMaterial||!!em||ge.boundingSphere.radius*Math.max(c.scale.x,c.scale.y,c.scale.z)>.75;
 return [gk+(m.isMeshBasicMaterial?'|b':'|s'+(+m.roughness).toFixed(3)+'/'+(+m.metalness||0).toFixed(3)+(m.flatShading?'f':'')+'/'+em)+'/'+m.side+fl+(w?'w':''),must,w,false];}
// the piece that draws every far copy of one part: the part's own shape and finish; each copy's own colour (or the colours the part carries on itself)
function homSet(c,K){const k=K[0],m=c.material,ge=c.geometry;let S=HOM.sets.get(k);if(S)return S;if(HOM.sets.size>=HOM.max)return null;
 const g2=new THREE.BufferGeometry();g2.setAttribute('position',ge.attributes.position.clone());if(ge.attributes.normal)g2.setAttribute('normal',ge.attributes.normal.clone());if(K[3])g2.setAttribute('color',ge.attributes.color.clone());if(ge.index)g2.setIndex(ge.index.clone());if(!ge.attributes.normal)g2.computeVertexNormals();
 let mat;const em=!K[3]&&m.emissive?m.emissive.getHex():0;
 if(K[3]){mat=HOM.vm.get(m);if(!mat){mat=new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:m.roughness,metalness:m.metalness||0,side:m.side});mat.userData.mgh=1;HOM.vm.set(m,mat);}}
 else{mat=m.isMeshBasicMaterial?new THREE.MeshBasicMaterial({color:0xffffff,side:m.side}):new THREE.MeshStandardMaterial({color:0xffffff,roughness:m.roughness,metalness:m.metalness||0,flatShading:!!m.flatShading,side:m.side});
  if(em){mat.emissive.copy(m.emissive);mat.emissiveIntensity=0;}mat.fog=m.fog;mat.toneMapped=m.toneMapped;mat.userData.mgh=1;}   // (its colours are its copies' own: a change of art style reads them afresh)
 S={k,geo:g2,mat,own1:!K[3],im:null,cap:0,n:0,own:[],cast:c.castShadow,recv:c.receiveShadow,glow:em?(K[2]?1.6:2.2):0,dirty:0};homRoom(S,64);HOM.sets.set(k,S);return S;}
// the lamps' glow: one flat picture each, always turned to the eye, all of them in one piece
function homGlowSet(){let G=HOM.G;if(G)return G;const mat=new THREE.MeshBasicMaterial({map:lanTex(),color:0xffffff,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});mat.userData.mgh=1;
 mat.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <project_vertex>','vec4 mvPosition=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);\nmvPosition.xy+=transformed.xy*instanceMatrix[0][0];\ngl_Position=projectionMatrix*mvPosition;');};
 G=HOM.G={k:'glow',geo:new THREE.PlaneGeometry(1,1),mat,im:null,cap:0,n:0,own:[],cast:false,recv:false,glow:0,dirty:0,lit:false};homRoom(G,256);return G;}
function homPut(S,e,M,c){if(S.n>=S.cap)homRoom(S,S.cap*2);const i=S.n++;M.toArray(S.im.instanceMatrix.array,i*16);const a=S.im.instanceColor.array;a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b;S.own[i]=e;S.dirty=1;e.sl.push(S,i);}
function homTake(S,i){const l=--S.n;if(i!==l){S.im.instanceMatrix.array.copyWithin(i*16,l*16,l*16+16);S.im.instanceColor.array.copyWithin(i*3,l*3,l*3+3);const e=S.own[l];S.own[i]=e;const sl=e.sl;for(let j=0;j<sl.length;j+=2)if(sl[j]===S&&sl[j+1]===l){sl[j+1]=i;break;}}S.own.length=l;S.dirty=1;}
function homAdd(e,c,K){if(c.part){const S=HOM.sets.get(K[0])||homSet(homSlice(c.src,c.part),K);if(S)homPut(S,e,c.src.matrixWorld,HOM.one);return;}const S=homSet(c,K);if(S)homPut(S,e,c.matrixWorld,S.own1?c.material.color:HOM.one);}
// The small things of a home are one joined piece (12-systems.js: mgHome) that remembers which stretch of it is which kind of thing.
// Far off, each stretch goes to the piece that draws all of its like, just as when each kind was a piece of its own: the mark of a stretch (its shape and its colours), and the stretch as a shape by itself
function homPK(c,p){if(p.hk&&p.hs===STYLE)return p.hk;const A=c.geometry.attributes,P=A.position.array,C=A.color.array;let h=2166136261,h2=2166136261;
 for(let i=p.v*3,e=(p.v+p.n)*3;i<e;i++){h=Math.imul(h^Math.round(P[i]*1000),16777619);h2=Math.imul(h2^Math.round(C[i]*255),16777619);}
 p.hs=STYLE;return p.hk='p'+p.n+'.'+(h>>>0)+'.'+p.ni+'~'+(h2>>>0)+'|'+c.material.uuid;}
function homSlice(c,p){const ge=c.geometry,A=ge.attributes,g2=new THREE.BufferGeometry(),s=p.v*3,e=(p.v+p.n)*3;
 g2.setAttribute('position',new THREE.BufferAttribute(A.position.array.slice(s,e),3));g2.setAttribute('normal',new THREE.BufferAttribute(A.normal.array.slice(s,e),3));g2.setAttribute('color',new THREE.BufferAttribute(A.color.array.slice(s,e),3));
 const I=ge.index.array,J=p.n>65535?new Uint32Array(p.ni):new Uint16Array(p.ni);for(let i=0;i<p.ni;i++)J[i]=I[p.i+i]-p.v;g2.setIndex(new THREE.BufferAttribute(J,1));
 const m=new THREE.Mesh(g2,c.material);m.castShadow=c.castShadow;m.receiveShadow=c.receiveShadow;m.userData.mgh=1;return m;}
// a far home: its parts go into the shared pieces. A part no other home has shown yet waits for a second home like it (a piece for one copy would be no saving)
function homFar(r){const g=r.g;if(!g||g.parent!==scene||!r.owner)return false;const win=g.userData.win,P=[];
 for(const c of g.children){if(!c.isMesh||c.isInstancedMesh||c.isSkinnedMesh||!c.visible)continue;
  {const m=c.material,U=c.userData;if(U.parts&&U.mgh&&m&&!Array.isArray(m)&&m.vertexColors&&m.isMeshStandardMaterial&&!m.transparent&&m.opacity>=1&&c.geometry&&c.geometry.index&&c.geometry.attributes.color){for(const p of U.parts)P.push({src:c,part:p},[homPK(c,p),false,false,true]);continue;}}
  const K=homKind(c,win);if(!K){const m=c.material,ge=c.geometry;
    // a part that cannot be shared: small and it is left out; large (or see-through just now) and the home stays itself
    if(m&&!Array.isArray(m)&&(m.transparent||m.opacity<1))return false;if(ge&&ge.attributes&&ge.attributes.position){if(!ge.boundingSphere)ge.computeBoundingSphere();if(ge.boundingSphere.radius*Math.max(c.scale.x,c.scale.y,c.scale.z)>.75&&!c.userData.mgh)return false;}continue;}
  if(K[1]&&!HOM.sets.has(K[0])&&HOM.sets.size>=HOM.max)return false;P.push(c,K);}
 if(!P.length)return false;g.updateMatrixWorld(true);
 const e={rec:r,id:r.owner.id,g,px:g.position.x,py:g.position.y,pz:g.position.z,ry:g.rotation.y,sl:[],wk:null};
 for(let i=0;i<P.length;i+=2){const c=P[i],K=P[i+1],k=K[0];
  if(!K[1]&&!HOM.ok.has(k)){const W=HOM.wait.get(k);if(!W){HOM.wait.set(k,{e,c,K});(e.wk||(e.wk=[])).push(k);continue;}
   HOM.wait.delete(k);HOM.ok.add(k);if(W.e===e||HOM.far.get(W.e.rec)===W.e)homAdd(W.e,W.c,W.K);}
  homAdd(e,c,K);}
 if(r.halo){const G=homGlowSet(),v=r.halo.getWorldPosition(HOM.v),s=r.halo.scale.x||1.6;HOM.m4.makeScale(s,s,s).setPosition(v.x,v.y,v.z);homPut(G,e,HOM.m4,HOM.one);}
 scene.remove(g);HOM.far.set(r,e);HOM.sw++;return true;}
function homGone(e){const sl=e.sl;for(let j=0;j<sl.length;j+=2)homTake(sl[j],sl[j+1]);sl.length=0;if(e.wk){for(const k of e.wk){const W=HOM.wait.get(k);if(W&&W.e===e)HOM.wait.delete(k);}e.wk=null;}HOM.far.delete(e.rec);}
function homReal(e){homGone(e);if(HOMES.get(e.id)===e.rec&&!e.g.parent)scene.add(e.g);HOM.sw++;}
// everything as it was (the far pieces are thrown away too when asked: they are made again from the homes themselves)
function homBack(all){for(const e of [...HOM.far.values()])homReal(e);HOM.wait.clear();if(!all)return;HOM.ok.clear();for(const S of HOM.sets.values()){if(S.im){scene.remove(S.im);S.im.dispose();}S.geo.dispose();if(S.own1)S.mat.dispose();}HOM.sets.clear();for(const m of HOM.vm.values())m.dispose();HOM.vm.clear();
 const G=HOM.G;if(G){if(G.im){scene.remove(G.im);G.im.dispose();}G.geo.dispose();G.mat.dispose();HOM.G=null;}}
function homFlush(){for(const S of HOM.sets.values())if(S.dirty){S.dirty=0;const im=S.im;im.count=S.n;im.visible=S.n>0;im.instanceMatrix.needsUpdate=true;im.instanceColor.needsUpdate=true;}
 const G=HOM.G;if(G&&G.dirty){G.dirty=0;const im=G.im;im.count=G.n;im.visible=G.n>0&&G.lit;im.instanceMatrix.needsUpdate=true;im.instanceColor.needsUpdate=true;}}
// night: each far lamp glows as much as its own home is lit; windows and lamp boxes as much as the far homes are on the whole
function homGlow(){const G=HOM.G;let mx=0,sum=0;if(G&&G.n){const a=G.im.instanceColor.array,O=G.own,n=G.n;for(let i=0;i<n;i++){const r=O[i].rec,l=r.lit||0;if(l>mx)mx=l;sum+=l;const f=l*.85*(1+Math.sin(T*9+r.ph)*.06+Math.sin(T*23+r.ph)*.04);a[i*3]=a[i*3+1]=a[i*3+2]=f;}
  const on=mx>.02;if(on||G.lit)G.im.instanceColor.needsUpdate=true;G.lit=on;G.im.visible=on;sum/=n;}
 if(sum!==HOM.lit){HOM.lit=sum;for(const S of HOM.sets.values())if(S.glow)S.mat.emissiveIntensity=sum*S.glow;}}
// four times a second (and at once when the view jumps): the nearest keep their real selves
function homRank(){HOM.t=RT+.25;const n=HOMES.size,c=camera.position,tg=controls.target,cx=c.x,cz=c.z,tx=tg.x,tz=tg.z,K=Math.max(1,Math.min(HOM.cap,n));HOM.lx=tx;HOM.lz=tz;
 let D=HOM.d;if(!D||D.length<n){D=HOM.d=new Float32Array(n+256);HOM.s=new Float32Array(n+256);}let i=0;
 for(const r of HOMES.values()){const x=r.pos.x,z=r.pos.z,a=(x-tx)*(x-tx)+(z-tz)*(z-tz),b=(x-cx)*(x-cx)+(z-cz)*(z-cz);D[i++]=a<b?a:b;}
 const S=HOM.s.subarray(0,n);S.set(D.subarray(0,n));S.sort();const dK=S[K-1],dF=dK*1.2+1;let room=160;i=0;
 for(const r of HOMES.values()){const d=D[i++],e=HOM.far.get(r),o=r.owner,must=OH.home===r||!!(o&&o.spec&&o.spec.wzd)||r.g.userData.cutA<1||r.__hp>RT;
  if(e){if(must||d<=dK)homReal(e);}else if(!must&&d>dF&&room>0&&r.g.parent===scene){if(homFar(r))room--;else r.__hp=RT+30;}}
 // a far home that is gone, was built anew, or has been moved by something
 for(const [r,e] of HOM.far){if(HOMES.get(e.id)!==r){homGone(e);continue;}const p=e.g.position;if(p.x!==e.px||p.y!==e.py||p.z!==e.pz||e.g.rotation.y!==e.ry)homReal(e);}}
function homTick(dt){if(HOM.dead)return;if(!HOM.on){if(HOM.far.size||HOM.sets.size)homBack(true);HOM.act=false;return;}const n=HOMES.size;
 if(!HOM.act){if(n<=HOM.min)return;HOM.act=true;HOM.st=STYLE;HOM.t=0;}else if(n<HOM.min-30){homBack(true);HOM.act=false;return;}
 if(HOM.st!==STYLE){HOM.st=STYLE;homBack(true);HOM.t=0;}
 const tg=controls.target;if(RT>=HOM.t||RT<HOM.t-2||(tg.x-HOM.lx)*(tg.x-HOM.lx)+(tg.z-HOM.lz)*(tg.z-HOM.lz)>16)homRank();
 homGlow();homFlush();}
{const _uh=updHomes;updHomes=function(dt){const r=_uh.apply(this,arguments);try{homTick(dt);}catch(e){homErr(e);}return r;};}
// a hand reaching for a far home finds the home itself
{const _hm=hitMovable;hitMovable=function(x,y){const r=_hm.apply(this,arguments);try{if(r&&r.home){r.home.__hp=RT+8;const e=HOM.far.get(r.home);if(e){homReal(e);homFlush();}}}catch(e){homErr(e);}return r;};}

/* ================= room for a home, in a village of thousands =================
   Looking for a place for a home measured it against every other home, for each of hundreds of places tried: nothing with a hundred homes, seconds with two thousand.
   Now the homes are sorted into squares of land first and only the ones nearby are measured; the answers are the same ones.
   And when the land is full, a new home goes where the most room is left, not just anywhere. */
const HFX={min:150,src:null,n:-1,rt:-1,ver:0,sv:-1,c:6,o:96,w:32,cnt:new Int32Array(32*32+1),cur:new Int32Array(32*32),ix:new Int32Array(512),cl:new Int32Array(512),L:[],near:[],deep:0,tight:0,bad:0,dead:false,box:null};
HFX.box={values(){return HFX.near;}};
function hfxErr(e){softErr('room for a home',e);if(++HFX.bad>=3)HFX.dead=true;}
function hfxBuild(all){const L=HFX.L,w=HFX.w,c=HFX.c=Math.max(6,(2*WR+26)/w),o=HFX.o=w*c/2,cnt=HFX.cnt,cur=HFX.cur;L.length=0;cnt.fill(0);
 for(const h of all.values()){const p=h&&h.pos;if(p&&p.x===p.x&&p.z===p.z)L.push(h);}
 const n=L.length;if(HFX.ix.length<n){HFX.ix=new Int32Array(n*2);HFX.cl=new Int32Array(n*2);}const ix=HFX.ix,cl=HFX.cl;
 for(let i=0;i<n;i++){const p=L[i].pos;let a=Math.floor((p.x+o)/c),b=Math.floor((p.z+o)/c);a=a<0?0:a>=w?w-1:a;b=b<0?0:b>=w?w-1:b;const k=a*w+b;cl[i]=k;cnt[k+1]++;}
 for(let k=0,m=w*w;k<m;k++){cnt[k+1]+=cnt[k];cur[k]=cnt[k];}
 for(let i=0;i<n;i++)ix[cur[cl[i]]++]=i;
 HFX.src=all;HFX.n=all.size;HFX.rt=RT;HFX.sv=HFX.ver;}
function hfxFresh(all){if(all!==HFX.src||all.size!==HFX.n||RT!==HFX.rt||HFX.ver!==HFX.sv)hfxBuild(all);}
/* the homes that could be in the way of a home here: none further than 5.3 m ever is. With one=true the first one found is enough. */
function hfxNear(x,z,me,one){const N=HFX.near,L=HFX.L,w=HFX.w,c=HFX.c,o=HFX.o,cnt=HFX.cnt,ix=HFX.ix;N.length=0;let a=Math.floor((x+o)/c),b=Math.floor((z+o)/c);a=a<0?0:a>=w?w-1:a;b=b<0?0:b>=w?w-1:b;
 for(let i=a>0?a-1:0,i1=a<w-1?a+1:w-1;i<=i1;i++)for(let j=b>0?b-1:0,j1=b<w-1?b+1:w-1;j<=j1;j++){const k=i*w+j;for(let q=cnt[k],e=cnt[k+1];q<e;q++){const h=L[ix[q]],p=h.pos,dx=p.x-x,dz=p.z-z;if(dx*dx+dz*dz<28.2){N.push(h);if(one&&h.owner!==me&&h!==me&&(p.x-x)**2+(p.z-z)**2<5.3*5.3)return N;}}}
 return N;}
{const _hc=homeClash;homeClash=function(x,z,me,all){if(HFX.dead||!all||all===HFX.box||!(all.size>=HFX.min)||typeof all.values!=='function')return _hc(x,z,me,all);
  try{hfxFresh(all);const sp=me&&me.spec,mh=sp&&sp.home;hfxNear(x,z,me,!(mh&&mh.x===x&&mh.z===z));}catch(e){hfxErr(e);return _hc(x,z,me,all);}return _hc(x,z,me,HFX.box);};homeClash.old=_hc;}
{const _hm=homeMove;homeMove=function(){HFX.ver++;return _hm.apply(this,arguments);};}
/* the land is full: of many places, the one with the most room around it */
function homTight(me,all){hfxBuild(all);let best=null,bd=0;const R0=7.6,R1=LBIG?Math.min(WR-4.2,vilR()+16):WR-4.2,old=homeClash.old;if(!(R1>R0))return null;
 for(let t=0;t<90;t++){const r=Math.sqrt(R0*R0+Math.random()*(R1*R1-R0*R0)),a=Math.random()*TAU,x=+(Math.sin(a)*r).toFixed(2),z=+(Math.cos(a)*r).toFixed(2);
  let d=28.2;for(const h of hfxNear(x,z,me,false)){if(h.owner===me||h===me)continue;const q=(h.pos.x-x)**2+(h.pos.z-z)**2;if(q<d)d=q;}if(d<=bd)continue;
  HFX.near.length=0;if(old(x,z,me,HFX.box)||homeSteep(x,z))continue;bd=d;best={x,z};}
 if(best){HFX.tight++;if(LBIG&&Math.hypot(best.x,best.z)>VIL.r-6)VIL.t=Math.min(VIL.t,RT+1);}return best;}
/* is a home in the way here? The very rule of homeClash for a place that is not their own home already, asked of the homes nearby only. */
function hfxHit(x,z,me){const L=HFX.L,w=HFX.w,c=HFX.c,o=HFX.o,cnt=HFX.cnt,ix=HFX.ix;let a=Math.floor((x+o)/c),b=Math.floor((z+o)/c);a=a<0?0:a>=w?w-1:a;b=b<0?0:b>=w?w-1:b;
 for(let i=a>0?a-1:0,i1=a<w-1?a+1:w-1;i<=i1;i++)for(let j=b>0?b-1:0,j1=b<w-1?b+1:w-1;j<=j1;j++){const k=i*w+j;for(let q=cnt[k],e=cnt[k+1];q<e;q++){const h=L[ix[q]];if(h.owner===me||h===me)continue;const p=h.pos;if((p.x-x)**2+(p.z-z)**2<5.3*5.3)return true;}}
 return false;}
/* the nearest place with room, from here outwards: the same places in the same order as before; where a home is in the way, that is seen at once */
{const _hf=homeFind;homeFind=function(x0,z0,me,all,max){let s=null,done=false;
  if(!HFX.dead&&all&&all.size>=HFX.min&&typeof all.values==='function')try{hfxFresh(all);const mh=me&&me.spec&&me.spec.home;
   for(let i=0;i<(max||900);i++){const a=i*2.39996+x0,r=.95*Math.sqrt(i),x=x0+Math.sin(a)*r,z=z0+Math.cos(a)*r;const d=Math.hypot(x,z);if(d>WR-3.6||d<7)continue;if(!(mh&&mh.x===x&&mh.z===z)&&hfxHit(x,z,me))continue;if(homeSteep(x,z))continue;if(!homeClash(x,z,me,all)){s={x:+x.toFixed(2),z:+z.toFixed(2)};break;}}done=true;}catch(e){hfxErr(e);s=null;}
  if(!done)s=_hf.apply(this,arguments);
  if(s||!HFX.deep||HFX.dead||!all||typeof all.values!=='function')return s;try{return homTight(me,all);}catch(e){hfxErr(e);return null;}};homeFind.old=_hf;}
{const _hs=homeSpot;homeSpot=function(o){HFX.deep++;try{return _hs.apply(this,arguments);}finally{HFX.deep--;}};}

/* ================= the list of villagers =================
   people() is asked for several hundred times a frame, and used to walk through every object in the world each time.
   Now the list is made once and handed out as a copy until something changes who is on it: someone arrives, leaves,
   dies or becomes someone Job walks as (each of those places says so with pplDirty()). It is also made afresh once a
   second, whatever happened, so nothing can ever be stale for longer than that. */
const PPL={v:1,seen:0,list:null,len:-1,arr:[],made:0,asked:0,t:0,names:null,ix:null,small:260};
function pplDirty(){PPL.v++;}
let pplMake=null;
// the list itself: for looking at, never for changing (people() hands out a copy, as it always has)
function pplAll(){const L=OBJ.list;if(PPL.seen!==PPL.v||PPL.list!==L||PPL.len!==L.length){PPL.arr=pplMake();PPL.seen=PPL.v;PPL.list=L;PPL.len=L.length;PPL.made++;PPL.names=null;PPL.ix=null;}return PPL.arr;}
// everybody alive who can be bumped into, with the place they stand (for the 1 m grid of 04-world.js): made afresh when anyone comes or goes
const NRL={q:[],p:[],v:-1,L:null,n:-1};
function nearList(){const L=OBJ.list;if(NRL.v!==PPL.v||NRL.L!==L||NRL.n!==L.length){NRL.v=PPL.v;NRL.L=L;NRL.n=L.length;const Q=NRL.q,P=NRL.p;Q.length=0;P.length=0;for(let i=0;i<L.length;i++){const q=L[i];if(!q.person||!q.alive||q.dying>0||!q.g)continue;q._li=i;Q.push(q);P.push(q.g.position);}}return NRL;}
function pplNames(){pplAll();if(!PPL.names){const N=new Map();for(const q of PPL.arr){const k=q.spec.name||('#'+q.id);if(!N.has(k))N.set(k,q);}PPL.names=N;}return PPL.names;}
{pplMake=people;people=function(){PPL.asked++;return pplAll().slice();};}
{const _uo=updObjects;updObjects=function(dt){if(RT>=PPL.t||RT<PPL.t-2){PPL.t=RT+1;PPL.v++;}return _uo.apply(this,arguments);};}


/* ================= who is where, and where they are heading =================
   "Is anybody at that spot, or on the way to it?" is asked dozens of times whenever somebody decides what to do next, and it used to be
   answered by going through the whole village each time. Now everybody is written down once a frame under the square they stand in and
   the square they are walking to (4 m squares), and the question looks at the squares around the spot only. What is found there is
   checked against where the person is and is going at that very moment, so the answer is the one the old count gave. ================= */
const PIX={f:0,built:-1,head:null,next:new Int32Array(4096),ent:[],used:[],stamp:1,n:0,q:0,far:[]};
// (128 x 128 squares of 4 m around the middle of the land; whoever is farther out than that is kept on a short list of their own)
function pixPut(e,x,z){const cx=Math.floor(x*.25)+64,cz=Math.floor(z*.25)+64,P=PIX;if(!(cx>=0&&cx<128&&cz>=0&&cz<128)){P.far.push(e);return;}
 const k=cx*128+cz,n=P.ent.length;if(n>=P.next.length){const N=new Int32Array(P.next.length*2);N.set(P.next);P.next=N;}P.ent.push(e);const H=P.head;P.next[n]=H[k];if(H[k]<0)P.used.push(k);H[k]=n;}
function pixBuild(){const P=PIX,U=P.used,H=P.head||(P.head=new Int32Array(128*128).fill(-1));for(let i=0;i<U.length;i++)H[U[i]]=-1;U.length=0;P.ent.length=0;P.far.length=0;P.built=P.f;P.n++;
 const L=pplAll();let X=PPL.ix;if(!X){X=PPL.ix=[];for(let i=0;i<L.length;i++){const q=L[i];X.push(q.__ix||(q.__ix={q,p:q.g.position,s:0}));}}   // (each one's card, with the place they stand: looked up once, when the list changes)
 for(let i=0;i<X.length;i++){const e=X[i],p=e.p;if(!(p.x===p.x&&p.z===p.z))continue;pixPut(e,p.x,p.z);
  const t=e.q.target;if(t&&t.x===t.x&&t.z===t.z&&(Math.floor(t.x*.25)!==Math.floor(p.x*.25)||Math.floor(t.z*.25)!==Math.floor(p.z*.25)))pixPut(e,t.x,t.z);}}
// somebody has just been sent somewhere: they are on the way there from this moment, for whoever asks next in the same frame
function pixSent(o){if(PIX.built!==PIX.f)return;const e=o.__ix,t=o.target;if(e&&t&&t.x===t.x&&t.z===t.z)pixPut(e,t.x,t.z);}
// everybody written down around a spot, each once: fn(q)
function pixScan(x,z,r,fn){const P=PIX;if(P.built!==P.f)pixBuild();P.q++;const st=++P.stamp,R=r+.6,H=P.head,N=P.next,E=P.ent;
 let x0=Math.floor((x-R)*.25)+64,x1=Math.floor((x+R)*.25)+64,z0=Math.floor((z-R)*.25)+64,z1=Math.floor((z+R)*.25)+64;if(x0<0)x0=0;if(z0<0)z0=0;if(x1>127)x1=127;if(z1>127)z1=127;
 for(let cx=x0;cx<=x1;cx++)for(let cz=z0;cz<=z1;cz++)for(let i=H[cx*128+cz];i>=0;i=N[i]){const e=E[i];if(e.s===st)continue;e.s=st;fn(e.q);}
 const F=P.far;for(let i=0;i<F.length;i++){const e=F[i];if(e.s===st)continue;e.s=st;fn(e.q);}}
// everybody at (or heading for) a spot: fn(q) for each, once. where: 0 = where they are or are going (plcAt), 1 = where they stand
function pixEach(x,z,r,where,fn){const r2=r*r;pixScan(x,z,r,q=>{const p=where?q.g.position:(q.target||q.g.position),dx=p.x-x,dz=p.z-z;if(dx*dx+dz*dz<r2)fn(q);});}
{const old=plcNear;
 plcNear=function(x,z,r,o,f){if(!(r<40)||!(x===x&&z===z))return old(x,z,r,o,f);const P=PIX;if(P.built!==P.f)pixBuild();P.q++;let n=0;const st=++P.stamp,R=r+.6,r2=r*r,H=P.head,N=P.next,E=P.ent;
  let x0=Math.floor((x-R)*.25)+64,x1=Math.floor((x+R)*.25)+64,z0=Math.floor((z-R)*.25)+64,z1=Math.floor((z+R)*.25)+64;if(x0<0)x0=0;if(z0<0)z0=0;if(x1>127)x1=127;if(z1>127)z1=127;
  for(let cx=x0;cx<=x1;cx++)for(let cz=z0;cz<=z1;cz++)for(let i=H[cx*128+cz];i>=0;i=N[i]){const e=E[i];if(e.s===st)continue;e.s=st;const q=e.q;if(q===o||!q.alive||q.held||q.air||q.carried||q.g.visible===false)continue;const p=q.target||q.g.position,dx=p.x-x,dz=p.z-z;if(dx*dx+dz*dz<r2&&(!f||f(q)))n++;}
  const F=P.far;for(let i=0;i<F.length;i++){const e=F[i];if(e.s===st)continue;e.s=st;const q=e.q;if(q===o||!q.alive||q.held||q.air||q.carried||q.g.visible===false)continue;const p=q.target||q.g.position,dx=p.x-x,dz=p.z-z;if(dx*dx+dz*dz<r2&&(!f||f(q)))n++;}
  return n;};
 plcNear.old=old;}
{const f=npcGo;npcGo=function(o){const r=f.apply(this,arguments);if(o&&o.person)pixSent(o);return r;};}
{const f=npcStart;npcStart=function(o){const r=f.apply(this,arguments);if(o&&o.person)pixSent(o);return r;};}
{const f=updObjects;updObjects=function(dt){PIX.f++;return f.apply(this,arguments);};}

/* whose home is where (12 m squares), for "a neighbour who could use a hand" */
const HIX={v:-1,t:-9,cell:new Map()};
function hixBuild(){const C=HIX.cell;C.clear();HIX.v=PPL.seen;HIX.t=RT;for(const q of pplAll()){const s=q.spec,h=s.home;if(!h||s.visitor||s.homeShared||!(h.x===h.x&&h.z===h.z))continue;const k=(Math.floor(h.x/12)+4096)*8192+Math.floor(h.z/12)+4096;const a=C.get(k);if(a)a.push(q);else C.set(k,[q]);}}
plcNeighbour=function(o){const h=o.spec.home||o.g.position,L=[];pplAll();if(HIX.v!==PPL.seen||RT>HIX.t+5||RT<HIX.t)hixBuild();
 const x1=Math.floor((h.x+24)/12),z0=Math.floor((h.z-24)/12),z1=Math.floor((h.z+24)/12);
 for(let cx=Math.floor((h.x-24)/12);cx<=x1;cx++)for(let cz=z0;cz<=z1;cz++){const a=HIX.cell.get((cx+4096)*8192+cz+4096);if(!a)continue;
  for(const q of a)if(q!==o&&q.alive&&q.spec.home&&!q.spec.visitor&&!q.spec.homeShared&&Math.hypot(q.spec.home.x-h.x,q.spec.home.z-h.z)<24&&bondOf(o,q)>-15&&!plcNear(q.spec.home.x,q.spec.home.z,2.2,o,w=>w.life&&/^(chores|helpout)$/.test(w.life.act||'')))L.push(q);}
 return L.length?pickFriend(o,L):null;};

/* the others somebody might seek out (to gossip, argue, help...). In a village of up to a few hundred that is everybody, as it always was.
   In a town of thousands it is the people they know and the people around them: nobody crosses the whole land to pick a quarrel with a stranger. */
function vOthers(o,vis){const A=pplAll();if(A.length<=PPL.small)return A.filter(q=>q!==o&&q.life&&q.life.act!=='sleep'&&(vis||!q.spec.visitor)&&!q.held&&!q.air&&!q.__sea&&!isBaby(q));     // nobody walks over to somebody who is out on the water
 const out=[],seen=new Set(),add=q=>{if(q===o||seen.has(q))return;seen.add(q);if(q.alive&&q.life&&q.life.act!=='sleep'&&(vis||!q.spec.visitor)&&!q.held&&!q.air&&!q.__sea&&!isBaby(q))out.push(q);};
 const p=o.g.position;pixEach(p.x,p.z,26,1,add);const B=o.spec.bonds;if(B){const N=pplNames();for(const k in B){const q=N.get(k);if(q)add(q);}}
 try{const N=pplNames(),s=o.spec,F=famParents(o);if(s.partner)F.push(s.partner);for(const k of F){const q=k&&N.get(k);if(q)add(q);}}catch(e){}
 return out;}
// how many stand at a spot right now (not counting those only on their way there)
function pixHere(x,z,r,f){let n=0;pixEach(x,z,r,1,q=>{if(q.alive&&(!f||f(q)))n++;});return n;}


/* ================= the Village book in a big village =================
   Up to 400 people the page of people is what it always was: everybody on it, and the search hides the cards that do not match.
   Beyond that a card for every villager took seconds to draw, so the page shows 80 at a time, with a button for the next 80;
   the name search and the ages look through the whole village and the page shows what they found. ================= */
const VBP={min:400,step:80,n:80,total:0,more:0,on:false,q:'',ag:'all',t:0};
function vbPage(L){VBP.on=false;VBP.more=0;if(L.length<=VBP.min)return L;
 let q='',ag='all';try{const inp=document.querySelector('#vbook #vbFind input');q=(inp&&inp.value||'').trim().toLowerCase();ag=AGQ.k||'all';}catch(e){}
 if(q!==VBP.q||ag!==VBP.ag){VBP.q=q;VBP.ag=ag;VBP.n=VBP.step;}
 let M=L;if(q)M=M.filter(o=>(String(o.spec.name||'Someone')+(o.spec.visitor?' (visiting)':'')).toLowerCase().includes(q)||hlIs(o,q));if(ag!=='all')M=M.filter(o=>{try{return agOf(o)===ag;}catch(e){return true;}});
 VBP.on=true;VBP.total=M.length;VBP.more=Math.max(0,M.length-VBP.n);return M.slice(0,VBP.n);}
function vbMoreHTML(){if(!VBP.on||VBP.more<=0)return '';const n=Math.min(VBP.step,VBP.more);return `<div class="vbMore" style="display:flex;align-items:center;gap:10px;padding:12px 2px 18px"><button class="chip glass" id="vbMore" style="min-height:44px">Show ${n} more</button><span class="dim">${VBP.total-VBP.more} of ${VBP.total} shown</span></div>`;}
{const f=renderVillage;renderVillage=function(){const r=f.apply(this,arguments);try{const el=document.getElementById('vbook');if(el&&!el.__vbp){el.__vbp=1;
   const again=keep=>{try{if(VB_TAB!=='people')return;const b=el.querySelector('#vbBody'),y=b?b.scrollTop:0;renderVillage();if(b)b.scrollTop=keep?y:0;}catch(e){softErr('book page',e);}};
   el.addEventListener('click',e=>{const t=e.target;if(!t||!t.closest)return;if(t.closest('#vbMore')){e.stopPropagation();VBP.n+=VBP.step;again(true);return;}if(VBP.on&&t.closest('#vbAge [data-ag]'))setTimeout(()=>again(false),0);},true);
   el.addEventListener('input',e=>{if(!e.target||!e.target.closest||!e.target.closest('#vbFind'))return;if(!VBP.on&&pplAll().length<=VBP.min)return;clearTimeout(VBP.t);VBP.t=setTimeout(()=>again(false),160);},true);}}catch(e){}return r;};}

/* ================= many people at once (the Create sheet) =================
   A row of numbers in the Create sheet. With 1 the sheet is what it always was. With more, the words describe a whole
   group ("fishers", "old soldiers", "children", or nothing at all for ordinary villagers) and that many different people
   are made around the spot: each with a name nobody has, their own face and clothes, and - like everybody who is new -
   no friends, no enemies and no work yet. They are made a few at a time, so the game keeps running while they arrive. */
const MANY={n:1,opts:[1,10,50,100,250,500],next:null,run:null,max:4000,F:null,M:null,
 sur:['Ashby','Barrow','Birch','Brook','Carver','Clay','Cooper','Dale','Dunn','Eastman','Fairweather','Fletcher','Ford','Frost','Gale','Garland','Glover','Hart','Hawthorne','Hayes','Heath','Hill','Holt','Hopper','Kemp','Lake','Marsh','Mason','Meadows','Mercer','Miller','Nash','Oakes','Orchard','Penn','Pike','Potter','Reed','Rivers','Rowe','Rush','Sawyer','Shaw','Shepherd','Slate','Snow','Sparrow','Stone','Summers','Tanner','Thatcher','Thorne','Tiller','Tinker','Underhill','Vale','Wainwright','Ward','Weaver','Webb','Wells','West','Whitlock','Wilder','Winter','Wood','Yardley','Yew','Abbott','Baker','Barley','Bellamy','Blackwood','Bramble','Chandler','Colt','Crane','Darrow','Elm','Fennel','Finch','Flint','Granger','Hale','Harrow','Ives','Juniper','Kestrel','Lark','Linden','Mallow','Nettle','Osier','Pell','Quince','Rook','Sedge','Tansy','Vetch','Wick'],
 pers:['quiet and watchful','cheerful, talks to everyone','careful with money','proud of good work','restless, always planning','gentle and patient','blunt but fair','a dreamer','stubborn as an ox','quick to laugh','shy until they know you','curious about everything','hard-working, early to rise','easygoing, never in a hurry','sharp-tongued, soft-hearted','brave to a fault','fussy and tidy','a born storyteller','keeps to themselves','generous with what little they have','a worrier','competitive','thoughtful, slow to speak','mischievous','steady and dependable','hot-tempered, quick to forgive','sentimental','practical, no nonsense','hopeful about this new place','homesick but trying']};
function manyLists(){if(MANY.F)return;const mk=k=>{const a=[],s=new Set();for(const L of [NAMES39[k],NM48[k],NEWCOMERS[k]])for(const n of L||[])if(!s.has(n)){s.add(n);a.push(n);}return a;};MANY.F=mk('f');MANY.M=mk('m');MANY.S=new Set(MANY.sur.map(s=>s.toLowerCase()));}
/* every name in use, whole and lower case; and every single word of them */
function manyUsed(){const U={full:new Set(),word:new Set(['job'])};const add=n=>{const k=String(n||'').trim().toLowerCase();if(!k)return;U.full.add(k);for(const w of k.split(/[^a-z]+/))if(w.length>2)U.word.add(w);};try{add(heirName());for(const o of pplAll())add(o.spec.name);}catch(e){}return U;}
/* a name nobody has. In a small village a plain first name while there are free ones; in a big one a first name and a family name */
function manyName(fem,U,sug,plain,fam){manyLists();const take=n=>{const k=n.toLowerCase();U.full.add(k);for(const w of k.split(/[^a-z]+/))if(w.length>2)U.word.add(w);return n;};
 const F=fem?MANY.F:MANY.M;
 if(sug&&sug.length)for(let t=0;t<4;t++){const n=sug[Math.floor(Math.random()*sug.length)];if(n&&!U.word.has(n.toLowerCase())&&!fam)return take(n);}
 if(plain&&!fam){const fr=F.filter(n=>!U.word.has(n.toLowerCase()));if(fr.length)return take(fr[Math.floor(Math.random()*fr.length)]);}
 const P=sug&&sug.length&&Math.random()<.7?sug:F;
 for(let t=0;t<60;t++){const a=(t<30?P:F)[Math.floor(Math.random()*(t<30?P:F).length)],b=fam||MANY.sur[Math.floor(Math.random()*MANY.sur.length)],n=a+' '+b;if(a&&a.toLowerCase()!==b.toLowerCase()&&!U.full.has(n.toLowerCase()))return take(n);}
 for(let t=0;t<200;t++){const n=F[Math.floor(Math.random()*F.length)]+' '+MANY.sur[Math.floor(Math.random()*MANY.sur.length)]+'-'+MANY.sur[Math.floor(Math.random()*MANY.sur.length)];if(!U.full.has(n.toLowerCase()))return take(n);}
 return take(F[0]+' the '+(U.full.size+1)+'th');}
/* the family name somebody carries, if they carry one */
function manySur(o){try{manyLists();const w=String(o&&o.spec&&o.spec.name||'').trim().split(/\s+/);if(w.length<2)return null;const s=w[w.length-1];return MANY.S.has(s.toLowerCase())?s:null;}catch(e){return null;}}
/* once the plain names have run out, whoever the world sends or is born here gets a first name and a family name, not a made-up word */
{const f=freeName;freeName=function(list){try{const fem=list===NAMES39.f||list===NEWCOMERS.f,mal=list===NAMES39.m||list===NEWCOMERS.m;if((fem||mal)&&pplAll().length>120){const U=manyUsed();if(!list.some(n=>!U.word.has(String(n).toLowerCase())))return list===NEWCOMERS.f||list===NEWCOMERS.m?null:manyName(fem,U,null,true);}}catch(e){}return f.apply(this,arguments);};}
{const f=famBabyName;famBabyName=function(a,b,girl){const r=f.apply(this,arguments);if(r)return r;try{const sn=manySur(a)||manySur(b);if(sn)return manyName(!!girl,manyUsed(),null,false,sn);}catch(e){}return r;};}
/* what the words themselves say about who they are */
function manyParse(desc){const t=' '+String(desc||'').toLowerCase()+' ';const R={gender:'mixed',ages:'mixed',cols:[],pers:[],names:[],what:''};
 const fem=/\b(women|woman|girls|ladies|females?|mothers|sisters|wives|maidens|queens|nuns|witches|daughters)\b/.test(t),mal=/\b(men|man|boys|guys|males?|fathers|brothers|husbands|lads|kings|monks|sons)\b/.test(t);if(fem&&!mal)R.gender='female';else if(mal&&!fem)R.gender='male';
 if(/\b(bab(y|ies)|infants?|newborns?)\b/.test(t))R.ages='baby';else if(/\b(child|children|kids?|toddlers?|orphans?|schoolchildren|pupils|little (boys|girls))\b/.test(t))R.ages='child';else if(/\b(teens?|teenagers?|youths?|adolescents?)\b/.test(t))R.ages='teen';else if(/\b(elders?|elderly|old (men|women|people|folks?|ladies|soldiers|sailors)|grandmothers?|grandfathers?|grandparents|grannies|pensioners|retired)\b/.test(t))R.ages='elder';else if(/\b(adults?|grown.?ups?)\b/.test(t))R.ages='adult';
 return R;}
const manyHex=c=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c.trim())?c.trim():null;
async function manyAsk(desc,n,R){if(!desc||!AI.fn)return true;
 const prompt=`A player of a 3D village life game (they are its god) asks for ${n} people at once and describes them like this: "${String(desc).slice(0,300)}".
Return ONLY a JSON object, no prose:
{"people": true when the words describe people or characters who can talk; false when they describe animals, things or buildings,
"gender": "mixed"|"female"|"male" (mixed unless the words say otherwise),
"ages": "mixed"|"adult"|"elder"|"teen"|"child"|"baby" (mixed unless the words say otherwise),
"outfit_colors": 3 to 6 "#hex" clothing colors that suit them, or [] for ordinary mixed clothes,
"personalities": 8 to 12 short and clearly different personalities that suit them, a few words each,
"names": up to 30 different first names that suit them, or [] for ordinary village names,
"what": two or three plain words for who they are, lower case and plural, e.g. "fishers", "old soldiers", "travelling players"}`;
 let r=null;try{const a=await AI.fn(prompt,aiNow(Object.assign(brain('create'),{cache:false})));r=parseJSON(a&&a.text);}catch(e){if(e&&e.code==='not_granted'){AI.fn=null;AI.state='denied';try{updNote();}catch(e2){}}}
 if(!r||typeof r!=='object')return true;if(r.people===false)return false;
 if(R.gender==='mixed'&&(r.gender==='female'||r.gender==='male'))R.gender=r.gender;if(R.ages==='mixed'&&['adult','elder','teen','child','baby'].includes(r.ages))R.ages=r.ages;
 if(Array.isArray(r.outfit_colors))R.cols=r.outfit_colors.map(manyHex).filter(Boolean).slice(0,6);
 if(Array.isArray(r.personalities))R.pers=r.personalities.filter(x=>typeof x==='string'&&x.trim()).map(x=>x.trim().slice(0,60)).slice(0,12);
 if(Array.isArray(r.names))R.names=[...new Set(r.names.filter(x=>typeof x==='string'&&/^[A-Za-z][A-Za-z'\-]{1,14}$/.test(x.trim())).map(x=>x.trim()))].slice(0,30);
 if(typeof r.what==='string'&&/^[a-z][a-z \-']{2,28}$/.test(r.what.trim()))R.what=r.what.trim();return true;}
/* is there room to stand here? */
function manyFree(x,z){try{if(Math.hypot(x,z)>WR-4)return false;if(plcWet(x,z,1.3))return false;if(bldAt(x,z,.3))return false;if(solShut(x,z,.4))return false;if(Math.hypot(x-OAK.x,z-OAK.z)<1.4)return false;return true;}catch(e){return Math.hypot(x,z)<WR-4;}}
/* places for n people around a spot: a loose round crowd, widest where there are most, with gaps wherever something stands */
function manySpots(cx,cz,n){const out=[],sp=n>200?1.15:n>40?1.2:1.3;const cr=Math.hypot(cx,cz);if(cr>WR-6){const k=(WR-6)/cr;cx*=k;cz*=k;}
 for(let k=0;out.length<n&&k<n*8+60;k++){const r=sp*Math.sqrt(k+.6),a=k*2.39996323+ (k%7)*.02;const x=cx+Math.sin(a)*r+(Math.random()-.5)*.35,z=cz+Math.cos(a)*r+(Math.random()-.5)*.35;if(manyFree(x,z))out.push([x,z]);}
 for(let t=0;out.length<n&&t<n*6;t++){const a=Math.random()*TAU,r=Math.sqrt(Math.random())*(vilR()-8);const x=Math.sin(a)*r,z=Math.cos(a)*r;if(manyFree(x,z))out.push([x,z]);}
 while(out.length<n){const a=Math.random()*TAU,r=6+Math.random()*10;out.push([Math.sin(a)*r,Math.cos(a)*r]);}return out;}
/* three shades of each colour, so a group belongs together without wearing a uniform */
const manyShade=(hex,r)=>{try{const k=Math.floor(r()*3);if(k===1)return hex;const c=new THREE.Color(hex),h={h:0,s:0,l:0};c.getHSL(h);c.setHSL(h.h,clamp(h.s*(k?1.08:.9),0,1),clamp(h.l*(k?1.2:.82),.08,.9));return '#'+c.getHexString();}catch(e){return hex;}};
async function manyCreate(desc,n,at){desc=String(desc||'').trim();if(MANY.run){toast('⏳ The others are still arriving');return null;}
 let pop=0;try{pop=pplAll().length;}catch(e){}n=Math.round(clamp(+n||0,2,1000));if(pop+n>MANY.max)n=MANY.max-pop;if(n<1){toast('The land cannot hold any more people');return null;}
 const run=MANY.run={n,made:0,t0:performance.now(),ids:[]};
 try{const R=manyParse(desc);if(desc&&AI.fn)toast('✨ Creating…');
  const okP=await manyAsk(desc,n,R);run.ask=Math.round(performance.now()-run.t0);if(!okP){MANY.run=null;toast('👥 Many at once is for people. Making one.');return createThing(desc,'visitor',at);}
  let cx,cz;if(at){cx=at.x;cz=at.z;marker(at);}else{cx=KS.pos.x+Math.sin(camYaw())*3;cz=KS.pos.z+Math.cos(camYaw())*3;}
  const spots=manySpots(cx,cz,n),U=manyUsed(),plain=pop+n<=140,pers=R.pers.length>=4?R.pers:MANY.pers,r=seeded(hashStr('many'+NOW()+n));
  try{sfx('magic');}catch(e){}
  let slice=performance.now();
  for(let i=0;i<n;i++){if(S.dead)break;
   const fem=R.gender==='female'?true:R.gender==='male'?false:r()<.5;let st=R.ages,age;
   if(st==='mixed'){const u=r();st=u<.07?'child':u<.11?'teen':'adult';}if(st==='elder'){st='adult';age=62+Math.floor(r()*24);}
   const spec={category:'person',name:manyName(fem,U,R.names,plain),gender:fem?'female':'male',age_stage:st,personality:pers[Math.floor(r()*pers.length)],relationship:'newcomer',movement:'walk'};
   if(age)spec.age=age;if(R.cols.length)spec.outfit_color=manyShade(R.cols[Math.floor(r()*R.cols.length)],r);if(desc)spec.desc=desc.slice(0,120);
   const [x,z]=spots[i];let o=null;try{o=await spawnObject(spec,new THREE.Vector3(x,0,z),{by:'visitor',silent:true,landed:true,yaw:r()*TAU});}catch(e){softErr('many',e);}
   if(o){run.made++;run.ids.push(o.id);if(i<36)try{poof(o.g.position.clone(),5,'#ffffff');}catch(e){}}
   if(performance.now()-slice>7){await new Promise(res=>setTimeout(res,24));slice=performance.now();}}
  const m=run.made,what=R.what||(R.ages==='child'?'children':R.ages==='baby'?'babies':R.ages==='teen'?'young people':R.ages==='elder'?'old people':R.gender==='female'?'women':R.gender==='male'?'men':'people');
  if(m>0){try{mem.stats.created=(mem.stats.created||0)+m;}catch(e){}
   try{addEvent('The visitor created '+m+' '+what+' at once, all newcomers who know nobody here yet'+(desc?' ("'+desc.slice(0,80)+'")':'')+'.');addNews('✨',m+' '+what+' came to be at once.');bookVerse(null,'The god spoke, and '+m+' '+what+' came to be.');addMajor(m+' '+what+' came into the village in one day.');}catch(e){softErr('many',e);}
   try{godShift(1.5,2);}catch(e){}try{if(KS.mode==='normal'&&!at){KS.sleeping=false;attend(4);}}catch(e){}try{wishDeed('person',{});}catch(e){}
   try{pplDirty();saveWorldSoon();saveSoon();}catch(e){}}
  MANY.last={n:m,ask:run.ask||0,ms:Math.round(performance.now()-run.t0)};MANY.run=null;return m;}
 catch(e){MANY.run=null;softErr('many',e);return null;}}
/* ---------- the row in the sheet ---------- */
function manyRow(){const sh=document.querySelector('#createSheet .sheet');if(!sh)return null;let r=sh.querySelector('#manyRow');if(r)return r;
 if(!document.getElementById('manyCss')){const s=document.createElement('style');s.id='manyCss';s.textContent='#manyRow{display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin-top:10px}#manyRow span{font:700 13px Nunito,system-ui;opacity:.75;margin-right:2px}#manyRow button{border:0;border-radius:999px;min-width:42px;height:34px;padding:0 10px;font:800 13px Nunito,system-ui;background:rgba(127,127,127,.14);color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}#manyRow button.on{background:var(--accent,#3f8f5a);color:#fff}#manyTip{display:none;margin-top:8px}#createSheet.many #manyTip{display:block}';document.head.appendChild(s);}
 r=document.createElement('div');r.id='manyRow';r.setAttribute('role','group');r.setAttribute('aria-label','How many people');r.innerHTML='<span>👥 How many</span>'+MANY.opts.map(k=>`<button data-many="${k}" aria-pressed="false">${k}</button>`).join('');
 const tip=document.createElement('div');tip.id='manyTip';tip.className='small';tip.textContent='Makes that many different people. Leave the words empty for ordinary villagers, or say who they are: fishers, old soldiers, children…';
 const tr=sh.querySelector('.tr');sh.insertBefore(r,tr);sh.insertBefore(tip,tr);return r;}
function manySet(n){MANY.n=MANY.opts.includes(+n)?+n:1;const r=manyRow();if(!r)return;for(const b of r.querySelectorAll('[data-many]')){const on=+b.dataset.many===MANY.n;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on?'true':'false');}
 const el=document.getElementById('createSheet'),go=document.getElementById('createGo'),inp=document.getElementById('createIn');if(el)el.classList.toggle('many',MANY.n>1);if(go)go.textContent=MANY.n>1?'Place them…':'Place it…';
 if(inp){if(inp.__ph==null)inp.__ph=inp.getAttribute('placeholder')||'';inp.setAttribute('placeholder',MANY.n>1?'Who are they? (empty: ordinary villagers)':inp.__ph);}}
(()=>{try{const el=document.getElementById('createSheet');if(!el)return;manySet(1);
  const open=document.getElementById('pCreate');if(open)open.addEventListener('click',()=>{try{MANY.next=null;manySet(1);}catch(e){}},true);
  // the sheet hears the tap before its buttons do: with more than one chosen it is this that answers
  el.addEventListener('click',e=>{try{const t=e.target;if(!t||!t.closest)return;const c=t.closest('[data-many]');if(c){e.stopPropagation();try{sfx('ui');}catch(e2){}manySet(+c.dataset.many);return;}
    if(MANY.n<2)return;const go=t.closest('#createGo'),now=t.closest('#createNow');if(!go&&!now)return;e.stopPropagation();e.preventDefault();
    const inp=document.getElementById('createIn'),v=(inp.value||'').trim(),n=MANY.n;closeSheets();inp.value='';manySet(1);
    if(MANY.run){toast('⏳ The others are still arriving');return;}
    if(now){manyCreate(v,n,null);return;}
    const key='\u2063many:'+n+':'+v;MANY.next={key,n,desc:v,t:NOW()};pendingCreate=key;setArmed('place');}catch(er){softErr('many',er);}},true);}catch(e){}})();
{const f=createThing;createThing=async function(desc,by,at){const m=MANY.next;if(m&&desc===m.key){MANY.next=null;if(NOW()-m.t<6e5)return manyCreate(m.desc,m.n,at);return null;}return f.apply(this,arguments);};}
