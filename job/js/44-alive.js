/* ================= signs of life =================
   The small things that move when nobody is making them: smoke from the chimney of a home somebody is in, breath in the cold, small birds that come down to peck
   and scatter when anybody walks up, a skein of birds crossing high over the village, snowmen the children build while the snow lies, and now and then a
   falling star. All of it is only drawn (a handful of points and five small shapes drawn many times); none of it sends a notice. The one thing anybody can bump
   into is a snowman, and the only thing that is saved is where the snowmen stand (mem.alv.sm). ================= */
const ALV={N:MOBILE?240:360,n:0,pts:null,P:null,A:null,V:null,Q:null,em:[],emT:0,brT:0,jb:0,R:95,maxE:MOBILE?14:24,pal:null,wx:0,wz:0,v:new THREE.Vector3()};
const ALV_PAL={day:['#f6f6f6','#625e5c'],dusk:['#d8c4c0','#4b4250'],night:['#a3b0d2','#2b3040']};      // [breath and the light side of smoke, the dark side of smoke]
/* where the chimney tops are on the buildings that have one (the building's own measure: across, up, along) */
const ALV_CH={home:[[1.5,4.5,-.9]],eat:[[-2.4,4.9,-1.6]],bake:[[1.2,4.7,-1.3]],tavern:[[-2.7,5.2,-1.8]],residence:[[-3.1,5.2,-1.2],[3.1,5.2,-1.2]]};
function alvCold(){try{if(WZ.k&&WZ.k.heat>.3)return false;return (SNW.k||0)>.3||(SEAS.cur||SEASON0.name)==='winter';}catch(e){return false;}}
/* open ground that nothing else uses: not a building, a home's yard, water, a worn path, or the camp */
function alvFree(x,z,r){if(Math.hypot(x,z)>WR-8)return false;try{if(!vlOpen(x,z,r)||bldAt(x,z,r+.5)||plcWet(x,z,r+1))return false;}catch(e){return false;}
 for(const h of HOMES.values())if(Math.abs(h.pos.x-x)<3.1+r&&Math.abs(h.pos.z-z)<3.1+r)return false;
 const c=PATHS.c,i=Math.round(x/c),j=Math.round(z/c);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const e=PATHS.m.get((i+a)+','+(j+b));if(e&&e.v>=18)return false;}
 return true;}

/* ---------- soft puffs: one cloud of points for all the smoke and all the breath ---------- */
function alvInit(){if(ALV.pts)return;const N=ALV.N,g=new THREE.BufferGeometry();ALV.P=new Float32Array(N*3);ALV.A=new Float32Array(N*3);ALV.V=new Float32Array(N*3);ALV.Q=new Float32Array(N*6);   // Q: time left, whole life, size at birth, size at the end, strength, shade
 const pa=new THREE.BufferAttribute(ALV.P,3),aa=new THREE.BufferAttribute(ALV.A,3);pa.setUsage(THREE.DynamicDrawUsage);aa.setUsage(THREE.DynamicDrawUsage);g.setAttribute('position',pa);g.setAttribute('aP',aa);g.setDrawRange(0,0);
 ALV.pal={raw:{},lin:{}};for(const t in ALV_PAL){ALV.pal.raw[t]=ALV_PAL[t].map(c=>new THREE.Color(c));ALV.pal.lin[t]=ALV_PAL[t].map(c=>LC(c));}
 const m=new THREE.ShaderMaterial({uniforms:{uH:{value:600},uLit:{value:new THREE.Color(1,1,1)},uDark:{value:new THREE.Color(.6,.6,.6)}},transparent:true,depthWrite:false,fog:false,
 vertexShader:`uniform float uH;attribute vec3 aP;varying vec2 vA;
 void main(){vec4 mv=viewMatrix*vec4(position,1.);float d=-mv.z;gl_Position=projectionMatrix*mv;float px=aP.x*uH*.5*projectionMatrix[1][1]/max(d,.1);gl_PointSize=min(px,uH*.22);
  vA=vec2(aP.y*smoothstep(.4,1.6,d)*(1.-smoothstep(85.,125.,d))*min(1.,px*.5),aP.z);}`,
 fragmentShader:`uniform vec3 uLit,uDark;varying vec2 vA;
 void main(){float r=length(gl_PointCoord-.5);float a=(1.-smoothstep(.06,.5,r))*vA.x;if(a<.004)discard;gl_FragColor=vec4(mix(uDark,uLit,vA.y),a);}`});
 const p=new THREE.Points(g,m);p.frustumCulled=false;p.renderOrder=3;scene.add(p);ALV.pts=p;}
function alvPuff(x,y,z,vx,vy,vz,life,s0,s1,a,sh){const i=ALV.n;if(i>=ALV.N||!ALV.pts)return;ALV.n=i+1;const P=ALV.P,V=ALV.V,Q=ALV.Q,p=i*3,q=i*6;P[p]=x;P[p+1]=y;P[p+2]=z;V[p]=vx;V[p+1]=vy;V[p+2]=vz;Q[q]=life;Q[q+1]=life;Q[q+2]=s0;Q[q+3]=s1;Q[q+4]=a;Q[q+5]=sh;}
function alvPuffs(dt){const P=ALV.P,V=ALV.V,Q=ALV.Q,A=ALV.A,wx=ALV.wx,wz=ALV.wz,pull=Math.min(1,dt*.55),slow=1-Math.min(1,dt*.2);let n=ALV.n;if(!n&&!ALV.was)return;
 for(let i=0;i<n;){const q=i*6,p=i*3;Q[q]-=dt;if(Q[q]<=0){n--;if(i<n){const p2=n*3,q2=n*6;for(let k=0;k<3;k++){P[p+k]=P[p2+k];V[p+k]=V[p2+k];}for(let k=0;k<6;k++)Q[q+k]=Q[q2+k];}continue;}
  const k=1-Q[q]/Q[q+1];V[p]+=(wx-V[p])*pull;V[p+2]+=(wz-V[p+2])*pull;V[p+1]*=slow;P[p]+=V[p]*dt;P[p+1]+=V[p+1]*dt;P[p+2]+=V[p+2]*dt;
  A[p]=Q[q+2]+(Q[q+3]-Q[q+2])*k;A[p+1]=Q[q+4]*Math.min(1,k*(Q[q+5]<1?5:7))*(1-k)*(1-k*.5);A[p+2]=Q[q+5];i++;}
 ALV.n=n;ALV.was=n>0;const g=ALV.pts.geometry;g.attributes.position.needsUpdate=true;g.attributes.aP.needsUpdate=true;g.setDrawRange(0,n);}
function alvLight(){const P=(composer&&PERF.tier>0)?ALV.pal.lin:ALV.pal.raw,U=ALV.pts.material.uniforms;let d=W.day||0,k=W.dusk||0,n=W.night||0;const s=d+k+n;if(s<.001){d=1;k=n=0;}else{d/=s;k/=s;n/=s;}
 U.uLit.value.setRGB(P.day[0].r*d+P.dusk[0].r*k+P.night[0].r*n,P.day[0].g*d+P.dusk[0].g*k+P.night[0].g*n,P.day[0].b*d+P.dusk[0].b*k+P.night[0].b*n);
 U.uDark.value.setRGB(P.day[1].r*d+P.dusk[1].r*k+P.night[1].r*n,P.day[1].g*d+P.dusk[1].g*k+P.night[1].g*n,P.day[1].b*d+P.dusk[1].b*k+P.night[1].b*n);U.uH.value=renderer.domElement.height;
 const g=.6*(1+((WZ.k&&WZ.k.gale)||0)*2.5);ALV.wx=WZ.w.x*g;ALV.wz=WZ.w.z*g;}

/* ---------- chimney smoke: where somebody is in, when it is cold or a meal is on ---------- */
function alvSmokeList(){const c=controls.target,R=ALV.R,E=[],cold=alvCold(),hr=W.hr==null?12:W.hr,meal=(hr>5.5&&hr<9.5)||(hr>16.5&&hr<23),occ=new Set(),ob=new Set();
 for(const o of people()){const p=o.g.position;if(Math.abs(p.x-c.x)>R+12||Math.abs(p.z-c.z)>R+12)continue;const h=o.spec.home;
  if(h&&Math.abs(p.x-h.x)<2.6&&Math.abs(p.z-h.z)<2.6)occ.add(Math.round(h.x*2)+','+Math.round(h.z*2));const B=bldAt(p.x,p.z,0);if(B)ob.add(B.id);}
 if(cold||meal)for(const r of HOMES.values()){if(r.lvl<3||!r.g||(r.g.userData.cutA!=null&&r.g.userData.cutA<.6)||(r.owner&&r.owner.spec&&r.owner.spec.wzd))continue;const dx=r.pos.x-c.x,dz=r.pos.z-c.z,d=dx*dx+dz*dz;if(d>R*R||!occ.has(Math.round(r.pos.x*2)+','+Math.round(r.pos.z*2)))continue;
  const a=r.g.rotation.y,cs=Math.cos(a),sn=Math.sin(a);E.push({d,x:r.pos.x-.45*cs-.3*sn,y:r.g.position.y+2.14,z:r.pos.z+.45*sn-.3*cs,gap:.52,k:.8});}
 for(const B of BLD.list){const K=ALV_CH[B.k];if(!K||B.stage<5||!B.g||(B.cutA!=null&&B.cutA<.6)||!ob.has(B.id))continue;if(!(cold||meal)&&(B.k==='home'||B.k==='residence'))continue;
  const dx=B.x-c.x,dz=B.z-c.z,d=dx*dx+dz*dz;if(d>(R+15)*(R+15))continue;for(const q of K){const w=bldWorld(B,q[0],q[2]);E.push({d,x:w.x,y:B.y+q[1],z:w.z,gap:.42,k:1});}}
 E.sort((a,b)=>a.d-b.d);E.length=Math.min(E.length,PERF.tier<1?ALV.maxE>>1:ALV.maxE);for(const e of E)e.nx=RT+Math.random()*e.gap;ALV.em=E;}
function alvSmoke(){const dim=1-.3*(W.night||0);for(const e of ALV.em){if(RT<e.nx)continue;e.nx=RT+e.gap*(.75+Math.random()*.5);
  alvPuff(e.x+Rn(-.05,.05),e.y,e.z+Rn(-.05,.05),Rn(-.1,.1),Rn(.72,1)*e.k,Rn(-.1,.1),Rn(4.4,5.8)*e.k,.36*e.k,Rn(1.5,2.2)*e.k,.62*dim,Rn(0,.4));}}

/* ---------- breath: in the cold, the people close to where you are looking breathe out a little cloud ---------- */
function alvMouth(o,v){const p=o.g.position,H=o.size?Math.min(o.size.y,3):1.7;
 try{const G=o.pp&&o.pp.groups,b=(G&&(G.head||G.Head))||(!o.pp&&o.model?vBones(o).b.Head:null);if(b){b.getWorldPosition(v);if(isFinite(v.x+v.y+v.z)&&Math.abs(v.x-p.x)<3&&Math.abs(v.z-p.z)<3&&v.y>p.y-.5&&v.y<p.y+H+1.5){if(!o.pp)v.y+=.07*H/1.75;return v;}}}catch(e){}
 return v.set(p.x,p.y+H*.88,p.z);}
function alvBreath(){const c=controls.target,v=ALV.v;let n=0;
 for(const o of pplNow()){const p=o.g.position,dx=p.x-c.x,dz=p.z-c.z;if(dx*dx+dz*dz>256)continue;if(o.__alb==null)o.__alb=RT+Math.random()*3.4;if(RT<o.__alb)continue;o.__alb=RT+(o.moving?(o.run?1.2:2.3):3.4)*(.85+Math.random()*.3);
  if(o.g.visible===false||o.held||o.air||bldAt(p.x,p.z,0))continue;alvMouth(o,v);const a=o.g.rotation.y,k=clamp((o.size?o.size.y:1.75)/1.75,.5,1.5),sx=Math.sin(a),cz=Math.cos(a);
  alvPuff(v.x+sx*.19*k,v.y,v.z+cz*.19*k,sx*.36,.1,cz*.36,Rn(1.1,1.5),.09,Rn(.4,.52)*Math.min(1.3,k+.2),.58,1);if(++n>=5)break;}
 try{if(KS.mode==='normal'&&!S.dead&&RT>=ALV.jb&&K.anchor.visible!==false){const dx=KS.pos.x-c.x,dz=KS.pos.z-c.z;if(dx*dx+dz*dz<256&&!bldAt(KS.pos.x,KS.pos.z,0)){ALV.jb=RT+Rn(2.8,3.8);const h=headWorld(),a=KS.yaw||0,sx=Math.sin(a),cz=Math.cos(a);
   if(isFinite(h.x+h.y+h.z))alvPuff(h.x+sx*.21,h.y-.05,h.z+cz*.21,sx*.36,.1,cz*.36,Rn(1.1,1.5),.09,Rn(.42,.54),.58,1);}}}catch(e){}}

/* ---------- birds: a few that come down to peck near where you are looking and fly up when anybody comes close, and a skein that crosses high over ---------- */
const ALB={L:[],wing:null,body:null,rig:null,zero:null,g:null,f:null,gT:0,fT:0,sT:0,wT:0,who:[],MAXG:MOBILE?5:7,MAXF:9,col:new THREE.Color(),
 brown:['#7a5b3e','#8a6a4a','#6b5140','#84705a'],dark:['#3d3a38','#45403b','#34322f']};
function albInit(){if(ALB.wing)return;const n=ALB.MAXG+ALB.MAXF;ALB.fT=RT+Rn(25,60);ALB.gT=RT+Rn(6,14);
 const wg=new THREE.BufferGeometry();wg.setAttribute('position',new THREE.Float32BufferAttribute([0,0,.5,1,0,-.3,0,0,-.42, 0,0,.5,.55,0,.34,1,0,-.3],3));wg.computeVertexNormals();
 const bg=plcMerge([{g:new THREE.OctahedronGeometry(1,0),c:'#ffffff',p:[0,0,0],r:[0,0,0],s:[.5,.45,1]},{g:new THREE.OctahedronGeometry(1,0),c:'#ffffff',p:[0,.2,.82],r:[0,0,0],s:[.3,.3,.34]},{g:new THREE.BoxGeometry(.3,.05,.6),c:'#ffffff',p:[0,.04,-1.1],r:[0,0,0]}]);
 const wm=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,side:THREE.DoubleSide,flatShading:true}),bm=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,flatShading:true});
 const W2=new THREE.InstancedMesh(wg,wm,n*2),B2=new THREE.InstancedMesh(bg,bm,n);ALB.zero=new THREE.Matrix4().makeScale(0,0,0);const c=ALB.col.copy(LC(ALB.dark[0]));
 for(let i=0;i<n;i++){B2.setMatrixAt(i,ALB.zero);B2.setColorAt(i,c);W2.setMatrixAt(i*2,ALB.zero);W2.setMatrixAt(i*2+1,ALB.zero);W2.setColorAt(i*2,c);W2.setColorAt(i*2+1,c);ALB.L.push(null);}
 for(const m of [W2,B2]){m.frustumCulled=false;m.castShadow=false;m.receiveShadow=false;scene.add(m);}ALB.wing=W2;ALB.body=B2;
 const r=new THREE.Object3D(),b=new THREE.Object3D(),wr=new THREE.Object3D(),wl=new THREE.Object3D();r.rotation.order='YXZ';r.add(b);r.add(wr);r.add(wl);ALB.rig={r,b,wr,wl};}
function albPut(i,x,y,z,yaw,pitch,flap,L,fold){const R=ALB.rig;R.r.position.set(x,y,z);R.r.rotation.set(pitch,yaw,0);R.b.scale.setScalar(L/2.3);const sp=L*(fold?.5:1.15),ch=L*.55;R.wr.position.set(.07*L,.05*L,.08*L);R.wl.position.set(-.07*L,.05*L,.08*L);
 R.wr.scale.set(sp,1,ch);R.wl.scale.set(sp,1,ch);R.wr.rotation.z=flap;R.wl.rotation.z=Math.PI-flap;R.r.updateMatrixWorld(true);ALB.body.setMatrixAt(i,R.b.matrixWorld);ALB.wing.setMatrixAt(i*2,R.wr.matrixWorld);ALB.wing.setMatrixAt(i*2+1,R.wl.matrixWorld);}
function albOff(i){ALB.L[i]=null;ALB.body.setMatrixAt(i,ALB.zero);ALB.wing.setMatrixAt(i*2,ALB.zero);ALB.wing.setMatrixAt(i*2+1,ALB.zero);}
function albPaint(i,hex){const c=ALB.col.copy(LC(hex));ALB.body.setColorAt(i,c);c.multiplyScalar(.82);ALB.wing.setColorAt(i*2,c);ALB.wing.setColorAt(i*2+1,c);ALB.body.instanceColor.needsUpdate=true;ALB.wing.instanceColor.needsUpdate=true;}
/* anybody (or any beast) within r of a spot: the nearest thing that would make a small bird fly up */
function albNear(x,z,r){const r2=r*r;try{if(KS.mode==='normal'){const dx=KS.pos.x-x,dz=KS.pos.z-z;if(dx*dx+dz*dz<r2)return KS.pos;}}catch(e){}for(const o of ALB.who){const p=o.g.position,dx=p.x-x,dz=p.z-z;if(dx*dx+dz*dz<r2)return p;}return null;}
function albWho(x,z){const L=ALB.who;L.length=0;for(const o of OBJ.list){if(!o.alive||!o.g||o.g.visible===false)continue;const p=o.g.position;if(Math.abs(p.x-x)<24&&Math.abs(p.z-z)<24)L.push(o);}}
function albScare(x,z){for(let i=0;i<ALB.MAXG;i++){const b=ALB.L[i];if(!b||b.st==='flee'||b.go)continue;if(b.st==='in'&&RT<b.t0){albOff(i);continue;}const a=Math.atan2(b.x-x,b.z-z)+Rn(-.6,.6),sp=Rn(5.5,7.5);b.go=RT+Rn(0,.3);b.vx=Math.sin(a)*sp;b.vz=Math.cos(a)*sp;b.vy=Rn(2.4,3.4);}}
function albGround(dt){const c=controls.target,day=(W.night||0)<.3&&(W.dusk||0)<.8,calm=(W.rain||0)<.55&&!W.storm&&!((WZ.k&&WZ.k.gale)>.3);let G=ALB.g;
 if(!G){if(RT<ALB.gT)return;ALB.gT=RT+6;if(!day||!calm)return;albWho(c.x,c.z);
  for(let t=0;t<14;t++){const a=Math.random()*TAU,d=Rn(5,19),x=c.x+Math.sin(a)*d,z=c.z+Math.cos(a)*d;if(!alvFree(x,z,1.3)||albNear(x,z,4.5))continue;
   const n=3+Math.floor(Math.random()*(ALB.MAXG-2)),b0=Math.random()*TAU,far=Rn(15,21),up=Rn(6,9);G=ALB.g={x,z,leave:RT+Rn(50,120)};
   for(let i=0;i<n&&i<ALB.MAXG;i++){const q=Math.random()*TAU,rr=Math.sqrt(Math.random())*1.5,tx=x+Math.sin(q)*rr,tz=z+Math.cos(q)*rr,gy=gY(tx,tz);
    ALB.L[i]={st:'in',t0:RT+i*.28+Math.random()*.3,dur:Rn(2.6,3.3),sx:x+Math.sin(b0)*far+Rn(-2,2),sy:gy+up+Rn(-1,1),sz:z+Math.cos(b0)*far+Rn(-2,2),tx,tz,gy,x:tx,y:gy,z:tz,yaw:0,ph:Math.random()*9,nx:0,L:Rn(.22,.27),go:0,hop:null};albPaint(i,pick(ALB.brown));}
   return;}
  return;}
 if(RT>=ALB.wT){ALB.wT=RT+.5;albWho(G.x,G.z);}
 if(RT>=ALB.sT){ALB.sT=RT+.2;if(RT>G.leave||!day||!calm||Math.hypot(c.x-G.x,c.z-G.z)>45){albScare(G.x+Rn(-1,1),G.z+Rn(-1,1));G.leave=1e12;}
  else for(let i=0;i<ALB.MAXG;i++){const b=ALB.L[i];if(!b||b.st==='flee'||b.go||(b.st==='in'&&RT<b.t0+b.dur*.7))continue;const p=albNear(b.x,b.z,2.3);if(p){albScare(p.x,p.z);break;}}}
 let live=0;for(let i=0;i<ALB.MAXG;i++){const b=ALB.L[i];if(!b)continue;live++;if(b.go&&RT>=b.go&&b.st!=='flee'){if(b.st==='peck')b.y=b.gy;b.st='flee';b.t0=RT;}
  if(b.st==='in'){const k=(RT-b.t0)/b.dur;if(k<0){ALB.body.setMatrixAt(i,ALB.zero);ALB.wing.setMatrixAt(i*2,ALB.zero);ALB.wing.setMatrixAt(i*2+1,ALB.zero);continue;}
   if(k>=1){b.st='peck';b.x=b.tx;b.z=b.tz;b.y=b.gy;b.nx=RT+Rn(.4,1.6);}else{const e=k*k*(3-2*k);b.x=b.sx+(b.tx-b.sx)*e;b.z=b.sz+(b.tz-b.sz)*e;b.y=b.gy+(b.sy-b.gy)*Math.pow(1-e,1.5);b.yaw=Math.atan2(b.tx-b.sx,b.tz-b.sz);
    albPut(i,b.x,b.y+b.L*.3,b.z,b.yaw,-.25*k,Math.sin(RT*26+b.ph)*.9,b.L,false);continue;}}
  if(b.st==='peck'){let y=b.gy,pitch=Math.pow(Math.max(0,Math.sin(RT*5.5+b.ph)),10)*.85;const h=b.hop;
   if(h){const k=(RT-h.t)/.22;if(k>=1){b.x=h.x;b.z=h.z;b.gy=gY(b.x,b.z);b.hop=null;}else{b.x=h.x0+(h.x-h.x0)*k;b.z=h.z0+(h.z-h.z0)*k;y=b.gy+Math.sin(Math.PI*k)*.09;pitch=0;}}
   else if(RT>=b.nx){b.nx=RT+Rn(.7,3);const a=Math.random()*TAU,d=Rn(.22,.55);let x=b.x+Math.sin(a)*d,z=b.z+Math.cos(a)*d;if(Math.hypot(x-G.x,z-G.z)>2){x=b.x+(G.x-b.x)*.3;z=b.z+(G.z-b.z)*.3;}b.yaw=Math.atan2(x-b.x,z-b.z);b.hop={t:RT,x0:b.x,z0:b.z,x,z};}
   albPut(i,b.x,y+b.L*.3,b.z,b.yaw,pitch,-1,b.L,true);continue;}
  const t=RT-b.t0;if(t>3.6){albOff(i);continue;}b.x+=b.vx*dt;b.z+=b.vz*dt;b.y+=b.vy*dt*Math.min(1,.4+t);b.yaw=Math.atan2(b.vx,b.vz);albPut(i,b.x,b.y+b.L*.3,b.z,b.yaw,-.4,Math.sin(RT*28+b.ph)*.95,b.L,false);}
 if(!live){ALB.g=null;ALB.gT=RT+Rn(14,40);}}
function albFlock(dt){const F=ALB.f,o=ALB.MAXG;
 if(!F){if(RT<ALB.fT)return;ALB.fT=RT+10;if((W.rain||0)>.6||W.storm)return;const owl=(W.night||0)>.4,c=controls.target,a=Math.random()*TAU,dx=Math.sin(a),dz=Math.cos(a),off=owl?Rn(-9,9):Rn(-22,22),n=owl?1:4+Math.floor(Math.random()*(ALB.MAXF-3));   // by day a skein; at night one owl, lower and slower
  const fx=c.x-dx*125+dz*off,fz=c.z-dz*125-dx*off;let fy=gY(c.x,c.z)+(owl?Rn(7,11):Rn(10,19));
  try{for(const B of BLD.list){const ex=B.x-fx,ez=B.z-fz,al=ex*dx+ez*dz;if(al<-20||al>270||Math.abs(ex*dz-ez*dx)>24)continue;const top=flyRoof(B);if(top+3>fy)fy=top+3+Math.random()*3;}}catch(e){}   // over every roof on the way, towers included
  ALB.f={x:fx,z:fz,y:fy,dx,dz,sp:owl?Rn(6,7.5):Rn(9.5,12.5),n,d:0,owl};ALB.fT=RT+(owl?Rn(110,260):Rn(80,200));for(let i=0;i<n;i++){ALB.L[o+i]={st:'fly'};albPaint(o+i,owl?'#b9a88a':pick(ALB.dark));}return;}
 F.d+=F.sp*dt;if(F.d>250){for(let i=0;i<ALB.MAXF;i++)albOff(o+i);ALB.f=null;return;}const yaw=Math.atan2(F.dx,F.dz);
 for(let i=0;i<F.n;i++){const k=Math.ceil(i/2),lx=(i%2?1:-1)*k*1.15+Math.sin(RT*.7+i)*.22,lz=F.d-k*1.05;albPut(o+i,F.x+F.dx*lz+F.dz*lx,F.y+Math.sin(RT*1.3+i*1.7)*.3,F.z+F.dz*lz-F.dx*lx,yaw,0,F.owl?Math.sin(RT*6.5)*.5:Math.sin(RT*15+i*.9)*.6,F.owl?.6:.46,false);}}
function albTick(dt){albGround(dt);albFlock(dt);if(ALB.g||ALB.f||ALB.drawn){ALB.body.instanceMatrix.needsUpdate=true;ALB.wing.instanceMatrix.needsUpdate=true;}ALB.drawn=!!(ALB.g||ALB.f);}

/* ---------- snowmen: while the snow lies, a child with nothing to do builds one near home, and a friend close by comes to help ---------- */
const ALS={ball:null,kit:null,wool:null,job:null,t:0,t0:RT,aw:0,ck:0,ckL:0,n:0,MAX:10,dirty:true,d:new THREE.Object3D(),col:new THREE.Color(),B:[[.3,.36],[.8,.27],[1.2,.19]],
 W:['#c8483a','#3f6fb0','#3f8f5a','#d8a531','#8a4fa0'],said:-1,
 say:['He needs a name.','Nobody eat the nose.','He is taller than me!','He is guarding the house now.','Nobody knock him over. I mean it.','His arms are too short. I like him.']};
const ALS_OK=/^(wander|idle|stroll|explore|fam|home|social|play|own|)$/;
function alvMem(){const m=mem.alv||(mem.alv={});if(!Array.isArray(m.sm))m.sm=[];return m;}
function alsInit(){if(ALS.ball)return;const n=ALS.MAX+1,D='#24211f',S='#5a4030',bx=()=>new THREE.BoxGeometry(.05,.05,.04);ALS.t=RT+Rn(40,90);
 const ball=new THREE.InstancedMesh(plcMerge([{g:new THREE.IcosahedronGeometry(1,1),c:'#ffffff',p:[0,0,0],r:[0,0,0]}]),new THREE.MeshStandardMaterial(   /* a plain merged shape: the world set-up hides every loose icosahedron (the old forest) */{color:LC('#eef2f8'),roughness:.95,flatShading:true}),n*3);ball.castShadow=true;ball.receiveShadow=true;
 const kit=new THREE.InstancedMesh(plcMerge([{g:new THREE.ConeGeometry(.045,.24,6),c:'#e98a2c',p:[0,1.2,.29],r:[Math.PI/2,0,0]},{g:bx(),c:D,p:[.075,1.27,.165],r:[0,0,0]},{g:bx(),c:D,p:[-.075,1.27,.165],r:[0,0,0]},
   {g:bx(),c:D,p:[0,.9,.255],r:[0,0,0]},{g:bx(),c:D,p:[0,.8,.272],r:[0,0,0]},{g:bx(),c:D,p:[0,.7,.255],r:[0,0,0]},
   {g:new THREE.CylinderGeometry(.02,.024,.5,5),c:S,p:[.47,.93,0],r:[0,0,-1.22]},{g:new THREE.CylinderGeometry(.02,.024,.5,5),c:S,p:[-.47,.93,0],r:[0,0,1.22]},
   {g:new THREE.BoxGeometry(.024,.15,.024),c:S,p:[.64,1.06,0],r:[0,0,-.25]},{g:new THREE.BoxGeometry(.024,.15,.024),c:S,p:[-.64,1.06,0],r:[0,0,.25]}]),new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.95,flatShading:true}),n);
 const wool=new THREE.InstancedMesh(plcMerge([{g:new THREE.CylinderGeometry(.135,.175,.15,8),c:'#ffffff',p:[0,1.42,0],r:[0,0,0]},{g:new THREE.IcosahedronGeometry(.055,0),c:'#ffffff',p:[0,1.53,0],r:[0,0,0]},
   {g:new THREE.TorusGeometry(.165,.05,5,10),c:'#ffffff',p:[0,1.035,0],r:[Math.PI/2,0,0]},{g:new THREE.BoxGeometry(.08,.22,.045),c:'#ffffff',p:[.09,.93,.2],r:[0,0,0]}]),new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,flatShading:true}),n);
 for(let i=0;i<n;i++)wool.setColorAt(i,ALS.col.set(0xffffff));for(const m of [ball,kit,wool]){m.frustumCulled=false;m.count=0;scene.add(m);}kit.castShadow=false;wool.castShadow=false;ALS.ball=ball;ALS.kit=kit;ALS.wool=wool;}
function alsDraw(){ALS.dirty=false;const M=alvMem().sm,J=ALS.job&&ALS.job.sm,d=ALS.d;let nb=0,nk=0,nw=0,ns=0;
 for(let j=0;j<=M.length;j++){const s=j<M.length?M[j]:J;if(!s||ns>ALS.MAX)continue;ns++;const g=s.g==null?3:s.g,ml=s.m||0,k=(s.s||1)*(1-ml*.55),ky=1-ml*.8,y0=gY(s.x,s.z)-.03;
  for(let i=0;i<3;i++){const f=clamp(g-i,0,1);if(f<=.01)continue;const e=.3+.7*f*f*(3-2*f),R=ALS.B[i][1]*e*k;d.position.set(s.x,y0+(i?ALS.B[i][0]:ALS.B[0][0]*e)*k*ky,s.z);d.rotation.set(0,(s.r||0)+i*1.3,0);d.scale.set(R,R*.9*ky,R);d.updateMatrix();ALS.ball.setMatrixAt(nb++,d.matrix);}
  if(g>=2.8){d.position.set(s.x,y0,s.z);d.rotation.set(0,s.r||0,0);d.scale.set(k,k*ky,k);d.updateMatrix();ALS.kit.setMatrixAt(nk++,d.matrix);
   if(s.w>=0&&g>=2.92){ALS.wool.setMatrixAt(nw,d.matrix);ALS.wool.setColorAt(nw++,ALS.col.copy(LC(ALS.W[s.w%ALS.W.length])));}}}
 ALS.ball.count=nb;ALS.kit.count=nk;ALS.wool.count=nw;ALS.ball.instanceMatrix.needsUpdate=true;ALS.kit.instanceMatrix.needsUpdate=true;ALS.wool.instanceMatrix.needsUpdate=true;if(ALS.wool.instanceColor)ALS.wool.instanceColor.needsUpdate=true;}
function alsCan(o){return !!(o&&isKid(o)&&evFree(o)&&o.life&&ALS_OK.test(o.life.act||'')&&!o.spec.ill&&o.g.visible!==false&&!bldAt(o.g.position.x,o.g.position.z,0));}
function alsPick(){const c=controls.target,L=[];for(const o of people()){if(!alsCan(o))continue;const p=o.g.position;L.push([Math.hypot(p.x-c.x,p.z-c.z),o]);}L.sort((a,b)=>a[0]-b[0]);return L.slice(0,5).map(e=>e[1]);}
function alsSpot(p,h){const near=h&&Math.hypot(h.x-p.x,h.z-p.z)<28?h:null,M=alvMem().sm;
 for(let i=0;i<14;i++){const a=Math.random()*TAU,own=near&&i<9,b=own?near:p,d=own?Rn(3.3,6):Rn(2.5,6),x=b.x+Math.sin(a)*d,z=b.z+Math.cos(a)*d;if(!alvFree(x,z,.9)||M.some(s=>Math.hypot(s.x-x,s.z-z)<3.5))continue;return {x,z};}return null;}
function alsSend(o,a){const J=ALS.job,l=o.life;npcLeave(o);if(o.seated)o.seated=false;l.act='snowman';l.stage='go';l.with=null;l.sub=null;l.haul=null;l.amb=null;o._why=null;vSetGo(o,J.sm.x+Math.sin(a)*.85,J.sm.z+Math.cos(a)*.85,'off to build a snowman');}
function alsStart(o,at){at=at||alsSpot(o.g.position,o.spec.home);if(!at||ALS.job||!o.life)return false;const p=o.g.position,a=Math.atan2(p.x-at.x,p.z-at.z);
 ALS.job={sm:{x:at.x,z:at.z,r:a+Rn(-.5,.5),s:Rn(.82,1.08),w:Math.random()<.6?Math.floor(Math.random()*ALS.W.length):-1,g:0},H:[o],all:[o],t0:RT,end:0,dur:Rn(34,44)};alsSend(o,a);
 const q=people().find(q=>q!==o&&alsCan(q)&&Math.hypot(q.g.position.x-p.x,q.g.position.z-p.z)<14);if(q){ALS.job.H.push(q);ALS.job.all.push(q);alsSend(q,a+2.3);}return true;}
function alsDone(J,o){if(J.done)return;J.done=1;const s=J.sm,M=alvMem();M.sm.push({x:Math.round(s.x*100)/100,z:Math.round(s.z*100)/100,r:Math.round(s.r*100)/100,s:Math.round(s.s*100)/100,w:s.w,t:NOW()});ALS.job=null;ALS.dirty=true;ALS.n++;
 try{const a=J.all.filter(q=>q&&q.alive);if(a.length)addEvent((a.length>1?a[0].spec.name+' and '+a[1].spec.name+' were':a[0].spec.name+' was')+' out playing a long while in the snow and built a snowman.');
  if(o&&o.alive&&npcHear(o)>0&&Math.random()<.45){let i=Math.floor(Math.random()*ALS.say.length);if(i===ALS.said)i=(i+1)%ALS.say.length;ALS.said=i;npcSay(o,ALS.say[i],3,true);}}catch(e){}saveSoon();}
/* the days go on while nobody is watching: coming back after most of a day, there are snowmen by a few of the houses where children live */
function alsAway(){const m=alvMem(),now=NOW();if(window.__NOAUTO||(SNW.k||0)<.75||!((mem.awayHours||0)>=6)||now-(m.aw||0)<18*36e5)return 0;m.aw=now;   // (only after really having been away a good while: not on opening the game again a few minutes later)
 const K=people().filter(o=>o.alive&&isKid(o)&&!isBaby(o)&&o.spec.home);if(!K.length)return 0;let n=0;const want=clamp(Math.round(K.length/6),1,3);
 for(let i=0;i<9&&n<want&&m.sm.length<ALS.MAX-2;i++){const o=K[Math.floor(Math.random()*K.length)],h=o.spec.home,at=alsSpot(h,h);if(!at)continue;const a=Math.atan2(h.x-at.x,h.z-at.z)+Math.PI;
  m.sm.push({x:Math.round(at.x*100)/100,z:Math.round(at.z*100)/100,r:Math.round((a+Rn(-.6,.6))*100)/100,s:Math.round(Rn(.82,1.08)*100)/100,w:Math.random()<.6?Math.floor(Math.random()*ALS.W.length):-1,t:now-Math.floor(Rn(1,7)*36e5)});n++;
  try{addEvent(o.spec.name+' was out playing a long while in the snow and built a snowman.');}catch(e){}}
 if(n){ALS.dirty=true;saveSoon();}return n;}
/* a home that was put up, or moved, onto the place of a snowman: the snowman is gone */
function alsUnder(s){for(const h of HOMES.values())if(Math.abs(h.pos.x-s.x)<1.7&&Math.abs(h.pos.z-s.z)<1.7)return true;return false;}
/* given up half way: what stands of it sinks back into the snow */
function alsDrop(){const J=ALS.job;if(!J)return;ALS.job=null;ALS.dirty=true;if(J.sm.g>=1){const s=J.sm;alvMem().sm.push({x:s.x,z:s.z,r:s.r,s:s.s,w:-1,g:Math.round(s.g*100)/100,u:1,m:.02,t:NOW()});}}
{const _na=npcArrive;npcArrive=function(o){const l=o&&o.life,J=ALS.job;if(!l||l.act!=='snowman')return _na.apply(this,arguments);if(!J||J.H.indexOf(o)<0){l.act='wander';return _na.apply(this,arguments);}
  // the walk there ran out of time far from the place: that one is not building it (and does not crouch in the snow somewhere else)
  {const p=o.g.position;if(Math.hypot(p.x-J.sm.x,p.z-J.sm.z)>2.6){J.H=J.H.filter(q=>q!==o);l.act='wander';return _na.apply(this,arguments);}}
  if(!J.end){J.end=T+J.dur;J.sm.g=.12;ALS.dirty=true;}l.stage='do';l.until=J.end+.5;l.label='building a snowman';o.target=null;try{evFace(o,J.sm.x,J.sm.z);}catch(e){}vAnim(o,'crouch','idle');};}
{const _nf=npcFinish;npcFinish=function(o){const l=o&&o.life;try{if(l&&l.act==='snowman'){const J=ALS.job;l.act='wander';o.lpose=null;o.lifeAnim=null;if(J&&J.H.indexOf(o)>=0){J.H=J.H.filter(q=>q!==o);if(J.end&&T>=J.end-1.5)alsDone(J,o);else if(!J.H.length)alsDrop();}}}catch(e){softErr('snowman',e);}return _nf.apply(this,arguments);};}
{const _so=solidObstacles;solidObstacles=function(){const fresh=RT>=COL.t,L=_so.apply(this,arguments);if(fresh)try{const M=mem.alv&&mem.alv.sm;if(M)for(const s of M)if(!(s.m>.6))L.push({x:s.x,z:s.z,r:.38*(s.s||1),s:1});const J=ALS.job&&ALS.job.sm;if(J&&J.g>.4)L.push({x:J.x,z:J.z,r:.34*(J.s||1),s:1});}catch(e){}return L;};}
function alsTick(dt){const M=alvMem(),J=ALS.job;if(!ALS.aw&&running&&SNW.first===false&&RT>ALS.t0+4&&people().length){ALS.aw=1;try{alsAway();}catch(e){softErr('snowman',e);}}
 if(J){if(J.end){const k=clamp(1-(J.end-T)/J.dur,0,1),g=.12+2.88*k;if(Math.abs(g-J.sm.g)>.02||k>=1){J.sm.g=g;ALS.dirty=true;}
   for(const o of J.H){const l=o.life;if(!o.alive||!l||l.act!=='snowman'){J.H=J.H.filter(q=>q!==o);continue;}if(l.stage!=='do'||o.held||o.air)continue;try{evFace(o,J.sm.x,J.sm.z);}catch(e){}
    if(k>.92){if(o.lpose!=='cheer'){o.lifeAnim='idle';lpSet(o,'cheer');o.__lpEnd=T+3;}}else if(k>.64)o.lifeAnim=va(o,'work')?'work':'idle';else vAnim(o,'crouch','idle');}
   if(!J.H.length&&ALS.job===J){if(k>=.9)alsDone(J,null);else alsDrop();}}
  else if(RT-J.t0>90||!J.H.some(o=>o.alive&&o.life&&o.life.act==='snowman'))alsDrop();}
 if(RT>=ALS.ck){const e=Math.min(3,RT-(ALS.ckL||RT));ALS.ckL=RT;ALS.ck=RT+1;const set=SNW.first===false,thaw=set&&(SNW.k||0)<.3,now=NOW();
  for(let i=M.sm.length-1;i>=0;i--){const s=M.sm[i];let out=false;
   if(s.u||thaw||s.old){s.m=(s.m||0)+e/45;ALS.dirty=true;if(s.m>=1)out=true;}else if(s.m){s.m-=e/45;ALS.dirty=true;if(s.m<=0)delete s.m;}
   if(!out&&(ALS.ck2||0)<=RT&&(bldAt(s.x,s.z,.1)||alsUnder(s)||now-(s.t||0)>3*864e5))out=true;if(out){M.sm.splice(i,1);ALS.dirty=true;saveSoon();}}
  if((ALS.ck2||0)<=RT)ALS.ck2=RT+10;}
 /* somebody starts a new one */
 if(RT>=ALS.t){ALS.t=RT+20;if(!ALS.job&&running&&!S.dead&&!window.__NOAUTO&&here()&&SNW.first===false&&(SNW.k||0)>.75&&(W.night||0)<.3&&routine().ph!=='night'){
   if(M.sm.length>=ALS.MAX){const o=M.sm.find(s=>!s.old&&NOW()-(s.t||0)>4*36e5);if(o)o.old=1;}
   else for(const o of alsPick())if(alsStart(o)){ALS.t=RT+Rn(150,330);break;}}}
 if(ALS.dirty)alsDraw();}

/* ---------- a falling star, now and then, on a clear night when the sky is in view ---------- */
const ALT={m:null,t:0,a:null,v:new THREE.Vector3(),u:new THREE.Vector3(),r:new THREE.Vector3(),d:new THREE.Vector3(),y:new THREE.Vector3(),zz:new THREE.Vector3(),M:new THREE.Matrix4()};
function altInit(){if(ALT.m)return;const c=document.createElement('canvas');c.width=128;c.height=16;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,128,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.75,'rgba(215,230,255,.5)');g.addColorStop(1,'rgba(255,255,255,1)');x.fillStyle=g;x.fillRect(0,0,128,16);
 const g2=x.createLinearGradient(0,0,0,16);g2.addColorStop(0,'rgba(0,0,0,0)');g2.addColorStop(.5,'rgba(0,0,0,1)');g2.addColorStop(1,'rgba(0,0,0,0)');x.globalCompositeOperation='destination-in';x.fillStyle=g2;x.fillRect(0,0,128,16);
 const t=new THREE.CanvasTexture(c);t.minFilter=t.magFilter=THREE.LinearFilter;t.generateMipmaps=false;
 const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:t,transparent:true,opacity:0,depthWrite:false,fog:false,toneMapped:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));m.frustumCulled=false;m.visible=false;m.renderOrder=2;scene.add(m);ALT.m=m;ALT.t=RT+Rn(20,60);}
function altGo(){const v=ALT.v.set(Rn(-.75,.75),Rn(.3,.92),.5).unproject(camera).sub(camera.position).normalize();if(!(v.y>.14))return false;
 const q=camera.quaternion,r=ALT.r.set(1,0,0).applyQuaternion(q),u=ALT.u.set(0,1,0).applyQuaternion(q),b=Rn(.3,1),d=ALT.d.copy(r).multiplyScalar(Math.cos(b)*(Math.random()<.5?1:-1)).addScaledVector(u,-Math.sin(b)).normalize();
 const zz=ALT.zz.copy(v).multiplyScalar(-1);d.addScaledVector(zz,-d.dot(zz)).normalize();const y=ALT.y.crossVectors(zz,d).normalize();ALT.m.quaternion.setFromRotationMatrix(ALT.M.makeBasis(d,y,zz));
 ALT.a={p:camera.position.clone().addScaledVector(v,620),d:d.clone(),len:Rn(55,85),w:Rn(2.2,3.2),run:Rn(110,170),dur:Rn(.55,.85),k:0};ALT.m.visible=true;ALT.n=(ALT.n||0)+1;return true;}
function altTick(dt){const A=ALT.a,m=ALT.m;
 if(A){A.k+=dt/A.dur;if(A.k>=1){ALT.a=null;m.visible=false;return;}const k=A.k,len=A.len*Math.min(1,k*3+.15);m.position.copy(A.p).addScaledVector(A.d,A.run*k-len*.5);m.scale.set(len,A.w,1);m.material.opacity=Math.sin(Math.PI*Math.min(1,k*1.15))*.95;return;}
 if(RT<ALT.t)return;ALT.t=RT+7;if((W.night||0)<.85||(W.rain||0)>.05||(W.snow||0)>.05||(W.fog||0)>.2||W.storm)return;if(altGo())ALT.t=RT+Rn(50,150);}

function alvTick(dt){if(!ALV.pts){alvInit();albInit();alsInit();altInit();}const d=Math.min(dt||0,.1);alvLight();
 if(RT>=ALV.emT){ALV.emT=RT+2;alvSmokeList();}alvSmoke();
 if(RT>=ALV.brT){ALV.brT=RT+.2;if(alvCold())alvBreath();}
 alvPuffs(d);albTick(d);alsTick(d);altTick(d);}
{const _uw=updWorld;updWorld=function(dt){const r=_uw.apply(this,arguments);try{alvTick(dt);}catch(e){softErr('signs of life',e);}return r;};}

setTimeout(()=>{try{Object.assign(window.__JOB,{ALV,ALB,ALS,ALT,alsAway,alvTick,alvPuff,alvSmokeList,alvCold,alvFree,alvMem,albScare,albNear,alsStart,alsSpot,alsPick,alsCan,alsDraw,altGo});}catch(e){}},0);
