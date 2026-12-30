/* ================= 48: carrying a child =================
   A woman carries her child for about nine of the village's months (three real days). It shows on her, her page says how far along she is, she goes for
   check-ups, slows down toward the end, and when her time comes she goes to the hospital: a bed, the midwife (or a nurse, or the doctor) on one side and the
   father on the other. Afterwards she rests there with the baby and then carries it home in her arms. No hospital, or none near enough, or no free bed: at home.
   There is no limit on how many may be expecting. What is steered is the pace: ten to fifteen children a week in a village of two hundred or more, fewer in a
   small one. Now and then it is twins, and once in a long while triplets. Job's own children come in the same way. */
const BN={t:0,bt:0,hold:0,end:0,geo:null,bel:new Set(),car:new Set(),beds:new Map(),term:3*864e5,far:330,tone:1,v:null,week:11.2,twin:.06,trip:.01,at:0,jt:0,ft:0};
function bnMem(){return mem.bn=mem.bn&&typeof mem.bn==='object'?mem.bn:{};}
function bnFrac(s){if(!s||!s.due)return 0;return clamp(1-(s.due-NOW())/BN.term,0,1);}          // how far along, 0 to 1
function bnMonth(s){return Math.min(9,1+Math.floor(bnFrac(s)*9));}
function bnCount(){let n=0;for(const o of people())if(o.spec.due)n++;return n;}
function bnMany(){const r=Math.random();return r<BN.trip?3:r<BN.trip+BN.twin?2:1;}
/* what they are called, once it is known how many: at her check-ups, about half way */
function bnWhat(s){const n=bnFrac(s)>.45?s.many||1:1;return n>2?'triplets':n>1?'twins':'a baby';}
function bnWhen(s){const d=(s.due-NOW())/864e5,h=Math.round(d*24);return d>1.5?'in about '+Math.round(d)+' days':d>.8?'in about a day':h>2?'in about '+h+' hours':'any hour now';}
function bnIt(n){return n>2?'the triplets':n>1?'the twins':'the baby';}
/* K = [[name, is a girl], ...]: "a baby girl named Ada", "twins, a girl and a boy: Ada and Bo", "triplets, two girls and a boy: ..." */
function bnLotText(K){const g=K.filter(k=>k[1]),b=K.filter(k=>!k[1]),nm=g.concat(b).map(k=>k[0]),L=nm.length<2?nm.join(''):nm.slice(0,-1).join(', ')+' and '+nm[nm.length-1],w=(n,x)=>(['','a','two','three'][n]||n)+' '+x+(n>1?'s':'');
 if(K.length<2)return 'a baby '+(g.length?'girl':'boy')+' named '+L;const T=K.length>2?'triplets':'twins',c=!b.length?w(g.length,'girl'):!g.length?w(b.length,'boy'):w(g.length,'girl')+' and '+w(b.length,'boy');return T+', '+c+': '+L;}

/* ---------- the pace of the village: how many children are begun in a week, and by whom ---------- */
function bnWeek(n){let g=0;try{g=clamp(plMem().pl.grow||0,0,1);}catch(e){}return clamp(n/16,1,BN.week)*(1+.1*g);}
function bnGap(){return 7*864e5/bnWeek(people().length);}                                         // the time between one couple's decision and the next
/* Job's wife, if she could have a child now. Lovers are another matter: that takes a night together */
function bnJobCan(){try{const w=rtnSpouse(),s=w&&w.spec;if(S.dead||heroFem()||!w.alive||s.gender!=='female'||s.age_stage!=='adult'||s.elder||s.due||s.partner||lwIn(w)||ageOf(w)>45||!/^wife$/i.test(s.relationship||'')||(BN.at||NOW())-(s.kidT||0)<FAM57.cool*2.5)return null;
  return people().filter(k=>/^(son|daughter)$/i.test(k.spec.relationship||'')&&(isBaby(k)||isKid(k))&&(!k.spec.mom||k.spec.mom===s.name)).length<FAM57.maxKids?w:null;}catch(e){return null;}}
/* anybody who may have a child can be next. Those with no little ones yet, those who have waited longest and those whose wish it is come a little sooner */
function bnNext(){const C=[],now=BN.at||NOW();let sum=0;for(const o of people()){const s=o.spec;if(s.gender!=='female'||!s.partner||s.due)continue;const q=f57Partner(o);if(!q||!f57Elig(o,q))continue;const k=f57Kids(o,q);
   let w=(k?k>1?.7:1.4:3)*clamp((now-(s.kidT||0))/(9*864e5),.5,1.6);if([s,q.spec].some(x=>x.amb&&x.amb.k==='child'))w*=2;if(hashStr(s.name+'|'+q.spec.name+'|child')%100>=80)w*=.3;C.push([o,q,w]);sum+=w;}
 const j=bnJobCan();if(j){C.push([j,'job',.8]);sum+=.8;}if(!C.length)return null;let r=Math.random()*sum;for(const c of C){r-=c[2];if(r<=0)return c;}return C[C.length-1];}
/* M.nx is when the next couple decides, by the clock, so that it is the same whether you are here or away */
function bnNx(){const M=bnMem(),now=NOW(),g=bnGap();if(!M.nx||M.nx>now+3*g)M.nx=now+Rn(.1,1)*g;if(M.nx<now-21*864e5)M.nx=now-21*864e5;return M.nx;}
function bnOne(){const M=bnMem(),now=NOW(),at=M.nx;let c=null;BN.at=at;try{c=bnNext();}finally{BN.at=0;}if(!c){M.nx=at+Rn(.6,1.4)*36e5;return false;}        // nobody just now: again in an hour
 M.nx=at+bnGap()*Rn(.5,1.5);if(c[1]==='job')lifeEvent({type:'pregnancy',with_id:c[0].id,detail:'We are going to have a child.'});else f57Decide(c[0],c[1],now-at>6e4,at,now-at>FAM57.carry[1]*864e5);return true;}
function bnPlan(){if(!people().length)return;let n=0;while(bnNx()<=NOW()&&n++<30)bnOne();if(n)try{saveSoon();}catch(e){}}
{const f=f57Decide;f57Decide=function(o,q){const r=f.apply(this,arguments);try{const s=o.spec,m=bnMany();if(m>1)s.many=m;else void(s.many=undefined);void(s.dueJob=undefined);if(s.due&&q)s.dueBy=q.spec.name;}catch(e){}return r;};}

/* ---------- Job's own ---------- */
function bnJobIs(s){return !!(s&&s.dueJob&&s.dueBy===heirName()&&!heroFem());}                       // (somebody else may have taken up his life since)
function bnJobDue(){try{return people().some(o=>o.spec.due&&bnJobIs(o.spec))||!!(mem.life&&(mem.life.babyDue||mem.life.pendingBirth));}catch(e){return false;}}
function bnJobMother(id){const ok=o=>!!(o&&o.alive&&o.person&&o.spec.gender==='female'&&o.spec.age_stage==='adult'),P=people();return P.find(o=>id!=null&&o.id===id&&ok(o))||(w=>ok(w)?w:null)(rtnSpouse())||P.find(o=>ok(o)&&/^\s*(partner|lover|girlfriend|fianc)/i.test(o.spec.relationship||''))||null;}
function bnJobSet(o,due){const s=o.spec,m=bnMany();s.due=due;s.dueBy=heirName();s.dueJob=1;void(s.sireBy=undefined);if(m>1)s.many=m;else void(s.many=undefined);if(mem.life){delete mem.life.babyDue;delete mem.life.parentId;delete mem.life.pendingBirth;}try{saveSoon();}catch(e){}}
function bnJobChild(who){if(heroFem())return false;const o=who&&who.alive&&who.person&&who.spec.gender==='female'&&who.spec.age_stage==='adult'?who:null;if(!o||o.spec.due)return false;bnJobSet(o,NOW()+Rn(FAM57.carry[0],FAM57.carry[1])*864e5);return true;}
/* a child that was on the way under the old rules (no more than a date in his own notes) is carried by its mother from now on */
function bnJobMig(){const l=mem.life;if(!l||!(l.babyDue||l.pendingBirth)||heroFem())return;const o=bnJobMother(l.parentId);if(!o||o.spec.due)return;bnJobSet(o,Math.min(l.babyDue||NOW(),NOW()+FAM57.carry[1]*864e5));}
/* and one with nobody to carry it, or when the hero herself is the mother: it arrives beside him, or her */
function bnHeroBirth(){const l=mem.life;if(!l)return;l.pendingBirth=false;l.babyDue=null;const girl=Math.random()<.5,nm=freeName(girl?NAMES39.f:NAMES39.m)||pick(girl?['Lily','Rose','Ivy','Nora','Clara']:['Leo','Finn','Owen','Theo','Sam']),J=heirName();
 const mom=OBJ.list.find(o=>o.alive&&o.person&&/wife|husband|partner|lover/i.test(o.spec.relationship||'')),m=mom?mom.spec:{};spawnObject({name:nm,category:'person',gender:girl?'female':'male',age_stage:'baby',movement:'none',relationship:girl?'daughter':'son',born:NOW(),hair_color:m.hair_color&&Math.random()<.5?m.hair_color:HAIR_COL,eye_color:m.eye_color&&Math.random()<.5?m.eye_color:'#2f8cff',skin_tone:m.skin_tone||undefined,faith:Math.round(godInit().trust-50),personality:'a brand-new baby',description:J+'\'s newborn '+(girl?'daughter':'son')},new THREE.Vector3(KS.pos.x+1.2,0,KS.pos.z+.6));
 addEvent(J+' became a '+HE('father','mother')+'! A baby '+(girl?'girl':'boy')+' named '+nm+' was born.');setEmotion('joyful',3,1800);note('👶 '+nm+' was born!');reactAI(J+' just became a '+HE('father','mother')+'. '+HE('His','Her')+' newborn '+(girl?'daughter':'son')+' '+nm+' is here.',1.5,true);}
/* whose house a child of Job's grows up in: its mother's, when she is not the one he lives with */
function bnMomOf(b){const n=b&&b.spec.mom;if(!n||!/^(son|daughter|child)$/i.test(b.spec.relationship||''))return null;const w=rtnSpouse();if(w&&w.spec.name===n)return null;return people().find(o=>o!==b&&o.spec.name===n&&o.spec.gender==='female'&&o.spec.home&&!isKid(o)&&!isBaby(o))||null;}

/* ---------- a village that was saved under the older rules ---------- */
/* a child used to be carried for fifteen days: whoever is expecting keeps her month, and the rest goes by the new clock */
function bnMig(){const M=bnMem(),now=NOW();if(M.v!==1)return;M.v=2;M.nx=now+Rn(.1,.6)*bnGap();for(const o of people()){const s=o.spec;if(s.due>now)s.due=now+(s.due-now)/5;}try{saveSoon();}catch(e){}}
/* while you were away: who has decided, and who was born. Not long ago, and there is a hospital: she waits for you, so that it happens where you can see it. Job's own always do */
async function bnAway(push){bnMig();bnJobMig();const M=bnMem(),now=NOW(),cut=bnHospAny()?now-20*36e5:now,W=[];if(!people().length)return;bnNx();
 for(let i=0;i<900;i++){let o=null;for(const x of people()){const d=x.spec.due;if(d&&d<=cut&&!bnJobIs(x.spec)&&(!o||d<o.spec.due))o=x;}
  if(o&&(o.spec.due<=M.nx||M.nx>now)){const d=o.spec.due;await f57Born(o,o.spec.dueJob?null:f57Partner(o),'away',d);o.spec.due=null;if(FAM57.last)W.push(FAM57.last);}
  else if(M.nx<=now)bnOne();else break;}
 const few=W.length>4?3:W.length;for(let i=0;i<few;i++)push('👶',W[i]);if(W.length>few)push('👶',(W.length-few)+' more families have had a baby.');}
function bnOff(o){BN.beds.delete(o);if(o)o.__evSeat=0;}                                  // off the hospital bed: the bed is free, and she is no longer held up at its height
function bnHospAny(){try{for(const B of BLD.list)if(B.k==='hosp'&&B.stage>=5)return true;}catch(e){}return false;}

/* ---------- it shows ---------- */
function bnSkin(o){const m=o.model,L=m&&m.userData&&m.userData.look;return L&&L.ms&&L.ms[0]&&L.ms[0].skeleton?L:null;}
function bnBellyMake(L){const sk=L.ms[0].skeleton,ix=n=>sk.bones.findIndex(b=>b&&b.name===n),iS=ix('spine_01'),iH=ix('Head'),iL=ix('upperarm_l'),iR=ix('upperarm_r');if(iS<0||iH<0||iL<0||iR<0)return null;
 const at=i=>new THREE.Vector3().setFromMatrixPosition(new THREE.Matrix4().copy(sk.boneInverses[i]).invert());          // where the bone is when she stands straight
 const pS=at(iS),up=at(iH).sub(pS),len=up.length();if(!(len>1e-6))return null;up.normalize();const left=at(iL).sub(at(iR)).normalize(),fwd=new THREE.Vector3().crossVectors(left,up).normalize();left.crossVectors(up,fwd).normalize();
 const m=new THREE.Mesh(BN.geo||(BN.geo=new THREE.SphereGeometry(1,12,9)),new THREE.MeshStandardMaterial({roughness:.92,metalness:0}));m.name='belly';m.castShadow=false;m.receiveShadow=true;m.matrixAutoUpdate=false;
 m.userData.bn={pS,up,fwd,left,len,inv:sk.boneInverses[iS],f:-1,c:-1};sk.bones[iS].add(m);return m;}
function bnBellyFit(m,f,L,n){const u=m.userData.bn,k=clamp((f-.16)/.84,0,1),e=k*k*(3-2*k)*(1+.09*((n||1)-1));
 if(Math.abs(f-u.f)>.003){u.f=f;const r=u.len*(.2+.12*e),c=u.len*(.0+.2*e),h=u.len*(.07-.03*e),p=u.pS.clone().addScaledVector(u.fwd,c).addScaledVector(u.up,h);
  const M=new THREE.Matrix4().makeBasis(u.left.clone().multiplyScalar(r*.95),u.up.clone().multiplyScalar(r*1.04),u.fwd.clone().multiplyScalar(r)).setPosition(p);m.matrix.multiplyMatrices(u.inv,M);m.matrixWorldNeedsUpdate=true;m.visible=e>.01;}
 try{const cl=L.ms[3],P=cl&&cl.material&&cl.material.userData.pal,i=/trousers|work|tunic/.test(L.cut||'')?2:9,c=P&&P[i];if(c){m.material.color.copy(c).multiplyScalar(BN.tone);m.material.userData.stStyle=typeof STYLE==='undefined'?'':STYLE;}}catch(e){}}
function bnBellies(){const seen=new Set();for(const o of people()){const s=o.spec;if(!s.due||s.gender!=='female'||!o.model)continue;const L=bnSkin(o);if(!L)continue;let b=o.model.userData.bnB;
  if(!b||!b.parent){b=bnBellyMake(L);if(!b)continue;o.model.userData.bnB=b;}seen.add(b);BN.bel.add(b);bnBellyFit(b,bnFrac(s),L,bnFrac(s)>.45?s.many||1:1);}
 for(const b of BN.bel)if(!seen.has(b)){if(b.parent)b.parent.remove(b);try{b.material.dispose();}catch(e){}BN.bel.delete(b);}}
/* her page: which month */
{const f=tiesOf;tiesOf=function(o){const out=f.apply(this,arguments);try{const s=o&&o.spec;if(s&&s.due&&Array.isArray(out)){const i=out.findIndex(t=>typeof t==='string'&&t.indexOf('Expecting a baby')>=0),w=bnWhen(s),
    t='🤰 Expecting '+bnWhat(s)+(bnJobIs(s)?' with '+esc(heirName()):'')+': month '+bnMonth(s)+' of 9 (due '+w+')';if(i>=0)out[i]=t;else out.unshift(t);}}catch(e){}return out;};}
/* and the page of a child who came into the world with another; and whose child of Job's it is */
{const f=tiesOf;tiesOf=function(o){const out=f.apply(this,arguments);try{const s=o&&o.spec;if(s&&Array.isArray(out)){if(s.lot){const L=people().filter(q=>q!==o&&q.spec.lot===s.lot).map(q=>esc(q.spec.name));if(L.length)out.push('👯 '+(L.length>1?'One of triplets, with ':'Twin of ')+L.join(' and '));}if(s.mom&&/^(son|daughter)$/i.test(s.relationship||''))out.push('👶 Child of '+esc(heirName())+' and '+esc(s.mom));}}catch(e){}return out;};}
/* the last three months she does not run, and the last month she stays off work */
{const f=npcGo;npcGo=function(o,x,z,run){try{if(run&&o&&o.spec&&o.spec.due&&!(o.life&&o.life.act==='birth')&&bnFrac(o.spec)>.66)run=false;}catch(e){}return f.call(this,o,x,z,run);};}
{const f=npcPlan;npcPlan=function(o){const a=f.apply(this,arguments);try{if(a==='work'&&o.spec.due&&bnFrac(o.spec)>.89){o._why=null;return Math.random()<.55?'home':'rest';}}catch(e){}return a;};}

/* ---------- check-ups ---------- */
BGO.checkup={k:'hosp',sp:'bed',go:'going to the hospital for her check-up',lab:'having her check-up',anim:'lie',seat:.4,dur:[24,38]};try{PLC_BWHY.checkup='the midwife likes to see her now and then';}catch(e){}
{const f=bldUseDone;bldUseDone=function(o,l,B){const why=l&&l.why,r=f.apply(this,arguments);try{if(why==='checkup'){const n=npcNeeds(o);n.rest=Math.min(100,n.rest+12);
   if(Math.random()<.4)evSay(o,pick(['A strong heartbeat, she says.','All is well, she says.','Not long now.','It kicks like a mule, and she says that is good.']),2.6);}}catch(e){}return r;};}

/* ---------- her time: the hospital ---------- */
function bnHosp(o,far){const p=o.g.position;let best=null,bd=far||BN.far;for(const B of BLD.list){if(B.k!=='hosp'||B.stage<5||!B.K||!B.K.spots||!B.K.spots.bed)continue;const d=Math.hypot(B.x-p.x,B.z-p.z);if(d<bd){bd=d;best=B;}}return best;}
function bnBed(B,o){const L=B.K.spots.bed,order=L.map((s,i)=>i).sort(()=>Math.random()-.5);for(const i of order)if(bldSpotFree(B,'bed'+i,o))return i;return -1;}
function bnPlace(o){try{const H=bnHosp(o);if(!H)return null;const i=bnBed(H,o);return i<0?null:{H,i};}catch(e){return null;}}
function bnAbed(o){try{return o.g.visible===false&&OWNS.inside.has(o.id)&&o.life.act==='sleep';}catch(e){return false;}}        // asleep inside her own house: out of sight, but she can be woken
function bnUp(o){try{if(OWNS.inside.has(o.id)){OWNS.inside.delete(o.id);o.g.visible=true;}}catch(e){}}
function bnFit(o){const l=o&&o.life;return !!(l&&o.alive&&!o.held&&!o.air&&!o.carried&&!o.__ev&&!o.__pair&&!o.__story&&!o.talking&&!o.__sea&&!o.__wet&&!(o.dying>0)&&!(o.downT>0)&&(o.g.visible!==false||bnAbed(o))&&!o.__bb);}
/* a bed she is in is taken, whatever she is doing in it */
{const f=bldSpotFree;bldSpotFree=function(B,key,o){if(BN.beds.size)for(const [m,R] of BN.beds)if(R.H===B&&R.key===key&&m!==o&&m.alive)return false;return f.apply(this,arguments);};}
/* who is called to the bedside: a doctor before anyone, then the midwife, a nurse, a healer. `but` asks for a second pair of hands beside that one:
   never a second doctor, nobody from far off, and nobody is woken for it */
function bnHelper(o,q,H,but){let best=null,bs=1e9;for(const x of people()){if(x===o||x===q||x===but)continue;const r=x.spec.role,k=r==='doctor'?0:r==='midwife'?1:r==='nurse'?2:r==='healer'?3:-1;
  if(k<0||(but&&(!k||x.life&&x.life.act==='sleep'))||!x.life||x.held||x.air||x.carried||x.__ev||x.__pair||x.__story||x.talking||x.__sea||x.__wet||(x.g.visible===false&&!bnAbed(x))||x.spec.visitor||x.life.act==='birthwait'||x.life.act==='birth'||x.downT>0||x.dying>0||x.__lost||x.__bb||lwIn(x))continue;
  const d=Math.hypot(x.g.position.x-H.x,x.g.position.z-H.z);if(d>(but?120:420))continue;const sc=k*400+d+(x.life.act==='sleep'?120:0);if(sc<bs){bs=sc;best=x;}}return best;}
{const f=f57Labour;f57Labour=function(o,q){if(FAM57.busy)return false;const job=bnJobIs(o.spec);if(o.spec.dueJob)q=null;const P=bnFit(o)?bnPlace(o):null;if(!P){const r=f.call(this,o,q);if(r&&job&&FAM57.busy)FAM57.busy.job=1;return r;}
  const H=P.H,sp=H.K.spots.bed[P.i],w=bldWorld(H,sp[0],sp[1]),mid=bldWorld(H,sp[0],sp[1]-.8),l=o.life,p=o.g.position,key='bed'+P.i;
  const go=(x,tx,tz,lab)=>{bnUp(x);try{npcLeave(x);}catch(e){}if(x.seated)x.seated=false;x.lpose=null;x.lifeAnim=null;x.lifeOnce=false;const xl=x.life,c=x.g.position;vSetGo(x,tx,tz,lab,true);xl.until=T+45+Math.hypot(tx-c.x,tz-c.z)/Math.max(.5,strollV(x))*1.3;};
  l.act='birth';l.stage='go';l.with=q||null;l.sub=null;l.haul=null;go(o,w.x,w.z,'hurrying to the hospital: the baby is coming');
  const help=[],send=(x,lx,lab,lz)=>{const s=bldWorld(H,sp[0]+lx,sp[1]+(lz||.9)),xl=x.life;xl.act='birthwait';xl.stage='go';xl.with=o;xl.sub=null;xl.haul=null;go(x,s.x,s.z,lab);x.__f57p=1e12;help.push(x);};
  if(q&&q.alive&&q.life&&!q.held&&!q.air&&!q.carried&&!q.__ev&&!q.__pair&&!q.__story&&!(q.dying>0)&&!(q.downT>0)&&(q.g.visible!==false||bnAbed(q)))send(q,.75,'going to the hospital with '+o.spec.name);
  const mw=bnHelper(o,q,H);if(mw)send(mw,-.3,(mw.life.act==='sleep'?'woken for a birth: ':'')+'hurrying to '+o.spec.name+'\'s bedside',.98);       // at the foot of the bed, where the work is
  const as=mw?bnHelper(o,q,H,mw):null;if(as)send(as,-1.2,'hurrying to help at '+o.spec.name+'\'s bedside',1.05);
  FAM57.busy={o,q,help,t0:T+Math.max(0,l.until-T-200),t1:0,d:mid,H,key,sp,cry:1e12,mw,as,job:job?1:0};BN.beds.set(o,{H,key});if(here())try{note('🍼 '+o.spec.name+'\'s baby is coming!');}catch(e){}return true;};}
function bnOnBed(o,B){const H=B.H,sp=B.sp,w=bldWorld(H,sp[0],sp[1]),f=bldWorld(H,sp[0],sp[1]+1),p=o.g.position,l=o.life,d=Math.hypot(p.x-w.x,p.z-w.z);
 if(d>1.7){B.tr=(B.tr||0)+1;if(B.tr<3&&(homeSeen(p.x,p.z)||homeSeen(w.x,w.z))){l.stage='go';vSetGo(o,w.x,w.z,l.label,true);return;}}         // stopped short of the bed: on she goes
 p.x=w.x;p.z=w.z;o.target=null;o.g.rotation.y=Math.atan2(f.x-p.x,f.z-p.z);o._yawT=null;o.lifeAnim='lie';o.lifeOnce=true;o.seated=true;o.__sy=.4;o.__evSeat=1;l.stage='do';l.label='having her baby';B.t0=T;B.t1=T+Rn(38,52);l.until=B.t1+60;}
{const f=npcArrive;npcArrive=function(o){const l=o&&o.life,B=FAM57.busy;
  if(l&&l.act==='birth'&&B&&B.o===o&&B.H){try{bnOnBed(o,B);}catch(e){softErr('born',e);l.until=T+4;}return;}
  if(l&&l.act==='bnhome'){try{if(o.__bb&&o.__bb.st==='fetch')bnFetching(o,true);else{const M=o.__bb,d=M&&M.kids.length?bnHomeAt(o):null;if(d&&Math.hypot(o.g.position.x-d.x,o.g.position.z-d.z)>6&&(M.tr=(M.tr||0)+1)<6)bnGoHome(o);else bnHomeEnd(o);}}catch(e){softErr('born',e);l.stage='idle';l.act=null;}return;}
  return f.apply(this,arguments);};}
{const f=f57EndLabour;f57EndLabour=function(born){const B=FAM57.busy;if(!B)return;const n=clamp(Math.round(+B.o.spec.many||1),1,3),kids='looking at '+bnIt(n);BN.end++;try{f.apply(this,arguments);}finally{BN.end--;}BN.hold=RT+70;if(!B.H)return;const o=B.o,H=B.H;for(const x of B.help)x.__f57p=0;
  try{const l=o.life,on=o.alive&&l&&l.act==='rest'&&l.stage==='do'&&bldInside(H,o.g.position.x,o.g.position.z,.3);
   if(born&&on){o.lifeAnim='lie';o.lifeOnce=true;o.seated=true;o.__sy=.4;o.__evSeat=1;l.label='resting with '+bnIt(n);l.until=T+9999;o.__bb={st:'rest',H,key:B.key,sp:B.sp,q:B.q,mw:B.mw,job:B.job?B:null,n,kids:[],t1:T+Rn(46,70)};BN.car.add(o);
    const hands=n-1-(B.q&&B.help.includes(B.q)?1:0)-(B.job&&bnJobNear(B.d,5)?1:0);                         // more babies than arms: whoever brought them into the world helps to carry them home
    let ln=here()&&Math.random()<(n>1?1:.7)?pick(n>2?['Three! One, two, three. I counted twice.','Triplets. In all my years. Somebody sit down before they fall down.']:n>1?['And here comes another one. Twins!','Two of them! I had a feeling.','Two. Two fine loud ones.']:['There now. A fine loud one.','Ten fingers, ten toes.','Well done. Well done, both of you.','Lungs like a bellows, this one.']):null;
    for(const x of B.help){const xl=x.life;if(!x.alive||!xl||x.held||x.air||Math.hypot(x.g.position.x-B.d.x,x.g.position.z-B.d.z)>3)continue;
     if(x===B.mw){xl.act='birthwait';xl.stage='do';xl.with=o;xl.label='delivering '+bnIt(n);xl.until=T+(hands>0?150:22+n*8.6);xl.wait=0;x.target=null;x.lpose=null;x.__bxA=0;evFace(x,B.d.x,B.d.z);       // the one who delivers it is not done yet
      o.__bb.keep=hands>0;o.__bb.line=ln;ln=null;continue;}
     lpSet(x,x===B.q?'cheer':'clap');x.__lpEnd=T+3.2;
     if(x===B.q){xl.act='birthwait';xl.stage='do';xl.with=o;xl.label='at the bedside, '+kids;xl.until=T+150;xl.wait=0;evFace(x,B.d.x,B.d.z);vAnim(x,'fold','idle');}}
    if(ln){const x=B.help.find(x=>x!==B.q&&x.alive&&x.life&&!x.held&&!x.air&&Math.hypot(x.g.position.x-B.d.x,x.g.position.z-B.d.z)<=3);if(x)evSay(x,ln,2.8);}
    if(here())try{hearts(5,new THREE.Vector3(B.d.x,gY(B.d.x,B.d.z)+1.3,B.d.z));}catch(e){}}
   else{bnOff(o);if(o.alive&&l&&l.act==='rest'){try{npcLeave(o);}catch(e){}o.seated=false;l.stage='idle';l.act=null;l.wait=T+Rn(2,5);}}}catch(e){softErr('born',e);bnOff(o);}};}
/* the baby itself. One the old way would have put straight into the house goes by the hospital when she can get there; and a child whose father is gone is still his */
{const f=f57Born;f57Born=async function(o,q,quiet,at){const s=o&&o.spec;
  if(!BN.end&&!quiet&&s&&!FAM57.busy&&here()&&bnFit(o)&&bnPlace(o)){let went=false;try{went=f57Labour(o,q);}catch(e){softErr('born',e);}if(went)return null;}
  const job=!!s&&bnJobIs(s),lone=!!(s&&!q&&!s.partner&&!job),p0=s&&s.partner;let pr;try{if(lone)s.partner=s.dueBy||'her late husband';pr=f.call(this,o,q,quiet,at);}finally{if(lone)s.partner=p0;if(s)void(s.dueBy=undefined);}
  const baby=await pr,L=((baby&&baby.__lot)||[baby]).filter(b=>b&&b.alive);try{bnBellies();const M=o&&o.__bb&&o.__bb.st==='rest'&&!o.__bb.kids.length?o.__bb:null;
   if(M&&o.alive){let j=0;for(const b of L){if(b.held||b.air)continue;M.kids.push(b);b.carried=true;b.target=null;b.__bx={t:T+.5+j*8.6,ph:0,t0:T,f:.8,pf:new THREE.Vector3(),qf:new THREE.Quaternion()};j++;if(b.life){b.life.stage='do';b.life.act='carried';b.life.label='in '+s.name+'\'s arms';}}
    const x=M.mw,xl=x&&x.life;if(j&&x&&x.alive&&xl&&!x.held&&!x.air&&!x.carried&&!x.__ev&&(xl.act==='birthwait'||!xl.act)&&Math.hypot(x.g.position.x-o.g.position.x,x.g.position.z-o.g.position.z)<3.4){       // the one who brought it into the world stays to receive it
     xl.until=Math.max(xl.act==='birthwait'?xl.until||0:0,T+10+j*8.6);xl.act='birthwait';xl.stage='do';xl.with=o;xl.wait=0;xl.label='delivering '+bnIt(j);x.target=null;x.lpose=null;x.__bxA=0;}}
   if(job&&L.length)bnJobGlad(o,L);}catch(e){softErr('born',e);}
  return baby;};}
/* nobody at a birth is called away to a kiss, a gathering, a dance or a quarrel: not she, not the two at her bedside, not the one carrying the baby home */
{const f=tFree;tFree=function(o){const a=o&&o.life&&o.life.act;if(a==='birth'||a==='birthwait'||a==='bnhome'||(o&&(o.__bb||o.spec.due&&NOW()>=o.spec.due)))return false;return f.apply(this,arguments);};}
/* people standing too close step apart; the baby in her arms is not somebody standing too close, nor is the one just being born */
{const f=floorsApart;floorsApart=function(a,b){if(BN.car.size&&a&&b&&(a.__bx||b.__bx||(a.__bb&&a.__bb.kids.includes(b))||(b.__bb&&b.__bb.kids.includes(a))))return true;return f(a,b);};}
/* resting with the newborn, or carrying it: not one of those who "just rest" and may be sent on an errand (a new pet to look at, a walk, a shift, a tavern) */
{const no=f=>function(o){return o&&(o.__bb||o.life&&/^(birthwait|bnhome)$/.test(o.life.act||''))?false:f.apply(this,arguments);};ownLoose=no(ownLoose);twFree=no(twFree);rtnFree=no(rtnFree);wldOk=no(wldOk);lwLoose=no(lwLoose);murFree=no(murFree);f57Loose=no(f57Loose);bldHand=no(bldHand);}
/* Job lets her rest as well: no courting, no walk, no night out while she is in labour, in the hospital bed or on her way home. Asked for by hand, she says so */
{const no=(f,ask)=>function(o,g){const B=FAM57.busy&&FAM57.busy.job?FAM57.busy:BN.jb;if(B&&bnJobLive(B)&&o!==B.o&&!ask&&!g)return false;if(o&&o.person&&(o.__bb||o.life&&/^(birth|birthwait|bnhome)$/.test(o.life.act||''))){if(ask||g)try{npcSay(o,pick(['Not now. The baby comes first.','Let us get home first.','Later. Look at me, I can hardly stand.']),3);}catch(e){}return false;}return f.apply(this,arguments);};
 court=no(court);romMoment=no(romMoment);nightTogether=no(nightTogether);propose=no(propose,1);}
{const f=npcSeparate;npcSeparate=function(o){const K=o&&o.__bb&&o.__bb.kids;if(!K||!K.length)return f.apply(this,arguments);const s=K.map(b=>b.seated);for(const b of K)b.seated=true;try{return f.apply(this,arguments);}finally{K.forEach((b,i)=>{b.seated=s[i];});}};}
/* nor does the one who is delivering the baby step back from it */
{const f=npcSeparate;npcSeparate=function(o){let L=null;for(const m of BN.car){const K=m.__bb&&m.__bb.kids;if(K)for(const b of K)if(b.__bx&&!b.seated)(L||(L=[])).push(b);}if(!L)return f.apply(this,arguments);
  for(const b of L)b.seated=true;try{return f.apply(this,arguments);}finally{for(const b of L)b.seated=false;}};}
/* ---------- with the baby: on the bed, and then home in her arms. With two or three of them the father takes one, or whoever helped her ---------- */
function bnSit(b){if(b.__bnA!=='sit'){b.__bnA='sit';b.lifeAnim='sit';try{playObj(b,'sit');}catch(e){}}}
function bnMine(b){return !(typeof JCARRY!=='undefined'&&JCARRY.o===b);}
function bnDrop(o){const M=o.__bb;o.__bb=null;BN.car.delete(o);bnOff(o);if(!M)return;if(o.lpose==='hold')o.lpose=null;
 if(M.st!=='home'&&o.life&&o.life.act==='rest')o.life.until=Math.min(o.life.until||0,T+Rn(2,4));const K=M.kids;M.kids=[];for(const b of K)b.__bx=null;bxOff(M);
 if(!M.keep)for(const x of people()){const xl=x.life;if(xl&&xl.act==='birthwait'&&xl.with===o)xl.until=Math.min(xl.until||0,T+Rn(2,4));}                       // whoever was delivering has nothing left to do here
 K.forEach((b,i)=>{if(!b.alive||!b.carried||b.held||b.air||!bnMine(b))return;b.carried=false;b.g.rotation.order='XYZ';b.g.rotation.x=0;b.g.rotation.z=0;let x,z;
  if(M.st==='rest'){const w=bldWorld(M.H,M.sp[0]+(i%2?-.5:.5),M.sp[1]+.7+(i>>1)*.35);x=w.x;z=w.z;}else{const y=o.g.rotation.y+(i?.8:0);x=o.g.position.x+Math.sin(y)*.45;z=o.g.position.z+Math.cos(y)*.45;}
  b.g.position.set(x,gY(x,z),z);b.target=null;b.__bnA=null;b.lifeAnim='sit';try{playObj(b,'sit');}catch(e){}if(b.life){b.life.stage='idle';b.life.act=null;b.life.wait=T+Rn(1,3);}});}
/* home, for the baby, is where its crib stands: her house, or his */
function bnCrib(b){try{const C=b&&SNS.cribs.get(b.id);return C&&C.pl&&C.pl.d?C.pl:null;}catch(e){return null;}}
function bnHomeAt(o){const M=o.__bb,pl=bnCrib(M&&M.kids[0]);try{if(pl){if(pl.key[0]==='b'){const B=BLD.byId.get(parseInt(pl.key.slice(1)));if(B){const w=bldDoor(B,1);return {x:w.x,z:w.z};}}else return {x:pl.d.x,z:pl.d.z};}}catch(e){}return npcDoor((M&&M.of)||o);}
function bnGoHome(o){const M=o.__bb,l=o.life,d=bnHomeAt(o);if(M.of){const h=M.of.spec.partner===o.spec.name?1:-1;d.x+=.8*h;d.z+=.4;}const p=o.g.position,far=Math.hypot(d.x-p.x,d.z-p.z),k=M.kids.length;
 M.st='home';l.act='bnhome';l.stage='go';l.with=null;l.sub=null;l.haul=null;vSetGo(o,d.x,d.z,k?'carrying '+(k<(M.n||1)?(k>1?'two of ':'one of '):'')+bnIt(M.n||1)+' home':'going home to rest',false);l.until=T+50+far/Math.max(.5,strollV(o))*2.2;return d;}
/* somebody at the bedside takes one of them */
function bnTake(x,o,b){const l=x.life;try{npcLeave(x);}catch(e){}x.lpose=null;x.seated=false;x.lifeAnim=null;b.__bnT=T;b.__bnF=b.g.position.clone();if(b.life)b.life.label='in '+x.spec.name+'\'s arms';x.__bb={st:'home',kids:[b],q:null,n:o.__bb.n,of:o};BN.car.add(x);l.wait=0;bnGoHome(x);}
function bnGetUp(o){const M=o.__bb,l=o.life,K=M.kids;bnOff(o);try{npcLeave(o);}catch(e){}o.seated=false;o.lifeAnim=null;o.lifeOnce=false;o.target=null;const d=bnHomeAt(o);
 M.st='up';M.t2=T+2.2;l.act='rest';l.stage='do';l.label=K.length?'getting up with '+bnIt(M.n):'getting up';l.until=T+60;                 // he goes ahead to the door; she stands a moment and follows
 const near=x=>x&&x.alive&&x.life&&x.life.act==='birthwait'&&x.life.with===o&&!x.held&&!x.air&&!x.__bb&&Math.hypot(x.g.position.x-o.g.position.x,x.g.position.z-o.g.position.z)<3.4;
 if(M.job)try{bnJobHome(o,M,d);}catch(e){softErr('born',e);}
 const q=M.q;if(q&&q.alive&&q.life&&q.life.act==='birthwait'&&q.life.with===o&&!q.held&&!q.air){if(K.length>1&&near(q))bnTake(q,o,K.pop());
  else{const ql=q.life;try{npcLeave(q);}catch(e){}q.lpose=null;ql.act='home';ql.stage='go';ql.with=null;vSetGo(q,d.x+Rn(.6,1),d.z+Rn(-.5,.5),'walking home with '+o.spec.name+(K.length?' and '+bnIt(M.n):''),false);ql.until=T+50+Math.hypot(d.x-q.g.position.x,d.z-q.g.position.z)/Math.max(.5,strollV(q))*2.2;}}
 const w=M.mw;if(w&&w!==q&&near(w)){if(K.length>1)bnTake(w,o,K.pop());else{try{npcLeave(w);}catch(e){}w.life.stage='idle';w.life.act=null;w.life.wait=T+Rn(2,5);}}}
/* set down on its own blanket, by the crib */
function bnSetDown(b,p,r){try{const pl=bnCrib(b);if(b&&pl&&b.alive&&!b.held&&!b.air&&!b.carried&&Math.hypot(pl.d.x-p.x,pl.d.z-p.z)<(r||6.5)){const w=bbKind(b.spec)==='new'?nurInCrib(b,pl):pl.d;b.g.position.set(w.x,gY(w.x,w.z),w.z);b._hx=null;b.target=null;}}catch(e){}}
function bnHomeEnd(o){const l=o.life,M=o.__bb,K=(M&&M.kids.slice())||[];bnDrop(o);o.target=null;l.stage='idle';l.act=null;l.wait=T+Rn(3,6);if(K.length){l.label='home with '+bnIt(M.n||1);if(!(M.of&&!(M.of.spec.partner===o.spec.name))&&routine().ph!=='night')o.forcePlan='fam';}for(const b of K)bnSetDown(b,o.g.position);
 if(K.length&&!(M&&M.of)&&here()&&Math.random()<.4)evSay(o,pick(M.n>1?['Home. All of us. Nobody make a sound.','Here we are. One crib each, and no arguing.']:['Here we are. Home.','This is where you live, little one.','Home. Now sleep, the both of us.']),2.6);}
/* a little one left sitting somewhere (put down in a hurry, dragged away, its mother in jail or gone): somebody of the family comes and fetches it. Unseen, 32-sense.js has it back in its crib by itself */
function bnFetch(){for(const C of SNS.cribs.values()){const b=C.b,d=C.pl&&C.pl.d;if(!b||!d||!b.alive||b.held||b.air||b.carried||b.downT>0||b.__pair||b.__ev||b.__sea||b.__wet){if(b)b.__bnL=0;continue;}
  const p=b.g.position;if(Math.hypot(p.x-d.x,p.z-d.z)<3.6||b.__tod){b.__bnL=0;continue;}if(!b.__bnL||b.__bnL>T){b.__bnL=T;continue;}if(T-b.__bnL<9||(BN.jh&&BN.jh.b===b)||[...BN.car].some(x=>x.__bb&&x.__bb.b===b))continue;
  const hs=b.spec.homeShared,N=[b.spec.mom,b.spec.mother,...famParents(b),typeof hs==='string'?hs:''].filter(Boolean),ok=o=>!isKid(o)&&!isBaby(o)&&bnFit(o)&&!/^(jail|arrest|crime|crimeflee|birth|birthwait|cpl|bnhome)$/.test(o.life.act||''),D=o=>Math.hypot(o.g.position.x-p.x,o.g.position.z-p.z);
  let w=null;for(const o of people())if(o!==b&&N.includes(o.spec.name)&&ok(o)&&D(o)<FARHOME&&(!w||D(o)<D(w)))w=o;
  if(!w&&T-b.__bnL>45)for(const o of people())if(o!==b&&ok(o)&&f57Loose(o)&&D(o)<60&&(!w||D(o)<D(w)))w=o;                                     // no family left who could: the nearest who has time
  if(!w)continue;try{npcLeave(w);}catch(e){}w.lpose=null;w.seated=false;w.lifeAnim=null;w.lifeOnce=false;w.__bb={st:'fetch',kids:[],q:null,n:1,b,t:T};BN.car.add(w);const l=w.life;l.act='bnhome';l.stage='go';l.with=null;l.sub=null;l.haul=null;l.wait=0;bnFetchGo(w);return;}}
function bnFetchGo(o){const M=o.__bb,p=M.b.g.position,l=o.life;M.x=p.x;M.z=p.z;const h=Math.hypot(o.g.position.x-p.x,o.g.position.z-p.z)||1;vSetGo(o,p.x+(o.g.position.x-p.x)/h*.55,p.z+(o.g.position.z-p.z)/h*.55,'going to fetch the baby',h>14);l.act='bnhome';l.stage='go';l.until+=30;}
function bnFetching(o,end){const M=o.__bb,b=M.b,l=o.life,C=SNS.cribs.get(b.id),d=C&&C.pl&&C.pl.d,p=b.g.position,off=()=>{bnDrop(o);if(l.act==='bnhome'){l.stage='idle';l.act=null;l.wait=T+Rn(1,3);o.target=null;}};
 if(l.act!=='bnhome'||!b.alive||b.held||b.air||b.carried||!d||Math.hypot(p.x-d.x,p.z-d.z)<3.2){off();return;}
 if(Math.hypot(o.g.position.x-p.x,o.g.position.z-p.z)<1.3){const K=[b];for(const c of SNS.cribs.values()){const x=c.b;if(K.length<3&&x&&x!==b&&x.alive&&!x.held&&!x.air&&!x.carried&&c.pl&&c.pl.d&&Math.hypot(c.pl.d.x-d.x,c.pl.d.z-d.z)<6&&Math.hypot(x.g.position.x-p.x,x.g.position.z-p.z)<4&&Math.hypot(x.g.position.x-c.pl.d.x,x.g.position.z-c.pl.d.z)>3.6)K.push(x);}
  for(const x of K){x.carried=true;x.target=null;x.__crib=null;x.__bnL=0;x.__bnA=null;x.__bnT=T;x.__bnF=x.g.position.clone();if(x.life){x.life.act='carried';x.life.stage='do';x.life.label='in '+o.spec.name+'\'s arms';}}
  M.kids=K;M.n=K.length;bnGoHome(o);if(K.length===1)l.label='carrying the baby home';return;}
 if(end){if((M.tr=(M.tr||0)+1)>3)off();else bnFetchGo(o);return;}
 if(Math.hypot(p.x-M.x,p.z-M.z)>1)bnFetchGo(o);}
/* ---------- the birth itself: the baby comes out between her legs at the foot of the bed, head first. Whoever brought it into the world lifts it,
   holds it a moment and lays it on her; with nobody there it is she who takes it up. Twins and triplets come one after the other. ---------- */
const BX={a:new THREE.Vector3(),b:new THREE.Vector3(),c:new THREE.Vector3(),p:new THREE.Vector3(),q:new THREE.Quaternion(),e:new THREE.Euler(0,0,0,'YXZ'),tp:new THREE.Vector3(),tq:new THREE.Quaternion()};
function bxDoc(M,at){const x=M.mw,l=x&&x.life;return x&&x.alive&&l&&x.model&&!x.held&&!x.air&&!x.carried&&!x.__ev&&!(x.downT>0)&&!(x.dying>0)&&l.act==='birthwait'&&l.stage==='do'&&Math.hypot(x.g.position.x-at.x,x.g.position.z-at.z)<2.4?x:null;}
function bxOff(M){const x=M&&M.mw;if(x&&x.__bxA){x.__bxA=0;if(x.lpose==='hold')x.lpose=null;}}
function bnOut(o,M,b,V,k,y){const X=b.__bx,g=b.g,J=V.b,sy=Math.sin(y),cy=Math.cos(y);BX.tp.copy(g.position);BX.tq.copy(g.quaternion);                  // where it ends up: on her
 const hip=(J.pelvis||J.spine_01).getWorldPosition(BX.a),ft=BX.b;if(J.foot_l&&J.foot_r){J.foot_l.getWorldPosition(ft);ft.add(J.foot_r.getWorldPosition(BX.c)).multiplyScalar(.5);}else ft.set(hip.x+sy*.8*k,hip.y,hip.z+cy*.8*k);
 const D=bxDoc(M,ft),place=ph=>{                                                                                                                   // the place that belongs to each step
  if(ph<2||ph===5){const f=ph?X.f:-.28;BX.p.set(hip.x+(ft.x-hip.x)*f,ph?ft.y+.03*k:hip.y,hip.z+(ft.z-hip.z)*f);BX.e.set(-1.45,y+Math.PI,0);BX.q.setFromEuler(BX.e);}        // still inside her; then out between her feet
  else if(ph<4&&D){const A=vBones(D).b,L=[A.hand_l,A.hand_r,A.lowerarm_l,A.lowerarm_r],yd=D.g.rotation.y,s=((b.model&&b.model.scale.y)||.38)*.7;let n=0;BX.p.set(0,0,0);for(const j of L)if(j){BX.p.add(j.getWorldPosition(BX.c));n++;}
   if(n)BX.p.multiplyScalar(1/n);else BX.p.set(D.g.position.x+Math.sin(yd)*.3,D.g.position.y+1.1,D.g.position.z+Math.cos(yd)*.3);BX.p.x+=Math.cos(yd)*s;BX.p.y+=.05;BX.p.z-=Math.sin(yd)*s;BX.e.set(-1.15,yd+Math.PI/2,0);BX.q.setFromEuler(BX.e);}
  else{BX.p.copy(BX.tp);BX.q.copy(BX.tq);}};
 if(!X.ph){place(0);g.position.copy(BX.p);g.quaternion.copy(BX.q);if(T<X.t)return;X.ph=1;X.t0=T;X.f=D?.92:.8;X.pf.copy(BX.p);X.qf.copy(BX.q);
  if(here())try{b.__cry=1;npcSay(b,pick(['Waaah!','Waaaaah!','Uh-waaah!']),3,true);}catch(e){}b.__cry=0;return;}
 if((X.ph===2||X.ph===3)&&!D){X.ph=6;X.t0=T;X.pf.copy(g.position);X.qf.copy(g.quaternion);}                                                       // taken away in the middle of it: the baby goes to its mother
 const ph=X.ph,e=clamp((T-X.t0)/(ph===1?2.6:ph===2?1:ph===3?3.2:ph===4?1.2:ph===5?.8:1.7),0,1),s=e*e*(3-2*e);place(ph);
 if(ph===3||ph===5){g.position.copy(BX.p);g.quaternion.copy(BX.q);}else{g.position.lerpVectors(X.pf,BX.p,s);g.quaternion.copy(X.qf).slerp(BX.q,s);if(ph===4||ph===6)g.position.y+=Math.sin(Math.PI*s)*(ph===6?.26:.1)*k;}
 if(D){if(ph===1){if(!M.kids.some(c=>c!==b&&c.__bx&&c.__bx.ph>=2&&c.__bx.ph<=4)){evFace(D,ft.x,ft.z);if(D.__bxA!==1){D.__bxA=1;D.lpose=null;vAnim(D,'pick','interact');}}}                                          // reaching for it, then holding it
  else if(ph>=2&&ph<=4){if(ph<4||s<.55)lpSet(D,'hold');else if(D.lpose==='hold')D.lpose=null;if(D.__bxA!==2){D.__bxA=2;vAnim(D,'idle','idle');}}}
 if(e<1)return;X.pf.copy(BX.p);X.qf.copy(BX.q);X.t0=T;
 if(ph===1){X.ph=D&&!M.kids.some(c=>c!==b&&c.__bx&&c.__bx.ph>=2&&c.__bx.ph<=4)?2:5;
  if(M.line&&!M.kids.some(c=>c!==b&&c.__bx&&c.__bx.ph<1)){const t=M.line;M.line=null;if(D&&X.ph===2&&here())evSay(D,t,2.8);}}                       // the word that goes with it, once the last one is out
 else if(ph===2||ph===3)X.ph=ph+1;else if(ph===5)X.ph=6;
 else{b.__bx=null;const x=M.mw,xl=x&&x.life;if(x&&x.__bxA){x.__bxA=0;if(x.lpose==='hold')x.lpose=null;
   if(xl&&xl.act==='birthwait'){vAnim(x,'fold','idle');if(!M.kids.some(c=>c.__bx)){xl.label='at the bedside, looking at '+bnIt(M.n);if(!M.keep)xl.until=Math.min(xl.until,T+Rn(3,6));}}}}}
function bnCarry(){for(const o of BN.car){const M=o.__bb;if(!M){BN.car.delete(o);continue;}const l=o.life;
  if(!o.alive||!l||o.dying>0||o.__ev||o.__pair||/^(jail|arrest)$/.test(l.act||'')&&l.stage==='do'){bnDrop(o);continue;}
  if(o.held||o.air||o.downT>0){if(M.st==='fetch'){bnDrop(o);continue;}if(M.st!=='home'){bnOff(o);o.seated=false;o.lifeAnim=null;M.st='home';l.stage='idle';l.act=null;l.label='';l.wait=T+2;}M.off=T;}      // the hand takes them all together, and she goes on home from there
  else if(M.st==='fetch'){bnFetching(o);if(o.__bb!==M||!M.kids.length)continue;}
  else if((M.st==='rest'||M.st==='up')&&M.kids.length&&(l.act!=='rest'||l.stage!=='do')){bnOff(o);o.seated=false;o.lifeAnim=null;M.st='home';M.off=T;}             // called out of bed all the same: she takes them along, nobody is left behind
  if(M.st==='rest'){if(l.act!=='rest'||l.stage!=='do'||!o.seated){bnDrop(o);continue;}if(T>=M.t1&&(M.kids.length||T>=M.t1+10)){bnGetUp(o);}}
  else if(M.st==='up'){if(l.act!=='rest'||l.stage!=='do'||o.seated){bnDrop(o);continue;}if(T>=M.t2)bnGoHome(o);}
  else if(l.act!=='bnhome'){if(!M.off)M.off=T;if(T-M.off>90||o.seated||l.act==='sleep'||o.g.visible===false){bnDrop(o);continue;}       // called away on the way home: the baby stays on her arm,
   if(l.stage==='idle'&&!o.talking){M.off=0;bnGoHome(o);}}                                                                       // and she goes on as soon as she is free
  else M.off=0;
  if(!M.kids.length)continue;if(M.kids.some(b=>!b.alive||b.held||b.air||!b.carried||!bnMine(b))){for(const b of M.kids)if(b.__bx&&(!b.alive||b.held||b.air||!b.carried||!bnMine(b))){b.__bx=null;bxOff(M);}for(const b of M.kids)if(b.alive&&(b.held||b.air)&&bnMine(b))b.carried=false;M.kids=M.kids.filter(b=>b.alive&&!b.held&&!b.air&&b.carried&&bnMine(b));if(!M.kids.length){if(o.lpose==='hold')o.lpose=null;continue;}}
  let V=null;try{V=o.model?vBones(o):null;}catch(e){}const bo=V&&(M.st==='rest'?(V.b.spine_01||V.b.spine_02):(V.b.spine_03||V.b.spine_02)),K=M.kids,n=K.length,y=o.g.rotation.y,sy=Math.sin(y),cy=Math.cos(y);
  if(!bo){const p=o.g.position;for(const b of K){b.target=null;b.g.position.set(p.x,p.y+(M.st==='rest'?.5:.95),p.z);}continue;}const c=bo.getWorldPosition(BN.v||(BN.v=new THREE.Vector3())),k=(o.model.scale.y||1);
  if(M.st==='rest')K.forEach((b,i)=>{const e=(i-(n-1)/2)*.27*k;b.target=null;b.g.rotation.order='YXZ';b.g.rotation.set(-1.32,y,0);const dn=b.bb?.2*k:0,up=b.bb?.06*k:0;b.g.position.set(c.x+cy*e+sy*dn,c.y+(n>1&&Math.abs(e)>.05?.05:.11)*k+up,c.z-sy*e+cy*dn);bnSit(b);if(b.__bx)try{bnOut(o,M,b,V,k,y);}catch(er){b.__bx=null;softErr('born',er);}});       // lying on her, head toward hers (under her chin, not on her face), side by side
  else{lpSet(o,'hold');let px=c.x+sy*.3*k,py=c.y-.22*k,pz=c.z+cy*.3*k;const A=[V.b.hand_l,V.b.hand_r,V.b.lowerarm_l,V.b.lowerarm_r];
   if(A[0]&&A[1]&&A[2]&&A[3]){const u=BN.u||(BN.u=new THREE.Vector3());px=py=pz=0;for(const j of A){j.getWorldPosition(u);px+=u.x;py+=u.y;pz+=u.z;}px/=4;py=py/4+.05;pz/=4;}                 // across her two forearms,
   K.forEach((b,i)=>{const s=((b.model&&b.model.scale.y)||.38)*.7,q=i%2?-1:1,up=i?.13:0,f=i?.06:0;b.target=null;if(b.__bx){b.__bx=null;bxOff(M);}b.g.rotation.order='YXZ';b.g.rotation.set(-1.15,y+q*Math.PI/2,0);b.g.position.set(px+cy*s*q+sy*f,py+up,pz-sy*s*q+cy*f);bnSit(b);      // head in the crook of one arm; the second the other way round
    if(b.__bnT!=null){const e=(T-b.__bnT)/.6;if(e>=1||e<0){b.__bnT=null;b.__bnF=null;}else b.g.position.lerpVectors(b.__bnF,b.g.position,e*e*(3-2*e));}});}}}

/* ---------- Job, when it is his: he comes running, waits at the bedside, and walks home with them ---------- */
function bnJobNear(p,r){return !!p&&!S.dead&&KS.mode==='normal'&&Math.hypot(KS.pos.x-p.x,KS.pos.z-p.z)<r;}
function bnJobFree(){const c=CONV.on||CONV.plan;return !((c&&(c.a==='job'||c.b==='job'))||S.dead||KS.mode!=='normal'||KS.riding||KS.fight||KS.convo||KS.inCave||DRM.on||CAVE.on||SPACE.on||(SPACE.alt||0)>=2||bnRomNight()||AI.busy||eveHold()||playerChatting()||OBJ.list.some(o=>o.hostile&&o.alive&&Math.hypot(o.g.position.x-KS.pos.x,o.g.position.z-KS.pos.z)<32));}
/* a flirt or a walk is dropped for this (the game keeps that marked as going on for up to a minute after it is over); only a night together is not broken into */
function bnRomNight(){return !!(ROM.busy&&FADE&&FADE.classList.contains('on'));}
function bnRomDrop(){if(!ROM.busy||bnRomNight())return;ROM.busy=false;for(const q of people())if(q.life&&q.life.act==='romance')q.life.until=Math.min(q.life.until||0,T+1);}
function bnJobOn(){return !!(KS.cur&&KS.cur.bn)||KS.queue.some(a=>a.bn);}
function bnJobQ(...a){const n=KS.queue.length;Q(...a);for(let i=n;i<KS.queue.length;i++)KS.queue[i].bn=1;}
function bnJobSpot(B){if(B.H)return bldWorld(B.H,B.sp[0]+.75,B.sp[1]+.9);const h=Math.hypot(B.d.x,B.d.z)||1,x=-B.d.x/h,z=-B.d.z/h;return {x:B.d.x+x*1.3+z*.7,z:B.d.z+z*1.3-x*.7};}
function bnJobLive(B){const M=B.o.__bb;return FAM57.busy===B||!!(M&&M.job===B&&M.st==='rest');}
function bnJobStay(B){if(!bnJobLive(B)||!bnJobFree()||KS.queue.length)return;bnJobQ(A.wait(2),A.fn(()=>bnJobStay(B)));}          // a few seconds at a time, so that he is free the moment you speak to him
function bnJobCome(B){if(bnJobOn()||!bnJobFree())return;const p=bnJobSpot(B),d=Math.hypot(KS.pos.x-p.x,KS.pos.z-p.z);if(d>FARHOME)return;bnRomDrop();
 if(KS.sleeping){if(!B.wk){B.wk=1;wake(false);}return;}
 if(KS.cur||KS.queue.length){if(d>1.2&&RT-(TALK.chatT||-1e9)>45)clearQ();else return;}
 if(RTN.jin){const j=RTN.jin;RTN.jin=null;if(Math.hypot(KS.pos.x-j.bx,KS.pos.z-j.bz)<1){KS.pos.x=j.x;KS.pos.z=j.z;}}
 if(!B.told){B.told=1;if(d>3)think('🍼',pick(['It is time. The baby is coming!','Now? Now! Where are my boots?','She has started. I have to be there.']));}
 bnJobQ(...toStand());if(d>.8)bnJobQ(A.walk(p.x,p.z,.2,d>6));bnJobQ(A.fn(()=>{facePoint(new THREE.Vector3(B.d.x,0,B.d.z));bnJobStay(B);}));}
function bnJobTick(){if(BN.jh)bnJobBack();const B=FAM57.busy&&FAM57.busy.job?FAM57.busy:BN.jb;if(!B)return;BN.jb=B;if(!bnJobLive(B)){BN.jb=null;return;}bnJobCome(B);
 if(FAM57.busy===B&&B.t1&&T>B.t1-3&&T-B.t0<100&&bnJobOn()&&!bnJobNear(B.d,2.6)){B.t1=T+4;B.o.life.until=B.t1+60;}}                 // he is on his way: she holds on until he is there
function bnJobGlad(o,L){const J=heirName(),n=L.length,N=L.map(b=>b.spec.name).join(n>2?', ':' and '),B=BN.jb,by=!!(B&&B.o===o&&bnJobNear(B.d,4));
 setEmotion('joyful',3,1800);if(by&&bnJobFree()){const w=KS.queue.every(a=>a.bn);if(w&&!KS.cur||w&&KS.cur.bn){clearQ();facePoint(new THREE.Vector3(B.d.x,0,B.d.z));doAct('cheer');}}
 if(here())reactAI(J+' just became a father'+(n>1?' of '+(n>2?'triplets':'twins'):'')+'. '+o.spec.name+' has had '+(n>1?'them':'his '+(L[0].spec.gender==='female'?'daughter':'son'))+': '+N+'. '+(by?'He was at her side, and sees '+(n>1?'them':'the baby')+' for the first time now.':'He was not there for it and has only just heard.'),2.2,true);}
function bnJobHome(o,M,d){const p=o.g.position;BN.jb=null;if(!bnJobNear(p,4)||!bnJobFree()||KS.sleeping)return;clearQ();let b=null;
 if(M.kids.length>1&&!JCARRY.o){b=M.kids[M.kids.length-1];b.carried=false;if(jcarryStart(b)){M.kids.pop();JCARRY.max=600;}else{b.carried=true;b=null;}}
 bnJobQ(...toStand(),A.wait(b?2.4:1.2),...(b?[]:[A.walk(d.x+.7,d.z+.3,.35),A.wait(2)]));if(b){BN.jh={b,d,n:0,t:T};bnJobStep(BN.jh);}}
/* with one of them in his arms: on he goes until he is at their door. Called away on the road, he comes back for the baby */
function bnJobStep(R){bnJobQ(A.walk(R.d.x+.7,R.d.z+.3,.35),A.fn(()=>{if(BN.jh!==R||JCARRY.o!==R.b)return;if(!bnJobNear(R.d,3.5)&&R.n++<6){bnJobStep(R);return;}BN.jh=null;jcarryEnd(true);bnSetDown(R.b,KS.pos);bnJobQ(A.wait(2));}));}
function bnJobBack(){const R=BN.jh,b=R.b,pl=bnCrib(b),mine=JCARRY.o===b;if(!b.alive||b.held||b.air||b.oheld||(b.carried&&!mine)){BN.jh=null;return;}
 const p=b.g.position,free=bnJobFree()&&!KS.sleeping&&!bnJobOn()&&!KS.cur&&!KS.queue.length;if(mine){if(free)bnJobStep(R);return;}
 if(pl&&Math.hypot(p.x-pl.d.x,p.z-pl.d.z)<6.5){BN.jh=null;bnSetDown(b,p);return;}
 if(b.life)b.life.wait=Math.max(b.life.wait||0,T+4);b.target=null;                                                                 // the little one waits where he put it down
 if(T-R.t>300||T-R.t>100&&b._vis===false){BN.jh=null;bnSetDown(b,p,1e9);return;}
 if(free&&!JCARRY.o&&R.n<8&&Math.hypot(p.x-KS.pos.x,p.z-KS.pos.z)<80){R.n++;bnJobQ(...toStand(),A.walk(p.x+.5,p.z+.35,.35),A.fn(()=>{if(BN.jh===R&&!JCARRY.o&&jcarryStart(b)){JCARRY.max=600;bnJobStep(R);}}));}}

/* ---------- once, for a village that has waited a long time: a few who are already on their way, at different months ---------- */
function bnSeed(){const M=bnMem();if(M.v)return;const P=people();if(!P.length)return;M.v=2;if(P.length<12)return;const room=clamp(Math.round(bnWeek(P.length)*3/7),1,5)-bnCount();if(room<=0)return;
 const at=[1,.8,.55,.32,.12];for(let i=0;i<room;i++){const c=bnNext();if(!c||c[1]==='job')break;const [o,q]=c,s=o.spec,m=bnMany();s.due=NOW()+(i===0?Rn(20,38)*6e4:(1-at[i]+Rn(-.04,.04))*BN.term);s.dueBy=q.spec.name;if(m>1)s.many=m;
  try{FAM57.log.push(['seed',s.name]);addNews('🤰',s.name+' is expecting a child with '+q.spec.name+'.');}catch(e){}}
 try{saveSoon();}catch(e){}}
/* ---------- the doctor (or whoever came in a doctor's place) sees her through it ----------
   Busy hands at the foot of the bed, a word now and then; and if she is on the bed before the doctor has got there, the baby waits a little. */
const BN_SAY=['Breathe. Slow and steady.','You are doing well. Nearly there.','One more. That is it.','Good. Good. Keep going.','I have got you. Again, now.'];
function bnDoc(){const B=FAM57.busy;if(!B||!B.H||!B.mw||RT<(B.dT||0))return;B.dT=RT+.8;const x=B.mw,l=x.life,o=B.o,ol=o&&o.life;if(!x.alive||!l||l.act!=='birthwait'||!ol||ol.act!=='birth'||ol.stage!=='do'||!B.t1)return;
 if(l.stage==='go'){if(B.held||x.held||x.air)return;B.held=1;const d=Math.hypot(x.g.position.x-B.d.x,x.g.position.z-B.d.z),t=T+Math.min(150,d/Math.max(.6,strollV(x))+8);if(t>B.t1){B.t1=t;ol.until=Math.max(ol.until,t+60);}return;}
 if(l.stage!=='do'||x.held||x.air||T<(B.tn||0))return;B.tn=T+Rn(3.5,6);evFace(x,B.d.x,B.d.z);vAnim(x,pick(['interact','pick','interact','idle']),'idle');l.label='seeing '+o.spec.name+' through the birth';
 if(!B.said&&B.t1-T<24){B.said=1;if(here()&&Math.random()<.5)evSay(x,pick(BN_SAY),2.6);}}
{const f=bnTick;bnTick=function(){try{bnDoc();}catch(e){softErr('born',e);}return f.apply(this,arguments);};}
/* ---------- the round: who is due, who should be seen ---------- */
function bnTick(){if(RT>=BN.bt){BN.bt=RT+1.5;bnBellies();}if(RT<BN.t)return;BN.t=RT+10;if(!here()||S.dead||!people().length)return;bnMig();{const l=mem.life;if(l&&(l.babyDue||l.pendingBirth)){bnJobMig();if(l.pendingBirth||(l.babyDue&&NOW()>l.babyDue))bnHeroBirth();}}if(!BN.hold)BN.hold=RT+40;if(RT<BN.hold)return;bnSeed();if(!window.__NOAUTO||BN.test)bnPlan();
 for(const o of [...BN.beds.keys()])if(!((FAM57.busy&&FAM57.busy.o===o)||(o.__bb&&o.__bb.st==='rest'))||!o.alive)bnOff(o);                 // a bed nobody is on any more is free again
 const ph=routine().ph,now=NOW();
 for(const o of people()){const s=o.spec;if(!s.due||s.gender!=='female')continue;
  if(now>=s.due){if(o.__pair&&!FAM57.busy&&typeof TOUCH!=='undefined'&&TOUCH.cur===o.__pair&&now-s.due>15e3)tEnd();if(FAM57.busy||!bnFit(o))continue;const q=s.dueJob?null:f57Partner(o);
   if(bnPlace(o)){if(f57Labour(o,q))BN.hold=RT+30;}else if(!q){if(ph!=='night')f57Labour(o,null);else if(now-s.due>10*36e5)f57Born(o,null);}      // (with a partner and no hospital, the old way sees to it)
   continue;}
  if(ph!=='night'&&RT>(o.__bnC||0)&&bnFrac(s)>.14){o.__bnC=RT+Rn(240,600);if(Math.random()<.3&&f57Loose(o)&&twFree(o)){const H=bnHosp(o,260);if(H&&bnBed(H,o)>=0){o.__bnC=RT+Rn(1500,3000);twSend(o,H,'checkup');}}}}}
{const f=updObjects;updObjects=function(dt){f.apply(this,arguments);try{if(running){bnTick();if(BN.car.size)bnCarry();if(SNS.cribs.size&&(T>=BN.ft||BN.ft>T+9)){BN.ft=T+3;bnFetch();}if((FAM57.busy||BN.jb||BN.jh)&&T>=BN.jt){BN.jt=T+1.5;bnJobTick();}else if(BN.jt>T+3)BN.jt=0;}}catch(e){softErr('born',e);}};}
setTimeout(()=>{try{Object.assign(window.__JOB,{BN,bnFrac,bnMonth,bnCount,bnPlan,bnAway,bnMig,bnJobMig,bnNext,bnWeek,bnBellies,bnSeed,bnTick,bnPlace,bnHosp,bnCarry});}catch(e){}},0);
