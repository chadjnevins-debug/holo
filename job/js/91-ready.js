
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
/* one new program, or two thousandths of a second of looking for one. The picture's own scene stands in for "everything", so that the lights are the very same */
function rdyStep(){const t=performance.now(),P=renderer.info.programs,n=P.length;RDY.L=RDY.L.filter(l=>l.parent);
 while(RDY.i<RDY.Q.length){const o=RDY.Q[RDY.i++];if(!rdyMiss(o.material))continue;let q=o;while(q&&q!==scene)q=q.parent;if(!q)continue;
  scene.traverse=f=>f(o);scene.traverseVisible=f=>{for(const l of RDY.L)f(l);};try{renderer.compile(scene,camera);}finally{delete scene.traverse;delete scene.traverseVisible;}
  const d=performance.now()-t;if(P.length>n){RDY.now=true;HEAT.w=(HEAT.w||0)+d;RDY.n+=P.length-n;RDY.ms+=d;if(d>RDY.w)RDY.w=d;break;}if(d>2)break;}
 if(RDY.i>=RDY.Q.length)RDY.Q.length=RDY.i=0;}
/* somebody made from a photo is drawn in ways of their own, and from afar there is only a stand-in of them: behind the start menu a few of them put their body on for a moment, so that theirs are built as well */
function rdyFolk(){if(!startOpen||RDY.F.size>11||!crwReady())return;let n=0;for(const o of pplAll())if(o._crw&&o.alive&&phOn(o.spec)&&!RDY.F.has(o)){RDY.F.add(o);crwNeed(o,6);if(++n>2)return;}}
function rdyTick(){RDY.now=false;if(window.__noReady||(composer&&PERF.tier>0)||DRM.on||document.hidden||!WORLDOK.ready||WORLDOK.loading||!BLD.ready)return;const t=performance.now();
 if(!RDY.Q.length&&t-RDY.t<(startOpen?2500:30000))return;if(!startOpen&&!document.querySelector('.sheetWrap.open'))return;if(renderer.getContext().isContextLost())return;
 if(!RDY.Q.length){RDY.t=t;rdyFolk();rdyList();return;}rdyStep();}
{const f=render;render=function(){const r=f.apply(this,arguments);try{rdyTick();}catch(e){RDY.Q.length=RDY.i=0;RDY.t=1e12;softErr('ready',e);}return r;};}
setTimeout(()=>{try{Object.assign(window.__JOB,{RDY});}catch(e){}},0);
