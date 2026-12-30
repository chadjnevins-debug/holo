/* ================= wild weather: tornado, hurricane, fire, hail, blizzard, heat, earthquake, falling stars, northern lights, rainbow =================
   The player calls them from the World powers ("Wild weather"); very rarely one comes by itself. Nobody is killed by them: whoever the wind lifts is set down softly,
   homes that are torn or burnt keep everything they are and are mended by the villagers. All that is drawn here is a handful of meshes, made on first use and hidden when it is over. */
const WZ={ev:null,line:null,cap:[],hold:null,mend:null,sh:0,said:[],q:0,k:{gale:0,dark:0,white:0,heat:0,aur:0,bow:0,hail:0},w:{x:.9,z:.4},t0:0,nextA:0,chk:0,rainWas:0,bowT:0,last:'',cracks:null,star:null,out:0};
const WZN={bolt:'Lightning',tor:'Tornado',hur:'Hurricane',fire:'Fire',hail:'Hail',bliz:'Blizzard',heat:'Heat wave',quake:'Earthquake',stars:'Falling stars',aur:'Northern lights',bow:'Rainbow'};
const wzV=new THREE.Vector3(),wzC1=new THREE.Color();
function wzMem(){const m=mem.wz&&typeof mem.wz==='object'?mem.wz:(mem.wz={});if(!(m.t>0)){m.t=NOW()-14*36e5;m.ps=mem.playSec||0;}return m;}
function wzHour(){return clamp((W.day||0)+(W.dusk||0)*.62+.2,.2,1);}
function wzAhead(){const p=camera.position,t=controls.target;return Math.atan2(t.x-p.x,t.z-p.z);}   // the way the player is looking
function wzOpen(){return !(S.dead||DRM.on||CAVE.on||(SPACE.alt||0)>6);}

/* ---------- one small map of the meadow: how scorched and how hot each square metre is. The ground, the grass and the trees read it ---------- */
const WZF={N:LBIG?384:192,S:2*(WR+15),L:[],B:[],bud:0,x:[],near:0,t:0,rt:0,trees:new Set(),homes:new Map(),dir:null,src:null,max:96,upd:false};
WZF.st=new Uint8Array(WZF.N*WZF.N);WZF.t0=new Float32Array(WZF.N*WZF.N);WZF.te=new Float32Array(WZF.N*WZF.N);WZF.px=new Uint8Array(WZF.N*WZF.N*4);
WZF.tex=new THREE.DataTexture(WZF.px,WZF.N,WZF.N,THREE.RGBAFormat,THREE.UnsignedByteType);WZF.tex.magFilter=WZF.tex.minFilter=THREE.LinearFilter;WZF.tex.generateMipmaps=false;WZF.tex.needsUpdate=true;
const WZU={uWzT:{value:WZF.tex},uWzS:{value:1/WZF.S},uWzH:{value:0},uWzD:{value:0},uWzB:{value:new THREE.Vector4(0,0,0,0)}};   // map, its scale, hail lying, dryness, how far the trees bend (x,z), how fast they shake, time
function wzHook(m,key,fn){if(!m||m._wz)return;m._wz=1;const ob=m.hasOwnProperty('onBeforeCompile')?m.onBeforeCompile:null,pk=m.hasOwnProperty('customProgramCacheKey')?m.customProgramCacheKey():(ob?ob.toString():'');
 m.onBeforeCompile=function(sh,r){if(ob)ob.call(this,sh,r);Object.assign(sh.uniforms,WZU);fn(sh);};m.customProgramCacheKey=()=>pk+'|wz'+key;m.needsUpdate=true;}
/* hailstones on the ground: one small round stone in each cell of a grid, some cells empty. From further off they melt into an even pale tone */
const WZ_STONE=`vec2 wzs(vec2 p,float dn){vec2 i=floor(p),f=fract(p)-.5;float a=wzh(i),b=wzh(i+17.3);if(b>dn)return vec2(0.);vec2 o=(vec2(a,fract(b*13.7))-.5)*.44;float r=.13+.14*fract(a*7.3);vec2 e=f-o;float d=length(e);return vec2(smoothstep(r,r*.72,d),clamp(.5+(e.x+e.y)/r*.5,0.,1.));}
`;
function wzGround(m){wzHook(m,'g',sh=>{sh.vertexShader='varying vec2 vWz;varying float vWzd;uniform float uWzS;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vWz=(modelMatrix*vec4(position,1.)).xz*uWzS+.5;vWzd=length((modelViewMatrix*vec4(position,1.)).xyz);');
  sh.fragmentShader='varying vec2 vWz;varying float vWzd;uniform sampler2D uWzT;uniform float uWzH,uWzD,uWzS;\n'+WZ_NOISE.replace(/h21/g,'wzh').replace(/n2/g,'wzn')+WZ_STONE+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec4 wzm=(vWz.x>0.&&vWz.x<1.&&vWz.y>0.&&vWz.y<1.)?texture2D(uWzT,vWz):vec4(0.);float wzg=.5;
#ifdef USE_MAP
 wzg=clamp((texelColor.g-.72)*3.6,0.,1.);
#endif
 diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.5,1.12,.62)+vec3(.03,.018,0.),uWzD*.6);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.028,.022,.019)*(.55+wzg),smoothstep(.08,.75,wzm.r+(wzg-.5)*.22)*.95);
 if(uWzH>.01){vec2 wq=vWz/uWzS;float wd=uWzH*(.35+.65*wzn(wq*.55)),wf=smoothstep(9.,24.,vWzd);vec2 wa=wf<1.?max(wzs(wq*7.,wd),wzs(wq*11.+3.7,wd*.8)):vec2(0.);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.87,.94)*(.72+.28*wa.y),mix(wa.x*.95,wd*.2,wf));}`).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=vec3(1.1,.26,.03)*wzm.g*wzm.g*(.35+.9*wzg);');});}
function wzGrass(m){wzHook(m,'v',sh=>{sh.vertexShader='varying float vWz;uniform sampler2D uWzT;uniform float uWzS;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 vWz=0.;
#ifdef USE_INSTANCING
 {vec2 wu=vec2(instanceMatrix[3][0],instanceMatrix[3][2])*uWzS+.5;if(wu.x>0.&&wu.x<1.&&wu.y>0.&&wu.y<1.)vWz=texture2D(uWzT,wu).r;}
 transformed*=1.-smoothstep(.45,1.,vWz)*.94;
#endif`);
  sh.fragmentShader='varying float vWz;uniform float uWzD;\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.6,1.1,.55),uWzD*.6);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.03,.022,.016),smoothstep(.05,.5,vWz)*.9);');});}
function wzTree(m){wzHook(m,'t'+(/^Leaves|Pine/.test(m.name||'')?'l':'b'),sh=>{sh.vertexShader='varying float vWz;uniform sampler2D uWzT;uniform float uWzS;uniform vec4 uWzB;\n'+sh.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
 {vec4 wp=vec4(transformed,1.);
#ifdef USE_INSTANCING
 wp=instanceMatrix*wp;
#endif
 wp=modelMatrix*wp;vec2 wu=wp.xz*uWzS+.5;vWz=(wu.x>0.&&wu.x<1.&&wu.y>0.&&wu.y<1.)?texture2D(uWzT,wu).r:0.;
 float wh=clamp(wp.y-1.2,0.,9.);if(uWzB.x!=0.||uWzB.y!=0.||uWzB.z!=0.){float g=.72+.28*sin(uWzB.w*2.3+wp.x*.21+wp.z*.17)+.12*sin(uWzB.w*7.1+wp.x*.9+wp.y);wp.xz+=uWzB.xy*wh*wh*.022*g+vec2(sin(uWzB.w*31.+wp.x),cos(uWzB.w*27.+wp.z))*uWzB.z*wh*.02;wp.y-=wh*wh*wh*.0011*dot(uWzB.xy,uWzB.xy);mvPosition=viewMatrix*wp;gl_Position=projectionMatrix*mvPosition;}}`);
  sh.fragmentShader='varying float vWz;\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.035,.027,.022),smoothstep(.15,.8,vWz)*.85);');});}
try{wzGround(ground.material);scene.traverse(m=>{const a=m.material;if(a&&!Array.isArray(a)&&a.onBeforeCompile&&/uSnowG/.test(a.onBeforeCompile.toString()))wzGrass(a);});}catch(e){softErr('wild maps',e);}
{const f=frostMat;frostMat=function(m){f(m);try{if(m&&m.isMaterial&&/^(Leaves|Bark|Pine|Trunk|Wood|Birch)/i.test(m.name||'')&&!/far/.test(m.name))wzTree(m);}catch(e){}};}
function wzI(x,z){const i=Math.floor((x/WZF.S+.5)*WZF.N),j=Math.floor((z/WZF.S+.5)*WZF.N);return i<1||j<1||i>=WZF.N-1||j>=WZF.N-1?-1:j*WZF.N+i;}
function wzX(i){return ((i%WZF.N+.5)/WZF.N-.5)*WZF.S;}
function wzZ(i){return ((Math.floor(i/WZF.N)+.5)/WZF.N-.5)*WZF.S;}

/* ---------- flames, smoke, embers, glow and whirling dust: one shared mesh, moved by its own shader ---------- */
const WZX={m:null,n:0,max:900,a:null,b:null,d:null,g:null};
const WZ_NOISE='float h21(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}\n';
const WZT={uT:{value:0},uC:{value:new THREE.Vector3()},uK:{value:0},uL:{value:1},uWd:{value:new THREE.Vector2(1,0)},uP:{value:new THREE.Vector3()}};   // clock, the tornado's foot, its strength, daylight, wind, where the player looks
function wzFx(){if(WZX.m)return WZX;const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,0,0,1,0,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);
 WZX.a=new THREE.InstancedBufferAttribute(new Float32Array(WZX.max*4),4);WZX.b=new THREE.InstancedBufferAttribute(new Float32Array(WZX.max*4),4);g.setAttribute('aA',WZX.a);g.setAttribute('aB',WZX.b);g.instanceCount=0;
 const m=new THREE.ShaderMaterial({uniforms:WZT,transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:false,toneMapped:false,blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
  vertexShader:`attribute vec4 aA;attribute vec4 aB;uniform float uT,uK;uniform vec3 uC;uniform vec2 uWd;varying vec2 vU;varying vec4 vK;varying float vP;
void main(){float k=aB.x,s=aB.y,sz=aA.w;vec3 p=aA.xyz;float on=smoothstep(aB.z,aB.z+1.8,uT)*(1.-smoothstep(aB.w-2.5,aB.w,uT));vU=vec2(position.x,position.y);
 vec3 R=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),U=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);vP=0.;
 if(k<.5){p.xz+=vec2(position.x,position.y*2.-1.)*sz*(.93+.07*sin(uT*11.+s*40.))*on;}
 else if(k<1.5){float w=sz*(.52+.1*sin(uT*7.+s*30.)),h=sz*(1.35+.22*sin(uT*9.+s*50.));p+=R*position.x*w*on+vec3(uWd.x,0.,uWd.y)*position.y*position.y*h*.28*on+vec3(0.,1.,0.)*(position.y*h*on-.06);}
 else if(k<2.5){float f=fract(uT*(.34+.3*s)+s*7.);vP=f;p+=vec3(sin(uT*2.1+s*40.)*.35+uWd.x*f*1.6,f*(2.6+s*2.2)*sz,cos(uT*1.7+s*31.)*.35+uWd.y*f*1.6);float e=.045*(1.-f)*on;p+=R*position.x*e+U*(position.y*2.-1.)*e;}
 else if(k<3.5){float f=fract(uT*(.13+.05*s)+s*9.);vP=f;p+=vec3(uWd.x*f*3.4+sin(s*50.+f*3.)*.5,.7*sz+f*4.6*sz,uWd.y*f*3.4+cos(s*70.+f*2.)*.5);float e=sz*(.35+f*1.5);float an=s*6.28+f*1.6;vec2 q=vec2(position.x,position.y*2.-1.);q=mat2(cos(an),-sin(an),sin(an),cos(an))*q;p+=R*q.x*e+U*q.y*e;}
 else if(k<4.5){float f=fract(uT*.21*(1.+s)+s*5.);vP=f;float an=s*44.+uT*(3.4-s),r=aA.x*(1.+f*.9);p=uC+vec3(cos(an)*r,.15+f*1.5+aA.y,sin(an)*r);float e=sz*(.6+f*.9);p+=R*position.x*e+U*(position.y*2.-1.)*e;on=uK*sin(f*3.1416);}
 else{float an=s*6.283+uT*(.28+.1*fract(s*7.)),r=aA.x;p=uC+vec3(cos(an)*r+aA.z,aA.y,sin(an)*r*.9);p+=R*position.x*sz+U*(position.y*2.-1.)*sz*.62;on=uK;}
 vK=vec4(k,s,on,sz);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:'uniform float uT,uL;varying vec2 vU;varying vec4 vK;varying float vP;\n'+WZ_NOISE+`void main(){float k=vK.x,s=vK.y,on=vK.z;vec2 q=vec2(vU.x,vU.y*2.-1.);float d=length(q);vec3 c=vec3(0.);float a=0.,ad=0.;
 if(on<.003)discard;
 if(k<.5){float g=max(0.,1.-d);a=g*g*.55*on;c=vec3(1.,.46,.13);ad=1.;}
 else if(k<1.5){float y=vU.y;float n=n2(vec2(vU.x*1.7+s*37.,y*2.4-uT*(2.2+s)))*.65+n2(vec2(vU.x*4.+s*11.,y*5.-uT*3.6))*.35;float w=(.35+.65*smoothstep(0.,.22,y))*pow(max(0.,1.-y),.62);float e=1.-abs(vU.x+(n-.5)*y*.9)/max(w,.02);e-=y*(n*.95)*.75;a=smoothstep(.02,.12,e);
  c=mix(vec3(.90,.20,.05),vec3(1.,.42,.08),smoothstep(.08,.24,e));c=mix(c,vec3(1.,.66,.16),smoothstep(.3,.44,e));c=mix(c,vec3(1.,.90,.50),smoothstep(.56,.74,e));a*=smoothstep(0.,.05,y+.03)*min(1.,on*1.6)*.96;ad=.18;}
 else if(k<2.5){a=smoothstep(1.,.3,d)*on*(1.-vP);c=mix(vec3(1.,.8,.3),vec3(1.,.3,.05),vP)*1.6;ad=1.;}
 else{float n=n2(q*1.6+s*20.+uT*.12)*.6+n2(q*3.4-s*9.)*.4;float b=smoothstep(1.,.25,d+(n-.5)*.75);
  if(k<3.5){a=b*on*.62*smoothstep(0.,.12,vP)*(1.-vP);c=mix(vec3(.20,.17,.16),vec3(.52,.50,.50),vP)*(.45+.55*uL)+vec3(.55,.22,.06)*(1.-smoothstep(0.,.25,vP));}
  else if(k<4.5){a=b*on*.5;c=mix(vec3(.50,.40,.28),vec3(.74,.65,.50),n)*(.3+.7*uL);}
  else{a=b*on*.86;c=mix(vec3(.24,.27,.31),vec3(.50,.54,.60),clamp(q.y*.5+n*.8,0.,1.))*(.3+.7*uL);}}
 gl_FragColor=vec4(pow(c,vec3(2.2)),1.);
 #include <encodings_fragment>
 gl_FragColor=vec4(gl_FragColor.rgb*a,a*(1.-ad));
}`});
 WZX.m=new THREE.Mesh(g,m);WZX.m.frustumCulled=false;WZX.m.renderOrder=6;WZX.m.visible=false;WZX.g=g;scene.add(WZX.m);return WZX;}
function wzPut(n,x,y,z,sz,k,s,t0,t1){if(n>=WZX.max)return n;const A=WZX.a.array,B=WZX.b.array,i=n*4;A[i]=x;A[i+1]=y;A[i+2]=z;A[i+3]=sz;B[i]=k;B[i+1]=s;B[i+2]=t0;B[i+3]=t1;return n+1;}
function wzFrac(i,k){const v=Math.sin(i*12.9898+k*78.233)*43758.5453;return v-Math.floor(v);}
function wzFxBuild(){const X=wzFx(),F=WZF;let n=0;const L=F.L,E=F.x,st=L.length>60?2:1;
 for(const i of L)n=wzPut(n,wzX(i),gY(wzX(i),wzZ(i))+.09,wzZ(i),1.75,0,wzFrac(i,1),F.t0[i],F.te[i]);
 for(const i of L)for(let q=0;q<3;q++){const x=wzX(i)+(wzFrac(i,q+2)-.5)*1.05,z=wzZ(i)+(wzFrac(i,q+5)-.5)*1.05;n=wzPut(n,x,gY(x,z),z,.42+wzFrac(i,q+8)*.62,1,wzFrac(i,q+11),F.t0[i]+q*.8,F.te[i]-q);}
 for(const e of E){n=wzPut(n,e.x,e.y,e.z,e.s,1,e.q,e.t0,e.t1);}
 for(let j=0;j<L.length;j+=st){const i=L[j];n=wzPut(n,wzX(i),gY(wzX(i),wzZ(i))+.2,wzZ(i),1,2,wzFrac(i,14),F.t0[i],F.te[i]);}
 for(const e of E)n=wzPut(n,e.x,e.y,e.z,1.3,2,e.q,e.t0,e.t1);
 for(let j=0;j<L.length;j+=st)for(let q=0;q<2;q++){const i=L[j];n=wzPut(n,wzX(i),gY(wzX(i),wzZ(i))+.3,wzZ(i),1.2,3,wzFrac(i,17+q),F.t0[i]+q,F.te[i]);}
 for(const e of E)if(e.q>.45)n=wzPut(n,e.x,e.y+.3,e.z,1.3,3,e.q,e.t0,e.t1);
 const ev=WZ.ev;if(ev&&ev.k==='tor'){for(let i=0;i<34;i++)n=wzPut(n,1+wzFrac(i,3)*2.2,wzFrac(i,4)*.5,0,1.05+wzFrac(i,5)*.9,4,wzFrac(i,6),0,1e9);for(let i=0;i<22;i++)n=wzPut(n,2+wzFrac(i,7)*7.5,WZG.h-.9+wzFrac(i,8)*2.2,(wzFrac(i,9)-.5)*4,3.1+wzFrac(i,10)*2.4,5,wzFrac(i,12),0,1e9);}
 X.n=n;X.g.instanceCount=n;X.a.needsUpdate=X.b.needsUpdate=true;X.m.visible=n>0;}

/* ---------- the funnel ---------- */
const WZG={geo:null,h:15,L:[]};
function wzFunnel(){if(!WZG.geo){const P=[],I=[],R=26,C=22;for(let s=0;s<3;s++){const b=P.length/3;for(let j=0;j<=R;j++)for(let i=0;i<=C;i++)P.push(i/C,j/R,s);for(let j=0;j<R;j++)for(let i=0;i<C;i++){const a=b+j*(C+1)+i;I.push(a,a+1,a+C+1,a+1,a+C+2,a+C+1);}}WZG.geo=new THREE.BufferGeometry();WZG.geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));WZG.geo.setIndex(I);}
 const u={uT:WZT.uT,uL:WZT.uL,uC:{value:new THREE.Vector3()},uK:{value:0},uH:{value:WZG.h},uS:{value:1},uQ:{value:new THREE.Vector2()},uA:{value:LC('#8f7a5c')},uZ:{value:LC('#56606e')}};
 const m=new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:false,toneMapped:false,
  vertexShader:`uniform float uT,uH,uS,uK;uniform vec3 uC;uniform vec2 uQ;varying vec3 vU;varying float vF;
void main(){float a=position.x*6.28318,h=position.y,s=position.z;float r=mix(.34,3.5,pow(h,1.75))*(1.+.34*s)*uS;r*=1.+.10*sin(a*3.+uT*6.-h*11.+s)+.05*sin(a*5.-uT*4.+h*23.);r*=.35+.65*uK;
 float hh=h*uH*(.25+.75*uK);vec2 o=vec2(sin(uT*.8+h*3.4),cos(uT*.63+h*2.9))*h*1.35*uS+uQ*h*h;vec3 n=vec3(cos(a),0.,sin(a));vec3 w=uC+n*r+vec3(o.x,hh,o.y);vec4 mv=viewMatrix*vec4(w,1.);vec3 vn=normalize((viewMatrix*vec4(n,0.)).xyz);vF=abs(dot(vn,normalize(mv.xyz)));vU=vec3(position.x,h,s);gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform float uT,uL,uK;uniform vec3 uA,uZ;varying vec3 vU;varying float vF;
float hh2(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float pn(vec2 p,float m){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float x0=mod(i.x,m),x1=mod(i.x+1.,m);return mix(mix(hh2(vec2(x0,i.y)),hh2(vec2(x1,i.y)),f.x),mix(hh2(vec2(x0,i.y+1.)),hh2(vec2(x1,i.y+1.)),f.x),f.y);}
void main(){float h=vU.y,s=vU.z;float x=vU.x+uT*(1.05-.22*s)-h*(1.7-.2*s);float n=pn(vec2(x*7.,h*9.-uT*.9+s*13.),7.)*.6+pn(vec2(x*16.,h*26.-uT*1.6+s*5.),16.)*.4;
 float a=smoothstep(.22+.1*s,.78,n+.24-.13*s)*(s<.5?.9:s<1.5?.62:.4);a*=smoothstep(.0,.62,vF);a*=1.-smoothstep(.86,1.,h);a*=smoothstep(0.,.03,h);
 vec3 c=mix(uA,uZ,smoothstep(.05,.6,h+(n-.5)*.25));c*=.34+1.05*n*n;c*=1.-.35*h;gl_FragColor=vec4(c*(.25+.75*uL),a*uK);
 #include <encodings_fragment>
}`});
 const M=new THREE.Mesh(WZG.geo,m);M.frustumCulled=false;M.renderOrder=5;scene.add(M);WZG.L.push(M);return M;}
function wzUnfunnel(M){if(!M)return;scene.remove(M);M.material.dispose();WZG.L=WZG.L.filter(q=>q!==M);}

/* ---------- leaves, straw and splinters on the wind: round the funnel, or streaming past in a gale ---------- */
const WZD={m:null,u:{uT:WZT.uT,uC:WZT.uC,uP:WZT.uP,uL:WZT.uL,uK:{value:0},uM:{value:0},uW:{value:0},uD:{value:new THREE.Vector2(1,0)},uO:{value:0},uH:{value:WZG.h}}};
function wzDebris(){if(WZD.m)return WZD.m;const N=230,g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-.5,0,0,0,.28,0,0,-.28,0,.5,0,0]),3));g.setIndex([0,2,1,1,2,3]);const s=new Float32Array(N*4),c=new Float32Array(N*4);
 const P=['#6f9a35','#8fb548','#c9a445','#e0c574','#7a5634','#a9772f','#4f7a2a'].map(LC);for(let i=0;i<N;i++){for(let k=0;k<4;k++)s[i*4+k]=Math.random();const q=P[i%P.length];c[i*4]=q.r;c[i*4+1]=q.g;c[i*4+2]=q.b;c[i*4+3]=i%13===0?2.6:Rn(.7,1.35);}
 g.setAttribute('aS',new THREE.InstancedBufferAttribute(s,4));g.setAttribute('aC',new THREE.InstancedBufferAttribute(c,4));g.instanceCount=N;
 WZD.m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:WZD.u,transparent:true,side:THREE.DoubleSide,fog:false,toneMapped:false,
  vertexShader:`attribute vec4 aS,aC;uniform float uT,uK,uM,uW,uO,uH;uniform vec3 uC,uP;uniform vec2 uD;varying vec4 vC;
void main(){vec3 p;float z=aC.w*.15;float on=uK;
 if(uM<.5){float h=fract(aS.y+uT*(.05+.09*aS.w));float r=(mix(.6,4.2,pow(h,1.5))+aS.z*1.9)*(1.+.2*sin(uT+aS.x*30.));float a=aS.x*6.283+uT*(4.6-r*.42);p=uC+vec3(cos(a)*r,h*uH*.92+.15,sin(a)*r);on*=smoothstep(0.,.05,h)*(1.-smoothstep(.8,1.,h));}
 else{vec3 B=uM>1.5?vec3(17.,8.,17.):vec3(30.,8.,30.);vec3 q=aS.xyz*B+vec3(uD.x,0.,uD.y)*uO*(.75+.5*aS.w);q.y+=sin(uT*2.+aS.w*40.)*.6;p=mod(q-uP,B)-B*.5+uP;p.y=uP.y-1.1+aS.y*aS.y*6.5+sin(uT*2.3+aS.w*40.)*.45;vec2 e=abs(p.xz-uP.xz)/(B.x*.5);on*=1.-smoothstep(.8,1.,max(e.x,e.y));}
 float a=uT*(4.+aS.w*7.)+aS.x*20.,b=uT*(3.+aS.z*5.)+aS.y*9.;vec3 v=position*z*on;if(uM>1.5){vec3 R=normalize(vec3(uD.x,-.22,uD.y));vec3 V=normalize(cross(R,normalize(cameraPosition-p)));p+=R*v.x*1.9+V*v.y*.16;}
 else{v.xy=mat2(cos(a),-sin(a),sin(a),cos(a))*v.xy;v.xz=mat2(cos(b),-sin(b),sin(b),cos(b))*v.xz;p+=v;}
 vC=vec4(mix(aC.rgb,vec3(.93,.96,1.),uW),on);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:`uniform float uL,uW;varying vec4 vC;void main(){if(vC.a<.01)discard;gl_FragColor=vec4(vC.rgb*(.25+.75*uL),mix(1.,.62,uW));
 #include <encodings_fragment>
}`}));WZD.m.frustumCulled=false;WZD.m.renderOrder=4;WZD.m.visible=false;scene.add(WZD.m);return WZD.m;}

/* ---------- hail ---------- */
const WZH={m:null,n:420,p:null,on:0};
function wzHail(dt,k){if(k<=0&&!WZH.on){if(WZH.m)WZH.m.visible=false;return;}if(!WZH.m){WZH.m=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),new THREE.MeshLambertMaterial({color:LC('#eef6ff'),emissive:LC('#55606c')}),WZH.n);WZH.m.userData.noGrass=1;WZH.m.frustumCulled=false;WZH.p=new Float32Array(WZH.n*7);for(let i=0;i<WZH.n;i++)WZH.p[i*7+5]=-Rn(0,1.4);scene.add(WZH.m);}
 WZH.m.visible=true;const P=WZH.p,M=WZH.m.instanceMatrix.array,c=controls.target;let live=0;
 for(let i=0;i<WZH.n;i++){const o=i*7,q=i*16;P[o+5]-=dt;let s=P[o+6];
  if(P[o+5]<=0){if(k>0&&Math.random()<k){P[o]=c.x+Rn(-10,10);P[o+2]=c.z+Rn(-10,10);P[o+4]=gY(P[o],P[o+2]);P[o+1]=P[o+4]+Rn(9,13);P[o+3]=-17;P[o+5]=Rn(3,7.5);P[o+6]=s=Rn(.028,.062);}else{P[o+5]=.2;P[o+6]=s=0;}}
  if(s>0){live++;const fl=P[o+4]+s;if(P[o+1]>fl||P[o+3]>0){P[o+3]-=20*dt;P[o+1]+=P[o+3]*dt;if(P[o+1]<=fl){P[o+1]=fl;P[o+3]=P[o+3]<-6?-P[o+3]*Rn(.16,.3):0;}}if(P[o+3]!==0||P[o+1]>fl+.02){P[o]+=WZ.w.x*dt*1.4;P[o+2]+=WZ.w.z*dt*1.4;}}
  const z=s*Math.min(1,Math.max(0,P[o+5])*2);M[q]=M[q+10]=z;M[q+5]=P[o+3]<-8?z*2.8:z;M[q+12]=P[o];M[q+13]=P[o+1];M[q+14]=P[o+2];M[q+15]=1;}
 WZH.on=live;WZH.m.instanceMatrix.needsUpdate=true;}

/* ---------- things in the sky ---------- */
const WZY={aur:null,bow:null,st:null};
function wzAurora(){if(WZY.aur)return WZY.aur;const P=[],I=[],C=56;for(let s=0;s<3;s++){const b=P.length/3;for(let i=0;i<=C;i++)for(let j=0;j<=4;j++)P.push(i/C,j/4,s);for(let i=0;i<C;i++)for(let j=0;j<4;j++){const a=b+i*5+j;I.push(a,a+5,a+1,a+1,a+5,a+6);}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));g.setIndex(I);
 const m=new THREE.ShaderMaterial({uniforms:{uT:WZT.uT,uK:{value:0},uC:{value:new THREE.Vector3()},uR:{value:0}},transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:false,toneMapped:false,blending:THREE.AdditiveBlending,
  vertexShader:`uniform float uT,uR;uniform vec3 uC;varying vec3 vU;void main(){float u=position.x,v=position.y,s=position.z;float a=(u-.5)*(2.3+.3*s)+s*.35-.3+uR;float w=sin(u*9.+uT*.13+s*2.)*.5+sin(u*21.-uT*.21+s*5.)*.22;float r=300.+s*46.+w*46.;vec3 p=vec3(sin(a)*r,16.+s*9.+v*(84.+26.*sin(u*7.+uT*.2+s))+w*7.,cos(a)*r);vU=position;gl_Position=projectionMatrix*viewMatrix*vec4(p+vec3(uC.x,0.,uC.z)*.6,1.);}`,
  fragmentShader:'uniform float uT,uK;varying vec3 vU;\n'+WZ_NOISE+`void main(){float u=vU.x,v=vU.y,s=vU.z;float ray=n2(vec2(u*70.+sin(uT*.2+u*8.)*2.,uT*.33+s*9.))*.65+n2(vec2(u*190.,uT*.7))*.35;float body=.25+.75*n2(vec2(u*7.-uT*.07+s*3.,s*4.+uT*.05));
 float a=smoothstep(0.,.09,v)*pow(1.-v,1.7)*(.3+1.1*ray)*body*smoothstep(0.,.14,u)*(1.-smoothstep(.86,1.,u));vec3 c=mix(vec3(.05,.95,.34),vec3(.08,.52,.60),smoothstep(.2,.6,v));c=mix(c,vec3(.62,.16,.75),smoothstep(.42,.95,v+ray*.15));gl_FragColor=vec4(c*a*uK*.2,1.);
 #include <encodings_fragment>
}`});WZY.aur=new THREE.Mesh(g,m);WZY.aur.frustumCulled=false;WZY.aur.renderOrder=-1;scene.add(WZY.aur);return WZY.aur;}
function wzBowMesh(){if(WZY.bow)return WZY.bow;const g=new THREE.RingGeometry(118,134,72,1,0,Math.PI);
 const m=new THREE.ShaderMaterial({uniforms:{uK:{value:0},uL:WZT.uL},transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:false,toneMapped:false,vertexShader:'varying vec2 vP;void main(){vP=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform float uK,uL;varying vec2 vP;void main(){float r=(length(vP)-118.)/16.;float h=mix(.80,0.,smoothstep(.12,.9,r));vec3 c=clamp(abs(mod(h*6.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.);c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,.85);
 float a=smoothstep(0.,.22,r)*(1.-smoothstep(.74,1.,r))*(.55+.45*smoothstep(0.,60.,vP.y));gl_FragColor=vec4(mix(c,vec3(1.),.12)*(.4+.6*uL),a*uK*.55);
 #include <encodings_fragment>
}`});WZY.bow=new THREE.Mesh(g,m);WZY.bow.frustumCulled=false;WZY.bow.renderOrder=-1;scene.add(WZY.bow);return WZY.bow;}
function wzStars(){if(WZY.st)return WZY.st;const N=64,g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([0,-1,0,0,1,0,1,-1,0,1,1,0]),3));g.setIndex([0,2,1,1,2,3]);const s=new Float32Array(N*4);for(let i=0;i<N*4;i++)s[i]=Math.random();g.setAttribute('aS',new THREE.InstancedBufferAttribute(s,4));g.instanceCount=N;
 const m=new THREE.ShaderMaterial({uniforms:{uT:WZT.uT,uK:{value:0},uC:{value:new THREE.Vector3()},uR:{value:0}},transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:false,toneMapped:false,blending:THREE.AdditiveBlending,
  vertexShader:`attribute vec4 aS;uniform float uT,uK,uR;uniform vec3 uC;varying vec3 vU;void main(){float P=5.+aS.w*9.,c=uT/P+aS.x*7.,f=fract(c),id=floor(c);float q=fract(sin(id*12.9+aS.y*78.2)*4375.5),q2=fract(q*57.3+aS.z);float L=.2;float k=f/L;float on=k<1.?sin(k*3.1416):0.;float a=uR+(q-.5)*(aS.x<.7?2.2:6.283);vec3 s0=vec3(sin(a)*190.,44.+q2*66.,cos(a)*190.);vec3 d=normalize(vec3(-.75,-.36-.2*q2,.4));vec3 h=s0+d*k*(60.+40.*aS.y);vec3 V=normalize(cross(d,normalize(cameraPosition-h)));float len=(16.+aS.z*22.)*min(1.,k*3.);
 vec3 p=h-d*position.x*len+V*position.y*(.42+aS.w*.4)*(1.-position.x*.85);vU=vec3(position.x,position.y,on*uK);if(on<=0.)p=vec3(0.,-999.,0.);gl_Position=projectionMatrix*viewMatrix*vec4(p+uC,1.);}`,
  fragmentShader:`varying vec3 vU;void main(){float a=pow(1.-vU.x,1.8)*(1.-abs(vU.y))*vU.z;gl_FragColor=vec4(mix(vec3(1.,.97,.85),vec3(.45,.68,1.),vU.x)*a*1.7,1.);
 #include <encodings_fragment>
}`});WZY.st=new THREE.Mesh(g,m);WZY.st.frustumCulled=false;WZY.st.renderOrder=-1;scene.add(WZY.st);return WZY.st;}

/* ---------- sounds: a deep roar, a gale, the crackle of fire. Made of the same noise as the game's own wind ---------- */
const WZS={r:null,rf:null,g:null,gf:null,t:0,cr:0,rb:null};
function wzSound(dt){if(!AU.ctx||!AU.started||!AU.on)return;const c=AU.ctx,t=c.currentTime,ev=WZ.ev,need=(ev&&(ev.k==='tor'||ev.k==='hur'||ev.k==='bliz'||ev.k==='quake'))||WZ.k.gale>.02;
 if(need&&!WZS.r){const mk=(f0,q)=>{const s=noiseSrc(true),f=c.createBiquadFilter(),g=c.createGain();f.type='bandpass';f.frequency.value=f0;f.Q.value=q;g.gain.value=.0001;s.connect(f);f.connect(g);g.connect(AU.amb);s.start();return [g,f];};[WZS.r,WZS.rf]=mk(110,.8);[WZS.g,WZS.gf]=mk(480,1.6);}
 if(WZS.r&&(WZS.t-=dt)<0){WZS.t=.12;let roar=0,gale=0;const p=controls.target;if(ev&&ev.k==='tor'){const d=Math.hypot(ev.x-p.x,ev.z-p.z)+controls.r*.3;roar=ev.s*.75/(1+d*.055);gale=roar*.3;}if(ev&&ev.k==='quake')roar=WZ.q*.8;gale=Math.max(gale,WZ.k.gale*(ev&&ev.eye?.05:.3));
  WZS.r.gain.setTargetAtTime(roar*(1+.25*Math.sin(T*2.7)),t,.25);WZS.rf.frequency.setTargetAtTime(95+45*Math.sin(T*1.9)+20*Math.sin(T*5.3),t,.2);WZS.g.gain.setTargetAtTime(gale*(.75+.45*Math.sin(T*.9)+.2*Math.sin(T*2.3)),t,.3);WZS.gf.frequency.setTargetAtTime(430+230*Math.sin(T*.7)+90*Math.sin(T*1.9),t,.3);}
 const n=WZF.L.length+WZF.x.length;if(n&&(WZS.cr-=dt)<0){WZS.cr=Rn(.03,.1+2.2/n);const d=WZF.near+controls.r*.25,v=clamp(1.2/(1+d*.12),0,.9)*Math.min(1,.35+n/40);if(v>.03){const s=noiseSrc(false),f=c.createBiquadFilter(),g=c.createGain();f.type='bandpass';f.frequency.value=Rn(900,4200);f.Q.value=2.2;env(g,t,.002,v*Rn(.05,.22),Rn(.02,.07));s.connect(f);f.connect(g);g.connect(AU.fx);s.start(t,Math.random());s.stop(t+.14);}
  if(WZS.rb==null&&Math.random()<.25){const s=noiseSrc(false),f=c.createBiquadFilter(),g=c.createGain();f.type='lowpass';f.frequency.value=260;env(g,t,.3,v*.16,1.1);s.connect(f);f.connect(g);g.connect(AU.fx);s.start(t,Math.random());s.stop(t+1.5);}}
 if(ev&&ev.k==='hail'&&WZ.k.hail>.1&&Math.random()<dt*26*WZ.k.hail){const s=noiseSrc(false),f=c.createBiquadFilter(),g=c.createGain();f.type='highpass';f.frequency.value=Rn(2200,5200);env(g,t,.001,Rn(.02,.09),Rn(.012,.03));s.connect(f);f.connect(g);g.connect(AU.fx);s.start(t,Math.random());s.stop(t+.08);}}

/* ---------- lightning: a bright forked bolt, and the thunder comes after the flash ---------- */
const WZB={m:null,n:0,life:0,dry:/\b(hay|straw|wood|log|crate|barrel|cart|wagon|tree|bush|table|chair|bench|fence|basket|book|broom|wheel)\b/i};
function wzBolt(x,z){if(!WZB.m){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(900*3),3));g.setAttribute('aU',new THREE.BufferAttribute(new Float32Array(900*2),2));
  WZB.m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{uK:{value:0}},transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:false,toneMapped:false,blending:THREE.AdditiveBlending,vertexShader:'attribute vec2 aU;varying vec2 vU;void main(){vU=aU;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
   fragmentShader:'uniform float uK;varying vec2 vU;void main(){float d=abs(vU.x);float c=smoothstep(.22,.08,d),g=pow(max(0.,1.-d),2.6)*.5;gl_FragColor=vec4((vec3(1.)*c+vec3(.42,.55,1.)*g)*uK*vU.y,1.);\n#include <encodings_fragment>\n}'}));WZB.m.frustumCulled=false;WZB.m.renderOrder=7;scene.add(WZB.m);}
 const P=WZB.m.geometry.attributes.position.array,U=WZB.m.geometry.attributes.aU.array;let n=0;const R=wzC(0),gy=gY(x,z);
 const seg=(a,b,w,k)=>{if(n>894)return;const q=(p,s)=>{P[n*3]=p.x+R.x*w*s;P[n*3+1]=p.y;P[n*3+2]=p.z+R.z*w*s;U[n*2]=s;U[n*2+1]=k;n++;};q(a,-1);q(a,1);q(b,-1);q(a,1);q(b,1);q(b,-1);};
 const run=(p,to,steps,j,w,k,deep)=>{let a=p.clone();for(let i=1;i<=steps;i++){const f=i/steps,b=p.clone().lerp(to,f);if(i<steps){b.x+=Rn(-j,j);b.z+=Rn(-j,j);b.y+=Rn(-j,j)*.4;}seg(a,b,w*(deep?1-f*.7:1),k);if(deep<2&&i>1&&i<steps-1&&Math.random()<(deep?.16:.42)){const l=Rn(5,13)*(deep?.5:1),an=Math.random()*TAU;run(b,new THREE.Vector3(b.x+Math.cos(an)*l*.8,Math.max(gy+1.5,b.y-l),b.z+Math.sin(an)*l*.8),deep?4:7,j*.6,w*.5,k*.62,deep+1);}a=b;}};
 run(new THREE.Vector3(x+Rn(-7,7),50,z+Rn(-7,7)),new THREE.Vector3(x,gy,z),20,1.15,.42,1,0);
 WZB.m.geometry.setDrawRange(0,n);WZB.m.geometry.attributes.position.needsUpdate=true;WZB.m.geometry.attributes.aU.needsUpdate=true;WZB.life=.52;WZB.m.visible=true;}
function wzC(){const e=camera.matrixWorld.elements;return {x:e[0],y:e[1],z:e[2]};}   // the camera's right hand
{const f=sfx;sfx=function(kind,vol){if(kind==='thunder'&&WZ.hush){WZ.thV=vol==null?1:vol;return;}return f.apply(this,arguments);};}
{const f=strike;strike=function(x,z,ambient){const n0=bolts.length;WZ.hush=1;WZ.thV=0;let r;try{r=f.apply(this,arguments);}finally{WZ.hush=0;}
 try{while(bolts.length>n0){const b=bolts.pop();scene.remove(b.g);}wzBolt(x,z);const d=Math.hypot(camera.position.x-x,camera.position.y-gY(x,z),camera.position.z-z),v=WZ.thV;if(v)setTimeout(()=>{try{sfx('thunder',v*clamp(1.15-d/120,.35,1));}catch(e){}},clamp(d*22,90,2400));
  if(!ambient||Math.random()<.02){const wet=W.rain>.3||W.snow>.3||SNW.k>.3;if(!wet&&Math.random()<(ambient?1:.4)){const L=OBJ.list.some(o=>o.alive&&!o.person&&!o.creature&&Math.hypot(o.g.position.x-x,o.g.position.z-z)<2&&WZB.dry.test(o.spec.name||''));if(L||Math.random()<.65)setTimeout(()=>{if(wzOpen())wzLight(x,z,ambient?26:34,!ambient);},500);}}}catch(e){softErr('bolt',e);}return r;};}

/* ---------- fire ---------- */
function wzWet(x,z){return Math.hypot(x-POND.pos.x,z-POND.pos.z)<(POND.rEff||POND.r)+.5||inLake(x,z,-.8);}
function wzIgnite(i,life){const F=WZF;if(i<0||F.st[i]===1||F.L.length>=F.max)return false;if(F.st[i]===2&&F.px[i*4]>110)return false;const x=wzX(i),z=wzZ(i);{const R=Math.hypot(x,z);if(R>WR+9||(R>WR-1&&gY(x,z)<COAST.y+.5))return false;}if(wzWet(x,z)||Math.hypot(x-CAMP.pos.x,z-CAMP.pos.z)<1.6)return false;try{if(bldAt(x,z,0))return false;}catch(e){}
 if(F.st[i]!==2)F.B.push(i);F.st[i]=1;F.t0[i]=T+Rn(0,.6);F.te[i]=T+(life||Rn(11,19));F.L.push(i);F.upd=true;return true;}
/* light the grass at a place; bud: how many more squares it may creep to before it dies down by itself */
function wzLight(x,z,bud,byYou){const F=WZF;if(W.rain>.45||W.snow>.5||SNW.k>.45){if(byYou&&!(WZ.wetT>T)){WZ.wetT=T+8;toast(W.rain>.45?'Too wet to burn.':'Nothing burns under the snow.');}return false;}
 const fresh=!F.L.length;let ok=wzIgnite(wzI(x,z));if(ok&&bud>20)for(let k=0;k<2;k++)wzIgnite(wzI(x+Rn(-1.3,1.3),z+Rn(-1.3,1.3)));if(!ok)return false;F.bud=Math.min(230,F.bud+(bud||20));if(fresh){F.src={x,z};F.t1=T;F.you=!!byYou;F.n0=0;F.nh=0;F.dir=null;F.lineT=T+Rn(4,7);F.told=0;F.said=0;F.byLine=0;F.rain=0;}if(byYou)F.you=true;return true;}
function wzFireTick(dt){const F=WZF;if(!F.L.length&&!F.x.length){if(F.t1&&F.rt<T){F.rt=T+4;wzRegrow();}if(F.told===1)wzFireOver();return;}
 if((F.t-=dt)>0)return;const step=.3;F.t=step;const wet=clamp(Math.max(W.rain,W.snow)*1.4-.25,0,1),wx=WZ.w.x,wz=WZ.w.z,N=F.N,px=F.px;let ch=F.upd;F.upd=false;let near=1e9;const c=controls.target;
 for(let q=F.L.length-1;q>=0;q--){const i=F.L[q],x=wzX(i),z=wzZ(i);if(wet>0&&F.te[i]>T+3&&Math.random()<wet*.3){F.te[i]=T+Rn(1,3);ch=true;F.rain=1;if(Math.random()<.4)emit('puff',new THREE.Vector3(x,gY(x,z)+.4,z),new THREE.Vector3(Rn(-.2,.2),Rn(.7,1.3),Rn(-.2,.2)),1.4,.45,'#dfe6ea',.5,.97);}
  px[i*4]=Math.max(px[i*4],Math.min(255,(T-F.t0[i])/3.5*255));px[i*4+1]=Math.min(255,Math.max(0,(T-F.t0[i])*150));const d=(x-c.x)**2+(z-c.z)**2;if(d<near)near=d;
  if(T>=F.te[i]){F.L.splice(q,1);F.st[i]=2;px[i*4]=255;px[i*4+3]=0;F.te[i]=T;F.n0++;ch=true;continue;}
  if(F.bud>0&&wet<.1&&T>F.t0[i]+2&&Math.random()<step*.2){let bx=0,bz=0,bs=-1e9;for(let k=0;k<3;k++){const a=Math.random()*TAU,dx=Math.cos(a),dz=Math.sin(a);const s=dx*wx*.6+dz*wz*.6+(F.dir?dx*F.dir.x+dz*F.dir.z:0)+Math.random()*1.6;if(s>bs){bs=s;bx=dx;bz=dz;}}
   if(wzIgnite(wzI(x+bx*1.1,z+bz*1.1))){F.bud--;ch=true;}}}
 F.near=Math.sqrt(near);
 for(let q=F.x.length-1;q>=0;q--){const e=F.x[q];if(wet>.2&&e.t1>T+4){e.t1=T+Rn(2,4);ch=true;}if(T>=e.t1){F.x.splice(q,1);ch=true;}}
 F.k=(F.k||0)+1;if(F.k%3===0)F.tex.needsUpdate=true;if(F.k%4===0)wzFireNear();if(F.k%8===0)wzRegrow(true);
 if(ch)wzFxBuild();if(!F.told&&T>F.t1+3&&F.L.length>3){F.told=1;wzFireNews();}}
function wzRegrow(quiet){const F=WZF,px=F.px;let live=0,ch=false;for(let q=F.B.length-1;q>=0;q--){const i=F.B[q];if(F.st[i]===1){live++;continue;}const e=T-F.te[i],o=i*4,g=px[o+1];if(g>0){px[o+1]=Math.max(0,g-34);ch=true;}if(e>75){const v=255*(1-smooth(75,520,e));if(Math.abs(v-px[o])>=1){px[o]=v;ch=true;}if(v<=1){px[o]=0;px[o+1]=0;F.st[i]=0;F.B.splice(q,1);}}live++;}
 if(ch&&!quiet)F.tex.needsUpdate=true;if(!live&&!F.L.length){F.t1=0;F.trees.clear();}}
/* what stands near the flames: trees, homes, loose things, people */
function wzFlames(x,y,z,s,n,r,h,secs){for(let k=0;k<n&&WZF.x.length<90;k++){const a=Math.random()*TAU,q=Math.random();WZF.x.push({x:x+Math.cos(a)*r*q,y:y+h*(k/n),z:z+Math.sin(a)*r*q,s:s*Rn(.75,1.2),q:Math.random(),t0:T+k*.5,t1:T+secs+Rn(-2,2)});}WZF.upd=true;}
function wzHot(x,z,r){for(let dx=-r;dx<=r;dx++)for(let dz=-r;dz<=r;dz++){const i=wzI(x+dx*1.04,z+dz*1.04);if(i>=0&&WZF.st[i]===1&&T>WZF.t0[i]+2)return i;}return -1;}
function wzFireNear(){const F=WZF;
 if(F.trees.size<7)for(let k=0;k<SCENCOL.length;k++){const s=SCENCOL[k];if(!(s.h>=2.2)||(s.s&&!s.tree)||F.trees.has(k))continue;if(Math.random()<.16&&wzHot(s.x,s.z,1)>=0){F.trees.add(k);const y=gY(s.x,s.z);wzFlames(s.x,y+s.h*.22,s.z,Math.min(2,s.h*.34),9,s.h*.17,s.h*.55,Rn(15,22));for(let a=0;a<6;a++)wzScorch(s.x+Math.cos(a)*1.1,s.z+Math.sin(a)*1.1);if(F.trees.size>=7)break;}}
 for(const h of HOMES.values()){const o=h.owner;if(!o||!o.spec||o.spec.wzd&&o.spec.wzd[0]==='b')continue;const i=wzHot(h.pos.x,h.pos.z,2);if(i<0){if(F.homes.has(h))F.homes.set(h,Math.max(0,F.homes.get(h)-.5));continue;}const v=(F.homes.get(h)||0)+1.2;F.homes.set(h,v);if(v>9&&F.nh<(F.you?6:1)&&W.rain<.3){F.nh++;wzHomeBurn(h);}}
 for(const o of OBJ.list){if(!o.alive||o.g.visible===false)continue;const p=o.g.position;if(o.person){if(o.__wzF>T||o.held||o.air||o.carried||o.spec.incarnate||!o.life)continue;const i=wzHot(p.x,p.z,1);if(i<0)continue;o.__wzF=T+4;if(WZ.line&&WZ.line.parts.includes(o)||o.__fire>T)continue;wzFlee(o,wzX(i),wzZ(i),6,'getting clear of the fire',1);if(Math.random()<.25)wzTalk(o,'fire');}
  else if(o.creature){if(o.__wzF>T)continue;const i=wzHot(p.x,p.z,1);if(i>=0){o.__wzF=T+3;wzShoo(o,wzX(i),wzZ(i));}}
  else if(!o.__wzB&&WZB.dry.test(o.spec.name||'')&&wzHot(p.x,p.z,0)>=0){o.__wzB=1;const s=o.size||{x:1,y:1,z:1};wzFlames(p.x,p.y,p.z,clamp(s.y,.6,1.5),4,Math.min(1,s.x*.4),s.y*.5,Rn(8,12));setTimeout(()=>{o.__wzB=0;},9e4);}}
 if(T>F.lineT&&!WZ.line&&F.L.length>4&&W.rain<.25){F.lineT=T+14;wzLineStart();}
 if(KS.mode==='normal'&&!S.dead&&!KS.sleeping&&!KS.riding&&!INC.on&&!KS.cur&&!KS.queue.length&&T>(F.jobT||0)&&chatterOK()){const i=wzHot(KS.pos.x,KS.pos.z,2);if(i>=0){F.jobT=T+12;const x=wzX(i),z=wzZ(i),a=Math.atan2(KS.pos.x-x,KS.pos.z-z);Q(...toStand(),A.walk(KS.pos.x+Math.sin(a)*4,KS.pos.z+Math.cos(a)*4,.4,true),A.fn(()=>facePoint(new THREE.Vector3(x,0,z))));}}}
function wzScorch(x,z){const F=WZF,i=wzI(x,z);if(i<0||F.st[i])return;F.st[i]=2;F.te[i]=T;F.px[i*4]=200;F.B.push(i);}
function wzPlace(){return WZF.you?'The god set fire to the grass':'A wildfire broke out';}
function wzFireNews(){const F=WZF;try{addEvent(wzPlace()+' and it is spreading.');if(!F.you)note('🔥 A wildfire is creeping across the grass.');const L=wzNear(F.src.x,F.src.z,24,o=>tFree(o)&&!isBaby(o));if(L[0])wzTalk(L[0],'fire',true);if(L[2])setTimeout(()=>{if(L[2].alive)wzTalk(L[2],'water',true);},2600);
  if(chatterOK())reactAI((F.you?'The god has just set the grass on fire':'A wildfire has broken out')+'. It is creeping across the meadow, and the villagers are running for water.',.3,true);}catch(e){softErr('fire news',e);}}
function wzFireOver(){const F=WZF;F.told=2;F.trees.clear();F.homes.clear();F.bud=0;for(const i of F.B)F.px[i*4+1]=Math.min(F.px[i*4+1],90);const how=F.byLine>3?'The villagers passed buckets from hand to hand and put it out.':F.rain?'The rain put it out.':'It burned itself out.';
 const t=(F.you?'The god set fire to the grass. ':'A wildfire crossed the meadow. ')+how+(F.nh?' '+(F.nh>1?F.nh+' homes were':'One home was')+' scorched, and the neighbours will mend '+(F.nh>1?'them.':'it.'):'');if(F.n0+F.nh*20>18)drama(t,F.nh>0||F.n0>60,'🔥');else addEvent(t);
 try{if(DIS.on==='fire')DIS.on=null;}catch(e){}wzAfter('fire');saveSoon();}
function wzQuench(x,z,r){let n=0;for(const i of WZF.L){const d=Math.hypot(wzX(i)-x,wzZ(i)-z);if(d<r&&WZF.te[i]>T+2.6){WZF.te[i]=T+Rn(1.4,2.4);n++;if(n<5)emit('puff',new THREE.Vector3(wzX(i),gY(wzX(i),wzZ(i))+.5,wzZ(i)),new THREE.Vector3(Rn(-.2,.2),Rn(.8,1.5),Rn(-.2,.2)),1.6,.55,'#e6ecef',.5,.97);}}for(const e of WZF.x)if(Math.hypot(e.x-x,e.z-z)<r+.6&&e.t1>T+3){e.t1=T+Rn(1.5,3);n++;}if(n)WZF.upd=true;return n;}

/* ---------- a chain of people passing buckets from the water to the flames ---------- */
Object.assign(LP,{
 wzpass(o,B,ax,v,el,w){const s=Math.sin(el*2.6+o.id)*.75;for(const n of ['spine_01','spine_02'])if(B[n])rotWorld(B[n],v.up,-s*.3*w);lpArm(B,ax,'r',lpV(v,.55,-.7,.2+s*.4),lpV(v,.8,-.25,-.1+s*.7),w);lpArm(B,ax,'l',lpV(v,.55,-.7,-.2+s*.4),lpV(v,.8,-.25,.1+s*.7),w);},
 wzthrow(o,B,ax,v,el,w){const k=el<.35?el/.35:Math.max(0,1-(el-.35)/.45),u=-.75+k*1.15;lpArm(B,ax,'r',lpV(v,.7,u,.18),lpV(v,.9,u+.25,-.05),w);lpArm(B,ax,'l',lpV(v,.7,u,-.18),lpV(v,.9,u+.25,.05),w);if(B.spine_02)rotWorld(B.spine_02,v.right,(.25-k*.3)*w);if(el>.95)lpSet(o,'wzpass');},
 wzcover(o,B,ax,v,el,w){for(const n of ['spine_01','spine_02','spine_03'])if(B[n])rotWorld(B[n],v.right,.2*w);if(B.Head)rotWorld(B.Head,v.right,.3*w);lpArm(B,ax,'r',lpV(v,.55,.62,.35),lpV(v,-.1,.55,-.75),w);lpArm(B,ax,'l',lpV(v,.55,.62,-.35),lpV(v,-.1,.55,.75),w);},
 wzhandl(o,B,ax,v,el,w){lpArm(B,ax,'l',lpV(v,.08,-.82,-.42),lpV(v,.12,-.72,-.5),w);},
 wzhandr(o,B,ax,v,el,w){lpArm(B,ax,'r',lpV(v,.05,-.15,.75),lpV(v,.08,.55,.6),w);}
});
function wzNear(x,z,r,f){return people().filter(o=>Math.hypot(o.g.position.x-x,o.g.position.z-z)<r&&(!f||f(o))).sort((a,b)=>Math.hypot(a.g.position.x-x,a.g.position.z-z)-Math.hypot(b.g.position.x-x,b.g.position.z-z));}
function wzWater(x,z){const c=[];if(TOWNG.well){const w=town().spots.well;c.push({x:w.x,z:w.z,r:1.1});}c.push({x:POND.pos.x,z:POND.pos.z,r:(POND.rEff||POND.r)+.35},{x:LAKE.pos.x,z:LAKE.pos.z,r:LAKE.r+.4});let b=null,bd=1e9;for(const w of c){const d=Math.hypot(w.x-x,w.z-z)-w.r;if(d<bd){bd=d;b=w;}}const a=Math.atan2(x-b.x,z-b.z);return {x:b.x+Math.sin(a)*b.r,z:b.z+Math.cos(a)*b.r,d:bd};}
function wzFront(w){let b=-1,bd=1e9;for(const i of WZF.L){const d=(wzX(i)-w.x)**2+(wzZ(i)-w.z)**2;if(d<bd){bd=d;b=i;}}return b;}
function wzLineStart(){const F=WZF,s=F.L[Math.floor(F.L.length/2)];const w=wzWater(wzX(s),wzZ(s));const b=wzFront(w);if(b<0)return;const fx=wzX(b),fz=wzZ(b),d=Math.hypot(fx-w.x,fz-w.z);if(d>42)return;const n=clamp(Math.round(d/2)+1,3,11);
 const P=wzNear((w.x+fx)/2,(w.z+fz)/2,38,o=>evFree(o)&&!isKid(o)&&!(o.spec.years>70)).slice(0,n);if(P.length<3)return;const E=WZ.line={over:false,parts:[],label:'passing buckets',w,fx,fz,t0:T,re:T+5,u:0,m:[],k:0};
 P.sort((a,b)=>(a.g.position.x-w.x)**2+(a.g.position.z-w.z)**2-(b.g.position.x-w.x)**2-(b.g.position.z-w.z)**2);for(const o of P)evOwn(E,o,'passing buckets to the fire');for(let i=0;i<3;i++){const m=makeProp('bucket');m.scale.setScalar(1.15);m.visible=false;scene.add(m);E.m.push(m);}wzLineAim(E);wzTalk(P[0],'line',true);}
function wzLineAim(E){const n=E.parts.length,dx=E.fx-E.w.x,dz=E.fz-E.w.z,d=Math.hypot(dx,dz)||1,k=Math.max(.1,(d-1.9)/d);E.P=E.parts.map((o,i)=>{const f=n<2?1:i/(n-1),s=(i%2?.32:-.32);return {x:E.w.x+dx*k*f-dz/d*s,z:E.w.z+dz*k*f+dx/d*s};});E.parts.forEach((o,i)=>{const p=E.P[i];if(Math.hypot(o.g.position.x-p.x,o.g.position.z-p.z)>.5)npcGo(o,p.x,p.z,true);});}
function wzLineTick(dt){const E=WZ.line;if(!E)return;const n0=E.parts.length;E.parts=E.parts.filter(o=>{if(o.alive&&!o.held&&!o.air&&!o.carried&&o.__ev===E&&o.life&&!(o.dying>0))return true;if(o.__ev===E&&!o.held&&!o.air)evRelease(o);else if(o.__ev===E)o.__ev=null;return false;});
 const F=WZF;if(E.parts.length<2||T-E.t0>150||!F.L.length||W.rain>.5){const won=!F.L.length&&E.parts.length>=2;wzLineEnd(won);return;}
 if(E.parts.length!==n0)wzLineAim(E);
 if(T>E.re){E.re=T+4;const b=wzFront(E.w);if(b>=0){const x=wzX(b),z=wzZ(b);if(Math.hypot(x-E.fx,z-E.fz)>1.2){E.fx=x;E.fz=z;wzLineAim(E);}}}
 let ready=0;const n=E.parts.length;for(let i=0;i<n;i++){const o=E.parts[i],p=E.P[i];if(!p)continue;const d=Math.hypot(o.g.position.x-p.x,o.g.position.z-p.z);if(d<.6||(!o.target&&d<1.2)){ready++;if(o.target){o.target=null;}o.run=false;o.lifeAnim='idle';evFace(o,i%2?E.w.x:E.fx,i%2?E.w.z:E.fz);if(i===n-1)evFace(o,E.fx,E.fz);if(!o.lpose)lpSet(o,'wzpass');}else{if(o.lpose)o.lpose=null;if(!o.target)npcGo(o,p.x,p.z,true);}}
 const go=ready>=Math.max(2,n*.7);if(!go){for(const m of E.m)m.visible=false;return;}E.u+=dt*.24;
 for(let k=0;k<3;k++){const m=E.m[k],u=(E.u+k/3)%1,q=u*(n-1),i=Math.min(n-2,Math.floor(q)),f=q-i,a=E.parts[i].g.position,b=E.parts[i+1].g.position,s=smooth(.15,.85,f);m.visible=true;m.position.set(lerp(a.x,b.x,s),lerp(a.y,b.y,s)+.98+Math.sin(s*Math.PI)*.16,lerp(a.z,b.z,s));m.rotation.z=Math.sin(s*Math.PI*2)*.25;}
 const c=Math.floor(E.u*3);if(c!==E.k){E.k=c;const o=E.parts[n-1],p=o.g.position;lpSet(o,'wzthrow');o.__lpT=T;const nb=wzFront(p);if(nb>=0&&Math.hypot(wzX(nb)-p.x,wzZ(nb)-p.z)<5){E.fx=wzX(nb);E.fz=wzZ(nb);}const dx=E.fx-p.x,dz=E.fz-p.z,d=Math.hypot(dx,dz)||1;setTimeout(()=>{if(!o.alive||E.over)return;for(let i=0;i<15;i++)emit('drop',new THREE.Vector3(p.x+dx/d*.5,p.y+1.15,p.z+dz/d*.5),new THREE.Vector3(dx/d*Rn(2,4.2)+Rn(-.6,.6),Rn(1.4,2.8),dz/d*Rn(2,4.2)+Rn(-.6,.6)),Rn(.5,.8),Rn(.06,.12),'#bfe4ff',0,.98);try{sfxAt('splash',.35,p);}catch(e){}const q=wzQuench(E.fx,E.fz,2.4);F.byLine+=q;F.bud=Math.max(0,F.bud-4);},340);}}
function wzLineEnd(won){const E=WZ.line;if(!E)return;WZ.line=null;E.over=true;for(const m of E.m){scene.remove(m);m.traverse(q=>{if(q.isMesh){q.geometry.dispose();q.material.dispose();}});}for(const o of E.parts){o.lpose=null;evRelease(o);if(won&&o.alive&&!o.held&&!o.air){lpSet(o,'cheer');o.__lpEnd=T+Rn(1.6,2.8);}}if(won&&E.parts[0])wzTalk(E.parts[0],'won',true);
 for(let i=1;i<E.parts.length;i++){try{bondAdd(E.parts[i-1],E.parts[i],3);}catch(e){}}WZF.lineT=T+10;}

/* ---------- homes: torn roofs and scorched walls stay the owner's, and are mended by hand ---------- */
function wzRoof(g){let b=null;g.traverse(m=>{if(!b&&m.isMesh&&m.geometry&&m.geometry.type==='ConeGeometry'&&m.geometry.parameters&&m.geometry.parameters.radius>=1)b=m;});return b;}
function wzDress(h){const o=h&&h.owner,d=o&&o.spec&&o.spec.wzd,g=h&&h.g;if(!g)return;const U=g.userData;const r=U.wzR===undefined?(U.wzR=wzRoof(g)):U.wzR;
 if(r&&!r.userData.wz0)r.userData.wz0={p:r.position.clone(),q:r.rotation.clone(),s:r.scale.clone()};
 if(!d){if(r&&r.userData.wz0){r.position.copy(r.userData.wz0.p);r.rotation.copy(r.userData.wz0.q);r.scale.copy(r.userData.wz0.s);}if(U.wzM){for(const [m,c] of U.wzM)m.color.copy(c);U.wzM=null;}h.wz=0;return;}
 const k=1-clamp(d[1]||0,0,1);h.wz=1;
 if(d[0]!=='b'&&r){const z=r.userData.wz0,s=(o.id%2?1:-1);r.rotation.set(z.q.x+.13*k,z.q.y,z.q.z+.2*k*s);r.position.set(z.p.x+.22*k*s,z.p.y-.06*k,z.p.z+.14*k);r.scale.set(z.s.x,z.s.y*(1-.12*k),z.s.z);}
 if(d[0]==='b'){if(!U.wzM){U.wzM=[];const seen=new Set();g.traverse(m=>{if(m.isMesh&&m.material&&m.material.color&&!Array.isArray(m.material)&&!m.material.userData.mgh&&!(m.material.emissive&&m.material.emissive.getHex())&&!seen.has(m.material)&&!m.material.vertexColors){seen.add(m.material);U.wzM.push([m.material,m.material.color.clone()]);}});}const q=1-.8*k;for(const [m,c] of U.wzM)m.color.copy(c).multiplyScalar(q);}}
function wzHurt(h,k){const o=h.owner;if(!o||!o.spec||o.spec.wzd)return false;o.spec.wzd=[k,0,NOW()];wzDress(h);WZ.hurt=1;saveSoon();return true;}
function wzHomeBurn(h){const o=h.owner,p=h.pos,y=gY(p.x,p.z),big=(h.lvl||0)>=3;wzFlames(p.x,y+.5,p.z,big?1.7:1.35,12,1.1,big?1.4:1.2,20);const s=o.spec;const old=s.wzd;s.wzd=null;void(s.wzd=undefined);setTimeout(()=>{const r=HOMES.get(o.id);if(r&&o.alive){if(old)void(s.wzd=undefined);wzHurt(r,'b');}},7000);
 for(const q of homeFolk(h))if(q.alive&&q.life&&!q.held&&!q.air&&!q.carried&&Math.hypot(q.g.position.x-p.x,q.g.position.z-p.z)<2.6){if(q.__ev||q.__pair||q.__story)continue;wzFlee(q,p.x,p.z,5.5,'getting out of the burning house',1);}
 if(o.alive&&Math.hypot(o.g.position.x-p.x,o.g.position.z-p.z)<20)wzTalk(o,'home',true);}
{const f=buildHome;buildHome=function(o){const r=f.apply(this,arguments);try{if(r&&o.spec&&o.spec.wzd)wzDress(r);}catch(e){softErr('torn home',e);}return r;};}
function wzMendTick(){if(RT<(WZ.mt||0))return;WZ.mt=RT+4;const M=WZ.mend;if(M){const o=M.o,h=HOMES.get(M.id);const bad=!o.alive||o.held||o.air||o.__ev!==M||!h||!h.owner.spec.wzd||T>M.end||WZ.sh||(W.night||0)>.75;
   if(bad){M.over=true;o.lpose=null;if(o.__ev===M&&!o.held&&!o.air)evRelease(o);else if(o.__ev===M)o.__ev=null;WZ.mend=null;WZ.mn=RT+Rn(35,90);}
   else if(!M.at){if(Math.hypot(o.g.position.x-M.x,o.g.position.z-M.z)<.7||!o.target){M.at=1;o.target=null;o.lifeAnim='idle';evFace(o,h.pos.x,h.pos.z);try{vlProp(o,'hammer');}catch(e){}lpSet(o,'hammer');}}
   else{if(Math.random()<.5)try{sfxAt('chop',.18,o.g.position);}catch(e){}if(!o.lpose)lpSet(o,'hammer');}}
 if(!WZ.hurt)return;let any=0,pick0=null;const now=NOW();for(const h of HOMES.values()){const o=h.owner,d=o&&o.spec&&o.spec.wzd;if(!d){if(h.wz)wzDress(h);continue;}any++;if(!Array.isArray(d)){void(o.spec.wzd=undefined);continue;}const gap=clamp(now-(d[2]||now),0,3*864e5);d[2]=now;const here1=M&&M.id===o.id&&M.at;d[1]=(d[1]||0)+gap/(here1?4.5*6e4:9*36e5);
   if(d[1]>=1){void(o.spec.wzd=undefined);wzDress(h);addEvent((o.spec.name||'Someone')+'\'s '+((h.lvl||0)>=3?'house':'tent')+' is mended'+(here1&&M.o!==o?' with '+(M.o.spec.name||'a neighbour')+'\'s help':'')+'.');try{for(let i=0;i<10;i++)emit('puff',new THREE.Vector3(h.pos.x+Rn(-1,1),gY(h.pos.x,h.pos.z)+Rn(.4,1.8),h.pos.z+Rn(-1,1)),new THREE.Vector3(Rn(-.4,.4),Rn(.2,.7),Rn(-.4,.4)),.9,.1,'#e0d2b4',0,.93);}catch(e){}saveSoon();}else{wzDress(h);if(!pick0||Math.random()<.35)pick0=h;}}
 WZ.hurt=any;if(!WZ.mend&&pick0&&!WZ.ev&&!WZF.L.length&&RT>(WZ.mn||0)&&(W.night||0)<.5&&W.rain<.5){WZ.mn=RT+12;const o0=pick0.owner,p=pick0.pos;const c=wzNear(p.x,p.z,45,o=>evFree(o)&&!isKid(o));const o=c.find(q=>q===o0)||c.find(q=>q.spec.partner&&q.spec.partner===o0.spec.name)||c.find(q=>{try{return bldHand(q);}catch(e){return false;}})||c[0];if(!o)return;
  const a=Math.atan2(-p.x,-p.z)+(Math.random()<.5?1.35:-1.35),R=(pick0.lvl||0)>=3?1.35:1.25;const E=WZ.mend={over:false,parts:[],label:'mending a home',o,id:o0.id,x:p.x+Math.sin(a)*R,z:p.z+Math.cos(a)*R,end:T+Rn(60,110),at:0};evOwn(E,o,o===o0?'mending the roof':'helping '+(o0.spec.name||'a neighbour').split(' ')[0]+' mend the roof');npcGo(o,E.x,E.z);if(o!==o0)try{bondAdd(o,o0,6);}catch(e){}}}

/* ---------- people: run home, step outside, get clear, take a child by the hand, talk about it ---------- */
const WZ_KEEP=['sleep','jail','birth','birthwait','arrest','crime','crimeflee','event','carried'];
function wzCan(o){return !!(o&&o.alive&&o.person&&o.life&&!o.__sea&&!o.held&&!o.air&&!o.downT&&!o.carried&&!o.__pair&&!o.__story&&!o.__ev&&!o.talking&&!o.spec.incarnate&&!isBaby(o)&&!(o.dying>0)&&o.g.visible!==false&&!WZ_KEEP.includes(o.life.act)&&!(o.spec.sickUntil>NOW()));}
const WZL={fire:['Fire! Fire in the grass!','The grass is burning!','Get back from it, get back!','I can smell smoke.','It\'s coming this way!'],water:['Buckets! Bring the buckets!','To the water, quick!','Everyone who can carry, come with me!'],line:['Make a line! Pass them along!','Hand to hand, don\'t spill it!','Keep them coming!'],won:['It\'s out! It\'s really out!','We did that. All of us.','Look at that. Not a spark left.'],home:['My home!','Everything I have is in there!','Somebody help me!'],
 tor:['Look at the sky. Look at it!','It\'s coming down out of the clouds!','Run! Don\'t stop to look, run!','Hold on to something!','Get inside, get inside!'],lift:['Whoa, whoa, put me down!','I\'m flying! I\'m flying!','Not like this!','Somebody catch me!'],land:['I\'m all right. I think I\'m all right.','Did you see me up there?','The ground. I love the ground.','I could see the whole valley.'],
 hur:['That\'s no ordinary storm. Everyone in!','Close the shutters!','Come on, little legs, quicker!','Is everybody in?'],eye:['It stopped. Why did it stop?','I can see blue sky. Right up there.','Don\'t go far. It isn\'t over.'],hail:['Ow! Stones from the sky!','Cover your head!','That one was as big as an egg!'],bliz:['I can\'t see my own hands.','Stay close to me!','Inside, before we freeze!'],heat:['I could fry an egg on that rock.','Is there any shade left?','My feet are cooking.'],quake:['The ground! The ground is moving!','Everybody out!','Away from the walls!','Did you feel that?'],
 stars:['There! And there! Another one!','Quick, make a wish.','The sky is falling down so gently.'],aur:['The sky is dancing.','Green, and purple. What is that?','I have never seen anything like it.'],bow:['A rainbow! Look!','Somebody up there is in a good mood.'],after:['Is everyone here? Count the children.','Let\'s see what\'s left standing.','Well. We\'re still here.','I\'ll be telling this one for years.','Come, we\'ll help whoever needs it.']};
function wzTalk(o,k,force){const L=WZL[k];if(!L||!o||!o.alive||isBaby(o))return;const c=L.filter(t=>!WZ.said.includes(t));if(!c.length&&!force)return;const t=pick(c.length?c:L);WZ.said.push(t);if(WZ.said.length>26)WZ.said.splice(0,WZ.said.length-26);try{npcSay(o,t,2.8,!!force);}catch(e){}}
function wzFlee(o,fx,fz,d,label,run){const p=o.g.position,l=o.life;if(!l||l.act==='jail')return;const a=Math.atan2(p.x-fx,p.z-fz)+Rn(-.5,.5),q=wzSafe(p.x+Math.sin(a)*d,p.z+Math.cos(a)*d);try{npcLeave(o);}catch(e){}if(o.seated)o.seated=false;l.act='stroll';l.stage='go';l.with=null;l.wait=T;o.lpose=null;vSetGo(o,q.x,q.z,label,!!run);}
function wzShoo(o,fx,fz){if(o.move==='none'||o.held||o.oheld||o.oair||KS.riding===o||OWNS.ride.has(o.id)||OWNS.carry.has(o.id))return;const p=o.g.position,a=Math.atan2(p.x-fx,p.z-fz)+Rn(-.4,.4);o.target=new THREE.Vector3(p.x+Math.sin(a)*8,0,p.z+Math.cos(a)*8);o.run=true;o.t=4;}
/* a free bit of ground near a place: not water, not a wall, a tree or somebody's tent */
function wzSafe(x,z){let bx=x,bz=z;for(let k=0;k<26;k++){const a=k*2.4,r=k?.6+k*.22:0;bx=x+Math.cos(a)*r;bz=z+Math.sin(a)*r;const R=Math.hypot(bx,bz);if(R>WR-3){bx*=(WR-3)/R;bz*=(WR-3)/R;}if(wzWet(bx,bz)||Math.hypot(bx-CAMP.pos.x,bz-CAMP.pos.z)<1.8)continue;let ok=true;for(const h of HOMES.values())if(Math.abs(h.pos.x-bx)<2.4&&Math.abs(h.pos.z-bz)<2.4){ok=false;break;}if(ok)for(const s of SCENCOL)if((s.x-bx)**2+(s.z-bz)**2<((s.r||.5)+.55)**2){ok=false;break;}if(ok)try{if(bldAt(bx,bz,.7))ok=false;}catch(e){}if(ok)return {x:bx,z:bz};}return {x:bx,z:bz};}
function wzIn(o,wait){const l=o.life;try{npcLeave(o);}catch(e){}if(o.seated)o.seated=false;o.target=null;l.stage='idle';l.act=null;l.with=null;l.wait=T+wait;o.forcePlan='shelter';}
function wzIndoors(cover){WZ.sh=1;WZ.cov=cover||0;wzBoats();try{if(VLF.ev)evEnd(VLF.ev,true);for(const g of [...VLF.games])evEnd(g,true);}catch(e){}const P=people(),by=new Map();for(const o of P)if(o.spec.name)by.set(o.spec.name,o);WZ.hands=WZ.hands||[];
 const c=controls.target,L=P.filter(o=>wzCan(o)&&o.life.act!=='shelter').sort((a,b)=>Math.hypot(a.g.position.x-c.x,a.g.position.z-c.z)-Math.hypot(b.g.position.x-c.x,b.g.position.z-c.z));WZ.inQ=[];const led=new Set();
 for(const k of L){if(!isKid(k)||WZ.hands.length>=8||led.has(k))continue;const p=famParents(k).map(n=>by.get(n)).find(q=>q&&wzCan(q)&&!led.has(q)&&Math.hypot(q.g.position.x-k.g.position.x,q.g.position.z-k.g.position.z)<26)||L.find(q=>!isKid(q)&&!led.has(q)&&Math.hypot(q.g.position.x-k.g.position.x,q.g.position.z-k.g.position.z)<9);if(!p)continue;const d=npcDoor(k);if(Math.hypot(d.x-k.g.position.x,d.z-k.g.position.z)<4)continue;
  const E={over:false,parts:[],label:'taking a child home',p,k,st:0,t:T,x:d.x,z:d.z,n:0};evOwn(E,p,'bringing '+(k.spec.name||'a child').split(' ')[0]+' home');evOwn(E,k,'holding on to a hand');led.add(p);led.add(k);npcGo(p,k.g.position.x,k.g.position.z,true);WZ.hands.push(E);}
 for(const o of L)if(!led.has(o))WZ.inQ.push(o);}
function wzHandsTick(){const H=WZ.hands;if(!H||!H.length)return;for(let i=H.length-1;i>=0;i--){const E=H[i],p=E.p,k=E.k,ok=[p,k].every(o=>o.alive&&!o.held&&!o.air&&!o.carried&&o.__ev===E);const a=p.g.position,b=k.g.position,d=Math.hypot(a.x-b.x,a.z-b.z);
  if(!ok||T-E.t>34||(E.st===1&&Math.hypot(a.x-E.x,a.z-E.z)<1.5)){H.splice(i,1);E.over=true;for(const o of [p,k]){o.lpose=null;if(o.__ev===E){if(o.held||o.air||!o.alive)o.__ev=null;else{evRelease(o);if(WZ.sh)wzIn(o,Rn(.1,.4));}}}continue;}
  if(E.st===0){if(d<1){E.st=1;lpSet(p,'wzhandl');lpSet(k,'wzhandr');npcGo(p,E.x,E.z,true);}else if((E.n=(E.n+1)%3)===0||!p.target)npcGo(p,b.x,b.z,true);}
  else{if(!p.target)npcGo(p,E.x,E.z,true);const yw=p.g.rotation.y,sx=a.x+Math.cos(yw)*.52+Math.sin(yw)*.15,sz=a.z-Math.sin(yw)*.52+Math.cos(yw)*.15;if(Math.hypot(sx-b.x,sz-b.z)>.25)npcGo(k,sx+Math.sin(yw)*.7,sz+Math.cos(yw)*.7,true);}}}
/* the boats come in and nobody puts out while any of it is on */
function wzRough(){const E=WZ.ev;return !!(WZ.sh||E&&/^(tor|hur|hail|bliz|quake)$/.test(E.k));}
{const f=bchOpen;bchOpen=function(){return wzRough()?false:f.apply(this,arguments);};}
function wzBoats(){try{for(const b of BCH.boats){if(b.st==='call'||b.st==='board'){b.asked=0;for(const q of b.crew.slice())bchFree(q,.5);if(b.jOn)bchJobOut(b);bchMoor(b);}else bchHome(b);}}catch(e){softErr('boats in',e);}}
/* Job has sense too: when it turns rough he drops what he is about, runs home or to the nearest roof and stays down until it is over. What the player tells him goes first */
function wzJobSpot(){const p=KS.pos,H=rtnJobHome();if(H&&Math.hypot(H.x-p.x,H.z-p.z)<130){if(H.k==='b')return bldWorld(H.B,1.3,1.35);const d=rtnJobDoor(H),l=Math.hypot(H.x-d.x,H.z-d.z)||1;return {x:d.x+(H.z-d.z)/l*.8,z:d.z-(H.x-d.x)/l*.8,fx:H.x,fz:H.z};}
 let b=null,bd=70*70;for(const h of HOMES.values()){const d=(h.pos.x-p.x)**2+(h.pos.z-p.z)**2;if(d<bd){bd=d;b=h.pos;}}if(!b)return null;const r=Math.hypot(b.x,b.z)||1;return {x:b.x-b.x/r*1.8+b.z/r*.8,z:b.z-b.z/r*1.8-b.x/r*.8,fx:b.x,fz:b.z};}
function wzJobTick(){const j=WZ.jb;if(!WZ.sh){if(j){WZ.jb=null;if(j.at&&KS.mode==='normal'&&KS.base==='kneel'&&!KS.sleeping&&!KS.queue.length)Q(A.wait(Rn(1,4)),...toStand(),A.g('lookaround'));}return;}
 if(window.__NOAUTO&&!WZ.test||KS.mode!=='normal'||S.dead||KS.sleeping||KS.riding||KS.fight||KS.convo||KS.carry||INC.on||DRM.on||SPACE.on||(SPACE.alt||0)>2||playerChatting()||T-lastUser<20)return;
 if(!j||j.ev!==WZ.ev){const s=wzJobSpot();WZ.jb=Object.assign({ev:WZ.ev,n:0,at:0,no:!s},s||{});if(s){clearQ();KS.seat=null;BCH.trip=null;setEmotion('scared',1,25);}return;}
 if(j.no)return;KS.nextAuto=Math.max(KS.nextAuto,T+7);if(KS.cur||KS.queue.length)return;const d=Math.hypot(KS.pos.x-j.x,KS.pos.z-j.z);
 if(d>2.2){if(j.n++<5)Q(...toStand(),A.walk(j.x,j.z,.4,true));else j.no=1;}else if(KS.base!=='kneel'){j.at=1;Q(A.fn(()=>{if(j.fx!=null)facePoint(new THREE.Vector3(j.fx,0,j.fz));}),A.wait(.5),A.base('kneel'));}}
{const f=activity;activity=function(){try{const j=WZ.jb,E=WZ.ev;if(j&&!j.no&&WZ.sh&&E&&KS.mode==='normal'&&!KS.riding&&!KS.sleeping&&!S.dead)return (j.at?'sheltering from the ':'running home from the ')+(WZN[E.k]||'storm').toLowerCase();}catch(e){}return f.apply(this,arguments);};}
function wzOutAgain(){WZ.sh=0;WZ.cov=0;WZ.inQ=null;for(const o of people()){if(!o.life)continue;if(o.forcePlan==='shelter')o.forcePlan=null;if(o.life.act==='shelter')o.life.until=Math.min(o.life.until||1e9,T+Rn(1,13));}}
/* nobody keeps a pose, a hold or an odd height once it is over */
function wzSweep(){for(const o of OBJ.list){if(!o.alive)continue;if(o.person){if(o.lpose&&/^wz/.test(o.lpose)&&!(o.__ev&&!o.__ev.over))o.lpose=null;if(o.air&&o.air.wz&&!WZ.cap.includes(o.air.wz)){o.air=null;npcResume(o,1);}}else if(o.oair&&o.oair.wz&&!WZ.cap.includes(o.oair.wz))o.oair.wz=null;}}
{const f=npcPlan;npcPlan=function(o){const forced=!!o.forcePlan,a=f.apply(this,arguments);try{if(!forced&&WZ.sh&&o.person&&!o.spec.incarnate&&!WZ_KEEP.includes(a))return 'shelter';}catch(e){}return a;};}
{const f=npcDoor;npcDoor=function(o){if(WZ.sh&&o&&o.spec&&!o.spec.home&&o.g){const p=o.g.position;let b=null,bd=1e9;for(const h of HOMES.values()){const d=(h.pos.x-p.x)**2+(h.pos.z-p.z)**2;if(d<bd){bd=d;b=h;}}if(b&&bd<2500){const r=Math.hypot(b.pos.x,b.pos.z)||1;return {x:b.pos.x-b.pos.x/r*1.9,z:b.pos.z-b.pos.z/r*1.9};}}return f.apply(this,arguments);};}

/* ---------- who the tornado lifts: carried round, turned about, and set down on their feet ---------- */
function wzCatch(o,ev){const p=o.g.position,c={o,t:0,dur:Rn(4.2,7),a:Math.atan2(p.z-ev.z,p.x-ev.x),r:Math.hypot(p.x-ev.x,p.z-ev.z),h:0,cx:ev.x,cz:ev.z,ev,top:Rn(2.6,6.2),y0:p.y,land:null,sp:Rn(-2.4,2.4),kd:0};
 if(o.person){try{npcUnsettle(o);}catch(e){}o.air={v:new THREE.Vector3(),sx:0,sz:0,thrown:false,wz:c};o.lpose=null;if(ev.nT===undefined)ev.nT=0;ev.nT++;if(ev.names.length<3&&o.spec.name)ev.names.push(o.spec.name);if(Math.random()<.4)setTimeout(()=>wzTalk(o,'lift'),500);}
 else{o.oair={v:new THREE.Vector3(),spin:null,drop:true,wz:c};o.target=null;}WZ.cap.push(c);try{sfxAt('whoosh',.5,p);}catch(e){}}
function wzCarry(c,dt){const o=c.o,ev=c.ev,p=o.g.position;c.t+=dt;const on=WZ.ev===ev&&!ev.over;if(on){c.cx=ev.x;c.cz=ev.z;}else if(c.t<c.dur*.72)c.t=c.dur*.72;
 const f=c.t/c.dur;if(!c.land&&f>=.7)c.land=wzSafe(c.cx+Math.cos(c.a+1.6)*(on?4.6:3),c.cz+Math.sin(c.a+1.6)*(on?4.6:3));
 const up=smooth(0,.4,f);c.a+=dt*(4.6-c.r*.35);c.r+=((.9+c.top*.34)-c.r)*Math.min(1,dt*1.6);
 let x=c.cx+Math.cos(c.a)*c.r,z=c.cz+Math.sin(c.a)*c.r,h=c.top*up+Math.sin(c.t*3)*.25*up;
 if(c.land){const k=smooth(.7,1,f);if(!c.fx){c.fx=p.x;c.fz=p.z;c.fy=p.y;}x=lerp(c.fx+(x-c.fx)*(1-k),c.land.x,k);z=lerp(c.fz+(z-c.fz)*(1-k),c.land.z,k);const gy=gY(x,z);p.set(x,Math.max(gy+.02,lerp(c.fy,gY(c.land.x,c.land.z)+.12,k*k*(3-2*k))),z);}
 else p.set(x,gY(x,z)+h,z);
 const lean=(1-smooth(.75,1,f))*up;o.g.rotation.y+=dt*(3.2*lean+.2);o.g.rotation.x=Math.sin(c.t*2.3+c.sp)*.55*lean;o.g.rotation.z=Math.cos(c.t*1.9+c.sp)*.5*lean;
 if(o.person&&o.amap&&o.curA!==o.amap.flail)playObj(o,'flail');
 if(c.t>=c.dur){p.x=c.land.x;p.z=c.land.z;p.y=gY(p.x,p.z);wzDrop(c);}}
function wzDrop(c){const o=c.o,i=WZ.cap.indexOf(c);if(i>=0)WZ.cap.splice(i,1);try{dust(o.g.position.clone(),6);}catch(e){}if(o.person){o.air=null;npcResume(o,Rn(1.2,2.6));o.__wzF=T+14;if(Math.random()<.5)setTimeout(()=>{if(!o.air&&!o.held)wzTalk(o,'land');},900);}else{o.oair=null;o.g.rotation.x=0;o.g.rotation.z=0;o.g.position.y=gY(o.g.position.x,o.g.position.z);o.__wzF=T+9;o.t=2;}}
{const f=npcPhys;npcPhys=function(o,dt){if(o.air&&o.air.wz&&!o.held){const c=o.air.wz;if(!WZ.cap.includes(c)){o.air=null;npcResume(o,1);return;}wzCarry(c,dt);return;}return f.apply(this,arguments);};}
{const f=objPhys;objPhys=function(o,dt){if(o.oair&&o.oair.wz&&!o.oheld){const c=o.oair.wz;if(!WZ.cap.includes(c)){o.oair.wz=null;return;}wzCarry(c,dt);return;}return f.apply(this,arguments);};}
function wzLoose(o){return movable(o)&&!objHeavy(o)&&!o.oheld&&!o.oair&&!o.held&&!o.carried&&!OWNS.ride.has(o.id)&&!OWNS.carry.has(o.id)&&o.g.visible!==false&&!(o.__wzF>T);}
function wzHomeAt(x,z,r){for(const h of HOMES.values())if(Math.abs(h.pos.x-x)<r&&Math.abs(h.pos.z-z)<r)return h;return null;}

/* ---------- the big ones, each with its beginning, its middle and its end ---------- */
const WZE={
 tor:{dur:70,start(E){if(E.x==null){const a=Math.random()*TAU;E.x=Math.cos(a)*vilR()*.8;E.z=Math.sin(a)*vilR()*.8;}E.tx=E.nat?CAMP.pos.x+Rn(-14,14):E.x;E.tz=E.nat?CAMP.pos.z+Rn(-14,14):E.z;E.vx=E.vz=0;E.names=[];E.torn=0;E.F=wzFunnel();WZD.u.uM.value=0;WZD.u.uW.value=0;wzDebris();wzFxBuild();wzIndoors();E.warn=0;},
  tick(E,dt){E.s=Math.min(smooth(0,4.5,E.t),1-smooth(E.dur-4,E.dur,E.t));const st=T<(E.steer||0);if(!st){const d=Math.hypot(E.tx-E.x,E.tz-E.z);if(d<1.5||T>(E.wt||0)){E.wt=T+Rn(6,12);if(E.nat&&E.t>E.dur*.6){const a=Math.atan2(E.z,E.x);E.tx=Math.cos(a)*vilR()*.95;E.tz=Math.sin(a)*vilR()*.95;}else{const q=(E.nat?vilR():WR)*.75;E.tx=clamp(E.x+Rn(-15,15),-q,q);E.tz=clamp(E.z+Rn(-15,15),-q,q);}}}
   const dx=E.tx-E.x,dz=E.tz-E.z,d=Math.hypot(dx,dz)||1,sp=Math.min(d*1.2,st?5.2:2.3)*E.s,wb=st?.25:.9;const k=Math.min(1,dt*1.8);E.vx+=(dx/d*sp+Math.sin(T*.9)*wb-E.vx)*k;E.vz+=(dz/d*sp+Math.cos(T*.7)*wb-E.vz)*k;E.x+=E.vx*dt;E.z+=E.vz*dt;
   const y=wzWet(E.x,E.z)?POND.pos.y:gY(E.x,E.z),u=E.F.material.uniforms;u.uC.value.set(E.x,y-.1,E.z);u.uK.value=E.s;u.uQ.value.set(-E.vx*.55,-E.vz*.55);WZT.uC.value.set(E.x,y,E.z);WZT.uK.value=E.s;WZD.u.uK.value=E.s;WZ.k.dT=.62*E.s;WZ.k.gT=.3*E.s;
   if(wzWet(E.x,E.z)&&Math.random()<dt*22*E.s)emit('drop',new THREE.Vector3(E.x+Rn(-.8,.8),y+.1,E.z+Rn(-.8,.8)),new THREE.Vector3(Rn(-2,2),Rn(3,6),Rn(-2,2)),Rn(.6,1.1),.12,'#cfe8ff',0,.98);
   if((E.ct=(E.ct||0)-dt)<0&&E.s>.55){E.ct=.16;let ppl=0,obj=0;for(const c of WZ.cap)if(c.o.person)ppl++;else obj++;
    for(const o of OBJ.list){if(!o.alive)continue;const p=o.g.position,d2=(p.x-E.x)**2+(p.z-E.z)**2;if(d2>110)continue;
     if(o.person){if(o.life&&(o.life.act==='jail'||o.life.act==='birth'))continue;if(d2<4.4){if(ppl<9&&!(o.__wzF>T)&&!o.__sea&&canLift(o)&&!o.held&&!o.air&&!o.carried&&!o.__pair&&!o.__story&&!o.spec.incarnate&&!isBaby(o)&&o.g.visible!==false){const h=wzHomeAt(p.x,p.z,.95);if(!h){wzCatch(o,E);ppl++;}}}
      else if(wzCan(o)&&!(o.__wzR>T)&&!(o.life.act==='shelter'&&o.life.stage==='do')){o.__wzR=T+5;const toward=dx*(p.x-E.x)+dz*(p.z-E.z)>0;const a=Math.atan2(E.vz,E.vx),s=(p.x-E.x)*-Math.sin(a)+(p.z-E.z)*Math.cos(a)>0?1:-1;wzFlee(o,toward?p.x+Math.sin(a)*s*4:E.x,toward?p.z-Math.cos(a)*s*4:E.z,9,'running from the tornado',1);if(E.warn<2){E.warn++;wzTalk(o,'tor',true);}}}
     else if(o.creature){if(d2<3.6&&obj<5&&wzLoose(o)){wzCatch(o,E);obj++;}else if(!(o.__wzR>T)){o.__wzR=T+3;wzShoo(o,E.x,E.z);}}
     else if(d2<2.9&&obj<5&&wzLoose(o)&&!wzHomeAt(p.x,p.z,1.7)){let in1=false;try{in1=!!bldAt(p.x,p.z,.3);}catch(e){}if(!in1){wzCatch(o,E);obj++;}}}
    if(E.torn<(E.nat?2:8)&&Math.random()<.35){const h=wzHomeAt(E.x,E.z,1.5);if(h&&wzHurt(h,'r')){E.torn++;const y=gY(h.pos.x,h.pos.z);for(let i=0;i<14;i++)emit('puff',new THREE.Vector3(h.pos.x+Rn(-.8,.8),y+Rn(1,2),h.pos.z+Rn(-.8,.8)),new THREE.Vector3(Rn(-2,2),Rn(1,4),Rn(-2,2)),Rn(.8,1.5),Rn(.08,.2),pick(['#7a5634','#a98a5c','#d8c8a8']),0,.95);try{sfxAt('crunch',.8,h.g.position);}catch(e){}}}
    if(KS.mode==='normal'&&!S.dead&&!KS.riding&&!KS.carry&&!INC.on&&!(E.job>T)&&Math.hypot(KS.pos.x-E.x,KS.pos.z-E.z)<1.8){E.job=T+16;E.gotJob=1;KS.sleeping=false;clearQ();KS.fight=null;KS.seat=null;const c=bodyCenter();KS.mode='air';K.anchor.position.copy(c);const a=Math.atan2(KS.pos.z-E.z,KS.pos.x-E.x);KS.vel.set(-Math.sin(a)*3+Math.cos(a)*1.5,9.5,Math.cos(a)*3+Math.sin(a)*1.5);KS.bounced=false;KS.launch=false;KS.tum.set(0,0,0);KS.spin.set(Rn(-2,2),Rn(4,7),Rn(-2,2));say(pick(['WHOA— whoa whoa WHOA!','The wind has GOT me!','I\'m going UUUUP—!']));setEmotion('scared',2,10);sfx('whoosh',1);}}
  },
  end(E){wzUnfunnel(E.F);WZT.uK.value=0;WZD.u.uK.value=0;const n=E.nT||0,nm=E.names.slice(0,2).join(' and ');
   const t=(E.nat?'A tornado came down out of the clouds and crossed the village.':'The god sent a tornado through the village.')+(n?' It lifted '+(n<=2&&nm?nm:n+' people')+' off their feet and set '+(n===1?'them':'them all')+' down unhurt.':' Nobody was caught by it.')+(E.torn?' '+(E.torn>1?E.torn+' roofs were':'One roof was')+' torn loose.':'');drama(t,true,'🌪️');},job:'a real tornado has come down out of the clouds and is wandering across the meadow, lifting things into the air'},
 hur:{dur:165,start(E){wzSet('storm');WZD.u.uM.value=1;WZD.u.uW.value=0;wzDebris();E.torn=0;E.tornT=E.dur*.24;E.bt=6;WZ.gd=1;wzIndoors();},
  tick(E,dt){const u=E.t/E.dur,A=smooth(0,.12,u)*(1-smooth(.42,.47,u)),B=smooth(.56,.62,u)*(1-smooth(.88,1,u)),g=Math.max(A,B);E.s=g;const eye=u>.45&&u<.57;
   if(eye!==!!E.eye){E.eye=eye;if(eye){W.rainT=0;W.storm=false;const L=wzNear(controls.target.x,controls.target.z,30,o=>o.life&&o.life.act==='shelter'&&o.life.stage==='do'&&!o.held&&!o.air&&!o.__ev&&!isBaby(o)&&!isKid(o)).slice(0,6);WZ.sh=0;for(const o of L){const h=npcDoor(o);wzFlee(o,o.g.position.x-(h.x-o.g.position.x),o.g.position.z-(h.z-o.g.position.z),2.8,'looking up at the quiet sky',0);}WZ.sh=1;if(L[0])setTimeout(()=>wzTalk(L[0],'eye',true),2500);if(L[1])setTimeout(()=>wzTalk(L[1],'eye',true),8000);}
    else if(u>.5){W.rainT=1;W.storm=true;WZ.w.x*=-1;WZ.w.z*=-1;wzIndoors();}}
   WZ.k.gT=g;WZ.k.dT=.8*g+(eye?0:.1);WZD.u.uK.value=smooth(.12,.7,g);
   if(g>.6&&(E.bt-=dt)<0){E.bt=Rn(3,6);const c=controls.target;const L=OBJ.list.filter(o=>o.alive&&!o.person&&!o.creature&&wzLoose(o)&&Math.max(o.size?o.size.x:1,o.size?o.size.y:1)<1.3&&Math.hypot(o.g.position.x-c.x,o.g.position.z-c.z)<22&&!wzHomeAt(o.g.position.x,o.g.position.z,1.7));if(L.length){const o=pick(L);let in1=false;try{in1=!!bldAt(o.g.position.x,o.g.position.z,.3);}catch(e){}if(!in1){o.oair={v:new THREE.Vector3(WZ.w.x*2.1,2.2,WZ.w.z*2.1),spin:null,drop:true};o.__wzF=T+30;}}}
   if(E.t>E.tornT&&E.torn<(E.nat?2:3)&&g>.7){E.tornT=E.t+Rn(22,40);const L=[...HOMES.values()].filter(h=>h.owner&&h.owner.spec&&!h.owner.spec.wzd);if(L.length&&wzHurt(pick(L),'r'))E.torn++;}},
  end(E){WZD.u.uK.value=0;if(!E.cut)setWeather('clear');else W.storm=false;const t=(E.nat?'A hurricane blew over the village':'The god sent a hurricane over the village')+', with a still, blue eye in the middle of it. Everybody sat it out indoors.'+(E.torn?' '+(E.torn>1?E.torn+' roofs':'One roof')+' came loose.':' Nothing worse than wet feet.');drama(t,true,'🌀');if((W.day||0)>.4&&!E.cut)setTimeout(()=>wzBow(80),9000);},job:'a hurricane is over the village: the rain flies sideways, the trees bend, and everybody has run indoors'},
 hail:{dur:46,start(E){WZ.rn=W.weather;wzIndoors(1);},tick(E,dt){E.s=Math.min(smooth(0,3,E.t),1-smooth(E.dur-5,E.dur,E.t));WZ.k.hail=E.s;WZ.k.dT=.5*E.s;WZ.k.gT=.12*E.s;WZ.k.lie=Math.min(1,(WZ.k.lie||0)+dt*.06*E.s);},end(E){WZ.k.hail=0;const t=(E.nat?'Hail came down':'The god threw hail down')+' on the village, stones as big as cherries. Everyone ran with their arms over their heads.';if(E.nat)drama(t,true,'🧊');else addEvent(t);},job:'hailstones are hammering down on the village and everyone is running for cover'},
 bliz:{dur:125,start(E){wzSet('snow');WZD.u.uM.value=2;WZD.u.uW.value=1;wzDebris();WZ.gd=1;wzIndoors();},tick(E,dt){E.s=Math.min(smooth(0,10,E.t),1-smooth(E.dur-14,E.dur,E.t));WZ.k.gT=.62*E.s;WZ.k.wT=E.s;WZD.u.uK.value=E.s;SNW.c=Math.min(1,SNW.c+dt*.05*E.s);if(Math.random()<dt*7*E.s){const c=controls.target;emit('puff',new THREE.Vector3(c.x+Rn(-7,7)-WZ.w.x*4,c.y+Rn(-.6,1.4),c.z+Rn(-7,7)-WZ.w.z*4),new THREE.Vector3(WZ.w.x*Rn(5,8),Rn(-.1,.3),WZ.w.z*Rn(5,8)),Rn(.9,1.5),Rn(.9,1.8),'#f4f8fc',.6,.995);}},end(E){WZD.u.uK.value=0;WZD.u.uW.value=0;if(!E.cut)setWeather('clear');const t=(E.nat?'A blizzard swallowed the village':'The god sent a blizzard')+'. For a while nobody could see their own hands.';if(E.nat)drama(t,true,'❄️');else addEvent(t);},job:'a howling blizzard has swallowed the village and you can hardly see your own hands'},
 heat:{dur:150,start(E){if(W.weather!=='clear')wzSet('clear');E.D=[0,1].map(i=>{const m=wzFunnel(),u=m.material.uniforms;u.uS.value=.2;u.uH.value=3.6+i;u.uA.value=LC('#d9b77e');u.uZ.value=LC('#e6cfa2');const a=Math.random()*TAU,c=controls.target;return {m,x:c.x+Math.cos(a)*Rn(4,9),z:c.z+Math.sin(a)*Rn(4,9),a:Math.random()*TAU,t:Rn(0,8),k:0};});
   const L=wzNear(controls.target.x,controls.target.z,60,wzCan);const N=L.slice(0,40);N.forEach((o,i)=>{if(i%4===0&&!isKid(o)||isKid(o)){const w=wzWater(o.g.position.x+Rn(-6,6),o.g.position.z+Rn(-6,6));try{npcLeave(o);}catch(e){}if(o.seated)o.seated=false;o.life.act='stroll';o.life.stage='go';vSetGo(o,w.x+Rn(-1,1),w.z+Rn(-1,1),'cooling off by the water',false);}else if(i%4===1)try{o.forcePlan='rest';npcLeave(o);o.life.stage='idle';o.life.act=null;o.life.wait=T+Rn(1,6);}catch(e){}});if(L[1])setTimeout(()=>wzTalk(L[1],'heat',true),3500);},
  tick(E,dt){E.s=Math.min(smooth(0,12,E.t),1-smooth(E.dur-14,E.dur,E.t));WZ.k.hT=E.s;for(const d of E.D){d.t+=dt;const life=26,f=(d.t%life)/life;if(d.t>life&&d.k<.02&&f<.05){const a=Math.random()*TAU,c=controls.target;d.t=0;d.x=c.x+Math.cos(a)*Rn(3,10);d.z=c.z+Math.sin(a)*Rn(3,10);}d.k=smooth(0,.12,f)*(1-smooth(.82,1,f))*E.s*.72;d.a+=Rn(-1,1)*dt*1.5;d.x+=Math.cos(d.a)*dt*1.15;d.z+=Math.sin(d.a)*dt*1.15;const u=d.m.material.uniforms;u.uC.value.set(d.x,gY(d.x,d.z)-.05,d.z);u.uK.value=d.k;d.m.visible=d.k>.01&&!wzWet(d.x,d.z);if(d.k>.2&&Math.random()<dt*5)emit('puff',new THREE.Vector3(d.x,gY(d.x,d.z)+.1,d.z),new THREE.Vector3(Rn(-.8,.8),Rn(.2,.8),Rn(-.8,.8)),1.1,.22,'#d9bf92',.4,.95);}},
  end(E){for(const d of E.D)wzUnfunnel(d.m);const t=(E.nat?'A heat wave':'The god let the sun burn hotter, and a heat wave')+' lay on the village. Dust devils danced over the dry grass.';if(E.nat)drama(t,true,'🏜️');else addEvent(t);},job:'the air is shimmering with heat and small dust devils are dancing over the dry grass'},
 quake:{dur:30,start(E){const c=controls.target;E.x=E.x==null?c.x:E.x;E.z=E.z==null?c.z:E.z;E.H=[...HOMES.values()].sort((a,b)=>Math.hypot(a.pos.x-c.x,a.pos.z-c.z)-Math.hypot(b.pos.x-c.x,b.pos.z-c.z)).slice(0,46);E.torn=0;try{if(VLF.ev)evEnd(VLF.ev,true);for(const g of [...VLF.games])evEnd(g,true);}catch(e){}
    E.hold={over:false,parts:[],label:'holding on'};const L=wzNear(c.x,c.z,55,wzCan).slice(0,70);for(const o of L){const h=wzHomeAt(o.g.position.x,o.g.position.z,1);if(h){wzFlee(o,h.pos.x,h.pos.z,3.4,'getting out from under the roof',1);}else if(Math.random()<.72){evOwn(E.hold,o,'holding on');o.lifeAnim='crouch';lpSet(o,'wzcover');}}if(L[0])wzTalk(L[0],'quake',true);if(L[3])setTimeout(()=>wzTalk(L[3],'quake',true),3500);wzCracks(E.x,E.z);},
  tick(E,dt){const t=E.t,q=t<13?smooth(0,1.6,t)*(1-smooth(8,13,t)):t>21&&t<25?.45*smooth(21,21.6,t)*(1-smooth(23,25,t)):0;WZ.q=q;E.s=q;if(q>.01){E.sh=1;for(let i=0;i<E.H.length;i++){const h=E.H[i],g=h.g;if(!g.parent)continue;g.position.x=h.pos.x+Math.sin(T*43+i)*.028*q;g.position.z=h.pos.z+Math.cos(T*37+i*2)*.028*q;g.rotation.z=Math.sin(T*31+i*1.7)*.016*q;if(Math.random()<dt*.35*q)emit('puff',new THREE.Vector3(h.pos.x+Rn(-1,1),gY(h.pos.x,h.pos.z)+Rn(.2,1.7),h.pos.z+Rn(-1,1)),new THREE.Vector3(Rn(-.3,.3),Rn(.1,.5),Rn(-.3,.3)),1.4,.3,'#cdbb98',.4,.95);}
    if(t>4&&t<9&&E.torn<(E.nat?2:3)&&Math.random()<dt*.5){const L=E.H.filter(h=>h.owner&&h.owner.spec&&!h.owner.spec.wzd);if(L.length&&wzHurt(L[Math.floor(Math.random()*Math.min(10,L.length))],'q')){E.torn++;sfx('crunch',.6);}}
    if(Math.random()<dt*7*q){const c=controls.target;const x=c.x+Rn(-9,9),z=c.z+Rn(-9,9);emit('puff',new THREE.Vector3(x,gY(x,z)+.05,z),new THREE.Vector3(Rn(-.3,.3),Rn(.3,.9),Rn(-.3,.3)),1.2,.26,'#bfae8c',.4,.95);}}
   else if(E.sh){E.sh=0;this.still(E);}
   if(t>14&&E.hold){E.hold.over=true;E.hold=null;const o=wzNear(E.x,E.z,30,wzCan)[0];if(o)wzTalk(o,'after',true);}if(t>5&&!E.jb&&KS.mode==='normal'&&!KS.sleeping&&!KS.cur&&!S.dead){E.jb=1;try{lockAnim('Hit_Chest',.6,{once:true,fade:.15});}catch(e){}}},
  still(E){for(const h of E.H)if(h.g.parent){h.g.position.x=h.pos.x;h.g.position.z=h.pos.z;h.g.rotation.z=0;}},
  end(E){WZ.q=0;this.still(E);if(E.hold)E.hold.over=true;const t=(E.nat?'The earth shook under the village':'The god shook the earth')+'. The ground cracked open and closed again.'+(E.torn?' '+(E.torn>1?E.torn+' roofs':'One roof')+' slipped.':'')+' Nobody was hurt.';drama(t,true,'🪨');},job:'the ground itself is shaking; cracks are running through the meadow and everybody is holding on'},
 stars:{dur:75,start(E){wzStars().material.uniforms.uR.value=wzAhead();const L=wzNear(controls.target.x,controls.target.z,40,wzCan);if(L[0])wzTalk(L[0],'stars',true);E.L=1;gatherCrowd({x:CAMP.pos.x+2,z:CAMP.pos.z+2},'watching the falling stars',60);Q(...toStand(),A.fn(()=>lookUp(14)));},
  tick(E,dt){E.s=Math.min(smooth(0,3,E.t),1-smooth(E.dur-6,E.dur,E.t));const d=1-(W.night||0);WZ.k.dT=.86*d*E.s;const u=WZY.st.material.uniforms;u.uK.value=E.s*(.55+.45*(W.night||0));u.uC.value.set(controls.target.x,0,controls.target.z);WZY.st.visible=true;
   if(E.L&&E.t>13){E.L=0;const c=controls.target,a=Math.random()*TAU;let x=c.x+Math.cos(a)*9,z=c.z+Math.sin(a)*9;const q=wzSafe(x,z);wzStarFall(q.x,q.z);}},
  end(E){if(WZY.st)WZY.st.visible=false;addEvent('The sky was full of falling stars'+(E.nat?'.':', by the god\'s own hand.')+' One of them came down in the meadow, small and glowing.');addNews('🌠','Falling stars crossed the sky, and one landed in the meadow.');},job:'star after star is falling across the sky, and everyone has stopped to look up'},
 aur:{dur:190,start(E){wzAurora().material.uniforms.uR.value=wzAhead();const L=wzNear(controls.target.x,controls.target.z,40,wzCan);if(L[0])wzTalk(L[0],'aur',true);if(L.length)gatherCrowd({x:CAMP.pos.x-2,z:CAMP.pos.z+2.5},'watching the northern lights',70);if(KS.mode==='normal'&&!KS.sleeping)Q(...toStand(),A.fn(()=>lookUp(16)));},tick(E,dt){E.s=Math.min(smooth(0,9,E.t),1-smooth(E.dur-14,E.dur,E.t))*smooth(.25,.7,W.night||0)*(1-W.rain);const u=WZY.aur.material.uniforms;u.uK.value=E.s;u.uC.value.copy(controls.target);WZY.aur.visible=E.s>.005;WZ.k.aur=E.s;},end(E){WZ.k.aur=0;if(WZY.aur)WZY.aur.visible=false;addEvent('Green and violet lights danced in the night sky over the village.');if(E.nat)addNews('🌌','The northern lights danced over the village.');},job:'green and violet lights are dancing across the night sky without a sound'}
};
/* while a hurricane, a blizzard or a heat wave is on, nothing but the player's own hand changes the weather; if they do, it is over */
function wzSet(w){WZ.own=1;try{setWeather(w);}finally{WZ.own=0;}}
{const f=setWeather;setWeather=function(){const E=WZ.ev;if(E&&!WZ.own&&(E.k==='hur'||E.k==='bliz'||E.k==='heat')){if(performance.now()-QOL.tapT<2500)wzStop(true);else return;}return f.apply(this,arguments);};}
const WZ_BIG=['tor','hur','quake'];
function wzStart(k,o){o=o||{};if(k==='bow'){return wzBow(95,!o.nat);}const D=WZE[k];if(!D)return null;if(WZ.ev)wzStop(true);
 const E=WZ.ev={k,t:o.e||0,dur:(o.dur||D.dur)*(o.nat&&k==='hur'?1.25:1),nat:!!o.nat,s:0,over:false};if(o.x!=null){E.x=o.x;E.z=o.z;}WZ.w.x=Rn(.7,.95)*(Math.random()<.5?-1:1);WZ.w.z=Math.sqrt(1-WZ.w.x*WZ.w.x)*(Math.random()<.5?-1:1);WZT.uWd.value.set(WZ.w.x,WZ.w.z).multiplyScalar(.35);
 try{D.start(E);}catch(e){softErr('wild '+k,e);WZ.ev=null;return null;}if(!o.quiet){try{if(E.nat){note({tor:'🌪️ A tornado is coming down out of the clouds.',hur:'🌀 A hurricane is blowing up.',hail:'🧊 Hail!',bliz:'❄️ A blizzard is coming.',heat:'🏜️ The day is getting very hot.',quake:'🪨 The earth is shaking.',stars:'🌠 The stars are falling.',aur:'🌌 There are lights in the night sky.'}[k]);}else stat('wild');}catch(e){}
  setTimeout(()=>{if(WZ.ev!==E)return;const L=wzNear(controls.target.x,controls.target.z,30,q=>q.life&&q.life.act!=='sleep'&&!q.air);if(L.length&&WZL[k]&&!['quake','stars','aur','tor','heat'].includes(k))wzTalk(L[0],k,true);if(KS.mode==='normal'&&!S.dead&&!KS.sleeping&&k!=='quake')try{lookUp(5);}catch(e){}if(chatterOK()&&D.job)reactAI((E.nat?'Right now ':'The god did this: right now ')+D.job+'.',.3,true);},2400);}
 wzNote();saveSoon();return E;}
function wzNote(){const E=WZ.ev,m=wzMem();if(E)m.run=[E.k,Math.round(E.t),NOW(),E.nat?1:0,E.x==null?0:Math.round(E.x),E.z==null?0:Math.round(E.z),Math.round(E.dur)];else delete m.run;}
function wzStop(cut){const E=WZ.ev;if(!E)return;WZ.ev=null;E.over=true;E.cut=!!cut;WZ.k.gT=WZ.k.dT=WZ.k.wT=WZ.k.hT=0;try{WZE[E.k].end(E);}catch(e){softErr('wild end '+E.k,e);}wzOutAgain();wzFxBuild();wzNote();wzAfter(E.k);saveSoon();}
function wzAfter(k){WZ.out=T+3;WZ.sweep=T+9;if(/tor|hur|quake|bliz|fire/.test(k))setTimeout(()=>{try{const L=wzNear(controls.target.x,controls.target.z,26,wzCan);if(L[0]&&!WZ.ev)wzTalk(L[0],'after',true);const a=L[0],b=L[1];if(a&&b&&!a.__pair&&!b.__pair){a.forcePlan='social';a.life.stage='idle';a.life.act=null;a.life.wait=T+1;}}catch(e){softErr('wild after',e);}},9000);}
function wzCalm(){wzStop(true);WZ.bowT=0;const F=WZF;F.bud=0;for(const i of F.L)F.te[i]=Math.min(F.te[i],T+Rn(.5,3));for(const e of F.x)e.t1=Math.min(e.t1,T+Rn(1,3));F.upd=true;if(F.told===0&&F.t1)F.told=2;try{if(W.weather!=='clear')setWeather('clear');}catch(e){}}

/* ---------- cracks in the ground, a star on the grass, a rainbow ---------- */
function wzCracks(x,z){wzCrackOff();const P=[],K=[],I=[];const line=(a,x0,z0,len,w0)=>{let px=x0,pz=z0,an=a,n=Math.ceil(len/.55),b0=P.length/3;for(let i=0;i<=n;i++){const f=i/n,w=w0*Math.sin(Math.min(1,f*3+.05)*Math.PI/2)*(1-f*f)+.012,nx=-Math.sin(an),nz=Math.cos(an);for(const s of [-1,-.55,.55,1]){const q=Math.abs(s)>.9?w*1.75:w*.62,X=px+nx*q*Math.sign(s),Z=pz+nz*q*Math.sign(s);P.push(X,gY(X,Z)+.035,Z);K.push(px,pz,Math.abs(s)>.9?0:1);}if(i<n){const b=b0+i*4;for(let j=0;j<3;j++)I.push(b+j,b+j+4,b+j+1,b+j+1,b+j+4,b+j+5);}an=a+Rn(-.75,.75);px+=Math.cos(an)*.55;pz+=Math.sin(an)*.55;if(wzWet(px,pz)||wzHomeAt(px,pz,1.6))break;if(i>2&&i<n-3&&w0>.12&&Math.random()<.16)line(a+(Math.random()<.5?1:-1)*Rn(.6,1.1),px,pz,len*(1-f)*.5,w0*.5);}};
 const a=Math.random()*TAU,s=wzSafe(x,z);for(let i=0;i<4;i++)line(a+i*TAU/4+Rn(-.4,.4),s.x,s.z,Rn(6,12),.2);if(!I.length)return;const n=P.length/3;for(let i=I.length-1;i>=0;i--)if(I[i]>=n){const b=i-i%3;I.splice(b,3);i=b;}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));g.setAttribute('aK',new THREE.BufferAttribute(new Float32Array(K),3));g.setIndex(I);
 const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{uO:{value:0},uL:WZT.uL},transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,vertexShader:'attribute vec3 aK;uniform float uO;varying float vK;void main(){vec3 p=position;p.xz=mix(aK.xy,p.xz,uO);vK=aK.z;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',fragmentShader:'uniform float uO,uL;varying float vK;void main(){float k=smoothstep(.25,.8,vK);gl_FragColor=vec4(mix(vec3(.17,.11,.065)*(.3+.7*uL),vec3(.012,.008,.006),k),smoothstep(0.,.22,uO)*smoothstep(0.,.3,vK+.02+k));\n#include <encodings_fragment>\n}'}));m.frustumCulled=false;m.renderOrder=2;scene.add(m);WZ.cracks={m,t:0};}
function wzCrackOff(){const c=WZ.cracks;if(!c)return;scene.remove(c.m);c.m.geometry.dispose();c.m.material.dispose();WZ.cracks=null;}
function wzStarFall(x,z){wzStarOff();const g=new THREE.Group(),y=gY(x,z);const r=new THREE.Mesh(new THREE.IcosahedronGeometry(.17,0),new THREE.MeshStandardMaterial({color:LC('#fff2c8'),emissive:LC('#ffd27a'),emissiveIntensity:1.6,flatShading:true,roughness:.5}));g.add(r);const h=new THREE.Sprite(new THREE.SpriteMaterial({map:lanTex(),color:LC('#fff0c0'),transparent:true,opacity:.95,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending}));h.scale.set(2.6,2.6,1);g.add(h);scene.add(g);WZ.star={g,r,h,x,y,z,t:-2.6,dx:Rn(-16,16),dz:Rn(-22,-10),end:200};}
function wzStarOff(){const s=WZ.star;if(!s)return;scene.remove(s.g);s.r.geometry.dispose();s.r.material.dispose();s.h.material.dispose();WZ.star=null;}
function wzStarTick(dt){const s=WZ.star;if(!s)return;const was=s.t;s.t+=dt;if(s.t<0){const f=-s.t/2.6;s.g.position.set(s.x+s.dx*f,s.y+.12+36*f*f+4*f,s.z+s.dz*f);s.h.scale.setScalar(4.2);for(let i=0;i<2;i++)emit('spark',s.g.position.clone().add(new THREE.Vector3(Rn(-.15,.15),Rn(-.1,.2),Rn(-.15,.15))),new THREE.Vector3(s.dx*.05+Rn(-.4,.4),Rn(.4,1.4),s.dz*.05+Rn(-.4,.4)),Rn(.5,1.1),Rn(.12,.24),pick(['#fff2c0','#ffd27a','#bfe0ff']),0,.96);return;}
 if(was<0){s.g.position.set(s.x,s.y+.12,s.z);sfxAt('thud',.6,s.g.position);sfxAt('sparkle',.9,s.g.position);for(let i=0;i<26;i++){const a=i/26*TAU;emit('spark',new THREE.Vector3(s.x,s.y+.15,s.z),new THREE.Vector3(Math.cos(a)*Rn(1.4,3),Rn(1,3.4),Math.sin(a)*Rn(1.4,3)),Rn(.6,1.3),Rn(.08,.16),pick(['#fff2c0','#ffd27a','#bfe0ff']),0,.95);}wzScorch(s.x,s.z);try{gatherCrowd({x:s.x,z:s.z},'looking at the fallen star',70,o=>Math.hypot(o.g.position.x-s.x,o.g.position.z-s.z)<30);}catch(e){}}
 const k=1-smooth(s.end-25,s.end,s.t);s.r.material.emissiveIntensity=(1.2+.4*Math.sin(T*2.1))*k;s.h.material.opacity=(.5+.14*Math.sin(T*1.7))*k;s.h.scale.setScalar(1.9+.2*Math.sin(T*1.3));if(Math.random()<dt*2.2*k)emit('spark',new THREE.Vector3(s.x+Rn(-.25,.25),s.y+.2,s.z+Rn(-.25,.25)),new THREE.Vector3(Rn(-.1,.1),Rn(.25,.6),Rn(-.1,.1)),1.5,.06,'#ffe9a8',0,.98);if(s.t>s.end)wzStarOff();}
function wzBow(sec,byYou){if((W.day||0)<.15){if(byYou)toast('A rainbow needs the sun. Try it by day.');return null;}if(byYou&&W.rain>.5)setWeather('clear');const m=wzBowMesh(),s=SU.uSunDir.value,c=controls.target,a=Math.atan2(-s.x,-s.z);m.position.set(c.x+Math.sin(a)*255,-30,c.z+Math.cos(a)*255);m.rotation.y=a+Math.PI;WZ.bowT=T+sec;const L=wzNear(c.x,c.z,30,wzCan);if(L[0]&&(byYou||Math.random()<.6))wzTalk(L[0],'bow',true);addEvent(byYou?'The god drew a rainbow across the sky.':'A rainbow stood over the village after the rain.');return m;}

/* ---------- every frame, after the game has set its own sky ---------- */
const WZC={top:LC('#2e3841'),hor:LC('#6d7a78'),cb:LC('#2f363c'),cl:LC('#7a8584'),fog:LC('#66716f'),wht:LC('#dfe7ee'),hTop:LC('#8fc3e0'),hHor:LC('#ffe9bd').multiplyScalar(1.25),hFog:LC('#ffe6b8').multiplyScalar(1.12),aur:LC('#4fd6a0'),c:new THREE.Color()};
function wzSky(dt){const k=WZ.k,e=(v,t,s)=>v+((t||0)-v)*Math.min(1,dt*s);k.gale=e(k.gale,k.gT,.9);k.dark=e(k.dark,k.dT,.7);k.white=e(k.white,k.wT,.5);k.heat=e(k.heat,k.hT,.5);if(k.lie&&!(WZ.ev&&WZ.ev.k==='hail'))k.lie=Math.max(0,k.lie-dt*.014);
 const L=wzHour();WZT.uT.value=T;WZT.uL.value=L*(1-.42*k.dark);WZT.uP.value.copy(controls.target);if(!WZ.ev&&WZF.L.length)WZT.uWd.value.set(WZ.w.x*.3,WZ.w.z*.3);WZU.uWzH.value=smooth(0,1,k.lie||0);WZU.uWzD.value=k.heat;
 const sway=k.gale+(W.storm?.16*W.rain:0);WZU.uWzB.value.set(WZ.w.x*sway,WZ.w.z*sway,WZ.q,T);if(k.gale>.01){WIND.uWind.value+=k.gale*4.2;WZD.u.uO.value+=dt*k.gale*17;WZD.u.uD.value.set(WZ.w.x,WZ.w.z);}
 if(k.dark>.004){const d=k.dark,n=1-(W.night||0)*.75,b=.25+.75*L;SU.uTop.value.lerp(WZC.c.copy(WZC.top).multiplyScalar(b),d*n);SU.uHorizon.value.lerp(WZC.c.copy(WZC.hor).multiplyScalar(b),d*n);SU.uCloudBase.value.lerp(WZC.c.copy(WZC.cb).multiplyScalar(b),d*n);SU.uCloudLit.value.lerp(WZC.c.copy(WZC.cl).multiplyScalar(b),d*n);const st=WZ.ev&&WZ.ev.k==='stars';if(!st){SU.uCover.value=lerp(SU.uCover.value,1,d);SU.uRain.value=Math.max(SU.uRain.value,Math.min(1,d*1.35));}scene.fog.color.lerp(WZC.c.copy(WZC.fog).multiplyScalar(b),d*n);scene.fog.density+=d*(st?0:.004);sun.intensity*=1-(st?.86:.66)*d;hemi.intensity*=1-(st?.55:.26)*d;}
 if(k.white>.004){const d=k.white,b=.12+.88*L;WZC.c.copy(WZC.wht).multiplyScalar(b);SU.uHorizon.value.lerp(WZC.c,d*.9);SU.uTop.value.lerp(WZC.c,d*.7);SU.uCloudBase.value.lerp(WZC.c,d*.7);SU.uCloudLit.value.lerp(WZC.c,d*.7);scene.fog.color.lerp(WZC.c,d*.92);scene.fog.density+=.034*d;sun.intensity*=1-.6*d;try{const u=snowMat.uniforms.uDrift.value;u.x=(u.x+WZ.w.x*dt*9*d+24)%24;u.y=(u.y+WZ.w.z*dt*9*d+24)%24;}catch(e){}}
 if(k.heat>.004){const d=k.heat*(W.day||0);SU.uTop.value.lerp(WZC.hTop,d*.3);SU.uHorizon.value.lerp(WZC.hHor,d*.75);scene.fog.color.lerp(WZC.hFog,d*.75);scene.fog.density+=d*.0045;sun.intensity*=1+.22*d;SU.uCover.value*=1-.7*d;}
 if(k.aur>.004){hemi.color.lerp(WZC.aur,k.aur*.22);hemi.intensity*=1+.25*k.aur;}
 if(rainL.visible&&k.gale>.01){const g=k.gale*1.9,c=controls.target,M=rainL.matrix.elements;rainL.matrixAutoUpdate=false;M[4]=-WZ.w.x*g;M[6]=-WZ.w.z*g;M[12]=WZ.w.x*g*c.y;M[14]=WZ.w.z*g*c.y;rainL.matrixWorldNeedsUpdate=true;rainMat.opacity=Math.min(.72,rainMat.opacity*(1+.7*k.gale));WZ.shr=1;}else if(WZ.shr){WZ.shr=0;rainL.matrix.identity();rainL.matrixAutoUpdate=true;rainL.matrixWorldNeedsUpdate=true;}
 if(WZD.m)WZD.m.visible=WZD.u.uK.value>.01;if(WZF.L.length>6&&boltLight.intensity<14&&WZF.near<26){const i=WZF.L[Math.floor(WZF.L.length/2)];boltLight.position.set(wzX(i),gY(wzX(i),wzZ(i))+1.6,wzZ(i));boltLight.intensity=(5+1.6*Math.sin(T*11)+1.1*Math.sin(T*17.3))*Math.min(1,WZF.L.length/26)*(1-.8*(W.day||0));WZ.bl=1;boltLight.color.setHex(0xff8a3c);}else if(WZ.bl){WZ.bl=0;boltLight.color.setHex(WZ.bc);}
 if(WZY.bow){const u=WZY.bow.material.uniforms.uK;u.value+=((WZ.bowT>T?1:0)*clamp((W.day||0)*1.6,0,1)*(1-W.rain*.8)-u.value)*Math.min(1,dt*.35);WZY.bow.visible=u.value>.01;}
 if(WZB.life>0){WZB.life-=dt;WZB.m.material.uniforms.uK.value=clamp(WZB.life/.3,0,1)*(Math.sin(T*64)>-.35?1:.35);if(WZB.life<=0)WZB.m.visible=false;}
 const c=WZ.cracks;if(c){c.t+=dt;const o=smooth(.5,4,c.t)*(1-smooth(55,110,c.t));c.m.material.uniforms.uO.value=o;if(c.t>111)wzCrackOff();}}
WZ.bc=boltLight.color.getHex();
function wzTick(dt){if(!running)return;if(!WZ.t0){WZ.t0=RT||.01;WZ.run0=wzMem().run||null;}wzSky(dt);const E=WZ.ev;
 if(!wzOpen()){if(E&&(S.dead||DRM.on))wzStop(true);return;}
 if(E){E.t+=dt;if(E.t>=E.dur)wzStop();else{try{WZE[E.k].tick(E,dt);}catch(e){softErr('wild tick '+E.k,e);wzStop(true);}if(RT>(WZ.nT||0)){WZ.nT=RT+5;wzNote();}}}
 const e2=WZ.ev;wzHail(dt,e2&&e2.k==='hail'?e2.s:0);
 wzLineTick(dt);wzFireTick(dt);wzStarTick(dt);wzSound(dt);
 if((WZ.ht=(WZ.ht||0)-dt)<0){WZ.ht=.2;wzHandsTick();try{wzJobTick();}catch(e){softErr('Job in the storm',e);WZ.jb={ev:WZ.ev,no:1};}const q=WZ.inQ;if(q&&q.length){for(let i=0;i<9&&q.length;i++){const o=q.shift();if(wzCan(o)&&!(o.life.act==='shelter')){wzIn(o,Rn(.1,1.6));if(WZ.cov){lpSet(o,'wzcover');o.__wzP=1;}}}}
  if(WZ.cov)for(const o of OBJ.list)if(o.__wzP&&o.lpose==='wzcover'&&o.life&&o.life.stage==='do'){o.lpose=null;o.__wzP=0;}}
 if(WZ.out&&T>WZ.out){WZ.out=0;wzSweep();}if(WZ.sweep&&T>WZ.sweep){WZ.sweep=0;wzSweep();}
 wzMendTick();if(RT>WZ.chk){WZ.chk=RT+5;wzAuto();}}
{const f=updWorld;updWorld=function(dt){const r=f.apply(this,arguments);try{wzTick(dt);}catch(e){softErr('wild',e);}return r;};}

/* ---------- by themselves: hardly ever. One wild thing in a day of play, hours of play apart, the great ones days apart ---------- */
function wzRoom(){const m=wzMem();return NOW()-m.t>=22*36e5&&(mem.playSec||0)-(m.ps||0)>=3*3600;}
function wzMark(big){const m=wzMem();m.t=NOW();m.ps=mem.playSec||0;if(big)m.b=NOW();WZ.nextA=RT+600;}
function wzPick(){const m=wzMem(),s=SEAS.cur,big=NOW()-(m.b||0)>=4*864e5,n=(W.night||0)>.6,d=(W.day||0)>.5,L=[];
 if(d&&s!=='winter')L.push(['hail',3]);if(s==='winter'&&!mem.noSnow)L.push(['bliz',4]);if(d&&s==='summer')L.push(['heat',4]);if(n)L.push(['stars',4]);if(big){if(d&&s!=='winter')L.push(['tor',1.3]);if(s!=='winter')L.push(['hur',1.2]);L.push(['quake',1]);}const c=L.filter(x=>x[0]!==m.k);let t=c.reduce((a,b)=>a+b[1],0)*Math.random();for(const x of c)if((t-=x[1])<=0)return x[0];return null;}
function wzBusy(){try{return !!(WZ.ev||WZF.L.length||DIS.on||VLF.ev||FSC.E||INC.on||SELFTEST.on||KS.mode!=='normal'||playerChatting()||armed||(WATCH.speed||1)>1||(document.getElementById('guide')||{}).className==='open');}catch(e){return true;}}
function wzAuto(){const m=wzMem();if(!WZ.res&&!startOpen&&RT-WZ.t0>3){WZ.res=1;if(!WZ.ev&&WZ.run0)wzResume(m,WZ.run0);WZ.run0=null;}
 for(const h of HOMES.values())if(h.owner&&h.owner.spec&&h.owner.spec.wzd){WZ.hurt=1;break;}
 if(m.aur&&(W.night||0)>.6&&!WZ.ev&&!startOpen){delete m.aur;wzStart('aur');}
 if(W.rain>.5)WZ.rainWas=RT;else if(WZ.rainWas&&W.rain<.25){const r=RT-WZ.rainWas<60;WZ.rainWas=0;if(r&&!window.__NOAUTO&&(W.day||0)>.45&&!WZ.ev&&NOW()-(m.r||0)>6*36e5&&Math.random()<.4){m.r=NOW();wzBow(85);}}
 if(window.__NOAUTO||startOpen||RT<WZ.nextA||RT-WZ.t0<720)return;WZ.nextA=RT+600;if(!here()||!present()||(mem.visits||1)<2||wzBusy()||!wzRoom())return;
 if((W.night||0)>.7&&NOW()-(m.g||0)>5*864e5&&Math.random()<(SEAS.cur==='winter'?.12:.05)){m.g=NOW();wzStart('aur',{nat:1});return;}
 if(Math.random()>.2)return;const k=wzPick();if(!k)return;m.k=k;wzMark(WZ_BIG.includes(k));wzStart(k,{nat:1});}
/* the game's own disasters keep the same distance, and its wildfire burns with these flames */
{const f=disasterCheck;disasterCheck=function(){if(WZ.ev||WZF.L.length||RT-WZ.t0<720||!wzRoom())return;const was=DIS.on,r=f.apply(this,arguments);if(DIS.on&&DIS.on!==was)wzMark(DIS.on==='fire');return r;};}
{const f=startFire;startFire=function(){f.apply(this,arguments);try{const s=DIS.fires[0],t=DIS.fireTgt||CAMP.pos;const q=wzSafe(s.x,s.z);if(wzLight(q.x,q.z,120,false)){const d=Math.hypot(t.x-q.x,t.z-q.z)||1;WZF.dir={x:(t.x-q.x)/d*1.1,z:(t.z-q.z)/d*1.1};WZF.told=1;WZF.own=1;}}catch(e){softErr('wildfire',e);}};}
fireTick=function(){if(DIS.on!=='fire')return;if(!WZF.L.length&&T-DIS.t>5){DIS.on=null;DIS.fires.length=0;}else if(WZF.L.length){const i=WZF.L[0],f=DIS.fires[0]||(DIS.fires[0]={t:T});f.x=wzX(i);f.z=wzZ(i);DIS.fires.length=1;}};
{const f=endDisaster;endDisaster=function(){const w=DIS.on;const r=f.apply(this,arguments);if(w==='fire'||(WZ.ev&&arguments[0]!=='stopped')){if(WZ.ev)wzCalm();else{WZF.bud=0;for(const i of WZF.L)WZF.te[i]=Math.min(WZF.te[i],T+Rn(1,4));WZF.upd=true;}}return r;};}
function wzResume(m,r){delete m.run;if(!Array.isArray(r)||!WZE[r[0]])return;const gone=NOW()-(r[2]||0),left=(r[6]||WZE[r[0]].dur)-r[1];if(gone<9e5&&left>12&&r[0]!=='quake'&&r[0]!=='stars'){const E=wzStart(r[0],{e:Math.max(0,r[1]),nat:!!r[3],x:r[0]==='tor'?r[4]:null,z:r[0]==='tor'?r[5]:null,dur:r[6]?r[6]/(r[3]&&r[0]==='hur'?1.25:1):0,quiet:1});if(E)return;}if((r[0]==='hur'&&W.weather==='storm')||(r[0]==='bliz'&&W.weather==='snow'))setWeather('clear');}

/* ---------- the player's hand: a page of wild weather, and one finger to steer the wind or paint the fire ---------- */
Object.assign(STICKY_ARM,{wzfire:1,wztor:1});
const WZA={wzfire:'🔥 Fire: tap or drag',wztor:'🌪️ Tornado: tap or drag'};
{const f=setArmed;setArmed=function(k){const r=f.apply(this,arguments);try{if(WZA[k]){const b=document.getElementById('armBan');if(b){b.querySelector('#armT').textContent=WZA[k];b.classList.add('show');}}}catch(e){}WZP.id=null;return r;};}
const WZP={id:null,x:0,y:0,t:0,moved:false,lx:0,lz:0,on:false};
function wzFinger(x,y,first){const p=hitGround(x,y);if(!p)return;if(Math.hypot(p.x,p.z)>WR+9)return;
 if(armed==='wzfire'){if(!first&&Math.hypot(p.x-WZP.lx,p.z-WZP.lz)<.75)return;let n=1,x0=p.x,z0=p.z;if(!first){const d=Math.hypot(p.x-WZP.lx,p.z-WZP.lz);n=Math.min(7,Math.ceil(d/.95));x0=WZP.lx;z0=WZP.lz;}for(let i=1;i<=n;i++)wzLight(first?p.x:lerp(x0,p.x,i/n),first?p.z:lerp(z0,p.z,i/n),first?24:7,true);WZP.lx=p.x;WZP.lz=p.z;}
 else if(armed==='wztor'){const E=WZ.ev;if(!E||E.k!=='tor'){wzStart('tor',{x:p.x,z:p.z});return;}E.tx=clamp(p.x,-WR,WR);E.tz=clamp(p.z,-WR,WR);E.steer=T+7;E.dur=Math.min(200,Math.max(E.dur,E.t+38));}}
(()=>{const mine=()=>armed==='wzfire'||armed==='wztor',o={capture:true};
 window.addEventListener('pointerdown',e=>{if(e.target!==canvas||!mine())return;if(WZP.id!=null){ptrs.set(WZP.id,{x:WZP.x,y:WZP.y});WZP.id=null;WZP.pin=2;return;}if(ptrs.size)return;e.stopImmediatePropagation();try{audioInit();unlockVoice();}catch(_){}try{canvas.setPointerCapture(e.pointerId);}catch(_){}closeMenu();controls.lastTouch=T;controls.azV=controls.elV=0;Object.assign(WZP,{id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,moved:false,t:performance.now()});},o);
 window.addEventListener('pointermove',e=>{if(WZP.id!==e.pointerId)return;if(!mine()){WZP.id=null;return;}e.stopImmediatePropagation();WZP.x=e.clientX;WZP.y=e.clientY;const n=performance.now();if(!WZP.moved&&(Math.hypot(e.clientX-WZP.x0,e.clientY-WZP.y0)<9||n-WZP.t<70))return;if(n-(WZP.mt||0)<45)return;WZP.mt=n;const first=!WZP.moved;WZP.moved=true;userAct();wzFinger(e.clientX,e.clientY,first);},o);
 const up=e=>{if(WZP.id!==e.pointerId)return;e.stopImmediatePropagation();const c=e.type==='pointercancel';WZP.id=null;if(!mine()||c)return;if(!WZP.moved){userAct();wzFinger(e.clientX,e.clientY,true);}};window.addEventListener('pointerup',up,o);window.addEventListener('pointercancel',up,o);})();
function wzSheet(){const E=WZ.ev,on=k=>E&&E.k===k||(k==='fire'&&WZF.L.length)?'now':'';const n=(W.night||0)>.5;
 choiceSheet('🌪️ Wild weather','',[['bolt','⚡','Lightning',''],['fire','🔥','Fire',on('fire')],['tor','🌪️','Tornado',on('tor')],['hur','🌀','Hurricane',on('hur')],['hail','🧊','Hail',on('hail')],['bliz','❄️','Blizzard',on('bliz')],['heat','🏜️','Heat wave',on('heat')],['quake','🪨','Earthquake',on('quake')],['stars','🌠','Falling stars',on('stars')],['aur','🌌','Northern lights',on('aur')||(n?'':'at night')],['bow','🌈','Rainbow',''],['calm','🌤️','Calm it all','']],k=>{
  try{document.body.classList.remove('pwOpen');const t=document.getElementById('pwTog');if(t&&t.firstChild)t.firstChild.textContent='✋';}catch(e){}PWG.back=0;
  if(k==='bliz')snowHand('snow');else if(k==='calm')snowHand('clear');
  if(k==='bolt')setArmed('bolt');else if(k==='fire')setArmed('wzfire');else if(k==='tor')setArmed('wztor');else if(k==='calm'){setArmed(null);wzCalm();}
  else if(k==='aur'&&(W.night||0)<.4){wzMem().aur=1;saveSoon();toast('The northern lights will come out after dark.');}else wzStart(k);},'wzS');}
(()=>{const st=document.createElement('style');st.textContent=`.rsCard.wzS{width:min(94vw,470px)}.rsCard.wzS .rsH{margin-bottom:8px}.wzS .rsB{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.rsCard.wzS button{margin-top:0;min-height:46px;display:flex;align-items:center;gap:7px}.rsCard.wzS button span{margin:0 0 0 auto}.rsCard.wzS .rsX{justify-content:center;min-height:38px;padding:6px;margin-top:6px}
#armBan{top:calc(env(safe-area-inset-top) + 122px)!important;white-space:nowrap}
@media (max-height:480px){.rsCard.wzS{width:min(94vw,760px);padding:10px 12px}.wzS .rsB{grid-template-columns:repeat(4,1fr);gap:7px;margin:0 -12px;padding:0 12px 4px}.rsCard.wzS button{font-size:13.5px;padding:8px 9px}}`;document.head.appendChild(st);
 const add=()=>{if(document.getElementById('pWild'))return true;const r=document.getElementById('pRain'),p=document.getElementById('pwPanel');if(!r||!p||!p.contains(r))return false;const b=document.createElement('button');b.className='pw glass';b.id='pWild';b.setAttribute('aria-label','Wild weather');b.innerHTML='<i class="pl">Wild weather</i>🌪️';r.parentNode.insertBefore(b,r.nextSibling);b.addEventListener('pointerdown',e=>e.stopPropagation());b.addEventListener('click',e=>{e.stopPropagation();try{audioInit();}catch(_){}userAct();wzSheet();});return true;};
 const go=n=>{let ok=false;try{ok=add();}catch(e){softErr('wild button',e);}if(!ok&&n<12)setTimeout(()=>go(n+1),700);};setTimeout(()=>go(0),1000);
 try{CV_DRAMA.push([/tornado|hurricane|blizzard|shook the earth|earth shook|set fire to the grass|wildfire|heat wave|hail came down/i,'god',72]);}catch(e){}})();
