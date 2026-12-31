/* ================= a day with a shape: breakfast at home, a trade with a reason, supper with the family =================
   Weekdays: home, work, a break at midday, work, an hour to oneself, home. Weekends and the great holidays: the family first. Children go to school on weekday mornings.
   A trade is a chain of steps with somebody at the end of it: wood goes to a stove, fish to a cook, a mended tool to whoever needs it.
   On a person: spec.nw = when they came (nothing decided yet), spec.ap = who is teaching them a trade. ================= */
const RTN={hh:new Map(),hT:0,fs:new Map(),desk:0,gT:0,kT:0,pT:40,jT:0,jD:'',jA:'',jobAt:null,log:[]};
const rtnH=(o,k)=>(hashStr((o.spec.name||'')+o.id+k)%1000)/1000;
const rtnLog=(...a)=>{RTN.log.push([Math.round(RT),...a]);if(RTN.log.length>120)RTN.log.splice(0,40);};
/* ---------- who lives with whom ---------- */
function rtnKey(o){const s=o&&o.spec;if(!s||!s.home)return null;const hs=s.homeShared;if(typeof hs==='string'&&/^[bo]\d+$/.test(hs))return hs;const r=homeRec(o);return r&&r.owner?'h'+r.owner.id:null;}
function rtnHouse(){if(RT<RTN.hT)return RTN.hh;RTN.hT=RT+8;const M=new Map();for(const o of people()){if(o.spec.visitor||o.spec.incarnate)continue;const k=rtnKey(o);if(!k)continue;const L=M.get(k);if(L)L.push(o);else M.set(k,[o]);}return RTN.hh=M;}
function rtnOf(o){const k=rtnKey(o);return k?(rtnHouse().get(k)||[o]).filter(q=>q.alive):[o];}
function rtnFam(o){return rtnOf(o).filter(q=>q!==o&&!lwIn(q));}
/* ---------- the calendar ----------
   Saturday, Sunday and the great holidays are free: nobody works, no school is kept (on New Year's Day the children used to sit at their desks and the bank was open).
   On the last day of the year and on Christmas Eve there is no school either, and the work is put down at two in the afternoon */
const CAL={t:0,we:false,sun:false,hol:false,half:false};
function calOf(d){const w=d.getDay(),m=d.getMonth(),n=d.getDate(),hol=(m===0&&n===1)||(m===11&&n===25)||(m===10&&w===4&&n>=22&&n<=28),we=w===0||w===6||hol;return {we,sun:w===0,hol,half:!we&&m===11&&(n===24||n===31)};}
function calNow(){if(RT>=CAL.t||CAL.t>RT+2){Object.assign(CAL,calOf(new Date(NOW())));CAL.t=RT+1;}return CAL;}
/* doors that stay shut on a great holiday, and from two in the afternoon on the two short days: nobody goes to the bank on New Year's Day. Who serves food and drink stays open, and so do the hospital, the guard and the market */
const CAL_SHUT=/^(bank|office|factory|court|capitol|college|lib|elec|sim|smith)$/;
function calShut(k){const c=calNow();return (c.hol||(c.half&&routine().hr>=14.2))&&CAL_SHUT.test(k||'');}
/* ---------- what part of the day it is for this one ---------- */
const RTN_DUTY=/^(guard|doctor|healer|cook|baker|innkeeper|pastor|jailer|musician|nurse|firefighter)$/;
function rtnLate(o){return isKid(o)?0:rtnH(o,'bed')*(isElder(o)?.5:1.7);}
function rtnBlock(o){const r=routine(),h=r.hr,s=o.spec,c=calNow(),we=c.we,half=c.half,of=(rtnH(o,'hour')-.5)*.9;
 if(r.ph==='night')return h>12&&h<r.bed+rtnLate(o)?'late':'night';
 if(isKid(o)){if(h<r.wake+.9)return 'home';if(half&&h<16.6+of)return h<12?'play':h<13.6?'lunch':h<14.9||!rtnFam(o).length?'play':'family';if(!we&&h>=8.7&&h<13.2)return 'school';if(we&&h<16.4+of)return h<12?'play':h<13.6?'lunch':rtnFam(o).length?'family':'play';if(h<14.2+of)return 'lunch';return h<16.8+of?'play':'home';}
 const duty=RTN_DUTY.test(s.role||'')&&hashStr((s.name||'')+r.key)%3===0,F=rtnFam(o),out=(hashStr((F.length?rtnKey(o):s.name||'')+r.key+'out')%100)<(F.some(q=>isKid(q)||isBaby(q))?6:F.length?18:40);   /* a couple goes out together */
 if(we){if(h<r.wake+1.7+of)return 'home';if(duty&&h<16)return 'work';if(h<12)return c.sun?'sunday':'free';if(h<13.6)return 'lunch';if(h<16.4+of)return 'family';return out&&h<21?'out':'home';}
 if(h<r.wake+.8+of)return 'home';if(half&&s.role==='teacher'&&h<14.9)return h<12||h>=13?'free':'lunch';if(h<11.9+of*.4)return 'work';if(h<13+of*.4)return 'lunch';const end=(half?14:isElder(o)?14.8:16.7)+of;if(h<end)return 'work';if(h<end+.9)return 'free';if(half&&h<16.6+of)return 'family';return out&&h<21?'out':'home';}
/* ---------- plans ---------- */
const RTN_OPT=/^(wander|explore|errand|home|visit|social|stroll|rest|alone|lean|dance|firedance|gossip|music|fishing|chores|eathome|eat|work|play|kidplay|lantern|watch|garden|woodchop|worship|stretch|listen|fetch)$/;
const RTN_TOIL=/^(cook|bakes|barn|flour2?|feed|eggs|milk|shear|sell|preach|teachc|drop|project|codet?|writet?|exper|desk[wpn]?|(sow|tend|reap)\d)$/;
function rtnFree(o){const s=o&&o.spec;return !!(o&&o.alive&&o.person&&s&&o.life&&!s.visitor&&!s.incarnate&&!s.storyTag&&!isBaby(o)&&s.role!=='baby'&&!o.__ev&&!o.__story&&!o.__pair&&!lwIn(o)&&!nrSick(o)&&!((s.woundedUntil||0)>NOW()));}
function rtnTrade(o){const r=o.spec.role;return !!r&&!/^(villager|wanderer|none|child|baby)$/.test(r);}
function rtnClear(o){o.__cpl=null;o.__own=null;o.__bp=null;o.__amb=null;o.__lz=null;o._why=null;}
function rtnPlan(o,a){const b=rtnBlock(o);o.__rb=b;if(b==='night')return a;
 if(b==='late')return a==='sleep'&&(W.rain||0)<.5&&(W.snow||0)<.6?'fam':a;
 const why=a==='bgo'&&o.__bp?String(o.__bp.why||''):'',toil=RTN_TOIL.test(why),opt=RTN_OPT.test(a)||(a==='bgo'&&!/^(heal|wait)$/.test(why))||(a==='build'&&/^(home|family|out|lunch)$/.test(b));if(!opt)return a;
 if(o.__amb&&!/^(home|work)$/.test(a)&&Math.random()<.5)return a;                                                              // what somebody has set their heart on
 const wk=vtr(o).work||0,n=npcNeeds(o);
 switch(b){
  case 'work':if(a==='work'||toil||a==='fetch')return a;if(n.food<28)return a;if(!rtnTrade(o))return Math.random()<.5?'work':a;return Math.random()<(wk<-.4?.5:isElder(o)?.55:.84)?'work':a;
  case 'lunch':if(a==='eat')return a;if(Math.random()<.5)return 'fam';{const B=bldOne('eat');if(B&&Math.random()<.4&&Math.hypot(B.x-o.g.position.x,B.z-o.g.position.z)<(LBIG?260:55)){rtnClear(o);o.__bp={a:'bgo',b:B.id,why:'dine'};return 'bgo';}}return isKid(o)||a!=='work'?a:'fam';
  case 'school':return rtnClassroom()?'school':a==='work'?'play':a;
  case 'play':return a==='home'||a==='eathome'?'play':a;
  case 'sunday':if(villagerFaith(o)>25&&(SHRINE.g||TOWNG.chapel)&&Math.random()<.45)return 'worship';return a==='work'||toil?(Math.random()<.5?'fam':'visit'):a;
  case 'free':if(a==='work'||toil)return !calNow().hol&&!CAL.half&&Math.random()<.35?a:pick(['social','stroll','visit','fam']);return a;
  case 'out':if(a==='work'||toil||/^(home|eathome|chores|garden)$/.test(a)){const B=bldOne('tavern');if(B&&Math.random()<.6){rtnClear(o);o.__bp={a:'bgo',b:B.id,why:'drink'};return 'bgo';}return pick(['social','visit','firedance','stroll']);}return a;
  case 'home':if(RTN_DUTY.test(o.spec.role||'')&&a==='work'&&Math.random()<.35)return a;if(!isKid(o)&&!rtnFam(o).length&&routine().ph==='evening'&&Math.random()<.42)return a==='social'||a==='visit'||a==='stroll'?a:'visit';return Math.random()<.9?'fam':a;
  case 'family':return Math.random()<.86?'fam':a;}
 return a;}
/* a trade in the middle of a chain goes on to its next step */
function rtnChain(o){const j=o.__jb;if(!j)return null;if(T-j.t>460||npcNeeds(o).food<20||!/^(work|lunch|free)$/.test(rtnBlock(o))){o.__jb=null;return null;}
 if(j.ph==='did'){j.ph='post';j.i=0;}const L=(JBS[j.r]||{})[j.ph]||[];if(j.ph==='pre'&&j.i>=L.length){j.ph='did';return 'work';}if(j.ph==='post'&&j.i>=L.length){o.__jb=null;return null;}return 'job';}
{const _np=npcPlan;npcPlan=function(o){if(!o||o.forcePlan)return _np.apply(this,arguments);let ok=false;try{ok=rtnFree(o)&&(W.rain||0)<=.55&&(W.snow||0)<=.6;if(ok){const c=rtnChain(o);if(c){rtnClear(o);return c;}}else if(o.__jb)o.__jb=null;}catch(e){softErr('day chain',e);}
  const a=_np.apply(this,arguments);if(!ok)return a;try{const b=rtnPlan(o,a);if(b!==a&&b!=='bgo')rtnClear(o);
   if(b==='work'&&!o.spec.scold&&JBS[o.spec.role]&&Math.random()<.8){const J=JBS[o.spec.role];o.__jb={r:o.spec.role,ph:J.pre?'pre':'did',i:0,t:T};if(J.pre){rtnClear(o);return 'job';}}
   return b;}catch(e){softErr('day plan',e);}return a;};}

/* ---------- the trades: who is at the other end of the work ---------- */
const rtnNm=q=>q.spec.name||'a neighbour';
function rtnNear(o,f,max){const p=o.g.position;let b=null,bs=1e9;for(const q of people()){if(q===o||q.held||q.air||q.spec.visitor||q.spec.incarnate||isBaby(q)||lwIn(q)||!f(q))continue;const h=q.spec.home||q.g.position,d=Math.min(Math.hypot(h.x-p.x,h.z-p.z),Math.hypot(q.g.position.x-p.x,q.g.position.z-p.z));if(d>(max||48))continue;const k=d*.6+Math.random()*24;if(k<bs){bs=k;b=q;}}return b;}
const rtnRole=(o,re)=>rtnNear(o,q=>re.test(q.spec.role||''));
const rtnNeedy=o=>rtnNear(o,q=>nrSick(q)||isElder(q)||(q.spec.woundedUntil||0)>NOW()||rtnFam(q).some(isBaby));
/* bring something to somebody: to them if they are up and about, to their door if not */
function rtnTo(o,q,lab,x){if(!q)return null;const p=q.g.position,up=q.life&&q.life.act!=='sleep'&&!q.held&&Math.hypot(p.x-o.g.position.x,p.z-o.g.position.z)<50,an=Math.atan2(o.g.position.x-p.x,o.g.position.z-p.z),d=up?{x:p.x+Math.sin(an)*1.05,z:p.z+Math.cos(an)*1.05}:npcDoor(q);return Object.assign({x:d.x,z:d.z,fx:up?p.x:null,fz:p.z,lab:lab+' '+rtnNm(q),q,anim:'interact',dur:[6,10]},x||{});}
function rtnHome(o,lab,anim,x){if(!o.spec.home)return null;const h=nearHome(o,1.5,2.6),k=plcSpot(o,h[0],h[1],.7,10)||h;return Object.assign({x:k[0],z:k[1],lab,anim,dur:[11,18]},x||{});}
function rtnDoorOf(kinds,o){for(const k of kinds){const B=bldOne(k);if(!B||Math.hypot(B.x-o.g.position.x,B.z-o.g.position.z)>(LBIG?220:75))continue;const d=bldDoor(B,.95);return {x:d.x+Rn(-.4,.4),z:d.z+Rn(0,.4),fx:B.x,fz:B.z,n:'the '+B.K.n.toLowerCase()};}return null;}
function rtnBlockAt(o){const h=plcMine(o)[0];if(!h||!h.blk)return null;const a=Math.random()*TAU,k=plcSpot(o,h.blk.x+Math.sin(a)*1.05,h.blk.z+Math.cos(a)*1.05,.8,14);return k?{x:k[0],z:k[1],fx:h.blk.x,fz:h.blk.z}:null;}
const RTN_TOOL={woodcutter:['a sharpened axe','axe'],builder:['a new hammer','hammer'],smith:['a new hammer','hammer'],fisher:['new hooks','bag'],gardener:['a mended hoe','spear'],cook:['a mended pot','bucket'],guard:['a sharpened spear','spear'],baker:['a new peel','plank']};
const JBS={
 woodcutter:{pre:[o=>Math.random()<.35?rtnHome(o,'sharpening the axe','work',{prop:'axe',dur:[8,13]}):null],
  post:[o=>rtnTo(o,rtnRole(o,/^(cook|baker|smith)$/)||rtnNeedy(o),'taking firewood to',{prop:'logs',food:0})]},
 builder:{pre:[o=>{const k=rtnBlockAt(o);return k&&Object.assign(k,{lab:'picking out timber',anim:'pick',dur:[6,10]});}],
  post:[o=>rtnTo(o,rtnNear(o,q=>q.spec.home&&!q.spec.homeShared,34),'seeing whether the roof has held at',{prop:'hammer',atDoor:1})]},
 fisher:{pre:[o=>Math.random()<.4?rtnHome(o,'mending the nets','crouch',{dur:[12,20]}):null],
  post:[o=>rtnTo(o,rtnRole(o,/^(cook|merchant|innkeeper)$/)||rtnNeedy(o),'taking the catch to',{prop:'fish',food:12})]},
 cook:{pre:[o=>{const d=rtnDoorOf(['market','barn','ware','shop'],o)||(plcNear(CAMP.garden.x,CAMP.garden.z,2.4,o)<3?{x:CAMP.garden.x-1.6,z:CAMP.garden.z+Rn(-1,1),fx:CAMP.garden.x,fz:CAMP.garden.z,n:'the garden'}:null);return d&&Object.assign(d,{lab:'choosing what to cook at '+d.n,anim:'pick',prop:'basket',dur:[7,12]});}],
  post:[o=>rtnTo(o,rtnNeedy(o),'taking a hot meal to',{prop:'tray',food:34})]},
 gardener:{post:[o=>rtnTo(o,rtnRole(o,/^(cook|merchant|innkeeper)$/),'bringing vegetables to',{prop:'basket',food:8})]},
 forager:{post:[o=>rtnTo(o,Math.random()<.5?rtnNear(o,isKid,40):rtnNeedy(o),'taking berries to',{prop:'basket',food:16})]},
 baker:{post:[o=>rtnTo(o,rtnNeedy(o)||rtnNear(o,q=>rtnFam(q).length>1),'taking a warm loaf to',{prop:'loaves',food:26})]},
 smith:{pre:[o=>{const k=rtnBlockAt(o);return k&&Object.assign(k,{lab:'fetching charcoal for the forge',anim:'pick',prop:'bucket',dur:[6,10]});}],
  post:[o=>{const q=rtnRole(o,/^(woodcutter|builder|fisher|gardener|cook|guard|baker)$/),t=q&&RTN_TOOL[q.spec.role];return q&&t?rtnTo(o,q,'bringing '+t[0]+' to',{prop:t[1]}):null;}]},
 doctor:{post:[o=>rtnTo(o,rtnNeedy(o),'looking in on',{prop:'bag',heal:1,dur:[10,16]})]},
 healer:{pre:[o=>{const k=diskPointR(8,16),s=plcSpot(o,k[0],k[1],.9,14);return s?{x:s[0],z:s[1],lab:'picking herbs for the sick',anim:'pick',prop:'basket',dur:[10,16]}:null;}],post:[o=>rtnTo(o,rtnNeedy(o),'looking in on',{prop:'bag',heal:1,dur:[10,16]})]},
 teacher:{post:[o=>{const c=rtnNear(o,isKid,60),P=c&&rtnFam(c).find(q=>!isKid(q)&&!isBaby(q));return P?rtnTo(o,P,'talking about '+rtnNm(c)+'\'s lessons with',{anim:'talk',prop:'book',dur:[9,14]}):null;}]},
 guard:{post:[o=>rtnTo(o,rtnRole(o,/^(merchant|innkeeper|banker|jailer)$/)||rtnNeedy(o),'asking whether all is well with',{anim:'talk',prop:'spear',dur:[7,11]})]},
 merchant:{pre:[o=>{const d=rtnDoorOf(['ware','barn','bake'],o);return d&&Object.assign(d,{lab:'fetching goods from '+d.n,anim:'pick',prop:'sack',dur:[7,11]});}],
  post:[o=>{const d=rtnDoorOf(['bank'],o);return d?Object.assign(d,{lab:'taking the day\'s money to the bank',anim:'interact',prop:'bag',dur:[6,9]}):rtnHome(o,'counting the day\'s money','crouch',{dur:[9,14]});}]},
 musician:{pre:[o=>rtnHome(o,'going over a new tune','idle',{dur:[9,14]})],post:[o=>rtnTo(o,rtnNear(o,isKid,40),'teaching a tune to',{anim:'talk',dur:[10,16]})]},
 actor:{pre:[o=>rtnHome(o,'learning a part by heart','talk',{prop:'scroll',dur:[10,16]})]},
 athlete:{post:[o=>{const q=plcShore(o);return q?{x:q[0],z:q[1],fx:q[2],fz:q[3],lab:'cooling down by the water',anim:'crouch',dur:[9,14]}:null;}]},
 villager:{pre:[o=>{const m=rtnMaster(o);return m?rtnTo(o,m,'learning the trade from',{anim:'work',dur:[22,34],learn:1}):null;}]}};
function rtnMaster(o){const a=o.spec.ap;return a?people().find(q=>q.spec.name===a.n&&q.spec.role===a.r&&!lwIn(q))||null:null;}
function rtnStep(o){const j=o.__jb,l=o.life;while(j){const L=(JBS[j.r]||{})[j.ph]||[];if(j.i>=L.length)return false;const s=L[j.i](o);if(!s){j.i++;continue;}
  l.act='job';l.stage='go';l.with=s.q||null;l.sub=null;l.haul=null;l.js=s;if(s.fx!=null)plcFace(o,s.fx,s.fz);if(s.prop)vlProp(o,s.prop);plcGo(o,s.x,s.z,s.lab,false);if(/^(logs|sack|crate|basket|bucket)$/.test(s.prop||''))o.moveAnim=va(o,'carry')?'carry':null;return true;}return false;}
function rtnThere(o){const l=o.life,s=l.js||{},p=o.g.position;l.stage='do';o.moveAnim=null;l.until=T+Rn(...(s.dur||[8,14]));if(Math.hypot(s.x-p.x,s.z-p.z)>3.5&&!s.q){l.until=T+.5;o.lifeAnim='idle';return;}
 const q=s.q;if(q&&q.alive){const qp=q.g.position,d=Math.hypot(qp.x-p.x,qp.z-p.z),up=d<3.4&&q.life&&q.life.act!=='sleep'&&!q.held&&!q.air;s.met=up;if(up){o._yawT=Math.atan2(qp.x-p.x,qp.z-p.z);if(!s.learn&&q.life.stage==='do'&&!q.seated&&!q.__ev&&!q.moving){q._yawT=o._yawT+Math.PI;q.life.until=Math.max(q.life.until||0,s.anim==='talk'?l.until:T+4);}else if(s.anim==='talk'&&!s.learn&&(q.moving||q.life.stage!=='do'))l.until=Math.min(l.until,T+Rn(3,4.5));}
  else{   // whoever they came for is not here: after them once while they are up and near, and otherwise a knock at their door and on with the day (no talk to a closed door)
   if(!s.ch&&d<34&&q.life&&q.life.act!=='sleep'&&!q.held&&!q.air&&!lwIn(q)){s.ch=1;const a=Math.atan2(p.x-qp.x,p.z-qp.z);s.x=qp.x+Math.sin(a)*1.05;s.z=qp.z+Math.cos(a)*1.05;l.stage='go';plcGo(o,s.x,s.z,s.lab,false);return;}
   const h=npcDoor(q);o._yawT=Math.atan2(h.x-p.x,h.z-p.z);if(s.anim==='talk'){l.until=T+Rn(2.5,4);vAnim(o,'interact','idle');return;}}}
 else if(s.fx!=null)o._yawT=Math.atan2(s.fx-p.x,s.fz-p.z);
 if(s.anim==='talk')o.lifeAnim='talk';else vAnim(o,s.anim||'interact','interact');}
function rtnDone(o){const l=o.life,s=l.js,j=o.__jb;if(j)j.i++;if(!s)return;try{const q=s.q;if(q&&q.alive){if(s.met){bondAdd(o,q,s.learn?1.5:2);const a=npcNeeds(o),b=npcNeeds(q);a.social=Math.min(100,a.social+7);b.social=Math.min(100,b.social+7);}
   if(s.food)npcNeeds(q).food=Math.min(100,npcNeeds(q).food+s.food);
   if(s.heal){const h=5*36e5,now=NOW();for(const k of ['sickUntil','woundedUntil'])if(q.spec[k]>now)q.spec[k]=Math.max(now,q.spec[k]-h);}
   if(s.learn&&o.spec.ap)o.spec.ap.d=(o.spec.ap.d||0)+1;}}catch(e){softErr('day step',e);}l.js=null;}

/* ---------- school: weekday mornings, at a desk ---------- */
try{BGO.lesson={k:'school',sp:'desk',go:'going to school',lab:'at school',anim:'sit',seat:.3,dur:[46,70]};PLC_BWHY.lesson='there is so much to find out';}catch(e){}
function rtnClassroom(){return bldOne('school');}
function rtnSchool(o){const B=rtnClassroom(),l=o.life;if(B&&bldGoUse(o,B,'lesson')){const q=bldLocal(B,l.spot.x,l.spot.z),f=bldWorld(B,q[0],q[1]-1);l.spot.fx=f.x;l.spot.fz=f.z;return true;}return false;}
/* the teacher teaches whoever is sitting there */
try{const _ta=NR.teacher.arrive;NR.teacher.arrive=function(o,l){const B=rtnClassroom(),K=B?people().filter(q=>q.life&&q.life.act==='bgo'&&q.life.why==='lesson'&&q.life.b===B.id):[];if(!K.length||!l.place||bldAt(o.g.position.x,o.g.position.z,.3)!==B)return _ta(o,l);
  let hq=null;if(l.aside){let hd=9;for(const q of K){if(q.life.stage!=='do')continue;const d=Math.hypot(q.g.position.x-o.g.position.x,q.g.position.z-o.g.position.z);if(d<hd){hd=d;hq=q;}}}if(hq)evFace(o,hq.g.position.x,hq.g.position.z);else evFace(o,...(c=>[c.x,c.z])(bldWorld(B,0,1)));o.lifeAnim='talk';l.label=l.aside?'helping with the sums':'teaching the children';l.until=T+Rn(50,75);l.kids=[];l.qT=1e9;};}catch(e){softErr('school',e);}

/* ---------- the family ---------- */
const RTN_ARC=[-.56,.56,-1.12,1.12,-1.68,1.68,-2.2,2.2];
function rtnWith(o,H){const me=o.spec.partner,P=H.find(q=>q.spec.name===me)||H.find(q=>!isKid(q)&&!isBaby(q)),k=H.filter(q=>isKid(q)||isBaby(q)).length;if(!H.length)return '';if(isKid(o))return ' with the family';return P?' with '+rtnNm(P)+(k?k>1?' and the children':' and the little one':''):k>1?' with the children':' with the little one';}
/* what the household is doing at the moment; whoever comes home joins in */
function rtnScene(o,key,H){let S=RTN.fs.get(key);const h=routine().hr,b=o.__rb;if(S&&T<S.until&&!(S.k==='out'&&b!=='family')&&!(S.k!=='out'&&b==='family'&&S.b!=='family'))return S;
 const kids=H.concat(o).some(isKid),n=H.length,L=[],add=(k,w)=>L.push([k,w]),meal=T-(RTN.meal&&RTN.meal.get(key)||-9999)>1500;
 if(b==='family'&&n&&(!S||S.k!=='out')&&Math.random()<.65){const c=rtnOuting(o);if(c){S={k:'out',b,t:T,until:T+(LBIG?Rn(480,720):Rn(120,200)),x:c[0],z:c[1],lab:c[2],at:[]};RTN.fs.set(key,S);return S;}}
 if(meal&&(h<9.4||(h>11.4&&h<14)||(h>16.8&&h<20.4)))add('meal',9);
 if(kids&&h>18)add('story',2.4);if(kids&&h<20)add('play',2);if(n)add('sit',h>19?3:1.8);if(h<20.4)add('chores',n?1.3:2.6);add('quiet',n?.6:2);
 let r=Math.random()*L.reduce((a,q)=>a+q[1],0),k=L[0][0];for(const q of L){r-=q[1];if(r<=0){k=q[0];break;}}
 if(k==='meal'){(RTN.meal||(RTN.meal=new Map())).set(key,T);}S={k,b,t:T,until:T+Rn(60,110),at:[],lead:o.id};RTN.fs.set(key,S);return S;}
function rtnOuting(o){const h=o.spec.home||o.g.position,L=[];const add=(x,z,lab,r)=>{if(Math.hypot(x-h.x,z-h.z)<(LBIG?240:75))L.push([x,z,lab,r]);};const q=plcShore(o);if(q)add(q[0],q[1],q[4]?'a picnic by the lake':'an afternoon by the pond');
 const P=bldOne('play');if(P&&rtnFam(o).some(isKid)){const d=bldDoor(P,2.4);add(d.x,d.z,'an afternoon at the playground');}const F=bldOne('field');if(F){const d=bldDoor(F,2);add(d.x,d.z,'an afternoon at the sports field');}
 for(let i=0;i<4;i++){const a=Math.random()*TAU,r=Rn(9,24),x=h.x+Math.sin(a)*r,z=h.z+Math.cos(a)*r;if(Math.hypot(x,z)<WR-6&&!plcSolid(x,z,1.6)&&!plcWet(x,z,1.4)&&plcNear(x,z,3,o)<1){add(x,z,'a picnic in the grass');break;}}
 const m=o.spec.name&&rtnKin(o);if(m&&m.spec.home){const d=npcDoor(m);add(d.x,d.z,'visiting '+rtnNm(m));}return L.length?pick(L):null;}
/* parents, children, brothers and sisters who live somewhere else */
function rtnKin(o){let n=[];try{n=famParents(o);}catch(e){}const me=o.spec.name,f=o.spec.fam,L=people().filter(q=>q!==o&&q.spec.home&&rtnKey(q)!==rtnKey(o)&&!lwIn(q)&&(n.includes(q.spec.name)||(f&&q.spec.fam===f)||(famParents(q)||[]).includes(me)));return L.length?pick(L):null;}
function rtnTake(S,o,i){S.at=S.at.filter(q=>q[0].alive&&q[0]!==o&&q[0].life&&q[0].life.fs===S);const used=new Set(S.at.map(q=>q[1]));while(used.has(i))i++;S.at.push([o,i]);return i;}
function rtnFamGo(o){const l=o.life,key=rtnKey(o),H=rtnFam(o);l.with=null;l.sub=null;l.haul=null;l.fs=null;
 if(!key){plcHome(o,'home','resting');return;}
 const S=rtnScene(o,key,H),w=rtnWith(o,H.filter(q=>!lwIn(q)));let x,z,fx,fz,i=0;
 if(S.k==='out'){i=rtnTake(S,o,0);const n=Math.max(3,H.length+1),a=i/n*TAU,r=.62+n*.11,k=plcSpot(o,S.x+Math.sin(a)*r,S.z+Math.cos(a)*r,.55,8);x=k?k[0]:S.x+Math.sin(a)*r;z=k?k[1]:S.z+Math.cos(a)*r;fx=S.x;fz=S.z;}
 else if(key[0]==='b'){const B=BLD.byId.get(+key.slice(1));l.fs=null;if(B&&B.stage>=5&&B.K.spots&&B.K.spots.sit&&bldGoUse(o,B,'home')){l.fl=gsAtTable(rtnWhat(S,o),B)+w;l.label=(S.k==='meal'?'going home to eat':'going home');return;}
  if(!B){plcHome(o,'home','resting');return;}i=rtnTake(S,o,0);const d=bldWorld(B,(B.K.doorX||0)+[-1.1,1.1,-2,2,-2.9,2.9][i%6],B.hd+1.15),f=bldWorld(B,B.K.doorX||0,B.hd+2);x=d.x;z=d.z;fx=f.x;fz=f.z;}
 else if(key[0]==='o'){const ob=ownHomeObj(o);if(!ob){plcHome(o,'home','resting');return;}i=rtnTake(S,o,0);const c=ownFront(ob,1.5),y=ob.g.rotation.y,u=[-.9,.9,-1.8,1.8,-2.7,2.7][i%6];x=c.x+Math.cos(y)*u;z=c.z-Math.sin(y)*u;fx=c.x+Math.sin(y)*.8;fz=c.z+Math.cos(y)*.8;}
 else{const r=homeRec(o),Y=r&&YD.L.find(q=>q.rec===r);i=rtnTake(S,o,0);const a=RTN_ARC[i%RTN_ARC.length];if(Y){const p=nurSpot(Y,i)||ydW(Y,Math.sin(a)*1.64,Math.cos(a)*1.64),f=ydW(Y,0,Y.rec.stp?3.3:1.95);x=p.x;z=p.z;fx=f.x;fz=f.z;}
  else if(r){const a0=Math.atan2(-r.pos.x,-r.pos.z);x=r.pos.x+Math.sin(a0+a)*1.64;z=r.pos.z+Math.cos(a0+a)*1.64;fx=r.pos.x+Math.sin(a0)*1.95;fz=r.pos.z+Math.cos(a0)*1.95;}else{plcHome(o,'home','resting at home');return;}}
 l.act='fam';l.stage='go';l.fs=S;l.fi=i;l.fl=S.k==='out'?S.lab+w:rtnWhat(S,o)+w;plcFace(o,fx,fz);const far=Math.hypot(x-o.g.position.x,z-o.g.position.z)>6;plcGo(o,x,z,S.k==='out'?'off to '+S.lab.replace(/^an? /,'')+w:far?(S.k==='meal'?'going home to eat':'going home')+(H.length&&!isKid(o)?' to the family':''):l.fl,false);}
function rtnWhat(S,o){const k=S.k,kid=isKid(o),h=routine().hr;
 if(k==='meal')return (h<10?'having breakfast':h<15?'eating at home':'having supper');if(k==='story')return S.lead===o.id&&!kid||(!kid&&!(S.at||[]).some(q=>q[0]!==o&&!isKid(q[0])))?'telling a story':'listening to a story';
 if(k==='play')return 'playing in front of the house';if(k==='sit')return h>19?'sitting up late':'sitting in front of the house';if(k==='chores')return kid?'helping out at home':pick(['mending clothes at home','washing up at home','sweeping the doorstep','stacking firewood at home']);
 return pick(kid?['drawing in the dirt at home']:['reading at home','whittling on the doorstep','thinking the day over at home']);}
function rtnFamDo(o){const l=o.life,S=l.fs||{k:'quiet',until:0},p=o.g.position,kid=isKid(o),H=rtnFam(o).filter(q=>Math.hypot(q.g.position.x-p.x,q.g.position.z-p.z)<4.5&&q.life&&q.life.act!=='sleep');l.stage='do';l.label=l.fl||'at home';l.until=T+Rn(26,46);if(S.until>l.until&&S.until-T<95)l.until=S.until+Rn(0,3);const f=l.fc;if(f)o._yawT=Math.atan2(f.x-p.x,f.z-p.z);
 const n=npcNeeds(o);n.rest=Math.min(100,n.rest+6);if(H.length){n.social=Math.min(100,n.social+16);try{bondAdd(o,pick(H),1.5);}catch(e){}}
 const k=S.k;if(k==='meal'){n.food=Math.min(100,n.food+36);if(S.lead===o.id&&H.length&&Math.random()<.5){o.lifeAnim='idle';lpSet(o,'bzstir');}else poseEat(o);}
 else if(k==='story')o.lifeAnim=/^telling/.test(l.label)?'talk':'crouch';
 else if(k==='play'){if(kid)o.lifeAnim=pick(['dance','dance','crouch']);else o.lifeAnim=pick(['talk','crouch','dance']);}
 else if(k==='sit')o.lifeAnim=l.fi%2?'crouch':H.length&&Math.random()<.5?'talk':'crouch';
 else if(k==='out'){o.lifeAnim=kid?pick(['dance','crouch','pick']):pick(['crouch','crouch','talk','eat']);if(o.lifeAnim==='eat')poseEat(o);}
 else if(k==='chores'){o.lifeAnim=/firewood/.test(l.label)?'pick':/washing|mending/.test(l.label)?'crouch':'work';poseSuit(o);}
 else{if(/reading/.test(l.label))vlProp(o,'book');o.lifeAnim=/whittling|drawing/.test(l.label)?'crouch':'idle';}
 if(o.lifeAnim==='talk'&&!H.length)o.lifeAnim='crouch';}   // (nobody of the family by: no talking to the empty air)

/* ---------- hooks ---------- */
{const _ns=npcStart;npcStart=function(o){const r=_ns.apply(this,arguments);try{const l=o&&o.life;if(!l||l.stage!=='go')return r;l.js=l.act==='job'?l.js:null;
   if(l.act==='fam'){npcLeave(o);rtnFamGo(o);}
   else if(l.act==='school'){npcLeave(o);if(!rtnSchool(o)){l.act='play';plcAim(o);}}
   else if(l.act==='job'){npcLeave(o);if(!rtnStep(o)){const j=o.__jb;if(j&&j.ph==='pre'){j.ph='did';o.forcePlan='work';return _ns.apply(this,arguments);}o.__jb=null;plcHome(o,'home','resting at home',1.4,2.6);}}}catch(e){softErr('day start',e);try{o.__jb=null;o.life.act='wander';}catch(q){}}return r;};}
{const _na=npcArrive;npcArrive=function(o){const l=o&&o.life,a=l&&l.act;if(a==='job'||a==='fam'){try{if(a==='job')rtnThere(o);else rtnFamDo(o);}catch(e){softErr('day do',e);l.stage='do';l.until=T+2;}return;}
  const r=_na.apply(this,arguments);if(l&&l.fl&&l.act==='bgo'&&l.why==='home'&&l.stage==='do'){l.label=l.fl;l.fl=null;try{const n=npcNeeds(o);if(/supper|eating|breakfast/.test(l.label))n.food=Math.min(100,n.food+36);n.social=Math.min(100,n.social+10);}catch(e){}}return r;};}
{const _nf=npcFinish;npcFinish=function(o){const l=o&&o.life;try{if(l&&l.act==='job')rtnDone(o);else if(l&&l.act==='bgo'&&l.why==='lesson'){o.spec.school=Math.min(99,(o.spec.school||0)+1);const n=npcNeeds(o);n.social=Math.min(100,n.social+8);}}catch(e){softErr('day end',e);}return _nf.apply(this,arguments);};}
{const _nl=npcLeave;npcLeave=function(o){if(o&&o.life&&/^(job|fam)$/.test(o.life.act||''))o.moveAnim=null;return _nl.apply(this,arguments);};}
try{Object.assign(AMB_ACTWHY,{fam:'to be with the family',job:'somebody is waiting for it'});if(!ROLE_NAME.villager)ROLE_NAME.villager=['🧑','New here, no trade yet'];}catch(e){}
{const _aw=ambWhy;ambWhy=function(o){try{const l=o.life;if(l&&l.act==='fam'&&!rtnFam(o).length)return 'home is home';if(l&&l.act==='job'&&l.js&&l.js.learn)return 'wants to learn a trade';}catch(e){}return _aw.apply(this,arguments);};}

/* ---------- new people: no friends, no enemies, no trade. All that comes with time ---------- */
function rtnFresh(o){const s=o.spec;if(s.visitor||s.incarnate||s.storyTag)return false;if(s.nw)return true;if(o.created&&NOW()-o.created<2*864e5&&running){s.nw=o.created;return true;}return false;}
/* the old hands: whoever came less than three days ago is not drawn into old feuds and secret loves */
function rtnOld(){return adults().filter(o=>!(o.spec.nw&&NOW()-o.spec.nw<3*864e5));}
function rtnGrow(){if(RT<RTN.gT||!running)return;RTN.gT=RT+20;const P=people(),now=NOW(),n=P.length;
 for(const o of P){const s=o.spec;if(s.role==='baby'&&s.age_stage&&s.age_stage!=='baby'&&!o.held){s.role=s.age_stage==='child'?'child':'villager';if(o.life){o.life.stage='idle';o.life.act=null;}}
  const l=o.life;if(l&&l.act==='sleep'&&l.stage==='go'&&!o.held&&!o.__ev&&routine().ph!=='night'){o.target=null;l.stage='idle';l.act=null;l.wait=T+Rn(0,8);}}   /* it is morning: nobody still walks to bed */
 const L=P.filter(o=>o.spec.role==='villager'&&!o.spec.ret&&!isKid(o)&&!isBaby(o)&&!snsYoung(o)&&!o.spec.visitor&&!o.spec.incarnate&&!lwIn(o));if(!L.length||window.__NOAUTO&&!RTN.test)return;
 const o=L[Math.floor(Math.random()*L.length)],s=o.spec,h=(now-(s.nw||0))/36e5,slow=n<12?.35:n<40?3:12;
 if(!s.ap){if(h<slow*(.5+rtnH(o,'ap')))return;const cnt={};for(const q of P)cnt[q.spec.role]=(cnt[q.spec.role]||0)+1;
  const lack=n<40?['gardener','cook','fisher','forager','builder','woodcutter'].find(k=>!cnt[k]&&hlFits(o,k)&&!P.some(q=>q.spec.ap&&q.spec.ap.r===k)):null;
  if(lack){s.role=lack;o.__jb=null;drama((s.name||'Someone')+' has taken up work as '+aAn(lack)+': there was nobody for it.',false,(ROLE_NAME[lack]||['🧑'])[0]);rtnLog('first',lack);saveSoon();return;}
  const M=P.filter(q=>q!==o&&rtnTrade(q)&&hlFits(o,q.spec.role)&&JBS[q.spec.role]&&!lwIn(q)&&!isKid(q)&&!isBaby(q)&&!q.spec.incarnate);if(!M.length){if(n<12||h>slow*3){const r=ROLES[hashStr((s.name||'')+o.id)%ROLES.length];if(hlFits(o,r))s.role=r;}return;}
  const m=M.map(q=>[q,bondOf(o,q)*.8-(cnt[q.spec.role]||0)*(n<40?14:1.4)+rtnH(o,q.spec.role)*26]).sort((a,b)=>b[1]-a[1])[0][0];s.ap={n:m.spec.name,r:m.spec.role,t:now,d:0};drama((s.name||'Someone')+' has started learning a trade from '+rtnNm(m)+' the '+m.spec.role+'.',false,'🧑‍🏫');rtnLog('apprentice',m.spec.role);saveSoon();return;}
 if(!rtnMaster(o)){s.ap=null;return;}
 if((now-s.ap.t)/36e5>slow*2*(.6+rtnH(o,'learn'))||s.ap.d>=9){const r=s.ap.r,m=s.ap.n;if(!hlFits(o,r)){s.ap=null;return;}s.role=r;s.ap=null;o.__jb=null;drama((s.name||'Someone')+' has learned enough from '+m+' to work as '+aAn(r)+'.',n<60,(ROLE_NAME[r]||NR_INFO[r]||['🧑'])[0]);rtnLog('trade',r);saveSoon();}}

/* people who have grown close find each other, a few at a time; not everybody, and nobody who is new */
function rtnPairs(){if(RT<RTN.pT||!running)return;RTN.pT=RT+97;if(window.__NOAUTO&&!RTN.test)return;const m=mem.rtn||(mem.rtn={}),now=NOW(),A=people().filter(o=>{const s=o.spec;return s.age_stage==='adult'&&!s.visitor&&!s.incarnate&&!s.storyTag&&!lwIn(o)&&!(s.nw&&now-s.nw<4*864e5)&&!(s.widow&&now-s.widow.t<21*864e5)&&!isBaby(o)&&!isKid(o);});if(A.length<8)return;
 const F=A.filter(o=>!o.spec.partner&&wdCan(o)),share=1-F.length/A.length;if(share>.62||F.length<2)return;if(m.pr==null)m.pr=now-30*36e5;if(now-m.pr<(share<.4?5:14)*36e5)return;m.pr=Math.max(m.pr+5*36e5,now-30*36e5);
 let b=null,bs=share<.4?33:44;for(let i=0;i<F.length;i++)for(let j=i+1;j<F.length;j++){const x=F[i],y=F[j];if(x.spec.gender===y.spec.gender)continue;const p=x.spec.bonds&&x.spec.bonds[y.spec.name],q=y.spec.bonds&&y.spec.bonds[x.spec.name];if(p==null||q==null)continue;const v=Math.min(p,q);if(v<=bs||Math.abs((ageOf(x)||30)-(ageOf(y)||30))>13||wdKin(x,y))continue;bs=v;b=[x,y];}
 if(!b)return;const [x,y]=b;x.spec.partner=y.spec.name;y.spec.partner=x.spec.name;x.spec.together=y.spec.together=now;drama(x.spec.name+' and '+y.spec.name+' have found each other.',false,'💞');rtnLog('pair');saveSoon();}

/* ---------- Job goes home too ---------- */
function rtnSpouse(){const P=people();return P.find(o=>/^(wife|husband)$/i.test(o.spec.relationship||''))||P.find(o=>o.spec.love&&/^(married|engaged|together)$/.test(o.spec.love.stage||'')&&/wife|husband|partner|lover/i.test(o.spec.relationship||''))||null;}
function rtnJobHome(){if(RT<RTN.jT)return RTN.jobAt;RTN.jT=RT+7;let r=null;const w=rtnSpouse();
 if(w&&w.spec.home){const k=rtnKey(w);if(k&&k[0]==='h'){const h=homeRec(w);if(h)r={k:'h',h,w,x:h.pos.x,z:h.pos.z};}else if(k&&k[0]==='b'){const B=BLD.byId.get(+k.slice(1));if(B&&B.stage>=5)r={k:'b',B,w,x:B.x,z:B.z};}else if(k&&k[0]==='o'){const ob=ownHomeObj(w);if(ob)r={k:'o',ob,w,x:ob.g.position.x,z:ob.g.position.z};}}
 if(!r){const ob=ownThings().find(o=>o.alive&&o.spec.own===OWNS.JOB&&ownKind(o)==='home'&&o.size&&o.size.x>2.4);if(ob)r={k:'o',ob,w:null,x:ob.g.position.x,z:ob.g.position.z};}
 return RTN.jobAt=r;}
/* where he stands before the door, and where he lies down */
function rtnJobDoor(H){if(H.k==='h'){const l=Math.hypot(H.x,H.z)||1;return {x:H.x*(1-1.62/l),z:H.z*(1-1.62/l)};}if(H.k==='b')return bldDoor(H.B,.9);return ownFront(H.ob,1.1);}
function rtnJobBed(H){if(H.k==='h'){const n=homeFolk(H.h).length,s=HSLOT[Math.min(n,HSLOT.length-1)],a=Math.atan2(-H.x,-H.z),c=Math.cos(a),q=Math.sin(a),k=H.h.lvl>=3?1:.7;return {x:H.x+s[0]*k*c+s[1]*k*q,z:H.z-s[0]*k*q+s[1]*k*c,yaw:a,hop:1};}
 if(H.k==='b'){const L=H.B.K.spots&&H.B.K.spots.bed;if(!L)return null;const R=bldResidents(H.B);let b=null,bs=-1;for(const q of L){const w=bldWorld(H.B,q[0],q[1]);let d=9;for(const o of R){d=Math.min(d,Math.hypot(o.g.position.x-w.x,o.g.position.z-w.z));if(o.spec.home)d=Math.min(d,Math.hypot(o.spec.home.x-w.x,o.spec.home.z-w.z)+.2);}if(d>bs){bs=d;b=w;}}return b&&bs>.5?{x:b.x,z:b.z,yaw:H.B.rot,hop:0}:null;}
 return null;}
function rtnJobCan(){return KS.mode==='normal'&&!KS.cur&&!KS.queue.length&&!KS.riding&&!KS.fight&&!KS.convo&&!KS.sleeping&&!KS.carry&&!KS.inCave&&!DRM.on&&!CAVE.on&&!SPACE.on&&(SPACE.alt||0)<2&&!eveHold()&&!playerChatting()&&!CONV.on&&!OBJ.list.some(o=>o.hostile&&o.alive);}
/* what he does at home on his own is marked, so that it can give way at once when the player asks for something */
function rtnMine(q0){for(let i=q0;i<KS.queue.length;i++)KS.queue[i].home=1;}
function rtnGiveWay(n){const c=!!(KS.cur&&KS.cur.home);if(!c&&!KS.queue.some(a=>a.home))return false;const rest=KS.queue.filter(a=>!a.home);KS.queue.length=0;KS.queue.push(...rest);if(c)finishAction();KS.lookAt=null;rtnOut();if(KS.base==='kneel'&&n!=='sleep')KS.queue.unshift(A.base('stand'));KS.nextAuto=Math.max(KS.nextAuto||0,T+20);return true;}
/* half way into the tent and called back: he stands before the door again, not inside the cloth */
function rtnOut(){const j=RTN.jn;RTN.jn=null;if(j&&!KS.sleeping&&Math.hypot(KS.pos.x-j.bx,KS.pos.z-j.bz)<1){KS.pos.x=j.x;KS.pos.z=j.z;}}
{const _cj=collideJob;collideJob=function(){if(RTN.jn&&RTN.jn.in||RTN.jin)return;return _cj.apply(this,arguments);};}
{const _cq=clearQ;clearQ=function(){const h=KS.cur&&KS.cur.home||KS.queue.some(a=>a.home);rtnOut();if(h)KS.lookAt=null;return _cq.apply(this,arguments);};}
{const _sm=sendMsg;sendMsg=function(){try{if(!TALKTO.o&&!INC.on)rtnGiveWay();}catch(e){softErr('give way',e);}return _sm.apply(this,arguments);};}
/* the god has just spoken to him, or woken him: for two minutes his routine does not fetch him home or send him back to bed.
   (He used to be marched home fourteen seconds after every word, and off again at the next: to and fro all evening.) */
function rtnUp(){return RT-(TALK.chatT||-1e9)<120||RT<(RTN.upT||0);}
{const _wk=wake;wake=function(){const r=_wk.apply(this,arguments);try{if(r)RTN.upT=RT+120;}catch(e){}return r;};}
function rtnNearHome(H){return !!H&&Math.hypot(H.x-KS.pos.x,H.z-KS.pos.z)<=jhAt(H);}
/* is he at his own bed already: under his own roof, or at the door of his tent */
function rtnAtBed(H){if(!H)return false;if(H.k==='b')return bldAt(KS.pos.x,KS.pos.z,0)===H.B;if(RTN.jin)return true;const d=rtnJobDoor(H);return Math.hypot(KS.pos.x-d.x,KS.pos.z-d.z)<2.2;}
function rtnToBed(){const H=rtnJobHome();if(!H||Math.hypot(H.x-KS.pos.x,H.z-KS.pos.z)>FARHOME)return false;const q0=KS.queue.length;
 /* woken where he lies (a dream, a word from the sky) and still lying there: he goes back to sleep. Every waking used to send him out to the door and back in again */
 if(KS.base==='lie'&&!KS.riding&&((RTN.jin&&Math.hypot(KS.pos.x-RTN.jin.bx,KS.pos.z-RTN.jin.bz)<1)||(H.k==='b'&&(q=>!!q&&q.B===H.B)(jhBedOf(KS.pos.x,KS.pos.z,1.1))))){KS.nextAuto=T+60;Q(A.wait(1.2),A.fn(()=>{KS.sleeping=true;}));rtnMine(q0);rtnLog('job bed','again');return true;}
 const d=rtnJobDoor(H),b=rtnJobBed(H);KS.nextAuto=T+60;RTN.jn=null;Q(...toStand(),A.fn(()=>{if(ARMOR.on)armorOff();}));if(!(H.k==='b'&&rtnAtBed(H)))Q(A.walk(d.x,d.z,.25));   // already indoors: straight to the bed
 const bb=b&&!b.hop&&jhBedOf(b.x,b.z),side=bb&&jhSide(bb);
 if(side){Q(A.walk(side.x,side.z,.2),A.fn(()=>{KS.yawT=b.yaw;}),A.wait(.95),A.fn(()=>{if(Math.hypot(KS.pos.x-b.x,KS.pos.z-b.z)<2.6){KS.yaw=KS.yawT=b.yaw;JH.bed=bb;KS.slide={from:KS.pos.clone(),to:new THREE.Vector3(b.x,0,b.z),t:-.35,ok:1};}}));}   // he lies down over the edge of the bed
 else if(b){if(!b.hop)Q(A.walk(b.x,b.z,.2),A.fn(()=>{KS.yawT=b.yaw;}),A.wait(.9));Q(A.fn(()=>{if(Math.hypot(KS.pos.x-b.x,KS.pos.z-b.z)<2.6){KS.pos.x=b.x;KS.pos.z=b.z;KS.yaw=KS.yawT=b.yaw;RTN.jn=b.hop?{x:d.x,z:d.z,bx:b.x,bz:b.z,in:1}:null;}}));}
 if(!side)Q(A.wait(.6));Q(A.base('lie'),A.fn(()=>{KS.sleeping=true;RTN.jin=RTN.jn;RTN.jn=null;S.needs.comfort=Math.min(100,S.needs.comfort+12);}));rtnMine(q0);rtnLog('job bed',H.k);return true;}
/* an evening, a meal or a Sunday with the people who are his */
function rtnJobFam(why){const H=rtnJobHome();if(!H||Math.hypot(H.x-KS.pos.x,H.z-KS.pos.z)>FARHOME)return false;let x,z,f;
 if(H.k==='h'){const Y=YD.L.find(q=>q.rec===H.h);if(!Y)return false;let a=null;for(const k of [.56,-.56,1.12,-1.12,1.68,-1.68]){const p=ydW(Y,Math.sin(k)*1.66,Math.cos(k)*1.66);if(!plcNear(p.x,p.z,.6,null)&&!plcSolid(p.x,p.z,.1)){a=p;break;}}if(!a)a=ydW(Y,0,1.7);x=a.x;z=a.z;f=ydW(Y,0,1.95);}
 else if(H.k==='b'){const w=bldWorld(H.B,1.3,1.35),g=bldWorld(H.B,1.3,.55);x=w.x;z=w.z;f=g;if(plcNear(x,z,.5,null)){const d=bldDoor(H.B,1.2);x=d.x;z=d.z;f={x:H.B.x,z:H.B.z};}}
 else{const c=ownFront(H.ob,1.4);x=c.x;z=c.z;f=ownFront(H.ob,3);}
 const ch=H.k==='b'?jsdChair(H.B):null;if(ch){x=ch.fx;z=ch.fz;}
 const near=()=>people().filter(o=>o!==null&&(o===H.w||/^(son|daughter|child)$/i.test(o.spec.relationship||''))&&Math.hypot(o.g.position.x-KS.pos.x,o.g.position.z-KS.pos.z)<6&&o.life&&o.life.act!=='sleep');
 KS.nextAuto=T+30;const q0=KS.queue.length;Q(...toStand(),A.walk(x,z,.25),A.fn(()=>{const L=near(),q=L[0];if(q){facePoint(q.g.position);try{KS.lookAt=q.g.position.clone().add(new THREE.Vector3(0,1.4,0));}catch(e){}}else facePoint(new THREE.Vector3(f.x,0,f.z));}),A.wait(1),A.fn(()=>jsdOnto(ch)),Object.assign(A.base('sit'),{fam:1}),...(why==='meal'?[A.wait(3),A.g('eat'),A.wait(5),A.g('eat')]:[]),A.wait(Rn(26,44)),A.fn(()=>{const L=near(),n=S.needs;n.comfort=Math.min(100,n.comfort+8);if(why==='meal'){n.hunger=Math.min(100,n.hunger+22);}if(L.length){n.social=Math.min(100,n.social+14);for(const o of L)try{jfeelAdd&&jfeelAdd(o,.6);}catch(e){}const day=new Date(NOW()).toDateString();if(RTN.jD!==day+why){RTN.jD=day+why;addEvent(heirName()+(why==='meal'?' ate at home with ':' spent the '+(why==='family'?'afternoon':'evening')+' at home with ')+L.slice(0,3).map(o=>o.spec.name).join(' and ')+'.');}}KS.lookAt=null;if(why==='home')RTN.jF=T+Rn(80,200);}),...(ch?[]:[A.base('stand')]));rtnMine(q0);rtnLog('job home',why);return true;}
const jfeelAdd=(o,v)=>{const s=o.spec;if(s.jlove!=null)s.jlove=Math.min(100,s.jlove+v);};
function rtnJobBlock(){const r=routine(),h=r.hr,c=calNow(),we=c.we;if(r.ph==='night')return h>12&&h<r.bed+.7?'home':'night';if(h<r.wake+.7)return 'home';if(we)return h<11.8?'free':h<13.4?'meal':h<16.6?'family':'home';if(h<11.8)return 'work';if(h<12.9)return 'meal';if(h<(c.half?14:16.7))return 'work';if(c.half&&h<16.6)return 'family';return h<17.5?'free':'home';}
{const _d=decide;decide=function(){try{
   if(RTN.jin&&!KS.sleeping&&KS.base!=='lie'){const j=RTN.jin;RTN.jin=null;if(Math.hypot(KS.pos.x-j.bx,KS.pos.z-j.bz)<1){KS.pos.x=j.x;KS.pos.z=j.z;}}
   if(T>=KS.nextAuto&&KS.mode==='normal'&&!KS.cur&&!KS.queue.length&&!KS.sleeping&&!KS.riding&&!KS.fight&&!KS.carry&&!(window.__NOAUTO&&!RTN.test)&&rtnUp()&&rtnJobBlock()==='night'){   // up with you at night: he stays where he is until you have been quiet for two minutes, then goes to bed once
    const n=S.needs;if(n.hunger>25&&n.thirst>20&&!OBJ.list.some(o=>o.hostile&&o.alive)){KS.nextAuto=T+6;if(KS.base==='stand'&&T>KS.attendUntil&&Math.random()<.4&&rtnAtBed(rtnJobHome()))Q(A.base('sit'));return;}}
   if(T>=KS.nextAuto&&T-lastUser>14&&rtnJobCan()&&!(window.__NOAUTO&&!RTN.test)){const n=S.needs,b=rtnJobBlock(),wet=(W.rain||0)>.5||(W.snow||0)>.5,sick=lifeInit().body.sick>60;
    if(b==='night'&&typeof HEART==='object'&&HEART.nm&&RT-HEART.nm.t<150){KS.nextAuto=T+4;return;}   // woken by a bad dream, he sits up and waits a while for an answer before he lies down again
    const up=rtnUp(),fed=n.hunger>25&&n.thirst>20;
    if(b==='night'&&up){}                                                                                       // up with you, out somewhere: he goes on as by day
    else if(b==='night'&&(Math.random()<.9||(fed&&rtnAtBed(rtnJobHome())))){if(rtnToBed())return;}
    else if(!sick&&n.hunger>18&&T>(RTN.jF||0)&&(b==='home'||b==='meal'||b==='family')&&rtnJobHome()&&rtnJobHome().w&&!(wet&&rtnJobHome().k!=='b')&&!(up&&!rtnNearHome(rtnJobHome()))){if(Math.random()<(b==='family'?.6:.78)){RTN.jF=T+(b==='meal'?240:b==='home'?Rn(18,50):Rn(60,140));if(rtnJobFam(b==='meal'?'meal':b))return;}else RTN.jF=T+Rn(20,60);}}}catch(e){softErr('Job at home',e);}return _d.apply(this,arguments);};}
{const _da=doAct;doAct=function(n){try{rtnGiveWay(n);if(n==='sleep'&&!RTN.nb&&KS.mode==='normal'&&!DRM.on&&!KS.sleeping&&!KS.cur&&!KS.queue.length&&!KS.riding&&!eveHold()&&!(window.__NOAUTO&&!RTN.test)&&rtnToBed())return;}catch(e){softErr('Job to bed',e);}return _da.apply(this,arguments);};}
/* on a working day he works, on the others he does what he likes */
{const _rm=routineMods;routineMods=function(o){_rm.apply(this,arguments);try{const b=rtnJobBlock(),W1=/^(career|chop|fish|garden|prep|practice|project|pursue)$/,P1=/^(bench|stargaze|wander|flowers|pond|seat|toy|dance|explore|longwalk|swim|run|play)$/;if(b==='work')for(const x of o){if(W1.test(x[0]))x[1]*=1.8;else if(P1.test(x[0]))x[1]*=.55;}else if(b!=='free')for(const x of o)if(W1.test(x[0]))x[1]*=.35;}catch(e){}};}
/* his own children live where he lives, and so does his wife or her husband */
function rtnJobKin(){if(RT<RTN.kT||!running)return;RTN.kT=RT+31;const w=rtnSpouse();if(!w||!w.spec.home)return;const k=rtnKey(w);if(!k||k[0]==='o')return;const s=w.spec;for(const o of people()){if(o===w||o.held||o.air||o.carried||!/^(son|daughter|child)$/i.test(o.spec.relationship||'')||!(isKid(o)||isBaby(o)||(o.spec.age_stage==='teen'&&!o.spec.partner))||o.spec.own)continue;if(rtnKey(o)===k||bnMomOf(o))continue;
  {const r=HOMES.has(o.id)&&homeRec(o);if(r&&homeFolk(r).length>1||typeof o.spec.homeShared==='string'&&/^o/.test(o.spec.homeShared))continue;}   // somebody else lives in their tent: they keep it
  if(k[0]==='h'){const r=homeRec(w);if(!r||!r.owner)continue;homeJoin(o,r.owner);}else{o.spec.home={x:s.home.x+.4,z:s.home.z+.3};o.spec.homeShared=k;o.spec.homeV=2;o.__hrT=0;if(HOMES.has(o.id))dropHome(o.id);}RTN.hT=0;rtnLog('kin home');}}
/* he knows what his own day looks like */
function rtnBrief(){const H=rtnJobHome(),b=rtnJobBlock(),c=calNow();let s='HOW THE DAYS GO HERE: on working days people work until late afternoon, eat at midday and then go home to their families; Saturday, Sunday and the great holidays belong to the family. It is '+(c.hol?'a holiday: nobody has to work, there is no school, and the bank, the offices and the college are shut':c.we?'a day of rest':c.half?'a working day, but there is no school, and everybody puts the work down at two in the afternoon to get ready for the evening':'a working day')+'.';
 if(H&&H.w)s+=' You live with '+H.w.spec.name+'; you go home in the evening and sleep there.'+(b==='home'?' This is the hour you are at home.':'');return s;}
{const _ob=ownBrief;ownBrief=function(){let s=_ob.apply(this,arguments);try{s=(s?s+'\n':'')+rtnBrief();}catch(e){}return s;};}
{const _uw=updWorld;updWorld=function(dt){_uw(dt);try{rtnGrow();rtnPairs();rtnJobKin();}catch(e){softErr('days',e);}};}
try{Object.assign(window.__JOB=window.__JOB||{},{days:()=>({log:RTN.log.slice(-40),scenes:RTN.fs.size,house:RTN.hh.size})});}catch(e){}
