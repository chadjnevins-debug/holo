/* ================= the black box =================
   What went wrong on the phone was forgotten the moment the game was closed, and the only trace of a visit that ended badly was that it ended. Now a visit leaves a few numbers
   behind in the player's own saved game: how smoothly it ran, how hard the phone worked, how it ended, and what errors there were (without anybody's name). The last eight visits
   are kept, six thousand letters at most. Nothing is shown and nothing is sent anywhere else; the bug report repeats them. ================= */
const BBX={max:8,cap:6000,g:[0,0,0,0,0],n:0,ms:0,s50:0,s100:0,w:0,js:0,jn:0,gp:0,gn:0,t:0,per:60,e:new Map(),i:0,on:false,back:0,cur:null,K:'job.bb'+(SLOT===1?'':'.s'+SLOT)};
{const f=adaptRes;adaptRes=function(ms){const q=hicWays(),own=RDY.now;RDY.now=false;if(ms>0&&ms<5000&&!own){BBX.n++;BBX.ms+=ms;BBX.g[Math.max(0,Math.min(4,Math.round(ms/16.667)-1))]++;if(ms>(COOL.step||16.667)+COOL.per*.5)BBX.s50++;if(ms>100)BBX.s100++;if(ms>BBX.w)BBX.w=ms;if(ms>HIC.min)hicIn(ms,q);}HIC.p=[HEAT.ld||0,HIC.r,q];HIC.r=0;return own?f.call(this,Math.max(ms,251)):f.apply(this,arguments);};}   // (a picture held up on purpose behind a menu, 91-ready.js, says nothing about how the game runs)
/* the longest stops of a visit. A picture that takes half a second is felt as the game hanging, and until now only its length was known. Of the four longest it is noted where the time went:
   [how long, the game's own step, the drawing, ways of drawing that were new to the chip, seconds into the visit, what ran besides]. Time that is in none of them was spent waiting for the chip or the phone.
   And for those of a third of a second and more: how often the heartbeat came meanwhile (three a second: if it went on, the game was free and the phone only took no pictures from it), and what the phone said in the
   two seconds before (b the game lost the front, f it is back, v shown or hidden, h put away, s opened again, z frozen, r thawed, p the phone's own photo picker), each with the seconds before the stop was over */
const HIC={L:[],w:[],r:0,id:0,min:150,p:[0,0,0],hb:[],ev:[],o:null};
setInterval(()=>{const h=HIC.hb;h.push(performance.now());if(h.length>40)h.splice(0,20);},333);
{const say=c=>{HIC.ev.push([performance.now(),c]);if(HIC.ev.length>12)HIC.ev.shift();};for(const [w,k,c] of [[window,'blur','b'],[window,'focus','f'],[window,'pagehide','h'],[window,'pageshow','s'],[document,'visibilitychange','v'],[document,'freeze','z'],[document,'resume','r']])w.addEventListener(k,()=>say(c));document.addEventListener('click',e=>{if(e.target&&e.target.type==='file')say('p');},true);}
function hicWays(){const P=renderer.info.programs;let m=0;if(P)for(let i=0;i<P.length;i++)if(P[i].id>=m)m=P[i].id+1;const d=m-HIC.id;if(d>0){rdyHold(P,HIC.id);HIC.id=m;}return d>0?d:0;}   // (they are numbered as they are made; and from here on they are kept, 91-ready.js)
/* (the clock a picture goes by can be read before the stop is over: then the stop only shows with the picture after it. So the picture before counts as well, and what ran shortly before) */
function hicIn(ms,q){const t0=performance.now()-ms-150,P=HIC.p,l=P[0]>(HEAT.ld||0),r=l?P[1]:HIC.r,g=Math.max(0,(l?P[0]:HEAT.ld||0)-r),w=TMR.L.concat(HIC.w).filter(x=>x[2]>t0).sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>x[0]+' '+Math.round(x[1])).join(' ');q+=P[2];
 const R=[Math.round(ms),Math.round(g),Math.round(r),q,BBX.t0?Math.round(Date.now()/1000-BBX.t0):Math.round(performance.now()/1000),w];if(ms>330){const n=performance.now(),a=n-ms,e=HIC.ev.filter(x=>x[0]>a-2000).map(x=>x[1]+((n-x[0])/1000).toFixed(1)).join(' ');R.push(HIC.hb.filter(t=>t>a&&t<n-8).length);if(e)R.push(e);}
 if(!BBX.t0&&!(HIC.o&&HIC.o[0]>=R[0]))HIC.o=R;if(!BBX.cur)return;HIC.L.push(R);HIC.L.sort((a,b)=>b[0]-a[0]);if(HIC.L.length>4)HIC.L.length=4;}
function hicRun(k,f,self,a){const t=performance.now();try{return f.apply(self,a);}finally{const e=performance.now(),d=e-t;if(d>=TMR.min){HIC.w.push([k,d,e]);if(HIC.w.length>8)HIC.w.shift();}}}
{const f=render;render=function(){const t=performance.now();try{return f.apply(this,arguments);}finally{HIC.r+=performance.now()-t;}};}
/* (these are put round the finished functions, once all of the game is read in) */
setTimeout(()=>{{const f=saveNow;saveNow=function(){return hicRun('(save)',f,this,arguments);};}{const f=buildPersonModel;buildPersonModel=function(){return hicRun('(body)',f,this,arguments);};}
 {const f=buildPrimitive;buildPrimitive=function(){return hicRun('(thing)',f,this,arguments);};}{const f=buildPrompt;buildPrompt=function(){return hicRun('(think)',f,this,arguments);};}
 {const f=renderJ;renderJ=function(){return hicRun('(journal)',f,this,arguments);};}{const f=bldShow;bldShow=function(){return hicRun('(house)',f,this,arguments);};}
 {const f=wgtStep;wgtStep=function(){return hicRun('(photo)',f,this,arguments);};}},0);
const bbxStr=s=>String(s||'').replace(/https?:\S+/g,'').replace(/\b(?!Type|Range|Reference|Syntax|Error|Cannot|Can|Failed)[A-Z][a-z]{2,}\b/g,'N').replace(/["\\\s]+/g,' ').slice(0,110);
function bbxErrs(){const L=window.__ERRS||[];for(let i=Math.max(0,L.length-80);i<L.length;i++){const x=L[i];if(!x||x.__bx)continue;try{Object.defineProperty(x,'__bx',{value:1});}catch(e){continue;}const k=bbxStr(x.m);if(k&&(BBX.e.has(k)||BBX.e.size<14))BBX.e.set(k,(BBX.e.get(k)||0)+1);}
 try{for(const k in SAFE.errs){const q=bbxStr('step '+k);if(BBX.e.has(q)||BBX.e.size<18)BBX.e.set(q,SAFE.errs[k]);}}catch(e){}}
/* a visit: v the build, t when, p people, d the screen, m minutes looked at, f pictures a second, l the share of late ones (half a sixtieth later than asked, over 100 thousandths), x the worst, k how it ran along
   the way ([pictures a second, work of the game, work of the drawing chip, softness of the picture] for each stretch), b how often it was put away, c the visit before broke off,
   a how the talking went (78-answer.js), w ways of drawing the chip has turned down (90-guard.js), h the longest stops,
   r programs built beforehand (91-ready.js): how many, how long all of them took, the longest; i how long the pictures stood (one, two, three, four, five and more sixtieths of a second, in hundredths of all),
   s what was decided about pace and sharpness ([second, pictures a second, sharpness]), y what a million dots cost the drawing chip, and a whole picture at its softest, o the opening (see bbxRow) */
function bbxTick(){if(!memLoaded)return;let C=BBX.cur;if(!C){let c=0;try{const j=JSON.parse(localStorage.getItem(BBX.K)||'null');if(j&&!j.h&&Date.now()-j.t<12e4)c=1;}catch(e){}
  C=BBX.cur={v:String(window.__JOBV||'').slice(0,8),t:Math.round(Date.now()/1000),p:0,d:innerWidth+'x'+innerHeight+'@'+(devicePixelRatio||1)+(navigator.standalone?'h':'')+(MOBILE?'m':''),m:0,f:0,l:[0,0],x:0,k:[],b:0};if(c)C.c=1;try{const g=+localStorage.getItem('job.ctxLost');if(g&&Date.now()-g<12e4)C.c=2;}catch(e){}
  BBX.old=(Array.isArray(mem.bbx)?mem.bbx:[]).filter(x=>x&&x.t&&x.t!==C.t).slice(-(BBX.max-1));BBX.tot={n:0,ms:0,a:0,b:0};BBX.g.fill(0);BBX.n=BBX.ms=BBX.s50=BBX.s100=BBX.w=0;HIC.L.length=0;hicWays();}   // (the opening itself is not counted)
 if(document.hidden){bbxBeat(1);return;}bbxBeat(0);C.p=people().length;if(HEAT.js>0){BBX.js+=HEAT.js;BBX.jn++;}if(HEAT.med>=0){BBX.gp+=HEAT.med;BBX.gn++;}BBX.t+=5;C.m=+(C.m+5/60).toFixed(2);
 if(BBX.t>=BBX.per)bbxRow();}
/* the visit's numbers begin with the first step into the village. The opening (reading in, the very first picture of everything, the start menu) has stops of its own that nobody sees the village hang in; it only leaves
   o: [seconds from opening the page to going in, its longest stop, ways of drawing built until then, and that stop in full as in h (its seconds from opening the page)] */
{const f=enterGame;enterGame=function(){try{const C=BBX.cur;BBX.o=[Math.round(performance.now()/1000),Math.round(Math.max(BBX.w,C&&C.x||0)),(renderer.info.programs||[]).length];if(HIC.o)BBX.o.push(HIC.o);BBX.t0=Date.now()/1000;
  if(C){C.m=0;C.x=0;C.k.length=0;C.f=0;C.l=[0,0];BBX.tot={n:0,ms:0,a:0,b:0};BBX.n=BBX.ms=BBX.s50=BBX.s100=BBX.w=BBX.js=BBX.jn=BBX.gp=BBX.gn=BBX.t=0;BBX.per=60;BBX.g.fill(0);HIC.L.length=0;HIC.p=[0,0,0];hicWays();}}catch(e){}return f.apply(this,arguments);};}
function bbxRow(){const C=BBX.cur,A=BBX.tot;if(!C||!BBX.n)return;A.n+=BBX.n;A.ms+=BBX.ms;A.a+=BBX.s50;A.b+=BBX.s100;C.f=Math.round(A.n*1e3/A.ms);C.l=[+(A.a/A.n*100).toFixed(1),+(A.b/A.n*100).toFixed(1)];C.x=Math.max(C.x,Math.round(BBX.w));
 C.k.push([Math.round(BBX.n*1e3/BBX.ms),BBX.jn?+(BBX.js/BBX.jn).toFixed(1):0,BBX.gn?+(BBX.gp/BBX.gn).toFixed(1):0,+dprCur.toFixed(2)]);BBX.n=BBX.ms=BBX.s50=BBX.s100=BBX.w=BBX.js=BBX.jn=BBX.gp=BBX.gn=BBX.t=0;
 if(C.k.length>=16){const K=[];for(let i=0;i+1<C.k.length;i+=2)K.push(C.k[i].map((v,j)=>+((v+C.k[i+1][j])/2).toFixed(j===3?2:j?1:0)));C.k=K;BBX.per*=2;}}
function bbxBeat(h){try{localStorage.setItem(BBX.K,JSON.stringify({t:Date.now(),h}));}catch(e){}}
function bbxList(){const C=BBX.cur;if(!C)return Array.isArray(mem.bbx)?mem.bbx:[];bbxErrs();const c=Object.assign({},C);if(BBX.n>60&&!C.k.length)c.f=Math.round(BBX.n*1e3/BBX.ms);try{const q=askBox();if(Object.keys(q).length)c.a=q;}catch(e){}try{const w=grdWays();if(w.length)c.w=w;}catch(e){}if(BBX.o)c.o=BBX.o;if(HIC.L.length)c.h=HIC.L.map(x=>x.slice());if(RDY.n)c.r=[RDY.n,Math.round(RDY.ms),Math.round(RDY.w)];{const n=BBX.g.reduce((a,b)=>a+b,0);if(n>60)c.i=BBX.g.map(x=>Math.round(x/n*100));}if(QG.L.length)c.s=QG.L.map(x=>x.slice());if(PRC.n>2)c.y=[+QG.b.toFixed(2),+PRC.s.toFixed(1)];if(BBX.e.size)c.e=[...BBX.e].map(([k,n])=>n+'x '+k);
 const L=BBX.old.concat(c);while(L.length>1&&JSON.stringify(L).length>BBX.cap)L.shift();if(c.e&&JSON.stringify(L).length>BBX.cap)c.e.length=6;return L;}
{const f=snapshot;snapshot=function(){try{if(BBX.cur)mem.bbx=bbxList();}catch(e){}return f.apply(this,arguments);};}
{const f=bugReport;bugReport=function(){let s=f.apply(this,arguments);try{s+='\n— the last visits —\n'+bbxList().map(x=>JSON.stringify(x)).join('\n');}catch(e){}return s;};}
document.addEventListener('visibilitychange',()=>{if(!BBX.cur)return;if(document.hidden)BBX.cur.b++;bbxBeat(document.hidden?1:0);});
addEventListener('pagehide',()=>{if(BBX.cur)bbxBeat(1);});
setInterval(()=>{try{bbxTick();}catch(e){}},5000);
