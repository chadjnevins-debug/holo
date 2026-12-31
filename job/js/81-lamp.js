/* ================= the lamp in the room one looks into =================
   After dark a house that opened before the eye was as blue and as gloomy inside as the meadow outside, whoever sat there at supper. The game has one lamp that can be moved, and it burns at the
   campfire; a second one would make every picture dearer. But whoever looks into a house from close by does not have the campfire in the picture, or only far behind it: so for as long the lamp hangs in the room
   they look into, a little toward the eye, and goes back to the fire afterwards. Bright while people are up, low when all are asleep. ================= */
const FLM={k:0,a:.7,A:null,on:false,x:0,y:0,z:0,far:9,I:2,r:0,t:0,n:.7,bad:0,s:new THREE.Sphere(new THREE.Vector3(),9),
 W:0xffb066,C:{hosp:0xffe0b8,school:0xffd29a,college:0xffd29a,lib:0xffc88a,bank:0xffd29a,office:0xffe0b8,elec:0xffe0b8,power:0xffe0b8,court:0xffd29a,capitol:0xffd29a,gym:0xffe0b8,shop:0xffd29a,ware:0xffd29a,factory:0xffd29a}};
/* the house, tower or tent one looks into: the nearest to the middle of the picture of those that stand open */
function flmFind(t){if(DRM.on||CAVE.on||(SPACE.alt||0)>2)return null;let b=null,bd=1.35;
 for(const A of BLD.list)if(A.stage>=5&&A.__cw&&A.g&&A.K&&!A.K.fence&&!(A.K.open&&!A.K.roofed)&&A.__lv!==-2){const d=Math.hypot(t.x-A.x,t.z-A.z)-Math.max(A.hw,A.hd)*(A.k==='tower'?1.7:1)-(A===FLM.A?.8:0);if(d<bd){bd=d;b=A;}}
 if(!b||bd>.2)for(const h of HOMES.values()){const u=h.g&&h.g.userData;if(!u||!(u.cutA<1))continue;const d=Math.hypot(t.x-h.pos.x,t.z-h.pos.z)-1.25*(h.f||1)-(h===FLM.A?.8:0);if(d<bd){bd=d;b=h;}}
 if(b&&CAMPFIRE){const p=b.pos||b,c=CAMP.pos;if((p.x-c.x)**2+(p.z-c.z)**2<2025){FLM.s.center.set(c.x,gY(c.x,c.z)+1,c.z);if(_ofr.intersectsSphere(FLM.s))return null;}}      // (the fire keeps its light for as long as it can be seen)
 return b;}
/* how many of those inside are up (nobody there: the lamp is low) */
function flmUp(A){let n=0,u=0;const c=o=>{if(!o||!o.alive||isBaby(o))return;n++;if(!(o.life&&o.life.act==='sleep'&&o.life.stage==='do')&&o.lifeAnim!=='lie')u++;};
 if(A.K){if(A.k==='tower'){for(const o of HR.up)if(o.__rise&&o.__rise.id===A.id)c(o);}else for(const [o,b] of BHD.S)if(b===A)c(o);if(Math.hypot(KS.pos.x-A.x,KS.pos.z-A.z)<Math.max(A.hw,A.hd)){n++;if(!KS.sleeping)u++;}}
 else for(const o of nearPeople(A.pos.x,A.pos.z,Math.ceil(1.6*(A.f||1))))c(o);
 return n?.3+.7*Math.min(1,u/n*1.6):.5;}
function flmTick(dt){const L=campLight,dk=clamp(((W.night||0)-.28)/.3,0,1),t=controls.target,c=camera.position,want=dk>0?flmFind(t):null;
 if(want!==FLM.A&&(FLM.k<.04||!FLM.A)){FLM.A=want;FLM.k=0;FLM.t=0;}
 const A=FLM.A,up=!!A&&A===want;FLM.k+=((up?1:0)-FLM.k)*Math.min(1,dt*6);
 if(A&&dk>0){if(RT>FLM.t||FLM.t>RT+3){FLM.n=flmUp(A);if(!FLM.t)FLM.a=FLM.n;FLM.t=RT+1;}FLM.a+=(FLM.n-FLM.a)*Math.min(1,dt*1.5);
  const q=FLM.k<.12?1:Math.min(1,dt*7),dx=c.x-t.x,dz=c.z-t.z,h=Math.hypot(dx,dz)||1;let x,y,z,far,I;
  if(!A.K){const F=A.f||1;x=A.pos.x+dx/h*.25*F;z=A.pos.z+dz/h*.25*F;y=A.g.position.y+1.05*F;far=5.5*Math.max(1,F);I=1.5;}
  else{const ex=t.x-A.x,ez=t.z-A.z,ux=(dx*A.cos-dz*A.sin)/h,uz=(dx*A.sin+dz*A.cos)/h,tw=A.k==='tower',o=tw&&HR.look&&HR.look.o,st=o&&o.__rise&&o.__rise.id===A.id&&o.__rise.f?o.__rise:null,room=!tw||st||c.distanceTo(t)<7;let lx=ex*A.cos-ez*A.sin,lz=ex*A.sin+ez*A.cos;
   if(room){const mx=A.hw-.7,mz=A.hd-.7,r=Math.min(tw?3:1.5*Math.max(1,A.hd/2.6),h*.5);lx=clamp(clamp(lx,-mx,mx)+ux*r,-A.hw-.4,A.hw+.4);lz=clamp(clamp(lz,-mz,mz)+uz*r,-A.hd-.4,A.hd+.4);const w=bldWorld(A,lx,lz);x=w.x;z=w.z;
    if(tw){const f=st?st.f:t.y-A.y<3.6?0:clamp(Math.floor((t.y-A.y-HR.L0)/HR.FH)+1,1,HR.NF);y=A.y+(f?hrFy(f)+2.3:3);far=13;I=3;}else{const s=Math.max(A.hw,A.hd);y=A.y+Math.min(2.3,(A.K.h||2.4)-.25);far=clamp(3.6*s,9,17);I=clamp(1.7+(s-2.5)*.32,1.7,2.7);}}
   else{const ax=Math.abs(ux)>.01?(Math.sign(ux)*A.hw-lx)/ux:99,az=Math.abs(uz)>.01?(Math.sign(uz)*A.hd-lz)/uz:99,r=Math.min(Math.max(0,Math.min(ax,az))+2.2,h*.7);x=t.x+dx/h*r;z=t.z+dz/h*r;y=clamp(t.y+(c.y-t.y)*r/h,A.y+2.4,A.y+36);far=14;I=3.3;}}      // the whole tower: from a little in front of it every storey is lit
  FLM.x+=(x-FLM.x)*q;FLM.y+=(y-FLM.y)*q;FLM.z+=(z-FLM.z)*q;FLM.far+=(far-FLM.far)*q;FLM.I+=(I-FLM.I)*q;
  const g=L.parent&&L.parent!==scene?L.parent.position:null;FLM.on=true;L.color.setHex(FLM.C[A.k]||FLM.W);L.distance=FLM.far;L.decay=1.1;L.position.set(FLM.x-(g?g.x:0),FLM.y-(g?g.y:0),FLM.z-(g?g.z:0));L.intensity=dk*FLM.k*FLM.a*FLM.I;}
 else if(FLM.on){FLM.on=false;FLM.k=0;FLM.A=null;L.color.setHex(0xff8a3a);L.distance=8;L.decay=1.6;L.position.set(0,.7,0);}}
{const f=updCamp;updCamp=function(dt){const r=f.apply(this,arguments);if(FLM.bad<3)try{flmTick(dt);}catch(e){FLM.bad++;softErr('lamp indoors',e);}return r;};}
setTimeout(()=>{try{Object.assign(window.__JOB,{FLM,flmTick,flmFind,flmUp});}catch(e){}},0);
