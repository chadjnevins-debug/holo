/* ================= 51: small things put right =================
   Who lives with whom, when houses are involved. (Tents and cabins have had these rules since 20-homes; the big houses did not.) */
const TD={t:0,ex:0,log:[],tried:new Map()};
function tdGrown(o){return !isKid(o)&&!isBaby(o)&&o.spec.age_stage!=='teen';}
function tdFree(o){return !!(o&&o.alive&&o.person&&o.life&&!o.held&&!o.air&&!o.carried&&!o.__ev&&!o.__pair&&!o.__story&&!o.__bb&&!o.hostile&&!(o.downT>0)&&!(o.dying>0)&&!o.spec.visitor&&!o.spec.incarnate);}
function tdHouse(o){const h=o.spec.homeShared;return typeof h==='string'&&h[0]==='b'?BLD.byId.get(+h.slice(1))||null:null;}
function tdSeen(o){return homeSeen(o.g.position.x,o.g.position.z);}
/* the young ones who live with this one, and go where they go */
function tdYoung(o){const n=o.spec.name,h=o.spec.homeShared;return people().filter(k=>k!==o&&!tdGrown(k)&&k.spec.home&&(k.spec.homeShared===n||(h&&k.spec.homeShared===h))&&(famParents(k).includes(n)||k.spec.homeShared===n));}
/* into a house: a bed nobody has for the grown one, the small ones to the children's corner */
function tdTaken(R,o,w,m){return R.some(x=>x!==o&&x.spec.home&&(x.spec.home.x-w.x)**2+(x.spec.home.z-w.z)**2<m*m);}
function tdInto(B,L){const beds=B.K.spots.bed,tag='b'+B.id;if(!beds||!beds.length)return 0;let n=0;
 for(const o of L){const s=o.spec;if(s.homeShared===tag)continue;const R=bldResidents(B),kid=!tdGrown(o),at=b=>bldWorld(B,b[0],b[1]),w=kid?at(beds[Math.min(2,beds.length-1)]):beds.slice(0,2).map(at).find(q=>!tdTaken(R,o,q,.2))||at(beds[Math.min(1,beds.length-1)]);
  s.home={x:+w.x.toFixed(2),z:+w.z.toFixed(2)};s.homeShared=tag;s.homeV=2;o.__sy=0;o.__hrT=0;try{dropHome(o.id);}catch(e){}n++;}
 if(n){tdBeds(B);RTN.hT=0;RTN.jT=0;RTN.kT=0;COL.t=-1;}return n;}
/* no two children in the very same spot: they lie side by side */
const TD_KID=[[0,0],[.25,.3],[-.32,.32],[.55,.05],[.2,.75]];
function tdBeds(only){let n=0;for(const B of only?[only]:BLD.list){if(B.k!=='home'||B.stage<5)continue;const b=B.K.spots.bed&&B.K.spots.bed[2];if(!b)continue;const R=bldResidents(B),K=R.filter(o=>isKid(o)&&o.spec.home);if(K.length<2)continue;const seen=[];
  for(const o of K){let h=o.spec.home;if(seen.some(q=>Math.hypot(q.x-h.x,q.z-h.z)<.15))for(const q of TD_KID){const w=bldWorld(B,b[0]+q[0],b[1]+q[1]);if(tdTaken(R,o,w,.15))continue;h=o.spec.home={x:+w.x.toFixed(2),z:+w.z.toFixed(2)};o.__hrT=0;n++;break;}seen.push(h);}}return n;}
/* two who are together live together. One at a time, and each pair is looked at again only after a good while */
function tdPairs(){const P=people(),N=new Map();for(const o of P)if(!N.has(o.spec.name))N.set(o.spec.name,o);const wife=rtnSpouse();
 for(const a of P){const pn=a.spec.partner;if(!pn||!a.spec.home||!tdGrown(a))continue;const b=N.get(pn);if(!b||b===a||b.id<a.id||b.spec.partner!==a.spec.name||!b.spec.home||!tdGrown(b)||a===wife||b===wife)continue;
  const ha=a.spec.homeShared,hb=b.spec.homeShared;if(ha===hb&&ha||/^o/.test(String(ha))||/^o/.test(String(hb)))continue;const A=tdHouse(a),B=tdHouse(b);if(!A&&!B)continue;const ok=H=>!H||(H.stage>=5&&(H.k==='home'||H.k==='tower'));if(!ok(A)||!ok(B))continue;
  if((TD.tried.get(a.id)||-1e9)>RT-900)continue;if(!tdFree(a)||!tdFree(b))continue;
  // where to: into the house that has a bed for one more; of two, the one with the bigger household
  const room=(H,who)=>{if(!H||H.k!=='home')return -1;try{if(pxKept(H.id))return -1;}catch(e){}const R=bldResidents(H),y=tdYoung(who).filter(k=>!R.includes(k)).length;return R.filter(tdGrown).length<2&&R.length+1+y<=6?R.length+1:-1;};
  const ra=room(A,b),rb=room(B,a);TD.tried.set(a.id,RT);
  if(ra>0||rb>0){const H=ra>=rb?A:B,who=H===A?b:a;if(tdInto(H,[who,...tdYoung(who)])){TD.log.push('pair');TD.last=[who.id,H.id,Math.round(RT)];return 1;}}
  // two flats in two towers: the one who has theirs alone gives it up, and is given the bed beside the other
  const two=A&&B&&A!==B&&A.k==='tower'&&B.k==='tower',beside=(w,h)=>{if(tdYoung(w).length||tdSeen(w))return 0;const HB=tdHouse(h),hbd=hrBed(h,HB);if(!hbd)return 0;const u=hrTaken(HB)[hbd.s.i],q=hbd.h*2,j=!u[q]?q:!u[q+1]?q+1:-1;if(j<0)return 0;const O=tdHouse(w);hrPut(w,HB,hbd.s,j);O.__flT=0;TD.log.push('flat');TD.last=[w.id,HB.id,Math.round(RT)];return 1;};
  if(two&&(hrAlone(a)&&beside(a,b)||hrAlone(b)&&beside(b,a)))return 1;
  if(routine().ph==='night')continue;const up=o=>o.life.act==='sleep'&&o.life.stage==='do';
  // no bed free there: then the other way round
  if(two&&(!up(b)&&beside(b,a)||!up(a)&&beside(a,b)))return 1;
  // one of them has a flat in a tower and the other can never live up there, too tall for its rooms: the first comes down to them, with the children
  for(const [w,h,W,H] of [[a,b,A,B],[b,a,B,A]])if(W&&W.k==='tower'&&!H&&hrLow(h)&&homePlain(h)&&!up(w)){for(const o of [w,...tdYoung(w)]){homeJoin(o,h);o.__sy=0;}W.__flT=0;RTN.hT=0;RTN.kT=0;COL.t=-1;TD.log.push('down');TD.last=[w.id,h.id,Math.round(RT)];return 1;}
  // two flats in two towers, and neither is alone in theirs: the whole household takes a row of its own where one stands empty
  if(two){const F=[...new Set([a,b,...tdYoung(a),...tdYoung(b)])];if(F.length<=5&&!F.some(o=>up(o)||tdSeen(o)||o.held||o.air||o.carried))for(const H of [A,B]){const U=hrTaken(H),s=hrSegs().find(x=>U[x.i].every(v=>!v));if(!s)continue;F.forEach((o,i)=>hrPut(o,H,s,i));A.__flT=B.__flT=0;TD.log.push('row');TD.last=[a.id,H.id,Math.round(RT)];return 1;}}
 }return 0;}
/* two who are not together any more do not stay under one roof: the household it belongs to keeps it, the other finds a place of their own (seen once: Job's wife, their children, and the man she had left) */
function tdApart(){const w=rtnSpouse();for(const B of BLD.list){if(B.k!=='home'||B.stage<5)continue;const R=bldResidents(B),A=R.filter(tdGrown);if(A.length<2)continue;
  const par=new Map(R.map(o=>[o,o])),top=o=>{while(par.get(o)!==o)o=par.get(o);return o;},kin=(a,b)=>{const s=a.spec,t=b.spec;if(s.partner===t.name||t.partner===s.name||wdKin(a,b))return true;const j=o=>o===w||/^(son|daughter|child)$/i.test(o.spec.relationship||'');return !!w&&j(a)&&j(b);};
  for(let i=0;i<R.length;i++)for(let j=i+1;j<R.length;j++)if(kin(R[i],R[j]))par.set(top(R[i]),top(R[j]));
  const G=new Map();for(const o of R){const t=top(o);(G.get(t)||G.set(t,[]).get(t)).push(o);}const L=[...G.values()].filter(g=>g.some(tdGrown));if(L.length<2)continue;
  const val=g=>(g.includes(w)?100:0)+g.length+(g.some(o=>o.spec.name===B.founder)?1.5:0);L.sort((a,b)=>val(b)-val(a));const out=L[1];if(!out.every(o=>tdFree(o)||!tdGrown(o)))continue;
  const h=out.find(tdGrown);for(const o of out){homeLeave(o);o.__sy=0;}for(const o of out)if(o!==h)o.spec.homeShared=h.spec.name;RTN.hT=0;TD.log.push('apart');return 1;}
 return 0;}
{const f=homeTick;homeTick=function(){const r=f.apply(this,arguments);if(RT>TD.t){TD.t=RT+20;try{if(!TD.nm){TD.nm=1;tdNames();}if(tdApart()||tdPairs()||tdBeds()){try{if(!MX.dirty)MX.dirty=NOW();}catch(e){}saveSoon();}}catch(e){softErr('homes put right',e);}}return r;};}
/* "Their page" shows the one who was tapped, not the top of a list of hundreds; and the book does not open on an old search */
{const f=openVillage;openVillage=function(tab){try{const i=document.querySelector('#vbook #vbFind input');if(i)i.value='';}catch(e){}return f.apply(this,arguments);};}
function openPersonPage(o){try{AGQ.k='all';}catch(e){}openVillage('people');const i=document.querySelector('#vbook #vbFind input'),b=document.querySelector('#vbook #vbBody');if(!i||!o)return;i.value=o.spec.name||'';renderVillage();if(b){b.scrollTop=0;const c=[...b.querySelectorAll('.vbCard')].filter(q=>q.style.display!=='none'),me=c.find(q=>q.querySelector('[data-id="'+o.id+'"]'));if(me&&c.length>1)me.scrollIntoView({block:'start'});}}
/* a founder whose long name was cut off after eighteen letters in the book of buildings gets the whole of it back: the house is theirs again */
function tdNames(){let n=0;try{const P=people();for(const B of BLD.list){const f=B.founder;if(!f||f.length!==18||P.some(o=>o.spec.name===f))continue;const w=P.filter(o=>String(o.spec.name||'').startsWith(f));if(w.length!==1)continue;B.founder=w[0].spec.name;if(B.rec)B.rec[6]=B.founder;n++;}if(n)saveSoon();}catch(e){}return n;}
/* a meal at home in a house is eaten on the floor of the room, not standing in the bed */
{const f=npcDoor;npcDoor=function(o){try{const l=o&&o.life,h=l&&l.act==='eathome'&&o.spec.homeShared,B=typeof h==='string'&&/^b\d+$/.test(h)&&BLD.byId.get(+h.slice(1));if(B&&B.k==='home'&&B.stage>=5)return bldWorld(B,1.1,1.3);}catch(e){}return f.apply(this,arguments);};}
/* a long way takes as long as it takes: whoever is getting nearer may finish the walk (the land is large, and there are houses to go round).
   Whoever is not getting any nearer gives it up - and does not go through the motions of the work out in the open */
const GO_FREE={play:1,wander:1,alone:1,explore:1,stroll:1,follow:1,rest:1},GO_DROP={work:1,chores:1,eathome:1,eat:1,help:1,garden:1,home:1,lantern:1,social:1,haul:1,gossip:1};
function goMore(o,l){const p=o.g.position,t=o.target,d=Math.hypot(t.x-p.x,t.z-p.z);if(d<1.2)return;const k=l.act+(l.why||'');let q=o.__xt;if(!q||q.k!==k||T>q.end+20)q=o.__xt={k,n:0,d:0,end:0};
 if(q.n<5&&(!q.n||d<q.d-Math.max(2,q.d*.2))){q.n++;q.d=d;l.until=q.end=T+5+d/Math.max(.5,strollV(o))*1.5;return;}
 o.__xt=null;if(d>6&&GO_DROP[l.act]&&!o.__ev&&!o.__pair&&!o.__story){npcLeave(o);l.stage='idle';l.act=null;l.wait=T+Rn(.5,2.5);o.target=null;}}
{const f=npcTick0;npcTick0=function(o,dt){const l=o&&o.life;if(l&&l.stage==='go'&&o.target&&T>l.until&&!GO_FREE[l.act])try{goMore(o,l);}catch(e){softErr('long walk',e);}return f.apply(this,arguments);};}
/* a phone held sideways: every sheet can be scrolled to its last button, and the fields keep their height */
(function(){const st=document.createElement('style');st.textContent='#incPick .ip{max-height:calc(100vh - 16px);max-height:calc(100dvh - 16px);overflow-y:auto;box-sizing:border-box;-webkit-overflow-scrolling:touch;touch-action:pan-y}#createSheet .sheet,#fateSheet .sheet{overflow-y:auto;-webkit-overflow-scrolling:touch;touch-action:pan-y}#createSheet .sheet>*,#fateSheet .sheet>*{flex-shrink:0}@media (max-height:480px){#incPick .ip{padding:12px 16px;width:min(88vw,460px)}#incPick p{margin-bottom:8px}#incPick h3{margin-bottom:3px}#incPick input{margin-bottom:8px;padding:8px 10px}#incPick .go{padding:9px}}';document.head.appendChild(st);})();
/* a page opened from the start page (the save files, what kind of god one is) used to take the start page with it when it closed, and there was no way into the village any more */
function tdStart(){if(startOpen&&!running&&!document.querySelector('.sheetWrap.open')){const m=$('#startMenu');if(m)m.classList.add('open');}}
for(const k of ['click','keyup'])document.addEventListener(k,()=>setTimeout(()=>{try{tdStart();}catch(e){}},60));
setTimeout(()=>{try{Object.assign(window.__JOB,{TD,tdPairs,tdApart});}catch(e){}},0);
