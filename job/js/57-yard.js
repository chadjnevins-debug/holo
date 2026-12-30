/* ================= the graveyard lies at the edge of town, and grows =================
   It used to be laid out once, where the edge of the village was that day, and the village then grew round it; and it held
   twenty-two stones, the oldest making way for the newest.
   Now: it lies just past the last houses, and when the town has grown round it, it is moved out again (every stone with it).
   It is made of plots of twenty-four graves. When one is full the next is opened beside it or behind it, away from the town,
   wherever the ground allows; the fence goes round whatever plots are in use. Every plot facing the town has a gate, and every other
   side of a plot that lies open has a way in too: nobody has to go far round to reach a grave, from whichever side they come.
   A path runs down the middle of every plot from its gate, three graves to each side of it, and the rows lie far enough apart to walk
   between: people keep to the paths, stand in them at a funeral, and step on nobody's grave.
   The ground beside and behind it is kept free, so that it can go on growing. The stones of one plot are drawn as one piece. */
const GY={W:8.9,P:12,D:2.9,fs:[],use:new Set(),rad:0,r:null,cs:1,sn:0,B:[],ix:new Map(),ok:new Map(),okT:0,blk:new Map(),dirty:new Set(),map:new WeakMap(),cap:960,full:12,t:0,siteT:0,box:null,chk:0,way:null,wayT:0,moved:0};
/* the plots, in the order they are opened: the first, then one to each side, then the row behind, and so on outwards. [across, back] */
(function(){const add=(s,d)=>{GY.ix.set(s+','+d,GY.B.length);GY.B.push([s,d]);};add(0,0);for(let n=1;n<=6;n++){for(let d=0;d<n;d++){add(n,d);add(-n,d);}add(0,n);for(let s=1;s<=n;s++){add(s,n);add(-s,n);}}})();
const gyN=()=>CEM.cols*CEM.rows;
/* where a plot lies, seen from its gate: x across, z towards the town (the gate of the first plot is at 0, 2.6).
   Across: 8.9 for six graves and the path between the third and the fourth. Back: four rows 2.9 apart, and a cross path before the next plot. */
function gyCell(b){const q=GY.B[b];return q?{s:q[0],d:q[1],x0:(q[0]-.5)*GY.W,x1:(q[0]+.5)*GY.W,z1:q[1]?1.7-q[1]*GY.P:2.6,z0:-10.3-q[1]*GY.P}:null;}
cemLocal=function(i){const n=gyN(),q=GY.B[Math.floor(i/n)]||GY.B[0],j=i%n,k=j%CEM.cols;return [(k-2.5)*1.3+(k<3?-.3:.3)+q[0]*GY.W,-.3-Math.floor(j/CEM.cols)*GY.D-q[1]*GY.P];};
/* ---------- is there room? ---------- */
/* what a plot may not be laid over: x, z and how much room it wants */
function gyWayL(){if(GY.way&&RT<GY.wayT)return GY.way;const L=[],add=(p,r)=>{if(p&&isFinite(p.x+p.z))L.push(p.x,p.z,r);};
 try{add(OAK,4);add(CAMP.pos,7);add(CAMP.garden,4);if(SHRINE.pos)add(SHRINE.pos,4);if(BENCH.pos)add(BENCH.pos,2.5);}catch(e){}
 try{const t=mem.town;if(t&&t.spots)for(const k in t.spots)add(t.spots[k],4);for(const k in WS.g){const g=WS.g[k];if(g)add(g.position,3);}}catch(e){}
 try{for(const h of HOMES.values())add(h.pos,3.2);for(const B of BLD.list)add(B,(B.R||3)+2);for(const q of PLC.L)add(q,3.5);}catch(e){}
 try{for(const o of OBJ.list){if(!o.alive||o.person||(o.move&&o.move!=='none')||o.spec.edible||o.spec.holdable||!((o._colR||0)>=.9))continue;add(o.g.position,o._colR+1.2);}}catch(e){}
 GY.way=L;GY.wayT=RT+8;return L;}
function gySand(x,z){try{return !!BCH.ok&&bchU(x,z)>WR*.78&&Math.abs(bchV(x,z))<BCH.hw+8;}catch(e){return false;}}   // the beach and the way down to it
function gyRoom(m,b){const c=gyCell(b);if(!c)return false;let lo=1e9,hi=-1e9;
 for(let i=0;i<=3;i++)for(let j=0;j<=3;j++){const w=cemW(m,c.x0+(c.x1-c.x0)*i/3,c.z0+(c.z1-c.z0)*j/3);if(Math.hypot(w.x,w.z)>WR-2.2||plcWet(w.x,w.z,1.2)||gySand(w.x,w.z))return false;const h=heightAt(w.x,w.z);if(h<lo)lo=h;if(h>hi)hi=h;}
 if(hi-lo>2.3)return false;const W=gyWayL(),cs=Math.cos(m.r),sn=Math.sin(m.r);
 for(let i=0;i<W.length;i+=3){const dx=W[i]-m.x,dz=W[i+1]-m.z,r=W[i+2],lx=dx*cs-dz*sn;if(lx<c.x0-r||lx>c.x1+r)continue;const lz=dx*sn+dz*cs;if(lz<c.z0-r||lz>c.z1+r)continue;return false;}
 return true;}
/* a tree or a rock may stand among the graves, but not in the way: the path down the middle of a plot is clear (as far back as lz), and so is the walk to a grave */
function gyClear(x,z,r){for(const c of colNear(solidObstacles(),x,z)){if(!c||c.f)continue;const k=c.r+r;if((c.x-x)**2+(c.z-z)**2<k*k)return false;}return true;}
function gyMid(m,b,lz){const c=gyCell(b);if(!c)return false;const cx=c.s*GY.W;for(let z=c.z1+.6;z>Math.max(lz,c.z0-.6);z-=.7){const w=cemW(m,cx,z);if(!gyClear(w.x,w.z,.35))return false;}return true;}
function gyReach(m,i){const b=Math.floor(i/gyN()),c=gyCell(b),L=cemLocal(i),zw=L[1]+1.36,cx=c.s*GY.W;if(!gyMid(m,b,zw))return false;
 const k=Math.ceil(Math.abs(L[0]-cx)/.65);for(let a=0;a<=k;a++){const w=cemW(m,cx+(L[0]-cx)*a/k,zw);if(!gyClear(w.x,w.z,.35))return false;}return true;}
/* the first plot is where the place was found. Another may be opened when there is room for it and it touches one that came before it */
function gyOk(m,b){if(!b)return true;if(RT>GY.okT){GY.ok.clear();GY.okT=RT+90;}let v=GY.ok.get(b);if(v!==undefined)return v;const q=GY.B[b];v=false;
 if(q&&gyRoom(m,b)&&gyMid(m,b,-99)){{const N=[];if(q[0])N.push((q[0]-Math.sign(q[0]))+','+q[1]);if(q[1])N.push(q[0]+','+(q[1]-1));for(const k of N){const a=GY.ix.get(k);if(a!=null&&a<b&&gyOk(m,a)){v=true;break;}}}}
 GY.ok.set(b,v);return v;}
/* ---------- where the edge of town is, and the place past it ---------- */
function gyEdge(){const c=CAMP.pos,D=[];for(const h of HOMES.values())D.push(Math.hypot(h.pos.x-c.x,h.pos.z-c.z)+1.5);for(const B of BLD.list)D.push(Math.hypot(B.x-c.x,B.z-c.z)+(B.R||3)*.6);
 if(D.length<3)return Math.min(cemTownR(),WR*.5);D.sort((a,b)=>a-b);return D[Math.max(0,Math.ceil(D.length*.93)-1)];}   // (a lone hut or a tower far out in the wild is not the town)
function gyFind(){const c=CAMP.pos,E=gyEdge(),P=[];for(const h of HOMES.values())P.push(h.pos.x,h.pos.z);for(const B of BLD.list)P.push(B.x,B.z);
 const at=(d,need)=>{let best=null,bs=1e9;for(let k=0;k<48;k++){const a=k/48*TAU+.05,x=c.x+Math.sin(a)*d,z=c.z+Math.cos(a)*d;if(Math.hypot(x,z)>WR-11.5)continue;
   const m={x:+x.toFixed(2),z:+z.toFixed(2),r:+Math.atan2(c.x-x,c.z-z).toFixed(3)};if(!gyRoom(m,0)||!gyMid(m,0,-99))continue;let n=0;for(let b=1;b<=5;b++)if(gyRoom(m,b))n++;if(n<need)continue;
   let far=0;for(let i=0;i<P.length;i+=2){const px=P[i]-c.x,pz=P[i+1]-c.z;if(Math.hypot(px,pz)<d+5)continue;let da=Math.abs(Math.atan2(px,pz)-a);if(da>Math.PI)da=TAU-da;if(da<.6)far++;}   // houses still further out that way
   let tr=0;for(const q of SCENCOL){if(!q)continue;const dx=q.x-m.x,dz=q.z-m.z;if(dx*dx+dz*dz<330)tr++;}                                                                                     // trees and rocks to bury round
   const s=Math.abs(heightAt(x+4,z)-heightAt(x-4,z))+Math.abs(heightAt(x,z+4)-heightAt(x,z-4))+far*1.5+(5-n)*.6+tr*.12;if(s<bs){bs=s;best=m;}}return best;};
 let r=null;for(let d=E+12;d<WR-13&&!r;d+=3)r=at(d,3);if(!r)for(let d=E+7;d<WR-11&&!r;d+=3)r=at(d,0);return r;}
{const f=cemFind;cemFind=function(){let s=null;try{s=gyFind();}catch(e){softErr('graveyard site',e);}return s||f.apply(this,arguments);};}
/* ---------- a grave is given its place: the first free one, plot after plot, and never on top of a tree or a rock ---------- */
function gyBad(x,z){try{if(Math.hypot(x,z)>WR-1.5||plcWet(x,z,1)||!gyClear(x,z,.8)||bldAt(x,z,.9))return true;
  for(const e of solAt(x,z)){const u=e.src&&e.src.userData;if(!e.f||!e.f.d||(u&&(u.gyS!=null||u.gyF!=null)))continue;if(solD(e.f,x,z)<.8)return true;}return false;}catch(e){return false;}}   // (its own fence and stones are not in its way)
function gyOut(g){const m=cemMesh(g);if(m){scene.remove(m);EVID.delete(m);}delete g.c;delete g.s;delete g.spec;g.x=g.z=null;}   // the stone goes; the name stays in the book
const gyDear=g=>!!(g.loved||kinRx.test(g.rel||'')||/lover|friend|fianc/i.test(g.rel||''));
cemPlace=function(gv){if(!gv||gv.c)return false;const m=cemSite();if(!m)return false;const n=gyN(),used=new Set();for(const g of graves())if(g&&g.c&&g.s!=null)used.add(g.s);
 const put=()=>{for(let b=0;b<GY.B.length;b++){let free=false;for(let j=0;j<n;j++)if(!used.has(b*n+j)){free=true;break;}if(!free||!gyOk(m,b))continue;
  for(let j=0;j<n;j++){const i=b*n+j;if(used.has(i))continue;const p=cemSlot(i);if(gyBad(p.x,p.z)||!gyReach(m,i))continue;gv.x=p.x;gv.z=p.z;gv.c=1;gv.s=i;return true;}}return false;};
 if(put())return true;
 // the ground allows no further plot: the oldest stone that nobody is close to makes way
 const old=graves().filter(g=>g&&g!==gv&&g.c&&g.s!=null&&!gyDear(g)).sort((a,b)=>(a.t||0)-(b.t||0))[0];if(!old||used.size<8)return false;used.delete(old.s);gyOut(old);return put();};
{const f=cemMesh;cemMesh=function(gv){if(!gv||gv.x==null)return null;const g=GY.map.get(gv);if(g&&EVID.has(g))return g;return f.apply(this,arguments);};}
/* ---------- the stones of a plot are one piece; each grave keeps its own spot to be touched, and its flowers ---------- */
function gyBlk(b){let R=GY.blk.get(b);if(!R){const S=new THREE.Group();S.userData.gyS=b;scene.add(S);R={S,M:null,F:null};GY.blk.set(b,R);}return R;}
function gyAdopt(gv){if(!gv||!gv.c||gv.s==null||gv.x==null||!mem.cem)return;let g=null;for(const q of EVID)if(q.userData&&q.userData.ev&&q.userData.ev.gv===gv)g=q;if(!g||g.userData.gy!=null)return;
 const b=Math.floor(gv.s/gyN());g.userData.gy=b;for(const c of g.children)if(c.isMesh&&c.geometry===GRV.geo){c.visible=false;c.castShadow=false;}gyBlk(b).S.add(g);GY.map.set(gv,g);GY.dirty.add(b);}
{const f=graveBuild;graveBuild=function(gv){const r=f.apply(this,arguments);try{gyAdopt(gv);}catch(e){softErr('graveyard',e);}return r;};}
{const f=EVID.delete;EVID.delete=function(g){try{if(g&&g.userData&&g.userData.gy!=null){GY.dirty.add(g.userData.gy);if(g.parent&&g.parent!==scene)g.parent.remove(g);}}catch(e){}return f.call(this,g);};}
function gyStones(b){const R=GY.blk.get(b);if(!R)return;if(R.M){R.S.remove(R.M);R.M.geometry.dispose();R.M=null;}const L=R.S.children.filter(g=>g.userData&&g.userData.gy===b);
 if(!L.length){if(!R.F){scene.remove(R.S);GY.blk.delete(b);}return;}
 const src=graveGeo(),P=src.attributes.position,Nm=src.attributes.normal,C=src.attributes.color,I=src.index,nv=P.count,ni=I.count,pos=new Float32Array(L.length*nv*3),nor=new Float32Array(L.length*nv*3),col=new Float32Array(L.length*nv*3),idx=new Uint16Array(L.length*ni),v=new THREE.Vector3(),m3=new THREE.Matrix3();
 L.forEach((g,k)=>{g.updateMatrix();m3.getNormalMatrix(g.matrix);const o=k*nv*3;for(let i=0;i<nv;i++){v.fromBufferAttribute(P,i).applyMatrix4(g.matrix);pos[o+i*3]=v.x;pos[o+i*3+1]=v.y;pos[o+i*3+2]=v.z;v.fromBufferAttribute(Nm,i).applyMatrix3(m3).normalize();nor[o+i*3]=v.x;nor[o+i*3+1]=v.y;nor[o+i*3+2]=v.z;}
  col.set(C.array,o);for(let i=0;i<ni;i++)idx[k*ni+i]=I.getX(i)+k*nv;});
 const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(pos,3));G.setAttribute('normal',new THREE.BufferAttribute(nor,3));G.setAttribute('color',new THREE.BufferAttribute(col,3));G.setIndex(new THREE.BufferAttribute(idx,1));
 const M=new THREE.Mesh(G,GRV.mat);M.castShadow=M.receiveShadow=true;M.userData.keep=1;M.raycast=function(){};R.S.add(M);R.M=M;}
function gyFlush(){for(const b of [...GY.dirty]){GY.dirty.delete(b);try{gyStones(b);}catch(e){softErr('graveyard stones',e);}}try{renderer.shadowMap.needsUpdate=true;}catch(e){}}
/* ---------- the fence: round the plots in use, a way in on every side of every plot ---------- */
function gyFenceOff(){for(const [b,R] of [...GY.blk]){if(R.F){scene.remove(R.F);R.F.traverse(x=>{if(x.isMesh&&x.userData.mg)x.geometry.dispose();});R.F=null;}if(!R.M&&!R.S.children.length){scene.remove(R.S);GY.blk.delete(b);}}}
cemDress=function(){if(!GY.t0&&cemReady()){GY.t0=1;try{gyTick();}catch(e){softErr('graveyard',e);}}   // (first of all, once: is it where it belongs? No fence is put up round a place it is about to leave)
 const m=mem.cem;if(!m)return;const n=gyN(),U=new Set();for(const g of graves())if(g&&g.c&&g.s!=null)U.add(Math.floor(g.s/n));
 if(!U.size){GY.fs=[];GY.use=new Set();if(CEM.g||CEM.key){gyFenceOff();CEM.g=null;CEM.key='';GY.box=null;}return;}
 U.add(0);const key=[m.x,m.z,m.r].join()+'|'+[...U].sort((a,b)=>a-b).join();if(CEM.g&&CEM.key===key)return;gyFenceOff();
 if(!CEM.geo){CEM.geo=new THREE.BoxGeometry(1,1,1);CEM.mat=new THREE.MeshStandardMaterial({color:LC('#6a5642'),roughness:.92});CEM.stone=new THREE.MeshStandardMaterial({color:LC('#8d8a84'),roughness:.95,flatShading:true});}
 const has=(s,d)=>{const k=GY.ix.get(s+','+d);return k!=null&&U.has(k);},seen=new Set(),FS=[];let first=null;
 for(const b of [...U].sort((a,b)=>a-b)){const c=gyCell(b);if(!c)continue;const G=new THREE.Group();G.userData.noGrass=1;G.userData.gyF=b;
  const box=(mat,sx,sy,sz,lx,y,lz,ry,rz)=>{const w=cemW(m,lx,lz),q=new THREE.Mesh(CEM.geo,mat);q.scale.set(sx,sy,sz);q.position.set(w.x,gY(w.x,w.z)+y,w.z);q.rotation.set(0,m.r+(ry||0),rz||0,'YXZ');q.castShadow=sy>1.5;q.receiveShadow=true;G.add(q);return q;};
  const post=(lx,lz,tall)=>{const k=Math.round(lx*10)+','+Math.round(lz*10);if(seen.has(k))return;seen.add(k);if(tall){box(CEM.mat,tall>1.5?.15:.12,tall,tall>1.5?.15:.12,lx,tall/2,lz);if(tall>1.5)box(CEM.stone,.34,.3,.34,lx,.12,lz);}else box(CEM.mat,.09,.62,.09,lx,.3,lz);};
  // one side of the plot, from a to b; gap: where the way in is (how far along, half its width, how tall its posts)
  const run=(ax,az,bx,bz,gap)=>{const L=Math.hypot(bx-ax,bz-az),ux=(bx-ax)/L,uz=(bz-az)/L,ry=Math.atan2(-uz,ux),S=gap?[[0,gap.t-gap.h,0,1],[gap.t+gap.h,L,1,0]]:[[0,L,0,0]];
   for(const [t0,t1,g0,g1] of S){FS.push([Math.min(ax+ux*t0,ax+ux*t1),Math.min(az+uz*t0,az+uz*t1),Math.max(ax+ux*t0,ax+ux*t1),Math.max(az+uz*t0,az+uz*t1)]);const k=Math.max(1,Math.round((t1-t0)/1.5));let prev=null;for(let i=0;i<=k;i++){const t=t0+(t1-t0)*i/k,lx=ax+ux*t,lz=az+uz*t;post(lx,lz,(i===0&&g0)||(i===k&&g1)?gap.tall:0);
     if(prev){const a=cemW(m,prev[0],prev[1]),e=cemW(m,lx,lz),mx=(prev[0]+lx)/2,mz=(prev[1]+lz)/2,c0=cemW(m,mx,mz),ya=gY(a.x,a.z),dy=gY(e.x,e.z)-ya,sl=Math.hypot(lx-prev[0],lz-prev[1]);for(const y of [.26,.5])box(CEM.mat,Math.hypot(sl,dy),.045,.05,mx,y+dy/2+ya-gY(c0.x,c0.z),mz,ry,Math.atan2(dy,sl));}prev=[lx,lz];}}};
  const cx=c.s*GY.W;
  if(!c.d||!has(c.s,c.d-1)){run(c.x0,c.z1,c.x1,c.z1,{t:GY.W/2,h:.95,tall:b?1.15:2});if(!b){box(CEM.mat,2.3,.13,.17,cx,2.02,c.z1);box(CEM.mat,.07,.5,.07,cx,2.33,c.z1);box(CEM.mat,.3,.07,.07,cx,2.4,c.z1);}}
  if(!has(c.s,c.d+1))run(c.x0,c.z0,c.x1,c.z0,{t:GY.W/2,h:.8,tall:.95});
  if(!has(c.s-1,c.d))run(c.x0,c.z0,c.x0,c.z1,{t:5.56,h:.8,tall:.95});   // (at the walk between the second row and the third)
  if(!has(c.s+1,c.d))run(c.x1,c.z0,c.x1,c.z1,{t:5.56,h:.8,tall:.95});
  if(!G.children.length)continue;scene.add(G);try{mgMerge(G);}catch(e){softErr('merge cemetery',e);}gyBlk(b).F=G;if(!first)first=G;}
 CEM.g=first;CEM.key=key;GY.box=null;GY.fs=FS;GY.use=new Set();let R=0;for(const b of U){const c=gyCell(b);if(!c)continue;GY.use.add((c.s+64)*128+c.d);for(const x of [c.x0,c.x1])for(const z of [c.z0,c.z1])R=Math.max(R,Math.hypot(x,z));}GY.rad=R+1.5;
 try{renderer.shadowMap.needsUpdate=true;}catch(e){}};
/* ---------- the paths: where one walks in there, and where not ----------
   Whoever looks for a way is told, exactly: not through the fence (a thin rail could slip between two looks at the ground), not across a grave or a place
   kept for one. What is left is the gate, the path down the middle and the walks between the rows. */
function gyShut(x,z,S,G){const c=mem.cem,U=GY.use;if(!c||!U.size)return false;const dx=x-c.x,dz=z-c.z;if(dx*dx+dz*dz>GY.rad*GY.rad)return false;if(GY.r!==c.r){GY.r=c.r;GY.cs=Math.cos(c.r);GY.sn=Math.sin(c.r);}
 const cs=GY.cs,sn=GY.sn,lx=dx*cs-dz*sn,lz=dx*sn+dz*cs,h=.4;
 for(const f of GY.fs)if(lx>f[0]-h&&lx<f[2]+h&&lz>f[1]-h&&lz<f[3]+h)return true;
 const s=Math.round(lx/GY.W),d=lz>-10.3?0:Math.floor((-10.3-lz)/GY.P)+1;if(!U.has((s+64)*128+d))return false;
 const u=lx-s*GY.W,au=Math.abs(u);if(au<=.48||au>=4.02)return false;                                                                    // (three graves side by side are one strip: nobody squeezes between two crosses)
 const z0=-.3-GY.P*d,r=clamp(Math.round((z0-.085-lz)/GY.D),0,3),cz=z0-GY.D*r;if(lz<=cz-1.02||lz>=cz+.85)return false;
 // whoever stands among the graves of a row, or is sent there, may step over the mounds to the walk; never through the crosses
 for(const q of [S,G]){if(!q)continue;const ex=q.x-c.x,ez=q.z-c.z,qx=ex*cs-ez*sn-s*GY.W,qz=ex*sn+ez*cs,aq=Math.abs(qx);if(qx*u>0&&aq>.48&&aq<4.02&&qz>cz-1.02&&qz<cz+.85)return lz<cz-.56;}
 return true;}
{const f=pthShut;pthShut=function(x,z,m,S,G,self){return gyShut(x,z,S,G)||f.apply(this,arguments);};}
{const f=solCross;solCross=function(ax,az,bx,bz,far,m){const r=f.apply(this,arguments);if(r!==false)return r;const c=mem.cem;if(!c||!GY.use.size||(ax-c.x)**2+(az-c.z)**2>(GY.rad+far)**2)return false;
  const l=Math.hypot(bx-ax,bz-az),n=Math.min(l,far);if(l<.6)return false;const ux=(bx-ax)/l,uz=(bz-az)/l,S={x:ax,z:az},G={x:bx,z:bz};for(let s=.5;s<n;s+=.3)if(gyShut(ax+ux*s,az+uz*s,S,G))return s;return false;};}
/* at a grave one stands in the walk before it: the mourners side by side, the onlookers one walk further off (or outside the fence), and Job on the side where there is room */
const gyAcross=(gv,n,w)=>{const c=gyCell(Math.floor(gv.s/gyN())),L=cemLocal(gv.s),half=(n-1)*w/2,lo=c.x0+.85+half,hi=c.x1-.85-half;return [lo>hi?(c.x0+c.x1)/2:clamp(L[0],lo,hi),L[1],c];};
{const f=fnSpot;fnSpot=function(gv,i,n){try{const m=mem.cem;if(m&&gv&&gv.c&&gv.s!=null&&gv.x!=null){const w=.62,A=gyAcross(gv,n,w),p=cemW(m,A[0]+(i-(n-1)/2)*w,A[1]+1.3);return {x:p.x,z:p.z};}}catch(e){}return f.apply(this,arguments);};}
{const f=fnFrame;fnFrame=function(gv){const F=f.apply(this,arguments);try{if(gv&&gv.c&&gv.s!=null&&mem.cem&&(gv.s%gyN())%CEM.cols>=3){F.rx=-F.rx;F.rz=-F.rz;}}catch(e){}return F;};}
{const f=evCrowd;evCrowd=function(E,spots,max){try{const gv=E&&E.k==='funeral'&&E.gv,m=mem.cem;if(m&&gv&&gv.c&&gv.s!=null&&gv.x!=null&&spots&&spots.length){const n=spots.length,w=.9,A=gyAcross(gv,n,w),row=Math.floor((gv.s%gyN())/CEM.cols),lz=A[1]+(row?GY.D+1.3:A[2].d?1.95:3.9);
    spots=spots.map((q,i)=>cemW(m,A[0]+(i-(n-1)/2)*w,lz));}}catch(e){}return f.call(this,E,spots,max);};}
/* ---------- nothing is pitched, laid out, built or held among the graves, nor on the ground it will grow onto ---------- */
function gyBox(){const n=gyN();let s0=0,s1=0,d1=0;for(const g of graves())if(g&&g.c&&g.s!=null){const q=GY.B[Math.floor(g.s/n)];if(q){if(q[0]<s0)s0=q[0];if(q[0]>s1)s1=q[0];if(q[1]>d1)d1=q[1];}}
 const k=LBIG?1:0;return GY.box={x0:(s0-k-.5)*GY.W-.4,x1:(s1+k+.5)*GY.W+.4,z0:-10.3-(d1+k)*GY.P-.4,z1:3.2,t:RT+20};}
cemIn=function(x,z,mg){const m=mem.cem;if(!m)return false;const B=GY.box&&RT<GY.box.t?GY.box:gyBox(),dx=x-m.x,dz=z-m.z,cs=Math.cos(m.r),sn=Math.sin(m.r),lx=dx*cs-dz*sn,lz=dx*sn+dz*cs;mg=mg||0;return lx>B.x0-mg&&lx<B.x1+mg&&lz>B.z0-mg&&lz<B.z1+mg;};
{const f=landFar;landFar=function(){let r=f.apply(this,arguments);try{if(mem.cem)for(const g of mem.graves||[])if(g&&g.c&&g.x!=null){const d=Math.hypot(+g.x,+g.z);if(isFinite(d)&&d>r)r=d;}}catch(e){}return r;};}
/* ---------- very many stones before the oldest make way; and what a grave remembers of the one who lies there ---------- */
function gySlim(s){const o={slim:1};for(const k of ['category','name','fam','gender','age','age_stage','role','born','height','hair_color','hair_style','outfit_color','skin_tone','eye_color','personality','lk'])if(s[k]!=null)o[k]=s[k];return o;}
lvYard=function(){try{const c=gyDear,A=graves(),S=A.filter(g=>g&&g.c);
  if(S.length>GY.cap){const L=S.filter(g=>!c(g)).sort((a,b)=>(a.t||0)-(b.t||0));let n=S.length;while(n>GY.cap&&L.length>4){gyOut(L.shift());n--;}}
  // everything about the latest and about the ones Job was close to; of the others, who they were
  const W=A.filter(g=>g&&g.spec&&!g.spec.slim).sort((a,b)=>(b.t||0)-(a.t||0));let k=0,kl=0;for(const g of W){if(c(g)?kl++<GY.full:k++<GY.full)continue;g.spec=gySlim(g.spec);}
 }catch(e){softErr('graveyard',e);}};
/* ---------- it is a long way out now: the mourners are given the time to walk it ---------- */
for(const k of ['funeral','gravevisit']){const K=EVK[k];if(!K)continue;const st=K.start,tk=K.tick;
 K.start=function(E){const r=st.apply(this,arguments);try{if(r&&E.c){let d=0;for(const o of E.parts){const p=o.g.position;d=Math.max(d,Math.hypot(p.x-E.c.x,p.z-E.c.z));}E.__gyT=T+clamp(d/1.15+15,0,280);}}catch(e){}return r;};
 K.tick=function(E){try{if(E.phase==='gather'&&E.__gyT&&T<E.__gyT+42){E.t0=T;if(T<E.__gyT&&T-E.t>40)E.t=T-40;}}catch(e){}   // (the time every gathering is given at the most counts from when they are there)
  return tk.apply(this,arguments);};}
/* ---------- looking after it ---------- */
/* once the village stands: every stone where its place is (a place that is no longer on the land, or where something stands now, gives its grave back to be placed again) */
function gyCheck(){const m=mem.cem;if(!m)return;const n=gyN();let ch=0;for(const gv of graves()){if(!gv||!gv.c||gv.s==null)continue;const p=cemSlot(gv.s),same=gv.x!=null&&Math.hypot(p.x-gv.x,p.z-gv.z)<.06;
  if(!gyCell(Math.floor(gv.s/n))||Math.hypot(p.x,p.z)>WR-1.2||(!same&&gyBad(p.x,p.z))){const old=cemMesh(gv);if(old){scene.remove(old);EVID.delete(old);}delete gv.c;delete gv.s;ch++;continue;}if(same&&cemMesh(gv))continue;
  const old=cemMesh(gv);if(old){scene.remove(old);EVID.delete(old);}gv.x=p.x;gv.z=p.z;try{graveBuild(gv);}catch(e){softErr('grave place',e);}ch++;}
 if(ch){try{cemDress();}catch(e){}saveSoon();}}
/* the town has grown round it: out to the edge again, every stone in the order it lay */
function gyMove(s){const G=graves().filter(g=>g&&g.c&&g.x!=null).sort((a,b)=>(a.s||0)-(b.s||0));for(const gv of G){const old=cemMesh(gv);if(old){scene.remove(old);EVID.delete(old);}delete gv.c;delete gv.s;}
 gyFenceOff();for(const R of GY.blk.values()){if(R.M)R.M.geometry.dispose();scene.remove(R.S);}GY.blk.clear();GY.dirty.clear();GY.ok.clear();GY.box=null;CEM.g=null;CEM.key='';GY.fs=[];GY.use=new Set();
 mem.cem={x:s.x,z:s.z,r:s.r,told:1,at:NOW()};GY.moved++;
 for(const gv of G){try{cemPlace(gv);graveBuild(gv);}catch(e){softErr('grave move',e);}}
 try{cemDress();}catch(e){softErr('graveyard fence',e);}try{addNews('🪦','The graveyard was moved out to the edge of the village, where it has room to grow.');}catch(e){}saveSoon();}
function gySite(){const m=mem.cem;if(!m||RT<GY.siteT)return;GY.siteT=RT+75;try{if(VLF.ev&&VLF.ev.gv)return;for(const v of VLF.games)if(v&&v.gv){GY.siteT=RT+20;return;}}catch(e){}
 const c=CAMP.pos,d=Math.hypot(m.x-c.x,m.z-c.z);if(d>=gyEdge()-4)return;const s=gyFind();if(!s||Math.hypot(s.x-c.x,s.z-c.z)<d+12){GY.siteT=RT+900;return;}gyMove(s);}
function gyTick(){if(!cemReady())return;gySite();if(!GY.chk){GY.chk=1;gyCheck();}}
{const f=updWorld;updWorld=function(dt){const r=f.apply(this,arguments);try{if(GY.dirty.size)gyFlush();if(RT>GY.t){GY.t=RT+5;gyTick();}}catch(e){softErr('graveyard',e);}return r;};}
setTimeout(()=>{try{Object.assign(window.__JOB,{GY,gyShut,gyReach,gyMid,gyCell,gyRoom,gyOk,gyEdge,gyFind,gyMove,gySite,gyCheck,gyBox,gyStones,cemLocal:i=>cemLocal(i),cemPlace:g=>cemPlace(g),cemDress:()=>cemDress(),cemIn:(x,z,m)=>cemIn(x,z,m),cemMesh:g=>cemMesh(g),lvYard:()=>lvYard()});}catch(e){}},0);
