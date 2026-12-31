/* ================= light with depth =================
   Everything looked flat for four plain reasons: the glow of the sky was nearly as strong as the sun, at noon the sun stood almost overhead, only things within a few steps of Job
   had shadows, and near and far had the same light. Now: a stronger, warmer and lower sun against a cooler, weaker sky; shadows wherever you look (finer close up, wider from high up);
   the shadows of clouds drifting over the land; a thin bright edge on people and houses turned away from you; a little more contrast. It is all a few sums per pixel in the light
   the game already works out: no extra pass over the screen, no extra light. window.__noLight=1 before the start brings the old light back. */
const LT={on:!window.__noLight,v:new Float32Array(4),s:new Float32Array(4),ext:8,cx:0,cz:0,blob:null,m:new THREE.Matrix4(),r:new THREE.Vector3(),u:new THREE.Vector3(),c:new THREE.Vector3(),d:new THREE.Vector3(),h:new THREE.Vector3(),n:0};
// v: x clock of the clouds, y how dark their shadows are, z bright edge, w how much of the sky's fill is held back.  s: warm haze toward the sun (screen colour, strength)
if(LT.on){(()=>{const C=THREE.ShaderChunk,L=THREE.ShaderLib,rep=(k,a,b)=>{if(!C[k].includes(a)){softErr('light',new Error('piece '+k));return;}C[k]=C[k].replace(a,b);};
 for(const k of ['physical','standard','phong','lambert'])if(L[k]){L[k].uniforms.uLt={value:LT.v};L[k].uniforms.uLs={value:LT.s};}   // (one shared array: every material reads the same numbers)
 rep('lights_physical_pars_fragment','struct PhysicalMaterial','uniform vec4 uLt;uniform vec4 uLs;\nstruct PhysicalMaterial');
 rep('lights_fragment_begin','IncidentLight directLight;',`IncidentLight directLight;
#ifdef STANDARD
 float ltCl=1.;
 if(uLt.y>.004){vec3 ltW=cameraPosition-vViewPosition*mat3(viewMatrix);vec2 q=ltW.xz*.008+vec2(uLt.x*.0034,uLt.x*.0014);
  vec2 a=abs(fract(q.yx*.83+vec2(.2,.65))*2.-1.);q+=.24*a*a*(3.-2.*a);
  vec4 w=abs(fract(vec4(q.x,q.y*.87+.27,q.x*2.3+q.y*1.1,q.y*2.7-q.x*.6))*2.-1.);w=w*w*(6.-4.*w)-1.;float n=w.x*w.y+.42*w.z*w.w;ltCl=1.-uLt.y*smoothstep(-.05,.55,n);}
#endif`);
 rep('lights_fragment_begin','getDirectionalDirectLightIrradiance( directionalLight, geometry, directLight );',`getDirectionalDirectLightIrradiance( directionalLight, geometry, directLight );
#ifdef STANDARD
		directLight.color *= ltCl;
#endif
`);
 rep('lights_fragment_maps','iblIrradiance += getLightProbeIndirectIrradiance( geometry, maxMipLevel );','iblIrradiance += getLightProbeIndirectIrradiance( geometry, maxMipLevel )*(1.-uLt.w);');
 C.lights_fragment_end+=`
#if defined(STANDARD) && NUM_HEMI_LIGHTS>0 && NUM_DIR_LIGHTS>0
 {float ltU=dot(geometry.normal,(viewMatrix*vec4(0.,1.,0.,0.)).xyz);float ltF=1.-saturate(dot(geometry.normal,geometry.viewDir));ltF*=ltF;ltF*=ltF*(1.-smoothstep(.45,.9,ltU));
  float ltB=.25+.75*saturate(.5-.5*dot(directionalLights[0].direction,geometry.viewDir));
  reflectedLight.indirectDiffuse+=uLt.z*ltF*(.55+.45*ltU)*(hemisphereLights[0].skyColor*.5+directionalLights[0].color*ltB*.3)*(diffuseColor.rgb*.75+.06);}
#endif`;
 rep('fog_fragment','gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );',`
#if defined(STANDARD) && NUM_DIR_LIGHTS>0
 float ltS=saturate(-dot(normalize(vViewPosition),directionalLights[0].direction));
 gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(fogColor,uLs.rgb,uLs.a*ltS*ltS*ltS*ltS),fogFactor);
#else
 gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`);
 if(MOBILE)C.encodings_fragment+=`
#ifdef TONE_MAPPING
 {vec3 ltG=clamp(gl_FragColor.rgb,0.,1.);ltG+=ltG*(1.-ltG)*(ltG-.34)*.85;gl_FragColor.rgb=mix(vec3(dot(ltG,vec3(.3,.59,.11))),ltG,1.05);}
#endif`;})();
 // the palette: warm sun, cool shade
 Object.assign(PL.day,{sun:LC('#ffe6bd'),sunI:4.15,hs:LC('#b4d2ff'),hg:LC('#5d7f38'),hI:.54,exp:1.03});
 Object.assign(PL.dusk,{sun:LC('#ff9d55'),sunI:3.1,hs:LC('#9a8ce0'),hI:.8,exp:1.42});
 Object.assign(PL.night,{sun:LC('#b4ccff'),sunI:1.25,hs:LC('#6f8ee0'),hg:LC('#2c4270'),hI:.95,exp:1.72});}
// a sun that never stands straight overhead
if(LT.on)sunDirFor=function(t){const s=Math.sin(t);return SET.clone().multiplyScalar(-Math.cos(t)).addScaledVector(UP,s*.78).addScaledVector(SOUTH,s*(s>0?.72:.35)).normalize();};
/* ---- shadows where you look ---- */
const LT_EXT=[8,13,21,32,46];
function ltShadow(){const cam=sun.shadow.camera,t=controls.target,jp=KS.pos,dist=camera.position.distanceTo(t);let i=LT_EXT.indexOf(LT.ext);if(i<0)i=0;const want=dist*.85+2.5;
 while(i<LT_EXT.length-1&&want>LT_EXT[i]*1.08)i++;while(i>0&&want<LT_EXT[i-1]*.92)i--;const e=LT_EXT[i];
 if(e!==LT.ext){LT.ext=e;cam.left=cam.bottom=-e;cam.right=cam.top=e;cam.near=1;cam.far=60+e*2.2;cam.updateProjectionMatrix();}
 // the middle: what you look at (a little toward the eye, where shadows fill more of the screen)
 let x=t.x,z=t.z;if(Math.hypot(jp.x-x,jp.z-z)<e*.45&&e<=13){x=jp.x;z=jp.z;}else{const dx=camera.position.x-x,dz=camera.position.z-z,d=Math.hypot(dx,dz)||1,k=Math.min(d,e*.3)/d;x+=dx*k;z+=dz*k;}
 const texel=2*e/(sun.shadow.mapSize.x||2048);sun.shadow.normalBias=.016+texel*1.35;sun.shadow.bias=-.0003-texel*.004;
 const D=LT.d.copy(sun.position).sub(sun.target.position).normalize(),y=gY(x,z);if(D.dot(LT.h)<.99999)LT.h.copy(D);else D.copy(LT.h);   // the light turns in quarter-degree steps: with a sun that crept a hair further on every frame, the edge of every shadow in view trembled all the time
 // moved only in whole steps of the shadow picture, so edges do not crawl when you pan
 LT.r.set(D.z,0,-D.x).normalize();LT.u.crossVectors(D,LT.r);LT.c.set(x,y,z);const a=LT.c.dot(LT.r),b=LT.c.dot(LT.u),st=texel*4;LT.c.addScaledVector(LT.r,Math.round(a/st)*st-a).addScaledVector(LT.u,Math.round(b/st)*st-b);
 sun.target.position.copy(LT.c);sun.position.copy(LT.c).addScaledVector(D,25+e*1.1);sun.target.updateMatrixWorld();}
// these four numbers are told to every kind of surface there is: only when the change could be seen (the shadows of the clouds move on eight times a second, five centimetres at a time)
LT.w=[0,0,0,0];
function ltTell(a,b){if(!(Math.abs(a[0]-b[0])<.12))b[0]=a[0];for(let i=1;i<4;i++)if(!(Math.abs(a[i]-b[i])<.002)||a[i]===0)b[i]=a[i];}
{const _uw=updWorld;updWorld=function(dt){const r=_uw.apply(this,arguments);if(!LT.on)return r;try{const day=W.day,dk=W.dusk,ng=W.night,gray=Math.max(W.rain,W.fog*.7,W.snow);
   const v=LT.w;v[0]=(T*(W.storm?2.2:1))%5000;v[1]=(.42*day+.3*dk+.14*ng)*(1-gray*.85)*(W.weather==='clear'?1:.7);v[2]=1.15*day+1.3*dk+.9*ng;v[3]=.5*day+.35*dk+.05*ng;if(SNW.k>0)v[3]*=1-SNW.k*.4;
   const c=SU.uSunColor.value;LT.s[0]=.55+.45*Math.min(1,c.r);LT.s[1]=.42+.52*Math.min(1,c.g);LT.s[2]=.3+.55*Math.min(1,c.b);LT.s[3]=(.5*day+.75*dk)*(1-gray);
   if(SNW.k>0){renderer.toneMappingExposure*=1-SNW.k*.04*day;v[1]*=1-SNW.k*.2;hemi.intensity*=1-SNW.k*.12;}   // bright ground: keep the shape of the drifts
   ltTell(v,LT.v);
   if(!CAVE.on&&!DRM.on)ltShadow();ltBlobs();}catch(e){if(!LT.bad){LT.bad=1;softErr('light',e);}}return r;};}
/* ---- a soft dark patch under everyone the sun's shadow does not reach (far off, or in a crowd): one drawing for all of them ---- */
function ltBlobs(){if(++LT.n%3)return;let m=LT.blob;if(!m){const g=new THREE.CircleGeometry(1,18);g.rotateX(-Math.PI/2);const mt=new THREE.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,uniforms:{k:{value:.4}},
    vertexShader:'varying float r;void main(){r=length(position.xz);gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',fragmentShader:'uniform float k;varying float r;void main(){float a=1.-r;gl_FragColor=vec4(.02,.05,.03,a*a*(3.-2.*a)*k);}'});
   m=LT.blob=new THREE.InstancedMesh(g,mt,96);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.frustumCulled=false;m.renderOrder=1;m.userData.noGrass=1;m.count=0;scene.add(m);}
 let n=0;const cp=camera.position;for(const o of OBJ.list){if(n>=96)break;if(!o.alive||!o.g||!o.g.visible||o.air||o.held)continue;if(!o.person&&!o.life&&!o.animal)continue;const p=o.g.position,dx=p.x-cp.x,dz=p.z-cp.z;if(dx*dx+dz*dz>4900)continue;if(o.person&&o._far===false&&LT.ext>12||o.__rise&&o.__rise.w)continue;   // (nobody upstairs in a tower darkens the hall)
  const s=o.person?.42:clamp(o.size?Math.max(o.size.x,o.size.z)*.5:.4,.15,1.2);const y=heightAt(p.x,p.z);if(p.y-y>1.2)continue;const h=Math.max(y,p.y),q=gSlope(p.x,p.z),f=h<q.h+.06?s:0;LT.m.set(s,0,0,p.x,q.x*f,1,q.z*f,h+.03,0,0,s,p.z,0,0,0,1);m.setMatrixAt(n++,LT.m);}
 m.count=n;m.instanceMatrix.needsUpdate=true;m.material.uniforms.k.value=(.42*W.day+.34*W.dusk+.3*W.night)*(1-SNW.k*.5);}
setTimeout(()=>{try{Object.assign(window.__JOB,{LT});}catch(e){}},0);
/* ---- the sky's fill light by a short sum ----
   Every lit pixel used to look up the blurred picture of the sky twice: eight to sixteen reads from a texture, each one unpacked. All that came back was a colour that runs smoothly from
   "sky above" to "ground below", with a warm glow toward the sun. Measured, that was about a quarter of all the work of drawing a frame, and so a good share of a warm phone.
   The same colour now comes from a few multiplications per pixel, fitted against the real blurred picture (the numbers below are that fit: a how much of the sky's top a surface facing
   that way receives, b how much of the horizon, the rest is the ground; s the glow around the sun). Only what really mirrors (water, ice, glass, metal) still reads the picture.
   Two spare lights (lightning, the campfire) were also worked out in full for every pixel while they were dark: now only where they shine.
   window.__noSkyQ=1 before the start brings the old way back. */
const SKQ={on:!window.__noSkyQ,u:new Float32Array(15),w:new Float32Array(15),amp:[0.0,0.0017,0.0125,0.0389,0.0846,0.1504,0.2343,0.3325,0.4401,0.5509,0.659,0.7587,0.8457,0.9165,0.97,0.9972,1.0095,1.0113,1.0078,1.0039,1.0138],axy:[1.0,-0.0343,-0.017,0.0026,0.0236,0.0462,0.0708,0.0978,0.1278,0.1615,0.1996,0.2496,0.3059,0.3694,0.4412,0.5217,0.6113,0.7023,0.7995,0.8997,1.0]};
function skqSet(){if(window.__noenvupd||window.__inSpace)return;const u=SKQ.w,t=SU.uTop.value,h=SU.uHorizon.value,g=envGroundMat.color,sc=SU.uSunColor.value,sd=SU.uSunDir.value;
 const len=Math.hypot(sd.x,sd.y,sd.z)||1,sy=clamp(sd.y/len,-1,1),hn=Math.hypot(sd.x,sd.z)/len;if(!(t.r+h.r+g.r+sc.r+sy>=-9))return;   // (never a broken number into the light)
 u[0]=t.r;u[1]=t.g;u[2]=t.b;u[3]=h.r;u[4]=h.g;u[5]=h.b;u[6]=g.r;u[7]=g.g;u[8]=g.b;
 // a low sun's glow is cut by the horizon: weaker, and its middle stands higher than the sun itself
 const q=(sy+1)*10,i=Math.min(19,Math.floor(q)),f=q-i,a=SKQ.amp[i]+(SKQ.amp[i+1]-SKQ.amp[i])*f,ay=clamp(SKQ.axy[i]+(SKQ.axy[i+1]-SKQ.axy[i])*f,-1,1),w=Math.sqrt(Math.max(0,1-ay*ay));
 u[9]=sc.r*a;u[10]=sc.g*a;u[11]=sc.b*a;if(hn>1e-4){u[12]=sd.x/len/hn*w;u[13]=ay;u[14]=sd.z/len/hn*w;}else{u[12]=0;u[13]=1;u[14]=0;}
 // told to every kind of surface: not for a change too small to be seen
 const v=SKQ.u;for(let j=0;j<15;j++)if(!(Math.abs(u[j]-v[j])<(j<12?.003*Math.abs(v[j])+2e-5:.002))){v.set(u);break;}}
if(SKQ.on){(()=>{const C=THREE.ShaderChunk,L=THREE.ShaderLib,k='envmap_physical_pars_fragment',a1='vec4 envMapColor = textureCubeUV( envMap, worldNormal, 1.0 );',a2='vec4 envMapColor = textureCubeUV( envMap, reflectVec, roughness );',h0='#if defined( USE_ENVMAP )';
 if(!C[k]||!C[k].includes(a1)||!C[k].includes(a2)||!C[k].startsWith(h0)){softErr('light',new Error('piece '+k));SKQ.on=false;return;}
 for(const n of ['physical','standard'])if(L[n])L[n].uniforms.uSq={value:SKQ.u};
 C[k]=C[k].replace(h0,h0+`
	uniform vec3 uSq[5];
	vec3 skqFill( vec3 d ) { float y = d.y, u = dot( d, uSq[4] );
		float a = ((((((0.00350*y-0.00585)*y-0.05615)*y-0.07851)*y+0.21190)*y+0.54138)*y+0.30389);
		float b = ((((((0.00184*y+0.01093)*y+0.09449)*y-0.07753)*y-0.34207)*y+0.08818)*y+0.29617);
		float s = max( 0., ((((((-0.00524*u-0.00130)*u+0.04035)*u+0.10103)*u+0.13843)*u+0.10415)*u+0.03070) );
		return uSq[0] * a + uSq[1] * b + uSq[2] * ( 1. - a - b ) + uSq[3] * s; }`).replace(a1,'vec4 envMapColor = vec4( skqFill( worldNormal ), 1.0 );').replace(a2,`vec4 envMapColor;
			float skW = metalness < 0.3 ? smoothstep( 0.36, 0.5, roughness ) : 0.;   // from the picture of the sky over to the formula, gradually: skin lies right around one half, and a hard line there left light specks all over it
			envMapColor = vec4( 0. );
			if ( skW < 1. ) envMapColor = textureCubeUV( envMap, reflectVec, roughness ) * ( 1. - skW );
			if ( skW > 0. ) envMapColor += vec4( skqFill( reflectVec ), 1.0 ) * skW;`);
 const p='lights_fragment_begin',r0='RE_Direct( directLight, geometry, material, reflectedLight );',ip=C[p].indexOf(r0);
 if(ip>C[p].indexOf('NUM_POINT_LIGHTS')&&ip<C[p].indexOf('NUM_SPOT_LIGHTS'))C[p]=C[p].replace(r0,'if ( directLight.visible ) { '+r0+' }');else softErr('light',new Error('piece '+p));
 try{skqSet();}catch(e){}
 const _uw=updWorld;updWorld=function(dt){const r=_uw.apply(this,arguments);try{skqSet();}catch(e){if(!SKQ.bad){SKQ.bad=1;softErr('light',e);}}return r;};})();}
