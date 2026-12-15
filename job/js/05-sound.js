/* ================= audio (all generated) ================= */
const AU={ctx:null,on:true,music:true,voice:true,started:false};
function audioInit0(){if(AU.ctx){if(AU.ctx.state==='suspended')AU.ctx.resume();return;}const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;let c;try{c=new AC();}catch(e){return;}AU.ctx=c;
 AU.master=c.createGain();AU.master.gain.value=.85;AU.master.connect(c.destination);
 AU.rev=c.createConvolver();AU.rev.buffer=impulse(c,3,2.4);const rg=c.createGain();rg.gain.value=.3;AU.rev.connect(rg);rg.connect(AU.master);
 AU.mus=c.createGain();AU.mus.gain.value=AU.music?.2:0;AU.mus.connect(AU.master);const mr=c.createGain();mr.gain.value=.8;AU.mus.connect(mr);mr.connect(AU.rev);
 AU.amb=c.createGain();AU.amb.gain.value=.55;AU.amb.connect(AU.master);
 AU.fx=c.createGain();AU.fx.gain.value=AU.on?.8:0;AU.fx.connect(AU.master);const fr=c.createGain();fr.gain.value=.2;AU.fx.connect(fr);fr.connect(AU.rev);
 AU.noise=noiseBuf(c,2);startAmbience();startMusic();AU.started=true;}
function impulse(c,sec,decay){const n=c.sampleRate*sec;const b=c.createBuffer(2,n,c.sampleRate);for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,decay);}return b;}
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
  case 'splash':nz(.6,2500,400,'lowpass',.5,.5,.01);for(let i=0;i<5;i++)tone(Rn(600,1400),'sine',t+Rn(.05,.4),.003,.05,.1);break;
  case 'step':nz(.12,Rn(1500,2600),500,'bandpass',1.2,.06*(W.snow>.5?1.5:1),.005);break;
  case 'clap':nz(.08,2500,1200,'bandpass',1,.5,.001);break;
  case 'engine':tone(70,'sawtooth',t,.05,.04*v,.5);break;
  case 'ui':tone(880,'sine',t,.003,.05,.08);break;
 }}
function setMusic(on){AU.music=on;if(AU.mus)AU.mus.gain.setTargetAtTime(on?.2:0,AU.ctx.currentTime,.3);}
function duck(on){if(AU.mus&&AU.music)AU.mus.gain.setTargetAtTime(on?.07:.2,AU.ctx.currentTime,.25);}

/* ================= voice ================= */
const VOICE={tts:null,dict:null,web:null,on:true,name:'buttery',speaking:false};
function pickWebVoice(){if(!window.speechSynthesis)return;const vs=speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang));if(!vs.length)return;
 const pref=['Evan','Nathan','Aaron','Arthur','Daniel','Alex','Tom','Reed','Oliver','Rishi','Gordon','Fred'];
 let best=null,bs=-1;for(const v of vs){let s=0;if(/premium|enhanced|neural|natural/i.test(v.name))s+=6;if(pref.some(p=>v.name.includes(p)))s+=3;if(/en-US/i.test(v.lang))s+=1;if(/female|samantha|victoria|karen|moira|tessa|fiona|zira/i.test(v.name))s-=4;if(s>bs){bs=s;best=v;}}VOICE.web=best;fillVoiceSel();}
async function initVoice(cl){
 if(cl){try{VOICE.tts=await withTO(cl.use('tts'),8000);}catch(e){VOICE.tts=null;}try{VOICE.dict=await withTO(cl.use('dictation'),8000);}catch(e){VOICE.dict=null;}}
 if(VOICE.tts){VOICE.tts.onState(({state})=>{VOICE.speaking=state!=='idle';duck(VOICE.speaking);});}
 else if(window.speechSynthesis){pickWebVoice();speechSynthesis.onvoiceschanged=pickWebVoice;}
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
setInterval(()=>{const h=document.getElementById('sndHint');if(!h)return;const bad=typeof running!=='undefined'&&running&&(AU.on||AU.music)&&(!AU.ctx||AU.ctx.state!=='running');h.style.display=bad?'flex':'none';},1200);

function fillVoiceSel(){const sel=$('#voiceSel');sel.innerHTML='';let note='';
 if(VOICE.tts){['buttery','rounded','airy','glassy'].forEach(v=>{const o=document.createElement('option');o.value=v;o.textContent=v[0].toUpperCase()+v.slice(1);sel.appendChild(o);});sel.value=VOICE.name;note='Job speaks with a Claude voice.';}
 else if(true){const oj=document.createElement('option');oj.value='__job';oj.textContent='Job (built-in voice)';sel.appendChild(oj);const vs=window.speechSynthesis?speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang)):[];vs.forEach(v=>{const o=document.createElement('option');o.value=v.name;o.textContent=v.name+' (device)';sel.appendChild(o);});sel.value=VOICE.mode==='device'&&VOICE.web?VOICE.web.name:'__job';note='Job has his own built-in voice (it downloads once, about 70MB, then loads from your phone). To talk to him by voice, tap the text box and use the 🎤 on your keyboard.';}
 else{$('#voiceRow').style.display='none';note='Voice isn\'t available in this view, so Job\'s words show as subtitles.';}
 $('#voiceNote').textContent=note;}
$('#vTest').addEventListener('click',()=>{audioInit();VOICE.on=true;const st=$('#vStat');const log=m=>{st.textContent=m;};
 if(VOICE.tts){log('Claude voice: speaking…');VOICE.tts.speak("Hey. It's me, Job. Can you hear me?",{voice:VOICE.name,language:'en'}).then(()=>log('Claude voice: finished ✓')).catch(e=>log('Claude voice error: '+((e&&(e.code||e.message))||e)));return;}
 if(VOICE.mode!=='device'){if(JV.state==='ready'){log('Speaking…');jvSpeak("Hey. It's me, Job. Can you hear me?",null).then(ok=>log(ok?'Job\'s voice is ready ✓':'Voice had trouble with that line.'));}else{jvLoad().then(()=>{if(JV.state==='ready'){log('Speaking…');jvSpeak("Hey. It's me, Job. Can you hear me?",null).then(()=>log('Job\'s voice is ready ✓'));}});}return;}
 const ss=window.speechSynthesis;if(!ss){log('No speech engine in this view.');return;}
 try{ss.cancel();}catch(e){}const u=new SpeechSynthesisUtterance("Hey. It's me, Jobe. Can you hear me?");u.lang='en-US';if(VOICE.web)u.voice=VOICE.web;u.volume=1;let started=false;const t0=performance.now();
 u.onstart=()=>{started=true;log('Speaking… (voice: '+(u.voice?u.voice.name:'default')+')');};
 u.onend=()=>{const ms=Math.round(performance.now()-t0);log((started?'Finished ✓':'Ended without starting')+' after '+ms+'ms · voices '+ss.getVoices().length+' · audio '+(AU.ctx?AU.ctx.state:'none'));};
 u.onerror=e=>log('Speech error: '+(e.error||'unknown'));
 log('Sending to speech engine…');ss.speak(u);if(ss.paused)ss.resume();
 setTimeout(()=>{if(!started)log('Speech engine never started (speaking='+ss.speaking+', pending='+ss.pending+', paused='+ss.paused+')');},3500);});
$('#voiceSel').addEventListener('change',e=>{if(VOICE.tts)VOICE.name=e.target.value;else if(e.target.value==='__job'){VOICE.mode='builtin';if(JV.state!=='ready')jvLoad();}else{VOICE.mode='device';VOICE.web=speechSynthesis.getVoices().find(v=>v.name===e.target.value)||VOICE.web;}speakLine("Hey. This is how I sound now.");});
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
let ort_=null,sess=null,meta=null,phonMod=null,phonData=null;
const realFetch=self.fetch?self.fetch.bind(self):null;let ortWasm=null;
self.fetch=(u,o)=>{const s=String(u);if(ortWasm&&s.endsWith('.wasm'))return Promise.resolve(new Response(ortWasm.slice(0),{headers:{'Content-Type':'application/wasm'}}));return realFetch(u,o);};
function f16(h){const s=(h&0x8000)?-1:1,e=(h>>10)&31,f=h&1023;if(e===0)return s*Math.pow(2,-14)*(f/1024);if(e===31)return f?NaN:s*Infinity;return s*Math.pow(2,e-15)*(1+f/1024);}
const F16T=new Float32Array(65536);for(let i=0;i<65536;i++)F16T[i]=f16(i);
function rebuild(blob,m){const skel=new Uint8Array(blob,0,m.skelLen);const h=new Uint16Array(blob.slice(m.skelLen,m.skelLen+m.f16Len));
 const out=new Uint8Array(m.total);let sp=0,op=0,hp=0;for(const [at,n] of m.plan){out.set(skel.subarray(sp,at),op);op+=at-sp;sp=at;const f=new Float32Array(n);for(let i=0;i<n;i++)f[i]=F16T[h[hp+i]];hp+=n;out.set(new Uint8Array(f.buffer),op);op+=n*4;}
 out.set(skel.subarray(sp),op);return out;}
function phonemize(text){return new Promise((res,rej)=>{let done=false;
 createPiperPhonemize({print:d=>{if(done)return;done=true;try{res(JSON.parse(d).phoneme_ids);}catch(e){rej(e);}},printErr:()=>{},
  instantiateWasm:(imports,cb)=>{WebAssembly.instantiate(phonMod,imports).then(i=>cb(i));return {};},
  getPreloadedPackage:()=>phonData.slice(0),noInitialRun:true}).then(m=>{m.callMain(['-l',meta.espeak,'--input',JSON.stringify([{text}]),'--espeak_data','/espeak-ng-data']);if(!done)setTimeout(()=>{if(!done)rej(new Error('no phonemes'));},3000);}).catch(rej);});}
self.onmessage=async ev=>{const d=ev.data;
 if(d.type==='init'){try{meta=d.meta;ortWasm=d.ortWasm;phonData=d.phonData;phonMod=await WebAssembly.compile(d.phonWasm);
   const model=rebuild(d.voice,meta);ort.env.wasm.numThreads=1;ort.env.wasm.simd=true;ort.env.wasm.proxy=false;ort.env.wasm.wasmPaths='https://local.invalid/';
   sess=await ort.InferenceSession.create(model,{executionProviders:['wasm'],graphOptimizationLevel:'all'});
   const w=await phonemize('Hi.');await run(w,1,.5,.6);postMessage({type:'ready'});}catch(e){postMessage({type:'error',msg:String(e&&e.message||e)});}return;}
 if(d.type==='speak'){try{const ids=await phonemize(d.text);const pcm=await run(ids,d.len||1,d.noise??meta.inference.noise_scale,d.noiseW??meta.inference.noise_w,d.sid);postMessage({type:'pcm',id:d.id,pcm},[pcm.buffer]);}catch(e){postMessage({type:'pcm',id:d.id,pcm:null,msg:String(e&&e.message||e)});}}};
async function run(ids,len,noise,noiseW,sid){const T=ort.Tensor;const feeds={input:new T('int64',BigInt64Array.from(ids.map(BigInt)),[1,ids.length]),input_lengths:new T('int64',BigInt64Array.from([BigInt(ids.length)]),[1]),scales:new T('float32',Float32Array.from([noise,len,noiseW]),[3])};
 if(meta&&meta.num_speakers>1)feeds.sid=new T('int64',BigInt64Array.from([BigInt(sid||0)]),[1]);const r=await sess.run(feeds);const k=Object.keys(r)[0];return new Float32Array(r[k].data);}
`;
const JV_DB='job-voice',JV_KEY='ryan-v1';
function jvIdb(mode,val,key){key=key||JV_KEY;return new Promise(res=>{try{const rq=indexedDB.open(JV_DB,1);rq.onupgradeneeded=()=>rq.result.createObjectStore('b');rq.onerror=()=>res(null);
 rq.onsuccess=()=>{try{const db=rq.result;const tx=db.transaction('b',mode==='get'?'readonly':'readwrite');const st=tx.objectStore('b');
  if(mode==='get'){const g=st.get(key);g.onsuccess=()=>res(g.result||null);g.onerror=()=>res(null);}else{st.put(val,key);tx.oncomplete=()=>res(true);tx.onerror=()=>res(null);}}catch(e){res(null);}};}catch(e){res(null);}});}
async function jvB64(t){const b=t.charCodeAt(0)===34?t.slice(1,-1):t;
 try{const r=await fetch('data:application/octet-stream;base64,'+b);if(r.ok)return new Uint8Array(await r.arrayBuffer());}catch(e){}
 // fallback: decode in slices and let frames through between them, so loading voices never freezes the game
 const CH=1<<20;const out=new Uint8Array(Math.floor(b.length*3/4));let o=0;for(let i=0;i<b.length;i+=CH*4){const s=atob(b.slice(i,i+CH*4));for(let j=0;j<s.length;j++)out[o++]=s.charCodeAt(j);await new Promise(r=>setTimeout(r,0));}return o===out.length?out:out.slice(0,o);}
async function jvText(p){const r=await fetch(p);if(!r.ok)throw new Error('missing '+p);return r.text();}
function jvStatus(m){JV.err=m;const st=document.getElementById('vStat');if(st&&JV.state!=='ready')st.textContent=m;}
async function jvLoad(){if(JV.state!=='idle'&&JV.state!=='error')return JV.loading;JV.state='loading';
 JV.loading=(async()=>{try{
  let b=await jvIdb('get');
  if(!b||!b.voice||!b.meta){jvStatus('Downloading Job\'s voice… 0%');
   const meta=JSON.parse(await jvText('tts/voice_meta.json'));const n=meta.parts+5;let got=0;const tick=()=>{got++;JV.pct=Math.round(got/n*100);jvStatus('Downloading Job\'s voice… '+JV.pct+'%');};
   const [ortJs,phonJs,ortW,phW,phD]=await Promise.all([jvText('tts/ortjs.json').then(t=>(tick(),JSON.parse(t))),jvText('tts/phonjs.json').then(t=>(tick(),JSON.parse(t))),jvText('tts/ortwasm.json').then(t=>(tick(),jvB64(t))),jvText('tts/phonwasm.json').then(t=>(tick(),jvB64(t))),jvText('tts/phondata.json').then(t=>(tick(),jvB64(t)))]);
   const voice=new Uint8Array(meta.blobLen);let off=0;
   for(let i=0;i<meta.parts;i++){const u=await jvB64(await jvText('tts/voice_'+i+'.json'));voice.set(u,off);off+=u.length;tick();}
   b={meta,ortJs,phonJs,ortWasm:ortW.buffer,phonWasm:phW.buffer,phonData:phD.buffer,voice:voice.buffer};
   jvIdb('put',b);}
  jvStatus('Warming up Job\'s voice…');
  setTimeout(()=>{try{jvLoadM();}catch(e){}},1500);
  JV.libs={phonJs:b.phonJs,ortJs:b.ortJs,ortWasm:b.ortWasm,phonWasm:b.phonWasm,phonData:b.phonData};
  const src=b.phonJs+'\n;'+b.ortJs+'\n;'+JV_WORKER;const w=new Worker(URL.createObjectURL(new Blob([src],{type:'text/javascript'})));JV.worker=w;JV.meta=b.meta;
  await new Promise((res,rej)=>{w.onmessage=ev=>{const d=ev.data;if(d.type==='ready')res();else if(d.type==='error')rej(new Error(d.msg));};w.onerror=e=>rej(new Error(e.message||'worker failed'));
   w.postMessage({type:'init',meta:b.meta,ortWasm:b.ortWasm.slice(0),phonWasm:b.phonWasm.slice(0),phonData:b.phonData.slice(0),voice:b.voice.slice(0)});});
  w.onmessage=ev=>{const d=ev.data;if(d.type==='pcm'){const p=JV.pending.get(d.id);if(p){JV.pending.delete(d.id);p(d.pcm);}}};
  JV.state='ready';const st=document.getElementById('vStat');if(st)st.textContent='Job\'s voice is ready ✓';try{fillVoiceSel();}catch(e){}
 }catch(e){JV.state='error';jvStatus('Voice failed to load: '+(e&&e.message||e));}})();return JV.loading;}
{const gs=$('#gfxSel');gs.value=GFX;gs.addEventListener('change',()=>{try{localStorage.setItem('job.gfx',gs.value);}catch(e){}toast('🖥️ Switching graphics…');try{saveNow();}catch(e){}setTimeout(()=>location.reload(),700);});{const ss=$('#styleSel');if(ss){ss.value=STYLE;ss.addEventListener('change',()=>setStyle(ss.value));}}{const ti=$('#tIcons');ti.classList.toggle('on',SET_ICONS);ti.addEventListener('click',()=>{SET_ICONS=!SET_ICONS;ti.classList.toggle('on',SET_ICONS);try{localStorage.setItem('job.icons',SET_ICONS?'1':'0');}catch(e){}});}{const tc=$('#tCool');if(tc){tc.classList.toggle('on',COOL.on);tc.addEventListener('click',()=>{COOL.on=!COOL.on;tc.classList.toggle('on',COOL.on);try{localStorage.setItem('job.cool',COOL.on?'1':'0');}catch(e){}toast(COOL.on?'❄️ Keeping cool: an even 30 frames a second':(MOBILE?'Smooth: up to 60 frames a second when the phone keeps up':'Full frame rate'));});}}const tf=$('#tFps');tf.classList.toggle('on',FPSM.on);tf.addEventListener('click',()=>{FPSM.on=!FPSM.on;tf.classList.toggle('on',FPSM.on);try{localStorage.setItem('job.fps',FPSM.on?'1':'0');}catch(e){}if(!FPSM.on&&FPSM.el){FPSM.el.remove();FPSM.el=null;}});}
{const ls=$('#landSel');ls.value=LAND;ls.addEventListener('change',()=>{try{localStorage.setItem('job.land',ls.value);}catch(e){}toast('🌍 Reshaping the land…');try{saveNow();}catch(e){}setTimeout(()=>location.reload(),900);});}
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
function jvSynth(text,len,noise,noiseW,V,sid){V=V||JV;return new Promise(res=>{if(V.state!=="ready"){res(null);return;}const id=++V.seq;V.pending.set(id,res);V.worker.postMessage({type:"speak",id,text:sayName(text),len,noise,noiseW,sid:sid||0});setTimeout(()=>{if(V.pending.has(id)){V.pending.delete(id);res(null);}},20000);});}
/* a real female voice (Piper "Lessac") for the women in Job's world; loaded only once a woman is around */
// generic loader for an extra voice slot (women's voice, or an alternative voice for Job)
async function jvLoadSlot(S2,key,pre,label){if(S2.state==='ready'&&S2.key!==key){try{S2.worker.terminate();}catch(e){}S2.state='idle';S2.worker=null;}if(S2.state==='loading'&&S2.key===key)return S2.loading;if(S2.state==='ready'||JV.state!=='ready'||!JV.libs)return;if(S2.state==='error'&&S2.key===key)return;S2.state='loading';S2.key=key;
 S2.loading=(async()=>{try{let b=await jvIdb('get',null,pre+'-'+key);
  if(!b||!b.voice||!b.meta){const meta=JSON.parse(await jvText('tts/'+pre+'_'+key+'_meta.json'));const voice=new Uint8Array(meta.blobLen);let off=0;
   for(let i=0;i<meta.parts;i++){const u=await jvB64(await jvText('tts/'+pre+'_'+key+'_'+i+'.json'));voice.set(u,off);off+=u.length;}b={meta,voice:voice.buffer};jvIdb('put',b,pre+'-'+key);}
  if(S2.key!==key)return;const L=JV.libs;const w=new Worker(URL.createObjectURL(new Blob([L.phonJs+'\n;'+L.ortJs+'\n;'+JV_WORKER],{type:'text/javascript'})));S2.worker=w;S2.meta=b.meta;
  await new Promise((res,rej)=>{w.onmessage=ev=>{const d=ev.data;if(d.type==='ready')res();else if(d.type==='error')rej(new Error(d.msg));};w.onerror=e=>rej(new Error(e.message||'worker failed'));
   w.postMessage({type:'init',meta:b.meta,ortWasm:L.ortWasm.slice(0),phonWasm:L.phonWasm.slice(0),phonData:L.phonData.slice(0),voice:b.voice.slice(0)});});
  w.onmessage=ev=>{const d=ev.data;if(d.type==='pcm'){const p=S2.pending.get(d.id);if(p){S2.pending.delete(d.id);p(d.pcm);}}};S2.state='ready';
 }catch(e){S2.state='error';console.warn(label,e);}})();return S2.loading;}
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
 const sendG=c.createGain();sendG.gain.value=.025;out.connect(sendG);sendG.connect(AU.rev);}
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


