/* ================= the sun can be pulled down =================
   The sun hangs in the sky out past the ocean, and the moon after it. Put a finger on it and pull: as it comes down it gets later in the day, the sky
   turns red over the water, and when it is all the way under, night falls and the moon comes up. Pull the moon down and the morning comes. It stays
   level with the finger the whole way. "Time of day" among the powers stays as it was. When the time is not the real one, a "Live time" button in the
   row under his name hands the sky back to the real clock. Nothing of this is saved.
   PRESETS gains one entry, 'pick'; SKD.h is the hour that was picked and SKD.at when, and from there the clock runs on as it always does.
   Two directions are kept apart: where the sun is SEEN (SU.uSunDir, SU.uMoonDir: over the ocean) and where the light FALLS from (sunDirFor, skMoonL). ================= */
const SKD={ix:PRESETS.length,h:12,at:0,drag:null,to:null,pill:null,sh:0,th:null,ease:false,dir:new THREE.Vector3(),a:new THREE.Vector3(),b:new THREE.Vector3()};
const SKV={M:.125,U:.08,D:.085,sun:0,moon:.125};                                     // how high it stands at noon, how deep it goes, how far to pull below the water, and where over the ocean (radians)
PRESETS.push('pick');PLABEL.push('Your time');PICON.push('🌗');
function skHour(){return presetIdx===SKD.ix?(((SKD.h+(NOW()-SKD.at)/36e5)%24)+24)%24:sunState().hr;}
/* where in the day or the night an hour is: {d: day?, f: 0..1 from horizon to horizon} */
function skPart(h){const di=dayInfo(new Date(NOW()));if(h>=di.rise&&h<=di.set)return {d:true,f:(h-di.rise)/di.len};return {d:false,f:(h>di.set?h-di.set:h+24-di.set)/(24-di.len)};}
{const _ss=sunState;sunState=function(){if(presetIdx!==SKD.ix)return _ss();const hr=skHour(),p=skPart(hr);return {t:(p.d?0:Math.PI)+p.f*Math.PI,hr,morning:hr<12.4};};}
/* the light: as high as it ever was at every hour, and from where it always came: over your shoulder in the morning, from the side at noon, from the sea at sunset. (For a while it
   came from the ocean all day, where the sun is seen; then everyone stood with their back to it and looked flat.) Never quite from behind them, so faces and walls keep a light and a dark side. */
function skTh(t){const f=t/Math.PI;return f<=1?clamp(Math.atan2(.72*Math.sin(t),-Math.cos(t)),.08,2.15):.08+2.07*(f-1);}
{const _sd=sunDirFor;sunDirFor=function(t){const y=_sd(t).y,k=Math.sqrt(Math.max(0,1-y*y)),a=SKD.ease&&SKD.th!=null?SKD.th:skTh(((t%(2*Math.PI))+2*Math.PI)%(2*Math.PI));return SET.clone().multiplyScalar(Math.cos(a)*k).addScaledVector(SOUTH,Math.sin(a)*k).addScaledVector(UP,y);};}
/* moonlight falls from the left and high enough to give things a shape, whatever the moon itself is doing over the water */
function skMoonL(f,out){f=clamp(f,0,1);const a=-1.75+.85*f,y=.4+.12*Math.sin(f*Math.PI),k=Math.sqrt(1-y*y);return out.copy(SET).multiplyScalar(Math.cos(a)*k).addScaledVector(SOUTH,Math.sin(a)*k).addScaledVector(UP,y);}
/* what is seen: how high over the water the sun and the moon stand at a given part of the day */
function skSunE(p){if(p.d)return SKV.M*(1-Math.pow(Math.abs(2*p.f-1),2.6));const n=24-dayInfo(new Date(NOW())).len,h=Math.min(p.f,1-p.f)*n;return -.12*Math.min(1,h/.8);}
function skMoonE(p){return p.d?-.12:-SKV.U+(SKV.M*.94+SKV.U)*(1-Math.pow(Math.abs(2*p.f-1),6));}
function skAim(th,e,out){const k=Math.cos(e);return out.copy(SET).multiplyScalar(Math.cos(th)*k).addScaledVector(SOUTH,Math.sin(th)*k).addScaledVector(UP,Math.sin(e));}
/* the other way round: it has been pulled to this height; what time is it? (late: on its way down) */
function skWhen(sun,e,late){const di=dayInfo(new Date(NOW())),n=24-di.len;let u,f0,end;
 if(sun){u=Math.pow(clamp(1-Math.max(e,0)/SKV.M,0,1),1/2.6);const f=late?.5+.5*u:.5-.5*u;return e>=0||!late?di.rise+f*di.len:di.set+1.7*Math.min(1,-e/SKV.D);}
 u=Math.pow(clamp(1-(Math.max(e,0)+SKV.U)/(SKV.M*.94+SKV.U),0,1),1/6);const f=late?.5+.5*u:.5-.5*u,h=di.set+f*n;return e>=0||!late?h:h+(di.set+n+1.9-h)*Math.min(1,-e/SKV.D);}
function skSet(h){SKD.h=((h%24)+24)%24;SKD.at=NOW();if(presetIdx!==SKD.ix){presetIdx=SKD.ix;envTimer=0;}skLabel();}
function skLive(){SKD.to=null;presetIdx=0;envTimer=0;skLabel();skPill();}
function skLabel(){const b=document.getElementById('pTime');if(b&&b.firstChild)b.firstChild.nodeValue=PICON[presetIdx];const l=document.getElementById('pTimeLbl');if(l)l.textContent=PLABEL[presetIdx];}
function skClock(h){const m=Math.floor((h*60)%60),q=Math.floor(h)%24;return ((q+11)%12+1)+':'+String(m).padStart(2,'0')+(q<12?' am':' pm');}

/* ---------- the hand ---------- */
const skOff=()=>DRM.on||SPACE.on||(SPACE.alt||0)>2||S.dead||INSPECT.on||startOpen||!running||WATCH.on;
function skScreen(dir){const v=SKD.b.copy(dir).multiplyScalar(300);camera.updateMatrixWorld();camera.getWorldDirection(SKD.dir);if(v.dot(SKD.dir)<=0)return null;v.add(camera.position).project(camera);return [(v.x*.5+.5)*innerWidth,(-v.y*.5+.5)*innerHeight];}
function skElev(x,y){return Math.asin(clamp(SKD.b.set(x/innerWidth*2-1,-(y/innerHeight)*2+1,.5).unproject(camera).sub(camera.position).normalize().y,-1,1));}
/* is there a sun (or a moon) under this finger? */
function skUp(x,y){if(skOff()||armed)return null;const p=skPart(skHour()),sun=p.d,e=sun?skSunE(p):skMoonE(p);if(e<-.05)return null;const s=skScreen(skAim(sun?SKV.sun:SKV.moon,e,SKD.a));if(!s)return null;
 if(Math.hypot(s[0]-x,s[1]-y)>78)return null;if(hitGround(x,y)||hitObj(x,y)||hitKnight(x,y))return null;return {sun,e,x:s[0],y:s[1],late:p.f>=.5};}
addEventListener('pointerdown',e=>{try{if(e.target!==canvas||ptrs.size||SKD.drag)return;const g=skUp(e.clientX,e.clientY);if(!g)return;e.stopPropagation();e.preventDefault();try{audioInit();}catch(_){}
  SKD.to=null;SKD.drag={id:e.pointerId,x0:e.clientX,y0:e.clientY,sun:g.sun,sx:g.x,sy:g.y,e0:g.e,e:g.e,late:g.late,p0:presetIdx,ph:SKD.h,pa:SKD.at,go:0};controls.azV=controls.elV=0;controls.lastTouch=T;userAct();closeMenu();}catch(er){softErr('sun grab',er);}},true);
addEventListener('pointermove',e=>{const d=SKD.drag;if(!d||d.id!==e.pointerId)return;e.stopPropagation();try{const dy=e.clientY-d.y0;if(!d.go){if(Math.abs(dy)<6)return;d.go=1;}
  controls.lastTouch=T;d.dy=dy;d.e=skElev(d.sx,d.sy+dy);if(d.e<d.e0-.003)d.late=true;skSet(skWhen(d.sun,d.e,d.late));skPill();}catch(er){softErr('sun drag',er);}},true);
for(const n of ['pointerup','pointercancel'])addEventListener(n,e=>{const d=SKD.drag;if(!d||d.id!==e.pointerId)return;e.stopPropagation();SKD.drag=null;try{if(d.go&&Math.abs(d.dy)<10){presetIdx=d.p0;SKD.h=d.ph;SKD.at=d.pa;envTimer=0;skLabel();}   // let go where it was: nothing has changed
  else if(d.go&&d.late&&d.e<-SKV.D*.25)SKD.to=skWhen(d.sun,-SKV.D,true);skPill();}catch(er){softErr('sun drop',er);}},true);                                      // let go under the water: the rest of the way it goes by itself

/* ---------- back to the real time: a button in the row under his name, there only while the time is not the real one ---------- */
function skPill(){try{const bar=CAM17.bar;if(!bar)return;let p=SKD.pill;if(!p){if(presetIdx===0)return;const st=document.createElement('style');st.textContent='#skPill{position:relative;border:0;border-radius:999px;font:800 11px/22px Nunito,system-ui;height:22px;padding:0 8px;background:rgba(255,255,255,.8);color:#24303c;display:none;white-space:nowrap;cursor:pointer;pointer-events:auto;font-variant-numeric:tabular-nums;-webkit-tap-highlight-color:transparent}#skPill.on{display:block}#skPill::after{content:"";position:absolute;inset:-11px -6px}';document.head.appendChild(st);
   p=SKD.pill=document.createElement('button');p.id='skPill';p.setAttribute('aria-label','Back to live time');p.addEventListener('pointerdown',e=>e.stopPropagation());p.addEventListener('click',e=>{e.stopPropagation();userAct();skLive();});}
  if(p.parentNode!==bar)bar.appendChild(p);p.classList.toggle('on',presetIdx!==0&&running&&!startOpen);const t=SKD.drag?skClock(skHour()):'🕰️ Live';if(p.textContent!==t)p.textContent=t;}catch(e){softErr('time button',e);}}   // while the sun is in your hand it tells the hour

{const _uw=updWorld;updWorld=function(dt){let p=null;try{if(SKD.to!=null){const h=skHour();let g=((SKD.to-h)%24+24)%24;if(g>12)g-=24;if(Math.abs(g)<.02||presetIdx!==SKD.ix)SKD.to=null;else skSet(h+g*Math.min(1,dt*3.2));}
   const s=sunState(),w=skTh(s.t);p=skPart(presetIdx===0||presetIdx===SKD.ix?skHour():s.hr);if(SKD.th==null||!isFinite(SKD.th))SKD.th=w;SKD.th+=(w-SKD.th)*Math.min(1,dt*2.5);
   const n=s.t>Math.PI?s.t/Math.PI-1:-1;p={d:n<0,f:n<0?s.t/Math.PI:n};skMoonL(p.d?(p.f<.5?1:0):p.f,SU.uMoonDir.value);SKD.ease=true;}catch(e){}
  let r;try{r=_uw.apply(this,arguments);}finally{SKD.ease=false;}
  try{if(p){skAim(SKV.sun,skSunE(p),SU.uSunDir.value);skAim(SKV.moon,skMoonE(p),SU.uMoonDir.value);}
   if((SKD.drag||SKD.to!=null)&&RT-SKD.sh>.12){SKD.sh=RT;renderer.shadowMap.needsUpdate=true;}if(RT-(SKD.pT||0)>.5){SKD.pT=RT;if(presetIdx!==0||SKD.pill)skPill();}}catch(e){softErr('sun',e);}return r;};}
/* ================= finding people by age ================= */
const AGQ={k:'all',G:[['all','All'],['baby','Babies'],['child','Children'],['teen','Teens'],['young','18–35'],['mid','36–59'],['old','60+']]};
function agOf(o){if(isBaby(o))return 'baby';if(isKid(o))return 'child';if(o.spec.age_stage==='teen')return 'teen';const a=ageOf(o);return a<13?'child':a<18?'teen':a<36?'young':a<60?'mid':'old';}
function agRow(){const el=document.getElementById('vbook'),box=el&&el.querySelector('#vbFind');if(!box)return;let r=box.querySelector('#vbAge');
 if(!r){if(!document.getElementById('agCss')){const s=document.createElement('style');s.id='agCss';s.textContent='#vbAge{display:flex;flex-wrap:wrap;gap:6px;padding:8px 0 0}#vbAge button{border:0;border-radius:999px;padding:0 11px;height:34px;font:800 13px Nunito,system-ui;background:rgba(127,127,127,.14);color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}#vbAge button.on{background:var(--accent,#3f8f5a);color:#fff}#vbAge i{font-style:normal;opacity:.6;margin-left:4px;font-weight:700}';document.head.appendChild(s);}
  r=document.createElement('div');r.id='vbAge';r.setAttribute('role','group');r.setAttribute('aria-label','Search by age');box.appendChild(r);r.addEventListener('click',e=>{const b=e.target.closest('[data-ag]');if(!b)return;e.stopPropagation();AGQ.k=b.dataset.ag;try{qolFilter();const bd=el.querySelector('#vbBody');if(bd)bd.scrollTop=0;}catch(er){softErr('ages',er);}});}
 r.style.display=VB_TAB==='people'?'':'none';if(VB_TAB!=='people')return;const n={all:0};for(const o of people()){const k=agOf(o);n[k]=(n[k]||0)+1;n.all++;}
 const h=AGQ.G.map(([k,l])=>`<button data-ag="${k}" class="${AGQ.k===k?'on':''}" aria-pressed="${AGQ.k===k}">${l}<i>${n[k]||0}</i></button>`).join('');if(r.__h!==h){r.__h=h;r.innerHTML=h;}}
{const _qf=qolFilter;qolFilter=function(){_qf.apply(this,arguments);try{agRow();if(VB_TAB!=='people'||AGQ.k==='all')return;const body=document.querySelector('#vbook #vbBody'),inp=document.querySelector('#vbFind input');if(!body)return;const by=new Map(people().map(o=>[String(o.id),o]));let n=0;
  for(const c of body.querySelectorAll('.vbCard')){if(c.style.display==='none')continue;const b=c.querySelector('[data-id]'),o=b&&by.get(b.dataset.id);if(!o||agOf(o)!==AGQ.k)c.style.display='none';else n++;}
  let none=body.querySelector('#vbNone');if(!n){if(!none){none=document.createElement('div');none.id='vbNone';none.className='empty';body.appendChild(none);}const q=(inp&&inp.value||'').trim();none.textContent=q?'Nobody of that age called “'+q+'”.':'Nobody of that age lives here right now.';}else if(none)none.remove();}catch(e){softErr('ages',e);}};}
setTimeout(()=>{try{Object.assign(window.__JOB,{SKD,SKV,skSet,skLive,skHour,AGQ,agOf});}catch(e){}},0);
