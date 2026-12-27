/* ================= 48: carrying a child =================
   A baby used to arrive a day or two after a couple decided on one, and always at home. Now a woman carries her child for about nine of the village's
   months (fifteen real days). It shows on her, her page says how far along she is, she goes for check-ups, slows down toward the end, and when her time
   comes she goes to the hospital: a bed, the midwife (or a nurse, or the doctor) on one side and her partner on the other. Afterwards she rests there
   with the baby and then carries it home in her arms. No hospital, or none near enough, or no free bed: at home, as before.
   A village past the old limit of 250 has children again too, a few at a time, never more than its deaths make room for. */
const BN={t:0,bt:0,hold:0,end:0,geo:null,bel:new Set(),car:new Set(),beds:new Map(),term:15*864e5,far:330,tone:1,v:null};
FAM57.carry=[14,16];
function bnMem(){return mem.bn=mem.bn&&typeof mem.bn==='object'?mem.bn:{};}
function bnFrac(s){if(!s||!s.due)return 0;return clamp(1-(s.due-NOW())/BN.term,0,1);}          // how far along, 0 to 1
function bnMonth(s){return Math.min(9,1+Math.floor(bnFrac(s)*9));}
function bnCount(){let n=0;for(const o of people())if(o.spec.due)n++;return n;}
function bnLimit(n){return n<250?Math.max(2,Math.ceil(n/15)):Math.min(9,Math.ceil(n/60));}     // how many may be expecting at once
{const f=f57Cap;f57Cap=function(){const n=people().length;if(bnCount()>=bnLimit(n))return 0;const c=f.apply(this,arguments);if(c>0||FAM57.fps<17||n<250)return c;return .6;};}
{const f=f57Decide;f57Decide=function(o,q){const r=f.apply(this,arguments);try{if(o.spec.due&&q)o.spec.dueBy=q.spec.name;}catch(e){}return r;};}
function bnOff(o){BN.beds.delete(o);if(o)o.__evSeat=0;}                                  // off the hospital bed: the bed is free, and she is no longer held up at its height
function bnHospAny(){try{for(const B of BLD.list)if(B.k==='hosp'&&B.stage>=5)return true;}catch(e){}return false;}
/* away when her time came, and not long ago: she waits for you, so that it happens where you can see it */
{const f=f57AwayDue;f57AwayDue=function(o,q){try{const s=o.spec;if(s.due&&NOW()>=s.due&&NOW()-s.due<20*36e5&&bnHospAny())return false;}catch(e){}
  const r=f.apply(this,arguments);try{const s=o.spec;if(s.due&&!s.dueBy&&q)s.dueBy=q.spec.name;if(!s.due)delete s.dueBy;}catch(e){}return r;};}

/* ---------- it shows ---------- */
function bnSkin(o){const m=o.model,L=m&&m.userData&&m.userData.look;return L&&L.ms&&L.ms[0]&&L.ms[0].skeleton?L:null;}
function bnBellyMake(L){const sk=L.ms[0].skeleton,ix=n=>sk.bones.findIndex(b=>b&&b.name===n),iS=ix('spine_01'),iH=ix('Head'),iL=ix('upperarm_l'),iR=ix('upperarm_r');if(iS<0||iH<0||iL<0||iR<0)return null;
 const at=i=>new THREE.Vector3().setFromMatrixPosition(new THREE.Matrix4().copy(sk.boneInverses[i]).invert());          // where the bone is when she stands straight
 const pS=at(iS),up=at(iH).sub(pS),len=up.length();if(!(len>1e-6))return null;up.normalize();const left=at(iL).sub(at(iR)).normalize(),fwd=new THREE.Vector3().crossVectors(left,up).normalize();left.crossVectors(up,fwd).normalize();
 const m=new THREE.Mesh(BN.geo||(BN.geo=new THREE.SphereGeometry(1,12,9)),new THREE.MeshStandardMaterial({roughness:.92,metalness:0}));m.name='belly';m.castShadow=false;m.receiveShadow=true;m.matrixAutoUpdate=false;
 m.userData.bn={pS,up,fwd,left,len,inv:sk.boneInverses[iS],f:-1,c:-1};sk.bones[iS].add(m);return m;}
function bnBellyFit(m,f,L){const u=m.userData.bn,k=clamp((f-.16)/.84,0,1),e=k*k*(3-2*k);
 if(Math.abs(f-u.f)>.003){u.f=f;const r=u.len*(.2+.12*e),c=u.len*(.0+.2*e),h=u.len*(.07-.03*e),p=u.pS.clone().addScaledVector(u.fwd,c).addScaledVector(u.up,h);
  const M=new THREE.Matrix4().makeBasis(u.left.clone().multiplyScalar(r*.95),u.up.clone().multiplyScalar(r*1.04),u.fwd.clone().multiplyScalar(r)).setPosition(p);m.matrix.multiplyMatrices(u.inv,M);m.matrixWorldNeedsUpdate=true;m.visible=e>.01;}
 try{const cl=L.ms[3],P=cl&&cl.material&&cl.material.userData.pal,i=/trousers|work|tunic/.test(L.cut||'')?2:9,c=P&&P[i];if(c){m.material.color.copy(c).multiplyScalar(BN.tone);m.material.userData.stStyle=typeof STYLE==='undefined'?'':STYLE;}}catch(e){}}
function bnBellies(){const seen=new Set();for(const o of people()){const s=o.spec;if(!s.due||s.gender!=='female'||!o.model)continue;const L=bnSkin(o);if(!L)continue;let b=o.model.userData.bnB;
  if(!b||!b.parent){b=bnBellyMake(L);if(!b)continue;o.model.userData.bnB=b;}seen.add(b);BN.bel.add(b);bnBellyFit(b,bnFrac(s),L);}
 for(const b of BN.bel)if(!seen.has(b)){if(b.parent)b.parent.remove(b);try{b.material.dispose();}catch(e){}BN.bel.delete(b);}}
/* her page: which month */
{const f=tiesOf;tiesOf=function(o){const out=f.apply(this,arguments);try{const s=o&&o.spec;if(s&&s.due&&Array.isArray(out)){const i=out.findIndex(t=>typeof t==='string'&&t.indexOf('Expecting a baby')>=0),d=(s.due-NOW())/864e5,
    t='🤰 Expecting a baby: month '+bnMonth(s)+' of 9'+(d>1.5?' (about '+Math.round(d)+' days to go)':d>.3?' (about a day to go)':' (any hour now)');if(i>=0)out[i]=t;else out.unshift(t);}}catch(e){}return out;};}
/* the last three months she does not run, and the last month she stays off work */
{const f=npcGo;npcGo=function(o,x,z,run){try{if(run&&o&&o.spec&&o.spec.due&&!(o.life&&o.life.act==='birth')&&bnFrac(o.spec)>.66)run=false;}catch(e){}return f.call(this,o,x,z,run);};}
{const f=npcPlan;npcPlan=function(o){const a=f.apply(this,arguments);try{if(a==='work'&&o.spec.due&&bnFrac(o.spec)>.89){o._why=null;return Math.random()<.55?'home':'rest';}}catch(e){}return a;};}

/* ---------- check-ups ---------- */
BGO.checkup={k:'hosp',sp:'bed',go:'going to the hospital for her check-up',lab:'having her check-up',anim:'lie',seat:.4,dur:[24,38]};try{PLC_BWHY.checkup='the midwife likes to see her every few weeks';}catch(e){}
{const f=bldUseDone;bldUseDone=function(o,l,B){const why=l&&l.why,r=f.apply(this,arguments);try{if(why==='checkup'){const n=npcNeeds(o);n.rest=Math.min(100,n.rest+12);
   if(Math.random()<.4)evSay(o,pick(['A strong heartbeat, she says.','All is well, she says.','Not long now.','It kicks like a mule, and she says that is good.']),2.6);}}catch(e){}return r;};}

/* ---------- her time: the hospital ---------- */
function bnHosp(o,far){const p=o.g.position;let best=null,bd=far||BN.far;for(const B of BLD.list){if(B.k!=='hosp'||B.stage<5||!B.K||!B.K.spots||!B.K.spots.bed)continue;const d=Math.hypot(B.x-p.x,B.z-p.z);if(d<bd){bd=d;best=B;}}return best;}
function bnBed(B,o){const L=B.K.spots.bed,order=L.map((s,i)=>i).sort(()=>Math.random()-.5);for(const i of order)if(bldSpotFree(B,'bed'+i,o))return i;return -1;}
function bnPlace(o){try{const H=bnHosp(o);if(!H)return null;const i=bnBed(H,o);return i<0?null:{H,i};}catch(e){return null;}}
function bnAbed(o){try{return o.g.visible===false&&OWNS.inside.has(o.id)&&o.life.act==='sleep';}catch(e){return false;}}        // asleep inside her own house: out of sight, but she can be woken
function bnUp(o){try{if(OWNS.inside.has(o.id)){OWNS.inside.delete(o.id);o.g.visible=true;}}catch(e){}}
function bnFit(o){const l=o&&o.life;return !!(l&&o.alive&&!o.held&&!o.air&&!o.carried&&!o.__ev&&!o.__pair&&!o.__story&&!o.talking&&!o.__sea&&!o.__wet&&!(o.dying>0)&&!(o.downT>0)&&(o.g.visible!==false||bnAbed(o))&&!o.__bn);}
/* a bed she is in is taken, whatever she is doing in it */
{const f=bldSpotFree;bldSpotFree=function(B,key,o){if(BN.beds.size)for(const [m,R] of BN.beds)if(R.H===B&&R.key===key&&m!==o&&m.alive)return false;return f.apply(this,arguments);};}
function bnHelper(o,q,H){let best=null,bs=1e9;for(const x of people()){if(x===o||x===q)continue;const r=x.spec.role,k=r==='midwife'?0:r==='nurse'?1:r==='doctor'?2:-1;
  if(k<0||!x.life||x.held||x.air||x.carried||x.__ev||x.__pair||x.__story||x.talking||x.__sea||x.__wet||(x.g.visible===false&&!bnAbed(x))||x.spec.visitor||x.life.act==='birthwait'||x.life.act==='birth'||x.downT>0)continue;
  const d=Math.hypot(x.g.position.x-H.x,x.g.position.z-H.z);if(d>420)continue;const sc=k*150+d+(x.life.act==='sleep'?120:0);if(sc<bs){bs=sc;best=x;}}return best;}
{const f=f57Labour;f57Labour=function(o,q){if(FAM57.busy)return false;const P=bnFit(o)?bnPlace(o):null;if(!P)return f.apply(this,arguments);
  const H=P.H,sp=H.K.spots.bed[P.i],w=bldWorld(H,sp[0],sp[1]),mid=bldWorld(H,sp[0],sp[1]-.8),l=o.life,p=o.g.position,key='bed'+P.i;
  const go=(x,tx,tz,lab)=>{bnUp(x);try{npcLeave(x);}catch(e){}if(x.seated)x.seated=false;x.lpose=null;x.lifeAnim=null;x.lifeOnce=false;const xl=x.life,c=x.g.position;vSetGo(x,tx,tz,lab,true);xl.until=T+45+Math.hypot(tx-c.x,tz-c.z)/Math.max(.5,strollV(x))*1.3;};
  l.act='birth';l.stage='go';l.with=q||null;l.sub=null;l.haul=null;go(o,w.x,w.z,'hurrying to the hospital: the baby is coming');
  const help=[],send=(x,lx,lab)=>{const s=bldWorld(H,sp[0]+lx,sp[1]+.9),xl=x.life;xl.act='birthwait';xl.stage='go';xl.with=o;xl.sub=null;xl.haul=null;go(x,s.x,s.z,lab);x.__f57p=1e12;help.push(x);};
  if(q&&q.alive&&q.life&&!q.held&&!q.air&&!q.carried&&!q.__ev&&!q.__pair&&!q.__story&&!(q.dying>0)&&!(q.downT>0)&&(q.g.visible!==false||bnAbed(q)))send(q,.75,'going to the hospital with '+o.spec.name);
  const mw=bnHelper(o,q,H);if(mw)send(mw,-.75,(mw.life.act==='sleep'?'woken for a birth: ':'')+'hurrying to '+o.spec.name+'\'s bedside');
  FAM57.busy={o,q,help,t0:T+Math.max(0,l.until-T-200),t1:0,d:mid,H,key,sp,cry:1e12,mw};BN.beds.set(o,{H,key});if(here())try{note('🍼 '+o.spec.name+'\'s baby is coming!');}catch(e){}return true;};}
function bnOnBed(o,B){const H=B.H,sp=B.sp,w=bldWorld(H,sp[0],sp[1]),f=bldWorld(H,sp[0],sp[1]+1),p=o.g.position,l=o.life,d=Math.hypot(p.x-w.x,p.z-w.z);
 if(d>1.7){B.tr=(B.tr||0)+1;if(B.tr<3&&(homeSeen(p.x,p.z)||homeSeen(w.x,w.z))){l.stage='go';vSetGo(o,w.x,w.z,l.label,true);return;}}         // stopped short of the bed: on she goes
 p.x=w.x;p.z=w.z;o.target=null;o.g.rotation.y=Math.atan2(f.x-p.x,f.z-p.z);o._yawT=null;o.lifeAnim='lie';o.lifeOnce=true;o.seated=true;o.__sy=.4;o.__evSeat=1;l.stage='do';l.label='having her baby';B.t0=T;B.t1=T+Rn(38,52);l.until=B.t1+60;}
{const f=npcArrive;npcArrive=function(o){const l=o&&o.life,B=FAM57.busy;
  if(l&&l.act==='birth'&&B&&B.o===o&&B.H){try{bnOnBed(o,B);}catch(e){softErr('born',e);l.until=T+4;}return;}
  if(l&&l.act==='bnhome'){try{bnHomeEnd(o);}catch(e){softErr('born',e);l.stage='idle';l.act=null;}return;}
  return f.apply(this,arguments);};}
{const f=f57EndLabour;f57EndLabour=function(born){const B=FAM57.busy;if(!B)return;BN.end++;try{f.apply(this,arguments);}finally{BN.end--;}BN.hold=RT+70;if(!B.H)return;const o=B.o,H=B.H;for(const x of B.help)x.__f57p=0;
  try{const l=o.life,on=o.alive&&l&&l.act==='rest'&&l.stage==='do'&&bldInside(H,o.g.position.x,o.g.position.z,.3);
   if(born&&on){o.lifeAnim='lie';o.lifeOnce=true;o.seated=true;o.__sy=.4;o.__evSeat=1;l.label='resting with the baby';l.until=T+9999;o.__bn={st:'rest',H,key:B.key,sp:B.sp,q:B.q,baby:null,t1:T+Rn(46,70)};BN.car.add(o);
    for(const x of B.help){const xl=x.life;if(!x.alive||!xl||x.held||x.air||Math.hypot(x.g.position.x-B.d.x,x.g.position.z-B.d.z)>3)continue;lpSet(x,x===B.q?'cheer':'clap');x.__lpEnd=T+3.2;
     if(x===B.q){xl.act='birthwait';xl.stage='do';xl.with=o;xl.label='at the bedside, looking at the baby';xl.until=T+150;xl.wait=0;evFace(x,B.d.x,B.d.z);vAnim(x,'fold','idle');}
     else if(here()&&Math.random()<.7)evSay(x,pick(['There now. A fine loud one.','Ten fingers, ten toes.','Well done. Well done, both of you.','Lungs like a bellows, this one.']),2.8);}
    if(here())try{hearts(5,new THREE.Vector3(B.d.x,gY(B.d.x,B.d.z)+1.3,B.d.z));}catch(e){}}
   else{bnOff(o);if(o.alive&&l&&l.act==='rest'){try{npcLeave(o);}catch(e){}o.seated=false;l.stage='idle';l.act=null;l.wait=T+Rn(2,5);}}}catch(e){softErr('born',e);bnOff(o);}};}
/* the baby itself. One the old way would have put straight into the house goes by the hospital when she can get there; and a child whose father is gone is still his */
{const f=f57Born;f57Born=async function(o,q,quiet){const s=o&&o.spec;
  if(!BN.end&&!quiet&&s&&!FAM57.busy&&here()&&bnFit(o)&&bnPlace(o)){let went=false;try{went=f57Labour(o,q);}catch(e){softErr('born',e);}if(went)return null;}
  const lone=!!(s&&!q&&!s.partner),p0=s&&s.partner;let pr;try{if(lone)s.partner=s.dueBy||'her late husband';pr=f.apply(this,arguments);}finally{if(lone)s.partner=p0;if(s)delete s.dueBy;}
  const baby=await pr;try{bnBellies();const M=o&&o.__bn&&o.__bn.st==='rest'&&!o.__bn.baby?o.__bn:null;if(M&&baby&&baby.alive&&o.__bn===M&&o.alive&&!baby.held&&!baby.air){M.baby=baby;baby.carried=true;baby.target=null;if(baby.life){baby.life.stage='do';baby.life.act='carried';baby.life.label='in '+s.name+'\'s arms';}}}catch(e){softErr('born',e);}
  return baby;};}
/* nobody at a birth is called away to a kiss, a gathering, a dance or a quarrel: not she, not the two at her bedside, not the one carrying the baby home */
{const f=tFree;tFree=function(o){const a=o&&o.life&&o.life.act;if(a==='birth'||a==='birthwait'||a==='bnhome'||(o&&o.__bn))return false;return f.apply(this,arguments);};}
/* people standing too close step apart; the baby in her arms is not somebody standing too close */
{const f=floorsApart;floorsApart=function(a,b){if(BN.car.size&&a&&b&&((a.__bn&&a.__bn.baby===b)||(b.__bn&&b.__bn.baby===a)))return true;return f(a,b);};}
{const f=npcSeparate;npcSeparate=function(o){const b=o&&o.__bn&&o.__bn.baby;if(!b)return f.apply(this,arguments);const s=b.seated;b.seated=true;try{return f.apply(this,arguments);}finally{b.seated=s;}};}
/* ---------- with the baby: on the bed, and then home in her arms ---------- */
function bnDrop(o){const M=o.__bn;o.__bn=null;BN.car.delete(o);bnOff(o);if(!M)return;if(o.lpose==='hold')o.lpose=null;
 if(M.st!=='home'&&o.life&&o.life.act==='rest')o.life.until=Math.min(o.life.until||0,T+Rn(2,4));const b=M.baby;M.baby=null;
 if(b&&b.alive&&b.carried&&!b.held&&!b.air&&!(typeof JCARRY!=='undefined'&&JCARRY.o===b)){b.carried=false;b.g.rotation.order='XYZ';b.g.rotation.x=0;b.g.rotation.z=0;let x,z;
  if(M.st==='rest'){const w=bldWorld(M.H,M.sp[0]+.5,M.sp[1]+.7);x=w.x;z=w.z;}else{const y=o.g.rotation.y;x=o.g.position.x+Math.sin(y)*.45;z=o.g.position.z+Math.cos(y)*.45;}
  b.g.position.set(x,gY(x,z),z);b.target=null;b.__bnA=null;b.lifeAnim='sit';try{playObj(b,'sit');}catch(e){}if(b.life){b.life.stage='idle';b.life.act=null;b.life.wait=T+Rn(1,3);}}}
/* home, for the baby, is where its crib stands: her house, or his */
function bnCrib(b){try{const C=b&&SNS.cribs.get(b.id);return C&&C.pl&&C.pl.d?C.pl:null;}catch(e){return null;}}
function bnHomeAt(o){const M=o.__bn,pl=bnCrib(M&&M.baby);try{if(pl){if(pl.key[0]==='b'){const B=BLD.byId.get(parseInt(pl.key.slice(1)));if(B){const w=bldDoor(B,1);return {x:w.x,z:w.z};}}else return {x:pl.d.x,z:pl.d.z};}}catch(e){}return npcDoor(o);}
function bnGoHome(o){const M=o.__bn,l=o.life,d=bnHomeAt(o),p=o.g.position,far=Math.hypot(d.x-p.x,d.z-p.z);
 M.st='home';l.act='bnhome';l.stage='go';l.with=null;l.sub=null;l.haul=null;vSetGo(o,d.x,d.z,M.baby?'carrying the baby home':'going home to rest',false);l.until=T+50+far/Math.max(.5,strollV(o))*2.2;return d;}
function bnGetUp(o){const M=o.__bn,l=o.life;bnOff(o);try{npcLeave(o);}catch(e){}o.seated=false;o.lifeAnim=null;o.lifeOnce=false;o.target=null;const d=bnHomeAt(o);
 M.st='up';M.t2=T+2.2;l.act='rest';l.stage='do';l.label=M.baby?'getting up with the baby':'getting up';l.until=T+60;                 // he goes ahead to the door; she stands a moment and follows
 const q=M.q;if(q&&q.alive&&q.life&&q.life.act==='birthwait'&&q.life.with===o&&!q.held&&!q.air){const ql=q.life;try{npcLeave(q);}catch(e){}q.lpose=null;ql.act='home';ql.stage='go';ql.with=null;vSetGo(q,d.x+Rn(.6,1),d.z+Rn(-.5,.5),'walking home with '+o.spec.name+(M.baby?' and the baby':''),false);ql.until=T+50+Math.hypot(d.x-q.g.position.x,d.z-q.g.position.z)/Math.max(.5,strollV(q))*2.2;}}
function bnHomeEnd(o){const l=o.life,b=o.__bn&&o.__bn.baby,had=!!b,pl=bnCrib(b);bnDrop(o);o.target=null;l.stage='idle';l.act=null;l.wait=T+Rn(3,6);
 try{const p=o.g.position;if(b&&pl&&b.alive&&!b.held&&!b.air&&!b.carried&&Math.hypot(pl.d.x-p.x,pl.d.z-p.z)<6.5){b.g.position.set(pl.d.x,gY(pl.d.x,pl.d.z),pl.d.z);b._hx=null;b.target=null;}}catch(e){}       // she sets it down on its own blanket, by the crib
 if(had&&here()&&Math.random()<.4)evSay(o,pick(['Here we are. Home.','This is where you live, little one.','Home. Now sleep, the both of us.']),2.6);}
function bnCarry(){for(const o of BN.car){const M=o.__bn;if(!M){BN.car.delete(o);continue;}const l=o.life;
  if(!o.alive||!l||o.held||o.air||o.downT>0||o.dying>0||o.__ev||o.__pair){bnDrop(o);continue;}
  if(M.st==='rest'){if(l.act!=='rest'||l.stage!=='do'||!o.seated){bnDrop(o);continue;}if(T>=M.t1&&(M.baby||T>=M.t1+10)){bnGetUp(o);}}
  else if(M.st==='up'){if(l.act!=='rest'||l.stage!=='do'||o.seated){bnDrop(o);continue;}if(T>=M.t2)bnGoHome(o);}
  else if(l.act!=='bnhome'){if(!M.off)M.off=T;if(T-M.off>90||o.seated||l.act==='sleep'||o.g.visible===false){bnDrop(o);continue;}       // called away on the way home: the baby stays on her arm,
   if(l.stage==='idle'&&!o.talking){M.off=0;bnGoHome(o);}}                                                                       // and she goes on as soon as she is free
  else M.off=0;
  const b=M.baby;if(!b)continue;if(!b.alive||b.held||b.air||!b.carried||(typeof JCARRY!=='undefined'&&JCARRY.o===b)){M.baby=null;if(o.lpose==='hold')o.lpose=null;continue;}
  let V=null;try{V=o.model?vBones(o):null;}catch(e){}const bo=V&&(M.st==='rest'?(V.b.spine_01||V.b.spine_02):(V.b.spine_03||V.b.spine_02));if(!bo){const p=o.g.position;b.target=null;b.g.position.set(p.x,p.y+(M.st==='rest'?.5:.95),p.z);continue;}const c=bo.getWorldPosition(BN.v||(BN.v=new THREE.Vector3())),y=o.g.rotation.y,k=(o.model.scale.y||1);b.target=null;
  if(M.st==='rest'){b.g.rotation.order='YXZ';b.g.rotation.set(-1.32,y,0);b.g.position.set(c.x,c.y+.11*k,c.z);if(b.__bnA!=='sit'){b.__bnA='sit';b.lifeAnim='sit';try{playObj(b,'sit');}catch(e){}}}       // lying on her, head toward hers
  else{lpSet(o,'hold');let px=c.x+Math.sin(y)*.3*k,py=c.y-.22*k,pz=c.z+Math.cos(y)*.3*k;const A=[V.b.hand_l,V.b.hand_r,V.b.lowerarm_l,V.b.lowerarm_r];
   if(A[0]&&A[1]&&A[2]&&A[3]){const u=BN.u||(BN.u=new THREE.Vector3());px=py=pz=0;for(const j of A){j.getWorldPosition(u);px+=u.x;py+=u.y;pz+=u.z;}px/=4;py=py/4+.05;pz/=4;}                 // across her two forearms,
   const s=((b.model&&b.model.scale.y)||.38)*.7;b.g.rotation.order='YXZ';b.g.rotation.set(-1.15,y+Math.PI/2,0);b.g.position.set(px+Math.cos(y)*s,py,pz-Math.sin(y)*s);                       // head in the crook of one arm
   if(b.__bnA!=='sit'){b.__bnA='sit';b.lifeAnim='sit';try{playObj(b,'sit');}catch(e){}}}}}

/* ---------- once, for a village that has waited a long time: a few who are already on their way, at different months ---------- */
function bnSeed(){const M=bnMem();if(M.v)return;const P=people();if(!P.length)return;M.v=1;if(P.length<12)return;let room=Math.min(5,bnLimit(P.length)-bnCount());if(room<=0)return;
 const C=[];for(const o of P){const s=o.spec;if(s.gender!=='female'||!s.partner||s.due)continue;const q=f57Partner(o);if(q&&f57Elig(o,q))C.push([o,q]);}C.sort(()=>Math.random()-.5);
 const at=[1,.8,.55,.32,.12];let i=0;for(const [o,q] of C){if(i>=room)break;const s=o.spec;s.due=NOW()+(i===0?Rn(20,38)*6e4:(1-at[i]+Rn(-.04,.04))*BN.term);s.dueBy=q.spec.name;i++;
  try{FAM57.log.push(['seed',s.name]);addNews('🤰',s.name+' is expecting a child with '+q.spec.name+'.');}catch(e){}}
 if(i)try{saveSoon();}catch(e){}}
/* ---------- the round: who is due, who should be seen ---------- */
function bnTick(){if(RT>=BN.bt){BN.bt=RT+1.5;bnBellies();}if(RT<BN.t)return;BN.t=RT+10;if(!here()||S.dead)return;if(!BN.hold)BN.hold=RT+40;if(RT<BN.hold)return;bnSeed();
 for(const o of [...BN.beds.keys()])if(!((FAM57.busy&&FAM57.busy.o===o)||(o.__bn&&o.__bn.st==='rest'))||!o.alive)bnOff(o);                 // a bed nobody is on any more is free again
 const ph=routine().ph,now=NOW();
 for(const o of people()){const s=o.spec;if(!s.due||s.gender!=='female')continue;
  if(now>=s.due){if(FAM57.busy||!bnFit(o))continue;const q=f57Partner(o);
   if(bnPlace(o)){if(f57Labour(o,q))BN.hold=RT+30;}else if(!q){if(ph!=='night')f57Labour(o,null);else if(now-s.due>10*36e5)f57Born(o,null);}      // (with a partner and no hospital, the old way sees to it)
   continue;}
  if(ph!=='night'&&RT>(o.__bnC||0)&&bnFrac(s)>.14){o.__bnC=RT+Rn(240,600);if(Math.random()<.3&&f57Loose(o)&&twFree(o)){const H=bnHosp(o,260);if(H&&bnBed(H,o)>=0){o.__bnC=RT+Rn(1500,3000);twSend(o,H,'checkup');}}}}}
{const f=updObjects;updObjects=function(dt){f.apply(this,arguments);try{if(running){bnTick();if(BN.car.size)bnCarry();}}catch(e){softErr('born',e);}};}
setTimeout(()=>{try{Object.assign(window.__JOB,{BN,bnFrac,bnMonth,bnCount,bnLimit,bnBellies,bnSeed,bnTick,bnPlace,bnHosp,bnCarry});}catch(e){}},0);
