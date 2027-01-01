/* ================= real conversations =================
   People speak because they have something to say. One place decides who talks, about what, and when:
   1. The floor. One voice at a time in the whole village. Passing remarks, greetings and stock lines are not said aloud any more. Lines that belong to something that is
      really happening (a fire, a thief caught, a trial) wait for the floor for a few seconds, and are let go if it does not come free.
   2. The talk. Now and then two people with a reason to talk are brought together: one walks over, they face each other, and every line answers the one before.
      The subject is something that happened or that matters to one of them: a death, a birth, an unsolved theft, what the god told somebody, a quarrel, a sick child.
      Each subject gets a weight; if nothing weighs enough, it stays quiet. What was talked about is remembered, so it is not talked to death.
   3. Near you. Only people within earshot of where you are looking, or of Job, hold these talks; the camera never moves by itself (a tag at the edge of the screen points to a speaker who is out of view).
   4. At any hour. Job stops what he is doing when somebody comes up to him, and goes on with it afterwards. At night couples talk quietly before they sleep, and somebody who cannot sleep gets up.
   Saved: mem.cv = {k: what has been talked about, l: the last talks}. ================= */
const CONV={on:null,plan:null,ready:[],next:20,aiT:0,busy:false,pass:0,amb:0,canned:0,q:[],qT:0,endT:-99,who:new Map(),used:[],log:[],n:0,lines:0,drop:0,lvl:1,tickT:0,lastTry:0,wk:0,wkT:0};
try{const c=JSON.parse(localStorage.getItem('job.conv')||'{}');if(c.l===0||c.l===2)CONV.lvl=c.l;}catch(e){}
function cvSet(){try{localStorage.setItem('job.conv',JSON.stringify({l:CONV.lvl}));}catch(e){}}
function cvActive(){try{return running&&!startOpen&&!SELFTEST.on&&!window.__noConv;}catch(e){return false;}}
const cvCap=t=>{t=String(t||"");return t.charAt(0).toUpperCase()+t.slice(1);};
const cvJ=p=>p==='job';
const cvP=p=>cvJ(p)?KS.pos:p.g.position,cvName=p=>cvJ(p)?heirName():p.spec.name||'Someone',cvFirst=p=>cvJ(p)?heirName():murFirst(p.spec.name);
const cvDist=(a,b)=>Math.hypot(cvP(a).x-cvP(b).x,cvP(a).z-cvP(b).z);
/* is anybody speaking right now? */
function cvVoice(){try{return !!(SPK.cur||SPK.pend||tkWho()||T<(KS.speakingUntil||0)||VOICE.speaking);}catch(e){return false;}}

/* ---------- 1. the floor ---------- */
const CV_URG=/\b(WOLVES|THIEF|HELP|FIRE|MURDER|MY HOME|MY HOUSE)\b|\b(help|thief|fire|wolves|murder|watch out|get out)!/;
{const _ns=npcSay;npcSay=function(o,text,dur,force){if(CONV.pass||!o||!o.alive||!text||!cvActive())return _ns.apply(this,arguments);
  if(qolReal(o)){if(CONV.on)cvStop('you');CONV.q.length=0;return _ns.apply(this,arguments);}          // said to you: always, at once
  text=String(text);const urg=CV_URG.test(text),look=()=>{if(!CONV.on)o.speakUntil=T+Math.min(3,text.length/12);};
  const you=T-lastUser<9||T-controls.lastTouch<6,slip=/^(Don't tell him|You didn't hear it|He'd kill me|You saw nothing)/.test(text);
  if(isBaby(o)||(!urg&&!slip&&(CONV.amb>0?!force||CONV.canned>0:!force&&!you))){CONV.drop++;look();return;}   // a passing remark or a stock cheer: they mutter it, nobody has to hear it
  if(!urg&&!you&&!cvSceneOK(o)){CONV.drop++;look();return;}                                            // something small and far off, or one more line than the moment is worth
  if(CONV.on){if(!urg){CONV.drop++;return;}cvStop('alarm');}
  if(!CONV.q.length&&!cvVoice()){cvScene(o,text,dur);return;}
  CONV.q=CONV.q.filter(x=>x.o!==o||urg===x.urg);CONV.q.push({o,text,dur,urg,exp:RT+(urg?4:8)});if(CONV.q.length>4)CONV.q.splice(CONV.q.findIndex(x=>!x.urg)>=0?CONV.q.findIndex(x=>!x.urg):0,1);};
 const amb=fn=>function(){CONV.amb++;try{return fn.apply(this,arguments);}finally{CONV.amb--;}};
 const can=fn=>function(){CONV.amb++;CONV.canned++;try{return fn.apply(this,arguments);}finally{CONV.amb--;CONV.canned--;}};ambWin=can(ambWin);ambLose=can(ambLose);opinionTick=can(opinionTick);stageShow=can(stageShow);
 updObjects=amb(updObjects);npcGreetings=amb(npcGreetings);f57Tick=amb(f57Tick);storyTick24=amb(storyTick24);
 const mt=murTick;murTick=function(){if(cvActive())return;return mt();};}
/* a scene: a few lines in one place, near enough to hear, then quiet again */
const CVS={t:-99,n:0,x:0,z:0};
function cvSceneOK(o){const p=o.g.position,c=CVS;if(!npcHear(o)||Math.min(Math.hypot(p.x-controls.target.x,p.z-controls.target.z),Math.hypot(p.x-KS.pos.x,p.z-KS.pos.z))>20)return false;if(RT-c.t<10&&c.n<6&&Math.hypot(p.x-c.x,p.z-c.z)<9)return true;return RT-c.t>(CONV.lvl===2?22:CONV.lvl===0?120:30)&&RT-(CONV.endT||-99)>7;}
function cvScene(o,text,dur){const p=o.g.position,c=CVS,same=RT-c.t<10&&Math.hypot(p.x-c.x,p.z-c.z)<9;c.n=same?c.n+1:1;c.t=RT;c.x=p.x;c.z=p.z;CONV.pass++;try{npcSay(o,text,dur,true);}finally{CONV.pass--;}CONV.qT=RT+.3;CONV.log.push([Math.round(RT),'scene',c.n]);if(CONV.log.length>200)CONV.log.splice(0,80);}
function cvQTick(){if(!CONV.q.length||RT<CONV.qT)return;CONV.q=CONV.q.filter(x=>RT<x.exp&&x.o.alive);const x=CONV.q[0];if(!x||cvVoice())return;CONV.q.shift();cvScene(x.o,x.text,x.dur);}
/* Job's own passing remarks wait too, while others are in the middle of something */
{const _sy=say;say=function(t,opts){try{if(CONV.on&&!CONV.pass&&cvActive()&&t){if(T-lastUser<12||RT-TALK.chatT<25||T-controls.lastTouch<4)cvStop('Job');else{CONV.jobQ={t:String(t),opts,exp:RT+30};return;}}}catch(e){}return _sy.apply(this,arguments);};}

/* ---------- what there is to talk about ---------- */
function cvMem(){const m=mem.cv=mem.cv&&typeof mem.cv==='object'?mem.cv:{};if(!m.k||typeof m.k!=='object')m.k={};if(!Array.isArray(m.l))m.l=[];return m;}
const CV_BIG=[[/murder/i,'murder',100],[/\b(has died|died|passed away|was killed|drowned|struck down|burned to death)\b/i,'death',94],[/\b(buried|funeral|laid to rest)\b/i,'death',60],[/\b(born|gave birth)\b/i,'birth',82],[/\b(married|wedding)\b/i,'wed',80],
 [/\b(found guilty|hanged|sentenced|innocent|pardoned|could not prove|arrested)\b/i,'verdict',86],[/\b(elected|chosen again|stepped down)\b/i,'elect',64],[/\b(broke up|left (him|her))\b/i,'split',66],[/^the god\b/i,'god',70]];
const CV_DRAMA=[[/caught .* stealing/i,'caught',74],[/stole from/i,'theft',58],[/sworn rivals|fallen out/i,'rivals',62],[/shoved|loud argument/i,'row',50],[/ugly talk/i,'rumor',52],[/tore down/i,'god',74],[/blessed the work/i,'god',46],[/moved into/i,'news',38],[/has become the village|took flowers|back from the grave/i,'news',56],[/looked after|treated/i,'kind',30]];
const CV_SKIP=/secret|does not know|\bpray(s|er|ed|ing)?\b|gossip|playing the|played for|lessons|conversation with|in debt to the voice/i;
const CVN={a:null,L:[]};
function cvNames(x){const L=[],A=pplAll();if(CVN.a!==A){CVN.a=A;const N=CVN.L=[];for(let i=0;i<A.length;i++){const n=A[i].spec.name;if(n)N.push(n);}}const N=CVN.L;for(let i=0;i<N.length;i++)if(x.includes(N[i]))L.push(N[i]);for(const g of graves())if(g.name&&x.includes(g.name)&&!L.includes(g.name))L.push(g.name);return L;}
function cvFacts(){const now=NOW(),F=[],keys=new Set();
 const add=(k,w,t,x,half,o)=>{const h=Math.max(0,(now-t)/36e5);if(h>96)return;x=awGod(String(x).replace(/\s+/g,' ').trim());const names=cvNames(x),key=k+'|'+(o&&o.key||names[0]||x.slice(0,26));if(keys.has(key))return;keys.add(key);F.push(Object.assign({k,key,w:w*Math.pow(.5,h/half),t,x:cutNice(x,170),names},o||{}));};
 for(const b of awBig().slice(-50).reverse()){const x=String(b.x||'');if(CV_SKIP.test(x)||/^🙏/.test(b.i||''))continue;const r=CV_BIG.find(z=>z[0].test(x));add(r?r[1]:'news',r?r[2]:42,b.t,x,r?22:10);}
 for(const d of (mem.drama||[]).slice().reverse()){const x=String(d.text||'');if(CV_SKIP.test(x))continue;const r=CV_DRAMA.find(z=>z[0].test(x));add(r?r[1]:'news',r?r[2]:26,d.t,x,14);}
 for(const e of (mem.events||[]).slice(-26).reverse()){let x=String(e.text||'');if(!/^(the god|the visitor|the stranger)\b/i.test(x)||CV_SKIP.test(x)||/spoke to|talked to|told/i.test(x))continue;x=x.replace(/^the visitor/i,'The god').replace(/\b(him|he)\b/,heirName());add('god',76,e.t,x,6);}
 for(const s of (mem.told||[])){if(s.s||!s.g)continue;add('told',92,s.t,'The god spoke to '+s.n+' and said: "'+cutNice(s.g,90)+'" '+murFirst(s.n)+' answered: "'+cutNice(s.r||'',90)+'"',5,{key:s.n+Math.round(s.t/6e4),teller:s.n,g:cutNice(s.g,70),r:cutNice(s.r||'',70)});}
 try{for(const c of lwOpenCases()){const K=LWK[c.k]||{sev:1,pub:'the trouble'},top=lwTop(c),sus=top.name&&top.v>=1.5?top.name:null;add('law',64+K.sev*6,c.t,cvCap(K.pub)+(c.v?' ('+c.v+' was the victim)':'')+' is still unsolved. '+(sus?'Many suspect '+sus+'.':'Nobody knows who did it.'),60,{key:'c'+c.id,crime:K.pub,v:c.v,s:sus,by:c.by});}}catch(e){}
 return F;}
/* what is on one person's own mind */
function cvOwn(o){const s=o.spec,F=[],now=NOW(),nm=s.name,add=(k,w,x,d)=>F.push(Object.assign({k,key:k+'|'+nm,w,t:now,x,names:[nm],own:nm},d||{}));if(isKid(o))return F;
 const q=f57Partner(o),p=q&&cvFirst(q);if(s.due)add('due',72,nm+' is expecting '+bnWhat(s)+' soon'+(bnJobIs(s)?', and '+heirName()+' is the father':q&&!s.dueJob?', with '+q.spec.name:'')+'.',{p});
 if(s.sickUntil&&now<s.sickUntil)add('sick',58,nm+' has been sick for days and plays it down.');
 const g=graves().filter(g=>g.name&&now-(g.t||0)<9*864e5&&s.bonds&&(s.bonds[g.name]||0)>=25).sort((a,b)=>b.t-a.t)[0];if(g)add('grief',66,nm+' is mourning '+g.name+', who died '+ago(now-g.t)+(g.how?' ('+cutNice(String(g.how),50)+')':'')+'.',{key:'grief|'+nm+g.name,x1:murFirst(g.name),names:[nm,g.name]});
 const K=murKids(o).filter(k=>k.spec.sickUntil&&now<k.spec.sickUntil)[0];if(K)add('child',74,cvName(K)+', the child of '+nm+', is sick.',{x1:cvFirst(K)});
 if(npcNeeds(o).food<22){if(fdState()<2)add('hungry',48,nm+' has hardly eaten and the stores are low.');else add('peckish',30,nm+' forgot to eat and can think of nothing but supper. There is plenty of food in the village.');}
 if(!s.home&&!s.homeShared&&o.created&&now-o.created>36e5)add('nohome',44,nm+' still has no home here.');
 if(s.amb&&AMBK[s.amb.k]){const pr=ambProg(o),w=ambWant(o);if(w)add('want',40+(pr>.7?16:0),'What '+nm+' wants most: '+w+' ('+(pr>.7?'nearly there':pr>.35?'getting there':'a long way off')+').',{w1:w,near:pr>.7});}
 const jr=jrep(o);if(jr<-18)add('job',50,nm+' has lost patience with '+heirName()+' and holds something against '+HE('him','her')+'.',{bad:1});else if(jr>45)add('job',34,nm+' thinks the world of '+heirName()+'.',{bad:0});
 return F;}
/* Job can be stopped for a word in the middle of most things: not when he carries something, fights, sails, is on his way to bed or in the thick of a story */
function cvJobFree(){if(KS.mode!=='normal'||KS.sleeping||KS.riding||KS.swimming||KS.convo||KS.base==='lie'||KS.inCave||KS.carry||KS.bundle||KS.practice||KS.fight||KS.thinking||S.dead)return false;if(!KS.cur&&!KS.queue.length)return true;
 if(KS.queue.some(a=>a.t==='base'&&a.v==='lie')||KS.cur&&KS.cur.t==='base'&&KS.cur.v==='lie')return false;try{if(ROM.busy||eveHold()||BCH.trip||BCH.boats.some(b=>b.job)||(WLD.E&&!WLD.E.opt.mini))return false;}catch(e){}return true;}
/* while somebody is talking with him he does not walk off; what he was doing goes on afterwards */
{const _pq=processQueue;processQueue=function(){const c=CONV.on||CONV.plan;if(c&&!c.hold&&(c.b==='job'||c.a==='job')&&KS.mode==='normal'&&!KS.riding&&!KS.sleeping&&(c===CONV.on||c.met||cvDist(c.a,c.b)<6)){if(!KS.cur&&KS.queue.length)return;if(KS.cur&&KS.cur.t==='walk'){KS.walking=false;KS.run=false;KS.spdCur=0;return;}}return _pq.apply(this,arguments);};}
const cvAbed=p=>!!(p.life&&p.life.act==='sleep'&&p.life.stage==='do'&&p.alive&&!p.held&&!p.air&&!p.__ev&&!p.__story&&!p.carried&&!p.talking&&!(p.dying>0)&&!isBaby(p)&&p.g.visible!==false);
function cvFree(p){if(cvJ(p))return cvJobFree();
 const l=p.life;return (murFree(p)||CONV.wk&&cvAbed(p))&&!p.spec.visitor&&!p.hostile&&!p.vpose&&!/^(steal|crime|arrest|jail|birth|birthwait|event|argue|flee|romance|storytime|cpl)$/.test(l.act||'')&&!lwIn(p);}
/* how much would this pair have to say about this? */
function cvScore(f,a,b){if(cvJ(a)||(f.teller&&f.teller!==a.spec.name)||(f.own&&f.own!==a.spec.name))return -1;const m=cvMem(),an=a.spec.name,bn=cvName(b);if((f.x1&&f.x1===cvFirst(b))||(f.p&&f.p===cvFirst(b)&&f.k==='wed'))return -1;
 if(f.k==='law'&&(f.v===bn&&f.by===an))return -1;if(f.k==='job'&&cvJ(b)&&!f.bad)return -1;
 let w=f.w;const near=n=>{if(n===an)return 26;const x=a.spec.bonds&&a.spec.bonds[n]||0;return f57Partner(a)&&f57Partner(a).spec.name===n||famParents(a).includes(n)?28:x>=40?16:x<=-25?12:0;};
 let st=0;for(const n of f.names)st=Math.max(st,near(n));w+=st;if(!f.own&&!f.teller&&f.names.includes(bn))w-=30;
 const bd=cvJ(b)?jrep(a):(bondOf(a,b)+bondOf(b,a))/2;w+=clamp(bd,-20,60)*.18;if(!cvJ(b)&&f57Partner(a)===b)w+=8;if(f.k==='god'||f.k==='told')w+=cvJ(b)?14:0;
 for(const x of m.l.slice(-4))if(String(x.k||'').split('|')[0]===f.k)w-=13;
 const seen=m.k[f.key]||0;if(seen){const h=(NOW()-seen)/36e5;w-=h<2?70:h<12?34:14;}if(m.l.some(x=>x.k===f.key&&(x.a===an||x.b===an)))w-=60;
 return w;}
/* the best talk there is to be had near where you are looking (or for one given pair) */
function cvPick(pa,pb,extra,ex){const c=controls.target,near=p=>Math.min(Math.hypot(cvP(p).x-c.x,cvP(p).z-c.z),Math.hypot(cvP(p).x-KS.pos.x,cvP(p).z-KS.pos.z));
 const some=(L,n,f)=>L.length<=n?L:L.map(o=>[f(o)+Rn(0,5),o]).sort((x,y)=>x[0]-y[0]).slice(0,n).map(x=>x[1]),ok=o=>!isKid(o)&&!(ex&&ex.p.includes(o))&&cvFree(o);
 const ps=pa?[pa]:some(people().filter(o=>near(o)<=24&&npcHear(o)>.35&&ok(o)),7,near);if(!ps.length)return null;const all=(extra||[]).concat(cvFacts()).filter(f=>!ex||f.key!==ex.k);let best=null;
 for(const a of ps){const da=near(a);const va=pa||qolInView(a);const mine=all.concat(cvOwn(a));const rest=RT-(CONV.who.get(a.id)||-999)<200?26:0;
  const Q=pb?[pb]:some(people().filter(q=>q!==a&&cvDist(a,q)<15&&ok(q)),7,q=>cvDist(a,q)-(f57Partner(a)===q?9:0)).concat(cvFree('job')&&cvDist(a,'job')<17?['job']:[]);
  for(const b of Q){const d=cvDist(a,b),rb=cvJ(b)?(RT-(CONV.who.get('job')||-999)<150?22:0):RT-(CONV.who.get(b.id)||-999)<200?20:0;let v=0;try{v=voxKey(a)!==(cvJ(b)?'ryan':voxKey(b))?6:0;}catch(e){}if(!va&&!(cvJ(b)||qolInView(b)))v-=8;
   for(const f of mine){const w=cvScore(f,a,b);if(w<0)continue;const s=w-d*1.5-da*.6-rest-rb+v+Rn(0,11);if(!best||s>best.s)best={a,b,f,s,w};}}}
 return best;}

/* ---------- 2. the talk ---------- */
function cvReady(){return cvActive()&&!S.dead&&!document.hidden&&(VOICE.on||TK.open)&&(WATCH.speed||1)===1&&KS.mode==='normal'&&!KS.inCave&&!DRM.on&&!CAVE.on&&(SPACE.alt||0)<5&&!INC.on&&!TALKTO.o&&!KS.convo&&!FATE.stop&&!menuOpen&&!playerChatting()&&!document.querySelector('.sheetWrap.open,#guide.open')&&document.activeElement!==$('#msg');}
function cvGap(){const n=routine().ph==='night'?1.2:1;return n*(CONV.lvl===2?Rn(18,34):CONV.lvl===0?Rn(150,240):Rn(34,60));}
function cvSeek(){if(CONV.plan||CONV.on||RT<CONV.next||RT<CONV.lastTry||!cvReady()||VLF.ev||cvVoice()||CONV.q.length||(CAP&&CAP.on))return;CONV.lastTry=RT+4;
 CONV.ready=CONV.ready.filter(r=>RT-r.t<420&&(cvJ(r.a)||r.a.alive)&&(cvJ(r.b)||r.b.alive));
 const r=CONV.ready.find(r=>cvFree(r.a)&&cvFree(r.b)&&cvDist(r.a,r.b)<16&&npcHear(cvJ(r.a)?r.b:r.a)>.35&&Math.min(Math.hypot(cvP(r.a).x-controls.target.x,cvP(r.a).z-controls.target.z),cvDist(r.a,'job'))<24);
 if(r){CONV.ready.splice(CONV.ready.indexOf(r),1);cvPlan(r.a,r.b,r.f,r);return;}
 const quiet=clamp((RT-Math.max(CONV.endT,0)-60)/9,0,CONV.lvl===0?6:18),p=cvPick();if(p&&p.s>=(CONV.lvl===2?34:CONV.lvl===0?66:44)-quiet){cvPlan(p.a,p.b,p.f,null);return;}CONV.next=RT+(p?8:5);cvLate(quiet);}   // the longer it has been quiet, the smaller the matter that will do
/* the middle of the night: two who lie side by side talk low before they sleep, or somebody who cannot sleep gets up and goes to someone they trust */
function cvLate(q){if(routine().ph!=='night'||RT<CONV.wkT||q<=0||T-lastUser>420)return;CONV.wkT=RT+20;const c=controls.target,now=NOW(),near=p=>Math.min(Math.hypot(cvP(p).x-c.x,cvP(p).z-c.z),cvDist(p,'job'));
 const P=people().filter(o=>cvAbed(o)&&!isKid(o)&&!o.spec.visitor&&near(o)<22&&npcHear(o)>.35&&!(now-(o.__wk||0)<4*36e5));if(!P.length)return;let best=null;CONV.wk=1;
 try{const facts=cvFacts();for(const a of P){const mine=facts.concat(cvOwn(a)),pr=f57Partner(a),L=[];if(pr&&cvAbed(pr)&&cvDist(a,pr)<2.8)L.push([pr,1]);if(cvJobFree()&&cvDist(a,'job')<18)L.push(['job',0]);
   for(const b of people())if(b!==a&&b!==pr&&!isKid(b)&&cvFree(b)&&cvDist(a,b)<11&&(bondOf(a,b)+bondOf(b,a))/2>=15)L.push([b,0]);
   for(const [b,bed] of L)for(const f of mine){const w=cvScore(f,a,b);if(w<30)continue;const s=w+(bed?18:cvJ(b)?28:0)-cvDist(a,b)*1.2-near(a)*.5-(RT-(CONV.who.get(cvJ(b)?'job':b.id)||-999)<240?24:0)+Rn(0,16);if(!best||s>best.s)best={a,b,f,s,bed};}}}finally{CONV.wk=0;}
 if(!best||best.s<30)return;const {a,b,f,bed}=best;for(const o of [a,b])if(!cvJ(o)&&cvAbed(o)){o.__wk=now;if(!bed)cvWakeUp(o);}cvPlan(a,b,f,null,bed);}
function cvWakeUp(o){const l=o.life;npcLeave(o);l.act='social';l.with=null;l.stage='do';l.label='can\'t sleep';l.until=T+30;o.target=null;if(o.clips&&o.clips.LayToIdle){o.lifeAnim='getup';o.lifeOnce=true;}else o.lifeAnim='idle';}
/* two people who meet by themselves talk only if there is something to say and the floor is free */
function cvOffer(a,b,f){if(CONV.plan||CONV.on||!cvReady()||VLF.ev||cvVoice()||RT<CONV.next-(f?40:14))return false;if(isKid(a)||(!cvJ(b)&&isKid(b)))return false;if(!npcHear(a)||!qolInView(a)&&cvDist(a,'job')>18)return false;const p=cvPick(a,b,f?[f]:null);if(!p||p.w<40)return false;cvPlan(a,b,p.f,null);return true;}
npcConversation=async function(a,b){try{const p=CONV.plan;if(p&&p.a===a&&p.b===b){p.met=true;return;}if(a&&b&&a.alive&&b.alive)cvOffer(a,b);}catch(e){softErr('talk plan',e);}};
vLines=async function(kind,a,b,x){return {kind,x};};
vTalk=function(a,b,v){try{if(!v||!v.kind)return;const an=a.spec.name,bn=b.spec.name;if(v.kind==='gossip'){const F=cvFacts().filter(f=>f.names.includes(v.x)||(v.x&&f.x.includes(v.x))).sort((p,q)=>q.w-p.w)[0];if(F)cvOffer(a,b,F);return;}
  if(v.kind==='argue')cvOffer(a,b,{k:'argue',key:'argue|'+[an,bn].sort().join('+'),w:72,t:NOW(),x:an+' has walked up to '+bn+' to have it out: '+(b.spec.caught?bn+' has been caught stealing before.':vtr(b).work<-.3?bn+' lets others do the work.':vtr(b).kind<-.3?bn+' talks badly about people behind their backs.':'old bad blood between them.'),names:[an,bn],own:an,why:b.spec.caught?'thief':vtr(b).work<-.3?'lazy':vtr(b).kind<-.3?'talk':'old'});
  else if(v.kind==='bully')cvOffer(a,b,{k:'bully',key:'bully|'+an,w:50,t:NOW(),x:an+' is picking on '+bn+', who is weaker and alone.',names:[an,bn],own:an});}catch(e){softErr('row',e);}};
jobDebate=async function(o){try{const fa=villagerFaith(o);cvOffer(o,'job',{k:'faith',key:'faith|'+o.spec.name,w:56,t:NOW(),x:o.spec.name+', '+faithWord(fa)+' about the god, wants to know from '+heirName()+' what it is really like: whether it is kind, whether it listens.',names:[o.spec.name],own:o.spec.name,pro:fa>15?1:fa<-15?-1:0});}catch(e){softErr('debate',e);}AUTO.debating=false;};
{const _pr=playRom;playRom=function(o,lines,after){if(!cvActive()||!Array.isArray(lines)||!lines.length)return _pr.apply(this,arguments);if(T-lastUser>12&&(CONV.on||cvVoice()||RT-CONV.endT<(CONV.lvl===2?15:32))){if(after)setTimeout(after,2500);return 2500;}if(CONV.on)cvStop('love');cvClear();const L=lines.map(l=>({who:l.who==='J'?'b':'a',text:l.text}));cvStart({a:o,b:'job',f:{k:'love',key:'rom',w:60,x:'',names:[o.spec.name]},lines:L,rom:1,after,hold:1});return L.reduce((n,l)=>n+1600+l.text.length*85,0);};}
/* face to face with Job, when the AI has nothing: words that fit, or none */
{const _sc=startConvo;startConvo=function(o){if(!cvActive())return _sc.apply(this,arguments);if(CONV.on)cvStop('Job talks');cvClear();if(!o||!o.alive)return;o.talking=true;KS.convo=o;attend(0);KS.lookAt=o.g.position.clone().add(new THREE.Vector3(0,1.6*(o.model?o.model.scale.y:1),0));
  callAI('converse',{o}).then(lines=>{if(lines&&lines.length){playLines(lines,o);return;}o.talking=false;KS.convo=null;KS.lookAt=null;if(isBaby(o)||o.hostile||isKid(o))return;const p=cvPick(o,'job');if(p&&p.w>=25&&!CONV.on){const L=cvCompose(p.a,p.b,p.f);if(L)cvStart({a:o,b:'job',f:p.f,lines:L});}});};}

function cvClear(){const p=CONV.plan;CONV.plan=null;if(p&&p.go)cvRelease(p.a);}
function cvPlan(a,b,f,r,bed){const p=CONV.plan={a,b,f,bed:!!bed,t:RT,lines:r?r.lines:null,gist:r?r.gist:'',feel:r?r.feel:0,met:false,go:false};CONV.log.push([Math.round(RT),'plan',f.k,Math.round(f.w)]);
 for(const q of [a,b])if(!cvJ(q))try{voxOwn(q);if(!VOICE.tts)voxWant(voxKey(q)||'crowd',q.fem);}catch(e){}
 if(!p.lines)cvWrite(p);
 const d=cvDist(a,b);if(bed)p.met=true;else if(d>1.55){const l=a.life,B=cvP(b),A=cvP(a),n=Math.hypot(A.x-B.x,A.z-B.z)||1;npcLeave(a);if(a.seated)a.seated=false;l.act='social';l.with=cvJ(b)?null:b;l.stage='go';l.label='going over to '+cvName(b);l.until=T+30;p.go=true;npcGo(a,B.x+(A.x-B.x)/n*1.15,B.z+(A.z-B.z)/n*1.15);if(d>6)a.run=true;}else p.met=true;}
/* they have been brought together and the words are there: begin. Otherwise wait a little, or let it be */
function cvPlanTick(){const p=CONV.plan;if(!p)return;if(!cvReady()||(p.bed?!cvAbed(p.a)||!cvAbed(p.b):!cvFreeNow(p.a)||!cvFreeNow(p.b))){CONV.log.push([Math.round(RT),'off',cvReady()?1:0]);cvClear();CONV.next=RT+10;return;}
 if(!cvJ(p.b)&&!p.bed){const l=p.b.life;if(l&&l.stage==='do')l.until=Math.max(l.until||0,T+3);else if(l&&l.stage==='go'&&cvDist(p.a,p.b)<16){p.b.target=null;l.stage='do';l.act='social';p.b.moving=false;l.label='waiting for '+cvName(p.a);l.until=T+8;p.b.lifeAnim='idle';}}
 if(!p.met){const d=cvDist(p.a,p.b);if(d<1.5||(d<2.4&&!p.a.moving))p.met=true;}if(p.met&&p.a.life&&!p.bed){p.a.life.until=Math.max(p.a.life.until||0,T+3);}
 const age=RT-p.t;if(!p.met&&age>15&&cvDist(p.a,p.b)<4.5){p.met=true;p.a.target=null;}if(!p.met){if(p.a.run&&cvDist(p.a,p.b)<4)p.a.run=false;if(age>26){CONV.log.push([Math.round(RT),'apart',+cvDist(p.a,p.b).toFixed(1)]);cvClear();CONV.next=RT+8;}else if(p.go&&!p.a.target&&!p.a.moving){const B=cvP(p.b),A=cvP(p.a),n=Math.hypot(A.x-B.x,A.z-B.z)||1;p.a.life.stage='go';npcGo(p.a,B.x+(A.x-B.x)/n*1.15,B.z+(A.z-B.z)/n*1.15);}return;}
 if(!p.lines&&(!p.wr||age>16)){p.lines=cvCompose(p.a,p.b,p.f);if(!p.lines){const o=cvOther(p.a,p.b,p.f.key);if(o){p.f=o.f;p.lines=o.lines;}}if(!p.lines){cvClear();CONV.next=RT+15;return;}}
 if(p.lines&&age<16&&VOICE.on&&!VOICE.tts&&VOX.X.state==='loading'&&!voxHold()&&!(cvJ(p.a)||voxFind(voxKey(p.a)))){if(p.met)return;}   // their voices were put away in a quiet spell and are on the way: the talk begins when they can be heard
 if(p.lines&&!cvVoice()&&!(CAP&&CAP.on)){CONV.plan=null;cvStart(p);}}
function cvOther(a,b,not){const L=cvFacts().concat(cvOwn(a)).filter(f=>f.key!==not).map(f=>[cvScore(f,a,b),f]).filter(x=>x[0]>=24).sort((p,q)=>q[0]-p[0]).slice(0,10);for(const [,f] of L){const lines=cvCompose(a,b,f);if(lines)return {f,lines};}return null;}
function cvFreeNow(p){if(cvJ(p))return KS.mode==='normal'&&!KS.sleeping&&!KS.convo;return !!(p.alive&&p.life&&!p.held&&!p.air&&!(p.downT>0)&&!(p.dying>0)&&!p.__ev&&!p.carried&&!p.talking&&!(p.life.act==='sleep'&&p.life.stage==='do')&&!lwIn(p));}
function cvRelease(p){if(cvJ(p)||!p||!p.alive||!p.life)return;const l=p.life;if(l.act==='social'){p.target=null;l.stage='do';l.until=T+Rn(.4,2);if(p.lifeAnim==='talk')p.lifeAnim='idle';}}
function cvStart(p){const c=CONV.on=Object.assign(p,{i:-1,st:'lead',t0:RT,at:RT+.35,said:0});CONV.log.push([Math.round(RT),'talk',p.f.k,p.lines.length]);CONV.n++;for(const q of [p.a,p.b])CONV.who.set(cvJ(q)?'job':q.id,RT);
 if(!p.hold&&!p.bed)for(const q of [p.a,p.b])cvHold(q,q===p.a?p.b:p.a);claimTalk(4);}
function cvHold(q,to){const x=cvP(to).x-cvP(q).x,z=cvP(to).z-cvP(q).z,y=Math.atan2(x,z);if(cvJ(q)){KS.yawT=y;KS.lookAt=new THREE.Vector3(cvP(to).x,gY(cvP(to).x,cvP(to).z)+1.55,cvP(to).z);return;}const l=q.life;if(!l)return;q._yawT=y;if(q.seated)return;if(!/^(social|visit|stroll|gossip|argue|romance)$/.test(l.act||'')){npcLeave(q);l.act='social';q.lifeAnim='idle';}q.target=null;l.stage='do';l.label='talking with '+cvName(to);l.until=T+6;}
function cvLine(c){const ln=c.lines[++c.i];if(!ln){cvEnd(c);return;}const who=ln.who==='b'?c.b:c.a,to=who===c.a?c.b:c.a;c.sp=who;c.st='say';c.t0=RT;c.heard=false;c.lastV=0;const n0=TK.n;
 if(!c.bed)for(const q of [c.a,c.b]){cvHold(q,q===c.a?c.b:c.a);if(!cvJ(q)&&!q.seated)q.lifeAnim=q===who?(ln.no&&q.clips&&q.clips.Idle_No_Loop?'no':'talk'):'idle';}
 CONV.pass++;try{if(cvJ(who)){say(ln.text,{noVary:true});try{logLine('knight','(to '+cvName(to)+') '+ln.text);}catch(e){}}else{NBvoice=Math.min(NBvoice,RT-.01);npcSay(who,ln.text,null,true);if(TK.n===n0)tkAdd(cvName(who),ln.text,'say');}}catch(e){softErr('talk line',e);}finally{CONV.pass--;}
 c.said++;CONV.lines++;c.read=RT+Math.max(1.8,ln.text.length/13+.9);c.max=RT+ln.text.length*.12+(VOICE.tts?14:9);}
function cvTick(){const c=CONV.on;if(!c)return;claimTalk(2.5);if(c.bed?!cvAbed(c.a)||!cvAbed(c.b):!cvFreeNow(c.a)&&!(c.hold&&c.a.alive)||!cvFreeNow(c.b)&&!c.hold){cvStop('gone');return;}
 if(document.hidden||KS.mode!=='normal'||TALKTO.o||INC.on||DRM.on||(WATCH.speed||1)!==1||RT-TALK.chatT<3){cvStop('you');return;}
 if(!c.bed)for(const q of [c.a,c.b])if(!cvJ(q)&&q.life)q.life.until=Math.max(q.life.until||0,T+3);
 const w=tkWho();if(c.st==='say'){const v=w===c.sp||SPK.cur===c.sp||(SPK.pend&&SPK.pend.obj===c.sp)||(cvJ(c.sp)&&T<(KS.speakingUntil||0));if(v){c.heard=true;c.lastV=RT;}
  const done=RT>c.max||(c.heard?RT-c.lastV>.38:RT>c.read+(VOICE.on&&qolCanHear(c.sp)?2.2:0));if(done){c.st='gap';c.at=RT+Rn(.12,.5);}return;}
 if(w&&w!==c.a&&w!==c.b){c.wait=(c.wait||0)||RT;if(RT-c.wait>12)cvStop('others');return;}c.wait=0;
 if(RT>=c.at)cvLine(c);}
function qolCanHear(p){try{return cvJ(p)||npcHear(p)>0;}catch(e){return true;}}
function cvEnd(c){CONV.on=null;CONV.endT=RT;cvAfter(c);CONV.log.push([Math.round(RT),'end',c.f.k,c.said,Math.round(RT-CONV.who.get(cvJ(c.a)?'job':c.a.id))]);CONV.next=RT+cvGap();
 if(!c.rom)try{const m=cvMem(),K=m.k;K[c.f.key]=NOW();const ks=Object.keys(K);if(ks.length>70)for(const k of ks.sort((x,y)=>K[x]-K[y]).slice(0,ks.length-70))delete K[k];const g=cutNice(c.gist||c.f.x,150);m.l.push({t:NOW(),a:cvName(c.a),b:cvName(c.b),k:c.f.key,g});if(m.l.length>26)m.l.splice(0,m.l.length-26);
  if(!cvJ(c.b)){bondAdd(c.a,c.b,clamp(Math.round((c.feel||0)*3),-8,8)+(c.f.k==='argue'?-5:1));if(cvDist(c.a,'job')<9&&!KS.sleeping)addEvent(heirName()+' overheard '+c.a.spec.name+' and '+c.b.spec.name+' talking: '+cutNice(g,110));}else addEvent(heirName()+' and '+c.a.spec.name+' talked: '+cutNice(g,110));saveSoon();}catch(e){softErr('talk memory',e);}}
function cvAfter(c){if(!c.hold&&!c.bed)for(const q of [c.a,c.b])cvRelease(q);if(cvJ(c.b)&&!KS.convo)KS.lookAt=null;if(c.after)setTimeout(c.after,300);}
function cvStop(why){const c=CONV.on;if(!c)return;CONV.on=null;CONV.endT=RT;cvAfter(c);CONV.log.push([Math.round(RT),'stop',why,c.said]);CONV.next=RT+(why==='gone'?25:35);}
{const _un=updNB;updNB=function(){const r=_un.apply(this,arguments);try{cvQTick();if(CONV.on)cvTick();else if(CONV.plan)cvPlanTick();else if(RT>CONV.tickT||RT<CONV.tickT-2){CONV.tickT=RT+.5;if(CONV.jobQ){const j=CONV.jobQ;if(RT>j.exp)CONV.jobQ=null;else if(!cvVoice()){CONV.jobQ=null;say(j.t,j.opts);}}cvSeek();}}catch(e){if(!CONV.bad){CONV.bad=1;softErr('talks',e);}CONV.on=null;CONV.plan=null;}return r;};}

/* ---------- the words, written for these two people and this matter ---------- */
function cvWho(o){if(cvJ(o))return heirName()+', the young knight the god speaks to; '+PATH_TXT[faithPath()]+'; feeling '+emotion().name;const s=o.spec,q=f57Partner(o),K=murKids(o),nd=npcNeeds(o);let tr='';try{tr=vWord(o).join(', ');}catch(e){}
 return cutNice([s.name+' ('+[s.gender,ageWord(o),s.role].filter(Boolean).join(', ')+')',s.personality&&'nature: '+cutNice(s.personality,60),tr&&'known as '+tr,faithWord(villagerFaith(o))+' about the god',q&&'partner of '+q.spec.name,K.length&&'parent of '+K.slice(0,3).map(k=>k.spec.name).join(', '),s.amb&&AMBK[s.amb.k]&&'wants '+ambWant(o),s.sickUntil&&NOW()<s.sickUntil&&'sick',nd.food<30&&(fdState()<2?'hungry':'ready for a meal'),nd.rest<25&&'worn out'].filter(Boolean).join('; '),330);}
function cvRel(a,b){if(cvJ(b)){const r=jrep(a);return a.spec.name+(a.spec.relationship&&a.spec.relationship!=='neighbor'?' is '+heirName()+'\'s '+a.spec.relationship+' and':'')+(r>35?' likes and trusts him':r<-15?' resents him':' is on fair terms with him');}
 const q=f57Partner(a);if(q===b)return 'they are a couple';if(famParents(a).includes(b.spec.name))return b.spec.name+' is '+a.spec.name+'\'s parent';if(famParents(b).includes(a.spec.name))return a.spec.name+' is '+b.spec.name+'\'s parent';return bondWord((bondOf(a,b)+bondOf(b,a))/2);}
const p_bed=(a,b)=>{const p=CONV.plan;return p&&p.bed&&p.a===a&&p.b===b?' (they lie side by side in the dark and talk low, half asleep: shorter lines, softer)':'';};
function cvBrief(i,a,b,f){const A=cvName(a),B=cvName(b),m=cvMem().l.filter(x=>(x.a===A&&x.b===B)||(x.a===B&&x.b===A)).slice(-1)[0];const more=cvFacts().filter(x=>x.key!==f.key&&x.names.some(n=>n===A||n===B||f.names.includes(n))).sort((x,y)=>y.w-x.w).slice(0,3).map(x=>x.x);
 let hid='';if(f.by===B)hid='\nHidden from A: B did it, and steers the talk away or lies.';else if(f.by===A)hid='\nHidden from B: A did it, and is finding out how much people know.';
 return `TALK ${i}${p_bed(a,b)}\nA = ${cvWho(a)}\nB = ${cvWho(b)}\nBetween them: ${cvRel(a,b)}.${m?' Last time they talked ('+ago(NOW()-m.t)+'): '+m.g:''}\nThe matter: ${f.x}${f.t&&NOW()-f.t>6e5?' ('+ago(NOW()-f.t)+')':''}${hid}${more.length?'\nAlso true: '+more.join(' / '):''}`;}
function cvParse(t,A,B){if(!t||!Array.isArray(t.lines))return null;const L=[];for(const l of t.lines.slice(0,7)){let w=Array.isArray(l)?l[0]:l&&l.who,x=Array.isArray(l)?l[1]:l&&(l.text||l.line);if(!x)continue;w=String(w||'').trim();const who=/^b$/i.test(w)||w===cvName(B)||w===cvFirst(B)?'b':'a';x=clean(String(x)).replace(/\*[^*]*\*/g,'').replace(/^["“]|["”]$/g,'').trim();if(x)L.push({who,text:cutNice(x,170),no:/^(no\b|never|don't)/i.test(x)});}
 return L.length>=2&&new Set(L.map(l=>l.who)).size===2?{lines:L,gist:cutNice(clean(String(t.gist||'')),150),feel:clamp(+t.feel||0,-2,2)}:null;}
async function cvWrite(p){if(!AI.fn||CONV.busy||RT<CONV.aiT||!aiOwed()||aiQuiet())return;p.wr=true;CONV.busy=true;let two=null;try{two=cvPick2(p);}catch(e){}
 try{const prompt=`You write short overheard talks for a game about a small medieval village beside a knight named ${heirName()}, watched over by a real, unseen god who lives in the sky (the player). The lines are spoken aloud by actors. It is ${routine().ph}, weather ${W.weather}${SEAS.cur?', '+SEAS.cur:''}.

${cvBrief(1,p.a,p.b,p.f)}${two?'\n\n'+cvBrief(2,two.a,two.b,two.f):''}

For ${two?'each talk':'this talk'}:
- 4 to 6 lines, A first, taking turns. Each line 4 to 18 words, the way tired, funny, ordinary people really talk.
- A's first line puts the matter on the table plainly, naming the person or thing, so that someone who just walked up understands what it is about.
- Every line answers the line before it: a question is answered, a claim is doubted, agreed with or topped by something new. Nobody changes the subject.
- Each of them wants something here (to be believed, to blame, to be comforted, to get help, to find out). Let their nature and how they feel about each other show in it.
- By the last line something is settled or has shifted: a plan for today, a confession, a refusal, a promise, a quarrel, a kindness.
- Only use what is given above. Do not invent deaths, births, marriages, crimes or names. No proverbs, no small talk, no speeches, no stage directions.${SET_MATURE?' Mild swearing is fine.':''}
Return ONLY JSON: {"talks":[{"lines":[["A","..."],["B","..."]],"gist":"one plain sentence in the past tense, with their names: what was said and what came of it","feel":-2 to 2 (how it left things between them)}]}`;
  const r=await AI.fn(prompt,aiNow(aiYield({modelTier:'default',effort:'low',cache:false}),1));const j=parseJSON(r&&r.text),K=j&&(Array.isArray(j.talks)?j.talks:Array.isArray(j)?j:null);const x=K&&cvParse(K[0],p.a,p.b);if(x){Object.assign(p,x);CONV.aiN=(CONV.aiN||0)+1;}const y=two&&K&&cvParse(K[1],two.a,two.b);if(y)CONV.ready.push(Object.assign({a:two.a,b:two.b,f:two.f,t:RT},y));CONV.aiT=RT+130;}
 catch(e){CONV.aiT=RT+(e&&e.code==='rate_limited'?600:60);}
 finally{CONV.busy=false;p.wr=false;}}
/* a second talk written in the same go, for the next time: other people, another matter */
function cvPick2(p){let best=cvPick(null,null,null,{p:[p.a,p.b],k:p.f.key});
 if(!best){const ps=people().filter(o=>o!==p.a&&o!==p.b&&!isKid(o)&&cvFree(o));for(const a of ps.sort(()=>Math.random()-.5).slice(0,6)){const b=ps.filter(q=>q!==a&&cvDist(a,q)<14)[0];if(!b)continue;const q=cvPick(a,b);if(q&&q.f.key!==p.f.key&&(!best||q.s>best.s))best=q;}}
 return best&&best.s>=40?best:null;}
/* Without the AI: whole exchanges, each fitting one kind of matter, filled with the names and facts. {x} the one it is about, {s} the suspect, {v} the victim, {j} Job. "+" / "-" : the listener is kind or hard, devout or not */
const CV_TXT={
 death:[['I keep looking for {x} by the fire.','I know. I did the same this morning.','Did you get to say goodbye?','No. I thought there was time.','Come and sit with me tonight, then. We\'ll say it together.'],['{x} is really gone, then.','Buried, and the ground\'s still soft.','Somebody should see to {x}\'s things.','I\'ll do it. I don\'t want it left to strangers.','Then I\'ll come with you.'],['Were you there when {x} died?','Near enough. I wish I hadn\'t been.','Was it quick?','Quicker than some. I held on until it was over.','Thank you for that. Truly.']],
 murder:[['{x} was murdered. Murdered, here.','Keep your voice down. We don\'t know who\'s listening.','You think it was one of us?','Who else is there? Bar your door tonight.','I\'m not sleeping alone. Come to ours.']],
 birth:[['Have you seen the baby yet?','Not yet. Is it well?','Loud, red and perfect.','Then I\'ll bring them something to eat. They won\'t have cooked.','Bring enough for two days. Trust me.'],['A new child in the village. Think of that.','I am. I\'m thinking about winter.','Don\'t. Not today.','All right. Today I\'ll be glad. Tomorrow I\'ll chop wood.']],
 wed:[['So they really went and married.','You sound surprised.','I had them down for another year of staring at each other.','I give it a year before they\'re shouting about firewood.','That\'s a marriage. That\'s how you know it took.']],
 verdict:[['What did you make of the judgement?','Fair, I think. Hard, but fair.','You didn\'t look at their face when it was read out.','I did. That\'s why I said hard.','I hope we never need another one.'],['I can\'t stop thinking about that trial.','You think they got it wrong?','I think we were all very sure, very quickly.','Then say so to the others. Out loud. Before the next one.']],
 law:[['Nobody\'s been caught for {crime} yet.','And nobody will, if everyone keeps whispering.','Then who do you think it was?','I won\'t say a name without seeing it myself.','Then keep your eyes open tonight. I\'ll take the other side of the square.'],['They all say it was {s}.','Saying isn\'t knowing.','You weren\'t there when {s} was asked. All sweat and no answer.','I\'d sweat too, with the whole village staring at me.','…Maybe. I\'ll watch before I shout, then.'],['{v} won\'t leave the house since it happened.','Would you?','No. That\'s what makes me angry.','So let\'s walk over there. Both of us. Now.','Good. I\'ll bring bread.']],
 law_me:[['Nobody\'s found out who did it to me yet.','I know. I keep listening. Nobody says a word.','I look at every face now and wonder. I hate that.','Wonder at mine, then. I was with the others all evening.','I know it wasn\'t you. That\'s why I\'m asking you to help me look.','Then we start tonight. Who was near your door last?'],['I can\'t sleep since it happened. Every noise is somebody at the door.','Come and stay with us a few nights.','And leave the house empty? That\'s what they want.','Then I\'ll come to you. I snore, but I\'m big.','…Bring a blanket. And thank you.']],
 theft:[['Someone\'s been in {x}\'s house.','Took much?','Enough. It\'s the not knowing that hurts.','I\'ll put a bar on that door for them.','And on mine, while you\'re at it.']],
 caught:[['They caught a thief with both hands full.','I heard. I used to share my table there.','Would you again?','Not until it\'s all given back. Then, maybe.','You\'re kinder than I am.']],
 told:[['It spoke to me. The god. It said, "{g}"','To you? Just like that?','Just like that. My knees went. I said, "{r}"','And what do you think it wants?','I don\'t know. But I\'m going to do right by it.'],['Listen. The god talked to me, and I can\'t tell if I dreamed it.','What did it say?','"{g}" Clear as you\'re speaking now.','Then you didn\'t dream it. Nobody dreams that plainly.','That\'s what frightens me.']],
 god:[['You saw what the god did?','I saw. I haven\'t stopped shaking.','Was it kindness, or was it showing us what it can do?','Ask {j}. It talks to him.','I might. I want to know which one it was.'],['After what the god did, how can anyone doubt it\'s there?','I never doubted it\'s there. I doubt it knows what it\'s doing.','Careful. It might hear you.','Good. Then it can answer me.']],
 row:[['You heard those two going at it?','The whole valley heard them.','One of them\'s going to get hurt.','Then we stand between them next time. You on one side, me on the other.','Fine. But I\'m taking the smaller one.']],
 rivals:[['Those two can\'t be in the same place any more.','They used to share a bench.','What happened?','Pride. It\'s always pride by the end.','I\'ll talk to one if you talk to the other.','Done. Before supper.']],
 rumor:[['People are saying ugly things about {x}.','And who started it?','Nobody ever knows who started it.','Then it stops with us. I\'m not passing it on.','No. Me neither.']],
 split:[['It\'s over between them, then.','Looks like it. Neither of them has eaten.','Whose side are we on?','Nobody\'s. We bring soup to both.','That\'s a lot of soup.']],
 elect:[['So that\'s who we chose. How do you feel about it?','I didn\'t vote for that.','No. But you\'ll have to live with it, same as me.','Then I want one thing fixed: the wood gets shared before the snow.','Say that at the next meeting. I\'ll back you.']],
 news:[['Did they tell you? {fact}','No! Since when?','I only just heard it myself.','Then let\'s go and see, before everyone else does.']],
 due:[['The baby\'s kicking hard today.','Give me your hand. Sit. How long now?','Days, not weeks. I haven\'t even got blankets.','I\'ve two. They\'re yours tonight.','I was hoping you\'d say that. I was too proud to ask.'],['I\'m scared about the birth. There, I said it.','Of course you are. I\'d worry if you weren\'t.','What if something goes wrong?','Then I\'ll be holding your hand, and I won\'t let go.','Promise me.','I promise.']],
 sick:[['You look terrible.','It\'s only a cough. You should see the other fellow.','You can\'t joke it away. When did you last sleep?','Two nights ago. Maybe three.','That\'s it. You\'re lying down, and I\'m doing your work.']],
 child:[['{x1} is still burning up. I don\'t know what to do.','Has {x1} drunk anything?','A little. It doesn\'t stay down.','Small sips, all night. I\'ll sit with you, we\'ll take turns.','Thank you. I couldn\'t face another night of it alone.']],
 grief:[['I set a place for {x1} again last night.','I don\'t think that\'s silly.','I do. I sat there talking to an empty bowl.','What did you tell {x1}?','That the beans came up. {x1} always said they wouldn\'t.','Then tell me tomorrow. I\'ll answer back.'],['It\'s quiet without {x1}.','You can say it hurts. It\'s only me here.','It hurts. There.','Walk with me to the grave this evening?','Yes. I haven\'t dared to go by myself.']],
 peckish:[['I can smell soup.','That\'s three streets away.','I know exactly whose it is, too.','Go and eat before you bite somebody.'],['I forgot lunch again.','How does anyone forget lunch?','I was busy. Now I\'m busy and hungry.','There\'s stew left. Go. Run.'],['Is it supper yet?','It\'s always supper somewhere.','I\'d like it to be supper here.']],
 hungry:[['I haven\'t eaten since yesterday.','Why didn\'t you say so?','Everyone\'s short. I didn\'t want to be the one asking.','You\'re asking now. Half of mine is yours.','I\'ll pay it back when the garden comes in.','You\'ll sit down and eat, is what you\'ll do.']],
 nohome:[['I can\'t sleep on the ground another week.','So build. There\'s room by the trees.','With what? I\'ve one axe and a bad back.','I\'ve a good back and nothing to do in the mornings.','You\'d do that?','Bring the axe. We start at first light.']],
 want:[['Can I tell you what I really want? {w1}.','I know. You say it in your sleep, practically.','Don\'t laugh. I mean it.','I\'m not laughing. What\'s stopping you?','Me, mostly.','Then start today, and I\'ll nag you every morning.']],
 job:[['I\'ve had enough of {j}. Always his god, his troubles.','He did carry water for half of us.','And what did he say when I needed him? Nothing.','Did you ask him? Out loud?','…No.','Then go and ask him. He\'s easier to hate from far away.']],
 jobJ:[['I\'ve something to say to you, {j}, and you won\'t like it.','Then say it.','You\'re never there when it\'s one of us that needs you.','…That\'s fair. I didn\'t see it.','See it now, then.','I will. Tell me where to start.']],
 faith:[['Does it ever tell you why, {j}?','Why what?','Why any of it. The storms. The people we lose.','I asked once. It went quiet for a long time.','That\'s not an answer.','No. But I think it minded being asked. That\'s something.'],['Tell me straight, {j}. Is it kind?','Some days. Some days it picks me up just to look at me.','And you still talk to it?','It still answers. I don\'t know anyone else that patient.','Put in a word for us, then.','I do. Every time.']],
 argue_lazy:[['I carried the wood alone again. Where were you?','I had things to do.','You were asleep under a tree. I walked past you twice.','Then you should have woken me.','Next time I\'ll drop the wood on you.']],
 argue_thief:[['Things go missing, and you\'re always nearby.','Say what you mean.','I mean I want to see what\'s in your bag.','Touch my bag and you\'ll lose the hand.','That tells me all I need to know.']],
 argue_talk:[['I know what you\'ve been saying about me.','I only said what everyone thinks.','Then say it to my face. Go on.','Fine. You take, and you never thank anyone.','…At least now I\'ve heard it from you.']],
 argue_old:[['You still haven\'t said sorry.','For what? It was a year ago.','You know for what. That\'s why you remember the year.','I was angry. I said things.','That\'s nearly it. Keep going.','…I\'m sorry. There. Don\'t make me say it twice.']],
 love:[['Come here a moment. No, nearer.','What is it? What\'s wrong?','Nothing. I just hadn\'t looked at you all day.','You\'re a fool. Don\'t stop.']]};
function cvCompose(a,b,f){let k=f.k==='law'&&f.v===cvName(a)?'law_me':f.k==='argue'?'argue_'+(f.why||'old'):f.k==='job'&&cvJ(b)?'jobJ':f.k;if((f.k==='faith')&&!cvJ(b))return null;let V=(CV_TXT[k]||(f.k==='bully'||f.k==='kind'?[]:CV_TXT.news)).slice();
 const dead=f.names.find(n=>graves().some(g=>g.name===n)),x=f.x1||(dead&&/death|murder/.test(f.k)?murFirst(dead):f.names.filter(n=>n!==cvName(a)&&n!==cvName(b)).map(murFirst)[0]),m={x,x1:f.x1,s:f.s&&f.s!==cvName(a)&&f.s!==cvName(b)?murFirst(f.s):null,v:f.v&&f.v!==cvName(a)&&f.v!==cvName(b)?murFirst(f.v):null,crime:f.crime,g:f.g&&f.g.length<=70?f.g:null,r:f.r&&f.r.length<=70?f.r:null,j:heirName(),fact:f.x,w1:f.w1?cvCap(f.w1):null,w:f.w1||null,p:f.p};
 const used=cvMem().u=Array.isArray(cvMem().u)?cvMem().u:[];V=V.filter(L=>!used.includes(L[0].slice(0,24))&&L.every(t=>(t.match(/\{(\w+)\}/g)||[]).every(q=>m[q.slice(1,-1)])));if(cvJ(b))V=V.filter(L=>/^(jobJ|faith|told|birth|death|verdict|law|law_me|love|want|due|sick|child|grief|hungry|nohome|news|wed|theft|caught)$/.test(k)&&!L.some((t,i)=>i%2&&/\{j\}/.test(t)));
 if(!V.length)return null;const L=pick(V);used.push(L[0].slice(0,24));if(used.length>30)used.splice(0,used.length-30);return L.map((t,i)=>{t=t.replace(/\{(\w+)\}/g,(q,n)=>m[n]);return {who:i%2?'b':'a',text:t,no:/^(no\b|don't)/i.test(t)};});}
/* they remember it: when you speak to them, and between themselves */
{const _vk=villageKnow;villageKnow=function(o){let r=_vk.apply(this,arguments);try{const n=o.spec.name,L=cvMem().l.filter(x=>x.a===n||x.b===n).slice(-2);if(L.length)r='- Lately you talked: '+L.map(x=>'with '+(x.a===n?x.b:x.a)+' ('+ago(NOW()-x.t)+'): '+x.g).join(' / ')+'\n'+r;}catch(e){}return r;};}

/* ---------- settings ---------- */
{const row=$('#tSubs')&&$('#tSubs').closest('.row');if(row){const b=document.createElement('div');b.className='row';b.innerHTML='<span>Villagers talk</span><button id="tTalk" style="border:0;border-radius:999px;padding:8px 14px;font:800 13px Nunito,system-ui;background:rgba(127,127,127,.16);color:inherit"></button>';row.after(b);
  const t=b.querySelector('#tTalk'),sync=()=>{t.textContent=['Rarely','Now and then','Often'][CONV.lvl];};t.onclick=()=>{CONV.lvl=(CONV.lvl+1)%3;CONV.next=Math.min(CONV.next,RT+cvGap());cvSet();sync();};sync();}}
setTimeout(()=>{try{Object.assign(window.__JOB,{CONV,cvPick,cvFacts,cvOwn,cvCompose,cvBrief,cvVoice,CV_TXT,cvStop});}catch(e){}},0);
