/* ================= the save never runs out of room =================
   The limits themselves (how many files the villagers, the built things and each part of the memory may take) stand with the code that writes them.
   Here: nothing that hangs may hold up saving, one oversized thing may not block the rest, and there are whole safety copies:
   the village every three quarters of an hour, everything once a day, the last three days played. Each copy is written beside the one it
   replaces and only counts once every piece of it is stored. */
const KP={full:null,busy:false,t0:0,next:0,days:null,dayNext:0,err:0};
const kpName=()=>SLOT===1?'game/main':'game/slot'+SLOT;
const kpRef=n=>DBH.doc(kpName()+'-'+n);
const kpCan=()=>!!(DBH&&sharedRef&&running&&!startOpen&&memLoaded&&!window.__noSave&&WORLDOK.ready&&!WORLDOK.loading&&!WX.fail&&!MX.fail&&!HX.fail&&!SV.stop&&SV.wrote>0&&!S.dead);
/* one villager or thing that has grown bigger than a file may be: its longest lists give up their older half until it fits */
function kpSlim(w,s){s=s||JSON.stringify(w);if(s.length<60000||bytesOf(s)<=170000)return s;try{const c=JSON.parse(s);for(let i=0;i<60&&bytesOf(s)>170000;i++){let P=null,K=null,m=0;const look=(o,d)=>{for(const k in o){const v=o[k];if(v==null||(typeof v!=='object'&&typeof v!=='string'))continue;const n=JSON.stringify(v).length;if(n>m&&!(d===0&&k==='spec')&&k!=='name'){m=n;P=o;K=k;}if(d<1&&k==='spec')look(v,d+1);}};look(c,0);if(!P)break;
   const v=P[K];if(Array.isArray(v)&&v.length>1)P[K]=v.slice(Math.ceil(v.length/2));else if(typeof v==='string')P[K]=v.slice(0,v.length>>1);else if(v&&typeof v==='object'&&Object.keys(v).length>1){const q=Object.keys(v);for(const k of q.slice(0,q.length>>1))delete v[k];}else delete P[K];s=JSON.stringify(c);}svNote('slimmed',w.id);return s;}catch(e){return s;}}
/* any value into as many files as it takes, and back */
async function kpPut(name,v,max){const s=JSON.stringify(v),parts=hxSplit(v,s),h=wxHash(s);if(parts.length>max)throw {code:'kp_big'};for(let i=0;i<parts.length;i++)await svSet(kpRef(name+i),Object.assign({born:mem.born||null,h,i,n:parts.length,t:NOW()},parts[i]));return {n:parts.length,h};}
async function kpGet(name,p){const got=[];for(let i=0;i<p.n;i++){const q=await withTO(kpRef(name+i).get(),12000);const d=q&&q.exists?q.data():null;if(!d||d.h!==p.h||d.i!==i)return null;got.push(JSON.parse(JSON.stringify(d)));}return hxJoin(got);}
/* the whole village */
async function kpVillage(){const w=JSON.parse(JSON.stringify(worldLive())),ppl=pplIn(w),F=KP.full;if(!w.length)return;if(F&&F.born===(mem.born||null)&&(ppl<F.ppl*.6||w.length<F.c*.5)&&NOW()-F.t<3*864e5)return;
 const set=F&&F.set==='A'?'B':'A',r=await kpPut('bak'+set,w,120);KP.full={set,n:r.n,h:r.h,t:NOW(),born:mem.born||null,c:w.length,ppl};svNote('village copy',set,r.n,w.length);worldBakSave(true);}
/* everything, once a day: the oldest of three copies makes room for the new one */
async function kpDay(){if(!KP.days){const q=await withTO(kpRef('days').get(),12000);if(!q)return;const d=q.exists?q.data():null;KP.days=d&&d.d&&typeof d.d==='object'?JSON.parse(JSON.stringify(d.d)):{};}
 const L=['0','1','2'].map(k=>[k,KP.days[k]&&KP.days[k].at||0]).sort((a,b)=>a[1]-b[1]);if(Date.now()-L[2][1]<20*36e5)return;
 const b=JSON.parse(JSON.stringify(mem));b.world=JSON.parse(JSON.stringify(worldLive()));for(const k of ['worldX','worldM','memX'])delete b[k];const k=L[0][0];
 const was=KP.days[k];if(was){delete KP.days[k];await svSet(kpRef('days'),{d:KP.days});}
 const r=await kpPut('day'+k+'-',b,60);KP.days[k]={at:Date.now(),t:NOW(),n:r.n,h:r.h,born:mem.born||null,ppl:pplIn(b.world)};await svSet(kpRef('days'),{d:KP.days});svNote('day copy',k,r.n);}
async function kpTick(){if(KP.busy||!kpCan())return;if(!KP.t0){KP.t0=RT;KP.next=RT+(KP.full&&NOW()-KP.full.t<45*60e3?1500:150);KP.dayNext=RT+260;return;}
 if(document.hidden||SV.busy||SV.hold||SV.needT&&NOW()-SV.needT>20e3)return;const day=RT>KP.dayNext,vil=RT>KP.next;if(!day&&!vil)return;KP.busy=true;
 try{if(vil){KP.next=RT+2700;await kpVillage();}else{KP.dayNext=RT+3600;await kpDay();}KP.err=0;}catch(e){KP.err++;svNote('copy err',String(e&&(e.code||e.message)||e));if(e&&e.code==='kp_big')KP.err=0;else{const w=RT+Math.min(1800,120*Math.pow(2,KP.err));if(vil)KP.next=w;else KP.dayNext=w;}}finally{KP.busy=false;}}
setInterval(()=>{try{if(!svWait('kp'))kpTick();}catch(e){}},7000);
/* ---------- something put back by hand: a small file beside the save, read once ----------
   {id, born, notes:[{text,t}]}: things he once knew about the visitor and lost. They go back in where they belong in time, for this life only. */
const KM={t:0,done:0};
async function kpMend(){if(KM.done||RT<KM.t||!DBH||!sharedRef||!memLoaded||!WORLDOK.ready||WORLDOK.loading||S.dead)return;KM.done=1;
 try{const q=await withTO(kpRef('mend').get(),12000);if(!q){KM.done=0;KM.t=RT+90;return;}const d=q.exists?q.data():null;if(!d||!d.id||!Array.isArray(d.notes)||d.born!==(mem.born||null)||(mem.mend||[]).includes(d.id))return;
  const have=new Set(mem.notes.map(n=>String(n.text).toLowerCase()));let n=0;for(const x of d.notes){const t=String(x&&x.text||'').trim().slice(0,160);if(!t||have.has(t.toLowerCase()))continue;have.add(t.toLowerCase());mem.notes.push({text:t,t:+x.t||0});n++;}
  if(n){mem.notes.sort((a,b)=>(a.t||0)-(b.t||0));noteTrim();}mem.mend=(mem.mend||[]).concat(String(d.id)).slice(-8);svKeep();saveSoon();svNote('mended',String(d.id),n);if(jOpen)renderJ();}catch(e){KM.done=0;KM.t=RT+90;}}
setInterval(()=>{try{kpMend();}catch(e){}},5000);
/* a write that never answered: after two minutes without any sign of life, saving starts afresh */
setInterval(()=>{try{if(!(SV.busy||SV.hold>0)||!SV.prog||RT-SV.prog<130)return;SV.prog=RT;svNote('unstuck',SV.busy?1:0,SV.hold);SV.busy=false;SV.hold=0;WX.writing=MX.writing=false;saveChain=Promise.resolve();saveNow();}catch(e){}},9000);
{const _brK=bugReport;bugReport=function(){let s=_brK();try{const D=Object.values(KP.days||{}).map(d=>new Date(d.at).toLocaleDateString([],{month:'short',day:'numeric'})+' ('+d.ppl+')').join(', ');s+='\n— safety copies —\nwhole village '+(KP.full?Math.round((NOW()-KP.full.t)/6e4)+' min ago, '+KP.full.ppl+' people in '+KP.full.n+' files':'not yet')+' · days kept: '+(D||(KP.days?'none':'not read yet'));}catch(e){}return s;};}
setTimeout(()=>{try{Object.assign(window.__JOB,{KP,kpTick,kpGet,kpSlim,KM,kpMend});}catch(e){}},0);
/* Job's death never costs the village by accident. The big button and "Watch" both lead to the people who can carry on (anyone from the village
   when nobody was close to him), and a wholly new life says what it erases and waits for a second tap. */
{const _ha=heirsAll;heirsAll=function(){const L=_ha();if(L.length||!S.dead)return L;return people().filter(o=>o.alive&&!o.spec.visitor&&o.move!=='none'&&!isElder(o)&&/teen|adult/.test(o.spec.age_stage||'adult')&&!/wife|husband|partner|lover/i.test(o.spec.relationship||'')).sort((a,b)=>jrep(b)-jrep(a)).slice(0,4);};}
{const _hr=heirRel;heirRel=function(o){const r=_hr(o);return / friend$/.test(r)&&jrep(o)<40?'from the village':r;};}
function lifeAfter(){if(!WORLDOK.ready||WORLDOK.loading)return;const hs=heirsAll();if(hs.length===1){continueAs(hs[0]);return;}if(!hs.length&&!people().length&&!BLD.list.length){lifeNew();return;}openHeirs();}
/* The second tap counts only when the finger came down at least .9 s after the question had really been on the screen. (It used to be measured when the phone got round to the tap:
   on a busy phone two quick taps lay a second apart by then, and the village was gone.) */
{const _oh=openHeirs;openHeirs=function(){_oh();const b=document.querySelector('#heirPick #hpNew');if(!b)return;let t=0,seen=0,down=0;b.addEventListener('pointerdown',e=>{down=e.timeStamp;},{passive:true});b.onclick=e=>{const n=people().length,k=BLD.list.length;
 if(!t){t=1;requestAnimationFrame(()=>requestAnimationFrame(()=>{seen=performance.now();}));b.style.cssText+=';background:#b3261e;color:#fff;white-space:normal;line-height:1.35;padding:12px 16px';b.textContent='This erases the whole village for good: '+n+(n===1?' person':' people')+' and '+k+(k===1?' building':' buildings')+'. Tap again to do it.';try{b.scrollIntoView({block:'nearest'});}catch(e){}return;}
 const now=performance.now(),at=Math.min(...[down,e&&e.timeStamp,now].filter(v=>v>0&&v<=now));if(seen&&at-seen>900)lifeNew();};};}
function lifeNew(){const b=$('#smGo'),el=document.getElementById('heirPick'),wasF=heroFem(),w0=SV.wrote,t0=performance.now();if(el)el.classList.remove('open');b.disabled=true;b.textContent='A new life begins…';
 for(const B of BLD.list.slice()){try{bldDrop(B);}catch(e){}}newLife();
 // the land is laid out afresh by a reload, but only once the new save is safely stored
 const iv=setInterval(()=>{const late=performance.now()-t0>15e3,ok=SV.wrote>w0&&!SV.busy;if(!ok&&!late&&DBH&&sharedRef&&!SV.stop)return;clearInterval(iv);if(ok||wasF){location.reload();return;}b.disabled=false;$('#startMenu').classList.remove('open');startOpen=false;enterGame();},300);}
