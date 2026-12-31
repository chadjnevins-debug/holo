/* ================= a way of drawing the chip will not take =================
   Many things are drawn in one go now, by words for the drawing chip that could be tried on other machines but not on the player's phone. Should a chip turn one of them down, everything drawn that way
   would simply not be there: a village without people. So every program is looked at once after it was made. If one was turned down, the game is put down, opens again, and draws those things the older,
   slower way. This is remembered for this version of the game only: the next one may try again. ================= */
const GRD={n:0,off:0,bad:[],seen:new WeakSet(),K:'job.plain'};
const GRD_WAY=[['bodies1','__noBodies'],['standin5','__noWho'],['made1','__noMade'],['carried1','__noCarried'],['together1','__noTogether']];
function grdWays(){return GRD_WAY.map(w=>w[1]).concat('__noPos').filter(f=>window[f]||GRD.bad.includes(f)).map(f=>f.slice(4));}
/* the programs made since the last look. If plain things were turned down too, it is what all of them have in common: then that alone is put back, the rest may be fine */
function grdLook(){const L=renderer.info.programs,gl=renderer.getContext();if(GRD.off||!L||gl.isContextLost())return;const F=new Set();
 for(const p of L){if(GRD.seen.has(p))continue;GRD.seen.add(p);const d=p.diagnostics;if(!d||d.runnable!==false)continue;const k=String(p.cacheKey||''),w=GRD_WAY.find(a=>k.includes(a[0])&&!window[a[1]]),f=w?w[1]:/^Mesh(Standard|Physical|Lambert)Mat/.test(p.name)?'__noPos':'';
  GRD.n++;softErr('the chip',(w?w[0]:'a program')+' turned down: '+String(d.programLog||(d.vertexShader&&d.vertexShader.log)||(d.fragmentShader&&d.fragmentShader.log)||'').slice(0,90));if(f&&!window[f]&&!GRD.bad.includes(f))F.add(f);}
 if(!F.size)return;if(F.has('__noPos')){F.clear();F.add('__noPos');}GRD.bad.push(...F);if(!grdBack())for(const f of GRD.bad)window[f]=1;}   // (nothing can be kept on this device: what can be switched while the game runs is switched now)
/* put down and open again without them; three times at most, and only if the note is really kept (or it would go round in circles) */
function grdBack(){let q=null;const v=window.__JOBV;try{q=JSON.parse(localStorage.getItem(GRD.K)||'null');}catch(e){}if(!q||q.v!==v||!Array.isArray(q.k))q={v,k:[],n:0};if((q.n|0)>=3)return false;
 for(const f of GRD.bad)if(!q.k.includes(f))q.k.push(f);q.n=(q.n|0)+1;const s=JSON.stringify(q);try{localStorage.setItem(GRD.K,s);if(localStorage.getItem(GRD.K)!==s)return false;}catch(e){return false;}
 try{saveNow();}catch(e){}const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;z-index:99998;display:grid;place-items:center;background:#0b0f17;color:#f3e8d2;font:800 16px Nunito,system-ui;text-align:center;padding:20px';
 d.innerHTML='The graphics needed a moment.<br><span style="font-weight:600;opacity:.7;font-size:13px">Reloading. Your game is saved.</span>';document.body.appendChild(d);GRD.off=1;setTimeout(()=>location.reload(),2200);return true;}
setInterval(()=>{try{if(!document.hidden)grdLook();}catch(e){}},1500);
