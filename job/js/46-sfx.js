/* ================= 46: the sounds of the village =================
   What is really going on near where you are looking can be heard: the saw, the anvil, coins on a counter, plates, pages, keys, the belt of the factory, a door,
   the crowd at a match. And what the hour and the season bring: an owl, a gust of winter wind, ice settling on the pond, the fire, the sea.
   Every sound is worked out once, in plain numbers, the first time it is wanted, and then only played back: one small source each.
   Rules: nothing while anybody is speaking; never more than a few at once; no two of a kind close together; nothing at all when sound effects are off,
   when the game is out of sight, or from far up. It all goes through the game's own channel for effects, so the switch in the settings rules it. ================= */
const SFX_R=24000,SFX_MAX=5,SF_VOL=1.3;
const SF={t:0,sT:0,bus:null,ctx:null,q:false,hush:0,on:[],bed:{},buf:new Map(),mk:new Set(),w:undefined,wT:0,kit:null,bad:0,last:{},tok:2,tT:0,z:0,R:9,live:false,sm:0,lab:new Map(),owl:0,gust:0,ice:0,n:{},V:new THREE.Vector3(),P:[]};

/* ---------- making a sound out of numbers ----------
   All of it stands inside one function that needs nothing else from the game, so that a helper beside the game can do the sums and no picture has to wait for them. */
function sfKit(){
const TAU=Math.PI*2,SFX_R=24000;let sfSd=1;const sfRnd=()=>{sfSd=(sfSd*1664525+1013904223)>>>0;return sfSd/4294967296;},sfBt=(a,b)=>a+(b-a)*sfRnd();
const sfNew=s=>new Float32Array(Math.ceil(s*SFX_R));
/* a struck note: it starts at once and dies away in dec seconds. In a loop (w) whatever runs over the end carries on at the beginning */
function sfPing(d,t,f,a,dec,f1,w){const i0=Math.floor(t*SFX_R),n=Math.floor(dec*SFX_R),N=d.length;let p=0;for(let i=0;i<n;i++){let j=i0+i;if(j>=N){if(!w)break;j%=N;}const u=i/n;p+=TAU*(f1?f*Math.pow(f1/f,u):f)/SFX_R;d[j]+=Math.sin(p)*a*Math.min(1,i/36)*Math.exp(-6*u)*(1-u);}}
/* a filter that stays in tune at any setting; m: 0 low, 1 band, 2 high. fn(i): the sound going in; g(u): how loud; f0 slides to f1 */
function sfFilt(d,i0,n,f0,f1,q,m,fn,g,w){let a=0,b=0,A1=0,A2=0,k=1/q,G=0;const N=d.length;for(let i=0;i<n;i++){const u=i/n;if(!(i&63)){G=Math.tan(Math.PI*Math.min(.45,(f0+(f1-f0)*u)/SFX_R));A1=1/(1+G*(G+k));A2=G*A1;}
  const x=fn(i,u),v3=x-b,v1=A1*a+A2*v3,v2=b+A2*a+G*A2*v3;a=2*v1-a;b=2*v2-b;let j=i0+i;if(j>=N){if(!w)break;j%=N;}d[j]+=(m===0?v2:m===1?v1*k:x-k*v1-v2)*g(u,i);}}
const sfNz=()=>sfRnd()*2-1;
/* a breath of noise: comes up in the first part (at) and goes away again */
function sfHiss(d,t,len,a,f0,f1,q,m,at,w){at=at||.05;sfFilt(d,Math.floor(t*SFX_R),Math.floor(len*SFX_R),f0,f1||f0,q,m,sfNz,u=>a*(u<at?u/at:Math.pow(1-(u-at)/(1-at),2)),w);}
function sfPeak(d){let p=0;for(let i=0;i<d.length;i++){const v=Math.abs(d[i]);if(v>p)p=v;}if(p>0)for(let i=0;i<d.length;i++)d[i]*=.9/p;for(let i=0,n=Math.min(48,d.length);i<n;i++)d[d.length-1-i]*=i/n;return d;}
/* a loop: made a little too long, and the end is laid over the beginning so that no seam is heard */
function sfRing(s,fn){const N=Math.ceil(s*SFX_R),F=Math.floor(.35*SFX_R),x=new Float32Array(N+F);fn(x,N+F);const d=x.slice(0,N);for(let i=0;i<F;i++){const w=i/F;d[i]=x[i]*Math.sqrt(w)+x[N+i]*Math.sqrt(1-w);}return d;}
function sfLevel(d){let p=0;for(let i=0;i<d.length;i++){const v=Math.abs(d[i]);if(v>p)p=v;}if(p>0)for(let i=0;i<d.length;i++)d[i]*=.9/p;return d;}
/* many throats at once, without a word in it. n voices, lo..hi their pitch; on: how much of the time each one sounds */
function sfVoices(x,n,lo,hi,on,sy,rise){const N=x.length;for(let v=0;v<n;v++){const f=sfBt(lo,hi);let p=sfRnd(),i=Math.floor(sfRnd()*(on<1?.3:.18)*SFX_R);while(i<N){const L=Math.floor(sfBt(sy[0],sy[1])*SFX_R),up=on>=1||sfRnd()<on,ff=f*sfBt(.92,1.12),a=sfBt(.6,1);
   for(let k=0;k<L&&i<N;k++,i++){if(!up)continue;const u=k/L;p+=ff*(1+(rise||0)*Math.sin(u*3))/SFX_R;p-=Math.floor(p);x[i]+=(p*2-1)*a*Math.sin(Math.PI*Math.min(1,Math.min(u*5,(1-u)*4)/2));}}}}
/* a cough: two short bursts from the chest, the second one weaker, with a little voice in them. f: how deep the voice, m: how small the throat */
function sfCough(f,m,v){const d=sfNew(.78),one=(t,l,a)=>{const i0=Math.floor(t*SFX_R),n=Math.floor(l*SFX_R);let p=0;const env=u=>Math.min(1,u*22)*Math.pow(1-u,1.9);for(const [q0,q1,q,g] of [[760,520,1.6,1],[1500,1150,2.2,.6],[2700,2200,1.6,.22]])sfFilt(d,i0,n,q0*m,q1*m,q,1,sfNz,u=>a*g*env(u));sfFilt(d,i0,n,640*m,430*m,2.4,1,(i,u)=>{p+=f*(1.1-.4*u)/SFX_R;return (p%1)<.3?1:-.42;},u=>a*.55*env(u));sfHiss(d,t,.018,a*.7,900*m,500*m,.8,0);};one(.01,.2,1);one(.3+v*.03,.17+v*.02,.7);if(v===2)one(.56,.13,.4);return d;}
const SF_MAKE={
 anvil(v){const d=sfNew(.7),f=[1240,1180,1300][v];for(const [m,a,t] of [[1,.5,.6],[1.007,.3,.5],[2.26,.32,.4],[3.61,.16,.25],[4.9,.08,.14]])sfPing(d,0,f*m,a,t);sfPing(d,0,300,.25,.09);sfHiss(d,0,.02,.35,3200,2000,1,1);return d;},
 saw(v){const d=sfNew(1);for(let s=0;s<2;s++){const t=s*.46+.02,up=s?1:0;let p=0;sfFilt(d,Math.floor(t*SFX_R),Math.floor((up?.36:.42)*SFX_R),up?1900:1300,up?1500:2100,1.3,1,(i,u)=>{p+=(62+(v-1)*7)*(1-.3*u)/SFX_R;return sfNz()*(.35+.65*Math.pow(1-(p%1),2));},u=>(up?.7:1)*Math.sin(Math.PI*Math.pow(u,.7)));}return d;},
 crate(v){const d=sfNew(.4);sfPing(d,0,[205,228,188][v],.8,.13,140);sfPing(d,.002,[470,520,430][v],.6,.07);sfPing(d,0,1020,.18,.03);sfHiss(d,0,.06,.9,1400,600,.8,1);sfPing(d,.13+v*.02,260,.35,.07,200);sfHiss(d,.13+v*.02,.04,.25,700,350,.8,0);return d;},
 coin(v){const d=sfNew(.7);let t=0;for(let i=0;i<3+v;i++){const f=sfBt(3600,4500);for(const [m,a] of [[1,.4],[1.47,.3],[2.05,.14]])sfPing(d,t,f*m,a*sfBt(.6,1),sfBt(.09,.2));sfHiss(d,t,.008,.2,4500,4000,1,1);t+=sfBt(.07,.17);}return d;},
 till(){const d=sfNew(1);sfPing(d,0,180,.5,.08);sfHiss(d,0,.05,.4,1400,700,1,1);for(const [f,a,t] of [[2093,.45,.7],[4190,.16,.35],[5650,.07,.2]])sfPing(d,.09,f,a,t);for(let i=0;i<3;i++)sfPing(d,.34+i*.09,sfBt(3700,4600),.2,.1);return d;},
 plate(v){const d=sfNew(.5),f=[1720,1560,1900][v];for(const [t,g] of [[0,1],[.12+v*.03,.55]])for(const [m,a,k] of [[1,.4,.13],[1.72,.32,.1],[2.66,.18,.07]])sfPing(d,t,f*m*(t?1.05:1),a*g,k);sfHiss(d,0,.012,.25,3500,2500,1,1);return d;},
 cup(v){const d=sfNew(.45),f=[2350,2600,2150][v];for(const [m,a,k] of [[1,.45,.28],[2.32,.2,.16],[3.9,.07,.08]])sfPing(d,0,f*m,a,k);sfPing(d,.07,310,.22,.05,240);return d;},
 page(v){const d=sfNew(.42);let p=0;sfFilt(d,0,Math.floor((.26+v*.05)*SFX_R),2300,4600,.7,1,i=>{if(i%90===0)p=sfBt(.35,1);return sfNz()*p;},u=>Math.pow(Math.sin(Math.PI*u),1.4));sfHiss(d,.27+v*.04,.05,.35,1500,800,.8,1,.2);return d;},
 type(v){const d=sfNew(1.3);let t=.01;while(t<1.15){const a=sfBt(.5,1);sfHiss(d,t,.014,a,2100,1500,.9,1);sfPing(d,t,sfBt(250,330),a*.4,.022);sfHiss(d,t+.055,.009,a*.35,3000,2600,1,1);t+=sfRnd()<.2?sfBt(.2,.34):sfBt(.085,.15);}return d;},
 weight(v){const d=sfNew(.6),f=[430,390,470][v];for(const [m,a,k] of [[1,.35,.24],[2.31,.28,.18],[3.7,.14,.1]])sfPing(d,0,f*m,a*1.5,k);sfPing(d,.02,150,.6,.14,96);sfHiss(d,.02,.07,.6,800,350,.7,1);return d;},
 sweep(v){const d=sfNew(1);for(let s=0;s<2;s++)sfHiss(d,s*.5,.4+v*.03,s?.8:1,2700,1700,.55,1,.35);return d;},
 door(v){const d=sfNew(.75);if(v){let p=0;sfFilt(d,0,Math.floor(.4*SFX_R),700,1000,3,1,(i,u)=>{p+=(58+46*u+9*Math.sin(u*21))/SFX_R;return (p%1)<.12?1:-.13;},u=>.4*Math.sin(Math.PI*u));}const t=v?.42:.02;sfPing(d,t,196,.8,.14,140);sfPing(d,t,415,.45,.07);sfHiss(d,t,.05,.8,1200,500,.8,1);sfPing(d,t+.05,1500,.14,.03);sfHiss(d,t+.05,.012,.22,2400,2000,1,1);return d;},
 snip(v){const d=sfNew(.6);for(let i=0;i<2+v;i++){const t=i*.19;sfHiss(d,t,.05,.6,3600,5200,1.6,1,.6);sfPing(d,t+.045,sfBt(3300,3700),.25,.05);}return d;},
 stamp(){const d=sfNew(.45);sfPing(d,0,150,1,.12,95);sfHiss(d,0,.04,.6,1000,500,.8,0);sfPing(d,.24,210,.25,.05);sfHiss(d,.24,.03,.2,1300,900,.8,1);return d;},
 sizzle(){const d=sfNew(1.5);let p=.5;sfFilt(d,0,Math.floor(1.45*SFX_R),3600,3100,.6,1,i=>{if(i%260===0)p+=(sfBt(.25,1)-p)*.6;return sfNz()*p*(sfRnd()<.004?3:1);},u=>Math.min(1,u*7)*Math.pow(1-u,1.2));return d;},
 skate(v){const d=sfNew(.7);let p=0;sfFilt(d,0,Math.floor((.55+v*.06)*SFX_R),2300,3500,1.1,1,i=>{if(i%130===0)p=sfBt(.55,1);return sfNz()*p;},u=>Math.pow(Math.sin(Math.PI*Math.pow(u,.6)),1.6));return d;},
 owl(v){const d=sfNew(v?2.1:3);const hoo=(t,l,f,a)=>{let p=0,q=0;const n=Math.floor(l*SFX_R),i0=Math.floor(t*SFX_R);for(let i=0;i<n&&i0+i<d.length;i++){const u=i/n,e=Math.pow(Math.sin(Math.PI*Math.pow(u,.75)),1.3);p+=TAU*f*(1+.03*Math.sin(Math.PI*u)-.05*u)/SFX_R;q+=(sfNz()-q)*.08;d[i0+i]+=(Math.sin(p)+.13*Math.sin(p*2)+.05*Math.sin(p*3)+q*.25)*e*a;}};
  if(v){hoo(0,.34,335,.7);hoo(.55,.7,350,1);hoo(1.42,.55,330,.6);}else{hoo(0,.75,340,1);hoo(1.5,.2,322,.5);hoo(1.76,.2,328,.6);hoo(2.02,.85,342,.95);}return d;},
 gust(v){const d=sfNew(6),k=sfBt(0,6);sfFilt(d,0,d.length,240,330,1.5,1,sfNz,u=>Math.pow(Math.sin(Math.PI*u),1.7)*(.8+.2*Math.sin(u*17+k)));sfFilt(d,0,d.length,520+v*60,760,3.5,1,sfNz,u=>.55*Math.pow(Math.sin(Math.PI*Math.min(1,u*1.05)),3)*(.75+.25*Math.sin(u*23+k)));return d;},
 ice(v){const d=sfNew(1.5);for(const [t,f,g,a] of v?[[0,900,190,.9],[.16,700,160,.4],[.5,620,150,.18]]:[[0,1300,240,.8],[.09,1000,210,.45],[.21,820,180,.25]])sfPing(d,t,f,a,.6,g);sfHiss(d,0,.03,.25,2600,1200,1,1);return d;},
 cheer(v){const d=sfNew(2.9),x=sfNew(2.8);sfVoices(x,15,165,390,1,[1.3,2.4],.07);const e=u=>Math.min(1,u*9)*Math.pow(1-u,1.1),in_=i=>x[i]*.16+sfNz()*.3;for(const [f,q,a] of [[780+v*40,1.1,1],[1250,1.4,.75],[2600,1.3,.28]])sfFilt(d,0,x.length,f,f*.92,q,1,in_,u=>a*e(u));for(let i=0;i<120;i++){const t=.45+2.3*Math.sqrt(sfRnd())*sfRnd();sfHiss(d,t,.018,sfBt(.12,.4)*(1-t/3.2),sfBt(1100,1900),900,1.1,1);}return d;},
 chime(){const d=sfNew(1.4);for(const [t,f,a] of [[0,1047,.5],[.12,1319,.45],[.24,1568,.5]]){sfPing(d,t,f,a,1);sfPing(d,t,f*2.76,a*.16,.35);}return d;},
 cough(v){return sfCough([118,104,132][v],[1,.92,1.08][v],v);},coughf(v){return sfCough([215,245,196][v],[1.22,1.35,1.16][v],v);},
 // the ones that go round
 fire(){const d=sfRing(4,(x,n)=>sfFilt(x,0,n,300,300,.7,1,sfNz,(u,i)=>.5+.2*Math.sin(i/SFX_R*TAU*.75)));for(let i=0;i<46;i++){const a=Math.pow(sfRnd(),3);sfHiss(d,sfRnd()*4,.004+a*.018,.2+a*.7,sfBt(900,3800),sfBt(700,1500),1.4,1,.05,1);}return d;},
 water(){const d=sfRing(5,(x,n)=>sfFilt(x,0,n,520,520,.8,0,sfNz,(u,i)=>.16+.09*Math.sin(i/SFX_R*TAU*.4)+.06*Math.sin(i/SFX_R*TAU*.2)));for(let i=0;i<14;i++){const f=sfBt(380,900);sfPing(d,sfRnd()*5,f,sfBt(.05,.2),sfBt(.05,.1),f*1.7,1);}return d;},
 sea(){return sfRing(11,(x,n)=>{const e=(i,k)=>{const s=i/SFX_R,a=(s%5.5)/5.5,b=Math.floor(s/5.5)%2?.72:1;return b*(a<.3?Math.pow(a/.3,2):Math.pow(1-(a-.3)/.7,k));};sfFilt(x,0,n,420,420,.7,0,sfNz,(u,i)=>.25+e(i,1.6));sfFilt(x,0,n,2300,2300,.6,1,sfNz,(u,i)=>.55*Math.pow(e(i,2.4),1.4));});},
 belt(){const d=sfRing(2,(x,n)=>sfFilt(x,0,n,210,210,1,0,sfNz,(u,i)=>.4+.12*Math.sin(i/SFX_R*TAU*2)));for(let i=0;i<4;i++){sfPing(d,i*.5,i%2?310:260,.42,.07,190,1);sfHiss(d,i*.5,.03,.32,1500,800,1,1,.05,1);sfPing(d,i*.5+.23,560,.1,.05,480,1);}return d;},
 hum(){const d=sfNew(1);for(let i=0;i<d.length;i++){const t=i/SFX_R*TAU;d[i]=Math.sin(t*100)*.4+Math.sin(t*200)*.5+Math.sin(t*300)*.3+Math.sin(t*400)*.2+Math.sin(t*600)*.06;}return d;},
 film(){const d=sfNew(1);for(let i=0;i<18;i++)sfHiss(d,i/18,.018,i%2?.8:1,1700,1200,1.2,1,.1,1);for(let i=0;i<d.length;i++)d[i]+=Math.sin(i/SFX_R*TAU*120)*.12;return d;},
 crowd(){return sfRing(5,(x,n)=>{const v=new Float32Array(n);sfVoices(v,13,95,235,.72,[.09,.27],.1);for(const [f,q,a] of [[480,1,1],[1050,1.4,.5]])sfFilt(x,0,n,f,f,q,1,i=>v[i]*.3+sfNz()*.05,()=>a);});}};
const SF_LOOP=/^(fire|water|sea|belt|hum|film|crowd)$/;
return {kinds:Object.keys(SF_MAKE),rate:SFX_R,made(k,v){let h=7;for(const c of 'sf'+k+(v||0))h=(h*31+c.charCodeAt(0))>>>0;sfSd=h||1;const d=SF_MAKE[k](v||0);return SF_LOOP.test(k)?sfLevel(d):sfPeak(d);}};}
/* kind: [how many ways it can sound, how loud, at least so long between two of them] */
const SF_K={anvil:[3,.065,.5],saw:[3,.05,2.2],crate:[3,.1,2],coin:[3,.035,3],till:[1,.05,9],plate:[3,.05,1.8],cup:[3,.045,2.6],page:[3,.05,2.4],type:[3,.05,2.6],weight:[3,.075,2.2],sweep:[3,.045,2],door:[2,.085,4],snip:[3,.035,2.8],stamp:[1,.08,3],sizzle:[1,.035,3],skate:[3,.05,1.4],
 owl:[2,.05,20],gust:[3,.085,8],ice:[2,.05,25],cheer:[2,.15,2.5],chime:[1,.06,1.5],cough:[3,.055,7],coughf:[3,.05,7]};
const SF_BED={fire:.085,water:.05,sea:.075,belt:.055,hum:.014,film:.03,crowd:.055};
const sfKey=(k,v)=>k+(v||0);
/* made when first wanted, by a helper beside the game (or, where there can be none, here, one at a time); until it is ready that one sound is simply not heard */
function sfBuf(k,v){const key=sfKey(k,v),b=SF.buf.get(key);if(b)return b;if(!SF.mk.has(key)&&SF.mk.size<6){SF.mk.add(key);const w=sfHelper();if(w)w.postMessage([k,v||0,key]);else setTimeout(()=>{try{SF.kit=SF.kit||sfKit();sfGot(key,SF.kit.made(k,v));}catch(e){sfMiss(key,e);}},40*SF.mk.size);}return null;}
function sfGot(key,d){SF.mk.delete(key);try{if(!AU.ctx)return;const b=AU.ctx.createBuffer(1,d.length,SFX_R);b.getChannelData(0).set(d);SF.buf.set(key,b);}catch(e){sfMiss(key,e);}}
function sfMiss(key,e){SF.mk.delete(key);SF.bad++;softErr('sound '+key,e);}
function sfHelper(){if(SF.w===undefined){SF.w=null;try{const u=URL.createObjectURL(new Blob(['const K=('+sfKit+')();onmessage=e=>{const [k,v,key]=e.data;try{const d=K.made(k,v);postMessage([key,d],[d.buffer]);}catch(x){postMessage([key,null,String(x)]);}};'],{type:'text/javascript'})),w=new window.Worker(u);
  w.onmessage=e=>{const [key,d,x]=e.data;if(d)sfGot(key,d);else sfMiss(key,x);};w.onerror=ev=>{try{ev.preventDefault();}catch(e){}try{w.terminate();}catch(e){}SF.w=null;SF.mk.clear();};SF.w=w;setTimeout(()=>URL.revokeObjectURL(u),20000);}catch(e){SF.w=null;}}
 SF.wT=RT+25;return SF.w;}

/* ---------- playing it ---------- */
function sfOk(){return twSnd()&&running&&!startOpen&&!UW.on&&!DRM.on&&!CAVE.on&&!((SPACE.alt||0)>12)&&!(SF.bad>4);}
function sfBus(){const c=AU.ctx;if(SF.ctx!==c){SF.ctx=c;SF.buf.clear();SF.bed={};SF.on.length=0;SF.bus=c.createGain();SF.bus.gain.value=SF_VOL*(SF.q?.08:1);SF.bus.connect(AU.fx);}return SF.bus;}
/* how much of a sound is left at the middle of what you are looking at, and from how high up you are looking */
function sfNear(x,z,more){const d=Math.hypot(x-controls.target.x,z-controls.target.z),R=SF.R+(more||0);return d>=R?0:Math.pow(1-d/R,1.4)*SF.z;}
function sfPan(x,z){const v=SF.V.set(x,1,z).applyMatrix4(camera.matrixWorldInverse);return clamp(v.x/Math.max(3,-v.z)*.8,-.6,.6);}
/* one sound. vol 0..1 on top of how loud that kind is; false when it had to stay silent */
function sfEmit(k,vol,pan,wait){const K0=SF_K[k];if(!K0||SF.q||vol<.03)return false;const c=AU.ctx,t=c.currentTime,L=SF.on;for(let i=L.length-1;i>=0;i--)if(L[i].end<t)L.splice(i,1);if(L.length>=SFX_MAX||RT-(SF.last[k]==null?-99:SF.last[k])<K0[2])return false;
 let v=Math.floor(Math.random()*K0[0]),b=sfBuf(k,v);for(let i=1;!b&&i<K0[0];i++)b=SF.buf.get(sfKey(k,(v+i)%K0[0]))||null;if(!b)return false;   // that one is not ready yet: another of its kind will do
 const bus=sfBus(),s=c.createBufferSource(),g=c.createGain(),rt=k==='cheer'||k==='gust'?1:Rn(.94,1.06),at=t+.01+(wait||0);s.buffer=b;s.playbackRate.value=rt;g.gain.value=K0[1]*Math.min(1,vol);s.connect(g);
 let e=g;if(pan&&Math.abs(pan)>.05&&c.createStereoPanner){e=c.createStereoPanner();e.pan.value=pan;g.connect(e);}e.connect(bus);const me={s,end:at+b.duration/rt+.05};s.onended=()=>{me.end=0;try{s.disconnect();g.disconnect();if(e!==g)e.disconnect();}catch(x){}};s.start(at);L.push(me);SF.last[k]=RT;SF.live=true;SF.n[k]=(SF.n[k]||0)+1;return true;}
function sfPlay(k,x,z,vol,wait,more){const v=sfNear(x,z,more)*(vol==null?1:vol);return v>=.03&&sfEmit(k,v,sfPan(x,z),wait);}
/* the ones that last: at most three at a time, and gone when nothing feeds them */
function sfBeds(W1){const c=AU.ctx,t=c.currentTime,on=Object.keys(W1).filter(k=>W1[k]>.03).sort((a,b)=>W1[b]*SF_BED[b]-W1[a]*SF_BED[a]).slice(0,3);
 for(const k of on){let b=SF.bed[k];if(!b){const bf=sfBuf(k,0);if(!bf)continue;const s=c.createBufferSource(),g=c.createGain();s.buffer=bf;s.loop=true;g.gain.value=0;s.connect(g);g.connect(sfBus());s.start(0,Math.random()*bf.duration);b=SF.bed[k]={s,g,w:0};SF.live=true;}
  b.off=0;const w=SF_BED[k]*Math.min(1,W1[k]);if(Math.abs(w-b.w)>.0008){b.w=w;b.g.gain.setTargetAtTime(w,t,.5);}}
 for(const k in SF.bed){if(on.includes(k))continue;const b=SF.bed[k];if(!b.off){b.off=RT+2.4;b.w=0;b.g.gain.setTargetAtTime(0,t,.5);}else if(RT>b.off)sfBedOff(k);}}
function sfBedOff(k){const b=SF.bed[k];delete SF.bed[k];if(b)try{b.s.stop();b.s.disconnect();b.g.disconnect();}catch(e){}}
function sfStop(){for(const k in SF.bed)sfBedOff(k);for(const q of SF.on)try{q.s.stop();}catch(e){}SF.on.length=0;SF.live=false;}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&SF.live)sfStop();});

/* ---------- what does it sound like, what they are doing? ---------- */
/* read off the words that say what somebody is at; the first line that fits. [words, sound, seconds between two, how loud] */
const SF_WORK=[[/hammer|anvil|notices|television|telephone|going |waiting|listening|sleep|weighing a small green|bread|seesaw|pouring the water|spreading|threading|already/,null],
 [/sausage|grill|cooking|frying|stirring the stew|sizzl/,'sizzle',[4,9],1],[/\bsaw|whittl|a frame|fitting handles/,'saw',[4,9],1],[/stamp/,'stamp',[4,9],1],[/rolling barrels|barrels into/,'crate',[5,11],.9],
 [/coin|drawer|takings|receipt|their change|counting the money|savings|minding the bank/,'coin',[5,11],1],[/selling|buying|minding the (stall|shop)|shopping|keeping the shop|sums at the counter|price tags|wrapping up/,'till',[14,30],1],
 [/plate|spoon|washing up|clearing a table|eating at|breakfast|supper|laying the table/,'plate',[4,10],1],[/mug|bottle|barrels?\b|polishing a glass|the glasses|drink|pouring|wiping down the bar|wiping the bar|wiping the counter|wiping down the counter/,'cup',[6,13],1],
 [/program|computer|laptop|putting the numbers|minding the screens|writing up the numbers|census|little world|little ones|little hill/,'type',[4,9],.9],
 [/sweep|raking|broom/,'sweep',[3,6],1],[/lifting|iron at the gym|weights|lifts|heavy ball|working at the gym/,'weight',[4,8],1],[/cutting cloth|sewing|shearing|trousers|letting out/,'snip',[5,10],1],
 [/crate|sack|barrel|stacking|the shelves|top shelf|storing|the stores/,'crate',[5,11],.9],[/\bread|book|page|paper|filing|ledger|mail\b|letter|sermon|script|writing|menu|studying|ordering the files|judgment/,'page',[6,13],1]];
const SF_WHY={dine:['plate',[4,10],1],train:['weight',[4,8],1],study:['page',[7,14],1],read:['page',[7,14],1],books:['page',[8,16],.8],save:['coin',[6,12],1],buy:['till',[14,30],1],shop:['till',[14,30],1]};
function sfKind(l){if(l.act==='skate')return ['skate',[1.6,3.2],1];if(l.act==='bgo'&&SF_WHY[l.why])return SF_WHY[l.why];const s=l.label;if(!s||typeof s!=='string')return null;let r=SF.lab.get(s);if(r===undefined){r=null;for(const q of SF_WORK)if(q[0].test(s)){r=q[1]?q.slice(1):null;break;}if(SF.lab.size>500)SF.lab.clear();SF.lab.set(s,r);}return r;}
const SF_HEARTH=/^(home|eat|tavern|residence)$/,SF_NODOOR=/^(stadium|barn|tower|church|cinema|hall)$/;
function sfWinter(){return SEAS.cur==='winter'||SNW.k>.4;}

/* about twice a second: look round where the camera is looking */
function sfScan(){const c=controls.target,r=controls.r,W1={},R=SF.R=9+Math.min(8,r*.3);SF.z=clamp(1-(r-8)/34,0,1);const win=sfWinter(),night=W.night||0,wet=(W.rain||0)>.35;
 if(SF.z>0){
  let f=0;if(CAMPFIRE&&CAMPFIRE.flames[0]&&CAMPFIRE.flames[0].visible)f=sfNear(CAMP.pos.x,CAMP.pos.z);for(const h of PLC.L)if(h.on)f=Math.max(f,sfNear(h.x,h.z));
  const near=[];for(const B of BLD.list){if(B.stage<5||Math.hypot(B.x-c.x,B.z-c.z)>R+B.R+8)continue;near.push(B);
   if(SF_HEARTH.test(B.k)&&(win||night>.5)&&bldInside(B,c.x,c.z,1))f=Math.max(f,.5*SF.z);
   else if(B.k==='factory'){const F=TWN.fx.get(B.id);if(F&&F.sp>.3)W1.belt=sfNear(B.x,B.z,6);}else if(B.k==='power')W1.hum=sfNear(B.x,B.z,3);
   else if(B.k==='cinema'){const S1=TWN.sh.cinema;if(S1&&S1.st==='run')W1.film=sfNear(B.x,B.z,3);}
   else if(SPT.B===B&&SPT.M&&!SPT.M.over){sfBuf('cheer',0);W1.crowd=Math.min(1,spAt(B).length/26)*sfNear(B.x,B.z,8);}}
  W1.fire=f;
  if(!POND.frozen)W1.water=sfNear(POND.pos.x,POND.pos.z,POND.rEff||POND.r);if(LAKEC.ok&&!LAKE.frozen)W1.water=Math.max(W1.water||0,sfNear(LAKE.pos.x,LAKE.pos.z,LAKE.r));
  const e=Math.hypot(c.x,c.z)-(WR-20);if(e>0)W1.sea=clamp(e/18,0,1)*SF.z;
  // the people: who is at work, who is on their way through a door, and how many are just there
  const P=SF.P,C=[];P.length=0;let n=0;for(const o of people()){const p=o.g.position,dx=p.x-c.x,dz=p.z-c.z,d=dx*dx+dz*dz;if(d>R*R||o.g.visible===false||o.held||o.air||!o.life)continue;const l=o.life;if(l.act==='sleep')continue;if(d<64)n++;if(o.moving){P.push(p);if(l.act!=='skate')continue;}
   if(l.stage!=='do'&&l.act!=='skate')continue;if(o.__sfT==null){o.__sfT=RT+Rn(.3,5);continue;}if(RT<o.__sfT)continue;const q=sfKind(l);if(q)C.push([d,o,q,p]);else o.__sfT=RT+3;}
  if(n>9&&!W1.crowd)W1.crowd=Math.min(.45,(n-9)*.03)*SF.z;
  SF.tok=Math.min(2,SF.tok+(RT-SF.tT)*.5);
  if(!SF.q&&C.length){C.sort((a,b)=>a[0]-b[0]);for(const [,o,q,p] of C.slice(0,6)){if(SF.tok<1)break;if(sfPlay(q[0],p.x,p.z,q[2],Math.random()*.4)){SF.tok--;o.__sfT=RT+Rn(q[1][0],q[1][1]);}else o.__sfT=RT+Rn(.6,2);}}
  if(!SF.q&&P.length)for(const B of near){if(B.K.open||B.K.nofront||SF_NODOOR.test(B.k)||RT<(B.__sfD||0))continue;const w=bldDoor(B,0);if(P.some(p=>(p.x-w.x)**2+(p.z-w.z)**2<.42)){B.__sfD=RT+Rn(10,20);sfPlay('door',w.x,w.z,1);}}
 }
 SF.tT=RT;sfBeds(W1);
 // the hour and the season: heard from a little higher up as well
 const far=clamp(1.15-r/60,0,1);if(SF.q||far<=0)return;
 if(night>.6&&!wet&&!W.storm){if(!SF.owl)SF.owl=RT+Rn(12,45);else if(RT>SF.owl&&sfEmit('owl',far*Rn(.55,1),Rn(-.6,.6)))SF.owl=RT+Rn(55,170);}
 if((win||W.storm||(W.snow||0)>.3)&&!wet){if(!SF.gust)SF.gust=RT+Rn(5,16);else if(RT>SF.gust&&sfEmit('gust',far*(.5+.4*Math.min(1,W.snow||0)+Rn(0,.1)),Rn(-.4,.4)))SF.gust=RT+Rn(22,66);}
 if(POND.frozen&&SF.z>0){if(!SF.ice)SF.ice=RT+Rn(15,60);else if(RT>SF.ice){if(sfPlay('ice',POND.pos.x,POND.pos.z,Rn(.6,1),0,4))SF.ice=RT+Rn(50,140);else SF.ice=RT+4;}}}
function sfTick(){if(RT<SF.t)return;SF.t=RT+.1;if(!sfOk()){if(SF.live)sfStop();return;}
 if(cvVoice())SF.hush=RT+.8;const q=RT<SF.hush;if(q!==SF.q){SF.q=q;sfBus().gain.setTargetAtTime(SF_VOL*(q?.08:1),AU.ctx.currentTime,q?.05:.45);}
 if(RT<SF.sT)return;SF.sT=RT+.45;sfBus();sfScan();
 if(SF.w&&RT>SF.wT&&!SF.mk.size){SF.w.terminate();SF.w=undefined;}}                    // the helper goes home when there is nothing left to work out
{const _ua=updAmbience;updAmbience=function(){const r=_ua.apply(this,arguments);try{sfTick();}catch(e){SF.t=RT+5;softErr('sounds',e);}return r;};}

/* ---------- where the game already made a sound of its own ---------- */
/* the smith at the anvil: the same blow, on iron that rings */
{const N=NR.smith;if(N&&typeof N.tick==='function'){const f=N.tick;N.tick=function(){SF.sm=1;try{return f.apply(this,arguments);}finally{SF.sm=0;}};}}
{const _sa=sfxAt;sfxAt=function(kind,vol,pos){if(SF.sm&&kind==='clink'&&sfOk()){sfPlay('anvil',pos.x,pos.z,1);return;}return _sa.apply(this,arguments);};}
/* a goal: the stand shouts. (It used to be three claps.) */
{const _sr=spRoar;spRoar=function(k){try{const B=SPT.B;if(B&&sfOk()){sfPlay('cheer',B.x,B.z,clamp(.3+k*.7,0,1),.12,12);return;}}catch(e){}return _sr.apply(this,arguments);};}
/* a birth, a wind chime, a star: they have always asked for a chime, and there was none */
{const _sf=sfx;sfx=function(kind,vol){if(kind!=='chime')return _sf.apply(this,arguments);if(sfOk())sfEmit('chime',vol==null?1:Math.min(1,vol*2.5),0);};}
/* crickets do not sing in the snow, and few birds do */
{const _cr=cricket;cricket=function(){if(sfWinter())return;return _cr.apply(this,arguments);};}
{const _ch=chirp;chirp=function(){if(sfWinter()&&Math.random()<.75)return;return _ch.apply(this,arguments);};}
