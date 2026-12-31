/* ================= what people carry =================
   An axe, a basket of berries, a laptop: each was made anew, up to eleven pieces of it, every time somebody took one up, some forty a minute in a big village: sent to the chip, drawn piece by
   piece, and cleared away again soon after. Now every kind is made once, as one piece in which each part keeps its own colour and finish, and whoever carries one has the same piece in hand. Things with a little chance in them (berries, seeds, the colour of a glass) come in a few versions. What is drawn is the same.
   window.__noCarried=1 before the start brings the old way back. */
const CRD={on:!window.__noCarried,k:new Map(),m:null,own:new Set(),made:0,given:0,many:{basket:6,seeds:4,glass:10}};
if(CRD.on){(function(){
 const MAPS=['map','lightMap','aoMap','emissiveMap','bumpMap','normalMap','displacementMap','roughnessMap','metalnessMap','alphaMap','envMap'];
 const least=()=>{const c=styleCfg();return STYLE!=='classic'&&c.rough?c.rough:0;};   // (how rough everything is at the least in the chosen art style)
 // one finish for everything held in a hand: how rough, how metallic, and whether it gives its own light (a screen) is written on each point
 const mat=()=>{if(CRD.m)return CRD.m;const m=CRD.m=new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,metalness:0,roughness:0});m.name='Carried';m.userData.mgh=1;m.dispose=function(){};m.roughness=least();
  m.onBeforeCompile=sh=>{sh.vertexShader='attribute vec4 aFin;\nvarying vec3 vFin;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vFin=aFin.xyz;');
   sh.fragmentShader='varying vec3 vFin;\n'+sh.fragmentShader.replace('#include <roughnessmap_fragment>','float roughnessFactor=max(vFin.x,roughness);').replace('uniform float metalness;','#define metalness vFin.y')
    .replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );','if(vFin.z>.5)outgoingLight=vColor;\n\tgl_FragColor = vec4( outgoingLight, diffuseColor.a );');};
  m.customProgramCacheKey=()=>'carried1';return m;};
 // 1: can be part of the one piece, 2: the same, but it gives its own light, 0: stays a piece of its own (a flame, a cup that glows)
 const kind=o=>{const m=o.material,g=o.geometry;if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||o.renderOrder!==0||!o.visible||!m||Array.isArray(m)||m.transparent||m.opacity<1||m.vertexColors||m.flatShading||m.alphaTest>0||m.wireframe||m.polygonOffset||!m.depthTest||!m.depthWrite||!m.fog||(m.side!==THREE.FrontSide&&m.side!==THREE.DoubleSide))return 0;
  for(const k of MAPS)if(m[k])return 0;if(!g||!g.attributes.position||!g.attributes.normal)return 0;
  if(m.type==='MeshBasicMaterial')return 2;if(m.type!=='MeshStandardMaterial'||(m.emissive&&m.emissive.getHex()!==0&&m.emissiveIntensity>0)||m.envMapIntensity!==1)return 0;return 1;};
 // the parts of one thing as few pieces: what casts a shadow, and what casts none. (The screen of a phone or a laptop lies flat on it and the stem of a glass is thinner than any shadow: they go with the rest)
 const join=(g,k)=>{const A=[[],[]],rest=[];let n=0;g.traverse(o=>{if(o===g||!o.isMesh)return;n++;const q=kind(o),p=q?mghPiece(o,g):null;if(!p){rest.push(o);return;}const m=o.material;A[o.castShadow||/^(phone|laptop|glass)$/.test(k)?0:1].push([o,p,q===2?1:mghRough(m),q===2?0:m.metalness||0,q===2?1:0]);});
  if(!n)return null;const out=[];
  for(let i=0;i<2;i++){const ps=A[i];if(!ps.length)continue;const J=mghJoin(ps),N=J.ge.attributes.position.count,F=new Uint16Array(N*4);let v=0;for(const e of ps){for(let j=0;j<e[1].n;j++,v++){F[v*4]=e[2]*65535+.5|0;F[v*4+1]=e[3]*65535+.5|0;F[v*4+2]=e[4]*65535;}}
   J.ge.setAttribute('aFin',new THREE.BufferAttribute(F,4,true));J.ge.computeBoundingSphere();const M=new THREE.Mesh(J.ge,mat());M.userData.mgh=J.R;mghPaint(M);J.ge.dispose=function(){};out.push({ge:J.ge,mat:M.material,cast:i===0,M,m:null});}   /* (it stays on the chip while nobody has one in hand: somebody soon will) */
  // what stays a piece of its own keeps its place in the hand
  for(const o of rest){const m=new THREE.Matrix4();o.updateMatrix();m.copy(o.matrix);for(let p=o.parent;p&&p!==g;p=p.parent){p.updateMatrix();m.premultiply(p.matrix);}out.push({ge:o.geometry,mat:o.material,cast:o.castShadow,M:null,m,rec:o.receiveShadow});CRD.own.add(o.material);if(STYLE!=='classic')styleMat(o.material,true);}
  return out;};
 const mghRough=m=>{const b=m.userData&&m.userData.stBase,r=b&&typeof b.r==='number'?b.r:m.roughness;return typeof r==='number'?clamp(r,0,1):1;};
 const give=(k,old)=>{let L=CRD.k.get(k);if(L===null)return null;if(!L)CRD.k.set(k,L=[]);let q;if(L.length<(CRD.many[k]||1)){q=join(old(),k);if(!q){CRD.k.set(k,null);return null;}L.push(q);CRD.made++;}else q=L.length>1?L[Math.random()*L.length|0]:L[0];
  const g=new THREE.Group();g.userData.keep=1;   // (whoever puts it away takes it out of the picture and leaves its shape alone: others have it in hand)
  for(const e of q){const s=new THREE.Mesh(e.ge,e.mat);s.castShadow=e.cast;if(e.rec)s.receiveShadow=true;if(e.m)e.m.decompose(s.position,s.quaternion,s.scale);g.add(s);}CRD.given++;return g;};
 {const f=makeProp;makeProp=function(k){if(!window.__noCarried&&typeof k==='string')try{const g=give(k,()=>f.call(this,k));if(g)return g;}catch(e){CRD.k.set(k,null);softErr('carried '+k,e);}return f.apply(this,arguments);};}
 // another art style: the pieces are painted anew, once each
 {const f=styleScene;styleScene=function(force){const r=f.apply(this,arguments);if(force)try{if(CRD.m)CRD.m.roughness=least();for(const L of CRD.k.values())if(L)for(const q of L)for(const e of q)if(e.M)mghPaint(e.M);for(const m of CRD.own)styleMat(m,true);}catch(e){softErr('carried colours',e);}return r;};}
})();}
