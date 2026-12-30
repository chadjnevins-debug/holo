/* ================= the great nights: New Year's Eve and the other nights with fireworks =================
   The day itself is only named in the morning; the feast is held at the hour it belongs to. On the last night of the year nobody goes to bed before
   midnight: a short show on the hour from eight o'clock on, the countdown, the great show, and then home to bed.
   All the fireworks together are one single drawing, worked out by the graphics chip: seven shells of a hundred and ten sparks. ================= */
const NYR={N:7,P:110,i:0,m:null,end:0,U:null,cr:null,up:null,met:0};
/* from when until when each great day is held */
const NYR_AT={nye:[18.6,22.7],halloween:[18,22.4],midsummer:[18.2,22.4],newyear:[11,20.5],christmas:[10.5,20.5],thanks:[11,20.5]};
function nyrEve(d){return d.getMonth()===11&&d.getDate()===31;}
/* the seconds between two rockets right now; 0 when there are none */
function nyrGap(d,ks,night){const h=d.getHours()+d.getMinutes()/60+d.getSeconds()/3600,s=(h%1)*3600;if((W.night||0)<.3||W.storm>.5)return 0;
 if(ks.includes('newyear')&&h<.6)return h<.075?1.1:h<.16?2.6:18;
 if(ks.includes('nye')&&h>=20)return s<70?2.6:0;
 if(ks.includes('fireworks')&&h>21.4&&h<22.6)return h<21.52?1.4:s<70?2.6:0;
 if(ks.includes('midsummer')&&night&&h>22&&h<22.6)return s<80?2.4:0;return 0;}
function nyrMesh(){if(NYR.m)return NYR.m;const N=NYR.N,P=NYR.P,g=new THREE.InstancedBufferGeometry(),D=new Float32Array(N*P*4),I=new Float32Array(N*P);g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([0,-1,0,0,1,0,1,-1,0,1,1,0]),3));g.setIndex([0,2,1,1,2,3]);
 for(let i=0;i<N;i++)for(let j=0;j<P;j++){const q=(i*P+j)*4,y=1-2*(j+.5)/P,r=Math.sqrt(Math.max(0,1-y*y)),a=j*2.39996+i;D[q]=Math.cos(a)*r;D[q+1]=y;D[q+2]=Math.sin(a)*r;D[q+3]=j===P-1?2:Math.random();I[i*P+j]=i;}
 g.setAttribute('aD',new THREE.InstancedBufferAttribute(D,4));g.setAttribute('aI',new THREE.InstancedBufferAttribute(I,1));g.instanceCount=N*P;
 const v4=()=>Array.from({length:N},()=>new THREE.Vector4(0,-999,0,-1e6)),v3=()=>Array.from({length:N},()=>new THREE.Vector3(1,1,1));
 const U=NYR.U={uT:{value:0},uH:{value:900},uS:{value:v4()},uG:{value:v4()},uC:{value:v3()},uD:{value:v3()}};
 const mt=new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:false,toneMapped:false,blending:THREE.AdditiveBlending,
  // uS: where it bursts and when; uG: from what height it rises, how wide, what kind (0 ball, 1 ring, 2 willow, 3 ball in a ball), how long it rises. Every spark is one thin strip from where it was a moment ago to where it is
  vertexShader:`attribute vec4 aD;attribute float aI;uniform float uT,uH;uniform vec4 uS[7],uG[7];uniform vec3 uC[7],uD[7];varying vec4 vC;varying vec3 vP;
vec3 at(float t,vec3 c,vec3 d,float R,float w,float g){t=max(t,0.);return c+d*R*(1.-exp(-(w>.5?1.7:2.4)*t))-vec3(0.,(w>.5?1.5:.75)*t*t*g,0.);}
void main(){int i=int(aI+.5);vec4 S=uS[i],G=uG[i];float t=uT-S.w,a=0.,z=.05*G.y/6.,gs=G.y/6.,w=step(1.5,G.z)*step(G.z,2.5),fl=0.;vec3 c=uC[i],h=S.xyz,b=h;
 if(t<0.){float l=aD.w*1.6,u=1.+t/G.w-l*.16,u2=u-.1-.5*aD.w;if(aD.w<.09&&u>0.&&u<1.){float e=1.-(1.-u)*(1.-u),e2=1.-(1.-max(u2,0.))*(1.-max(u2,0.));h.y=mix(G.x,S.y,e);b.y=mix(G.x,S.y,e2);h.x+=sin(u*9.+aI)*.12+aD.x*.1;b.x+=sin(u2*9.+aI)*.12+aD.x*.1;h.z+=aD.z*.1;b.z+=aD.z*.1;a=.8*(1.-aD.w*8.);z*=.8;c=vec3(1.,.66,.3);}}
 else if(aD.w>1.5){float k=t/.36;if(k<1.){fl=1.;a=(1.-k)*(1.-k)*.42;c=mix(c,vec3(1.),.4);}}
 else{float L=(1.35+aD.w*.75)*(1.+w*.9);if(t<L){vec3 d=aD.xyz;float R=G.y*(.9+aD.w*.14),q=t/L;
  if(G.z>.5&&G.z<1.5)d=normalize(vec3(d.x,d.y*.1+d.x*.45,d.z));if(G.z>2.5&&fract(aD.w*7.)<.42){R*=.52;c=uD[i];}
  h=at(t,S.xyz,d,R,w,gs);b=at(t-(w>.5?.5:.2)*(1.-.35*q),S.xyz,d,R,w,gs);a=(1.-q*q)*1.15;if(q>.7)a*=.6+.4*sin(uT*24.+aD.w*80.);z*=1.-q*.4;if(w>.5)c=mix(vec3(1.,.93,.72),c,min(1.,q*1.8));}}
 vec3 e=cameraPosition-h;float ds=max(1.,length(e)),mn=ds/uH*.9;e/=ds;vec3 p;
 if(fl>.5){vec3 r=normalize(cross(vec3(0.,1.,0.),e)),o=cross(e,r);p=h+(r*(position.x*2.-1.)+o*position.y)*G.y*.95;}
 else{vec3 D=h-b;float l=length(D);D=l>.001?D/l:vec3(0.,1.,0.);vec3 V=cross(D,e);float vl=length(V);V=vl>.02?V/vl:normalize(cross(vec3(0.,1.,.01),e));z=max(z,mn);p=mix(b-D*z,h+D*z,position.x)+V*position.y*z*1.35;}
 vP=vec3(position.x,position.y,fl);vC=vec4(c,a);gl_Position=a<=0.?vec4(0.,0.,-9.,1.):projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:`varying vec4 vC;varying vec3 vP;void main(){float a;vec3 c=vC.rgb;if(vP.z>.5){a=max(0.,1.-length(vec2(vP.x*2.-1.,vP.y)));a*=a;}else{float y=1.-abs(vP.y);a=y*y*(.1+.9*pow(vP.x,1.8))*1.25;c=mix(c,vec3(1.),smoothstep(.86,1.,vP.x)*y*.35);}gl_FragColor=vec4(c*a*vC.a,1.);
 #include <encodings_fragment>
}`});
 const m=NYR.m=new THREE.Mesh(g,mt);m.frustumCulled=false;m.renderOrder=4;m.visible=false;m.matrixAutoUpdate=false;const b=new THREE.Vector2();
 m.onBeforeRender=()=>{U.uT.value=T-NYR.t0;renderer.getDrawingBufferSize(b);U.uH.value=b.y*.5/Math.tan(camera.fov*Math.PI/360);if(T>NYR.end)m.visible=false;};NYR.t0=T;scene.add(m);return m;}
/* one rocket: up from the ground, a pause, the burst, and the bang a moment later */
function nyrShoot(x,z,h,R){const m=nyrMesh();if(T<NYR.end-60||T-NYR.t0>3000){NYR.t0=T;for(const s of NYR.U.uS.value)s.w=-1e6;}const i=NYR.i=(NYR.i+1)%NYR.N,U=NYR.U,g=gY(x,z),up=Rn(1.1,1.5),kind=pick([0,0,1,2,2,3,3]),C=['#ff5a4d','#ffd35a','#5ac8ff','#8dff7a','#ff9be4','#ffffff','#b99bff'],c=pick(C),e=pick(C.filter(q=>q!==c)),t=new THREE.Color();
 U.uS.value[i].set(x,g+h,z,T-NYR.t0+up);U.uG.value[i].set(g+.4,R||6,kind,up);t.set(kind===2?'#ffc46a':c).convertSRGBToLinear();U.uC.value[i].set(t.r,t.g,t.b);t.set(e).convertSRGBToLinear();U.uD.value[i].set(t.r,t.g,t.b);
 NYR.end=Math.max(NYR.end,T+up+4.8);m.visible=true;const d=camera.position.distanceTo(new THREE.Vector3(x,g+h,z)),v=clamp(1.25-d/130,.12,1);setTimeout(()=>{try{nyrBang(v,kind);}catch(q){}},(up+Math.min(.5,d/340))*1000);}
function nyrBang(v,kind){if(document.hidden||!AU.ctx||!AU.on||!AU.started)return;const c=AU.ctx,t=c.currentTime,o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.setValueAtTime(105,t);o.frequency.exponentialRampToValueAtTime(40,t+.32);env(g,t,.004,.3*v,.42);o.connect(g);g.connect(AU.fx);o.start(t);o.stop(t+.5);
 const s=noiseSrc(false),f=c.createBiquadFilter(),q=c.createGain();f.type='lowpass';f.frequency.setValueAtTime(1500,t);f.frequency.exponentialRampToValueAtTime(180,t+.5);env(q,t,.003,.16*v,.55);s.connect(f);f.connect(q);q.connect(AU.fx);s.start(t);s.stop(t+.7);
 if(kind>=2)for(let i=0;i<7;i++){const u=t+.55+i*.09+Math.random()*.07,n=noiseSrc(false),h=c.createBiquadFilter(),k=c.createGain();h.type='highpass';h.frequency.value=3200;env(k,u,.001,.028*v,.03);n.connect(h);h.connect(k);k.connect(AU.fx);n.start(u);n.stop(u+.05);}}
/* over the roofs, somewhere in the upper half of what the player is looking at */
function nyrOver(){const v=new THREE.Vector3(Rn(-.72,.72),Rn(.3,.86),.5).unproject(camera).sub(camera.position).normalize(),D=clamp(camera.position.distanceTo(controls.target)*1.35,34,150)*Rn(.85,1.2),p=camera.position.clone().addScaledVector(v,D),k=D/46,h=clamp(p.y-gY(p.x,p.z),10*Math.min(1.6,k),34*Math.min(1.6,k));nyrShoot(p.x,p.z,h,clamp(6*k,5,15));}
firework=function(x,z,h){nyrShoot(x,z,h||12,6);};
function nyrShow(gap){if(DRM.on||window.__inSpace)return;const n=gap>=3?(Math.random()<3/gap?1:0):Math.round(3/gap);for(let i=0;i<n;i++)setTimeout(()=>{try{if(!document.hidden)nyrOver();}catch(e){}},(i+Math.random()*.7)/Math.max(1,n)*3000);}
/* the last night of the year is long: bedtime is midnight, and some stay up a little longer */
{const f=routine;routine=function(){const r=f.apply(this,arguments);try{const d=new Date(NOW());if(d.getMonth()===11&&d.getDate()===31&&r.hr>=r.bed&&r.hr>12){r.ph='evening';r.bed=24;}else if(r.hr<.4&&d.getMonth()===0&&d.getDate()===1)r.ph='evening';}catch(e){}return r;};}
{const f=rtnBlock;rtnBlock=function(o){const b=f.apply(this,arguments);if(b!=='night')return b;try{const h=routine().hr;if(h<.6){const d=new Date(NOW());if(d.getMonth()===0&&d.getDate()===1&&!isKid(o)&&!isElder(o)&&h<.12+rtnH(o,'nyr')*.45)return 'late';}}catch(e){}return b;};}
/* those who are up and about look up and cheer when the clock strikes */
function nyrStrike(){try{const c=controls.target,L=people().filter(o=>o.life&&o.life.act!=='sleep'&&!o.seated&&!o.held&&!o.air&&!o.moving&&!isBaby(o)&&!(o.__rise&&o.__rise.w)&&Math.hypot(o.g.position.x-c.x,o.g.position.z-c.z)<60).slice(0,40);
  for(const o of L){lpSet(o,Math.random()<.65?'cheer':'clap');o.__lpEnd=T+Rn(3,6);}const w=L.filter(o=>!isKid(o)&&npcHear(o)>.25)[0];if(w)setTimeout(()=>{try{if(w.alive)npcSay(w,pick(['Happy new year!','A new year! To all of us!','We made it. All of us. Happy new year.']),3,true);}catch(e){}},6500);}catch(e){softErr('new year',e);}}
/* the feast table and the tree stand on a free piece of ground near the fire: not in a wall, a seat or a bed of flowers, and never set down on top of somebody.
   hw: half its length (it lies east to west), r: how much room round it. null: not now, somebody is in the way */
function holSpot(k,dx,dz,hw,r){const c=CAMP.pos,O=solidObstacles(),fr=(x,z)=>{for(let u=-1;u<=1;u+=hw>1?.34:1){const X=x+u*hw;if(bldAt(X,z,r+.2)||!vlOpen2(X,z,O,r))return false;}return true;};let at=NYR.sp&&NYR.sp.k===k?NYR.sp:null;
 if(!at||!fr(at.x,at.z)){const a0=Math.atan2(dx,dz);at=null;for(let q=0;q<7&&!at;q++)for(let i=0;i<14&&!at;i++){const a=a0+(i%2?1:-1)*Math.ceil(i/2)*.45,R=Math.hypot(dx,dz)+q*1.6,x=c.x+Math.sin(a)*R,z=c.z+Math.cos(a)*R;if(fr(x,z))at={k,x,z};}if(!at)at={k,x:c.x+dx,z:c.z+dz};NYR.sp=at;}
 const on=p=>Math.abs(p.x-at.x)<hw+.7&&Math.abs(p.z-at.z)<r+.5;if(on(KS.pos)||OBJ.list.some(o=>o.alive&&o.g&&(o.person||o.move&&o.move!=='none')&&on(o.g.position)))return null;return [at.x,at.z];}
function vlOpen2(x,z,O,r){if(Math.hypot(x-CAMP.garden.x,z-CAMP.garden.z)<2.3+r*.6||Math.hypot(x-CAMP.pos.x,z-CAMP.pos.z)<2.2+r*.6||Math.hypot(x-POND.pos.x,z-POND.pos.z)<(POND.rEff||POND.r)+r+.4)return false;for(const q of O)if(Math.hypot(x-q.x,z-q.z)<q.r+r*.8)return false;return true;}
setTimeout(()=>{try{Object.assign(window.__JOB,{NYR,holSpot,NYR_AT,nyrGap,nyrShoot,nyrOver,nyrShow,nyrStrike});}catch(e){}},0);
