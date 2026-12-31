/* ================= the black box =================
   What went wrong on the phone was forgotten the moment the game was closed, and the only trace of a visit that ended badly was that it ended. Now a visit leaves a few numbers
   behind in the player's own saved game: how smoothly it ran, how hard the phone worked, how it ended, and what errors there were (without anybody's name). The last eight visits
   are kept, four thousand letters at most. Nothing is shown and nothing is sent anywhere else; the bug report repeats them. ================= */
const BBX={max:8,cap:4000,n:0,ms:0,s50:0,s100:0,w:0,js:0,jn:0,gp:0,gn:0,t:0,per:60,e:new Map(),i:0,on:false,back:0,cur:null,K:'job.bb'+(SLOT===1?'':'.s'+SLOT)};
{const f=adaptRes;adaptRes=function(ms){if(ms>0&&ms<5000){BBX.n++;BBX.ms+=ms;if(ms>50)BBX.s50++;if(ms>100)BBX.s100++;if(ms>BBX.w)BBX.w=ms;}return f.apply(this,arguments);};}
const bbxStr=s=>String(s||'').replace(/https?:\S+/g,'').replace(/\b(?!Type|Range|Reference|Syntax|Error|Cannot|Can|Failed)[A-Z][a-z]{2,}\b/g,'N').replace(/["\\\s]+/g,' ').slice(0,110);
function bbxErrs(){const L=window.__ERRS||[];for(let i=Math.max(0,L.length-80);i<L.length;i++){const x=L[i];if(!x||x.__bx)continue;try{Object.defineProperty(x,'__bx',{value:1});}catch(e){continue;}const k=bbxStr(x.m);if(k&&(BBX.e.has(k)||BBX.e.size<14))BBX.e.set(k,(BBX.e.get(k)||0)+1);}
 try{for(const k in SAFE.errs){const q=bbxStr('step '+k);if(BBX.e.has(q)||BBX.e.size<18)BBX.e.set(q,SAFE.errs[k]);}}catch(e){}}
/* a visit: v the build, t when, p people, d the screen, m minutes looked at, f pictures a second, l the share of late ones (over 50, over 100 thousandths), x the worst, k how it ran along
   the way ([pictures a second, work of the game, work of the drawing chip, softness of the picture] for each stretch), b how often it was put away, c the visit before broke off,
   a how the talking went (78-answer.js), w ways of drawing the chip has turned down (90-guard.js) */
function bbxTick(){if(!memLoaded)return;let C=BBX.cur;if(!C){let c=0;try{const j=JSON.parse(localStorage.getItem(BBX.K)||'null');if(j&&!j.h&&Date.now()-j.t<12e4)c=1;}catch(e){}
  C=BBX.cur={v:String(window.__JOBV||'').slice(0,8),t:Math.round(Date.now()/1000),p:0,d:innerWidth+'x'+innerHeight+'@'+(devicePixelRatio||1)+(navigator.standalone?'h':'')+(MOBILE?'m':''),m:0,f:0,l:[0,0],x:0,k:[],b:0};if(c)C.c=1;try{const g=+localStorage.getItem('job.ctxLost');if(g&&Date.now()-g<12e4)C.c=2;}catch(e){}
  BBX.old=(Array.isArray(mem.bbx)?mem.bbx:[]).filter(x=>x&&x.t&&x.t!==C.t).slice(-(BBX.max-1));BBX.tot={n:0,ms:0,a:0,b:0};BBX.n=BBX.ms=BBX.s50=BBX.s100=BBX.w=0;}   // (the opening itself is not counted)
 if(document.hidden){bbxBeat(1);return;}bbxBeat(0);C.p=people().length;if(HEAT.js>0){BBX.js+=HEAT.js;BBX.jn++;}if(HEAT.med>=0){BBX.gp+=HEAT.med;BBX.gn++;}BBX.t+=5;C.m=+(C.m+5/60).toFixed(2);
 if(BBX.t>=BBX.per)bbxRow();}
function bbxRow(){const C=BBX.cur,A=BBX.tot;if(!C||!BBX.n)return;A.n+=BBX.n;A.ms+=BBX.ms;A.a+=BBX.s50;A.b+=BBX.s100;C.f=Math.round(A.n*1e3/A.ms);C.l=[+(A.a/A.n*100).toFixed(1),+(A.b/A.n*100).toFixed(1)];C.x=Math.max(C.x,Math.round(BBX.w));
 C.k.push([Math.round(BBX.n*1e3/BBX.ms),BBX.jn?+(BBX.js/BBX.jn).toFixed(1):0,BBX.gn?+(BBX.gp/BBX.gn).toFixed(1):0,+dprCur.toFixed(2)]);BBX.n=BBX.ms=BBX.s50=BBX.s100=BBX.w=BBX.js=BBX.jn=BBX.gp=BBX.gn=BBX.t=0;
 if(C.k.length>=16){const K=[];for(let i=0;i+1<C.k.length;i+=2)K.push(C.k[i].map((v,j)=>+((v+C.k[i+1][j])/2).toFixed(j===3?2:j?1:0)));C.k=K;BBX.per*=2;}}
function bbxBeat(h){try{localStorage.setItem(BBX.K,JSON.stringify({t:Date.now(),h}));}catch(e){}}
function bbxList(){const C=BBX.cur;if(!C)return Array.isArray(mem.bbx)?mem.bbx:[];bbxErrs();const c=Object.assign({},C);if(BBX.n>60&&!C.k.length)c.f=Math.round(BBX.n*1e3/BBX.ms);try{const q=askBox();if(Object.keys(q).length)c.a=q;}catch(e){}try{const w=grdWays();if(w.length)c.w=w;}catch(e){}if(BBX.e.size)c.e=[...BBX.e].map(([k,n])=>n+'x '+k);
 const L=BBX.old.concat(c);while(L.length>1&&JSON.stringify(L).length>BBX.cap)L.shift();if(c.e&&JSON.stringify(L).length>BBX.cap)c.e.length=6;return L;}
{const f=snapshot;snapshot=function(){try{if(BBX.cur)mem.bbx=bbxList();}catch(e){}return f.apply(this,arguments);};}
{const f=bugReport;bugReport=function(){let s=f.apply(this,arguments);try{s+='\n— the last visits —\n'+bbxList().map(x=>JSON.stringify(x)).join('\n');}catch(e){}return s;};}
document.addEventListener('visibilitychange',()=>{if(!BBX.cur)return;if(document.hidden)BBX.cur.b++;bbxBeat(document.hidden?1:0);});
addEventListener('pagehide',()=>{if(BBX.cur)bbxBeat(1);});
setInterval(()=>{try{bbxTick();}catch(e){}},5000);
