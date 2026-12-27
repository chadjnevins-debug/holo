/* ================= the Story's timeline =================
   The big moments, newest first, a day at a time: a picture, the sentence, and underneath it the hour. Small things are left to the News
   (a kept memory, a notice about a trial that has not been held, a chick in the pasture), the same thing told twice on one day is told once,
   and a sentence that came out crooked is set straight. ================= */
const TLN={n:120,open:{},small:/ has kept .+ memory, visit after visit|You can overrule it in the village book|To overrule, open the village book|^The village is trying | prayed, and the god answered\.?$|^A (chick|duckling|calf|lamb|foal|piglet|fawn|cub|puppy|kitten|kid)\b.* born/i};
function tlSmall(x){return TLN.small.test(String(x||''));}
function tlAnd(L){return L.length<2?L.join(''):L.slice(0,-1).join(', ')+' and '+L[L.length-1];}
const TLN_JOB={'fell in love':n=>'Job fell in love with '+n,'got married':n=>'Job married '+n,'made a new friend':n=>n+' became Job\'s friend','lost someone':n=>'Job lost '+n,'was betrayed':n=>n+' betrayed Job'};
function tlClean(x){let s=String(x||'').replace(/\s+/g,' ').trim();
 s=s.replace(/(\d+) votes((?: to \d+(?: votes)?){2,})/,(m,a,b)=>a+' votes to '+tlAnd(b.match(/\d+/g)));
 s=s.replace(/Promised: ([^.]+)\./,(m,l)=>'Promised: '+l.split(', ').map(q=>q.charAt(0).toLowerCase()+q.slice(1)).join(', ')+'.');
 s=s.replace(/^Job (fell in love|got married|made a new friend|lost someone|was betrayed) \(([^)]+)\)(?:: (.*))?$/,(m,w,n,d)=>TLN_JOB[w](n.replace(/\.$/,''))+'.'+(d&&d.replace(/[.\s]/g,'')?' '+d.charAt(0).toUpperCase()+d.slice(1):''));
 s=s.replace(/([^.])\.\.$/,'$1.');if(/[A-Za-z0-9)]$/.test(s))s+='.';return s.charAt(0).toUpperCase()+s.slice(1);}
{const f=qolAdd;qolAdd=function(t,i,x){if(tlSmall(x))return false;return f.call(this,t,i,tlClean(x));};}
/* the list: small things out, sentences straightened, one line for what happened several times on one day */
function tlList(){const out=[],by=new Map(),day=t=>{const d=new Date(t);return d.getFullYear()*400+d.getMonth()*32+d.getDate();};
 for(const b of qolBigLog().slice().sort((a,c)=>c.t-a.t)){if(tlSmall(b.x))continue;const x=tlClean(b.x),d=day(b.t);let m,k=d+'|'+x,g=null;
  if((m=/^(.+) came into Job's life\.$/.exec(x))){k=d+'|life';g={w:'life',n:m[1]};}else if((m=/^You answered (.+)'s prayer\./.exec(x))){k=d+'|pray';g={w:'pray',n:m[1]};}
  const q=by.get(k);if(q){if(g){if(!q.g.includes(g.n))q.g.push(g.n);}else q.c++;continue;}
  const e={t:b.t,i:b.i,x,c:1,w:g?g.w:'',g:g?[g.n]:null};by.set(k,e);out.push(e);}
 for(const e of out)if(e.g&&e.g.length>1){const L=e.g.slice(0,6),r=e.g.length-L.length,n=r>0?L.join(', ')+' and '+r+(r===1?' other':' others'):tlAnd(L);e.x=e.w==='life'?n+' came into Job\'s life.':'You answered the prayers of '+n+'.';}
 try{for(const r of (mem.recaps||[])){const s=r.summary||(r.items||[]).slice(0,3).map(q=>String(q.t||'').replace(/\.$/,'')).filter(Boolean).join('. ');if(s&&!/^He kept himself busy around the meadow/.test(s))out.push({t:r.t,i:'🌙',x:tlClean(s),c:1,away:goneFor(r.h)});}}catch(e){}
 return out.sort((a,b)=>b.t-a.t);}
qolTimeline=function(){const B=tlList();if(!B.length)return '<div class="empty">Nothing big has happened yet. Births, deaths, weddings, verdicts and elections are written here as they come.</div>';
 let h='',day='';for(const b of B.slice(0,TLN.n)){const d=qolDay(b.t);if(d!==day){day=d;h+=`<div class="tlD">${esc(d)}</div>`;}
  const k=b.t+'|'+b.x.length,lg=b.x.length>190,at=new Date(b.t).toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'});
  h+=`<div class="tlE${lg?' lg':''}${TLN.open[k]?' open':''}" data-tl="${esc(k)}"><span class="tlI">${esc(b.i)}</span><div class="tlB">${b.away?`<div class="tlH">While you were away</div>`:''}<div class="tlT">${esc(b.x)}</div><div class="tlM">${esc(at)}${b.away?' · gone '+esc(b.away):''}${b.c>1?' · '+b.c+' times':''}${lg?'<b class="tlO"></b>':''}</div></div></div>`;}
 if(B.length>TLN.n)h+=`<button class="chip glass" id="tlMore" style="min-height:44px;margin:12px 0 4px">Show earlier days</button>`;return h;};
{const f=goneFor;goneFor=function(h){return String(f(h)).replace(/^1 (minute|hour|day)s$/,'1 $1');};}
document.addEventListener('click',e=>{const t=e.target;if(!t||!t.closest||!t.closest('#jbody'))return;if(t.closest('#tlMore')){TLN.n+=120;const b=document.getElementById('jbody'),y=b.scrollTop;renderJ();b.scrollTop=y;return;}
 const r=t.closest('.tlE.lg');if(r){const k=r.dataset.tl;TLN.open[k]=!TLN.open[k];r.classList.toggle('open',!!TLN.open[k]);}});
/* old lines that were written down crooked: a double full stop, a name with its last letters gone and the 's left standing apart */
{const f=j18Feed;j18Feed=function(){const L=f.apply(this,arguments);for(const x of L)if(x.txt&&(x.txt.includes('..')||x.txt.includes(" 's ")||x.txt.includes(' &#39;s ')))x.txt=x.txt.replace(/([^.])\.\.(?=\s|<|$)/g,'$1.').replace(/(\w) ('|&#39;)s (?=home|house|tent|shop)/g,'$1$2s ');return L;};}
/* the page you picked is always in sight in its row of buttons */
{const f=renderJ;renderJ=function(){const r=f.apply(this,arguments);try{const b=document.querySelector('#jbody .j18f button.on');if(b){const w=b.parentElement,a=b.offsetLeft-w.offsetLeft;if(a+b.offsetWidth>w.scrollLeft+w.clientWidth-14)w.scrollLeft=a+b.offsetWidth-w.clientWidth+40;}}catch(e){}return r;};}
(function(){const st=document.createElement('style');st.textContent=`.tlD{font:800 13px/1.3 Nunito,system-ui;color:var(--ink);margin:20px 0 2px}.j18f+.tlD{margin-top:8px}
.tlE{display:flex;gap:12px;align-items:flex-start;padding:12px 0;border-bottom:1px solid rgba(22,50,74,.09)}
.tlI{flex:none;width:32px;height:32px;border-radius:50%;background:rgba(22,50,74,.07);display:flex;align-items:center;justify-content:center;font-size:16px;line-height:1}
.tlB{flex:1;min-width:0}.tlH{font:800 15px/1.35 Nunito,system-ui;color:var(--ink);margin-bottom:2px}
.tlT{font:500 15px/1.5 Nunito,system-ui;color:var(--ink);overflow-wrap:break-word}
.tlE.lg:not(.open) .tlT{display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}
.tlM{font:600 12px/1.4 Nunito,system-ui;color:var(--dim);margin-top:4px}.tlO{font-weight:800;color:var(--accent)}.tlO::before{content:' · Read on'}.tlE.open .tlO::before{content:' · Less'}`;document.head.appendChild(st);})();
setTimeout(()=>{try{Object.assign(window.__JOB,{TLN,tlClean,tlList,tlSmall});}catch(e){}},0);
