/* ================= 13e: everybody has somewhere to be =================
   A big village used to live round one fire: everyone ate, rested, danced and played at the camp, all the woodcutters shared one block and all the gardeners one bed,
   and forty people prayed on the same two steps of grass. Now each part of the village has a fire of its own with seats and a chopping block, every spot has room for one,
   and whoever finds a place full does what a person would: goes home, asks a neighbour, or finds another place. A small village still lives round the camp. */
const PLC={L:[],t:0,n:0,no:new Set(),mat:null,flM:null,glM:null,flG:null,lit:0,colT:-1,col:[],log:[]};
function plcMem(){return mem.hearths=Array.isArray(mem.hearths)?mem.hearths.filter(q=>Array.isArray(q)&&isFinite(q[0]+q[1])).slice(0,12):[];}
/* where somebody is, or is on the way to */
function plcAt(q){return q.target||q.g.position;}
function plcNear(x,z,r,o,f){let n=0;for(const q of people()){if(q===o||!q.alive||q.held||q.air||q.carried||q.g.visible===false)continue;const p=plcAt(q);if((p.x-x)**2+(p.z-z)**2<r*r&&(!f||f(q)))n++;}return n;}
function plcSolid(x,z,r){if(solShut(x,z,r))return true;for(const c of solidObstacles())if(!c.f&&(x-c.x)**2+(z-c.z)**2<(c.r+r)*(c.r+r))return true;try{if(bldAt(x,z,r+.1))return true;}catch(e){}for(const h of HOMES.values()){const dx=h.pos.x-x,dz=h.pos.z-z;if(dx*dx+dz*dz<(.95+r)*(.95+r))return true;}return false;}
function plcWet(x,z,r){return Math.hypot(x-POND.pos.x,z-POND.pos.z)<(POND.rEff||POND.r)+r||(LAKEC.ok&&Math.hypot(x-LAKE.pos.x,z-LAKE.pos.z)<LAKE.r+r);}
/* the nearest free bit of ground: nobody on it or heading for it, nothing standing there */
function plcSpot(o,x,z,gap,max){gap=gap||.85;for(let i=0;i<(max||46);i++){const a=i*2.39996+(o.id||0),r=i?.42*Math.sqrt(i)*gap*1.15:0,px=x+Math.sin(a)*r,pz=z+Math.cos(a)*r;if(Math.hypot(px,pz)>WR-1.2||plcWet(px,pz,.35)||plcSolid(px,pz,.22))continue;if(!plcNear(px,pz,gap,o))return [px,pz];}return null;}

/* ---------- the fires of the neighbourhoods ---------- */
function plcHomes(){const out=[],seen=new Set();for(const o of people()){const h=o.spec.home;if(!h||o.spec.visitor||!isFinite(h.x+h.z))continue;const k=Math.round(h.x/2)+','+Math.round(h.z/2);if(seen.has(k))continue;seen.add(k);out.push(h);}return out;}
function plcOpen(x,z){if(!vlOpen(x,z,2.7)||plcWet(x,z,3.2))return false;let lo=1e9,hi=-1e9;for(let i=0;i<8;i++){const a=i/8*TAU,px=x+Math.sin(a)*2.5,pz=z+Math.cos(a)*2.5;if(bldAt(px,pz,.9))return false;const y=gY(px,pz);lo=Math.min(lo,y);hi=Math.max(hi,y);}return hi-lo<1.1&&!bldAt(x,z,.9);}
function plcGrow(max){const H=plcHomes(),M=plcMem();if(H.length<14)return 0;const want=Math.min(10,Math.floor(H.length/12)),c=CAMP.pos;let made=0;
 while(M.length<want&&made<max){const U=H.filter(h=>!PLC.no.has(h)&&Math.hypot(h.x-c.x,h.z-c.z)>13&&!M.some(q=>Math.hypot(h.x-q[0],h.z-q[1])<13));if(U.length<4)break;let best=null;for(const h of U){const G=U.filter(q=>Math.hypot(q.x-h.x,q.z-h.z)<11);if(!best||G.length>best.length)best=G;}if(best.length<3)break;
  const cx=best.reduce((a,h)=>a+h.x,0)/best.length,cz=best.reduce((a,h)=>a+h.z,0)/best.length;let at=null;for(let i=0;i<150&&!at;i++){const a=i*2.39996,r=.95*Math.sqrt(i),x=cx+Math.sin(a)*r,z=cz+Math.cos(a)*r;if(Math.hypot(x-c.x,z-c.z)<11||M.some(q=>Math.hypot(x-q[0],z-q[1])<11))continue;if(plcOpen(x,z))at=[+x.toFixed(1),+z.toFixed(1)];}
  if(!at){for(const h of best)PLC.no.add(h);continue;}M.push(at);plcMake(at);made++;}
 if(made)plcTrample();return made;}
function plcMerge(P){let n=0;for(const q of P){if(q.g.index){const g=q.g.toNonIndexed();q.g.dispose();q.g=g;}n+=q.g.attributes.position.count;}const pos=new Float32Array(n*3),nor=new Float32Array(n*3),col=new Float32Array(n*3);let i=0;const m=new THREE.Matrix4(),qt=new THREE.Quaternion(),e=new THREE.Euler(),v=new THREE.Vector3(),one=new THREE.Vector3(1,1,1);
 for(const q of P){e.set(q.r[0],q.r[1],q.r[2],'YXZ');qt.setFromEuler(e);v.set(q.p[0],q.p[1],q.p[2]);m.compose(v,qt,q.s?new THREE.Vector3(...q.s):one);q.g.applyMatrix4(m);const c=LC(q.c),A=q.g.attributes;pos.set(A.position.array,i*3);nor.set(A.normal.array,i*3);for(let k=0;k<A.position.count;k++){col[(i+k)*3]=c.r;col[(i+k)*3+1]=c.g;col[(i+k)*3+2]=c.b;}i+=A.position.count;q.g.dispose();}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.computeBoundingSphere();return g;}
function plcMake(at){const x=at[0],z=at[1],y0=gY(x,z),sd=hashStr(x+','+z)%628/100,rnd=i=>(hashStr(sd+':'+i)%1000)/1000,P=[],put=(g,c,p,r,s)=>P.push({g,c,p,r:r||[0,0,0],s}),dy=(a,b)=>gY(x+a,z+b)-y0;
 for(let i=0;i<10;i++){const a=i/10*TAU,px=Math.sin(a)*.5,pz=Math.cos(a)*.5;put(new THREE.DodecahedronGeometry(.12,0),['#8d8a82','#7d7a73','#9a968c'][i%3],[px,dy(px,pz)+.05,pz],[rnd(i)*3,rnd(i+20)*3,0],[1.3,.75,1]);}
 for(let i=0;i<4;i++){const a=i/4*TAU+sd;put(new THREE.CylinderGeometry(.045,.055,.62,6),'#5e4129',[Math.sin(a)*.13,.16,Math.cos(a)*.13],[.95,a+Math.PI,0]);}
 const seats=[],n=5;for(let i=0;i<n;i++){const a=i*TAU/n+sd,sx=Math.sin(a)*1.68,sz=Math.cos(a)*1.68,yaw=Math.atan2(-sx,-sz),h=dy(sx,sz);put(new THREE.CylinderGeometry(.2,.21,1.1,9),i%2?'#5e4129':'#664730',[sx,h+.21,sz],[0,yaw,Math.PI/2]);
  for(const k of [-1,1])put(new THREE.CircleGeometry(.195,9),'#c9a874',[sx+Math.cos(yaw)*k*.555,h+.21,sz-Math.sin(yaw)*k*.555],[0,yaw+k*Math.PI/2,0]);seats.push({p:new THREE.Vector3(x+sx,0,z+sz),yaw,by:null});}
 const ba=sd+TAU*.1,bx=Math.sin(ba)*2.95,bz=Math.cos(ba)*2.95,bh=dy(bx,bz);put(new THREE.CylinderGeometry(.24,.26,.42,10),'#5e4129',[bx,bh+.2,bz]);put(new THREE.CircleGeometry(.24,10),'#c9a874',[bx,bh+.413,bz],[-Math.PI/2,0,0]);
 for(let i=0;i<7;i++){const row=i<4?0:1,k=row?i-4:i,la=ba+.33,lx=Math.sin(la)*3+Math.cos(la)*(k-1.5+row*.5)*.17,lz=Math.cos(la)*3-Math.sin(la)*(k-1.5+row*.5)*.17;put(new THREE.CylinderGeometry(.08,.08,.7,6),i%2?'#6b4a2f':'#5e4129',[lx,dy(lx,lz)+.08+row*.15,lz],[Math.PI/2,la,0]);}
 if(!PLC.mat){PLC.mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92,metalness:0});PLC.flM=new THREE.MeshStandardMaterial({color:LC('#ffb347'),emissive:LC('#ff7b1c'),emissiveIntensity:1.8,transparent:true,opacity:.88,depthWrite:false});
  PLC.flG=plcMerge([{g:new THREE.ConeGeometry(.13,.46,7),c:'#ffffff',p:[-.05,.23,0],r:[0,0,0]},{g:new THREE.ConeGeometry(.1,.36,7),c:'#ffffff',p:[.05,.2,.05],r:[0,.4,0]}]);PLC.glM=new THREE.SpriteMaterial({map:lanTex(),color:0xffb070,transparent:true,opacity:.5,depthWrite:false,blending:THREE.AdditiveBlending});}
 const g=new THREE.Group();g.position.set(x,y0,z);const m=new THREE.Mesh(plcMerge(P),PLC.mat);m.castShadow=m.receiveShadow=true;g.add(m);const fl=new THREE.Mesh(PLC.flG,PLC.flM);fl.position.y=.1;fl.visible=false;g.add(fl);const gl=new THREE.Sprite(PLC.glM);gl.position.y=.45;gl.scale.set(3.2,3.2,1);gl.visible=false;g.add(gl);g.userData.noGrass=true;scene.add(g);
 PLC.L.push({x,z,y:y0,g,m,fl,gl,seats,blk:{x:x+bx,z:z+bz},rec:at,fresh:1});PLC.n++;COL.t=-1;try{renderer.shadowMap.needsUpdate=true;}catch(e){}}
function plcDrop(h){const i=PLC.L.indexOf(h);if(i<0)return;PLC.L.splice(i,1);const M=plcMem(),j=M.indexOf(h.rec);if(j>=0)M.splice(j,1);for(const s of h.seats)if(s.by&&s.by.life&&s.by.life.seat===s){try{npcLeave(s.by);s.by.seated=false;}catch(e){}}scene.remove(h.g);h.m.geometry.dispose();PLC.n++;COL.t=-1;saveSoon();}
function plcTrample(){const Z=[];for(const h of PLC.L)if(h.fresh){h.fresh=0;Z.push([new THREE.Vector3(h.x,0,h.z),2.35],[new THREE.Vector3(h.blk.x,0,h.blk.z),.9]);}if(Z.length)try{clearGrass(Z);}catch(e){}}
/* the fires that are lit in the evening, and whenever somebody cooks at one */
function plcFires(){const night=W.night||0,wet=(W.rain||0)>.5;for(const h of PLC.L){const d=Math.hypot(camera.position.x-h.x,camera.position.z-h.z),on=!wet&&(night>.22||h.cook>T)&&d<90;h.on=on;h.fl.visible=on;h.gl.visible=on&&night>.2;}PLC.glM&&(PLC.glM.opacity=.2+night*.38);}
function plcFrame(){if(!PLC.L.length)return;for(const h of PLC.L)if(h.on){const k=(.75+.25*(W.night||0))*(1+Math.sin(T*9+h.x)*.1+Math.sin(T*21+h.z)*.06);h.fl.scale.set(k,k*(1+Math.sin(T*13+h.x)*.14),k);}}
function plcInit(){if(PLC.ready)return;PLC.ready=1;try{for(const q of plcMem())plcMake(q);plcGrow(12);plcTrample();}catch(e){softErr('hearths',e);}}
function plcTick(){if(!running||S.dead)return;if(!PLC.ready){if(WORLDOK.ready&&!WORLDOK.loading&&BLD.ready&&(PLC.w=(PLC.w||0)+1)>40)plcInit();return;}if(RT<PLC.t)return;PLC.t=RT+1;plcFires();
 if(RT>(PLC.t2||0)){PLC.t2=RT+23;try{   // something was built or put down on one: it makes way
   for(const h of PLC.L.slice()){const hit=bldAt(h.x,h.z,2.2)||OBJ.list.some(o=>o.alive&&!o.person&&(!o.move||o.move==='none')&&(o._colR||0)>.9&&Math.hypot(o.g.position.x-h.x,o.g.position.z-h.z)<o._colR+1.2);if(hit)plcDrop(h);}
   PLC.no.clear();if(plcGrow(1)){saveSoon();addNews('🔥','The families at the '+plcWhere(PLC.L[PLC.L.length-1])+' end of the village have dug a fire pit of their own.');}}catch(e){softErr('hearths',e);}}}
function plcWhere(h){const a=Math.atan2(h.x-CAMP.pos.x,h.z-CAMP.pos.z)/Math.PI*4;return ['south','south-east','east','north-east','north','north-west','west','south-west'][((Math.round(a)%8)+8)%8];}
{const _uw=updWorld;updWorld=function(dt){const r=_uw.apply(this,arguments);try{plcTick();plcFrame();}catch(e){softErr('places',e);}return r;};}
{const _so=solidObstacles;solidObstacles=function(){const fresh=RT>=COL.t,L=_so.apply(this,arguments);if(fresh&&PLC.L.length)for(const h of PLC.L){L.push({x:h.x,z:h.z,r:.6,s:1},{x:h.blk.x,z:h.blk.z,r:.27,s:1});for(const q of h.seats){const ax=Math.cos(q.yaw),az=-Math.sin(q.yaw);L.push({x:q.p.x+ax*.3,z:q.p.z+az*.3,r:.24,s:1},{x:q.p.x-ax*.3,z:q.p.z-az*.3,r:.24,s:1});}}return L;};}

/* ---------- which place is whose ---------- */
function plcAll(){return [{x:CAMP.pos.x,z:CAMP.pos.z,seats:CAMP.seats,blk:CAMP.block,camp:1}].concat(PLC.L);}
/* the fires in the order this person would go to them: their own end of the village first */
function plcMine(o){const h=o.spec.home||o.g.position,p=o.g.position;return plcAll().map(q=>({q,d:Math.hypot(q.x-h.x,q.z-h.z)+.45*Math.hypot(q.x-p.x,q.z-p.z)+(q.camp&&PLC.L.length?5:0)})).sort((a,b)=>a.d-b.d).map(q=>q.q);}
function plcSeat(o,far){for(const h of plcMine(o)){if(far&&Math.hypot(h.x-o.g.position.x,h.z-o.g.position.z)>far)continue;const s=h.seats.find(s=>!s.by||s.by===o||s.by.alive===false||(s.by===KS&&KS.base!=='sit'));if(s)return s;}return null;}
{const _fs=freeSeat;freeSeat=function(who){if(!PLC.L.length||!who||who===KS||!who.g||who.spec.incarnate)return _fs(who);return plcSeat(who,46);};}
function plcFace(o,x,z){o.life.fc={x,z};}
function plcGo(o,x,z,lab,run){const l=o.life;vSetGo(o,x,z,lab||l.label,run);if(Math.hypot(x-o.g.position.x,z-o.g.position.z)>22)o.run=true;}
/* round a fire, behind the seats */
function plcRing(o,h,r,n){let b=null,bs=1e9;const a0=Math.random()*TAU;for(let i=0;i<(n||11);i++){const a=a0+i/(n||11)*TAU,x=h.x+Math.sin(a)*r,z=h.z+Math.cos(a)*r;if(plcSolid(x,z,.15))continue;const k=plcNear(x,z,.95,o)*10+Math.hypot(x-o.g.position.x,z-o.g.position.z)*.05;if(k<bs){bs=k;b=[x,z];}}return bs<10?b:null;}
/* at home there is always something to do, and room for it */
function plcHome(o,act,lab,r0,r1){const l=o.life;l.act=act;l.with=null;l.place=null;const h=nearHome(o,r0||1.5,r1||3.2),s=plcSpot(o,h[0],h[1],.7,14)||h;plcGo(o,s[0],s[1],lab);}
function plcDoor(o,act,lab){const l=o.life;l.act=act;l.with=null;const d=npcDoor(o);plcGo(o,d.x+Rn(-.35,.35),d.z+Rn(-.35,.35),lab);}
/* children play round their own home, in small bunches, and stay with the game they started. They used to be sent to the fire of their part of the village, sixty of them to one fire
   when a tower stands beside it, and after every round of the game back to the old fire in the middle of the land, wherever they lived. */
function plcYard(o){const s=o.spec,h=s.home&&isFinite(s.home.x+s.home.z)?s.home:null;if(!h)return null;let cx=h.x,cz=h.z,r0=2.8,r1=9;try{const B=bldAt(h.x,h.z,.6);if(B){const R=Math.hypot(B.hw,B.hd);cx=B.x;cz=B.z;r0=R+2.2;r1=R+14;}}catch(e){}
 const k=(hashStr(String(s.fam||s.name||''))+Math.floor(T/300))%9;                                                   // brothers and sisters share a corner for a while
 for(let i=0;i<18;i++){const a=(k+Rn(-.4,.4))/9*TAU+(i>8?Rn(-1.8,1.8):0),r=Rn(r0,i>12?r1+6:r1),x=cx+Math.sin(a)*r,z=cz+Math.cos(a)*r;if(Math.hypot(x,z)>WR-2||plcSolid(x,z,.25)||plcWet(x,z,.5)||plcNear(x,z,3,o)>=5)continue;return [x,z];}return null;}
function plcPlay(o){const l=o.life,y=plcYard(o);if(y){if(l)l.pl={x:y[0],z:y[1]};return y;}
 const h=plcMine(o)[0];let q=null;for(let i=0;i<8&&!q;i++){const a=Math.random()*TAU,r=Rn(2.6,6.5),x=h.x+Math.sin(a)*r,z=h.z+Math.cos(a)*r;if(!plcSolid(x,z,.2)&&!plcWet(x,z,.4))q=[x,z];}q=q||[h.x+Rn(-3,3),h.z+3];if(l)l.pl={x:q[0],z:q[1]};return q;}
/* the next round of the same game: a few steps from where it is being played */
function plcHop(o){const l=o.life,c=l&&l.pl;if(!c||Math.hypot(c.x-o.g.position.x,c.z-o.g.position.z)>14)return plcPlay(o);for(let i=0;i<9;i++){const a=Math.random()*TAU,r=Rn(1.2,3.4),x=c.x+Math.sin(a)*r,z=c.z+Math.cos(a)*r;if(!plcSolid(x,z,.2)&&!plcWet(x,z,.4)&&!plcNear(x,z,.7,o))return [x,z];}return [c.x,c.z];}
/* a neighbour's place, for whoever has a pair of hands free */
function plcNeighbour(o){const h=o.spec.home||o.g.position,L=people().filter(q=>q!==o&&q.alive&&q.spec.home&&!q.spec.visitor&&!q.spec.homeShared&&Math.hypot(q.spec.home.x-h.x,q.spec.home.z-h.z)<24&&bondOf(o,q)>-15&&!plcNear(q.spec.home.x,q.spec.home.z,2.2,o,w=>w.life&&/^(chores|helpout)$/.test(w.life.act||'')));return L.length?pickFriend(o,L):null;}
function plcHelp(o,labs){const q=plcNeighbour(o),l=o.life;if(!q){plcHome(o,'chores',pick(['sweeping the doorstep','mending the fence','hanging laundry']));return;}const h=homeAnchor(q),a=Math.random()*TAU,s=plcSpot(o,h.x+Math.sin(a)*1.8,h.z+Math.cos(a)*1.8,.8,12);l.act='chores';l.with=null;l.place={face:h};if(s)plcGo(o,s[0],s[1],pick(labs)+' '+(q.spec.name||'a neighbour')+'\'s place');else plcHome(o,'chores','tidying up at home');if(/^carrying water/.test(l.label||''))vlProp(o,'bucket');bondAdd(q,o,1);}
/* the trees that really stand there */
function plcTree(o){const h=o.spec.home||o.g.position;let b=null,bs=1e9;for(const c of SCENCOL){if(!c||c.s||!(c.h>=2.2)||c.r>1.4)continue;const d=Math.hypot(c.x-h.x,c.z-h.z);if(d>45)continue;const k=d*.5+Math.random()*22;if(k<bs&&!plcNear(c.x,c.z,1.7,o)){bs=k;b=c;}}return b;}

/* ---------- after somebody has made up their mind: where exactly, and is there room? ---------- */
function plcAim(o){const l=o.life,s=o.spec;if(!l||l.stage!=='go'||!o.target||o.__ev||o.__pair||o.__story||o.talking||s.incarnate||s.visitor)return;const a=l.act,p=o.g.position,c=CAMP.pos,t=o.target,big=PLC.L.length>0;
 if(a==='eat'||a==='rest'){if(l.seat){const h=PLC.L.find(h=>h.seats.includes(l.seat));if(h){l.label=a==='eat'?'eating with the neighbours':'sitting with the neighbours';if(a==='eat')h.cook=T+60;}return;}
  if(s.home){if(a==='eat')plcDoor(o,'eathome','eating at home');else plcHome(o,'home',pick(['sitting outside at home','resting at home']),1.4,2.6);return;}
  for(const h of plcMine(o)){const r=plcRing(o,h,2.5);if(r){plcFace(o,h.x,h.z);plcGo(o,r[0],r[1],a==='eat'?'eating by the fire':'warming up by the fire');return;}}return;}
 if(a==='worship'){const n=people().filter(q=>q!==o&&q.life&&q.life.act==='worship'&&!q.life.priv).length;const cap=plcChurch(),at=TOWNG.chapel?town().spots.chapel:SHRINE.pos;if(!at)return;
  if(n<cap){const dx=c.x-at.x,dz=c.z-at.z,dl=Math.hypot(dx,dz)||1,ux=dx/dl,uz=dz/dl;for(let i=0;i<34;i++){const row=i<5?0:i<11?1:i<18?2:i<26?3:4,w=[5,6,7,8,8][row],k=i-[0,5,11,18,26][row],q=(k-(w-1)/2)*.98,d=(TOWNG.chapel?2.7:1.7)+row*1.02,x=at.x+ux*d+uz*q,z=at.z+uz*d-ux*q;if(plcSolid(x,z,.15)||plcWet(x,z,.3)||plcNear(x,z,.75,o))continue;plcFace(o,at.x,at.z);plcGo(o,x,z,l.label);l.priv=0;return;}}
  if(Math.random()<.6){const h=plcMine(o)[0],q=h&&plcSeat(o,30);if(q){q.by=o;l.seat=q;l.act='rest';l.stage='go';plcGo(o,q.p.x+Math.sin(q.yaw)*.58,q.p.z+Math.cos(q.yaw)*.58,'sitting with the neighbours');h.cook=T+60;return;}plcHome(o,'home','resting at home',1.4,2.6);return;}
  l.priv=1;if(s.home){const h=nearHome(o,1.3,2.4);plcFace(o,at.x,at.z);plcGo(o,h[0],h[1],'saying a quiet prayer at home');}else{l.act='alone';const q=plcSpot(o,p.x,p.z,.9);if(q)plcGo(o,q[0],q[1],'saying a quiet prayer');}return;}
 if(a==='dance'||a==='firedance'||(a==='music'&&/by the fire/.test(l.label||''))){for(const h of plcMine(o)){const n=plcNear(h.x,h.z,3.7,o,q=>q.life&&/dance|music/.test(q.life.act||''));if(n>=(a==='music'?2:5))continue;const r=plcRing(o,h,2.75,13);if(!r)continue;l.place={face:{x:h.x,z:h.z}};plcFace(o,h.x,h.z);h.cook=T+70;plcGo(o,r[0],r[1],l.label);return;}plcHome(o,'alone','humming to themselves');return;}
 if(a==='play'){const q=plcPlay(o);plcGo(o,q[0],q[1],'playing with the other children',true);return;}
 if(a==='woodchop'||(a==='work'&&s.role==='woodcutter'&&l.sub!=='fell')){for(const h of plcMine(o)){if(!big&&!h.camp)continue;if(Math.hypot(h.x-p.x,h.z-p.z)>40)continue;if(plcNear(h.blk.x,h.blk.z,1.45,o))continue;const an=Math.atan2(h.blk.x-h.x,h.blk.z-h.z);l.blk=h.blk;l.place={face:h.blk};plcFace(o,h.blk.x,h.blk.z);plcGo(o,h.blk.x+Math.sin(an)*.75,h.blk.z+Math.cos(an)*.75,h.camp?l.label:'splitting firewood for the neighbours');return;}
  if(a==='woodchop'){if(s.home){const h=nearHome(o,1.6,2.6);l.place={face:{x:h[0]+Rn(-1,1),z:h[1]+Rn(-1,1)}};plcGo(o,h[0],h[1],'splitting firewood behind the house');}return;}l.sub='fell';}
 if(a==='work'&&l.sub==='fell'){const q=plcTree(o);if(q){const an=Math.atan2(p.x-q.x,p.z-q.z);plcFace(o,q.x,q.z);plcGo(o,q.x+Math.sin(an)*(q.r+.55),q.z+Math.cos(an)*(q.r+.55),'felling a tree');}return;}
 if(a==='work'){switch(s.role){
  case 'cook':{for(const h of plcMine(o)){if(plcNear(h.x,h.z,2.1,o,q=>q.spec.role==='cook'&&q.life&&q.life.act==='work'))continue;const r=plcRing(o,h,1.15,9)||[h.x-.9,h.z-.6];h.cook=T+75;plcFace(o,h.x,h.z);plcGo(o,r[0],r[1],h.camp?'cooking at the fire':'cooking for the neighbours');return;}plcDoor(o,'chores','baking at home');return;}
  case 'gardener':{if(plcNear(CAMP.garden.x,CAMP.garden.z,2.3,o,q=>q.spec.role==='gardener')<2){const k=plcSpot(o,t.x,t.z,.9,10);plcFace(o,CAMP.garden.x,CAMP.garden.z);if(k)plcGo(o,k[0],k[1],l.label);return;}plcHome(o,'garden',pick(['tending their vegetable patch','weeding the beans at home','watering the cabbages']),1.8,3);return;}
  case 'fisher':{const q=plcShore(o);if(q){plcFace(o,q[2],q[3]);plcGo(o,q[0],q[1],q[4]?'fishing at the lake':'fishing at the pond');}else plcHome(o,'chores','mending the nets',1.4,2.4);return;}
  case 'builder':{if(plcNear(t.x,t.z,2.6,o,q=>q.spec.role==='builder')>=2){plcHelp(o,['mending the roof at','fixing the door at','shoring up the wall at']);try{propOff(o);}catch(e){}}else{const k=plcSpot(o,t.x,t.z,.95,20);if(k)plcGo(o,k[0],k[1],l.label);}return;}
  case 'forager':return;
  default:if(!s.role||/^(wanderer|villager|none)$/.test(s.role)){const r=Math.random();if(r<.55)plcHelp(o,['lending a hand at','carrying water to','chopping kindling at','helping out at']);else if(r<.8)plcHome(o,'garden',pick(['tending their vegetable patch','pulling weeds']),1.8,3);else{l.label=pick(['clearing stones off the path','gathering kindling','picking herbs']);}}return;}}
 if(a==='fetch'){if(plcNear(CAMP.garden.x,CAMP.garden.z,2.6,o)>2||plcNear(t.x,t.z,1.3,o)>1){try{propOff(o);}catch(e){}plcHome(o,'garden','watering their own patch',1.8,3);}return;}
 if(a==='haul'||a==='carry'){plcDrop1(o);return;}
 if(a==='errand'){if(plcNear(t.x,t.z,1.8,o)>=2||(big&&Math.hypot(t.x-c.x,t.z-c.z)<8&&plcNear(c.x,c.z,8,o)>12)){const P=vPlaces().filter(q=>plcNear(q.x,q.z,2,o)<2&&Math.hypot(q.x-c.x,q.z-c.z)>8);if(P.length){const q=pick(P);l.place=q;plcGo(o,q.x,q.z,q.label);}else{plcHelp(o,['bringing something over to','stopping by']);return;}}const k=plcSpot(o,o.target.x,o.target.z,.85,20);if(k&&(k[0]!==o.target.x||k[1]!==o.target.z))plcGo(o,k[0],k[1],l.label);return;}
 if(/^(lean|alone|fishing|wash)$/.test(a)&&Math.hypot(t.x-POND.pos.x,t.z-POND.pos.z)<(POND.rEff||POND.r)+2){if(a==='wash'&&plcNear(POND.pos.x,POND.pos.z,POND.r+2.2,o)>5&&s.home){plcHome(o,'chores','washing up at home',1.2,2);return;}const q=plcShore(o);if(q){plcFace(o,q[2],q[3]);plcGo(o,q[0],q[1],q[4]?String(l.label||'').replace('pond','lake'):l.label);}else plcHome(o,'alone',pick(['sitting outside, thinking','watching the clouds at home']),1.6,4);return;}
 if(a==='social'&&!l.with){if(plcNear(KS.pos.x,KS.pos.z,2.4,o)>=2){l.act='errand';const P=vPlaces().filter(q=>plcNear(q.x,q.z,2,o)<2);const q=pick(P.length?P:vPlaces());l.place=q;const k=plcSpot(o,q.x,q.z,.85,16)||[q.x,q.z];plcGo(o,k[0],k[1],q.label);}return;}
 if((a==='social'||a==='gossip'||a==='argue')&&l.with&&l.with.g){const q=l.with.g.position;if(plcNear(q.x,q.z,1.5,o,w=>w!==l.with)>=3){if(s.home)plcHelp(o,['stopping by','lending a hand at']);return;}const k=plcSpot(o,t.x,t.z,.62,12);if(k&&Math.hypot(k[0]-q.x,k[1]-q.z)<1.9)plcGo(o,k[0],k[1],l.label);return;}
 if(/^(kidplay|wander|lantern|explore|listen|music|stretch|garden|chores)$/.test(a)){if(plcNear(t.x,t.z,.7,o)||plcSolid(t.x,t.z,.1)){const k=plcSpot(o,t.x,t.z,.85,24);if(k)plcGo(o,k[0],k[1],l.label,a==='kidplay');}}}
function plcChurch(){return TOWNG.chapel?22:14;}
/* a place on the bank with nobody on it: the pond while there is room, then the lake */
function plcShore(o){const bank=(P,r,max,lake)=>{if(plcNear(P.x,P.z,r+2.4,o)>=max)return null;let b=null,bs=1e9;for(let i=0;i<14;i++){const a=(i+Math.random()*.6)/14*TAU,x=P.x+Math.sin(a)*(r+.6),z=P.z+Math.cos(a)*(r+.6);if(Math.hypot(x,z)>WR-1.5||plcSolid(x,z,.2)||plcNear(x,z,1.6,o))continue;const k=Math.hypot(x-o.g.position.x,z-o.g.position.z)+Math.random()*6;if(k<bs){bs=k;b=[x,z,P.x,P.z,lake];}}return b;};
 const pond=()=>bank(POND.pos,POND.rEff||POND.r,7,0),lake=()=>LAKEC.ok?bank(LAKE.pos,LAKE.r,16,1):null,h=o.spec.home||o.g.position;const nearLake=LAKEC.ok&&Math.hypot(h.x-LAKE.pos.x,h.z-LAKE.pos.z)<Math.hypot(h.x-POND.pos.x,h.z-POND.pos.z);return nearLake?(lake()||pond()):(pond()||lake());}
/* what is brought back goes to the nearest fire, and is set down beside what is there already */
function plcDrop1(o){const l=o.life,h=plcMine(o)[0];const log=l.haul==='logs'||l.act==='carry';if(!h)return;const bx=log?h.blk.x:h.x,bz=log?h.blk.z:h.z,an=Math.atan2(o.g.position.x-bx,o.g.position.z-bz),r=log?.95:1.25;const k=plcSpot(o,bx+Math.sin(an)*r,bz+Math.cos(an)*r,.8,16);if(!k)return;if(l.to){l.to.x=k[0];l.to.z=k[1];}
 plcGo(o,k[0],k[1],h.camp?l.label:l.haul==='fish'?'bringing home the catch':l.haul==='basket'?'bringing food to the neighbours':'carrying firewood to the neighbours');}
{const _ns=npcStart;npcStart=function(o){const l0=o&&o.life;if(l0){l0.fc=null;l0.blk=null;l0.priv=0;}const r=_ns.apply(this,arguments);try{plcAim(o);}catch(e){softErr('place',e);}return r;};}
{const _nh=npcHaul;npcHaul=function(o){const r=_nh.apply(this,arguments);try{if(PLC.L.length)plcDrop1(o);}catch(e){softErr('haul',e);}return r;};}
{const _na=npcArrive;npcArrive=function(o){const f=o&&o.life&&o.life.fc,r=_na.apply(this,arguments);try{if(f&&o.life&&o.life.stage==='do'&&!o.seated){const p=o.g.position;o._yawT=Math.atan2(f.x-p.x,f.z-p.z);}if(o&&o.life&&o.life.stage==='do'&&/^(chores|garden)$/.test(o.life.act||''))poseSuit(o);}catch(e){}return r;};}

/* ---------- what somebody is seen doing fits the words for it: who sweeps stands and sweeps, who chops has an axe and a block, who mends has a hammer ---------- */
Object.assign(LP,{sweep(o,B,ax,v,el,w){const s=Math.sin(el*2.9),k=(o.model&&o.model.scale.y)||1;lpArm(B,ax,'r',lpV(v,.42,-.85,.12+s*.1),lpV(v,.85,-.25,-.35+s*.22),w);lpArm(B,ax,'l',lpV(v,.55,-.5,-.35+s*.1),lpV(v,.6,.25,.62+s*.1),w);if(B.spine_02)rotWorld(B.spine_02,v.right,.13*w);if(B.Head)rotWorld(B.Head,v.right,.14*w);
 if(!B.hand_r||!B.hand_l)return;if(!o.rprop){o.rprop=vlMesh(makeProp('broom'));o.rprop.userData.owner=o;}const m=o.rprop,p=o.g.position,up=B.hand_l.getWorldPosition(new THREE.Vector3()).add(B.hand_r.getWorldPosition(new THREE.Vector3())).multiplyScalar(.5),t=new THREE.Vector3(p.x,p.y+.03,p.z).add(lpV(v,(.86-.1*s*s)*k,0,s*.34*k));up.sub(t).normalize();m.scale.setScalar(k);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),up);m.position.copy(t).add(up.multiplyScalar(.74*k));m.visible=o.g.visible!==false;}});
function plcBlock(o,yaw){try{const p=o.g.position;if(o._c||Math.hypot(camera.position.x-p.x,camera.position.z-p.z)>42)return;const g=new THREE.Group(),M=(r0,r1,h,c,y,x)=>{const s=new THREE.Mesh(new THREE.CylinderGeometry(r0,r1,h,9),new THREE.MeshStandardMaterial({color:LC(c),roughness:.95}));s.position.set(x||0,y,0);s.castShadow=true;g.add(s);return s;};M(.2,.23,.34,'#7a5634',.17);M(.075,.08,.26,'#b08a55',.47);M(.07,.07,.3,'#b08a55',.07,.36).rotation.x=Math.PI/2;
 const d=.68*((o.model&&o.model.scale.y)||1),x=p.x+Math.sin(yaw)*d,z=p.z+Math.cos(yaw)*d;g.position.set(x,gY(x,z),z);g.rotation.y=yaw;g.userData.owner=o;if(o.wmesh)vlDispose(o.wmesh);o.wmesh=vlMesh(g);}catch(e){}}
function poseSuit(o){const l=o&&o.life,s=l&&l.label;if(!s||typeof s!=='string'||!o.person||isBaby(o)||!o.amap||o.seated||(o.__hl&&o.__hl.chair))return;
 if(/^(sweeping|raking)/.test(s)){propOff(o);o.lifeAnim='idle';lpSet(o,'sweep');return;}if(!/^(chores|garden)$/.test(l.act||''))return;
 if(/^(chopping|splitting)/.test(s)&&va(o,'chop2')){const y=(o._yawT==null?o.g.rotation.y:o._yawT)+(o.id%2?1:-1)*1.35;o._yawT=y;o.lpose=null;o.lifeAnim='chop2';vlProp(o,'axe');plcBlock(o,y);}
 else if(/^(mending|fixing|patching|shoring up) the (fence|roof|door|wall)/.test(s)){o.lifeAnim='idle';lpSet(o,'hammer');vlProp(o,'hammer');}
 else if(/^carrying water to/.test(s)){l.label=s.replace('carrying water to','pouring out the water at');vAnim(o,'water','interact');vlProp(o,'bucket');}
 else if(/^watering/.test(s)){vAnim(o,'water','interact');vlProp(o,'can');}
 else if(/weed/.test(s))vAnim(o,'harvest','work');
 else if(/^mending/.test(s))vAnim(o,'work','interact');
 else if(l.act==='chores')vAnim(o,'interact','work');}

/* ---------- animals are solid too: they go round things, round people, and people go round them ---------- */
const CRIT={L:[],t:0,t3:0,out:0};
function critR(o){return Math.min(1.15,(o.radius||.4)*.72)+.22;}
function critList(){if(RT<CRIT.t)return CRIT.L;CRIT.t=RT+.5;CRIT.L=OBJ.list.filter(o=>o.alive&&!o.person&&!o.human&&o.g.visible!==false&&o.move&&o.move!=='none'&&o.move!=='fly'&&o.move!=='swim'&&!o.oheld&&!o.oair&&!o.held&&!o.air&&KS.riding!==o&&!OWNS.ride.has(o.id));return CRIT.L;}
/* an animal never stands in somebody: whoever is walking gives way, whoever stands still is left alone */
function critApart(o,p){if(o.hostile||o.move==='swim'||o.move==='fly'||o.oheld||o.oair||KS.riding===o||OWNS.ride.has(o.id))return;const r=critR(o);for(const q of nearPeople(p.x,p.z,2)){if(q===o||!q.alive||q.held||q.air||q.carried||q.g.visible===false)continue;const b=q.g.position,dx=p.x-b.x,dz=p.z-b.z,d=Math.hypot(dx,dz);if(d>=r||d<1e-4)continue;const k=Math.min(.09,r-d)/d,u=q.moving?.6:1;p.x+=dx*k*u;p.z+=dz*k*u;if(q.moving){b.x-=dx*k*.4;b.z-=dz*k*.4;}if(o.target&&Math.hypot(o.target.x-b.x,o.target.z-b.z)<r+.2){o.target=null;o.t=Rn(1,3);}}
 if(KS.mode==='normal'&&KS.base!=='sit'&&KS.base!=='lie'){const dx=p.x-KS.pos.x,dz=p.z-KS.pos.z,d=Math.hypot(dx,dz);if(d<r&&d>1e-4){const k=Math.min(.09,r-d)/d;p.x+=dx*k;p.z+=dz*k;}}
 for(const q of critList()){if(q===o)continue;const b=q.g.position,dx=p.x-b.x,dz=p.z-b.z,m=(critR(o)+critR(q))*.72,d=Math.hypot(dx,dz);if(d<m&&d>1e-4){const k=Math.min(.05,m-d)/d*.5;p.x+=dx*k;p.z+=dz*k;}}}
{const _nw=npcWalk;npcWalk=function(o,p,d,dist,dt){if(!o.hostile&&dist>.6)try{let ax=0,az=0;for(const q of critList()){const rx=q.g.position.x-p.x,rz=q.g.position.z-p.z;if(rx*rx+rz*rz>9)continue;const r=critR(q)+.12;if(o.target&&Math.hypot(o.target.x-q.g.position.x,o.target.z-q.g.position.z)<r+.5)continue;const pr=rx*d.x+rz*d.z;if(pr<-.1||pr>r+1.5)continue;const lx=rx-d.x*pr,lz=rz-d.z*pr,ld=Math.hypot(lx,lz);if(ld>r)continue;const k=(r-ld)/r*1.3;if(ld<.03){ax-=d.z*k;az+=d.x*k;}else{ax-=lx/ld*k;az-=lz/ld*k;}}if(ax||az){d.x+=ax;d.z+=az;const l=Math.hypot(d.x,d.z)||1;d.x/=l;d.z/=l;}}catch(e){}return _nw(o,p,d,dist,dt);};}
/* an animal that has got into a house, or is heading into one, comes out again */
function critTick(){if(RT<CRIT.t3)return;CRIT.t3=RT+1.5;for(const o of critList()){if(o.hostile||o.talking||o.__story||o.carried)continue;const p=o.g.position;const inn=B=>B&&B.stage>=2&&!/field|play|stage|barn|zoo|stable|farm|pen/.test(B.k)&&!(B.K&&B.K.open);
  if(o.target&&inn(bldAt(o.target.x,o.target.z,.35))){o.target=null;o.t=Rn(.5,2);}
  const B=bldAt(p.x,p.z,-.15);if(!inn(B)){o.__in=0;continue;}if(!o.__in){o.__in=RT;continue;}const w=bldWorld(B,(B.K.doorX||0),B.hd+1.8);if(RT-o.__in<9){o.target=new THREE.Vector3(w.x,0,w.z);o.t=8;o._bd=1e9;continue;}
  p.x=w.x;p.z=w.z;o.target=null;o.t=2;o.__in=0;CRIT.out++;}
 }
{const _uw=updWorld;updWorld=function(dt){const r=_uw.apply(this,arguments);try{critTick();}catch(e){softErr('animals',e);}return r;};}

/* the baby moves house with the family, and sleeps inside when they do */
const BABY={t:0};
function babyHome(){if(RT<BABY.t)return;BABY.t=RT+2;for(const o of people()){if(!isBaby(o)||!o.spec.home||o.held||o.air||o.carried)continue;const hs=o.spec.homeShared;if(typeof hs!=='string'||!/^o\d+$/.test(hs))continue;const h=o.spec.home,p=o.g.position,far=Math.hypot(p.x-h.x,p.z-h.z);
  let inn=false;for(const v of OWNS.inside.values())if(v&&v.q&&v.q!==o&&v.q.spec.homeShared===hs){inn=true;break;}
  if(far>2.2&&(inn||Math.hypot(camera.position.x-p.x,camera.position.z-p.z)>22)){{let i=0;for(const q of people()){if(q===o)break;if(isBaby(q)&&q.spec.homeShared===hs)i++;}p.x=h.x+.5-(i%3)*.5;p.z=h.z+.35+(i%2)*.2;}p.y=gY(p.x,p.z);}
  if(inn){if(o.g.visible){o.g.visible=false;o.__bi=1;}}else if(o.__bi){o.__bi=0;o.g.visible=true;}}}
{const _uw=updWorld;updWorld=function(dt){const r=_uw.apply(this,arguments);try{babyHome();}catch(e){softErr('baby home',e);}return r;};}

/* ---------- tap anybody: there is always a reason ---------- */
const PLC_WHY={jail:'serving a sentence',arrest:'keeping the peace',crime:'up to no good',crimeflee:'hoping not to be caught',wander:'stretching their legs',touch:'something caught their eye',follow:'tagging along',event:'everybody is going',own:'it is theirs',ownclaim:'it might be theirs',cpl:'to be together',play:'nothing better to do than play',explore:'to see what is out there',errand:'somebody has to',stroll:'the air is good',alone:'needs some quiet',lean:'taking a moment',listen:'a good story',storytime:'a good story',visit:'to see how they are',gossip:'there is news',eat:'hungry',eathome:'hungry',dance:'the mood took them',firedance:'the mood took them',music:'for the joy of it',lantern:'it gets dark out there',fishing:'fish for supper',bench:'their feet hurt',sleep:'the day was long'};
const PLC_BWHY={dine:'hungry',cook:'people have to eat',bakes:'people have to eat',bread:'the bread is fresh',home:'it is where they live',call:'a friend lives there',read:'there is a book they want',shop:'needs a few things',tools:'something needs mending',heal:'not feeling well',hear:'wants to hear what is decided',play:'it is fun',reeve:'has something to settle'};
{const _aw=ambWhy;ambWhy=function(o){const w=_aw(o);if(w)return w;try{const l=o.life;if(o.__ev)return PLC_WHY.event;if(!l)return '';if(l.act==='bgo'){const q=PLC_BWHY[l.why]||PLC_BWHY[l.sub]||PLC_BWHY[String(l.sk||'').replace(/\d+$/,'')];if(q)return q;return /work|cook|bak|teach|keep|tend|serv|sweep/i.test(l.label||'')?'it is '+ambHis(o)+' work':'felt like going';}
 if(PLC_WHY[l.act])return PLC_WHY[l.act].replace(/\btheir\b/g,ambHis(o));if(l.stage==='idle'||!l.act)return 'making up '+ambHis(o)+' mind';}catch(e){}return '';};}

/* ---------- a story card waits until the menu you have open is shut ---------- */
(function(){const st=document.createElement('style');st.textContent='body.menuOpen #fateCard{visibility:hidden!important;pointer-events:none!important}';document.head.appendChild(st);const c=document.getElementById('fateCard');if(!c)return;let was=false,held=false,t=0;
 const look=()=>{const open=[...document.querySelectorAll('.sheetWrap')].some(w=>w.classList.contains('open')&&w.id!=='startMenu');if(open!==was){was=open;document.body.classList.toggle('menuOpen',open);if(!open&&held){held=false;c.classList.add('show');clearTimeout(t);t=setTimeout(()=>c.classList.remove('show'),9000);}}if(open&&c.classList.contains('show'))held=true;};
 const mo=new MutationObserver(look);for(const w of document.querySelectorAll('.sheetWrap'))mo.observe(w,{attributes:true,attributeFilter:['class']});mo.observe(c,{attributes:true,attributeFilter:['class']});
 new MutationObserver(()=>{for(const w of document.querySelectorAll('.sheetWrap'))if(!w.__mo){w.__mo=1;mo.observe(w,{attributes:true,attributeFilter:['class']});}look();}).observe(document.body,{childList:true});})();
setTimeout(()=>{try{Object.assign(window.__JOB,{PLC,CRIT,plcAim,plcGrow,plcInit,plcMine,plcSpot});}catch(e){}},0);
