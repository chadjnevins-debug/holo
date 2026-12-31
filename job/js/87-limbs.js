/* ============================================================
   A BODY COSTS LESS TO MOVE.
   Every body has 65 bones. Three things were done for each of them, for everybody close by, thirty times a second, that need not be:
   - a movement carries a line for every bone, and more than half of those lines never change (the fingers, mostly): they were read, mixed and compared anew all the same. They are now read until the bone stands
     where the line says, and then left alone until the movement changes;
   - where each bone is in the world was worked out by the way that suits everything (is it a lamp? a camera? does it want to be worked out at all?). Now the bones stand in one row, and are gone through once;
   - before every picture, and again for the shadows, all the bones were looked through for something to draw. Now only what hangs on them (a hat, a pack, a tool in the hand) is.
   Where every bone ends up is the same as before.
   ============================================================ */
const LMB={on:true,n:0,quick:0,full:0,made:0,g:null,A:[]};
try{(function(){
 const UM=THREE.Object3D.prototype.updateMatrixWorld,EPS=2e-5;
 /* ---- the lines of a movement that change ---- */
 const MV=new WeakMap();
 const moving=c=>{let L=MV.get(c);if(L)return L;L=[];const T=c.tracks;for(let j=0;j<T.length;j++){const t=T[j],v=t.values,n=t.getValueSize(),qt=n===4&&/\.quaternion$/.test(t.name);let ch=typeof v[0]!=='number';
   for(let i=n;i<v.length&&!ch;i+=n){let s=1;if(qt){let d=0;for(let k=0;k<4;k++)d+=v[i+k]*v[k];if(d<0)s=-1;}for(let k=0;k<n;k++)if(Math.abs(v[i+k]*s-v[k])>(qt?EPS:EPS*.1)){ch=true;break;}}
   if(ch)L.push(j);}L=Int16Array.from(L);MV.set(c,L);return L;};
 // (stopped, begun, or begun once more: nothing is taken as known any longer)
 {const P=THREE.AnimationMixer.prototype;for(const k of ['_activateAction','_deactivateAction']){const f=P[k];P[k]=function(){this.__so=0;return f.apply(this,arguments);};}}
 // the one movement that runs, if there is only one (those that have faded out stay in the list, and do nothing there)
 const one=X=>{const A=X._actions;let a=null;for(let i=0,n=X._nActiveActions;i<n;i++)if(A[i].enabled){if(a)return null;a=A[i];}return a;};
 // one step of somebody's animation. Alone and at full strength is how a movement runs nearly all the time; while two of them are blended, or one begins or ends, everything is done the long way
 mxStep=function(X,dt){const a=LMB.on&&!window.__noLimbs?one(X):null;
  if(!a||a._startTime!==null||a._weightInterpolant!==null||a._timeScaleInterpolant!==null||a.blendMode!==THREE.NormalAnimationBlendMode){X.__so=0;X.update(dt);LMB.full++;return;}
  if(X.__sa!==a){X.__sa=a;X.__so=0;}
  if(!(X.__so>1)){X.__ct=NaN;X.__st=0;X.update(dt);LMB.full++;X.__so=one(X)===a&&a._effectiveWeight===1&&a._weightInterpolant===null?(X.__so|0)+1:0;return;}   // twice in full: then both halves of what is mixed hold what never changes
  LMB.quick++;dt*=X.timeScale;const time=X.time+=dt,ai=X._accuIndex^=1,I=a._interpolants,B=a._propertyBindings;dt*=a._updateTimeScale(time);const ct=a._updateTime(dt),w=a._updateWeight(time);
  if(w!==1||one(X)!==a){X.__so=0;if(w>0)for(let j=0;j<I.length;j++){I[j].evaluate(ct);B[j].accumulate(ai,w);}const Q=X._bindings,n=X._nActiveBindings;for(let i=0;i<n;i++)Q[i].apply(ai);return;}   // it has just come to its end
  if(ct===X.__ct){if(++X.__st>2)return;}else{X.__ct=ct;X.__st=0;}   // held at its last moment, somebody asleep say: it stands there already
  const L=moving(a._clip);for(let i=0;i<L.length;i++){const j=L[i],P=B[j],b=P.buffer;I[j].evaluate(ct);
   if(P.valueSize===4&&P.binding.propertyName==='quaternion'&&P.binding.targetObject){const o=ai*4+4,x=b[0],y=b[1],z=b[2],v=b[3];b[o]=x;b[o+1]=y;b[o+2]=z;b[o+3]=v;
    if(b[4]!==b[8]||b[5]!==b[9]||b[6]!==b[10]||b[7]!==b[11]){const q=P.binding.targetObject.quaternion;q._x=x;q._y=y;q._z=z;q._w=v;}}   // (straight into the bone; nobody asks a bone for its three angles)
   else{P.accumulate(ai,1);P.apply(ai);}}};
 /* ---- the bones in one row, parents first ---- */
 const plain=n=>n.updateMatrixWorld===UM&&n.matrixAutoUpdate&&!n.isMesh&&!n.isSprite&&!n.isLine&&!n.isPoints&&!n.isLight&&!n.isCamera&&!n.isLOD;
 limbsMake=function(m){const B=[],U=[],top=[],on=[];LMB.made++;
  const walk=(n,u)=>{if(!plain(n)){U.push(n);return;}B.push({p:n.position,q:n.quaternion,s:n.scale,m:n.matrix.elements,w:n.matrixWorld.elements,u:u.matrixWorld.elements});const c=n.children;for(let i=0;i<c.length;i++)walk(c[i],n);};
  const c=m.children;for(let i=0;i<c.length;i++)walk(c[i],m);
  const look=(n,inBone)=>{for(const k of n.children){if(k.isBone){if(!inBone)top.push(k);look(k,true);}else if(inBone)on.push(k);else look(k,false);}};look(m,false);
  m.__lm={B,U,top,on};for(let i=0;i<c.length;i++)c[i].updateMatrixWorld(true);};
 limbsRun=function(R){const B=R.B,U=R.U;for(let i=0;i<B.length;i++){const r=B[i],p=r.p,q=r.q,s=r.s,m=r.m,w=r.w,u=r.u;
   const x=q._x,y=q._y,z=q._z,W=q._w,x2=x+x,y2=y+y,z2=z+z,xx=x*x2,xy=x*y2,xz=x*z2,yy=y*y2,yz=y*z2,zz=z*z2,wx=W*x2,wy=W*y2,wz=W*z2,sx=s.x,sy=s.y,sz=s.z;
   const a0=(1-(yy+zz))*sx,a1=(xy+wz)*sx,a2=(xz-wy)*sx,a4=(xy-wz)*sy,a5=(1-(xx+zz))*sy,a6=(yz+wx)*sy,a8=(xz+wy)*sz,a9=(yz-wx)*sz,a10=(1-(xx+yy))*sz,a12=p.x,a13=p.y,a14=p.z;
   m[0]=a0;m[1]=a1;m[2]=a2;m[4]=a4;m[5]=a5;m[6]=a6;m[8]=a8;m[9]=a9;m[10]=a10;m[12]=a12;m[13]=a13;m[14]=a14;
   const u0=u[0],u1=u[1],u2=u[2],u4=u[4],u5=u[5],u6=u[6],u8=u[8],u9=u[9],u10=u[10];
   w[0]=u0*a0+u4*a1+u8*a2;w[1]=u1*a0+u5*a1+u9*a2;w[2]=u2*a0+u6*a1+u10*a2;
   w[4]=u0*a4+u4*a5+u8*a6;w[5]=u1*a4+u5*a5+u9*a6;w[6]=u2*a4+u6*a5+u10*a6;
   w[8]=u0*a8+u4*a9+u8*a10;w[9]=u1*a8+u5*a9+u9*a10;w[10]=u2*a8+u6*a9+u10*a10;
   w[12]=u0*a12+u4*a13+u8*a14+u[12];w[13]=u1*a12+u5*a13+u9*a14+u[13];w[14]=u2*a12+u6*a13+u10*a14+u[14];}
  for(let i=0;i<U.length;i++)U[i].updateMatrixWorld(true);};
 // something is put on a body, or taken off it: its row is written down anew (04-world.js, throngHook, asks)
 {const P=THREE.Object3D.prototype,say=n=>{for(let p=n;p;p=p.parent)if(p.__cv===0)p.__cv=1;};for(const k of ['add','remove','clear']){const f=P[k];if(typeof f==='function')P[k]=function(){const r=f.apply(this,arguments);say(this);return r;};}}
 /* ---- what hangs on the bones is drawn from a shelf of its own, and the bones are not looked through ---- */
 const A=LMB.A,g=LMB.g=new THREE.Object3D(),none=function(){};g.name='onBodies';g.userData.__trChk=1;g.userData.noGrass=1;g.userData.keep=1;g.updateMatrixWorld=none;g.raycast=none;g.matrixAutoUpdate=false;scene.add(g);
 g.children=A;                                  // (they stay where they hang; this is only the list the drawing goes by, and it is empty between two pictures)
 {const f=scene.onBeforeRender,h=scene.onAfterRender;
  scene.onBeforeRender=function(r,s,cam){f.apply(this,arguments);A.length=0;if(!LMB.on||window.__noLimbs||!cam||!cam.isCamera)return;const L=THRONG.list,H=STL.H;let n=0;
   for(let i=0;i<L.length;i++){const o=L[i],m=o.model;if(!m||!m.visible||!o.g.visible||o.g.parent!==scene||m.parent!==o.g)continue;const R=m.__lm;if(!R||m.__cv!==0)continue;n++;
    const t=R.top;let up=t.length>0;for(let k=0;k<t.length;k++)for(let p=t[k];p&&p!==m;p=p.parent)if(!p.visible)up=false;if(!up)continue;for(let k=0;k<t.length;k++){t[k].visible=false;H.push(t[k]);}const q=R.on;for(let k=0;k<q.length;k++)A.push(q[k]);}
   LMB.n=n;};
  scene.onAfterRender=function(){A.length=0;return h.apply(this,arguments);};}
 })();}catch(e){LMB.on=false;softErr('limbs',e);}
function mxStep(X,dt){X.update(dt);}
function limbsMake(m){m.__lm=null;}
function limbsRun(R){}
