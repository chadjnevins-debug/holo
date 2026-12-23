/* ================= 13c: how he says it =================
   His voice used to read every sentence much the same way: a little slower when sad, a little faster when angry.
   Now each sentence has a way of being said. His own mind can mark it ("[teasing]", "[quiet]", "[sigh]"); where it does not, the words and his mood decide.
   The mark is never spoken or shown. It changes the pace, the loudness and the pause after it, and the mood he shows. The sound itself is left exactly as his voice makes it: bending it afterwards made him sound like a machine.
   Villagers get a gentler version of the same, from what they are saying. The voice itself (who he sounds like) stays exactly as it was. */
/* p: higher or lower, in half tones. k: how much the melody moves. v: how long the words take. g: loudness. n: how lively the voice is. br: breath. tr: tremble. end: up or down at the end. sh: a raised voice. tail: silence after. emo: the mood that shows on him */
const FVK={
 warm:{p:-.3,k:1.05,v:1.05,g:.95,br:.12,tail:.05},tender:{p:-.8,k:.9,v:1.1,g:.85,br:.34,tail:.16,emo:'loving'},quiet:{p:-.6,k:.82,v:1.06,g:.74,br:.36,tail:.14},whisper:{wh:1,v:1.05,g:.62,tail:.1},
 happy:{p:1.1,k:1.28,v:.96,g:1.03,n:.7,emo:'happy'},excited:{p:2.1,k:1.42,v:.89,g:1.1,n:.72,emo:'excited'},laughing:{p:1.7,k:1.4,v:.94,g:1.05,n:.74,br:.12,emo:'amused'},teasing:{p:.6,k:1.32,v:1.02,g:.98,end:.8},dry:{p:-.7,k:.62,v:1.03,g:.95,end:-.7,tail:.1},proud:{p:.2,k:1.18,v:1.04,g:1.06,emo:'proud'},hopeful:{p:.7,k:1.15,v:1.01,g:.98,br:.08},
 curious:{p:.8,k:1.25,v:1,g:.98,end:1},surprised:{p:2.4,k:1.35,v:.94,g:1.05,snd:'gasp',emo:'surprised'},awed:{p:.4,k:1.12,v:1.13,g:.85,br:.3,tail:.15,emo:'awe'},relieved:{p:-.4,k:1,v:1.08,g:.92,br:.18,snd:'sigh'},
 awkward:{p:.5,k:.95,v:1,g:.9,tail:.18,emo:'embarrassed'},nervous:{p:1.1,k:.95,v:.92,g:.9,tr:.012,br:.1},scared:{p:1.9,k:1.05,v:.89,g:.93,tr:.022,br:.2,n:.74,emo:'scared'},worried:{p:.4,k:.92,v:1.02,g:.92,br:.1},
 sad:{p:-1.2,k:.62,v:1.13,g:.84,br:.2,end:-1,tail:.22,emo:'sad'},crying:{p:.3,k:.78,v:1.13,g:.82,tr:.034,br:.3,tail:.25,snd:'sniff',emo:'grieving'},hurt:{p:-.5,k:.75,v:1.07,g:.86,br:.16,end:-.6,tail:.16,emo:'hurt'},guilty:{p:-.8,k:.7,v:1.09,g:.8,br:.18,tail:.2},longing:{p:-.7,k:.85,v:1.12,g:.84,br:.3,tail:.18},
 tired:{p:-1.1,k:.68,v:1.14,g:.84,br:.14,end:-.8,tail:.15},flat:{p:-.5,k:.4,v:1.05,g:.88},serious:{p:-.7,k:.85,v:1.07,g:1,tail:.12},thoughtful:{p:-.4,k:.92,v:1.09,g:.92,tail:.2},
 annoyed:{p:.2,k:1.12,v:.97,g:1.05,end:-.8},angry:{p:.8,k:1.24,v:.93,g:1.16,n:.72,sh:.22,emo:'angry'},shouting:{p:2.7,k:1.2,v:.96,g:1.3,n:.74,sh:.6},disgusted:{p:-.3,k:1.15,v:1.05,g:1.02,end:-1}};
const FVS={sigh:'sigh',breath:'breath',sniff:'sniff',gasp:'gasp'};
// any word he uses for it, brought back to one of the above
const FVW=[[/whisper|under (?:his|my) breath/,'whisper'],[/cry|chok|tear|sob|weep|break(?:ing|s)/,'crying'],[/shout|yell|scream|roar|loud/,'shouting'],[/laugh|chuckl|giggl|snort|amus|grin/,'laughing'],[/teas|playful|mischie|smirk|cheeky|fond/,'teasing'],[/dry|deadpan|sarcas|wry|droll|iron/,'dry'],[/furious|ang(?:ry|er)|rag(?:e|ing)|mad|bitter|fierce|defian/,'angry'],[/annoy|irritat|frustrat|grump|impatien|exasperat|short/,'annoyed'],[/disgust|contempt/,'disgusted'],[/terrif|scared|afraid|fright|panic/,'scared'],[/nervous|anxious|uneasy|shak/,'nervous'],[/worr|concern/,'worried'],[/excit|thrill|eager|delight/,'excited'],[/happ|cheer|joy|bright|pleas/,'happy'],[/tender|loving|affection|intima/,'tender'],[/warm|gentl|kind|grate|touch/,'warm'],[/soft|quiet|hush|low|small/,'quiet'],[/sad|grie|mourn|heartbro|sorrow|despair/,'sad'],[/hurt|wound|betray/,'hurt'],[/guilt|asham|regret|sorry/,'guilty'],[/long|wist|nostalg|miss|yearn|desir/,'longing'],[/tired|weary|sleep|exhaust|yawn/,'tired'],[/flat|numb|bored|blank|indiffer/,'flat'],[/awe|wonder|amaz|marvel/,'awed'],[/surpris|startl|shock/,'surprised'],[/reliev/,'relieved'],[/embarr|awkward|shy|blush|fluster|sheep/,'awkward'],[/curio|intrig|puzzl|confus/,'curious'],[/hope/,'hopeful'],[/proud|smug|boast/,'proud'],[/serious|firm|grave|solemn|earnest|blunt|steady/,'serious'],[/thought|pensive|paus|slow|hesit|reflect|musing/,'thoughtful']];
const FV={on:true,next:null,hold:null,holdN:0,cur:null,map:new Map(),w:null,id:0,wait:new Map(),bad:0,ms:0,n:0,last:'',fx:0};
function fvTag(a){const t=String(a||'').toLowerCase().trim(),o={};if(!t||t.length>40)return null;for(const s in FVS)if(t.includes(s)||(s==='breath'&&/inhale|exhale/.test(t)))o.snd=FVS[s];for(const k in FVK)if(t===k||t.split(/[^a-z]+/).includes(k)){o.k=k;break;}if(!o.k)for(const [r,k] of FVW)if(r.test(t)){o.k=k;break;}return o.k||o.snd?o:null;}
/* the marks are taken out before anything is spoken, shown or remembered */
const FV_BR=/\[([a-z][a-z ,'’\/-]{1,38})\]/gi,FV_AST=/\*\s*((?:(?:softly|quietly|gently|heavily|deeply|nervously)\s+)?(?:sighs?|laughs?|chuckles?|sniffs?|gasps?|whispers?|exhales?|inhales?|snorts?|grins?|yawns?)(?:\s+(?:softly|quietly|gently|heavily|deeply|nervously))?)\s*\*/gi;
function fvStrip(t,keep){return String(t||'').replace(FV_BR,(m,a)=>{const d=fvTag(a);if(d||a.trim().split(/\s+/).length<3){if(d&&keep)keep.push(d);return ' ';}return m;}).replace(FV_AST,(m,a)=>{const d=fvTag(a);if(d&&keep)keep.push(d);return ' ';});}
{const _vs=voiceSplit;voiceSplit=function(t){const k=[],s=fvStrip(t,k);if(k.length)FV.next=k;return _vs(s);};
 const _st=splitThoughts;splitThoughts=function(t){return _st(fvStrip(t));};}
/* no mark: his mood and the words themselves */
const FV_EM=[[/grie|despair|heartbro|crying/,'sad'],[/sad|lonely/,'sad'],[/hurt|betrayed/,'hurt'],[/guilty|ashamed|regret/,'guilty'],[/indiffer|numb|bored/,'flat'],[/hateful|contempt|disgust|resent|bitter/,'annoyed'],[/defiant|determined/,'serious'],[/desire|longing|aroused|nostalg/,'longing'],[/tender|loving|touched/,'tender'],[/anxious|overwhelm|nervous|suspic|jealous/,'worried'],[/sleepy|tired/,'tired'],[/scared|afraid|panic/,'scared'],[/angry|furious/,'angry'],[/annoyed|frustrat/,'annoyed'],[/excited|joyful|thrilled/,'happy'],[/happy|grateful/,'warm'],[/amused|playful|smug/,'teasing'],[/proud/,'proud'],[/hopeful|relief|relieved/,'hopeful'],[/curious|confused/,'curious'],[/awe/,'awed'],[/peaceful|content/,'warm'],[/embarrass/,'awkward'],[/surpris/,'curious']];
function fvGuess(s,em){const t=String(s),l=t.toLowerCase();let k=null,w=.75;
 if(/^(?:ha+(?:ha)*|heh)\b/i.test(t)){k='laughing';w=.9;}
 else if((t.match(/\b[A-Z]{3,}\b/g)||[]).length>1||/!{2,}/.test(t)){k='shouting';w=.7;}
 else if(/\b(?:i'?m (?:so |really )?sorry|forgive me|my fault|i shouldn'?t have)\b/.test(l)){k='guilty';w=.9;}
 else if(/\b(?:i miss (?:him|her|them|you)|he'?s gone|she'?s gone|they'?re gone|buried|her grave|his grave)\b/.test(l)){k='sad';w=.85;}
 else if(/\b(?:i love (?:you|her|him))\b/.test(l)){k='tender';w=.9;}
 else if(/^(?:thank you|thanks)\b/.test(l)){k='warm';w=.9;}
 else if(/\b(?:watch out|run!|look out|get back|help!)/.test(l)){k='shouting';w=.9;}
 if(!k&&em){for(const [r,q] of FV_EM)if(r.test(em.name)){k=q;break;}w=em.i>=3?1:em.i===2?.72:.38;}
 if(k&&/!["”']?$/.test(t)&&/^(?:sad|flat|tired|warm|tender)$/.test(k)&&(!em||em.i<3)){k='happy';w*=.6;}
 return k?{k,w}:null;}
// one way of saying one sentence, ready to use
function fvMake(k,w,s,snd){const b=FVK[k]||{},o={k,p:(b.p||0)*w,m:1+((b.k==null?1:b.k)-1)*w,v:1+((b.v||1)-1)*w,g:1+((b.g||1)-1)*w,n:b.n&&w>.5?b.n:null,br:(b.br||0)*w,tr:(b.tr||0)*w,end:(b.end||0)*w,sh:(b.sh||0)*w,wh:b.wh&&w>.6?1:0,tail:(b.tail||0)*w,snd:snd||null};const t=String(s||'');
 if(!o.wh){if(/\?["”']?$/.test(t)&&!/^(?:who|what|where|when|why|how|which)\b/i.test(t)&&o.end<.9)o.end=Math.max(o.end,.9);else if(/(?:…|\.\.\.)["”']?$/.test(t)){o.end-=.4;o.tail+=.22;}}
 o.p+=(Math.random()-.5)*.3;o.m*=.97+Math.random()*.08;o.v*=.985+Math.random()*.03;return o;}   // nobody says two sentences exactly alike
function fvFor(sent,tags,first){let k=null,snd=null;for(const t of tags||[]){if(t.k)k=t.k;if(t.snd)snd=t.snd;}
 if(k){FV.hold=k;FV.holdN=0;}else if(FV.hold&&++FV.holdN<3)k=FV.hold;else FV.hold=null;let w=k?(FV.holdN?.7:1):0;let em=null;try{em=emotion();}catch(e){}
 if(!k){const q=fvGuess(sent,em);if(q){k=q.k;w=q.w;}}const b=FVK[k]||{};if(!snd&&b.snd&&w>=.95&&!FV.holdN&&(b.snd!=='gasp'||/^(?:oh|what|whoa|wait|no)\b/i.test(sent)))snd=b.snd;
 if(!snd&&first&&sent.length>70&&!b.wh)snd='breath';const o=fvMake(k,w,sent,snd);o.tag=!!(tags&&tags.length);return o;}
const fvKey=t=>speakable(String(t||'')).toLowerCase();
function fvPut(sent,o){FV.map.set(fvKey(sent),o);if(FV.map.size>40)FV.map.delete(FV.map.keys().next().value);}
function fvGet(sent){const k=fvKey(sent),o=FV.map.get(k);if(o)FV.map.delete(k);return o||null;}
{const _syn=jvSynth;jvSynth=function(text,len,noise,noiseW,V,sid){const o=FV.on?fvGet(text):null;const p=_syn(text,o?clamp((len||1)*fvPace(o),.88,1.06):len,noise,noiseW,V,sid);if(!o||!(o.tail>.03))return p;const v=V||JV;   // the voice only speaks a little slower or faster and leaves a pause: the sound it makes is never reshaped
  return p.then(a=>{if(!a||!a.length)return a;const r=new Float32Array(a.length+Math.round(Math.min(.1,o.tail)*((v.meta&&v.meta.sample_rate)||22050)));r.set(a);return r;});};}
{const _sty=jvStyle;jvStyle=function(obj){const st=_sty(obj),o=FV.cur;if(obj||!FV.on||!o)return st;return Object.assign({},st,{trem:0,gain:(st.gain||1)*clamp(o.g,.8,1.12)});};}
/* a reply, sentence by sentence */
{const _ss=speechStream;speechStream=function(){const st=_ss.apply(this,arguments),push=st.push;let n=0;FV.hold=null;FV.holdN=0;st.push=function(sent){const tags=FV.next;FV.next=null;const s=speakable(sent);if(!FV.on||!s)return push(sent);const o=fvFor(s,tags,!n++);FV.cur=o;FV.last=o.k||'';fvPut(s,o);if(o.tag)fvShow(o.k);try{return push(sent);}finally{FV.cur=null;}};return st;};}
/* a line said in one go: his, or a villager's */
{const _js=jvSpeak;jvSpeak=async function(text,obj){if(FV.on&&text&&!(obj&&obj.narrator))try{const parts=jvSplit(text);if(!obj){const tags=FV.next;FV.next=null;FV.hold=null;let g=null;parts.forEach((s,i)=>{const o=fvFor(s,i?null:tags,i===0);g=g||o;fvPut(s,o);});FV.cur=g;}
   else if(obj.spec&&!fvOdd(obj))parts.forEach((s,i)=>{const q=fvGuess(s,fvMood(obj));if(q||/\?$/.test(s)){const o=fvMake(q&&q.k,(q?q.w:0)*.8,s,null);if(!q||q.k!=='shouting'||/!/.test(s))fvPut(s,o);}});}catch(e){softErr('voice feeling',e);}
  const p=_js.apply(this,arguments);if(!obj)FV.cur=null;return p;};}
function fvOdd(o){try{return !!(typeof voxFxKind==='function'&&voxFxKind(o));}catch(e){return false;}}
function fvMood(o){try{const L=o.life||{},s=o.spec,m=String(s.mood||L.mood||'').toLowerCase();if(m&&EMO[m])return {name:m,i:2};if(s.sickUntil&&NOW()<s.sickUntil)return {name:'sleepy',i:2};if(s.grief&&NOW()<s.grief)return {name:'grieving',i:2};}catch(e){}return null;}
/* it shows on him as well as in his voice */
function fvShow(k){const e=FVK[k]&&FVK[k].emo;if(!e||!EMO[e])return;try{const c=emotion();if(c.name===e||(c.i>=3&&FV.shown!==c.name))return;setEmotion(e,2,75);FV.shown=e;}catch(_){}}
// where the Claude app reads for him, only the pace can follow
const fvPace=o=>clamp(1+(o.v-1)*.6,.92,1.1);
function fvRate(t){const o=FV.map.get(fvKey(t));if(!o)return 1;FV.map.delete(fvKey(t));return 1/fvPace(o);}
/* what his mind is told about it */
function fvRule(){return `\n- HOW HE SAYS IT: put the way he says it in square brackets in front of a sentence whenever it changes, and always in front of the first one: ${Object.keys(FVK).map(k=>'['+k+']').join(' ')}. Pick the one a person would really use; most talk is ordinary, and feeling often comes out sideways (dry when he's hurt, quiet when he means it most). Where a body would, [sigh], [breath], [sniff] or [gasp] can go in front too. The brackets are never spoken, they only shape his voice.`;}
{const _bp=buildPrompt;buildPrompt=function(kind,p){let s=_bp(kind,p);try{if(FV.on&&(kind==='chat'||kind==='greet'||kind==='muse'||(kind==='event'&&present())))s+=fvRule();}catch(e){}return s;};}
setTimeout(()=>{try{Object.assign(window.__JOB,{FV,fvTag,fvStrip,fvFor,fvGuess,fvMake});}catch(e){}},0);
