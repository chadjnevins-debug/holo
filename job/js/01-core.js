
(function(){
'use strict';
if(!window.THREE){document.getElementById('err').style.display='grid';return;}
/* ways of drawing this device's chip has turned down (90-guard.js): left out from the start, for as long as this version of the game is the newest */
try{const q=JSON.parse(localStorage.getItem('job.plain')||'null');if(q&&q.v===window.__JOBV&&Array.isArray(q.k))for(const f of q.k)if(/^__no(Bodies|Who|Made|Carried|Together|Pos)$/.test(f))window[f]=1;}catch(e){}
/* What the game does between two pictures runs on timers, and one that takes long makes the picture stand still for a moment. Which one it was is kept here for the record of a visit (75-box.js) */
const TMR={L:[],min:30};
function tmrName(f){const m=String(f).slice(0,400).replace(/\b(?:if|try|for|while|switch|catch|function|return|typeof|async|NOW|Date|Math|Object|Array)\b/g,'').match(/([A-Za-z_$][\w$]*)\s*\((?!\s*\))|([A-Za-z_$][\w$]*)\(\)/);return m?(m[1]||m[2]).slice(0,16):'?';}
function tmrRun(f,self,a){const t=performance.now();try{return f.apply(self,a);}finally{const e=performance.now(),d=e-t;if(d>=TMR.min){TMR.L.push([tmrName(f),d,e]);if(TMR.L.length>8)TMR.L.shift();}}}
function setTimeout(f,ms,...a){return window.setTimeout(typeof f==='function'?function(){return tmrRun(f,this,a);}:f,ms);}
function setInterval(f,ms,...a){return window.setInterval(typeof f==='function'?function(){return tmrRun(f,this,a);}:f,ms);}
/* the browser's own Math.hypot is a slow call on an iPhone, and the way round a wall is measured with it a few thousand times a second. For two or three numbers it is this plain sum */
{const H=Math.hypot;Math.hypot=function(x,y,z){return arguments.length===2?Math.sqrt(x*x+y*y):arguments.length===3?Math.sqrt(x*x+y*y+z*z):H.apply(Math,arguments);};}
const TAU=Math.PI*2;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
const wrapA=a=>{while(a>Math.PI)a-=TAU;while(a<-Math.PI)a+=TAU;return a;};
const $=s=>document.querySelector(s);
const Rn=(a,b)=>a+(b-a)*Math.random();
const pick=a=>a&&a.length?a[Math.floor(Math.random()*a.length)]:undefined;
let seed=20261119;const rnd=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646;};
const R=(a,b)=>a+(b-a)*rnd();
const LC=h=>new THREE.Color(h).convertSRGBToLinear();
const UP=new THREE.Vector3(0,1,0);
/* ================= renderer ================= */
const canvas=$('#c');
let renderer;
try{renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});}catch(e){$('#err').style.display='grid';return;}
// how big the land is (Settings → Land size); everything that walks, wanders, builds and grows scales with it
let GFX='auto';try{GFX=localStorage.getItem('job.gfx')||'auto';if(!/^(auto|smooth|sharp)$/.test(GFX))GFX='auto';}catch(e){}
const FPSM={on:false,el:null,n:0,t:0};
const STYLES={classic:{n:'Classic',sat:1,lit:0,rough:null,exp:1,hemi:1,px:0},animated:{n:'Animated',sat:1.32,lit:.035,rough:.62,exp:1.14,hemi:1.25,px:0}};
let STYLE='classic';try{const v=localStorage.getItem('job.style');if(STYLES[v])STYLE=v;else if(v)localStorage.setItem('job.style','classic');}catch(e){}
let SET_ICONS=true;try{SET_ICONS=localStorage.getItem('job.icons')!=='0';}catch(e){}try{FPSM.on=localStorage.getItem('job.fps')==='1';}catch(e){}
const LAND_SIZES={small:15,medium:24,large:36,huge:55,vast:85,gigantic:190};let LAND='gigantic';
/* the land grew: a device that had the old largest land (or had never chosen one) moves to the new largest, once. Whoever then picks a smaller one in Settings keeps it */
try{LAND=localStorage.getItem('job.land')||'gigantic';if(!LAND_SIZES[LAND])LAND='gigantic';if(LAND==='vast'&&!localStorage.getItem('job.land.g1')){LAND='gigantic';localStorage.setItem('job.land','gigantic');}localStorage.setItem('job.land.g1','1');}catch(e){}
const WR=LAND_SIZES[LAND],WC=Math.min(WR,85),LBIG=WR>WC;   // WC: the old heart of the land. On the largest land all that always stood somewhere (the lake, the oak, every height inside the old rim) stays exactly there, and the new land lies around it
const MOBILE=(window.matchMedia&&matchMedia('(pointer:coarse)').matches)||/iPhone|iPad|Android/i.test(navigator.userAgent);
/* pacing: a phone draws an even 30 frames a second, and it never slows down just because nobody is touching. "Keep cool" pins it to 30, and on a phone
   that is how it starts: 60 frames a second makes a phone hot, so it only steps up to 60 (once it has shown it can hold that) when the player turns
   "Keep cool" off. (COOL.rate is set by the quality governor in 08-loop.js) */
const COOL={on:MOBILE,inT:performance.now(),down:0,lastF:0,k:1,n:0,per:16.667,small:0,next:0,lastTs:0,step:0,rate:30};try{const v=localStorage.getItem('job.cool');if(v==='1')COOL.on=true;else if(v==='0')COOL.on=false;}catch(e){}
function coolPaced(){return !window.__noCool&&(COOL.on||MOBILE);}
function coolGap(){return coolPaced()?1000/COOL.rate:0;}
{const hit=()=>{COOL.inT=performance.now();};for(const ev of ['pointerdown','pointermove','keydown','wheel','touchstart','touchmove'])addEventListener(ev,hit,{capture:true,passive:true});addEventListener('pointerdown',()=>{COOL.down=1;},{capture:true,passive:true});for(const ev of ['pointerup','pointercancel','touchend','touchcancel','blur'])addEventListener(ev,()=>{COOL.down=0;},{capture:true,passive:true});}
let dpr=Math.min(window.devicePixelRatio||1,2);
renderer.setPixelRatio(dpr);
renderer.outputEncoding=THREE.sRGBEncoding;if(MOBILE){document.documentElement.classList.add('mobile');}
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
// phones: 5 shadow samples a pixel instead of 17. Where all five agree (nearly everywhere) that is the answer. On the edge of a shadow four more are taken and weighed by how near they are:
// each sample on its own only says yes or no, so an edge made of five of them was a staircase that ran along every shadow as the camera moved
if(MOBILE){try{const c0=THREE.ShaderChunk.shadowmap_pars_fragment,c1=c0.replace(/shadow = \(\s*texture2DCompare\( shadowMap, shadowCoord\.xy \+ vec2\( dx0, dy0 \)[\s\S]*?\) \* \( 1\.0 \/ 17\.0 \);/,`vec2 sQ=shadowCoord.xy*shadowMapSize,sC=floor(sQ),sF=sQ-sC-.5,sU=(sC+.5)*texelSize,sT=texelSize;float sZ=shadowCoord.z;
   float s0=texture2DCompare(shadowMap,sU,sZ),s1=texture2DCompare(shadowMap,sU-sT,sZ),s2=texture2DCompare(shadowMap,sU+vec2(sT.x,-sT.y),sZ),s3=texture2DCompare(shadowMap,sU+vec2(-sT.x,sT.y),sZ),s4=texture2DCompare(shadowMap,sU+sT,sZ),sS=s0+s1+s2+s3+s4;
   if(sS<.5)shadow=0.;else if(sS>4.5)shadow=1.;else{vec2 wA=.5*(.5-sF)*(.5-sF),wB=.75-sF*sF,wC=.5*(.5+sF)*(.5+sF);
    shadow=wB.y*(wB.x*s0+wA.x*texture2DCompare(shadowMap,sU-vec2(sT.x,0.),sZ)+wC.x*texture2DCompare(shadowMap,sU+vec2(sT.x,0.),sZ))+wA.y*(wA.x*s1+wC.x*s2+wB.x*texture2DCompare(shadowMap,sU-vec2(0.,sT.y),sZ))+wC.y*(wA.x*s3+wC.x*s4+wB.x*texture2DCompare(shadowMap,sU+vec2(0.,sT.y),sZ));}`);if(c1!==c0)THREE.ShaderChunk.shadowmap_pars_fragment=c1;}catch(e){}}
/* every piece was sent to the chip with three tables of numbers: where it stands, where that is as the camera sees it, and which way its sides look from there. The last two follow from the first
   and from where the camera is, which the chip is told once for each kind of surface: so it works them out for itself. Those two tables were a fifth of all the orders it was given.
   (Not for lines, points and what the sun sees: none of these is ever told where the camera is.) */
try{(()=>{const C=THREE.ShaderChunk,IF='#if defined( STANDARD ) || defined( LAMBERT )\n',p0=C.project_vertex,n0=C.defaultnormal_vertex,
  p1=p0.replace('mvPosition = modelViewMatrix * mvPosition;',IF+' mvPosition = viewMatrix * ( modelMatrix * mvPosition );\n#else\n mvPosition = modelViewMatrix * mvPosition;\n#endif'),
  n1=n0.replace('transformedNormal = normalMatrix * transformedNormal;',IF+` { mat3 nM = mat3( modelMatrix ); vec3 nX = cross( nM[ 1 ], nM[ 2 ] );
 transformedNormal = nX * transformedNormal.x + cross( nM[ 2 ], nM[ 0 ] ) * transformedNormal.y + cross( nM[ 0 ], nM[ 1 ] ) * transformedNormal.z;
 transformedNormal = mat3( viewMatrix ) * ( dot( nM[ 0 ], nX ) < 0.0 ? - transformedNormal : transformedNormal ); }
#else
 transformedNormal = normalMatrix * transformedNormal;
#endif`);
  if(p1!==p0&&n1!==n0&&!window.__noPos){C.project_vertex=p1;C.defaultnormal_vertex=n1;}})();}catch(e){}
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(45,1,.05,900);
scene.fog=new THREE.FogExp2(0x888888,.0065);

let composer=null,bloom=null;
function setupComposer(){
  if(MOBILE)return; // phones: draw straight to the screen (built-in anti-aliasing, no full-screen passes)
  if(!THREE.EffectComposer||!THREE.UnrealBloomPass||!THREE.GammaCorrectionShader||!THREE.RenderPass)return;
  try{
    const sz=renderer.getDrawingBufferSize(new THREE.Vector2());
    const rt=new THREE.WebGLRenderTarget(sz.x,sz.y,{type:THREE.HalfFloatType,format:THREE.RGBAFormat,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});
    composer=new THREE.EffectComposer(renderer,rt);
    composer.addPass(new THREE.RenderPass(scene,camera));
    bloom=new THREE.UnrealBloomPass(new THREE.Vector2(sz.x/3,sz.y/3),.5,.6,.86);
    composer.addPass(bloom);
    composer.addPass(new THREE.ShaderPass(THREE.GammaCorrectionShader));
  }catch(e){composer=null;bloom=null;}
}
setupComposer();

/* ================= noise / terrain ================= */
function h2(x,y){const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s);}
function vn(x,y){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi;const u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);const a=h2(xi,yi),b=h2(xi+1,yi),c=h2(xi,yi+1),d=h2(xi+1,yi+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;}
const SET=new THREE.Vector3(.32,0,-1).normalize();
const SOUTH=new THREE.Vector3().crossVectors(SET,UP).normalize();
const PONDC={x:5.6,z:-2.2,r:2.6};const MTNS=[];const LAKEC={x:0,z:0,r:Math.min(10,Math.max(3.4,WC*.24)),ok:false,h:0};
function lakeInit(){if(LAKEC.ok)return;LAKEC.ok=true;const aSet=Math.atan2(SET.x,SET.z);const d=WC*.68;let best=null,bs=-1e9;
 for(let a=0;a<TAU;a+=.15){const x=Math.sin(a)*d,z=Math.cos(a)*d;const camp=Math.hypot(x+1.3,z-3.7),pond=Math.hypot(x-5.6,z+2.2),oak=Math.hypot(x+.6*(WC+2),z+.8*(WC+2));const sc=Math.min(camp,pond)+Math.abs(wrapA(a-aSet))*4-(oak<LAKEC.r+6?40:0);if(sc>bs){bs=sc;best=[x,z];}}
 LAKEC.x=best[0];LAKEC.z=best[1];LAKEC.h=heightRaw(LAKEC.x,LAKEC.z);}
/* past the edge of the village (R0) the land no longer climbs like a bowl and has no cones on it. On three sides it rolls on as soft hills with woods; toward the sunset it
   falls away to the sea. MTNS are the few high hills one can be carried to: they stand well back, too low and too far off for the
   camera to run into. The real mountains are part of the sky (17-land.js) and can never be reached. Inside R0 every height is exactly as it always was. */
const R0=WR+6,RCORE=WC+6,COAST={y:null,a:Math.atan2(SET.x,SET.z)};
function coastInit(){if(COAST.y!=null)return;let m=1e9;for(let a=-.95;a<=.95;a+=.06)for(let r=WR*.8;r<=WR+9;r+=2)m=Math.min(m,heightBase(Math.sin(COAST.a+a)*r,Math.cos(COAST.a+a)*r));COAST.y=m-(LBIG?2.2:1.1);}
function coastK(x,z,o){return smooth(1.42,.86,Math.abs(wrapA(Math.atan2(x,z)-COAST.a))+(vn(x*.021+40,z*.021)-.5)*.5-Math.min(.3,o*.0011));}   // 1 where the sea is, 0 on the land's side
function mtnInit(){if(MTNS.length)return;const back=COAST.a+Math.PI,add=(a,d,R,H)=>MTNS.push({x:Math.sin(a)*d,z:Math.cos(a)*d,R,H,a});
 [[-1.12,98,42,11],[-.34,120,50,15],[.3,96,40,11],[1.1,114,46,13]].forEach(q=>add(back+q[0],WR+q[1],q[2],q[3]));}
function heightAt(x,z){if(COAST.y==null){mtnInit();coastInit();lakeInit();}let h=heightRaw(x,z);const dp=Math.hypot(x-PONDC.x,z-PONDC.z),RP=PONDC.r+1.2;if(dp<RP){const t=1-dp/RP;h-=.7*Math.min(1,t*1.6)*(.6+.4*t);}
 const dl=Math.hypot(x-LAKEC.x,z-LAKEC.z),RL=LAKEC.r+1.4;if(dl<LAKEC.r+5){h=lerp(h,LAKEC.h,smooth(LAKEC.r+5,LAKEC.r+.5,dl));if(dl<RL){const t=1-dl/RL;h-=3.4*Math.min(1,t*1.5)*(.55+.45*t);}}
 if(x*x+z*z>R0*R0)for(const m of MTNS){const d=Math.hypot(x-m.x,z-m.z);if(d<m.R){const t=1-d/m.R;h+=m.H*t*t*(3-2*t)*(.88+.24*vn(x*.09+m.a,z*.09));}}return h;}
function heightRaw(x,z){const h=heightBase(x,z),r=Math.hypot(x,z);if(r<=R0||COAST.y==null)return h;const o=r-R0,c=coastK(x,z,o);
  return lerp(h+smooth(4,64,o)*(vn(x*.017+5,z*.017)*8+vn(x*.047,z*.047+2)*3.4-3.4)-smooth(50,240,o)*9,COAST.y-8,c*smooth(5,44,o));}
function heightBase(x,z){
  /* past the old rim (RCORE) the bowl stops climbing. On the largest land a wide, gentle country lies there, out to the new rim: the small bumps of the old meadow fade out
     over a few steps and long soft waves take their place, so there is room to build and to walk. Inside the old rim not one height has changed. */
  let r=Math.hypot(x,z),k=1;const rr=r;if(r>RCORE){const e=RCORE+15*(1-Math.exp((RCORE-r)/15));k=e/r;r=e;}
  let h=(vn(x*.07+3,z*.07)-.5)*2.4+(vn(x*.22,z*.22+7)-.5)*.45;
  h*=smooth(5,17,r);
  const far=LBIG&&rr>RCORE;if(far)h*=1-smooth(RCORE,RCORE+12,rr);
  if(far)h+=Math.max(0,r-28)*.2*(.55+.45*lerp(vn(x*.04,z*.04),.5+(vn(x*.012+7,z*.012+3)-.5)*.5,smooth(RCORE,RCORE+30,rr)));else h+=Math.max(0,r-28)*.2*(.55+.45*vn(x*.04,z*.04));
  const along=(x*SET.x+z*SET.z)*k;
  if(along>18)h-=(along-18)*.42*smooth(18,60,along);
  return h;
}
const gY=(x,z)=>heightAt(x,z);
/* the largest land has small woods on its new ground: one can walk in under the trees, and every tree is solid. They are worked out once and are the same on every visit,
   so whatever is built beside a wood stays beside it. The first steps past the old rim are left open: that is where the village grows first. */
const GROVES=[];
function grovesInit(){if(GROVES.ok)return;GROVES.ok=1;if(!LBIG)return;let sd=4129;const rs=()=>{sd=(sd*16807)%2147483647;return (sd-1)/2147483646;};
 for(let t=0;t<900&&GROVES.length<18;t++){const a=rs()*TAU,r=lerp(WC+27,WR-17,Math.sqrt(rs())),x=Math.sin(a)*r,z=Math.cos(a)*r,R=7+rs()*8.5;
  if(heightAt(x,z)<COAST.y+4.5||GROVES.some(g=>Math.hypot(g.x-x,g.z-z)<g.R+R+15))continue;
  let st=0;for(let i=0;i<8;i++){const b=i/8*TAU;st=Math.max(st,Math.abs(heightAt(x+Math.sin(b)*R,z+Math.cos(b)*R)-heightAt(x,z))/R);}if(st>.24)continue;
  GROVES.push({x,z,R,T:[],pine:rs()<.34});}
 for(const g of GROVES){const n=Math.round(g.R*g.R*.1);for(let i=0;i<n*10&&g.T.length<n;i++){const a=rs()*TAU,d=g.R*Math.sqrt(rs()),x=g.x+Math.sin(a)*d,z=g.z+Math.cos(a)*d,s=rs(),w=rs(),k=rs();
   if(g.T.some(q=>Math.hypot(q[0]-x,q[1]-z)<2.7))continue;g.T.push([x,z,s,w,k]);}}}
/* how far out the village is lived in. On the largest land the daily errands, strolls, new homes and new buildings keep to the village and a little way around it, and that
   circle grows as homes and buildings are put up further out. On every other land it is simply the whole land, as it always was. */
const VIL={r:WC,t:-1};
function vilR(){if(!LBIG)return WR;try{if(RT<VIL.t)return VIL.r;VIL.t=RT+12;const D=[];for(const h of HOMES.values())D.push(Math.hypot(h.pos.x,h.pos.z));for(const B of BLD.list)D.push(Math.hypot(B.x,B.z)+(B.R||0)*.5);
  D.sort((a,b)=>a-b);VIL.r=clamp((D.length?D[Math.max(0,Math.ceil(D.length*.94)-1)]:0)+10,WC,WR-4);}catch(e){}return VIL.r;}
/* how far out the village reaches: its homes, its buildings and its graveyard. From the save as it was read (before anything is put back), or from the village as it stands now */
function landFar(live){let r=0;const f=(x,z)=>{const d=Math.hypot(+x,+z);if(isFinite(d)&&d>r)r=d;};
 try{if(live){for(const h of HOMES.values())f(h.pos.x,h.pos.z);for(const B of BLD.list)f(B.x,B.z);}else{for(const w of mem.world||[]){const h=w&&w.spec&&w.spec.home;if(h)f(h.x,h.z);}for(const b of (mem.bld&&mem.bld.L)||[])if(b)f(b[2],b[3]);}if(mem.cem)f(mem.cem.x,mem.cem.z);}catch(e){}return r;}
const FARHOME=LBIG?420:130;   // from further off than this Job does not set out for home
function groveK(x,z){let k=0;for(let i=0;i<GROVES.length;i++){const g=GROVES[i],dx=x-g.x,dz=z-g.z;if(Math.abs(dx)>g.R+4||Math.abs(dz)>g.R+4)continue;k=Math.max(k,smooth(g.R+3.5,g.R*.45,Math.hypot(dx,dz)));}return k;}

/* ================= sky ================= */
const SU={uTop:{value:new THREE.Color()},uHorizon:{value:new THREE.Color()},uCloudBase:{value:new THREE.Color()},uCloudLit:{value:new THREE.Color()},uSunColor:{value:new THREE.Color()},uSunDir:{value:new THREE.Vector3(0,1,0)},uMoonDir:{value:new THREE.Vector3(-.28,.42,-1).normalize()},uTime:{value:0},uNight:{value:0},uDusk:{value:0},uCover:{value:.5},uFlash:{value:0},uRain:{value:0},uSnow:{value:0},uFogC:{value:scene.fog.color},uLs:{value:new Float32Array(4)},uSpace:{value:0}};
const skyMat=new THREE.ShaderMaterial({uniforms:SU,side:THREE.BackSide,depthWrite:false,fog:false,
vertexShader:`varying vec3 vDir;void main(){vDir=position;vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p.xyww;}`,
fragmentShader:`uniform vec3 uTop,uHorizon,uCloudBase,uCloudLit,uSunColor,uSunDir,uMoonDir;uniform float uTime,uNight,uDusk,uCover,uFlash,uRain,uSnow,uSpace;uniform vec3 uFogC;uniform vec4 uLs;varying vec3 vDir;
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float h31(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),u.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*vn(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
float fbm3(vec2 p){float v=0.,a=.5;for(int i=0;i<3;i++){v+=a*vn(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v+.06;}
void main(){
 vec3 d=normalize(vDir);float h=d.y;float hh=max(h,0.);
 float ws=max(dot(d,uSunDir),0.);ws*=ws;vec3 und=mix(mix(uFogC,uLs.rgb,uLs.a*ws*ws),uHorizon*.6,uSpace)+vec3(.8,.85,1.)*uFlash;   // the haze on the horizon: the very colour the far land melts into
 if(h<-.03){gl_FragColor=vec4(und,1.);return;}
 vec3 col=mix(uHorizon,uTop,pow(smoothstep(0.,.65,hh),.55));
 vec2 sh=normalize(uSunDir.xz+vec2(1e-4));vec2 dh=normalize(d.xz+vec2(1e-4));
 float az=dot(sh,dh)*.5+.5;
 col+=uSunColor*pow(1.-hh,6.)*pow(az,2.2)*.6*uDusk;
 vec3 sp=d*230.;vec3 ci=floor(sp);vec3 cf=fract(sp)-.5;float hs=h31(ci);
 float st=step(.985,hs)*smoothstep(.3,.0,length(cf))*(.55+.45*sin(uTime*1.7+hs*60.));
 float starVis=uNight*smoothstep(.02,.3,h)*(1.-uRain);
 float md=dot(d,uMoonDir);
 float disc=smoothstep(.99842,.9986,md);
 vec3 mo=normalize(uMoonDir+vec3(-.036,.022,-.012));
 float disc2=smoothstep(.9984,.99866,dot(d,mo));
 float cres=disc*(1.-disc2);
 float moonVis=max(uNight,uDusk*.35)*(1.-uRain*.9);
 vec2 cp=d.xz/(hh+.14)*1.1+vec2(uTime*.006,uTime*.0025);
 cp*=.62;float n=fbm(cp);
 float c=smoothstep(1.-uCover-.1,1.-uCover+.16,n)*smoothstep(.015,.1,h);
 float puff=c>.003?clamp((n-fbm3(cp+sh*.2))*2.6+.55,0.,1.):0.;      // the side of each heap that faces the sun is bright, the other in shade
 float sd=max(dot(d,uSunDir),0.);
 float lit=pow(dot(d,uSunDir)*.5+.5,2.6);
 lit=clamp(lit+(1.-hh)*.38*uDusk,0.,1.);
 float edge=1.-smoothstep(.0,.6,c);
 vec3 cc=mix(uCloudBase,uCloudLit,clamp(lit*(.3+.35*edge)+puff*.62,0.,1.));
 col+=vec3(.82,.88,1.)*st*starVis*1.7*(1.-c);
 col+=vec3(.45,.55,.9)*pow(max(md,0.),700.)*.5*moonVis;
 col=mix(col,cc,c*.92);
 float above=smoothstep(-.04,.02,uSunDir.y);
 col+=uSunColor*(pow(sd,6.)*.18*uDusk+pow(sd,60.)*.3+pow(sd,420.)*.55)*above*(1.-c*.7)*(1.-uRain*.85);
 col+=vec3(.8,.85,1.)*uFlash;col=mix(und,col,smoothstep(-.02,.085,h));
 float hz=max(smoothstep(-.004,.003,h),uSpace);                                      // the edge of the sea: they sink behind it
 float sk=smoothstep(.99842,.9986,sd)*hz*(1.-c*.5)*(1.-uRain*.93);
 col=mix(col,mix(mix(vec3(1.,.7,.2),vec3(1.,.9,.56),smoothstep(.9986,1.,sd)),mix(vec3(1.,.56,.2),vec3(1.,.84,.48),smoothstep(.9986,1.,sd)),uDusk)*(1.25-.15*uDusk),sk);
 col=mix(col,vec3(1.,.95,.78)*1.12,cres*hz*moonVis*(1.-c*.65));
 col+=vec3(.03,.062,.125)*uNight*exp(-hh*5.5)*smoothstep(-.004,.016,h)*(1.-uSpace)*(1.-uRain*.8);   // the last light along the edge of the night: hills, sails and the line of the sea stand out against it
 gl_FragColor=vec4(col,1.);
}`});
const skyGeo=new THREE.SphereGeometry(400,48,24);
const sky=new THREE.Mesh(skyGeo,skyMat);sky.renderOrder=-1000;sky.frustumCulled=false;scene.add(sky);

/* environment map for armor reflections (vertex-colored dome, rebuilt from the live palette) */
const pmrem=new THREE.PMREMGenerator(renderer);
const envScene=new THREE.Scene();
const envGeo=new THREE.SphereGeometry(50,32,16);
const envCol=new Float32Array(envGeo.attributes.position.count*3);
envGeo.setAttribute('color',new THREE.BufferAttribute(envCol,3));
envScene.add(new THREE.Mesh(envGeo,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide})));
const envGroundMat={color:new THREE.Color()};
let envRT=null;
function updateEnv(){if(window.__noenvupd||window.__inSpace)return;try{
 const p=envGeo.attributes.position;const c=new THREE.Color();const sd=SU.uSunDir.value;const sc=SU.uSunColor.value;
 for(let i=0;i<p.count;i++){const x=p.getX(i)/50,y=p.getY(i)/50,z=p.getZ(i)/50;
  if(y>=0){c.copy(SU.uHorizon.value).lerp(SU.uTop.value,Math.pow(Math.min(1,y/.65),.55));const d=Math.max(0,x*sd.x+y*sd.y+z*sd.z);c.r+=sc.r*Math.pow(d,6)*1.2;c.g+=sc.g*Math.pow(d,6)*1.2;c.b+=sc.b*Math.pow(d,6)*1.2;}
  else{c.copy(envGroundMat.color).lerp(SU.uHorizon.value,Math.max(0,1+y*4)*.5);}
  c.r+=SU.uFlash.value;c.g+=SU.uFlash.value;c.b+=SU.uFlash.value;
  envCol[i*3]=c.r;envCol[i*3+1]=c.g;envCol[i*3+2]=c.b;}
 envGeo.attributes.color.needsUpdate=true;
 const rt=pmrem.fromScene(envScene,.02);if(envRT)envRT.dispose();envRT=rt;scene.environment=rt.texture;}catch(e){}}

/* ================= lights ================= */
const hemi=new THREE.HemisphereLight(0xffffff,0x334422,.5);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffffff,2);
sun.castShadow=true;sun.shadow.mapSize.set(GFX==='smooth'?1024:2048,GFX==='smooth'?1024:2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.02;
const sc=sun.shadow.camera;sc.left=-8;sc.right=8;sc.top=8;sc.bottom=-8;sun.shadow.radius=3;sc.near=1;sc.far=70;
sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;
scene.add(sun);scene.add(sun.target);
const boltLight=new THREE.PointLight(0xcfe0ff,0,30,2);scene.add(boltLight);
const campLight=new THREE.PointLight(0xff8a3a,0,8,1.6);scene.add(campLight);   // the campfire's light exists from the first frame (dark until the fire is built), so the number of lights never changes during play

/* ================= ground ================= */
const EDGE=LBIG?{half:545,r0:340,r1:530,u:{value:new THREE.Vector4(340,530,0,255)}}:{half:440,r0:235,r1:425,u:{value:new THREE.Vector4(235,425,0,255)}};      // the far land melts into the haze between r0 and r1. z: how far up in space we look from, w: the size of the globe below
/* on the largest land the old heart keeps its fine lines exactly; the new country around it is gentle, so its lines stand twice as far apart, and only past the new rim do they grow */
const groundGeo=(()=>{const st=440/(MOBILE?190:240),n0=Math.ceil((WC+18)/st),n1=LBIG?n0+Math.ceil((WR-WC)/(2*st)):n0,L=[0];let v=0,w=st;for(let i=1;v<EDGE.half;i++){if(i>n1)w*=1.13;else if(i>n0)w=2*st;v+=w;L.push(Math.min(v,EDGE.half));}
 const ax=L.slice(1).reverse().map(q=>-q).concat(L),n=ax.length,g=new THREE.PlaneGeometry(1,1,n-1,n-1);g.rotateX(-Math.PI/2);
 const p=g.attributes.position,uv=g.attributes.uv;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=j*n+i;p.setXYZ(k,ax[i],0,ax[j]);uv.setXY(k,ax[i]/440+.5,.5-ax[j]/440);}
 const ix=g.index.array,keep=[];for(let i=0;i<ix.length;i+=3){let far=true;for(let c=0;c<3;c++)if(Math.hypot(p.getX(ix[i+c]),p.getZ(ix[i+c]))<EDGE.r1+6)far=false;if(!far)keep.push(ix[i],ix[i+1],ix[i+2]);}g.setIndex(keep);g.userData={n,c:(n-1)/2,st,n0,n1,w0:n0*st,w1:n0*st+(n1-n0)*2*st};return g;})();   // the same grid lines as ever inside, so every floor and foot stays where it was
function woodsK(x,z){return smooth(.5,.64,vn(x*.026+11,z*.026+4)*.68+vn(x*.083,z*.083+8)*.32);}      // where the far woods stand
{const p=groundGeo.attributes.position;const col=[];const a=LC('#3d7524'),b=LC('#5a9a30'),far=LC('#2e5a22'),dry=LC('#8a9c3c');const tmp=new THREE.Color();
const rock=LC('#75706a'),sand=LC('#8f8366'),mud=LC('#4a4436'),beach=LC('#c9b483'),gold=LC('#a9a544'),lush=LC('#4c8a2e'),wood=LC('#24491f'),heath=LC('#7d6a8e');
grovesInit();
for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);const hy=heightAt(x,z);p.setY(i,hy);const r=Math.hypot(x,z);tmp.copy(a).lerp(b,vn(x*.3,z*.3)).lerp(dry,vn(x*.08+9,z*.08)*.35).lerp(far,smooth(14,60,r));
 if(LBIG&&r>RCORE-8){const k=smooth(RCORE-8,RCORE+22,r),m1=vn(x*.021+31,z*.021+6),m2=vn(x*.05+3,z*.05+17);   // the new country: lighter meadows, gold where it is dry, dark under the groves
  tmp.lerp(lush,k*.62).lerp(gold,k*smooth(.5,.78,m1*.65+m2*.35)*.5).lerp(wood,groveK(x,z)*.62);}
 const o=r-R0;if(o>-8){const k=smooth(-8,26,o),m1=vn(x*.021+31,z*.021+6),m2=vn(x*.05+3,z*.05+17);
  tmp.lerp(lush,k*.75).lerp(gold,k*smooth(.5,.78,m1*.65+m2*.35)*.7).lerp(wood,smooth(0,30,o)*woodsK(x,z)*.78);
  for(let j=0;j<MTNS.length;j++){const m=MTNS[j],d=Math.hypot(x-m.x,z-m.z);if(d<m.R)tmp.lerp(heath,smooth(.25,.85,1-d/m.R)*(.35+.5*m2));}
  tmp.lerp(beach,smooth(COAST.y+2.3,COAST.y+.7,hy)*.92).lerp(sand,smooth(COAST.y,COAST.y-3,hy)*.7);}
 const dp=Math.hypot(x-PONDC.x,z-PONDC.z);if(dp<PONDC.r+1.4)tmp.lerp(dp<PONDC.r-.3?mud:sand,smooth(PONDC.r+1.4,PONDC.r-.2,dp)*.85);const dl=Math.hypot(x-LAKEC.x,z-LAKEC.z);if(dl<LAKEC.r+2.2)tmp.lerp(dl<LAKEC.r-.4?mud:sand,smooth(LAKEC.r+2.2,LAKEC.r-.2,dl)*.9);col.push(tmp.r,tmp.g,tmp.b);}
groundGeo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));groundGeo.computeVertexNormals();}
const ground=new THREE.Mesh(groundGeo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:0,map:(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');const im=x.createImageData(128,128);for(let i=0;i<128*128;i++){const v=222+Math.random()*33;im.data[i*4]=v;im.data[i*4+1]=v;im.data[i*4+2]=v;im.data[i*4+3]=255;}x.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(140,140);t.anisotropy=Math.min(MOBILE?4:8,renderer.capabilities.getMaxAnisotropy?renderer.capabilities.getMaxAnisotropy():1);return t;})()}));
ground.receiveShadow=true;scene.add(ground);
/* the piece of ground that is drawn at this place: h its height there, x and z how much it rises for every metre. What lies on the ground (the soft shade under a foot, a print in the snow)
   is laid along it: laid level, it stuck into every slope and ended there in a hard straight line */
const GSL={h:0,x:0,z:0};
function gSlope(x,z){const D=groundGeo.userData,Y=groundGeo.attributes.position.array,n=D.n,q=v=>{const a=Math.abs(v);return a<D.w0?Math.floor(a/D.st):D.n0+Math.floor((a-D.w0)/(2*D.st));},ax=Math.abs(x),az=Math.abs(z);
 if(ax>=D.w1||az>=D.w1){GSL.x=GSL.z=0;GSL.h=gY(x,z);return GSL;}
 const kx=q(x),kz=q(z),wx=kx<D.n0?D.st:2*D.st,wz=kz<D.n0?D.st:2*D.st,i=x<0?D.c-1-kx:D.c+kx,j=z<0?D.c-1-kz:D.c+kz,o=(j*n+i)*3+1,a=Y[o],d=Y[o+3],b=Y[o+n*3],c=Y[o+n*3+3],u=(x-Y[o-1])/wx,v=(z-Y[o+1])/wz;
 if(u+v<=1){GSL.x=(d-a)/wx;GSL.z=(b-a)/wz;GSL.h=a+(d-a)*u+(b-a)*v;}else{GSL.x=(c-b)/wx;GSL.z=(c-d)/wz;GSL.h=c-(c-b)*(1-u)-(c-d)*(1-v);}return GSL;}
const GSN=new THREE.Vector3(),GSZ=new THREE.Vector3(0,0,1);
function gLay(m,x,z){const s=gSlope(x,z);m.quaternion.setFromUnitVectors(GSZ,GSN.set(-s.x,1,-s.z).normalize());return m;}      // for a flat round piece that was made standing up

ground.material.onBeforeCompile=sh=>{sh.uniforms.uEdge=EDGE.u;sh.vertexShader='uniform vec4 uEdge;varying float vEdge;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 vEdge=length(position.xz);if(uEdge.z>0.){float q=min(vEdge,uEdge.w*.98);transformed.y-=uEdge.z*(uEdge.w-sqrt(uEdge.w*uEdge.w-q*q));}`);
 sh.fragmentShader='uniform vec4 uEdge;varying float vEdge;\n'+sh.fragmentShader.replace('#include <fog_fragment>',`#include <fog_fragment>
#ifdef USE_FOG
 gl_FragColor.rgb=mix(gl_FragColor.rgb,${LT.on?'mix(fogColor,uLs.rgb,uLs.a*ltS*ltS*ltS*ltS)':'fogColor'},smoothstep(uEdge.x,uEdge.y,vEdge)*(1.-uEdge.z));
#endif
#ifdef EDGE_CUT
 if(uEdge.z>.02&&vEdge>mix(uEdge.y,uEdge.x*.8,uEdge.z))discard;
#endif
`);};ground.material.customProgramCacheKey=()=>'ground18';   // (the cut at the rim of the land is only compiled in while you look from space: a pixel program that may throw pixels away keeps a phone's chip from skipping the ground hidden behind houses and people)

/* ================= wind shader injection ================= */
const WIND={uTime:{value:0},uWind:{value:1},uJob:{value:new THREE.Vector3(0,0,0)},uCam:{value:new THREE.Vector3(0,9,9)},uSnowG:{value:0}};   // uSnowG: how deep the meadow lies under snow (0..1): blades stand shorter and stiffer
/* soft: 'grass' or 'flower'. Three things used to make the meadow glitter: a blade is a flat strip lit as if it lay on the ground, so its back came out nearly black and every blade that turned
   in the wind (or as you walked round it) blinked from light to dark; far blades are thinner than a dot on the screen; and beside each other they are very light and very dark. Now both faces
   take the same light, the shade is painted on (dark at the root, light at the tip, some blades darker for good), and far away blades grow a little wider and closer in colour. */
const MEADOW=new THREE.Color();
function addWind(mat,strength,whole,soft){
  mat.onBeforeCompile=sh=>{
    if(soft){sh.uniforms.uMead={value:MEADOW};sh.fragmentShader='varying vec2 vGr;\n'+sh.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n normal=normalize(vNormal);\n#if NUM_DIR_LIGHTS > 0\n normal=normalize(normal+directionalLights[0].direction*.13);\n#endif\n geometryNormal=normal;')
      .replace('#include <color_fragment>','#include <color_fragment>\n'+(soft==='grass'?' diffuseColor.rgb*=mix(.16+.86*vGr.x,.6+.36*vGr.x,vGr.y);':''));}
    sh.uniforms.uTime=WIND.uTime;sh.uniforms.uWind=WIND.uWind;sh.uniforms.uJob=WIND.uJob;sh.uniforms.uCam=WIND.uCam;sh.uniforms.uSnowG=WIND.uSnowG;
    sh.vertexShader=(soft?'uniform vec3 uMead;varying vec2 vGr;':'')+'uniform float uTime;uniform float uWind;uniform vec3 uJob;uniform vec3 uCam;uniform float uSnowG;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
#ifdef USE_INSTANCING
 vec3 ip=vec3(instanceMatrix[3][0],instanceMatrix[3][1],instanceMatrix[3][2]);
#else
 vec3 ip=vec3(0.);
#endif
${whole?'':' transformed.y*=1.-uSnowG*.62;\n'} float bend=${whole?'1.0':'(1.-uSnowG*.55)*max(position.y,0.0)*position.y*4.0'}*${strength.toFixed(3)}*uWind;
 float w=sin(uTime*1.3+ip.x*.35+ip.z*.22)+.34*sin(uTime*2.2+ip.x*1.3+ip.z*.7);   // slow enough that a thin tip never moves its own width from one frame to the next (that strobes)
 transformed.x+=w*bend;transformed.z+=w*bend*.45;
${soft?` vGr=vec2(clamp(position.y/.46,0.,1.),smoothstep(${soft==='grass'?'6.,24.':'12.,34.'},length(ip-uCam)));vColor.xyz=mix(vColor.xyz,uMead${soft==='grass'?'':'*1.9'},vGr.y*${soft==='grass'?'.62':'.5'}*(1.-uSnowG));
`:''}${soft==='grass'?' transformed.x*=1.+vGr.y;transformed.y*=1.-.2*vGr.y;\n':''}#ifdef USE_INSTANCING
 { vec2 dj=ip.xz-uJob.xz; float lj=length(dj); float pj=smoothstep(.35,1.15,lj);
   float camH=max(uCam.y-ip.y,0.); float lc=length(ip.xz-uCam.xz); float pc=smoothstep(.9+camH*.15,2.6+camH*.25,lc);
   float k=min(pj,pc); transformed.y*=mix(.12,1.,k);
   vec2 push=lj>.001?dj/lj:vec2(0.); transformed.xz+=push*(1.-pj)*max(position.y,0.)*1.2; }
#endif`);
  };
  mat.customProgramCacheKey=()=>'wind'+strength+(whole?'w':'b')+(soft||'');   // each kind of sway is its own program: never shared by accident
}

/* ================= vegetation ================= */
const OAK=new THREE.Vector3(-.6*(WC+2),0,-.8*(WC+2));OAK.y=gY(OAK.x,OAK.z);
const month=new Date().getMonth();
const SEASONS=['spring','summer','autumn','winter'];const SEASON_DAYS=3;
function seasonInfo(t){const d=Math.floor(((t||Date.now())-Date.UTC(2026,0,1))/864e5);const idx=Math.floor(d/SEASON_DAYS);const i=((idx%4)+4)%4;return {idx,i,name:SEASONS[i],day:((d%SEASON_DAYS)+SEASON_DAYS)%SEASON_DAYS+1};}
const SEASON0=seasonInfo();const AUTUMN=SEASON0.name==='autumn', WINTER=SEASON0.name==='winter';
const dummy=new THREE.Object3D();
function diskPoint(r0,r1){const u=rnd();const r=Math.sqrt(r0*r0+u*(r1*r1-r0*r0));const a=rnd()*TAU;return [Math.sin(a)*r,Math.cos(a)*r];}
function nearOak(x,z,rr){return Math.hypot(x-OAK.x,z-OAK.z)<rr;}
function pondVeg(x,z,m){return Math.hypot(x-PONDC.x,z-PONDC.z)<PONDC.r+m;}
/* every patch of grass, flowers and lavender. userData.veg says which; userData.n0 is how many were planted and never changes (vegSnow alone decides how many are drawn) */
const VEG=[];function vegAdd(o,kind){o.userData.veg=kind;o.userData.n0=o.count;VEG.push(o);}

/* grass */
{const gg=new THREE.PlaneGeometry(.04,.46,1,MOBILE?3:4);gg.translate(0,.23,0);const p=gg.attributes.position;
for(let i=0;i<p.count;i++){const y=p.getY(i),t=y/.46;p.setX(i,p.getX(i)*(1-t*.8));p.setZ(i,t*t*.07);}
const nrm=gg.attributes.normal;for(let i=0;i<nrm.count;i++)nrm.setXYZ(i,0,1,0);
const mat=new THREE.MeshStandardMaterial({roughness:.85,side:THREE.DoubleSide});addWind(mat,.055,false,'grass');
const N=Math.round((MOBILE?14000:17000)*(GFX==='smooth'?.55:GFX==='sharp'?1.15:1));const im=new THREE.InstancedMesh(gg,mat,N);const c=new THREE.Color();
const cols=[LC('#4f8a28'),LC('#66a432'),LC('#7cae3a'),LC('#9aae48'),LC('#428020')];let k=0;MEADOW.setRGB(0,0,0);for(const q of cols)MEADOW.add(q);MEADOW.multiplyScalar(.44/cols.length);
for(let i=0;i<N;i++){const [x,z]=i<10000?diskPoint(0,8.5):diskPoint(8.5,Math.min(WR+6,40));if(nearOak(x,z,.45)){i--;continue;}
dummy.position.set(x,gY(x,z),z);dummy.rotation.set(0,rnd()*TAU,0);const s=R(.6,1.55);dummy.scale.set(1,s,1);c.copy(cols[Math.floor(rnd()*cols.length)]);const sh=Math.sin(i*127.1+3.7)*43758.5453%1;c.multiplyScalar(Math.abs(sh)<.58?.08+Math.abs(sh)*.36:1);   // some blades stand in the shade of others
if(pondVeg(x,z,.38))continue;   // nothing grows in the pond or through its rim (the dice are rolled all the same, so every other blade stands where it always did)
dummy.updateMatrix();im.setMatrixAt(k,dummy.matrix);im.setColorAt(k,c);k++;}
im.count=k;im.receiveShadow=true;scene.add(im);vegAdd(im,'grass');im.userData.lod=[gg,vegBlade(2),vegBlade(1)];im.userData.ld=[14,12];im.userData.vr=Math.min(WR+6,40);im.userData.vc=8.5;}

/* flowers */
function vegBlade(h){const g=new THREE.PlaneGeometry(.04,.46,1,h);g.translate(0,.23,0);const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),t=y/.46;p.setX(i,p.getX(i)*(1-t*.8));p.setZ(i,t*t*.07);}const n=g.attributes.normal;for(let i=0;i<n.count;i++)n.setXYZ(i,0,1,0);return g;}
function flowerGeo(petals,r,k){const segs=petals*(k||(MOBILE?4:6));const pos=[0,.004,0],col=[1,.78,.32];
for(let i=0;i<=segs;i++){const a=i/segs*TAU;const rr=r*(.42+.58*Math.pow(Math.abs(Math.cos(a*petals/2)),.7));pos.push(Math.cos(a)*rr,rr*.18,Math.sin(a)*rr);col.push(1,1,1);}
const idx=[];for(let i=1;i<=segs;i++)idx.push(0,i+1,i);
const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
const n=[];for(let i=0;i<pos.length/3;i++)n.push(0,1,0);g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setIndex(idx);return g;}
function placeFlowers(geo,mat,N,palette,area,hmin,hmax,scaleR){
  if(MOBILE)N=Math.round(N*.7);
  const im=new THREE.InstancedMesh(geo,mat,N);const c=new THREE.Color();let k=0;
  for(let i=0;i<N;i++){const [x,z]=area();if(nearOak(x,z,.5)){i--;continue;}
    dummy.position.set(x,gY(x,z)+R(hmin,hmax),z);dummy.rotation.set(R(-.45,.45),rnd()*TAU,R(-.45,.45));const s=R(scaleR[0],scaleR[1]);dummy.scale.set(s,s,s);c.copy(palette[Math.floor(rnd()*palette.length)]);
    if(pondVeg(x,z,.38))continue;dummy.updateMatrix();im.setMatrixAt(k,dummy.matrix);im.setColorAt(k,c);k++;}
  im.count=k;scene.add(im);vegAdd(im,'flower');return im;}
const fMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7,side:THREE.DoubleSide});addWind(fMat,.035,true,'flower');
const palReg=[LC('#ff8fc2'),LC('#f7a6c9'),LC('#f4efe8'),LC('#f4efe8'),LC('#7aa3ff'),LC('#b9a0ff'),LC('#e8322a'),LC('#ff6b9a')];
const fg5=flowerGeo(5,.05),fg8=flowerGeo(8,.04),fg5b=flowerGeo(5,.05,2),fg8b=flowerGeo(8,.04,2);const vegL=(im,a,b)=>{im.userData.lod=[a,b];im.userData.ld=[14];im.userData.vr=20;im.userData.vc=20;};
vegL(placeFlowers(fg5,fMat,2300,palReg,()=>diskPoint(0,10),.1,.5,[.7,1.35]),fg5,fg5b);
vegL(placeFlowers(fg8,fMat,1500,palReg,()=>diskPoint(10,19),.1,.45,[.8,1.5]),fg8,fg8b);
const glowMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6,side:THREE.DoubleSide,emissive:LC('#3d8dff'),emissiveIntensity:0});addWind(glowMat,.035,true,'flower');
vegL(placeFlowers(fg5,glowMat,1500,[LC('#7ab8ff'),LC('#a8d4ff'),LC('#ffffff'),LC('#5d7dff'),LC('#9bc0ff')],()=>diskPoint(0,13),.08,.42,[.55,1.1]),fg5,fg5b);
/* lavender */
function mergeGeos(list){const pos=[],nor=[],col=[],idx=[];let off=0;for(const {g,c} of list){const p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){pos.push(p.getX(i),p.getY(i),p.getZ(i));nor.push(n.getX(i),n.getY(i),n.getZ(i));col.push(c.r,c.g,c.b);}if(g.index){for(let i=0;i<g.index.count;i++)idx.push(g.index.getX(i)+off);}else{for(let i=0;i<p.count;i++)idx.push(i+off);}off+=p.count;}
const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));o.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));o.setAttribute('color',new THREE.Float32BufferAttribute(col,3));o.setIndex(idx);return o;}
{const spike=new THREE.CylinderGeometry(.011,.022,.17,MOBILE?5:6,MOBILE?2:3);spike.translate(0,.42,0);const stem=new THREE.CylinderGeometry(.003,.004,.36,3);stem.translate(0,.18,0);
const lg=mergeGeos([{g:spike,c:LC('#7d5bd6')},{g:stem,c:LC('#4d6b2e')}]);
const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8});addWind(mat,.04,false);
const centers=[];for(let i=0;i<16;i++)centers.push(diskPoint(1.5,12));
const im=new THREE.InstancedMesh(lg,mat,800);const c=new THREE.Color();let k=0;
for(let i=0;i<800;i++){const ce=centers[i%16];const x=ce[0]+R(-1.2,1.2),z=ce[1]+R(-1.2,1.2);dummy.position.set(x,gY(x,z),z);dummy.rotation.set(R(-.2,.2),rnd()*TAU,R(-.2,.2));const s=R(.75,1.35);dummy.scale.set(s,s,s);const v=R(.75,1.05);c.setRGB(v,v,v);if(pondVeg(x,z,.38))continue;dummy.updateMatrix();im.setMatrixAt(k,dummy.matrix);im.setColorAt(k,c);k++;}
im.count=k;scene.add(im);vegAdd(im,'flower');{const sp2=new THREE.CylinderGeometry(.011,.022,.17,3,1);sp2.translate(0,.42,0);const st2=new THREE.CylinderGeometry(.003,.004,.36,3,1,true);st2.translate(0,.18,0);vegL(im,lg,mergeGeos([{g:sp2,c:LC('#7d5bd6')},{g:st2,c:LC('#4d6b2e')}]));}}
/* snow on the meadow: the grass turns to short pale straw and thins out, flowers and lavender go under. q is the snow cover, 0..1 in steps.
   This is the one place that says how many of each are drawn: thinGrass and the snow both come through here, so nothing is ever lost for spring. */
const STRAW=['#b9a777','#a8996b','#cfc59c','#8f8a5c','#d8d6c2','#9c8f62'];VEG.q=0;
function vegCount(o){const u=o.userData,q=VEG.q||0,f=u.farK==null?1:u.farK;o.count=u.veg!=='grass'?Math.round(u.n0*(1-q)*f):Math.round(u.n0*(u.thinK||1)*(1-.6*q)*f);}
/* the meadow from far off, or not in the picture at all. Every blade and petal (about 190,000 triangles) used to be handed to the drawing chip in full detail every frame, wherever the
   camera stood: from the far end of the village, where a blade is thinner than a dot on the screen, and even with the meadow behind the camera. Now: nothing when it is out of view;
   plainer blades and petals from a little way off (the shapes are too small to tell apart there); thinning out to nothing in the far distance, a few at a time so nothing pops. */
const VEGF={s:new THREE.Sphere(),m:new THREE.Matrix4(),f:new THREE.Frustum(),y0:null};
function vegFar(){if(!VEG.length)return;const cp=camera.position;if(VEGF.y0==null)VEGF.y0=gY(0,0);camera.updateMatrixWorld();VEGF.m.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);VEGF.f.setFromProjectionMatrix(VEGF.m);
 const dh=Math.hypot(cp.x,cp.z),dy=Math.abs(cp.y-VEGF.y0);
 for(const o of VEG){const u=o.userData,R=u.vr||40,d=Math.hypot(Math.max(0,dh-R),dy),grass=u.veg==='grass',f0=grass?110:80,f1=grass?190:150;
  const k=d<=f0?1:d>=f1?0:Math.ceil((1-(d-f0)/(f1-f0))*16)/16;VEGF.s.center.set(0,VEGF.y0,0);VEGF.s.radius=R+9;
  const vis=k>0&&VEGF.f.intersectsSphere(VEGF.s);if(o.visible!==vis)o.visible=vis;if(u.farK!==k){u.farK=k;vegCount(o);}
  if(u.lod&&vis){const L=u.lod,dd=Math.hypot(Math.max(0,dh-(u.vc||R)),dy);let i=0;while(i<L.length-1&&(i?d:dd)>u.ld[i]*((u.li||0)>i?.92:1.08))i++;if(u.li!==i){u.li=i;o.geometry=L[i];}}}}   // (the first step counts from the thick middle of the meadow, the plainest shape only from well outside its last blades: nothing right in front of the camera is ever the plain one)
function vegSnow(q){VEG.q=q;for(const o of VEG){const u=o.userData;
  if(u.veg!=='grass'){vegCount(o);continue;}
  vegCount(o);const ic=o.instanceColor;if(!ic||(!o._g0&&!q))continue;
  if(!o._g0){o._g0=ic.array.slice();const g1=o._g1=new Float32Array(ic.array.length),st=STRAW.map(LC);for(let i=0;i<g1.length;i+=3){const c=st[Math.floor(h2(i,7.3)*st.length)%st.length];g1[i]=c.r;g1[i+1]=c.g;g1[i+2]=c.b;}}
  if(o._gq!==q){o._gq=q;const a=ic.array,g0=o._g0,g1=o._g1;for(let i=0;i<a.length;i++)a[i]=g0[i]+(g1[i]-g0[i])*q;ic.needsUpdate=true;}}}

/* oak */
const oakG=new THREE.Group();oakG.position.copy(OAK);scene.add(oakG);
const barkMat=new THREE.MeshStandardMaterial({color:LC('#3a2b22'),roughness:1});
{const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.22,.4,3.6,10),barkMat);trunk.position.y=1.8;trunk.rotation.z=.05;trunk.castShadow=true;trunk.receiveShadow=true;oakG.add(trunk);
for(let i=0;i<6;i++){const b=new THREE.Mesh(new THREE.CylinderGeometry(.06,.13,1.9,6),barkMat);const a=i/6*TAU+.3;b.position.set(Math.sin(a)*.55,3.1+R(-.2,.4),Math.cos(a)*.55);b.rotation.set(Math.cos(a)*.9,0,-Math.sin(a)*.9);b.castShadow=true;oakG.add(b);}
const lc=AUTUMN?['#d9531e','#e8762a','#f2a33a','#b8321c','#f0c048','#c4441d']:WINTER?['#8a5a2a','#7a4a22','#a0683a']:['#3f6a2a','#527d31','#2f5622','#6a8f3a'];
const N=WINTER?22:62;const im=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),new THREE.MeshStandardMaterial({roughness:.9,flatShading:true}),N);const c=new THREE.Color();
for(let i=0;i<N;i++){const a=rnd()*TAU,r=Math.sqrt(rnd())*2.3;dummy.position.set(Math.sin(a)*r,3.7+R(-.7,1.1)*(1-r/3.2),Math.cos(a)*r);dummy.rotation.set(rnd(),rnd(),rnd());const s=R(.55,1.05);dummy.scale.set(s,s*.85,s);dummy.updateMatrix();im.setMatrixAt(i,dummy.matrix);c.copy(LC(lc[Math.floor(rnd()*lc.length)]));im.setColorAt(i,c);}
im.castShadow=true;im.receiveShadow=true;oakG.add(im);}
/* fallen leaves */
const leafCols=AUTUMN||WINTER?['#d9531e','#e8762a','#f2a33a','#b8321c','#f0c048']:['#5c7d33','#4a6b2a'];
{const N=AUTUMN?420:120;const im=new THREE.InstancedMesh(new THREE.PlaneGeometry(.07,.06),new THREE.MeshStandardMaterial({roughness:.9,side:THREE.DoubleSide}),N);const c=new THREE.Color();
for(let i=0;i<N;i++){const a=rnd()*TAU,r=Math.sqrt(rnd())*3.4;const x=OAK.x+Math.sin(a)*r,z=OAK.z+Math.cos(a)*r;dummy.position.set(x,gY(x,z)+.02+rnd()*.04,z);dummy.rotation.set(-Math.PI/2+R(-.3,.3),0,rnd()*TAU);dummy.scale.set(1,1,1);dummy.updateMatrix();im.setMatrixAt(i,dummy.matrix);c.copy(LC(pick(leafCols)));im.setColorAt(i,c);}
scene.add(im);}
const falling=[];let fallMesh=null;
if(AUTUMN){fallMesh=new THREE.InstancedMesh(new THREE.PlaneGeometry(.08,.065),new THREE.MeshStandardMaterial({roughness:.9,side:THREE.DoubleSide}),36);const c=new THREE.Color();
for(let i=0;i<36;i++){falling.push({x:0,y:-10,z:0,vy:0,ph:Math.random()*TAU,sp:Rn(1,3)});c.copy(LC(pick(leafCols)));fallMesh.setColorAt(i,c);}scene.add(fallMesh);}
function resetLeaf(l){const a=Math.random()*TAU,r=Math.random()*2.2;l.x=OAK.x+Math.sin(a)*r;l.z=OAK.z+Math.cos(a)*r;l.y=OAK.y+Rn(2.6,4.4);l.vy=Rn(.35,.6);}
falling.forEach(l=>{resetLeaf(l);l.y-=Math.random()*3;});

/* distant forest */
{const aSet=Math.atan2(SET.x,SET.z);const cone=new THREE.InstancedMesh(new THREE.ConeGeometry(1.1,4.6,7),new THREE.MeshStandardMaterial({roughness:1,flatShading:true}),260);
const round=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1.6,0),new THREE.MeshStandardMaterial({roughness:1,flatShading:true}),130);
const c=new THREE.Color();const rc=AUTUMN?['#2d3f22','#7a3a1a','#a0521e','#3a4a26','#8a6a22']:['#2d3f22','#3a4a26','#263820'];
let ci=0,ri=0,guard=0;
while((ci<260||ri<130)&&guard++<5000){const a=rnd()*TAU;if(Math.abs(wrapA(a-aSet))<.62)continue;const r=R(24,64);const x=Math.sin(a)*r,z=Math.cos(a)*r;const y=gY(x,z);const s=R(.7,1.9);
if(rnd()<.66&&ci<260){dummy.position.set(x,y+2.1*s,z);dummy.rotation.set(0,rnd()*TAU,0);dummy.scale.set(s,s,s);dummy.updateMatrix();cone.setMatrixAt(ci,dummy.matrix);c.copy(LC(pick(['#1f3020','#26382a','#2a3b22'])));cone.setColorAt(ci,c);ci++;}
else if(ri<130){dummy.position.set(x,y+1.9*s,z);dummy.rotation.set(rnd(),rnd(),rnd());dummy.scale.set(s,s*1.1,s);dummy.updateMatrix();round.setMatrixAt(ri,dummy.matrix);c.copy(LC(pick(rc)));round.setColorAt(ri,c);ri++;}}
cone.count=ci;round.count=ri;scene.add(cone);scene.add(round);}

/* fireflies */
const FF=140;const ffGeo=new THREE.BufferGeometry();const ffPos=new Float32Array(FF*3);const ffSeed=[];
for(let i=0;i<FF;i++){const [x,z]=diskPoint(0,11);ffSeed.push({x,z,y:Rn(.2,1.6),p:Math.random()*TAU,s:Rn(.3,.9)});}
ffGeo.setAttribute('position',new THREE.BufferAttribute(ffPos,3));

/* ================= textures ================= */
function cnv(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
const engB=cnv(512,512),engC=cnv(512,512);
{const b=engB.getContext('2d'),c=engC.getContext('2d');b.fillStyle='#808080';b.fillRect(0,0,512,512);c.fillStyle='#ffffff';c.fillRect(0,0,512,512);
let s=7;const rs=()=>{s=(s*16807)%2147483647;return (s-1)/2147483646;};
for(let i=0;i<80;i++){let x=rs()*512,y=rs()*512,a=rs()*TAU,r=10+rs()*28;const dir=rs()<.5?1:-1;b.beginPath();c.beginPath();b.moveTo(x,y);c.moveTo(x,y);
for(let k=0;k<64;k++){a+=.17*dir;r*=.972;x+=Math.cos(a)*r*.2;y+=Math.sin(a)*r*.2;b.lineTo(x,y);c.lineTo(x,y);}
const w=1.2+rs()*2.4;b.lineWidth=w;c.lineWidth=w;b.strokeStyle='rgba(20,20,20,.9)';c.strokeStyle='rgba(80,72,64,.6)';b.stroke();c.stroke();}}
const engBump=new THREE.CanvasTexture(engB),engCol=new THREE.CanvasTexture(engC);engCol.encoding=THREE.sRGBEncoding;
const mailC=cnv(128,128);{const m=mailC.getContext('2d');m.fillStyle='#161618';m.fillRect(0,0,128,128);m.lineWidth=3.4;m.strokeStyle='#dcdce2';
for(let y=-1;y<=10;y++)for(let x=-1;x<=10;x++){const cx=x*12.8+(y%2?6.4:0),cy=y*12.8;m.beginPath();m.ellipse(cx,cy,8,6,0,0,TAU);m.stroke();}}
const mailTex=new THREE.CanvasTexture(mailC);mailTex.wrapS=mailTex.wrapT=THREE.RepeatWrapping;mailTex.repeat.set(4,3);
function spriteTex(draw){const c=cnv(64,64);draw(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t;}
const TEX={
 heart:spriteTex(x=>{x.fillStyle='#ff6fa5';x.beginPath();x.moveTo(32,54);x.bezierCurveTo(2,32,12,4,32,20);x.bezierCurveTo(52,4,62,32,32,54);x.fill();}),
 z:spriteTex(x=>{x.fillStyle='#e8f1ff';x.font='bold 44px Georgia';x.textAlign='center';x.textBaseline='middle';x.fillText('z',32,32);}),
 puff:spriteTex(x=>{const g=x.createRadialGradient(32,32,2,32,32,30);g.addColorStop(0,'rgba(255,255,255,.85)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);}),
 star:spriteTex(x=>{x.fillStyle='#ffe27a';x.beginPath();for(let i=0;i<10;i++){const r=i%2?11:28,a=i/10*TAU-Math.PI/2;x.lineTo(32+Math.cos(a)*r,32+Math.sin(a)*r);}x.fill();}),
 drop:spriteTex(x=>{x.fillStyle='#a8d8ff';x.beginPath();x.moveTo(32,8);x.bezierCurveTo(46,30,50,40,32,56);x.bezierCurveTo(14,40,18,30,32,8);x.fill();}),
 glow:spriteTex(x=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(200,230,255,.6)');g.addColorStop(1,'rgba(150,200,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);}),
 spark:spriteTex(x=>{x.strokeStyle='#fff6c8';x.lineWidth=5;x.lineCap='round';for(let i=0;i<4;i++){const a=i/4*Math.PI;x.beginPath();x.moveTo(32-Math.cos(a)*26,32-Math.sin(a)*26);x.lineTo(32+Math.cos(a)*26,32+Math.sin(a)*26);x.stroke();}})
};
const ffMat=new THREE.PointsMaterial({size:.09,map:TEX.glow,color:LC('#bfe6ff'),transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,sizeAttenuation:true});
const fireflies=new THREE.Points(ffGeo,ffMat);fireflies.frustumCulled=false;scene.add(fireflies);


/* ================= rig containers ================= */
const K={};
K.anchor=new THREE.Group();scene.add(K.anchor);
K.swing=new THREE.Group();K.anchor.add(K.swing);
K.root=new THREE.Group();K.root.rotation.order='YXZ';K.swing.add(K.root);
K.char=new THREE.Group();K.root.add(K.char);
K.hit=new THREE.Mesh(new THREE.BoxGeometry(.75,1.9,.7),new THREE.MeshBasicMaterial({visible:false}));K.hit.position.y=.95;K.root.add(K.hit);

/* ================= state ================= */
const KS={pos:new THREE.Vector3(.4,0,.6),yaw:0,yawT:0,base:'stand',loc:'meadow',mode:'normal',
 queue:[],cur:null,gesture:null,walking:false,run:false,stepT:0,sleeping:false,lookSkyUntil:0,attendUntil:0,thinking:false,speakingUntil:0,
 grab:new THREE.Vector3(),grabT:new THREE.Vector3(),gv:new THREE.Vector3(),pgv:new THREE.Vector3(),sw:{x:0,z:0,vx:0,vz:0},
 vel:new THREE.Vector3(),tum:new THREE.Vector3(),spin:new THREE.Vector3(),bounced:false,fallenUntil:0,getUpAt:0,launch:false,
 tx:0,tz:0,heldMaxH:0,nextAuto:8,carry:null,lock:null,riding:null,seat:null,fight:null,lookAt:null,practice:false};
const W={night:0,dusk:0,day:1,e:.5,rain:0,rainT:0,snow:0,snowT:0,fog:0,fogT:0,storm:false,flash:0,morning:false,hr:12,weather:'clear'};
const S={needs:{energy:80,social:55,fun:60,comfort:75,hunger:85,thirst:90},friendship:8,emo:null,char:0,health:100,dead:null};
let lastUser=-999;const userAct=()=>{lastUser=T;};
let T=0,RT=0,SKEW=0;function NOW(){return Date.now()+SKEW;}
const WATCH={on:false,speed:1,touch:-99,shot:0,shotT:0,barT:0,warned:0};
const PIP={active:false,video:null,stream:null,w:640,h:360};

/* ================= emotions ================= */
const EMO={heartbroken:['Heartbroken','#7a6cff','💔'],confused:['Confused','#b7a8ff','😕'],despair:['In despair','#5a5a8a','😞'],hopeful:['Hopeful','#9fe0c0','🙂'],awe:['In awe','#c8e0ff','🤩'],grieving:['Grieving','#6a7a9a','😢'],content:['Content','#9fdcff','🙂'],happy:['Happy','#ffd27a','😊'],joyful:['Joyful','#ffe08a','😄'],amused:['Amused','#ffc36b','😆'],touched:['Touched','#ff9fc4','🥹'],curious:['Curious','#8ff0d8','🤔'],peaceful:['Peaceful','#a8c8ff','😌'],excited:['Excited','#ffb24a','🤩'],proud:['Proud','#ffcf5a','😎'],sad:['Sad','#6f8cff','😢'],lonely:['Lonely','#8a86ff','🥺'],annoyed:['Annoyed','#ff9a5c','😒'],angry:['Angry','#ff4a3a','😠'],scared:['Scared','#cfd8ff','😨'],dizzy:['Dizzy','#d8a6ff','😵‍💫'],sleepy:['Sleepy','#7aa0c8','😴'],embarrassed:['Embarrassed','#ff8fa0','😳'],hurt:['Hurt','#c98fff','🤕'],surprised:['Surprised','#fff0b0','😮'],loving:['In love','#ff6f9a','🥰'],grateful:['Grateful','#ffd08a','🙏'],
 guilty:['Guilty','#9a8fb8','😔'],ashamed:['Ashamed','#b88a9a','😣'],regretful:['Regretful','#8a9ab8','😔'],disgusted:['Disgusted','#9ab86a','🤢'],contemptuous:['Contemptuous','#b89a6a','😤'],hateful:['Full of hatred','#a8202a','😡'],resentful:['Resentful','#c0704a','😒'],bitter:['Bitter','#a0804a','😑'],jealous:['Jealous','#6ab86a','😒'],suspicious:['Suspicious','#a0a0c0','🤨'],betrayed:['Betrayed','#7a5a9a','💔'],
 indifferent:['Indifferent','#a0a8b0','😐'],numb:['Numb','#8a9098','😶'],bored:['Bored','#b0b8c0','🥱'],anxious:['Anxious','#c8d0f0','😟'],overwhelmed:['Overwhelmed','#b8a8e8','😩'],frustrated:['Frustrated','#ff8a5c','😤'],conflicted:['Conflicted','#c0a8d8','😕'],defiant:['Defiant','#ff7a4a','😤'],determined:['Determined','#ffb84a','😠'],smug:['Smug','#ffc070','😏'],relieved:['Relieved','#a8e8c8','😮‍💨'],nostalgic:['Nostalgic','#d8b8a0','🥲'],
 tender:['Tender','#ffb0c8','🥰'],longing:['Longing','#d890b8','🥺'],desire:['Desire','#ff5a8a','😏'],aroused:['Aroused','#ff4a78','😳']};
const EMO_NOTE='Feelings are layered and can be ugly or uncomfortable: guilt, shame, regret, disgust, contempt, hatred, resentment, bitterness, jealousy, suspicion, betrayal, indifference, numbness, boredom, anxiety, being overwhelmed, frustration, conflicted feelings, defiance, determination, smugness, relief, nostalgia, tenderness, longing, desire. He can feel two things at once (guilty but relieved; drawn to someone and ashamed of it). Use the feel tool with a blend and a short honest word for the mix when it fits. Let it change what he says, what he does, and who he avoids. Don\'t announce the feeling; show it.';
function baselineEmo(){const n=S.needs;if(KS.sleeping)return 'sleepy';if(n.energy<22)return 'sleepy';if(n.social<22)return 'lonely';const avg=(n.energy+n.social+n.fun+n.comfort)/4;if(avg<34)return 'sad';if(S.char>.5)return 'annoyed';if(avg>72)return 'happy';if(W.night>.6)return 'peaceful';return 'content';}
function emotion(){if(S.emo&&S.emo.until>NOW())return S.emo;return {name:baselineEmo(),i:1};}
function setEmotion(name,i=2,dur=60){if(!EMO[name])return;S.emo={name,i:clamp(Math.round(i)||2,1,3),until:NOW()+dur*1000};saveSoon();}
const friendWord=f=>f<-40?'hurt and wary of them':f<-10?'a bit guarded with them':f<15?'still getting to know them':f<40?'friendly':f<70?'good friends':'close friends';
function addFriend(d){S.friendship=clamp(S.friendship+d,-100,100);}
function needWord(v){return v>75?'high':v>50?'okay':v>25?'low':'very low';}
/* a full bar means a full stomach, so these two are never told as "high" or "low" */
function hunWord(v){return v>75?'well fed':v>50?'not hungry':v>25?'getting hungry':'very hungry';}
function thiWord(v){return v>50?'not thirsty':v>25?'getting thirsty':'very thirsty';}

/* ================= particles ================= */
const POOL=[];for(let i=0;i<90;i++){const m=new THREE.SpriteMaterial({transparent:true,depthWrite:false});const s=new THREE.Sprite(m);s.visible=false;scene.add(s);POOL.push({s,life:0,max:1,vel:new THREE.Vector3(),size:.2,grow:0,drag:1});}
function emit(kind,pos,vel,life,size,color,grow=0,drag=.98){const p=POOL.find(p=>p.life<=0);if(!p)return;p.s.material.map=TEX[kind];p.s.material.color.set(color||'#ffffff');p.s.material.blending=kind==='glow'||kind==='spark'?THREE.AdditiveBlending:THREE.NormalBlending;p.s.material.needsUpdate=true;p.s.position.copy(pos);p.vel.copy(vel);p.life=p.max=life;p.size=size;p.grow=grow;p.drag=drag;p.s.visible=true;p.s.scale.set(size,size,size);}
function updParticles(dt){for(const p of POOL){if(p.life<=0)continue;p.life-=dt;if(p.life<=0){p.s.visible=false;continue;}p.s.position.addScaledVector(p.vel,dt);p.vel.multiplyScalar(Math.pow(p.drag,dt*60));p.size+=p.grow*dt;p.s.scale.set(p.size,p.size,p.size);const a=p.life/p.max;p.s.material.opacity=Math.min(1,a*2.5)*Math.min(1,(1-a)*8+.2);}}
const headPos=new THREE.Vector3();
function headWorld(){if(!CH.ready)return headPos.copy(K.anchor.position).setY(K.anchor.position.y+1.75);CH.bones.Head.updateWorldMatrix(true,false);return headPos.set(0,.16,0).applyMatrix4(CH.bones.Head.matrixWorld);}
function bodyCenter(){if(!CH.ready)return K.anchor.position.clone().add(new THREE.Vector3(0,1,0));CH.bones.spine_01.updateWorldMatrix(true,false);return new THREE.Vector3().setFromMatrixPosition(CH.bones.spine_01.matrixWorld);}
const dizzyStars=[0,1,2].map(()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX.star,transparent:true,depthWrite:false}));s.scale.set(.09,.09,.09);s.visible=false;scene.add(s);return s;});
function hearts(n=7,at){const h=(at||headWorld()).clone();for(let i=0;i<n;i++)emit('heart',h.clone().add(new THREE.Vector3(Rn(-.15,.15),.1,Rn(-.15,.15))),new THREE.Vector3(Rn(-.35,.35),Rn(.5,.95),Rn(-.35,.35)),Rn(1.3,2),Rn(.07,.12));}
function blood(p,n=10){if(!SET_MATURE)return;for(let i=0;i<n;i++)emit('drop',p.clone().add(new THREE.Vector3(Rn(-.08,.08),Rn(-.05,.1),Rn(-.08,.08))),new THREE.Vector3(Rn(-1.3,1.3),Rn(.6,2.4),Rn(-1.3,1.3)),Rn(.5,.9),Rn(.04,.07),pick(['#8a0d0d','#a3150f','#6e0a0a']),0,.96);}
function dust(p,n=10){for(let i=0;i<n;i++)emit('puff',p.clone().add(new THREE.Vector3(Rn(-.3,.3),.05,Rn(-.3,.3))),new THREE.Vector3(Rn(-.9,.9),Rn(.2,.7),Rn(-.9,.9)),Rn(.7,1.2),Rn(.2,.35),'#d8c8a8',.5,.93);}
function poof(p,n=18,col='#ffffff'){for(let i=0;i<n;i++)emit('puff',p.clone().add(new THREE.Vector3(Rn(-.4,.4),Rn(0,.8),Rn(-.4,.4))),new THREE.Vector3(Rn(-1.2,1.2),Rn(.2,1.4),Rn(-1.2,1.2)),Rn(.6,1.1),Rn(.3,.55),col,.8,.92);for(let i=0;i<10;i++)emit('spark',p.clone().add(new THREE.Vector3(0,.5,0)),new THREE.Vector3(Rn(-2,2),Rn(0,2.5),Rn(-2,2)),Rn(.4,.9),.09,'#fff6c8',0,.92);}

