/* ============================================================
   WHAT STANDS STILL IS DRAWN TOGETHER.
   A village is full of small pieces that never move: tent poles, bedrolls, benches, fences, stones, the parts of everything that was ever made. Each of them had to be handed to the drawing chip
   one by one, thirty times a second, and once more for its shadow; that was a third of all the handing over. Now the small pieces on one patch of land are one piece, every point of which
   carries its own colour and finish (how rough, how metallic, whether it takes a shadow), and what is drawn is the same.
   The pieces themselves stay where they are: a finger still finds them, a house can still be moved, and all the rest of the game knows nothing of this. Whatever moves, fades, is painted, opened,
   hidden or taken away is taken out of the shared piece in that very picture and drawn by itself, until it has been quiet for a while.
   (84-still.js knows what stands still; this only looks at what that says)
   ============================================================ */
const TGT={on:!window.__noTogether&&STL.on&&!!renderer.capabilities.isWebGL2,S:24,cap:1200,max:260000,C:new Map(),D:new Map(),A:new Set(),f:0,pts:0,put:0,out:0,back:0,made:0,ms:0,last:0,mg:null,sg:null,SM:null,see:null,gone:null,why:{}};
if(TGT.on)try{(function(){
 const M=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:1}),MS=new THREE.MeshBasicMaterial();M.name='Together';M.userData.noStyle=MS.userData.noStyle=1;MS.shadowSide=THREE.FrontSide;
 M.onBeforeCompile=sh=>{const C=THREE.ShaderChunk;sh.vertexShader='attribute vec4 aFin;\nvarying vec4 vFin;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vFin=aFin;');
  // (a flat-sided piece takes its light from the way each face looks, as it did by itself)
  sh.fragmentShader='varying vec4 vFin;\n'+sh.fragmentShader.replace('#include <roughnessmap_fragment>','float roughnessFactor=vFin.x;').replace('uniform float metalness;','#define metalness vFin.y')
   .replace('#include <normal_fragment_begin>','float faceDirection=1.;float fF=floor(vFin.w*3.+.5);\nvec3 normal=normalize(vNormal);\nif(fF>1.5)normal=normalize(cross(vec3(dFdx(vViewPosition.x),dFdx(vViewPosition.y),dFdx(vViewPosition.z)),vec3(dFdy(vViewPosition.x),dFdy(vViewPosition.y),dFdy(vViewPosition.z))));\nvec3 geometryNormal=normal;')
   .replace('#include <envmap_common_pars_fragment>',C.envmap_common_pars_fragment.replace('uniform float envMapIntensity;','#define envMapIntensity (vFin.z*4.)'))
   .replace('#include <lights_fragment_begin>',C.lights_fragment_begin.replace(/receiveShadow/g,'(mod(fF,2.)>.5)'));};
 M.customProgramCacheKey=()=>'together1';TGT.M=M;TGT.MS=MS;
 const none=function(){};
 const shelf=n=>{const g=new THREE.Object3D();g.name=n;g.userData.__trChk=1;g.userData.noGrass=1;g.userData.keep=1;g.updateMatrixWorld=none;g.raycast=none;g.matrixAutoUpdate=false;scene.add(g);return g;};
 const mg=TGT.mg=shelf('together'),sg=TGT.sg=shelf('togetherShade');sg.visible=false;   // two shelves: the pieces one sees, and the same pieces as the sun sees them
 /* ---- which finish can be shared ---- */
 const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),MAPS=['map','lightMap','aoMap','emissiveMap','bumpMap','normalMap','displacementMap','roughnessMap','metalnessMap','alphaMap','envMap','clippingPlanes','gradientMap'];
 const glow=m=>m.emissive?(m.emissive.r+m.emissive.g+m.emissive.b)*m.emissiveIntensity:0;
 const plain=m=>{if(!m||Array.isArray(m)||m.type!=='MeshStandardMaterial'||m===M||m.transparent||m.opacity<1||m.side!==THREE.FrontSide||m.alphaTest>0||m.alphaToCoverage||m.wireframe||m.polygonOffset||!m.depthTest||!m.depthWrite||!m.colorWrite||!m.fog||!m.toneMapped||m.dithering||m.stencilWrite||
   m.blending!==THREE.NormalBlending||m.premultipliedAlpha||m.skinning||m.morphTargets||m.vertexTangents||m.precision||m.visible===false||own(m,'onBeforeCompile')||own(m,'customProgramCacheKey')||glow(m)>0||m.envMapIntensity>4||m.metalness>1||m.roughness>1)return false;
  for(let i=0;i<MAPS.length;i++)if(m[MAPS[i]])return false;return true;};
 // what a finish looked like when it was written down, and whether it still looks so (asked once a picture for all that wear it)
 const note=m=>({m,r:m.color.r,g:m.color.g,b:m.color.b,ro:m.roughness,me:m.metalness,en:m.envMapIntensity,ve:m.version,ss:m.shadowSide,vc:m.vertexColors,fl:m.flatShading,f:-1,ok:true});
 const again=q=>{if(!plain(q.m))return false;q.ve=q.m.version;return true;};   // (it was made anew for the chip, after it had been see-through, say: is it still one that can be shared?)
 const holds=q=>{if(q.f===TGT.f)return q.ok;q.f=TGT.f;const m=q.m,c=m.color;return q.ok=c.r===q.r&&c.g===q.g&&c.b===q.b&&m.roughness===q.ro&&m.metalness===q.me&&m.envMapIntensity===q.en&&(m.version===q.ve||again(q))&&m.shadowSide===q.ss&&m.vertexColors===q.vc&&m.flatShading===q.fl&&!m.transparent&&m.opacity>=1&&m.side===0&&m.visible!==false&&!(m.emissive&&m.emissiveIntensity>0&&(m.emissive.r>0||m.emissive.g>0||m.emissive.b>0));};
 const fin=m=>{let q=TGT.D.get(m);if(!q||!holds(q))TGT.D.set(m,q=note(m));return q;};
 /* ---- which pieces ---- */
 const f32=(a,n)=>a&&!a.isInterleavedBufferAttribute&&a.array instanceof Float32Array&&a.itemSize===n&&!a.normalized;
 const shape=g=>{if(!g||!g.isBufferGeometry||g.isInstancedBufferGeometry)return false;const A=g.attributes,P=A.position;if(!f32(P,3)||!f32(A.normal,3)||P.count!==A.normal.count||P.count>TGT.cap||P.count<3||A.color&&(!f32(A.color,3)||A.color.count!==P.count)||g.morphAttributes&&g.morphAttributes.position)return false;
  const d=g.drawRange;return d.start===0&&d.count===Infinity;};
 const stamp=g=>{const A=g.attributes;return A.position.version+A.normal.version*7+(A.color?A.color.version*31:0)+(g.index?g.index.version*127:0);};
 const draws=n=>(n.isMesh||n.isSprite||n.isPoints||n.isLine)&&(Array.isArray(n.material)||!!n.material&&n.material.visible!==false);
 const seen=(n,g)=>{for(let p=n;p!==g;p=p.parent)if(!p||!p.visible)return false;return true;};
 const can=n=>n.isMesh&&!n.isSkinnedMesh&&!n.isInstancedMesh&&n.renderOrder===0&&n.frustumCulled&&n.layers.mask===1&&!n.customDepthMaterial&&!own(n,'onBeforeRender')&&!own(n,'onAfterRender')&&plain(n.material)&&shape(n.geometry)&&(!n.material.vertexColors||!!n.geometry.attributes.color);
 // everything on a house, a tent, a thing that can be shared (L), and whether that is all there is to see of it
 const look=(g,R)=>{const L=[],B=[];let all=true;for(const n of R.L){if(!draws(n)||!seen(n,g))continue;if(can(n))L.push(n);else{all=false;B.push(n);}}
  if(B.length&&L.length)for(const b of B)for(let p=b.parent;p&&p!==g.parent;p=p.parent){const i=L.indexOf(p);if(i>=0)L.splice(i,1);}   // (what is put away for the drawing puts its children away with it)
  return {L,all};};
 const same=(a,b)=>{if(a.length!==b.length)return false;for(let i=0;i<a.length;i++)if(a[i]!==b[i])return false;return true;};
 const write=(e,g,R,q)=>{e.g=g;e.R=R;e.mv=R.mv|0;e.L=q.L;e.all=q.all;e.N=[];if(q.all){for(const n of R.L)e.N.push(n);}else{const S=new Set();for(const n of q.L)for(let p=n;p&&p!==g.parent;p=p.parent)S.add(p);e.N.push(...S);}
  e.V=e.N.map(n=>n.visible);e.K=e.N.map(n=>n.children.length);e.Q=q.L.map(n=>fin(n.material));e.cs=q.L.map(n=>n.castShadow);e.rs=q.L.map(n=>n.receiveShadow);e.ge=q.L.map(n=>n.geometry);e.gv=e.ge.map(stamp);e.U=[...new Set(e.Q)];return e;};
 // is all of it still as it was written down? (its shapes themselves only every eighth picture)
 const okay=(e,R)=>{if(R!==e.R||(R.mv|0)!==e.mv)return false;const N=e.N,V=e.V,K=e.K;for(let i=0;i<N.length;i++){const n=N[i];if(n.visible!==V[i]||n.children.length!==K[i])return false;}
  const L=e.L,Q=e.Q,C=e.cs;for(let i=0;i<L.length;i++){const n=L[i];if(n.material!==Q[i].m||n.castShadow!==C[i])return false;}
  const U=e.U;for(let i=0;i<U.length;i++)if(!holds(U[i]))return false;
  if(((TGT.f+R.ph)&7)===0){const G=e.ge,W=e.gv,S=e.rs;for(let i=0;i<L.length;i++){const n=L[i];if(n.geometry!==G[i]||n.receiveShadow!==S[i]||stamp(G[i])!==W[i])return false;}}return true;};
 /* ---- the patches of land ---- */
 const cell=(x,z)=>{const a=Math.floor(x/TGT.S),b=Math.floor(z/TGT.S),k=a*4096+b;let c=TGT.C.get(k);if(!c)TGT.C.set(k,c={k,x:(a+.5)*TGT.S,z:(b+.5)*TGT.S,E:[],m:null,s:null,I:null,J:null,want:0,t:0,n:0,pts:0});return c;};
 const range=(a,lo,hi)=>{const u=a.updateRange;if(u.count<0){u.offset=lo;u.count=hi-lo;}else{const l=Math.min(u.offset,lo),h=Math.max(u.offset+u.count,hi);u.offset=l;u.count=h-l;}a.needsUpdate=true;};
 const lift=(c,geo,full,lo,hi,on)=>{if(hi<=lo||!geo)return;const a=geo.index,A=a.array;if(on)for(let i=lo;i<hi;i++)A[i]=full[i];else A.fill(full[lo],lo,hi);range(a,lo,hi);};
 const take=(e,w)=>{if(!e.in)return;e.in=false;e.q=0;e.t=TGT.f;const c=e.c;if(c&&c.m){lift(c,c.m.geometry,c.I,e.i0,e.i1,false);if(c.s)lift(c,c.s.geometry,c.J,e.s0,e.s1,false);}TGT.out++;TGT.why[w]=(TGT.why[w]||0)+1;};
 const put=e=>{const c=e.c;if(!c||!c.m)return;lift(c,c.m.geometry,c.I,e.i0,e.i1,true);if(c.s)lift(c,c.s.geometry,c.J,e.s0,e.s1,true);e.in=true;TGT.back++;};
 const drop=e=>{if(e.in)take(e,'dropped');const c=e.c;if(c){const i=c.E.indexOf(e);if(i>=0)c.E.splice(i,1);if(!c.E.length&&c.m)clear(c);}TGT.A.delete(e);if(e.g.__tgt===e)e.g.__tgt=null;};
 const clear=c=>{for(const k of ['m','s']){const o=c[k];if(o){(k==='m'?mg:sg).remove(o);o.geometry.dispose();c[k]=null;}}TGT.pts-=c.pts;c.pts=0;c.I=c.J=null;};
 const v=new THREE.Vector3(),NM=new THREE.Matrix3();
 const build=c=>{const t0=performance.now(),E=[];for(const e of c.E.slice()){if(e.g.parent===scene&&e.g.visible&&e.g.__stl===e.R&&okay(e,e.R))E.push(e);else drop(e);}
  let nv=0,ni=0,ns=0;for(const e of E)for(const n of e.L){const g=n.geometry,p=g.attributes.position.count,k=g.index?g.index.count:p;nv+=p;ni+=k;if(n.castShadow)ns+=k*(n.material.shadowSide===THREE.DoubleSide?2:1);}
  clear(c);c.want=0;c.n=Math.max(0,c.n-Math.floor((TGT.f-c.t)/1800))+1;c.t=TGT.f;if(!nv)return;
  if(TGT.pts+nv>TGT.max){const o=controls.target,far=q=>Math.hypot(q.x-o.x,q.z-o.z),L=[...TGT.C.values()].filter(q=>q.m&&far(q)>far(c)+TGT.S).sort((a,b)=>far(b)-far(a));while(L.length&&TGT.pts+nv>TGT.max)for(const e of L.shift().E.slice())drop(e);if(TGT.pts+nv>TGT.max)return;}   // no room left: the patch farthest away goes back to pieces
  const P=new Float32Array(nv*3),N=new Int16Array(nv*4),C=new Float32Array(nv*3),F=new Uint16Array(nv*4),T=nv>65535?Uint32Array:Uint16Array,I=new T(ni),J=new T(ns);let v0=0,ii=0,jj=0,y0=0;{let s=0;for(const e of E)s+=e.g.position.y;y0=s/E.length;}
  for(const e of E){e.i0=ii;e.s0=jj;for(const n of e.L){const g=n.geometry,A=g.attributes,p=A.position.array,q=A.normal.array,cl=n.material.vertexColors?A.color.array:null,k=A.position.count,m=n.material,w=n.matrixWorld.elements,flip=n.matrixWorld.determinant()<0,mc=m.color;
    NM.getNormalMatrix(n.matrixWorld);const o=NM.elements,f=((n.receiveShadow?1:0)+(m.flatShading?2:0))/3*65535+.5|0,ro=m.roughness*65535+.5|0,me=m.metalness*65535+.5|0,en=m.envMapIntensity/4*65535+.5|0;
    for(let i=0,a=0,b=v0*3,d=v0*4;i<k;i++,a+=3,b+=3,d+=4){const x=p[a],y=p[a+1],z=p[a+2],X=q[a],Y=q[a+1],Z=q[a+2];P[b]=w[0]*x+w[4]*y+w[8]*z+w[12]-c.x;P[b+1]=w[1]*x+w[5]*y+w[9]*z+w[13]-y0;P[b+2]=w[2]*x+w[6]*y+w[10]*z+w[14]-c.z;
     const nx=o[0]*X+o[3]*Y+o[6]*Z,ny=o[1]*X+o[4]*Y+o[7]*Z,nz=o[2]*X+o[5]*Y+o[8]*Z,l=32767/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1);N[d]=Math.round(nx*l);N[d+1]=Math.round(ny*l);N[d+2]=Math.round(nz*l);
     if(cl){C[b]=mc.r*cl[a];C[b+1]=mc.g*cl[a+1];C[b+2]=mc.b*cl[a+2];}else{C[b]=mc.r;C[b+1]=mc.g;C[b+2]=mc.b;}F[d]=ro;F[d+1]=me;F[d+2]=en;F[d+3]=f;}
    const x=g.index?g.index.array:null,L=x?g.index.count:k,cs=n.castShadow,ss=m.shadowSide;
    for(let i=0;i+2<L;i+=3){const a=v0+(x?x[i]:i),b=v0+(x?x[i+1]:i+1),d=v0+(x?x[i+2]:i+2);I[ii++]=a;I[ii++]=flip?d:b;I[ii++]=flip?b:d;
     if(cs){const t=ss===0?flip:!flip;if(ss===2){J[jj++]=a;J[jj++]=b;J[jj++]=d;J[jj++]=a;J[jj++]=d;J[jj++]=b;}else{J[jj++]=a;J[jj++]=t?d:b;J[jj++]=t?b:d;}}}   // (the sun draws the far side of most things into its picture, and the near side of a few: what each did by itself)
    v0+=k;}e.i1=ii;e.s1=jj;}
  const G=new THREE.BufferGeometry(),ap=new THREE.BufferAttribute(P,3);G.setAttribute('position',ap);G.setAttribute('normal',new THREE.BufferAttribute(N,4,true));G.setAttribute('color',new THREE.BufferAttribute(C,3));G.setAttribute('aFin',new THREE.BufferAttribute(F,4,true));
  const mk=(geo,mat,to,ix)=>{const a=new THREE.BufferAttribute(ix,1);a.setUsage(THREE.DynamicDrawUsage);geo.setIndex(a);if(!geo.boundingSphere)geo.computeBoundingSphere();const m=new THREE.Mesh(geo,mat);m.raycast=none;m.matrixAutoUpdate=false;m.position.set(c.x,y0,c.z);m.updateMatrix();m.matrixWorld.copy(m.matrix);m.userData.keep=1;m.userData.noGrass=1;to.add(m);return m;};
  c.I=I.slice();c.m=mk(G,M,mg,I);c.m.receiveShadow=true;if(jj){const Gs=new THREE.BufferGeometry();Gs.setAttribute('position',ap);Gs.boundingSphere=G.boundingSphere;c.J=J.slice();c.s=mk(Gs,MS,sg,J);c.s.castShadow=true;}
  for(const e of E){e.in=true;e.q=0;}c.pts=nv;TGT.pts+=nv;TGT.made++;TGT.ms+=performance.now()-t0;TGT.last=performance.now()-t0;};
 /* ---- once in every picture, for everything that is in it (84-still.js asks) ---- */
 const H=STL.H;
 TGT.see=(g,R)=>{const e=g.__tgt,turn=((TGT.f+R.ph)&31)===0;
  if(!e){if(!turn||!R.L||R.hot||R.yng||!R.b||g===mg||g===sg||R.tn>TGT.f)return;const q=look(g,R);if(!q.L.length){R.tn=TGT.f+300;return;}TGT.A.add(g.__tgt=write({in:false,st:0,c:null,q:0,t:TGT.f,i0:0,i1:0,s0:0,s1:0},g,R,q));return;}
  if(e.st===0){if(!turn)return;if(R.hot||R.yng||!okay(e,R)){drop(e);R.tn=TGT.f+90;return;}const q=look(g,R);if(!same(q.L,e.L)||q.all!==e.all){drop(e);return;}e.st=1;e.t=TGT.f;const c=e.c=cell(R.b[0],R.b[2]);c.E.push(e);if(!c.want)c.want=TGT.f;return;}   // looked at twice, a second apart, and the same both times
  if(okay(e,R)){if(e.in){if(e.all){g.visible=false;H.push(g);}else{const L=e.L;for(let i=0;i<L.length;i++){L[i].visible=false;H.push(L[i]);}}}else if(e.c.m&&e.i1>e.i0&&++e.q>=8)put(e);return;}
  e.q=0;if(e.in)take(e,'changed');else if(TGT.f-e.t>240)drop(e);};
 TGT.gone=take;
 // whatever was taken out of the world altogether
 TGT.sweep=()=>{for(const e of [...TGT.A])if(e.g.parent!==scene)drop(e);};
 // between two pictures: one patch of land is put together anew, the one that has waited longest (never two at once, and none too often)
 TGT.work=()=>{if(TGT.f%6)return;let b=null;for(const c of TGT.C.values()){if(!c.want||TGT.f-c.want<30||c.n&&TGT.f-c.t<240*Math.min(8,c.n))continue;let k=0;for(const e of c.E)if(!e.in)k+=e.L.length;if(!b||k>b.k)b={c,k};}
  if(b){if(b.k<2&&!b.c.m){b.c.want=0;return;}build(b.c);}};
 // the sun's picture is made with the shelf of its own
 TGT.shade=()=>{const SM=TGT.SM=renderer.shadowMap,f=SM.render;SM.render=function(){sg.visible=true;try{return f.apply(this,arguments);}finally{sg.visible=false;}};};TGT.shade();
 TGT.off=w=>{TGT.on=false;mg.visible=false;sg.visible=false;if(w)softErr('together',w);};
 })();}catch(e){TGT.on=false;softErr('together',e);}
