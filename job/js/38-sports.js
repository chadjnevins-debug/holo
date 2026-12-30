/* ================= SPORT: a stadium, a league of teams, and the people who go =================
   Once the village is big enough it builds a stadium: a pitch with stands on three sides, a gate, a scoreboard and four lamps.
   The day it is finished the village founds its teams. They play each other through a season, a few matches a day at set hours
   (and whenever you ask for one on the stadium's card); the two best meet in a final, and then it all begins again.
   The players are the village's athletes, and where there are not enough of those, whoever is fit and willing.
   Who supports whom goes by household, so nothing of it needs saving. People walk round the pitch to their seats, not over it.
   Saved: mem.sp (teams, squads by name, the table, the fixtures, the champions). On a person: nothing. ================= */
const SPT={t:0,t0:0,B:null,S:false,gt:new Set(),st:[],M:null,call:null,pick:null,in:new Set(),nm:new Map(),sqOf:new Map(),hhOf:new Map(),dT:0,hT:0,rI:0,sc:1,fan:new Map(),seats:null,slotK:'',leave:0,wave:null,wT:0,log:[],bT:0,aw:0};
const SP_W=18,SP_D=12,SP_L=5.6,SP_WD=3,SP_ZC=.55,SP_SQ=4;         // the ground; half the pitch each way; where its middle lies; players a side
const SP_RX=6.9,SP_ZB=-3.2,SP_ZF=4.9;                              // the walk round the pitch: its two ends, its back and its front
const SP_ST=2.35,SP_ZT=4.25;                                       // how deep the back stand is, wall and all; where the stands at the ends stop
const SP_NAMES=[['Pond Herons','HER','#3f7fb5','#e9eef2'],['Campfire Comets','COM','#d8582c','#ffd24a'],['Hilltop Goats','GOA','#5f8f3a','#f1ead8'],['Thunder Lizards','LIZ','#2f8a6a','#f0e070'],['Flying Saucers','SAU','#8a6fd0','#c8f0e0'],
 ['Old Oaks','OAK','#8a5a2c','#e8d49a'],['Moon Rabbits','RAB','#e6e2ee','#5a5f8a'],['Orchard Bees','BEE','#e8b82c','#2a2418'],['Iron Kettles','KET','#59606a','#d8962c'],['Harbour Gulls','GUL','#e9eef2','#2f5fa8']];
/* kick-off hours: working days, and Saturday and Sunday */
const SP_SLOT=[[12.5,18,20],[11,14,16.5,19,21]];   // (none so late that a village asleep gets up for it)
const SP_STAFF=/^(coach|referee|groundsman)$/;
function spMem(){const m=mem.sp=mem.sp&&typeof mem.sp==='object'?mem.sp:{};if(!Array.isArray(m.tm))m.tm=[];if(!Array.isArray(m.fx))m.fx=[];if(!Array.isArray(m.ch))m.ch=[];if(!Array.isArray(m.res))m.res=[];if(!(m.se>0))m.se=1;if(!(m.nx>=0))m.nx=0;return m;}
const spTeam=id=>spMem().tm.find(t=>t.id===id)||null;
const spNm=o=>(o&&o.spec&&o.spec.name)||'Someone';
const spHr=x=>{const a=((x%24)+24)%24,h=Math.floor(a),mi=Math.round((a-h)*60);return (h%12||12)+(mi?':'+('0'+mi).slice(-2):'')+(h<12?' in the morning':h<18?' in the afternoon':h<21.5?' in the evening':' at night');};
function spLog(){SPT.log.push([Math.round(T)].concat([].slice.call(arguments)));if(SPT.log.length>60)SPT.log.shift();}

/* ---------- the stadium ---------- */
/* every seat: where it is, which way it looks, how soon it is taken, and the way to it (the foot of its aisle on the walk, then the row at the aisle).
   A row fills from the middle of its block outward, so whoever comes later never has to squeeze past the knees of whoever came first */
function spSeats(){if(SPT.seats)return SPT.seats;const hw=SP_W/2,hd=SP_D/2,H=[],A=[];
 const row=(n,ais,at)=>{for(let i=0;i<n;i++){if(ais.includes(i))continue;let da=99,a0=ais[0];for(const a of ais){const d=Math.abs(i-a);if(d<da){da=d;a0=a;}}let lo=-1,hi=n;for(const a of ais){if(a<i&&a>lo)lo=a;if(a>i&&a<hi)hi=a;}at(i,a0,(hi-lo)/2-da,(lo<0||hi>=n)?1:0);}};
 for(let t=0;t<3;t++){const z=-hd+.55+(2-t)*.7,x0=-8.37;row(28,[3,10,17,24],(i,a,off,edge)=>{const x=x0+i*.62,ax=x0+a*.62;(x<0?H:A).push({x,z,fx:x,fz:z+3,p:off+t*.4+edge*1.6+Math.abs(x)*.03,wx:ax,wz:SP_ZB,ax,az:z+.14});});}
 for(const sd of [-1,1])for(let t=0;t<2;t++){const x=sd*(hw-.55-(1-t)*.7),z0=-3.3;row(12,[5],(i,a,off,edge)=>{const z=z0+i*.62,az=z0+a*.62;(sd<0?H:A).push({x,z,fx:x-sd*3,fz:z,end:1,p:off+t*.4+edge*1.2+1.1,wx:sd*SP_RX,wz:az,ax:x-sd*.14,az});});}
 return SPT.seats={H,A};}
const SP_TRIM='#8a2f3a',SP_CON='#b9b4a8',SP_CON2='#a8a297',SP_WALL='#cfc7b6',SP_SEAT=['#2f5f8a','#b5533c'];
BK.stadium={n:'Stadium',i:'🏟️',w:SP_W,d:SP_D,h:2.7,need:92,hill:1,col:SP_TRIM,floor:'#9c937e',doorX:0,doorW:3.2,doorH:2.6,about:'A pitch with stands on three sides, a scoreboard and four tall lamps. The village\'s teams play their league here, and half the village comes to shout.',
 stg:['','the ground is levelled.','the terraces are going up.','the walls are going up.','they are putting the roof on the stand.'],
 make(k,B){const hw=B.hw,hd=B.hd,I={s:5,c:'in'},LN='#f2efe8',zc=SP_ZC,L=SP_L,Wd=SP_WD;
  // the grass, mown in stripes, and the lines
  for(let i=0;i<6;i++)k.box(L/3,.05,Wd*2,-L+(i+.5)*L/3,0,zc,i%2?'#3f7a34':'#4b8a3d',{s:1.67,c:'in',flat:1});
  const ln=(w,d,x,z,ry)=>k.box(w,.04,d,x,.05,z,LN,{s:4.67,c:'in',flat:1,ry});
  ln(L*2,.09,0,zc-Wd);ln(L*2,.09,0,zc+Wd);ln(.09,Wd*2,-L,zc);ln(.09,Wd*2,L,zc);ln(.09,Wd*2,0,zc);for(let i=0;i<14;i++){const a=i/14*TAU;ln(.4,.08,Math.sin(a)*1,zc+Math.cos(a)*1,a);}
  for(const s of [-1,1]){ln(.09,3.6,s*(L-1.5),zc);ln(1.5,.09,s*(L-.75),zc-1.8);ln(1.5,.09,s*(L-.75),zc+1.8);
   // the goals
   for(const e of [-1.2,1.2])k.cyl(.05,.05,1.6,s*L,0,zc+e,BC.white,{s:4.67,c:'in',seg:6});k.box(.09,.09,2.5,s*L,1.56,zc,BC.white,{s:4.67,c:'in'});
   for(const e of [-1.2,1.2])k.box(.5,.035,.035,s*(L+.25),1.58,zc+e,BC.white,I);for(let i=0;i<5;i++)k.box(.025,1.6,.025,s*(L+.5),0,zc-1.2+i*.6,'#dcdcd4',I);k.box(.03,.03,2.5,s*(L+.5),1.58,zc,'#dcdcd4',I);
   for(const e of [-1,1]){k.cyl(.025,.03,1.1,s*L,0,zc+e*Wd,BC.white,{s:5,c:'in',seg:5});k.box(.24,.16,.02,s*L+.13,.92,zc+e*Wd,'#e8962c',{s:5,c:'in',flat:1});}}
  // the terraces: three steps at the back, two at each end
  for(let t=0;t<3;t++)k.box(SP_W-.5,.35*(3-t),.7,0,0,-hd+.6+t*.7,t%2?SP_CON2:SP_CON,{s:2+t*.33,c:'in'});
  for(const s of [-1,1])for(let t=0;t<2;t++)k.box(.7,.35*(2-t),SP_ZT+hd-SP_ST,s*(hw-.6-t*.7),0,(SP_ZT-hd+SP_ST)/2,t%2?SP_CON2:SP_CON,{s:2.33+t*.33,c:'in'});
  // benches, block by block, with the aisles left open
  const Q=spSeats(),run=(S0,col,along)=>{const G=new Map();for(const q of S0){const v=along?q.z:q.x,key=Math.round((along?q.x:q.z)*10);let g=G.get(key);if(!g)G.set(key,g=[]);g.push(v);}
    for(const [key,g] of G){g.sort((a,b)=>a-b);const q=S0.find(q=>Math.round((along?q.x:q.z)*10)===key),y=spTier(q.x,q.z);let a=0;for(let i=1;i<=g.length;i++){if(i<g.length&&g[i]-g[i-1]<.7)continue;const len=g[i-1]-g[a]+.56,mid=(g[i-1]+g[a])/2;
      if(along)k.box(.36,.26,len,q.x+(q.x<0?-.1:.1),y,mid,col,{s:4.67,c:'in'});else k.box(len,.26,.36,mid,y,q.z-.1,col,{s:4.67,c:'in'});a=i;}}};
  run(Q.H.filter(q=>!q.end),SP_SEAT[0],false);run(Q.A.filter(q=>!q.end),SP_SEAT[1],false);run(Q.H.filter(q=>q.end),SP_SEAT[0],true);run(Q.A.filter(q=>q.end),SP_SEAT[1],true);
  // the walls: low in front, higher behind the stands; the gate with its two posts and the beam across
  k.box(SP_W,2.7,.25,0,0,-hd+.125,SP_WALL,{s:3});for(const s of [-1,1]){k.box(.25,2.0,SP_D-.25,s*(hw-.125),0,.125,SP_WALL,{s:3});k.box(hw-1.6,1.25,.25,s*(hw+1.6)/2,0,hd-.125,SP_WALL,{s:3.33});k.box(hw-1.6,.1,.33,s*(hw+1.6)/2,1.25,hd-.125,SP_TRIM,{s:3.67});
   k.box(.55,3.0,.55,s*1.88,0,hd-.2,SP_WALL,{s:3.33});k.box(.7,.14,.7,s*1.88,3.0,hd-.2,SP_TRIM,{s:3.67});k.box(.33,.1,SP_D-.2,s*(hw-.125),2.0,.125,SP_TRIM,{s:3.67});}
  k.box(4.3,.5,.3,0,2.5,hd-.2,SP_TRIM,{s:3.67});k.box(3.2,.3,.06,0,2.6,hd-.02,'#f0d9a0',{s:5,flat:1});k.box(SP_W+.08,.1,.33,0,2.7,-hd+.125,SP_TRIM,{s:3.67});
  for(let i=0;i<5;i++)k.box(.42,.2,.04,-1.2+i*.6,2.65,hd+.02,i%2?'#2f5f8a':'#b5533c',{s:5,flat:1});
  // the roof over the back stand, held from the wall
  for(let i=0;i<5;i++){const x=-8.4+i*4.2;k.cyl(.07,.08,.86,x,2.7,-hd+.125,BC.iron,{s:4,seg:6});k.box(.08,.08,2.5,x,3.3,-hd+1.3,BC.iron,{s:4,rx:-.1});}
  k.box(SP_W-.3,.1,2.8,0,3.4,-hd+1.45,'#7a3038',{s:4.33,rx:-.1});k.box(SP_W-.3,.2,.08,0,3.17,-hd+2.84,'#f0d9a0',{s:4.67,rx:-.1});
  // the frame of the scoreboard, above the roof
  for(const s of [-1,1])k.cyl(.08,.09,1.5,s*1.9,2.7,-hd+.14,BC.iron,{s:4.67,c:'in',seg:6});k.box(4.9,1.6,.16,0,4.0,-hd+.14,'#22262b',{s:4.67,c:'in'});k.box(5.1,.1,.24,0,5.6,-hd+.14,SP_TRIM,{s:5,c:'in'});
  // four lamps on tall masts
  for(const sx of [-1,1])for(const sz of [-1,1]){const x=sx*(hw-.5),z=sz*(hd-.5);k.cyl(.08,.12,6.4,x,0,z,BC.iron,{s:4.33,c:'in',seg:6});k.box(1.0,.56,.16,x-sx*.12,6.2,z-sz*.12,'#3a3d42',{s:4.67,c:'in',ry:Math.atan2(-sx,-sz)});}
  // the two dug-outs by the front touch-line, and the mower in its corner
  for(const s of [-1,1]){k.box(1.9,.3,.34,s*2.75,0,3.93,BC.plank,I);k.box(2.1,1.05,.06,s*2.75,0,4.17,s<0?SP_SEAT[0]:SP_SEAT[1],I);k.box(2.1,.06,.52,s*2.75,1.05,3.94,'#e9eef2',I);}
  k.box(.5,.28,.7,-8.2,.1,5.1,'#b5533c',I);k.cyl(.11,.11,.06,-8.47,0,4.85,BC.iron,{s:5,c:'in',seg:8,rz:Math.PI/2});k.cyl(.11,.11,.06,-7.93,0,4.85,BC.iron,{s:5,c:'in',seg:8,rz:Math.PI/2});k.box(.04,.7,.04,-8.2,.3,5.47,BC.iron,{s:5,c:'in',rx:.5});},
 spots:{work:[[-3.6,.9,-3.6,3],[3.2,-.9,3.2,1],[0,2.4,0,0],[5.0,.55,3.6,.55],[-7.5,5.05,-8.2,5.1]],warmH:[[-1.6,-.9,0,.55],[-2.7,1.9,0,.55],[-3.9,.2,0,.55],[-4.8,-1.3,0,.55],[-3.3,-1.8,0,.55]],warmA:[[1.6,2,0,.55],[2.7,-.8,0,.55],[3.9,1,0,.55],[4.8,2.4,0,.55],[3.3,2.9,0,.55]],
  benchH:[[-1.35,3.9,-1.35,0],[-4.1,3.9,-4.1,0]],benchA:[[1.35,3.9,1.35,0],[4.1,3.9,4.1,0]],ref:[[0,3.9,0,.55],[.6,3.9,.6,.55]],gr:[[-7.5,5.05,0,.55],[-6.9,5.2,0,.55]]}};
{const Q=spSeats();BK.stadium.spots.seatH=Q.H.map(q=>[q.x,q.z,q.fx,q.fz]);BK.stadium.spots.seatA=Q.A.map(q=>[q.x,q.z,q.fx,q.fz]);}
/* how high the terrace stands at a place inside the ground (nought on the grass and the walks) */
function spTier(lx,lz){const hw=SP_W/2,hd=SP_D/2;if(lz<-hd+SP_ST){if(lz<-hd+.25||Math.abs(lx)>hw-.25)return 0;return lz<-hd+.95?1.05:lz<-hd+1.65?.7:.35;}const ex=hw-Math.abs(lx);if(ex<1.65&&ex>.25&&lz<SP_ZT)return ex<.95?.7:.35;return 0;}
{const _ha=heightAt;heightAt=function(x,z){const h=_ha(x,z),L=SPT.st;if(!L.length)return h;for(let i=0;i<L.length;i++){const B=L[i],dx=x-B.x,dz=z-B.z;if(dx*dx+dz*dz>B.R*B.R)continue;const t=spTier(dx*B.cos-dz*B.sin,dx*B.sin+dz*B.cos);if(t){const y=B.y+t;return y>h?y:h;}}return h;};}
/* when the village wants one, whose idea it is, and where it may stand: a stadium is big, so it may sit on a taller base than other buildings */
BK.stadium.want=c=>c.n>=30&&(c.has.field||c.roles.athlete||c.n>=60)?1.3+Math.min(1.6,c.n/80)+(c.roles.athlete?.4:0):0;
if(!BLD_KINDS.includes('stadium'))BLD_KINDS.push('stadium');
Object.assign(BLD_FOUND,{stadium:['athlete','coach','engineer','builder']});
{const _sp=bldSitePlan;bldSitePlan=function(kind){const P=_sp.apply(this,arguments);if(kind==='stadium'){const tn=HOMES.size>0;P.push([3.2,0,0]);if(tn)P.push([3.2,1,0],[4.2,1,0]);else P.push([4.2,0,0]);}return P;};}
function spField(B){const ax={x:B.cos,z:-B.sin},lat={x:ax.z,z:-ax.x};if(B.k!=='stadium')return {c:{x:B.x,z:B.z},ax,lat,len:(B.hw-.45)*2,wid:(B.hd-.4)*2,gw:1.28,gh:1.7,bld:B.id};
 return {c:bldWorld(B,0,SP_ZC),ax,lat,len:SP_L*2,wid:SP_WD*2,gw:1.18,gh:1.6,bld:B.id};}
/* until there is a stadium the league plays on the playing field, and whoever comes to watch stands along the touch-lines */
{const hd=BK.field.d/2,sH=[],sA=[];for(let r=0;r<2;r++)for(const sd of [-1,1])for(let i=0;i<8;i++){const x=.5+i*.66,z=sd*(hd+.75+r*.7);if(sd>0&&!r&&i<4)continue;sH.push([-x,z,-x,0]);sA.push([x,z,x,0]);}
 Object.assign(BK.field.spots,{sideH:sH,sideA:sA,warmH:[[-1.6,-1.2,0,0],[-2.7,1.5,0,0],[-3.9,0,0,0],[-4.7,-1.6,0,0],[-3.3,-2.2,0,0]],warmA:[[1.6,1.2,0,0],[2.7,-1.5,0,0],[3.9,0,0,0],[4.7,1.6,0,0],[3.3,2.2,0,0]],
  benchH:[[-1.3,hd+.5,-1.3,0],[-2.3,hd+.5,-2.3,0]],benchA:[[1.3,hd+.5,1.3,0],[2.3,hd+.5,2.3,0]],ref:[[0,hd+.5,0,0],[.55,hd+.6,.55,0]]});}
/* which of those places can be stood on: not in a neighbour's wall, not in the pond, not down a bank */
function spSideOk(B){if(B.__spOk&&B.__spOkN===BLD.list.length)return B.__spOk;const ok={H:[],A:[]};for(const sd of ['H','A'])B.K.spots['side'+sd].forEach((q,i)=>{const w=bldWorld(B,q[0],q[1]);let v=false;try{v=!bldAt(w.x,w.z,.3)&&vlOpen(w.x,w.z,.3)&&Math.abs(BLD.h0(w.x,w.z)-B.y)<1.1;}catch(e){}if(v)ok[sd].push(i);});B.__spOk=ok;B.__spOkN=BLD.list.length;return ok;}

/* ---------- the walk round the pitch ---------- */
function spRingS(x,z){const a=2*SP_RX,b=SP_ZF-SP_ZB,cx=clamp(x,-SP_RX,SP_RX),cz=clamp(z,SP_ZB,SP_ZF),d=[Math.hypot(x-cx,z-SP_ZF),Math.hypot(x-SP_RX,z-cz),Math.hypot(x-cx,z-SP_ZB),Math.hypot(x+SP_RX,z-cz)];let k=0;for(let i=1;i<4;i++)if(d[i]<d[k])k=i;
 return k===0?cx+SP_RX:k===1?a+(SP_ZF-cz):k===2?a+b+(SP_RX-cx):2*a+b+(cz-SP_ZB);}
function spRingAt(s){const a=2*SP_RX,b=SP_ZF-SP_ZB,P=2*(a+b);s=((s%P)+P)%P;if(s<a)return [-SP_RX+s,SP_ZF];s-=a;if(s<b)return [SP_RX,SP_ZF-s];s-=b;if(s<a)return [SP_RX-s,SP_ZB];s-=a;return [-SP_RX,SP_ZB+s];}
/* from where somebody stands to a place on the walk, the short way round: a list of points in the world */
function spWay(B,lx,lz,tx,tz,more){const a=2*SP_RX,b=SP_ZF-SP_ZB,P=2*(a+b),s0=spRingS(lx,lz),s1=spRingS(tx,tz),L=[],put=(x,z)=>{const w=bldWorld(B,x,z);L.push({x:w.x,z:w.z});};
 const p0=spRingAt(s0);if(Math.hypot(p0[0]-lx,p0[1]-lz)>.7)put(p0[0],p0[1]);const df=((s1-s0)%P+P)%P,fw=df<=P/2,C=[0,a,a+b,2*a+b];
 if(fw){for(let i=0;i<8;i++){const c=C[i%4]+Math.floor(i/4)*P,d=c-s0;if(d>.4&&d<df-.4){const q=spRingAt(c);put(q[0],q[1]);}}}
 else{const db=P-df;for(let i=7;i>=0;i--){const c=C[i%4]+(Math.floor(i/4)-1)*P,d=s0-c;if(d>.4&&d<db-.4){const q=spRingAt(c);put(q[0],q[1]);}}}
 put(tx,tz);if(more)for(const q of more)put(q[0],q[1]);return L;}
function spPath(o,L){const t=o.target;if(!t||!L.length)return;o.__path={L,i:0,x:t.x,z:t.z,t:T+90,b:T};if(o.__nav)o.__nav.wp=null;}

/* whoever came to watch walks round the pitch, not over it: in by the walk and up their own aisle, and out again the same way */
function spWalks(){const B=SPT.B;if(!B||B.k!=='stadium'||B.stage<5){SPT.in.clear();return;}
 for(const o of SPT.in){const l=o.life,p=o.g.position;if(!o.alive||!l){SPT.in.delete(o);continue;}
  const fan=l.act==='bgo'&&l.b===B.id&&SP_FAN.test(l.why||''),ins=(p.x-B.x)**2+(p.z-B.z)**2<B.R*B.R&&bldInside(B,p.x,p.z,-.15);
  if(!fan&&!ins){SPT.in.delete(o);o.__spQ=null;continue;}
  if(!ins||o.__path||!o.target||o.held||o.air||o.__ev||l.stage!=='go')continue;
  const q=o.__spQ,lc=bldLocal(B,p.x,p.z),lx=lc[0],lz=lc[1],up=spTier(lx,lz);
  if(fan){if(q&&!up&&Math.hypot(lx-q.x,lz-q.z)>1.2)spPath(o,spWay(B,lx,lz,q.wx,q.wz,[[q.ax,q.az]]));}
  else if(!bldInside(B,o.target.x,o.target.z,0)){
   if(up&&q){const a=bldWorld(B,q.ax,q.az),f=bldWorld(B,q.wx,q.wz);spPath(o,[{x:a.x,z:a.z},{x:f.x,z:f.z}].concat(spWay(B,q.wx,q.wz,clamp(q.wx,-1,1),SP_ZF)));}
   else if(!up&&(lz<SP_ZT||Math.abs(lx)>2.6))spPath(o,spWay(B,lx,lz,clamp(lx,-1,1),SP_ZF));}}}
/* ---------- reasons to be there ---------- */
Object.assign(BGO,{fanH:{k:'stadium',sp:'seatH',go:'going to the match',lab:'in the stand, waiting for kick-off',anim:'sit',seat:.26,dur:[60,90]},fanA:{k:'stadium',sp:'seatA',go:'going to the match',lab:'in the stand, waiting for kick-off',anim:'sit',seat:.26,dur:[60,90]},
 warmH:{k:'stadium',sp:'warmH',go:'going to the stadium for the match',lab:'warming up before the match',anim:'idle',dur:[50,80]},warmA:{k:'stadium',sp:'warmA',go:'going to the stadium for the match',lab:'warming up before the match',anim:'idle',dur:[50,80]},
 benchH:{k:'stadium',sp:'benchH',go:'going to the stadium with the team',lab:'on the touch-line',anim:'fold',dur:[60,90]},benchA:{k:'stadium',sp:'benchA',go:'going to the stadium with the team',lab:'on the touch-line',anim:'fold',dur:[60,90]},
 refwait:{k:'stadium',sp:'ref',go:'going to the stadium with a whistle',lab:'checking the nets before the match',anim:'idle',dur:[50,80]},
 groundw:{k:'stadium',sp:'gr',go:'going to watch over the pitch',lab:'leaning on the mower, watching every divot',anim:'fold',dur:[60,90]},
 sideH:{k:'field',sp:'sideH',go:'going to the match',lab:'on the touch-line, waiting for kick-off',anim:'idle',dur:[60,90]},sideA:{k:'field',sp:'sideA',go:'going to the match',lab:'on the touch-line, waiting for kick-off',anim:'idle',dur:[60,90]}});
Object.assign(PLC_BWHY,{fanH:'their team is playing',fanA:'their team is playing',warmH:'they are in the side today',warmA:'they are in the side today',benchH:'the team needs shouting at',benchA:'the team needs shouting at',refwait:'somebody has to keep it fair',groundw:'it is their grass',sideH:'their team is playing',sideA:'their team is playing'});
const SP_FAN=/^(fan|side)[HA]$/,SP_WARM=/^warm[HA]$/,SP_BENCH=/^bench[HA]$/,SP_ANY=/^((fan|side|warm|bench)[HA]|refwait|groundw)$/;
function spAt(B){B=B||SPT.B;return B?people().filter(q=>q.life&&q.life.act==='bgo'&&q.life.b===B.id&&q.life.stage==='do'&&SP_ANY.test(q.life.why||'')):[];}
/* a fan takes the best seat left on their side of the ground, or the best place left on the touch-line; the others are found a place the usual way.
   And while the league has the playing field, nobody else comes to use it */
{const _gu=bldGoUse;bldGoUse=function(o,B,why){if(!B||B!==SPT.B||B.stage<5)return _gu.apply(this,arguments);if(!SP_FAN.test(why||'')){if(B.k==='field'&&(SPT.call||SPT.M)&&!SP_ANY.test(why||''))return false;const r=_gu.apply(this,arguments);if(r&&B.k==='stadium')spGate(o,B);return r;}
  const l=o.life,st=B.k==='stadium',pre=st?'seat':'side',Q=st?spSeats():null,ok=st?null:spSideOk(B);let side=why.slice(-1),best=null;
  for(let pass=0;pass<2&&!best;pass++){const F=[],S0=st?Q[side]:ok[side];for(let j=0;j<S0.length;j++){const i=st?j:S0[j];if(bldSpotFree(B,pre+side+i,o))F.push(i);}
   if(F.length){if(st)F.sort((a,b)=>Q[side][a].p-Q[side][b].p);best=[side,F[Math.floor(Math.random()*Math.min(st?3:6,F.length))]];}else side=side==='H'?'A':'H';}
  if(!best){o.__spNo=T+90;return false;}const key=pre+best[0]+best[1];let w,f,q=null;if(st){q=Q[best[0]][best[1]];w=bldWorld(B,q.x,q.z);f=bldWorld(B,q.fx,q.fz);}else{const sp=B.K.spots['side'+best[0]][best[1]];w=bldWorld(B,sp[0]+Rn(-.08,.08),sp[1]+Rn(-.08,.08));f=bldWorld(B,sp[2],sp[3]);}
  l.spot={x:w.x,z:w.z,fx:f.x,fz:f.z,tag:null};B.occ=B.occ||{};B.occ[key]=o;l.act='bgo';l.b=B.id;l.why=(st?'fan':'side')+best[0];l.sk=key;l.stage='go';l.with=null;l.sub=null;l.haul=null;l.n=0;l.n2=0;o.__spQ=q;if(st)SPT.in.add(o);vSetGo(o,w.x,w.z,BGO[why].go,false);if(st)spGate(o,B);return true;};}

/* everybody comes in by the gate: for whoever is outside, the way to their place is first the way to the gate (the nearest ground to a seat in the back row is behind the wall) */
function spGate(o,B){const p=o.g.position,l=o.life;if(!l||!l.spot||bldInside(B,p.x,p.z,-.1))return;const g=bldDoor(B,1.1);o.__spG={x:g.x,z:g.z};SPT.gt.add(o);npcGo(o,g.x+Rn(-.6,.6),g.z+Rn(-.1,.4),false);l.until=T+12+(Math.hypot(g.x-p.x,g.z-p.z)+16)/Math.max(.5,strollV(o))*1.7;}
function spGates(){const B=SPT.B;for(const o of SPT.gt){const l=o.life,g=o.__spG;if(!B||!SPT.S||!g||!o.alive||!l||l.act!=='bgo'||l.b!==B.id||l.stage!=='go'||!l.spot){SPT.gt.delete(o);o.__spG=null;continue;}
  const p=o.g.position;if((p.x-g.x)**2+(p.z-g.z)**2<2.9||bldInside(B,p.x,p.z,-.1)){SPT.gt.delete(o);o.__spG=null;o.__path=null;npcGo(o,l.spot.x,l.spot.z,false);}}}
/* nobody sits down in the air: whoever has not got to their seat keeps going, by the gate if they are still outside */
{const _ud=bldUseDo;bldUseDo=function(o,l,B){try{if(B===SPT.B&&SPT.S&&l.spot&&SP_FAN.test(l.why||'')){const p=o.g.position,d=Math.hypot(p.x-l.spot.x,p.z-l.spot.z),ins=bldInside(B,p.x,p.z,-.1);
   if(!ins||d>1.6){l.n2=(l.n2||0)+1;if(l.n2>3){if(ins&&d<2.6){p.x=l.spot.x;p.z=l.spot.z;}else{bldIdle(o);return;}}else{l.stage='go';vSetGo(o,l.spot.x,l.spot.z,BGO[l.why].go);spGate(o,B);return;}}}}catch(e){}return _ud.apply(this,arguments);};}
/* while the league has the ground, whoever is not in the match walks round the pitch, not across it */
function spZone(B,x,z,m){const q=bldLocal(B,x,z);return B.k==='field'?Math.abs(q[0])<B.hw+m&&Math.abs(q[1])<B.hd+m:Math.abs(q[0])<SP_L+.55+m&&Math.abs(q[1]-SP_ZC)<SP_WD+.25+m;}
function spOff(B,o,sx,sz,gx,gz){return !!B&&!!o&&!o.__ev&&!spZone(B,sx,sz,-.05)&&!spZone(B,gx,gz,.15);}
/* and nobody who is not part of the match sets out for a spot on the pitch itself: they come as far as the edge of it (behind the people watching, on the open field; on the walk round the pitch, in the stadium) */
function spBy(o){const l=o.life;return !o.__ev&&!o.__pair&&!o.__story&&!o.hostile&&o!==KS.obj&&!o.spec.incarnate&&!(l&&l.act==='bgo'&&SP_ANY.test(l.why||''));}
function spEdge(B,x,z){const q=bldLocal(B,x,z);if(B.k==='field'){const a=B.hw+.9,b=B.hd+2.7;if(a-Math.abs(q[0])<B.hd+.2-Math.abs(q[1]))q[0]=(q[0]<0?-1:1)*a;else q[1]=(q[1]<0?-1:1)*b;}
 else{const u=q[1]-SP_ZC;if(SP_L+.55-Math.abs(q[0])<SP_WD+.25-Math.abs(u))q[0]=(q[0]<0?-1:1)*SP_RX;else q[1]=u<0?SP_ZB:SP_ZF;}return bldWorld(B,q[0],q[1]);}
/* the whistle has gone: whoever is still standing on the pitch and is not in the match walks off it (somebody who warmed up and was not picked, two people deep in talk in the centre circle) */
function spClear(B){for(const o of people()){const p=o.g.position,l=o.life;if(!l||Math.abs(p.x-B.x)>B.R||Math.abs(p.z-B.z)>B.R||!spZone(B,p.x,p.z,0))continue;
  if(o.__ev||o.__pair||o.__story||o.hostile||o===KS.obj||o.spec.incarnate||!o.alive||o.held||o.air||o.carried||o.talking||o.move==='none'||isBaby(o)||o.dying>0||l.act==='sleep'||(l.stage==='go'&&o.target))continue;
  const e=spEdge(B,p.x,p.z);bldIdle(o);l.act='wander';l.stage='go';l.with=null;l.sub=null;l.haul=null;vSetGo(o,e.x,e.z,'getting off the pitch',false);}}
{const _ng=npcGo;npcGo=function(o,x,z,run){if((SPT.M||SPT.call)&&o&&o.person)try{const B=SPT.B;if(B&&Math.abs(x-B.x)<B.R&&Math.abs(z-B.z)<B.R&&spZone(B,x,z,.15)&&spBy(o)){const e=spEdge(B,x,z);x=e.x;z=e.z;}}catch(e){}return _ng.call(this,o,x,z,run);};}
{const _bw=bldWay;bldWay=function(px,pz,tx,tz,o){const w=_bw.apply(this,arguments);if(SPT.M||SPT.call)try{const B=SPT.B;if(B&&!SPT.S&&B.k==='field'&&spOff(B,o,px,pz,tx,tz)){const gx=w?w.x:tx,gz=w?w.z:tz;if(Math.hypot(B.x-px,B.z-pz)<B.R+Math.hypot(gx-px,gz-pz)+.6&&bldSegHits(B,px,pz,gx,gz,.3))return bldCorner(B,px,pz,gx,gz);}}catch(e){}return w;};}
{const _ps=pthShut;pthShut=function(x,z,m,S,G,self){if(SPT.M||SPT.call)try{const B=SPT.B;if(B&&Math.abs(x-B.x)<B.R&&Math.abs(z-B.z)<B.R&&spZone(B,x,z,SPT.S?0:.2)&&spOff(B,self,S.x,S.z,G.x,G.z))return true;}catch(e){}return _ps.apply(this,arguments);};}

/* ---------- three trades of the ground, and the athletes ---------- */
Object.assign(JB,{coach:['📋','Coach','picks the side and shouts from the touch-line','drawing arrows on a slate',16,0,8],referee:['🟨','Referee','keeps the matches fair, or tries to','reading the rule book',16,0,1],groundsman:['🌱','Groundskeeper','mows the pitch and paints the lines','mowing the pitch',18,0,1]});
for(const r of ['coach','referee','groundsman']){const q=JB[r];ROLE_NAME[r]=[q[0],q[1]];NR_INFO[r]=[q[0],q[2]];ROLE_LABEL[r]=q[3];ROLE_ICON[r]=q[0];}
try{Object.assign(CLS_WAGE,{coach:6,referee:5.4,groundsman:4.6});Object.assign(CLS_JOB,{coach:11,referee:10,groundsman:8});}catch(e){}
{const _jw=jbWant;jbWant=function(r,A,cnt){if(!SP_STAFF.test(r))return _jw.apply(this,arguments);if(!SPT.B||A<JB[r][4]||(r==='groundsman'&&!SPT.S))return 0;return r==='coach'?Math.min(spMem().tm.length,Math.max(1,Math.floor(A/14))):1;};}
{const _jf=jbFit;jbFit=function(r,o){let v=_jf.apply(this,arguments);try{if(SP_STAFF.test(r)){const t=vtr(o),el=isElder(o)?1:0,ro=o.spec.role||'';
   if(r==='coach')v+=(t.social||0)*.7+(t.temper||0)*.6+el*.6+(ro==='athlete'?1.4:ro==='teacher'?.8:0);else if(r==='referee')v+=(t.honest||0)*1.3-(t.temper||0)*.4-el*1.5+(/^(guard|teacher)$/.test(ro)?1:0);else v+=(t.work||0)*.8-(t.social||0)*.3+(/^(gardener|forager)$/.test(ro)?1.3:0);}}catch(e){}return v;};}
function spDayJob(golab,home,labs,anims){return {go:function(o,l){l.ns='';if(!SPT.call&&!SPT.M&&Math.random()<.6&&twPlace(o,l,'stadium',golab))return;twIdle(o,l,home);},arrive:function(o,l){twStand(o,l,anims,l.ns==='home'?home:pick(labs),30,52);},tick:function(){},done:function(o,l){o.lpose=null;}};}
NR.coach=spDayJob('going to the stadium','going over the last match at home',['drawing arrows on a slate','setting out cones on the pitch','pacing the touch-line','shouting at nobody in particular'],['interact','fold','talk']);
NR.referee=spDayJob('going to the stadium','reading the rule book at home',['pacing out the penalty spot','practising the whistle, quietly','checking the nets for holes','polishing a whistle'],['interact','idle']);
NR.groundsman=spDayJob('going to see to the pitch','sharpening the mower at home',['mowing the pitch in stripes','painting the lines','pulling a weed out of the centre circle','raking the pitch smooth','glaring at a molehill'],['work','interact']);
Object.assign(JB_MIND,{coach:['I told them. Did I not tell them?','Eleven would be easier. We have four.','You win as a team. You lose because of the referee.'],referee:['Everybody loves the referee until the first whistle.','I saw it. I see everything. Mostly.','Both sides are angry with me. So I got it right.'],
 groundsman:['They run all over it. Every week. All over it.','The stripes are the hard part. Nobody notices the stripes.','A molehill, in my centre circle.']});
/* a village with a league keeps more athletes than a village without */
function spAthWant(A){const n=spMem().tm.length;return SPT.B&&n?Math.min(n*SP_SQ,Math.max(2,Math.floor(A/9))):0;}
{const _cg=jbCanGive;jbCanGive=function(o,cnt,A){if(!o||!o.spec||o.spec.role!=='athlete'||!SPT.B)return _cg.apply(this,arguments);const c=cnt.athlete;cnt.athlete=1e9;let ok=false;try{ok=_cg.apply(this,arguments);}finally{cnt.athlete=c;}return ok&&(c||0)>Math.max(spAthWant(A),Math.ceil(A/40)+1);};}
function spCanPlay(o){const s=o.spec;return mdGrown(o)&&!isElder(o)&&s.age_stage!=='teen'&&o.move!=='none'&&!lwIn(o)&&!(o.dying>0)&&!SP_STAFF.test(s.role||'');}
function spSkill(o){const s=o.spec;return clamp(.55+(s.fit||0)*.04+(s.role==='athlete'?.45:0)+Math.min(.3,(s.wins||0)*.015),.3,1.6);}
function spPower(t){let v=0,n=0;for(const nm of t.sq||[]){const o=SPT.nm.get(nm);if(o){v+=spSkill(o);n++;}}return (n?v/n:.6)*(.7+.3*Math.min(1,n/SP_SQ))+(t.co&&SPT.nm.get(t.co)?.12:0);}
/* who is in which side: the ones who have gone are struck off, the places are filled round the teams in turn, and a true athlete takes the shirt of somebody who only plays on the side */
function spDraft(){const m=spMem();if(!m.tm.length)return;const P=people(),by=new Map(),rk=o=>/^(athlete|coach)$/.test(o.spec.role||'')?2:spCanPlay(o)?1:0;for(const o of P){const q=by.get(o.spec.name);if(!q||rk(o)>rk(q))by.set(o.spec.name,o);}SPT.nm=by;   // (two of the same name: the one who plays is meant. They used to change shirts again and again)
 const used=new Set();let ch=false;
 for(const t of m.tm){const n0=(t.sq||[]).length;t.sq=(t.sq||[]).filter(n=>{const o=by.get(n);if(!o||!spCanPlay(o)||used.has(n))return false;used.add(n);return true;});if(t.sq.length!==n0)ch=true;if(t.co){const c=by.get(t.co);if(!c||c.spec.role!=='coach'||lwIn(c)){t.co='';ch=true;}}}
 const sc=o=>(o.spec.role==='athlete'?10:0)+(o.spec.fit||0)*.3+vlRand(hashStr((o.spec.name||'')+'|sq'),3)*3-(o.spec.role==='villager'?0:JB[o.spec.role]?2.5:.8);
 const free=P.filter(o=>!used.has(o.spec.name)&&spCanPlay(o)&&o!==KS.obj).map(o=>[sc(o),o]).sort((a,b)=>b[0]-a[0]);let i=0;
 for(let r=0;r<SP_SQ;r++)for(const t of m.tm){if(t.sq.length>r||i>=free.length)continue;if(free[i][0]<-1.5)break;t.sq.push(free[i++][1].spec.name);ch=true;}
 for(;i<free.length&&free[i][1].spec.role==='athlete';i++){let w=null;for(const t of m.tm)for(let j=1;j<t.sq.length;j++){const q=by.get(t.sq[j]);if(q&&q.spec.role!=='athlete'&&!q.__ev){w=[t,j];break;}}if(!w)break;w[0].sq[w[1]]=free[i][1].spec.name;ch=true;}
 const co=P.filter(o=>o.spec.role==='coach'&&!lwIn(o)),has=new Set(m.tm.map(t=>t.co).filter(Boolean));for(const c of co){if(has.has(c.spec.name))continue;const t=m.tm.find(q=>!q.co);if(!t)break;t.co=c.spec.name;has.add(t.co);ch=true;}
 const sq=new Map(),hh=new Map();for(const t of m.tm){for(const n of t.sq.concat(t.co?[t.co]:[])){sq.set(n,t.id);const o=by.get(n);let fk=null;try{fk=o&&rtnKey(o);}catch(e){}if(fk&&!hh.has(fk))hh.set(fk,t.id);}}SPT.sqOf=sq;SPT.hhOf=hh;if(ch)saveSoon();}
/* the ground finds its people: quietly, one at a time */
function spHire(){let ok=true;try{ok=WORLDOK.ready&&!WORLDOK.loading;}catch(e){}if(!ok||!SPT.B)return null;const A=jbWorking().length;if(A<8)return null;const cnt={};for(const o of people())if(o.spec.role)cnt[o.spec.role]=(cnt[o.spec.role]||0)+1;
 let r=null;for(const k of ['coach','referee','groundsman'])if((cnt[k]||0)<jbWant(k,A,cnt)){r=k;break;}
 if(!r){if((cnt.athlete||0)>=spAthWant(A))return null;let b=null,bs=-1e9;for(const o of people()){if(!spCanPlay(o)||o.spec.role==='athlete'||!(jbCanGive(o,cnt,A)||nlSpare(o,cnt,A)))continue;const f=(SPT.sqOf.has(o.spec.name)?4:0)+(o.spec.fit||0)*.3+vlRand(hashStr((o.spec.name||'')+'|sq'),3)*3;if(f>bs){bs=f;b=o;}}
  if(!b)return null;const was=b.spec.role;b.spec.role='athlete';b.spec.wk=0;b.__jb=null;try{if(b.life&&(b.life.act==='work'||b.life.act==='job')&&!b.held&&!b.air){npcLeave(b);b.life.stage='idle';b.life.act=null;b.life.wait=T+Rn(1,4);}}catch(e){}spLog('hire','athlete',was);jbKeep();return [b,'athlete',was];}
 let b=null,bs=-1e9;for(const o of people()){if(!mdGrown(o)||o.spec.age_stage==='teen'||SPT.sqOf.has(o.spec.name)||!jbCanGive(o,cnt,A))continue;const f=jbFit(r,o);if(f>bs){bs=f;b=o;}}
 if(!b||bs<-2.2){b=null;bs=-1e9;for(const o of people()){if(!mdGrown(o)||o.spec.age_stage==='teen'||SPT.sqOf.has(o.spec.name)||!nlSpare(o,cnt,A))continue;const f=jbFit(r,o);if(f>bs){bs=f;b=o;}}}if(!b||bs<-2.2)return null;
 const s=b.spec,was=s.role;s.role=r;s.wk=0;b.__jb=null;try{if(b.life&&(b.life.act==='work'||b.life.act==='job')&&!b.held&&!b.air){npcLeave(b);b.life.stage='idle';b.life.act=null;b.life.wait=T+Rn(1,4);}}catch(e){}spLog('hire',r,was);jbKeep();return [b,r,was];}

/* ---------- the league ---------- */
function spAdults(){let n=0;for(const o of people())if(mdGrown(o))n++;return n;}
function spWantTeams(A){return A<16?0:A<40?2:A<90?3:A<180?4:A<500?6:8;}
/* everybody plays everybody, at home and away, in an order that changes with the season */
function spFixtures(m){const ids=m.tm.map(t=>t.id),F=[];for(const a of ids)for(const b of ids)if(a!==b)F.push([a,b,-1,-1]);for(let i=F.length-1;i>0;i--){const j=Math.floor(vlRand(m.se*131+i,17)*(i+1)),x=F[i];F[i]=F[j];F[j]=x;}
 for(let i=1;i<F.length;i++){if(F[i][0]!==F[i-1][0]&&F[i][0]!==F[i-1][1]&&F[i][1]!==F[i-1][0]&&F[i][1]!==F[i-1][1])continue;for(let j=i+1;j<F.length;j++){const f=F[j],g=F[i-1];if(f[0]!==g[0]&&f[0]!==g[1]&&f[1]!==g[0]&&f[1]!==g[1]){F[j]=F[i];F[i]=f;break;}}}
 m.fx=F;m.nx=0;m.fin=null;}
function spGrow(m,A){const want=Math.min(SP_NAMES.length,spWantTeams(A)),made=[];while(m.tm.length<want){const used=new Set(m.tm.map(t=>t.id));let id=-1;for(let k=0;k<SP_NAMES.length;k++){const c=(hashStr('sp'+(mem.born||'')+'|'+m.tm.length)+k*7)%SP_NAMES.length;if(!used.has(c)){id=c;break;}}
  if(id<0)for(let k=0;k<SP_NAMES.length;k++)if(!used.has(k)){id=k;break;}if(id<0)break;const q=SP_NAMES[id];m.tm.push({id,n:q[0],s:q[1],c:q[2],c2:q[3],sq:[],co:'',w:0,d:0,l:0,gf:0,ga:0,ti:0});made.push(q[0]);}return made;}
function spTable(m){return m.tm.slice().sort((a,b)=>(b.w*3+b.d)-(a.w*3+a.d)||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf||a.id-b.id);}
const spThe=t=>'the '+t.n;
function spList(L){return L.length<=1?L.join(''):L.slice(0,-1).join(', ')+' and '+L[L.length-1];}
/* the first day: the teams are founded and the season drawn up */
function spFound(){const m=spMem(),A=spAdults();if(m.tm.length>=2||spWantTeams(A)<2)return false;const made=spGrow(m,A);if(m.tm.length<2)return false;spDraft();spFixtures(m);m.se=1;const nx=spNext();
 m.v=SPT.S?'stadium':'field';try{drama((SPT.S?'The stadium is finished, and the village has founded a league: ':'The village has founded a league: ')+spList(made.map(n=>'the '+n))+'. '+(SPT.S?'':'Until there is a stadium they play on the playing field. ')+'The first match kicks off at '+spHr(nx[0])+(nx[1]?' tomorrow':'')+'. Everybody already has an opinion.',true,SPT.S?'🏟️':'⚽');}catch(e){}saveSoon();return true;}
/* which match is next: the final when the season is played out, else the next one on the list */
function spFixture(m){if(m.fin&&m.fin.length===2){const a=spTeam(m.fin[0]),b=spTeam(m.fin[1]);if(a&&b)return {a,b,fin:1,idx:-1};m.fin=null;}
 for(let i=m.nx;i<m.fx.length;i++){const f=m.fx[i];if(f[2]>=0)continue;const a=spTeam(f[0]),b=spTeam(f[1]);if(a&&b){m.nx=i;return {a,b,fin:0,idx:i};}f[2]=0;f[3]=0;}
 if(m.tm.length<2)return null;const R=spTable(m);m.fin=[R[0].id,R[1].id];m.nx=m.fx.length;saveSoon();return {a:R[0],b:R[1],fin:1,idx:-1};}
function spNewSeason(m){m.se++;for(const t of m.tm){t.w=t.d=t.l=t.gf=t.ga=0;}const made=spGrow(m,spAdults());spFixtures(m);if(made.length)try{drama('A new season, and '+(made.length>1?'new teams join':'a new team joins')+' the league: '+spList(made.map(n=>'the '+n))+'.',true,'⚽');}catch(e){}spDraft();}
/* a result goes into the table; the final makes the champions */
function spResult(C,ga,gb,E){const m=spMem(),a=C.a,b=C.b;let pen=null;m.res.unshift([a.id,b.id,ga,gb,NOW(),C.fin?1:0]);if(m.res.length>8)m.res.length=8;
 if(!C.fin){a.gf+=ga;a.ga+=gb;b.gf+=gb;b.ga+=ga;if(ga>gb){a.w++;b.l++;}else if(gb>ga){b.w++;a.l++;}else{a.d++;b.d++;}const f=m.fx[C.idx];if(f&&f[0]===a.id&&f[1]===b.id){f[2]=ga;f[3]=gb;}if(m.nx===C.idx)m.nx=C.idx+1;}
 else{let w=ga>gb?a:gb>ga?b:null;if(!w){pen=1;w=Math.random()<spPower(a)/(spPower(a)+spPower(b))?a:b;}const lo=w===a?b:a;w.ti=(w.ti||0)+1;m.ch.unshift([m.se,w.id,NOW()]);if(m.ch.length>12)m.ch.length=12;m.fin=null;
  try{drama((E?'':'While you were away, ')+spThe(w).replace(/^./,c=>c.toUpperCase())+' are champions of the village! They beat '+spThe(lo)+' '+Math.max(ga,gb)+'–'+Math.min(ga,gb)+(pen?' level after the whistle, and then on penalties,':'')+' in the final of season '+m.se+'.'+(w.ti>1?' That is title number '+w.ti+'.':''),true,'🏆');}catch(e){}
  if(E)E.champ=w;spNewSeason(m);}
 saveSoon();return pen;}
/* played while nobody was watching: the stronger side wins more often than not */
function spSim(C){const pa=spPower(C.a)*1.08,pb=spPower(C.b),g=p=>{let n=0;for(let i=0;i<5;i++)if(Math.random()<.2+.22*p/(pa+pb)*2-.2)n++;return n;};const ga=g(pa),gb=g(pb);spResult(C,ga,gb,null);spLog('sim',C.a.s,C.b.s,ga,gb);return [ga,gb];}

/* ---------- when they play ---------- */
function spSlots(off){const d=(new Date(NOW()).getDay()+(off||0))%7;return SP_SLOT[(d===0||d===6)?1:0];}
function spNext(){const h=routine().hr;for(const s of spSlots())if(s>h+.02)return [s,0];return [spSlots(1)[0],1];}
function spFoul(){return (W.rain||0)>.85||(W.snow||0)>.85;}
/* does this one support a side, and which */
function spSup(o){const m=spMem(),n=m.tm.length;if(!n)return null;const nm=o.spec.name||'',own=SPT.sqOf.get(nm);if(own!=null)return own;let fk=null;try{fk=rtnKey(o);}catch(e){}if(fk&&SPT.hhOf.has(fk))return SPT.hhOf.get(fk);
 if(hashStr(nm+'|sport')%100>=72)return null;return m.tm[hashStr((fk||nm)+'|side')%n].id;}
/* how likely they are to go to this match, before the size of the ground is thought of */
function spKeen(o,C){const s=o.spec;if(isBaby(o)||o===KS.obj||s.visitor||s.incarnate||s.storyTag||o.move==='none'||lwIn(o)||SP_STAFF.test(s.role||''))return 0;if(SPT.sqOf.has(s.name)&&(SPT.sqOf.get(s.name)===C.a.id||SPT.sqOf.get(s.name)===C.b.id))return 0;
 const t=spSup(o);let p=t===C.a.id||t===C.b.id?.8:t!=null?.28:.1;if(s.role==='athlete')p=3;if(isElder(o))p*=.6;if(isKid(o)){if(C.h>=20.2)return 0;p*=.85;}if(C.fin)p*=1.5;if((W.rain||0)>.55||(W.snow||0)>.6)p*=.3;return p;}
function spGoes(o){const C=SPT.call||(SPT.M&&SPT.M.C);if(!C)return false;let v=SPT.fan.get(o.id);if(v!==undefined)return v;v=false;try{const p=spKeen(o,C)*SPT.sc;if(p>0){let fk=null,F=[];try{fk=rtnKey(o);F=rtnFam(o);}catch(e){}
   if(!F.some(isBaby)||hashStr((o.spec.name||'')+'|home'+C.id)%2===0)v=(hashStr((fk||o.spec.name||'')+'|'+C.id)%1000)/1000<p*(isElder(o)||!fk?1:1.15)&&(!isElder(o)||hashStr((o.spec.name||'')+'|old'+C.id)%10<7);}}catch(e){}SPT.fan.set(o.id,v);return v;}
/* the call goes out: the two sides, their coaches and the referee make for the ground, and the ones who want to watch follow */
function spCall(by,lead,slot){const m=spMem(),B=SPT.B;if(!B||SPT.M||SPT.call||m.tm.length<2)return false;spDraft();const fx=spFixture(m);if(!fx||fx.a.sq.length<2||fx.b.sq.length<2)return false;
 const C=SPT.call={id:m.se+'.'+fx.idx+'.'+(m.n=(m.n||0)+1),a:fx.a,b:fx.b,idx:fx.idx,fin:fx.fin,by,t0:T,ko:T+lead,k:slot||'',h:routine().hr,gate:0};SPT.fan.clear();
 let sum=0;for(const o of people())sum+=spKeen(o,C);const cap=SPT.S?spSeats().H.length+spSeats().A.length:spSideOk(B).H.length+spSideOk(B).A.length;SPT.sc=clamp(Math.min(cap*.92,Math.max(20,people().length*.15))/Math.max(1,sum),.05,1);   // (and never half the village at once)
 
 /* whoever is in the side and has nothing pressing on stops what they are doing */
 for(const nm of C.a.sq.concat(C.b.sq,[C.a.co,C.b.co])){const o=SPT.nm.get(nm);if(o)spSummon(o);}for(const o of people()){const l=o.life;if(o.spec.role==='referee'||o.spec.role==='groundsman')spSummon(o);else if(l&&bldInside(B,o.g.position.x,o.g.position.z,.3)&&(l.act==='work'||(l.act==='bgo'&&l.b===B.id&&!SP_ANY.test(l.why||''))))spSummon(o);}      // and whoever is at work or at play on the pitch clears off it
 try{for(const g of [...VLF.games])if(g.k!=='league'&&g.F&&g.F.bld===B.id)evEnd(g,true);}catch(e){}
 spLog('call',C.a.s,C.b.s,by,Math.round(lead));return true;}
const SP_KEEP=/^(eat|eathome|lunch|meal|jail|shelter|flee|hide|heal|strike)$/,SP_KEEPF=/^(eat|eathome|lunch|meal|jail|shelter|flee|hide|heal|strike|build|job|school|worship|wash)$/,SP_KEEPB=/^(dine|bread|heal|pray|mass)$/;
function spSummon(o){try{const l=o.life;if(!l||o.held||o.air||o.carried||o.__ev||o.__pair||o.__story||o.talking||nrSick(o)||lwIn(o))return;if(l.act==='bgo'&&SP_ANY.test(l.why||''))return;if(SP_KEEP.test(l.act||'')||(l.act==='bgo'&&SP_KEEPB.test(l.why||''))||npcNeeds(o).food<14)return;
  if(l.act==='sleep'){if(l.stage!=='do')return;npcLeave(o);if(o.clips&&o.clips.LayToIdle){o.lifeAnim='getup';o.lifeOnce=true;}else o.lifeAnim='idle';l.stage='idle';l.wait=T+Rn(1.5,5);return;}
  npcLeave(o);if(o.seated)o.seated=false;l.stage='idle';l.act=null;l.wait=T+Rn(.5,4);}catch(e){}}
/* what somebody has to do with the match that is called or being played: a reason to go to the ground, or nothing */
function spDuty(o){const C=SPT.call,E=SPT.M,nm=o.spec.name,B=SPT.B;if(!B||!(C||E))return null;const X=C||E.C,r=o.spec.role;if(r==='groundsman')return !SPT.S||(E&&E.phase==='final')?null:'groundw';
 if(C&&!E){const t=SPT.sqOf.get(nm);if(t===X.a.id||t===X.b.id){const sd=t===X.a.id?'H':'A';if(nm===X.a.co||nm===X.b.co)return 'bench'+sd;return spCanPlay(o)?'warm'+sd:null;}if(r==='referee')return 'refwait';}
 else if(E){if(nm===X.a.co)return 'benchH';if(nm===X.b.co)return 'benchA';if(SPT.sqOf.get(nm)===X.a.id||SPT.sqOf.get(nm)===X.b.id||r==='referee')return null;}
 if(E&&(E.phase==='final'||E.pt>E.maxT*.72))return null;if(!spGoes(o))return null;const t=spSup(o);return (SPT.S?'fan':'side')+(t===X.b.id?'A':t===X.a.id?'H':(o.id%2?'A':'H'));}
{const _np=npcPlan;npcPlan=function(o){const f=o&&o.forcePlan,a=_np.apply(this,arguments);if(f||!SPT.B||!(SPT.call||SPT.M)||!o||!o.person||window.__NOAUTO)return a;
  try{if(o.__ev||o.__pair||o.__story||nrSick(o))return a;const w=spDuty(o);if(!w)return a;const fan=SP_FAN.test(w);if((fan?SP_KEEPF:SP_KEEP).test(a)||(a==='bgo'&&o.__bp&&SP_KEEPB.test(o.__bp.why||''))||npcNeeds(o).food<14)return a;
   if(fan){if(a==='work'&&o.spec.role!=='athlete'&&routine().ph!=='night'&&routine().ph!=='evening'&&hashStr((o.spec.name||'')+'|skive')%100>=14)return a;if(a==='nap'&&npcNeeds(o).rest<22)return a;if(o.__spNo&&o.__spNo>T)return a;}
   const B=SPT.B,S0=B.K.spots[BGO[w].sp];if(!fan&&!(S0&&S0.some((q,i)=>bldSpotFree(B,BGO[w].sp+i,o))))return a;rtnClear(o);o.__bp={a:'bgo',b:B.id,why:w};return 'bgo';}catch(e){softErr('sport plan',e);}return a;};}
/* the ones in bed when a late match is called get up for it, a few at a time */
function spRouse(){const C=SPT.call,E=SPT.M;if(!(C||E)||(E&&E.pt>E.maxT*.5))return;const P=people(),N=P.length;if(!N)return;let n=0,i=0;const m=Math.min(N,400);
 for(;i<m;i++){const o=P[(SPT.rI+i)%N],l=o.life;if(!l||l.act!=='sleep'||l.stage!=='do'||(o.__spW||0)>T||o.held||o.air||o.carried||o.__ev||o.__pair||o.__story)continue;let w=null;try{w=spDuty(o);}catch(e){}if(!w)continue;o.__spW=T+500;if(nrSick(o)||npcNeeds(o).food<14)continue;
  npcLeave(o);if(o.clips&&o.clips.LayToIdle){o.lifeAnim='getup';o.lifeOnce=true;}else o.lifeAnim='idle';l.stage='idle';l.wait=T+Rn(1.5,6);if(++n>=3){i++;break;}}SPT.rI=(SPT.rI+i)%N;}

/* ---------- the shirt over their clothes, in the colour of the side ---------- */
function spBibOff(o){const g=o&&o.__bib;if(!g)return;o.__bib=null;try{if(g.parent)g.parent.remove(g);g.traverse(x=>{if(x.geometry)x.geometry.dispose();if(x.material)x.material.dispose();});}catch(e){}}
function spBib(o,col,col2,keeper){try{spBibOff(o);const scn=o.model;if(!scn)return;let c3=null,c2=null;scn.traverse(b=>{if(b.isBone){if(b.name==='spine_03')c3=b;else if(b.name==='spine_02')c2=b;}});const chest=c3||c2;if(!chest)return;
  const k=scn.scale.x||1,g=new THREE.Group(),mt=new THREE.MeshStandardMaterial({color:LC(keeper?'#f0e040':col),roughness:.85,side:THREE.DoubleSide}),v=new THREE.Mesh(new THREE.CylinderGeometry(.172,.182,.3,10,1,true),mt);v.scale.z=.8;v.castShadow=true;g.add(v);
  const m2=new THREE.MeshStandardMaterial({color:LC(keeper?'#2a2a2a':col2),roughness:.85,side:THREE.DoubleSide}),s=new THREE.Mesh(new THREE.CylinderGeometry(.176,.18,.06,10,1,true),m2);s.scale.z=.8;s.position.y=-.02;g.add(s);
  scn.updateMatrixWorld(true);const p=chest.getWorldPosition(new THREE.Vector3());g.position.copy(p);g.position.y-=(c3?.07:-.03)*k;g.rotation.set(0,o.g.rotation.y,0);g.scale.multiplyScalar(k);scene.add(g);g.updateMatrixWorld(true);chest.attach(g);o.__bib=g;}catch(e){}}
{const _er=evRelease;evRelease=function(o){try{if(o&&o.__bib)spBibOff(o);}catch(e){}return _er.apply(this,arguments);};}

/* ---------- sounds: only for whoever is near enough to hear ---------- */
function spWhistle(n){try{if(!twSnd()||!SPT.B)return;const v=twVol(SPT.B,40);if(v<.03)return;const c=AU.ctx,t=c.currentTime+.02;for(let i=0;i<(n||1);i++){const t1=t+i*.34,o=tone(2350,'square',t1,.006,.022*v,i===(n||1)-1?.34:.2);try{const l=c.createOscillator();l.frequency.value=36;const g=c.createGain();g.gain.value=110;l.connect(g);g.connect(o.frequency);l.start(t1);l.stop(t1+.42);}catch(e){}}}catch(e){}}
function spRoar(k){try{if(!twSnd()||!SPT.B)return;const v=twVol(SPT.B,44)*clamp(k,0,1);if(v<.03)return;sfx('clap',.7*v);setTimeout(()=>{try{sfx('clap',.6*v);}catch(e){}},260);setTimeout(()=>{try{sfx('clap',.45*v);}catch(e){}},640);}catch(e){}}
/* the stand rises: the side that scored, or everybody at the end */
function spCheer(E,t,sec){const B=SPT.B;if(!B)return 0;let n=0;for(const o of spAt(B)){const w=o.life.why;if(SP_FAN.test(w)){if(t!=null&&w.slice(-1)!==(t?'A':'H'))continue;lpSet(o,Math.random()<.6?'cheer':'clap');o.__lpEnd=T+(sec||2.6)+Rn(0,.9);n++;}else if(SP_BENCH.test(w)){if(t==null||w===(t?'benchA':'benchH')){lpSet(o,'cheer');o.__lpEnd=T+(sec||2.6);}else{lpSet(o,'fists');o.__lpEnd=T+2;}}}return n;}
{const _et=evTick;evTick=function(dt){const r=_et.apply(this,arguments);try{if(SPT.B&&(RT>=(SPT.fzT||0)||SPT.fzT>RT+2)){SPT.fzT=RT+.3;for(const o of spAt(SPT.B))if(o.__lpEnd===0&&o.lpose==='fists')o.lpose=null;}}catch(e){}return r;};}   // (a few times a second, not every frame: it asks everybody in the village whether they are at the ground)

/* ---------- the match ---------- */
const spIn=(E,t)=>E.team[t].filter(o=>E.parts.includes(o));
EVK.league={label:'a league match',big:false,min:4,icon:'⚽',who:o=>!!(SPT.pick&&SPT.pick.has(o)),
 kickoff(E,side){const F=E.F;for(const t of [0,1]){const dir=t?-1:1,tm=spIn(E,t),m=E.nOut[t];for(const o of tm){let s;if(o===E.keep[t])s=fAt(F,-dir*(E.L-.7),0);else{const j=o.__evI;s=(t===side&&j===m)?fAt(F,-dir*.45,.25):fAt(F,-dir*(1.2+(m-j)*1.5),(j-(m+1)/2)*1.9);}o.__evS=s;o.lpose=null;o.lifeAnim=null;evGo(o,s.x,s.z,Math.hypot(o.g.position.x-s.x,o.g.position.z-s.z)>4);}}
  if(E.ball){const b=E.ball;b.p.set(F.c.x,gY(F.c.x,F.c.z)+b.r,F.c.z);b.v.set(0,0,0);}E.pend=null;E.shot=null;E.phase='gather';E.t=T;if(E.ref&&E.parts.includes(E.ref)){const s=fAt(F,0,-1.5);evGo(E.ref,s.x,s.z,true);}},
 start(E,c,opts){const B=SPT.B,C=opts.C;if(!B||!C)return false;const F=spField(B);E.F=F;E.c=F.c;E.L=F.len/2;E.W=F.wid/2;E.B=B;E.st=B.k==='stadium';E.C=C;E.team=[[],[]];E.keep=[null,null];E.nOut=[0,0];E.goals=[];E.label=C.fin?'the final':'a league match';
  for(const t of [0,1]){const tm=t?C.b:C.a,P=c.filter(o=>o.__spT===t).sort((a,b)=>tm.sq.indexOf(a.spec.name)-tm.sq.indexOf(b.spec.name)).slice(0,SP_SQ);if(P.length<2)return false;
   P.forEach((o,i)=>{E.team[t].push(o);evOwn(E,o,'playing for '+spThe(tm));o.__evT=t;o.__evI=i;if(i===0)E.keep[t]=o;spBib(o,tm.c,tm.c2,i===0);});E.nOut[t]=P.length-1;}
  const rf=c.find(o=>o.__spT===2);if(rf){evOwn(E,rf,'refereeing the match');E.ref=rf;rf.__evT=2;}
  E.score=[0,0];E.half=1;E.maxT=opts.time||190;E.pt=0;E.kickT=0;E.ball=ballMake(F.c.x,F.c.z);this.kickoff(E,0);return true;},
 final(E){E.phase='final';E.t=T;spWhistle(3);const w=E.score[0]>E.score[1]?0:E.score[1]>E.score[0]?1:null;for(const t of [0,1])for(const o of spIn(E,t)){o.target=null;o.run=false;o.lifeAnim='idle';if(w===t)lpSet(o,'cheer');else if(w==null)lpSet(o,'clap');}spCheer(E,w,4.5);spRoar(E.crowd?Math.min(1,E.crowd/30):.2);},
 tick(E,dt){const F=E.F,K=this;E.t0=T;                                           // a match is as long as it is; the hour-glass of the small games is turned over each time
  if(E.phase==='gather'){const all=E.team[0].concat(E.team[1]).filter(o=>E.parts.includes(o));if(all.every(o=>evNear(o,o.__evS.x,o.__evS.z,.9))||T-E.t>(E.pt?9:34)){E.phase='play';E.t=T;E.kickT=T+.8;spWhistle(1);if(!E.pt){const m=spMem();if(E.C.k)m.sl=E.C.k;}}return;}
  const b=E.ball;ballStep(b,dt);
  if(E.phase==='goal'){if(T-E.t>3.4){if(E.golden||E.pt>=E.maxT)K.final(E);else K.kickoff(E,1-E.lastT);}return;}
  if(E.phase==='half'){if(T-E.t>10)K.kickoff(E,1);return;}
  if(E.phase==='final'){if(T-E.t>5)evEnd(E);return;}
  E.pt+=dt;const bp=b.p,rx=bp.x-F.c.x,rz=bp.z-F.c.z,al=rx*F.ax.x+rz*F.ax.z,la=rx*F.lat.x+rz*F.lat.z,gy=gY(bp.x,bp.z);
  if(E.pend&&T>=E.pend.t){const k=E.pend;E.pend=null;if(k.o.alive&&evNear(k.o,bp.x,bp.z,1.25)){ballKick(b,k.x,k.z,k.time,k.lift);E.last=k.o;E.shot=k.shot||null;try{sfxAt('thud',.3,bp);}catch(e){}}}
  const put=(a,l)=>{const q=fAt(F,a,l);bp.set(q.x,gY(q.x,q.z)+b.r,q.z);b.v.set(0,0,0);E.shot=null;};
  /* the keeper gets something on it, or does not */
  if(E.shot&&!E.shot.done){const kp=E.keep[1-E.shot.t];if(kp&&E.parts.includes(kp)&&Math.hypot(kp.g.position.x-bp.x,kp.g.position.z-bp.z)<1.2&&bp.y<gy+1.7){E.shot.done=1;if(E.shot.save){const dir=E.shot.t?-1:1,q=fAt(F,al-dir*Rn(3,5.2),clamp(la+Rn(-2.4,2.4),-E.W+.7,E.W-.7));ballKick(b,q.x,q.z,.85,Rn(2,3.4));E.last=kp;E.shot=null;lpSet(kp,'hold');kp.__lpEnd=T+1.1;E.saves=(E.saves||0)+1;try{sfxAt('thud',.4,bp);}catch(e){}if(Math.random()<.4)evSay(kp,pick(['Mine!','Not today!','Got it!']),1.6);}}}
  if(Math.abs(al)>E.L){if(E.shot&&Math.abs(la)<F.gw&&bp.y<gy+F.gh){const t=al>0?0:1;E.score[t]++;E.lastT=t;E.phase='goal';E.t=T;b.v.multiplyScalar(.2);const tm=spIn(E,t),sc=(E.last&&E.last.__evT===t&&E.parts.includes(E.last))?E.last:tm[tm.length-1];
     for(const o of tm){o.target=null;o.lifeAnim='idle';lpSet(o,'cheer');}if(sc){E.goals.push([spNm(sc),t]);evSay(sc,pick(['GOAL!','Get in!','Yes!','That is how it is done!']),2.2);}spWhistle(1);const n=spCheer(E,t,3);spRoar(Math.min(1,n/24));E.shot=null;return;}
    put(Math.sign(al)*(E.L-1.1),clamp(la,-1.8,1.8));}
  else if(Math.abs(la)>E.W+.5)put(clamp(al,-E.L+1,E.L-1),Math.sign(la)*(E.W-.4));
  if(E.half===1&&E.pt>=E.maxT/2){E.half=2;E.phase='half';E.t=T;spWhistle(2);for(const t of [0,1]){const dir=t?-1:1;spIn(E,t).forEach((o,i)=>{o.run=false;const s=fAt(F,-dir*(1.6+i*.8),E.W-.5);evGo(o,s.x,s.z,false);});}b.v.set(0,0,0);return;}
  if(E.pt>=E.maxT&&!E.golden){if(E.C.fin&&E.score[0]===E.score[1]){E.golden=1;E.maxT+=55;}else{K.final(E);return;}}
  if(E.golden&&E.pt>=E.maxT){K.final(E);return;}
  let kicker=null,kd=.85;
  for(const t of [0,1]){const dir=t?-1:1,tm=spIn(E,t),own=-dir*E.L,kp=E.keep[t],hasK=!!kp&&tm.includes(kp),m=Math.max(1,E.nOut[t]);let ch=null,cd=1e9;
   for(const o of tm){if(o===kp&&tm.length>1)continue;const d=Math.hypot(o.g.position.x-bp.x,o.g.position.z-bp.z);if(d<cd){cd=d;ch=o;}}
   if(hasK&&ch!==kp){const dk=Math.hypot(kp.g.position.x-bp.x,kp.g.position.z-bp.z);if(Math.abs(al-own)<2.2&&Math.abs(la)<2.2&&dk<cd+.5){ch=kp;cd=dk;}}
   for(const o of tm){o.moveAnim=null;if(o===ch){if(cd>.7)evGo(o,bp.x,bp.z,true);if(cd<kd||(cd<.85&&Math.random()<.5)){kd=cd;kicker=o;}continue;}
    let h,near=1;if(o===kp){h=fAt(F,own+dir*.6,clamp(la*.55,-1,1));near=.4;}
    else{const j=o.__evI,u=m>1?(j-1)/(m-1):.5;h=fAt(F,clamp(al*.6+dir*(-2.6+u*4.8),-E.L+.9,E.L-.9),clamp(la*.3+((j%2)?1:-1)*(1+u*.8),-E.W+.6,E.W-.6));}
    if(!evNear(o,h.x,h.z,near))evGo(o,h.x,h.z,Math.hypot(o.g.position.x-h.x,o.g.position.z-h.z)>3);else if(!o.target)evFace(o,bp.x,bp.z);}}
  if(E.ref&&E.parts.includes(E.ref)&&T>(E.refT||0)){E.refT=T+.7;const s=fAt(F,clamp(al-1.2,-E.L+.9,E.L-.9),clamp(la+(la>0?-2:2),-E.W+.5,E.W-.5));if(!evNear(E.ref,s.x,s.z,1.2))evGo(E.ref,s.x,s.z,Math.hypot(E.ref.g.position.x-s.x,E.ref.g.position.z-s.z)>3.5);else if(!E.ref.target)evFace(E.ref,bp.x,bp.z);}
  if(kicker&&!E.pend&&T>E.kickT&&bp.y<gy+.5){const t=kicker.__evT,dir=t?-1:1,gAl=dir*E.L,dG=Math.abs(gAl-al),tm=spIn(E,t).filter(o=>o!==kicker&&o!==E.keep[t]),sk=spSkill(kicker)+(t?0:.06);
   const ahead=tm.filter(q=>(((q.g.position.x-F.c.x)*F.ax.x+(q.g.position.z-F.c.z)*F.ax.z)-al)*dir>1.2);let q,time,lift,shot=null;
   if(kicker===E.keep[t]){q=fAt(F,al+dir*Rn(3.8,5.6),Rn(-2.1,2.1));time=.9;lift=Rn(2.8,3.8);}
   else if(T>(E.shotT||0)&&(dG<3.6||(dG<5&&Math.random()<.2))){E.shotT=T+Rn(8,12);q=fAt(F,gAl+dir*.8,Rn(-1,1)*(1.8-sk*.45));time=clamp(dG/10,.35,.85);lift=Rn(.9,3);const kp=E.keep[1-t];shot={t,save:!!kp&&E.parts.includes(kp)&&Math.random()<clamp(.78+(spSkill(kp)-sk)*.2,.55,.93),done:0};E.shots=(E.shots||0)+1;}
   else if(ahead.length&&Math.random()<.68){const p=pick(ahead);q={x:p.g.position.x+F.ax.x*dir*1.2,z:p.g.position.z+F.ax.z*dir*1.2};time=clamp(Math.hypot(q.x-bp.x,q.z-bp.z)/7,.45,1.2);lift=Rn(.8,2.6);}
   else{q=fAt(F,al+dir*Rn(2,3.2),clamp(la+Rn(-1.5,1.5),-E.W+.8,E.W-.8));time=.65;lift=.5;}
   kicker.target=null;evFace(kicker,q.x,q.z);lpSet(kicker,'kick');kicker.__lpT=T;E.pend={o:kicker,t:T+.18,x:q.x,z:q.z,time,lift,shot};E.kickT=T+.55;}},
 finish(E){const C=E.C,ga=E.score[0],gb=E.score[1],m=spMem(),B=SPT.B;E.done=1;const fans=B?spAt(B).filter(o=>SP_FAN.test(o.life.why)):[];const crowd=Math.max(E.crowd||0,fans.length);
  const w=ga>gb?C.a:gb>ga?C.b:null,lo=w===C.a?C.b:C.a,by={};for(const g of E.goals)by[g[0]]=(by[g[0]]||0)+1;let star='',sn=0;for(const k in by)if(by[k]>sn){sn=by[k];star=k;}
  const pen=spResult(C,ga,gb,E),ch=E.champ,at=E.st?' at the stadium':' on the playing field';
  if(!C.fin)try{drama(w?spThe(w).replace(/^./,c=>c.toUpperCase())+' beat '+spThe(lo)+' '+Math.max(ga,gb)+'–'+Math.min(ga,gb)+at+(crowd>=3?', in front of '+crowd:'')+'.'+(star&&sn>=2?' '+star+' scored '+(sn===2?'twice.':sn+'.'):star?' '+star+' got '+(ga+gb>1?'one of the goals.':'the goal.'):''):spThe(C.a).replace(/^./,c=>c.toUpperCase())+' and '+spThe(C.b)+' drew '+ga+'–'+gb+at+(crowd>=3?', in front of '+crowd:'')+'.'+(ga+gb===0?' Nobody will talk about it.':''));}catch(e){}
  /* the gate money and the prize: the winners more than the losers, and something for whoever kept it fair */
  try{const pot=(C.gate||0)+4,W1=ch?(ch===C.a?0:1):w?(w===C.a?0:1):-1;for(const t of [0,1]){const tm=spIn(E,t),sh=pot*(W1<0?.5:W1===t?.62:.38)/Math.max(1,tm.length+1);for(const o of tm){o.spec.coin=+(clsCoin(o)+sh).toFixed(1);if(W1===t)o.spec.wins=(o.spec.wins||0)+1;o.spec.fit=Math.min(30,(o.spec.fit||0)+.3);npcNeeds(o).rest=Math.max(0,npcNeeds(o).rest-8);}
    const co=SPT.nm.get(t?C.b.co:C.a.co);if(co)co.spec.coin=+(clsCoin(co)+sh).toFixed(1);}if(E.ref)E.ref.spec.coin=+(clsCoin(E.ref)+1.5).toFixed(1);}catch(e){}
  for(const o of fans){const n=npcNeeds(o);n.social=Math.min(100,n.social+12);const mine=o.life.why.slice(-1)==='H'?C.a:C.b;if((ch||w)===mine)n.social=Math.min(100,n.social+6);}
  if(ch)try{jobReact(E,'It was the final of the league: '+spThe(ch)+' are the champions.');}catch(e){}
  m.pl=(m.pl||0)+1;SPT.leave=T+110;spLog('end',C.a.s,C.b.s,ga,gb,crowd,E.shots||0,E.saves||0);saveSoon();}};
/* kick-off: whoever of the two sides has got there plays; with too few, it waits a little, and then it is put off */
function spKickoff(){const C=SPT.call,B=SPT.B;if(!C||!B||SPT.M)return;const P=new Set(),n=[0,0];
 for(const t of [0,1])for(const nm of (t?C.b:C.a).sq){const o=SPT.nm.get(nm);if(!o||!o.alive||!evFree(o)||Math.hypot(o.g.position.x-B.x,o.g.position.z-B.z)>(T>C.ko+60?70:26))continue;o.__spT=t;P.add(o);n[t]++;}
 const late=T-C.ko;if(Math.min(n[0],n[1])<(late>150?2:3)){if(late>240){spLog('off',C.a.s,C.b.s,n[0],n[1]);SPT.call=null;SPT.leave=T+60;}return;}
 const rf=people().find(o=>o.spec.role==='referee'&&evFree(o)&&Math.hypot(o.g.position.x-B.x,o.g.position.z-B.z)<26);if(rf){rf.__spT=2;P.add(rf);}
 if(VLF.games.size>=2){const old=[...VLF.games].find(g=>g.k!=='league');if(old)try{evEnd(old,true);}catch(e){}}
 SPT.pick=P;let E=null;try{E=evStart('league',{C,time:SPT.time||0});}finally{SPT.pick=null;}if(!E){C.ko=T+6;return;}SPT.M=E;SPT.call=null;spLog('ko',C.a.s,C.b.s,n[0],n[1],rf?1:0);}
/* you asked for a match */
function spKick(){if(!SPT.B||SPT.M||SPT.call||spMem().tm.length<2)return false;return spCall('you',75,'');}

/* ---------- once a second ---------- */
function spTick(){if(RT<SPT.t)return;SPT.t=RT+1;if(SPT.M&&SPT.M.B&&T>(SPT.clr||0)){SPT.clr=T+3;try{spClear(SPT.M.B);}catch(e){}}let B=null,F=null;const st=[];for(const q of BLD.list){if(q.k==='stadium'){if(q.stage>=3)st.push(q);if(q.stage>=5&&!B)B=q;}else if(q.k==='field'&&q.stage>=5&&!F)F=q;}SPT.st=st;
 /* the stadium when there is one, else the playing field; and no moving house in the middle of a match */
 const cur=SPT.B;if(!((SPT.M||SPT.call)&&cur&&cur.stage>=5&&BLD.list.includes(cur))){SPT.B=B||F;SPT.S=!!B;}B=SPT.B;
 if(!B||(SPT.M&&SPT.M.B!==B)){if(SPT.M&&!SPT.M.over)try{evEnd(SPT.M,true);}catch(e){}SPT.M=null;SPT.call=null;if(!B)return;}
 if(SPT.M&&SPT.M.over){if(!SPT.M.done){spLog('void');SPT.leave=T+60;}SPT.M=null;}
 if(!running||S.dead||window.__NOAUTO)return;let ok=true;try{ok=WORLDOK.ready&&!WORLDOK.loading;}catch(e){}if(!ok)return;if(!SPT.t0){SPT.t0=RT;return;}if(RT-SPT.t0<4)return;
 const m=spMem(),now=NOW();
 if(m.tm.length<2){if(RT>SPT.dT){SPT.dT=RT+20;try{spFound();}catch(e){softErr('sport found',e);}}m.t=now;return;}
 if(SPT.S&&m.v==='field'){m.v='stadium';try{drama('The stadium is finished, and the league has moved in. No more standing in the mud on the touch-line.',true,'🏟️');}catch(e){}saveSoon();}else if(!m.v){m.v=SPT.S?'stadium':'field';}
 /* the matches that were played while you were away: one for every five hours, three at most, and never the final */
 if(!SPT.aw){SPT.aw=1;try{spDraft();const gap=m.t?now-m.t:0;let n=clamp(Math.floor(gap/(5*36e5)),0,3);while(n-->0){const fx=spFixture(m);if(!fx||fx.fin)break;spSim({a:fx.a,b:fx.b,idx:fx.idx,fin:0});}}catch(e){softErr('sport away',e);}SPT.dT=RT+20;}
 m.t=now;
 if(RT>SPT.dT){SPT.dT=RT+20;try{spDraft();}catch(e){softErr('sport draft',e);}}
 if(!SPT.hT)SPT.hT=T+14;else if(T>SPT.hT){SPT.hT=T+Rn(16,26);try{spHire();}catch(e){softErr('sport hire',e);}}
 /* the hours of the day */
 if(!SPT.M&&!SPT.call){const R=routine(),h=R.hr;for(const s of spSlots()){if(h>=s-.14&&h<s+.05){const k=R.key+'|'+s;if(m.sl!==k&&SPT.slotK!==k){SPT.slotK=k;if(!spFoul())spCall('slot',Math.max(50,(s-h)*3600),k);}break;}}}
 const C=SPT.call,E=SPT.M;
 if(C||E){try{spRouse();}catch(e){softErr('sport rouse',e);}}
 if(C&&T>=C.ko)try{spKickoff();}catch(e){softErr('sport kick-off',e);SPT.call=null;}
 const inG=spAt(B),wh=SPT.S?'in the stand':'on the touch-line';
 /* nobody leaves before the whistle; the sides warm up; the bench frets */
 let fans=0;for(const o of inG){const l=o.life,w=l.why;if(SP_FAN.test(w)){fans++;if(C||(E&&E.phase!=='final')){if(l.until-T<12)l.until=T+Rn(14,24);l.label=E?(E.phase==='half'?wh+', at half-time':pick(['watching the match','watching the match',SPT.S?'on the edge of their seat':'on their toes'])):wh+', waiting for kick-off';}
    const X=C||(E&&E.C);if(X&&SPT.S&&o.__spP!==X.id){o.__spP=X.id;if(clsCoin(o)>=1&&!isKid(o)){o.spec.coin=+(clsCoin(o)-1).toFixed(1);X.gate=(X.gate||0)+1;}}}
   else if(SP_WARM.test(w)){if(C&&l.until-T<8)l.until=T+Rn(10,18);if(T>(o.__spD||0)){o.__spD=T+Rn(2,3.6);if(Math.random()<.5){lpSet(o,'stretch');o.__lpEnd=0;o.lifeAnim='idle';l.label='stretching before the match';}else{const m=pick(['jump','jab','roll','jump']);o.lpose=null;vAnim(o,m,'idle');l.label=m==='jump'?'jumping on the spot':'warming up before the match';}}}
   else if(SP_BENCH.test(w)||w==='refwait'||w==='groundw'){if((C||E)&&l.until-T<8)l.until=T+Rn(10,18);if(E&&SP_BENCH.test(w)&&T>(o.__spD||0)&&!o.lpose){o.__spD=T+Rn(4,8);vAnim(o,pick(['talk','fold','interact']),'fold');l.label=pick(['shouting from the touch-line','on the touch-line, arms folded','pointing at somebody who is not listening']);}}}
 if(E){E.crowd=Math.max(E.crowd||0,fans);if(E.phase==='play'&&fans>=14&&!SPT.wave&&T>SPT.wT&&Math.random()<.02){SPT.wave={t:T,d:Math.random()<.5?1:-1};SPT.wT=T+90;}}
 /* the whistle has gone: the warm-up poses come off, and everybody goes home, not all at once */
 if(!C&&!E){for(const o of inG){const l=o.life;if(l.until-T>45)l.until=T+Rn(3,40);if(o.lpose==='stretch')o.lpose=null;if(SP_FAN.test(l.why)&&!/^(making|heading)/.test(l.label||''))l.label=pick(['talking the match over '+wh,'in no hurry to go home',SPT.S?'making for the gate':'heading off']);}}
 if(T>SPT.bT){SPT.bT=T+3;for(const o of people()){if(o.__bib&&!o.__ev)spBibOff(o);if(o.lpose==='stretch'&&!(o.life&&o.life.act==='bgo'&&SP_WARM.test(o.life.why||'')&&o.life.stage==='do'))o.lpose=null;}}}
{const _vt=vlLifeTick;vlLifeTick=function(dt){_vt.apply(this,arguments);try{spTick();}catch(e){softErr('sport',e);}};}
/* the wave goes round the stand: each one up for a moment, when it reaches their seat */
function spWave(){const Wv=SPT.wave,B=SPT.B;if(!Wv)return;if(!B||!SPT.M||T-Wv.t>9){SPT.wave=null;return;}if(RT<(Wv.n||0))return;Wv.n=RT+.1;const P=2*(2*SP_RX+SP_ZF-SP_ZB),at=(T-Wv.t)*9;
 for(const o of spAt(B)){if(!SP_FAN.test(o.life.why)||!o.__spQ||o.__spWv===Wv.t)continue;let s=spRingS(o.__spQ.x,o.__spQ.z)-2*SP_RX;if(s<0)s+=P;if(Wv.d<0)s=(P-2*SP_RX)-s;if(at>=s){o.__spWv=Wv.t;lpSet(o,'cheer');o.__lpEnd=T+.9;}}}
{const f=updObjects;updObjects=function(dt){const r=f.apply(this,arguments);try{if(SPT.gt.size)spGates();if(SPT.in.size)spWalks();if(SPT.wave)spWave();}catch(e){}return r;};}

/* ---------- athletes train on the pitch of the stadium when nothing is on, and keep off whichever pitch has a match ---------- */
{const A=NR.athlete;if(A){const g=A.go;A.go=function(o,l){g.call(A,o,l);try{const B=SPT.B;if(!B)return;const on=!!(SPT.M||SPT.call);
   if(on&&l.lap&&bldInside(B,l.lap[0].x,l.lap[0].z,1.5)){const h=nearHome(o,1.6,3.2),a={x:h[0],z:h[1]},b={x:h[0]+(h[0]>o.g.position.x?-3:3),z:h[1]};l.lap=[a,b];vSetGo(o,a.x,a.z,'heading out to train');}
   else if(!on&&SPT.S&&Math.random()<.65){const F=spField(B),la=Rn(-SP_WD+.8,SP_WD-.8),a=fAt(F,-SP_L+1,la),b=fAt(F,SP_L-1,la);l.lap=[a,b];vSetGo(o,a.x,a.z,'heading to the stadium to train');}}catch(e){softErr('sport train',e);}};}}
/* while the league has the playing field, the kick-abouts and the foot races find other ground */
{const _ef=bldEventField;bldEventField=function(use,len,wid){try{const B=SPT.B;if(use==='field'&&B&&B.k==='field'&&(SPT.M||SPT.call)&&bldOne('field')===B)return null;}catch(e){}return _ef.apply(this,arguments);};}

/* ---------- the scoreboard and the lamps ---------- */
function spBoardKey(){const m=spMem(),E=SPT.M,C=SPT.call;if(E&&!E.over)return 'M|'+E.C.a.s+'|'+E.C.b.s+'|'+E.score[0]+'|'+E.score[1]+'|'+E.C.a.c+'|'+E.C.b.c;if(C)return 'C|'+C.a.s+'|'+C.b.s+'|'+C.a.c+'|'+C.b.c;const r=m.res[0];if(r&&NOW()-r[4]<20*6e4){const a=spTeam(r[0]),b=spTeam(r[1]);if(a&&b)return 'M|'+a.s+'|'+b.s+'|'+r[2]+'|'+r[3]+'|'+a.c+'|'+b.c;}
 if(m.tm.length>=2){const fx=m.fin&&m.fin.length===2?[spTeam(m.fin[0]),spTeam(m.fin[1])]:(()=>{for(let i=m.nx;i<m.fx.length;i++)if(m.fx[i][2]<0)return [spTeam(m.fx[i][0]),spTeam(m.fx[i][1])];return null;})();if(fx&&fx[0]&&fx[1])return 'N|'+fx[0].s+'|'+fx[1].s+'|'+fx[0].c+'|'+fx[1].c;}return 'X';}
function spBoardDraw(Q,key){const x=Q.x,p=key.split('|');x.fillStyle='#14171b';x.fillRect(0,0,256,64);x.textBaseline='middle';x.textAlign='center';
 if(p[0]==='X'){x.fillStyle='#ffd88a';x.font='800 26px Nunito,system-ui,sans-serif';x.fillText('STADIUM',128,34);Q.t.needsUpdate=true;return;}
 const sc=p[0]==='M',ca=p[sc?5:3],cb=p[sc?6:4];x.fillStyle=ca;x.fillRect(6,46,84,10);x.fillStyle=cb;x.fillRect(166,46,84,10);x.fillStyle='#f3efe6';x.font='800 27px Nunito,system-ui,sans-serif';x.fillText(p[1],48,25);x.fillText(p[2],208,25);
 x.fillStyle='#ffd24a';if(sc){x.font='900 40px Nunito,system-ui,sans-serif';x.fillText(p[3]+' : '+p[4],128,32);}else{x.font='800 22px Nunito,system-ui,sans-serif';x.fillText(p[0]==='C'?'SOON':'NEXT',128,24);x.fillText('v',128,48);}Q.t.needsUpdate=true;}
function spLampGeo(B){const P=[],hw=B.hw,hd=B.hd;for(const sx of [-1,1])for(const sz of [-1,1]){const g=new THREE.BoxGeometry(.86,.42,.06).toNonIndexed();g.rotateY(Math.atan2(-sx,-sz));g.translate(sx*(hw-.5)-sx*.19,6.48,sz*(hd-.5)-sz*.19);const a=g.attributes.position.array;for(let i=0;i<a.length;i++)P.push(a[i]);g.dispose();}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeBoundingSphere();return g;}
TW_FXK.stadium=B=>{const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d'),t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.minFilter=THREE.LinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=false;
 const Q={c,x,t,key:''},bm=new THREE.MeshBasicMaterial({map:t,toneMapped:false}),bg=new THREE.PlaneGeometry(4.6,1.3),board=new THREE.Mesh(bg,bm);board.position.set(0,4.8,-B.hd+.235);
 const lg=spLampGeo(B),lm=new THREE.MeshBasicMaterial({color:0xfff2cc,toneMapped:false}),lamps=new THREE.Mesh(lg,lm);
 const pg=new THREE.PlaneGeometry(SP_L*2+2.4,SP_WD*2+2),pm=new THREE.MeshBasicMaterial({color:0xfff0c8,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}),pool=new THREE.Mesh(pg,pm);pool.rotation.x=-Math.PI/2;pool.position.set(0,.12,SP_ZC);pool.visible=false;pool.renderOrder=2;
 for(const q of [board,lamps,pool])B.g.add(q);spBoardDraw(Q,'X');
 return {own:[bg,bm,t,lg,lm,pg,pm],extra:[board,lamps,pool],far:120,k:-1,o:-1,tick(F,dt){if(RT<(F.gT||0))return;F.gT=RT+.5;const key=B.stage>=5?spBoardKey():'X';if(key!==Q.key){Q.key=key;spBoardDraw(Q,key);}
   const nt=W.night||0,busy=!!(SPT.M||SPT.call||T<SPT.leave),on=MD.pw&&nt>.25&&busy,k=on?1:.16+.2*(1-nt),bk=.5+.5*nt;if(Math.abs(k-F.k)>.02){F.k=k;lm.color.setRGB(k,k*.95,k*.8);}if(Math.abs(bk-(F.b||0))>.02){F.b=bk;bm.color.setScalar(bk);}
   const op=on?.13*clamp((nt-.25)/.4,0,1):0;if(Math.abs(op-F.o)>.004){F.o=op;pm.opacity=op;pool.visible=op>.005;}}};};

/* ---------- what tapping the stadium says, and the button to ask for a match ---------- */
{const _bi=bldInfo;bldInfo=function(B){const I=_bi.apply(this,arguments);try{if(B&&B===SPT.B&&B.stage>=5&&I&&Array.isArray(I.l)){const m=spMem(),E=SPT.M,C=SPT.call;
   if(m.tm.length<2){if(SPT.S)I.l.push('The village is still too small for a league. The teams will be founded when there are enough grown-ups to fill them.');return I;}
   if(E&&!E.over)I.l.push('On now'+(E.C.fin?', the final':'')+': '+E.C.a.n+' '+E.score[0]+'–'+E.score[1]+' '+E.C.b.n+(E.phase==='half'?' at half-time':E.half===2?', second half':', first half')+'.'+(E.crowd?' '+E.crowd+' watching.':''));
   else if(C)I.l.push((C.fin?'The final: ':'')+C.a.n+' v '+C.b.n+' kicks off in a few minutes.');
   else{const fx=spFixture(m),nx=spNext();if(fx)I.l.push('Next'+(fx.fin?', the final':'')+': '+fx.a.n+' v '+fx.b.n+', '+(nx[1]?'tomorrow ':'')+'at '+spHr(nx[0])+'.');const r=m.res[0];if(r){const a=spTeam(r[0]),b=spTeam(r[1]);if(a&&b)I.l.push('Last result: '+a.n+' '+r[2]+'–'+r[3]+' '+b.n+'.');}}
   I.l.push('Season '+m.se+(m.fin?': the final is next.':', '+m.fx.filter(f=>f[2]>=0).length+' of '+m.fx.length+' matches played.'));
   spTable(m).forEach((t,i)=>I.l.push((i+1)+'. '+t.n+': '+(t.w*3+t.d)+' points (won '+t.w+', drew '+t.d+', lost '+t.l+')'+(t.ti?' · '+t.ti+(t.ti>1?' titles':' title'):'')));
   if(m.ch.length){const t=spTeam(m.ch[0][1]);if(t)I.l.push('Champions of season '+m.ch[0][0]+': '+t.n+'.');}
   if(!SPT.S)I.l.push('The league plays here until the village has a stadium.');else if(!MD.pw)I.l.push('No power plant yet: the lamps stay dark, and late matches are played by moonlight.');}}catch(e){}return I;};}
{const _bc=bldCard;bldCard=function(B){_bc.apply(this,arguments);try{if(!B||B!==SPT.B||B.stage<5||spMem().tm.length<2)return;const d=document.getElementById('bldCard'),bl=d&&d.querySelector('.bl');if(!bl)return;const b=document.createElement('button'),busy=!!(SPT.M||SPT.call);
   b.textContent=SPT.M?'⚽ A match is being played':SPT.call?'⚽ The teams are on their way':'⚽ Kick off a match now';b.style.cssText='width:100%;min-height:42px;border:none;border-radius:12px;padding:10px;margin:2px 0 4px;background:rgba(90,170,100,.34);color:#fff;font:800 14px Nunito,system-ui'+(busy?';opacity:.55':'');
   b.onclick=ev=>{ev.stopPropagation();if(SPT.M||SPT.call)return;try{audioInit();}catch(_){}let ok=false;try{ok=spKick();}catch(err){softErr('sport ask',err);}b.textContent=ok?'⚽ The teams are on their way':'⚽ The teams cannot make it just now';b.style.opacity=.55;};bl.appendChild(b);}catch(e){}};}
