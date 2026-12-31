/* ============================================================
   PEOPLE OF THE SAME BUILD ARE DRAWN TOGETHER.
   Somebody a few steps away is three or four pieces: skin, eyes, hair and clothes. Every piece was handed to the drawing chip by itself, with two dozen orders round it, though they are the same few shapes
   over and over: every man has the same skin, there are five heads of hair and a dozen cuts of clothes. What differs is where somebody's bones are, and which colours they wear.
   The bones of everybody already stand on one sheet (82-bones.js). Everybody's colours and face now stand on a second one, line for line, and all who wear the same shape are drawn in one go, each of them
   reading their own two lines. How skin, hair and cloth look is worked out by the very same words as before (15-looks.js), so what one sees is the same.
   Still drawn by themselves: whoever is so close that the finest shapes are used, Job, people made from a photo or with a body of their own, and anybody who does not look the usual way just now.
   Shadows are thrown as before (only the nearest few throw one).
   ============================================================ */
const BOD={on:false,W:24,H:0,a:null,t:null,lo:1e9,hi:-1,K:new Map(),SH:new Map(),sn:0,C:[],f:0,n:0,drawn:0,held:0,sent:0,g:null,SM:null,see:null,off:null};
if(BNS.on)try{(function(){
 const W=BOD.W,uB={value:null},uP={value:null},none=function(){},f32=Math.fround;
 const shelf=BOD.g=new THREE.Object3D();shelf.name='bodies';shelf.userData.__trChk=1;shelf.userData.noGrass=1;shelf.userData.keep=1;shelf.updateMatrixWorld=none;shelf.raycast=none;shelf.matrixAutoUpdate=false;scene.add(shelf);
 /* ---- the same words for the chip, but what belongs to one person is read from their line ---- */
 const MINE=/^(uBlink|uJaw|uSmile|uBeard|uGoat|uTat|uBuzz|uBrow|uBrowK|uGaze|uIris|uApr)$/,GONE=/^(uPal\[11\]|uTrim)$/;
 const own=t=>t.replace(/uniform\s+(float|vec2|vec3|vec4)\s+([\w\s,\[\]]+);/g,(all,ty,ns)=>{const U=[],P=[];for(const n of ns.split(',')){const v=n.trim();if(GONE.test(v))continue;(MINE.test(v)?P:U).push(v);}return (U.length?'uniform '+ty+' '+U.join(',')+';':'')+(P.length?ty+' '+P.join(',')+';':'');});
 const swap=(t,a,b)=>{if(t.indexOf(a)<0)throw new Error('bodies: "'+a.slice(0,30)+'" is not there');return t.split(a).join(b);};
 const VS=['uBeard=bdP(1);uBuzz=bdP(2);{vec4 q=bdP(3);uGoat=q.x;uJaw=q.z;uSmile=q.w;}uBlink=bdP(0).w;','','uBrow=bdP(5).xy;uBrowK=bdP(4).w;',''],
  FS=['uBeard=bdF(1);uBuzz=bdF(2);{vec4 q=bdF(3);uGoat=q.x;uTat=q.y;uJaw=q.z;}','uGaze=bdF(5).zw;uIris=bdF(6).rgb;','','uApr=bdF(20);'],INK=[0,21,4,7];
 const words=(sh,i)=>{let v=own(sh.vertexShader),f=own(sh.fragmentShader);
  v=swap(v,'void main() {','void main() {\n vLn=aLn;'+VS[i]);
  v=swap(v,'#include <skinbase_vertex>',`{int bL=int(aLn+.5);ivec4 bI=ivec4(skinIndex+.5)*3;ivec2 bX=ivec2(1,0),bY=ivec2(2,0),p0=ivec2(bI.x,bL),p1=ivec2(bI.y,bL),p2=ivec2(bI.z,bL),p3=ivec2(bI.w,bL);
 bR0=skinWeight.x*texelFetch(uBones,p0,0)+skinWeight.y*texelFetch(uBones,p1,0)+skinWeight.z*texelFetch(uBones,p2,0)+skinWeight.w*texelFetch(uBones,p3,0);
 bR1=skinWeight.x*texelFetch(uBones,p0+bX,0)+skinWeight.y*texelFetch(uBones,p1+bX,0)+skinWeight.z*texelFetch(uBones,p2+bX,0)+skinWeight.w*texelFetch(uBones,p3+bX,0);
 bR2=skinWeight.x*texelFetch(uBones,p0+bY,0)+skinWeight.y*texelFetch(uBones,p1+bY,0)+skinWeight.z*texelFetch(uBones,p2+bY,0)+skinWeight.w*texelFetch(uBones,p3+bY,0);}`);
  v=swap(v,'#include <skinnormal_vertex>','objectNormal=vec3(dot(bR0.xyz,objectNormal),dot(bR1.xyz,objectNormal),dot(bR2.xyz,objectNormal));');
  v=swap(v,'#include <skinning_vertex>','{vec4 bQ=vec4(transformed,1.);transformed=vec3(dot(bR0,bQ),dot(bR1,bQ),dot(bR2,bQ));}');   // (where the bones are is told in places of the world, so the shape needs no place of its own)
  if(i===3){v=swap(v,'uPal[zi]','bdP(8+zi).rgb');v=swap(v,'modelMatrix[3][0]','texelFetch(uBones,ivec2(0,int(aLn+.5)),0).w');f=swap(f,'uPal[7]','bdF(15).rgb');f=swap(f,'uTrim','bdF(19).rgb');}
  f=swap(f,'void main() {','void main() {\n '+FS[i]);f=swap(f,'vec4 diffuseColor = vec4( diffuse, opacity );','vec4 diffuseColor = vec4( bdF('+INK[i]+').rgb, opacity );');
  sh.vertexShader='attribute float aLn;attribute vec4 skinIndex,skinWeight;uniform highp sampler2D uBones,uPaint;varying float vLn;\nvec4 bR0,bR1,bR2;\nvec4 bdP(int i){return texelFetch(uPaint,ivec2(i,int(aLn+.5)),0);}\n'+v;
  sh.fragmentShader='uniform highp sampler2D uPaint;varying float vLn;\nvec4 bdF(int i){return texelFetch(uPaint,ivec2(i,int(vLn+.5)),0);}\n'+f;};
 /* ---- which shapes everybody shares, and one finish for each kind of piece ---- */
 const MT=new Map();
 const finish=(s,q)=>{const key=[q.i,q.s,s.map&&s.map.uuid,s.normalMap&&s.normalMap.uuid,s.roughnessMap&&s.roughnessMap.uuid,s.side].join();let m=MT.get(key);if(m)return m;
  const ask=s.onBeforeCompile,ck=s.customProgramCacheKey(),i=q.i;m=s.clone();m.userData={};m.name='Bodies';m.skinning=false;m.color=new THREE.Color(1,1,1);
  m.onBeforeCompile=sh=>{ask.call(s,sh);sh.uniforms.uBones=uB;sh.uniforms.uPaint=uP;words(sh,i);};m.customProgramCacheKey=()=>ck+'|bodies1';m.userData.f=-1;MT.set(key,m);return m;};
 const kinds=()=>{BOD.sn=LOOK.geo.size;for(const [k,L] of LOOK.geo){const p=k.split('|'),i=p[1]==='skin'?0:p[1]==='eyes'?1:p[1]==='hair'?2:LK_CUT[p[0]]&&LK_CUT[p[0]][p[1]]?3:-1;if(i>=0)for(let l=1;l<3;l++)if(L[l])BOD.SH.set(L[l],{i,s:p[0]});}for(const [g,k] of BOD.K)if(!k)BOD.K.delete(g);};
 const room=(k,n)=>{const b=new THREE.InstancedBufferAttribute(new Float32Array(n).fill(-1),1);b.setUsage(THREE.DynamicDrawUsage);if(k.a)b.array.set(k.a);k.b=b;k.a=b.array;k.g.setAttribute('aLn',b);k.g._maxInstanceCount=undefined;};
 const make=(x,i)=>{if(LOOK.geo.size!==BOD.sn)kinds();const G=x.geometry,q=BOD.SH.get(G),s=x.material;if(!q||q.i!==i||!s||!s.isMeshStandardMaterial||!Object.prototype.hasOwnProperty.call(s,'onBeforeCompile')){BOD.K.set(G,null);return null;}
  const g=new THREE.InstancedBufferGeometry(),A=G.attributes;g.index=G.index;for(const n in A)g.setAttribute(n,A[n]);g.boundingSphere=G.boundingSphere;g.instanceCount=0;   // (the shape itself, not a copy of it)
  const m=finish(s,q),k={g,m,o:null,a:null,b:null,n:0,ch:false,map:s.map,nm:s.normalMap,rm:s.roughnessMap,sd:s.side};room(k,MOBILE?64:128);
  const o=k.o=new THREE.Mesh(g,m);o.frustumCulled=false;o.castShadow=false;o.receiveShadow=true;o.matrixAutoUpdate=false;o.raycast=none;o.visible=false;o.userData.keep=1;o.userData.noGrass=1;shelf.add(o);BOD.K.set(G,k);return k;};
 // does this piece look the usual way? (rough, shiny and so on are the same for all in one drawing: the first one says what they are)
 const usual=(s,k)=>{if(s.map!==k.map||s.normalMap!==k.nm||s.roughnessMap!==k.rm||s.side!==k.sd||s.transparent||s.opacity<1||s.visible===false||s.alphaTest>0||s.emissiveIntensity>0&&(s.emissive.r>0||s.emissive.g>0||s.emissive.b>0))return false;const m=k.m,u=m.userData;
  if(u.f!==BOD.f){u.f=BOD.f;m.roughness=s.roughness;m.metalness=s.metalness;m.envMapIntensity=s.envMapIntensity;return true;}return m.roughness===s.roughness&&m.metalness===s.metalness&&m.envMapIntensity===s.envMapIntensity;};
 const still=x=>{const e=x.bindMatrix.elements;for(let i=0;i<16;i++)if(Math.abs(e[i]-(i%5?0:1))>1e-6)return false;return x.bindMode==='attached';};
 const fit=l=>{const ms=l.ms,sk=ms[0].skeleton;if(l.bi===undefined)l.bi=!!sk&&sk.bones.length<=BNS.N&&ms.every(still);if(!l.bi)return false;
  for(let i=0;i<4;i++){const x=ms[i];if(!x.visible)continue;if(!x.parent||x.skeleton!==sk||x.renderOrder!==0)return false;let k=BOD.K.get(x.geometry);if(k===undefined)k=make(x,i);if(!k||!usual(x.material,k))return false;}return true;};
 const hold=l=>{l.bd=1;for(const x of l.ms)x.layers.mask=0;},free=l=>{l.bd=0;for(const x of l.ms)x.layers.mask=1;};
 /* ---- the sheet of colours and faces ---- */
 const sheet=h=>{const a=new Float32Array(W*h*4);if(BOD.a)a.set(BOD.a);if(BOD.t)BOD.t.dispose();const t=new THREE.DataTexture(a,W,h,THREE.RGBAFormat,THREE.FloatType);t.needsUpdate=true;BOD.a=a;BOD.t=t;BOD.H=h;uP.value=t;};
 let A=null,p=0,ch=false;const w=v=>{v=f32(v);if(A[p]!==v){A[p]=v;ch=true;}p++;},w3=(c,v)=>{w(c.r);w(c.g);w(c.b);w(v);},w4=v=>{w(v.x);w(v.y);w(v.z);w(v.w);};
 const paint=(l,r)=>{const U=l.U,ms=l.ms,c=ms[3].material,P=c.userData.pal,T=c.userData.trim,ap=c.userData.apr;A=BOD.a;p=r*W*4;ch=false;
  w3(ms[0].material.color,U.uBlink.value);w4(U.uBeard.value);w4(U.uBuzz.value);w(U.uGoat.value);w(U.uTat.value);w(U.uJaw.value);w(U.uSmile.value);w3(ms[2].material.color,U.uBrowK.value);
  w(U.uBrow.value.x);w(U.uBrow.value.y);w(U.uGaze.value.x);w(U.uGaze.value.y);w3(U.uIris.value,0);w3(c.color,0);for(let i=0;i<11;i++)w3(P[i],0);w3(T,0);if(ap)w4(ap.value);else{w(1);w(1);w(1);w(0);}w3(ms[1].material.color,0);
  if(ch){if(r<BOD.lo)BOD.lo=r;if(r>BOD.hi)BOD.hi=r;}};
 /* ---- once in every picture ---- */
 const M=new THREE.Matrix4(),fr=new THREE.Frustum(),ball=new THREE.Sphere();
 BOD.see=cam=>{const on=!window.__noBodies,L=THRONG.list,C=BOD.C,SM=renderer.shadowMap,shade=SM.enabled&&(SM.autoUpdate||SM.needsUpdate)&&sun.castShadow;if(SM!==BOD.SM)hook();BOD.f++;C.length=0;let n=0,h=0;
  M.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);fr.setFromProjectionMatrix(M);for(const k of BOD.K.values())if(k)k.n=0;
  for(let j=0;j<L.length;j++){const o=L[j],m=o.model,l=m&&m.userData.look;if(!l||!l.ms)continue;const ms=l.ms,x0=ms[0];
   if(!on||!(l.l>0)||!o.g.visible||!m.visible||o.pp||o.g.parent!==scene||m.parent!==o.g||o.spec&&o.spec.lk||!x0.skeleton){if(l.bd)free(l);continue;}
   const b=x0.geometry.boundingSphere,seen=!x0.frustumCulled||!b||fr.intersectsSphere(ball.copy(b).applyMatrix4(x0.matrixWorld)),cast=shade&&(x0.castShadow||ms[2].castShadow||ms[3].castShadow);
   if(!seen&&!cast){if(!l.bd)hold(l);h++;continue;}                      // nothing of them is drawn at all: nobody needs to look at their pieces
   if(seen&&!fit(l)){if(l.bd)free(l);continue;}
   if(!l.bd)hold(l);h++;const sk=x0.skeleton;sk.update();if(cast)C.push(l);if(!seen)continue;
   const r=sk.__bnR;if(BOD.H<BNS.H)sheet(BNS.H);paint(l,r);n++;
   for(let i=0;i<4;i++){const x=ms[i];if(!x.visible)continue;const k=BOD.K.get(x.geometry);if(k.n>=k.a.length)room(k,k.a.length*2);if(k.a[k.n]!==r){k.a[k.n]=r;k.ch=true;}k.n++;}}
  let d=0;for(const k of BOD.K.values()){if(!k)continue;k.o.visible=k.n>0;k.g.instanceCount=k.n;if(!k.n)continue;d++;if(k.ch){k.ch=false;k.b.updateRange.offset=0;k.b.updateRange.count=k.n;k.b.needsUpdate=true;}}
  uB.value=BNS.t;BOD.n=n;BOD.held=h;BOD.drawn=d;};
 // their shadows are thrown by their own pieces, which are there just as long as the sun looks; and the sheet goes to the chip before anything is drawn
 const hook=()=>{const SM=BOD.SM=renderer.shadowMap,f=SM.render;SM.render=function(){const C=BOD.C;if(BOD.hi>=BOD.lo){const lo=BOD.lo,h=BOD.hi-lo+1;BOD.lo=1e9;BOD.hi=-1;BOD.sent++;BNS.lines(BOD.t,BOD.a,W,lo,h);}
   if(!C.length)return f.apply(this,arguments);for(const l of C)for(const x of l.ms)x.layers.mask=1;try{return f.apply(this,arguments);}finally{for(const l of C)if(l.bd)for(const x of l.ms)x.layers.mask=0;C.length=0;}};};
 BOD.off=e=>{BOD.on=false;shelf.visible=false;for(const o of OBJ.list){const l=o.model&&o.model.userData.look;if(l&&l.bd)free(l);}if(e)softErr('bodies',e);};
 {const f=scene.onBeforeRender;scene.onBeforeRender=function(r,s,cam){f.apply(this,arguments);if(BOD.on&&cam&&cam.isCamera)try{BOD.see(cam);}catch(e){BOD.off(e);}};}
 BOD.on=true;
 })();}catch(e){BOD.on=false;softErr('bodies',e);}
