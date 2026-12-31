/* ================= audio (all generated) ================= */
const AU={ctx:null,on:true,music:true,voice:true,started:false};
function audioInit0(){if(AU.ctx){if(AU.ctx.state==='suspended')AU.ctx.resume();return;}const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;let c;try{c=new AC();}catch(e){return;}AU.ctx=c;
 AU.master=c.createGain();AU.master.gain.value=.85;AU.master.connect(c.destination);
 // the echo behind the music and the effects: not on a phone. A small speaker gives next to nothing of a low note but all of its echo, which is then louder than the note and sounds like tapping
 AU.rev=null;if(!MOBILE){AU.rev=c.createConvolver();AU.rev.buffer=impulse(c,3,2.4,2);const rg=c.createGain();rg.gain.value=.3;AU.rev.connect(rg);rg.connect(AU.master);}
 AU.mus=c.createGain();AU.mus.gain.value=AU.music?.2:0;AU.mus.connect(AU.master);if(AU.rev){const mr=c.createGain();mr.gain.value=.8;AU.mus.connect(mr);mr.connect(AU.rev);}
 AU.amb=c.createGain();AU.amb.gain.value=AU.on?.55:0;AU.amb.connect(AU.master);
 AU.fx=c.createGain();AU.fx.gain.value=AU.on?.8:0;AU.fx.connect(AU.master);if(AU.rev){const fr=c.createGain();fr.gain.value=.2;AU.fx.connect(fr);fr.connect(AU.rev);}
 AU.noise=noiseBuf(c,2);startAmbience();startMusic();AU.started=true;}
function impulse(c,sec,decay,chs){const n=Math.floor(c.sampleRate*sec);const b=c.createBuffer(chs,n,c.sampleRate);for(let ch=0;ch<chs;ch++){const d=b.getChannelData(ch);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,decay);}return b;}
function noiseBuf(c,sec){const n=c.sampleRate*sec;const b=c.createBuffer(1,n,c.sampleRate);const d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;return b;}
function noiseSrc(loop=true){const s=AU.ctx.createBufferSource();s.buffer=AU.noise;s.loop=loop;return s;}
function env(g,t,a,peak,dec){g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(peak,.0002),t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+dec);}
function tone(freq,type,t,a,peak,dec,dest,detune=0){const c=AU.ctx;const o=c.createOscillator();o.type=type;o.frequency.setValueAtTime(freq,t);o.detune.value=detune;const g=c.createGain();env(g,t,a,peak,dec);o.connect(g);g.connect(dest||AU.fx);o.start(t);o.stop(t+a+dec+.05);return o;}
const AMB={};
function startAmbience(){const c=AU.ctx;
 const w=noiseSrc();const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=420;bp.Q.value=.4;const wg=c.createGain();wg.gain.value=.05;w.connect(bp);bp.connect(wg);wg.connect(AU.amb);w.start();AMB.wind=wg;AMB.windF=bp;
 const r=noiseSrc();const hp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=900;const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=7000;const rgn=c.createGain();rgn.gain.value=0;r.connect(hp);hp.connect(lp);lp.connect(rgn);rgn.connect(AU.amb);r.start();AMB.rain=rgn;}
let birdT=0,crickT=0;
function updAmbience(dt){if(!AU.ctx||!AU.started)return;const t=AU.ctx.currentTime;
 AMB.wind.gain.setTargetAtTime(.03+W.rain*.05+(W.storm?.08:0)+W.snow*.03,t,.5);AMB.rain.gain.setTargetAtTime(W.rain*.22,t,.6);
 birdT-=dt;if(birdT<=0){birdT=Rn(2,7);if(W.day>.5&&W.rain<.3&&W.snow<.3)chirp();}
 crickT-=dt;if(crickT<=0){crickT=Rn(.6,1.6);if(W.night>.5&&W.rain<.3&&W.snow<.3)cricket();}}
function chirp(){const c=AU.ctx,t=c.currentTime;const base=Rn(2400,4200);const n=Math.floor(Rn(2,6));for(let i=0;i<n;i++){const o=c.createOscillator();o.type='sine';const g=c.createGain();const st=t+i*Rn(.08,.14);o.frequency.setValueAtTime(base,st);o.frequency.exponentialRampToValueAtTime(base*Rn(1.2,1.6),st+.05);o.frequency.exponentialRampToValueAtTime(base*Rn(.8,1),st+.09);env(g,st,.01,.025,.09);o.connect(g);g.connect(AU.amb);o.start(st);o.stop(st+.15);}}
function cricket(){const c=AU.ctx,t=c.currentTime;for(let i=0;i<3;i++){tone(4700,'sine',t+i*.05,.005,.012,.035,AU.amb);}}
// music: soft generative pads + plucks
const SCALE=[0,2,4,7,9];const CHORDS=[[0,4,7],[7,11,14],[9,12,16],[5,9,12]];let musT=0,chordI=0,beat=0;
function startMusic(){musT=AU.ctx.currentTime+.5;}
function updMusic0(){if(!AU.ctx||!AU.started)return;const c=AU.ctx;const night=W.night>.5;const bar=night?5.5:4.2;
 while(musT<c.currentTime+.6){const root=night?50:55;const ch=CHORDS[chordI%4];
  if(beat%8===0){ch.forEach((iv,k)=>{for(const dt of [-6,6]){const o=c.createOscillator();o.type='triangle';o.frequency.value=midi(root+iv);o.detune.value=dt;const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=night?900:1400;const g=c.createGain();g.gain.setValueAtTime(.0001,musT);g.gain.linearRampToValueAtTime(.035,musT+1.4);g.gain.linearRampToValueAtTime(.0001,musT+bar*1.05);o.connect(lp);lp.connect(g);g.connect(AU.mus);o.start(musT);o.stop(musT+bar*1.1);}});
   const b=c.createOscillator();b.type='sine';b.frequency.value=midi(root+ch[0]-12);const bg=c.createGain();bg.gain.setValueAtTime(.0001,musT);bg.gain.linearRampToValueAtTime(.05,musT+.3);bg.gain.linearRampToValueAtTime(.0001,musT+bar);b.connect(bg);bg.connect(AU.mus);b.start(musT);b.stop(musT+bar+.1);chordI++;}
  if(Math.random()<(night?.35:.6)&&W.rain<.6){const n=root+12+SCALE[Math.floor(Math.random()*5)]+(Math.random()<.3?12:0);tone(midi(n),'sine',musT,.008,.05,night?1.6:1.1,AU.mus);tone(midi(n)*3,'sine',musT,.005,.008,.4,AU.mus);}
  musT+=bar/8;beat++;}}
const midi=n=>440*Math.pow(2,(n-69)/12);
function sfx(kind,vol=1){if(!AU.ctx||!AU.on||!AU.started)return;const c=AU.ctx,t=c.currentTime;const v=clamp(vol,0,1.5);
 const nz=(dur,f0,f1,type='bandpass',q=1,peak=.3,a=.01)=>{const s=noiseSrc(false);const f=c.createBiquadFilter();f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(Math.max(f1,20),t+dur);const g=c.createGain();env(g,t,a,peak*v,dur);s.connect(f);f.connect(g);g.connect(AU.fx);s.start(t);s.stop(t+dur+.1);};
 switch(kind){
  case 'whoosh':nz(.45,300,2400,'bandpass',.8,.25,.12);break;
  case 'chop':tone(Rn(95,125),'sine',t,.003,.16*v,.1);nz(.09,1100,260,'lowpass',.6,.16,.002);break;
  case 'swoosh':nz(.25,1200,4000,'bandpass',1.2,.2,.03);break;
  case 'thud':tone(70,'sine',t,.005,.6*v,.35);nz(.2,800,120,'lowpass',.7,.35,.005);break;
  case 'clink':[1,2.76,5.4].forEach((m,i)=>tone(Rn(950,1250)*m,'sine',t,.002,.08*v/(i+1),.5+Math.random()*.3));break;
  case 'hit':tone(160,'square',t,.003,.12*v,.12);nz(.12,3000,600,'bandpass',.8,.3,.002);[1,2.4].forEach(m=>tone(1400*m,'sine',t,.002,.06*v,.25));break;
  case 'draw':nz(.5,2000,6000,'highpass',.5,.15,.05);[1,2.2].forEach(m=>tone(2200*m,'sine',t+.3,.002,.04*v,.6));break;
  case 'bonk':tone(420,'sine',t,.003,.3*v,.15);tone(210,'triangle',t,.003,.2*v,.2);break;
  case 'crunch':for(let i=0;i<3;i++){const s=noiseSrc(false);const f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=Rn(1800,3500);const g=c.createGain();const st=t+i*.35;env(g,st,.005,.25*v,.12);s.connect(f);f.connect(g);g.connect(AU.fx);s.start(st);s.stop(st+.2);}break;
  case 'gulp':[0,.4,.8].forEach(d=>{const o=c.createOscillator();o.type='sine';o.frequency.setValueAtTime(300,t+d);o.frequency.exponentialRampToValueAtTime(150,t+d+.12);const g=c.createGain();env(g,t+d,.01,.2*v,.12);o.connect(g);g.connect(AU.fx);o.start(t+d);o.stop(t+d+.2);});break;
  case 'pop':{const o=c.createOscillator();o.type='sine';o.frequency.setValueAtTime(500,t);o.frequency.exponentialRampToValueAtTime(1100,t+.06);const g=c.createGain();env(g,t,.003,.18*v,.09);o.connect(g);g.connect(AU.fx);o.start(t);o.stop(t+.15);break;}
  case 'sparkle':[0,.07,.14,.21,.28].forEach((d,i)=>tone(midi(84+SCALE[i%5]),'sine',t+d,.003,.06*v,.5));break;
  case 'magic':[0,.06,.12,.18,.24,.3,.36].forEach((d,i)=>tone(midi(72+SCALE[i%5]+(i>4?12:0)),'triangle',t+d,.004,.05*v,.7));nz(.8,800,6000,'bandpass',.6,.08,.2);break;
  case 'thunder':{nz(.25,4000,800,'bandpass',.6,.5*v,.002);const s=noiseSrc(false);const f=c.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(400,t+.25);f.frequency.exponentialRampToValueAtTime(60,t+3);const g=c.createGain();g.gain.setValueAtTime(.0001,t+.2);g.gain.exponentialRampToValueAtTime(.7*v,t+.4);g.gain.exponentialRampToValueAtTime(.0001,t+3.2);s.connect(f);f.connect(g);g.connect(AU.fx);s.start(t+.2);s.stop(t+3.4);break;}
  case 'splash':nz(.6,2500,400,'lowpass',.5,.5,.01);for(let i=0;i<5;i++)tone(Rn(600,1400),'sine',t+Rn(.05,.4),.003,.05*v,.1);break;
  case 'step':nz(.12,Rn(1500,2600),500,'bandpass',1.2,.06*(W.snow>.5?1.5:1),.005);break;
  case 'clap':nz(.08,2500,1200,'bandpass',1,.5,.001);break;
  case 'engine':tone(70,'sawtooth',t,.05,.04*v,.5);break;
  case 'ui':tone(880,'sine',t,.003,.05,.08);break;
 }}
/* what Job does himself (his steps, his sword, his armour) is heard from where the camera is, like everybody else's doings: all of it close by, nothing once he is out of sight */
function jobEar(){try{const p=KS.pos,c=camera.position;return clamp(1.6-Math.hypot(c.x-p.x,c.y-gY(p.x,p.z)-(p.y||0),c.z-p.z)/20,0,1);}catch(e){return 1;}}
function sfxJ(kind,vol=1){const k=jobEar();if(k>.04)sfx(kind,vol*k);}
function setMusic(on){AU.music=on;if(AU.mus)AU.mus.gain.setTargetAtTime(on?.2:0,AU.ctx.currentTime,.3);}
function duck(on){if(AU.mus&&AU.music)AU.mus.gain.setTargetAtTime(on?.07:.2,AU.ctx.currentTime,.25);}

/* ================= voice ================= */
const VOICE={tts:null,dict:null,web:null,on:true,name:'buttery',speaking:false};
function pickWebVoice(){if(!window.speechSynthesis)return;const vs=speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang));if(!vs.length)return;
 const pref=['Evan','Nathan','Aaron','Arthur','Daniel','Alex','Tom','Reed','Oliver','Rishi','Gordon','Fred'];
 let best=null,bs=-1;for(const v of vs){let s=0;if(/premium|enhanced|neural|natural/i.test(v.name))s+=6;if(pref.some(p=>v.name.includes(p)))s+=3;if(/en-US/i.test(v.lang))s+=1;if(/female|samantha|victoria|karen|moira|tessa|fiona|zira/i.test(v.name))s-=4;if(s>bs){bs=s;best=v;}}VOICE.web=best;fillVoiceSel();}
async function initVoice(cl){
 if(cl){try{VOICE.tts=await withTO(VOICE.ask||cl.use('tts'),apvWaitMs())||null;}catch(e){VOICE.tts=null;}}
 try{apvInit();}catch(e){}                                  // the app's voice is remembered, and the voice you chose for him is the one he gets (see "the Claude app's voice" in the last part)
 if(cl){try{VOICE.dict=await withTO(cl.use('dictation'),8000);}catch(e){VOICE.dict=null;}}
 if(!VOICE.tts&&window.speechSynthesis){pickWebVoice();speechSynthesis.onvoiceschanged=pickWebVoice;}
 if(VOICE.dict){$('#mic').style.display='grid';initDictation();}
 fillVoiceSel();
}
let silentEl=null;
function silentWav(){const n=4000,b=new ArrayBuffer(44+n*2),v=new DataView(b);const w=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i));};w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,16000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);return new Blob([b],{type:'audio/wav'});}
function audioKick(){
 try{if(navigator.audioSession&&navigator.audioSession.type!=='playback')navigator.audioSession.type='playback';}catch(e){}
 try{if(!silentEl){silentEl=document.createElement('audio');silentEl.src=URL.createObjectURL(silentWav());silentEl.loop=true;silentEl.setAttribute('playsinline','');silentEl.setAttribute('webkit-playsinline','');document.body.appendChild(silentEl);}
  if(silentEl.paused){const p=silentEl.play();p&&p.catch&&p.catch(()=>{});}}catch(e){}
 const c=AU.ctx;if(!c)return;
 if(c.state!=='running'){try{const p=c.resume();p&&p.catch&&p.catch(()=>{});}catch(e){}}
 try{const s=c.createBufferSource();s.buffer=c.createBuffer(1,1,22050);s.connect(c.destination);s.start(0);}catch(e){}
}
function audioInit(){audioInit0();audioKick();}
window.__AU=()=>[AU.ctx&&AU.ctx.state,AU.started,!!silentEl&&!silentEl.paused];
['touchend','click','keydown'].forEach(ev=>document.addEventListener(ev,()=>{if(!AU.ctx||AU.ctx.state!=='running')audioInit();if(!unlockedWebVoice)unlockVoice();},true));
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&AU.ctx&&AU.ctx.state!=='running'){try{AU.ctx.resume();}catch(e){}}});
setInterval(()=>{const h=document.getElementById('sndHint');if(!h)return;const bad=typeof running!=='undefined'&&running&&(AU.on||AU.music||(VOICE.on&&!VOICE.tts&&VOICE.mode!=='device'))&&(!AU.ctx||AU.ctx.state!=='running'||AU.stuck);h.style.display=bad?'flex':'none';},1200);

const APVN=['buttery','rounded','airy','glassy'];             // the voices the Claude app has
function fillVoiceSel(){const sel=$('#voiceSel');sel.innerHTML='';let note='';
 if(VOICE.tts||VOICE.tts0){const oj=document.createElement('option');oj.value='__job';oj.textContent='Job\'s own voice (built in)';sel.appendChild(oj);APVN.forEach(v=>{const o=document.createElement('option');o.value=v;o.textContent=v[0].toUpperCase()+v.slice(1)+' (Claude app)';sel.appendChild(o);});
  if(VOICE.tts){sel.value=VOICE.name;note=apvNoteText();}else{sel.value='__job';note='Job speaks with his own built-in voice (it downloads once, about 70MB, then loads from your phone). The Claude app\'s voices are in the list as well.';}}
 else if(true){const oj=document.createElement('option');oj.value='__job';oj.textContent='Job (built-in voice)';sel.appendChild(oj);const vs=window.speechSynthesis?speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang)):[];vs.forEach(v=>{const o=document.createElement('option');o.value=v.name;o.textContent=v.name+' (device)';sel.appendChild(o);});sel.value=VOICE.mode==='device'&&VOICE.web?VOICE.web.name:'__job';note='Job has his own built-in voice (it downloads once, about 70MB, then loads from your phone). To talk to him by voice, tap the text box and use the 🎤 on your keyboard.';}
 else{$('#voiceRow').style.display='none';note='Voice isn\'t available in this view, so what people say shows in the small box at the side.';}
 $('#voiceNote').textContent=note;}
$('#vTest').addEventListener('click',()=>{audioInit();VOICE.on=true;const st=$('#vStat');const log=m=>{st.textContent=m;};
 if(VOICE.tts){log('Claude voice: speaking…');apvDirect("Hey. It's me, Job. Can you hear me?",VOICE.name).then(r=>log(r.ok?'Claude voice: finished ✓':r.why));return;}
 if(VOICE.mode!=='device'){if(JV.state==='ready'){log('Speaking…');jvSpeak("Hey. It's me, Job. Can you hear me?",null).then(ok=>log(ok?'Job\'s voice is ready ✓':'Voice had trouble with that line.'));}else{jvLoad().then(()=>{if(JV.state==='ready'){log('Speaking…');jvSpeak("Hey. It's me, Job. Can you hear me?",null).then(()=>log('Job\'s voice is ready ✓'));}});}return;}
 const ss=window.speechSynthesis;if(!ss){log('No speech engine in this view.');return;}
 try{ss.cancel();}catch(e){}const u=new SpeechSynthesisUtterance("Hey. It's me, Jobe. Can you hear me?");u.lang='en-US';if(VOICE.web)u.voice=VOICE.web;u.volume=1;let started=false;const t0=performance.now();
 u.onstart=()=>{started=true;log('Speaking… (voice: '+(u.voice?u.voice.name:'default')+')');};
 u.onend=()=>{const ms=Math.round(performance.now()-t0);log((started?'Finished ✓':'Ended without starting')+' after '+ms+'ms · voices '+ss.getVoices().length+' · audio '+(AU.ctx?AU.ctx.state:'none'));};
 u.onerror=e=>log('Speech error: '+(e.error||'unknown'));
 log('Sending to speech engine…');ss.speak(u);if(ss.paused)ss.resume();
 setTimeout(()=>{if(!started)log('Speech engine never started (speaking='+ss.speaking+', pending='+ss.pending+', paused='+ss.paused+')');},3500);});
$('#voiceSel').addEventListener('change',e=>{const v=e.target.value;
 if(APVN.includes(v)&&(VOICE.tts||VOICE.tts0)){apvPick('claude:'+v);apvDirect("Hey. This is how I sound now.",v).then(r=>{if(!r.ok)$('#vStat').textContent=r.why;});return;}
 if(v==='__job'){apvPick('builtin');VOICE.mode='builtin';if(JV.state!=='ready')jvLoad();}else{VOICE.mode='device';VOICE.web=speechSynthesis.getVoices().find(x=>x.name===v)||VOICE.web;}speakLine("Hey. This is how I sound now.");});
let unlockedWebVoice=false;
function unlockVoice(){const ss=window.speechSynthesis;if(!ss)return;try{if(!unlockedWebVoice){unlockedWebVoice=true;const u=new SpeechSynthesisUtterance('.');u.volume=.01;u.rate=2;ss.speak(u);}if(ss.paused)ss.resume();}catch(e){}}
/* ================= Job's built-in voice (Piper "Ryan", runs on-device in a worker) ================= */
const JV={state:'idle',worker:null,pct:0,seq:0,pending:new Map(),node:null,cur:[],meta:null,err:''};
const JVF={state:'idle',worker:null,seq:0,pending:new Map(),meta:null,key:null};
const JVM={state:'idle',worker:null,seq:0,pending:new Map(),meta:null,key:null};
function sayName(t){return String(t).replace(/\bJob\b/g,'Jobe');}
const JOB_VOICES=[['ryan','Ryan · warm American'],['alan','Alan · British']];let JOBV='ryan';try{JOBV=localStorage.getItem('job.jobVoice')||'ryan';if(!JOB_VOICES.some(v=>v[0]===JOBV))JOBV='ryan';}catch(e){}
const FEM_VOICES=[['hfc','Hannah · soft American'],['jenny','Jenny · British']];let FEMV='hfc';try{FEMV=localStorage.getItem('job.femVoice')||'hfc';if(!FEM_VOICES.some(v=>v[0]===FEMV))FEMV='hfc';}catch(e){}
const JV_WORKER=`
let ort_=null,meta=null,phonMod=null,phonData=null;const CH={};   // CH: the voices this engine holds ('' is the one it was started with)
const realFetch=self.fetch?self.fetch.bind(self):null;let ortWasm=null;
self.fetch=(u,o)=>{const s=String(u);if(ortWasm&&s.endsWith('.wasm'))return Promise.resolve(new Response(ortWasm,{headers:{'Content-Type':'application/wasm'}}));return realFetch(u,o);};
function f16(h){const s=(h&0x8000)?-1:1,e=(h>>10)&31,f=h&1023;if(e===0)return s*Math.pow(2,-14)*(f/1024);if(e===31)return f?NaN:s*Infinity;return s*Math.pow(2,e-15)*(1+f/1024);}
const F16T=new Float32Array(65536);for(let i=0;i<65536;i++)F16T[i]=f16(i);
// a big buffer that is finished with is given back at once where the browser can do that, instead of waiting to be collected
function drop(b){try{if(b&&b.byteLength&&b.transfer)b.transfer(0);}catch(e){}}
function halves(blob,m){return (m.skelLen&1)?new Uint16Array(blob.slice(m.skelLen,m.skelLen+m.f16Len)):new Uint16Array(blob,m.skelLen,m.f16Len>>1);}
function rebuild(blob,m){const skel=new Uint8Array(blob,0,m.skelLen),h=halves(blob,m),N=16384,f=new Float32Array(N),fb=new Uint8Array(f.buffer);
 const out=new Uint8Array(m.total);let sp=0,op=0,hp=0;for(const [at,n] of m.plan){out.set(skel.subarray(sp,at),op);op+=at-sp;sp=at;
  for(let i=0;i<n;i+=N){const k=Math.min(N,n-i);for(let j=0;j<k;j++)f[j]=F16T[h[hp+j]];out.set(k===N?fb:fb.subarray(0,k*4),op);op+=k*4;hp+=k;}}
 out.set(skel.subarray(sp),op);return out;}
/* The lighter way in: the weights travel beside a small model that only points at them, so the engine holds them once instead of three times over.
   The model file is walked field by field; anything unexpected and this gives back nothing, and the model is put together whole, as before. */
function vint(a,p){let v=0,s=1;for(;;){const b=a[p++];v+=(b&127)*s;if(b<128)return [v,p];s*=128;}}
function vput(o,v){while(v>127){o.push(v%128+128);v=Math.floor(v/128);}o.push(v);return o;}
function skip(a,p,wt){if(wt===0)return vint(a,p)[1];if(wt===1)return p+8;if(wt===5)return p+4;if(wt===2){const r=vint(a,p);return r[1]+r[0];}return -1;}
function lean(blob,m){const P=m.plan;if(!P||!P.length||(m.skelLen&1))return null;const a=new Uint8Array(blob,0,m.skelLen);let p=0,g0=-1,gc=0,gl=0,hole=0;for(const e of P)hole+=e[1]*4;
 while(p<a.length){const r=vint(a,p);if(r[0]===58){const l=vint(a,r[1]);g0=p;gl=l[0];gc=l[1];break;}p=skip(a,r[1],r[0]&7);if(p<0)return null;}
 if(g0<0)return null;const gEnd=gc+gl-hole;if(gEnd>a.length||gEnd<gc)return null;
 const out=[],str=s=>Array.from(s,c=>c.charCodeAt(0));let glen=0,from=gc,k=0,off=0;const put=u=>{if(u.length){out.push(u);glen+=u.length;}};
 p=gc;while(p<gEnd){const f0=p,r=vint(a,p),wt=r[0]&7;if(wt!==2){p=skip(a,r[1],wt);if(p<0)return null;continue;}
  const l=vint(a,r[1]),q=l[1],k0=k;let end=q+l[0];while(k<P.length&&P[k][0]<end){end-=P[k][1]*4;k++;}
  if(k===k0){p=end;continue;}if(r[0]!==42||k-k0!==1)return null;          // only plain weights are handed over this way
  const at=P[k0][0],n4=P[k0][1]*4;let s=q,h0=-1;
  while(s<end){const t=vint(a,s);if((t[0]&7)===2){const l2=vint(a,t[1]);if(l2[1]===at&&t[0]===74&&l2[0]===n4){h0=s;break;}s=l2[1]+l2[0];}else{s=skip(a,t[1],t[0]&7);if(s<0)return null;}}
  if(h0<0)return null;
  const ext=[];for(const kv of [['location','w'],['offset',String(off)],['length',String(n4)]]){const e=[10,kv[0].length].concat(str(kv[0]),[18,kv[1].length],str(kv[1]));ext.push(106,e.length);for(const x of e)ext.push(x);}ext.push(112,1);
  put(a.subarray(from,f0));put(Uint8Array.from(vput([42],(h0-q)+(end-at)+ext.length)));put(a.subarray(q,h0));put(a.subarray(at,end));put(Uint8Array.from(ext));from=end;off+=n4;p=end;}
 if(k!==P.length||p!==gEnd||off!==m.f16Len*2)return null;put(a.subarray(from,gEnd));
 const head=Uint8Array.from(vput([58],glen)),tail=a.subarray(gEnd),model=new Uint8Array(g0+head.length+glen+tail.length);let o=0;model.set(a.subarray(0,g0),o);o+=g0;model.set(head,o);o+=head.length;for(const u of out){model.set(u,o);o+=u.length;}model.set(tail,o);
 const h=halves(blob,m),w=new Float32Array(h.length);for(let i=0;i<h.length;i++)w[i]=F16T[h[i]];return {model,w};}
/* One phonemizer serves a run of sentences. A new one for every sentence took a fresh block of memory each time, and a phone is slow to give those back
   until it has none left to give. It loses a little memory with each sentence, so it is replaced after a couple of dozen, and at once if it fails. */
let phon=null,phonN=0,phonOut=null,phonQ=Promise.resolve();
function phonNew(){phonN=0;return createPiperPhonemize({print:d=>{if(phonOut)phonOut(d);},printErr:()=>{},
  instantiateWasm:(imports,cb)=>{WebAssembly.instantiate(phonMod,imports).then(i=>cb(i));return {};},getPreloadedPackage:()=>phonData.slice(0),noInitialRun:true});}
async function phonOnce(text,esp){if(!phon||phonN>=24)phon=phonNew();phonN++;let got=null;try{const m=await phon;phonOut=d=>{if(got===null)got=d;};
  m.callMain(['-l',esp||meta.espeak,'--input',JSON.stringify([{text}]),'--espeak_data','/espeak-ng-data']);
  for(let i=0;i<60&&got===null;i++)await new Promise(r=>setTimeout(r,50));if(got===null)throw new Error('no phonemes');return JSON.parse(got).phoneme_ids;}catch(e){phon=null;throw e;}finally{phonOut=null;}}
function phonemize(text,esp){const p=phonQ.then(()=>phonOnce(text,esp).catch(()=>phonOnce(text,esp)));phonQ=p.catch(()=>{});return p;}
/* puts one voice together inside the running engine */
async function open_(d,meta){const base={executionProviders:['wasm'],graphOptimizationLevel:'all'},slim=Object.assign({enableCpuMemArena:false,enableMemPattern:false},base),OP=Object.prototype;let how='',L=null,why='',sess=null;
   if(d.mf){try{L=lean(d.voice,meta);if(L){const key=d.mf;
      Object.defineProperty(OP,'mountExternalData',{configurable:true,writable:true,value:function(p,b){(this[key]||(this[key]=new Map())).set(p,b);}});
      Object.defineProperty(OP,'unmountExternalData',{configurable:true,writable:true,value:function(){try{delete this[key];}catch(e){}}});
      sess=await ort.InferenceSession.create(L.model,Object.assign({externalData:[{path:'w',data:new Uint8Array(L.w.buffer)}]},slim));how='lean';}}catch(e){sess=null;why=' (lean: '+String(e&&e.message||e).slice(0,90)+')';}
     finally{delete OP.mountExternalData;delete OP.unmountExternalData;if(L){drop(L.w.buffer);drop(L.model.buffer);L=null;}}}
   if(!sess){const model=rebuild(d.voice,meta);try{sess=await ort.InferenceSession.create(model,slim);how='whole';}catch(e){sess=await ort.InferenceSession.create(model,base);how='plain';}drop(model.buffer);}
   drop(d.voice);d.voice=null;const c={sess,meta};try{await run(c,await phonemize('Hi.',meta.espeak),1,.5,.6);}catch(e){try{await sess.release();}catch(_){}throw e;}return {c,how:how+why};}
/* One thing at a time, and the voice the engine was started with (his) goes first: a villager's line never holds up an answer of his that is already waiting. */
const Q=[];let busy=false;
/* everything that does not need the voice yet: the reader of words, and the engine itself (woken by a model that does nothing) */
let preErr=null;
async function pre(d){ortWasm=d.ortWasm;phonData=d.phonData;phonMod=await WebAssembly.compile(d.phonWasm);drop(d.phonWasm);d.phonWasm=null;
 ort.env.wasm.numThreads=1;ort.env.wasm.simd=true;ort.env.wasm.proxy=false;ort.env.wasm.wasmPaths='https://local.invalid/';
 if(d.type==='pre')try{const s=await ort.InferenceSession.create(new Uint8Array([8,7,18,0,58,55,10,16,10,1,97,18,1,98,34,8,73,100,101,110,116,105,116,121,18,1,116,90,15,10,1,97,18,10,10,8,8,1,18,4,10,2,8,1,98,15,10,1,98,18,10,10,8,8,1,18,4,10,2,8,1,66,4,10,0,16,13]),{executionProviders:['wasm'],enableCpuMemArena:false,enableMemPattern:false});await s.release();}catch(e){}}
async function pump(){if(busy)return;busy=true;while(Q.length){let i=Q.findIndex(d=>d.type==='speak'&&!d.ch);if(i<0)i=0;const d=Q.splice(i,1)[0];try{await one(d);}catch(e){}}busy=false;}
self.onmessage=ev=>{Q.push(ev.data);pump();};
async function one(d){
 if(d.type==='pre'){try{await pre(d);}catch(e){preErr=e;}return;}
 if(d.type==='init'){try{if(preErr)throw preErr;meta=d.meta;if(d.phonWasm)await pre(d);
   const o=await open_(d,meta);CH['']=o.c;drop(ortWasm);ortWasm=null;postMessage({type:'ready',how:o.how});}catch(e){postMessage({type:'error',msg:String(e&&e.message||e)});}return;}
 if(d.type==='add'){let ok=false,msg='',how='';try{const o=await open_(d,d.meta);CH[d.ch]=o.c;ok=true;how=o.how;}catch(e){msg=String(e&&e.message||e);}
   let sound=true;if(!ok){try{await run(CH[''],await phonemize('Hi.'),1,.5,.6);}catch(e){sound=false;}}   // if the second voice would not fit, make sure the first one still works
   postMessage({type:'added',ch:d.ch,ok,msg,how,sound});return;}
 if(d.type==='drop'){const c=CH[d.ch];if(c&&d.ch){delete CH[d.ch];try{await c.sess.release();}catch(e){}}return;}
 if(d.type==='speak'){const ch=d.ch||'',c=CH[ch],t0=performance.now();try{if(!c)throw new Error('that voice is gone');const m=c.meta,ids=await phonemize(d.text,m.espeak);const pcm=await run(c,ids,d.len||1,d.noise??m.inference.noise_scale,d.noiseW??m.inference.noise_w,d.sid);postMessage({type:'pcm',ch,id:d.id,pcm,ms:performance.now()-t0},[pcm.buffer]);}catch(e){postMessage({type:'pcm',ch,id:d.id,pcm:null,msg:String(e&&e.message||e)});}}}
async function run(c,ids,len,noise,noiseW,sid){const meta=c.meta,sess=c.sess,T=ort.Tensor;const feeds={input:new T('int64',BigInt64Array.from(ids.map(BigInt)),[1,ids.length]),input_lengths:new T('int64',BigInt64Array.from([BigInt(ids.length)]),[1]),scales:new T('float32',Float32Array.from([noise,len,noiseW]),[3])};
 if(meta&&meta.num_speakers>1)feeds.sid=new T('int64',BigInt64Array.from([BigInt(sid||0)]),[1]);const r=await sess.run(feeds);const k=Object.keys(r)[0];return new Float32Array(r[k].data);}
`;
const JV_DB='job-voice',JV_KEY='ryan-v1',JV_T={stall:30000,warm:90000};   // how long a download may bring nothing, and an engine may take to start, before it counts as failed
function jvIdb(mode,val,key){key=key||JV_KEY;return new Promise(res=>{setTimeout(()=>res(null),mode==='get'?20000:60000);   // a store that never answers counts as an empty one
 try{const rq=indexedDB.open(JV_DB,1);rq.onupgradeneeded=()=>rq.result.createObjectStore('b');rq.onerror=()=>res(null);
 rq.onsuccess=()=>{try{const db=rq.result;const tx=db.transaction('b',mode==='get'?'readonly':'readwrite');const st=tx.objectStore('b');
  if(mode==='get'){const g=st.get(key);g.onsuccess=()=>res(g.result||null);g.onerror=()=>res(null);}else{st.put(val,key);tx.oncomplete=()=>res(true);tx.onerror=()=>res(null);}}catch(e){res(null);}};}catch(e){res(null);}});}
/* The voice files are base64 inside JSON. They are decoded from their bytes as they arrive, a slice at a time and straight into place:
   no giant strings, no second copies, and frames keep flowing while it happens. A download that stops arriving ends as an error. */
const JV_B64=new Uint8Array(256).fill(255);{const A='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';for(let i=0;i<64;i++)JV_B64[A.charCodeAt(i)]=i;}
let jvPaths=p=>[p];   // where a voice file may be kept, in the order to try
function jvGuard(p,ac){let tm;return Promise.race([p,new Promise((_,rej)=>{tm=setTimeout(()=>{rej(new Error('the download stopped arriving'));try{ac&&ac.abort();}catch(e){}},JV_T.stall);})]).finally(()=>clearTimeout(tm));}
async function jvOpen(u,ahead){if(!ahead&&JV_AHEAD.has(u)){const q=JV_AHEAD.get(u);JV_AHEAD.delete(u);try{return await q;}catch(e){}}const ac=typeof AbortController==='function'?new AbortController():null;const r=await jvGuard(fetch(u,ac?{signal:ac.signal}:{}),ac);if(!r.ok)throw new Error('missing '+u);return [r,ac];}
async function jvRead(p,fn){let err;for(const u of jvPaths(p)){try{return await fn(u);}catch(e){err=e;}}throw err;}
function jvText(p){return jvRead(p,async u=>{const [r,ac]=await jvOpen(u);const t=await jvGuard(r.text(),ac);if(t.length<100||t.charCodeAt(0)===60)throw new Error('missing '+u);return t;});}
// one file decoded into dest from off on (gives back how many bytes it wrote), or into a buffer of its own when there is no dest (gives back that)
function jvBin(p,dest,off,prog){return jvRead(p,async u=>{const [r,ac]=await jvOpen(u);const T=JV_B64,rd=r.body&&r.body.getReader?r.body.getReader():null,own=!dest,list=[],CH=262144;
 let cur=dest,o=off||0,acc=0,nb=0,seen=0,t0=performance.now();
 const eat=async c=>{if(!seen&&c.length&&c[0]===60)throw new Error('missing '+u);seen+=c.length;
  for(let i=0;i<c.length;i+=CH){const e=Math.min(c.length,i+CH),o0=own?0:o;if(own){cur=new Uint8Array(((e-i)*3>>2)+3);o=0;}
   for(let j=i;j<e;j++){const v=T[c[j]];if(v===255)continue;acc=acc<<6|v;if(++nb===4){cur[o++]=acc>>16&255;cur[o++]=acc>>8&255;cur[o++]=acc&255;acc=0;nb=0;}}
   if(own)list.push(cur.subarray(0,o));if(prog)prog(o-o0);
   if(performance.now()-t0>12){await new Promise(r=>setTimeout(r,0));t0=performance.now();}}};
 if(rd){for(;;){const x=await jvGuard(rd.read(),ac);if(x.done)break;await eat(x.value);}}else await eat(new Uint8Array(await jvGuard(r.arrayBuffer(),ac)));
 if(seen<100)throw new Error('missing '+u);
 const tail=nb===2?[acc>>4&255]:nb===3?[acc>>10&255,acc>>2&255]:[];
 if(!own){for(const x of tail)cur[o++]=x;if(o>cur.length)throw new Error('the voice file is larger than it should be');return o-(off||0);}
 list.push(Uint8Array.from(tail));let n=0;for(const x of list)n+=x.length;const out=new Uint8Array(n);n=0;for(const x of list){out.set(x,n);n+=x.length;}return out;});}
// a voice the engine turns down as a broken file is thrown out of the device's store, so the next try fetches a clean copy instead of failing the same way for ever
function jvBad(why,key){if(!/protobuf|INVALID_|ERROR_CODE: (2|7|10)\b/i.test(why)||/alloc|memory/i.test(why))return false;try{jvIdb('put',0,key+'#meta');jvIdb('put',0,key);}catch(e){}return true;}
function jvStatus(m){JV.err=m;const st=document.getElementById('vStat');if(st&&JV.state!=='ready')st.textContent=m;}
/* The engine can be handed its weights beside the model instead of inside it, and then holds them once instead of three times over.
   This build keeps that door under a short private name and looks its loader up by an address it gets wrong, so both are read out of the engine's
   own code: the name is passed on, and a missed look-up is sent to the loader (there is only the one). Nothing found: the old way is used. */
function jvLean(src){try{src=String(src);const m=src.match(/(\w+)=\{(\d+):\(\w+,\w+,\w+,\w+\)=>\{if\(typeof \w+>"u"\|\|!\w+\.(\w+)\)return 1;[^}]{0,300}?return \w+\.set\(/);if(!m)return [src,''];
  let n=0;const out=src.replace(new RegExp('return '+m[1]+'\\[(\\w+)\\]\\(\\.\\.\\.','g'),(all,x)=>{n++;return 'return ('+m[1]+'['+x+']||'+m[1]+'['+m[2]+'])(...';});return n===1?[out,m[3]]:[src,''];}catch(e){return [String(src),''];}}
function jvWorker(L){const u=URL.createObjectURL(new Blob([L.phonJs+'\n;'+L.ortJs+'\n;'+JV_WORKER],{type:'text/javascript'}));const w=new Worker(u);w.__u=u;return w;}
// hands an engine its parts and waits for it to say it is ready. One that fails, or never answers, ends as an error.
function jvInit(w,msg,tl){return new Promise((res,rej)=>{const tm=setTimeout(()=>rej(new Error('the voice took too long to start')),JV_T.warm);
  w.onmessage=ev=>{const d=ev.data;if(d.type==='ready'){clearTimeout(tm);res(d.how||'');}else if(d.type==='error'){clearTimeout(tm);rej(new Error(d.msg));}};w.onerror=e=>{clearTimeout(tm);rej(new Error(e.message||'worker failed'));};
  try{w.postMessage(msg,tl||[]);}catch(e){clearTimeout(tm);rej(e);}}).finally(()=>{try{URL.revokeObjectURL(w.__u);}catch(e){}});}
/* the shared parts every extra voice needs. They are not kept in the page's memory when the device kept them: they are read back when a voice is started
   (pieces first, then a voice stored whole by an older version, then the network). Gives back the parts and which of them may be handed over for good. */
async function jvLibs(){const L=await jvLibsMake();if(L.ortWasm)return [L,[]];const g=k=>jvIdb('get',null,JV_KEY+'#'+k);let o=await g('ortWasm'),p=o&&await g('phonWasm'),d=p&&await g('phonData');
 if(!d){const b=await jvIdb('get');if(b&&b.ortWasm&&b.phonWasm&&b.phonData){o=b.ortWasm;p=b.phonWasm;d=b.phonData;}else{const a=await Promise.all([jvBin('tts/ortwasm.json'),jvBin('tts/phonwasm.json'),jvBin('tts/phondata.json')]);o=a[0].buffer;p=a[1].buffer;d=a[2].buffer;await jvKeep([['ortWasm',o],['phonWasm',p],['phonData',d]]);}}
 return [{phonJs:L.phonJs,ortJs:L.ortJs,mf:L.mf,ortWasm:o,phonWasm:p,phonData:d},[o,p,d]];}
// the engine's own code, for a voice that starts while Job's built-in voice is not in use (he speaks with the app's voice, or his failed to load)
function jvKeep(L){return Promise.race([Promise.all(L.map(x=>jvIdb('put',x[1],JV_KEY+'#'+x[0]))),new Promise(r=>setTimeout(r,20000))]);}
async function jvLibsMake(){if(JV.libs)return JV.libs;let o=await jvIdb('get',null,JV_KEY+'#ortJs'),p=o&&await jvIdb('get',null,JV_KEY+'#phonJs');
 if(!p){[o,p]=await Promise.all([jvText('tts/ortjs.json').then(t=>JSON.parse(t)),jvText('tts/phonjs.json').then(t=>JSON.parse(t))]);jvKeep([['ortJs',o],['phonJs',p]]);}
 if(JV.libs)return JV.libs;const ln=jvLean(o);return JV.libs={phonJs:p,ortJs:ln[0],mf:ln[1]};}
/* ---- a second voice in the same engine ----
   A voice of its own used to mean a whole engine of its own: the engine's code, the part that reads words, and the voice, all over again. A phone has little
   room for that. When Job's engine is running, another voice now moves in with him and only brings its own sound. What the rest of the game holds looks
   like an engine (postMessage, onmessage, terminate) but is a door into his. If it will not fit there, an engine of its own is tried once, as before. */
const JVW={n:0,s:0,ms:0};   // how much work speaking is for the phone: sentences, seconds of speech, seconds of work
function jvPcm(V){return ev=>{const d=ev.data;if(d.type==='pcm'){if(d.pcm&&d.ms>0){JVW.n++;JVW.s+=d.pcm.length/((V.meta&&V.meta.sample_rate)||22050);JVW.ms+=d.ms;}const p=V.pending.get(d.id);if(p){V.pending.delete(d.id);p(d.pcm);}}};}
function jvDoor(host,ch){const w={host,ch,onmessage:null,gone:false,postMessage(m,tl){if(!w.gone)host.postMessage(Object.assign({},m,{ch}),tl||[]);},terminate(){if(w.gone)return;w.gone=true;if(host.__doors)host.__doors.delete(ch);try{host.postMessage({type:'drop',ch});}catch(e){}}};
 (host.__doors||(host.__doors=new Map())).set(ch,w);return w;}
function jvHear(w,own){return ev=>{const d=ev.data,c=d&&d.ch;if(c){const q=w.__doors&&w.__doors.get(c);if(q&&q.onmessage)q.onmessage(ev);return;}own(ev);};}
// asks his engine to take a second voice in; ends as an error when it will not (his own voice stays as it was)
function jvAdd(w,msg,tl){return new Promise((res,rej)=>{const tm=setTimeout(()=>rej(new Error('the voice took too long to start')),JV_T.warm);
  w.onmessage=ev=>{const d=ev.data;if(d.type!=='added')return;clearTimeout(tm);if(d.ok)res(d.how||'');else{const e=new Error(d.msg||'it would not fit');e.hurt=d.sound===false;rej(e);}};try{w.postMessage(msg,tl);}catch(e){clearTimeout(tm);rej(e);}});}
// his engine is gone: whoever lived in it is out too, and comes back with it
function jvOut(host){try{for(const S2 of JV_SLOTS)if(S2.worker&&S2.worker.host===host){S2.worker.gone=true;S2.worker=null;S2.pending.forEach(p=>{try{p(null);}catch(e){}});S2.pending.clear();if(S2.state==='ready'){S2.state='idle';S2.key=null;}}}catch(e){}}
const JV_SLOTS=[JVF,JVM];
/* ---- his voice is there when you are ----
   It used to wait until the world had been put back and the app had answered two other questions, then read its pieces one after another, and only then start
   the engine. Now everything it needs is asked for the moment the page opens, side by side; the engine warms itself up while the voice is still arriving;
   and only on a phone where the last visit was cut short does the last step, the heavy one, still wait until the world is back. ---- */
const JV_LIB=['ortJs','phonJs','ortWasm','phonWasm','phonData'],JV_AHEAD=new Map();
let jvWorldBack=()=>{};const jvCalm=new Promise(r=>{jvWorldBack=r;});setTimeout(()=>jvWorldBack(),45000);
// the next piece is already asked for while this one is being taken in
function jvAhead(p){try{const u=jvPaths(p)[0];if(!JV_AHEAD.has(u)){const q=jvOpen(u,1);q.catch(()=>{});JV_AHEAD.set(u,q);}}catch(e){}}
const jvSlow=(q,ms)=>Promise.race([q,new Promise(r=>setTimeout(()=>r('slow'),ms||20000))]);
async function jvLoad(){if(JV.state!=='idle'&&JV.state!=='error')return JV.loading;JV.state='loading';JV.pct=0;JV.stage='open';JV.run=(JV.run||0)+1;const run=JV.run;
 const t0=performance.now(),tm=JV.tm={at:Math.round(t0)},mark=k=>{tm[k]=Math.round(performance.now()-t0);};
 JV.loading=(async()=>{let w=null;try{
  const P=JV_KEY+'#',G=k=>jvIdb('get',null,P+k);let got=0,all=52e6,down=false;
  const prog=n=>{got+=n;JV.pct=Math.min(99,Math.round(got/all*100));if(JV.stage==='download')jvStatus('Downloading Job\'s voice… '+JV.pct+'%');},dl=()=>{if(!down){down=true;JV.stage='download';jvStatus('Downloading Job\'s voice… 0%');}};
  const libsQ=Promise.all(JV_LIB.map(G)),voiceQ=Promise.all([G('meta'),G('voice')]);libsQ.catch(()=>{});voiceQ.catch(()=>{});
  let [V,L5]=await Promise.all([voiceQ,libsQ]),keptL=true,keptV=true;mark('store');
  let haveL=L5.every(Boolean),haveV=!!(V[0]&&V[1]);
  if(!haveL||!haveV){const b=await jvIdb('get');if(b&&b.voice&&b.meta&&b.ortWasm&&b.phonData&&b.ortJs){V=[b.meta,b.voice];L5=JV_LIB.map(k=>b[k]);haveL=haveV=true;}}   // (kept whole, by an older version)
  // the voice itself: from the device, or down the line piece by piece
  const voiceP=haveV?Promise.resolve(V):(async()=>{dl();const meta=JSON.parse(await jvText('tts/voice_meta.json'));all=meta.blobLen+(haveL?0:12.3e6);const voice=new Uint8Array(meta.blobLen);let off=0;
    for(let i=0;i<meta.parts;i++){if(i+1<meta.parts)jvAhead('tts/voice_'+(i+1)+'.json');off+=await jvBin('tts/voice_'+i+'.json',voice,off,prog);}
    if(off!==meta.blobLen)throw new Error('the voice file arrived incomplete');mark('down');
    // it is put away on the device before the engine takes it: the two then never need the memory at the same moment, and what the engine gets can be handed over instead of copied
    keptV=await jvSlow(jvIdb('put',voice.buffer,P+'voice'));if(keptV===true)keptV=await jvSlow(jvIdb('put',meta,P+'meta'));return [meta,voice.buffer];})();
  voiceP.catch(()=>{});V=null;
  // the engine: the same, and it starts as soon as it is here
  if(!haveL){dl();const [o,p,a,b,c]=await Promise.all([jvText('tts/ortjs.json').then(t=>JSON.parse(t)),jvText('tts/phonjs.json').then(t=>JSON.parse(t)),jvBin('tts/ortwasm.json',null,0,prog),jvBin('tts/phonwasm.json',null,0,prog),jvBin('tts/phondata.json',null,0,prog)]);
   L5=[o,p,a.buffer,b.buffer,c.buffer];const r=await jvSlow(Promise.all(JV_LIB.map((k,i)=>jvIdb('put',L5[i],P+k))));keptL=r==='slow'?'slow':r.every(x=>x===true);mark('libs');}
  const ln=jvLean(L5[0]),L={phonJs:L5[1],ortJs:ln[0],mf:ln[1]};if(keptL!==true)Object.assign(L,{ortWasm:L5[2],phonWasm:L5[3],phonData:L5[4]});JV.libs=L;   // only a device that would not keep them leaves the shared parts in the page
  w=jvWorker(L);let dead='';w.onerror=e=>{dead=e.message||'worker failed';};
  w.postMessage({type:'pre',ortWasm:L5[2],phonWasm:L5[3],phonData:L5[4]},keptL===true?[L5[2],L5[3],L5[4]]:[]);L5=null;
  let v=await voiceP;if(JV.run!==run)throw new Error('started again');
  JV.kept=keptL===true&&keptV===true?true:keptL==='slow'||keptV==='slow'?'slow':false;if(down){try{localStorage.setItem('job.voiceCached',JV.kept===true?'1':'0');}catch(e){}if(JV.kept!==true){try{softErr('voice cache','could not store the voice on this device');}catch(e){}}}
  JV.pct=99;JV.stage='warm';jvStatus('Warming up Job\'s voice…');mark('voice');let shy=false;try{shy=MOBILE&&!!VMEM.unclean;}catch(e){}if(shy)await jvCalm;mark('calm');if(dead)throw new Error(dead);
  JV.worker=w;JV.meta=v[0];const msg={type:'init',meta:v[0],mf:L.mf,voice:v[1]},tl=keptV==='slow'?[]:[v[1]];v=null;
  JV.how=await jvInit(w,msg,tl);
  w.onmessage=jvHear(w,jvPcm(JV));mark('ready');
  JV.state='ready';JV.pct=100;JV.stage='';JV.late=0;const st=document.getElementById('vStat');if(st)st.textContent='Job\'s voice is ready ✓';try{fillVoiceSel();}catch(e){}
  if(JOBV!=='ryan')setTimeout(()=>{try{jvLoadM();}catch(e){}},0);
 }catch(e){JV.why=String(e&&e.message||e);JV.fail=(JV.fail||0)+1;JV.state='error';JV_AHEAD.clear();try{w&&w.terminate();}catch(_){}JV.worker=null;if(w&&jvBad(JV.why,JV_KEY))JV.threw=(JV.threw||0)+1;
  if(/magic word|CompileError|does(n't| not) (parse|validate)/i.test(JV.why))try{jvIdb('put',0,JV_KEY+'#ortWasm');jvIdb('put',0,JV_KEY+'#meta');}catch(_){}
  jvStatus('Voice failed to load: '+JV.why);}})();return JV.loading;}
/* asked at the very start of a visit. Job has his own built-in voice wherever the game is opened (the app, Safari, the Home Screen), and it starts loading at once.
   One of the app's voices is his only if you chose it. The choice is kept on the device and with the saved life: some browsers forget what a page keeps as soon as they close. */
function jobPick(){let p='';try{p=localStorage.getItem('job.voicePick')||'';}catch(e){}if(!p)try{p=mem&&mem.voice||'';}catch(e){}return /^(builtin|claude:[a-z]+)$/.test(p)?p:'';}
function jobOwn(){return !/^claude:/.test(jobPick());}
function jvEarly(cl){
 const go=()=>{try{if(JV.state==='idle'&&VOICE.mode!=='device'&&VOICE.on)jvLoad();}catch(e){}};
 if(cl&&!VOICE.ask){try{VOICE.ask=Promise.resolve(cl.use('tts')).catch(()=>null);}catch(e){VOICE.ask=Promise.resolve(null);}}
 if(jobOwn()||!cl)go();else VOICE.ask.then(t=>{if(!t)go();});}
{const gs=$('#gfxSel');gs.value=GFX;gs.addEventListener('change',()=>{try{localStorage.setItem('job.gfx',gs.value);}catch(e){}toast('🖥️ Switching graphics…');try{saveNow();}catch(e){}setTimeout(()=>location.reload(),700);});{const ss=$('#styleSel');if(ss){ss.value=STYLE;ss.addEventListener('change',()=>setStyle(ss.value));}}{const ti=$('#tIcons');ti.classList.toggle('on',SET_ICONS);ti.addEventListener('click',()=>{SET_ICONS=!SET_ICONS;ti.classList.toggle('on',SET_ICONS);try{localStorage.setItem('job.icons',SET_ICONS?'1':'0');}catch(e){}});}{const tc=$('#tCool');if(tc){tc.classList.toggle('on',COOL.on);tc.addEventListener('click',()=>{COOL.on=!COOL.on;try{resize();}catch(e){}tc.classList.toggle('on',COOL.on);try{localStorage.setItem('job.cool',COOL.on?'1':'0');}catch(e){}toast(COOL.on?'❄️ Keeping cool: an even 30 frames a second':(MOBILE?'Smooth: up to 60 frames a second when the phone keeps up':'Full frame rate'));});}}const tf=$('#tFps');tf.classList.toggle('on',FPSM.on);tf.addEventListener('click',()=>{FPSM.on=!FPSM.on;tf.classList.toggle('on',FPSM.on);try{localStorage.setItem('job.fps',FPSM.on?'1':'0');}catch(e){}if(!FPSM.on&&FPSM.el){FPSM.el.remove();FPSM.el=null;}});}
{const ls=$('#landSel');ls.value=LAND;ls.addEventListener('change',()=>{if(LAND_SIZES[ls.value]<LAND_SIZES.gigantic&&landFar(true)>LAND_SIZES.vast-1.5){ls.value=LAND;toast('🌍 The village has spread too far for a smaller land.');return;}try{localStorage.setItem('job.land',ls.value);}catch(e){}toast('🌍 Reshaping the land…');try{saveNow();}catch(e){}setTimeout(()=>location.reload(),900);});}
{const sel=$('#jobSel');sel.innerHTML=JOB_VOICES.map(v=>`<option value="${v[0]}">${v[1]}</option>`).join('');sel.value=JOBV;
 sel.addEventListener('change',()=>{JOBV=sel.value;try{localStorage.setItem('job.jobVoice',JOBV);}catch(e){}$('#femStat').textContent='';});
 $('#jobTest').addEventListener('click',async()=>{audioInit();const st=$('#femStat');if(JV.state!=='ready'){st.textContent='Loading voices… try again in a moment.';jvLoad();return;}
  if(JOBV!=='ryan'&&(JVM.state!=='ready'||JVM.key!==JOBV)){st.textContent='Downloading his voice (one time)…';await jvLoadM();if(JVM.state!=='ready'){st.textContent='That voice failed to load.';return;}}st.textContent='';
  jvSpeak("You again. Alright, sky. What do you want from me today?",null);});}
{const sel=$('#femSel');sel.innerHTML=FEM_VOICES.map(v=>`<option value="${v[0]}">${v[1]}</option>`).join('');sel.value=FEMV;
 sel.addEventListener('change',()=>{FEMV=sel.value;try{localStorage.setItem('job.femVoice',FEMV);}catch(e){}$('#femStat').textContent='';});
 $('#femTest').addEventListener('click',async()=>{audioInit();const st=$('#femStat');if(JV.state!=='ready'){st.textContent='Loading voices… try again in a moment.';jvLoad();return;}
  if(JVF.state!=='ready'||JVF.key!==FEMV){st.textContent='Downloading her voice (one time)…';await jvLoadF();}
  if(JVF.state!=='ready'){st.textContent='Her voice failed to load.';return;}st.textContent='';
  jvSpeak("Hey there. I was hoping you'd come by tonight.",{fem:true,voice:FEMV,spec:{name:'Test',age_stage:'adult'}});});}
window.__JV={get fstate(){return JVF.state},loadF:()=>jvLoadF(),fsynth:t=>jvSynth(t,1,.667,.8,JVF),get state(){return JV.state},get err(){return JV.err},synth:(...a)=>jvSynth(...a),load:()=>jvLoad()};
function jvSynth(text,len,noise,noiseW,V,sid){V=V||JV;return new Promise(res=>{if(V.state!=="ready"){res(null);return;}const id=++V.seq;V.pending.set(id,pcm=>{V.late=0;res(pcm);});V.worker.postMessage({type:"speak",id,text:sayName(text),len,noise,noiseW,sid:sid||0});setTimeout(()=>{if(V.pending.has(id)){V.pending.delete(id);res(null);jvLate(V);}},20000);});}
// an engine that has stopped answering is put away, so it can be started afresh instead of staying silent for the rest of the visit
function jvLate(V){V.late=(V.late||0)+1;if(V.late<2||V.state!=='ready')return;V.late=0;const w0=V.worker;try{V.worker.terminate();}catch(e){}V.worker=null;if(V===JV)jvOut(w0);V.pending.forEach(p=>{try{p(null);}catch(e){}});V.pending.clear();
 if(V===JV){JV.why='the voice stopped answering';JV.fail=(JV.fail||0)+1;JV.state='error';jvStatus('Job\'s voice stopped answering.');}else{V.state='idle';V.key=null;}}
/* a real female voice (Piper "Lessac") for the women in Job's world; loaded only once a woman is around */
// generic loader for an extra voice slot (women's voice, or an alternative voice for Job)
// may another voice start now? Beside Job's own when that is up; by itself when his built-in voice is not the one speaking
JV.doors=0;function jvMayLoad(){return JV.state==='ready'||(!!VOICE.tts&&JV.state!=='loading');}
async function jvLoadSlot(S2,key,pre,label){if(S2.state==='ready'&&S2.key!==key){try{S2.worker.terminate();}catch(e){}S2.state='idle';S2.worker=null;}if(S2.state==='loading'&&S2.key===key)return S2.loading;if(S2.state==='ready'||!jvMayLoad())return;if(S2.state==='error'&&S2.key===key)return;S2.state='loading';S2.key=key;
 S2.loading=(async()=>{let w=null;try{let b=await jvIdb('get',null,pre+'-'+key),kept=true;
  if(!b||!b.voice||!b.meta){const meta=JSON.parse(await jvText('tts/'+pre+'_'+key+'_meta.json'));const voice=new Uint8Array(meta.blobLen);let off=0;
   for(let i=0;i<meta.parts;i++)off+=await jvBin('tts/'+pre+'_'+key+'_'+i+'.json',voice,off);if(off!==meta.blobLen)throw new Error('the voice file arrived incomplete');
   b={meta,voice:voice.buffer};kept=await Promise.race([jvIdb('put',b,pre+'-'+key),new Promise(r=>setTimeout(()=>r('slow'),20000))]);}
  if(S2.key!==key)return;S2.meta=b.meta;S2.shared=0;
  if(JV.state==='ready'&&JV.worker&&!JV.noShare)for(let i=0;i<60&&S2!==JVM&&(JV.pending.size||VOICE.speaking||RT<6||(AI.busy&&/greet|chat/.test(AI.kind||'')));i++)await new Promise(r=>setTimeout(r,300));   // it moves in while he has nothing to say: the engine does one thing at a time
  if(S2.key!==key)return;
  if(JV.state==='ready'&&JV.worker&&!JV.noShare){const host=JV.worker,L0=JV.libs||{};w=jvDoor(host,'v'+(++JV.doors));S2.worker=w;const v0=b.voice;
   try{await jvAdd(w,{type:'add',meta:b.meta,mf:L0.mf,voice:v0},kept==='slow'?[]:[v0]);S2.shared=1;}
   catch(e){const bad=jvBad(String(e&&e.message||e),pre+'-'+key);S2.shareErr=String(e&&e.message||e).slice(0,120);w.terminate();w=null;S2.worker=null;JV.noShare=1;
    if(e&&e.hurt&&JV.worker===host){try{host.terminate();}catch(_){}JV.worker=null;JV.state='error';JV.hurt=1;JV.why='a second voice did not fit beside his';jvOut(host);setTimeout(()=>{try{if(JV.state==='error')jvLoad();}catch(_){}},400);throw e;}
    if(bad)throw e;b=await jvIdb('get',null,pre+'-'+key);if(!b||!b.voice||!b.meta)throw e;}}
  if(!S2.shared){const [L,tl]=await jvLibs();if(S2.key!==key)return;w=jvWorker(L);S2.worker=w;
  const msg={type:'init',meta:b.meta,mf:L.mf,ortWasm:L.ortWasm,phonWasm:L.phonWasm,phonData:L.phonData,voice:b.voice};if(kept!=='slow')tl.push(b.voice);b=null;   // (a voice still being written to the device cannot be handed over; it is copied instead)
  await jvInit(w,msg,tl);}
  if(!S2.worker||w.gone)throw new Error('the engine it lived in was restarted');
  w.onmessage=jvPcm(S2);S2.err='';S2.state='ready';
 }catch(e){S2.err=String(e&&e.message||e);S2.state='error';try{w&&w.terminate();}catch(_){}S2.worker=null;if(w)jvBad(S2.err,pre+'-'+key);console.warn(label,e);}})();return S2.loading;}
function jvLoadF(){return jvLoadSlot(JVF,FEMV,'fv','female voice');}
function jvLoadM(){if(JOBV==='ryan')return;return jvLoadSlot(JVM,JOBV,'mv','job voice');}
function jvSplit(t){t=speakable(t);const out=[];t.replace(/\s+/g,' ').trim().split(/(?<=[.!?…])\s+/).forEach(s=>{if(!s)return;if(s.length>180){s.split(/(?<=[,;:—-])\s+/).forEach(x=>x&&out.push(x));}else out.push(s);});return out.length?out:[t];}
function jvStop(){JV.cur.forEach(s=>{try{s.stop();}catch(e){}});JV.cur=[];}
function jvStyle(obj){if(obj){const age=obj.spec&&obj.spec.age_stage;if(age==='baby'||age==='child')return {rate:1.28,len:1.2,gain:.95};if(age==='teen')return obj.fem?{rate:1.18,len:1.1}:{rate:1.06,len:1.04};return obj.fem?{rate:1.16,len:1.12}:{rate:.92,len:.96};}
 let e='',inten=2;try{const em=emotion();e=em.name;inten=em.i||2;}catch(_){}const k=inten>=3?1:inten===2?.7:.4;const L=a=>1+(a-1)*k;
 if(/grie|despair|heartbroken|crying/.test(e)||KS.gesture&&KS.gesture.v==='cry')return {len:L(1.18),noise:.72,gain:.88,trem:.05*k,tremHz:5};
 if(/sad|lonely|hurt/.test(e))return {len:L(1.1),noise:.62,gain:.92};
 if(/guilty|ashamed|regretful|betrayed/.test(e))return {len:L(1.1),noise:.6,gain:.85};
 if(/indifferent|numb|bored/.test(e))return {len:L(1.06),noise:.42,gain:.9};
 if(/hateful|contemptuous|disgusted|resentful|bitter|defiant/.test(e))return {len:L(.97),noise:.58,gain:1.08};
 if(/desire|longing|aroused|tender/.test(e))return {len:L(1.08),noise:.6,gain:.88};
 if(/anxious|overwhelmed|conflicted/.test(e))return {len:L(.93),noise:.74,gain:.92,trem:.03*k,tremHz:6};
 if(/sleepy|tired/.test(e)||KS.sleeping)return {len:L(1.12),noise:.55,gain:.85};
 if(/scared|afraid|panic|nervous/.test(e))return {len:L(.9),noise:.72,gain:.9};
 if(/angry|furious|annoyed|frustrated/.test(e))return {len:L(.93),noise:.68,gain:1.12};
 if(/excited|joyful|thrilled/.test(e))return {len:L(.9),noise:.7,gain:1.06};
 if(/happy|amused|playful|proud|loving|grateful|touched/.test(e))return {len:L(.96),noise:.67,gain:1.02};
 return {len:1};}

function jvFemChain(c){if(JVF.node)return JVF.node;const n=c.createGain();n.gain.value=1;const hp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=130;hp.Q.value=.7;const box=c.createBiquadFilter();box.type='peaking';box.frequency.value=320;box.Q.value=1;box.gain.value=-2.5;const pres=c.createBiquadFilter();pres.type='peaking';pres.frequency.value=2800;pres.Q.value=.9;pres.gain.value=1.5;const air=c.createBiquadFilter();air.type='highshelf';air.frequency.value=9000;air.gain.value=2;const comp=c.createDynamicsCompressor();comp.threshold.value=-22;comp.knee.value=12;comp.ratio.value=3;comp.attack.value=.004;comp.release.value=.18;const out=c.createGain();out.gain.value=1.2;n.connect(hp);hp.connect(box);box.connect(pres);pres.connect(air);air.connect(comp);comp.connect(out);out.connect(AU.master);JVF.node=n;return n;}
function jvChain(c){if(JV.node)return;JV.node=c.createGain();JV.node.gain.value=1.0;
 const hp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=75;hp.Q.value=.7;
 const warm=c.createBiquadFilter();warm.type='lowshelf';warm.frequency.value=220;warm.gain.value=2.5;
 const mud=c.createBiquadFilter();mud.type='peaking';mud.frequency.value=480;mud.Q.value=1;mud.gain.value=-1.5;
 const pres=c.createBiquadFilter();pres.type='peaking';pres.frequency.value=3200;pres.Q.value=.9;pres.gain.value=2;
 const air=c.createBiquadFilter();air.type='highshelf';air.frequency.value=8500;air.gain.value=-3;
 const comp=c.createDynamicsCompressor();comp.threshold.value=-22;comp.knee.value=12;comp.ratio.value=3;comp.attack.value=.004;comp.release.value=.18;
 const out=c.createGain();out.gain.value=1.25;
 JV.node.connect(hp);hp.connect(warm);warm.connect(mud);mud.connect(pres);pres.connect(air);air.connect(comp);comp.connect(out);out.connect(AU.master);
 if(!MOBILE){const sendG=c.createGain();sendG.gain.value=.025;out.connect(sendG);sendG.connect(AU.rev);}}   // (on a phone a voice stays as dry as it is)
async function jvSpeak(text,obj){const c=AU.ctx;if(!c)return false;const fem=!!(obj&&obj.fem);let V=fem?JVF:JV;if(obj&&!obj.narrator&&typeof voxPick==='function'){const pv=voxPick(obj,fem);if(pv===true)return true;V=pv;}else{if(fem&&(JVF.state==='idle'||(JVF.state==='ready'&&JVF.key!==FEMV)))jvLoadF();if(fem&&JVF.state!=='ready')return true;}if(!fem&&!obj&&JOBV!=='ryan'){if(JVM.state==='ready'&&JVM.key===JOBV)V=JVM;else jvLoadM();}let st=jvStyle(obj);let out=null;if(obj&&obj.narrator){st={rate:.86,len:1.12,noise:.5,gain:1.12};}if(fem){const age=obj.spec&&obj.spec.age_stage;if(age==='baby'||age==='child')st=Object.assign({},st,{rate:1.16,len:1.08});else if(age==='teen')st=Object.assign({},st,{rate:1.04,len:1.02});else{const h=(hashStr((obj.spec&&obj.spec.name)||'her')%1000)/1000;st=Object.assign({},st,{rate:1+h*.045,len:1,noise:.667,gain:(st.gain||1)});}out=jvFemChain(c);}try{if(typeof voxApply==='function'){const va=voxApply(obj,c,st,out,fem,V);st=va.st;out=va.out;}}catch(e){}const parts=jvSplit(text);
 jvChain(c);
 jvStop();JV.turn=(JV.turn||0)+1;const my=JV.turn;
 let t=c.currentTime+.03;let first=true;let any=false;
 const jobs=parts.map(p=>null);let next=jvSynth(parts[0],st.len||1,st.noise,st.nw||.9,V,st.sid);
 for(let i=0;i<parts.length;i++){const pcm=await next;if(i+1<parts.length)next=jvSynth(parts[i+1],st.len||1,st.noise,st.nw||.9,V,st.sid);if(JV.turn!==my)return any;if(!pcm||!pcm.length){const e41=Math.max(1.2,parts[i].length/15);t=Math.max(t,c.currentTime+.02);try{vcPart(parts[i],t,e41,obj);}catch(e){}t+=e41;continue;}
  let pk=0;for(let j=0;j<pcm.length;j++){const a=Math.abs(pcm[j]);if(a>pk)pk=a;}const g=Math.min(2,.8/Math.max(pk,1e-3));
  const buf=c.createBuffer(1,pcm.length,V.meta.sample_rate);const ch=buf.getChannelData(0);for(let j=0;j<pcm.length;j++)ch[j]=pcm[j]*g;
  const s=c.createBufferSource();s.buffer=buf;s.playbackRate.value=st.rate||1;const gn=c.createGain();gn.gain.value=st.gain||1;s.connect(gn);gn.connect(out||JV.node);if(st.trem){const lfo=c.createOscillator();lfo.frequency.value=st.tremHz||5;const lg=c.createGain();lg.gain.value=(st.gain||1)*st.trem;lfo.connect(lg);lg.connect(gn.gain);lfo.start(t);lfo.stop(t+buf.duration/(st.rate||1)+.1);}
  t=Math.max(t,c.currentTime+.02);s.start(t);JV.cur.push(s);const dur=buf.duration/(st.rate||1);
  if(first){first=false;VOICE.speaking=true;duck(true);}
  if(!obj)KS.speakingUntil=Math.max(KS.speakingUntil||0,T+(t-c.currentTime)+dur);try{if(typeof spkMark==='function')spkMark(obj,t,dur);}catch(e){}try{vcPart(parts[i],t,dur,obj);}catch(e){}
  t+=dur+.12;any=true;}
 const wait=Math.max(0,(t-c.currentTime)*1000);await new Promise(r=>setTimeout(r,wait));return any;}

function webSpeak(text,altVoice,obj,done){text=speakable(text);const ss=window.speechSynthesis;if(!ss){done();return;}
 const go=()=>{try{const u=new SpeechSynthesisUtterance(sayName(text));u.lang='en-US';if(VOICE.web&&!altVoice)u.voice=VOICE.web;else if(altVoice){const vs=ss.getVoices().filter(v=>/^en/i.test(v.lang));const fv=vs.find(v=>/samantha|victoria|karen|moira|tessa|zira|female/i.test(v.name));const mv=vs.find(v=>v!==VOICE.web);u.voice=(obj&&obj.fem?fv:mv)||null;u.pitch=obj&&obj.fem?1.15:.92;}
  u.rate=1.02;if(!altVoice)u.pitch=1.06;u.volume=1;u.onstart=()=>{VOICE.speaking=true;duck(true);};u.onend=done;u.onerror=done;ss.speak(u);if(ss.paused)ss.resume();setTimeout(done,12000+text.length*90);}catch(e){done();}};
 try{if(ss.speaking||ss.pending){ss.cancel();setTimeout(go,120);}else go();}catch(e){done();}}
function speakLine(text,altVoice,obj){return new Promise(res=>{if(!VOICE.on||!text){res();return;}
 let fin=false;const done=()=>{if(fin)return;fin=true;VOICE.speaking=false;duck(false);res();};
 if(!VOICE.tts&&VOICE.mode!=='device'&&JV.state==='ready'){jvSpeak(text,altVoice?obj||{}:null).then(ok=>{if(ok)done();else{fin=false;webSpeak(text,altVoice,obj,done);}}).catch(()=>webSpeak(text,altVoice,obj,done));return;}
 text=speakable(text);if(!text){res();return;}
 if(VOICE.tts){const opts={voice:altVoice||VOICE.name,language:'en'};
  VOICE.tts.speak(sayName(text),opts).then(done).catch(e=>{VOICE.ttsFails=(VOICE.ttsFails||0)+1;if(VOICE.ttsFails>=1){VOICE.tts=null;try{pickWebVoice();fillVoiceSel();}catch(_){}}fin=false;webSpeak(text,altVoice,obj,done);});return;}
 webSpeak(text,altVoice,obj,done);});}
function initDictation(){const d=VOICE.dict;let base='';
 d.onPartial(({text})=>{if(text)$('#msg').value=(base+' '+text).trim();});
 d.onFinal(({text})=>{base=(base+text).trim();$('#msg').value=base;});
 d.onState(({state,reason})=>{$('#mic').classList.toggle('on',state!=='idle');if(state==='idle'&&reason==='not_granted'){$('#mic').style.display='none';}});
 $('#mic').addEventListener('click',()=>{userAct();if(!d.active()){base='';$('#msg').value='';if(VOICE.tts)VOICE.tts.stop().catch(()=>{});d.start().catch(e=>{if(e&&e.code==='not_granted')$('#mic').style.display='none';});}else{d.stop().then(()=>{const v=$('#msg').value.trim();$('#msg').value='';if(v)sendMsg(v);}).catch(()=>{});}});}


