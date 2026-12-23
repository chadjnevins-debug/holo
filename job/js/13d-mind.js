/* ================= 13d: a mind that keeps going =================
   Before: every answer was made from scratch out of facts and rules, so he knew a lot and still sounded the same.
   Now he has an inside that lasts. After a talk, and now and then when life has moved on, he sits with it (one slow, careful call):
   what is on his mind, what he wants, what he means to ask you, what he thinks about people and things, what you are like, your running jokes.
   That is saved with the village, colours what he says, and gives him things to do: he goes and sees the person he was worried about.
   And how he answers changes from one time to the next, the way it does with people: short, sideways, stubborn, a story, a silence.
   Saved: mem.mind {t,on,want,open[],ops[],you,joke[],last,plan[]} (about 2 KB). */
const MND={busy:false,next:90,n:0,lag:[],t0:0,slow:0,mode:1,moves:[],planT:0,ev:0,used:new Map()};
try{const v=localStorage.getItem('job.mind');if(v!=null)MND.mode=clamp(+v||0,0,2);}catch(e){}
function mnd(){return mem.mind&&typeof mem.mind==='object'&&!Array.isArray(mem.mind)?mem.mind:(mem.mind={});}
const mStr=(x,n)=>typeof x==='string'?cutNice(clean(x),n):'',mList=(L,k,n)=>Array.isArray(L)?L.map(x=>mStr(x,n)).filter(x=>x.length>3).slice(0,k):[];

/* ---- how much thought an answer gets ---- */
// he answers at the speed of talk. The slow, careful model thinks things over between talks (below), and what it finds colours the quick answers. Only "Deep" makes you wait for it
const MND_DEEP=/\b(why|should i|should you|what do you think|do you (?:believe|think|love|remember|ever|trust|want|wish|regret)|are you (?:afraid|scared|happy|lonely|real|angry|okay|ok|alright)|how do you feel|what would you|afraid|scared|die|died|dead|death|dying|kill|killed|love|lonely|alone|sorry|forgive|hate|miss|believe|faith|pray|soul|heaven|meaning|purpose|dream|regret|secret|truth|lied|lie|promise|remember when|tell me about|your (?:wife|father|mother|family|son|daughter|past|life|childhood)|what happened)\b/i;
function mndDeep(t){t=String(t||'');return MND.mode===2&&(t.length>150||t.length<15||MND_DEEP.test(t)||/\?/.test(t));}
{const _br=brain;brain=function(k,p){if(k==='muse')return {modelTier:'default'};if(k==='chat'&&MND.deep)return {modelTier:'complex'};if(k==='mind')return {modelTier:'complex'};if(k==='chat'&&MND.mode===0)return {modelTier:'default',effort:'low'};return _br(k);};
 const _ca=callAI;callAI=async function(kind,p){if(kind==='chat'){MND.deep=mndDeep(p&&p.text);MND.t0=performance.now();}else if(kind==='muse')MND.t0=0;try{return await _ca.apply(this,arguments);}finally{if(kind==='chat')MND.t0=0;}};
 const _ss=speechStream;speechStream=function(){if(MND.t0){MND.lag.push([+(((MND.sT=MND.t0),performance.now()-MND.t0)/1000).toFixed(1),0]);MND.t0=0;if(MND.lag.length>6)MND.lag.shift();}return _ss.apply(this,arguments);};}   // how long his first words took, for the bug report

/* ---- what he carries around with him, as he is told it ---- */
function mndText(kind){const m=mnd(),o=[];if(!m.t)return '';const day=(NOW()-m.t)/864e5;
 if(m.on)o.push('On his mind'+(day>1.5?' the last while':'')+': '+m.on);if(m.want)o.push('What he wants: '+m.want);
 const op=(m.open||[]).filter(x=>!MND.used.has(x));if(op.length&&kind!=='event')o.push('Things he\'s been meaning to say or ask, when there\'s an opening (one at the very most, and only if it fits): '+op.join(' / '));
 if((m.ops||[]).length)o.push('What he thinks, and won\'t easily be talked out of: '+m.ops.join(' / '));
 if(m.you)o.push('What he\'s worked out about the voice: '+m.you);if((m.joke||[]).length)o.push('Between the two of them (running jokes, old sore spots): '+m.joke.join(' / '));
 if(m.last&&kind!=='event')o.push('How the last talk left things: '+m.last);
 const pl=(m.plan||[]).filter(x=>x.done&&NOW()-x.done<36e5*5);if(pl.length)o.push('What he set out to do and did: '+pl.map(x=>mndPlanWord(x)+' ('+ago(NOW()-x.done)+')').join('; '));
 return o.length?'\nWHAT\'S GOING ON INSIDE HIM (private; it bends what he says, he doesn\'t recite it)\n'+o.map(x=>'- '+x).join('\n'):'';}

/* ---- how he answers this time ---- */
const MND_MOVES=[
 ['short','He\'s brief: one sentence, or half of one. It\'s enough.',1.5],
 ['plain','He just answers, plainly, the way he\'d answer a friend across a fence.',1.6],
 ['tell','He answers and it reminds him of something that really happened (today, or with someone here), so he tells it, with one odd exact detail.',1.2],
 ['turn','He answers, then something else he was thinking about comes out.',.9],
 ['push','He doesn\'t agree, or not all the way, and says so. If there\'s nothing to disagree with, he gives them a hard time about it.',1],
 ['half','He starts to say one thing, stops, and says the truer one.',.7],
 ['odd','He notices something small right where he is, and that\'s how he gets to his answer.',.8],
 ['ask','He wants to know something about them, a real thing, and asks it. One question.',.9],
 ['dodge','He isn\'t quite ready to answer that straight, and it shows; he says what he can.',.5]];
function mndMove(t){t=String(t||'');const q=/\?\s*$/.test(t)||/^(?:who|what|where|when|why|how|do|does|did|is|are|can|could|will|would|should)\b/i.test(t),tiny=t.trim().split(/\s+/).length<=3;const L=MND_MOVES.filter(m=>!MND.moves.includes(m[0])&&!(q&&(m[0]==='ask'||m[0]==='turn'))&&!(tiny&&!q&&(m[0]==='dodge'||m[0]==='half'))&&!(m[0]==='dodge'&&!MND_DEEP.test(t)));
 let s=0;for(const m of L)s+=m[2]*(tiny&&m[0]==='short'?2.5:1)*(t.length>150&&m[0]==='short'?.15:1);let r=Math.random()*s;for(const m of L){r-=m[2]*(tiny&&m[0]==='short'?2.5:1)*(t.length>150&&m[0]==='short'?.15:1);if(r<=0)return m;}return L[0]||MND_MOVES[1];}
function mndRule(kind,t){const mine=(mem.log||[]).filter(x=>x.r==='knight'&&x.text).slice(-4).map(x=>String(x.text)),o=[];
 const asked=mine.slice(-3).filter(x=>/\?["”']?\s*$/.test(x)).length,ln=mine.slice(-3).map(x=>x.split(/\s+/).length),same=ln.length===3&&Math.max(...ln)-Math.min(...ln)<9;
 if(kind==='chat'){const m=mndMove(t);MND.moves.push(m[0]);if(MND.moves.length>2)MND.moves.shift();o.push('This time: '+m[1]+' If what they said clearly needs something else, do that instead.');}
 if(asked>=2)o.push('He has ended on a question a lot lately. Not this time.');if(same)o.push('His last few answers were all about '+Math.round((ln[0]+ln[1]+ln[2])/3)+' words long. Make this one clearly '+(ln[2]>18?'shorter':'longer or much shorter')+'.');
 return `\nHOW A PERSON TALKS (this outranks the rest)
- He hears what's under the words as well as the words. Somebody who is hurting gets company, not advice and not a lesson. Somebody joking gets a joke back.
- He says one thing, not three. He doesn't sum up, doesn't draw the moral, doesn't tidy the ending. It's fine to leave it hanging.
- Plain words and real things: a name, a place, what somebody did with their hands. No grand comparisons, no "not this but that", no lists of three, no naming his own feeling when he can just have it.
- He doesn't hand their words back to them, doesn't praise the question, doesn't keep telling them how big or strange it is to be spoken to from the sky.
- He can be wrong, change his mind, admit he's been avoiding something, be petty, get bored of a subject, want something from them, or not feel like talking.
- He remembers who he's talking to and it shows in how he says it, not in announcing that he remembers.
${o.map(x=>'- '+x).join('\n')}`;}
{const _mf=museFlavor;museFlavor=function(){const op=(mnd().open||[]).filter(x=>!MND.used.has(x));if(op.length&&Math.random()<.6){const x=pick(op);MND.used.set(x,NOW());return `\nTHIS TIME: he finally brings up something he's been meaning to: ${x}. He gets to it his own way. One to three sentences.`;}
  const nm=(mnd().on&&Math.random()<.5)?mnd().on:'';return nm?`\nTHIS TIME: what's on his mind comes out, sideways or straight: ${nm} One to three sentences.`:_mf();};
 const _bp=buildPrompt;buildPrompt=function(kind,p){let s=_bp(kind,p);try{if(kind==='chat'||kind==='greet'||kind==='muse'||kind==='event')s+=mndText(kind)+mndRule(kind,p&&p.text);else if(kind==='thought')s+=mndText(kind);
  if(kind==='chat'&&!INC.on&&p&&p.text)s+='\n\nThe voice just said: "'+String(p.text).slice(0,900)+'"\nJob, out loud:';}catch(e){softErr('mind text',e);}return s;};}

/* ---- sitting with it: once a talk is over, or when life has moved on without one ---- */
function mndPeople(){try{const m=new Set();const L=people().filter(o=>o.alive&&o.spec.name&&!isBaby(o)&&!o.spec.visitor).sort((a,b)=>Math.abs(jfeel(b))-Math.abs(jfeel(a))||pdDist(a)-pdDist(b)).slice(0,14);return L.map(o=>o.spec.name+(o.spec.role?' ('+o.spec.role+')':'')).join(', ');}catch(e){return '';}}
function mndPrompt(txt){const m=mnd(),old=['on','want','you','last'].filter(k=>m[k]).map(k=>k+': '+m[k]).concat(['open','ops','joke'].filter(k=>(m[k]||[]).length).map(k=>k+': '+m[k].join(' / '))).join('\n');
 let bio='',days='',dr='';try{bio=cutNice(heroBio(),900);}catch(e){}try{const h=PD.hot;PD.hot=[];days=awDays(12,1500,null);PD.hot=h;}catch(e){}try{dr=mem.diary.slice(-5).map(x=>'- '+cutNice(x.text,160)).join('\n');}catch(e){}
 return `You keep the inner life of Job, a young knight living in a small medieval village. "The voice" is the unseen god of his world (a real person, playing). Be honest about him: he's dry, stubborn, warm underneath, sometimes petty or wrong. Write what is really going on in him, in plain words, never pretty ones.
WHO HE IS
${bio}
HIS MOOD NOW: ${EMO[emotion().name]?EMO[emotion().name][0].toLowerCase():'steady'}
WHAT WAS IN HIS HEAD BEFORE
${old||'- nothing written down yet'}
WHAT HE KNOWS ABOUT THE VOICE
${mem.notes.slice(-24).map(x=>'- '+x.text).join('\n')||'- nothing yet'}
WHAT HAS HAPPENED IN THE VILLAGE
${days||'- nothing much'}
HIS DIARY
${dr||'- empty'}
PEOPLE HE MIGHT GO AND SEE: ${mndPeople()||'nobody'}
${txt?'THE TALK THEY JUST HAD\n'+txt:'(There has been no talk since; life went on.)'}

Return ONLY JSON:
{${txt?`"talk":"one or two short sentences he'd remember a month from now: what they talked about, how it felt, anything promised or left open","facts":["0 to 4 short lasting facts the voice told him about themself or promised, each a full sentence about 'the visitor'; nothing he already knows; nothing about village events"],`:''}
"on":"what is really on his mind now, one or two sentences, concrete",
"want":"what he wants these days, big or small, one sentence",
"open":["up to 4 things he means to ask the voice or tell them: specific, left over from the talk or his own days; keep old ones not dealt with, drop the ones that were"],
"ops":["up to 6 opinions he holds about people here, how things are done, food, weather, the voice; specific, some of them petty or funny; keep the old ones unless something changed his mind"],
"you":"what he has worked out about how the voice is: how they talk, what they find funny, what they avoid, what they seem to need from him, and how he feels around them; two or three sentences",
"joke":["up to 3 running jokes or sore spots between them; only real ones"],
"last":"how things stand between them after this, one sentence",
"plan":[{"do":"visit|pray|practice|pond|oak|wander|think|make","who":"exact name from the list, for visit","what":"for make: one small thing","why":"his own words, under 14 words"}]}
"plan" is 1 to 3 things he now means to do on his own because of what is on his mind.`;}
function mndTake(j){const m=mnd();let ok=0;for(const [k,n] of [['on',240],['want',150],['you',340],['last',170]]){const v=mStr(j[k],n);if(v.length>5){m[k]=v;ok++;}}
 for(const [k,c,n] of [['open',4,150],['ops',6,130],['joke',3,120]])if(Array.isArray(j[k]))m[k]=mList(j[k],c,n);
 if(Array.isArray(j.plan)){const P=[];for(const x of j.plan.slice(0,3)){if(!x||!MND_DO[x.do])continue;const y={do:x.do,why:mStr(x.why,100)};if(x.do==='visit'){const o=mndFind(x.who);if(!o)continue;y.who=o.spec.name;}if(x.do==='make'){y.what=mStr(x.what,60);if(!y.what)continue;}P.push(y);}m.plan=P;MND.planT=RT+45;}
 if(ok){m.t=NOW();MND.n++;MND.used.clear();}return ok;}
async function mndSit(){if(MND.busy||DIG.busy||RT<MND.next||!running||startOpen||S.dead||!AI.fn||AI.busy||document.hidden||KS.sleeping&&mnd().t||RT-TALK.chatT<45||playerChatting())return;
 const from=mem.dig||0,L=mem.log.filter(x=>x.t>from&&!x.inc),mine=L.filter(x=>x.r==='you'&&!awTo.test(x.text||'')),old=L.length&&NOW()-L[L.length-1].t>30*6e4;
 const talk=mine.length>=6||(mine.length>=2&&(old||RT-TALK.chatT>150)),life=!talk&&RT>240&&NOW()-(mnd().t||0)>(mnd().t?9*36e5:0)&&(!mine.length||!mnd().t);if(!talk&&!life)return;if(!aiRoom(0))return;
 MND.busy=DIG.busy=true;MND.next=RT+300;const upto=L.length?L[L.length-1].t:from;
 try{const txt=talk?L.slice(-60).map(x=>awLine(Object.assign({},x,{text:cutNice(x.text,240)}))).join('\n'):'';const r=await AI.fn(mndPrompt(txt),aiYield(Object.assign(brain('mind'),{cache:false})));const j=parseJSON(r&&r.text),ok=j&&typeof j==='object'&&mndTake(j);
  if(talk&&j&&typeof j.talk==='string'){const T=mem.talks=Array.isArray(mem.talks)?mem.talks:[];T.push({t:upto,x:cutNice(clean(j.talk),260)});if(T.length>16)T.splice(0,T.length-16);if(Array.isArray(j.facts))for(const f of j.facts.slice(0,4))if(typeof f==='string'&&f.trim().length>8)addNote(cutNice(f,158));mem.dig=upto;DIG.n++;DIG.fail=0;}
  else if(talk&&(DIG.fail=(DIG.fail||0)+1)>=2){mem.dig=upto;DIG.fail=0;}if(ok)saveSoon();}catch(e){MND.next=RT+(RT-TALK.chatT<5?90:600);}MND.busy=DIG.busy=false;}
digTalk=mndSit;   // the old after-talk note is part of this now, in the same single call

/* ---- what he means to do, he does ---- */
const MND_DO={visit:1,pray:1,practice:1,pond:1,oak:1,wander:1,think:1,make:1};
function mndFind(n){n=String(n||'').trim().toLowerCase();if(n.length<3)return null;const P=people().filter(o=>o.alive&&o.spec.name&&!isBaby(o));return P.find(o=>o.spec.name.toLowerCase()===n)||(P.filter(o=>o.spec.name.toLowerCase().split(' ')[0]===n.split(' ')[0]).length===1?P.find(o=>o.spec.name.toLowerCase().split(' ')[0]===n.split(' ')[0]):null);}
function mndPlanWord(x){return ({visit:'went to see '+x.who,pray:'prayed',practice:'practised with the sword',pond:'went down to the pond',oak:'sat under the oak',wander:'went for a walk by himself',think:'sat and thought',make:'made '+x.what})[x.do]+(x.why?' because: '+x.why.replace(/[.\s]+$/,''):'');}
function mndDo(){const m=mnd(),x=(m.plan||[]).find(q=>!q.done);if(!x)return false;const wet=W.rain>.5||W.snow>.5,night=W.night>.6||routine().ph==='night';if(night||S.needs.hunger<25||S.needs.energy<18||(wet&&x.do!=='think'&&x.do!=='pray'))return false;
 let ok=false;if(x.do==='visit'){const o=mndFind(x.who);if(!o){x.done=1;return false;}if(o.life&&o.life.act==='sleep')return false;ok=useObject(o,'talk');}
 else if(x.do==='make'){if(T-AI.lastBuild<240)return false;AI.lastBuild=T;buildSequence(x.what);ok=true;}
 else{doAct({pray:'pray',practice:'practice_sword',pond:'walk_to_pond',oak:'sit_on_bench',wander:'walk_to_meadow',think:'ponder'}[x.do]);ok=true;}
 if(ok===false)return false;x.done=NOW();MND.planT=RT+Rn(200,420);KS.nextAuto=Math.max(KS.nextAuto,T+30);if(x.why)think('💭',x.why);try{addEvent('Job '+mndPlanWord({do:x.do,who:x.who,what:x.what})+'.');}catch(e){}saveSoon();return true;}
{const _d=decide;decide=function(){if(RT>MND.planT&&!(KS.mode!=='normal'||KS.cur||KS.queue.length||T<KS.nextAuto||KS.riding||KS.fight||KS.convo||KS.sleeping)&&T-lastUser>12&&!OBJ.list.some(o=>o.hostile&&o.alive)){MND.planT=RT+30;try{if(mndDo())return;}catch(e){softErr('mind plan',e);}}return _d.apply(this,arguments);};}

/* ---- Settings: how much thought ---- */
{const row=$('#tTalk')&&$('#tTalk').closest('.row');if(row){const b=document.createElement('div');b.className='row';b.innerHTML='<span>Job\'s mind<br><span class="dim" style="font-size:11px" id="tMindN"></span></span><button id="tMind" style="border:0;border-radius:999px;padding:8px 14px;font:800 13px Nunito,system-ui;background:rgba(127,127,127,.16);color:inherit"></button>';row.after(b);
  const t=b.querySelector('#tMind'),n=b.querySelector('#tMindN'),sync=()=>{t.textContent=['Quick','Balanced','Deep'][MND.mode];n.textContent=['The fastest answers','Quick answers, and he thinks things over between talks','Thinks before he answers: slower, uses more of your allowance'][MND.mode];};t.onclick=()=>{MND.mode=(MND.mode+1)%3;MND.slow=0;try{localStorage.setItem('job.mind',String(MND.mode));}catch(e){}sync();};sync();}}
setTimeout(()=>{try{Object.assign(window.__JOB,{MND,mnd,mndSit,mndText,mndRule,mndDo,mndTake,mndPrompt,mndDeep});}catch(e){}},0);
