/* ============================================================
   A FINISHED HOUSE IN FEWER PIECES.
   While it goes up a house is a dozen pieces that come one after the other: the slab, the frame, the boards, the roof, what stands inside.
   Once it stands none of them ever comes or goes again, so what looks alike and fades alike is one piece from then on: the base, the walls with the roof, what stands inside, the glass.
   Every piece is one thing less that the phone has to be told about, in each picture and once more in each shadow
   ============================================================ */
const BJN={on:!window.__noJoin,made:0,from:0};
function bldJoin(B){const P=B.parts;if(!BJN.on||!B.g||B.stage<5||!P||!P.length||P.__jn)return;P.__jn=1;
 const tw=B.k==='tower',lim=tw?2:3,G=new Map(),out=[];
 for(const m of P){const U=m.userData;
  if(U.u<=5){B.g.remove(m);m.geometry.dispose();if(U.own&&U.cls!=='glass')m.material.dispose();BJN.from++;continue;}                      // stakes, scaffold, ladder: they never come back
  if(U.cls!=='shell'&&(tw||U.cls!=='in'&&U.cls!=='glass')){out.push(m);continue;}                                                       // swings, bars, the storeys of a tower: each has a mind of its own
  const k=U.cls+'|'+U.u+'|'+(U.cls==='in'?0:U.s<lim?0:1);let a=G.get(k);if(!a)G.set(k,a=[]);a.push(m);}
 for(const a of G.values()){if(a.length<2){out.push(a[0]);continue;}
  const names=Object.keys(a[0].geometry.attributes),geo=new THREE.BufferGeometry();
  if(a.some(m=>m.geometry.index||names.some(n=>!m.geometry.attributes[n]))){out.push(...a);continue;}
  for(const n of names){const sz=a[0].geometry.attributes[n].itemSize;let len=0;for(const m of a)len+=m.geometry.attributes[n].array.length;const F=new Float32Array(len);let at=0;for(const m of a){const q=m.geometry.attributes[n].array;F.set(q,at);at+=q.length;}geo.setAttribute(n,new THREE.BufferAttribute(F,sz));}
  geo.computeBoundingSphere();const m0=a[0],U=m0.userData,glass=U.cls==='glass',m=new THREE.Mesh(geo,glass?m0.material:bldMat('wall'));m.castShadow=!glass;m.receiveShadow=true;
  m.userData.s=Math.min(...a.map(q=>q.userData.s));m.userData.u=U.u;m.userData.cls=U.cls;m.userData.bld=B;
  for(const q of a){B.g.remove(q);q.geometry.dispose();if(q.userData.own&&!glass)q.material.dispose();BJN.from++;}
  B.g.add(m);out.push(m);BJN.made++;}
 out.__jn=1;B.parts=out;}
{const _bs=bldShow;bldShow=function(B){if(B&&B.stage>=5)try{bldJoin(B);}catch(e){softErr('join',e);}return _bs.apply(this,arguments);};}
