/* ============================================================
   WHAT STANDS STILL IS LEFT ALONE, AND WHAT IS OUT OF SIGHT IS NOT LOOKED THROUGH.
   Before every picture everything in the world used to work out anew where it is: each wall, each plank, each tent peg, fourteen thousand pieces, thirty times a second, only to arrive at the very same place.
   Now a house, a tent, a tree or a made thing is asked one question (do you still stand where you stood?), and only every eighth picture whether something inside it has moved. Whatever moves is worked out in every
   picture from then on, until it rests again. Somebody far away who is drawn with the crowd (33-crowd.js), or of whom nothing is in the picture, has nothing of their own to work out; the box a finger can touch follows them, and is put right when a finger comes.
   Then, before the drawing: each house, tent, tree or thing has one ball around all of it. If the whole ball is outside the picture (and outside the piece of land the shadows are drawn for), its pieces are not
   gone through one by one. What is drawn is exactly the same. (People and animals close by have their own way of resting, 04-world.js)
   ============================================================ */
const STL={on:!window.__noStill,f:0,n:0,rest:0,fresh:0,hot:0,live:0,far:0,out:0,H:[],m:new THREE.Matrix4(),fr:new THREE.Frustum(),v:new THREE.Vector3()};
{const UM=THREE.Object3D.prototype.updateMatrixWorld,ADD=THREE.Object3D.prototype.add;
 const draws=n=>{if(!(n.isMesh||n.isSprite||n.isPoints||n.isLine))return false;const m=n.material;return Array.isArray(m)?m.some(x=>x&&x.visible!==false):!!m&&m.visible!==false;};
 const any=n=>{if(!n.visible)return false;if(draws(n))return true;const c=n.children;for(let i=0;i<c.length;i++)if(any(c[i]))return true;return false;};
 const flat=(n,L)=>{if(n.updateMatrixWorld!==UM||!n.matrixAutoUpdate||n.isBone||n.isCamera||n.isLight)return false;L.push(n);const c=n.children;for(let i=0;i<c.length;i++)if(!flat(c[i],L))return false;return true;};
 const write=R=>{const L=R.L,P=R.P,C=R.C;for(let i=0,k=0;i<L.length;i++,k+=10){const n=L[i],p=n.position,q=n.quaternion,s=n.scale;P[k]=p.x;P[k+1]=p.y;P[k+2]=p.z;P[k+3]=q._x;P[k+4]=q._y;P[k+5]=q._z;P[k+6]=q._w;P[k+7]=s.x;P[k+8]=s.y;P[k+9]=s.z;C[i]=n.children.length;}R.W.set(L[0].matrixWorld.elements);ball(R);};
 // the whole of it: is it where it was? (the world's own numbers of it too: somebody may have turned it to measure it, and back again)
 const stood=R=>{const n=R.L[0],P=R.P,p=n.position,q=n.quaternion,s=n.scale;if(p.x!==P[0]||p.y!==P[1]||p.z!==P[2]||q._x!==P[3]||q._y!==P[4]||q._z!==P[5]||q._w!==P[6]||s.x!==P[7]||s.y!==P[8]||s.z!==P[9])return false;
  const e=n.matrixWorld.elements,W=R.W;return e[12]===W[12]&&e[13]===W[13]&&e[14]===W[14]&&e[0]===W[0]&&e[1]===W[1]&&e[2]===W[2]&&e[4]===W[4]&&e[5]===W[5]&&e[6]===W[6]&&e[8]===W[8]&&e[9]===W[9]&&e[10]===W[10];};
 // and everything inside it
 const same=R=>{if(!stood(R))return false;const L=R.L,P=R.P,C=R.C;if(L[0].children.length!==C[0])return false;for(let i=1,k=10;i<L.length;i++,k+=10){const n=L[i],p=n.position,q=n.quaternion,s=n.scale;
   if(p.x!==P[k]||p.y!==P[k+1]||p.z!==P[k+2]||q._x!==P[k+3]||q._y!==P[k+4]||q._z!==P[k+5]||q._w!==P[k+6]||s.x!==P[k+7]||s.y!==P[k+8]||s.z!==P[k+9]||n.children.length!==C[i])return false;}return true;};
 // one ball around all of it (R.b: x y z and how big; none for what must always be drawn, or whose size nobody knows)
 const ball=R=>{const L=R.L,Q=[];R.b=null;R.none=true;let x0=1e9,y0=1e9,z0=1e9,x1=-1e9,y1=-1e9,z1=-1e9,ok=true;
  for(let i=0;i<L.length;i++){const n=L[i];if(!draws(n))continue;R.none=false;if(n.isInstancedMesh||!n.frustumCulled||n.isSkinnedMesh){ok=false;break;}
   const e=n.matrixWorld.elements,sc=Math.sqrt(Math.max(e[0]*e[0]+e[1]*e[1]+e[2]*e[2],e[4]*e[4]+e[5]*e[5]+e[6]*e[6],e[8]*e[8]+e[9]*e[9]+e[10]*e[10]));let r,x=0,y=0,z=0;
   if(n.isSprite)r=.75;else{const g=n.geometry;if(!g||!g.attributes||!g.attributes.position){ok=false;break;}if(!g.boundingSphere)g.computeBoundingSphere();const b=g.boundingSphere;r=b?b.radius:-1;if(b){x=b.center.x;y=b.center.y;z=b.center.z;}}
   if(!(r>=0&&r<1e4)){if(r===-1&&n.geometry.attributes.position.count===0)continue;ok=false;break;}
   const X=e[0]*x+e[4]*y+e[8]*z+e[12],Y=e[1]*x+e[5]*y+e[9]*z+e[13],Z=e[2]*x+e[6]*y+e[10]*z+e[14];r*=sc;Q.push(X,Y,Z,r);if(X-r<x0)x0=X-r;if(Y-r<y0)y0=Y-r;if(Z-r<z0)z0=Z-r;if(X+r>x1)x1=X+r;if(Y+r>y1)y1=Y+r;if(Z+r>z1)z1=Z+r;}
  if(!ok||!Q.length)return;const X=(x0+x1)/2,Y=(y0+y1)/2,Z=(z0+z1)/2;let r=0;for(let i=0;i<Q.length;i+=4){const d=Math.hypot(Q[i]-X,Q[i+1]-Y,Q[i+2]-Z)+Q[i+3];if(d>r)r=d;}R.b=[X,Y,Z,r*1.02+.1];};
 const make=g=>{const L=[],ok=flat(g,L);g.updateMatrixWorld(true);const R=g.__stl={o:null,L:ok?L:null,P:null,C:null,W:null,b:null,none:false,any:true,far:0,hot:0,run:0,yng:30,mv:0,tn:0,ph:(STL.n=(STL.n+1)&4095)&63};
  for(let i=0;i<g.children.length;i++){const u=g.children[i].userData;if(u.obj&&u.obj.g===g&&u.obj.person)R.o=u.obj;if(u.crw){R.far=1;break;}}if(ok){R.P=new Float64Array(L.length*10);R.C=new Uint16Array(L.length);R.W=new Float64Array(16);write(R);}return R;};
 const back=()=>{const H=STL.H;for(let i=0;i<H.length;i++)H[i].visible=true;H.length=0;};
 scene.updateMatrixWorld=function(force){if(STL.H.length)back();if(!STL.on||force||window.__noStill)return UM.call(this,force);if(this.matrixAutoUpdate)this.updateMatrix();this.matrixWorld.copy(this.matrix);this.matrixWorldNeedsUpdate=false;
  const f=++STL.f,A=this.children;let a=0,b=0,c=0,d=0,w=0;
  for(let i=0;i<A.length;i++){const g=A[i],R=g.__stl;if(!R){make(g);b++;continue;}const t=f+R.ph,turn=(t&7)===0;
   if(R.far){R.any=any(g);if(!R.any&&!turn){w++;continue;}g.updateMatrixWorld(true);d++;continue;}                      // drawn with the crowd: nothing to see hangs on them
   if(!R.L){if(R.o&&R.o._on===false&&!turn){w++;continue;}g.updateMatrixWorld(true);d++;if((t&63)===0)g.__stl=null;continue;}                                          // somebody alive, or a thing with a way of its own (looked at again now and then: it may have become something plain)
   if(R.hot>0){R.hot--;UM.call(g,true);c++;if(!R.hot)g.__stl=null;continue;}                                             // it has been moving for a while: no use asking
   if(R.yng>0)R.yng--;const all=(t&31)===0;if(!all&&((turn||R.yng>0)?same(R):stood(R))){a++;if(R.run)R.run--;continue;}
   const L=R.L,C=R.C;let n=L.length;for(let j=0;j<L.length;j++)n+=L[j].children.length-C[j];if(n!==L.length){make(g);b++;continue;}
   const mv=!all||!same(R);UM.call(g,true);write(R);b++;if(mv){R.mv++;R.yng=30;if((R.run+=2)>=16){R.run=0;R.hot=24;}}}
  STL.rest=a;STL.fresh=b;STL.hot=c;STL.live=d;STL.far=w;};
 // something is put into a house, a tent, a hand: whoever it belongs to is written down anew (one thing taken out and another put in leaves the number the same)
 THREE.Object3D.prototype.add=function(){const r=ADD.apply(this,arguments);let p=this;while(p.parent&&p.parent!==scene)p=p.parent;if(p.__stl)p.__stl=null;return r;};
 const out=(P,b)=>{for(let i=0;i<6;i++){const q=P[i],n=q.normal;if(n.x*b[0]+n.y*b[1]+n.z*b[2]+q.constant<-b[3])return true;}return false;};
 scene.onBeforeRender=function(r,s,cam){try{if(STL.H.length)back();const tg=TGT.on&&STL.on&&!window.__noStill&&!window.__noTogether&&!!cam&&!!cam.isCamera;if(TGT.mg)TGT.mg.visible=tg;if(!STL.on||window.__noStill||!cam||!cam.isCamera)return;STL.m.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);STL.fr.setFromProjectionMatrix(STL.m);
   const P=STL.fr.planes,M=renderer.shadowMap;let Q=null;if(M.enabled&&(M.autoUpdate||M.needsUpdate)&&sun.castShadow){if(sun.shadow.autoUpdate||sun.shadow.needsUpdate){sun.shadow.updateMatrices(sun);Q=sun.shadow.getFrustum().planes;}}
   const A=this.children,H=STL.H;let n=0,o=0;if(tg){TGT.f++;if(renderer.shadowMap!==TGT.SM)TGT.shade();}
   for(let i=0;i<A.length;i++){const g=A[i],R=g.__stl,e=tg?g.__tgt:null;if(e){n++;if(e.in&&(!g.visible||!R||R!==e.R||R.mv!==e.mv))TGT.gone(e,'moved');}   // (it moved, or was put away: it leaves the shared piece now, in view or not)
    if(!R||!g.visible)continue;if(R.far?!R.any:R.L&&!R.hot&&(R.none||R.b&&out(P,R.b)&&(!Q||out(Q,R.b)))){g.visible=false;H.push(g);o++;}else if(tg)TGT.see(g,R);}
   STL.out=o;if(tg&&n!==TGT.A.size)TGT.sweep();}catch(e){back();STL.on=false;try{TGT.off(e);}catch(_){}softErr('still',e);}};
 scene.onAfterRender=function(){if(STL.H.length)back();if(TGT.on&&TGT.mg&&TGT.mg.visible)try{TGT.work();}catch(e){TGT.off(e);}};
 // a finger comes: the boxes it can touch are put where their people are
 const fresh=()=>{const A=scene.children;for(let i=0;i<A.length;i++){const R=A[i].__stl;if(R&&(R.far||R.o))A[i].updateMatrixWorld(true);}};
 {const f=hitObj;hitObj=function(){if(STL.on)try{fresh();}catch(e){}return f.apply(this,arguments);};}}
