/* ================= tracks in the snow =================
   The snow lay as one untouched white sheet, however many people crossed it, and that made it look painted on. Now everybody who walks leaves a mark:
   - a small map of the whole land (TRK.d, one number for every third of a step) remembers where feet have gone. The ground reads it: a few crossings pack the snow grey,
     a way that is walked all day wears down to the earth. It fills in again by itself, slowly on a clear day and quickly when new snow falls.
   - close up, each step leaves a footprint (one drawing for all of them), which fades after a minute or so. A print is a shade pressed into the snow: it darkens whatever light the
     snow is in a little (one fixed colour showed as black specks at night).
   - and the light: the snow is no longer so bright that everything else had to be dimmed for it. It is a warm white in the sun and blue in the shade, a pale moonlit grey at night.
   Nothing of it is saved; the ways are trodden again within minutes of opening the game. */
const TRK={thin:98,n:LBIG?1024:512,R:LBIG?WR+11:96,nn:512,ts:128,d:null,tex:null,dirty:0,upT:0,row:0,pi:0,seed:0,on:0,N:MOBILE?2400:3600,i:0,lo:-1,hi:-1,pend:0,acc:0,g:null,m:null,aP:null,aB:null,add:0,bad:0,
 fall:.3,day:{a:[.31,.305,.29],b:[.14,.18,.28]},dusk:{a:[.43,.39,.33],b:[.25,.24,.27]},night:{a:[.28,.25,.2],b:[.16,.155,.155]},nightC:{a:[.3,.265,.19],b:[.172,.165,.147]}};   // the snow's own colour by hour: lit (a) and in the hollows (b). The night's light is very blue already: a blue snow under it came out as blue paint, so at night the snow itself is a warm grey (nightC: a clear, moonlit night, bluer still)
/* where the snow lies thin: soft, wind-shaped patches a few steps across. It is one tile of TRK.ts metres that repeats over the whole land, read with the place itself
   (one map stretched over a big land had too few points: where the snow was trodden the thin patches showed as rows of round dots and square blocks). Every layer of the
   tile wraps round, and the place a layer is read at is bent first, so the patches have no grid in them. trkThin() reads the very point the ground draws */
function trkVn(x,y,P,s){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*xf*(xf*(xf*6-15)+10),v=yf*yf*yf*(yf*(yf*6-15)+10),x0=((xi%P)+P)%P,x1=(x0+1)%P,y0=((yi%P)+P)%P,y1=(y0+1)%P;
 const a=h2(x0+s,y0-s),b=h2(x1+s,y0-s),c=h2(x0+s,y1-s),d=h2(x1+s,y1-s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;}
(function(){const n=TRK.nn,ts=TRK.ts,d=new Uint8Array(n*n),m=128,bx=new Float32Array(m*m),bz=new Float32Array(m*m);
 for(let j=0;j<m;j++)for(let i=0;i<m;i++){const u=(i+.5)/m,v=(j+.5)/m,q=j*m+i;bx[q]=((trkVn(u*6,v*6,6,3)-.5)*10+(trkVn(u*22,v*22,22,7)-.5)*3)/ts;bz[q]=((trkVn(u*6,v*6,6,13)-.5)*10+(trkVn(u*22,v*22,22,17)-.5)*3)/ts;}   // the bend, worked out coarsely (it is smooth)
 const bend=(B,u,v)=>{const fx=u*m-.5,fz=v*m-.5,x0=Math.floor(fx),z0=Math.floor(fz),tx=fx-x0,tz=fz-z0,X0=(x0+m)%m,X1=(x0+1+m)%m,Z0=(z0+m)%m,Z1=(z0+1+m)%m;return (B[Z0*m+X0]*(1-tx)+B[Z0*m+X1]*tx)*(1-tz)+(B[Z1*m+X0]*(1-tx)+B[Z1*m+X1]*tx)*tz;};
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const u=(i+.5)/n,v=(j+.5)/n,a=u+bend(bx,u,v),b=v+bend(bz,u,v);d[j*n+i]=Math.round(255*clamp((trkVn(a*16,b*16,16,23)*.56+trkVn(a*46,b*46,46,31)*.32+trkVn(a*110,b*110,110,41)*.12)*1.106-.074,0,1));}   // (the last two numbers keep as much thin snow as there was)
 const t=new THREE.DataTexture(d,n,n,THREE.LuminanceFormat);t.magFilter=t.minFilter=THREE.LinearFilter;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.generateMipmaps=false;t.unpackAlignment=1;t.needsUpdate=true;SNW.uN.value=t;TRK.noise=d;SNW.uTs.value.x=1/(2*TRK.R);SNW.uTs.value.z=1/ts;})();
function trkInit(){const n=TRK.n;TRK.d=new Uint8Array(n*n);const t=TRK.tex=new THREE.DataTexture(TRK.d,n,n,THREE.LuminanceFormat);t.magFilter=t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;t.unpackAlignment=1;t.needsUpdate=true;
 SNW.uTr.value=t;SNW.uTs.value.set(1/(2*TRK.R),1,1/TRK.ts,0);
 // the footprints: one drawing; every print is a place, a heading, a size and the moment it was made
 const N=TRK.N,g=TRK.g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-.5,0,-.5,.5,0,-.5,-.5,0,.5,.5,0,.5]),3));g.setIndex([0,2,1,1,2,3]);
 TRK.aP=new THREE.InstancedBufferAttribute(new Float32Array(N*4),4);TRK.aB=new THREE.InstancedBufferAttribute(new Float32Array(N*4).fill(-1e6),4);TRK.aP.setUsage(THREE.DynamicDrawUsage);TRK.aB.setUsage(THREE.DynamicDrawUsage);g.setAttribute('aP',TRK.aP);g.setAttribute('aB',TRK.aB);g.instanceCount=N;
 const m=TRK.m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.DstColorFactor,blendDst:THREE.ZeroFactor,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,uniforms:{uT:{value:0},uLife:{value:70},uOp:{value:0},uCol:{value:new THREE.Color(.58,.68,.87)}},
  vertexShader:`attribute vec4 aP;attribute vec4 aB;uniform float uT,uLife;varying vec2 vU;varying float vA;
void main(){float c=cos(aP.w),s=sin(aP.w);vec2 q=position.xz*vec2(aB.y*.52,aB.y);vec2 o=vec2(q.x*c+q.y*s,q.y*c-q.x*s);vec3 p=vec3(aP.x+o.x,aP.y+dot(o,aB.zw),aP.z+o.y);vU=position.xz*2.;float age=uT-aB.x;
 vA=(1.-smoothstep(uLife*.55,uLife,age))*smoothstep(0.,.2,age);vec4 mv=viewMatrix*vec4(p,1.);vA*=1.-smoothstep(17.,29.,-mv.z);gl_Position=vA<.01?vec4(2.,2.,2.,1.):projectionMatrix*mv;}`,
  fragmentShader:`uniform vec3 uCol;uniform float uOp;varying vec2 vU;varying float vA;
void main(){float r=length(vU);float a=(1.-smoothstep(.45,1.,r))*vA*uOp;if(a<.01)discard;gl_FragColor=vec4(mix(vec3(1.),uCol,a),1.);}`}));
 m.frustumCulled=false;m.renderOrder=1;m.visible=false;m.onAfterRender=()=>{if(!TRK.add){TRK.lo=-1;TRK.pend=0;}};scene.add(m);}
function trkStamp(x,z,a,to){const n=TRK.n,k=n/(2*TRK.R),fx=(x+TRK.R)*k-.5,fz=(z+TRK.R)*k-.5,ix=Math.floor(fx),iz=Math.floor(fz);if(ix<0||iz<0||ix>=n-1||iz>=n-1)return;
 const ux=fx-ix,uz=fz-iz,d=to||TRK.d,i=iz*n+ix;d[i]=Math.min(255,d[i]+a*(1-ux)*(1-uz));d[i+1]=Math.min(255,d[i+1]+a*ux*(1-uz));d[i+n]=Math.min(255,d[i+n]+a*(1-ux)*uz);d[i+n+1]=Math.min(255,d[i+n+1]+a*ux*uz);if(!to)TRK.dirty=1;}
function trkAt(x,z){const n=TRK.n,k=n/(2*TRK.R),ix=Math.round((x+TRK.R)*k-.5),iz=Math.round((z+TRK.R)*k-.5);return ix<0||iz<0||ix>=n||iz>=n?0:TRK.d[iz*n+ix];}
function trkThin(x,z){const n=TRK.nn,k=n/TRK.ts,ix=((Math.floor(x*k)%n)+n)%n,iz=((Math.floor(z*k)%n)+n)%n;return TRK.noise[iz*n+ix];}   // (under TRK.thin the frosted grass shows more than the snow, and grass takes no print; on a trodden way the snow is packed, and single prints would only be a rash of dots)
function trkLine(x0,z0,x1,z1,a,bend,to){const L=Math.hypot(x1-x0,z1-z0),k=Math.max(1,Math.ceil(L/.3)),nx=-(z1-z0)/(L||1),nz=(x1-x0)/(L||1);for(let i=0;i<=k;i++){const t=i/k,b=Math.sin(t*Math.PI)*bend;trkStamp(x0+(x1-x0)*t+nx*b,z0+(z1-z0)*t+nz*b,a,to);}}
/* the ways people use every day are always there, snowfall or not: from each house to the fire and to the nearest places of work. They are kept apart (TRK.base) as the least
   the map falls back to, and worked out again every few minutes, since houses are built and move */
function trkSeed(){TRK.seed=T+240;const n=TRK.n,b=new Uint8Array(n*n),c=CAMP.pos,D=[];
 try{for(const B of BLD.list){if(B.stage<2)continue;const w=bldWorld(B,B.K.doorX||0,B.hd+1.2);D.push(w);trkLine(w.x,w.z,c.x,c.z,58+h2(B.x,B.z)*48,(h2(B.z,B.x)-.5)*5,b);}}catch(e){}
 let i=0;for(const [id,rec] of HOMES){if(!rec||!rec.pos)continue;const x=rec.pos.x,z=rec.pos.z;i++;let best=null,bd=1e9;for(const w of D){const d=(w.x-x)**2+(w.z-z)**2;if(d<bd){bd=d;best=w;}}
  if(best&&i%2)trkLine(x,z,best.x,best.z,46,(h2(x,z)-.5)*4,b);else trkLine(x,z,c.x,c.z,38,(h2(z,x)-.5)*6,b);for(let a=0;a<6;a++)trkStamp(x+Math.sin(a)*1.7,z+Math.cos(a)*1.7,42,b);}
 for(let a=0;a<40;a++){const r=2+h2(a,3)*2.6,t=a/40*TAU;trkStamp(c.x+Math.sin(t)*r,c.z+Math.cos(t)*r,128,b);}
 // and the ways the village has worn into the grass over the weeks (PATHS remembers them) stay trodden under the snow: packed where they are used a little, down to the frozen earth where everybody goes
 const L=[];try{for(const [k,e] of PATHS.m)if(e.s&&e.v>=PATHS.TH)L.push(k,e.v);}catch(e){}
 const first=!TRK.base;TRK.sj={b,L,i:0,j:0};if(first)while(TRK.sj)trkSeedOn();}
/* the rest of it a little with every picture: all at once it held the game up for a moment, every few minutes */
function trkSeedOn(){const J=TRK.sj,b=J.b,L=J.L,pc=PATHS.c;if(J.i<L.length){for(let q=0;q<250&&J.i<L.length;q++,J.i+=2){const k=L[J.i],c=k.indexOf(','),x=+k.slice(0,c)*pc,z=+k.slice(c+1)*pc,a=30+Math.min(1,(L[J.i+1]-PATHS.TH)/260)*110,t0=h2(x,z)*TAU;trkStamp(x,z,a,b);for(let i=0;i<5;i++){const t=t0+i*1.2566,r=.5+h2(z+i,x)*.4;trkStamp(x+Math.sin(t)*r,z+Math.cos(t)*r,a*.62,b);}}return;}
 if(!J.j)TRK.base=b;const d=TRK.d,to=Math.min(b.length,J.j+(b.length>>4));for(let j=J.j;j<to;j++)if(d[j]<b[j])d[j]=b[j];J.j=to;if(to>=b.length){TRK.sj=null;TRK.dirty=1;}}
function trkPrint(x,y,z,yaw,size){const i=TRK.i;TRK.i=(i+1)%TRK.N;if(TRK.lo<0)TRK.lo=i;TRK.hi=i;TRK.pend++;const P=TRK.aP.array,B=TRK.aB.array;const g=gSlope(x,z);P[i*4]=x;P[i*4+1]=Math.max(y,g.h+.02);P[i*4+2]=z;P[i*4+3]=yaw;B[i*4]=T;B[i*4+1]=size;B[i*4+2]=g.x;B[i*4+3]=g.z;TRK.add=1;}
function trkWalk(o,person,cx,cz){const p=o.g.position;let q=o.__tk;if(!q)q=o.__tk={x:p.x,z:p.z,s:1,fx:p.x,fz:p.z};
 const dx=p.x-q.x,dz=p.z-q.z,d2=dx*dx+dz*dz;if(d2>16){q.x=q.fx=p.x;q.z=q.fz=p.z;return;}                       // carried, thrown or set down somewhere else: no trail between
 if(d2>.2){q.x=p.x;q.z=p.z;trkStamp(p.x,p.z,person?12:7);}
 const fx=p.x-q.fx,fz=p.z-q.fz,f2=fx*fx+fz*fz,st=person?(o.run?.85:.56)*(o.g.scale.y||1):.6;if(f2<st*st)return;q.fx=p.x;q.fz=p.z;q.s=-q.s;
 if((p.x-cx)**2+(p.z-cz)**2>780)return;const gy=gY(p.x,p.z);if(Math.abs(p.y-gy)>.16||trkAt(p.x,p.z)>64||trkThin(p.x,p.z)<TRK.thin||plcWet(p.x,p.z,.1)||bldAt(p.x,p.z,-.1))return;
 const yaw=Math.atan2(fx,fz),w=person?.1:.12,sz=person?.26*Math.min(1.6,o.g.scale.y||1):Math.min(.4,.16+bdySize(o).r*.3);trkPrint(p.x+Math.cos(yaw)*w*q.s,gy+.02,p.z-Math.sin(yaw)*w*q.s,yaw,sz);}
function trkTick(dt){const k=SNW.k;
 if(PATHS.on)SNW.uWs.value.y=1-smooth(.2,.6,k);   // the brown worn spots of the grass paths are not drawn on snow (a spot every step and a half: on white they were rows of dots); the snow shows where people walk by itself
 if(!TRK.d){if(k<.05)return;trkInit();}
 if(k<.03){if(TRK.on){TRK.on=0;TRK.sj=null;TRK.d.fill(0);TRK.base=null;TRK.dirty=1;TRK.seed=0;TRK.aB.array.fill(-1e6);TRK.aB.updateRange.count=-1;TRK.aB.needsUpdate=true;TRK.m.visible=false;}}
 else{TRK.on=1;if(TRK.sj)trkSeedOn();else if(T>=TRK.seed&&k>.3&&HOMES.size+BLD.list.length>0)trkSeed();
  const cx=camera.position.x,cz=camera.position.z,L=OBJ.list,n=L.length,per=Math.max(1,Math.ceil(n/3));                // everybody, a third at a time
  for(let j=0;j<per;j++){const o=L[TRK.pi=(TRK.pi+1)%n];if(!o||!o.alive||!o.moving||o.held||o.air||o.oheld||o.oair||o.seated||o.__sea||o.g.visible===false)continue;if(o.person)trkWalk(o,true,cx,cz);else if(o.move&&o.move!=='fly'&&o.move!=='swim'&&o.move!=='none'&&o.creature!==false)trkWalk(o,false,cx,cz);}
  if(KS.mode==='normal'&&!KS.riding&&KS.walking){const o=TRK.job||(TRK.job={g:{position:KS.pos,scale:{y:1}},run:false});o.run=!!KS.run;trkWalk(o,true,cx,cz);}
  // it fills in again: a few rows of the map at a time, the whole of it every twenty seconds (three times as fast while snow falls)
  const d=TRK.d,bs=TRK.base,N=TRK.n,rows=Math.floor(TRK.acc+=N*Math.min(dt,.1)/20*(1+W.snow*2));TRK.acc-=rows;for(let r=0;r<rows;r++){const y=TRK.row=(TRK.row+1)%N;for(let i=y*N,e=i+N;i<e;i++){const v=d[i],f=bs?bs[i]:0;if(v>f)d[i]=Math.max(f,v-Math.max(1,v>>4));}}if(rows)TRK.dirty=1;
  TRK.m.visible=k>.3;const U=TRK.m.material.uniforms;U.uT.value=T;U.uOp.value=.9*smooth(.3,.7,k);}
 if(TRK.add){TRK.add=0;const lo=TRK.lo,hi=TRK.hi,w=hi<lo||TRK.pend>=TRK.N;for(const [A,n] of [[TRK.aP,4],[TRK.aB,4]]){A.updateRange.offset=w?0:lo*n;A.updateRange.count=w?-1:(hi-lo+1)*n;A.needsUpdate=true;}}   // only the new prints are sent to the graphics chip (they wait in line until a frame has really been drawn)
 if(TRK.dirty&&RT>=TRK.upT){TRK.dirty=0;TRK.upT=RT+(MOBILE?1.6:.8);TRK.tex.needsUpdate=true;}
 // the colours of the snow for this hour
 const a=W.day,b=W.dusk,c=W.night,s=W.snow,P=TRK,up=1+P.fall*s*a,N=(f,i)=>P.nightC[f][i]+(P.night[f][i]-P.nightC[f][i])*s,mix=(C,f)=>C.setRGB((P.day[f][0]*a+P.dusk[f][0]*b+N(f,0)*c)*up,(P.day[f][1]*a+P.dusk[f][1]*b+N(f,1)*c)*up,(P.day[f][2]*a+P.dusk[f][2]*b+N(f,2)*c)*up);
 mix(SNW.uA.value,'a');mix(SNW.uB.value,'b');}
{const _uw=updWorld;updWorld=function(dt){const r=_uw.apply(this,arguments);try{trkTick(dt);}catch(e){if(!TRK.bad){TRK.bad=1;softErr('tracks',e);}}return r;};}
setTimeout(()=>{try{Object.assign(window.__JOB,{TRK,trkStamp,trkAt});}catch(e){}},0);
