/* ================= one sheet of bones for everybody =================
   Where somebody's bones are is told to the drawing chip on a small picture. Every body had a picture of its own, and each of them was sent anew in every frame, in the middle of the
   drawing: some sixty parcels a frame, with a dozen orders round each and three quarters of it empty. Now there is one sheet with a line for each body. It is sent once, before the
   drawing begins, and only the stretch of lines that changed; and a body that has not moved since the last picture is not worked out again. What is drawn is exactly the same.
   A line belongs to a body for as long as it is in the picture, and is given to somebody else when it has not been needed for a while. ================= */
const BNS={on:false,W:256,N:85,H:0,a:null,t:null,who:[],use:[],lo:1e9,hi:-1,f:1000,sent:0,made:0,same:0};   // (W dots in a line, three for a bone: N bones; H lines; f counts the pictures)
try{if(!window.__noBns&&renderer.capabilities.isWebGL2&&renderer.capabilities.floatVertexTextures&&THREE.ShaderChunk.skinning_pars_vertex)(function(){
 const P=THREE.Skeleton.prototype,W=BNS.W,N=BNS.N,ID=new THREE.Matrix4();let SM=null;
 THREE.ShaderChunk.skinning_pars_vertex=`#ifdef USE_SKINNING
uniform mat4 bindMatrix;
uniform mat4 bindMatrixInverse;
uniform highp sampler2D boneTexture;
uniform int boneTextureSize;
mat4 getBoneMatrix(const in float i){
int bN=int(i+.5),bY=bN/85;ivec2 bP=ivec2((bN-bY*85)*3,boneTextureSize+bY);
vec4 bA=texelFetch(boneTexture,bP,0),bB=texelFetch(boneTexture,bP+ivec2(1,0),0),bC=texelFetch(boneTexture,bP+ivec2(2,0),0);
return mat4(bA.x,bB.x,bC.x,0.,bA.y,bB.y,bC.y,0.,bA.z,bB.z,bC.z,0.,bA.w,bB.w,bC.w,1.);}
#endif
`;
 const sheet=h=>{const a=new Float32Array(W*h*4),t=new THREE.DataTexture(a,W,h,THREE.RGBAFormat,THREE.FloatType);if(BNS.a)a.set(BNS.a);if(BNS.t)BNS.t.dispose();t.needsUpdate=true;
  for(let i=BNS.H;i<h;i++){BNS.who[i]=null;BNS.use[i]=-1;}BNS.a=a;BNS.t=t;BNS.H=h;for(const s of BNS.who)if(s)s.boneTexture=t;};
 const line=s=>{const k=Math.max(1,Math.ceil(s.bones.length/N)),U=BNS.use;let r=-1;
  for(let i=0,n=0;i<BNS.H;i++){if(U[i]<BNS.f-90){if(++n===k){r=i-k+1;break;}}else n=0;}
  if(r<0){r=BNS.H;let h=Math.max(64,r);while(h<r+k)h*=2;sheet(h);}
  for(let i=r;i<r+k;i++){const w=BNS.who[i];if(w&&w!==s)w.__bnR=-1;BNS.who[i]=s;}
  s.__bnR=r;s.__bnK=k;s.__bnV=0;s.boneTexture=BNS.t;s.boneTextureSize=r;return r;};
 P.update=function(){if(renderer.shadowMap!==SM)hook();let r=this.__bnR;if(!(r>=0))r=line(this);const B=this.bones,I=this.boneInverses,n=B.length,k=this.__bnK,f=BNS.f;for(let i=0;i<k;i++)BNS.use[r+i]=f;
  const o=this.__bnO;if(o&&o._bw&&o._bv>0&&this.__bnV===o._bv){BNS.same++;return;}   // (04-world.js, throngHook: the bones stand where they stood)
  const A=BNS.a;let p=r*W*4;
  for(let i=0,q=0;i<n;i++,p+=12){const b=B[i],m=(b?b.matrixWorld:ID).elements,v=I[i].elements,m0=m[0],m4=m[4],m8=m[8],m1=m[1],m5=m[5],m9=m[9],m2=m[2],m6=m[6],mA=m[10],
    v0=v[0],v1=v[1],v2=v[2],v4=v[4],v5=v[5],v6=v[6],v8=v[8],v9=v[9],vA=v[10],vC=v[12],vD=v[13],vE=v[14];
   if(q===N){q=0;p+=W*4-N*12;}q++;
   A[p]=m0*v0+m4*v1+m8*v2;A[p+1]=m0*v4+m4*v5+m8*v6;A[p+2]=m0*v8+m4*v9+m8*vA;A[p+3]=m0*vC+m4*vD+m8*vE+m[12];
   A[p+4]=m1*v0+m5*v1+m9*v2;A[p+5]=m1*v4+m5*v5+m9*v6;A[p+6]=m1*v8+m5*v9+m9*vA;A[p+7]=m1*vC+m5*vD+m9*vE+m[13];
   A[p+8]=m2*v0+m6*v1+mA*v2;A[p+9]=m2*v4+m6*v5+mA*v6;A[p+10]=m2*v8+m6*v9+mA*vA;A[p+11]=m2*vC+m6*vD+mA*vE+m[14];}
  this.__bnV=o?o._bv:0;BNS.made++;if(r<BNS.lo)BNS.lo=r;if(r+k-1>BNS.hi)BNS.hi=r+k-1;};
 P.dispose=function(){const r=this.__bnR;if(r>=0)for(let i=r;i<r+this.__bnK;i++)if(BNS.who[i]===this){BNS.who[i]=null;BNS.use[i]=-1;}this.__bnR=-1;this.boneTexture=null;this.boneTextureSize=0;};
 // lines lo to lo+h-1 of a sheet t, w dots wide, whose numbers are in a
 BNS.lines=(t,a,w,lo,h)=>{const q=renderer.properties.get(t);
  if(!q.__webglTexture||q.__version!==t.version){renderer.initTexture(t);return;}   // the first time, a longer sheet, or after the phone had taken the chip away: all of it
  const gl=renderer.getContext(),st=renderer.state;st.activeTexture(gl.TEXTURE0);st.bindTexture(gl.TEXTURE_2D,q.__webglTexture);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
  gl.texSubImage2D(gl.TEXTURE_2D,0,0,lo,w,h,gl.RGBA,gl.FLOAT,a,lo*w*4);st.unbindTexture();};
 const send=()=>{BNS.f++;cwsSend();if(BNS.hi<BNS.lo)return;const lo=BNS.lo,h=BNS.hi-lo+1;BNS.lo=1e9;BNS.hi=-1;BNS.sent++;BNS.lines(BNS.t,BNS.a,W,lo,h);};
 // three.js asks for the shadows when every body in view has been looked at, and before anything is drawn (it makes itself a new shadow keeper after the phone had taken the chip away)
 const hook=()=>{SM=renderer.shadowMap;const f=SM.render;SM.render=function(){send();return f.apply(this,arguments);};};hook();
 BNS.on=true;
 })();}catch(e){softErr('bones',e);}
