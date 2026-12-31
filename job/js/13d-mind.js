/* ================= 13d: a mind that keeps going =================
   Before: every answer was made from scratch out of facts and rules, so he knew a lot and still sounded the same.
   Now he has an inside that lasts. After a talk, and now and then when life has moved on, he sits with it (one slow, careful call):
   what is on his mind, what he wants, what he means to ask you, what he thinks about people and things, what you are like, your running jokes.
   That is saved with the village, colours what he says, and gives him things to do: he goes and sees the person he was worried about.
   And how he answers changes from one time to the next, the way it does with people: short, sideways, stubborn, a story, a silence.
   Saved: mem.mind {t,on,want,open[],ops[],you,joke[],last,plan[],did[],sc{}} (about 3 KB).
   What he has said is said: a question he has put to you is off his list for days (did), whatever was on his mind is not brought up again once it is out (sc),
   and he is told which subjects, little details and words he has worn out lately. That is saved too, so opening the game again does not start him over. */
const MND={busy:false,next:90,n:0,lag:[],t0:0,slow:0,mode:1,moves:[],planT:0,ev:0,used:new Map()};
try{const v=localStorage.getItem('job.mind');if(v!=null)MND.mode=clamp(+v||0,0,2);}catch(e){}
function mnd(){return mem.mind&&typeof mem.mind==='object'&&!Array.isArray(mem.mind)?mem.mind:(mem.mind={});}
const mStr=(x,n)=>typeof x==='string'?cutNice(clean(x),n):'',mList=(L,k,n)=>Array.isArray(L)?L.map(x=>mStr(x,n)).filter(x=>x.length>3).slice(0,k):[];

/* ---- what he has said already ---- */
const MND_STOP=new Set('about after again also always another anything back because been before being both came cannot come could does doing done down each even ever every everyone everything feel felt find first from gave getting give goes going gone good hard have having hear heard here hers himself into just keep keeps kept kind knew know known last least less like little long look looked looking looks made make makes many maybe mean means might mine more most much must never next night nobody none nothing only other over people perhaps place probably quite rather real really right said same says seem seems shall should since some somebody someone something somewhere soon sort still such sure take taken takes talk tell than that them then there these they thing things think this those though thought through time today told tomorrow tonight took under until upon used very voice want wants wasn well went were what when where which while whole whose will with within without wonder word words would yesterday your yours ain don didn doesn isn aren couldn wouldn shouldn hasn haven'.split(' '));
const mndWd=w=>w.replace(/(?:'s|’s)$/,'').replace(/(?:ing|ed|es|s)$/,m=>w.length-m.length>3?'':m);
function mndWords(t){const S=new Set();for(const w of String(t||'').toLowerCase().replace(/[’]/g,"'").split(/[^a-zà-ÿ']+/)){const b=w.replace(/^'+|'+$/g,'').replace(/'(?:s|t|re|ve|ll|d|m)$/,'');if(b.length>3&&!MND_STOP.has(b))S.add(mndWd(b));}return S;}
/* the same matter: most of the shorter one's own words are in the other one too */
function mndSame(a,b,q){const A=a instanceof Set?a:mndWords(a),B=b instanceof Set?b:mndWords(b);if(!A.size||!B.size)return false;let n=0;for(const w of A)if(B.has(w))n++;return n>=2&&n/Math.min(A.size,B.size,9)>=(q||.45)||n>=4;}
function mndDid(){const m=mnd(),now=NOW();if(!Array.isArray(m.did)){m.did=[];if(m.t)for(const x of (mem.log||[]).slice(-60))if(x.r==='knight'&&x.text&&now-x.t<3*864e5)mndHeard(String(x.text));}if(m.did.some(d=>!d||typeof d.x!=='string'||now-d.t>12*864e5))m.did=m.did.filter(d=>d&&typeof d.x==='string'&&now-d.t<=12*864e5);return m.did;}
function mndRaise(x){const m=mnd(),D=mndDid();m.open=(m.open||[]).filter(o=>o!==x);D.push({x,t:NOW()});if(D.length>16)D.splice(0,D.length-16);}
const mndLeft=()=>(mnd().open||[]).filter(x=>!mndDid().some(d=>d.x===x||mndSame(d.x,x)));
/* every line he says is held against what he had in store: what is out, is out */
function mndHeard(t){if(/^\((?:to|said to)\b/i.test(t))return;const m=mnd();if(!m.t)return;const W2=mndWords(t);if(MND.pend){const x=MND.pend;MND.pend=null;if((m.open||[]).includes(x))mndRaise(x);}
 for(const x of (m.open||[]).slice())if(mndSame(x,W2,.4))mndRaise(x);const c=m.sc&&typeof m.sc==='object'?m.sc:(m.sc={});for(const k of ['on','want','last'])if(m[k]&&mndSame(m[k],W2,.34))c[k]=(c[k]||0)+1;c.n=(c.n||0)+1;}
{const _ll=logLine;logLine=function(r,text){const v=_ll.apply(this,arguments);if(r==='knight')try{mndHeard(String(text||''));}catch(e){softErr('mind heard',e);}return v;};}
/* the last things he said with nobody asking, the little things he keeps putting in, and how he began */
function mndWorn(){const all=(mem.log||[]).slice(-160),K=[],un=[];for(let i=0;i<all.length;i++){const x=all[i];if(x.r!=='knight'||!x.text||/^\((?:to|said to)\b/i.test(x.text))continue;K.push(x);const p=all[i-1];if(!(p&&p.r==='you'&&x.t-p.t<12e4))un.push(x);}
 const L=K.slice(-18).filter(x=>NOW()-x.t<4*864e5),C=new Map();for(const x of L)for(const w of mndWords(x.text))C.set(w,(C.get(w)||0)+1);const need=Math.max(3,Math.ceil(L.length*.2)),worn=[...C].filter(e=>e[1]>=need).sort((a,b)=>b[1]-a[1]).slice(0,8).map(e=>e[0]);
 return {worn,said:un.filter(x=>NOW()-x.t<4*864e5).slice(-8).map(x=>cutNice(String(x.text).replace(/\s+/g,' '),95)),began:[...new Set(K.slice(-6).map(x=>String(x.text).split(/\s+/).slice(0,2).join(' ')))]};}

/* ---- how much thought an answer gets ---- */
// he answers at the speed of talk. The slow, careful model thinks things over between talks (below), and what it finds colours the quick answers. Only "Deep" makes you wait for it
const MND_DEEP=/\b(why|should i|should you|what do you think|do you (?:believe|think|love|remember|ever|trust|want|wish|regret)|are you (?:afraid|scared|happy|lonely|real|angry|okay|ok|alright)|how do you feel|what would you|afraid|scared|die|died|dead|death|dying|kill|killed|love|lonely|alone|sorry|forgive|hate|miss|believe|faith|pray|soul|heaven|meaning|purpose|dream|regret|secret|truth|lied|lie|promise|remember when|tell me about|your (?:wife|father|mother|family|son|daughter|past|life|childhood)|what happened)\b/i;
function mndDeep(t){t=String(t||'');return MND.mode===2&&(t.length>150||t.length<15||MND_DEEP.test(t)||/\?/.test(t));}
{const _br=brain;brain=function(k,p){if(k==='muse')return {modelTier:'default'};if(k==='chat'&&MND.deep)return {modelTier:'complex'};if(k==='mind')return MND.mode===2?{modelTier:'complex'}:{modelTier:'default',effort:'medium'};if(k==='chat'&&MND.mode===0)return {modelTier:'default',effort:'low'};return _br(k);};
 const _ca=callAI;callAI=async function(kind,p){MND.pend=null;if(kind==='chat'){MND.deep=mndDeep(p&&p.text);MND.t0=performance.now();}else if(kind==='muse')MND.t0=0;try{return await _ca.apply(this,arguments);}finally{if(kind==='chat')MND.t0=0;}};
 const _ss=speechStream;speechStream=function(){if(MND.t0){MND.lag.push([+(((MND.sT=MND.t0),performance.now()-MND.t0)/1000).toFixed(1),0]);MND.t0=0;if(MND.lag.length>6)MND.lag.shift();}return _ss.apply(this,arguments);};}   // how long his first words took, for the bug report

/* ---- what he carries around with him, as he is told it ---- */
function mndText(kind,text){const m=mnd(),o=[];if(!m.t)return '';const day=(NOW()-m.t)/864e5,c=m.sc||{},U=mndWords(text||''),hit=x=>U.size>0&&mndSame(x,U,.3),some=(L,n)=>{L=(L||[]).slice();const H=L.filter(hit),Z=L.filter(x=>!H.includes(x)).sort(()=>Math.random()-.5);return H.concat(Z.slice(0,Math.max(0,n-H.length)));};
 if(m.on&&(!c.on||hit(m.on)))o.push('On his mind'+(day>1.5?' the last while':'')+': '+m.on);if(m.want&&(!(c.want>1)||hit(m.want)))o.push('What he wants: '+m.want);
 const op=mndLeft(),ripe=op.filter(x=>!(NOW()-(MND.used.get(x)||0)<18e5)),one=op.find(hit)||(kind==='greet'||kind==='chat'&&Math.random()<.4?ripe[0]:null);if(one&&kind!=='event'&&kind!=='thought'){MND.used.set(one,NOW());o.push('One thing he\'s been meaning to say or ask, only if there\'s a real opening for it: '+one);}
 const ops=some(m.ops,2),jk=some(m.joke,kind==='chat'?1:0);if(ops.length)o.push('What he thinks, and won\'t easily be talked out of: '+ops.join(' / '));
 if(m.you)o.push('What he\'s worked out about the voice: '+m.you);if(jk.length)o.push('Between the two of them (an old joke or sore spot; leave it alone unless it comes up by itself): '+jk.join(' / '));
 if(m.last&&kind!=='event'&&!c.last&&!((c.n||0)>2))o.push('How the last talk left things: '+m.last);
 const pl=(m.plan||[]).filter(x=>x.done&&NOW()-x.done<36e5*5);if(pl.length)o.push('What he set out to do and did: '+pl.map(x=>mndPlanWord(x)+' ('+ago(NOW()-x.done)+')').join('; '));
 return o.length?'\nWHAT\'S GOING ON INSIDE HIM (private; it bends what he says, he doesn\'t recite it)\n'+o.map(x=>'- '+x).join('\n'):'';}

/* ---- how he answers this time ---- */
const MND_MOVES=[
 ['short','He\'s brief: one sentence, or half of one. It\'s enough.',1.5],
 ['plain','He just answers, plainly, the way he\'d answer a friend across a fence.',1.6],
 ['tell','He answers and it reminds him of something that really happened (today, or with someone here), so he tells it, with one odd exact detail.',1.2],
 ['turn','He answers, then something else he was thinking about comes out.',.9],
 ['push','If he sees it differently he says so, and why. If he doesn\'t, he just answers.',.8],
 ['half','He starts to say one thing, stops, and says the truer one.',.7],
 ['odd','He notices something small right where he is, and that\'s how he gets to his answer.',.8],
 ['ask','He wants to know something about them, a real thing, and asks it. One question.',.9],
 ['dodge','He isn\'t quite ready to answer that straight, and it shows; he says what he can.',.5]];
function mndMove(t){t=String(t||'');const q=/\?\s*$/.test(t)||/^(?:who|what|where|when|why|how|do|does|did|is|are|can|could|will|would|should)\b/i.test(t),tiny=t.trim().split(/\s+/).length<=3;const L=MND_MOVES.filter(m=>!MND.moves.includes(m[0])&&!(q&&/^(?:ask|turn|half|odd|dodge)$/.test(m[0])&&!(m[0]==='dodge'&&/\b(?:love|secret|afraid|scared|lied|lie)\b/i.test(t)))&&!(tiny&&!q&&(m[0]==='dodge'||m[0]==='half'))&&!(m[0]==='dodge'&&!MND_DEEP.test(t)));
 let s=0;for(const m of L)s+=m[2]*(tiny&&m[0]==='short'?2.5:1)*(t.length>150&&m[0]==='short'?.15:1);let r=Math.random()*s;for(const m of L){r-=m[2]*(tiny&&m[0]==='short'?2.5:1)*(t.length>150&&m[0]==='short'?.15:1);if(r<=0)return m;}return L[0]||MND_MOVES[1];}
/* how much he says. A "hi" is no question for a speech: he used to answer one or two words with sixty, half a minute of talk, and a small question with a hundred and forty.
   The length goes by what was said to him, and he may always be briefer */
const MND_TELL=/\b(?:tell me|story|stories|explain|describe|catch me up|update me|what(?:'s| is| has|s)? (?:happened|happening|been going on|going on|new)|how (?:was|were|did|come)|what (?:was|were|did)|why|remember|think (?:about|of)|feel about)\b/i;
function mndLen(t){t=String(t||'').trim();const n=t?t.split(/\s+/).length:0,q=/\?\s*$/.test(t)||/^(?:who|what|whats|where|when|why|how|do|does|did|is|are|can|could|will|would|should)\b/i.test(t);
 return MND_TELL.test(t)||n>30?'How long: he may tell it properly, up to five sentences, 70 words at the very most.':MND_DEEP.test(t)?'How long: a few sentences, 50 words at the very most.':q||n>3?'How long: one to three sentences, 35 words at the very most; a small question gets a small answer.':'How long: one sentence, two at the most, no more than 20 words. The rest can wait until they say more.';}
// what he said twice over before this was put right is in what he remembers, twice over: he reads it, and does it again. It is put right once, as the game opens
{const f=enterGame;enterGame=function(){try{for(const x of mem.log||[])if(x&&x.r==='knight'&&typeof x.text==='string'&&x.text.length>30){const t=ocOnce(x.text);if(t&&t.length<x.text.length-8)x.text=t;}}catch(e){softErr('said once',e);}return f.apply(this,arguments);};}
// what he has told the voice in this talk: the answers of the last hour or so, newest last
function mndTold(){const L=(mem.log||[]).slice(-40),o=[];let you=0;for(const x of L){if(NOW()-x.t>45e5||!x.text)continue;if(x.r==='you'){you=x.t;continue;}if(x.r==='knight'&&you&&x.t-you<12e4&&!/^\((?:to|said to)\b/i.test(x.text))o.push(cutNice(String(x.text).replace(/\s+/g,' '),130));}return o.slice(-4);}
function mndRule(kind,t){const mine=(mem.log||[]).filter(x=>x.r==='knight'&&x.text).slice(-4).map(x=>String(x.text)),o=[];
 const asked=mine.slice(-3).filter(x=>/\?["”']?\s*$/.test(x)).length,ln=mine.slice(-3).map(x=>x.split(/\s+/).length),same=ln.length===3&&Math.max(...ln)-Math.min(...ln)<9;
 {const w=mndWorn();if(w.said.length)o.push('He has already said these lately. He does not come back to any of these subjects or questions, in any wording, unless the voice brings it up now: '+w.said.map(x=>'"'+x+'"').join(' / '));
  if(w.worn.length)o.push('Worn out: he has used these too often and leaves them out this time, also names and pets, unless the voice asks about them: '+w.worn.join(', ')+'.');if(w.began.length>2)o.push('His last lines began with '+w.began.map(x=>'"'+x+'"').join(', ')+'. Begin some other way.');
  const D=mndDid().slice(-6);if(D.length&&kind!=='event')o.push('Already asked, and not asked again (no answer is an answer too): '+D.map(d=>d.x).join(' / '));o.push('He hardly ever says the voice\'s name; people who know each other don\'t.');}
 o.push('He says a thing once. The tools are called in the same breath as the words; words that are written are spoken and gone, and they are never written a second time after a tool has answered, not in other words either.');
 if(kind==='chat'){const D=mndTold();if(D.length)o.push('In this talk he has already told them: '+D.map(x=>'"'+x+'"').join(' / ')+'. They heard it. He goes on from there; only if they ask for it again does he say it again, and then shorter and in new words.');}
 if(kind==='greet')o.push('He does not remark on them being back, on how long it was, on the hour, the moon or the sky. He is in the middle of something real and that is what he talks about.');
 if(kind==='chat'){if(/\?\s*$/.test(String(t||''))||/^(?:who|what|where|when|why|how|do|does|did|is|are|can|could|will|would|should|tell me)\b/i.test(String(t||'')))o.push('They asked him something: the first sentence answers it, with what he really knows from the notes above.');
  const m=mndMove(t);MND.moves.push(m[0]);if(MND.moves.length>2)MND.moves.shift();o.push('This time: '+m[1]+' If what they said clearly needs something else, do that instead.');}
 if(asked>=2)o.push('He has ended on a question a lot lately. Not this time.');if(same)o.push('His last few answers were all about '+Math.round((ln[0]+ln[1]+ln[2])/3)+' words long. Make this one clearly '+(ln[2]>18?'shorter':'a good deal shorter, or a little longer if there is room for it')+'.');
 return `\nHOW A PERSON TALKS (this outranks the rest)
- He hears what's under the words as well as the words. Somebody who is hurting gets company, not advice and not a lesson. Somebody joking gets a joke back.
- He's quick. He follows what they mean even when they put it badly or in two words, keeps the thread of the talk, puts things together by himself, and knows his own village.
- A bare "hi" is no occasion: he doesn't count them, doesn't complain about them. He says one new thing: what he's at right now, or something that happened today that he hasn't mentioned yet.
- He says one thing, not three. He doesn't sum up, doesn't draw the moral, doesn't tidy the ending. It's fine to leave it hanging.
- Plain words and real things: a name, a place, what somebody did with their hands. No grand comparisons, no "not this but that", no lists of three, no naming his own feeling when he can just have it.
- He doesn't hand their words back to them, doesn't praise the question, doesn't keep telling them how big or strange it is to be spoken to from the sky.
- He can be wrong, change his mind, admit he's been avoiding something, be petty, or want something from them.
- He remembers who he's talking to and it shows in how he says it, not in announcing that he remembers.
${o.map(x=>'- '+x).join('\n')}`;}
{const _mf=museFlavor;museFlavor=function(){const op=mndLeft().filter(x=>!(NOW()-(MND.used.get(x)||0)<9e5));if(op.length&&NOW()-(mndDid().slice(-1)[0]||{t:0}).t>12e5&&Math.random()<.45){const x=pick(op);MND.used.set(x,NOW());MND.pend=x;return `\nTHIS TIME: he finally brings up something he's been meaning to: ${x}. He gets to it his own way. One to three sentences.`;}
  MND.pend=null;const nm=(mnd().on&&!(mnd().sc||{}).on&&Math.random()<.4)?mnd().on:'';return nm?`\nTHIS TIME: what's on his mind comes out, sideways or straight: ${nm} One to three sentences.`:_mf();};
 const _bp=buildPrompt;buildPrompt=function(kind,p){let s=_bp(kind,p);try{if(kind==='chat'||kind==='greet'||kind==='muse'||kind==='event')s+=mndText(kind,p&&p.text)+mndRule(kind,p&&p.text);else if(kind==='thought')s+=mndText(kind);
  if(kind==='chat'&&!INC.on&&p&&p.text)s+='\n\nThe voice just said: "'+String(p.text).slice(0,900)+'"\n'+mndLen(p.text)+'\nJob, out loud:';else if(kind==='chat'&&p&&p.text)s+='\n'+mndLen(p.text);}catch(e){softErr('mind text',e);}return s;};}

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
${mndDid().length?'ALREADY SAID OR ASKED (done with; never put these or anything like them in "open" or "on" again unless the talk below really moved them on)\n'+mndDid().slice(-12).map(d=>'- '+d.x).join('\n')+'\n':''}WHAT HE KNOWS ABOUT THE VOICE
${noteView(3).map(x=>'- '+x.text).join('\n')||'- nothing yet'}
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
"open":["up to 4 things he means to ask the voice or tell them: all different from each other, specific, from the talk, his own days or what happened in the village; drop whatever he has already asked or said"],
"ops":["up to 6 opinions he holds about people here, how things are done, food, weather, the voice; specific, some of them petty or funny; keep the old ones unless something changed his mind"],
"you":"what he has worked out about how the voice is: how they talk, what they find funny, what they avoid, what they seem to need from him, and how he feels around them; two or three sentences",
"joke":["up to 3 running jokes or sore spots between them; only real ones"],
"last":"how things stand between them after this, one sentence",
"plan":[{"do":"visit|pray|practice|pond|oak|wander|think|make","who":"exact name from the list, for visit","what":"for make: one small thing","why":"his own words, under 14 words"}]}
"plan" is 1 to 3 things he now means to do on his own because of what is on his mind.`;}
function mndTake(j){const m=mnd();let ok=0;for(const [k,n] of [['on',240],['want',150],['you',340],['last',170]]){const v=mStr(j[k],n);if(v.length>5){if(m.sc&&!(m[k]&&mndSame(m[k],v,.6)))m.sc[k]=0;m[k]=v;ok++;}}
 for(const [k,c,n] of [['open',4,150],['ops',6,130],['joke',3,120]])if(Array.isArray(j[k]))m[k]=mList(j[k],c,n);if(Array.isArray(m.open))m.open=mndLeft();if(m.sc)m.sc.n=0;
 if(Array.isArray(j.plan)){const P=[];for(const x of j.plan.slice(0,3)){if(!x||!MND_DO[x.do])continue;const y={do:x.do,why:mStr(x.why,100)};if(x.do==='visit'){const o=mndFind(x.who);if(!o)continue;y.who=o.spec.name;}if(x.do==='make'){y.what=mStr(x.what,60);if(!y.what)continue;}P.push(y);}m.plan=P;MND.planT=RT+45;}
 if(ok){m.t=NOW();MND.n++;}return ok;}
async function mndSit(){if(MND.busy||DIG.busy||RT<MND.next||!running||startOpen||S.dead||!AI.fn||AI.busy||document.hidden||KS.sleeping&&mnd().t||RT-TALK.chatT<45||playerChatting())return;
 const from=mem.dig||0,L=mem.log.filter(x=>x.t>from&&!x.inc),mine=L.filter(x=>x.r==='you'&&!awTo.test(x.text||'')),old=L.length&&NOW()-L[L.length-1].t>30*6e4,dry=!!mnd().t&&(mnd().sc||{}).on>0&&!mndLeft().length;
 const talk=mine.length>=6||(mine.length>=2&&(old||RT-TALK.chatT>150)),life=!talk&&RT>(dry?100:240)&&NOW()-(mnd().t||0)>(mnd().t?(dry?1.5:7)*36e5:0)&&(!mine.length||!mnd().t);if(!talk&&!life)return;if(!aiRoom(0))return;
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
setTimeout(()=>{try{Object.assign(window.__JOB,{mndWorn,mndSame,mndHeard,mndDid,mndLeft,MND,mnd,mndSit,mndText,mndRule,mndDo,mndTake,mndPrompt,mndDeep});}catch(e){}},0);
