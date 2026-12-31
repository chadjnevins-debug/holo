
/* =====================================================================
   THE LAND BEYOND THE VILLAGE
   Round the village lies soft hill country with woods (its shape and colours are made in 01-core.js). Toward the sunset the land falls away to a real sea with a
   beach, a lighthouse and a few sails. Whatever stands on the horizon (blue ranges, hills, an old town) belongs to the sky: it travels with the eye, is drawn first
   and never touches the depth of the picture, so the camera can never come near it, go into it or be pushed by it. All of it together is a handful of draw calls.
   ===================================================================== */
const LND={v:new THREE.Vector3(),sun:new THREE.Vector3(0,1,0),t:0,n:0,season:null,boats:[],lights:null};
LND.u={uSunL:{value:LND.sun},uSunC:{value:new THREE.Color()},uAmb:{value:new THREE.Color()},uFogC:SU.uFogC,uLs:{value:LT.s},uSunDir:SU.uSunDir,uGray:{value:0},uSnowK:SNW.uC,uSpace:SU.uSpace,uTint:{value:new THREE.Color(1,1,1)},uLin:{value:0},uFlash:SU.uFlash,
 uTime:SU.uTime,uTop:SU.uTop,uHorizon:SU.uHorizon,uSunColor:SU.uSunColor,uMoonDir:SU.uMoonDir,uNight:SU.uNight,uDay:{value:1},uDen:{value:.0022},uEdge:EDGE.u};
SU.uLs.value=LT.s;
const LND_HAZE=`uniform vec3 uFogC,uSunDir;uniform vec4 uLs;uniform float uLin,uFlash;
vec3 hazeC(vec3 d){float w=max(dot(d,uSunDir),0.);w*=w;return mix(uFogC,uLs.rgb,uLs.a*w*w)+vec3(.8,.85,1.)*uFlash;}
vec3 scr(vec3 c){return uLin>.5?pow(max(c,vec3(0.)),vec3(2.2)):c;}`;   // scr: my colours are the ones seen on the screen; a desktop still puts its own gamma pass over the picture

/* ---------- on the horizon ---------- */
const FAR={g:null,m:null,mill:null};
{const P=[],N=[],C=[],H=[],X=[];const col=h=>{const c=new THREE.Color(h);return [c.r,c.g,c.b];},mixA=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
 const dA=a=>Math.abs(wrapA(a-COAST.a)),rn=(x,y)=>1-Math.abs(2*vn(x,y)-1);
 /* a belt of hills as a real little landscape: rows from the back to the front, so the nearer ones are drawn over the farther ones */
 const belt=(seg,rows,hf,cf)=>{const base=P.length/3,rc=rows.length;for(let i=0;i<=seg;i++){const a=i/seg*TAU;for(let j=0;j<rc;j++){const r=rows[j],x=Math.sin(a)*r,z=Math.cos(a)*r,y=hf(a,r,j/(rc-1)),e=3,ax=Math.sin(a),az=Math.cos(a);
    const dr=(hf(a,r+e,j/(rc-1)-e/(rows[0]-rows[rc-1]))-y)/e,dt=(hf(a+e/r,r,j/(rc-1))-y)/e;const nx=-dr*ax-dt*az,nz=-dr*az+dt*ax,l=Math.hypot(nx,1,nz);
    P.push(x,y,z);N.push(nx/l,1/l,nz/l);const c=cf(a,r,y,1/l);C.push(c[0],c[1],c[2]);H.push(c[3],c[4]);}}
  for(let j=0;j<rc-1;j++)for(let i=0;i<seg;i++){const p=base+i*rc+j,q=base+(i+1)*rc+j;X.push(p,q,p+1,q,q+1,p+1);}};
 const back=a=>smooth(1.15,1.75,dA(a)+(vn(a*2.1+20,3)-.5)*.35);
 // the far blue range, with snow on its heads
 const rock=col('#6f7f95'),rock2=col('#8593a6'),white=col('#f4f7ff');
 const fH=(a,r,t)=>{const x=Math.sin(a)*r,z=Math.cos(a)*r,p=Math.pow(Math.sin(Math.PI*clamp(t*.9+.1,0,1)),.8);const e=back(a)*(.5+.5*vn(a*2.3+3,9));return -6+e*p*(16+128*Math.pow(rn(x*.0085+4,z*.0085)*.62+rn(x*.021,z*.021+5)*.26+vn(x*.06,z*.06)*.12,1.5));};
 belt(MOBILE?210:260,[585,566,549,534,520,506,492,476,458],fH,(a,r,y,ny)=>{const k=vn(Math.sin(a)*90,Math.cos(a)*90+r*.03),c=mixA(mixA(rock,rock2,k),white,smooth(62+k*16,84+k*16,y)*smooth(.35,.62,ny));return [...c,lerp(.66,.3,clamp(y/90,0,1)),smooth(12,30,y)];});
 // green hills before it, running out into the sea as two long capes
 const g1=col('#5d8a4e'),g2=col('#7fa25a'),g3=col('#3f6b45'),sea=a=>smooth(.62,1.02,dA(a)+(vn(a*3+7,1)-.5)*.2);
 const mH=(a,r,t)=>{const x=Math.sin(a)*r,z=Math.cos(a)*r;return -7+sea(a)*Math.pow(Math.sin(Math.PI*clamp(t*.86+.14,0,1)),.7)*(13+27*vn(x*.013+2,z*.013)+10*vn(x*.036,z*.036+3))*(1+.5*smooth(1.25,1.8,dA(a)));};
 belt(MOBILE?170:210,[446,430,414,398,382,366],mH,(a,r,y,ny)=>{const x=Math.sin(a)*r,z=Math.cos(a)*r,k=vn(x*.03,z*.03);return [...mixA(mixA(g1,g2,k),g3,smooth(.55,.7,vn(x*.05+9,z*.05))),lerp(.5,.26,clamp(y/40,0,1)),.9];});
 /* small solid things standing on those hills */
 const box=(cx,cy,cz,yaw,w,h,d,c,hz,top)=>{const b=P.length/3,s=Math.sin(yaw),k=Math.cos(yaw),V=[[-1,0,-1],[1,0,-1],[1,0,1],[-1,0,1],[-1,1,-1],[1,1,-1],[1,1,1],[-1,1,1]];const F=[[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0],[4,7,6,5]];
  for(const f of F){const q=f.map(i=>{const v=V[i],t=v[1]&&top!=null?top:1,lx=v[0]*w/2*t,lz=v[2]*d/2*t;return [cx+lx*k+lz*s,cy+v[1]*h,cz-lx*s+lz*k];}),A=q[0],B=q[1],D=q[3];const u=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],w2=[D[0]-A[0],D[1]-A[1],D[2]-A[2]];let n=[u[1]*w2[2]-u[2]*w2[1],u[2]*w2[0]-u[0]*w2[2],u[0]*w2[1]-u[1]*w2[0]];const l=Math.hypot(...n)||1;
   const o=P.length/3;for(const p of q){P.push(...p);const ny=n[1]/l+.75,nl=Math.hypot(n[0]/l,ny,n[2]/l);N.push(n[0]/l/nl,ny/nl,n[2]/l/nl);C.push(...c);H.push(hz,.6);}X.push(o,o+1,o+2,o,o+2,o+3);}};
 const at=(a,r)=>[Math.sin(a)*r,mH(a,r,(446-r)/80),Math.cos(a)*r],LP=[];LND.farH=mH;
 // the old town on its hill, a day's ride off: what the letters and travellers speak of
 {const a0=COAST.a+Math.PI*.62,wall=col('#d9cfbb'),wall2=col('#c7b9a2'),roof=col('#9a5146'),slate=col('#5a6b86');LND.townA=a0;const h0=at(a0,392)[1]+3;
  const it=[];let sd=5;const rs=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;};
  for(let i=0;i<26;i++)it.push({a:a0+(rs()-.5)*.17,r:404-rs()*34,k:0,w:3.2+rs()*2.6,h:2.6+rs()*2.4});
  it.push({a:a0+.004,r:400,k:1,w:9,h:13},{a:a0-.018,r:398,k:2,w:4.6,h:20},{a:a0+.024,r:399,k:2,w:4,h:16},{a:a0+.006,r:396,k:2,w:3.4,h:25});it.sort((p,q)=>q.r-p.r);
  for(const o of it){const [x,y,z]=at(o.a,o.r),yy=(o.k?h0:Math.max(y,h0-Math.abs(o.a-a0)*70))-1.5,yaw=o.a+(o.k?0:(rs()-.5)*.8);box(x,yy-6,z,yaw,o.w,o.h+6,o.w,o.k?wall:wall2,.24);box(x,yy+o.h,z,yaw,o.w*1.16,o.k===2?o.w*1.7:o.k?2:o.w*.62,o.w*1.16,o.k===2?slate:o.k?wall:roof,.24,o.k===1?1:.04);
   for(let i=0;i<(o.k?4:2);i++)if(rs()<.8)LP.push([x*.985+(rs()-.5)*o.w*.6,yy+(.25+rs()*.6)*o.h,z*.985+(rs()-.5)*o.w*.6,.6+rs()*.8]);}
  // two villages farther along
  for(const [da,n] of [[2.35,9],[-2.05,11]])for(let i=0;i<n;i++){const a=COAST.a+da+(rs()-.5)*.12,r=400-rs()*24,[x,y,z]=at(a,r),w=2.4+rs()*1.8;box(x,y-3,z,a+rs(),w,w*.8+3,w,wall2,.4);box(x,y+w*.8,z,a+rs(),w*1.2,w*.7,w*1.2,roof,.4,.04);LP.push([x*.985,y+w*.5,z*.985,.5+rs()*.6]);}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('aH',new THREE.Float32BufferAttribute(H,2));g.setIndex(X);
 FAR.m=new THREE.ShaderMaterial({uniforms:LND.u,fog:false,depthTest:false,depthWrite:false,vertexColors:true,
  vertexShader:LND_HAZE+`uniform vec3 uSunL,uSunC,uAmb,uTint;uniform float uGray,uSnowK,uSpace;attribute vec2 aH;varying vec3 vC;
void main(){vec4 w=modelMatrix*vec4(position,1.);vec3 d=normalize(w.xyz-cameraPosition);vec3 L=uAmb*(.72+.28*normal.y)+uSunC*max(dot(normal,uSunL),0.);
 vec3 c=mix(color*mix(vec3(1.),uTint,aH.y),vec3(.9,.94,1.),uSnowK*aH.y*smoothstep(.35,.7,normal.y)*.85)*L;
 float k=1.-(1.-aH.x)*smoothstep(-.02,.002,d.y);k=1.-(1.-k)*(1.-uGray*.9);k=mix(k,1.,min(1.,uSpace*3.));
 vC=mix(scr(c),hazeC(d),k);gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:'varying vec3 vC;void main(){gl_FragColor=vec4(vC,1.);}'});
 const mesh=new THREE.Mesh(g,FAR.m);mesh.frustumCulled=false;mesh.renderOrder=-990;mesh.matrixAutoUpdate=false;scene.add(mesh);FAR.g=mesh;
 // windows that light up out there after dark
 const lg=new THREE.BufferGeometry(),lp=new Float32Array(LP.length*3),ls=new Float32Array(LP.length);LP.forEach((p,i)=>{lp[i*3]=p[0];lp[i*3+1]=p[1];lp[i*3+2]=p[2];ls[i]=p[3];});lg.setAttribute('position',new THREE.BufferAttribute(lp,3));lg.setAttribute('aS',new THREE.BufferAttribute(ls,1));
 const lm=new THREE.ShaderMaterial({uniforms:{uOn:{value:0},uTime:SU.uTime,uPx:{value:2}},transparent:true,depthTest:false,depthWrite:false,fog:false,blending:THREE.AdditiveBlending,
  vertexShader:'uniform float uTime,uPx;attribute float aS;varying float vA;void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=uPx*(1.+aS*.8);vA=aS*(.82+.18*sin(uTime*(1.3+aS)+position.x*7.));}',
  fragmentShader:'uniform float uOn;varying float vA;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.74,.38)*smoothstep(.5,.05,r)*vA*uOn,1.);}'});
 const pts=new THREE.Points(lg,lm);pts.frustumCulled=false;pts.renderOrder=-989;pts.matrixAutoUpdate=false;pts.visible=false;scene.add(pts);LND.lights=pts;}

/* ---------- the sea ---------- */
{const rows=[];for(let r=Math.max(8,WR-6);r<WR+230;r+=r<WR+110?6:14)rows.push(r);rows.push(WR+270,WR+340,WR+450,760,1300,3600);const seg=84,span=2.05,rc=rows.length,P=[],D=[],X=[];
 for(let i=0;i<=seg;i++){const a=COAST.a-span+i/seg*span*2;for(const r of rows){const x=Math.sin(a)*r,z=Math.cos(a)*r;P.push(x,0,z);D.push(clamp(COAST.y-heightAt(x,z),-6,8));}}
 for(let i=0;i<seg;i++)for(let j=0;j<rc-1;j++){const p=i*rc+j,q=p+rc;if(Math.max(D[p],D[q],D[p+1],D[q+1])<-2.4)continue;X.push(p,p+1,q,q,p+1,q+1);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('aD',new THREE.Float32BufferAttribute(D,1));g.setIndex(X);
 const m=new THREE.ShaderMaterial({uniforms:LND.u,fog:false,side:THREE.DoubleSide,
  vertexShader:`uniform vec4 uEdge;attribute float aD;varying vec3 vW;varying float vD,vE;void main(){vec3 p=position;vE=length(p.xz);if(uEdge.z>0.){float q=min(vE,uEdge.w*.98);p.y-=uEdge.z*(uEdge.w-sqrt(uEdge.w*uEdge.w-q*q));}
 vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vD=aD;gl_Position=projectionMatrix*viewMatrix*w;if(gl_Position.w>700.)gl_Position.z=min(gl_Position.z,gl_Position.w*.99999);}`,
  fragmentShader:LND_HAZE+`uniform vec3 uTop,uHorizon,uSunColor,uMoonDir,uAmb,uSunC;uniform float uTime,uNight,uGray,uDen,uDay;uniform vec4 uEdge;varying vec3 vW;varying float vD,vE;
void main(){if(uEdge.z>.02&&vE>mix(uEdge.y,uEdge.x*.8,uEdge.z))discard;
 vec3 V=vW-cameraPosition;float dist=length(V);V/=dist;vec2 p=vW.xz;float near=1./(1.+dist*.011);
 vec2 q=p+2.6*vec2(sin(p.y*.11+uTime*.23),sin(p.x*.093-uTime*.19));
 float a=dot(q,vec2(.42,.23))+uTime*.95,b=dot(q,vec2(-.27,.51))+uTime*1.15,c=dot(q,vec2(1.13,-.71))+uTime*1.9,e=dot(q,vec2(.66,1.02))-uTime*1.6;
 float am=.09+.3*near;vec2 g=vec2(.42,.23)*cos(a)*sin(b*.43+1.3)+vec2(-.27,.51)*cos(b)*sin(a*.57)+(vec2(1.13,-.71)*cos(c)*sin(e*.31)+vec2(.66,1.02)*cos(e)*sin(c*.37))*.34*near;
 vec3 N=normalize(vec3(-g.x*am,1.,-g.y*am));
 float F=pow(1.-max(dot(-V,N),0.),4.);F=.05+.8*F;vec3 R=reflect(V,N);R.y=abs(R.y);
 vec3 skyc=mix(uHorizon,uTop,pow(smoothstep(0.,.65,R.y),.55));
 float sh=smoothstep(5.5,.2,vD);vec3 L=uAmb*1.05+uSunC*.62;vec3 body=scr(mix(vec3(.045,.29,.42),vec3(.2,.62,.62),sh)*L);
 vec3 col=mix(body,skyc,F);
 vec3 S=uNight>.5?uMoonDir:uSunDir;vec3 Hf=normalize(S-V);float s=max(dot(N,Hf),0.);float az=max(dot(normalize(vec3(V.x,0.,V.z)),normalize(vec3(S.x,0.,S.z))),0.);
 float gl=pow(s,240.)*1.5+pow(s,46.)*.2;vec3 sc=uNight>.5?vec3(.62,.74,1.)*.6:uSunColor;
 float tw=.5+.5*sin(p.x*1.9+uTime*2.3)*sin(p.y*2.3-uTime*1.9);gl+=pow(az,420.)*smoothstep(.0,-.09,V.y)*smoothstep(-.5,-.06,V.y)*tw*.4*(1.-uDay*.7);
 col+=sc*gl*(1.-uGray*.9);
 float w=.5+.5*sin(uTime*.55+dot(p,vec2(.05,.07)));float fo=smoothstep(1.1+w*.9,.1,vD+.3*sin(a*2.7)*sin(b*2.1))*(.55+.45*sin(c*1.3+vD*5.-uTime*1.4));fo=max(fo,smoothstep(.35,.0,vD)*.8);
 col=mix(col,scr(vec3(.96,.98,1.)*min(vec3(1.),L*1.05)),clamp(fo,0.,1.)*.82);
 float h=1.-exp(-pow(dist*(uDen+uGray*.006),1.5));vec3 hz=hazeC(V);hz*=mix(vec3(1.),vec3(.6,.79,.92),(1.-uGray)*.8*(1.-.45*uNight));   // on a clear day the sea ends in a line against the sky
 col=mix(col,hz,min(h,.94)*(1.-uEdge.z));gl_FragColor=vec4(col,1.);}`});
 const mesh=new THREE.Mesh(g,m);mesh.position.y=COAST.y;mesh.frustumCulled=false;mesh.renderOrder=1;mesh.updateMatrix();mesh.matrixAutoUpdate=false;mesh.userData.noGrass=1;scene.add(mesh);LND.sea=mesh;}

/* ---------- trees never stand between you and what you look at ----------
   A tree past the village edge that comes between the camera and the middle of the view lets you see through. Where the screen is drawn with several samples to a dot (every phone),
   the tree simply thins out evenly; the old fine sieve of single dots glittered whenever the camera or the leaves moved, and is kept only where there is nothing better, in a narrow rim. */
const CLR={u:{value:new THREE.Vector4(10,RCORE,1,0)},a2c:false};
try{const gl=renderer.getContext();CLR.a2c=!composer&&gl.getParameter(gl.SAMPLES)>=4;}catch(e){CLR.a2c=false;}CLR.u.value.w=CLR.a2c?1:0;
function clearMat(m){if(!m||m._clr)return m;m._clr=1;const ob=m.hasOwnProperty('onBeforeCompile')?m.onBeforeCompile:null,pk=m.hasOwnProperty('customProgramCacheKey')?m.customProgramCacheKey():(ob?ob.toString():'');
 m.onBeforeCompile=function(sh,r){if(ob)ob.call(this,sh,r);sh.uniforms.uClr=CLR.u;sh.uniforms.uEdge=EDGE.u;   // (seen from space the land bends down round the globe: the woods at its rim bend with it, they used to hang in the air)
  sh.vertexShader='uniform vec4 uClr,uEdge;varying vec4 vClr;\n'+sh.vertexShader.replace('#include <project_vertex>',`if(uEdge.z>0.){float q=min(length((modelMatrix*vec4(transformed,1.)).xz),uEdge.w*.98);transformed.y-=uEdge.z*(uEdge.w-sqrt(uEdge.w*uEdge.w-q*q));}
#include <project_vertex>
 {vec4 cw=vec4(transformed,1.);
#ifdef USE_INSTANCING
  cw=instanceMatrix*cw;
#endif
  cw=modelMatrix*cw;vClr=vec4((viewMatrix*cw).xyz,step(uClr.y,length(cw.xz)));}`);
  sh.fragmentShader='uniform vec4 uClr;varying vec4 vClr;\n'+sh.fragmentShader.replace('void main() {',`void main() {
 float clrK=1.;
 if(vClr.w>.5){float z=-vClr.z,q=length(vClr.xy)/max(z,.01);float k=max(smoothstep(uClr.x*.6,uClr.x*.96,z),smoothstep(.26,.62,q));k=min(k,smoothstep(2.5,8.,z));
  if(k<.995){if(uClr.w>.5){if(k<.07)discard;clrK=k;}else{k=smoothstep(.36,.64,k);if(k<.995&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>k)discard;}}}`).replace('#include <dithering_fragment>','#include <dithering_fragment>\n gl_FragColor.a*=clrK;');};
 if(CLR.a2c)m.alphaToCoverage=true;
 m.customProgramCacheKey=()=>pk+'|clr3';m.needsUpdate=true;return m;}

/* ---------- the far woods: two shapes of tree, drawn in two goes ---------- */
{const tri=(P,C,a,b,c,ca,cb,cc)=>{P.push(...a,...b,...c);C.push(...ca,...cb,...cc);};const mk=f=>{const P=[],C=[];f(P,C);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));return g;};
 const pine=mk((P,C)=>{for(const [y0,y1,r] of [[.1,.62,.27],[.38,1,.19]])for(let i=0;i<6;i++){const a=i/6*TAU,b=(i+1)/6*TAU,d=.5+y0*.3;tri(P,C,[Math.sin(a)*r,y0,Math.cos(a)*r],[Math.sin(b)*r,y0,Math.cos(b)*r],[0,y1,0],[d,d,d],[d,d,d],[1.1,1.1,1.1]);}});
 pine.computeVertexNormals();{const n=pine.attributes.normal,p=pine.attributes.position;for(let i=0;i<n.count;i++){const x=p.getX(i),z=p.getZ(i),l=Math.hypot(x,z);if(l>.01){const v=new THREE.Vector3(x/l,.45,z/l).normalize();n.setXYZ(i,v.x,v.y,v.z);}}}
 const crown=(B,rich)=>{const g=mk((P,C)=>{for(const [x,y,z,r,q,d] of B){const s=new THREE.IcosahedronGeometry(1,rich?d:0),p=s.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),k=.86+.28*vn(X*2.3+x*9+5,Y*2.3+Z*1.7+9),yy=y+Y*q*k,c=.36+.74*smooth(.2,.98,yy)*(.86+.28*vn(X*3+7,Z*3+Y));P.push(x+X*r*k,yy,z+Z*r*k);C.push(c,c,c);}}
   for(let i=0;i<4;i++){const a=i/4*TAU,b=(i+1)/4*TAU,r=.042;tri(P,C,[Math.sin(a)*r,0,Math.cos(a)*r],[Math.sin(b)*r,0,Math.cos(b)*r],[0,.5,0],[.3,.22,.16],[.3,.22,.16],[.3,.22,.16]);}});
  const p=g.attributes.position,n=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i)-.5,z=p.getZ(i),l=Math.hypot(x,y,z)||1;n[i*3]=x/l;n[i*3+1]=y/l;n[i*3+2]=z/l;}g.setAttribute('normal',new THREE.BufferAttribute(n,3));return g;};
 const leaf=crown([[0,.63,0,.31,.35,1],[.21,.47,.07,.21,.21,0],[-.16,.5,-.14,.2,.21,0]]),leafN=crown([[0,.66,0,.27,.31,1],[.2,.5,.08,.2,.2,0],[-.17,.52,-.12,.2,.21,0],[-.03,.45,.2,.18,.17,0]],true);
 let sd=77;const rs=()=>{sd=(sd*16807)%2147483647;return (sd-1)/2147483646;};const A=[],B=[],BN=[],lite=GFX==='smooth'?.6:1,want=Math.round(980*lite),r1=EDGE.r1-60;
 for(let t=0;t<30000&&A.length+B.length+BN.length<want;t++){const a=rs()*TAU,r=Math.sqrt(lerp((WR+31)*(WR+31),r1*r1,Math.pow(rs(),1.35))),x=Math.sin(a)*r,z=Math.cos(a)*r,w=woodsK(x,z);if(rs()>w+.012)continue;const y=heightAt(x,z);if(y<COAST.y+2.6)continue;
  if(MTNS.some(m=>Math.hypot(x-m.x,z-m.z)<m.R*.45))continue;const pin=vn(x*.02+70,z*.02)+(y-COAST.y>38?.12:0)>.5;(pin?A:r<WR+88?BN:B).push([x,y-.25,z,(pin?8.5:7)*(.7+rs()*.65),rs()*TAU,rs()]);}
 const mat=new THREE.MeshLambertMaterial({vertexColors:true,name:'Leaves_far'});frostMat(mat);clearMat(mat);LND.wood=mat;
 const put=(g,L,wide)=>{const out=[];for(let k=0;k<4;k++){const S=L.filter(q=>(Math.floor((Math.atan2(q[0],q[2])-COAST.a+TAU*2)/TAU*4)%4)===k);if(!S.length)continue;   // four quarters: what is behind you is not drawn (frustumCulled=true must be said: sets of copies are always drawn otherwise)
   const g2=new THREE.BufferGeometry();for(const n in g.attributes)g2.setAttribute(n,g.attributes[n]);const im=new THREE.InstancedMesh(g2,mat,S.length),bx=new THREE.Box3();S.forEach((q,i)=>{dummy.position.set(q[0],q[1],q[2]);dummy.rotation.set(0,q[4],0);dummy.scale.set(q[3]*wide,q[3],q[3]*wide);dummy.updateMatrix();im.setMatrixAt(i,dummy.matrix);im.setColorAt(i,new THREE.Color(1,1,1));bx.expandByPoint(dummy.position);});
   g2.boundingSphere=bx.getBoundingSphere(new THREE.Sphere());g2.boundingSphere.radius+=14;im.frustumCulled=true;im.matrixAutoUpdate=false;im.userData.noGrass=1;im._L=S;scene.add(im);out.push(im);}return out;};
 LND.pines=put(pine,A,1);LND.leaves=put(leaf,B,1.12);LND.leavesN=put(leafN,BN,1.12);
 /* the groves of the largest land (01-core.js): the same two trees, with a trunk one can see from near by. Each grove is a drawing of its own, so only the groves in view are drawn,
    and every tree in them is solid: nobody walks through one and nothing is built on one */
 LND.grove=[];if(LBIG)try{grovesInit();
  const pineG=mk((P,C)=>{for(const [y0,y1,r] of [[.13,.62,.27],[.38,1,.19]])for(let i=0;i<6;i++){const a=i/6*TAU,b=(i+1)/6*TAU,d=.5+y0*.3;tri(P,C,[Math.sin(a)*r,y0,Math.cos(a)*r],[Math.sin(b)*r,y0,Math.cos(b)*r],[0,y1,0],[d,d,d],[d,d,d],[1.1,1.1,1.1]);}});
  pineG.computeVertexNormals();{const n=pineG.attributes.normal,p=pineG.attributes.position;for(let i=0;i<n.count;i++){const x=p.getX(i),z=p.getZ(i),l=Math.hypot(x,z);if(l>.01){const v=new THREE.Vector3(x/l,.45,z/l).normalize();n.setXYZ(i,v.x,v.y,v.z);}}}
  const leafG=crown([[0,.66,0,.27,.31,1],[.2,.5,.08,.2,.2,0],[-.17,.52,-.12,.2,.21,0],[-.03,.45,.2,.18,.17,0]],true);for(const n of ['position','color','normal']){const a=leafG.attributes[n];leafG.setAttribute(n,new THREE.BufferAttribute(a.array.slice(0,(a.count-12)*3),3));}
  // the trunks are a wood of their own: the leaves' colour follows the season and the frost, a trunk stays brown
  const trunkG=mk((P,C)=>{const c=[1,1,1],r0=.036,r1=.017;for(let i=0;i<5;i++){const a=i/5*TAU,b=(i+1)/5*TAU,A0=[Math.sin(a)*r0,-.04,Math.cos(a)*r0],B0=[Math.sin(b)*r0,-.04,Math.cos(b)*r0],A1=[Math.sin(a)*r1,.5,Math.cos(a)*r1],B1=[Math.sin(b)*r1,.5,Math.cos(b)*r1];tri(P,C,A0,B0,B1,c,c,c);tri(P,C,A0,B1,A1,c,c,c);}});trunkG.computeVertexNormals();
  const trunkM=clearMat(new THREE.MeshLambertMaterial({vertexColors:true,name:'GroveTrunk'})),TR=[];
  for(const g of GROVES){const S=g.T.map(t=>{const pin=g.pine?t[3]<.82:t[3]<.1;return [t[0],heightAt(t[0],t[1])-.1,t[1],(pin?7.4:6.1)*(.7+t[2]*.55),t[4]*TAU,t[3],pin];});
   for(const pin of [true,false]){const L=S.filter(q=>q[6]===pin);if(!L.length)continue;const G=pin?pineG:leafG,w=pin?1:1.12,g2=new THREE.BufferGeometry();for(const n in G.attributes)g2.setAttribute(n,G.attributes[n]);
    const im=new THREE.InstancedMesh(g2,mat,L.length),bx=new THREE.Box3();L.forEach((q,i)=>{dummy.position.set(q[0],q[1],q[2]);dummy.rotation.set(0,q[4],0);dummy.scale.set(q[3]*w,q[3],q[3]*w);dummy.updateMatrix();im.setMatrixAt(i,dummy.matrix);im.setColorAt(i,new THREE.Color(1,1,1));bx.expandByPoint(dummy.position);});
    g2.boundingSphere=bx.getBoundingSphere(new THREE.Sphere());g2.boundingSphere.radius+=11;im.frustumCulled=true;im.matrixAutoUpdate=false;im.userData.noGrass=1;im.castShadow=true;im._L=L;scene.add(im);LND.grove.push(im);(pin?LND.pines:LND.leavesN).push(im);}
   for(const q of S){SCENCOL.push({x:q[0],z:q[2],r:.42,s:1,h:q[3],tree:1});TR.push(q);}}
  if(TR.length){const im=new THREE.InstancedMesh(trunkG,trunkM,TR.length),c=new THREE.Color();TR.forEach((q,i)=>{dummy.position.set(q[0],q[1],q[2]);dummy.rotation.set(0,q[4],0);dummy.scale.set(q[3],q[3]*(q[6]?.62:1),q[3]);dummy.updateMatrix();im.setMatrixAt(i,dummy.matrix);const k=.82+.36*((q[5]*5.7)%1);im.setColorAt(i,c.copy(LC(q[6]?'#5b4031':'#6f4d33')).multiplyScalar(k));});
   im.frustumCulled=false;im.matrixAutoUpdate=false;im.userData.noGrass=1;im.castShadow=true;scene.add(im);LND.trunks=im;}}catch(e){softErr('groves',e);}}
const LND_COL={spring:['#5d9438','#6fa544','#7db04c','#4f8434'],summer:['#4c8130','#5a8f38','#447a2e','#699a40'],autumn:['#c9772a','#d99a34','#b85a26','#8f9a3a','#cdb04a'],winter:['#7a7058','#6d6a56','#857a62','#6a7358']};
function landSeason(){const s=SEAS.cur||SEASON0.name;if(LND.season===s)return;LND.season=s;const c=new THREE.Color(),pa=LND_COL[s]||LND_COL.summer;
 for(const M of LND.leaves.concat(LND.leavesN)){M._L.forEach((q,i)=>{const k=.8+.35*((q[5]*7.3)%1);c.copy(LC(pa[Math.floor(q[5]*pa.length)%pa.length])).multiplyScalar(k*.92);M.setColorAt(i,c);});M.instanceColor.needsUpdate=true;}for(const M of LND.pines){M._L.forEach((q,i)=>{const k=.85+.3*q[5];c.copy(LC(s==='winter'?'#3c5a48':'#3f6b3a')).multiplyScalar(k);M.setColorAt(i,c);});M.instanceColor.needsUpdate=true;}
 LND.u.uTint.value.set(s==='autumn'?'#ffe2b4':s==='winter'?'#d6dcd8':s==='spring'?'#f4ffe4':'#ffffff');}

/* ---------- the lighthouse on the point, and the sails ---------- */
const landPart=(P,N,C,g,c,x,y,z,ry,rx)=>{const m=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx||0,ry||0,0));m.setPosition(x,y,z);const q=(g.index?g.toNonIndexed():g).clone();q.applyMatrix4(m);const p=q.attributes.position,n=q.attributes.normal,k=LC(c);for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(n.getX(i),n.getY(i),n.getZ(i));C.push(k.r,k.g,k.b);}};
const landGeo=(P,N,C)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));return g;};
{let best=null,bs=-1e9;for(const s of [-1,1])for(let a=.62;a<1.3;a+=.04)for(let r=WR+34;r<WR+96;r+=4){const x=Math.sin(COAST.a+a*s)*r,z=Math.cos(COAST.a+a*s)*r,y=heightAt(x,z)-COAST.y;if(y<2.2||y>13)continue;let w=0;for(let k=0;k<8;k++)if(heightAt(x+Math.sin(k)*11,z+Math.cos(k)*11)<COAST.y)w++;const sc=w*2-Math.abs(a-.8)*4-Math.abs(r-WR-58)*.04;if(sc>bs){bs=sc;best=[x,heightAt(x,z),z];}}
 if(best){const P=[],N=[],C=[],cy=(a,b,h,n)=>new THREE.CylinderGeometry(a,b,h,n||12);
  landPart(P,N,C,cy(3.1,3.7,1.8),'#8d867b',0,.5,0);for(let i=0;i<5;i++){const r0=2.3-i*.22,r1=r0-.22;landPart(P,N,C,cy(r1,r0,2.7),i%2?'#c8473a':'#f2ede2',0,2.6+i*2.7,0);}
  landPart(P,N,C,cy(1.9,1.9,.35),'#4a4f58',0,14.9,0);landPart(P,N,C,cy(1,1,1.7,8),'#ffe9b0',0,15.9,0);landPart(P,N,C,cy(.06,1.5,1.3,10),'#c8473a',0,17.4,0);
  landPart(P,N,C,new THREE.BoxGeometry(4.6,2.6,3.6),'#efe8da',4.6,.9,.6);landPart(P,N,C,cy(0.05,3.1,1.7,4),'#8b4c3e',4.6,3,.6,Math.PI/4);
  const m=new THREE.Mesh(landGeo(P,N,C),clearMat(new THREE.MeshLambertMaterial({vertexColors:true})));m.position.set(best[0],best[1]-.4,best[2]);m.rotation.y=COAST.a;m.updateMatrix();m.matrixAutoUpdate=false;scene.add(m);LND.house=m;
  const lamp=new THREE.Vector3(best[0],best[1]+15.5,best[2]);const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:radTex('rgba(255,244,205,1)','rgba(255,210,120,.4)'),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,opacity:0}));gl.position.copy(lamp);gl.scale.set(9,9,1);gl.visible=false;scene.add(gl);LND.lamp=gl;
  // its two beams: a flat fan each way, bright at the lamp and gone at the tip
  const bp=[],bc=[];for(const s of [-1,1])for(const [ya,yb] of [[-.5,.5]]){const L=95,w=6;bp.push(0,ya*.5,0,s*L,yb*w,0,s*L,ya*w,0,0,0,-.25,s*L,0,w*.5,s*L,0,-w*.5);bc.push(1,1,1,0,0,0,0,0,0,1,1,1,0,0,0,0,0,0);}
  const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.Float32BufferAttribute(bp,3));bg.setAttribute('color',new THREE.Float32BufferAttribute(bc,3));const bm=new THREE.Mesh(bg,new THREE.MeshBasicMaterial({vertexColors:true,color:0xffe9b8,transparent:true,opacity:0,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));bm.position.copy(lamp);bm.visible=false;bm.frustumCulled=false;scene.add(bm);LND.beam=bm;}
 // sails far out
 const P=[],N=[],C=[],hull=new THREE.CylinderGeometry(1.5,.7,5.4,6,1);hull.rotateX(Math.PI/2);hull.scale(1,.62,1);landPart(P,N,C,hull,'#7a5236',0,.35,0);landPart(P,N,C,new THREE.CylinderGeometry(.09,.12,7.4,5),'#5d4430',0,4.2,.3);
 const sail=(z0,z1,y0,y1,b)=>{const g=new THREE.BufferGeometry(),v=[[0,y0,z0],[b,y0+.2,z1],[0,y1,z0+.1]];const p=[];for(const o of [0,1]){const t=o?[v[0],v[2],v[1]]:v;for(const q of t)p.push(...q);}g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();return g;};
 landPart(P,N,C,sail(.2,-2.7,1.5,7.8,.55),'#fff7e6',0,0,0);landPart(P,N,C,sail(.5,2.9,1.4,6.9,.35),'#fff7e6',0,0,0);
 const im=new THREE.InstancedMesh(landGeo(P,N,C),new THREE.MeshLambertMaterial({vertexColors:true,emissive:0x2a2a30}),6);im.frustumCulled=false;im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);const cs=['#ffffff','#ffd9b0','#ffffff','#ffb3a0','#cfe4ff','#ffffff'];
 for(let i=0;i<6;i++){LND.boats.push({a:(i-2.5)*.17+(i%2)*.05,r:WR+92+((i*37)%5)*19,s:.95+((i*13)%4)*.16,v:(i%2?-1:1)*(.0011+i*.00012),p:i*1.7});im.setColorAt(i,LC(cs[i]));}scene.add(im);LND.boatM=im;}
const LND_Q={m:new THREE.Matrix4(),q:new THREE.Quaternion(),e:new THREE.Euler(),p:new THREE.Vector3(),s:new THREE.Vector3()};
function landBoats(dt){const im=LND.boatM;if(!im)return;let k=0;for(const b of LND.boats){b.a+=b.v*dt*(1+W.rain);if(Math.abs(b.a)>.5)b.v=-Math.abs(b.v)*Math.sign(b.a);const a=COAST.a+b.a,x=Math.sin(a)*b.r,z=Math.cos(a)*b.r;const h=T*.9+b.p,Q=LND_Q;
  Q.e.set(Math.sin(h*.8)*.05,a+(b.v>0?Math.PI/2:-Math.PI/2),Math.sin(h)*.09);Q.q.setFromEuler(Q.e);Q.p.set(x,COAST.y+Math.sin(h*1.1)*.18,z);Q.s.setScalar(b.s);Q.m.compose(Q.p,Q.q,Q.s);im.setMatrixAt(k++,Q.m);}im.instanceMatrix.needsUpdate=true;}

/* ---------- something old lives out there: watch the sea long enough and it shows itself ---------- */
const DEEP={g:null,t:0,look:0,next:150,a:0,r:0,dir:1};
function deepBuild(){const P=[],N=[],C=[],c='#2f5a55',b='#4b7d70';const hump=(z,r)=>{const g=new THREE.TorusGeometry(r,r*.34,7,14,Math.PI);landPart(P,N,C,g,c,0,-.35*r,z,Math.PI/2);};hump(-9.5,1.5);hump(-5.4,2.3);hump(-.6,2.7);
 const neck=new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0,-1,3.2),new THREE.Vector3(0,2.2,4.6),new THREE.Vector3(0,5,4.4),new THREE.Vector3(0,6.7,5.2),new THREE.Vector3(0,6.9,6.4)]),14,.62,8);landPart(P,N,C,neck,b,0,0,0);const hd=new THREE.SphereGeometry(.85,10,8);hd.scale(.8,.72,1.5);landPart(P,N,C,hd,b,0,6.95,7);
 DEEP.g=new THREE.Mesh(landGeo(P,N,C),new THREE.MeshLambertMaterial({vertexColors:true}));DEEP.g.visible=false;DEEP.g.scale.setScalar(1.35);scene.add(DEEP.g);}
function deepTick(dt){const f=LND.v,see=f.x*SET.x+f.z*SET.z>.8&&f.y>-.5&&W.fog<.3&&W.rain<.4&&!SPACE.k;if(DEEP.t>0){DEEP.t-=dt;const e=26-DEEP.t,up=smooth(0,4,e)*smooth(26,21,e),g=DEEP.g;DEEP.a+=DEEP.dir*dt*2.2/DEEP.r;g.position.set(Math.sin(DEEP.a)*DEEP.r,COAST.y-9.5+up*9.5+Math.sin(T*1.1)*.25,Math.cos(DEEP.a)*DEEP.r);g.rotation.set(Math.sin(T*.9)*.04,DEEP.a+DEEP.dir*Math.PI/2,0);if(DEEP.t<=0)g.visible=false;return;}
 DEEP.next-=dt;DEEP.look=see?DEEP.look+dt:0;if(DEEP.next<=0&&DEEP.look>7){DEEP.look=0;DEEP.next=Rn(420,900);if(!DEEP.g)deepBuild();DEEP.t=26;DEEP.r=WR+Rn(82,120);DEEP.a=clamp(Math.atan2(f.x,f.z)-COAST.a+Rn(-.12,.12),-.45,.45)+COAST.a;DEEP.dir=Math.random()<.5?-1:1;DEEP.g.visible=true;}}

/* ---------- light, haze and weather for all of it ---------- */
const LND_L={sd:new THREE.Color(.95,.88,.74),sk:new THREE.Color(1,.56,.32),sn:new THREE.Color(.17,.25,.46),ad:new THREE.Color(.44,.52,.62),ak:new THREE.Color(.42,.34,.47),an:new THREE.Color(.1,.15,.29)};
function mix3(o,a,b,c){const d=W.day,k=W.dusk,n=W.night;return o.setRGB(a.r*d+b.r*k+c.r*n,a.g*d+b.g*k+c.g*n,a.b*d+b.b*k+c.b*n);}
function landTick(dt){const U=LND.u,cp=camera.position,gray=Math.max(W.rain*.8,W.fog,W.snow*.75),alt=SPACE.alt||0,sp=smooth(22,150,alt);
 EDGE.u.value.z=sp;EDGE.u.value.w=Math.max(WR*3,100);{const m=ground.material,d=m.defines||(m.defines={}),has=d.EDGE_CUT!==undefined,on=sp>.02||(has&&sp>.004);if(has!==on){if(on)d.EDGE_CUT=1;else delete d.EDGE_CUT;m.needsUpdate=true;}}SU.uSpace.value=clamp(SPACE.k||0,0,1);U.uGray.value=gray;U.uDay.value=W.day;U.uLin.value=(composer&&PERF.tier>0)?1:0;
 LND.sun.copy(sun.position).sub(sun.target.position).normalize();mix3(U.uSunC.value,LND_L.sd,LND_L.sk,LND_L.sn).multiplyScalar(1-gray*.8);mix3(U.uAmb.value,LND_L.ad,LND_L.ak,LND_L.an).multiplyScalar(1+gray*.25*W.day);
 const L=.85,F=FAR.g;F.visible=sp<.34;if(F.visible){F.matrix.makeTranslation(cp.x*L,cp.y*L,cp.z*L);F.matrixWorldNeedsUpdate=true;}
 const nl=LND.lights,on=smooth(.25,.8,W.night+W.dusk*.35)*(1-gray*.8);nl.visible=on>.02&&F.visible;if(nl.visible){nl.matrix.copy(F.matrix);nl.matrixWorldNeedsUpdate=true;nl.material.uniforms.uOn.value=on;nl.material.uniforms.uPx.value=Math.max(2,renderer.domElement.height/330);}
 const cull=sp<=.0005;if(LND.cull!==cull){LND.cull=cull;for(const M of LND.pines.concat(LND.leaves,LND.leavesN))M.frustumCulled=cull;}   // (from high up the woods bend with the land, away from where their places say they are)
 const near=sp<.12;if(LND.near!==near){LND.near=near;for(const M of LND.pines.concat(LND.leaves,LND.leavesN))M.visible=near;if(LND.trunks)LND.trunks.visible=near;}if(LND.house)LND.house.visible=near;LND.boatM.visible=near;
 {const nk=1-.6*W.night-.12*W.dusk;const wn=W.night;LND.wood.color.setRGB(nk*(1-.36*wn),nk*(1-.16*wn),nk*(1+.12*wn));const em=.12+.88*W.day;LND.boatM.material.emissive.setRGB(.16*em,.16*em,.19*em);LND.boatM.material.color.setScalar(nk);}
 if(LND.lamp){const lo=smooth(.3,.8,W.night+W.dusk*.3)*(near?1:0);LND.lamp.visible=LND.beam.visible=lo>.02;if(lo>.02){const a=T*.7;LND.beam.rotation.y=a;const v=LND_Q.p.copy(cp).sub(LND.lamp.position),al=Math.abs(Math.cos(a)*v.x-Math.sin(a)*v.z)/Math.max(1,Math.hypot(v.x,v.z)),fl=Math.pow(al,60);LND.lamp.material.opacity=lo*(.35+.65*fl);const s=7+fl*17;LND.lamp.scale.set(s,s,1);LND.beam.material.opacity=lo*(.1+W.fog*.12+W.rain*.05);}}
 const D=camera.position.distanceTo(controls.target);CLR.u.value.x=D;CLR.u.value.y=RCORE;camera.getWorldDirection(LND.v);
 if(++LND.n%2===0)landBoats(dt*2);deepTick(dt);if(RT>LND.t){LND.t=RT+3;landSeason();}}
{const _uw=updWorld;updWorld=function(dt){const r=_uw.apply(this,arguments);try{landTick(dt);}catch(e){if(!LND.bad){LND.bad=1;softErr('land',e);}}return r;};}
setTimeout(()=>{try{Object.assign(window.__JOB,{LND,FAR,COAST,DEEP,EDGE});}catch(e){}},0);
