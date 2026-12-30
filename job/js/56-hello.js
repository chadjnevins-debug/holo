/* ================= somebody new says something =================
   When the visitor makes one person, that person says a first thing out loud as they arrive, in their own words: the line is asked for
   together with the person, so nothing waits on it. The same goes for one who comes on their own: from beyond the hills, a stranger on the road,
   a settler. Not for a crowd made at once, and not for a baby.
   They used to give up after twelve seconds when somebody was always talking, and then said it without a sound; and as a passer-by their voice might
   not even be loaded. Now they have the floor like somebody you speak to: whoever is speaking finishes the sentence, nobody begins another one,
   and one voice or another says it aloud. Job keeps his own remark until they have had their say. */
const HI={o:null,who:null,line:'',t0:0,until:0,end:0,after:null,me:null,mt:0,ms:0,ss:0,q:[],log:[]};
/* the floor is theirs: about to speak, or speaking */
function hiHold(){return !!HI.me||!!(HI.o&&RT-HI.t0>.6&&RT<HI.until&&!hiYou());}
/* you come first: in the middle of a talk with somebody, or with Job, a newcomer waits */
function hiYou(){try{return document.hidden||tlkOn()||RT-TALK.chatT<10||(AI.busy&&AI.kind==='chat')||INC.on||DRM.on||KS.mode==='held';}catch(e){return false;}}
function hiLine(o,t){const s=o.spec,n=String(s.name||'').split(' ')[0];t=String(t||'').replace(/<[^>]*>|\*[^*]*\*|\([^)]*\)|\[[^\]]*\]/g,' ').replace(/[<>*_#`]/g,' ').replace(/\s+/g,' ').replace(/ ([,.!?;:])/g,'$1').trim();
 if(t.length>120)t=t.slice(0,120).replace(/\s+\S*$/,'')+'…';
 if(t.length<2)t=isKid(o)?pick(n?['Hi! I am '+n+'.','Hello! I am '+n+'. Is this where I live now?']:['Hi!','Hello! Is this where I live now?'])
   :pick(n?['Hello. I am '+n+'.','I am '+n+'. So this is the place.','Hello, everyone. '+n+' is the name.']:['Hello. So this is the place.','Well. Here I am.']);
 return t;}
function hiSay(o,t,any){if(!o||!o.alive||!o.person||o.hostile||isBaby(o)||(o.spec.visitor&&!any)||S.dead)return false;
 const line=hiLine(o,t);if(any!==2&&(HI.me||(HI.o&&HI.o!==o&&HI.o.alive))){if(HI.q.length<2)HI.q.push({o,line,any});return true;}               // two at the same moment: one after the other
 hiAfter();HI.o=HI.who=o;HI.line=line;HI.t0=RT;HI.until=RT+45;HI.end=0;
 try{if(VOICE.on&&!voxFind(voxKey(o)||'crowd')&&(!VOICE.tts||!apvVill()))voxWant(voxKey(o)||'crowd',o.fem);}catch(e){}return true;}                      // their voice is fetched meanwhile, if it was put away
function hiAfter(){const f=HI.after;HI.after=null;if(f)try{f();}catch(e){softErr('hello',e);}}
function hiTick(){const m=HI.me;if(m){const now=performance.now(),on=SPK.cur===m||SPK.tts===m;if(on)HI.ms=now;if(!HI.ss&&spkWho()===m){HI.ss=RT;HI.end=RT+HI.dur-(AI.fn?1.2:-.2);}
   if(!m.alive||S.dead||now-HI.mt>30000||(HI.ms?now-HI.ms>350:now-HI.mt>9000)){HI.me=null;HI.end=Math.min(HI.end||RT,RT+.2);HI.log.push([Math.round(RT),HI.ms?'heard':'none']);}}
 const o=HI.o;if(!o){if(HI.after&&RT>=HI.end&&!(HI.me&&!HI.ss))hiAfter();if(!HI.me&&!HI.after&&HI.q.length&&RT>=HI.end+.6){const n=HI.q.shift();if(n.o&&n.o.alive)hiSay(n.o,n.line,2);}return;}if(!o.alive||S.dead){HI.o=null;HI.end=0;return;}if(RT-HI.t0<.8||!running)return;
 if(hiYou()){if(RT-HI.t0>240)HI.o=null;else HI.until=Math.max(HI.until,RT+12);return;}                  // (after a long talk with you there is no point any more)
 const quiet=!hiVoice()&&T>(KS.speakingUntil||0)+.25&&!o.held&&!o.air&&!document.hidden;if(!quiet&&RT<HI.until)return;
 const line=HI.line,dur=HI.dur=Math.max(2.6,line.length/11.5+.9);HI.o=null;
 try{if(!o.held&&!o.air&&!o.moving)evFace(o,camera.position.x,camera.position.z);}catch(e){}
 if(VOICE.on&&!document.hidden&&(WATCH.speed||1)===1){HI.me=o;HI.mt=performance.now();HI.ms=HI.ss=0;NBvoice=Math.min(NBvoice,RT-.01);}                 // heard wherever the visitor is looking from
 npcSayYou(o,line,dur,true);
 HI.log.push([Math.round(RT),'said',line.length]);if(HI.log.length>40)HI.log.splice(0,20);HI.end=RT+dur-(AI.fn?1.2:-.2);}        // his answer takes a moment to come, so it is asked for a little before they finish
setInterval(()=>{try{hiTick();}catch(e){HI.o=null;softErr('hello',e);}},250);
{const f=createThing;createThing=async function(desc,by,at){const many=!!(MANY.next&&desc===MANY.next.key);const o=await f.apply(this,arguments);
  try{if(!many&&o&&o.spec&&o.alive){const t=o.spec.hello;void(o.spec.hello=undefined);if(o.person&&by!=='job')hiSay(o,t,true);}}catch(e){softErr('hello',e);}return o;};}
/* somebody who lives through this moment as whoever you speak to: their line is never a passing remark */
{const f=qolDirect;qolDirect=function(o){return !!o&&o===HI.me||f.apply(this,arguments);};}
/* meanwhile: a talk between two others pauses between its lines, remarks are let go, and Job does not start on something of his own */
const hiVoice=()=>{try{return !!(SPK.cur||SPK.pend||tkWho()||T<(KS.speakingUntil||0)||VOICE.speaking||apvJobBusy());}catch(e){return false;}};
{const f=cvVoice;cvVoice=function(){return hiHold()||f.apply(this,arguments);};}
{const f=cvLine;cvLine=function(c){if(hiHold()&&c&&c.lines[c.i+1]){c.at=RT+.35;return;}return f.apply(this,arguments);};}
{const f=npcSay;npcSay=function(o,t){if(o&&hiHold()&&o!==HI.o&&o!==HI.me&&!CONV.pass&&!qolReal(o)&&!CV_URG.test(String(t||'')))return;return f.apply(this,arguments);};}
{const f=say;say=function(t){if(t&&hiHold()&&!TLK.chat&&!(AI.busy&&AI.kind==='chat')&&KS.mode==='normal'&&!KS.fight&&!S.dead&&!CV_URG.test(String(t)))return;return f.apply(this,arguments);};}
{const f=callAI;callAI=async function(k){if(k==='muse'&&hiHold())return null;if((k==='event'||k==='greet')&&hiHold()&&!HI.go){const t0=performance.now();while(hiHold()&&performance.now()-t0<14000)await tlkWait(200);}return f.apply(this,arguments);};}
/* Job's word about the newcomer comes after theirs */
{const f=reactToCreation;reactToCreation=function(o){try{if(o&&o===HI.who&&(HI.o===o||RT<HI.end)){HI.after=()=>{HI.go=1;try{f.call(this,o);}finally{HI.go=0;}};return;}}catch(e){}return f.apply(this,arguments);};}
setTimeout(()=>{try{Object.assign(window.__JOB,{HI,hiSay,hiLine});}catch(e){}},0);
