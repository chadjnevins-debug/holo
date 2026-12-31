
/* ================= ready before it is needed =================
   Every kind of surface is drawn by a small program that the drawing chip has to build first, and while it builds one the picture stands still. They used to be built at the very moment a thing first
   came into view, and were thrown away as soon as nobody near needed them: each time somebody made from a photo stepped out of the near circle and back in, the chip built the same three once more.
   Now each is built once and kept. And while the start menu or a page covers the village, the missing ones for everything that is about, in sight or not, are built beforehand, one with each picture. ================= */
const RDY={max:170,Q:[],i:0,t:-1e9,L:[],now:false,n:0,ms:0,w:0,F:new Set()};
/* kept: a program goes when nobody counts as its user any more; from its first picture on the game itself counts as one (called where the new ones are counted, 75-box.js) */
function rdyHold(P,from){if(P.length<=RDY.max)for(const p of P)if(p.id>=from)p.usedTimes++;}
const rdyMiss=m=>Array.isArray(m)?m.some(rdyMiss):!!m&&m.visible!==false&&!renderer.properties.get(m).programs;
/* everything about that has never been drawn yet: first what stands there, then what is put away for now (stars, rainbows, the lamps of the night) */
function rdyList(){const A=[],B=[],S=new Set();RDY.L.length=0;const walk=(o,v)=>{if(o.visible===false)v=false;else if(v&&o.isLight)RDY.L.push(o);const m=o.material;if(m&&o.layers.mask!==0&&!S.has(m)){S.add(m);if(rdyMiss(m))(v?A:B).push(o);}
  for(const c of o.children)walk(c,v);};walk(scene,true);RDY.Q=A.concat(B);RDY.i=0;}
/* one new program, or two thousandths of a second of looking for one; behind the start menu, where nothing moves, as many as fit into a good thirtieth of a second (whoever taps "enter" soon is not to wait for the rest all at
   once). The picture's own scene stands in for "everything", so that the lights are the very same */
function rdyStep(){const t=performance.now(),P=renderer.info.programs,max=startOpen?35:0;let n=P.length;RDY.L=RDY.L.filter(l=>l.parent);
 while(RDY.i<RDY.Q.length){const o=RDY.Q[RDY.i++];if(!rdyMiss(o.material))continue;let q=o;while(q&&q!==scene)q=q.parent;if(!q)continue;const u=performance.now();
  scene.traverse=f=>f(o);scene.traverseVisible=f=>{for(const l of RDY.L)f(l);};try{renderer.compile(scene,camera);}finally{delete scene.traverse;delete scene.traverseVisible;}
  const v=performance.now(),d=v-u,k=P.length-n;if(k>0){n=P.length;RDY.now=true;HEAT.w=(HEAT.w||0)+d;RDY.n+=k;RDY.ms+=d;if(d>RDY.w)RDY.w=d;if(v-t>=max)break;}if(v-t>Math.max(2,max))break;}
 if(RDY.i>=RDY.Q.length)RDY.Q.length=RDY.i=0;}
/* somebody made from a photo is drawn in ways of their own, and from afar there is only a stand-in of them: behind the start menu a few of them put their body on for a moment, so that theirs are built as well */
function rdyFolk(){if(!startOpen||RDY.F.size>11||!crwReady())return;let n=0;for(const o of pplAll())if(o._crw&&o.alive&&phOn(o.spec)&&!RDY.F.has(o)){RDY.F.add(o);crwNeed(o,6);if(++n>2)return;}}
/* What do dots cost here? Some phones spend nearly all of a picture's time on the number of things there are to draw, and one with twice the dots takes no longer; on others it is the dots that count. The rule that picks the
   sharpness (08-loop.js) has to know which it is. So behind a menu, where nothing of it is seen, the village is drawn very soft and very sharp by turns, and the difference is taken: three times, the middle one counts */
const PRC={n:0,d:[],a:[],t:0,bad:0};
function prcStep(){const L=QG.lad,t0=performance.now();if(!HEAT.on||!L||L.length<2||PRC.n>2||PRC.bad>2||t0<PRC.t||PIP.active||SHY.cam||ptrs.size||QG.probe)return;
 const d0=renderer.getPixelRatio(),gl=renderer.getContext(),hi=L[0],lo=L[L.length-1];
 const one=d=>{renderer.setPixelRatio(d);let t=performance.now();for(let i=0;i<3;i++){renderer.render(scene,camera);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,HEAT.px);if(!i){const n=performance.now();if(n-t>120)return 999;t=n;}}return (performance.now()-t)/2;};   // (the first one only makes the new size ready)
 let a=0,b=0;try{if(PRC.n&1){b=one(hi);a=one(lo);}else{a=one(lo);if(a>60)PRC.bad=9;else b=one(hi);}}catch(e){PRC.bad++;softErr('dots',e);}finally{renderer.setPixelRatio(d0);renderer.render(scene,camera);CNV.blank=0;}
 const t1=performance.now();RDY.now=true;HEAT.w=(HEAT.w||0)+t1-t0;PRC.t=t1+150;if(!(a>0&&b>0)||a>60||b>400){PRC.bad++;return;}   // (something else came in between, or a chip this slow has no dots to give away)
 PRC.d.push((b-a)/((hi*hi-lo*lo)*innerWidth*innerHeight/1e6));PRC.a.push(a);if(++PRC.n<3)return;
 const m=v=>v.slice().sort((x,y)=>x-y)[1];QG.b=Math.max(0,m(PRC.d));PRC.s=m(PRC.a);if(COOL.on&&coolPaced()&&GFX==='auto'&&QG.lvl!==qgFree()){qgLevel(qgFree());renderer.render(scene,camera);CNV.blank=0;}qgKeep();}
function rdyTick(){RDY.now=false;if(window.__noReady||(composer&&PERF.tier>0)||DRM.on||document.hidden||!WORLDOK.ready||WORLDOK.loading||!BLD.ready)return;const t=performance.now();
 const dots=PRC.n<3&&PRC.bad<3&&t>PRC.t&&t-RDY.t>400&&RDY.t>0,idle=!RDY.Q.length&&t-RDY.t<(startOpen?2500:30000);if(idle&&!dots)return;if(!startOpen){if(!RDY.o&&t<RDY.s)return;RDY.s=t+400;if(!(RDY.o=!!document.querySelector('.sheetWrap.open')))return;}if(renderer.getContext().isContextLost())return;
 if(dots){prcStep();return;}if(!RDY.Q.length){RDY.t=t;rdyFolk();rdyList();return;}rdyStep();}
{const f=render;render=function(){const r=f.apply(this,arguments);try{rdyTick();}catch(e){RDY.Q.length=RDY.i=0;RDY.t=1e12;softErr('ready',e);}return r;};}
setTimeout(()=>{try{Object.assign(window.__JOB,{RDY,PRC});}catch(e){}},0);
