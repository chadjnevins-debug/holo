/* ---------- the prison ----------
   A lock-up of three cells is enough for a hamlet. With a dozen people behind bars it becomes a real prison, in the same place: cells on three sides of a walled yard, a gate, long tables, piles of stone, and a day of its own
   (work, a meal together, some air, and to bed). It can be made larger once more by hand. How large it is stands in the village's own notes (bld.jl): 1 the lock-up, 2 the prison, 3 the great prison. */
const PRS={lv:1,t:0,tD:0,tG:0,P:null,pT:-1,seat:new Map(),D:null,dg:null,cells:null,D0:2.6,F:2.8,gate:0,open:[],old:null};
const PRS_L={2:{n:'Prison',w:17.6,d:12.8,b:6,s:3,need:64,about:'Twelve cells round a walled yard, long tables, and stone to break.'},3:{n:'Great prison',w:26,d:16.4,b:10,s:5,need:110,about:'Twenty cells round a great walled yard, long tables, and stone to break.'}};
/* where every cell is: its back wall, which way it looks (u) and along which way it is wide (v) */
function prsCells(L){const hw=L.w/2,hd=L.d/2,D=PRS.D0,C=[],wb=(L.w-2*D)/L.b,ws=(L.d-D-PRS.F)/L.s;for(let i=0;i<L.b;i++)C.push({x:-hw+D+(i+.5)*wb,z:-hd,ux:0,uz:1,vx:1,vz:0,w:wb});
 for(let i=0;i<L.s;i++)for(const s of [-1,1])C.push({x:s*hw,z:-hd+D+(i+.5)*ws,ux:-s,uz:0,vx:0,vz:1,w:ws});return C;}
const prsAt=(c,a,s)=>[c.x+c.ux*a+c.vx*s,c.z+c.uz*a+c.vz*s];
/* the plan of a size: measures, places and the drawing, ready to be laid over the one plan there is of a lock-up */
function prsPlan(lv){const L=PRS_L[lv],hw=L.w/2,hd=L.d/2,D=PRS.D0,C=prsCells(L),yx=hw-D,rocks=lv>2?[[yx-2.4,-hd+D+3.2],[yx-2.4,hd-4.4],[yx-6.6,hd-4.2]]:[[yx-2.1,-hd+D+2.2],[yx-2.5,hd-3.5]],tabs=lv>2?[[-yx+2.6,-hd+D+2.6],[-yx+2.6,-hd+D+5.6],[-yx+6.6,-hd+D+2.6],[-yx+6.6,-hd+D+5.6]]:[[-yx+2.5,-hd+D+2.1],[-yx+2.5,-hd+D+4.9]];
 const lie=[],bars=[],rock=[],eat=[],yard=[];for(const s of [-1,1])for(const c of C){const o=s*(c.w/2-.52),p=prsAt(c,1.6,o),f=prsAt(c,6.4,o),q=prsAt(c,D-.62,s*.3-(s<0?.12:-.12)),g=prsAt(c,D+4.6,s*.3);lie.push([p[0],p[1],f[0],f[1]]);bars.push([q[0],q[1],g[0],g[1]]);}
 for(const r of rocks)for(let i=0;i<4;i++){const a=i*Math.PI/2+.6;rock.push([r[0]+Math.sin(a)*1.25,r[1]+Math.cos(a)*1.25,r[0],r[1]]);}
 for(const t of tabs)for(const s of [-1,1])for(const x of [-.85,0,.85])eat.push([t[0]+x,t[1]+s*.74,t[0]+x,t[1]]);
 const y0=-hd+D+.9,y1=hd-1.3;for(const [fx,fz] of [[-.1,.06],[.16,.3],[-.02,.55],[.2,.8],[-.24,.9],[-.62,.92],[.08,1],[.36,.55],[-.3,.7],[.02,.3]])yard.push([yx*fx*1.4,y0+(y1-y0)*fz,0,y0+(y1-y0)*.4]);
 return {n:L.n,w:L.w,d:L.d,h:2.7,need:L.need,slope:1.0,nofront:0,doorX:0,doorW:2.2,doorH:2.35,about:L.about,floor:'#8f8a80',lv,cap:C.length,make(k,B){prsMake(k,B,L,C,rocks,tabs);},
  spots:{cell:bars,lie,rock,eat,yard,stocks:[[-3.6,hd+1.5,-3.6,hd+7],[3.6,hd+1.5,3.6,hd+7]],work:[[1.9,hd-1.5,0,0],[-1.9,hd-1.5,0,0]]}};}
function prsMake(k,B,L,C,rocks,tabs){const hw=B.hw,hd=B.hd,D=PRS.D0,t=.28,h=2.7,W='#a8a298',W2='#928c82',IN={s:5,c:'in'},R='#4a4640',yx=hw-D,gw=1.1;
 for(const x of [-hw+.15,-hw/2,0,hw/2,hw-.15])for(const z of [-hd+.15,hd-.15])if(Math.abs(x)>.5||z<0)k.box(.24,h,.24,x,0,z,BC.fresh,{s:2,u:3,flat:1});
 // the ground of the yard, and the wall round it all with its coping
 k.box(yx*2,.03,L.d-D-t,0,.012,(D-t)/2,'#a9946f',{s:3,c:'in',flat:1});
 k.box(L.w,h,t,0,0,-hd+t/2,W,{s:3});for(const s of [-1,1]){k.box(t,h,L.d-t*2,s*(hw-t/2),0,0,W,{s:3});k.box(hw-gw,h,t,s*(hw+gw)/2,0,hd-t/2,W,{s:3});}k.box(gw*2,h-2.4,t,0,2.4,hd-t/2,W,{s:3});
 k.box(L.w+.16,.13,t+.16,0,h,-hd+t/2,W2,{s:4});for(const s of [-1,1])k.box(t+.16,.13,L.d-t*2-.16,s*(hw-t/2),h,0,W2,{s:4});k.box(L.w-3.6,.13,t+.16,0,h,hd-t/2,W2,{s:4});
 // a tower at either end of the front, and the gate between them
 for(const s of [-1,1]){const x=s*(hw-.85),z=hd-.85;k.box(1.9,4.5,1.9,x,0,z,W2,{s:3});k.box(2.3,.2,2.3,x,4.5,z,R,{s:4});for(const a of [-.95,0,.95])for(const b of [-.95,0,.95])if(a||b)k.box(.42,.42,.42,x+a,4.7,z+b,W,{s:4});k.box(.3,.7,.06,x,2.9,z+.97,BC.dark,{s:4,u:9});k.box(.06,.7,.3,x+s*.97,2.9,z,BC.dark,{s:4});
  k.box(.34,2.5,.5,s*(gw+.17),0,hd-.12,W2,{s:3,flat:1});bLantern(k,s*(gw+.55),2.15,hd+.12);}
 k.box(2.9,.5,.12,0,2.52,hd+.08,R,{s:5});k.box(2.6,.32,.05,0,2.61,hd+.15,BC.cream,{s:5});for(const x of [-.8,-.4,0,.4,.8])k.geo(new THREE.TorusGeometry(.11,.028,6,12),BC.iron,x,2.77,hd+.2,{s:5,rx:x===0||Math.abs(x)>.7?0:.7});
 // the cells: low walls between them that stay when one looks in, the upper part and the roof fade
 const wall=(c,s,lo)=>{const [x,z]=prsAt(c,(D+t)/2,s),sx=c.ux?D-t:.16,sz=c.ux?.16:D-t;k.box(sx,1.05,sz,x,0,z,W2,{s:3,c:'in'});k.box(sx,h-1.075,sz,x,1.05,z,W2,{s:3});};
 for(let i=0;i<C.length;i++){const c=C[i],hb=c.w/2;if(c.uz){wall(c,-hb);if(i===L.b-1)wall(c,hb);}else{wall(c,-hb);if(i>=C.length-2)wall(c,hb);}
  for(const s of [-1,1]){const n=Math.max(2,Math.round((hb-.5)/.2)),a0=.5,a1=hb-.08;for(let j=0;j<=n;j++){const p=prsAt(c,D-.07,s*(a0+(a1-a0)*j/n));k.box(.055,2.3,.055,p[0],0,p[1],BC.iron,{s:5,c:'bars',flat:1});}
   for(const y of [.12,1.05,2.05]){const p=prsAt(c,D-.07,s*(a0+a1)/2),l=a1-a0;k.box(c.ux?.07:l,.08,c.ux?l:.07,p[0],y,p[1],BC.iron,{s:5,c:'bars',flat:1});}
   const m=prsAt(c,1.16,s*(hb-.52)),mx=c.ux?1.86:.78,mz=c.ux?.78:1.86;k.box(mx,.075,mz,m[0],.012,m[1],s<0?'#c9b98f':'#bfb7a4',{s:5,c:'in',flat:1});const q=prsAt(c,.44,s*(hb-.52));k.box(c.ux?.3:.52,.09,c.ux?.52:.3,q[0],.07,q[1],'#e6decb',{s:5,c:'in',flat:1});}   // two straw mats with a pillow
  {const p=prsAt(c,D-.07,0);k.box(c.ux?.14:c.w,.355,c.ux?c.w:.14,p[0],2.32,p[1],W2,{s:3});}{const p=prsAt(c,.5,0);k.cyl(.13,.1,.22,p[0],.01,p[1],BC.wood,{s:5,c:'in',seg:8});}
  {const p=prsAt(c,-.02,0);k.box(c.ux?.06:.62,.4,c.ux?.62:.06,p[0],1.72,p[1],BC.dark,{s:4});}}
 k.box(L.w-t,.14,D+.12,0,h-.02,-hd+D/2+.1,R,{s:4});for(const s of [-1,1])k.box(D+.12,.14,L.d-D-PRS.F-.06,s*(hw-D/2-.1),h-.02,-hd+D+(L.d-D-PRS.F)/2+.13,R,{s:4});
 // the yard: tables with benches, heaps of stone, a barrel of water
 for(const q of tabs){k.box(2.7,.07,.72,q[0],.7,q[1],BC.wood,IN);for(const s of [-1,1]){k.box(.1,.7,.6,q[0]+s*1.15,0,q[1],BC.post,IN);k.box(2.7,.07,.3,q[0],.36,q[1]+s*.78,BC.plank,IN);for(const a of [-1,1])k.box(.09,.36,.24,q[0]+a*1.15,0,q[1]+s*.78,BC.post,IN);}}
 for(const r of rocks){k.box(.6,.36,.5,r[0],0,r[1],BC.stone,Object.assign({ry:.4},IN));for(let i=0;i<9;i++){const a=i*2.4,l=.32+((i*37)%10)/24;k.sph(.15+((i*13)%7)/30,r[0]+Math.sin(a)*l,.1,r[1]+Math.cos(a)*l,i%3?BC.stone:'#7f7a70',{s:5,c:'in',seg:5});}}
 bBarrel(k,-.9,-hd+D+.5,{c:'in'});k.box(1.1,.42,.42,.6,0,-hd+D+.42,BC.wood,IN);
 // the stocks stand outside, where everybody comes by
 for(const x of [-3.6,3.6]){const z=hd+1.5;for(const q of [-1,1])k.box(.16,1.45,.16,x+q*.78,0,z,BC.post,IN);k.box(1.72,.2,.12,x,.9,z,BC.wood,IN);k.box(1.72,.2,.12,x,1.12,z,BC.plank,IN);k.box(1.76,.05,.15,x,1.32,z,BC.iron,IN);}}
/* lay a size over the plan of the lock-up; everything that asks for the plan (looking for a place, moving it, drawing it) then asks for this one */
function prsUse(lv){const K=BK.jail;if(!PRS.old){PRS.old={};for(const k of ['n','w','d','h','need','slope','nofront','doorX','doorW','doorH','about','floor','make','spots'])PRS.old[k]=K[k];}
 if(!PRS_L[lv])lv=1;const P=lv===1?PRS.old:prsPlan(lv);for(const k of ['n','w','d','h','need','slope','nofront','doorX','doorW','doorH','about','floor','make','spots'])if(P[k]===undefined)delete K[k];else K[k]=P[k];
 PRS.lv=lv;PRS.cap=lv===1?3:P.cap;PRS.pT=-1;delete K.furn;delete K.__ind;return K;}
{const f=bldMake;bldMake=function(rec){try{if(rec&&rec[1]==='jail'){const lv=bldMem().jl||1;if(lv!==PRS.lv)prsUse(lv);}}catch(e){softErr('prison size',e);}return f.apply(this,arguments);};}

/* ---------- making it larger, in its own place or as near to it as there is room ---------- */
function prsSpotFor(B){const r=B.rot;for(const d of [0,1.5,3,4.5,6,8,10,13,16,20,25,30])for(let i=0;i<(d?12:1);i++){const a=r+i*TAU/12,x=B.x+Math.sin(a)*d,z=B.z+Math.cos(a)*d;for(const q of d<6?[0]:[0,Math.PI/2,-Math.PI/2,Math.PI])if(mvClear(B,x,z,r+q))return {x,z,rot:r+q};}return null;}
function prsGrow(B,lv){if(!B||B.k!=='jail'||B.stage<5||lv<=PRS.lv||!PRS_L[lv])return 'no';const why=mvBusy(B);if(why)return why;const was=PRS.lv,K=prsUse(lv);let at=prsSpotFor(B),far=0;if(!at)try{at=bldFindSite('jail');far=at?Math.hypot(at.x-B.x,at.z-B.z)>31:0;}catch(e){}if(!at){prsUse(was);return 'room';}PRS.far=!!far;
 bldDispose(B);bldGridDel(B);B.rec[2]=B.x=+at.x.toFixed(1);B.rec[3]=B.z=+at.z.toFixed(1);B.rec[4]=B.rot=+at.rot.toFixed(3);B.cos=Math.cos(B.rot);B.sin=Math.sin(B.rot);B.hw=K.w/2;B.hd=K.d/2;B.R=Math.hypot(B.hw,B.hd);B.need=K.need;B.done=K.need;B.rec[5]=K.need;
 const f=bldFloorY(K,B.x,B.z,B.rot);B.y=f.hi+.06;B.dip=Math.max(.4,f.hi-f.lo+.5);B.walls=null;B.__fc=null;B.__sw=null;B.__spOk=null;B.occ={};
 const fu=[],k=bldKit(B.seed,fu);try{bldBase(k,B);K.make(k,B);}catch(e){softErr('prison',e);}K.furn=fu;B.g=bldMeshes(B,k);B.g.position.set(B.x,B.y,B.z);B.g.rotation.y=B.rot;B.g.userData.noGrass=true;scene.add(B.g);bldShow(B);bldGridAdd(B);
 try{const Z=[],n=Math.round(K.w/3);for(let i=0;i<n;i++){const w=bldWorld(B,(i+.5)/n*K.w-B.hw,0);Z.push([new THREE.Vector3(w.x,0,w.z),B.hd+.9]);}clearGrass(Z);}catch(e){}
 for(const o of OBJ.list){if(!o.alive||!o.g||o.held||o.air||o.carried||o.__ev)continue;const p=o.g.position;if(!bldInside(B,p.x,p.z,.35))continue;if(o.person&&lwIn(o)){lwKick(o);p.y=gY(p.x,p.z);continue;}if(!o.person&&(!o.move||o.move==='none'))continue;const w=mvOut(B,p.x,p.z);p.x=w.x;p.z=w.z;p.y=gY(w.x,w.z);o._hx=null;o.__nav=null;if(o.person&&o.life&&o.life.stage==='do')mvIdle(o);}
 if(!S.dead&&KS.mode==='normal'&&!KS.riding&&bldInside(B,KS.pos.x,KS.pos.z,.35)){const w=mvOut(B,KS.pos.x,KS.pos.z);KS.pos.x=w.x;KS.pos.z=w.z;}
 for(const o of lwPrisoners())lwKick(o);bldMem().jl=lv;try{bldShiftTents(B);}catch(e){}try{RTN.hT=0;RTN.jT=0;}catch(e){}try{SOL.t=0;}catch(e){}COL.t=-1;PRS.D=null;PRS.t=0;try{renderer.shadowMap.needsUpdate=true;}catch(e){}
 try{addNews('⛓️',lv===2?'The lock-up was far too small, so the village has built a real prison'+(far?' in a new place with more room':' there')+': twelve cells round a walled yard.':'The prison has been made larger'+(far?', in a new place with more room':'')+': twenty cells now, round a great yard.');addEvent(lv===2?'The village turned its little lock-up into a real prison with twelve cells and a walled yard.':'The village made its prison larger still: twenty cells and a great yard.');}catch(e){}BLD.log.push(['prison',lv]);saveSoon();return true;}

/* ---------- who is where, and when ---------- */
{const f=lwPrisoners;lwPrisoners=function(){if(PRS.P&&PRS.pT===T&&PRS.pR===RT&&PRS.P.every(o=>o.alive&&lwIn(o)))return PRS.P.slice();PRS.pT=T;PRS.pR=RT;return (PRS.P=f.apply(this,arguments)).slice();};}   // (asked for once by every prisoner on every step)
{const f=lwArrest;lwArrest=function(){PRS.pT=-1;const r=f.apply(this,arguments);PRS.pT=-1;return r;};}
function prsB(){if(PRS.lv<2)return null;const B=lwJail();return B&&B.k==='jail'&&B.K.spots.lie?B:null;}
/* everyone keeps the cell they were given; the lowest free one goes to who has none. First one to a cell, then two */
function prsSeats(P){if(PRS.sP===PRS.P&&PRS.sN===P.length)return PRS.seat;PRS.sP=PRS.P;PRS.sN=P.length;const M=PRS.seat,used=new Set(),n=PRS.cap*2;M.clear();for(const o of P){const c=lwIn(o).cn;if(Number.isInteger(c)&&c>=0&&c<n&&!used.has(c)){used.add(c);M.set(o,c);}}
 let q=0,x=0;for(const o of P){if(M.has(o))continue;while(q<n&&used.has(q))q++;const c=q<n?q:n+(x++);used.add(c);if(q<n)lwIn(o).cn=c;M.set(o,c);}return M;}
{const f=lwSpot;lwSpot=function(o){const I=lwIn(o),B=I?prsB():null;if(!B)return f.apply(this,arguments);const S=B.K.spots,P=lwPrisoners(),M=prsSeats(P),c=M.get(o)||0,ph=routine().ph,i=Math.max(0,P.indexOf(o)),wet=W.rain>.3||W.snow>.5;let L=S.cell,j=c%L.length,k='cell',dx=0,dz=0;
  if(I.k==='stocks'){L=S.stocks;j=i%L.length;k='stocks';if(i>=L.length)dz=0;}
  else if(ph==='night'){L=S.lie;k='cell';if(c>=PRS.cap*2){L=S.cell;}}
  else if(I.k==='cell'&&!wet){const A=P.filter(q=>lwIn(q).k==='cell'),a=A.indexOf(o),lab=A.filter(q=>lwIn(q).lab),b=lab.indexOf(o),turn=Math.floor((T+i*7.3)/26);
   if(ph==='midday'){if(a<S.eat.length){L=S.eat;j=(a*5)%S.eat.length;k='eat';}}
   else if(I.lab&&ph!=='evening'){const m=(b+Math.floor(NOW()/12e5)*3)%Math.max(1,lab.length);if(m<S.rock.length){L=S.rock;j=m;k='rock';}else{L=S.yard;j=(i*3+turn)%L.length;k='yard'+turn%2;}}
   else if(ph==='afternoon'||(ph==='evening'&&(i+Math.floor(NOW()/9e5))%3===0)){L=S.yard;j=(i*3+turn)%L.length;k='yard'+turn%2;}}
  const s=L[j],w=bldWorld(B,s[0]+dx,s[1]+dz),g=bldWorld(B,s[2],s[3]);return {x:w.x,z:w.z,fx:g.x,fz:g.z,k};};}
{const f=lwLabel;lwLabel=function(o,sp){const k=sp&&sp.k||'',I=lwIn(o),K=I&&LWK[I.w]||{n:'something'};if(k==='eat')return 'eating at the long table, in prison for '+K.n;if(/^yard/.test(k))return 'getting some air in the prison yard, in for '+K.n;return f.apply(this,arguments);};}
{const f=lwHold;lwHold=function(o){const l=o&&o.life,B=l&&lwIn(o)?prsB():null;if(o&&o.__prs){o.__prs=0;if(o.seated)o.seated=false;o.__sy=0;try{lpSet(o,null);}catch(e){}}const r=f.apply(this,arguments);if(!B||l.act!=='jail')return r;
  try{const p=o.g.position;if(l.stage==='go'){if(bldInside(B,p.x,p.z,.1)&&l.label==='being walked back')l.label='crossing the prison yard';return r;}
   if(l.stage!=='do')return r;const sp=lwSpot(o);if(sp.k==='eat'){o.lifeAnim='sit';o.seated=true;o.__sy=.4;o.__prs=1;o._yawT=null;o.g.rotation.y=Math.atan2(sp.fx-p.x,sp.fz-p.z);poseEat(o);try{const n=npcNeeds(o);n.food=Math.min(100,n.food+30);}catch(e){}}
   else if(/^yard/.test(sp.k))o.lifeAnim=Math.random()<.3&&va(o,'fold')||'idle';}catch(e){softErr('prison place',e);}return r;};}
{const f=lwRelease;lwRelease=function(o){PRS.pT=-1;if(o&&o.__prs){o.__prs=0;o.seated=false;o.__sy=0;try{lpSet(o,null);}catch(e){}}return f.apply(this,arguments);};}
/* they sleep as everybody does: on their own mat, the head by the wall, under a blanket */
function prsBed(o){const B=prsB();if(!B)return null;const c=prsSeats(lwPrisoners()).get(o);if(c==null||c>=PRS.cap*2)return null;const L=B.K.spots.lie[c],n=PRS.cap,C=PRS.C&&PRS.Cl===PRS.lv?PRS.C:(PRS.Cl=PRS.lv,PRS.C=prsCells(PRS_L[PRS.lv])),e=C[c%n],s=c<n?-1:1,k=slpK(o),pose=SLP_W[(o.id>>>0)%6];
 const [dx]=slpAt(0,0,k,pose),t=e.ux?-e.ux:1,q=prsAt(e,.42+1.2*k,s*(e.w/2-.52)+dx*t),w=bldWorld(B,q[0],q[1]);return L?{x:w.x,z:w.z,rot:B.rot+Math.atan2(e.ux,e.uz),y:.09,pose,col:PRS_CL[c%PRS_CL.length],mat:null,bed:null,w:.7,B}:null;}
const PRS_CL=['#6d6a62','#5d6b7a','#7a6a4a','#6f5f58','#5f6f5f'];
{const f=slpAsleep;slpAsleep=function(o){if(f(o))return true;const l=o.life;return !!(l&&l.act==='jail'&&l.stage==='do'&&PRS.lv>1&&lwIn(o)&&slpLies(o)&&!o.__ev&&!o.seated&&!isBaby(o));};}
{const f=slpPlace;slpPlace=function(o){if(PRS.lv>1&&lwIn(o)&&o.life&&o.life.act==='jail')try{return prsBed(o);}catch(e){return null;}return f.apply(this,arguments);};}
{const f=slpOpen;slpOpen=function(q){return q.B&&q.B.k==='jail'?true:f(q);};}
/* the yard is no place for a stroll, a game or a chat: only who looks after the prisoners, or comes to see one of them, goes in */
{const f=npcGo;npcGo=function(o,x,z,run){if(PRS.lv>1&&o&&o.person&&!o.__ev&&!lwIn(o)&&o.spec.role!=='jailer')try{const B=prsB();if(B&&Math.abs(x-B.x)<B.R&&Math.abs(z-B.z)<B.R&&bldInside(B,x,z,0)){const q=o.life&&o.life.with;if(!q||!q.person||!lwIn(q)||isKid(o)&&!isKid(q)&&!wldKin(o,q)){const w=mvOut(B,x,z);x=w.x;z=w.z;}}}catch(e){}return f.call(this,o,x,z,run);};}
/* a place in the yard before somebody's cell: the talk through the bars happens there */
function prsYard(o){const B=prsB();if(!B)return null;const [x,z]=bldLocal(B,o.g.position.x,o.g.position.z);if(Math.abs(x)>B.hw||Math.abs(z)>B.hd)return null;const m=PRS.D0+1.3,w=bldWorld(B,clamp(x,-B.hw+m,B.hw-m),clamp(z,-B.hd+m,B.hd-2.2));return {x:w.x,z:w.z};}

/* ---------- the doors: shut unless somebody is just going through ---------- */
function prsDoorGeo(){if(PRS.dg)return PRS.dg;const G=[],b=(w,h,d,x,y)=>G.push({g:new THREE.BoxGeometry(w,h,d).translate(x,y,0),c:LC(BC.iron)});for(let i=0;i<6;i++)b(.05,2.16,.05,.03+i*.178,1.14);for(const y of [.12,1.05,2.12])b(.94,.08,.065,.47,y);b(.1,.16,.12,.86,1.2);PRS.dg=mergeGeos(G);PRS.dm=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8});return PRS.dg;}
function prsDoors(B){const L=PRS_L[PRS.lv],C=prsCells(L),n=C.length+2,m=new THREE.InstancedMesh(prsDoorGeo(),PRS.dm,n);m.castShadow=false;m.receiveShadow=true;m.frustumCulled=false;const D=[];
 for(const c of C){const p=prsAt(c,PRS.D0-.07,-.47),q=prsAt(c,PRS.D0,0);D.push({x:p[0],z:p[1],r:c.uz?0:-Math.PI/2,o:c.uz?-1.35:c.ux>0?1.35:-1.35,sx:1,sy:1,cx:q[0],cz:q[1],R:1.15,a:0});}
 D.push({x:-1.1,z:B.hd-.14,r:0,o:1.4,sx:1.17,sy:1.09,cx:0,cz:B.hd-.1,R:2.3,a:0},{x:1.1,z:B.hd-.14,r:Math.PI,o:-1.4,sx:1.17,sy:1.09,cx:0,cz:B.hd-.1,R:2.3,a:0});m.userData.noGrass=1;B.g.add(m);PRS.D={B,g:B.g,m,D};for(let i=0;i<n;i++)prsLeaf(i);m.instanceMatrix.needsUpdate=true;return PRS.D;}
const PRS_M=new THREE.Matrix4(),PRS_Q=new THREE.Quaternion(),PRS_E=new THREE.Euler(),PRS_V=new THREE.Vector3(),PRS_S=new THREE.Vector3();
function prsLeaf(i){const d=PRS.D.D[i];PRS_Q.setFromEuler(PRS_E.set(0,d.r+d.o*d.a,0));PRS.D.m.setMatrixAt(i,PRS_M.compose(PRS_V.set(d.x,.01,d.z),PRS_Q,PRS_S.set(d.sx,d.sy,1)));}
function prsFrame(){const B=prsB();if(!B||!B.g){PRS.D=null;return;}if(!PRS.D||PRS.D.g!==B.g||PRS.D.B!==B)prsDoors(B);const c=camera.position,d2=(c.x-B.x)**2+(c.z-B.z)**2,near=d2<75*75;
 PRS.D.m.visible=near;for(const m of B.parts)if(m.userData.cls==='bars')m.visible=near;if(!near)return;
 const V=[];for(const o of pplNow()){if(!o.moving)continue;const p=o.g.position,dx=p.x-B.x,dz=p.z-B.z;if(dx*dx+dz*dz<(B.R+3)**2)V.push(bldLocal(B,p.x,p.z));}try{if(KS.moving||KS.cur&&KS.cur.t==='walk'){const l=bldLocal(B,KS.pos.x,KS.pos.z);if(Math.hypot(l[0],l[1])<B.R+3)V.push(l);}}catch(e){}
 let ch=false;PRS.D.D.forEach((q,i)=>{let w=0;for(const v of V)if((v[0]-q.cx)**2+(v[1]-q.cz)**2<q.R*q.R){w=1;break;}if(q.a===w)return;q.a=Math.abs(q.a-w)<.06?w:q.a+(w-q.a)*.34;prsLeaf(i);ch=true;});if(ch)PRS.D.m.instanceMatrix.needsUpdate=true;}
/* a village that has outgrown its three cells builds the prison by itself */
function prsTick(){const m=bldMem();if((m.jl||1)!==PRS.lv&&!BLD.list.some(b=>b.k==='jail'))prsUse(m.jl||1);if(!WORLDOK.ready||WORLDOK.loading||RT<12||S.dead||VLF.ev)return;const B=lwJail(),n=lwPrisoners().length;
 if(!B){if(PRS.lv<2&&!BLD.list.some(b=>b.k==='jail')&&people().length>=90){m.jl=2;prsUse(2);}return;}if(PRS.lv<2&&(n>3||people().length>=120)||PRS.lv===2&&n>PRS.cap*2){if(RT>PRS.tG){PRS.tG=RT+90;prsGrow(B,PRS.lv+1);}}}
{const f=updWorld;updWorld=function(dt){f.apply(this,arguments);if(RT>PRS.tD){PRS.tD=RT+.05;try{prsFrame();}catch(e){PRS.tD=RT+20;softErr('prison doors',e);}}if(RT>PRS.t){PRS.t=RT+7;try{prsTick();}catch(e){PRS.t=RT+60;softErr('prison',e);}}};}

/* ---------- its card: how full it is, and a button to make it larger ---------- */
{const f=bldInfo;bldInfo=function(B){const I=f.apply(this,arguments);try{if(B.k==='jail'&&B.stage>=5){const n=lwPrisoners().length;I.l.splice(1,0,n?(n===1?'One person is':n+' people are')+' locked up here. '+(PRS.lv<2?'It has three cells.':'There are '+PRS.cap+' cells, for up to '+PRS.cap*2+'.'):'Nobody is locked up. '+(PRS.lv<2?'It has three cells.':'All '+PRS.cap+' cells are empty.'));}}catch(e){}return I;};}
{const f=bldCard;bldCard=function(B){f.apply(this,arguments);try{const d=document.getElementById('bldCard'),mb=d&&(d.querySelector('.mvb')||d.querySelector('.tear'));if(!mb)return;let b=d.querySelector('.prsb');const on=B.k==='jail'&&B.stage>=5&&PRS.lv<3;if(!b){if(!on)return;b=document.createElement('button');b.className='prsb';b.style.cssText='width:100%;height:auto;min-height:42px;border:none;border-radius:12px;padding:10px;background:rgba(240,200,110,.28);color:#fff;font:800 14px Nunito,system-ui;margin-top:7px';mb.parentNode.insertBefore(b,mb);
   b.addEventListener('click',ev=>{ev.stopPropagation();const X=BLD.card;d.classList.remove('open');try{audioInit();}catch(_){}if(!X||!BLD.byId.has(X.id)||X.k!=='jail')return;let r='';try{r=prsGrow(X,PRS.lv+1);}catch(err){softErr('prison size',err);}try{if(r===true){sfx('thud',.8);for(let i=0;i<40;i++)emit('puff',new THREE.Vector3(X.x+Rn(-X.hw,X.hw),X.y+Rn(.1,1.4),X.z+Rn(-X.hd,X.hd)),new THREE.Vector3(Rn(-1,1),Rn(.4,1.5),Rn(-1,1)),1.2,.14,'#b8a888',0,.93);if(PRS.far)toast('⛓️ There was not enough room there, so it now stands in a new place.');}else if(r)toast('⛓️ '+(r==='room'?'There is no open ground large enough for it anywhere near the village.':r));}catch(_){}});}
  b.style.display=on?'block':'none';b.textContent='⛓️ Make it bigger ('+(PRS.lv<2?PRS_L[2].b+2*PRS_L[2].s:PRS_L[3].b+2*PRS_L[3].s)+' cells)';}catch(e){softErr('prison card',e);}};}
setTimeout(()=>{try{Object.assign(window.__JOB,{PRS,prsGrow,prsUse,prsCells,prsPlan,prsTick,prsFrame,prsYard,prsSeats});}catch(e){}},0);
