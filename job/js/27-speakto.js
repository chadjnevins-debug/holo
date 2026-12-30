/* ================= 27: speaking to somebody =================
   Whoever you are speaking to has the floor: you hear their greeting and then their answer, aloud, every time.
   Job used to go on talking in between, so an answer waited five or ten seconds behind him and could be dropped; and where the villagers borrow the Claude app's voices
   (after the phone has closed the game) nothing at all was heard once that voice was stopped, used up or switched off. Now Job holds his tongue while you talk with somebody,
   lets go of a sentence that is in the way, and a voice that gives no sound is replaced there and then by the next one that can: their own, one made with Job's engine, the phone's. */
const TLK={t:-1e9,u:-1e9,due:null,dueT:0,force:0,id:0,sn:0,so:null,ap:0,chat:false,held:0,hush:0,n:{game:0,engine:0,phone:0,none:0},log:[]};
const tlkWait=ms=>new Promise(r=>setTimeout(r,ms));
function tlkOn(){try{if(TLK.due&&TLK.due.alive&&RT-TLK.dueT<45)return true;const o=TALKTO.o;return !!(o&&o.alive)&&(RT-TLK.t<16||Date.now()-AIQ.typed<7000);}catch(e){return false;}}   // you are in the middle of it: just begun, waiting for the answer, or about to say the next thing
function tlkJobFree(){return KS.mode!=='normal'||S.dead||INC.on||DRM.on||!!KS.fight||lastUser>TLK.u+.3;}      // Job may speak all the same: something is happening to him, or you have just done something else
function tlkJobBusy(){try{return T<(KS.speakingUntil||0)||apvJobBusy()||jobSpeaking();}catch(e){return false;}}
/* his sentence ends softly, wherever he is in it */
async function tlkHushJob(){TLK.hush++;
 try{const t=VOICE.tts||(APV.state!=='idle'?VOICE.tts0:null);if(t){const q=t.stop();if(q&&q.catch)q.catch(()=>{});APV.jobPend=0;APV.jobBusy=0;}}catch(e){}
 try{const c=AU.ctx,g=JV.node&&JV.node.gain;JV.turn=(JV.turn||0)+1;if(JV.cur.length&&c&&c.state==='running'){if(g){g.cancelScheduledValues(c.currentTime);g.setTargetAtTime(0,c.currentTime,.04);}await tlkWait(150);jvStop();if(g){g.cancelScheduledValues(c.currentTime);g.setValueAtTime(1,c.currentTime);}}}catch(e){}
 try{vcReset();}catch(e){}KS.speakingUntil=Math.min(KS.speakingUntil||0,T);VOICE.speaking=false;}
/* ---- was there a sound? the game's own engine notes each stretch it plays, the app says when it reads ---- */
{const _sm=spkMark;spkMark=function(obj){try{if(obj&&obj.spec&&AU.ctx&&AU.ctx.state==='running'){TLK.sn++;TLK.so=obj;}}catch(e){}return _sm.apply(this,arguments);};}
{const _as=apvState;apvState=function(e){try{if(e&&e.state&&e.state!=='idle')TLK.ap=performance.now();}catch(_){}return _as.apply(this,arguments);};}
/* one line of the person you are speaking to, by whichever voice gives a sound (speakLine hands every villager's line through here; anyone else's goes straight on) */
async function tlkTry(sl,text,alt,o){let me=false;try{me=qolDirect(o);}catch(e){}if(!me||VOICE.mode==='device'||APV.vill.mode==='none')return sl(text,alt,o);
 try{const c=AU.ctx;if(c&&c.state!=='running'){audioInit();for(let i=0;i<8&&c.state!=='running';i++)await tlkWait(80);}}catch(e){}
 const t1=performance.now(),n0=TLK.sn,k0=APV.okN,p=Promise.resolve(sl(text,alt,o));let over=false;p.then(()=>{over=true;},()=>{over=true;});
 const heard=()=>(TLK.sn!==n0&&TLK.so===o)||APV.okN!==k0||TLK.ap>t1||(VFIX.dev&&VOICE.speaking);
 while(!over&&!heard()&&performance.now()-t1<(VC.busy>0||VMEM.wait?21000:6500))await tlkWait(80);
 if(heard()){TLK.n.game++;try{await p;}catch(e){}return;}
 if(!o.alive||!VOICE.on||document.hidden)return;
 if(!over)try{const t=apvT();if(t){const q=t.stop();if(q&&q.catch)q.catch(()=>{});}}catch(e){}                     // the app never answered: it must not start on this line later, on top of the other voice
 const own=voxStand(o)||!!voxFind(voxKey(o)||'crowd');                                                                  // a woman or a child without a voice of their own is read by the phone's before Job's engine is bent that far
 if(own&&await tlkEngine(text,o)){TLK.n.engine++;return;}
 if(await tlkPhone(text,o)){TLK.n.phone++;return;}
 if(!own&&await tlkEngine(text,o)){TLK.n.engine++;return;}
 TLK.n.none++;try{tkPeek({text:String(text)},o);}catch(e){}}                                                        // no voice at all on this device: at least it shows who is answering
async function tlkEngine(text,o){try{const c=AU.ctx;if(JV.state!=='ready'||!c||c.state!=='running')return false;const n0=TLK.sn;TLK.force++;let p;try{p=jvSpeak(text,o);}finally{TLK.force--;}await p;return TLK.sn!==n0;}catch(e){return false;}}
function tlkPhone(text,o){return new Promise(res=>{const ss=window.speechSynthesis;let on=false,over=false;const end=v=>{if(over)return;over=true;clearInterval(tm);res(v);},t0=performance.now();const tm=setInterval(()=>{if(VOICE.speaking||(ss&&ss.speaking&&performance.now()-t0>900))on=true;else if(!on&&performance.now()-t0>3500){try{ss.cancel();}catch(e){}end(false);}},120);
  if(!ss||VFIX.devDead){end(false);return;}try{webSpeak(text,true,o,()=>{VOICE.speaking=false;try{duck(false);}catch(e){}end(on);});}catch(e){end(false);}});}
/* ---- the order of things: their line waits a moment for a sentence that is nearly over, and no longer ---- */
{const _sl=speakLine;speakLine=function(text,alt,o){if(!spkVillager(alt,o)||!text||!VOICE.on||INC.on)return _sl.apply(this,arguments);
  if(!qolDirect(o)){if(tlkOn()&&!CV_URG.test(String(text))&&(TLK.due||RT-TLK.t<8)){TLK.held++;return Promise.resolve();}return _sl.apply(this,arguments);}   // somebody else's passing remark: not now
  return tlkSay(_sl,text,alt,o);};}
async function tlkSay(sl,text,alt,o){const id=++TLK.id,t0=performance.now(),greet=!TLK.due,lim=greet?(TLK.chat?9000:2400):(TLK.chat?3500:1100);TLK.t=Math.max(TLK.t,RT);
 const why=()=>narrOn()?9000:SPK.cur===o?1900:tlkJobBusy()||SPK.cur?lim:0;
 for(let w=why();w&&performance.now()-t0<w&&TLK.id===id;w=why())await tlkWait(80);
 if(TLK.id!==id||!o.alive)return;                                                                                 // they have something newer to say
 if(tlkJobBusy())await tlkHushJob();
 if(SPK.cur){try{JV.turn=(JV.turn||0)+1;jvStop();}catch(e){}SPK.cur=null;}if(SPK.pend){const q=SPK.pend;SPK.pend=null;q.res();}
 TLK.log.push([Math.round(RT),greet?'greet':'answer',Math.round(performance.now()-t0)]);if(TLK.log.length>20)TLK.log.shift();
 try{return await sl(text,alt,o);}finally{TLK.t=RT;}}
/* ---- Job holds his tongue meanwhile ---- */
{const _s=say;say=function(t){if(t&&tlkOn()&&!tlkJobFree()){TLK.held++;return;}TLK.chat=false;return _s.apply(this,arguments);};}
{const _ca=callAI;callAI=async function(kind){if((kind==='muse'||kind==='event'||kind==='greet')&&tlkOn()&&!tlkJobFree()){TLK.held++;return null;}if(kind==='chat')TLK.chat=true;else if(kind==='muse'||kind==='event')TLK.chat=false;return _ca.apply(this,arguments);};}
{const _st=startTalk;startTalk=function(o){TLK.t=RT;TLK.u=T;TLK.due=null;return _st.apply(this,arguments);};}
{const _vh=villagerHear;villagerHear=async function(o){const my=TLK.dueT=RT+Math.random()*1e-6;TLK.due=o;TLK.t=RT;TLK.u=T;
  try{if(AI.busy&&(AI.kind==='muse'||AI.kind==='event'||AI.kind==='thought')&&AI.ctrl){if(AI.cut)AI.cut();AI.ctrl.abort();}}catch(e){}                       // what Job was about to say by himself can wait
  try{if(JV.state!=='ready'&&!VOICE.tts&&window.speechSynthesis&&!speechSynthesis.speaking&&!VFIX.devDead){const u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u);}}catch(e){}   // your press is what lets the phone's own voice speak, should it be needed
  try{return await _vh.apply(this,arguments);}
  finally{(async()=>{const t0=performance.now();await tlkWait(300);while(SPK.cur===o&&performance.now()-t0<25000)await tlkWait(200);if(TLK.dueT===my&&!TALKTO.busy)TLK.due=null;TLK.t=RT;})();}};}
{const _br=bugReport;bugReport=function(){let s=_br();try{const n=TLK.n;s+='\nspeaking to people: heard '+n.game+' · made with Job\'s engine '+n.engine+' · phone\'s voice '+n.phone+' · no sound '+n.none+' · Job held back '+TLK.held+', cut short '+TLK.hush+' · waits '+TLK.log.slice(-6).map(l=>l[1]+' '+l[2]).join(', ');}catch(e){}return s;};}
setTimeout(()=>{try{Object.assign(window.__JOB,{TLK,tlkOn,tlkTry});}catch(e){}},0);
