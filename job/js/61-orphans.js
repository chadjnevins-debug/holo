/* ================= 61: the orphanage =================
   A house for the children who have nobody. Any child, baby or teenager with no living parent here and no grown-up at home is given a bed
   in it (twelve beds, four cribs); when there are more than it can hold, the village thinks of building another. The beds that are left, but
   for two kept free, go to children without parents who only have a corner in the house of people they hardly know, the fullest houses first.
   Two house parents keep it:
   one of them, if they have no family of their own, sleeps there too. The children eat, play and hear a story there in the evening as any
   family does, go to school from there, and leave when they are grown. People with a kind heart look in with a basket, and now and then a
   couple with room at home takes one of them in for good. A child whose own grown relatives live here goes to them instead.
   Saved: spec.homeShared (the building, as in any house), spec.orT since when they live there, spec.adopt the two who took them in; mem.orph.t the last time that happened. ================= */
const OR={t:0,vT:0,aT:0,log:[],why:new Map()};
const OR_TIE=55,OR_FREE=2;   // a child this fond of somebody at home stays there; beds that are never given to lodgers
const OR_X=[-4.9,-3.87,-2.84,-1.81,-.78,.25],OR_Z=[-2.95,-.5],OR_CX=[2.55,3.4,4.25,5.05],OR_CLOTH=['#c9574a','#4f7fa8','#d9a13a','#5f8f58','#9a6aa8','#d07a4a'];
BK.orphan={n:'Orphanage',i:'🧸',w:11.2,d:8,h:3,need:44,hill:1,multi:1,col:'#f0c878',doorW:1.5,doorH:2.15,about:'Nobody small sleeps alone here. Twelve beds, a row of cribs, one very long table, and somebody who always leaves a lamp on.',
 make(k,B){const wall='#f3d391',trim='#fbf6ea',roof='#5c8a86',hw=B.hw,hd=B.hd,h=3,I={s:5,c:'in'},F={s:5,flat:1};
  bShell(k,B,wall,{door:'#c9574a',trim});bRoof(k,B,roof,1.7,{wall});bChimney(k,1.4,-1.7,h+.5,1.7,'#b0705a');
  twPorch(k,B,[-1.55,1.55],2.5,trim,{dep:1.35,w:3.9});k.gable(4.1,.8,1.4,0,2.66,hd+.68,roof,{s:4});bSign(k,B,'#c9574a',{w:1.7});
  k.box(.34,.34,.05,0,2.76,hd+1.39,'#ffd35a',F);for(const [x,y] of [[-.34,2.86],[.34,2.86],[0,3.16]])k.box(.14,.14,.05,x,y,hd+1.39,'#ffd35a',F);        // a sun, as a child would build one
  for(const x of [-4.2,-2.75,2.75,4.2])bWin(k,B,'f',x,1.15,.95,1.25,{box:1});for(const z of [-2.1,1.6]){bWin(k,B,'l',z,1.15,.95,1.2);bWin(k,B,'r',z,1.15,.95,1.2);}for(const x of [-4,-1.4,3.8])bWin(k,B,'b',x,1.3,.95,1.05);
  bLantern(k,-1.05,2.3,hd+.1);bLantern(k,1.05,2.3,hd+.1);
  // little hands dipped in paint, all along the front, as high as the owner could reach
  for(let i=0;i<14;i++){const x=(i<7?-1:1)*(2.15+(i%7)*.5),y=.34+((i*7)%5)*.085,c=OR_CLOTH[i%6];k.box(.13,.13,.02,x,y,hd+.09,c,F);k.box(.1,.06,.02,x,y+.14,hd+.09,c,F);}
  // a string of paper flags across the porch
  for(let i=0;i<9;i++)k.box(.2,.2,.02,-1.6+i*.4,2.12+Math.abs(i-4)*.035,hd+.86,OR_CLOTH[(i*5)%6],F);
  // the beds, each with its own blanket, and a box at the foot of every other one
  OR_Z.forEach((z,r)=>OR_X.forEach((x,i)=>bBed(k,x,z,OR_CLOTH[(i*2+r*3)%6],{w:.76,len:1.45})));
  bHearth(k,1.42,-hd+.42);
  bBed(k,4.55,-.45,'#7a8fa6',{w:1});k.box(.06,1.35,1.9,3.72,0,-.5,trim,I);k.box(.4,.5,.36,4.0,0,.75,BC.post,I);                       // the house parent's corner, behind a screen
  k.box(3.5,.07,.92,-3.05,.58,2.15,BC.plank,I);for(const x of [-4.5,-1.6])for(const z of [1.85,2.45])k.box(.1,.58,.1,x,0,z,BC.post,I);
  for(const z of [1.25,3.05])k.box(3.4,.32,.32,-3.05,0,z,BC.wood,I);for(let i=0;i<5;i++)k.cyl(.12,.1,.05,-4.4+i*.68,.65,i%2?1.98:2.34,trim,Object.assign({seg:8},I));
  bRug(k,2.95,2.35,2.9,2.2,'#4f7fa8');for(const [x,z,c] of [[1.95,1.6,0],[3.95,1.6,2],[1.95,3.1,3],[3.95,3.1,4]])k.cyl(.22,.24,.3,x,0,z,OR_CLOTH[c],Object.assign({seg:9},I));
  // the toys: a tower of blocks, a ball, a horse on rockers
  k.box(.2,.2,.2,2.8,.03,2.3,OR_CLOTH[0],I);k.box(.2,.2,.2,3.02,.03,2.38,OR_CLOTH[1],I);k.box(.19,.19,.19,2.9,.23,2.34,OR_CLOTH[2],I);k.box(.16,.16,.16,2.9,.42,2.34,OR_CLOTH[3],I);k.sph(.15,3.35,.17,2.75,OR_CLOTH[5],I);
  k.box(.22,.24,.62,4.95,.36,2.75,BC.wood,I);k.box(.16,.36,.18,4.95,.52,3.08,BC.wood,I);k.box(.15,.15,.28,4.95,.8,3.18,BC.wood,I);for(const x of [4.85,5.05]){k.box(.06,.06,.95,x,.03,2.78,BC.post,I);for(const z of [2.52,3.0])k.box(.06,.32,.06,x,.08,z,BC.post,I);}
  bShelf(k,hw-.32,1.55,1.1,1.5,Math.PI/2,OR_CLOTH);},
 spots:{bed:[...OR_Z.flatMap(z=>OR_X.map(x=>[x,+(z+.58).toFixed(2)])),[4.55,.3]],
  sit:[...[-4.35,-3.5,-2.65,-1.8].flatMap(x=>[[x,1.25,x,2.15],[x,3.05,x,2.15]]),[1.95,1.6,2.95,2.35],[3.95,1.6,2.95,2.35],[1.95,3.1,2.95,2.35],[3.95,3.1,2.95,2.35]],
  see:[[.2,1.3,-1.5,2.15],[.75,2.4,2.95,2.35],[.2,3.2,-1.8,2.6]],work:[[-.75,2.15,-3,2.15],[-2.3,-1.72,-2.3,-2.9],[3.3,-2.05,3.3,-3.2]]}};
try{ALV_CH.orphan=[[1.4,5.3,-1.7]];}catch(e){}
if(!BLD_KINDS.includes('orphan'))BLD_KINDS.splice(BLD_KINDS.indexOf('school')+1,0,'orphan');BLD_FOUND.orphan=['teacher','nurse','pastor','doctor','cook'];

/* ---------- who has nobody ---------- */
const orYoung=o=>isKid(o)||isBaby(o)||o.spec.age_stage==='teen';
const orBed=B=>B&&B.k==='orphan'&&B.stage>=5;
function orHouses(){return BLD.list.filter(orBed);}
function orIn(o){const h=o.spec.homeShared;if(typeof h!=='string'||h[0]!=='b')return null;const B=BLD.byId.get(+h.slice(1));return B&&B.k==='orphan'?B:null;}
/* everybody grown, by name and by family, looked up once for a whole round */
function orIndex(){const N=new Map(),F=new Map();for(const q of people()){const s=q.spec;if(!q.alive||s.visitor||s.incarnate||!tdGrown(q))continue;if(s.name&&!N.has(s.name))N.set(s.name,q);if(s.fam){const L=F.get(s.fam);if(L)L.push(q);else F.set(s.fam,[q]);}}return {N,F};}
/* a parent, or a grown one of the same family, who lives here. true: the child is spoken for in some other way */
function orKin(o,X){const s=o.spec;if(!(Array.isArray(s.adopt))&&/^(son|daughter|child)$/i.test(s.relationship||''))return true;for(const n of famParents(o)){const q=X.N.get(n);if(q)return q;}
 if(s.mom&&X.N.get(s.mom))return X.N.get(s.mom);const L=s.fam&&X.F.get(s.fam);return L&&L.length?L.find(q=>q.spec.partner)||L[0]:null;}
function orKeeper(o){try{return rtnOf(o).some(q=>q!==o&&q.alive&&tdGrown(q));}catch(e){return true;}}
function orFree(o){return !!(o&&o.alive&&o.person&&!o.held&&!o.air&&!o.carried&&!o.__ev&&!o.__pair&&!o.__story&&!(o.dying>0)&&!o.hostile);}
/* how close a child has grown to the people it lives with, though they are no kin of its own */
function orTie(o){const b=o.spec.bonds||{};let m=0;for(const q of rtnOf(o))if(q!==o&&tdGrown(q))m=Math.max(m,b[q.spec.name]||0);return m;}
/* a child with nobody: 1. One without parents who only has a corner with people it hardly knows: 2. A child whose people live here, but elsewhere: those people. Otherwise 0 */
function orState(o,X){const s=o.spec;if(!o.alive||!orYoung(o)||s.visitor||s.incarnate||s.storyTag||o.hostile||lwIn(o)||o===KS.obj||(s.homePin>NOW()-864e5)||NOW()-(s.created||0)<18e4)return 0;
 const k=orKin(o,X);if(k===true)return 0;
 if(orKeeper(o)||(typeof s.homeShared==='string'&&X.N.get(s.homeShared))){if(k||!isKid(o)||isBaby(o)||orIn(o)||typeof s.homeShared==='string'&&s.homeShared[0]==='o'&&/^o\d+$/.test(s.homeShared))return 0;return orTie(o)<OR_TIE?2:0;}
 return k||(isBaby(o)&&!orIn(o)&&s.homeShared?0:1);}
function orList(X,w){X=X||orIndex();return people().filter(o=>orYoung(o)&&!orIn(o)&&orState(o,X)===(w||1));}
Object.assign(BK.orphan,{want:c=>{try{const n=orList().length,has=(c.has.orphan||0),act=(c.act.orphan||0);if(act)return 0;if(!has)return n>=2?2.3+Math.min(2.2,n*.22):0;let free=0;for(const B of orHouses())free+=orRoom(B);return n-free>=4?2:0;}catch(e){return 0;}}});

/* ---------- a bed for them ---------- */
function orSmall(B){return bldResidents(B).filter(o=>orYoung(o));}
function orRoom(B){return Math.max(0,12-orSmall(B).filter(o=>!isBaby(o)).length);}
function orPut(o,B,w){const s=o.spec;s.home={x:+w.x.toFixed(2),z:+w.z.toFixed(2)};s.homeShared='b'+B.id;s.homeV=2;o.__sy=0;o.__hrT=0;try{dropHome(o.id);}catch(e){}}
function orSettle(B,L){const beds=B.K.spots.bed.slice(0,12).map(b=>bldWorld(B,b[0],b[1])),R=bldResidents(B),used=p=>R.some(q=>q.spec.home&&Math.hypot(q.spec.home.x-p.x,q.spec.home.z-p.z)<.3),got=[];
 for(const o of L){if(o.spec.homeShared==='b'+B.id)continue;if(isBaby(o)){const i=R.filter(isBaby).length;if(i>=OR_CX.length)continue;orPut(o,B,bldWorld(B,OR_CX[i],-2.15));}
  else{const w=beds.find(p=>!used(p));if(!w)break;orPut(o,B,w);}o.spec.orT=NOW();R.push(o);got.push(o);}
 if(got.length){RTN.hT=0;RTN.kT=0;COL.t=-1;try{if(!MX.dirty)MX.dirty=NOW();}catch(e){}saveSoon();}return got;}
/* out of the house: a home is found for them as for anybody */
function orOut(o){homeLeave(o);void(o.spec.orT=undefined);o.__sy=0;RTN.hT=0;}
/* to their own people: into the tent or cabin with them, or into their house if there is room */
function orReunite(o,k){if(!k||!k.spec||!k.spec.home||isBaby(o))return false;const H=tdHouse(k);if(H){if(H.k!=='home'||H.stage<5||bldResidents(H).length>=6)return false;return tdInto(H,[o])>0;}
 if(!homePlain(k)||rtnOf(k).length>=6)return false;homeJoin(o,k);RTN.hT=0;return true;}

/* ---------- the house parents ---------- */
{const q=['🧺','House parent','looks after the children at the orphanage','looking after the children',4.8,10],r='carer';PS_NEW[r]=q;ROLE_NAME[r]=[q[0],q[1]];NR_INFO[r]=[q[0],q[2]];ROLE_LABEL[r]=q[3];ROLE_ICON[r]=q[0];try{CLS_WAGE[r]=q[4];CLS_JOB[r]=q[5];}catch(e){}
 PS_POST.orphan=[['carer',2]];PS_KINDS.carer=['orphan'];PS_FIT.carer=t=>t.kind*1.7-t.temper*.7+t.work*.3;
 PS_JOB.carer={go:'going to the orphanage',home:'mending small socks at home',stops(B,o){const In=people().filter(q=>q!==o&&orYoung(q)&&bldInside(B,q.g.position.x,q.g.position.z,1)),kids=In.some(q=>!isBaby(q)),tiny=In.some(isBaby),
   P=psMix([[[-.75,2.15,-3,2.15],kids?'ladling out soup':'scrubbing the long table'],[[-2.3,-1.72,-2.3,-2.9],pick(['making twelve small beds','shaking out the blankets','looking for a lost shoe under the beds'])],[[3.3,-2.05,3.3,-3.2],tiny?'rocking a crib':'folding small blankets'],[[2.95,1.35,2.95,2.35],kids?'building a tower for somebody to knock down':'picking up the toys']]).slice(0,3),
   S=P.map(q=>psStop(B,q[0],q[1],{dur:[10,16]})),w=psOut(B,2.4,.95,o);if(w&&Math.random()<.45){const f=bldWorld(B,2.4,B.hd+4);S[2]={x:w.x,z:w.z,fx:f.x,fz:f.z,lab:kids?'watching the children play':'hanging out twelve small shirts',anim:kids?'fold':'interact',dur:[9,14]};}return S;}};
 NR.carer=psNR('carer');psWrap('carer');
 try{JB_MIND.carer=['Twelve beds, and by midnight four of them are empty and mine is full.','They ask me for a story about somebody who was found. Every night.','I know every one of them by the sound of their feet.'];JB_DAY.carer='looks after the children at the orphanage';}catch(e){}}
/* one of them sleeps in the house: somebody with no family of their own to go home to */
function orLive(B){const R=bldResidents(B),me=R.find(o=>tdGrown(o)&&!o.spec.orT);if(me){if(me.spec.role!=='carer'||me.spec.wb!==B.id||me.spec.partner){if(orFree(me)){orOut(me);OR.log.push('carer out');}}return;}
 const o=people().find(q=>q.alive&&q.spec.role==='carer'&&q.spec.wb===B.id&&!q.spec.partner&&!q.spec.due&&!(q.spec.homePin>NOW()-864e5)&&orFree(q)&&rtnFam(q).length===0);if(!o)return;const b=B.K.spots.bed[12];orPut(o,B,bldWorld(B,b[0],b[1]));RTN.hT=0;COL.t=-1;OR.log.push('carer in');saveSoon();}

/* ---------- taken in ---------- */
{const f=famParents;famParents=function(o){const s=o&&(o.spec||o),a=s&&s.adopt;return Array.isArray(a)&&a.length===2?a.slice():f.apply(this,arguments);};}
function orMem(){return mem.orph=mem.orph&&typeof mem.orph==='object'?mem.orph:{};}
/* a couple with a home of their own, room in it, and warm enough hearts */
function orCouple(){const P=people(),N=new Map();for(const o of P)if(!N.has(o.spec.name))N.set(o.spec.name,o);const wife=rtnSpouse(),L=[];
 for(const a of P){const s=a.spec;if(!s.partner||!tdGrown(a)||!s.home||s.due||a===wife||isElder(a)||!orFree(a)||s.visitor||s.incarnate||lwIn(a)||orIn(a))continue;const b=N.get(s.partner);if(!b||b===a||b.id<a.id||b.spec.partner!==s.name||!tdGrown(b)||b.spec.due||b===wife||isElder(b)||!orFree(b)||lwIn(b)||rtnKey(a)!==rtnKey(b))continue;
  const H=tdHouse(a);if(H?H.k!=='home':!homePlain(a))continue;try{if(H&&pxKept(H.id))continue;}catch(e){}const n=rtnOf(a).length;if(n>4)continue;let k=0;try{k=(vtr(a).kind||0)+(vtr(b).kind||0);}catch(e){}if(k<-.1)continue;L.push([a,b,k+(n<=2?1:0)+Math.random()]);}
 return L.sort((x,y)=>y[2]-x[2])[0]||null;}
function orAdopt(o,a,b){const s=o.spec,was=orIn(o);if(!was)return false;const r=s.relationship||'';s.adopt=[a.spec.name,b.spec.name];if(/^(newcomer|stranger|)$/i.test(r))s.relationship=a.spec.name+' and '+b.spec.name+'\'s '+(isBaby(o)?'baby':s.gender==='female'?'daughter':'son');
 orOut(o);const H=tdHouse(a);if(!isBaby(o)){if(H)tdInto(H,[o]);else homeJoin(o,a);}
 for(const q of [a,b])try{bondAdd(o,q,45);bondAdd(q,o,45);}catch(e){}orMem().t=NOW();OR.log.push('adopted');
 try{drama(a.spec.name+' and '+b.spec.name+' have taken '+(s.name||'a child')+' home from the orphanage, for good.',false,'🧸');}catch(e){}
 try{evSay(a,pick(['Come on. We are going home.','There is a bed with your name on it.']),3);}catch(e){}saveSoon();return true;}
function orAdoptTick(){if(RT<OR.aT)return;OR.aT=RT+150;const m=orMem(),now=NOW();if(!m.t){m.t=now;return;}if(now-m.t<36*36e5||Math.random()<.5)return;const h=routine().hr;if(h<9||h>18)return;
 const L=orHouses().flatMap(orSmall).filter(o=>orFree(o)&&now-(o.spec.orT||now)>20*36e5&&o.spec.age_stage!=='teen');if(!L.length)return;const c=orCouple();if(c)orAdopt(pick(L),c[0],c[1]);}

/* ---------- a basket for the children ---------- */
BGO.orbread={k:'orphan',sp:'see',go:'taking a basket to the orphanage',lab:'handing out buns at the orphanage',anim:'interact',dur:[14,24]};BGO.ortale={k:'orphan',sp:'see',go:'going to see the children at the orphanage',lab:'telling the children a story',anim:'talk',dur:[20,32]};try{PLC_BWHY.orbread='somebody has to think of them';PLC_BWHY.ortale='a promise is a promise';}catch(e){}
{const f=bldUseDone;bldUseDone=function(o,l,B){const r=f.apply(this,arguments);try{if(l&&B&&/^or(bread|tale)$/.test(l.why)){const n=npcNeeds(o);n.social=Math.min(100,n.social+18);for(const k of orSmall(B))if(!isBaby(k)&&bldInside(B,k.g.position.x,k.g.position.z,1)){bondAdd(k,o,3);bondAdd(o,k,2);const m=npcNeeds(k);m.social=Math.min(100,m.social+10);if(l.why==='orbread')m.food=Math.min(100,m.food+18);}
   if(Math.random()<.4)evSay(o,pick(l.why==='orbread'?['One each. One EACH.','I counted twelve. There are suddenly fourteen of you.']:['And that is how it ended. No, there is not another one.','I will be back. I promised, so I have to.']),2.8);}}catch(e){softErr('orphans',e);}return r;};}
function orVisit(){if(RT<OR.vT)return;OR.vT=RT+Rn(90,170);const L=orHouses();if(!L.length)return;const R=routine();if(R.ph==='night'||R.hr<R.wake+1.5||R.hr>19||(W.rain||0)>.5||(W.snow||0)>.6)return;const B=pick(L);if(!orSmall(B).some(k=>bldInside(B,k.g.position.x,k.g.position.z,1.5)))return;
 const P=people();let b=null,bs=1e9;for(let i=0;i<120;i++){const o=P[Math.floor(Math.random()*P.length)];if(!o||!tdGrown(o)||o.spec.role==='carer'||!psMayCome(o,B,true))continue;let k=0;try{k=vtr(o).kind||0;}catch(e){}if(k<.1)continue;const p=o.g.position,d=Math.hypot(B.x-p.x,B.z-p.z);if(d<110&&d<bs){bs=d;b=o;}}
 if(b){b.__psc=T+320;twSend(b,B,Math.random()<.5?'orbread':'ortale',Rn(.3,1.2));}}

/* ---------- now and then: who comes in, who goes ---------- */
function orTick(){if(RT<OR.t)return;OR.t=RT+9;if(!running||S.dead||!BLD.ready)return;try{if(!WORLDOK.ready||WORLDOK.loading)return;}catch(e){}const H=orHouses();if(!H.length)return;const X=orIndex();
 for(const B of H){for(const o of bldResidents(B)){if(!o.spec.orT)continue;if(!orFree(o))continue;
   if(!orYoung(o)){orOut(o);OR.log.push('grown');continue;}const k=orKin(o,X);if(k){orOut(o);if(k!==true)orReunite(o,k);OR.log.push('kin');}}orLive(B);}
 const L=[],L2=[];for(const o of people()){if(!orYoung(o)||orIn(o)||!orFree(o))continue;const k=orState(o,X);if(!k)continue;if(k===1)L.push(o);else if(k===2)L2.push(o);else if((OR.why.get(o.id)||-1e9)<RT-300){OR.why.set(o.id,RT);if(orReunite(o,k))OR.log.push('home');}}
 if(L.length)for(const B of H){const got=orSettle(B,L.filter(o=>!orIn(o)));if(!got.length)continue;OR.log.push('in '+got.length);const m=orMem(),n=got.length,nm=got[0].spec.name||'A child';
   try{drama(n>1?plNumW(n)+' children who had nobody have a bed at the orphanage now.':nm+' has a bed at the orphanage now, and somebody to say good night.',!m.v,'🧸');}catch(e){}m.v=1;}
 // the beds that are left: a few at a time, from the fullest houses first
 if(L2.length&&routine().ph!=='night'){const n=new Map();for(const o of L2)n.set(o,rtnOf(o).length*10-orTie(o)*.1);L2.sort((a,b)=>n.get(b)-n.get(a));for(const B of H){const r=orRoom(B)-OR_FREE;if(r<1)continue;const got=orSettle(B,L2.filter(o=>!orIn(o)).slice(0,Math.min(3,r)));if(got.length){OR.log.push('lodger '+got.length);break;}}}
 orAdoptTick();orVisit();if(OR.log.length>60)OR.log.splice(0,30);}
function plNumW(n){return ['No','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve'][n]||String(n);}
{const f=vlLifeTick;vlLifeTick=function(dt){f.apply(this,arguments);try{orTick();}catch(e){softErr('orphans',e);}};}
/* the house is gone: every one of them is found another place, rather than all in one tent with whoever kept it */
{const f=bldEvict;bldEvict=function(B){if(B&&B.k==='orphan'){for(const o of bldResidents(B))orOut(o);try{HF.t=RT+.6;}catch(e){}return;}return f.apply(this,arguments);};}
/* a baby of the house has one of the cribs along the back wall */
{const f=cribPlan;cribPlan=function(b,P,cnt){try{const B=orIn(b);if(orBed(B)){const i=cnt.get(B)||0;cnt.set(B,i+1);const j=i%OR_CX.length;return {c:bldWorld(B,OR_CX[j],-3.2),d:bldWorld(B,OR_CX[j],-2.2),rot:Math.atan2(B.sin,B.cos),hood:0,key:'b'+B.id+':'+i};}}catch(e){softErr('orphans',e);}return f.apply(this,arguments);};}
/* a meal at home is at the long table, not in bed */
{const f=npcDoor;npcDoor=function(o){try{const l=o&&o.life,B=l&&l.act==='eathome'&&orIn(o);if(orBed(B)){const L=B.K.spots.sit,q=L[(o.id>>>0)%8];return bldWorld(B,q[0],q[1]+(q[1]>2?.35:-.35));}}catch(e){}return f.apply(this,arguments);};}
/* what the card says */
{const f=bldInfo;bldInfo=function(B){const I=f.apply(this,arguments);try{if(orBed(B)&&I&&Array.isArray(I.l)){const L=orSmall(B).map(o=>o.spec.name||'a child');I.l.splice(1,0,L.length?plNumW(L.length)+(L.length>1?' children live':' child lives')+' here: '+L.join(', ')+'.':'No child needs a bed here just now. The lamp is on all the same.');}}catch(e){softErr('orphans',e);}return I;};}
/* what they know about it themselves, when they are spoken to */
{const f=villageKnow;villageKnow=function(o){let r=f.apply(this,arguments);try{const s=o.spec,B=orIn(o),names=L=>L.map(q=>q.spec.name).filter(Boolean),A=[];if(B&&s.orT&&orBed(B)){const c=names(people().filter(q=>q.spec.role==='carer'&&q.spec.wb===B.id));A.push('You have no parents here. You sleep at the orphanage'+(c.length?', where '+c.join(' and ')+(c.length>1?' look':' looks')+' after you':'')+'. Some days you hope that somebody will take you home for good.');}
   else if(Array.isArray(s.adopt)&&s.adopt.length===2)A.push('You came from the orphanage: '+s.adopt.join(' and ')+' took you in, and are your parents now.');
   if(s.role==='carer'){const W=BLD.byId.get(s.wb),L=W&&W.k==='orphan'?names(orSmall(W)):[];if(L.length)A.push('You look after the children at the orphanage: '+L.slice(0,12).join(', ')+'.');}
   else{const K=orFound(s.name);if(K.length)A.push('You took '+K.join(' and ')+' in from the orphanage.');}
   if(A.length&&typeof r==='string')r+='\n- '+A.join('\n- ');}catch(e){softErr('orphans know',e);}return r;};}
function orFound(n){return n?people().filter(q=>Array.isArray(q.spec.adopt)&&q.spec.adopt.includes(n)).map(q=>q.spec.name).filter(Boolean):[];}
setTimeout(()=>{try{Object.assign(window.__JOB,{OR,orTick,orList,orIn,orHouses,orSettle,orCouple,orAdopt,orIndex,orState,orKin});}catch(e){}},0);
