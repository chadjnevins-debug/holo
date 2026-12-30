/* ============================================================
   60 WAYS: what somebody is like shows in what they do.
   A person can be a big eater, a clown, somebody who trains, or somebody with a habit that has hold
   of them (spec.way). Each is a small thing the village can see: hungry again an hour after dinner,
   a dance nobody asked for, an arm that has to be admired, an afternoon lost and paid for.
   Words in the description of somebody new are read for these (and for a goatee, a cropped head,
   drawings on the arms, a trained build). The little scenes are played by the same hand that plays
   "things nobody saw coming" (13n), so they wait their turn and nobody is talked over.
   Last: the guest book. A player can have somebody particular written into a page that is kept with
   their own saved life; whoever is on it walks in once, as a newcomer like any other.
   ============================================================ */
const WY={t:0,L:[],lt:0,box:0,boxT:0,n:0,log:[],act:null};
function wyOf(o){const w=o&&o.spec&&o.spec.way;return w&&typeof w==='object'?w:null;}
function wyList(){if(RT<WY.lt)return WY.L;WY.lt=RT+6;const L=[];for(const o of people())if(o.alive&&o.life&&wyOf(o)&&!isBaby(o))L.push(o);return WY.L=L;}

/* ---------- somebody new: what the words about them say ---------- */
const WY_RX={eat:/\b(glutton\w*|big eater|always (eating|hungry)|eats? (a lot|too much|all day|constantly|everything)|loves? (to eat|food|eating))\b/,goof:/\b(goofy|goofball|clown\w*|joker|prankster|jester|silly)\b/,
 fit:/\b(buff(?! of)|muscular|muscled|brawny|burly|bodybuilder|weightlifter|strongman)\b/,hab:/\b(addict\w*|junkie|drugs?|hooked on)\b/,ink:/\btattoo/,goat:/\bgoatee\b/,buzz:/\b(buzz ?cut|crew ?cut|cropped hair|close.cropped)\b/};
/* said of them, and not said the other way round ("no tattoos", "never touches drugs", "a history buff") */
function wyHas(t,rx){const m=rx.exec(t);if(!m)return false;const b=t.slice(Math.max(0,m.index-44),m.index);return !/(\b(no|not|never|without|hates?|against|anti|quit|former|gave up|free of|away from)|n't)\W+(\w+\W+){0,2}$/.test(b)&&!(m[0]==='buff'&&/[a-z]{3,} $/.test(b)&&!/\b(is|was|and|very|quite|really|pretty|rather|somewhat|bit|kind of|sort of|but|looks?|got|get|gets|getting|stays?|keeps?)\s$/.test(b));}
function wyRead(spec){const st=spec.age_stage||'adult';if(spec.way||st==='baby')return;const t=[spec.personality,spec.description,spec.appearance].join(' ').toLowerCase();if(t.length<4)return;
 const w={},grown=st==='adult',man=spec.gender!=='female';if(wyHas(t,WY_RX.eat))w.eat=1;if(wyHas(t,WY_RX.goof))w.goof=1;
 if(grown){if(wyHas(t,WY_RX.fit)){w.fit=1;if(!(spec.buff>0))spec.buff=.6;}if(wyHas(t,WY_RX.hab))w.hab=1;if(wyHas(t,WY_RX.ink))spec.tattoo=1;if(man&&wyHas(t,WY_RX.goat)){spec.beard_style='goatee';if(!(spec.beard>0))spec.beard=.8;}}
 if(man&&st!=='child'&&wyHas(t,WY_RX.buzz))spec.hair_style='buzz';if(Object.keys(w).length)spec.way=w;}
/* only somebody who is being made now; whoever comes back out of a saved life is left as they are */
{const f=spawnObject;spawnObject=function(spec,at,opts){try{if(spec&&spec.category==='person'&&!spec.model&&!(opts&&opts.created))wyRead(spec);}catch(e){softErr('ways',e);}return f.apply(this,arguments);};}

/* ---------- a big eater is hungry again long before anybody else ---------- */
{const f=npcTick;npcTick=function(o,dt){const w=o.spec.way;if(w&&w.eat&&o.spec.nd)o.spec.nd.food=Math.max(0,o.spec.nd.food-dt*.026);return f.apply(this,arguments);};}
{const f=bldUseDone;bldUseDone=function(o,l){const r=f.apply(this,arguments);try{const w=wyOf(o);if(w&&w.eat&&l&&(l.why==='dine'||l.why==='bread')){const C=campState();C.food=Math.max(0,(C.food||0)-.5);
   if(Math.random()<.5)evSay(o,pick(l.why==='dine'?['The same again, please. And then the same again.','Is there more? There is always more.','I will have what they did not finish.']:['Two loaves. No. Four.','One for now, one for the walk home.']),2.8);}}catch(e){softErr('ways',e);}return r;};}
function wyNear(o,k){let b=null,bs=1e9;for(const B of bldDone(k)){const d=Math.hypot(B.x-o.g.position.x,B.z-o.g.position.z);if(d<bs){bs=d;b=B;}}return b;}
/* off to eat, or to the gym, when nothing else is asked of them */
function wyOut(o){const w=o.spec.way,l=o.life,n=npcNeeds(o);if(!BLD.ready||!mdGrown(o)||!twFree(o)||!rtnFree(o)||o.forcePlan||o.seated||l.stage==='go'||l.act==='bgo'||l.act==='whim'||(W.rain||0)>.5)return false;const h=routine().hr;
 if(w.eat&&n.food<72&&n.food>=30&&h>=8&&h<21)for(const [k,why] of [['eat','dine'],['bake','bread']]){const B=wyNear(o,k);if(B&&outSpot(B,why,o)){twSend(o,B,why,Rn(.3,1.6));return true;}}
 if(w.fit&&h>=7&&h<21&&n.rest>35&&n.food>=30&&T-(o.__wyG||-1e9)>1500){const B=wyNear(o,'gym');if(B&&outSpot(B,'train',o)){o.__wyG=T;twSend(o,B,'train',Rn(.3,1.6));return true;}}
 return false;}

/* ---------- two things to do with the arms ---------- */
LP.wyflex=function(o,B,ax,v,el,w){const p=.5+.5*Math.sin(el*5);lpArm(B,ax,'r',lpV(v,.05,.2,1),lpV(v,.1,1,-.5-.25*p),w);lpArm(B,ax,'l',lpV(v,.05,.2,-1),lpV(v,.1,1,.5+.25*p),w);};
LP.wybox=function(o,B,ax,v,el,w){const s=Math.sin(el*2.4)*.3;lpArm(B,ax,'r',lpV(v,.8,.15,.4+s),lpV(v,.55,1,0),w);lpArm(B,ax,'l',lpV(v,.8,.15,-.4+s),lpV(v,.55,1,0),w);};

/* ---------- the habit: between times, wanting it, far away, paying for it; or clean, for now ---------- */
function wyHabOf(o){const s=o.spec;let h=s.hab;if(!h||typeof h!=='object')h=s.hab={s:0,t:NOW()+Rn(.35,1.1)*36e5,n:0};return h;}
function wyUse(o,unseen){const s=o.spec,h=wyHabOf(o),n=npcNeeds(o);h.s=2;h.t=NOW()+Rn(7,13)*6e4;h.n=(h.n||0)+1;s.coin=+Math.max(0,(+s.coin||0)-Rn(2,6)).toFixed(1);n.social=Math.min(100,n.social+25);o.__wyT=RT+Rn(25,60);
 if(unseen)try{addEvent(gpNm(o)+' went off alone and came back with a faraway look.');}catch(e){}saveWorldSoon();}
function wyHab(o,now){const h=wyHabOf(o),l=o.life,n=npcNeeds(o),idle=l.stage==='do'&&/^(wander|social|rest|alone|stroll|visit|home|fam)$/.test(l.act||'');
 if(h.s===4){if(now>(h.rc||0)){h.rc=now+864e5;if(Math.random()<((now-(h.cl||now))/864e5>14?.02:.07)){h.s=1;h.t=now+50*6e4;h.cl=0;try{addEvent(gpNm(o)+' has slipped back into an old habit.');}catch(e){}}}return;}
 if(h.s===0){if(now>h.t){h.s=1;h.t=now+50*6e4;}return;}
 if(h.s===1){if(now>h.t||(now>h.t-38*6e4&&!(here()&&npcHear(o)>0)))wyUse(o,true);else if(idle)l.label='restless, wanting something badly';return;}        // unseen, or with no quiet moment to be had, it simply happens
 if(h.s===2){if(now>h.t){h.s=3;h.t=now+Rn(18,35)*6e4;h.lw=0;n.rest=Math.min(n.rest,30);if(o.lpose==='tipsy'&&!o.__nlTip)o.lpose=null;return;}
  if(l.stage==='go'&&o.target&&!o.seated&&!o.held&&!o.air&&l.act!=='bgo'&&l.act!=='whim'){if(!o.lpose)lpSet(o,'tipsy');if(o.lpose==='tipsy'&&!o.__nlTip)l.label='wandering about, miles away';}else if(o.lpose==='tipsy'&&!o.__nlTip)o.lpose=null;return;}
 if(h.s===3){if(now>h.t){h.s=0;h.t=now+Rn(2,5)*36e5;return;}n.rest=Math.max(0,n.rest-.3);if(idle)l.label='paying for it now';}}

/* ---------- the little scenes ---------- */
/* somebody to do it at: one of the nearest who is standing about, and they stay a moment */
const wyPal=o=>{const p=o.g.position,L=whNear(o,14,q=>gpGrown(q)&&tFree(q)&&evFree(q)&&q.life.stage!=='go'&&q.life.act!=='whim'&&q.life.act!=='bgo').sort((a,b)=>a.g.position.distanceToSquared(p)-b.g.position.distanceToSquared(p)).slice(0,3);return L.length?pick(L):null;};
const wyLiked=(o,q,v)=>{try{if(q&&q.alive){bondAdd(q,o,v||Rn(2,5));const n=npcNeeds(q);n.social=Math.min(100,n.social+8);}const m=npcNeeds(o);m.social=Math.min(100,m.social+14);}catch(e){}return null;};
function wyQuiet(o){const p=o.g.position,P=people();let b=null,bs=-1;for(let i=0;i<16;i++){const a=Math.random()*TAU,d=Rn(10,26),x=p.x+Math.sin(a)*d,z=p.z+Math.cos(a)*d;if(!vlOpen(x,z,.8))continue;let m=1e9;
  for(const q of P){if(q===o)continue;const e=Math.hypot(q.g.position.x-x,q.g.position.z-z);if(e<m){m=e;if(m<3)break;}}if(m>bs){bs=m;b={x,z};}}return b;}
const wyEv=t=>({get(){return Math.random()<.34?t:'';},enumerable:true});        // only now and then worth writing down
Object.assign(WHIM,{
 wydance:Object.defineProperty({w:()=>0,q:wyPal,go:'about to show somebody a dance',dance:1,say:[[0,'Stop what you are doing. I have a new dance.'],[1,'Please, no.'],[0,'It goes like this. No, wait. Like this!'],[1,'That is not a dance. That is somebody being stung.'],[0,'It is called the Sting. You are welcome.']],end:wyLiked},'ev',wyEv('showed off a dance nobody asked for')),
 wyjoke:Object.defineProperty({w:()=>0,q:wyPal,go:'going to tell somebody a joke',say:[[0,'What do you call a sheep with no legs?'],[1,'I do not want to know.'],[0,'A cloud!'],[1,'…'],[0,'Because it is… on the ground. And fluffy. I thought it was good.']],end:wyLiked},'ev',wyEv('told a joke and was the only one who laughed')),
 wyjoke2:Object.defineProperty({w:()=>0,q:wyPal,go:'going to tell somebody a joke',say:[[0,'Knock knock.'],[1,'We do not have doors like that here.'],[0,'Knock knock!'],[1,'…Who is there.'],[0,'I forgot. I got excited that you answered.']],end:wyLiked},'ev',wyEv('started a joke and lost the end of it')),
 wybox:Object.defineProperty({w:()=>0,q:wyPal,go:'about to pretend something',pose:'wybox',say:[[0,'Help. I am shut in.'],[0,'There are walls. You cannot see them.'],[1,'There is nothing there.'],[0,'That is what makes it so hard to get out.'],[1,'I am walking away now.'],[0,'Bring a ladder!']],end:wyLiked},'ev',wyEv('was shut in a box that was not there')),
 wyflex:Object.defineProperty({w:()=>0,q:wyPal,go:'going to show somebody an arm',pose:'wyflex',say:[[0,'Look at this arm.'],[0,'Go on. Look at it.'],[1,'You showed me this morning.'],[0,'It has grown since this morning.'],[1,'It has not.'],[0,'Feel it. No? Your loss.']],end:wyLiked},'ev',wyEv('made somebody admire an arm')),
 wysnack:Object.defineProperty({w:()=>0,q:wyPal,go:'going to ask somebody about food',say:[[0,'Are you going to eat that?'],[1,'I am not eating anything.'],[0,'But if you were. Would you finish it?'],[1,'Go and find some bread.'],[0,'I found the bread. That is the trouble. It is gone.']],end:(o,q)=>{const n=npcNeeds(o);n.food=Math.max(0,n.food-8);return wyLiked(o,q,1);}},'ev',wyEv('went round asking who was going to finish what')),
 wyslip:{w:()=>0,at:wyQuiet,go:'slipping away on their own',crouch:1,say:[[0,'Nobody look at me for a minute.'],[0,'…There. That is better. That is so much better.']],end:o=>{wyUse(o);return null;},ev:'went off alone and came back with a faraway look'},
 wyhigh:Object.defineProperty({w:()=>0,q:wyPal,go:'drifting over to tell somebody something',say:[[0,'Have you ever looked at your hands? Really looked?'],[1,'Are you well?'],[0,'I am so well. I am the most well. Everything is humming.'],[1,'Go and lie down.'],[0,'The ground is humming too.']],end:(o,q)=>wyLiked(o,q,-2)},'ev',wyEv('told somebody the ground was humming')),
 wylow:{w:()=>0,go:'looking for somewhere to sit down',crouch:1,say:[[0,'Never again. I mean it this time.'],[0,'…I said that last time.']],end:o=>{wyHabOf(o).lw=1;const n=npcNeeds(o);n.rest=Math.min(n.rest,24);return null;},ev:'sat with head in hands for a good while'}});
/* things only this one says, as they were written on the page they came from: 'one line|the answer|the next line' */
function wyOwn(o){const S=o.spec.say;if(!Array.isArray(S)||!S.length)return null;let i=Math.floor(Math.random()*S.length);if(i===o.__wyS)i=(i+1)%S.length;o.__wyS=i;const L=String(S[i]).split('|').map(t=>t.trim()).filter(Boolean).map((t,j)=>[j%2,t]);return L.length?L:null;}
WHIM.wysay={w:()=>0,q:wyPal,go:'going over for a word with somebody',get say(){return WY.say||[[0,'Hello.']];},end:wyLiked};
/* these are theirs alone: they do not count as the village's surprise of the day, and are not remembered as one */
function wyPlay(o,k){const L0=WHM.last;if(k==='wysay'){WY.say=wyOwn(o);if(!WY.say)return false;}let ok=false;try{ok=whStart(o,k);}catch(e){softErr('ways',e);}WHM.last=L0;if(ok){const q=o.life.with,m=q&&q.life;if(m){m.wait=Math.max(m.wait||0,T+12);if(m.stage==='do')m.until=Math.max(m.until||0,T+12);}o.__wyK=k;WY.n++;WY.log.push([Math.round(RT),k]);if(WY.log.length>60)WY.log.splice(0,30);}return ok;}
{const f=whEnd;whEnd=function(o,w){const r=f.apply(this,arguments);try{if(w&&/^wy/.test(w.k)&&o.spec.whd){o.spec.whd=o.spec.whd.filter(k=>!/^wy/.test(k));if(!o.spec.whd.length)void(o.spec.whd=undefined);}}catch(e){}return r;};}
/* nobody in the middle of a scene (theirs or anybody's) is called away to look at a thing that might be theirs */
{const f=ownLoose;ownLoose=function(q){return f.apply(this,arguments)&&!(q.life&&q.life.act==='whim');};}
/* nor fetched for a hug, a meeting, or to stand and watch something else */
{const f=tFree;tFree=function(o){return f.apply(this,arguments)&&o.life.act!=='whim';};}
/* a scene is heard whole, one voice at a time: each line waits for the one before it to be finished, the scene keeps the
   floor from its first line to its last, and no other talk is begun across it */
{const f=whStart;whStart=function(o){const r=f.apply(this,arguments);if(r)WY.act=o;return r;};}
{const f=whTick;whTick=function(){const o=WY.act;if(o)try{const l=o.life,w=l&&l.act==='whim'?l.wh:null,q=w&&l.with,m=q&&q.person&&q.life;if(!w||w.done||!o.alive)WY.act=null;else if(l.stage==='do'){
   if(m&&m.stage!=='go'&&tFree(q)){m.wait=Math.max(m.wait||0,T+2);if(m.stage==='do')m.until=Math.max(m.until||0,T+2);}        // whoever it is said to stays to hear it
   if(T>=w.n&&!o.held&&!o.air&&cvActive()){
   if((cvVoice()||CONV.q.length)&&T-(w.h0||(w.h0=T))<6){w.n=T+.1;l.until=Math.max(l.until,T+6);}
   else{w.h0=0;if(!CONV.on&&npcHear(o)>0){const p=o.g.position;CVS.t=RT;CVS.x=p.x;CVS.z=p.z;CVS.n=Math.min(CVS.n,4);}}}}}catch(e){softErr('ways',e);}return f.apply(this,arguments);};}
{const f=cvSceneOK;cvSceneOK=function(o){const a=WY.act,l=a&&a.life;if(l&&l.act==='whim'&&l.stage==='do'&&o!==a&&o!==l.with)return false;return f.apply(this,arguments);};}
{const f=cvReady;cvReady=function(){const o=WY.act;return f.apply(this,arguments)&&!(o&&o.life&&o.life.act==='whim');};}
function wyCan(o){return here()&&(!cvActive()||cvSceneOK(o))&&evFree(o)&&!lwIn(o)&&!o.spec.ill&&!o.forcePlan&&o.life.act!=='whim'&&o.life.act!=='bgo'&&npcHear(o)>0&&routine().ph!=='night'&&!VLF.ev&&!CONV.on&&!CONV.plan&&chatterOK()&&!people().some(q=>q.life&&q.life.act==='whim');}
function wyNext(o){const w=o.spec.way,h=w.hab?wyHabOf(o):null,L=[];if(h&&h.s===1)return 'wyslip';if(h&&h.s===3)return h.lw?null:'wylow';if(h&&h.s===2)L.push('wyhigh','wyhigh');
 if(o.spec.say)L.push('wysay','wysay','wysay');if(w.goof){L.push('wydance','wyjoke','wyjoke2','wybox');if(w.fit)L.push('wyflex');}else if(w.fit&&Math.random()<.3)L.push('wyflex');if(w.eat)L.push('wysnack');const M=L.filter(k=>k!==o.__wyK);return M.length?pick(M):L[0]||null;}
function wyTick(){if(RT<WY.t)return;WY.t=RT+2;if(!running||S.dead||window.__NOAUTO)return;if(!WY.box&&RT>WY.boxT&&WORLDOK.ready&&!WORLDOK.loading)wyBox();const L=wyList();if(!L.length)return;const now=NOW();
 for(const o of L){const w=wyOf(o),l=o.life;if(!w||!o.alive||!l||o.held||o.air)continue;if(w.fit&&!(o.spec.fit>=22))o.spec.fit=22;if(w.hab&&(o.spec.age_stage||'adult')==='adult')wyHab(o,now);
  if(o.__wyT==null){o.__wyT=RT+Rn(40,110);o.__wyO=RT+Rn(20,60);}
  if(RT>o.__wyO){o.__wyO=RT+Rn(45,90);if((w.eat||w.fit)&&wyOut(o))continue;}
  if(RT<o.__wyT)continue;if(!wyCan(o)){o.__wyT=RT+8;continue;}const k=wyNext(o),h=o.spec.hab;o.__wyT=k&&wyPlay(o,k)?RT+Rn(200,420)*(h&&h.s===2?.4:1):RT+25;}}
{const f=updWorld;updWorld=function(){const r=f.apply(this,arguments);try{wyTick();}catch(e){softErr('ways',e);}return r;};}

/* ---------- what people call them, and what the sheet about their health says ---------- */
{const f=vWord;vWord=function(o){const w=f.apply(this,arguments);try{const y=wyOf(o);if(y){const h=y.hab&&o.spec.hab,x=[];if(y.goof)x.push('a clown');if(y.eat)x.push('always hungry');
   if(h)x.push(h.s===4?'off an old habit, for now':h.s===2?'far away on something just now':h.s===3?'paying for a habit today':'in the grip of a habit');if(y.fit)x.push('strong');return x.concat(w);}}catch(e){}return w;};}
{const f=hlLines;hlLines=function(s){const L=f.apply(this,arguments);try{const h=s&&s.way&&s.way.hab&&s.hab;if(h)L.push(h.s===4?'🌱 Off the habit, for now':'🌀 A habit that will not let go');}catch(e){}return L;};}
{const f=hlSheet;hlSheet=function(o){const h=o&&o.spec&&wyOf(o)&&wyOf(o).hab&&o.spec.hab;if(!h)return f.apply(this,arguments);const cs=choiceSheet,him=o.spec.gender==='female'?'her':'him';
  choiceSheet=function(t,sub,Q,cb,cls){Q.unshift(h.s===4?['wyback','🌀','Let the habit back in','It was part of '+him+'.']:['wyclean','🌱','Help '+him+' put it down','It may not hold for ever.']);return cs.call(this,t,sub,Q,cb,cls);};
  try{return f.apply(this,arguments);}finally{choiceSheet=cs;}};}
{const f=hlDo;hlDo=function(o,k){if(k!=='wyclean'&&k!=='wyback')return f.apply(this,arguments);if(!o||!o.alive||!wyOf(o))return;const h=wyHabOf(o),nm=gpNm(o),now=NOW();let t;
  if(k==='wyclean'){h.s=4;h.cl=now;h.rc=now+864e5;if(o.lpose==='tipsy'&&!o.__nlTip)o.lpose=null;t=nm+' has put the habit down. For now.';try{hearts(5,tHeadPos(o));}catch(e){}}else{h.s=1;h.t=now+50*6e4;h.cl=0;t=nm+' has the old habit back.';}
  try{addEvent(t);note((k==='wyclean'?'🌱 ':'🌀 ')+t);}catch(e){}saveWorldSoon();};}

/* ---------- the guest book ---------- */
const WY_F=['name','gender','personality','hair_color','hair_style','beard_style','skin_tone','eye_color','outfit_color','wear','legs','acc','accC'],WY_N={age:[16,95],beard:[0,1],buff:[0,1],build:[-1,2],height:[.9,1.12],tattoo:[0,1]};
function wySpec(e){const a=e&&e.spec;if(!a||typeof a!=='object')return null;const s={category:'person',age_stage:'adult',relationship:'newcomer'};for(const k of WY_F)if(typeof a[k]==='string'&&a[k].length<(k==='personality'?240:48))s[k]=a[k];
 for(const k in WY_N)if(typeof a[k]==='number'&&isFinite(a[k]))s[k]=clamp(a[k],WY_N[k][0],WY_N[k][1]);if(!s.name||s.name.trim().length<2)return null;s.gender=s.gender==='female'?'female':'male';
 if(Array.isArray(a.say)){const L=a.say.filter(t=>typeof t==='string'&&t.trim()).slice(0,16).map(t=>t.slice(0,420));if(L.length)s.say=L;}if(+e.rev>0)s.gr=+e.rev;const w=a.way;if(w&&typeof w==='object'){const y={};for(const k of ['eat','goof','fit','hab'])if(w[k])y[k]=1;if(Object.keys(y).length)s.way=y;}s.gid=String(e.id).slice(0,40);return s;}
/* the page about somebody who already lives here has been written again: they change their clothes and their ways, and keep their life, their home and their friends */
function wyAgain(o,e){const s=wySpec(e);if(!s||!o.alive||o.held||o.air||o.__ev)return false;const t=o.spec;for(const k of [...WY_F,...Object.keys(WY_N),'say'])if(k!=='name'&&k!=='gender'&&k!=='age'&&s[k]!=null)t[k]=s[k];if(s.way)t.way=s.way;t.gr=s.gr;
 try{const m=(mem.people||[]).find(q=>q.id===o.id);if(m)m.personality=t.personality||'';}catch(x){}try{if(!o._crw&&crwDrop(o))crwWake(o);}catch(x){softErr('guests',x);}return true;}
/* whoever is on the page and has not come yet comes now: from the edge of the land, knowing nobody, with one thing to say */
async function wyGuests(L){const done=Array.isArray(mem.gst)?mem.gst:(mem.gst=[]);let n=0;for(const e of (Array.isArray(L)?L:[]).slice(0,6)){try{if(!e||e.id==null||(+e.slot||1)!==SLOT)continue;const id=String(e.id).slice(0,40),cur=people().find(o=>o.spec.gid===id);if(cur&&+e.rev>(+cur.spec.gr||0)){if(wyAgain(cur,e)){n++;if(n===1&&typeof e.hello==='string'&&e.hello)hiSay(cur,e.hello);}else WY.again=1;}if(done.includes(id))continue;
   if(people().some(o=>o.spec.gid===id)){done.push(id);continue;}const s=wySpec(e);if(!s||plWho(s.name))continue;const [x,z]=edgePoint();const o=await spawnObject(s,new THREE.Vector3(x,0,z),{silent:true,landed:true});if(!o||!o.alive)continue;
   done.push(id);n++;const nm=gpNm(o);addNews('🧳',nm+' arrived from beyond the hills.');addEvent(nm+' arrived and asked to stay.');if(o.life)o.forcePlan='social';if(n===1)hiSay(o,typeof e.hello==='string'?e.hello:'');}catch(x){softErr('guests',x);}}
 if(n){saveWorldSoon();saveSoon();}return n;}
async function wyBox(){if(WY.box)return;WY.box=1;if(!DBH)return;let d=null;try{const r=await withTO(DBH.doc('guests/book').get(),9000);if(!r){WY.box=0;WY.boxT=RT+240;return;}d=r.exists?r.data():null;}catch(e){return;}        // no answer: asked again later. Not theirs to read: never again
 try{if(d&&Array.isArray(d.list)&&d.list.length&&!S.dead)await wyGuests(d.list);if(WY.again){WY.again=0;WY.box=0;WY.boxT=RT+120;}}catch(e){softErr('guests',e);}}
/* ---------- Job keeps to where his day is ----------
   His little things to do (a flower, a stroll, pacing, a run, foraging) were all measured from the old meadow in the middle of the land, and whom he went to talk to was drawn from
   the whole village. With a home far from the meadow that made a day of marching: there for a flower, home again, there for the pond, home again, straight through the water.
   Now the little things happen where he is, a far errand is something he does now and then, and he walks round the pond. What the player asks of him is not touched. */
const JW={in:0,dec:0,mIn:0,R:55,next:0,gNext:0,cut:0,log:[],hold:[],u:null,m:0,g:0,h:0,skip:0};
function jwFar(){return Math.hypot(KS.pos.x,KS.pos.z)>45;}
function jwOpen(r0,r1){const p=KS.pos;for(let t=0;t<30;t++){const a=Math.random()*TAU,r=r0+Math.random()*(r1-r0),x=p.x+Math.sin(a)*r,z=p.z+Math.cos(a)*r;try{if(Math.hypot(x,z)>WR-2||bldAt(x,z,.9)||plcWet(x,z,.7)||solShut(x,z,.35,p.x,p.z,x,z))continue;if(t<18&&solCross(p.x,p.z,x,z,r+1,.18))continue;}catch(e){continue;}return [x,z];}return null;}
{const _dp=diskPointR;diskPointR=function(r0,r1){if(JW.in&&!JW.off&&jwFar()){const q=jwOpen(Math.max(1,r0||0),Math.max(r1||0,(r0||0)+3));if(q)return q;}return _dp.apply(this,arguments);};}
{const _da=doAct;doAct=function(){const was=JW.in;JW.in=1;try{return _da.apply(this,arguments);}finally{JW.in=was;}};}
{const _g=gatherPoint;gatherPoint=function(){if(JW.dec)JW.g=1;return _g.apply(this,arguments);};}
{const _h=heartAct;heartAct=function(){const r=_h.apply(this,arguments);if(r&&JW.dec)JW.h=1;return r;};}   // a grave he means to visit, somebody dear he goes up to: that is not a whim
{const _m=mndDo;mndDo=function(){JW.mIn++;let r;try{r=_m.apply(this,arguments);}finally{JW.mIn--;}if(r&&JW.dec)JW.m=1;return r;};}
/* may he set out for a far place now? The way home in the hours that belong to home, an empty belly, a roof in the rain: always. A plan he made himself: yes.
   Wood and stones from the trees: every few minutes by day. Anything else: one errand now and then, in the hours that are his own or his work's. */
function jwMay(x,z,take){if(!JW.next)JW.next=T+Rn(120,300);const n=S.needs;let blk='free',H=null,early=false;try{blk=rtnJobBlock();}catch(e){}try{H=rtnJobHome();}catch(e){}
 const out=blk==='work'||blk==='free',home=!!(H&&Math.hypot(x-H.x,z-H.z)<18);
 if(n.hunger<35||n.energy<20||(n.thirst!=null&&n.thirst<30)||W.rain>.5||(home&&!out))return true;
 if(JW.m||JW.mIn||JW.h){if(take)JW.next=Math.max(JW.next,T+Rn(240,420));return true;}
 if(JW.g){try{early=colonyInit().stage<LIFE_PLAN.length+5;}catch(e){}if((out||early)&&T>=JW.gNext){if(take)JW.gNext=T+Rn(200,320);return true;}return false;}
 if(out&&T>=JW.next){if(take)JW.next=T+Rn(480,720);return true;}return false;}
/* somebody or something far away that he was about to walk to on a whim: not now, and nothing is felt or counted for a visit that does not happen */
{const _u=useObject;useObject=function(o,how){if(JW.dec&&!JW.off){JW.u=how;try{const p=o&&o.g&&o.g.position;if(p&&how!=='romance'&&Math.hypot(p.x-KS.pos.x,p.z-KS.pos.z)>JW.R&&!jwMay(p.x,p.z,false)){JW.skip=1;if(o.spec&&o.spec.edible&&!o.claimed){o.claimed=true;JW.hold.push(o);}return false;}}catch(e){}}return _u.apply(this,arguments);};}
/* the beach on a whim: only when a far errand is his to make (a called-off trip used to start itself again, and a boat was called for nothing) */
{const _b=bchJob;bchJob=function(what,who,asked){if(JW.dec&&!JW.off&&!asked){try{const q=bchXZ(bchWater(0)-3,0);if(Math.hypot(q.x-KS.pos.x,q.z-KS.pos.z)>JW.R&&!jwMay(q.x,q.z,false)){JW.skip=1;return false;}}catch(e){}}return _b.apply(this,arguments);};}
function jwNear(){const p=KS.pos;let b=null,bd=34;for(const o of people()){if(!o.alive||o.hostile||o.__sea||o.held||o.air||o.carried||o.g.visible===false)continue;const l=o.life;if(l&&/sleep|birth|dead|event/.test(l.act||''))continue;try{if(lwIn(o)||isBaby(o))continue;}catch(e){}const d=Math.hypot(o.g.position.x-p.x,o.g.position.z-p.z);if(d<bd){bd=d;b=o;}}return b;}
/* is what he just made up his mind to do a march? '' = let him, 'no' = not now */
function jwJudge(){const p=KS.pos,L=(KS.cur?[KS.cur]:[]).concat(KS.queue);let far=null;for(const a of L){if(a&&a.t==='walk'&&typeof a.x==='number'&&Math.hypot(a.x-p.x,a.z-p.z)>JW.R){far=a;break;}}if(!far)return '';
 if(L.some(a=>a&&a.home))return '';return jwMay(far.x,far.z,true)?'':'no';}
/* something to do right here instead */
function jwLocal(talk){const n=S.needs,was=JW.in,wd=JW.dec;JW.in=1;JW.dec=0;try{
  if(talk||n.social<35){const b=jwNear();if(b&&useObject(b,'talk')!==false)return 'talk';}
  const r=Math.random(),dusk=W.night>.3||W.dusk>.5,wet=W.rain>.5||W.snow>.5;
  if(r<.3){const q=jwOpen(2,11);if(q){Q(...toStand(),A.walk(q[0],q[1]),A.g('lookaround'));return 'stroll';}}
  if(r<.5&&!wet&&W.night<.6){doAct('pick_flowers');return 'flowers';}
  if(r<.62&&dusk&&!wet){Q(...toStand(),...jsdOut(),A.base('lie'),A.fn(()=>{KS.lookSkyUntil=T+40;}));return 'sky';}
  if(r<.84){let H=null;try{const B=bldAt(KS.pos.x,KS.pos.z,0);if(B&&B.k!=='tower')H={k:'b',B};}catch(e){}
   if(H)jsdSit(H,true);else Q(...toStand(),A.base('sit'));Q(A.wait(Rn(12,22)));return 'sit';}   // (indoors on a chair, when one is free)
  Q(...toStand(),A.g('stretch'),A.wait(.6),A.g('lookaround'));return 'look';}finally{JW.in=was;JW.dec=wd;}}
{const _d=decide;decide=function(){if(JW.off||KS.cur||KS.queue.length||T<KS.nextAuto||KS.mode!=='normal'||KS.sleeping||KS.riding||KS.fight||KS.convo)return _d.apply(this,arguments);
  let ca=null,co=null,r,bt=null,rb=false,jc=null;const was=JW.in;try{bt=BCH.trip;rb=!!ROM.busy;jc=JCARRY.o;}catch(e){}try{ca=new Set(apples.filter(a=>a.claimed));co=new Set(OBJ.list.filter(o=>o.claimed));}catch(e){}
  try{for(let i=0;i<3;i++){JW.in=1;JW.dec=1;JW.u=null;JW.m=0;JW.g=0;JW.h=0;JW.skip=0;try{r=_d.apply(this,arguments);}finally{JW.in=was;JW.dec=0;}
    let v='';try{if((!rb&&ROM.busy)||(!jc&&JCARRY.o))break;v=jwJudge();}catch(e){softErr('job way',e);}if(v!=='no'&&!(JW.skip&&!KS.cur&&!KS.queue.length))break;   // courting, or a child he has gone to pick up: somebody is waiting for him
    try{if(BCH.trip&&BCH.trip!==bt)BCH.trip=null;}catch(e){}
    try{if(ca)for(const a of apples)if(a.claimed&&!ca.has(a))JW.hold.push(a);if(co)for(const o of OBJ.list)if(o.claimed&&!co.has(o)&&!JW.hold.includes(o))JW.hold.push(o);}catch(e){}   // what he had his eye on stays spoken for while he thinks again
    const talk=JW.u==='talk';clearQ();JW.cut++;
    if(i<2&&!talk)KS.nextAuto=T;else{try{const k=jwLocal(talk);for(const a of KS.queue)a.aut=1;JW.log.push(k);if(JW.log.length>80)JW.log.splice(0,40);}catch(e){softErr('job way',e);}break;}}}
  finally{for(const h of JW.hold)h.claimed=false;JW.hold.length=0;}
  return r;};}
/* round the water, not through it */
function jwWet(x0,z0,x1,z1){const dx=x1-x0,dz=z1-z0,d=Math.hypot(dx,dz);if(d<.6)return false;const n=Math.min(16,Math.floor(Math.min(d,8)/.5));for(let i=1;i<=n;i++){const k=i*.5/d;if(plcWet(x0+dx*k,z0+dz*k,.15))return true;}return false;}
{const _bj=bldJobWay;bldJobWay=function(){try{const c=KS.cur;if(!JW.off&&c&&c.t==='walk'&&KS.mode==='normal'&&!KS.riding&&!KS.swim&&typeof c.x==='number'&&!c.__path&&T>(c.__jwT||0)&&RT>=PTH.jt){c.__jwT=T+.6;const fresh=c.__ox==null||(c.__wx!=null&&(c.x!==c.__wx||c.z!==c.__wz)),gx=fresh?c.x:c.__ox,gz=fresh?c.z:c.__oz,p=KS.pos;
   if(!plcWet(gx,gz,.25)&&!plcWet(p.x,p.z,.05)&&jwWet(p.x,p.z,gx,gz)){const L=gridPath(null,p.x,p.z,gx,gz,.26);PTH.t=RT+.1;PTH.jt=RT+.3;if(L&&L.length){c.__path={L,i:0};c.__ox=gx;c.__oz=gz;c.__wx=c.x;c.__wz=c.z;c.bestD=null;}else c.__jwT=T+4;}}}catch(e){softErr('job water',e);}return _bj.apply(this,arguments);};}
/* ---------- the old fire in the middle is one place among many ----------
   A few hundred people with an hour to themselves used to drift there from all over the land. Whoever has work there, lives there, or is called to something there still goes; of those who
   only want to pass the time there is room for a dozen or so, and the rest find something to do in their own part of the village. */
const MID={R:15,cap:14,t:-9,n:0,cut:0,by:{},off:0};
const MID_IDLE=/^(play|kidplay|social|gossip|argue|errand|wander|explore|alone|lean|rest|eat|dance|firedance|music|listen|stretch|visit|follow|stroll|carry|chores|help|woodchop|fetch|garden|nap|lantern)$/;
function midIn(p,r){return Math.hypot(p.x-CAMP.pos.x,p.z-CAMP.pos.z)<(r||MID.R);}
function midCount(){if(RT>=MID.t){MID.t=RT+.8;let n=0;for(const q of people()){if(!q.alive||q.held||q.carried||q.g.visible===false)continue;if(midIn(plcAt(q)))n++;}MID.n=n;}return MID.n;}
function midSend(o){const l=o.life,a=l.act;npcLeave(o);l.with=null;l.sub=null;l.haul=null;l.place=null;l.stage='go';MID.cut++;MID.by[a]=(MID.by[a]||0)+1;
 if(isKid(o)){l.act='play';const q=plcPlay(o);l.hops=3+(Math.random()*3|0);plcGo(o,q[0],q[1],'playing near home',true);return;}
 const r=Math.random(),H=o.spec.home;if(r<.35)for(const h of plcMine(o)){if(h.camp||Math.hypot(h.x-H.x,h.z-H.z)>45)continue;const s=h.seats.find(s=>!s.by||s.by===o||s.by.alive===false);if(!s)continue;s.by=o;l.seat=s;l.act='rest';plcGo(o,s.p.x+Math.sin(s.yaw)*.58,s.p.z+Math.cos(s.yaw)*.58,'sitting with the neighbours');h.cook=T+60;return;}
 if(r<.7)plcHelp(o,['lending a hand at','stopping by','carrying water to']);else plcHome(o,Math.random()<.5?'garden':'home',pick(['tending their vegetable patch','sitting outside at home','sweeping the doorstep']),1.6,3.2);}
{const _ns=npcStart;npcStart=function(o){const fp=o&&o.forcePlan,r=_ns.apply(this,arguments);try{const l=o&&o.life,H=o&&o.spec.home;if(!MID.off&&l&&l.stage==='go'&&o.target&&!fp&&!o.__ev&&!o.__pair&&!o.__story&&!o.__cpl&&!o.talking&&!o.spec.visitor&&!o.spec.incarnate&&H&&isFinite(H.x+H.z)&&!isBaby(o)&&MID_IDLE.test(l.act||'')&&midIn(o.target)&&!midIn(H,MID.R+8)){if(midCount()>=MID.cap)midSend(o);else MID.n++;}}catch(e){softErr('middle',e);}return r;};}
/* when everybody is called together at the fire or at the shrine: a small village all comes. In a big one every corner keeps the day, or looks up at the
   sky, round its own fire, and only a few stand in the middle; a show or a wedding there has the people who live nearest, not half the village */
const MID_ALL=/^(keeping |celebrating |telling scary stories|staring at |watching the (falling|northern))/;
function midMay(o){return !(!o.life||o.held||o.air||o.__ev||o.__pair||o.carried||o.downT>0||/^(sleep|nap|jail|arrest|crime|crimeflee|birth|birthwait)$/.test(o.life.act||'')||isBaby(o)||o.spec.visitor);}
{const f=gatherCrowd;gatherCrowd=function(c,label,secs,filter){let G=null;try{const t=String(label||'');if(!MID.off&&c&&people().length>70&&midIn(c,18)&&!(/^celebrating /.test(t)&&!VLF.ev)){
   const P=people().filter(o=>midMay(o)&&(!filter||filter(o))),used=new Set(),near=(x,z,n,D)=>{const L=P.filter(o=>!used.has(o)).map(o=>[o,Math.hypot(o.g.position.x-x,o.g.position.z-z)]).filter(q=>q[1]<D).sort((a,b)=>a[1]-b[1]).slice(0,n).map(q=>q[0]);for(const o of L)used.add(o);return L;};
   G=[];if(MID_ALL.test(t)){for(const h of PLC.L)if(!h.camp&&!midIn(h,MID.R+4)&&G.length<9){const L=near(h.x,h.z,6,34);if(L.length>1)G.push([{x:h.x,z:h.z},L]);}const L=near(c.x,c.z,8,40);if(L.length)G.push([c,L]);}else G.push([c,near(c.x,c.z,16,60)]);}}catch(e){softErr('middle crowd',e);G=null;}
  if(!G||!G.length)return f.apply(this,arguments);const out=[];for(const [at,L] of G){const s=new Set(L);if(s.size)out.push(...f.call(this,at,label,secs,o=>s.has(o)));}return out;};}
setTimeout(()=>{try{Object.assign(window.__JOB,{MID,midCount,plcYard,plcPlay,JW,jwOpen,jwJudge,WY,wyGuests,wyPlay,wyTick,wyUse,wyHabOf,wyRead,wyNext,wyOut});}catch(e){}},0);
