/* ================= what stands there is solid, in its real shape =================
   Until now every made thing had one round "keep out" spot in its middle, three metres wide at most: people walked through the ends of a hall, a dock or a bridge.
   Now each of them is looked at once where it stands: the ground under it is cut into squares of 20 cm, and every square is either open, closed, or something one can step onto
   (the planks of a bridge, a low floor). From that comes a map of how far it is to the nearest closed square, and everybody - people, Job, animals - keeps to it:
   1. nobody gets into a closed square, whoever or whatever pushes them;
   2. whoever is sent to a spot inside something goes to the nearest open spot beside it;
   3. whoever has something big in the way takes a path round it (or over it, if it is a bridge) before they get there. */
const SOL={c:.2,L:[],m:new Map(),g:new Map(),dk:0,job:null,t:0,ms:0,max:0,made:0,out:0,path:0,none:0,aim:0,off:false,base:null,wild:new WeakMap()};
const solKey=(x,z)=>(Math.floor(x/4)+2048)*4096+Math.floor(z/4)+2048;
SOL.base=heightAt;                                                                     // the ground without the planks
/* ---------- looking at one thing ----------
   e: {src, o, B, kind}. A generator: it is worked off a little at a time, so that nobody notices. */
const solArea=(p,r,s)=>{const a=r.x-p.x,b=r.y-p.y,c=r.z-p.z,d=s.x-p.x,e=s.y-p.y,f=s.z-p.z;return Math.hypot(b*f-c*e,c*d-a*f,a*e-b*d)/2;};   // (compared with its shadow on the ground: how level it lies)
function* solMeasure(e){const c=SOL.c,way=!!(e.o&&/\b(foot)?(bridge|pier|dock|jetty|deck|boardwalk|walkway|gangway|ramp|stairs?|steps|platform|porch|stage|podium)\b/i.test(e.o.spec.name||'')),UP=way?.62:.33,src=e.src;src.updateWorldMatrix(true,true);const M=[],v=new THREE.Vector3(),b=new THREE.Box3(),bb=new THREE.Box3();
 src.traverse(q=>{if(!q.isMesh||q.isSkinnedMesh||!q.geometry||!q.geometry.attributes.position)return;for(let p=q;p&&p!==src.parent;p=p.parent)if(p.visible===false&&p!==src)return;const m=Array.isArray(q.material)?q.material[0]:q.material;if(!m||m.visible===false||(m.transparent&&m.opacity<.45)||m.depthWrite===false||q.userData.soft)return;M.push(q);bb.setFromObject(q);b.union(bb);});
 if(!M.length||!isFinite(b.min.x+b.max.x))return null;if(b.max.y-SOL.base((b.min.x+b.max.x)/2,(b.min.z+b.max.z)/2)<.32)return {x0:0,z0:0,nx:0,nz:0,d:null,h:null,any:0};   // low enough to step over
 const pad=1.4,x0=Math.floor((b.min.x-pad)/c)*c,z0=Math.floor((b.min.z-pad)/c)*c,nx=Math.ceil((b.max.x+pad-x0)/c),nz=Math.ceil((b.max.z+pad-z0)/c),N=nx*nz;if(N>26000||nx<3||nz<3)return null;
 const base=new Float32Array(N),occ=new Int32Array(N),top=new Map(),SL=.15,B=e.B;for(let j=0,i=0;j<nz;j++)for(let k=0;k<nx;k++,i++)base[i]=B?heightAt(x0+(k+.5)*c,z0+(j+.5)*c):SOL.base(x0+(k+.5)*c,z0+(j+.5)*c);yield;
 // every surface, in points about ten centimetres apart, sorted into slices of 15 cm above the ground
 const P=[new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3()],mt=new THREE.Matrix4(),im=new THREE.Matrix4();let n=0;
 for(const q of M){const A=q.geometry.attributes.position,ix=q.geometry.index,cnt=ix?ix.count:A.count,I=q.isInstancedMesh?q.count:1;for(let w=0;w<I;w++){if(q.isInstancedMesh){q.getMatrixAt(w,im);mt.multiplyMatrices(q.matrixWorld,im);}else mt.copy(q.matrixWorld);
   for(let t=0;t+2<cnt;t+=3){for(let k=0;k<3;k++)P[k].fromBufferAttribute(A,ix?ix.getX(t+k):t+k).applyMatrix4(mt);const [p,r,s]=P,lo=Math.min(p.y,r.y,s.y),hi=Math.max(p.y,r.y,s.y);
    const ci=clamp(Math.floor((p.x-x0)/c),0,nx-1),cj=clamp(Math.floor((p.z-z0)/c),0,nz-1),h0=base[cj*nx+ci];if(lo>h0+3.4||hi<h0-1.2)continue;
    const l1=p.distanceTo(r),l2=p.distanceTo(s),l3=r.distanceTo(s),ex=r.x-p.x,ez=r.z-p.z,fx=s.x-p.x,fz=s.z-p.z,ar=Math.abs(ex*fz-ez*fx)/2,flat=ar>.012&&ar>solArea(p,r,s)*.8,ku=Math.max(1,Math.min(240,Math.ceil(Math.max(l1,l2,l3)/.11)));
    for(let a=0;a<=ku;a++)for(let d=0;d<=ku-a;d++){const f=a/ku,g=d/ku,h=1-f-g,x=p.x*h+r.x*f+s.x*g,z=p.z*h+r.z*f+s.z*g,X=Math.floor((x-x0)/c),Z=Math.floor((z-z0)/c);if(X<0||Z<0||X>=nx||Z>=nz)continue;const i=Z*nx+X,y=p.y*h+r.y*f+s.y*g-base[i];if(y<.03||y>=4.4)continue;const u=Math.floor(y/SL);occ[i]|=1<<u;if(flat&&u<16){const K=i*16+u,o=top.get(K);if(o===undefined||y>o)top.set(K,y);}}
    n+=ku*ku;if(n>5000){n=0;yield;}}}}
 yield;
 const closed=new Uint8Array(N),st=new Float32Array(N).fill(-1),free=(i,y)=>{const a=Math.floor((y+.32)/SL),z=Math.floor((y+1.55)/SL);for(let u=a;u<=z&&u<30;u++)if(occ[i]&(1<<u))return false;return true;};
 if(B){// a building has its own walls and door: here only what stands outside them counts, and nothing in front of the door
  const yard=B.K.open||bldBare(B),D=B.K.doorX||0,dw=(B.K.doorW||1.5)/2+.12;for(let j=0,i=0;j<nz;j++)for(let k=0;k<nx;k++,i++){st[i]=0;if(!occ[i])continue;const [lx,lz]=bldLocal(B,x0+(k+.5)*c,z0+(j+.5)*c);
   if(!yard&&!B.K.drape&&lz>B.hd+.02&&lz<B.hd+1.8&&(B.K.nofront?Math.abs(lx)<B.hw:Math.abs(lx-D)<dw+.25)){let t=0;for(let q=0;q<16;q++)if(occ[i]&(1<<q)){const y=top.get(i*16+q);if(y>t&&y<=B.y-base[i]+.1&&free(i,y))t=y;}if(t>.06){st[i]=t;continue;}}   // the step at the door: up it, not through it
   if(free(i,0))continue;if(!yard){if(Math.abs(lx)<B.hw+.1&&Math.abs(lz)<B.hd+.1)continue;if(lz>0&&lz<B.hd+2.2&&(B.K.nofront?Math.abs(lx)<B.hw-.35:Math.abs(lx-D)<dw))continue;}closed[i]=1;}}
 else{// from the open ground inwards: where could somebody walk? up to 33 cm at a step (a big one up to a bridge or a landing), and room for the body above
  const Q=[];const put=(i,y)=>{st[i]=y;Q.push(i);};for(let k=0;k<nx;k++){put(k,0);put((nz-1)*nx+k,0);}for(let j=1;j<nz-1;j++){put(j*nx,0);put(j*nx+nx-1,0);}
  for(let h=0;h<Q.length;h++){const i=Q[h],y=st[i],X=i%nx,Z=i/nx|0;for(const [a,d] of [[1,0],[-1,0],[0,1],[0,-1]]){const u=X+a,w=Z+d;if(u<0||w<0||u>=nx||w>=nz)continue;const j=w*nx+u;if(st[j]>=0)continue;let best=-1;if(y<=UP+.07&&free(j,0)&&!(occ[j]&6))best=0;for(let s=0;s<16;s++){if(!(occ[j]&(1<<s)))continue;const t=top.get(j*16+s);if(t>best&&t<=y+UP&&t>=y-UP-.1&&free(j,t))best=t;}if(best>=0)put(j,best);}if((h&2047)===2047)yield;}
  for(let i=0;i<N;i++){if(st[i]<0){closed[i]=1;continue;}const X=i%nx,Z=i/nx|0;for(const [a,d] of [[1,0],[-1,0],[0,1],[0,-1]]){const u=X+a,w=Z+d;if(u<0||w<0||u>=nx||w>=nz)continue;const j=w*nx+u;if(st[j]>=0&&st[i]-st[j]>UP+.07){closed[i]=1;break;}}}
  yield;
  // a gap one can't stand in with both shoulders is no gap: only what a grown person gets into stays open
  const R=.42,d=solDist(closed,nx,nz,c),ok=new Uint8Array(N),q=[];for(let k=0;k<nx;k++){q.push(k,(nz-1)*nx+k);}for(let j=0;j<nz;j++)q.push(j*nx,j*nx+nx-1);for(const i of q)ok[i]=1;for(let h=0;h<q.length;h++){const i=q[h],X=i%nx,Z=i/nx|0;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const u=X+a,w=Z+b;if(u<0||w<0||u>=nx||w>=nz)continue;const j=w*nx+u;if(!ok[j]&&d[j]>=R){ok[j]=1;q.push(j);}}}
  yield;const no=new Uint8Array(N);for(let i=0;i<N;i++)no[i]=ok[i];const near=solDist(no,nx,nz,c);for(let i=0;i<N;i++)if(!closed[i]&&!ok[i]&&near[i]>R+.05)closed[i]=1;}
 yield;let any=0;for(let i=0;i<N;i++)any+=closed[i];
 let deck=null;{let up=0;for(let i=0;i<N;i++)if(!closed[i]&&st[i]>.05)up++;if(up>(B?2:6)){// how high the planks and steps are, carried on under the rails so that the edge is no cliff, and evened out a little: one walks up, one does not jump
   const D=new Float32Array(N),has=new Uint8Array(N);for(let i=0;i<N;i++)if(!closed[i]){D[i]=Math.max(0,st[i]);has[i]=1;}
   const round=(i,fn)=>{const X=i%nx,Z=i/nx|0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const u=X+a,w=Z+b;if(u>=0&&w>=0&&u<nx&&w<nz)fn(w*nx+u);}};
   for(let r=0;r<3;r++){const add=[];for(let i=0;i<N;i++){if(has[i])continue;let s=0,m=0;round(i,j=>{if(has[j]&&D[j]>.05){s+=D[j];m++;}});if(m)add.push([i,s/m]);}for(const [i,y] of add){D[i]=y;has[i]=1;}}
   deck=new Float32Array(N);const lift=new Uint8Array(N);for(let i=0;i<N;i++){deck[i]=base[i]+D[i];if(D[i]>.04)round(i,j=>{lift[j]=1;});}
   for(let r=0;r<(way||B?2:1);r++){const A=deck.slice();for(let i=0;i<N;i++){if(closed[i]||!lift[i])continue;let s=0,m=0;round(i,j=>{if(!closed[j]){s+=A[j];m++;}});if(m)deck[i]=s/m;}for(let i=0;i<N;i++)if(A[i]-base[i]>.04)round(i,j=>{lift[j]=1;});}
   for(let i=0;i<N;i++)if(!lift[i])deck[i]=-1e3;}}
 if(!any&&!deck)return {x0,z0,nx,nz,d:null,h:null,any:0};
 const inv=new Uint8Array(N);for(let i=0;i<N;i++)inv[i]=closed[i]?0:1;const dO=solDist(closed,nx,nz,c),dI=solDist(inv,nx,nz,c),d=new Float32Array(N);for(let i=0;i<N;i++)d[i]=closed[i]?-(dI[i]-c/2):dO[i]-c/2;
 return {x0,z0,nx,nz,d,h:deck,any};}
/* how far every square is from the nearest marked one (exact, two sweeps) */
function solDist(m,nx,nz,c){const N=nx*nz,INF=1e6,f=new Float32Array(N),L=Math.max(nx,nz),v=new Int32Array(L),z=new Float32Array(L+1),g=new Float32Array(L);for(let i=0;i<N;i++)f[i]=m[i]?0:INF;
 const run=(o,s,n)=>{for(let q=0;q<n;q++)g[q]=f[o+q*s];let k=0;v[0]=0;z[0]=-1e9;z[1]=1e9;for(let q=1;q<n;q++){let t;for(;;){const r=v[k];t=((g[q]+q*q)-(g[r]+r*r))/(2*q-2*r);if(t<=z[k]&&k>0)k--;else break;}if(t<=z[k])t=z[k];k++;v[k]=q;z[k]=t;z[k+1]=1e9;}k=0;for(let q=0;q<n;q++){while(z[k+1]<q)k++;const r=v[k];f[o+q*s]=(q-r)*(q-r)+g[r];}};
 for(let x=0;x<nx;x++)run(x,nx,nz);for(let y=0;y<nz;y++)run(y*nx,1,nx);for(let i=0;i<N;i++)f[i]=Math.min(9,Math.sqrt(f[i])*c);return f;}
/* ---------- which things, and are they still where they were ---------- */
function solList(){const W=[];for(const o of OBJ.list){if(!o.alive||o.dying>0||o.person||KS.riding===o||(o.move&&o.move!=='none')||o.spec.edible||o.spec.holdable||o.spec.category==='food'||o.oheld||o.oair||!o.g||o.g.parent!==scene||(OWNS.carry&&OWNS.carry.has(o.id)))continue;if((o._colH!=null&&o._colH<.3)||(o.size&&Math.max(o.size.x,o.size.z)<.5))continue;W.push([o.g,o,null]);}
 for(const B of BLD.list)if(B.g)W.push([B.g,null,B]);
 try{for(const [,g] of EVG)if(g&&g.isObject3D&&g.parent===scene)W.push([g,null,null]);for(const k in WS.g){const g=WS.g[k];if(g&&g.isObject3D&&g.parent===scene)W.push([g,null,null]);}for(const k in TOWNG){const g=TOWNG[k];if(g&&g.isObject3D&&g.parent===scene)W.push([g,null,null]);}if(PILE&&PILE.parent===scene)W.push([PILE,null,null]);
  for(const k in HOL.built){const g=HOL.built[k];if(g&&g.parent===scene)for(const q of g.children)W.push([q,null,null]);}
  // and whatever else has been put up and stands still: tents, snowmen, a stall, a grave
  const no=new Set([K.anchor]);for(const [q] of W)no.add(q);for(const o of OBJ.list)no.add(o.g);for(const h of HOMES.values())no.add(h.g);for(const h of PLC.L)no.add(h.g);for(const B of BLD.list)no.add(B.g);if(BENCH.g)no.add(BENCH.g);if(SHRINE.g)no.add(SHRINE.g);if(RUIN.g)no.add(RUIN.g);const ev=VLF.ev&&VLF.ev.meshes||[];
  for(const g of scene.children){if(g.type!=='Group'||!g.visible||!g.children.length||no.has(g)||ev.includes(g)||(g.userData.owner&&g.userData.owner.rprop===g)||g===JOBM.m)continue;const s=solSig(g,null);let q=SOL.wild.get(g);if(!q||q.s!==s){SOL.wild.set(g,q={s,n:0,ok:0});continue;}if(q.n<4){q.n++;if(q.n<4)continue;q.ok=solStands(g)?1:0;}if(q.ok)W.push([g,null,null]);}}catch(e){softErr('solid list',e);}return W;}
function solStands(g){let sk=0;g.traverse(q=>{if(q.isSkinnedMesh||q.isBone)sk=1;});if(sk)return false;g.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(g),w=Math.max(b.max.x-b.min.x,b.max.z-b.min.z);if(!isFinite(w)||w<.4||w>16)return false;const x=(b.min.x+b.max.x)/2,z=(b.min.z+b.max.z)/2,h=SOL.base(x,z);return b.max.y>h+.4&&b.min.y<h+1.2&&Math.hypot(x,z)<WR+4&&Math.hypot(x-CAMP.pos.x,z-CAMP.pos.z)>3.4;}
const solSig=(g,B)=>{const p=g.position,r=g.rotation,s=g.scale;return [p.x.toFixed(2),p.z.toFixed(2),p.y.toFixed(1),r.y.toFixed(2),r.x.toFixed(2),r.z.toFixed(2),s.x.toFixed(2),g.children.length,B?B.stage+(B.boards?'b':''):''].join();};
function solDrop(e){for(const k of e.cells||[]){const a=SOL.g.get(k);if(a){const i=a.indexOf(e);if(i>=0)a.splice(i,1);if(!a.length)SOL.g.delete(k);}}e.cells=[];if(e.f&&e.f.h)SOL.dk--;e.f=null;if(e.o)e.o.__sol=null;e.src.__sol=null;}
function solPut(e,f){solDrop(e);if(!f)return;e.f=f;if(f.d||f.h){const x1=f.x0+f.nx*SOL.c,z1=f.z0+f.nz*SOL.c;for(let a=Math.floor(f.x0/4);a<=Math.floor(x1/4);a++)for(let b=Math.floor(f.z0/4);b<=Math.floor(z1/4);b++){const k=(a+2048)*4096+b+2048;let q=SOL.g.get(k);if(!q)SOL.g.set(k,q=[]);q.push(e);e.cells.push(k);}}if(f.h)SOL.dk++;e.src.__sol=e;if(e.o)e.o.__sol=e;}
function solTick(){if(SOL.off||!running||!BLD.ready||(typeof WORLDOK==='object'&&WORLDOK&&(WORLDOK.loading||!WORLDOK.ready)))return;
 if(RT>=SOL.t){SOL.t=RT+.5;const W=solList(),seen=new Set();for(const [src,o,B] of W){seen.add(src);let e=SOL.m.get(src);if(!e)SOL.m.set(src,e={src,o,B,k:'',s:'',cells:[],f:null,want:0});const s=solSig(src,B);if(s!==e.k){if(e.f&&!e.B)solDrop(e);   // moved: until it has been looked at again the old round spot stands in for it
     if(s===e.s){e.want=1;}else{e.s=s;e.want=0;}}}
  for(const [src,e] of SOL.m)if(!seen.has(src)){solDrop(e);SOL.m.delete(src);if(SOL.job&&SOL.job.e===e)SOL.job=null;}}
 if(!SOL.job){let b=null,bd=1e9;for(const e of SOL.m.values())if(e.want){const p=e.src.position,t=controls.target,d=(p.x-t.x)**2+(p.z-t.z)**2;if(d<bd){bd=d;b=e;}}if(!b)return;b.want=0;SOL.job={e:b,s:b.s,g:solMeasure(b),t:0};}
 const J=SOL.job,t0=performance.now();try{for(;;){const r=J.g.next();const t=performance.now()-t0;if(r.done){SOL.job=null;J.e.k=J.s;solPut(J.e,r.value);SOL.made++;J.t+=t;SOL.ms+=J.t;SOL.max=Math.max(SOL.max,J.t);break;}if(t>(RT<20?6:2.2)){J.t+=t;break;}}}catch(err){SOL.job=null;J.e.k=J.s;softErr('solid',err);}}
/* ---------- asking ---------- */
const solNone=[];
const solAt=(x,z)=>SOL.g.get(solKey(x,z))||solNone;
/* how far into the open (metres; below nought: inside) */
function solD(f,x,z){const c=SOL.c,u=(x-f.x0)/c-.5,v=(z-f.z0)/c-.5,i=Math.floor(u),j=Math.floor(v);if(i<0||j<0||i>=f.nx-1||j>=f.nz-1||!f.d)return 9;const a=u-i,b=v-j,k=j*f.nx+i,d=f.d;return (d[k]*(1-a)+d[k+1]*a)*(1-b)+(d[k+f.nx]*(1-a)+d[k+f.nx+1]*a)*b;}
/* does this one count for them? In an open yard - a playground, a field, a building site - whoever is in it or going into it is at home among its things */
function solFor(e,px,pz,tx,tz){const B=e.B;if(!B||!(B.K.open||bldBare(B)))return true;return !(bldInside(B,px,pz,-.05)||(tx!=null&&bldInside(B,tx,tz,.1)));}
function solShut(x,z,m,sx,sz,gx,gz){if(SOL.off)return false;for(const e of solAt(x,z)){if(!e.f||!e.f.d)continue;if(solD(e.f,x,z)<m&&solFor(e,sx==null?x:sx,sz==null?z:sz,gx,gz))return true;}return false;}
/* out of it, or away from it: along the slope of the map */
function solPush(p,rad,tx,tz,lim){if(SOL.off)return 0;let moved=0;for(let r=0;r<3;r++){let hit=0;for(const e of solAt(p.x,p.z)){const f=e.f;if(!f||!f.d||!solFor(e,p.x,p.z,tx,tz))continue;const d=solD(f,p.x,p.z);if(d>=rad)continue;const h=.12;let gx=solD(f,p.x+h,p.z)-solD(f,p.x-h,p.z),gz=solD(f,p.x,p.z+h)-solD(f,p.x,p.z-h);const l=Math.hypot(gx,gz);if(l<1e-4){gx=1;gz=0;}else{gx/=l;gz/=l;}let k=rad-d;if(lim!=null){k=Math.min(k,lim-moved);if(k<=0)return moved;}p.x+=gx*k;p.z+=gz*k;moved+=k;hit=1;}if(!hit)break;}return moved;}
/* the nearest open spot to (x,z); coming from (px,pz) the one on their side */
function solOpen(x,z,rad,px,pz){let e=null;for(const q of solAt(x,z))if(q.f&&q.f.d&&solFor(q,px==null?x:px,pz==null?z:pz,x,z)&&solD(q.f,x,z)<rad){e=q;break;}if(!e)return null;const q={x,z};
 if(px!=null&&solD(e.f,x,z)<-.35){const l=Math.hypot(x-px,z-pz);if(l>.5&&l<60){const ux=(x-px)/l,uz=(z-pz)/l;for(let s=l;s>0;s-=.15){const a=px+ux*s,b=pz+uz*s;if(solD(e.f,a,b)>=rad+.02){q.x=a;q.z=b;break;}}}}
 for(let k=0;k<14;k++){const m=solPush(q,rad+.03);if(!m)break;}if(solShut(q.x,q.z,rad-.06)||bldAt(q.x,q.z,.1)&&!bldAt(x,z,.1)||plcWet(q.x,q.z,.1)||Math.hypot(q.x,q.z)>WR-.4&&!bchIn(q.x,q.z,.2)){// not that way: look round about
  let b=null,bd=1e9;for(let r=.4;r<9&&!b;r+=.4)for(let k=0,n=Math.ceil(r*9);k<n;k++){const a=k/n*TAU,u=x+Math.sin(a)*r,w=z+Math.cos(a)*r;if(solShut(u,w,rad)||bldAt(u,w,.2)||plcWet(u,w,.2)||Math.hypot(u,w)>WR-.5)continue;const d=px==null?0:Math.hypot(u-px,w-pz);if(d<bd){bd=d;b=[u,w];}}if(b){q.x=b[0];q.z=b[1];}}
 return q;}
/* is something in the way on the straight line, within reach? */
function solCross(ax,az,bx,bz,far,m){const l=Math.hypot(bx-ax,bz-az),n=Math.min(l,far);if(l<.6)return false;const ux=(bx-ax)/l,uz=(bz-az)/l;let k=0;for(let s=.5;s<n;s+=.3){if(solShut(ax+ux*s,az+uz*s,m,ax,az,bx,bz)){if(++k>1)return s;}else k=0;}return false;}
/* ---------- the planks carry whoever walks on them ---------- */
{const _ha=heightAt;heightAt=function(x,z){let h=_ha(x,z);if(!SOL.dk)return h;const a=SOL.g.get((Math.floor(x/4)+2048)*4096+Math.floor(z/4)+2048);if(!a)return h;for(const e of a){const f=e.f;if(!f||!f.h)continue;const c=SOL.c,u=(x-f.x0)/c-.5,v=(z-f.z0)/c-.5,i=Math.floor(u),j=Math.floor(v);if(i<0||j<0||i>=f.nx-1||j>=f.nz-1)continue;const k=j*f.nx+i,H=f.h,p=H[k],q=H[k+1],r=H[k+f.nx],s=H[k+f.nx+1];if(p<-500||q<-500||r<-500||s<-500)continue;const m=u-i,n=v-j,y=(p*(1-m)+q*m)*(1-n)+(r*(1-m)+s*m)*n;if(y>h)h=y;}return h;};}
/* ---------- everybody keeps to it ---------- */
/* people steer along a wall instead of at it */
{const _sa=steerAround;steerAround=function(p,d,rad,tgt){const r=_sa(p,d,rad,tgt);if(SOL.off||!SOL.g.size)return r;for(const s of [.55,1.05]){const x=p.x+d.x*s,z=p.z+d.z*s;for(const e of solAt(x,z)){const f=e.f;if(!f||!f.d)continue;const D=solD(f,x,z);if(D>=rad+.06||!solFor(e,p.x,p.z,tgt&&tgt.x,tgt&&tgt.z))continue;if(tgt&&Math.hypot(tgt.x-p.x,tgt.z-p.z)<s)continue;const h=.14;let gx=solD(f,x+h,z)-solD(f,x-h,z),gz=solD(f,x,z+h)-solD(f,x,z-h);const l=Math.hypot(gx,gz);if(l<1e-4)continue;gx/=l;gz/=l;const into=d.x*gx+d.z*gz;if(into>-.05)continue;const k=clamp((rad+.06-D)/.35,0,1)*(s<.6?1:.7);let ux=d.x-gx*into*k,uz=d.z-gz*into*k;const m=Math.hypot(ux,uz);if(m<.25){let side=tgt?Math.sign(-gz*(tgt.x-p.x)+gx*(tgt.z-p.z))||1:1;ux=-gz*side;uz=gx*side;}else{ux/=m;uz/=m;}d.x=ux;d.z=uz;}}return r;};}
/* whoever is sent into something is sent beside it */
function solAim(o,p,t){if(!t||(o.__slA===t&&o.__slX===t.x&&o.__slZ===t.z))return;o.__slA=t;const q=solOpen(t.x,t.z,o.person?.3:Math.min(.9,bdySize(o).r)+.08,p.x,p.z);if(q){t.x=q.x;t.z=q.z;SOL.aim++;}o.__slX=t.x;o.__slZ=t.z;}
{const _nw=npcWalk;npcWalk=function(o,p,d,dist,dt){const t=o.target;if(!SOL.off&&t&&SOL.g.size&&!o.__sea)try{const x=t.x,z=t.z;solAim(o,p,t);if(t.x!==x||t.z!==z){d.x=t.x-p.x;d.z=t.z-p.z;dist=Math.hypot(d.x,d.z);const l=dist||1;d.x/=l;d.z/=l;}
   if(!o.__path&&T>(o.__slT||0)){o.__slT=T+(pthNear(o)?.45:1.3)+(o.id%7)*.05;if(dist>1.2&&solCross(p.x,p.z,t.x,t.z,7,.16)){const r=pthFor(o,t.x,t.z);if(r>0)SOL.path++;else if(r<0){SOL.none++;o.__slT=T+5;}else o.__slT=T+.03;}}}catch(e){softErr('solid walk',e);}return _nw(o,p,d,dist,dt);};}
/* animals: a few times a second */
function solBeasts(){if(RT<(SOL.t2||0)||SOL.off)return;SOL.t2=RT+.3;for(const o of critList()){const t=o.target;if(!t||o.hostile)continue;const p=o.g.position;solAim(o,p,t);if(!o.__via&&T>(o.__slT||0)){o.__slT=T+1.2;const r=Math.min(.7,bdySize(o).r);if(solCross(p.x,p.z,t.x,t.z,7,r*.7)){if(pthFor(o,t.x,t.z)<0)o.__slT=T+6;}}}}
/* and Job: where he is sent, and round what is in the way */
{const _bj=bldJobWay;bldJobWay=function(){const c=KS.cur;if(!SOL.off&&SOL.g.size&&c&&c.t==='walk'&&KS.mode==='normal'&&!KS.riding&&typeof c.x==='number'&&!c.__path){const fresh=c.__ox==null||(c.__wx!=null&&(c.x!==c.__wx||c.z!==c.__wz));   // c.x is where he was sent only then; otherwise it is the next corner on the way out of a door
   if(fresh&&(c.__slx!==c.x||c.__slz!==c.z)){const q=solOpen(c.x,c.z,.32,KS.pos.x,KS.pos.z);if(q&&!KS.seat){c.x=q.x;c.z=q.z;}c.__slx=c.x;c.__slz=c.z;}
   const gx=fresh?c.x:c.__ox,gz=fresh?c.z:c.__oz;
   if(T>(c.__slT||0)&&RT>=PTH.jt){c.__slT=T+.7;if(solCross(KS.pos.x,KS.pos.z,gx,gz,7,.18)){const L=gridPath(null,KS.pos.x,KS.pos.z,gx,gz,.26);PTH.t=RT+.1;PTH.jt=RT+.3;if(L&&L.length){c.__path={L,i:0};c.__ox=gx;c.__oz=gz;c.__wx=c.x;c.__wz=c.z;c.bestD=null;SOL.path++;}else c.__slT=T+4;}}}return _bj.apply(this,arguments);};}
/* the last word: after everybody has pushed everybody, nobody is left standing in a wall */
function solKeep(dt){if(SOL.off||!SOL.g.size)return;for(const b of BDY.L){const o=b.o,p=b.p;if(!b.now||b.fix||(o&&(o.__sea||o.hostile&&!o.person||o.__pair||o.__story==='hold')))continue;const A=SOL.g.get(solKey(p.x,p.z));if(!A)continue;const t=o?o.target:null,r=o?(o.person?.2:Math.min(.8,b.r*.9)):.22;let d=9;for(const e of A)if(e.f&&e.f.d&&solFor(e,p.x,p.z,t&&t.x,t&&t.z))d=Math.min(d,solD(e.f,p.x,p.z));if(d>=r)continue;
  if(d<-.9){const q=solOpen(p.x,p.z,r+.08);if(q){p.x=q.x;p.z=q.z;SOL.out++;if(o){o.__px=null;o.__yv=null;o.__gT=-9;}else b.px=null;continue;}}   // something was put down on top of them: they step out from under it
  solPush(p,r,t&&t.x,t&&t.z,d<-.05?2.2*dt+.02:null);}}
{const _bs=bdySolve;bdySolve=function(dt){const r=_bs.apply(this,arguments);solKeep(dt);return r;};}
{const _uw=updWorld;updWorld=function(dt){const r=_uw.apply(this,arguments);try{solTick();solBeasts();}catch(e){softErr('solid tick',e);}return r;};}
/* ---------- whoever can fly: a person takes to the air for a real way and stands on the ground for all the rest (sleep, meals, work, talk); a flying creature goes over a roof, not through it ---------- */
function flyRoof(B){const k=B.stage+'/'+(B.g?B.g.uuid:'');if(B.__rk!==k){B.__rk=k;B.__ry=-1e9;try{if(B.g){const b=new THREE.Box3().setFromObject(B.g);if(isFinite(b.max.y))B.__ry=b.max.y;}}catch(e){}}return B.__ry;}
function flyUp(o,p,dJob){if(o.hostile&&dJob<3)return 1.4;if(o.person){const t=o.target;if(!(o.moving&&t&&!o.seated&&Math.hypot(t.x-p.x,t.z-p.z)>3))return 0;if(!(o.__rfT>T)){o.__rfT=T+.3;o.__rfI=BLD.list.length&&bldAt(p.x,p.z,.7)?1:0;}return o.__rfI?0:2.6;}
 let h=2.6;if(!BLD.list.length)return h;if(!(o.__rfT>T)){o.__rfT=T+.4;let y=-1e9;const B=bldAt(p.x,p.z,1.4)||(o.target?bldAt(p.x+clamp(o.target.x-p.x,-3,3),p.z+clamp(o.target.z-p.z,-3,3),1.4):null);if(B)y=flyRoof(B);o.__rf=y;}
 if(o.__rf>-1e8)h=Math.max(h,o.__rf-gY(p.x,p.z)+.9);return h;}
function flySoar(o,p){return o.move==='fly'&&!!o.person&&p.y-gY(p.x,p.z)>1.1&&!!va(o,'swim');}
setTimeout(()=>{try{Object.assign(window.__JOB,{SOL,solD,solShut,solOpen,solAt});}catch(e){}},0);
