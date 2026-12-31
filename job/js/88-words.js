/* ================= what the chip has been told already =================
   Before anything of one kind is drawn the chip is told a list of numbers about it: colours, lights, where the sun's shadow lies, which picture is in which slot. The drawing library
   leaves out what has not changed since the last time, but not all of it. Where the shadow lies was told again two hundred times in every picture. Where the two small lights stand
   (the fire, the lightning) was told to every kind of surface also while they were dark or far outside the picture. And the pictures of the shadow and of the sky, which nearly
   everything needs, went into another slot every time and had to be put in anew. Now the shadow's place is told once, a light that cannot be seen is not talked about, those two
   pictures have a slot of their own, and what is seen from both sides is drawn together, so that one switch does not flip to and fro. What is drawn is the same.
   window.__noWords=1 before the start brings the old way back. */
const WRD={on:false,f:0,cam:null,P:null,black:new THREE.Color(0,0,0),sort:null};
try{if(!window.__noWords)(function(){
 // the library keeps the maker of these lists to itself; a small program that never draws anything gives it away
 const px=new THREE.DataTexture(new Uint8Array(4),1,1),g=new THREE.PlaneGeometry(1,1),m=new THREE.MeshBasicMaterial({map:px}),s=new THREE.Scene();s.add(new THREE.Mesh(g,m));renderer.compile(s,new THREE.PerspectiveCamera());
 const L=renderer.info.programs,U=L.length?L[L.length-1].getUniforms():null,C=U&&U.constructor,T1=U&&U.map&&U.map.map&&U.map.map.setValue;m.dispose();g.dispose();px.dispose();
 if(!C||typeof C.seqWithValue!=='function'||typeof T1!=='function')return;
 // slot 0: whatever this kind of thing has of its own (the bones of a body, its picture), 1: the sun's shadow, 2: the sky, then the rest
 const order=(r,seq)=>{let sh=null,en=null;for(const u of r){if(u.id==='directionalShadowMap')sh=u;else if(u.id==='envMap')en=u;}if(!sh&&!en)return r;
  const own=[],rest=[],free={id:(sh||en).id,setValue(gl,v,t){t.allocateTextureUnit();}};for(const u of r){if(u===sh||u===en)continue;if(u.setValue===T1){if(u.id==='uBones')own.unshift(u);else own.push(u);}else rest.push(u);}
  const out=seq.some(u=>u.id==='boneTexture')?[]:[own.shift()||free];out.push(sh||free,en||free);for(const u of own)out.push(u);for(const u of rest)out.push(u);return out;};
 // a light nobody can see: dark, or everything it reaches lies outside the picture (its place is given as the camera sees it)
 const dark=l=>{const c=l.color;if(c.r===0&&c.g===0&&c.b===0)return true;if(l.__wf!==WRD.f){l.__wf=WRD.f;l.__wd=false;const e=WRD.P,p=l.position,r=l.distance;
   if(WRD.cam&&e&&r>0&&p){const {x,y,z}=p,far=(a,b,q)=>(a*(q===0?x:y)+b*z)/Math.hypot(a,b)<-r;
    l.__wd=z>r||far(e[0],e[8]-1,0)||far(-e[0],-e[8]-1,0)||far(e[5],e[9]-1,1)||far(-e[5],-e[9]-1,1);}}return l.__wd;};
 const keep=u=>{if(u.__wd)return;u.__wd=1;const f=u.setValue;
  if(u.id==='directionalShadowMatrix'){const c=new Float64Array(16);let ok=false;u.setValue=function(gl,v,t){const e=v&&v.length===1&&v[0]?v[0].elements:null;if(!e)return f.call(this,gl,v,t);let i=0;if(ok)while(i<16&&c[i]===e[i])i++;if(i===16)return;for(i=0;i<16;i++)c[i]=e[i];ok=true;f.call(this,gl,v,t);};}
  else if(u.id==='pointLights'&&u.seq&&u.seq.every(q=>q.map&&q.map.color))u.setValue=function(gl,v,t){for(const q of this.seq){const l=v[q.id];if(dark(l))q.map.color.setValue(gl,WRD.black,t);else q.setValue(gl,l,t);}};};
 const f0=C.seqWithValue;C.seqWithValue=function(seq,values){const r=f0.call(this,seq,values);try{for(const u of r)keep(u);return order(r,seq);}catch(e){return r;}};
 {const b=scene.onBeforeRender,a=scene.onAfterRender;scene.onBeforeRender=function(R,S,cam){WRD.f++;WRD.cam=cam;WRD.P=cam&&cam.projectionMatrix?cam.projectionMatrix.elements:null;return b.apply(this,arguments);};scene.onAfterRender=function(){WRD.cam=null;return a.apply(this,arguments);};}
 // solid things: one-sided first, two-sided after them, and the few with other settings last; then as before, by program, by material, the nearest first
 const kd=m=>(m.side===THREE.DoubleSide?1:0)+(m.alphaToCoverage?2:0)+(m.polygonOffset?4:0);
 WRD.sort=(a,b)=>{if(a.groupOrder!==b.groupOrder)return a.groupOrder-b.groupOrder;if(a.renderOrder!==b.renderOrder)return a.renderOrder-b.renderOrder;const p=kd(a.material),q=kd(b.material);if(p!==q)return p-q;
  if(a.program!==b.program)return a.program.id-b.program.id;if(a.material.id!==b.material.id)return a.material.id-b.material.id;return a.z!==b.z?a.z-b.z:a.id-b.id;};renderer.setOpaqueSort(WRD.sort);
 WRD.on=true;
 })();}catch(e){softErr('words',e);}
