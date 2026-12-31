/* ================= main loop ================= */
const DPR_MAX=Math.min(window.devicePixelRatio||1,GFX==='smooth'?1.5:GFX==='sharp'?3:(MOBILE?2.5:2));const PIX_BUDGET=GFX==='smooth'?1.3e6:GFX==='sharp'?6e6:(MOBILE?2.7e6:2.4e6);const DPR_MIN=GFX==='sharp'?Math.min(2,DPR_MAX):GFX==='smooth'?1:(MOBILE?1.2:1);let dprCap=DPR_MAX,dprCur=dpr,ftAvg=16.7,dprT=0,slowN=0,fastN=0;
function fitDpr(w,h){return Math.max(DPR_MIN,Math.min(dprCap,Math.sqrt(PIX_BUDGET/(w*h))));}
dprCur=Math.max(DPR_MIN,Math.min(DPR_MAX,GFX==='sharp'?3:MOBILE?1.75:2,Math.sqrt(PIX_BUDGET/Math.max(1,innerWidth*innerHeight))));
/* setting the size of the picture wipes it, even when the size is the same: the screen went black for a frame whenever the keyboard came or went, or when a warm phone was given a softer
   picture right after a frame was drawn. So: the same size is left alone, and after a real change the frame is drawn again before anybody sees it. */
const CNV={blank:0,k:''};
{const f=renderer.setSize;renderer.setSize=function(w,h,st){const k=w+'|'+h+'|'+renderer.getPixelRatio();if(k===CNV.k&&st===false)return;CNV.k=k;f.apply(this,arguments);if(CNV.blank)return;CNV.blank=1;
 Promise.resolve().then(()=>{if(!CNV.blank)return;CNV.blank=0;try{if(running&&!document.hidden)render();}catch(e){}});};}
function resize(){if(PIP.active){renderer.setPixelRatio(1);renderer.setSize(PIP.w,PIP.h,false);camera.aspect=PIP.w/PIP.h;camera.fov=44;camera.updateProjectionMatrix();if(composer){composer.setPixelRatio(1);composer.setSize(PIP.w,PIP.h);}return;}const w=innerWidth,h=innerHeight;dprCur=Math.min(dprCur,fitDpr(w,h));if(!(dprCur>0))dprCur=fitDpr(w,h);if(QG.lad){const keep=QG.lad[QG.lvl];QG.lad=qgLadder();QG.lvl=qgNear(Math.min(keep,dprCur));dprCur=QG.lad[QG.lvl];QG.hold=Math.max(QG.hold,1500);qgReset();}renderer.setPixelRatio(dprCur);renderer.setSize(w,h,false);const a=w/h;camera.aspect=a;CAMFOV=clamp(45+(.75-a)*38,40,56);camera.fov=CAMFOV;camera.updateProjectionMatrix();if(composer){composer.setPixelRatio(dprCur);composer.setSize(w,h);}document.documentElement.classList.toggle('big',Math.min(w,h)>=600);document.documentElement.classList.toggle('wide',a>1.05);}
function fpsTick(dtms){if(!FPSM.on)return;if(!FPSM.el){FPSM.el=document.createElement('div');FPSM.el.id='fpsM';document.body.appendChild(FPSM.el);}FPSM.n++;FPSM.t+=dtms;if(FPSM.t>500){const f=FPSM.n*1000/FPSM.t;FPSM.el.textContent=Math.round(f)+' fps · '+dprCur.toFixed(2)+'x'+(HEAT.on?' · '+heatText():'');FPSM.el.style.color=f<28?'#ff6b6b':f<45?'#ffd166':'#7dff9a';FPSM.n=0;FPSM.t=0;}}
/* how hard the phone works. The governor below only ever asked "are the frames on time?", and as long as they were it climbed to the sharpest picture: a phone that just manages
   is a phone that runs flat out, and gets hot. Now the work itself is measured: every few seconds the game waits once for the drawing chip to finish the frame it was just handed
   and notes how long that took. With "Keep cool" on, the chip should stand idle for about half of every frame: above that the picture goes one step softer (never below a floor
   that still looks right), and it only goes sharper again when there is plainly room. The numbers are in the frame meter and in the bug report. */
const HEAT={on:MOBILE&&!window.__noHeat,g:[],med:-1,js:0,t:0,hot:0,px:new Uint8Array(4),lvlAt:-2,n:0,w:0};
function heatProbe(){const ts=performance.now();if(!HEAT.on||ts<HEAT.t||document.hidden||PIP.active||!QG.lad||SHY.on||SHY.cam)return;HEAT.t=ts+(HEAT.g.length<3?1500:4000);
 try{const gl=renderer.getContext();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,HEAT.px);}catch(e){HEAT.on=false;return;}
 const w=performance.now()-ts;HEAT.w=w;if(!(w>=0)||w>400)return;                    // (a wait that long is something else: a tab coming back, a first-time compile)
 if(HEAT.lvlAt!==QG.lvl){HEAT.lvlAt=QG.lvl;HEAT.g.length=0;HEAT.hot=0;}
 const a=HEAT.g;a.push(w);if(a.length>5)a.shift();const s=a.slice().sort((x,y)=>x-y);HEAT.med=s[s.length>>1];HEAT.n++;
 if(!COOL.on||!coolPaced()||a.length<3||QG.probe)return;const per=1000/(COOL.rate||30);
 if(HEAT.med>per*.52&&QG.lvl<qgNear(1.2)||QG.lad[QG.lvl]>1.25&&ts-QG.t0>15000&&heatLoad(HEAT.med)>(QG.b>=0&&QG.lvl>=qgFree()?.92:.72)){   // (the first seconds in the village are busy ones: they say nothing about warmth)
 if(++HEAT.hot>=2){HEAT.hot=0;qgLevel(QG.lvl+1);QG.upBack=Math.min(QG.upBack*2,9e5);QG.upAt=ts+QG.upBack;}}else HEAT.hot=0;}
// how much of each frame's time everything together takes, the game's own work and the chip's: 0 idle, 1 flat out
function heatLoad(g){return (Math.max(0,HEAT.js)+Math.max(0,g))*(COOL.rate||30)/1000;}
// may the picture go one step sharper? With "Keep cool" on, only if the chip would still idle for more than half of each frame afterwards. Beyond the step where fine things stand still, a finer
// picture is a luxury that is paid for with warmth: there the whole of the work counts, and nearly half of every frame has to stay free (or all that the game saves would go into more dots)
function heatRoom(){if(SHY.on||SHY.cam)return false;if(!HEAT.on||!COOL.on||QG.lvl<1)return true;if(HEAT.g.length<3||HEAT.lvlAt!==QG.lvl)return false;const L=QG.lad,n=L[QG.lvl-1],k=n/L[QG.lvl],as=QG.b>=0,g=as?HEAT.med+qgPay(QG.lvl-1,QG.lvl):HEAT.med*k*k,fr=as&&QG.lvl>qgFree();
 return g<1000/(COOL.rate||30)*(fr?.5:.42)&&!(n>1.25&&heatLoad(g)>(fr?.85:.55));}   // (where dots are as good as free they do not have to wait for quite so much room)
// could it be 30 pictures a second again? As far as the measured work goes
function heatFit(){return (Math.max(0,HEAT.js)+Math.max(0,HEAT.med))*30<1000;}
function heatText(){return 'work '+(HEAT.js>0?HEAT.js.toFixed(1):'?')+'+'+(HEAT.med>=0?HEAT.med.toFixed(1):'?')+' of '+(1000/(coolPaced()?COOL.rate||30:60)).toFixed(0)+' ms';}
/* quality governor: counts late frames against the pace we asked for; drops fast, climbs rarely, remembers what failed.
   It used to judge a phone by its busiest half minute, the one right after the village has been opened, and gave up on 30 pictures a second when one in five came a sixtieth late - and since a visit lasts a few minutes, that was
   that until the end of it, at the softest picture as well, although on that phone the softer picture saved nothing at all. So now: nothing is judged while the village settles in; a softer picture is only chosen where
   it really spares the drawing chip something (b: what a million dots cost on this very phone, measured behind the start menu, 91-ready.js); and 20 pictures a second are for a phone that cannot manage 23, not for one that stumbles. */
const QG={lad:null,lvl:-1,map0:2048,winT:0,iv:[],clean:0,bad:0,low:0,hold:3000,probe:null,upAt:0,upBack:60000,rAt:0,rBack:60000,lBack:20000,r60Fail:0,changes:0,kept:0,b:-1,t0:0,L:[]};
/* how much sooner (thousandths of a second) the chip is done with a picture at rung b than at the sharper rung a; while the price is not known a softer picture is taken to be worth it */
function qgPay(a,b){const L=QG.lad,p=L[a],q=L[Math.min(b,L.length-1)];return QG.b<0?9:(p*p-q*q)*innerWidth*innerHeight/1e6*QG.b;}
/* the sharpest rung whose dots are as good as free: about a thousandth of a second more, all of them together, than at the rung where fine things stand still */
function qgFree(){const n=qgNear(1.2);if(QG.b<0)return n;let i=0;while(i<n&&qgPay(i,n)>1.2)i++;return i;}
/* what was decided and when, for the visit's record */
function qgNote(){if(QG.t0&&QG.L.length<12)QG.L.push([Math.round((performance.now()-QG.t0)/1000),COOL.rate,+dprCur.toFixed(2)]);}
function qgLadder(){const top=Math.min(fitDpr(innerWidth,innerHeight),MOBILE&&GFX==='auto'?(COOL.on?1.7:2):DPR_MAX),L=[+top.toFixed(2)];for(let d=top*.85;d>DPR_MIN*1.1;d*=.85)L.push(+d.toFixed(2));if(L[L.length-1]>DPR_MIN+.04)L.push(DPR_MIN);if(GFX==='auto')L.push(+Math.max(.9,L[L.length-1]*.85).toFixed(2));return L;}
function qgNear(v){let b=0;for(let i=1;i<QG.lad.length;i++)if(Math.abs(QG.lad[i]-v)<Math.abs(QG.lad[b]-v))b=i;return b;}
function qgReset(){QG.winT=0;QG.iv=[];}
function qgIdle(){return HEAT.on&&HEAT.g.length>=3&&HEAT.lvlAt===QG.lvl&&HEAT.med>=0&&HEAT.med<1000/(COOL.rate||30)*.3;}   // the drawing chip needs less than a third of each frame
function qgInit(){QG.lad=qgLadder();QG.map0=sun.shadow.mapSize.x;let l=qgNear(dprCur);const t=performance.now();QG.upAt=t+30000;QG.rAt=t+12000;
 try{const s=JSON.parse(localStorage.getItem('job.qg')||'null');if(s&&s.w===innerWidth&&s.h===innerHeight&&s.g===GFX&&Date.now()-s.t<7*864e5&&s.d>0){if(s.b>=0)QG.b=s.b;l=Math.max(l,qgNear(Math.min(HEAT.on&&!(s.b>=0)?Math.max(s.d,1.2):s.d,QG.lad[0])));}}catch(e){}   // what this phone settled on is kept across updates of the game (it used to start from the top again after each one); it still climbs by itself when a version runs lighter
 qgLevel(l,true);QG.hold=3000;}
function qgLevel(l,quiet){const L=QG.lad;l=Math.max(0,Math.min(L.length-1,l));if(l===QG.lvl)return;QG.lvl=l;const n=L[l],w=innerWidth,h=innerHeight;
 if(Math.abs(n-dprCur)>.04){dprCur=n;renderer.setPixelRatio(n);if(composer){composer.setPixelRatio(n);composer.setSize(w,h);}QG.changes++;}
 const low=L.length>1&&l===L.length-1,map=low?Math.min(QG.map0,1024):QG.map0;
 if(sun.shadow.mapSize.x!==map){sun.shadow.mapSize.set(map,map);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null;}renderer.shadowMap.needsUpdate=true;}
 if(low!==PERF.thinned){PERF.thinned=low;thinGrass(low?.7:1);}
 QG.hold=Math.max(QG.hold,2000);QG.clean=0;QG.bad=0;QG.low=0;qgReset();if(!quiet){qgNote();qgKeep();}}
function qgKeep(){try{localStorage.setItem('job.qg',JSON.stringify({d:QG.lad[QG.lvl],w:innerWidth,h:innerHeight,g:GFX,v:window.__JOBV,t:Date.now(),b:QG.b<0?-1:+QG.b.toFixed(2)}));}catch(e){}}
function qgRate(r){if(r===COOL.rate)return;COOL.rate=r;COOL.next=0;QG.hold=Math.max(QG.hold,700);QG.clean=0;QG.bad=0;QG.low=0;qgReset();qgNote();}
function qgJudge(step,per){const a=QG.iv,n=a.length;let late=0,sum=0;for(let i=0;i<n;i++){sum+=a[i];if(a[i]>step+per*.5)late++;}a.sort((x,y)=>x-y);const med=n?a[n>>1]:step;QG.iv=[];QG.winT=0;return {f:n?late/n:0,slow:med>step*1.06,far:med>step*1.75,m:n?sum/n/step:1};}   // (m: how much longer than asked a picture stands, all in all)
function adaptRes(dtms){fpsTick(dtms);if(PIP.active)return;if(!QG.lad)qgInit();
 const per=COOL.per,step=COOL.step||Math.max(per,16.667),auto=MOBILE&&!COOL.on&&coolPaced(),ts=performance.now();
 if(!auto&&COOL.rate===60){QG.probe=null;qgRate(30);}                                 // "Keep cool" was switched on: an even 30 at once
 if(startOpen)QG.hold=Math.max(QG.hold,1000);                                         // (behind the start menu much is made ready: that says nothing about how the game runs)
 if(dtms>250){qgReset();QG.hold=Math.max(QG.hold,1000);return;}                       // a hitch or a return from the background is not evidence
 if(QG.hold>0){QG.hold-=dtms;return;}                                                 // let a change settle before judging it
 ftAvg+=(dtms-ftAvg)*.05;QG.iv.push(dtms);QG.winT+=dtms;
 if(QG.probe){if(QG.winT<1000)return;const j=qgJudge(step,per),p=QG.probe;p.t+=1000;     // on trial after a step up: out at the first bad second
  const up=p.kind==='rate'&&p.to===30;
  if(up){if(j.m>1.32&&++p.bad>1){QG.probe=null;qgRate(20);QG.lBack=Math.min(QG.lBack*2,18e4);QG.rAt=ts+QG.lBack;}else if(p.t>=6000){QG.probe=null;QG.lBack=Math.max(20000,QG.lBack/2);}return;}   // (from 20 to 30: single late ones do not count)
  if(j.f>(p.free?.25:.12)||j.slow){QG.probe=null;if(p.kind==='rate'){if(p.to===60)QG.r60Fail++;qgRate(p.from);QG.rBack=Math.min(QG.rBack*2,6e5);QG.rAt=ts+QG.rBack;}else{qgLevel(p.from);QG.upBack=Math.min(QG.upBack*2,9e5);QG.upAt=ts+QG.upBack;}}
  else if(p.t>=6000)QG.probe=null;return;}
 if(QG.winT<2000)return;const j=qgJudge(step,per),last=QG.lad.length-1;
 if(COOL.rate===20&&coolPaced()){if(ts>=QG.rAt&&heatFit()){QG.probe={kind:'rate',from:20,to:30,t:0,bad:0};qgRate(30);}return;}
 if(COOL.rate===30&&coolPaced()&&j.m>1.32&&(QG.lvl>=last||qgPay(QG.lvl,QG.lvl+1)<.8)){if(++QG.low>=4){QG.low=0;qgRate(20);QG.rAt=ts+QG.lBack;return;}}else QG.low=0;   // the last resort: eight seconds on end under 23 pictures a second, and no softer picture that would help
 if(j.f>=.5||j.far||((j.f>=.2||j.slow)&&++QG.bad>=2)){QG.bad=0;QG.clean=0;
  if(COOL.rate===60){qgRate(30);QG.rBack=Math.min(QG.rBack*2,6e5);QG.rAt=ts+QG.rBack;}            // 1) 60 -> 30: free and instant
  else if(QG.lvl<last&&qgPay(QG.lvl,QG.lvl+1)<.8){}                                                  //    (what a softer picture would save here is not worth having: it is not the dots)
  else if(qgIdle()&&QG.lad[QG.lvl+1]<1.15&&++QG.kept<5){}                                         //    (a softer picture is no cure while the chip has plenty of time left, and below this one everything fine flickers: only if it stays bad)
  else if(QG.lvl<QG.lad.length-1){QG.kept=0;qgLevel(QG.lvl+(j.far&&!qgIdle()?2:1));QG.upAt=ts+QG.upBack;}   // 2) one rung of resolution (two if far off)
  return;}
 const free=QG.b>=0&&QG.lvl>qgFree(),soft=free||QG.lad[QG.lvl]<1.15&&qgIdle();   // back up to the rung where fine things stand still: sooner than any further step
 if(j.f<.2&&!j.slow){QG.bad=0;QG.kept=0;}if(j.f<=(soft?.08:.03)&&!j.slow)QG.clean+=2000;else QG.clean=0;
 if(QG.clean<(soft?10000:20000))return;
 if(auto&&COOL.rate===30&&QG.lvl<=qgNear(1.75)&&ts>=QG.rAt&&per<20){QG.probe={kind:'rate',from:30,to:60,t:0};qgRate(60);return;}
 if(COOL.rate!==20&&QG.lvl>0&&ts>=QG.upAt&&heatRoom()&&(!auto||COOL.rate===60||QG.r60Fail>0||QG.lvl>qgNear(1.75))){QG.probe={kind:'lvl',from:QG.lvl,t:0,free};qgLevel(QG.lvl-1);}}
/* the first quarter of a minute in the village, and the first seconds after coming back to it, are not judged: everything is looked at, built and read in at once then. (The drawing chip is watched all the while, see heatProbe) */
{const f=enterGame;enterGame=function(){QG.hold=Math.max(QG.hold,15000);QG.bad=QG.low=0;QG.t0=performance.now();qgReset();return f.apply(this,arguments);};}
document.addEventListener('visibilitychange',()=>{if(!document.hidden){QG.hold=Math.max(QG.hold,5000);QG.bad=QG.low=0;qgReset();}});
function thinGrass(k){for(const o of VEG)if(o.userData.veg==='grass'){o.userData.thin=k<1?1:0;o.userData.thinK=k;}vegSnow(VEG.q);}   // only notes the wish (1 brings every blade back): vegSnow sets the count, so snow and thinning never fight over it
let rzT=0;const rz=()=>{clearTimeout(rzT);rzT=setTimeout(()=>{dprCur=Math.min(fitDpr(innerWidth,innerHeight),Math.max(dprCur,DPR_MIN));resize();},60);};
addEventListener('resize',rz);addEventListener('orientationchange',rz);if(window.visualViewport)visualViewport.addEventListener('resize',rz);try{new ResizeObserver(rz).observe(document.documentElement);}catch(e){}
if(window.visualViewport){const vv=window.visualViewport;const u=()=>{const kb=Math.max(0,innerHeight-vv.height-vv.offsetTop);document.documentElement.style.setProperty('--kb',kb+'px');};vv.addEventListener('resize',u);vv.addEventListener('scroll',u);}
resize();
let last=performance.now()/1000,ftAcc=0,ftN=0,qTimer=0,running=false;
/* how close to the lens things may come: with a hair's breadth for a camera that stands twenty metres back, two surfaces a finger apart could not be told apart across the village, and flickered */
const CNR={t:-9,x:0,y:0,z:0,v:0,s:[.1,.2,.3,.5,.75,1]};
/* how much room there is round the lens, in metres (it looks no farther than three): the ground, people and animals, Job, buildings, tents, and everything one cannot walk through */
function camRoom(){const c=camera.position,mv=Math.hypot(c.x-CNR.x,c.y-CNR.y,c.z-CNR.z);if(RT>=CNR.t&&RT<CNR.t+.15&&mv<CNR.v*.2)return CNR.v-mv;
 let m=3;const gap=(x,z,r,y0,y1)=>{const h=Math.max(0,Math.hypot(x-c.x,z-c.z)-r);if(h>=m)return;const v=c.y>y1?c.y-y1:c.y<y0?y0-c.y:0,d=Math.hypot(h,v);if(d<m)m=d;};
 m=Math.min(m,Math.max(0,c.y-gY(c.x,c.z)));for(let i=0;i<8;i++){const a=i*TAU/8,q=i%2?1.1:2.2,y=gY(c.x+Math.sin(a)*q,c.z+Math.cos(a)*q);m=Math.min(m,y>=c.y?q*.8:Math.hypot(q,c.y-y));}
 for(const o of THRONG.list){if(o._cd>64)break;const p=o.g.position,y=p.y+(o.model&&o.model.position.y||0),h=Math.max(1.9,o.size?o.size.y*1.15:0);gap(p.x,p.z,h*.4,y-.2,y+h);}
 {const p=K.anchor.position;gap(p.x,p.z,.8,p.y-1.2,p.y+2.2);}
 for(const B of BLD.list){const dx=c.x-B.x,dz=c.z-B.z;if(Math.abs(dx)>B.R+4||Math.abs(dz)>B.R+4)continue;const lx=Math.max(0,Math.abs(dx*B.cos-dz*B.sin)-B.hw-.7),lz=Math.max(0,Math.abs(dx*B.sin+dz*B.cos)-B.hd-.7),cut=(B.cutA==null?1:B.cutA)<.5,v=Math.max(0,c.y-B.y-(B.k==='tower'?60:cut?2.1:(B.K.h||3)*2+3)),d=Math.max(cut?.6:0,Math.hypot(lx,lz,v));if(d<m)m=d;}   // (a house one looks into: its walls are faded out already, only what stands in it counts)
 for(const h of HOMES.values()){const q=m,cut=h.g.userData.cutA<.5;gap(h.pos.x,h.pos.z,1.7*(h.f||1),-1e9,gY(h.pos.x,h.pos.z)+(cut?1.6:3.4)*(h.f||1));if(cut)m=Math.max(m,Math.min(q,.6));}
 for(const o of solidObstacles()){if(Math.abs(o.x-c.x)>6||Math.abs(o.z-c.z)>6)continue;const y=gY(o.x,o.z),h=o.h||(o.o&&o.o._colH)||3;gap(o.x,o.z,o.r+(h>2.4&&o.r<1?1.6:.3),y-1,y+Math.max(h,1)*1.3);}
 try{for(const g of EVG.values())gap(g.position.x,g.position.z,3,g.position.y-3,g.position.y+7);}catch(e){}
 if(groveK(c.x,c.z)>0)m=Math.min(m,.5);
 CNR.t=RT;CNR.x=c.x;CNR.y=c.y;CNR.z=c.z;return CNR.v=m;}
function camNear(){let n=.05;if(!INC.on&&!CAVE.on&&!DRM.on&&!PIP.active&&KS.mode==='normal'&&!KS.swim){const d=camera.position.distanceTo(controls.target);n=d>12?.3:d>7?.2:d>4?.1:.05;
  if(!KS.riding&&(SPACE.alt||0)<6){let q=0;try{q=Math.min((camRoom()-.25)*.6,d*.3);}catch(e){}for(const s of CNR.s)if(q>=s&&s>n)n=s;}}if(n!==camera.near&&(n<camera.near||RT>(camNear.t||0))){camera.near=n;camera.updateProjectionMatrix();camNear.t=RT+1;}}
/* A menu that covers an upright phone leaves only a rim of the village in sight, and while the phone's camera or its list of pictures is open there is nothing of it to see at all.
   The village lives on at its own pace, but it is drawn only every second time (behind the camera twice a second), so that the phone can cool down. */
const SHY={t:0,on:false,n:0,cam:0};
function sheetRest(){if(!MOBILE||PIP.active)return false;
 if(SHY.cam){if(performance.now()-SHY.cam<18e4)return ++SHY.n%15!==0;sheetCam(false);}
 if(RT>=SHY.t||SHY.t>RT+1){SHY.t=RT+.2;let on=false;const w=DUO.w?null:document.querySelector('.sheetWrap.open'),s=w&&w.querySelector('.sheet');if(s){const r=s.getBoundingClientRect();on=r.width*r.height>innerWidth*innerHeight*.6;}
  if(SHY.on&&!on)HEAT.t=Math.max(HEAT.t,performance.now()+4000);SHY.on=on;}
 return SHY.on&&(++SHY.n&1)===1;}
function sheetCam(on){if(!on&&SHY.cam)HEAT.t=Math.max(HEAT.t,performance.now()+4000);SHY.cam=on?performance.now():0;}
for(const k of ['pointerdown','focus','visibilitychange'])(k==='focus'?window:document).addEventListener(k,()=>{if(SHY.cam&&!document.hidden&&performance.now()-SHY.cam>400)sheetCam(false);},true);
function render(){CNV.blank=0;if(DRM.on){renderer.render(DRM.scene,camera);return;}try{camNear();vegFar();}catch(e){}PERF.frameN++;PERF.shadowEvery=(coolPaced()?Math.max(1,Math.round(COOL.rate/15))+(GFX==='smooth'?1:0):(GFX==='smooth'?4:2))+(LT.on&&LT.ext>13?1:0)+(MOBILE&&LT.on&&LT.ext>21?1:0);if(PERF.frameN%PERF.shadowEvery===0)renderer.shadowMap.needsUpdate=true;if(composer&&PERF.tier>0)composer.render();else{renderer.render(scene,camera);heatProbe();}}
/* ================= life systems: routine, body, memory, weather, dreams, skills, visitors ================= */
const SKILL_NAMES={sword:'swordplay',building:'building',cooking:'cooking',charm:'charm',foraging:'foraging'};
function skillWord(v){return v<20?'novice':v<40?'learning':v<60?'capable':v<80?'skilled':'master';}
function present(){return !WATCH.on&&T-lastUser<150&&!document.hidden;}
function lifeInit(){const L=mem.life2=mem.life2||{};
 L.body=L.body||{beard:.12,tan:.2,dirt:0,fit:0,mass:0,sick:0,scars:[]};L.body.scars=L.body.scars||[];
 L.skills=L.skills||{sword:38,building:12,cooking:10,charm:22,foraging:15};
 L.grudges=L.grudges||[];L.major=L.major||[];L.anniv=L.anniv||{};L.book=L.book||[];L.day=L.day||{};
 L.lastRain=L.lastRain||NOW();L.nextVisitor=L.nextVisitor||NOW()+Rn(.6,1.4)*864e5;return L;}
function fmtH(h){h=((h%24)+24)%24;const H=Math.floor(h),M=Math.round((h-H)*60/5)*5%60;return ((H+11)%12+1)+(M?':'+String(M).padStart(2,'0'):'')+(H<12?' am':' pm');}
function routine(){const d=new Date(NOW());const di=dayInfo(d);const hr=W.hr!=null?W.hr:d.getHours()+d.getMinutes()/60;
 const wake=clamp(di.rise+.25,5,7.6),bed=clamp(di.set+3.3,20.5,23.4);
 const ph=(hr<wake||hr>=bed)?'night':hr<wake+2?'morning':hr<11.5?'work':hr<13.5?'midday':hr<di.set-1?'afternoon':'evening';return {hr,wake,bed,ph,key:d.toDateString()};}
function skillUp(k,amt){const s=lifeInit().skills;const b=s[k]||0;s[k]=clamp(b+(amt||1)*(1.35-b/100),0,100);if(Math.floor(s[k]/20)>Math.floor(b/20)){note('📈 Job got better at '+SKILL_NAMES[k]+' ('+skillWord(s[k])+')');addEvent('Job got better at '+SKILL_NAMES[k]+'.');}saveSoon();}
function bodyAdd(k,v){const b=lifeInit().body;b[k]=clamp((b[k]||0)+v,k==='fit'||k==='mass'?-1:0,k==='sick'?100:1);}
function addScar(cause){const b=lifeInit().body;if(b.scars.length>=6)return;const where=pick(['left cheek','brow','chin','right forearm','jaw','left hand'].filter(w=>!b.scars.some(s=>s.where===w)))||'shoulder';b.scars.push({t:NOW(),where,cause});addEvent('Job got a scar on his '+where+' ('+cause+').');applyBody(true);}
function addMajor(text){try{if(RT>(window.__snapT||0)&&running){window.__snapT=RT+60;setTimeout(()=>takeSnap(text),500);}}catch(e){}const L=lifeInit();L.major.push({t:NOW(),text:String(text).slice(0,160)});if(L.major.length>40)L.major.shift();bookVerse(null,text);}
function addGrudge(who,what,w){const L=lifeInit();const g=L.grudges.find(x=>x.who===who&&x.what===what&&NOW()-x.t<864e5);if(g){g.w+=w*.6;g.t=NOW();}else L.grudges.push({t:NOW(),who,what,w});if(L.grudges.length>30)L.grudges.shift();saveSoon();}
function grudgeLeft(g){return g.w*Math.exp(-(NOW()-g.t)/864e5/14);}
function softenGod(f){for(const g of lifeInit().grudges)if(g.who==='god')g.w*=f;}
/* --- the Book of Job: a scripture-like record of what the god did --- */
const VERSE={zaps:'The god sent fire down from heaven upon the meadow.',throws:'The god lifted Job up and cast him through the air.',splashes:'The god cast Job into the waters.',hardLandings:'And the god set Job down upon the earth, and the earth spun beneath him.',bonks:'A thing fell from the sky upon the head of Job.',flowers:'The god gave Job a flower.',apples:'The god fed Job with fruit from the sky.',treasures:'The god gave Job treasure.',fortune:'Good fortune came upon Job by the hand of the god.',trouble:'Trouble came upon Job by the hand of the god.',victories:'Job rose up against his enemy, and prevailed.',pats:'The god laid a hand upon Job, gently.',talks:'The god spoke with Job.'};
const DAILY_VERSE={pats:1,talks:1};
function bookVerse(k,text){const L=lifeInit();const now=NOW();
 if(k){const last=L.book.slice().reverse().find(v=>v.k===k);if(last&&(DAILY_VERSE[k]?new Date(last.t).toDateString()===new Date(now).toDateString():now-last.t<10*6e4)){last.n=(last.n||1)+1;return;}}
 let reading='';if(k&&GOD_FX[k]){const d=GOD_FX[k][0],tr=godInit().trust,e=emotion().name;
  reading=d>=1.5?pick(['And Job gave thanks.','And Job called it a blessing.','And Job was glad.']):d>0?pick(['And Job smiled at it.','And Job was comforted.']):d<=-3?(tr<35?pick(['And Job cursed the day.','And Job raised his fist to the sky.']):pick(['And Job did not understand why.','And Job asked what he had done.'])):d<0?pick(['And Job endured it.','And Job said nothing.','And Job sighed.']):pick(['And Job wondered at it.','And Job looked up.']);
  if(/hateful|bitter|resentful/.test(e)&&d<0)reading='And Job hated the god for it.';}
 L.book.push({t:now,k,text:String(text).slice(0,180),reading});if(L.book.length>600)L.book.splice(0,L.book.length-600);saveSoon();}
function renderBook(){return chaptersHTML()+renderBook0();}
function renderBook0(){const L=lifeInit();if(!L.book.length)return '<div class="empty">Nothing written yet. What you do to him will be recorded here.</div>';
 const born=mem.born||NOW();const ch={};for(const v of L.book){const c=Math.max(1,Math.floor((v.t-born)/864e5)+1);(ch[c]=ch[c]||[]).push(v);}
 return Object.keys(ch).map(Number).sort((a,b)=>b-a).map(c=>`<div class="bookCh"><div class="bookH">Chapter ${c}</div>${ch[c].map((v,i)=>`<p class="bookV"><sup>${i+1}</sup>${esc(v.text)}${v.n>1?' <span class="dim">(×'+v.n+')</span>':''}${v.reading?' '+esc(v.reading):''}</p>`).join('')}</div>`).join('');}
function worstDays(){const L=lifeInit();const d={};for(const g of L.grudges){const k=new Date(g.t).toDateString();(d[k]=d[k]||{w:0,items:[]}).w+=g.w;d[k].items.push(g.what);}
 return Object.entries(d).sort((a,b)=>b[1].w-a[1].w).slice(0,3).filter(x=>x[1].w>=2).map(([k,v])=>({day:k,what:[...new Set(v.items)].slice(0,3).join('; ')}));}
/* --- body visuals --- */
const BODY={skin:[],cloth:[],beard:null,stache:null,scars:[],armorBase:null,t:0};
function buildBodyExtras(root,bones){
 root.traverse(m=>{if(!m.isMesh||!m.material)return;const n=m.material.name||'';if(/Hair|Eyes/.test(n))return;
  if(/Superhero|Regular/.test(n))BODY.skin.push({m:m.material,base:m.material.color.clone()});else BODY.cloth.push({m:m.material,base:m.material.color.clone()});});
 BODY.beard=(mem.hero&&mem.hero.fem)||root.userData.look?null:buildBeard(root);BODY.stache=null;
 const sm=new THREE.MeshStandardMaterial({color:LC('#b86a5c'),roughness:.6});
 const spots={'left cheek':[.046,1.648,.072,.4],'brow':[-.03,1.728,.083,-.3],'chin':[.012,1.55,.08,.2],'jaw':[-.058,1.585,.05,1.1]};
 for(const k in spots){const [x,y,z,r]=spots[k];const s=new THREE.Mesh(new THREE.BoxGeometry(.003,.026,.003),sm);s.position.set(x,y,z);s.rotation.z=r;s.visible=false;s.userData.where=k;root.add(s);BODY.scars.push(s);}
 root.updateMatrixWorld(true);for(const s of BODY.scars)bones.Head.attach(s);}
// beard: a copy of the jaw/chin/upper-lip skin, lifted off the face and colored like hair, skinned to the same skeleton
function buildBeard(root){let sk=null;root.traverse(m=>{if(m.isSkinnedMesh&&/Superhero/.test((m.material&&m.material.name)||''))sk=m;});if(!sk)return null;
 const g=sk.geometry,P=g.attributes.position,N=g.attributes.normal,SI=g.attributes.skinIndex,SW=g.attributes.skinWeight,idx=g.index,bm=sk.bindMatrix,v=new THREE.Vector3(),ok=new Uint8Array(P.count);
 for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(bm);const ax=Math.abs(v.x);let k=v.y>1.515&&v.y<1.616&&v.z>-.03&&ax<.082;
  if(k&&ax<.03&&v.y>1.584&&v.y<1.604&&v.z>.055)k=false;if(k&&v.y<1.548&&v.z<.005)k=false;if(k&&v.y>1.6&&ax>.05)k=false;ok[i]=k?1:0;}
 const tri=[];const n=idx?idx.count:P.count;for(let t=0;t<n;t+=3){const a=idx?idx.getX(t):t,b=idx?idx.getX(t+1):t+1,c=idx?idx.getX(t+2):t+2;if(ok[a]&&ok[b]&&ok[c])tri.push(a,b,c);}
 if(!tri.length)return null;const map=new Map(),pos=[],nor=[],si=[],sw=[],ind=[];
 for(const i of tri){let j=map.get(i);if(j==null){j=map.size;map.set(i,j);pos.push(P.getX(i),P.getY(i),P.getZ(i));nor.push(N.getX(i),N.getY(i),N.getZ(i));si.push(SI.getX(i),SI.getY(i),SI.getZ(i),SI.getW(i));sw.push(SW.getX(i),SW.getY(i),SW.getZ(i),SW.getW(i));}ind.push(j);}
 const ng=new THREE.BufferGeometry();ng.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));ng.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));ng.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(si,4));ng.setAttribute('skinWeight',new THREE.Float32BufferAttribute(sw,4));ng.setIndex(ind);
 ng.userData.base=Float32Array.from(pos);ng.userData.scale=new THREE.Vector3().setFromMatrixScale(bm).x||1;
 const mat=new THREE.MeshStandardMaterial({skinning:true,color:LC(HAIR_COL),roughness:.97,metalness:0,transparent:true,opacity:.6,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
 const mesh=new THREE.SkinnedMesh(ng,mat);mesh.frustumCulled=false;mesh.castShadow=false;sk.parent.add(mesh);mesh.bind(sk.skeleton,sk.bindMatrix);mesh.visible=false;mesh.userData.th=-1;return mesh;}
function setBeard(bd){setBeardMesh(BODY.beard,bd);}
function setBeardMesh(m,bd){if(!m)return;const th=Math.round(clamp(bd,0,1)*20)/20;if(m.userData.th===th)return;m.userData.th=th;const g=m.geometry,b=g.userData.base,N=g.attributes.normal,P=g.attributes.position,off=(.0012+th*.0075)/g.userData.scale;
 for(let i=0;i<P.count;i++)P.setXYZ(i,b[i*3]+N.getX(i)*off,b[i*3+1]+N.getY(i)*off,b[i*3+2]+N.getZ(i)*off);P.needsUpdate=true;m.material.opacity=clamp(.45+th*.75,.45,.97);m.material.transparent=m.material.opacity<1;m.material.needsUpdate=true;}
function applyBody(force){if(!BODY.skin.length)return;if(!force&&RT<BODY.t)return;BODY.t=RT+1.5;const b=lifeInit().body;
 const tanC=LC('#b98058'),pale=LC('#c9cbb4'),dirtK=1-b.dirt*.3;
 for(const s of BODY.skin){s.m.color.copy(s.base).lerp(tanC,b.tan*.42);if(b.sick>30)s.m.color.lerp(pale,clamp((b.sick-30)/150,0,.35));s.m.color.multiplyScalar(dirtK);}
 for(const c of BODY.cloth){c.m.color.copy(c.base).multiplyScalar(1-b.dirt*.38);}
 if(typeof armorMat!=='undefined'){if(!BODY.armorBase)BODY.armorBase=armorMat.color.clone();armorMat.color.copy(BODY.armorBase).lerp(LC('#6b5a44'),b.dirt*.35);armorMat.roughness=.24+b.dirt*.35;}
 const showFace=!ARMOR.on;const bd=b.beard;if(BODY.beard){BODY.beard.visible=showFace&&bd>.07;setBeard(bd);BODY.beard.material.color.copy(LC(BROW_COL)).multiplyScalar(bd<.3?.7:.85);}
 for(const s of BODY.scars)s.visible=showFace&&b.scars.some(x=>x.where===s.userData.where);
 try{const age=jobAge(),gk=clamp((age-38)/34,0,.85);if(CH.hairMeshes&&!CH.hairBase){CH.hairBase=CH.hairMeshes.map(h=>h.material&&h.material.color?h.material.color.clone():null);}if(CH.hairMeshes)CH.hairMeshes.forEach((h,i)=>{const b0=CH.hairBase[i];if(b0&&h.material)h.material.color.copy(b0).lerp(LC('#c9c6bf'),gk);});if(BODY.beard)BODY.beard.material.color.lerp(LC('#bdbab3'),gk);}catch(e){}
 if(K&&K.root)K.root.scale.set(1+b.fit*.035+b.mass*.05,1,1+b.fit*.025+b.mass*.05);}
/* --- weather consequences --- */
function isFire(o){return o.alive&&!o.person&&/fire|campfire|bonfire|hearth|brazier|torch/i.test(o.spec.name||'');}
function douse(o){if(o.spec.doused)return;o.spec.doused=true;o._glow=[];o.g.traverse(m=>{if(m.isMesh&&m.material&&m.material.emissiveIntensity>0){o._glow.push([m.material,m.material.emissiveIntensity]);m.material.emissiveIntensity=0;}});
 for(let i=0;i<8;i++)emit('puff',o.g.position.clone().add(new THREE.Vector3(Rn(-.2,.2),.3,Rn(-.2,.2))),new THREE.Vector3(Rn(-.2,.2),.7,Rn(-.2,.2)),1.6,.18,'#8a8a8a',.4,.97);
 addEvent('The rain put out the '+(o.spec.name||'fire')+'.');if(KS.mode==='normal'&&!KS.sleeping)think('🌧️','Great. The fire\'s out.');}
function relight(o){if(!o||!o.spec.doused)return;o.spec.doused=false;if(o._glow)for(const [m,v] of o._glow)m.emissiveIntensity=v;else o.g.traverse(m=>{if(m.isMesh&&m.material&&m.material.emissive&&m.material.emissiveIntensity===0&&m.material.emissive.getHex())m.material.emissiveIntensity=1.2;});o._glow=null;sfx('magic',.3);}
function litFire(){return fires().find(x=>!x.spec.doused&&(x!==CAMPFIRE||campState().wood>0));}
function nearFire(r){return fires().some(o=>!o.spec.doused&&(o!==CAMPFIRE||campState().wood>0)&&Math.hypot(o.g.position.x-KS.pos.x,o.g.position.z-KS.pos.z)<(r||3.2));}
function sheltered(){return KS.loc==='oak'||OBJ.list.some(x=>x.alive&&/cabin|house|hut|shelter|tent|home|barn/i.test(x.spec.name||'')&&Math.hypot(x.g.position.x-KS.pos.x,x.g.position.z-KS.pos.z)<3.2);}
/* --- dreams --- */
const DREAM_CANNED=['He is swimming through the meadow grass like water, and the oak keeps calling his name.','He is a boy again, holding a wooden sword, and a huge hand covers the sun.','The pond is full of stars and he is falling up into it.','He is walking a road of light toward a village he has never seen, and everyone knows him.','His armor is made of leaves and it keeps blowing away.'];
async function dream(){const L=lifeInit();let txt=null;
 if(AI.fn){const people=OBJ.list.filter(o=>o.person&&o.alive).map(o=>o.spec.name).filter(Boolean).slice(0,4).join(', ');
  txt=await callAI('dream',{prompt:buildPrompt('none',{})+`\nJob is asleep and dreaming right now. Write his dream: one or two short, vivid, strange sentences, third person present tense ("He is..."). Dream logic: things blend and shift. Draw from his recent life, the god, his fears, desires, grudges${people?' and the people he knows ('+people+')':''}. No explanation, no quotes. Return only the dream.`});
  txt=txt&&cutNice(String(txt).replace(/^["“]|["”]$/g,'').trim(),240);}
 if(!txt)txt=pick(DREAM_CANNED);if(!KS.sleeping)return;
 L.lastDream={t:NOW(),text:txt,told:false};if(SET_SUBS)caption('','🌙 '+txt,jobHeadAnchor,{thought:true,force:true});else think('🌙',txt);saveSoon();}
/* --- visitors --- */
const VISITOR_KINDS=[['trader',.4,'a traveling trader: a weathered merchant with a heavy pack of goods and a donkey-worth of stories. Pick their name, gender and personality.'],['wanderer',.4,'a wanderer: a tired traveler with nowhere to go, looking for a place to belong. Pick their name, gender, age and personality.'],['thief',.2,'a stranger who looks like a lost, friendly traveler but is secretly a thief. Pick their name, gender and personality.']];
async function spawnVisitor(){if(!AI.fn)return;let r=Math.random(),k=VISITOR_KINDS[0];for(const v of VISITOR_KINDS){r-=v[1];if(r<=0){k=v;break;}}
 const a=Math.random()*TAU,at=new THREE.Vector3(Math.cos(a)*13,0,Math.sin(a)*13);const o=await createThing(k[2],'world',at);if(!o||!o.alive)return;
 o.spec.visitor={kind:k[0],arrived:NOW(),leave:NOW()+Rn(3,8)*36e5};o.spec.relationship=o.spec.relationship||'stranger';
 addEvent('A stranger arrived: '+(o.spec.name||'someone')+(k[0]==='thief'?'':', a '+k[0])+'.');note('🧳 A stranger has come to the meadow');
 reactAI(`A stranger just walked into the meadow: ${o.spec.name||'someone'} (${k[0]==='thief'?'seems like a lost traveler':k[0]}). Job has never met them.`,1500,true);saveSoon();}
function visitorLeaves(o){const v=o.spec.visitor;if(!v||!o.alive)return;const nm=o.spec.name||'the stranger';
 if(v.kind==='thief'){const loot=OBJ.list.filter(x=>x.alive&&!x.person&&!x.creature&&x!==o&&(x.spec.edible||x.spec.holdable||/treasure|gold|coin|chest|sword|jewel|ring/i.test(x.spec.name||'')));const it=loot.length?pick(loot):null;
  if(it){removeObj(it,false);note('🦹 '+nm+' slipped away with the '+(it.spec.name||'goods')+'!');addEvent(nm+' turned out to be a thief and stole the '+(it.spec.name||'goods')+'.');addGrudge(nm,'stole his '+(it.spec.name||'things'),2.5);setEmotion('betrayed',2,180);}
  else{note('👋 '+nm+' left in a hurry.');addEvent(nm+' left suddenly. Something felt off about them.');}
  removeObj(o,true);return;}
 if(v.kind==='wanderer'&&Math.random()<.45+(colonyInit().stage>=2?.2:0)+(S.friendship>40?.1:0)){void(o.spec.visitor=undefined);o.spec.relationship='villager';addMajor(nm+' decided to stay in the meadow.');note('🏡 '+nm+' decided to stay!');try{hiSay(o,pick(['I have thought about it. I am staying.','I have been walking for years. I think this is where I stop.','If nobody minds, I would like to live here.']));}catch(e){}reactAI(`${nm}, the wanderer, has decided to stay and live in the meadow with Job.`,800,true);saveSoon();return;}
 if(v.kind==='trader'){note('👋 '+nm+' moved on, and left some goods behind.');addEvent(nm+' the trader moved on and left goods behind.');const p=o.g.position.clone();removeObj(o,true);createThing('a small wooden crate of trade goods: bread, cheese and apples, edible with several servings','world',p);return;}
 note('👋 '+nm+' moved on.');addEvent(nm+' moved on.');removeObj(o,true);}
/* --- anniversaries --- */
function anniversaries(){const L=lifeInit();const out=[];for(const m of L.major){const d=Math.floor((NOW()-m.t)/864e5);const lbl={7:'one week',30:'one month',100:'a hundred days',365:'one year',730:'two years'}[d];if(!lbl)continue;out.push({key:m.t+':'+d,lbl,text:m.text});}return out;}
/* --- main tick --- */
let lifeAcc=0,lifeWasSleeping=false,lifeChk=0;
function lifeTick(dt0){if(!running||startOpen||!memLoaded)return;const L=lifeInit();lifeAcc+=dt0*(WATCH.speed||1)/60;if(lifeAcc<.05)return;const m=lifeAcc;lifeAcc=0;
 const b=L.body,n=S.needs,r=routine();if(L.day.key!==r.key)L.day={key:r.key};
 if(S.dead){applyBody();return;}
 const outside=!sheltered(),wet=(W.rain>.45||W.snow>.4)&&outside,fire=nearFire();
 bodyAdd('beard',m/1440*.09);
 bodyAdd('tan',W.day>.55&&W.rain<.3&&outside?m*.00009:-m*.00001);
 if(W.rain>.45&&outside)bodyAdd('dirt',-m*.004);
 if(KS.mode==='fallen'||KS.fight)bodyAdd('dirt',m*.01);
 bodyAdd('fit',(n.hunger<15?-m*.0015:0)-m*.00004*b.fit);
 bodyAdd('mass',n.hunger>80?m*.0002:n.hunger<20?-m*.0009:-m*.00003*b.mass);
 const prevSick=b.sick;
 if(wet&&!fire)bodyAdd('sick',m*.018*(KS.sleeping?1.6:1)*(ARMOR.on?.8:1));else bodyAdd('sick',-m*(fire||KS.sleeping?.012:.005));
 if(n.comfort<15&&W.night>.5&&!fire)bodyAdd('sick',m*.004);
 if(b.sick>35){n.energy=Math.max(0,n.energy-m*.03);if(Math.random()<m*.02&&KS.mode==='normal'&&!KS.sleeping)think('🤧',pick(['*cough* ugh.','My head is pounding.','Can\'t stop shivering.']));}
 if(b.sick>75)S.health=Math.max(0,S.health-m*.012);
 if(prevSick<=35&&b.sick>35){note('🤒 Job caught a cold');addEvent('Job caught a cold from being cold and wet.');setEmotion('hurt',1,240);}
 if(prevSick>=15&&b.sick<15&&prevSick<60)addEvent('Job is over his cold.');
 // drought
 if(W.rain>.3||W.snow>.3||POND.frozen)L.lastRain=NOW();const dry=(NOW()-L.lastRain)/864e5;const pf=clamp(1-(dry-3)*.07,.5,1);POND.pf=pf;   // snow fills the pond as rain does, and a frozen pond does not dry up: a winter without rain left a small disc of ice in a bare basin, too small to skate on
 if(dry>4&&!L.droughtNoted){L.droughtNoted=true;addEvent('No rain for days. The pond is shrinking.');if(!KS.sleeping)think('☀️','The pond\'s getting low. We need rain.');}if(dry<1)L.droughtNoted=false;
 // fires
 if(W.rain>.55)for(const o of fires())if(!o.spec.doused&&Math.random()<m*.05)douse(o);
 try{if(!CAMPFIRE)buildCamp();campHours(m/60);}catch(e){console.warn(e);}
 // storms
 if(W.storm&&Math.random()<m*.02){const bl=OBJ.list.filter(o=>o.alive&&!o.person&&!o.creature&&!o.spec.edible&&(o.size?o.size.y>.8:true));if(bl.length){const o=pick(bl);damageObj(o,1,'storm');note('🌩️ The storm battered the '+(o.spec.name||'building'));addEvent('The storm damaged the '+(o.spec.name||'building')+'.');}}
 // sleep transitions and dreams
 if(KS.sleeping&&!lifeWasSleeping){L.dreamAt=T+Rn(25,70);L.dreamDone=false;}
 if(KS.sleeping&&!L.dreamDone&&T>(L.dreamAt||0)){L.dreamDone=true;dream();}
 if(!KS.sleeping&&lifeWasSleeping&&KS.mode==='normal'){Q(A.g('stretch'));const d=L.lastDream;if(d&&!d.told&&NOW()-d.t<14*36e5){d.told=true;if(AI.fn&&present())reactAI(`Job just woke up and remembers his dream: "${d.text}". He might tell the visitor about it, in his own words, or keep it to himself.`,2500);else setTimeout(()=>think('💭','Weird dream. '+d.text.split('.')[0]+'…'),3000);addDiary('I dreamed: '+d.text);}}
 lifeWasSleeping=KS.sleeping;
 // anniversaries (checked hourly)
 if(RT>lifeChk){lifeChk=RT+30;for(const a of anniversaries()){if(L.anniv[a.key])continue;L.anniv[a.key]=1;const msg=`Today is ${a.lbl} since: ${a.text}`;addEvent(msg+'.');if(AI.fn&&!KS.sleeping&&present())reactAI(msg+'. Job remembers it today, in whatever way fits how he feels about it.',4000);else if(!KS.sleeping)think('🕯️',a.lbl.charAt(0).toUpperCase()+a.lbl.slice(1)+' since '+a.text.charAt(0).toLowerCase()+a.text.slice(1).replace(/\.$/,'')+'.');break;}}
 // visitors
 if(AI.fn&&NOW()>L.nextVisitor&&W.day>.5&&!KS.convo&&!S.dead){L.nextVisitor=NOW()+Rn(1.2,2.6)*864e5;spawnVisitor();}
 for(const o of OBJ.list.slice())if(o.alive&&o.spec.visitor&&NOW()>o.spec.visitor.leave)visitorLeaves(o);
 if(JV.state==='ready'&&JVF.state==='idle'&&!(VOX.mode==='all'&&!VOX.crowdDown)&&OBJ.list.some(o=>o.alive&&o.person&&o.fem))jvLoadF();
 applyBody();}
function lifePrompt(){const L=lifeInit(),b=L.body,r=routine(),sk=L.skills;const out=[];
 out.push(`Daily rhythm: it's ${r.ph==='night'?'his sleeping hours':'the '+r.ph+' part of his day'}. He usually wakes around ${fmtH(r.wake)} and turns in around ${fmtH(r.bed)} (it shifts with the season and his mood).${L.day.washed?' Washed at the pond this morning.':''}${L.day.cooked?' Cooked a meal today.':''}${L.day.trained?' Trained today.':''}`);
 const body=[b.beard<.1?'clean-shaven':b.beard<.35?'stubbly':b.beard<.7?'a short beard':'a full, scruffy beard',b.tan>.6?'sun-browned skin':b.tan>.3?'a tan':'',b.dirt>.6?'filthy, needs a wash':b.dirt>.3?'a bit grubby':'',b.fit>.4?'stronger and harder from training':b.fit<-.3?'lost muscle':'',b.mass<-.3?'getting thin':b.mass>.45?'well-fed, a little soft':'',b.sick>75?'badly sick with a fever':b.sick>35?'sick with a cold (coughing, stuffed up, achy)':'',b.scars.length?'scars on his '+b.scars.map(s=>s.where+' (from '+s.cause+')').join(', '):''].filter(Boolean);
 out.push('His body: '+body.join(', ')+'.');
 out.push('Skills (grow with practice; show in how well he does things): '+skillKeysShown().map(k=>SKILL_NAMES[k]+' '+skillWord(sk[k]||0)).join(', ')+'.');
 const gr=L.grudges.map(g=>({g,v:grudgeLeft(g)})).filter(x=>x.v>.5).sort((a,b)=>b.v-a.v).slice(0,4);
 if(gr.length)out.push('Grudges he still carries (he remembers, they fade slowly over weeks, and kindness can soften the god ones): '+gr.map(({g,v})=>(g.who==='god'?'the god ':g.who+' ')+g.what+' ('+ago(NOW()-g.t)+', '+(v>3?'still raw':v>1.5?'still stings':'fading')+')').join('; ')+'.');
 const an=anniversaries();if(an.length)out.push('Today marks '+an.map(a=>a.lbl+' since '+a.text).join('; ')+'.');
 const d=L.lastDream;if(d&&NOW()-d.t<16*36e5)out.push(`Last night he dreamed: "${d.text}"${d.told?'':' (he may bring it up, or not)'}.`);
 const vis=OBJ.list.filter(o=>o.alive&&o.spec.visitor);if(vis.length)out.push('Visiting the meadow: '+vis.map(o=>(o.spec.name||'a stranger')+(o.spec.visitor.kind==='thief'?' (a stranger passing through)':' (a '+o.spec.visitor.kind+' passing through)')).join(', ')+'.');
 const dry=(NOW()-L.lastRain)/864e5;if(dry>4)out.push('No rain in '+Math.floor(dry)+' days; the pond is shrinking.');
 if(fires().some(o=>o.spec.doused))out.push('His fire is out (the rain doused it); he would need to relight it.');
 {const C=campState();out.push('His camp: a fire pit with log seats ('+(CAMPFIRE&&!CAMPFIRE.spec.doused&&C.wood>0?'burning':'not burning')+'), a woodpile ('+Math.round(C.wood)+' logs'+(C.wood<4?', running low':'')+'), a garden ('+(C.garden.growth>=1?'ready to harvest':Math.round(C.garden.growth*100)+'% grown')+'), stored food: '+C.fish+' fish, '+Math.round(C.food)+' vegetables'+(C.meals?', '+C.meals+' cooked meals':'')+'.');}
 return out.join('\n- ');}
function lifeGod(k){const L=lifeInit(),st=mem.stats||{};
 const G={zaps:[3,'struck him with lightning'],trouble:[2.5,'brought trouble down on him'],bonks:[.4,'dropped something on his head']};
 if(G[k])addGrudge('god',G[k][1],G[k][0]);
 const soft={flowers:.9,apples:.95,fortune:.8,treasures:.85,pats:.98};if(soft[k])softenGod(soft[k]);
 if(k==='zaps'){if(Math.random()<.3)addScar('a lightning strike');bodyAdd('dirt',.2);if(st.zaps===1)addMajor('The god struck the meadow with lightning for the first time.');}
 if(k==='hardLandings'){bodyAdd('dirt',.15);if(Math.random()<.1)addScar('a hard fall');}
 if(k==='splashes'){L.body.dirt=0;}
 if(k==='trouble')addMajor('Trouble came upon Job by the hand of the god.');if(k==='fortune'&&!st.fortuneMajor){st.fortuneMajor=1;addMajor('Good fortune came upon Job for the first time.');}
 if(k==='talks')skillUp('charm',.25);if(k==='victories'){skillUp('sword',2.5);bodyAdd('dirt',.1);}
 applyBody(true);}
function lifeAway(h){const L=lifeInit(),b=L.body;b.beard=clamp(b.beard+h/24*.09,0,1);b.dirt=clamp(b.dirt+h*.008,0,.7);b.sick=Math.max(0,b.sick-h*.6);
 const g=Math.min(h,72)/24;L.skills.sword=clamp(L.skills.sword+g*.6,0,100);L.skills.foraging=clamp(L.skills.foraging+g*.5,0,100);L.skills.building=clamp(L.skills.building+(h>12?g*.4:0),0,100);if(h>12)L.day={};}
function lifeMenu(){const L=lifeInit(),b=L.body;const wd=worstDays();
 const look=[b.beard<.1?'Clean-shaven':b.beard<.35?'Stubble':b.beard<.7?'Short beard':'Full beard',b.tan>.3?'tanned':'',b.dirt>.3?'dirty':'',b.sick>35?'🤒 sick':'',b.fit>.3?'fit':b.fit<-.3?'weak':'',b.mass<-.3?'thin':b.mass>.45?'well-fed':'',b.scars.length?b.scars.length+' scar'+(b.scars.length>1?'s':''):''].filter(Boolean).join(' · ');
 return `<div class="smSec">His body</div><div class="smTxt">${look}</div><div class="smSec">Skills</div>${skillKeysShown().map(k=>bar(SKILL_NAMES[k][0].toUpperCase()+SKILL_NAMES[k].slice(1)+' <span class="dim">'+skillWord(L.skills[k])+'</span>',L.skills[k],'#ffc36b')).join('')}${wd.length?'<div class="smSec">His worst days</div><div class="smTxt">'+wd.map(w=>'• '+esc(w.day)+': '+esc(w.what)).join('<br>')+'</div>':''}`;}
function routineMods(o){const r=routine(),L=lifeInit(),n=S.needs;const mul=(k,f)=>{for(const x of o)if(x[0]===k)x[1]*=f;};const add=(k,w)=>o.push([k,w]);
 const wet=W.rain>.5||W.snow>.5;const fire=fires().find(x=>true);const C=campState();
 if(fire&&fire.spec.doused&&!wet)add('relight',r.ph==='evening'||W.night>.5||W.snow>.2?4:1.2);
 if(L.body.sick>35){mul('practice',.2);mul('run',.1);mul('explore',.3);mul('prep',.3);mul('bench',2.5);if(fire&&!fire.spec.doused)add('warm',3);}
 if(L.body.dirt>.45&&!wet)add('wash',2.5);
 if(!wet){if(C.wood<3)add('chop',6);else if(C.wood<12)add('chop',r.ph==='work'||r.ph==='morning'?2.4:.8);else add('chop',.25);
  add('fish',r.ph==='afternoon'||r.ph==='morning'?1.8:r.ph==='work'?1.2:.3);
  if(C.garden.growth>=1)add('garden',4);else if(NOW()-(C.garden.watered||0)>14*36e5)add('garden',r.ph==='morning'||r.ph==='work'?2.4:.6);
  if(r.ph==='evening'||r.ph==='night')add('fireside',r.ph==='evening'?3.2:1.5);
  if(SHRINE.g&&(r.ph==='evening'||r.ph==='morning')){const fp=faithPath();if(fp==='devoted'||fp==='trusting')add('shrine',1.4);}add('sharpen',r.ph==='evening'?.6:.25);}
 if(n.hunger<65&&(C.fish>0||C.food>0||C.meals>0))add('eatcamp',n.hunger<35?9:n.hunger<50?4:1.6);
 switch(r.ph){
  case 'morning':if(!L.day.washed&&!wet)add('wash',4);add('stretchy',1.2);mul('practice',1.6);mul('pray',1.5);mul('stargaze',.1);break;
  case 'work':mul('prep',2);mul('project',1.7);mul('explore',1.5);mul('forage',1.6);mul('practice',1.2);mul('dance',.5);mul('stargaze',.1);break;
  case 'midday':if(n.hunger<85){if(fire&&!fire.spec.doused&&!L.day.cookedMid)add('cook',3.5);else add('forage',2.2);}mul('bench',1.5);mul('stargaze',.1);break;
  case 'afternoon':mul('practice',1.4);mul('pond',1.4);mul('talkp',1.5);mul('project',1.3);mul('stargaze',.2);break;
  case 'evening':if(fire&&!fire.spec.doused&&!L.day.cooked&&n.hunger<90)add('cook',3);mul('firewood',1.8);mul('bench',1.6);mul('stargaze',1.4);mul('talkp',2);mul('practice',.3);mul('prep',.4);mul('armorOff',2.2);break;
  case 'night':mul('stargaze',1.5);mul('practice',.1);mul('explore',.1);mul('prep',.1);break;}}

/* ================= the camp: a fire with log seats, a woodpile and a garden that change over the days ================= */
const CAMP={pos:new THREE.Vector3(-1.3,0,3.7)};
CAMP.block=new THREE.Vector3(CAMP.pos.x+2.6,0,CAMP.pos.z+1.0);
CAMP.garden=new THREE.Vector3(CAMP.pos.x-3.7,0,CAMP.pos.z+1.3);
CAMP.seats=[0,1,2,3].map(i=>{const a=i*TAU/4+.5;const p=new THREE.Vector3(CAMP.pos.x+Math.sin(a)*1.6,0,CAMP.pos.z+Math.cos(a)*1.6);return {p,yaw:Math.atan2(CAMP.pos.x-p.x,CAMP.pos.z-p.z),by:null};});
let CAMPFIRE=null;const CAMPV={};
function fires(){const L=OBJ.list.filter(isFire);return CAMPFIRE?[CAMPFIRE,...L]:L;}
function campState(){const L=lifeInit();L.camp=L.camp||{wood:6,fish:1,food:3,meals:0,garden:{growth:.15,watered:0},doused:false};return L.camp;}
function buildCamp(){if(CAMPFIRE)return;const C=campState();const gy=p=>gY(p.x,p.z);
 const stoneM=new THREE.MeshStandardMaterial({color:LC('#8d8a82'),roughness:.95}),logM=new THREE.MeshStandardMaterial({color:LC('#5e4129'),roughness:.9}),cutM=new THREE.MeshStandardMaterial({color:LC('#c9a874'),roughness:.85,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
 const fg=new THREE.Group();fg.position.set(CAMP.pos.x,gy(CAMP.pos),CAMP.pos.z);scene.add(fg);
 for(let i=0;i<11;i++){const a=i/11*TAU;const s=new THREE.Mesh(new THREE.DodecahedronGeometry(.12,0),stoneM);s.position.set(Math.sin(a)*.5,.05,Math.cos(a)*.5);s.scale.set(1.3,.7,1);s.rotation.set(Math.random()*3,Math.random()*3,0);s.castShadow=true;s.receiveShadow=true;fg.add(s);}
 for(let i=0;i<5;i++){const a=i/5*TAU;const l=new THREE.Mesh(new THREE.CylinderGeometry(.045,.055,.62,7),logM);l.position.set(Math.sin(a)*.13,.16,Math.cos(a)*.13);l.lookAt(fg.position.x,fg.position.y+.5,fg.position.z);l.rotateX(Math.PI/2);l.castShadow=true;fg.add(l);}
 const flameM=new THREE.MeshStandardMaterial({color:LC('#ffb347'),emissive:LC('#ff7b1c'),emissiveIntensity:1.8,transparent:true,opacity:.88,depthWrite:false});
 const fl=[];for(let i=0;i<3;i++){const f=new THREE.Mesh(new THREE.ConeGeometry(.13-i*.03,.46-i*.1,7),flameM);f.position.set((i-1)*.05,.34-i*.03,(i%2)*.04);fg.add(f);fl.push(f);}
 const light=campLight;light.intensity=0;light.position.set(0,.7,0);fg.add(light);
 CAMPFIRE={alive:true,camp:true,id:-1,spec:{name:'campfire',doused:!!C.doused},g:fg,flames:fl,light,flameM,size:new THREE.Vector3(1,.5,1)};
 // log seats around the fire
 for(const s of CAMP.seats){const sg=new THREE.Group();sg.position.set(s.p.x,gy(s.p),s.p.z);sg.rotation.y=s.yaw;const lg=new THREE.Mesh(new THREE.CylinderGeometry(.2,.21,1.15,10),logM);lg.rotation.z=Math.PI/2;lg.position.y=.22;lg.castShadow=true;lg.receiveShadow=true;sg.add(lg);
  for(const sx of [-.583,.583]){const e=new THREE.Mesh(new THREE.CircleGeometry(.198,10),cutM);e.position.set(sx,.22,0);e.rotation.y=sx>0?Math.PI/2:-Math.PI/2;sg.add(e);}scene.add(sg);}
 // woodpile with a chopping block
 const wg=new THREE.Group();wg.position.set(CAMP.block.x,gy(CAMP.block),CAMP.block.z);scene.add(wg);
 const blk=new THREE.Mesh(new THREE.CylinderGeometry(.26,.28,.42,12),logM);blk.position.y=.21;blk.castShadow=true;wg.add(blk);const top=new THREE.Mesh(new THREE.CircleGeometry(.26,12),cutM);top.rotation.x=-Math.PI/2;top.position.y=.432;wg.add(top);
 const stack=new THREE.Group();stack.position.set(.35,.002,-.88);wg.add(stack);CAMPV.stack=stack;CAMPV.logGeo=new THREE.CylinderGeometry(.08,.08,.7,8);CAMPV.logM=logM;CAMPV.cutM=cutM;
 // garden bed
 const gg=new THREE.Group();gg.position.set(CAMP.garden.x,gy(CAMP.garden),CAMP.garden.z);scene.add(gg);
 const bed=new THREE.Mesh(new THREE.BoxGeometry(2.4,.12,1.5),new THREE.MeshStandardMaterial({color:LC('#4a3424'),roughness:1}));bed.position.y=.04;bed.receiveShadow=true;gg.add(bed);
 const leafM=new THREE.MeshStandardMaterial({color:LC('#4f9a3a'),roughness:.8}),fruitM=new THREE.MeshStandardMaterial({color:LC('#ff7a26'),roughness:.6});CAMPV.plants=[];
 for(let r=0;r<3;r++)for(let c=0;c<6;c++){const p=new THREE.Group();p.position.set(-1+c*.4,.1,-.5+r*.5);const lf=new THREE.Mesh(new THREE.ConeGeometry(.09,.3,5),leafM);lf.position.y=.15;p.add(lf);const lf2=lf.clone();lf2.rotation.z=.5;lf2.position.x=.05;p.add(lf2);const fr=new THREE.Mesh(new THREE.SphereGeometry(.06,7,5),fruitM);fr.position.y=.02;fr.scale.y=1.6;p.add(fr);p.userData.fruit=fr;gg.add(p);CAMPV.plants.push(p);}
 clearGrass([[CAMP.pos,2.7],[CAMP.block,1.5],[CAMP.garden,1.9]]);updCampVisuals(true);}
// trampled ground: take grass and flowers out of the camp, the woodpile and the garden
const GRASSM=[];function grassList(){if(!GRASSM.length)scene.traverse(o=>{if(o.isInstancedMesh&&(o.userData.n0||o.count)>=200&&!o.userData.noGrass)GRASSM.push(o);});return GRASSM;}
function clearGrass(zones){if(!zones||!zones.length)return;const m4=new THREE.Matrix4(),pos=new THREE.Vector3(),q=new THREE.Quaternion(),sc=new THREE.Vector3();
 for(const o of grassList()){const a=o.instanceMatrix.array,n=o.userData.n0||o.count;/* every blade that was planted, also the ones snow or thinning hide right now */let ch=false;for(let i=0;i<n;i++){const b=i*16;if(a[b]===0&&a[b+1]===0&&a[b+2]===0)continue;const x=a[b+12],z=a[b+14];for(const [c,r] of zones){const dx=x-c.x,dz=z-c.z;if(dx*dx+dz*dz<r*r){o.getMatrixAt(i,m4);m4.decompose(pos,q,sc);sc.set(0,0,0);m4.compose(pos,q,sc);o.setMatrixAt(i,m4);ch=true;break;}}}if(ch)o.instanceMatrix.needsUpdate=true;}}
function updCampVisuals(force){if(!CAMPV.stack)return;const C=campState();const n=Math.max(0,Math.min(24,Math.round(C.wood)));if(force||CAMPV.n!==n){CAMPV.n=n;CAMPV.stack.clear();for(let i=0;i<n;i++){const row=Math.floor(i/6),k=i%6;const l=new THREE.Mesh(CAMPV.logGeo,CAMPV.logM);l.rotation.x=Math.PI/2;l.position.set((k-2.5)*.172+(row%2)*.086,.081+row*.152,0);l.castShadow=true;l.receiveShadow=false;CAMPV.stack.add(l);}}
 const g=clamp(C.garden.growth,0,1);for(const p of CAMPV.plants){p.scale.setScalar(.25+g*.85);p.userData.fruit.visible=g>=1;}}
function updCamp(dt){if(!CAMPFIRE)return;const C=campState(),f=CAMPFIRE;const lit=!f.spec.doused&&C.wood>0;C.doused=f.spec.doused;
 const night=W.night||0,amt=lit?(.55+night*.45):0;for(let i=0;i<f.flames.length;i++){const m=f.flames[i];m.visible=lit;const k=amt*(1+Math.sin(T*(9+i*3)+i)*.12+Math.sin(T*23+i)*.06);m.scale.set(k,k*(1+Math.sin(T*13+i*2)*.15),k);}
 f.lf=(f.lf|0)+1;if(!lit)f.light.intensity=0;else if(f.lf&1||!(f.light.intensity>0))f.light.intensity=(1.2+night*2.2)*(1+Math.sin(T*17)*.08+Math.sin(T*7.3)*.06);   // (its flicker is told to every piece of ground, wall and coat it shines on: fifteen times a second is plenty)
 if(lit&&Math.random()<dt*(1.5+night*3))emit('spark',f.g.position.clone().add(new THREE.Vector3(Rn(-.1,.1),.5,Rn(-.1,.1))),new THREE.Vector3(Rn(-.2,.2),Rn(.8,1.6),Rn(-.2,.2)),Rn(.6,1.2),.05,'#ffb15a',0,.97);
 if(!lit&&C.wood<=0&&Math.random()<dt*.6)emit('puff',f.g.position.clone().add(new THREE.Vector3(0,.3,0)),new THREE.Vector3(Rn(-.1,.1),.5,Rn(-.1,.1)),2,.15,'#777777',.3,.98);}
function campHours(h){const C=campState();const lit=CAMPFIRE&&!CAMPFIRE.spec.doused&&C.wood>0;
 if(lit){C.wood=Math.max(0,C.wood-h*((W.night||0)>.4?.35:.08));if(C.wood<=0)addEvent('The fire burned down to ashes. Out of firewood.');}
 const wet=(W.rain||0)>.3||(NOW()-(C.garden.watered||0)<20*36e5);C.garden.growth=Math.min(1,C.garden.growth+h/48*(wet?1:.35));
 updCampVisuals();}
/* ---------- props held in the hand (same grip as Job's sword) ---------- */
let GRIP=null;
function makeProp(kind){const g=new THREE.Group();const wood=new THREE.MeshStandardMaterial({color:LC('#7a5634'),roughness:.8});const steel=new THREE.MeshStandardMaterial({color:LC('#b9bec4'),metalness:.9,roughness:.3});
 const M=(geo,mat,x,y,z)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;g.add(m);return m;};
 if(kind==='axe'){M(new THREE.CylinderGeometry(.018,.022,.72,8),wood,0,.24,0);const h=M(new THREE.BoxGeometry(.03,.16,.2),steel,0,.56,.08);h.rotation.x=.05;}
 else if(kind==='rod'){M(new THREE.CylinderGeometry(.008,.016,1.9,6),wood,0,.85,0);const line=new THREE.Mesh(new THREE.CylinderGeometry(.0015,.0015,1.6,3),new THREE.MeshBasicMaterial({color:'#e8e8e8'}));line.position.set(0,1.1,.35);line.rotation.x=.9;g.add(line);g.userData.line=line;}
 else if(kind==='bucket'){M(new THREE.CylinderGeometry(.13,.1,.22,12,1,true),wood,0,-.16,0).material.side=THREE.DoubleSide;M(new THREE.TorusGeometry(.12,.006,4,16,Math.PI),steel,0,-.04,0);}
 else if(kind==='book'){M(new THREE.BoxGeometry(.16,.03,.22),new THREE.MeshStandardMaterial({color:LC('#6b2a2a'),roughness:.7}),0,.02,.06);}
 else if(kind==='logs'){for(const [y,z] of [[0,0],[.07,.06],[.07,-.06]]){const l=M(new THREE.CylinderGeometry(.045,.05,.62,7),wood,.0,y-.02,z);l.rotation.x=Math.PI/2;l.rotation.z=.1;}}
 else if(kind==='basket'){const bm=new THREE.MeshStandardMaterial({color:LC('#a07a45'),roughness:.9,side:THREE.DoubleSide});M(new THREE.CylinderGeometry(.15,.11,.16,12,1,true),bm,0,-.2,0);M(new THREE.CircleGeometry(.11,12),bm,0,-.28,0).rotation.x=-Math.PI/2;M(new THREE.TorusGeometry(.14,.008,4,16,Math.PI),bm,0,-.12,0);for(let i=0;i<5;i++)M(new THREE.SphereGeometry(.035,6,5),new THREE.MeshStandardMaterial({color:LC(['#7b1e3a','#3d2a6b','#c23b22','#5b3a1e','#8a1c2b'][i]),roughness:.5}),Rn(-.07,.07),-.14,Rn(-.07,.07));}
 else if(kind==='plank'){const pl=M(new THREE.BoxGeometry(.05,1.2,.16),wood,0,.1,0);pl.rotation.z=.25;}
 else if(kind==='fish'){const b=M(new THREE.SphereGeometry(.06,10,8),new THREE.MeshStandardMaterial({color:LC('#8fa7b5'),metalness:.6,roughness:.35}),0,.12,0);b.scale.set(.6,2.2,1);}
 return g;}
function propOn(hand,kind,who){propOff(who);if(!hand||!GRIP)return null;const p=makeProp(kind);p.position.copy(GRIP.p);p.quaternion.copy(GRIP.q);hand.add(p);who.prop=p;return p;}
function propOff(who){if(who&&who.prop){if(who.prop.parent)who.prop.parent.remove(who.prop);who.prop=null;}}
function freeSeat(who){return CAMP.seats.find(s=>!s.by||s.by===who||(s.by.alive===false)||(s.by===KS&&KS.base!=='sit'))||null;}
function sitLog(seat){seat.by=KS;const fwd=new THREE.Vector3(Math.sin(seat.yaw),0,Math.cos(seat.yaw));const front=seat.p.clone().add(fwd.clone().multiplyScalar(.58));
 return [...toStand(),A.walk(front.x,front.z,.12),A.fn(()=>{KS.yawT=seat.yaw;KS.yaw=wrapA(KS.yaw);}),A.wait(.4),A.fn(()=>{const p=seat.p.clone().add(fwd.clone().multiplyScalar(-(CH.sitPelvisZ||0)+.04));KS.slide={from:KS.pos.clone(),to:new THREE.Vector3(p.x,0,p.z),t:0};KS.seat={y:-.03};KS.seatH=null;KS.loc='camp';}),A.base('sit')];}
/* ---------- Job's real work ---------- */
function jobWork(kind){const C=campState(),L=lifeInit();const H=CH.bones.hand_r;
 if(kind==='chop'){const b=CAMP.block;const a=Math.atan2(CAMP.pos.x-b.x,CAMP.pos.z-b.z)+Math.PI;const sx=b.x+Math.sin(a)*.75,sz=b.z+Math.cos(a)*.75;const seq=[...toStand(),A.fn(()=>{if(ARMOR.on)armorOff();}),A.walk(sx,sz,.08),A.fn(()=>{facePoint(b);propOn(H,'axe',KS);})];
  for(let i=0;i<5;i++)seq.push(CH.clips.TreeChopping_Loop?A.anim('TreeChopping_Loop',.97,{once:true}):A.anim('Sword_Attack',1.05,{once:true}),A.fn(()=>{sfxJ('chop',.55);for(let k=0;k<5;k++)emit('puff',new THREE.Vector3(b.x,gY(b.x,b.z)+.45,b.z),new THREE.Vector3(Rn(-1,1),Rn(.8,1.6),Rn(-1,1)),.6,.05,'#d8b77e',0,.9);}),A.wait(.25));
  seq.push(A.fn(()=>{propOff(KS);C.wood=Math.min(30,C.wood+2);updCampVisuals();bodyAdd('dirt',.05);bodyAdd('fit',.01);skillUp('building',.4);S.needs.energy=Math.max(0,S.needs.energy-4);think('🪓',pick(['That should keep the fire going tonight.','Good. Arms are burning.','One more stack. Done.']));addEvent('Job chopped firewood.');}));Q(...seq);return;}
 if(kind==='fish'){const a=Math.atan2(KS.pos.x-POND.pos.x,KS.pos.z-POND.pos.z)+Rn(-.6,.6);const r=(POND.rEff||POND.r)+.55;const sx=POND.pos.x+Math.sin(a)*r,sz=POND.pos.z+Math.cos(a)*r;const wait=Rn(14,26);
  Q(...toStand(),A.walk(sx,sz,.08),A.fn(()=>{facePoint(POND.pos);propOn(H,'rod',KS);sfxJ('splash',.25);}),A.anim('Crouch_Idle_Loop',wait),A.fn(()=>{const ok=Math.random()<.45+L.skills.foraging/220;propOff(KS);
   if(ok){C.fish++;skillUp('foraging',1);sfxJ('splash',.5);propOn(H,'fish',KS);setTimeout(()=>propOff(KS),2600);think('🐟',pick(['Got one! Dinner.','Ha! Look at the size of it.','Finally. Come here, you.']));addEvent('Job caught a fish.');}
   else think('🎣',pick(['Nothing. They\'re laughing at me down there.','Not a nibble.','Fish are smarter than they look.']));}),A.anim('Interact',1.2,{once:true}));return;}
 if(kind==='garden'){const g=CAMP.garden;const ripe=C.garden.growth>=1;Q(...toStand(),A.walk(g.x+1.5,g.z+.2,.15),A.fn(()=>{facePoint(g);if(!ripe)propOn(H,'bucket',KS);}),...(CH.clips.Farm_Watering?(ripe?[A.anim('Farm_Harvest',2.5,{once:true}),A.anim('Farm_Harvest',2.5,{once:true}),A.anim('Farm_Harvest',2.5,{once:true})]:[A.anim('Farm_Watering',3.8,{once:true}),A.anim('Farm_PlantSeed',2.7,{once:true})]):[A.anim('Fixing_Kneeling',ripe?7:6)]),A.fn(()=>{propOff(KS);
  if(ripe){C.food+=9;C.garden.growth=.08;updCampVisuals();skillUp('foraging',2);think('🥕','Look at these. Grew them myself.');addEvent('Job harvested the garden.');addMajor('Job harvested his first garden.');}
  else{C.garden.watered=NOW();C.garden.growth=Math.min(1,C.garden.growth+.02);updCampVisuals();think('🌱',pick(['Grow, you little bastards.','Coming along.','Needs more sun.']));}bodyAdd('dirt',.06);}));return;}
 if(kind==='eatcamp'){const fp=CAMP.pos;const hasFish=C.fish>0,hasFood=C.food>0||C.meals>0;if(!hasFish&&!hasFood)return;
  Q(...toStand(),A.walk(fp.x+.9,fp.z+.6,.25),A.fn(()=>facePoint(fp)),A.base('kneel'),A.wait(hasFish&&!CAMPFIRE.spec.doused?6:3.5),A.fn(()=>{let gain;if(C.meals>0){C.meals--;gain=38;}else if(hasFish&&!CAMPFIRE.spec.doused){C.fish--;gain=30+L.skills.cooking*.2;skillUp('cooking',1.2);}else if(C.food>0){C.food--;gain=18;}else{C.fish--;gain=14;}
   S.needs.hunger=Math.min(100,S.needs.hunger+gain);S.needs.fun=Math.min(100,S.needs.fun+3);sfxJ('crunch',.5);L.day.cooked=true;think('🍲',gain>=30?pick(['Hot food. Thank god. Or… you.','That hit the spot.']):pick(['Raw carrot again. Living the dream.','It\'s food.']));}),A.base('stand'));return;}
 if(kind==='fireside'){const s=freeSeat(KS);if(!s)return;Q(...sitLog(s));return;}
 if(kind==='sharpen'){const s=freeSeat(KS);const seq=s?sitLog(s):[...toStand()];Q(...seq,A.fn(()=>{startPractice();}),A.wait(6),A.fn(()=>{for(let i=0;i<6;i++)setTimeout(()=>{sfxJ('clink',.25);},i*700);}),A.wait(4.5),A.fn(()=>{endPractice();think('🗡️','Edge you could shave with.');}));return;}}
/* ---------- everyone else's lives ---------- */
const ROLES=['woodcutter','gardener','fisher','cook','builder','forager'];
const ROLE_LABEL={woodcutter:'chopping firewood',gardener:'tending the garden',fisher:'fishing at the pond',cook:'cooking at the fire',builder:'working on a building',forager:'gathering food'};
function people(){return OBJ.list.filter(o=>o.alive&&o.person&&!o.hostile&&!(o.dying>0));}
function npcInit(o){const s=o.spec;if(s.role&&!s.nw&&!s.bonds&&s.age_stage!=='baby'&&o.created&&NOW()-o.created<12e4)rtnFresh(o);   /* made just now with a trade already: it keeps the trade, and knows nobody yet */
 if(!s.role){rtnFresh(o);const age=s.age_stage||'adult';s.role=age==='baby'?'baby':age==='child'?'child':rtnFresh(o)?'villager':ROLES[hashStr((s.name||'')+o.id)%ROLES.length];}
 if(!s.home||s.homeV!==2||Math.hypot(s.home.x,s.home.z)>WR-1.5){if(!o.life)o.life=lifeBlank();assignHome(o);}
 if(!o.life)o.life=lifeBlank();if(!o.handR&&o.model&&!o._crw)npcHand(o);}   // (whoever is drawn with the crowd has no bones to look for)
function npcHand(o){o.model.traverse(b=>{if(b.isBone&&b.name==='hand_r')o.handR=b;});}
function npcLeave(o){const l=o.life;if(!l)return;if(l.seat&&l.seat.by===o)l.seat.by=null;l.seat=null;propOff(o);o.lifeAnim=null;o.lifeOnce=false;if(o.sitY){o.g.position.y-=0;o.sitY=0;}}
function npcGo(o,x,z,run){o.target=new THREE.Vector3(x,0,z);o.run=run===2?2:!!run;}
// a longer way on an ordinary errand: children run, everybody else walks briskly (2), unless it really is far
function tripRun(o,d){return d<=22?false:isKid(o)||d>60&&!isElder(o)?true:2;}
function npcPlan0(o){const r=routine(),s=o.spec,ph=r.ph,others=people().filter(q=>q!==o);const w=[];const add=(a,x)=>w.push([a,x]);
 if(ph==='night'&&!s.visitor)return 'sleep';
 if((W.rain>.55||W.snow>.6)&&!s.visitor&&s.home&&Math.random()<.85)return 'shelter';
 if(s.role==='child'){add('play',4);add('social',1.5);add('rest',ph==='evening'?2.5:.4);add('home',1.2);}
 else if(s.visitor){add('social',3);add('rest',2);add('wander',1);}
 else{if(ph==='morning'||ph==='work')add('work',5);if(ph==='afternoon')add('work',2.5);if(ph==='midday'||ph==='evening')add('eat',1.6);
  add('social',ph==='evening'?3:ph==='midday'?2:.9);add('rest',ph==='evening'?3:ph==='midday'?1.4:.3);if(SHRINE.g&&villagerFaith(o)>30&&(ph==='evening'||ph==='morning'))add('worship',ph==='evening'?2.4:1);if(ph==='evening'&&others.length&&Math.random()<.35)add('dance',.9);add('wander',.8);
  if(s.home){add('home',ph==='morning'?2.6:ph==='evening'?1.8:.8);if(others.some(q=>q.spec.home&&!q.spec.homeShared))add('visit',ph==='afternoon'||ph==='evening'?1.5:.6);}add('explore',ph==='work'||ph==='afternoon'?.9:.25);}
 let tot=w.reduce((a,b)=>a+b[1],0),q=Math.random()*tot;for(const [a,x] of w){q-=x;if(q<=0)return a;}return w[0][0];}
function npcStart0(o){const l=o.life,s=o.spec,C=campState();npcLeave(o);l.act=npcPlan(o);l.stage='go';l.until=T+60;const p=o.g.position;
 if(l.act==='work'&&((s.role==='woodcutter'&&C.wood>=20)||(s.role==='cook'&&!(C.fish>0||C.food>0))))l.act=pick(['explore','home','visit']);
 if(!o._spdV){o._spdV=1;o.speed*=.86+((hashStr((s.name||'')+'spd')%100)/100)*.28;}
 switch(l.act){
  case 'sleep':{l.label='asleep at home';const d=npcDoor(o);npcGo(o,d.x,d.z);break;}
  case 'home':{l.label=pick(['at home','fixing up the tent','resting at home','tidying up at home']);const d=npcDoor(o);npcGo(o,d.x+Rn(-.4,.4),d.z+Rn(-.4,.4));break;}
  case 'shelter':{l.label='sheltering from the weather';const d=npcDoor(o);npcGo(o,d.x,d.z,true);break;}
  case 'visit':{const hs=people().filter(q=>q!==o&&q.spec.home&&!q.spec.homeShared&&!q.__sea&&bondOf(o,q)>-30);const fr=hs.length?pickFriend(o,hs):null;if(!fr){l.act='wander';const [a,b]=nearHome(o,2,7);npcGo(o,a,b);l.label='wandering';break;}
   l.with=fr;l.label='visiting '+(fr.spec.name||'a neighbor');const d=npcDoor(fr);npcGo(o,d.x+Rn(-.6,.6),d.z+Rn(-.6,.6));break;}
  case 'explore':{l.label=pick(EXPLORE_LABELS);const [a,b]=edgePoint();npcGo(o,a,b);break;}
  case 'work':{l.label=ROLE_LABEL[s.role]||'working';let x,z;
   if(s.role==='woodcutter'){x=CAMP.block.x-.75;z=CAMP.block.z+.1;}else if(s.role==='gardener'){x=CAMP.garden.x-1.5;z=CAMP.garden.z-.2;}
   else if(s.role==='fisher'){const a=Math.random()*TAU,r=(POND.rEff||POND.r)+.55;x=POND.pos.x+Math.sin(a)*r;z=POND.pos.z+Math.cos(a)*r;}
   else if(s.role==='cook'){x=CAMP.pos.x-.9;z=CAMP.pos.z-.6;}
   else if(s.role==='builder'){const sp=settleSpot();x=sp.x+.8;z=sp.z;}
   else{const [a,b]=diskPointR(6,12);x=a;z=b;}
   npcGo(o,x,z);break;}
  case 'eat':case 'rest':{const seat=freeSeat(o);l.label=l.act==='eat'?'eating by the fire':'sitting by the fire';if(seat){seat.by=o;l.seat=seat;const fwd=new THREE.Vector3(Math.sin(seat.yaw),0,Math.cos(seat.yaw));const f=seat.p.clone().add(fwd.multiplyScalar(.58));npcGo(o,f.x,f.z);}else{npcGo(o,CAMP.pos.x+Rn(-1.8,1.8),CAMP.pos.z+Rn(-1.8,1.8));}break;}
  case 'social':{const cands=people().filter(q=>q!==o&&q.life&&q.life.act!=='sleep'&&q.life.stage!=='talk');const near=cands.filter(q=>Math.hypot(q.g.position.x-p.x,q.g.position.z-p.z)<vilR()*.7);
   // a chat is with somebody who is there: with the people close by when there are a few of them (a friend on the far side of a large village is gone long before one gets there), and with Job only while he is up and within reach
   const close=near.filter(q=>(q.g.position.x-p.x)**2+(q.g.position.z-p.z)**2<784),jobOk=!KS.sleeping&&Math.hypot(KS.pos.x-p.x,KS.pos.z-p.z)<45;
   const useJob=jobOk&&(!near.length||Math.random()<.25);const tgt=useJob?null:pickFriend(o,close.length>2?close:near);l.chT=0;
   if(!tgt&&!useJob){l.act='wander';l.with=null;l.label='wandering';const [a,b]=nearHome(o,1.5,8);npcGo(o,a,b);break;}
   l.with=tgt;l.label=tgt?'talking with '+(tgt.spec.name||'someone'):'hanging around Job';
   const tp=tgt?tgt.g.position:KS.pos;const a=Math.atan2(p.x-tp.x,p.z-tp.z);npcGo(o,tp.x+Math.sin(a)*1.05,tp.z+Math.cos(a)*1.05);break;}
  case 'worship':{l.label='praying at the shrine';const sp=SHRINE.pos;npcGo(o,sp.x+Rn(-.7,.7),sp.z+1.3+Rn(0,.5));break;}
  case 'dance':l.label='dancing by the fire';npcGo(o,CAMP.pos.x+Rn(-2.2,2.2),CAMP.pos.z+Rn(-2.2,2.2));break;
  case 'play':{l.label='playing';let q=null;try{q=plcPlay(o);}catch(e){}q=q||[CAMP.pos.x+Rn(-6,6),CAMP.pos.z+Rn(-6,6)];npcGo(o,q[0],q[1],true);l.hops=3+(Math.random()*3|0);break;}
  default:{l.label='wandering';const [a,b]=Math.random()<.65?nearHome(o,1.5,8):diskPointR(2,13);npcGo(o,a,b);}}
 if(o.target){const dd=Math.hypot(o.target.x-p.x,o.target.z-p.z);l.until=T+12+dd/Math.max(.5,strollV(o))*1.7;if(dd>22&&l.act!=='sleep'&&o.run!==true)o.run=tripRun(o,dd);}}
function npcArrive0(o){const l=o.life,s=o.spec,C=campState(),p=o.g.position;l.stage='do';
 const face=(x,z)=>{o._yawT=Math.atan2(x-p.x,z-p.z);};
 switch(l.act){
  case 'sleep':o.lifeAnim='lie';o.lifeOnce=true;l.until=T+99999;break;
  case 'work':l.until=T+Rn(22,40);l.tick=T+3;
   if(s.role==='woodcutter'){face(CAMP.block.x,CAMP.block.z);o.lifeAnim=o.clips.TreeChopping_Loop?'chop2':'chop';propOn(o.handR,'axe',o);}
   else if(s.role==='fisher'){face(POND.pos.x,POND.pos.z);o.lifeAnim='crouch';propOn(o.handR,'rod',o);}
   else if(s.role==='gardener'){face(CAMP.garden.x,CAMP.garden.z);o.lifeAnim=o.clips.Farm_Watering?'water':'work';}
   else if(s.role==='cook'){face(CAMP.pos.x,CAMP.pos.z);o.lifeAnim='work';}
   else if(s.role==='builder'){o.lifeAnim=Math.random()<.5?'work':'interact';}
   else{o.lifeAnim='pick';}
   break;
  case 'eat':case 'rest':l.until=T+Rn(18,40);if(l.seat){const seat=l.seat,fwd=new THREE.Vector3(Math.sin(seat.yaw),0,Math.cos(seat.yaw));const q=seat.p.clone().add(fwd.multiplyScalar(-(CH.sitPelvisZ||0)+.04));p.x=q.x;p.z=q.z;o.g.rotation.y=seat.yaw;o.lifeAnim='sit';o.seated=true;}else{face(CAMP.pos.x,CAMP.pos.z);o.lifeAnim='crouch';}if(l.act==='eat')poseEat(o);
   if(l.act==='eat'){if(C.meals>0)C.meals--;else if(C.food>0)C.food=Math.max(0,C.food-.5);}break;
  case 'social':{const t=l.with,tOk=!!(t&&t.alive&&t.life),toJob=!t&&l.label==='hanging around Job',tp=tOk?t.g.position:toJob?KS.pos:null,td=tp?Math.hypot(tp.x-p.x,tp.z-p.z):0;
   if(t&&!tOk||td>(tOk?2.7:3.4)){   // whoever they came to see is not here (gone on since, or the way was too long): after them once or twice while they are near, and otherwise no speech to the empty air
    if(!(l.chT>T))l.ch=0;l.chT=T+90;if(tp&&td<34&&++l.ch<3&&!(tOk?t.life.act==='sleep':KS.sleeping)){l.stage='go';l.until=T+Math.min(45,10+td*1.5);const a=Math.atan2(p.x-tp.x,p.z-tp.z);npcGo(o,tp.x+Math.sin(a)*1.05,tp.z+Math.cos(a)*1.05);break;}
    l.until=T+Rn(1,3);o.lifeAnim='idle';break;}
   l.until=T+Rn(12,20);if(tOk){face(t.g.position.x,t.g.position.z);if(t.life.stage==='do'&&!t.seated&&t.life.act!=='sleep'&&t.life.act!=='work'){t._yawT=Math.atan2(p.x-t.g.position.x,p.z-t.g.position.z);t.lifeAnim='talk';t.life.until=Math.max(t.life.until,l.until);}o.lifeAnim='talk';bondAdd(o,t,3);npcConversation(o,t);}
   else{face(KS.pos.x,KS.pos.z);o.lifeAnim='talk';npcSay(o,pick(NPC_LINES.toJob),3.5);}break;}
  case 'worship':l.until=T+Rn(14,24);o._yawT=Math.atan2(SHRINE.pos.x-p.x,SHRINE.pos.z-p.z);o.lifeAnim='work';break;
  case 'dance':l.until=T+Rn(10,18);o.lifeAnim='dance';break;
  case 'play':if(--l.hops>0){l.stage='go';let q=null;try{q=plcHop(o);}catch(e){}q=q||[p.x+Rn(-2.5,2.5),p.z+Rn(-2.5,2.5)];npcGo(o,q[0],q[1],true);if(Math.random()<.3)npcSay(o,pick(NPC_LINES.child),2);}else{l.until=T+Rn(4,8);o.lifeAnim='idle';}break;
  case 'home':{l.until=T+Rn(18,45);const h=homeAnchor(o);o._yawT=Math.atan2(p.x-h.x,p.z-h.z);o.lifeAnim=pick(['work','crouch','idle','interact','sit']);if(o.lifeAnim==='sit')o.lifeAnim='crouch';if(Math.random()<.3)npcSay(o,pick(HOME_LINES),2.6);break;}
  case 'shelter':l.until=T+Rn(25,50);o.lifeAnim='crouch';if(Math.random()<.4)npcSay(o,pick(['Ugh, this weather.','Staying in till it passes.','The god must be in a mood.']),2.6);break;
  case 'explore':l.until=T+Rn(14,30);o.lifeAnim=pick(['crouch','pick','idle']);if(Math.random()<.45)setTimeout(()=>{if(o.alive)npcSay(o,pick(EDGE_LINES),3);},2000);break;
  case 'visit':{const fr=l.with;l.until=T+Rn(14,26);if(fr&&fr.alive&&fr.life&&Math.hypot(fr.g.position.x-p.x,fr.g.position.z-p.z)<4.5&&fr.life.act!=='sleep'&&!fr.held&&!fr.air){face(fr.g.position.x,fr.g.position.z);if(fr.life.stage==='do'&&!fr.seated){fr._yawT=Math.atan2(p.x-fr.g.position.x,p.z-fr.g.position.z);fr.lifeAnim='talk';fr.life.until=Math.max(fr.life.until,l.until);}o.lifeAnim='talk';bondAdd(o,fr,4);npcConversation(o,fr);}
   else{const d=npcDoor(fr||o);face(d.x,d.z);o.lifeAnim='idle';l.until=T+Rn(4,7);if(Math.random()<.6)npcSay(o,pick(['Hello? Anyone home?','Hm. Not here.','Guess they\'re out.']),2.4);}break;}
  default:l.until=T+Rn(5,10);o.lifeAnim='idle';}}
function npcFinish0(o){const l=o.life,s=o.spec,C=campState();if(l.act==='work'){
  if(s.role==='woodcutter'){C.wood=Math.min(30,C.wood+1);updCampVisuals();}
  else if(s.role==='gardener'){C.garden.watered=NOW();if(C.garden.growth>=1){C.food+=7;C.garden.growth=.08;addEvent((s.name||'Someone')+' harvested the garden.');}else C.garden.growth=Math.min(1,C.garden.growth+.02);updCampVisuals();}
  else if(s.role==='fisher'){if(Math.random()<.55){C.fish++;npcSay(o,pick(['Got one!','Ha! Dinner.','Look at this one!']),2.5);}}
  else if(s.role==='cook'){if(C.fish>0||C.food>0){if(C.fish>0)C.fish--;else C.food--;C.meals=Math.min(8,C.meals+2);npcSay(o,pick(['Stew\'s ready. Come eat.','Food! Before it gets cold.']),3);}}
  else if(s.role==='builder'){const c=colonyInit();c.hours+=.4;}
  else{C.food+=1;}}
 if(l.act==='explore'&&Math.random()<.5){C.food+=1;}
 if(l.act==='home'&&s.home&&!s.homeShared&&(s.homeLvl||0)<3){s.homeXp=(s.homeXp||0)+.8;if(s.homeXp>=30){s.homeXp=0;s.homeLvl=(s.homeLvl||0)+1;addNews('🏠',(s.name||'Someone')+' improved their home.');npcSay(o,pick(['Look at that. Not bad.','Finally finished it.','Home\'s looking better.']),2.6);}}
 if(o.seated){o.seated=false;}npcLeave(o);l.stage='idle';l.act=null;}
function npcTick0(o,dt){npcInit(o);const l=o.life;if(o.spec.role==='baby'){o.lifeAnim='sit';return true;}
 if(KS.riding===o)return false;
 if(l.stage==='idle'){if(T>(l.wait||0))npcStart(o);return true;}
 if(l.stage==='go'){if(!o.target&&!o.moving){npcArrive(o);}else if(T>l.until){o.target=null;npcArrive(o);}return true;}
 if(l.stage==='do'){
  if(l.act==='sleep'){if(routine().ph!=='night'){npcLeave(o);if(o.clips.LayToIdle){o.lifeAnim='getup';o.lifeOnce=true;}else o.lifeAnim='idle';l.stage='idle';l.wait=T+Rn(2.6,8);if(Math.random()<.5)npcSay(o,pick(NPC_LINES.morning),2.5);}return true;}
  if(l.act==='work'&&o.spec.role==='gardener'&&o.clips.Farm_Watering&&T>(l.gt||0)){l.gt=T+Rn(5,9);o.lifeAnim=pick(campState().garden.growth>=.9?['harvest','harvest','water']:['water','plant','water']);}
  if(l.act==='work'&&o.spec.role==='woodcutter'&&T>(l.tick||0)){l.tick=T+(o.lifeAnim==='chop2'?.97:1.15);sfxAt('chop',.5,CAMP.block);const b=CAMP.block;emit('puff',new THREE.Vector3(b.x,gY(b.x,b.z)+.45,b.z),new THREE.Vector3(Rn(-1,1),Rn(.8,1.4),Rn(-1,1)),.5,.04,'#d8b77e',0,.9);}
  if(T>l.until){npcFinish(o);l.wait=T+Rn(1,4);}
  return true;}
 return true;}
/* ---------- little speech bubbles over other people ---------- */
const NB=[];let NBvoice=0,NBgap=0;   // NBgap: passing remarks leave a little quiet between them
const TALK={until:0,chatT:-999};
function playerChatting(){return RT-TALK.chatT<25||(AI.busy&&AI.kind==='chat')||!!KS.convo;}
function chatterOK(){return !playerChatting()&&RT>=TALK.until&&!(CAP&&CAP.on)&&T>=(KS.speakingUntil||0)&&!FATE.stop&&!document.hidden;}
function claimTalk(sec){TALK.until=Math.max(TALK.until,RT+sec);}
function bgAIok(){return RT-TALK.chatT>60&&!(AI.busy&&AI.kind==='chat');}
/* how well a villager can be heard from where you are looking: 1 close by, fainter farther off, 0 out of earshot. Someone near the middle of your view
   counts as near however high you are looking from (only those within 11 steps of the eye itself used to be heard, which on a phone is hardly anyone). */
function npcHear(o){try{const p=o.g.position,d=camera.position.distanceTo(p),t=controls.target,f=Math.hypot(p.x-t.x,p.z-t.z);if(d<30)return clamp(1.18-d/40,.42,1);return f<14&&d<60?clamp(.95-d/110,.36,.7):0;}catch(e){return 0;}}
function npcSay(o,text,dur,force){if(!o||!o.alive||!text)return;
 if(!force){const vis=NB.filter(b=>RT<b.until&&b.o!==o).length;if(playerChatting()||vis>=2||(RT<TALK.until&&vis>=1)||(T<(KS.speakingUntil||0)&&camera.position.distanceTo(o.g.position)<14))return;}let b=NB.find(x=>x.o===o);if(!b){const el=document.createElement('div');el.className='nb';document.body.appendChild(el);b={el,o};NB.push(b);}
 b.el.innerHTML='<b>'+esc((o.spec.name||'').split(' ')[0])+'</b>'+esc(text);b.until=RT+(dur||Math.max(2.6,text.length/11));b.el.classList.add('show');o.speakUntil=T+Math.min(4,text.length/12);
 if(VOICE.on&&(WATCH.speed||1)===1&&npcHear(o)>0&&T>(KS.speakingUntil||0)&&RT>NBvoice&&(force||RT>NBgap)&&!document.hidden){const d=Math.max(2.5,String(text).length/11.5+.9);NBvoice=RT+d;NBgap=RT+d+14;try{speakLine(text,true,o);}catch(e){}}}
function updNB(){for(let i=NB.length-1;i>=0;i--){const b=NB[i];if(!b.o.alive){b.el.remove();NB.splice(i,1);continue;}if(RT>b.until){if(!b.off){b.off=1;b.el.classList.remove('show');}continue;}b.off=0;
 const v=b.o.g.position.clone();v.y+=(b.o.size?Math.min(b.o.size.y,2.2):1.8)+.25;const c=v.project(camera);if(c.z>1||Math.abs(c.x)>1.1||Math.abs(c.y)>1.1){b.el.style.visibility='hidden';continue;}b.el.style.visibility='';b.el.style.transform='translate('+clamp((c.x*.5+.5)*innerWidth,100,innerWidth-112)+'px,'+((-c.y*.5+.5)*innerHeight)+'px) translate(-50%,-100%)';}}
const NPC_LINES={
 toJob:['Morning, Job.','You look tired. Sleep, maybe?','Need a hand with anything?','The sky\'s been quiet today. I don\'t trust it.','Thanks for letting me stay here.','Did you eat yet?'],
 morning:['Ugh. Morning already.','Who\'s making breakfast?','Slept like a rock.','Dreamed about the sky again.'],
 child:['You\'re it!','Catch me!','Look! Look what I found!','I\'m faster than you!','Can we go to the pond?'],
 open:['Did you feel it last night? The sky went quiet.','It talks to him, you know. The voice up there.','Job works harder than anyone I\'ve met.','I keep thinking about home.','We need more firewood before winter.','The garden\'s coming along.','Have you ever seen the sky do… that?','I don\'t know what we\'d do without Job.','Do you think it\'s watching us right now?','My back is killing me.'],
 reply:['Ha. Right.','Mm. Maybe.','You think so?','Don\'t start.','Honestly? Same.','I\'ll believe it when I see it.','Shh. It might be listening.','Tell me about it.','That\'s what I said!','Huh. Never thought of it that way.']};
const NPCAI={next:0,busy:false};
async function npcConversation(a,b){if(!a.alive||!b.alive)return;if(!chatterOK())return;claimTalk(12);const lines=await npcLines(a,b);let t=0;for(const ln of lines){const who=ln.who==='B'?b:a;setTimeout(()=>{if(who.alive&&who.life&&who.life.act!=='sleep')npcSay(who,ln.text,3.2,true);},t);t+=Math.max(2600,ln.text.length*60);}}
async function npcLines(a,b){const ev=(mem.events||[]).slice(-1)[0];const canned=()=>{try{const X=murPair(a,b);if(X)return X;}catch(e){}const fa=villagerFaith(a);const o=fa>45&&Math.random()<.4?pick(FAITH_LINES.believer):fa<-20&&Math.random()<.5?pick(FAITH_LINES.heretic):Math.random()<.35&&ev?'Did you hear? '+ev.text.replace(/\.$/,'')+'.':pick(NPC_LINES.open);return [{who:'A',text:o},{who:'B',text:pick(NPC_LINES.reply)}];};
 if(!AI.fn||NPCAI.busy||RT<NPCAI.next||document.hidden||(WATCH.speed||1)>10||!bgAIok())return canned();NPCAI.busy=true;NPCAI.next=RT+150;
 const desc=o=>(o.spec.name||'someone')+' ('+[o.spec.gender,ageWord(o),o.spec.personality,o.spec.role,'faith: '+faithWord(villagerFaith(o)),o.spec.relationship?'to Job: '+o.spec.relationship:''].filter(Boolean).join(', ')+')';
 const prompt=`Two people who live in Job's meadow are chatting while ${a.life.label||'together'}. A is ${desc(a)}. B is ${desc(b)}. How they feel about each other: ${bondWord((bondOf(a,b)+bondOf(b,a))/2)}. It is ${routine().ph}. Job (a knight) is nearby; they know an unseen god speaks to him from the sky and shapes their world. Recent events: ${(mem.events||[]).slice(-4).map(e=>e.text).join(' / ')||'nothing much'}.
Write a short, natural exchange (2 to 4 lines total, alternating, each under 14 words) that sounds like real people: gossip, teasing, worries, plans, feelings about Job or the god, or what they're doing. ${SET_MATURE?'Mild swearing is fine. ':''}Return ONLY JSON: [{"who":"A"|"B","text":"..."}]`;
 try{const r=await AI.fn(prompt,{modelTier:'quick',cache:false});const j=parseJSON(r&&r.text);NPCAI.busy=false;if(Array.isArray(j)&&j.length)return j.slice(0,4).map(x=>({who:x.who==='B'?'B':'A',text:String(x.text||'').slice(0,120)})).filter(x=>x.text);}catch(e){NPCAI.busy=false;if(e&&e.code==='rate_limited')NPCAI.next=RT+600;}
 NPCAI.busy=false;return canned();}

