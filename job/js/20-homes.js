/* ================= homes: one family under one roof, room around every home, and fences, walls and gates that mean something =================
   Homes used to be scattered by chance, some of them inside each other, every grown-up alone in one, and people walked through the fences and the corners.
   Now couples live together and children with their parents, no home stands in another, in a field or in a building, and people come and go by the gate and the door. */
const YD={R:2.1,gp:.76,cell:8,grid:new Map(),L:[],n:0,sig:'',t:0,done:false,first:0,job:null,tT:0,log:[],ask:null};
/* ---------- where the yards are ---------- */
function ydBuild(){let s=0,n=0;for(const h of HOMES.values()){n++;s=(s*31+Math.round(h.pos.x*50)*7+Math.round(h.pos.z*50)*13+(h.lvl||0)+1)%1e9;}const sig=n+':'+s;if(sig===YD.sig)return;YD.sig=sig;YD.v=(YD.v||0)+1;YD.grid.clear();YD.L.length=0;
 for(const [id,h] of HOMES){const a=Math.atan2(-h.pos.x,-h.pos.z),f=(h.lvl||0)>=2,Y={id,rec:h,x:h.pos.x,z:h.pos.z,sin:Math.sin(a),cos:Math.cos(a),rot:a,f,r:f?YD.R:1};YD.L.push(Y);const R=YD.R+1.6,c=YD.cell;
  for(let i=Math.floor((Y.x-R)/c);i<=Math.floor((Y.x+R)/c);i++)for(let j=Math.floor((Y.z-R)/c);j<=Math.floor((Y.z+R)/c);j++){const k=(i+512)*1024+j+512,q=YD.grid.get(k);if(q)q.push(Y);else YD.grid.set(k,[Y]);}}YD.n=YD.L.length;}
const _ydNone=[];function ydNear(x,z){return YD.grid.get((Math.floor(x/YD.cell)+512)*1024+Math.floor(z/YD.cell)+512)||_ydNone;}
function ydAt(x,z){let b=null,bd=1e9;for(const Y of ydNear(x,z)){const d=(x-Y.x)**2+(z-Y.z)**2;if(d<Y.r*Y.r&&d<bd){bd=d;b=Y;}}return b;}
function ydLoc(Y,x,z){const dx=x-Y.x,dz=z-Y.z;return [dx*Y.cos-dz*Y.sin,dx*Y.sin+dz*Y.cos];}
function ydW(Y,lx,lz){return {x:Y.x+lx*Y.cos+lz*Y.sin,z:Y.z-lx*Y.sin+lz*Y.cos};}
/* whose home somebody lives in, when it is a tent or a cabin of the village (not a building or a house they were given) */
function homeRec(o){if(!o||!o.spec||!o.spec.home)return null;if(o.__hrT>RT)return o.__hr&&HOMES.get(o.__hr.id)===o.__hr.rec?o.__hr.rec:null;o.__hrT=RT+3+(o.id%7)*.2;o.__hr=null;const hs=o.spec.homeShared;let id=null;
 if(!hs)id=HOMES.has(o.id)?o.id:null;else if(typeof hs==='string'&&!/^[bo]\d+$/.test(hs)){const h=o.spec.home;for(const [k,r] of HOMES)if(r.owner&&r.owner.spec.name===hs&&Math.hypot(r.pos.x-h.x,r.pos.z-h.z)<2.6){id=k;break;}}
 if(id==null)return null;o.__hr={id,rec:HOMES.get(id)};return o.__hr.rec;}
function homeFolk(rec){return people().filter(q=>homeRec(q)===rec);}
const HSLOT=[[-.45,-.02],[.45,-.02],[0,.14],[0,-.46],[-.42,.52],[.42,.52]];
function homeSlot(o,rec){let i=0;if(rec.owner!==o){const L=homeFolk(rec).filter(q=>q!==rec.owner).sort((a,b)=>(isKid(a)?1:0)-(isKid(b)?1:0)||a.id-b.id);i=1+Math.max(0,L.indexOf(o))+(L.length&&isKid(L[0])?1:0);}const s=HSLOT[i%HSLOT.length],a=Math.atan2(-rec.pos.x,-rec.pos.z),c=Math.cos(a),n=Math.sin(a),k=rec.lvl>=3?1:.7,x=s[0]*k,z=s[1]*k;return {x:rec.pos.x+x*c+z*n,z:rec.pos.z-x*n+z*c,rot:a};}
{const _nd=npcDoor;npcDoor=function(o){try{const r=homeRec(o);if(r){if(INSIDE.who===o&&o.life&&INSIDE.acts[o.life.act])return homeSlot(o,r);const l=Math.hypot(r.pos.x,r.pos.z)||1;return {x:r.pos.x*(1-1.5/l),z:r.pos.z*(1-1.5/l)};}}catch(e){}return _nd(o);};}
/* asleep at home: in their own place on the floor of it, not on top of one another, and not on the doorstep either */
function homeBed(o,h){const s=homeSlot(o,h),p=o.g.position;p.x=s.x;p.z=s.z;p.y=gY(s.x,s.z);o._yawT=s.rot;o.target=null;o.__bed=h;}
{const _na=npcArrive;npcArrive=function(o){try{const l=o.life;if(l&&l.act==='sleep'&&l.stage==='go'&&homeNotIn(o))return;}catch(e){softErr('bed',e);}const r=_na.apply(this,arguments);try{const l=o.life;if(l&&l.stage==='do'&&(l.act==='sleep'||l.act==='nap')&&o.lifeAnim==='lie'){const h=homeRec(o);if(h&&Math.hypot(o.g.position.x-h.pos.x,o.g.position.z-h.pos.z)<1.5)homeBed(o,h);}}catch(e){}return r;};}
/* stopped before they were home: on they go, by the door; what cannot be reached on foot is skipped when nobody looks */
function homeNotIn(o){const h=homeRec(o),l=o.life;if(!h||/beside/.test(l.label||'')||o.held||o.air||o.carried||o.downT||o.__story||o.__ev||o.__pair)return false;const p=o.g.position,d=Math.hypot(p.x-h.pos.x,p.z-h.pos.z);if(d<1.12*(h.f||1)){l.hn=0;return false;}
 l.hn=(l.hn||0)+1;if(l.hn>1&&!/night|evening/.test(routine().ph)){l.hn=0;l.act=null;l.stage='idle';l.wait=T+Rn(.5,2);o.target=null;o.lifeAnim=null;return true;}if(l.hn>1&&!homeSeen(p.x,p.z)&&!homeSeen(h.pos.x,h.pos.z)||l.hn>6&&d<3){homeBed(o,h);l.hn=0;return false;}if(l.hn>9)return false;
 const s=homeSlot(o,h);l.stage='go';l.label='going home to sleep';npcGo(o,s.x,s.z,tripRun(o,d));l.until=T+14+d/Math.max(.5,strollV(o))*1.7;return true;}
function homeBeds(){for(const o of people()){const l=o.life;if(!l||l.stage!=='do'||l.act!=='sleep'||o.lifeAnim!=='lie'||isBaby(o)||T<(o.__hbT||0))continue;o.__hbT=T+2;const h=homeRec(o);if(!h||o.held||o.air||o.carried||/beside/.test(l.label||''))continue;if(Math.hypot(o.g.position.x-h.pos.x,o.g.position.z-h.pos.z)<1.12*(h.f||1))continue;if(homeNotIn(o)){o.lifeAnim=null;o.lifeOnce=false;}}}

/* ---------- a place with room for a home ---------- */
/* the things a home must keep clear of: the same few things for every home that is looked at, so they are picked out of all there is once every few seconds and not once for every home (in a village of two thousand that was the whole village gone through two thousand times, in one go) */
const HTH={n:-1,t:0,L:[]};
function homeThings(){if(HTH.n!==OBJ.list.length||RT>=HTH.t||HTH.t>RT+4){HTH.n=OBJ.list.length;HTH.t=RT+2.5;HTH.L=OBJ.list.filter(o=>o.alive&&!o.person&&!(o.move&&o.move!=='none')&&!o.spec.edible&&!o.spec.holdable&&!(o._colH!=null&&o._colH<.45));}return HTH.L;}
function homeClash(x,z,me,all){const no=k=>k;const r=Math.hypot(x,z);if(r>WR-3.6)return no('edge');if(r<7)return no('middle');
 const at=me&&me.spec&&me.spec.home&&me.spec.home.x===x&&me.spec.home.z===z,mp=at&&me.spec.homePin;   /* at: is it all right where it stands already? */
 for(const h of (all||HOMES).values()){if(h.owner===me||h===me)continue;const m=at&&(mp||(h.owner&&h.owner.spec&&h.owner.spec.homePin))?2.6:5.3;if((h.pos.x-x)**2+(h.pos.z-z)**2<m*m)return no('home');}
 if(plcWet(x,z,2.9))return no('water');const d=(p,m)=>p&&(p.x-x)**2+(p.z-z)**2<m*m;
 if(d(CAMP.pos,7)||d(CAMP.garden,4.3)||d(CAMP.block,3.7)||d(OAK,3.7)||d(SHRINE.pos,4.3)||d(BENCH.pos,3.3))return no('camp');
 for(const B of BLD.list){if(Math.abs(B.x-x)>B.R+4||Math.abs(B.z-z)>B.R+4)continue;if(bldInside(B,x,z,2.5))return no('building');const f=bldWorld(B,B.K.doorX||0,B.hd+1.8);if(!B.K.open&&d(f,2.9))return no('door');}
 const gx=x-x/r*3,gz=z-z/r*3;if(bldAt(gx,gz,.3))return no('gate');
 try{const t=mem.town;if(t&&t.spots)for(const k in t.spots)if(d(t.spots[k],4.6))return no('town');for(const k in WS.g){const g=WS.g[k];if(g&&g.position&&d(g.position,3.8))return no('town');}for(const q of PLC.L.length?PLC.L:plcMem().map(q=>({x:q[0],z:q[1]})))if(d(q,at?3.7:4.5))return no('hearth');for(const g of graves())if(g&&g.x!=null&&d(g,3))return no('grave');}catch(e){}
 for(const o of homeThings()){if(!o.alive)continue;if(d(o.g.position,Math.min(3.4,o._colR||.5)+1.45))return no('thing');}
 for(const q of SCENCOL)if(q&&d(q,(q.r||.5)+1.45))return no('tree');
 return '';}
function homeSteep(x,z){const y=gY(x,z);let m=0;for(let i=0;i<6;i++){const a=i/6*TAU;m=Math.max(m,Math.abs(gY(x+Math.sin(a)*1.5,z+Math.cos(a)*1.5)-y));}return m>.55;}
/* the nearest place with room, from here outwards */
function homeFind(x0,z0,me,all,max){for(let i=0;i<(max||900);i++){const a=i*2.39996+x0,r=.95*Math.sqrt(i),x=x0+Math.sin(a)*r,z=z0+Math.cos(a)*r;if(!homeClash(x,z,me,all)&&!homeSteep(x,z))return {x:+x.toFixed(2),z:+z.toFixed(2)};}return null;}
{const _hs=homeSpot;homeSpot=function(o){if(o.spec.homePin)void(o.spec.homePin=undefined);try{if(BLD.ready){let x,z;const kin=homeKin(o);if(kin){x=kin.x;z=kin.z;}else{const a=(hashStr((o.spec.name||'')+'home3'+o.id)%6283)/1000,r=vilR()*Rn(.24,.62);x=Math.sin(a)*r;z=Math.cos(a)*r;}const all=new Map(HOMES);for(const q of homeOwners())if(q!==o)all.set(q.id,{owner:q,pos:q.spec.home});const s=homeFind(x,z,o,all);if(s)return s;}}catch(e){softErr('home spot',e);}return _hs(o);};}
/* somebody new to a home of their own likes to live near the ones they come from */
function homeKin(o){try{const n=famParents(o),q=people().find(p=>p!==o&&p.spec.home&&(n.includes(p.spec.name)||(o.spec.fam&&p.spec.fam===o.spec.fam)));return q?q.spec.home:null;}catch(e){return null;}}

/* ---------- who lives with whom ---------- */
const HF={t:0};
function homePlain(o){const hs=o.spec.homeShared;return o.spec.home&&o.spec.homeV===2&&!(typeof hs==='string'&&/^[bo]\d+$/.test(hs));}
function homeJoin(q,o){const s=q.spec,h=o.spec.home,hs=o.spec.homeShared;s.home={x:h.x,z:h.z};s.homeShared=hs&&typeof hs==='string'?hs:o.spec.name;s.homeV=2;q.__hrT=0;if(HOMES.has(q.id))dropHome(q.id);try{if(!MX.dirty)MX.dirty=NOW();}catch(e){}}
function homeLeave(q){const s=q.spec;void(s.home=undefined);s.homeShared=false;s.homeV=0;q.__hrT=0;}
function homeFamilies(){const P=people().filter(o=>!o.spec.visitor&&!o.spec.incarnate),by=new Map();let n=0;for(const o of P)if(!by.has(o.spec.name))by.set(o.spec.name,o);
 for(const o of P){const s=o.spec;if(isBaby(o)||!homePlain(o))continue;const kid=isKid(o)||s.age_stage==='teen';
  // the one whose home it was is gone: whoever is left keeps it
  if(typeof s.homeShared==='string'||s.homeShared===true){const own=P.find(q=>q!==o&&q.spec.name===s.homeShared&&!q.spec.homeShared&&q.spec.home&&Math.hypot(q.spec.home.x-s.home.x,q.spec.home.z-s.home.z)<3);
   if(!own){const far=P.find(q=>q!==o&&q.spec.name===s.homeShared&&!q.spec.homeShared&&(kid||q.spec.partner===s.name||s.partner===q.spec.name));   // the home has been moved: they move along, or wait until there is a new one
    if(far){if(homePlain(far)){s.home={x:far.spec.home.x,z:far.spec.home.z};o.__hrT=0;n++;}continue;}}
   if(!own){if(kid){homeLeave(o);n++;}else{s.homeShared=false;o.__hrT=0;n++;}continue;}
   if(!kid&&own.spec.partner!==s.name&&s.partner!==own.spec.name){homeLeave(o);n++;continue;}              // grown up, or not together any more: a place of their own
   if(own.spec.home.x!==s.home.x||own.spec.home.z!==s.home.z){s.home={x:own.spec.home.x,z:own.spec.home.z};o.__hrT=0;n++;}
   if(!kid&&(s.homeLvl||0)!==(own.spec.homeLvl||0))s.homeLvl=own.spec.homeLvl||0;}}
 // couples share one home, the better of the two
 for(const o of P){const s=o.spec;if(!s.partner||isKid(o)||isBaby(o)||!homePlain(o)||s.homeShared)continue;let q=by.get(s.partner);if(q&&(q===o||q.spec.partner!==s.name))q=P.find(w=>w!==o&&w.spec.name===s.partner&&w.spec.partner===s.name);if(!q||q===o||q.spec.partner!==s.name||isKid(q)||!homePlain(q)||q.spec.homeShared)continue;
  const v=w=>(w.spec.homeLvl||0)*100+(w.spec.homeXp||0),a=v(o)>v(q)||(v(o)===v(q)&&o.id<q.id)?o:q,b=a===o?q:o;homeJoin(b,a);YD.log.push('couple');n++;}
 // children live with their own mother and father when these live here
 for(const o of P){if(!isKid(o)&&o.spec.age_stage!=='teen'||isBaby(o)||!homePlain(o))continue;const names=famParents(o);if(!names.length)continue;const par=names.map((x,i)=>{const y=names[1-i];return (y&&P.find(q=>q.spec.name===x&&q.spec.partner===y&&!isKid(q)))||by.get(x);}).filter(q=>q&&!isKid(q)&&q.spec.home);if(!par.length)continue;
  const p=par.find(q=>!q.spec.homeShared)||par[0],hs=p.spec.homeShared,want=hs?hs:p.spec.name;if(o.spec.homeShared===want)continue;
  if(typeof hs==='string'&&/^b\d+$/.test(hs)){const B=BLD.byId.get(+hs.slice(1));if(!B||!B.K.spots.bed)continue;const b=B.K.spots.bed[2]||B.K.spots.bed[0],w=bldWorld(B,b[0],b[1]);o.spec.home={x:+w.x.toFixed(2),z:+w.z.toFixed(2)};o.spec.homeShared=hs;o.spec.homeV=2;o.__hrT=0;if(HOMES.has(o.id))dropHome(o.id);}
  else homeJoin(o,p);YD.log.push('child');n++;}
 return n;}

/* the smallest ones are where their family is: on the blanket by the door in the daytime, inside at night */
function homeBabies(){const P=people(),B=P.filter(o=>isBaby(o)&&!o.held&&!o.air&&!o.carried&&!o.downT&&!o.__pair&&!o.__ev&&!(typeof o.spec.homeShared==='string'&&/^o\d+$/.test(o.spec.homeShared)));if(!B.length)return;const night=routine().ph==='night',cnt=new Map();
 for(const b of B){const n=famParents(b);let p=P.find(q=>q!==b&&!isBaby(q)&&!isKid(q)&&n.includes(q.spec.name)&&q.spec.home);if(!p&&!n.length&&/^(son|daughter|child)$/i.test(b.spec.relationship||'')){const w=bnMomOf(b)||rtnSpouse();if(!w||!w.spec.home)continue;p=w;}if(!p&&b.spec.fam)p=P.find(q=>!isBaby(q)&&!isKid(q)&&q.spec.fam===b.spec.fam&&q.spec.home);
  if(!p){let bd=30*30;for(const q of P){if(isBaby(q)||isKid(q)||!q.spec.home||q.spec.visitor)continue;const d=(q.spec.home.x-b.g.position.x)**2+(q.spec.home.z-b.g.position.z)**2;if(d<bd){bd=d;p=q;}}}if(!p)continue;
  const rec=homeRec(p),i=cnt.get(rec||p)||0;cnt.set(rec||p,i+1);let w;if(rec){const Y=YD.L.find(y=>y.rec===rec);if(!Y)continue;w=night?ydW(Y,0,i?-.52:.44):ydW(Y,i%2?-.28:.24,1.5+(i>>1)*.5);}else{const h=p.spec.home,B=bldHoused(p)&&BLD.byId.get(+p.spec.homeShared.slice(1));w=B&&B.stage>=5&&B.k==='home'?bldWorld(B,i?.62:.6,i?-.1:-.72):{x:h.x+(i?-.35:.35),z:h.z+.3};}
  const c=b.g.position,far=Math.hypot(c.x-w.x,c.z-w.z);if(far<.35||(homeSeen(c.x,c.z)&&far>.9)||(homeSeen(w.x,w.z)&&far>.9))continue;c.x=w.x;c.z=w.z;c.y=gY(w.x,w.z);b._hx=null;b.target=null;}}

/* ---------- no home inside another: once for the whole village when it opens, then one at a time and out of sight ---------- */
function homeOwners(){return people().filter(o=>homePlain(o)&&!o.spec.homeShared&&!isBaby(o)&&!o.spec.visitor);}
function homeMove(o,s){const old=o.spec.home;for(const q of people())if(q!==o&&q.spec.homeShared===o.spec.name&&q.spec.home&&Math.hypot(q.spec.home.x-old.x,q.spec.home.z-old.z)<3){q.spec.home={x:s.x,z:s.z};q.__hrT=0;}o.spec.home={x:s.x,z:s.z};o.__hrT=0;YD.log.push('moved '+Math.round(Math.hypot(s.x-old.x,s.z-old.z)));}
function homeTidyAll(){const L=homeOwners(),all=new Map(L.map(o=>[o.id,{owner:o,pos:o.spec.home}]));let n=0;
 // the ones in the way of most others move first, and only as far as they need to
 const bad=()=>L.map(o=>{const h=o.spec.home;let c=0;for(const q of L)if(q!==o&&(q.spec.home.x-h.x)**2+(q.spec.home.z-h.z)**2<5.3*5.3)c++;return [o,c||(homeClash(h.x,h.z,o,all)?.5:0)];}).filter(q=>q[1]>0).sort((a,b)=>b[1]-a[1]||b[0].id-a[0].id);
 const B=bad();for(const [o] of B){const h=o.spec.home;if(o.spec.homePin||!homeClash(h.x,h.z,o,all))continue;const s=homeFind(h.x,h.z,o,all);if(!s)continue;homeMove(o,s);all.set(o.id,{owner:o,pos:o.spec.home});n++;}return n;}
/* set down by the player's own hand: there it stays, and everybody who lives in it comes along */
{const _rh=releaseObjHold0;releaseObjHold0=function(){const h=OH.home,o=h&&h.owner,was=o&&o.spec&&o.spec.home?{x:o.spec.home.x,z:o.spec.home.z}:null;const r=_rh.apply(this,arguments);try{if(o&&o.spec&&o.spec.home&&was){o.spec.homePin=NOW();o.__hrT=0;for(const q of people())if(q!==o&&q.spec.homeShared===o.spec.name&&q.spec.home&&Math.hypot(q.spec.home.x-was.x,q.spec.home.z-was.z)<3){q.spec.home={x:o.spec.home.x,z:o.spec.home.z};q.__hrT=0;}YD.t=0;}}catch(e){softErr('home set down',e);}return r;};}
function homeOpen(){if(YD.done)return true;if(!YD.first)YD.first=RT;const wait=RT-YD.first<14;if(wait&&(!BLD.ready||!WORLDOK.ready||WORLDOK.loading))return false;YD.done=true;
 try{const t=performance.now();for(const o of people())npcInit(o);const f=homeFamilies(),m=homeTidyAll();YD.ms=Math.round(performance.now()-t);if(f+m){homesT=0;try{if(!MX.dirty)MX.dirty=NOW();}catch(e){}saveWorldSoon();saveSoon();const c=YD.log.filter(x=>x==='couple').length;if(c>=2&&!mem.homes3)addNews('🏠',c+' couples moved in together, and the homes that stood too close got room around them.');}mem.homes3=1;}catch(e){softErr('homes',e);}return true;}
function homeSeen(x,z){try{const v=_ydV.set(x,gY(x,z)+1,z);if(camera.position.distanceTo(v)>70)return false;v.project(camera);return v.z<1&&Math.abs(v.x)<1.25&&Math.abs(v.y)<1.25;}catch(e){return true;}}
const _ydV=new THREE.Vector3();
function homeTick(){if(RT>(HF.b||0)){HF.b=RT+1;homeBeds();}if(RT<HF.t)return;HF.t=RT+6;if(homeFamilies())homesT=0;homeBabies();YD.own=null;for(const o of homeOwners()){const h=o.spec.home;if(o.spec.homePin||!homeClash(h.x,h.z,o,YD.own||(YD.own=new Map(homeOwners().map(q=>[q.id,{owner:q,pos:q.spec.home}])))))continue;if((o.__hcl=(o.__hcl||0)+1)<3||homeSeen(h.x,h.z))continue;o.__hcl=0;const s=homeFind(h.x,h.z,o,YD.own);if(s&&!homeSeen(s.x,s.z)){homeMove(o,s);homesT=0;saveWorldSoon();}break;}}
{const _uh=updHomes;updHomes=function(dt){if(!homeOpen())return;try{homeTick();}catch(e){softErr('homes tick',e);}const r=_uh.apply(this,arguments);try{if(RT>YD.t){YD.t=RT+.7;ydBuild();}}catch(e){softErr('yards',e);}return r;};}

/* ---------- the way in and out ---------- */
function ydStep(Y,a,to,r){const d=wrapA(to-a),s=clamp(d,-.8,.8);return ydW(Y,Math.sin(a+s)*r,Math.cos(a+s)*r);}
function ydGate(Y,px,pz){const [lx,lz]=ydLoc(Y,px,pz),r=Math.hypot(lx,lz),a=Math.atan2(lx,lz);if(Math.abs(a)<.62&&r>Y.r-.2)return null;   // in front of the gate already
 const g=ydW(Y,0,Y.r+.75);if(Math.abs(a)<1.15&&r>Y.r+.2)return g;return ydStep(Y,a,0,Math.max(Y.r+.75,Math.min(r,Y.r+1.6)));}
function ydWay(px,pz,tx,tz){if(!YD.n)return null;const P=ydAt(px,pz),Q=ydAt(tx,tz);
 if(P){const [lx,lz]=ydLoc(P,px,pz),r=Math.hypot(lx,lz),a=Math.atan2(lx,lz);
  if(Q===P){const [mx,mz]=ydLoc(P,tx,tz),q=Math.hypot(mx,mz),b=Math.atan2(mx,mz);if(r<1.02&&q<1.02)return null;if(r<1.02)return Math.abs(b)<.5?null:ydW(P,0,1.55);if(q<1.02)return Math.abs(a)<.42?null:ydStep(P,a,0,1.6);return Math.abs(wrapA(a-b))<.9?null:ydStep(P,a,b,1.62);}
  if(r<1.02)return ydW(P,0,1.6);if(!P.f)return Math.abs(a)<1.2?null:null;if(Math.abs(a)<.6){const g=ydW(P,clamp(lx,-.9,.9),P.r+.8);return g;}return ydStep(P,a,0,1.62);}
 if(Q){if(!Q.f){const [lx,lz]=ydLoc(Q,px,pz),a=Math.atan2(lx,lz),r=Math.hypot(lx,lz);if(r>9)return ydOver(px,pz,tx,tz,Q);return Math.abs(a)<.42?null:ydStep(Q,a,0,Math.max(1.65,Math.min(r,2.4)));}
  const d=Math.hypot(px-Q.x,pz-Q.z);if(d>7){const g=ydW(Q,0,Q.r+.75);return ydOver(px,pz,g.x,g.z,Q)||g;}const g=ydGate(Q,px,pz);if(g)return g;const [mx,mz]=ydLoc(Q,tx,tz);if(Math.hypot(mx,mz)<1.02){const [lx]=ydLoc(Q,px,pz);return Math.abs(Math.atan2(lx,Math.hypot(px-Q.x,pz-Q.z)))<.3?null:ydW(Q,0,1.75);}return Math.abs(Math.atan2(mx,mz))<.9?null:ydW(Q,0,1.7);}
 return ydOver(px,pz,tx,tz,null);}
/* passing by: round the outside of whatever yard lies on the straight line */
function ydOver(px,pz,tx,tz,skip){const sx=tx-px,sz=tz-pz,L=Math.hypot(sx,sz);if(L<.5)return null;const ux=sx/L,uz=sz/L,far=Math.min(L,8);let H=null,ht=1e9;
 for(let k=0;k<=far+1;k+=4){const s=Math.min(k,far);for(const Y of ydNear(px+ux*s,pz+uz*s)){if(!Y.f||Y===skip)continue;const dx=Y.x-px,dz=Y.z-pz,t=dx*ux+dz*uz;if(t<=0||t>far+1.5||t>=ht)continue;const lat=Math.abs(dx*uz-dz*ux);if(lat<Y.r+.38&&Math.hypot(tx-Y.x,tz-Y.z)>Y.r&&!(t>L)){H=Y;ht=t;}}}
 if(!H)return null;const dx=px-H.x,dz=pz-H.z,r=Math.hypot(dx,dz),R=H.r+.62,a=Math.atan2(dx,dz),b=Math.atan2(tx-H.x,tz-H.z),d=wrapA(b-a),s=(Math.sign(d)||1)*(YD.flip?-1:1);
 if(r>R+.05){const k=Math.acos(clamp(R/r,-1,1));if(Math.abs(d)<k)return null;const w=a+s*Math.max(k,.1);return {x:H.x+Math.sin(w)*(R+.12),z:H.z+Math.cos(w)*(R+.12)};}const w=a+s*.6;return {x:H.x+Math.sin(w)*(R+.15),z:H.z+Math.cos(w)*(R+.15)};}
{const _bw=bldWay;bldWay=function(px,pz,tx,tz,o){const w=_bw(px,pz,tx,tz,o);if(!YD.n)return w;let y=null;try{y=ydWay(px,pz,w?w.x:tx,w?w.z:tz);}catch(e){}if(y&&BLD.list.length&&bldAt(y.x,y.z,.3)&&!bldAt(px,pz,0)&&!bldAt(tx,tz,0)){YD.flip=1;try{y=ydWay(px,pz,w?w.x:tx,w?w.z:tz);}catch(e){}YD.flip=0;if(y&&bldAt(y.x,y.z,.3))y=null;}   // the way round a yard must not lead through a house next to it
 if(!y)return w;const z=BLD.list.length?_bw(px,pz,y.x,y.z,o):null;return z||y;};}
/* a spot in somebody else's yard is moved to outside their fence, unless it is them they come to see; and nobody stands with a shoulder in the wall */
const YD_IN=/^(fam|job|visit|sleep|nap|home|shelter|eathome|birth|birthwait|arrest|crime|crimeflee|feed|help|event|jail|mourn|ownclaim)$/;
function ydAim(o){const t=o.target;if(!t||o.__yt===t)return;o.__yt=t;const Y=ydAt(t.x,t.z);if(!Y)return;const [lx,lz]=ydLoc(Y,t.x,t.z),r=Math.hypot(lx,lz),a=Math.atan2(lx,lz),mine=homeRec(o)===Y.rec,act=(o.life&&o.life.act)||'';
 if(r<1.02&&(mine||act==='crime'))return;let R=r,A=a;if(!mine&&!YD_IN.test(act)&&!(o.life&&o.life.with&&homeRec(o.life.with)===Y.rec)&&Y.f)R=Y.r+.7;else if(r<1.45)R=1.5;if(R===r)return;if(r<.05)A=0;const w=ydW(Y,Math.sin(A)*R,Math.cos(A)*R);t.x=w.x;t.z=w.z;}
{const _nw=npcWalk;npcWalk=function(o,p,d,dist,dt){if(YD.n&&o.target)try{ydAim(o);const Y=ydAt(p.x,p.z);if(Y){const r=Math.hypot(p.x-Y.x,p.z-Y.z);if(r<1.5){o.__vy=Y;o.__vyT=T+1.6;}}const Q=ydAt(o.target.x,o.target.z);if(Q&&Math.hypot(o.target.x-Q.x,o.target.z-Q.z)<1.02&&Math.hypot(p.x-Q.x,p.z-Q.z)<2.4){const [lx,lz]=ydLoc(Q,p.x,p.z);if(Math.abs(Math.atan2(lx,lz))<.55){o.__vy=Q;o.__vyT=T+1.2;}}}catch(e){}return _nw.apply(this,arguments);};}
/* a fence is a fence: whoever is outside stays outside, whoever is inside stays inside, except at the gate */
function ydFence(p,k,rad){const m=Math.min(.3,rad||.25)+.04;
 // first seen here (woke up, dropped in, the fence was built round them): where they are is where they are
 if(k.__yv!==YD.v||!(T-k.__yT<.6)||(p.x-k.__yx)**2+(p.z-k.__yz)**2>1.2){k.__yv=YD.v;k.__yi=null;for(const Y of ydNear(p.x,p.z))if(Y.f&&(p.x-Y.x)**2+(p.z-Y.z)**2<Y.r*Y.r){k.__yi=Y;break;}}
 let mine=k.__yi;for(const Y of ydNear(p.x,p.z)){if(!Y.f)continue;const dx=p.x-Y.x,dz=p.z-Y.z,r=Math.hypot(dx,dz);if(r>Y.r+m||r<1e-3)continue;const [lx,lz]=ydLoc(Y,p.x,p.z),gate=Math.abs(Math.atan2(lx,lz))<YD.gp;
  if(mine===Y){if(gate){if(r>Y.r)k.__yi=mine=null;}else if(r>Y.r-m){const s=(Y.r-m)/r;p.x=Y.x+dx*s;p.z=Y.z+dz*s;}}
  else if(gate){if(r<Y.r)k.__yi=mine=Y;}else{const s=(Y.r+m)/r;p.x=Y.x+dx*s;p.z=Y.z+dz*s;}}
 if(mine&&(p.x-mine.x)**2+(p.z-mine.z)**2>9)k.__yi=null;k.__yT=T;k.__yx=p.x;k.__yz=p.z;}
/* and a wall is a wall: whatever pushed or carried them on, nobody comes out on the other side of one */
function wallGuard(p,k){const a=bldNear(p.x,p.z),ox=k.__gx,oz=k.__gz;if(a&&T-k.__gT<.6&&(p.x-ox)**2+(p.z-oz)**2<1.6)for(const B of a){if(bldBare(B)||B.K.open)continue;const m=1.4;if(Math.abs(B.x-p.x)>B.R+m||Math.abs(B.z-p.z)>B.R+m)continue;const [ax,az]=bldLocal(B,ox,oz),[bx,bz]=bldLocal(B,p.x,p.z);
  for(const w of bldWalls(B)){const wx=w[2]-w[0],wz=w[3]-w[1],d1=wx*(az-w[1])-wz*(ax-w[0]),d2=wx*(bz-w[1])-wz*(bx-w[0]);if(d1*d2>=0)continue;const ex=bx-ax,ez=bz-az,e1=ex*(w[1]-az)-ez*(w[0]-ax),e2=ex*(w[3]-az)-ez*(w[2]-ax);if(e1*e2>=0)continue;
   const L=Math.hypot(wx,wz)||1,t=((bx-ax)*wx+(bz-az)*wz)/L,q=bldWorld(B,ax+wx/L*t,az+wz/L*t);p.x=q.x;p.z=q.z;YD.wg=(YD.wg||0)+1;break;}}   // along the wall, not through it
 k.__gT=T;k.__gx=p.x;k.__gz=p.z;}
const YDJ={};
/* animals too: hens slip under the rail, anything bigger uses the gate */
function ydBeast(p,o,rad){if(o.hostile||!o.__bs||o.__bs.r<.2)return;ydFence(p,o,rad);const t=o.target;if(!t||o.__via||T<(o.__ygT||0))return;o.__ygT=T+.5;const I=o.__yi,Q=ydAt(t.x,t.z),Y=I&&I!==Q?I:Q&&Q.f&&Q!==I?Q:null;if(!Y)return;
 const out=ydW(Y,0,Y.r+.85),inn=ydW(Y,0,Y.r-.55),a=I===Y?inn:out,b=I===Y?out:inn;o.__via={x:a.x,z:a.z,t:T+9,nx:{x:b.x,z:b.z,t:T+14}};}
{const _po=pushOut;pushOut=function(p,rad,skip,tx,tz){if(skip&&skip.person&&skip.__vyT>T&&skip.__vy){tx=skip.__vy.x;tz=skip.__vy.z;}_po(p,rad,skip,tx,tz);if(BLD.list.length&&(!skip||skip.person)&&(skip||p===KS.pos))try{wallGuard(p,skip||YDJ);}catch(e){}if(!YD.n)return;try{if(skip){if(skip.person&&!skip.hostile)ydFence(p,skip,rad);else if(!skip.person)ydBeast(p,skip,rad);}else if(p===KS.pos)ydFence(p,YDJ,rad);}catch(e){}};}
/* ---------- when the simple ways round do not work: a real look at the ground ahead ----------
   Twelve metres round about in small squares: things, walls, fences and water are closed, doors and gates are open. Only for somebody who is stuck, one at a time. */
const PTH={wq:new Map(),wf:-1,win:null,c:.4,h:30,n:61,st:null,g:null,f:null,t:0,jt:0,cnt:0,none:0,ms:0,an:[]};
function pthShut(x,z,m,S,G,self){if((Math.hypot(x,z)>WR-.5&&!bchIn(x,z,.2))||plcWet(x,z,.15)||solShut(x,z,self&&!self.person?m-.06:PTH.lax&&(x-S.x)**2+(z-S.z)**2<.5?.15:m-.03,S.x,S.z,G.x,G.z))return true;   // (a gap a body does not fit through is no way: they wedged themselves in between two things and marched on the spot. Only when there is no other way is less room enough, right where they stand)
 const L=colNear(solidObstacles(),x,z);for(let i=0;i<L.length;i++)if(pthRound(L[i],x,z,m,S,G,self))return true;
 const a=bldNear(x,z);if(a)for(let i=0;i<a.length;i++)if(pthHouse(a[i],x,z,S,G))return true;
 for(const B of STG.bld)if(pthStage(B,x,z))return true;
 const Q=ydNear(x,z);for(let i=0;i<Q.length;i++)if(pthYard(Q[i],x,z))return true;return false;}
// (each of the four questions by itself: something round, a house with its walls, the stage, a fence)
function pthOff(x,z,w){const ax=x-w[0],az=z-w[1],ex=w[2]-w[0],ez=w[3]-w[1];let t=(ax*ex+az*ez)/(ex*ex+ez*ez);t=t<0?0:t>1?1:t;const dx=ax-ex*t,dz=az-ez*t;return dx*dx+dz*dz;}
function pthRound(c,x,z,m,S,G,self){if(c.f||c.o&&c.o===self)return false;const dx=c.x-x,dz=c.z-z,k=c.r+m;if(dx*dx+dz*dz>=k*k)return false;const gx=c.x-G.x,gz=c.z-G.z;if(gx*gx+gz*gz<k*k)return false;const sx=c.x-S.x,sz=c.z-S.z,q=c.r-.05;return sx*sx+sz*sz>=q*q;}
function pthHouse(B,x,z,S,G){const dx=x-B.x,dz=z-B.z,lx=dx*B.cos-dz*B.sin,lz=dx*B.sin+dz*B.cos,ax=Math.abs(lx),az=Math.abs(lz);if(ax>B.hw+.4||az>B.hd+.4||bldBare(B)||B.K.open)return false;if(ax<B.hw&&az<B.hd&&!bldInside(B,S.x,S.z,0)&&!bldInside(B,G.x,G.z,0))return true;const W=bldWalls(B);for(let i=0;i<W.length;i++)if(pthOff(lx,lz,W[i])<.085)return true;return false;}
function pthStage(B,x,z){return Math.abs(x-B.x)<=6&&Math.abs(z-B.z)<=6&&!!stgIsStage(B)&&pthOff(x,z,stgBack(B))<.105;}
function pthYard(Y,x,z){if(!Y.f||Math.abs(Math.hypot(x-Y.x,z-Y.z)-Y.r)>=.29)return false;const q=ydLoc(Y,x,z);return Math.abs(Math.atan2(q[0],q[1]))>YD.gp-.06;}
/* somebody standing there: the straight line does not go through them (the way round costs a little, and is taken) */
function pthMan(x,z,S,G,o){const gx=x-G.x,gz=z-G.z,sx=x-S.x,sz=z-S.z;if(gx*gx+gz*gz<.5||sx*sx+sz*sz<.3)return false;const A=PTH.an;for(let i=0;i<A.length;i++){const q=A[i],dx=q.x-x,dz=q.z-z;if(dx*dx+dz*dz<q.k)return true;}const N=nearPeople(x,z);for(let i=0;i<N.length;i++)if(pthStood(N[i],x,z,o))return true;return false;}
function pthStood(q,x,z,o){if(q===o||q.moving||!q.alive||q.g.visible===false)return false;const p=q.g.position,dx=p.x-x,dz=p.z-z;return dx*dx+dz*dz<.2&&!pthFloors(o,q);}
function pthFloors(o,q){return !!o&&floorsApart(o,q);}   // on different floors of a tower
function pthBusy(x,z,o){for(const q of nearPeople(x,z))if(q!==o&&!q.moving&&q.alive&&q.g.visible!==false&&(q.g.position.x-x)**2+(q.g.position.z-z)**2<.3&&!pthFloors(o,q))return true;for(const q of critList()){if(q.moving)continue;const a=q.g.position,b=bdySize(q),k=Math.min(1.2,b.r+b.h*.6)+.3;if((a.x-x)**2+(a.z-z)**2<k*k)return true;}return false;}
function gridPath(o,sx,sz,tx,tz,rad){const t0=performance.now(),C=PTH.c,H=PTH.h,N=PTH.n,NN=N*N,m=Math.max(.24,Math.min(.8,rad||.24))+.03;if(!PTH.st){PTH.st=new Uint8Array(NN);PTH.g=new Float32Array(NN);PTH.f=new Float32Array(NN);PTH.p=new Int16Array(NN);PTH.q=[];}
 const lm=o&&!o.person?m-.08:PTH.lax?.12:.2;const st=PTH.st,g=PTH.g,f=PTH.f,P=PTH.p,Q=PTH.q,S={x:sx,z:sz},G={x:tx,z:tz};st.fill(0);Q.length=0;const X=i=>sx+(i%N-H)*C,Z=i=>sz+((i/N|0)-H)*C,gi=Math.round((tx-sx)/C),gj=Math.round((tz-sz)/C),inW=Math.abs(gi)<H&&Math.abs(gj)<H,goal=inW?(gj+H)*N+gi+H:-1,s0=H*N+H;
 const AN=PTH.an;AN.length=0;for(const q of critList()){if(q===o||q.moving||q.hostile)continue;const a=q.g.position;if(Math.abs(a.x-sx)>14||Math.abs(a.z-sz)>14)continue;const b=bdySize(q),k=Math.min(1.2,b.r+b.h*.6)+.2;AN.push({x:a.x,z:a.z,k:k*k});}   // animals that stand about are gone round too
 const hh=i=>Math.hypot(X(i)-tx,Z(i)-tz);g[s0]=0;f[s0]=hh(s0);P[s0]=-1;st[s0]=1;Q.push(s0);
 const up=i=>{let k=Q.length-1;while(k>0){const q=(k-1)>>1;if(f[Q[q]]<=f[Q[k]])break;const t=Q[q];Q[q]=Q[k];Q[k]=t;k=q;}},pop=()=>{const r=Q[0],l=Q.pop();if(Q.length){Q[0]=l;let k=0;for(;;){let a=2*k+1;if(a>=Q.length)break;if(a+1<Q.length&&f[Q[a+1]]<f[Q[a]])a++;if(f[Q[a]]>=f[Q[k]])break;const t=Q[a];Q[a]=Q[k];Q[k]=t;k=a;}}return r;};
 let end=-1,best=s0,bh=1e9,n=0;while(Q.length&&n<2600){const i=pop();if(st[i]===2)continue;st[i]=2;n++;const a=i%N,b=i/N|0,h=hh(i);if(h<bh){bh=h;best=i;}if(i===goal||(!inW&&(a===0||b===0||a===N-1||b===N-1))||(inW&&h<.35)){end=i;break;}
  for(let k=0;k<8;k++){const da=k<3?-1:k<5?0:1,db=k<3?k-1:k<5?(k===3?-1:1):k-6,u=a+da,v=b+db;if(u<0||v<0||u>=N||v>=N)continue;const j=v*N+u;if(st[j]>=2)continue;const x=X(j),z=Z(j);if(st[j]===0&&j!==goal&&pthShut(x,z,m,S,G,o)){st[j]=3;continue;}
   if(solShut(x-da*C/2,z-db*C/2,lm,sx,sz,tx,tz))continue;   // (and what is in between two squares: a pinch, the corner of a desk)
   let w=(da&&db?1.414:1)*C;for(const q of nearPeople(x,z))if(q!==o&&!q.moving&&q.alive&&(q.g.position.x-x)**2+(q.g.position.z-z)**2<.3&&!pthFloors(o,q))w+=2.2;for(const q of AN)if((q.x-x)**2+(q.z-z)**2<q.k)w+=2.2;const ng=g[i]+w;if(st[j]===1&&ng>=g[j]-1e-4)continue;g[j]=ng;f[j]=ng+hh(j);P[j]=i;st[j]=1;Q.push(j);up();}}
 if(end<0){PTH.none++;if(bh>Math.hypot(tx-sx,tz-sz)-1.2){PTH.ms=performance.now()-t0;return null;}end=best;}   // no way all the way there: as near as it goes, when that is nearer
 const R=[];for(let i=end;i>=0&&i!==s0;i=P[i])R.push({x:X(i),z:Z(i)});R.reverse();if(end===goal)R[R.length-1]={x:tx,z:tz};
 // straight stretches where nothing is in between
 const clear=(a,b)=>{const l=Math.hypot(b.x-a.x,b.z-a.z),k=Math.ceil(l/.22);for(let i=1;i<k;i++){const x=a.x+(b.x-a.x)*i/k,z=a.z+(b.z-a.z)*i/k;if(pthShut(x,z,m-(o&&!o.person?.04:.015),S,G,o)||pthMan(x,z,S,G,o))return false;}return true;};
 const L=[];let at=S,i=0;while(i<R.length){let j=Math.min(R.length-1,i+14);while(j>i&&!clear(at,R[j]))j--;L.push(R[j]);at=R[j];i=j+1;}PTH.cnt++;PTH.ms=performance.now()-t0;return L;}
/* a way for whoever is stuck; false when there is none or somebody else is being helped just now */
function pthNear(o){if(o._crw)return false;const p=o.g.position,c=controls.target;return (p.x-c.x)**2+(p.z-c.z)**2<1300;}
/* one at a time, and in a village of hundreds many want to know at once. Whoever can be seen comes first, and of those the one who has waited longest; the others get what is left.
   (It was whoever happened to come first in the list: one in ten stood treading on the spot for seconds, some for most of a minute) */
function pthTurn(o,near){const Q=PTH.wq;let q=Q.get(o.id);if(!q)Q.set(o.id,q={t:RT,l:0,n:near});q.l=RT;q.n=near;if(RT<PTH.t)return false;
 if(PTH.wf!==RT){PTH.wf=RT;let b=null,bi=null;for(const [id,e] of Q){if(RT-e.l>1){Q.delete(id);continue;}if(RT-e.l>.05)continue;if(!b||(e.n&&!b.n)||(e.n===b.n&&e.t<b.t)){b=e;bi=id;}}PTH.win=bi;}
 if(PTH.win!=null&&PTH.win!==o.id&&RT-PTH.t<.06&&!(near&&!(Q.get(PTH.win)||{}).n))return false;   // (whoever's turn it is but does not come: the next one)
 Q.delete(o.id);PTH.wf=-1;PTH.t=RT+(near?.045:.1);return true;}
function pthFor(o,tx,tz){if(!pthTurn(o,pthNear(o)))return 0;const p=o.g.position,rd=o.person?.24:(o.radius||.3)*.7;let L=gridPath(o,p.x,p.z,tx,tz,rd);if((!L||!L.length)&&o.person){PTH.lax=1;try{L=gridPath(o,p.x,p.z,tx,tz,rd);}finally{PTH.lax=0;}}if(!L||!L.length)return -1;if(o.person){o.__path={L,i:0,x:tx,z:tz,t:T+6+L.length*4,b:T};if(o.__nav)o.__nav.wp=null;}else{let v=null;for(let i=L.length-1;i>=0;i--)v={x:L[i].x,z:L[i].z,t:T+30,nx:v};o.__via=v;}return 1;}
{const _nw=npcWalk;npcWalk=function(o,p,d,dist,dt){const P=o.__path;if(P&&o.__wait>T&&P.bt!=null)P.bt+=dt;if(P&&!(o.__wait>T)){const t=o.target;if(!t||(t.x-P.x)**2+(t.z-P.z)**2>.6||T>P.t||o.held||o.air)o.__path=null;else{while(P.i<P.L.length&&(P.L[P.i].x-p.x)**2+(P.L[P.i].z-p.z)**2<.1)P.i++;if(P.i>=P.L.length)o.__path=null;else{let w=P.L[P.i],l=Math.hypot(w.x-p.x,w.z-p.z)||1;
   // the next step of the way is not getting nearer: somebody stands on it (then on to the one after), or the way has closed (then a new way, a few times, and after that not at all)
   if(P.wi!==P.i){P.wi=P.i;P.bd=l;P.bt=T;}else if(l<P.bd-.1){P.bd=l;P.bt=T;}else if(T-P.bt>1.8){if(P.i<P.L.length-1&&l<1.3&&pthBusy(w.x,w.z,o)){P.i++;P.wi=P.i;w=P.L[P.i];l=Math.hypot(w.x-p.x,w.z-p.z)||1;P.bd=l;P.bt=T;}
    else{o.__path=null;o.__rp=(T-(o.__rpT||-99)<25?(o.__rp||0):0)+1;o.__rpT=T;if(o.__rp>3){o.__rp=0;wlkGive(o,p,t,dist<2.2);return 0;}const W=o.__wd;if(W){W.want=1;W.stop=0;}return _nw.apply(this,arguments);}}
   const iw=indVia(o,p,w);if(iw){w=iw;l=Math.hypot(w.x-p.x,w.z-p.z)||1;P.bt=T;P.bd=1e9;}   // (indoors: round the furniture on the way there)
   d.x=(w.x-p.x)/l;d.z=(w.z-p.z)/l;o._bt=T;const Y=ydAt(p.x,p.z);if(Y&&Math.hypot(p.x-Y.x,p.z-Y.z)<1.5&&homeRec(o)===Y.rec){o.__vy=Y;o.__vyT=T+1;}return npcWalk0(o,p,d,Math.max(l,Math.min(dist,1.2)),dt);}}}return _nw.apply(this,arguments);};}
/* ---------- nobody runs on the spot ----------
   The way round houses and the way round fenced yards are two rules, and at some corners each sent people back to where the other had just sent them from: legs running, turning left and right,
   getting nowhere, for as long as it took. The checks for being stuck never noticed, because at every moment they were moving. Now each walk is measured over a good second: how far the legs went
   against how far the person got. Whoever is not getting anywhere stands still, looks, and takes a real path; where there is none, they give it up instead of marching on. */
const WLK={path:0,none:0,gave:0,put:0,wait:0,ms:0,n:0};
function wlkGive(o,p,t,near){WLK.gave++;o.__path=null;o.__wd=null;o._v=0;const l=o.life,busy=o.__pair||o.__story||o.__ev||o.talking;
 if(!near&&!homeSeen(p.x,p.z)&&!homeSeen(t.x,t.z)&&!bldAt(t.x,t.z,.25)&&!plcWet(t.x,t.z,.2)){p.x=t.x;p.z=t.z;o.__px=null;o.__yv=null;o.__gT=-9;WLK.put++;near=true;}      // nobody is looking: they have found their way
 o.target=null;o.moving=false;o._tg=null;if(near||busy||!l)return;if(l.stage==='go'){l.stage='idle';l.act=null;l.wait=T+Rn(3,8);}}
{const _nw=npcWalk;npcWalk=function(o,p,d,dist,dt){const t=o.target,v=_nw.apply(this,arguments);if(!t||o.target!==t||o.held||o.air||o.__sea||o.hostile){o.__wd=null;return v;}
 let W=o.__wd;const Z=o.__wz&&(o.__wz.x-t.x)**2+(o.__wz.z-t.z)**2<1.5&&T<o.__wz.t?o.__wz:null;                                                                        // a place that took a real path a moment ago
 if(!W||T-W.l>.6)W=o.__wd={tx:t.x,tz:t.z,x:p.x,z:p.z,t:T,l:T,w:0,want:Z&&dist>1.4?1:0,none:0,bad:0,ch:0,T0:T,X0:p.x,Z0:p.z,w0:0};
 else if((W.tx-t.x)**2+(W.tz-t.z)**2>1.5){W.tx=t.x;W.tz=t.z;W.ch++;W.none=0;}                                                                                                // (where they are going moves too: somebody they follow, or a mind that changes every moment)
 W.l=T;if(o.__wait>T&&!W.want){W.x=p.x;W.z=p.z;W.t=T;W.w=0;return v;}W.w+=v*dt;W.w0+=v*dt;
 if(W.want){const t0=performance.now(),r=pthFor(o,t.x,t.z);if(r){WLK.ms+=performance.now()-t0;WLK.n++;W.want=0;W.x=p.x;W.z=p.z;W.t=T;W.w=0;if(r>0){WLK.path++;o.__wz={x:t.x,z:t.z,t:T+30};}else{WLK.none++;if(++W.none>1||dist<2.2)wlkGive(o,p,t,dist<2.2);else W.t=T+.8;}}
  else if(W.stop){WLK.wait++;o.__wait=T+.12;o._v=0;return 0;}return v;}
 if(Z&&!o.__path&&dist>1.6&&T-W.t>.3){W.want=1;W.stop=0;return v;}                                                                                                     // the next stretch of a long way
 if(o.__flip===T&&!o.__path&&dist>1.3){W.want=1;W.stop=1;return v;}
 if(T-W.T0>3.4){const far=Math.hypot(p.x-W.X0,p.z-W.Z0);if(W.w0>3&&far<W.w0*.25&&!o.__path&&dist>1.3&&!W.want){W.want=1;W.stop=1;}W.T0=T;W.X0=p.x;W.Z0=p.z;W.w0=0;if(W.want)return v;}
 if(T-W.t<.95)return v;const net=Math.hypot(p.x-W.x,p.z-W.z);
 if(W.w>.6&&net<W.w*.42){W.bad++;if(W.ch>2){W.ch=0;W.x=p.x;W.z=p.z;W.t=T+1;W.w=0;o.__wait=T+Rn(.8,1.8);o._v=0;WLK.hold=(WLK.hold||0)+1;return 0;}if(dist<1.3||W.bad>4){wlkGive(o,p,t,dist<2.2);return 0;}o.__path=null;if(o.__nav)o.__nav.wp=null;W.want=1;W.stop=1;}else if(W.bad&&net>W.w*.8)W.bad-=.25;
 W.ch=0;W.x=p.x;W.z=p.z;W.t=T;W.w=0;return v;};}
setTimeout(()=>{try{Object.assign(window.__JOB,{WLK,PTH});}catch(e){}},0);
/* and the same for Job, before he gives up */
{const _bj=bldJobWay;bldJobWay=function(){const c=KS.cur;if(c&&c.t==='walk'&&KS.mode==='normal'&&!KS.riding&&typeof c.x==='number'){let P=c.__path;if(P&&(c.__wx!==c.x||c.__wz!==c.z))P=c.__path=null;
   if(!P&&c.bestT!=null&&c.el-c.bestT>.9&&!c.__pt&&RT>=PTH.jt){c.__pt=(c.__pt||0)+1;const gx=c.__ox!=null?c.__ox:c.x,gz=c.__oz!=null?c.__oz:c.z,L=gridPath(null,KS.pos.x,KS.pos.z,gx,gz,.26);PTH.t=RT+.1;PTH.jt=RT+.3;if(L&&L.length){P=c.__path={L,i:0};c.__ox=gx;c.__oz=gz;c.bestD=null;}}
   if(P){while(P.i<P.L.length-1&&(P.L[P.i].x-KS.pos.x)**2+(P.L[P.i].z-KS.pos.z)**2<.12)P.i++;const w=P.L[P.i],last=P.i===P.L.length-1;if(last&&Math.hypot(w.x-KS.pos.x,w.z-KS.pos.z)<Math.max(.35,c.stop||0)){c.__path=null;c.x=c.__ox;c.z=c.__oz;c.__wx=c.x;c.__wz=c.z;c.__pt=0;}else{c.x=w.x;c.z=w.z;c.__wx=c.x;c.__wz=c.z;}return;}}
  return _bj.apply(this,arguments);};}

/* free spots are looked for outside other people's yards */
{const _ps=plcSpot;plcSpot=function(o){YD.ask=o;try{return _ps.apply(this,arguments);}finally{YD.ask=null;}};}
{const _so=plcSolid;plcSolid=function(x,z,r){if(_so(x,z,r))return true;const Y=ydAt(x,z);if(!Y||!Y.f)return false;const o=YD.ask;if(o&&homeRec(o)===Y.rec)return Math.hypot(x-Y.x,z-Y.z)<1.45;return true;};}

/* ---------- three cells, more than three prisoners: each has their own corner ---------- */
{const _ls=lwSpot;lwSpot=function(o){const s=_ls(o);try{const B=lwJail();if(!B||s.k!=='cell')return s;const P=lwPrisoners(),n=B.K.spots.cell.length,j=Math.floor(Math.max(0,P.indexOf(o))/n);s.j=j;if(!j)return s;const q=[[.62,-.1],[-.62,-.1],[.35,.62],[-.35,.62]][(j-1)%4],a=bldLocal(B,s.x,s.z),w=bldWorld(B,a[0]+q[0],a[1]+q[1]);s.x=w.x;s.z=w.z;}catch(e){}return s;};}
{const _lh=lwHold;lwHold=function(o){const r=_lh.apply(this,arguments);try{const l=o.life;if(l&&l.act==='jail'&&l.stage==='do'&&o.lifeAnim===va(o,'lie')&&(lwSpot(o).j||0)>0)o.lifeAnim=va(o,'crouch')||'idle';}catch(e){}return r;};}
setTimeout(()=>{try{Object.assign(window.__JOB,{YD,HF,PTH,gridPath,ydWay,ydAt,homeClash,homeRec,homeFolk,homeFamilies,homeTidyAll});}catch(e){}},0);
