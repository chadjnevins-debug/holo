/* ================= 45: posts =================
   Every finished building keeps its own staff. A post belongs to one building: whoever holds it walks to that building in the morning,
   stays at it through the working hours and goes home from it. Sixteen new trades fill the buildings that had nobody: waiters, bank tellers,
   ushers, sales clerks, a foreman, a trainer, stallholders, an accountant, a secretary, a childminder, a butler, vendors, a porter,
   a doorman, a caretaker and the operators of the little world. The older staff trades (bakers, the pastor, the banker, factory hands,
   electricians and the rest) are handed out the same way, so a building is not left standing empty because nobody happened to be spare.
   Posts go to grown people who have no trade yet and have been in the village for at least a day, the nearest to the door first.
   While somebody is at the counter, people with time on their hands come in, and may go on to the next door afterwards.
   Saved: on a person spec.wb (the number of the building where they hold a post). mem.ps.v once the first hiring has been told. ================= */
const PS={t:0,t0:0,fT:0,bT:0,cT:0,ci:0,own:null,seen:0,dirty:0,test:0,sent:0,L:null,log:[]};
/* trade: [icon, name, what they do, what tapping them says, wage, standing] */
const PS_NEW={
 waiter:['🍽️','Waiter','carries the plates and remembers who ordered what','waiting tables',4.2,5],
 teller:['💵','Bank teller','counts the money out, and then counts it again','at the counter of the bank',5.4,10],
 usher:['🎟️','Usher','tears the tickets and shows people to their seats','seeing to the seats',4,5],
 salesclerk:['🧾','Sales clerk','sells the telephones and the televisions','minding the shop floor',4.8,7],
 foreman:['🦺','Foreman','keeps the factory running and the hands at work','looking over the belt',6.4,12],
 trainer:['🏋️','Trainer','shows people how to lift without hurting themselves','working at the gym',5,8],
 grocer:['🥕','Stallholder','keeps a stall at the market','keeping a stall',4.6,7],
 accountant:['🧮','Accountant','adds up what everybody owes','adding up',6.8,13],
 secretary:['🗂️','Secretary','keeps the office in order','keeping the office in order',4.8,8],
 childminder:['🧸','Childminder','watches the children at the playground','watching the children',4.2,6],
 butler:['🎩','Butler','keeps the big house in order','keeping the house',5.2,9],
 vendor:['🌭','Vendor','sells sausages and drinks at the stadium','selling at the stadium',4.2,5],
 porter:['🛒','Porter','carries the crates in and out of the warehouse','carrying crates',4,4],
 doorman:['🛎️','Doorman','minds the door of the tower','at the door of the tower',4.4,6],
 caretaker:['🧹','Caretaker','sweeps the tower and mends what breaks','sweeping',4.2,5],
 operator:['🖥️','Lab operator','keeps the little world running','minding the screens',6,12],
 midwife:['🍼','Midwife','sees the mothers through and brings the babies in','at the hospital',5.6,11]};
for(const r in PS_NEW){const q=PS_NEW[r];ROLE_NAME[r]=[q[0],q[1]];NR_INFO[r]=[q[0],q[2]];ROLE_LABEL[r]=q[3];ROLE_ICON[r]=q[0];try{CLS_WAGE[r]=q[4];CLS_JOB[r]=q[5];}catch(e){}}
try{for(const [r,w,j] of [['pastor',4.6,14],['banker',7.6,18],['professor',6.6,17],['projectionist',4.6,7],['storekeeper',4.6,7],['worker',4.4,5]])if(CLS_WAGE[r]==null){CLS_WAGE[r]=w;CLS_JOB[r]=j;}}catch(e){}
/* building: the posts it keeps, each [trade, how many] */
const PS_POST={bake:[['baker',2]],shop:[['shopkeeper',1]],lib:[['librarian',1]],smith:[['smith',1]],school:[['teacher',1]],hosp:[['doctor',1],['nurse',2],['midwife',1]],eat:[['waiter',2]],tavern:[['innkeeper',2],['waiter',1]],church:[['pastor',1]],
 bank:[['banker',1],['teller',1]],market:[['grocer',3]],ware:[['storekeeper',2],['porter',1]],gym:[['trainer',1]],cinema:[['projectionist',1],['usher',1]],college:[['professor',2]],hall:[['usher',1]],factory:[['worker',5],['foreman',1]],
 power:[['electrician',2]],elec:[['technician',1],['salesclerk',1]],office:[['accountant',1],['secretary',1]],play:[['childminder',1]],residence:[['butler',1]],stadium:[['vendor',2]],tower:[['doorman',1],['caretaker',1]],sim:[['operator',2]]};
const PS_KINDS={};for(const k in PS_POST)for(const q of PS_POST[k])(PS_KINDS[q[0]]=PS_KINDS[q[0]]||[]).push(k);
function psMem(){return mem.ps=mem.ps&&typeof mem.ps==='object'?mem.ps:{};}
function psOwn(o){const id=o&&o.spec&&o.spec.wb;if(!id)return null;const B=BLD.byId.get(id);return B&&B.stage>=5?B:null;}
function psHas(B,r){const P=PS_POST[B.k];return !!P&&P.some(q=>q[0]===r);}
const psMix=L=>L.slice().sort(()=>Math.random()-.5);
function psPl(s){return /man$/.test(s)?s.slice(0,-3)+'men':/[^aeiou]y$/.test(s)?s.slice(0,-1)+'ies':/(s|x|ch|sh)$/.test(s)?s+'es':s+'s';}
function psShow(B){try{const S1=TWN.sh[B.k];return !!(S1&&S1.st!=='idle');}catch(e){return false;}}

/* ---------- a holder of a post works at their own building, whichever of its kind that is ---------- */
{const _b1=bldOne;bldOne=function(kind){const B=PS.own;if(B&&B.k===kind&&B.stage>=5)return B;return _b1.apply(this,arguments);};}
function psWrap(r){const N=NR[r];if(!N||N.__ps)return;N.__ps=1;for(const k of ['go','arrive','tick','done']){const f=N[k];if(typeof f!=='function')continue;N[k]=function(o,l){const was=PS.own;PS.own=psOwn(o);try{return f.apply(this,arguments);}finally{PS.own=was;}};}}

/* ---------- where the new trades stand: stops of a round, measured from the middle of the building ---------- */
function psStop(B,sp,lab,ex){const w=bldWorld(B,sp[0],sp[1]),f=bldWorld(B,sp[2],sp[3]);return Object.assign({x:w.x,z:w.z,fx:f.x,fz:f.z,lab,anim:'interact',dur:[9,15]},ex||{});}
function psStay(B,sp,n,labs,ex){const L=psMix(labs),S=[];for(let i=0;i<n;i++)S.push(psStop(B,sp,L[i%L.length],ex));return S;}
function psFreeOf(B,key,o){const L=(B.K.spots&&B.K.spots[key])||[],F=[];for(let i=0;i<L.length;i++){const w=bldWorld(B,L[i][0],L[i][1]);if(!plcNear(w.x,w.z,.55,o)&&bldSpotFree(B,key+i,o))F.push(L[i]);}return psMix(F);}
function psOk(w,o){return Math.hypot(w.x,w.z)<=WR-1.5&&!plcWet(w.x,w.z,.4)&&!plcSolid(w.x,w.z,.25)&&!plcNear(w.x,w.z,.55,o);}
/* a place in front of the building, so far left or right of its middle and so far out from the front wall */
function psOut(B,x,dz,o){const w=bldWorld(B,x,B.hd+dz);return psOk(w,o)?w:null;}
const PS_JOB={
 waiter:{go:'going to wait tables',home:'folding napkins at home',jp:'tray',stops(B,o){const eat=B.k==='eat',C=eat?[1.2,-.62,1.2,-1.25]:[-.75,-.9,.3,-1.45],busy=twIn(B).length>0,
   Tb=psMix(eat?[[-2.2,-.2,-2.2,.7],[0,.1,0,1],[2.2,-.2,2.2,.7]]:[[-2.55,.2,-2.55,1],[.35,.3,.35,1.15],[2.55,.25,2.55,1.05]]);
  return [psStop(B,C,eat?'picking up the plates at the counter':'fetching mugs from the bar',{anim:'pick',dur:[4,7]}),
   psStop(B,Tb[0],busy?pick(['setting down the plates','taking an order','asking if everything is all right']):pick(['wiping a table','setting out the spoons','straightening the stools']),{dur:[7,12]}),
   psStop(B,Tb[1],busy?pick(['clearing a table','pouring the water','taking an order']):pick(['wiping a table','putting a candle on the table','chasing a crumb off the table']),{dur:[7,12]}),
   psStop(B,C,pick(['stacking the plates','calling an order through to the kitchen','wiping the counter down']),{dur:[6,10]})];}},
 teller:{go:'going to the bank',home:'counting on their fingers at home',stops(B,o){const F=psFreeOf(B,'work',o);if(!F.length)return null;
  return psStay(B,F[0],3,twIn(B).length?['counting coins out to somebody','stamping a savings book','writing out a receipt','weighing a small bag of coins']:['counting the drawer','stacking coins in tens','sharpening the pencils','waiting for somebody to come in'],{dur:[12,20]});}},
 usher:{go:'going to see to the seats',home:'sorting ticket stubs at home',stops(B,o){const cin=B.k==='cinema',P=cin?{door:[1.3,3.9,0,5.5],seat:[.9,-3,.9,-1.7],side:[-2.2,4.5,-3.4,4.5]}:{door:[1.9,5.2,0,6],seat:[5.2,1,0,1],side:[-5.2,4.4,0,-4]};
  if(psShow(B))return [psStop(B,P.door,pick(['tearing tickets by the door','counting heads as they come in']),{dur:[12,18]}),psStop(B,P.seat,'showing somebody to a seat',{pose:'point',dur:[5,8]}),psStop(B,P.side,cin?'selling the last of the popcorn':'hushing the back row',{anim:cin?'interact':'fold',dur:[10,16]})];
  return [psStop(B,P.seat,'sweeping between the seats',{prop:'broom',anim:'work',dur:[10,15]}),psStop(B,P.side,cin?'filling the popcorn bags':'straightening the back row',{dur:[8,12]}),psStop(B,P.door,pick(['sorting the tickets for tonight','polishing the door handles','pinning up tonight\'s programme']),{dur:[8,12]})];}},
 salesclerk:{go:'going to the electronics store',home:'reading a catalogue at home',stops(B,o){const F=psFreeOf(B,'work',o);if(!F.length)return null;
  return psStay(B,F[0],3,twIn(B).length?['showing somebody how the buttons work','wrapping up a telephone','explaining why the big one costs more','writing out a receipt']:['dusting the screens','writing out price tags','unpacking a box of telephones','turning every screen to the same picture'],{dur:[11,18]});}},
 foreman:{go:'going to the factory',home:'writing up the shift at home',jp:'scroll',stops(B,o){const P=psMix([[-1.8,1.9,-1.8,-2],[.2,1.9,.2,-2],[2.2,1.9,2.2,-2],[-3.6,-1.5,-3.6,-3.2]]).slice(0,3),
   L=psMix(['counting what the belt turned out','looking over somebody\'s shoulder','writing up the shift','checking the pots for cracks','listening to a machine that sounds wrong']);
  return P.map((s,i)=>psStop(B,s,i===1?'telling somebody to mind their fingers':L[i],i===1?{pose:'point',dur:[5,8]}:{dur:[9,14]}));}},
 trainer:{go:'going to the gym',home:'stretching at home',stops(B,o){const busy=twIn(B).length>0,W=(B.K.spots.work||[])[0]||[.9,.4,0,-1.7],P=psMix([[2.4,-1.05,2.4,-2.25],[-2.25,1.42,-3.35,1.42]]),
   L=psMix(busy?['counting somebody\'s lifts out loud','showing how it is done','holding the bars steady','saying one more, and meaning three']:['putting the weights back where they live','wiping down the bench','checking the ropes','oiling the bars']);
  return [psStop(B,W,L[0],{dur:[10,16]}),psStop(B,P[0],L[1],busy?{pose:'point',dur:[6,9]}:{dur:[9,14]}),psStop(B,P[1],L[2],{dur:[9,14]})];}},
 grocer:{go:'going to the market',home:'sorting vegetables at home',stops(){return null;}},
 accountant:{go:'going to the office',home:'adding up at the kitchen table',jp:'scroll',stops(B,o){const F=psFreeOf(B,'work',o),S=[psStop(B,[-.45,-2.3,-.45,-3],pick(['looking for last year\'s ledger','putting a ledger back where it was not']),{dur:[9,14]})];
  if(F.length)S.push(psStop(B,F[0],'adding in their head at the water cooler',{anim:'fold',dur:[8,12]}));return S;}},
 secretary:{go:'going to the office',home:'answering letters at home',stops(B,o){const F=psFreeOf(B,'work',o),P=[[[1.4,2.5,0,3.3],'sorting the mail'],[[.45,-2.3,.45,-3],'filing papers'],[[-3.25,1.25,-3.25,2.05],'setting out the meeting table']];
  if(F.length)P.push([F[0],'filling the water cooler']);return psMix(P).slice(0,3).map(q=>psStop(B,q[0],q[1],{dur:[8,13]}));}},
 childminder:{go:'going to the playground',home:'knitting small mittens at home',stops(B,o){const kids=people().some(q=>q!==o&&isKid(q)&&bldInside(B,q.g.position.x,q.g.position.z,1)),P=psMix([[.1,2.2,0,0],[.6,-.1,-1.8,-1.4],[.1,.7,-1.7,1.5]]),
   L=psMix(kids?['watching the children','counting heads','tying a small shoe','settling a quarrel over the seesaw','clapping for somebody on the slide']:['raking the sandpit','checking the ropes of the swings','sweeping the playground','waiting for the children']);
  return P.map((s,i)=>psStop(B,s,L[i],{anim:kids&&i===1?'fold':'interact',dur:[10,16]}));}},
 butler:{go:'going to the big house',home:'pressing a shirt at home',stops(B,o){const P=psMix([[[-.3,-2.2,-.3,-3.08],'seeing to the fire'],[[-3.3,.1,-4,.1],'polishing the silver'],[[.95,2.6,0,3.5],'waiting by the door'],[[3.3,-.3,4.16,-.3],'dusting the books'],[[-1.5,.5,-2.3,1.3],'laying the table']]).slice(0,3);
  return P.map(q=>psStop(B,q[0],q[1],{anim:q[1]==='waiting by the door'?'fold':'interact',dur:[9,15]}));}},
 vendor:{go:'going to the stadium',home:'counting the takings at home',jp:'tray',stops(B,o){const mate=people().find(q=>q!==o&&q.spec.wb===B.id&&q.spec.role==='vendor'&&q.__vs),s0=mate?-mate.__vs:Math.random()<.5?1:-1;   // one of them at the grill, the other at the drinks
  let w=null,lx=0;for(const x of [2.7*s0,3.8*s0,-2.7*s0,-3.8*s0]){w=psOut(B,x,1.15,o);if(w){lx=x;break;}}if(!w)return null;o.__vs=lx>0?1:-1;let on=false;try{on=!!SPT.M;}catch(e){}
  const f=bldWorld(B,lx,B.hd+6),gr=lx>0,L=psMix(on?[gr?'selling sausages by the gate':'pouring drinks for the crowd','shouting what is left','giving somebody their change']:[gr?'scrubbing the grill':'stacking cups for the next match','counting the takings','chalking up the prices']);
  return L.slice(0,3).map(t=>({x:w.x,z:w.z,fx:f.x,fz:f.z,lab:t,anim:'interact',dur:[11,17]}));}},
 porter:{go:'going to the warehouse',home:'resting their back at home',jp:'crate',stops(B,o){const R=psMix([[-3,.6,-5,.6],[3,.6,5,.6],[-.9,-2.05,-.9,-4]]),w=psOut(B,2.75,1,o),c=bldWorld(B,3.7,B.hd+1);
  return [w?{x:w.x,z:w.z,fx:c.x,fz:c.z,lab:'loading up at the hand cart',anim:'pick',dur:[4,7]}:psStop(B,[0,2.4,0,4],'taking a crate in at the door',{anim:'pick',dur:[4,7]}),
   psStop(B,R[0],pick(['stacking a crate on the rack','finding room on the top shelf']),{dur:[7,11]}),psStop(B,R[1],pick(['shifting sacks to make room','rolling a barrel into its corner','stacking a crate on the rack']),{dur:[7,11]})];}},
 doorman:{go:'going to the tower',home:'brushing their coat at home',stops(B,o){let w=null,lx=0;for(const x of psMix([2.45,-2.45])){w=psOut(B,x,.95,o);if(w){lx=x;break;}}if(!w)return null;
  const f=bldWorld(B,lx,B.hd+6),L=psMix(['minding the door of the tower','watching who comes and goes','taking in a parcel for the fourth floor','holding the door for somebody']);
  return L.slice(0,3).map((t,i)=>({x:w.x,z:w.z,fx:f.x,fz:f.z,lab:t,anim:i===1?'interact':'fold',dur:[12,18]}));}},
 caretaker:{go:'going to see to the tower',home:'mending a chair at home',jp:'broom',stops(B,o){const C=[];for(const x of [4.3,-4.3,3,-3]){const w=psOut(B,x,1.25,o);if(w)C.push([w,bldWorld(B,x,B.hd-1)]);}
  for(const sx of [1,-1])for(const z of [2.5,-1.5]){const w=bldWorld(B,sx*(B.hw+1.25),z);if(psOk(w,o))C.push([w,bldWorld(B,0,z)]);}if(!C.length)return null;
  const L=psMix(['sweeping in front of the tower','washing the lobby windows','picking up what the wind brought','scrubbing a wall somebody drew on','mending a lamp']);
  return psMix(C).slice(0,3).map((c,i)=>({x:c[0].x,z:c[0].z,fx:c[1].x,fz:c[1].z,lab:L[i],anim:i%2?'interact':'work',dur:[9,14]}));}},
 midwife:{go:'going to the hospital',home:'boiling linen at home',stops(B,o){const her=people().some(q=>q.spec.due&&q.life&&bldInside(B,q.g.position.x,q.g.position.z,.5)),F=psFreeOf(B,'work',o).filter(s=>s[1]<0),
   P=psMix([[[.35,1.75,-.9,2.4],her?'asking how the nights have been':'writing in the birth book'],[[3.0,1.2,3.66,1.2],'counting the linen on the shelf'],[[2.2,2.2,.8,3.0],'looking out of the door for the next one'],...F.slice(0,1).map(s=>[s,her?'listening for a small heartbeat':'folding small blankets'])]).slice(0,3);
  return P.map(q=>psStop(B,q[0],q[1],{dur:[10,17]}));}},
 operator:{go:'going to the simulation lab',home:'thinking about the little world at home',stops(B,o,l){const F=psFreeOf(B,'work',o);if(!F.length)return null;l.wi=Math.max(0,(B.K.spots.work||[]).indexOf(F[0]));const S=[];
  for(let j=0;j<3;j++){let t='minding the screens';try{t=lilWorkLab(l);}catch(e){}S.push(psStop(B,F[0],t,{dur:[12,18]}));}return S;}}};
function psNR(r){const D=PS_JOB[r];return {
 go(o,l){l.ns='';l.jp=null;l.rs=null;const B=psOwn(o);let S=null;if(B)try{S=D.stops(B,o,l);}catch(e){softErr('post stops',e);S=null;}
  if(S&&S.length){if(D.jp){l.jp=D.jp;try{vlProp(o,D.jp);}catch(e){}}jbRoundGo(o,l,S,D.go);l.bw=B.id;return;}twIdle(o,l,D.home);},
 arrive(o,l){if(l.ns==='round')return jbRoundArrive(o,l);twStand(o,l,['interact','fold'],D.home,16,26);},
 tick(o,l){jbRoundTick(o,l);},done(o,l){o.lpose=null;}};}
for(const r in PS_JOB)NR[r]=psNR(r);
for(const r in PS_KINDS)psWrap(r);
try{Object.assign(JB_MIND,{waiter:['Table two wants what table three is having. Table three is having doubts.','I remember every order. I forget every face.','Nobody tips in turnips. I keep hoping.'],
 teller:['I count it twice. Then they count it, slowly, in front of me.','Everybody smiles on the way in.','The coins all look alike. The people do not.'],
 usher:['Row three, seat four. No. The other three.','I have seen the end of the film forty times and the beginning never.','Somebody always sits in the wrong seat with great confidence.'],
 salesclerk:['It does the same as the small one. It is bigger.','They come in to look. I let them look.','I do not know how it works either. I know what it costs.'],
 foreman:['Mind your fingers. I say it all day. I still count them at the end.','The belt does not stop for lunch. I do.','If it squeaks, oil it. If it bangs, run.'],
 trainer:['One more. That was not one more, that was half.','Lift with the legs. Everybody has legs.','They all come in the first week of the year. I see them again the next year.'],
 grocer:['Fresh this morning. Most of it.','They squeeze every pear and buy an onion.','A stall is a shop with weather.'],
 accountant:['It adds up. That is the worrying part.','Somebody has to know what a turnip is worth.','The numbers never lie. People do it for them.'],
 secretary:['Everything is filed. Finding it is another matter.','The office runs on me and the water cooler.','I know where everybody is supposed to be.'],
 childminder:['I count them every five minutes. There is always one more or one less.','Somebody is crying. Somebody is always crying. It is rarely the same one.','The sandpit is in their shoes by noon.'],
 butler:['The silver does not polish itself. Nor does anybody else in this house.','I open the door. I close the door. Great matters pass through it.','In this house the fire is never allowed to notice the weather.'],
 vendor:['Sausages! They are hot. That is all I promise.','When they lose I sell more drink. When they win I sell more of everything.','I have never seen a whole match. I have heard them all.'],
 porter:['It goes in. It comes out. I am the part in between.','Somebody stacked this wrong. It was me, yesterday.','Bend the knees, they say. The crates say nothing.'],
 doorman:['Good morning. Good morning. Good morning.','I know who comes home late. I say nothing.','A great many people live here and I hold the door for every one.'],
 caretaker:['Ten floors of stairs and they all end at my broom.','The lift is working. I will say it again tomorrow.','Somebody on the seventh floor owns a drum.'],
 midwife:['They all arrive furious. I take it as a good sign.','Boil water, they say. Nobody ever says what for.','I have met half this village before it had a name.'],
 operator:['The little people are doing well. Better than us, on some days.','I only watch. Mostly.','One of the little people has started keeping a little world of their own. I have not told anyone.']});
 Object.assign(JB_DAY,{waiter:'carries plates from the counter to the tables',teller:'counts money at the bank',usher:'shows people to their seats',salesclerk:'minds the electronics store',foreman:'keeps the factory running',trainer:'works at the gym',grocer:'keeps a stall at the market',
  accountant:'adds up at the office',secretary:'keeps the office in order',childminder:'watches the children at the playground',butler:'keeps the big house in order',vendor:'sells at the stadium',porter:'carries crates at the warehouse',doorman:'minds the door of the tower',caretaker:'keeps the tower swept',operator:'minds the screens at the simulation lab',midwife:'looks after the mothers at the hospital'});}catch(e){}
/* who works here, on the card of the building */
{const _bi=bldInfo;bldInfo=function(B){const I=_bi.apply(this,arguments);try{if(B&&B.stage>=5&&I&&Array.isArray(I.l))for(const q of PS_POST[B.k]||[]){const r=q[0];if(!PS_NEW[r])continue;const L=people().filter(o=>o.spec.role===r&&o.spec.wb===B.id).map(jbNm);
   if(L.length)I.l.push((L.length>1?psPl(PS_NEW[r][1]):PS_NEW[r][1])+': '+L.slice(0,6).join(', ')+'.');}}catch(e){}return I;};}

/* ---------- the book of posts: every post of every finished building, and who holds it ---------- */
/* whoever has the trade and no post yet is given the emptiest one, the nearest to home first; a post at a building that is gone is given up */
function psBook(){const L=[],by=new Map();for(const B of BLD.list){if(B.stage<5)continue;const P=PS_POST[B.k];if(!P)continue;for(let i=0;i<P.length;i++){const q=P[i],e={B,r:q[0],n:q[1],h:[],first:!i};L.push(e);by.set(B.id+q[0],e);}}
 const free=[];for(const o of people()){const s=o.spec,r=s.role;if(!r||!PS_KINDS[r]||isKid(o)||isBaby(o)||s.visitor||s.incarnate){if(s.wb){void(s.wb=undefined);PS.dirty=1;}continue;}
  const e=s.wb?by.get(s.wb+r):null;if(e)e.h.push(o);else{if(s.wb){void(s.wb=undefined);PS.dirty=1;}free.push(o);}}
 for(const o of free){const r=o.spec.role,h=homeAnchor(o);let b=null,bs=1e9;for(const e of L){if(e.r!==r)continue;const v=e.h.length/e.n*200+Math.hypot(e.B.x-h.x,e.B.z-h.z);if(v<bs){bs=v;b=e;}}if(b){o.spec.wb=b.B.id;b.h.push(o);PS.dirty=1;}}
 return L;}
/* who may be asked: 2 for a grown villager without a trade, 1 for one who is still learning somebody else's, or a hand the fields can spare */
function psCan(o,cnt,A){const s=o.spec;if(!s.role||s.wb||lwIn(o)||o.__ev||(o.dying>0)||!o.life||o.move==='none'||o===KS.obj||s.incarnate||s.visitor||s.storyTag||o.held||o.air||o.__story||isKid(o)||isBaby(o))return 0;try{if(snsYoung(o))return 0;}catch(e){}
 if(s.role==='villager')return s.age_stage==='teen'||(s.nw&&NOW()-s.nw<864e5)||s.dream?0:s.ap?1:2;
 if(s.role==='athlete'||PS_KINDS[s.role])return 0;try{return jbCanGive(o,cnt,A)?1:0;}catch(e){return 0;}}
/* work an elder can still do */
const PS_OLD=/^(midwife|teller|usher|grocer|accountant|secretary|childminder|butler|pastor|banker|professor|librarian|storekeeper|shopkeeper|teacher|projectionist|doorman)$/;
const PS_FIT={waiter:t=>t.social*.9+t.kind*.5+t.work*.4,teller:t=>t.honest*1.2+t.work*.4-t.temper*.3,usher:t=>t.kind*.6+t.social*.6,salesclerk:t=>t.social*1.1-t.honest*.2,foreman:t=>t.work*1.2+t.temper*.5,trainer:t=>t.work*.8+t.social*.5,grocer:t=>t.social*.8+t.honest*.4,
 accountant:t=>t.honest*.9+t.work*.6-t.social*.5,secretary:t=>t.work*.7+t.kind*.4,childminder:t=>t.kind*1.5-t.temper*.6,butler:t=>t.honest*.8+t.work*.5-t.temper*.5,vendor:t=>t.social+t.temper*.2,porter:t=>t.work*1.1,doorman:t=>t.honest*.6+t.work*.3-t.social*.2,
 caretaker:t=>t.work*.9+t.kind*.3,midwife:t=>t.kind*1.3+t.work*.5-t.temper*.4,operator:t=>t.work*.6-t.social*.6-t.pious*.5,baker:t=>t.work*.8+t.kind*.3,innkeeper:t=>t.social*1.1,pastor:t=>t.pious*1.6+t.kind*.6,banker:t=>t.honest*.8+t.work*.5,professor:t=>t.work*.6-t.social*.3,projectionist:t=>t.work*.4-t.social*.5,
 storekeeper:t=>t.honest*.7+t.work*.6,worker:t=>t.work,electrician:t=>t.work*.9+t.honest*.3,technician:t=>t.work*.6+t.social*.4,shopkeeper:t=>t.social+t.honest*.6,librarian:t=>t.honest*.6-t.social*.6,nurse:t=>t.kind*1.5+t.work*.5,teacher:t=>t.kind*.8+t.work*.4,smith:t=>t.work,doctor:t=>t.kind+t.work*.5};
function psFit(r,o,B,rank){let t={};try{t=vtr(o);}catch(e){}const T0={kind:t.kind||0,social:t.social||0,work:t.work||0,temper:t.temper||0,honest:t.honest||0,pious:t.pious||0},h=homeAnchor(o);
 return (PS_FIT[r]?PS_FIT[r](T0):0)+(isElder(o)?(PS_OLD.test(r)?.5:-3):0)+rank*1.4-Math.hypot(B.x-h.x,B.z-h.z)/45+vlRand(hashStr((o.spec.name||'')+r),11)*.6;}
/* one more post is filled: the emptiest building first; quiet = say nothing yet */
function psHire(quiet,L){L=L||psBook();const V=L.filter(e=>e.h.length<e.n);if(!V.length)return null;const A=jbWorking().length,cnt={};for(const o of people())if(o.spec.role)cnt[o.spec.role]=(cnt[o.spec.role]||0)+1;
 const D=[];for(const o of people()){const k=psCan(o,cnt,A);if(k)D.push([o,k]);}if(!D.length)return null;
 const staff=B=>L.some(e=>e.B===B&&e.h.length),pr=e=>(staff(e.B)?0:3)+(e.h.length?0:1.5)+(e.first?.8:0)+(e.n-e.h.length)/e.n;V.sort((a,b)=>pr(b)-pr(a));
 for(const e of V.slice(0,6)){let b=null,bs=-1e9;for(const [o,k] of D){const f=psFit(e.r,o,e.B,k);if(f>bs){bs=f;b=o;}}if(!b||bs<-5)continue;const s=b.spec,was=s.role,B=e.B;s.role=e.r;s.wb=B.id;s.wk=0;if(s.ap)s.ap=null;b.__jb=null;
  try{if(b.life&&(b.life.act==='work'||b.life.act==='job')&&!b.held&&!b.air){npcLeave(b);b.life.stage='idle';b.life.act=null;b.life.wait=T+Rn(1,4);}}catch(x){}
  e.h.push(b);PS.log.push([Math.round(RT),e.r,was,B.k]);if(PS.log.length>80)PS.log.splice(0,30);
  if(!quiet)try{const nm=jbNm(b),RN=ROLE_NAME[e.r]||['🧰',e.r],ti=String(RN[1]).toLowerCase(),at=' at '+bldName(B);drama(was==='villager'?nm+' has taken a post: '+ti+at+'.':nm+', who was '+aAn(was)+', is now '+aAn(ti)+at+'.',false,RN[0]);}catch(x){}
  return [b,e.r,was,B];}return null;}
/* the first time, a good many posts are filled at once, and it is said once */
function psFound(again){const m=psMem();if(m.v&&!again)return 0;const first=!m.v;m.v=1;const got={},L=psBook();let n=0;for(let i=0;i<200;i++){const x=psHire(true,L);if(!x)break;got[x[1]]=(got[x[1]]||0)+1;n++;}
 if(n&&first){const K=Object.keys(got).sort((a,b)=>got[b]-got[a]),N=K.slice(0,5).map(r=>psPl(String((ROLE_NAME[r]||[0,r])[1]).toLowerCase()));try{drama('The buildings of the village have taken on staff: '+n+(n>1?' people have':' person has')+' found work as '+N.join(', ')+(K.length>5?' and more.':'.'),true,'🧰');}catch(e){}}
 PS.L=L;if(n||PS.dirty){PS.dirty=0;jbKeep();}else saveSoon();return n;}

/* ---------- through the working hours a holder stays at the post ---------- */
const PS_SERVE=/^(waiter|grocer|usher|vendor|childminder|doorman|salesclerk|trainer|shopkeeper)$/;
const PS_KEEP=/^(sleep|nap|eat|wash|shelter|jail|fam|school|birth|birthwait)$/;
/* counters stay open a little longer than the fields, so that people who work all day can still come in; and somebody has to serve the midday meal */
const PS_LATE=/^(waiter|grocer|salesclerk|trainer|shopkeeper|teller|banker|librarian|baker|technician|operator|innkeeper)$/,PS_NOON=/^(waiter|grocer)$/,PS_SHUT=18.4;
/* on Christmas Eve and on the last day of the year only the ones who serve food and drink are still there in the evening */
const PS_EVE=/^(waiter|innkeeper)$/;
/* work that is done sitting down, or behind a stall: [how often, the errand that stands for it] */
const PS_DESK={accountant:[.65,'deskn'],secretary:[.25,'deskw'],grocer:[1,'sell']};
{const _np=npcPlan;npcPlan=function(o){const f=o&&o.forcePlan,a=_np.apply(this,arguments);if(f||!o||!o.person||!o.spec||!o.spec.wb||(window.__NOAUTO&&!PS.test))return a;
  try{const B=psOwn(o),s=o.spec,r=s.role;if(!B||!psHas(B,r)||!rtnFree(o)||(W.rain||0)>.55||(W.snow||0)>.6)return a;const R=routine();if(R.ph==='night'||calShut(B.k))return a;
   const why=a==='bgo'&&o.__bp?String(o.__bp.why||''):'';if(a==='bgo'&&(/^(heal|wait)$/.test(why)||RTN_TOIL.test(why)))return a;
   let b=rtnBlock(o),duty=false;const C=calNow(),we=C.we;                   // duty: a shift while the rest of the village is free, so home has to wait for it
   if(r==='usher'&&psShow(B)){duty=b!=='work';b='work';}
   else if(we&&PS_SERVE.test(r)&&/^(free|sunday|family)$/.test(b)&&R.hr<16&&hashStr((s.name||'')+R.key+'post')%3===0){b='work';duty=true;}
   else if(!we&&/^(free|out|home)$/.test(b)&&PS_LATE.test(r)&&!(C.half&&!PS_EVE.test(r))&&R.hr>15&&R.hr<PS_SHUT){b='work';duty=true;}
   else if(b==='lunch'&&PS_NOON.test(r)){b='work';duty=true;}
   if(PS_KEEP.test(a)&&!(duty&&a==='fam'))return a;
   if(b!=='work'||npcNeeds(o).food<28)return a;
   const p=o.g.position,near=Math.hypot(B.x-p.x,B.z-p.z)<Math.max(B.hw,B.hd)+16;
   if(a==='job')return a;                                                                                // a round that feeds or heals somebody, or fetches what the work needs, is work
   if(a!=='work'){if(/^(build|fetch|mourn|flee)$/.test(a))return a;                                   // the village's building goes on, and so does what cannot wait
    if(near){if(Math.random()>=.92)return a;}                                                             // at the post: there they stay
    else if(!(RTN_OPT.test(a)||a==='bgo'||(duty&&a==='fam'))||Math.random()>=.6)return a;}                                   // away from it: more often than not they remember where they should be
   const D=PS_DESK[r],G=D&&BGO[D[1]];
   if(G&&G.k===B.k&&Math.random()<D[0]){const sp=B.K.spots&&B.K.spots[G.sp];if(sp&&sp.some((q,i)=>bldSpotFree(B,G.sp+i,o))){rtnClear(o);o.__bp={a:'bgo',b:B.id,why:D[1]};return 'bgo';}}
   if(a!=='work')rtnClear(o);return 'work';}catch(e){softErr('post plan',e);}return a;};}

/* ---------- somebody is at the counter: people with time on their hands come in ---------- */
/* building: [how many at once, the reasons that bring them] */
const PS_CUST={bank:[3,'save','save','queue'],elec:[3,'elook'],shop:[3,'shop'],smith:[1,'tools'],lib:[3,'read','books'],market:[5,'buy'],gym:[3,'train'],college:[3,'study'],eat:[2,'dine'],sim:[3,'little'],bake:[2,'bread']};
const PS_WHY=new Set();for(const k in PS_CUST)for(const w of PS_CUST[k].slice(1))PS_WHY.add(w);
function psAtPost(q,B){const l=q.life;return !!(l&&l.stage==='do'&&!q.held&&!q.air&&((l.act==='work'&&l.ns!=='home')||(l.act==='bgo'&&l.b===B.id))&&bldInside(B,q.g.position.x,q.g.position.z,2.5));}
function psOpen(B){const L=PS.L;if(!L||calShut(B.k))return false;for(const e of L)if(e.B===B)for(const q of e.h)if(psAtPost(q,B))return true;return false;}
/* who has the time: after work, at lunch, on a free morning; in working hours the ones without a trade and the old, and now and then somebody who slips out */
function psTime(o,lax){const b=rtnBlock(o);return b==='free'||b==='lunch'||b==='out'||(b==='work'&&(!rtnTrade(o)||(!o.spec.wb&&(isElder(o)||!!lax))));}
function psMayCome(o,B,lax){const s=o.spec,l=o.life;if(!l||!twFree(o)||!rtnFree(o)||isKid(o)||s.wb===B.id||(o.__psc||0)>T||o.forcePlan||o===KS.obj)return false;
 if(l.stage!=='idle'&&!/^(wander|explore|rest|alone|lean|home)$/.test(l.act||''))return false;return psTime(o,lax);}
function psWhy(B,o){const C=PS_CUST[B.k];if(!C)return null;const why=C[1+Math.floor(Math.random()*(C.length-1))],D=BGO[why];if(!D||D.k!==B.k||(why==='train'&&o&&isElder(o)))return null;
 const sp=B.K.spots&&B.K.spots[D.sp];return sp&&sp.some((q,i)=>bldSpotFree(B,D.sp+i,o||null))?why:null;}
function psCustomers(){if(RT<PS.cT)return;PS.cT=RT+2.2;const L=PS.L;if(!L||!L.length)return;const R=routine();if(R.ph==='night'||R.hr<R.wake+1||R.hr>PS_SHUT+.4||(W.rain||0)>.55||(W.snow||0)>.6)return;
 const K=[],seen=new Set();for(const e of L){if(seen.has(e.B.id)||!PS_CUST[e.B.k])continue;seen.add(e.B.id);K.push(e.B);}if(!K.length)return;
 const B=K[PS.ci=(PS.ci+1)%K.length];if(!psOpen(B))return;const P=people();let n=0;for(const q of P){const l=q.life;if(l&&l.act==='bgo'&&l.b===B.id)n++;}if(n>=PS_CUST[B.k][0])return;
 const why=psWhy(B,null);if(!why)return;let b=null,bs=1e9,got=0;const lax=Math.random()<.35;
 for(let i=0;i<140&&got<8;i++){const o=P[Math.floor(Math.random()*P.length)];if(!o||!psMayCome(o,B,lax)||(why==='train'&&isElder(o)))continue;const p=o.g.position,d=Math.hypot(B.x-p.x,B.z-p.z);if(d>120)continue;got++;const v=d+Math.random()*40;if(v<bs){bs=v;b=o;}}
 if(!b)return;b.__psc=T+320;b.__psh=0;twSend(b,B,why,Rn(.3,1.2));PS.sent++;}
/* and whoever has just been served may go on to the next door, twice at most */
function psNext(o,from){const A=BLD.byId.get(from);if(!A||!PS.L||!rtnFree(o)||isKid(o)||!psTime(o))return false;const seen=new Set();let best=null,bw=null,bs=1e9;
 for(const e of PS.L){const B=e.B;if(B===A||seen.has(B.id)||!PS_CUST[B.k])continue;seen.add(B.id);const d=Math.hypot(B.x-A.x,B.z-A.z);if(d>55||o.spec.wb===B.id||!psOpen(B))continue;const why=psWhy(B,o);if(!why)continue;const v=d+Math.random()*30;if(v<bs){bs=v;best=B;bw=why;}}
 if(!best)return false;o.__psh=(o.__psh|0)+1;o.__psc=T+320;o.__bp={a:'bgo',b:best.id,why:bw};o.forcePlan='bgo';return true;}
{const _nf=npcFinish;npcFinish=function(o){const l=o&&o.life,from=l&&l.act==='bgo'&&PS_WHY.has(l.why)?l.b:0,r=_nf.apply(this,arguments);
  try{if(from&&o.alive&&!o.forcePlan&&!o.held&&!o.air&&(o.__psh|0)<2&&!(window.__NOAUTO&&!PS.test)&&Math.random()<.5)psNext(o,from);}catch(e){softErr('post next',e);}return r;};}

/* ---------- every couple of seconds ---------- */
function psTick(){if(RT<PS.t)return;PS.t=RT+2;if(!PS.t0)PS.t0=RT;if(!running||S.dead||(window.__NOAUTO&&!PS.test))return;if(RT-PS.t0<16)return;try{if(!WORLDOK.ready||WORLDOK.loading)return;}catch(e){}
 if(!psMem().v){try{if(!jbMem().v)return;}catch(e){}psFound();PS.seen=1;PS.bT=RT+6;return;}
 if(!PS.seen){PS.seen=1;const L=psBook();PS.L=L;if(L.length&&!L.some(e=>e.h.length)){psFound(true);return;}}   // the hiring was noted but the people were not kept (the game was closed too soon): once more, without saying it again
 if(RT>=PS.bT){PS.bT=RT+6;PS.L=psBook();if(PS.dirty){PS.dirty=0;jbKeep();}}
 if(!PS.fT)PS.fT=T+Rn(40,70);if(T>PS.fT){PS.fT=T+Rn(50,90);if(psHire(false,PS.L)){PS.dirty=0;jbKeep();}}
 psCustomers();}
{const _vt=vlLifeTick;vlLifeTick=function(dt){_vt.apply(this,arguments);try{psTick();}catch(e){softErr('posts',e);}};}

setTimeout(()=>{try{Object.assign(window.__JOB,{PS,PS_NEW,PS_POST,PS_CUST,psBook,psHire,psFound,psTick,psOwn,psCan,psCustomers,psNext,psOpen,psMem});}catch(e){}},0);
