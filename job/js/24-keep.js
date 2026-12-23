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
setInterval(()=>{try{kpTick();}catch(e){}},7000);
/* a write that never answered: after two minutes without any sign of life, saving starts afresh */
setInterval(()=>{try{if(!(SV.busy||SV.hold>0)||!SV.prog||RT-SV.prog<130)return;SV.prog=RT;svNote('unstuck',SV.busy?1:0,SV.hold);SV.busy=false;SV.hold=0;WX.writing=MX.writing=false;saveChain=Promise.resolve();saveNow();}catch(e){}},9000);
{const _brK=bugReport;bugReport=function(){let s=_brK();try{const D=Object.values(KP.days||{}).map(d=>new Date(d.at).toLocaleDateString([],{month:'short',day:'numeric'})+' ('+d.ppl+')').join(', ');s+='\n— safety copies —\nwhole village '+(KP.full?Math.round((NOW()-KP.full.t)/6e4)+' min ago, '+KP.full.ppl+' people in '+KP.full.n+' files':'not yet')+' · days kept: '+(D||(KP.days?'none':'not read yet'));}catch(e){}return s;};}
setTimeout(()=>{try{Object.assign(window.__JOB,{KP,kpTick,kpGet,kpSlim});}catch(e){}},0);
