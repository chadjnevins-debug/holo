/* ================= a test run: play a save without any of it being kept =================
   Chosen on the first page. From then on everything the game writes about this life (its save, the villagers' files, the safety copies, snapshots) goes into a drawer in
   memory instead of the real place, and is read back from there, so the rest of the game notices nothing. Closing or reloading the game empties the drawer. */
function tryS(){return tryS.s||(tryS.s={on:false,docs:new Map(),ls:new Map(),n:0,t0:0});}
function tryRef(r,path){const y=tryS();return new Proxy(r,{get(t,k){
  if(y.on){if(k==='get')return ()=>y.docs.has(path)?Promise.resolve((d=>({exists:!!d,id:path,data:()=>d?JSON.parse(JSON.stringify(d)):undefined}))(y.docs.get(path))):t.get();
   if(k==='set')return (d,o)=>{y.n++;const was=o&&o.merge&&y.docs.get(path)||{};y.docs.set(path,Object.assign(was,JSON.parse(JSON.stringify(d))));return Promise.resolve();};
   if(k==='update')return async d=>{y.n++;let was=y.docs.get(path);if(!was){const s=await t.get();was=s&&s.exists?JSON.parse(JSON.stringify(s.data())):{};}y.docs.set(path,Object.assign(was,JSON.parse(JSON.stringify(d))));};
   if(k==='delete')return ()=>{y.n++;y.docs.set(path,null);return Promise.resolve();};}
  const v=t[k];return typeof v==='function'?v.bind(t):v;}});}
function tryDb(db){return new Proxy(db,{get(t,k){if(k==='doc')return p=>tryRef(t.doc(p),p);const v=t[k];return typeof v==='function'?v.bind(t):v;}});}
/* what the phone itself keeps about this life; settings (voice, graphics, buttons) are still remembered as usual */
function tryMine(k){return typeof k==='string'&&(/^job\.v2/.test(k)||/^job\.(snaps|chimg|paths)/.test(k));}
{const P=Storage.prototype,g=P.getItem,s=P.setItem,r=P.removeItem,y=tryS();const local=o=>{try{return o===localStorage;}catch(e){return false;}};
 P.getItem=function(k){return y.on&&y.ls.has(k)&&local(this)?y.ls.get(k):g.call(this,k);};
 P.setItem=function(k,v){if(y.on&&tryMine(k)&&local(this)){y.n++;y.ls.set(k,String(v));return;}return s.call(this,k,v);};
 P.removeItem=function(k){if(y.on&&tryMine(k)&&local(this)){y.ls.set(k,null);return;}return r.call(this,k);};}
function tryOn(){const y=tryS();if(y.on)return;y.on=true;y.t0=Date.now();try{document.body.classList.add('tryrun');}catch(e){}tryTag();}
/* a small sign beside the camera buttons for as long as it lasts; tapping it ends the run */
function tryTag(){let b=document.getElementById('tryTag');if(!tryS().on)return;const bar=document.getElementById('camBar');if(!bar){setTimeout(tryTag,600);return;}
 if(!b){b=document.createElement('button');b.id='tryTag';b.className='glass';b.textContent='🧪 Test run';b.setAttribute('aria-label','Test run, nothing is saved. Tap to end it');b.addEventListener('pointerdown',e=>e.stopPropagation());b.addEventListener('click',e=>{e.stopPropagation();tryAsk();});}
 if(b.parentNode!==bar)bar.appendChild(b);}
function tryAsk(){let el=document.getElementById('tryEnd');if(!el){el=document.createElement('div');el.id='tryEnd';el.className='sheetWrap';el.innerHTML='<div class="sheet sm"><h2 style="margin:0 0 6px">🧪 Test run</h2><div class="dim" style="font-size:14px;line-height:1.45">Nothing you do now is saved. When you end it, Job\'s life goes on from where it was before the test.</div><div class="tr" style="margin-top:14px;gap:8px;flex-wrap:wrap"><button class="chip" id="tryGo" style="flex:1;background:#6a4fd6;color:#fff">End the test</button><button class="chip glass" id="tryStay" style="flex:1">Keep testing</button></div></div>';document.body.appendChild(el);
  el.addEventListener('pointerdown',e=>e.stopPropagation());el.addEventListener('click',e=>{if(e.target===el||e.target.id==='tryStay')el.classList.remove('open');else if(e.target.id==='tryGo'){window.__noSave=true;location.reload();}});}
 el.classList.add('open');}
{const st=document.createElement('style');st.textContent='#tryTag{border:0;border-radius:999px;height:36px;padding:0 13px;pointer-events:auto;font:800 13px Nunito,system-ui;color:#fff!important;background:#6a4fd6!important;-webkit-tap-highlight-color:transparent}#smTry{display:block;width:100%;margin-top:8px;background:rgba(106,79,214,.28);color:#efe6ff;border:1px solid rgba(170,150,255,.45);box-shadow:none;font-size:14px;padding:11px 8px}#smTry span{display:block;font-weight:600;font-size:12px;opacity:.8;margin-top:2px}#tryEnd{z-index:60}';document.head.appendChild(st);
 const row=document.querySelector('#startMenu .smRow2');if(row){const b=document.createElement('button');b.className='chip glass';b.id='smTry';b.innerHTML='🧪 Test run<span>Try anything. Nothing is saved.</span>';row.after(b);b.addEventListener('click',()=>{tryOn();$('#smGo').click();});}}
{const _br=bugReport;bugReport=function(){const s=_br();return tryS().on?s+'\n— TEST RUN: nothing is saved ('+tryS().n+' writes kept in memory) —':s;};}
setTimeout(()=>{try{Object.assign(window.__JOB,{tryS,tryOn,tryDb});}catch(e){}},0);
