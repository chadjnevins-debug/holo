/* ================= the beach and the boats =================
   Where the land runs out into the sea there is a strip of sand with a jetty and two sailing boats. People come when they have the time and feel like it:
   to sit, to paddle, to fish from the jetty, to build with the children. Whoever wants to takes a boat out, with the family or with friends. Job too.
   Places here are written as u (metres out towards the sea) and v (metres along the shore). ================= */
const BCH={ok:0,a:0,ux:0,uz:1,wx:1,wz:0,hw:15,jv:7,jw:1,j0:0,j1:0,dy:.62,wat:[],boats:[],logs:[],cas:[],sw:[],fl:0,next:90,t:0,t5:0,n:0,cap:14,jobT:-99,done:0,log:[]};
const bchXZ=(u,v)=>({x:BCH.ux*u+BCH.wx*v,z:BCH.uz*u+BCH.wz*v}),bchU=(x,z)=>x*BCH.ux+z*BCH.uz,bchV=(x,z)=>x*BCH.wx+z*BCH.wz;
const bchLog=(...a)=>{BCH.log.push([Math.round(T),...a]);if(BCH.log.length>80)BCH.log.splice(0,30);};
/* where the water begins at this point of the shore */
function bchWater(v){const L=BCH.wat,f=clamp(v+BCH.hw+2,0,L.length-1.001),i=Math.floor(f);return lerp(L[i],L[i+1],f-i);}
{const y=COAST.y,line=(a,h,r0)=>{for(let r=r0;r<WR+60;r+=.25)if(heightAt(Math.sin(a)*r,Math.cos(a)*r)<y+h)return r;return null;};let best=null,bs=-1e9;
 for(let da=-.5;da<=.501;da+=.04){const a=COAST.a+da,w=line(a,0,WR-6);if(w==null||w<WR+2||w>WR+34)continue;const s=Math.max(WR-3,line(a,2.4,WR-14)||WR),deep=y-heightAt(Math.sin(a)*(w+16),Math.cos(a)*(w+16)),side=Math.max(...[-10,10].map(v=>{const b=line(a+v/w,0,WR-6);return b==null?40:Math.abs(b-w);}));
  const k=Math.min(13,w-s)*1.3-(w-WR)*.45-side*.9-(deep<2.4?20:0)-Math.abs(da)*5;if(k>bs){bs=k;best=a;}}
 if(best!=null){const a=best,B=BCH;B.a=a;B.ux=Math.sin(a);B.uz=Math.cos(a);B.wx=Math.cos(a);B.wz=-Math.sin(a);
  for(let v=-B.hw-2;v<=B.hw+2;v++){let u=WR-8;for(;u<WR+60;u+=.2){const p=bchXZ(u,v);if(heightAt(p.x,p.z)<y)break;}B.wat.push(u);}
  let u=bchWater(B.jv);while(u>WR-8){const p=bchXZ(u,B.jv);if(heightAt(p.x,p.z)>=y+B.dy)break;u-=.1;}B.j0=u;B.j1=bchWater(B.jv)+17;B.ok=1;}}
/* the planks carry whoever walks on them */
{const _ha=heightAt;heightAt=function(x,z){let h=_ha(x,z);if(h<COAST.y-1.05&&BCH.fl)h=COAST.y-1.05;if(!BCH.ok)return h;const u=x*BCH.ux+z*BCH.uz;if(u<BCH.j0||u>BCH.j1+.15)return h;const v=x*BCH.wx+z*BCH.wz-BCH.jv;return v>BCH.jw+.08||v<-BCH.jw-.08?h:Math.max(h,COAST.y+BCH.dy);};}
/* may one stand here, beyond the edge of the village land? */
function bchIn(x,z,m){if(!BCH.ok)return false;const u=bchU(x,z);if(u<WR*.8)return false;const v=bchV(x,z);m=m||0;return (Math.abs(v)<=BCH.hw-m&&u<=bchWater(v)+.7-m)||(Math.abs(v-BCH.jv)<=BCH.jw-m&&u<=BCH.j1-m);}
/* whoever strays past the edge comes back to the nearest ground: the village, the sand or the jetty */
function bchFix(p,sea){const r=Math.hypot(p.x,p.z);if(r<=WR||(sea&&bchSea(p.x,p.z)))return false;let x=p.x*WR/r,z=p.z*WR/r;if(BCH.ok){const u=bchU(p.x,p.z);if(u>WR*.6){const v=bchV(p.x,p.z);if((Math.abs(v)<=BCH.hw&&u<=bchWater(v)+.7)||(Math.abs(v-BCH.jv)<=BCH.jw-.22&&u<=BCH.j1-.25))return false;
    let d=r-WR;const a=clamp(v,-BCH.hw,BCH.hw),b=Math.min(u,bchWater(a)+.7),e=Math.hypot(u-b,v-a);if(e<d){d=e;const q=bchXZ(b,a);x=q.x;z=q.z;}
    const c=clamp(v,BCH.jv-BCH.jw+.22,BCH.jv+BCH.jw-.22),g=clamp(u,WR*.6,BCH.j1-.25),f=Math.hypot(u-g,v-c);if(f<d){const q=bchXZ(g,c);x=q.x;z=q.z;}}}p.x=x;p.z=z;return true;}
/* the water in front of the beach: one can be dropped there, and swims */
function bchSea(x,z){if(!BCH.ok)return false;const u=bchU(x,z);if(u<WR*.8||u>BCH.j1+62)return false;const v=bchV(x,z);return Math.abs(v)<52&&heightAt(x,z)<COAST.y-.9;}
/* whoever is carried: over the village, the beach and that water */
function bchHold(p,lim){const r=Math.hypot(p.x,p.z);if(r<=lim)return false;const u=bchU(p.x,p.z);if(BCH.ok&&u>WR*.6){const q=bchXZ(Math.min(u,BCH.j1+60),clamp(bchV(p.x,p.z),-50,50)),f=q.x!==p.x&&(Math.abs(q.x-p.x)>.01||Math.abs(q.z-p.z)>.01);if(bchSea(q.x,q.z)){p.x=q.x;p.z=q.z;return f;}return bchFix(p);}p.x*=lim/r;p.z*=lim/r;return true;}
/* where one may look: true if this side is the beach's, and then the point is kept within the bay */
function bchView(t){if(!BCH.ok)return false;const u=bchU(t.x,t.z);if(u<WR*.6)return false;const v=bchV(t.x,t.z),V=Math.max(30,WR*.55),a=clamp(v,-V,V),b=Math.min(u,BCH.j1+48);if(a!==v||b!==u){const q=bchXZ(b,a);t.x=q.x;t.z=q.z;}return true;}
const bchAt=o=>{const p=o.g.position;return Math.hypot(p.x,p.z)>WR-2&&bchIn(p.x,p.z);};
/* is it a day for it */
const bchCold=()=>(SEAS.cur?SEAS.cur==='winter':WINTER)||(W.snow||0)>.05;
function bchOpen(asked){if(!BCH.ok||!running||S.dead)return false;if((W.rain||0)>(asked?.6:.25)||(W.snow||0)>(asked?.6:.15))return false;return asked||((W.night||0)<.3&&routine().ph!=='night');}

/* ---------- what stands there ---------- */
if(BCH.ok){const P=[],N=[],C=[],y0=COAST.y,o0=bchXZ(BCH.j0,BCH.jv),loc=(u,v)=>[u-BCH.j0,v-BCH.jv],mk=(g,c,u,v,y,ry,rx)=>{const [z,x]=loc(u,v);landPart(P,N,C,g,c,x,y-y0,z,ry||0,rx||0);},hAt=(u,v)=>{const p=bchXZ(u,v);return heightAt(p.x,p.z);};
 const wood=['#9a7a55','#8c6d4a','#a5865f','#93744f'],post='#6b5138',yd=y0+BCH.dy;
 for(let u=BCH.j0+.2,i=0;u<BCH.j1;u+=.5,i++)mk(new THREE.BoxGeometry(BCH.jw*2+(i%3?.06:.16),.07,.44),wood[i%4],u,BCH.jv+((i*7)%3-1)*.02,yd-.04);
 for(const s of [-1,1]){mk(new THREE.BoxGeometry(.1,.16,BCH.j1-BCH.j0-.2),post,(BCH.j0+BCH.j1)/2,BCH.jv+s*(BCH.jw-.1),yd-.15);
  for(let u=BCH.j0+1.4,i=0;u<=BCH.j1+.01;u+=3.05,i++){const last=u+3.05>BCH.j1,h=last?1.05:i%2?.5:.16;mk(new THREE.CylinderGeometry(.085,.1,h+4.4,7),post,u,BCH.jv+s*(BCH.jw+.04),yd+h/2-2.2);}}
 // a lantern at the head of the jetty, a barrel and two crates
 {const u=BCH.j1-.3,v=BCH.jv+BCH.jw-.12;mk(new THREE.CylinderGeometry(.045,.055,1.9,6),post,u,v,yd+.95);mk(new THREE.BoxGeometry(.06,.06,.5),post,u-.2,v,yd+1.82);mk(new THREE.BoxGeometry(.17,.24,.17),'#ffdf9a',u-.4,v,yd+1.62);mk(new THREE.ConeGeometry(.15,.12,4),'#4a4038',u-.4,v,yd+1.8,Math.PI/4);const q=bchXZ(u-.4,v);BCH.lamp=new THREE.Vector3(q.x,yd+1.62,q.z);}
 mk(new THREE.CylinderGeometry(.24,.21,.6,10),'#7d5b3a',BCH.j0+3.2,BCH.jv+BCH.jw-.32,yd+.3);mk(new THREE.TorusGeometry(.235,.02,4,12),'#4d4a46',BCH.j0+3.2,BCH.jv+BCH.jw-.32,yd+.42,0,Math.PI/2);mk(new THREE.BoxGeometry(.46,.36,.42),'#a98a5c',BCH.j0+4.1,BCH.jv+BCH.jw-.34,yd+.18,.2);
 // trunks the sea has brought: people sit on them
 for(const [du,v,t] of [[3.6,-3.4,.12],[4.4,-9.2,-.2],[5.2,1.6,-.06]]){const u=bchWater(v)-du,h=hAt(u,v),g=new THREE.CylinderGeometry(.19,.24,2.5,8);g.rotateZ(Math.PI/2);mk(g,'#b3a48d',u,v,h+.24,t);const k=new THREE.CylinderGeometry(.05,.07,.5,5);k.rotateZ(.9);mk(k,'#a3947d',u+.05,v+1.25,h+.5,t);
  for(const s of [-.62,.62]){const p=bchXZ(u-Math.sin(t)*s*0+.02,v+s);BCH.logs.push({p:new THREE.Vector3(p.x,0,p.z),yaw:BCH.a+t,by:null,u,v:v+s});}}
 // a rowing boat pulled up on the sand, bottom up, and a net drying on poles
 {const v=-12.6,u=bchWater(v)-4.6,h=hAt(u,v),g=new THREE.CylinderGeometry(.62,.62,3,9,3,false,0,Math.PI);const p=g.attributes.position;for(let i=0;i<p.count;i++){const t=Math.abs(p.getY(i))/1.5,k=1-t*t*.72;p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k);}g.rotateX(Math.PI/2);g.rotateZ(Math.PI/2);g.computeVertexNormals();mk(g,'#4f7d8c',u,v,h-.02,.7);BCH.row=[u,v];
  for(const s of [-1.1,1.1])mk(new THREE.CylinderGeometry(.04,.05,1.5,5),post,bchWater(11.6)-6.2,11.6+s,hAt(bchWater(11.6)-6.2,11.6+s)+.72);mk(new THREE.BoxGeometry(2.3,.8,.015),'#c9bfa6',bchWater(11.6)-6.2,11.6,hAt(bchWater(11.6)-6.2,11.6)+.95);}
 const m=new THREE.Mesh(landGeo(P,N,C),new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));m.position.set(o0.x,y0,o0.z);m.rotation.y=BCH.a;m.receiveShadow=true;m.updateMatrix();m.matrixAutoUpdate=false;m.userData.noGrass=1;scene.add(m);BCH.mesh=m;
 const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:radTex('rgba(255,240,195,1)','rgba(255,190,90,.4)'),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,opacity:0}));gl.position.copy(BCH.lamp);gl.scale.set(1.7,1.7,1);gl.visible=false;scene.add(gl);BCH.glow=gl;
 // the sailing boats: an open hull with benches, and the sails, which go up when they leave
 const hull=(()=>{const V=[],K=[],tri=(a,b,c,k)=>{V.push(...a,...b,...c);K.push(k);},quad=(a,b,c,d,k)=>{tri(a,b,c,k);tri(a,c,d,k);},S=[[-2.45,.66,.62,-.1],[-1.6,.86,.57,-.18],[-.6,.96,.54,-.22],[.5,.94,.55,-.22],[1.5,.74,.62,-.18],[2.3,.4,.74,-.05],[2.95,.035,.92,.3]];
   const ring=(q,s)=>[[0,q[3],q[0]],[s*q[1]*.62,q[3]+.1,q[0]],[s*q[1]*.95,lerp(q[3],q[2],.55),q[0]],[s*q[1],q[2],q[0]],[s*Math.max(0,q[1]-.07),q[2],q[0]],[s*Math.max(0,q[1]-.09)*.84,Math.min(.17,q[2]-.1),q[0]],[0,Math.min(.17,q[2]-.1),q[0]]];
   for(const s of [-1,1]){for(let i=0;i<S.length-1;i++){const a=ring(S[i],s),b=ring(S[i+1],s);for(let j=0;j<6;j++)quad(a[j],b[j],b[j+1],a[j+1],j===2?1:j===3?2:j>=5?3:j===4?4:0);}const a=ring(S[0],s);quad(a[0],a[1],a[2],a[6],0);quad(a[2],a[3],a[4],a[6],0);}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.computeVertexNormals();const c=['#7a5236','#ffffff','#5d3f2a','#a07d55','#8a6644'].map(LC),col=[];for(const k of K)for(let i=0;i<3;i++)col.push(c[k].r,c[k].g,c[k].b);g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
   const P=[],N=[],C=[];P.push(...V);N.push(...g.attributes.normal.array);C.push(...col);for(const [z,w] of [[-1.72,1.5],[-.55,1.74],[1.25,1.42]])landPart(P,N,C,new THREE.BoxGeometry(w,.05,.34),'#a98458',0,.44,z);
   landPart(P,N,C,new THREE.CylinderGeometry(.04,.06,4.7,7),'#8b6a45',0,2.45,.5);landPart(P,N,C,new THREE.BoxGeometry(.045,.62,.2),'#6b4a30',0,.2,-2.56);landPart(P,N,C,new THREE.CylinderGeometry(.022,.022,.75,5),'#8b6a45',.1,.68,-2.25,0,Math.PI/2-.12);return landGeo(P,N,C);})();
 const sails=(()=>{const P=[],N=[],C=[],cloth=(pts,c)=>{const n=6,q=[];const at=(a,b)=>{const [A,B,D]=pts,x=[0,1,2].map(i=>A[i]*(1-a-b)+B[i]*a+D[i]*b);x[0]+=.42*4*a*b+.5*a*(1-a-b);return x;};for(let i=0;i<n;i++)for(let j=0;j<n-i;j++){q.push(...at(i/n,j/n),...at((i+1)/n,j/n),...at(i/n,(j+1)/n));if(i+j<n-1)q.push(...at((i+1)/n,j/n),...at((i+1)/n,(j+1)/n),...at(i/n,(j+1)/n));}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(q,3));g.computeVertexNormals();const nn=g.attributes.normal,M={};for(let k=0;k<2;k++)for(let i=0;i<nn.count;i++){const h=[0,1,2].map(j=>Math.round(q[i*3+j]*50)).join();if(!k){const m=M[h]=M[h]||[0,0,0];m[0]+=nn.getX(i);m[1]+=nn.getY(i);m[2]+=nn.getZ(i);}else{const m=M[h],l=Math.hypot(...m)||1;nn.setXYZ(i,m[0]/l,m[1]/l,m[2]/l);}}landPart(P,N,C,g,c,0,0,0);};
   cloth([[0,.98,-.05],[0,1.02,-2.75],[0,4.6,-.04]],'#ffffff');cloth([[0,.86,2.3],[0,.95,.35],[0,4.1,.1]],'#fffaf0');const bm=new THREE.CylinderGeometry(.03,.035,2.8,5);bm.rotateX(Math.PI/2);landPart(P,N,C,bm,'#8b6a45',0,.95,-1.42);return landGeo(P,N,C);})();
 const hm=new THREE.InstancedMesh(hull,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),2),sm=new THREE.InstancedMesh(sails,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,emissive:0x222226}),2);
 for(const [i,s] of [[0,-1],[1,1]]){hm.setColorAt(i,LC(['#fff1df','#dfeaf2'][i]));sm.setColorAt(i,LC(['#f6efe0','#f3b79d'][i]));const bu=BCH.j1-3.5,bv=BCH.jv+s*(BCH.jw+1.22),p=bchXZ(bu,bv);
  const o={alive:true,spec:{name:'sailing boat',category:'boat'},g:new THREE.Object3D(),size:new THREE.Vector3(2,1,5.4),radius:1.6,move:'sail',rideT:1e9,id:-900-i};
  const b={i,s,bu,bv,x:p.x,z:p.z,y:y0,yaw:BCH.a,v:0,st:'moored',t0:0,crew:[],job:0,sail:0,sw:s*.3,heel:0,way:[],wi:0,face:0,m:new THREE.Matrix4(),q:new THREE.Quaternion(),o};o.__bt=b;BCH.boats.push(b);}
 for(const m of [hm,sm]){m.frustumCulled=false;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(m);}BCH.hm=hm;BCH.sm=sm;
 // what the children build
 {const P=[],N=[],C=[],s='#dcc391',t='#cfb27c';landPart(P,N,C,new THREE.CylinderGeometry(.42,.5,.12,14),t,0,.05,0);landPart(P,N,C,new THREE.BoxGeometry(.34,.2,.34),s,0,.2,0);for(const [x,z,h] of [[-.2,-.2,.34],[.2,-.2,.3],[-.2,.2,.28],[.2,.2,.36],[0,0,.46]]){landPart(P,N,C,new THREE.CylinderGeometry(.07,.085,h,8),s,x,h/2+.06,z);landPart(P,N,C,new THREE.ConeGeometry(.09,.12,8),t,x,h+.12,z);}
  const cm=new THREE.InstancedMesh(landGeo(P,N,C),new THREE.MeshLambertMaterial({vertexColors:true}),6);cm.count=0;cm.frustumCulled=false;scene.add(cm);BCH.cm=cm;}}

/* ---------- a spot on the sand, at the water's edge or on the jetty ---------- */
function bchSpot(o,kind,at){for(let i=0;i<22;i++){let v,u,f;if(kind==='fish'){const s=Math.random()<.5?-1:1;u=BCH.j1-Rn(.7,Math.random()<.5?1.2:8.4);v=BCH.jv+s*(BCH.jw-.34);if(BCH.boats.some(b=>b.s===s&&b.st!=='sail'&&Math.abs(b.bu-u)<3.1))continue;f=bchXZ(u,v+s*3);}
  else{v=at!=null&&i<14?clamp(at+Rn(-3.4,3.4),-13.6,13.6):Rn(-13.6,13.6);if(Math.abs(v-BCH.jv)<2.1)continue;const w=bchWater(v);u=kind==='paddle'?w+Rn(.05,.5):kind==='castle'?w-Rn(1.2,2.6):kind==='shells'?w-Rn(.2,1.5):w-Rn(2.4,7.5);f=bchXZ(u+4,v);if(BCH.row&&Math.hypot(u-BCH.row[0],v-BCH.row[1])<2)continue;if(BCH.logs.some(l=>Math.hypot(u-l.u,v-l.v)<.95))continue;}
  const p=bchXZ(u,v);if(!plcNear(p.x,p.z,kind==='lie'?1.7:1.05,o))return {x:p.x,z:p.z,fx:f.x,fz:f.z,u,v};}return null;}
const bchLogSeat=o=>BCH.logs.find(s=>!s.by||s.by===o||s.by.alive===false||(s.by===KS&&KS.base!=='sit')||(s.by!==KS&&s.by.life&&s.by.life.seat!==s));
const BCH_LAB={sit:'sitting by the sea',lie:'lying in the sun',paddle:'paddling in the sea',castle:'building a castle in the sand',shells:'looking for shells',fish:'fishing from the jetty',look:'looking out over the sea'};
function bchKind(o){const c=bchCold(),k=isKid(o),e=isElder(o),L=k?[['castle',c?.6:3],['paddle',c?0:3],['shells',1.6]]:[['sit',3],['look',1.6],['shells',e?.7:1.3],['fish',o.spec.role==='fisher'?.6:1.1],['paddle',c||e?0:1.5],['lie',c||(W.day||0)<.75?0:1.1],['castle',!c&&rtnFam(o).some(q=>isKid(q)&&bchAt(q))?2:0]];let r=Math.random()*L.reduce((a,q)=>a+q[1],0);for(const q of L){r-=q[1];if(r<=0)return q[0];}return 'look';}
function bchGo(o){const l=o.life,F=rtnFam(o).find(q=>bchAt(q)),at=F?bchV(F.g.position.x,F.g.position.z):null;let k=bchKind(o),s=null;if(k==='sit'){const q=bchLogSeat(o);if(q&&Math.random()<.75){q.by=o;l.seat=q;const f=bchXZ(q.u+.58,q.v);s={x:f.x,z:f.z};}}
 if(k==='castle'){const c=BCH.cas.find(c=>c.k<1&&T-c.t<30&&!plcNear(c.x,c.z,.5,o));if(c){const a=Math.random()*TAU;s={x:c.x+Math.sin(a)*.75,z:c.z+Math.cos(a)*.75,fx:c.x,fz:c.z};}}
 s=s||bchSpot(o,k,at)||bchSpot(o,k='look');if(!s)return false;l.bk=k;l.b0=s;l.with=null;l.sub=null;l.haul=null;const near=bchAt(o);if(k==='fish')vlProp(o,'rod');if(s.fx!=null)plcFace(o,s.fx,s.fz);
 // to the jetty by way of its foot, not through the water
 const p=o.g.position,far=bchU(p.x,p.z)<BCH.j0-1||Math.abs(bchV(p.x,p.z)-BCH.jv)>BCH.jw;l.via=k==='fish'&&far?1:0;const g=l.via?bchXZ(BCH.j0+.4,BCH.jv):s;plcGo(o,g.x,g.z,near?BCH_LAB[k]:'on the way to the beach',false);return true;}
function bchDo(o){const l=o.life,s=l.b0||{},p=o.g.position,k=l.bk,d=Math.hypot(s.x-p.x,s.z-p.z);if(l.via){l.via=0;plcGo(o,s.x,s.z,BCH_LAB[k],false);l.stage='go';o.run=false;return;}
 if(d>2.2&&(l.tr=(l.tr||0)+1)<3){plcGo(o,s.x,s.z,l.label,false);l.stage='go';return;}if(d>6){npcLeave(o);l.tr=0;l.stage='idle';l.act=null;l.label='';l.wait=T+Rn(1,3);return;}l.tr=0;l.stage='do';l.label=BCH_LAB[k]||'at the beach';l.until=T+Rn(24,48);l.tk=T;if(s.fx!=null)o._yawT=Math.atan2(s.fx-p.x,s.fz-p.z);
 if(k==='sit'){const q=l.seat;if(q&&q.by===o){const f=-(CH.sitPelvisZ||0)+.04;p.x=q.p.x+Math.sin(q.yaw)*f;p.z=q.p.z+Math.cos(q.yaw)*f;o.g.rotation.y=q.yaw;o._yawT=null;o.lifeAnim='sit';o.seated=true;}else o.lifeAnim='crouch';}
 else if(k==='lie'){o.lifeAnim=va(o,'lie')||'crouch';o.lifeOnce=o.lifeAnim==='lie';l.until=T+Rn(40,70);}
 else if(k==='paddle'){o.lifeAnim=isKid(o)?pick(['dance','crouch','dance']):pick(['idle','fold','crouch']);l.until=T+Rn(12,22);}
 else if(k==='castle'){o.lifeAnim=pick(['crouch','pick','crouch']);let c=BCH.cas.find(c=>Math.hypot(c.x-p.x,c.z-p.z)<1.2);if(!c){const a=o._yawT!=null?o._yawT:o.g.rotation.y,x=p.x+Math.sin(a)*.72,z=p.z+Math.cos(a)*.72;c={x,z,k:.12,t:T,yaw:Math.random()*TAU};if(BCH.cas.length>=6)BCH.cas.shift();BCH.cas.push(c);}l.cas=c;o._yawT=Math.atan2(c.x-p.x,c.z-p.z);l.until=T+Rn(36,60);}
 else if(k==='shells'){vAnim(o,'pick','crouch');l.until=T+Rn(9,15);}
 else if(k==='fish'){vAnim(o,'fish','idle');l.until=T+Rn(40,75);}
 else o.lifeAnim=pick(['idle','fold','idle']);}
function bchDone(o){const l=o.life,n=npcNeeds(o);n.rest=Math.min(100,n.rest+7);n.social=Math.min(100,n.social+5);const q=people().find(q=>q!==o&&q.life&&q.life.act==='beach'&&Math.hypot(q.g.position.x-o.g.position.x,q.g.position.z-o.g.position.z)<4);if(q)bondAdd(o,q,1.5);if(l.bk==='fish'&&Math.random()<.4)campState().fish=(campState().fish||0)+1;}

/* ---------- who feels like it, and when ---------- */
const BCH_LEIS=/^(wander|explore|stroll|social|visit|play|kidplay|rest|alone|lean|gossip|music|stretch|listen|fam|home|watch|fishing|fetch|errand)$/;
{const _np=npcPlan;npcPlan=function(o){const f=o&&o.forcePlan,a=_np.apply(this,arguments);if(f||!BCH.ok||!o||!o.person)return a;try{if(!rtnFree(o)||!bchOpen()||(window.__NOAUTO&&!BCH.test))return a;const b=o.__rb||rtnBlock(o),leis=BCH_LEIS.test(a);
   if(bchAt(o)&&!/^(night|late)$/.test(b)&&(leis||a==='bgo'||a==='work')&&npcNeeds(o).food>22){o.__bn=(o.__bn||0)+1;if(o.__bn<(b==='home'?2:5)&&!(b==='work'&&rtnTrade(o)&&o.__bn>1)&&Math.random()<.85){rtnClear(o);return 'beach';}return a;}
   o.__bn=0;if(!leis||BCH.n>=BCH.cap||npcNeeds(o).food<40||npcNeeds(o).rest<25)return a;const base={free:.09,family:.09,out:.05,play:.05,sunday:.05,lunch:.012}[b]||(b==='work'&&(!rtnTrade(o)||isElder(o))?.02:0);if(!base)return a;
   if(isKid(o)&&!rtnFam(o).some(q=>!isKid(q)&&!isBaby(q)&&bchAt(q))&&Math.random()<.6)return a;if(Math.random()<base*(.3+1.4*rtnH(o,'sea'))*(bchCold()?.35:1)){rtnClear(o);return 'beach';}}catch(e){softErr('beach plan',e);}return a;};}
/* a family's afternoon out can be here as well */
{const _ro=rtnOuting;rtnOuting=function(o){try{if(bchOpen()&&!bchCold()&&BCH.n<BCH.cap&&Math.random()<.34){const s=bchSpot(o,'sit');if(s)return [s.x,s.z,'an afternoon at the beach'];}}catch(e){}return _ro.apply(this,arguments);};}
{const _ns=npcStart;npcStart=function(o){const r=_ns.apply(this,arguments);try{const l=o&&o.life;if(!l||l.stage!=='go')return r;if(l.act==='beach'){npcLeave(o);l.tr=0;if(!bchGo(o)){l.act='wander';const [a,b]=nearHome(o,2,7);plcGo(o,a,b,'wandering',false);}}else if(l.act==='sail'){l.act='wander';const [a,b]=nearHome(o,2,7);plcGo(o,a,b,'wandering',false);}}catch(e){softErr('beach start',e);try{o.life.act='wander';}catch(q){}}return r;};}
{const _na=npcArrive;npcArrive=function(o){const l=o&&o.life,a=l&&l.act;if(a==='beach'||a==='sail'){try{if(a==='beach')bchDo(o);else bchCome(o);}catch(e){softErr('beach do',e);l.stage='do';l.until=T+2;}return;}return _na.apply(this,arguments);};}
{const _nf=npcFinish;npcFinish=function(o){try{const l=o&&o.life;if(l&&l.act==='beach')bchDone(o);}catch(e){}return _nf.apply(this,arguments);};}
/* out on the water nobody is simply taken away by something else: who swims goes on swimming to the sand, and who is called off a boat that is out goes over the side (bchBoat sees to that) */
{const _nl=npcLeave;npcLeave=function(o){if(o&&(o.__sea||o.life&&/^(beach|sail)$/.test(o.life.act||''))){const e=o.__sea;if(o.life)o.life.cas=null;
  if(!(e&&o.alive&&!o.held&&!o.air&&!o.carried&&!(o.dying>0)&&(e.sw||e.folk||(e.b&&(e.b.st==='sail'||e.b.st==='dock'))))){if(e)o.__sea=null;o.seated=false;}}return _nl.apply(this,arguments);};}
{const _nt=npcTick;npcTick=function(o,dt){if(o&&o.__sea){o.target=null;o.moving=false;return true;}return _nt.apply(this,arguments);};}
{const _tf=tFree;tFree=function(o){return _tf(o)&&!o.__sea&&o.life.act!=='sail';};}
try{Object.assign(AMB_ACTWHY,{beach:'the sea does one good',sail:'to be out on the water'});}catch(e){}

/* ---------- sailing: who comes, waits on the jetty, gets in, and is brought back ---------- */
const BCH_SEAT=[[0,-1.72,0],[-.4,-.55,0],[.4,-.55,0],[0,1.25,1]];   // x, z, 1 = looking back
const bchSpotOf=(b,i)=>{const w=bchXZ(b.bu-1.3+i*.95,BCH.jv+b.s*(BCH.jw-.36));return w;};
function bchFit(q,asked){const s=q&&q.spec;return !!(q&&q.alive&&rtnFree(q)&&!q.__sea&&q.life.act!=='sail'&&!q.talking&&!q.carried&&(asked||(q.life.act!=='sleep'&&npcNeeds(q).food>30))&&!(s.due&&s.due-NOW()<72e5));}
function bchNames(L){const n=L.map(o=>(o.spec.name||'someone').split(' ')[0]);return n.length<2?n.join(''):n.slice(0,-1).join(', ')+' and '+n[n.length-1];}
function bchCall(L,job,asked){const b=BCH.boats.find(b=>b.st==='moored');if(!b)return null;const max=job?3:4;L=L.slice(0,max);if(!L.length&&!job)return null;b.st='call';b.t0=T;b.asked=!!asked;b.job=job?1:0;b.jHere=0;b.crew=[];
 L.forEach((q,i)=>{const l=q.life;npcLeave(q);if(q.seated)q.seated=false;rtnClear(q);q.__jb=null;q.forcePlan=null;l.act='sail';l.stage='go';l.boat=b.i;l.k=i+(job?1:0);l.with=L.find(x=>x!==q)||null;l.leg=0;const w=L.filter(x=>x!==q),n=bchNames(w)+(job?(w.length?' and ':'')+(S.name||'Job'):'');l.nm=n?' with '+n:'';const f=bchXZ(BCH.j0+.3,BCH.jv+Rn(-.4,.4));plcGo(q,f.x,f.z,'going sailing'+l.nm,false);l.until+=20;b.crew.push(q);});bchLog('call',b.i,L.length,job?1:0);return b;}
/* one stage further along: the foot of the jetty, then beside the boat */
function bchCome(o){const l=o.life,b=BCH.boats[l.boat],p=o.g.position;if(!b||b.st!=='call'){bchFree(o);return;}
 if(l.leg===0){const f=bchXZ(BCH.j0+.3,BCH.jv);if(Math.hypot(f.x-p.x,f.z-p.z)>3&&(l.tr=(l.tr||0)+1)<4){plcGo(o,f.x,f.z,l.label,false);l.stage='go';return;}l.leg=1;l.tr=0;const w=bchSpotOf(b,l.k);plcGo(o,w.x,w.z,l.label,false);l.stage='go';o.run=false;return;}
 const w=bchSpotOf(b,l.k);if(Math.hypot(w.x-p.x,w.z-p.z)>1.6&&(l.tr=(l.tr||0)+1)<4){plcGo(o,w.x,w.z,l.label,false);l.stage='go';o.run=false;return;}l.stage='do';l.until=T+400;l.label='waiting to go sailing'+l.nm;o._yawT=Math.atan2(b.x-p.x,b.z-p.z);o.lifeAnim='idle';}
function bchFree(o,wait){const l=o.life;o.__sea=null;o.seated=false;if(!l)return;if(l.act==='sail'){npcLeave(o);l.act=null;l.stage='idle';l.label='';l.wait=T+(wait||Rn(.6,2.5));}}
const bchMine=(b,q)=>q&&q.alive&&!q.held&&!q.air&&!(q.dying>0)&&q.life&&q.life.act==='sail'&&q.life.boat===b.i;
/* what each of them is doing, in words, follows who is really coming */
function bchRelabel(b){for(const q of b.crew){const l=q.life;if(!l)continue;const w=b.crew.filter(x=>x!==q),n=bchNames(w)+(b.job?(w.length?' and ':'')+(S.name||'Job'):'');l.nm=n?' with '+n:'';l.with=w[0]||null;if(l.label)l.label=l.label.replace(/^(going sailing|waiting to go sailing|out sailing).*$/,'$1'+l.nm);}}
/* somebody is no longer of the crew (called away, hurt, struck down, lifted out): at the jetty they just step off; out at sea they go over the side and swim, and the dead sink */
function bchOff(b,q){const out=b.st==='sail'||b.st==='dock';q.__sea=null;q.seated=false;if(q.life&&/sailing/.test(q.life.label||''))q.life.label='';if(!out||q.held||q.air||q.carried)return;const p=q.g.position;
 if(!q.alive||q.dying>0){bchDrops(p.x,p.z,10);p.y=Math.min(p.y,COAST.y-1);return;}if(bchSea(p.x,p.z))bchOver(q);}
function bchOver(o){const p=o.g.position;bchDrops(p.x,p.z,12);const s=bchShore(p.x,p.z);o.__sea={sw:1,t:T,x:s.x,z:s.z,k:0};if(!BCH.sw.includes(o))BCH.sw.push(o);o.seated=false;o.downT=0;o.upT=0;if(o.life)o.life.label='swimming ashore';}
function bchWay(b){const L=[],c=[BCH.j1+Rn(27,32),BCH.jv+b.s*Rn(5,12)],R=Rn(16,20),d=b.s,n=7,rounds=b.asked||b.job?3:pick([1,2,2]);L.push([BCH.j1+7,BCH.jv+b.s*4.2]);for(let r=0;r<rounds;r++)for(let i=0;i<n;i++){const a=Math.PI+d*(.5+i/n*TAU)*-1;L.push([c[0]+Math.cos(a)*R*Rn(.85,1.1),c[1]+Math.sin(a)*R*1.25*Rn(.88,1.1)]);}L.push([BCH.j1+19,BCH.jv+b.s*6.5],[BCH.j1+9,BCH.jv+b.s*3.6]);b.way=L;b.wi=0;}
function bchHome(b){if(b.st==='sail'&&b.wi<b.way.length-2){b.wi=b.way.length-2;b.fast=1;}}
function bchBoat(b,dt){const c=b.crew.length;b.crew=b.crew.filter(q=>{if(bchMine(b,q))return true;if(q&&q.__sea&&q.__sea.b===b)bchOff(b,q);return false;});if(b.crew.length!==c)bchRelabel(b);const el=T-b.t0,storm=(W.rain||0)>.45||(W.snow||0)>.45;
 let want=0;
 if(b.st==='call'){const ready=b.crew.filter(q=>q.life.stage==='do');if(b.job&&b.jHere&&(KS.mode!=='normal'||KS.riding||Math.hypot(KS.pos.x-b.jx,KS.pos.z-b.jz)>2.5))b.jHere=0;const jw=b.job&&!b.jHere,all=ready.length===b.crew.length&&!jw;b.r0=ready.length+(b.jHere?1:0)>0?b.r0||T:0;
  if((storm&&!b.asked)||(!b.crew.length&&!b.job)||el>230||(b.job&&!b.crew.length&&!b.jHere&&T-BCH.jobT>200)){for(const q of b.crew)bchFree(q);bchMoor(b);bchLog('off',b.i,Math.round(el));}
  else if(all||(b.r0&&T-b.r0>(b.jHere?26:50)&&el>40)){for(const q of b.crew)if(q.life.stage!=='do')bchFree(q);b.crew=ready;if(!b.jHere)b.job=0;if(!ready.length&&!b.job)bchMoor(b);else{b.st='board';b.t0=T;b.n=0;bchWay(b);bchRelabel(b);}}}
 else if(b.st==='board'){const L=b.crew,i=b.n;if(el>i*1.05+.2){const q=L.find(x=>!x.__sea);      // the next one still standing on the planks, whoever has been lifted away meanwhile
    if(q){const p=q.g.position;q.__sea={b,k:q.life.k,t:T,x:p.x,y:p.y,z:p.z};q.seated=true;q.lifeAnim=va(q,'sit')||'idle';q.target=null;q._yawT=null;q.life.label='out sailing'+q.life.nm;q.life.until=T+900;sfxAt('step',.4,p);b.n++;}
    else if(b.job&&!b.jOn){if(KS.mode==='normal'&&!KS.riding&&!S.dead&&Math.hypot(KS.pos.x-b.jx,KS.pos.z-b.jz)<3){b.jOn={t:T,x:KS.pos.x,y:gY(KS.pos.x,KS.pos.z),z:KS.pos.z};b.hadJob=1;clearQ();KS.seat=null;KS.riding=b.o;b.n++;}
     else{b.job=0;b.jHere=0;bchRelabel(b);}}                                                   // he is in your hand, or gone: they go without him
    else if(!L.length&&!b.jOn){bchMoor(b);bchLog('off',b.i,0);}
    else if(el>b.n*1.05+.9){b.st='sail';b.out=1;b.t0=T;b.back=b.face?6.5:0;b.fast=0;b.lt=Rn(-1,1);bchLog('out',b.i,L.length,b.job);sfxAt('swoosh',.4,b.o.g.position);}}}
 else if(b.st==='sail'){b.sail=Math.min(1,b.sail+dt*.4);const out=(!b.crew.length&&!b.jOn)||(b.jOn&&S.dead);if(out||(storm&&!b.asked)||((W.night||0)>.55&&!b.asked)||storm&&(W.rain||0)>.7||el>240)bchHome(b);
  if(el<2.2){const k=dt*.5;b.x+=BCH.wx*b.s*k;b.z+=BCH.wz*b.s*k;}
  if(b.back>0){b.back-=dt;b.v+=(-1.5-b.v)*Math.min(1,dt*1.2);b.yaw+=b.s*dt*.05;}else{const w=b.way[b.wi],q=bchXZ(w[0],w[1]),dx=q.x-b.x,dz=q.z-b.z,d=Math.hypot(dx,dz),e=wrapA(Math.atan2(dx,dz)-b.yaw),tr=clamp(e*1.1,-.52,.52)*clamp(.35+Math.abs(b.v)/3,.35,1);b.turn=lerp(b.turn||0,tr,Math.min(1,dt*2.2));b.yaw=wrapA(b.yaw+b.turn*dt);const vm=(b.fast?4.3:3.1)*(b.wi>=b.way.length-1?.62:1)*clamp(1.15-Math.abs(e)*.45,.45,1);b.v+=(vm-b.v)*Math.min(1,dt*.7);want=clamp(-b.turn*.16-Math.sin(b.yaw-1.1)*.05,-.13,.13);
    if(d<(b.wi>=b.way.length-1?2.4:5)||(b.wt=(b.wt||0)+dt)>40){b.wi++;b.wt=0;if(b.wi>=b.way.length){b.st='dock';b.t0=T;b.d0={x:b.x,z:b.z,yaw:b.yaw};}}}
  b.x+=Math.sin(b.yaw)*b.v*dt;b.z+=Math.cos(b.yaw)*b.v*dt;b.sw+=((Math.sin(b.yaw-BCH.a-.9)>0?1:-1)*.42-b.sw)*Math.min(1,dt*1.4);bchWake(b,dt);}
 else if(b.st==='dock'){const e=bchXZ(b.bu,b.bv),D=b.d0,L=Math.hypot(e.x-D.x,e.z-D.z)/1.15+1.5,t=clamp(el/L,0,1),k=t*(2-t),o1=bchXZ(b.bu+3.5,b.bv+b.s*.9),i=1-k;b.x=i*i*D.x+2*i*k*o1.x+k*k*e.x;b.z=i*i*D.z+2*i*k*o1.z+k*k*e.z;b.yaw=D.yaw+wrapA(BCH.a+Math.PI-D.yaw)*smooth(0,.75,t);b.v=1*(1-t);b.sail=Math.max(0,b.sail-dt*.3);if(t>=1){b.st='land';b.t0=T;b.n=0;b.face=1;}}
 else if(b.st==='land'){b.sail=Math.max(0,b.sail-dt*.5);const L=b.crew;if(el>b.n*1.05+.5){if(b.jOn&&!b.jo){b.jo={t:T};b.n++;}else{const q=L.find(q=>q.__sea&&!q.__sea.o);if(q){q.__sea.o=T;b.n++;}}}
  for(const q of L.slice())if(q.__sea&&q.__sea.o&&T-q.__sea.o>.9){const w=bchSpotOf(b,q.life.k);q.g.position.set(w.x,gY(w.x,w.z),w.z);const n=npcNeeds(q);n.social=Math.min(100,n.social+20);n.rest=Math.min(100,n.rest+8);for(const x of b.crew)if(x!==q&&x.id>q.id)bondAdd(q,x,4);q.__sailed=T;b.gone=(b.gone||[]).concat([q]);bchFree(q,Rn(.3,3));L.splice(L.indexOf(q),1);}
  if(b.jo&&T-b.jo.t>.9)bchJobOut(b);
  if((!L.length&&!b.jOn)||el>25){const G=b.gone||[];if(G.length&&!b.hadJob&&(!BCH.told||T-BCH.told>900)&&G.length>1){BCH.told=T;addEvent(bchNames(G)+' went out sailing together and came back.');}for(const q of L)bchFree(q);bchMoor(b);BCH.done++;bchLog('back',b.i,G.length);}}
 else{b.sail=Math.max(0,b.sail-dt);b.sw+=(b.s*.12-b.sw)*Math.min(1,dt);}
 if(b.st!=='moored'&&b.st!=='call'&&el>420){for(const q of b.crew)bchFree(q);if(b.jOn)bchJobOut(b);bchMoor(b);}
 // on the water
 const h=T*1.1+b.i*2.4,g=b.st==='sail'?1:.55;b.heel+=(want-b.heel)*Math.min(1,dt*1.3);b.y=COAST.y+Math.sin(h*1.3)*.035*g+Math.sin(h*.7)*.03*g;const e=BCH.eu||(BCH.eu=new THREE.Euler(0,0,0,'YXZ')),V=BCH.vv||(BCH.vv=new THREE.Vector3()),U=BCH.sc||(BCH.sc=new THREE.Vector3(1,1,1));
 e.set(Math.sin(h)*.022*g-(b.st==='sail'?.02:0),b.yaw,b.heel+Math.sin(h*.8)*.028*g);b.q.setFromEuler(e);V.set(b.x,b.y,b.z);U.set(1,1,1);b.m.compose(V,b.q,U);b.o.g.position.copy(V);b.o.g.rotation.y=b.yaw;BCH.hm.setMatrixAt(b.i,b.m);
 // the sails swing with the wind and go up and down along the mast
 const M=BCH.mm||(BCH.mm=new THREE.Matrix4()),M2=BCH.m2||(BCH.m2=new THREE.Matrix4()),s=smooth(0,1,b.sail);M2.makeRotationY(b.sw);M2.scale(U.set(b.sw<0?-(.25+.75*s):.25+.75*s,Math.max(.03,s),1));M2.setPosition(0,.95*(1-Math.max(.03,s)),.5);M.multiplyMatrices(b.m,M2);BCH.sm.setMatrixAt(b.i,M);
 for(const q of b.crew)if(q.__sea)bchSeat(b,q);if(b.jOn)bchJobSeat(b);}
function bchMoor(b){const p=bchXZ(b.bu,b.bv);b.st='moored';b.crew=[];b.job=0;b.jHere=0;b.jOn=null;b.jo=null;b.gone=null;b.out=0;b.hadJob=0;b.x=p.x;b.z=p.z;b.v=0;b.yaw=BCH.a+(b.face?Math.PI:0);b.t0=T;b.r0=0;}
function bchWake(b,dt){if(b.v<1.4||camera.position.distanceTo(b.o.g.position)>75)return;b.wk=(b.wk||0)-dt;if(b.wk>0)return;b.wk=.16;const s=Math.sin(b.yaw),c=Math.cos(b.yaw);for(const k of [-1,1])emit('puff',new THREE.Vector3(b.x-s*2.2+c*k*.5,COAST.y+.06,b.z-c*2.2-s*k*.5),new THREE.Vector3(c*k*.45,.02,-s*k*.45),1.5,.16,'#f4fbff',.34,.96);}
const BCHV=new THREE.Vector3();
/* where a bench is, for a body of this size */
function bchBench(b,k,sc,out){const s=BCH_SEAT[k]||BCH_SEAT[1];return out.set(s[0],.47-(CH.sitPelvis||.5)*sc+.05,s[1]+(s[2]?-1:1)*(-(CH.sitPelvisZ||0)+.04)*sc).applyMatrix4(b.m);}
function bchHop(v,f,t){const k=smooth(0,1,t);v.set(lerp(f.x,v.x,k),lerp(f.y,v.y,k)+Math.sin(k*Math.PI)*.28,lerp(f.z,v.z,k));}
function bchSeat(b,q){const e=q.__sea,sc=(q.model&&q.model.scale.y)||1,v=bchBench(b,e.k,sc,BCHV);if(e.o){const w=bchSpotOf(b,q.life.k),f={x:v.x,y:v.y,z:v.z};v.set(w.x,COAST.y+BCH.dy,w.z);bchHop(v,f,(T-e.o)/.85);}else if(T-e.t<.95)bchHop(v,e,(T-e.t)/.9);q.g.position.copy(v);q._hx=null;const y=b.yaw+((BCH_SEAT[e.k]||[])[2]?Math.PI:0);q.g.rotation.y+=wrapA(y-q.g.rotation.y)*.35;q.target=null;q.moving=false;q.seated=true;if(q.lifeAnim!=='sit'&&va(q,'sit'))q.lifeAnim='sit';}

/* ---------- in the water: with a splash, and then they swim to the sand ---------- */
function bchShore(x,z){let v=bchV(x,z);const h=BCH.hw-1.5;v=v<BCH.jv?clamp(v,-h,BCH.jv-2.4):clamp(v,BCH.jv+2.4,h);return bchXZ(bchWater(v)-1.4,v);}
function bchDrops(x,z,n){for(let i=0;i<n;i++)emit('drop',new THREE.Vector3(x,COAST.y+.1,z),new THREE.Vector3(Rn(-2.2,2.2),Rn(2.2,5),Rn(-2.2,2.2)),Rn(.6,1.2),.085,'#cfe9ff',0,.97);sfx('splash');}
function bchFall(o){const p=o.g.position;bchDrops(p.x,p.z,18);o.air=null;npcResume(o,2);if(!seaFolk(o))npcSay(o,pick(HELD_LINES.wet),2.6);stat('splashes');const s=bchShore(p.x,p.z);o.__sea={sw:1,t:T,x:s.x,z:s.z,k:0};BCH.sw.push(o);if(o.life)o.life.label='swimming ashore';}
function bchSwim(o,dt){const e=o.__sea,p=o.g.position;if(!e||!e.sw)return false;if(!o.alive||o.held||o.air||o.carried||o.dying>0){o.__sea=null;return false;}if(o.downT){o.downT=0;o.upT=0;}const dx=e.x-p.x,dz=e.z-p.z,d=Math.hypot(dx,dz),gh=heightAt(p.x,p.z),deep=gh<COAST.y-.75,dry=gh>COAST.y-.4;if(d<.5||!deep&&bchIn(p.x,p.z,0)||T-e.t>70){o.__sea=null;o.g.rotation.x=0;o.g.rotation.order='XYZ';if(T-e.t>70){p.x=e.x;p.z=e.z;}o.lifeAnim=null;npcResume(o,1);if(o.life)o.life.label='';return false;}
 e.k=Math.min(1,e.k+dt*.8);const v=(dry?1.8:2.7)*e.k;p.x+=dx/d*Math.min(d,v*dt);p.z+=dz/d*Math.min(d,v*dt);
 for(const b of BCH.boats){const bx=p.x-b.x,bz=p.z-b.z,bd=Math.hypot(bx,bz);if(bd<1.9&&bd>.01&&T-e.t>1.2){const k=1.9/bd;p.x=b.x+bx*k-bz/bd*dt*1.3;p.z=b.z+bz*k+bx/bd*dt*1.3;}}     // round a boat, not through its hull
 const y=Math.atan2(dx,dz);o.g.rotation.order='YXZ';o.g.rotation.y+=wrapA(y-o.g.rotation.y)*Math.min(1,dt*4);o.g.rotation.x=dry?0:.1*e.k;p.y=Math.max(gh,COAST.y-lerp(.6,.05,e.k)*(o.model&&o.model.scale.y||1)+Math.sin(T*2.4+o.id)*.05);     // over a spit of land they wade, they do not go under it
 o.target=null;o.moving=false;o.seated=false;o._yawT=null;if(o.life){o.life.stage='do';o.life.act=null;o.life.until=T+5;}const a=dry?'walk':va(o,'swim')||'walk';if(o.lifeAnim!==a)o.lifeAnim=a;if(o.amap&&o.curA!==o.amap[a])playObj(o,a);
 e.w=(e.w||0)-dt;if(e.w<0){e.w=.5;if(camera.position.distanceTo(p)<40)emit('puff',new THREE.Vector3(p.x,COAST.y+.08,p.z),new THREE.Vector3(0,.05,0),1.1,.2,'#f4fbff',.4,.96);}return true;}
/* ---------- Job ---------- */
function bchJobFall(){const a=K.anchor.position;KS.spaceFall=false;KS.farHold=false;KS.zeroG=false;bchDrops(a.x,a.z,30);KS.pos.set(a.x,0,a.z);KS.swimming=true;KS.swimT=T;KS.diveT=0;KS.swP=0;KS.mode='normal';K.swing.rotation.set(0,0,0);KS.tum.set(0,0,0);KS.base='stand';KS.cur=null;stat('splashes');if(chatterOK())say(pick(['Pfff— salty! It is SO salty!','*splutters* The sea. Of course. The sea.','Ha! Cold! Okay — swimming, I am swimming!']));setEmotion('amused',1,20);bchToShore();}
function bchToShore(){const s=bchShore(KS.pos.x,KS.pos.z);clearQ();Q(A.walk(s.x,s.z,.5));KS.nextAuto=T+8;}
{const _jw=jobWater;jobWater=function(dt){const p=KS.pos,sw=BCH.ok&&KS.mode==='normal'&&!KS.riding&&Math.hypot(p.x,p.z)>WR&&bchSea(p.x,p.z);if(!sw)return _jw.apply(this,arguments);if(!KS.swimming){KS.swimming=true;KS.swimT=T;if(KS.base!=='stand')KS.base='stand';bchDrops(p.x,p.z,8);}KS.onIce=false;KS.diveT=0;KS.swP=(KS.swP||0)+((KS.walking?1:.25)-(KS.swP||0))*Math.min(1,dt*2.5);KS.swPitch=.02+KS.swP*.08;return COAST.y-lerp(.36,.05,KS.swP)+Math.sin(T*2.2)*.05;};}
function bchJobSeat(b){if(KS.riding!==b.o){b.jOn=null;return;}const e=b.jOn,v=bchBench(b,0,1,BCHV);if(b.jo){const w=bchSpotOf(b,0),f={x:v.x,y:v.y,z:v.z};v.set(w.x,COAST.y+BCH.dy,w.z);bchHop(v,f,(T-b.jo.t)/.85);}else if(T-e.t<.95)bchHop(v,e,(T-e.t)/.9);
 K.anchor.position.copy(v);KS.pos.set(v.x,0,v.z);KS.yaw=KS.yawT=b.yaw;K.root.rotation.y=b.yaw;K.swing.rotation.set(0,0,0);K.root.position.y=0;}
function bchJobOut(b){const went=b.out&&!S.dead;b.jOn=null;b.jo=null;if(KS.riding===b.o)KS.riding=null;const w=bchSpotOf(b,0);KS.pos.set(w.x,0,w.z);K.swing.rotation.set(0,0,0);if(!went){BCH.jobT=T;return;}       // the boat never left the jetty, or he did not live to come back: nothing to tell
 const G=(b.gone||[]).concat(b.crew);const n=S.needs;n.fun=Math.min(100,n.fun+26);if(G.length)n.social=Math.min(100,n.social+14);n.comfort=Math.min(100,n.comfort+6);setEmotion('happy',2,150);
 addEvent('Job went out sailing'+(G.length?' with '+bchNames(G):' on his own')+' and came back.');BCH.jobT=T;KS.nextAuto=T+Rn(10,18);Q(A.wait(1.2),...bchBack());saveSoon();}
/* a long way on foot, in stretches */
function bchLegs(x,z,stop,from){const p=from||KS.pos,L=[],d=Math.hypot(x-p.x,z-p.z),n=Math.max(1,Math.ceil(d/38));for(let i=1;i<n;i++){let ax=p.x+(x-p.x)*i/n,az=p.z+(z-p.z)*i/n;const nx=-(z-p.z)/d,nz=(x-p.x)/d;for(const s of [0,2.5,-2.5,5,-5,8,-8])if(!plcSolid(ax+nx*s,az+nz*s,.7)&&!plcWet(ax+nx*s,az+nz*s,.8)){ax+=nx*s;az+=nz*s;break;}L.push(A.walk(ax,az,2.2,true));}L.push(A.walk(x,z,stop||.3,d>14));return L;}
function bchBack(){const r=vilR()*.5,f=bchXZ(BCH.j0-.5,BCH.jv),x=BCH.ux*r,z=BCH.uz*r;return [A.walk(f.x,f.z,.8),...bchLegs(x,z,3,f)];}
const bchJobCan=()=>BCH.ok&&KS.mode==='normal'&&!KS.riding&&!KS.fight&&!DRM.on&&!CAVE.on&&!SPACE.on&&!S.dead&&(SPACE.alt||0)<2;
function bchMates(){const w=rtnSpouse(),F=people().filter(q=>q!==w&&/^(son|daughter|child)$/i.test(q.spec.relationship||'')&&!isBaby(q)),near=q=>bchFit(q)&&Math.hypot(q.g.position.x-KS.pos.x,q.g.position.z-KS.pos.z)<90,L=[];if(w&&near(w)&&Math.random()<.85)L.push(w);for(const q of F)if(near(q)&&L.length<3)L.push(q);
 if(L.length<2){const B=people().filter(q=>near(q)&&!L.includes(q)&&!isKid(q)&&/friend/i.test(q.spec.relationship||'')&&/^(free|family|out|sunday|home)$/.test(rtnBlock(q))).slice(0,6);if(B.length&&Math.random()<.7)L.push(pick(B));}return L;}
/* on the way there something may come between (a prayer, a word with someone): afterwards he goes on */
function bchTrip(go){BCH.trip={go,n:0,t:T};go();}
const bchThere=()=>A.fn(()=>{BCH.trip=null;});
function bchTripTick(){const t=BCH.trip;if(!t)return;if(KS.mode!=='normal'||KS.riding||S.dead||KS.sleeping||T-t.t>260||t.n>4||!bchOpen(1)){BCH.trip=null;return;}KS.nextAuto=Math.max(KS.nextAuto,T+6);if(KS.cur||KS.queue.length||KS.convo||KS.walking||KS.gesture)return;t.n++;t.go();}
function bchJobTo(b){const f=bchXZ(BCH.j0+.3,BCH.jv),w=bchSpotOf(b,0);b.jx=w.x;b.jz=w.z;bchTrip(()=>{if(b.st!=='call'||!b.job){BCH.trip=null;return;}if(b.jHere){Q(A.wait(30));return;}const on=Math.abs(bchV(KS.pos.x,KS.pos.z)-BCH.jv)<BCH.jw&&bchU(KS.pos.x,KS.pos.z)>BCH.j0;Q(...toStand(),A.fn(()=>{if(ARMOR.on)armorOff();}),...(on?[]:bchLegs(f.x,f.z,.5)),A.walk(w.x,w.z,.18),A.fn(()=>{if(b.st!=='call'||!b.job)return;if(Math.hypot(KS.pos.x-w.x,KS.pos.z-w.z)<2){b.jHere=1;b.jx=KS.pos.x;b.jz=KS.pos.z;KS.yawT=Math.atan2(b.x-KS.pos.x,b.z-KS.pos.z);}}),A.wait(30));});KS.nextAuto=T+90;}
function bchJob(what,who,asked){if(!bchJobCan()||!bchOpen(asked)||(BCH.trip&&T-BCH.trip.t<25)||(T-BCH.jobT<25&&BCH.boats.some(b=>b.job)))return false;
 {const wb=BCH.boats.find(b=>b.job&&(b.st==='call'||b.st==='board'));       // a boat is waiting for him already: he goes on to that one, and the second stays free for others
  if(wb){if(what==='sail'){if(!BCH.trip&&wb.st==='call'&&!wb.jHere){BCH.jobT=T;clearQ();bchJobTo(wb);}return true;}wb.job=0;wb.jHere=0;bchRelabel(wb);}}
 BCH.trip=null;BCH.jobT=T;try{rtnGiveWay('beach');}catch(e){}if(KS.sleeping){KS.sleeping=false;}clearQ();
 if(what==='sail'){const L=(who&&who.length?who.filter(q=>bchFit(q,1)):bchMates()).slice(0,3),b=bchCall(L,true,asked);if(b){bchJobTo(b);return true;}}


 if(what==='swim'||(!asked&&!bchCold()&&S.needs.energy>55&&Math.random()<.3)){const v=Rn(-11,1),w=bchWater(v),q=(u,v)=>{const p=bchXZ(u,v);return A.walk(p.x,p.z,.6);},f=bchXZ(w-1.5,v);bchTrip(()=>{Q(...toStand(),A.fn(()=>{if(ARMOR.on)armorOff();}),...bchLegs(f.x,f.z,.5),bchThere(),q(w+7,v),q(w+10,v+(v>-5?-7:7)),A.wait(Rn(3,7)),q(w+6,v),q(w-2,v),A.fn(()=>{const n=S.needs;n.fun=Math.min(100,n.fun+18);n.comfort=Math.min(100,n.comfort+4);if(!BCH.jEv||T-BCH.jEv>600){BCH.jEv=T;addEvent('Job went for a swim in the sea.');}}),A.wait(3));});KS.nextAuto=T+60;return true;}
 const s=bchLogSeat(KS),spot=bchSpot({id:0,g:{position:KS.pos}},'look');if(!spot)return false;const f=bchXZ(spot.u,spot.v),sit=s&&Math.random()<.7,go=sit?bchXZ(s.u+.58,s.v):f;
 bchTrip(()=>{Q(...toStand(),...bchLegs(go.x,go.z,.4),bchThere(),...(sit?sitLog(s).filter(a=>a.t!=='base'||a.v!=='stand'):[A.fn(()=>{KS.yawT=BCH.a;}),A.g('lookaround')]),A.wait(Rn(22,40)),A.fn(()=>{const n=S.needs;n.fun=Math.min(100,n.fun+14);n.comfort=Math.min(100,n.comfort+10);if(!BCH.jEv||T-BCH.jEv>600){BCH.jEv=T;addEvent('Job sat by the sea for a while.');}}),...(sit?[A.base('stand')]:[]));});KS.nextAuto=T+60;return true;}
/* he thinks of it himself */
{const _rm=routineMods;routineMods=function(o){_rm.apply(this,arguments);try{if(!bchJobCan()||!bchOpen()||S.needs.energy<38||S.needs.hunger<35||(window.__NOAUTO&&!BCH.test))return;const b=rtnJobBlock(),k=(b==='free'||b==='family'?1.9:b==='work'?.45:.3)*(bchCold()?.35:1);o.push(['beach',T-BCH.jobT>800?k:.05]);if(T-BCH.jobT>1300)o.push(['sail',k*(S.needs.fun<70?1.3:.8)]);
   if(Math.hypot(KS.pos.x,KS.pos.z)>WR-3&&bchIn(KS.pos.x,KS.pos.z))for(const x of o)if(x[0]==='beach')x[1]=2.4;}catch(e){}};}
{const _da=doAct;doAct=function(n){if(n==='go_to_beach'||n==='go_sailing'||n==='swim_in_sea'){if(!bchJob(n==='go_sailing'?'sail':n==='swim_in_sea'?'swim':'beach',null,1))bchLog('no');return;}if(BCH.trip&&T-BCH.trip.t>15&&!/^(nod|wave|smile|laugh|shrug|think|look)/.test(n))BCH.trip=null;return _da.apply(this,arguments);};ACTS.push('go_to_beach','go_sailing','swim_in_sea');}
{const _ur=updRide;updRide=function(dt){const o=KS.riding;if(o&&o.__bt)return;return _ur.apply(this,arguments);};}
{const _dm=dismount;dismount=function(instant){const o=KS.riding;if(o&&o.__bt){const b=o.__bt;KS.riding=null;b.jOn=null;b.jo=null;b.job=0;KS.pos.set(b.x,0,b.z);K.root.position.y=0;K.swing.rotation.set(0,0,0);return;}return _dm.apply(this,arguments);};}
{const _ac=activity;activity=function(){const b=KS.riding&&KS.riding.__bt;if(!b){let s=_ac.apply(this,arguments);if(KS.swimming&&/pond/.test(s)&&Math.hypot(KS.pos.x,KS.pos.z)>WR)return 'swimming in the sea';if(BCH.ok&&KS.mode==='normal'&&Math.hypot(KS.pos.x,KS.pos.z)>WR-2&&bchIn(KS.pos.x,KS.pos.z)){s=s.replace('the bench','an old tree trunk');const j=Math.abs(bchV(KS.pos.x,KS.pos.z)-BCH.jv)<=BCH.jw&&bchU(KS.pos.x,KS.pos.z)>BCH.j0,w=j?' on the jetty':' on the beach';return / in the meadow| by the old oak/.test(s)?s.replace(/ in the meadow| by the old oak/,w):s==='walking around'?'walking'+w:s;}return s;}return 'out sailing'+(b.crew.length===1?' with '+bchNames(b.crew):'');};}
{const _ob=ownBrief;ownBrief=function(){let s=_ob.apply(this,arguments);try{if(BCH.ok){const O=BCH.boats.filter(b=>b.st==='sail'&&b.crew.length&&!b.jOn),me=KS.riding&&KS.riding.__bt;s=(s?s+'\n':'')+'THE SEA: past the edge of the village lies a beach with a jetty and two sailing boats. You and the others go there when you feel like it, to sit, swim, fish or sail (act: go_to_beach, go_sailing, swim_in_sea).'+(me?' Right now you are out on the water, at the tiller of one of the boats'+(me.crew.length?', with '+bchNames(me.crew)+' aboard':', alone')+'.':'')+(O.length?' Out sailing just now: '+O.map(b=>bchNames(b.crew)).join('; ')+'.':'');}}catch(e){}return s;};}

/* ---------- asked to: "go sailing", "take your wife out on the boat", "go to the beach" ---------- */
function bchAsk(t){t=' '+String(t||'').toLowerCase().replace(/[’`]/g,"'")+' ';if(/\b(don'?t|do not|never|stop|did you|have you|were you|was it|how was)\b/.test(t))return null;if(/\b(go|going|take|let'?s|come|try|time to|want you|should|could|can)\b[^.?!]{0,40}\bsail(ing)?\b|^\s*(please )?sail\b|\b(take|use|get (in|on|into)|hop (in|on)|go (on|in|out (on|in)))\b[^.?!]{0,24}\b(boat|sailboat)\b/.test(t))return 'sail';if(/\b(go|walk|run|head|come|take|let'?s|visit)\b[^.?!]{0,34}\b(beach|jetty|seaside)\b/.test(t))return /\bswim/.test(t)?'swim':'beach';if(/\bswim(ming)?\b[^.?!]{0,16}\b(sea|ocean)\b/.test(t))return 'swim';return null;}
function bchWho(t,not){t=String(t||'').toLowerCase();const L=[];for(const q of people()){const n=(q.spec.name||'').toLowerCase().split(' ')[0];if(q===not||n.length<3||isBaby(q))continue;if(new RegExp('(^|[^a-z])'+n.replace(/[^a-z\u00c0-\u024f-]/g,'.')+'([^a-z]|$)').test(t)&&!L.some(x=>(x.spec.name||'').toLowerCase().split(' ')[0]===n))L.push(q);}
 const w=rtnSpouse();if(w&&w!==not&&/\b(wife|husband|spouse)\b/.test(t)&&!L.includes(w))L.unshift(w);if(/\b(family|kids|children|son|daughter)\b/.test(t)){const F=not?rtnFam(not):people().filter(q=>q===w||/^(son|daughter|child)$/i.test(q.spec.relationship||''));for(const q of F)if(!isBaby(q)&&!L.includes(q))L.push(q);}return L.slice(0,3);}
{const _sm=sendMsg0;sendMsg0=function(text){try{const k=bchAsk(text);if(k&&!S.dead&&!DRM.on){const L=bchWho(text);setTimeout(()=>{try{if(T-BCH.jobT>12||!BCH.boats.some(b=>b.job))bchJob(k,L,1);}catch(e){softErr('beach asked',e);}},2600);}}catch(e){}return _sm.apply(this,arguments);};}
function bchTell(o,k,L){if(k==='swim')k='beach';if(!o.alive||o.held||o.air||o.__sea||!bchOpen(1)||!rtnFree(o)||isBaby(o))return false;if(k==='sail'){L=(L||[]).filter(q=>q!==o&&bchFit(q,1));if(!L.length)L=rtnFam(o).filter(q=>bchFit(q)&&Math.hypot(q.g.position.x-o.g.position.x,q.g.position.z-o.g.position.z)<60).slice(0,2);
  if(isKid(o)&&!L.some(q=>!isKid(q))){const g=rtnFam(o).find(q=>!isKid(q)&&!isBaby(q)&&!L.includes(q)&&bchFit(q,1)&&Math.hypot(q.g.position.x-o.g.position.x,q.g.position.z-o.g.position.z)<90);if(g)L=[g,...L].slice(0,3);}       // a child does not take a boat out alone: a grown-up of the family comes, or it is the beach
  if((!isKid(o)||L.some(q=>!isKid(q)))&&bchCall([o,...L],false,1))return true;}
 npcLeave(o);o.seated=false;rtnClear(o);o.__bn=0;o.forcePlan='beach';o.life.stage='idle';o.life.act=null;o.life.wait=T+.3;return true;}
{const _vh=villagerHear;villagerHear=async function(o,text){let k=null,L=null;try{k=bchAsk(text);if(k)L=bchWho(text,o);}catch(e){}const r=await _vh.apply(this,arguments);if(k)try{setTimeout(()=>{try{bchTell(o,k,L);}catch(e){softErr('beach told',e);}},1200);}catch(e){}return r;};}

/* nobody goes after someone who is out in a boat or swimming in the sea, to talk, to court or to carry: it waits until they are back on land. (The pond and the lake are near enough to walk to, but courting waits there too.) */
{const f=useObject;useObject=function(o,how){if(o&&o.person&&o.__sea&&!o.__sea.folk&&how!=='romance')return false;return f.apply(this,arguments);};}
{const f=court;court=function(o){return o&&(o.__sea||o.__wet)?false:f.apply(this,arguments);};}
{const f=romMoment;romMoment=function(o){return o&&(o.__sea||o.__wet)?false:f.apply(this,arguments);};}
{const f=propose;propose=function(o){return o&&(o.__sea||o.__wet)?false:f.apply(this,arguments);};}
{const f=nightTogether;nightTogether=function(o){return o&&(o.__sea||o.__wet)?Promise.resolve(false):f.apply(this,arguments);};}
/* whoever dies out on the water is buried on land, at the edge of the village on the beach side */
{const _gb=graveBuild;graveBuild=function(gv){try{if(gv&&gv.x!=null&&BCH.ok&&Math.hypot(gv.x,gv.z)>WR&&!bchIn(gv.x,gv.z,0)&&heightAt(gv.x,gv.z)<COAST.y-.3){let h=0;for(const c of String(gv.name||''))h=(h*31+c.charCodeAt(0))>>>0;
   for(let i=0;i<10;i++){const a=BCH.a+((h+i)%2?1:-1)*(.1+.045*((h+i*3)%9)),r=WR-3.5-((h+i)%3)*1.7,x=Math.sin(a)*r,z=Math.cos(a)*r;if(i===9||!plcSolid(x,z,.7)){gv.x=+x.toFixed(2);gv.z=+z.toFixed(2);break;}}}}catch(e){}return _gb.apply(this,arguments);};}
/* ---------- looking for someone who is out sailing: the view stays with the boat until the player slides away ---------- */
{const _fj=findJob;findJob=function(){const r=_fj.apply(this,arguments);const b=KS.riding&&KS.riding.__bt;BCH.fol=b?{b,t:RT,x:b.x,z:b.z}:null;return r;};
 const _sp=showPerson;showPerson=function(o){const r=_sp.apply(this,arguments);const b=o&&o.__sea&&o.__sea.b;BCH.fol=b?{b,t:RT,x:b.x,z:b.z}:null;return r;};}
function bchFollow(dt){const f=BCH.fol,b=f&&f.b;if(!f)return;const t=controls.target,near=Math.hypot(t.x-f.x,t.z-f.z);if(b.st==='moored'||b.st==='call'||KS.mode==='held'||NH.o||(RT-f.t>3.5&&near>15)){BCH.fol=null;return;}if(RT-f.t<3.5){if(CAM17.go)CAM17.go.set(b.x,COAST.y+1.2,b.z);else{const k=Math.min(1,dt*3);t.x+=(b.x-t.x)*k;t.z+=(b.z-t.z)*k;}}else{t.x+=b.x-f.x;t.z+=b.z-f.z;}if(!CAM17.go)t.y+=(COAST.y+1.2-t.y)*Math.min(1,dt*3);f.x=b.x;f.z=b.z;}
/* ---------- each frame, and now and then ---------- */
function bchSailors(){if(window.__NOAUTO&&!BCH.test)return;if(BCH.boats.some(b=>b.st!=='moored'&&!b.job)||!bchOpen()||routine().hr>19)return;const P=people(),fit=q=>bchFit(q)&&T-(q.__sailed||-1e9)>900&&npcNeeds(q).rest>25,at=P.filter(q=>bchAt(q)&&fit(q)&&(q.life.act==='beach'||q.life.act==='fam')&&q.life.stage==='do');let s=null,L=[];const grown=at.filter(q=>!isKid(q));
 if(grown.length)s=pick(grown);else if(Math.random()<.4){const C=P.filter(q=>!isKid(q)&&!isElder(q)&&fit(q)&&/^(free|family|out|sunday)$/.test(rtnBlock(q))&&(q.life.stage==='idle'||BCH_LEIS.test(q.life.act||''))&&rtnH(q,'sea')>.35);s=C.length?pick(C):null;}
 if(!s)return;const p=s.g.position,near=(q,d)=>Math.hypot(q.g.position.x-p.x,q.g.position.z-p.z)<d;for(const q of rtnFam(s))if(L.length<3&&!isBaby(q)&&fit(q)&&near(q,45))L.push(q);if(L.length<3)for(const q of at.filter(q=>q!==s&&!L.includes(q)&&!isKid(q)&&bondOf(s,q)>18).sort((a,b)=>bondOf(s,b)-bondOf(s,a)))if(L.length<2)L.push(q);if(!L.length&&Math.random()<.6)return;bchCall([s,...L],false,false);}
{const _uo=updObjects;updObjects=function(dt){const r=_uo.apply(this,arguments);if(BCH.ok)try{for(const o of seaFolkList())seaFolkStep(o,Math.min(dt,.1));for(const o of BCH.sw)bchSwim(o,Math.min(dt,.1));for(const b of BCH.boats)bchBoat(b,Math.min(dt,.12));BCH.hm.instanceMatrix.needsUpdate=true;BCH.sm.instanceMatrix.needsUpdate=true;bchFollow(dt);}catch(e){if(!BCH.bad||RT>BCH.bad){BCH.bad=RT+30;softErr('boats',e);}}return r;};}
function bchTick(){const P=people();let n=0;for(const o of P){const l=o.life;if(!l)continue;if(l.act==='beach'||l.act==='sail'||l.fs&&/beach/.test(l.fs.lab||''))n++;if(l.act!=='beach'||l.stage!=='do')continue;const p=o.g.position;
  if(l.bk==='paddle'&&T>(l.tk||0)){l.tk=T+Rn(.7,2);if(camera.position.distanceTo(p)<34){for(let i=0;i<4;i++)emit('drop',new THREE.Vector3(p.x+Rn(-.3,.3),COAST.y+.08,p.z+Rn(-.3,.3)),new THREE.Vector3(Rn(-.7,.7),Rn(.9,1.9),Rn(-.7,.7)),Rn(.35,.6),.05,'#dff2ff',0,.97);if(Math.random()<.25)sfxAt('splash',.12,p);}}
  if(l.bk==='castle'&&l.cas){l.cas.k=Math.min(1,l.cas.k+.5/55);l.cas.t=T;if(Math.random()<.1)o.lifeAnim=pick(['crouch','pick']);}}
 BCH.sw=BCH.sw.filter(o=>o.__sea&&o.__sea.sw);BCH.n=n;BCH.cap=/^(free|family|sunday)$/.test(rtnJobBlock())?18:13;
 BCH.cas=BCH.cas.filter(c=>T-c.t<900);const cm=BCH.cm,Q=LND_Q;let i=0;for(const c of BCH.cas){if(i>=6)break;Q.e.set(0,c.yaw,0);Q.q.setFromEuler(Q.e);const k=.35+.65*c.k,f=clamp((900-(T-c.t))/60,0,1);Q.p.set(c.x,gY(c.x,c.z)-.03-(1-f)*.4,c.z);Q.s.set(k,Math.max(.05,c.k)*k*1.1,k);Q.m.compose(Q.p,Q.q,Q.s);cm.setMatrixAt(i++,Q.m);}cm.count=i;cm.visible=i>0;if(i)cm.instanceMatrix.needsUpdate=true;
 bchTripTick();const g=smooth(.25,.7,W.night||0);BCH.glow.visible=g>.02;BCH.glow.material.opacity=g*.85;
 // Job floats out there with nowhere to go: he swims back to the sand
 if(KS.mode==='normal'&&!KS.riding&&!KS.onMtn&&Math.hypot(KS.pos.x,KS.pos.z)>WR+1&&!bchIn(KS.pos.x,KS.pos.z)&&gY(KS.pos.x,KS.pos.z)<COAST.y-.6&&!KS.walking&&!KS.queue.length&&!KS.convo){if(bchSea(KS.pos.x,KS.pos.z))bchToShore();else bchFix(KS.pos);}
 if(T>BCH.next){BCH.next=T+Rn(70,190);bchSailors();}}
{const _uw=updWorld;updWorld=function(dt){_uw(dt);if(!running)return;BCH.fl=1;if(!BCH.ok||RT<BCH.t)return;BCH.t=RT+.5;try{bchTick();}catch(e){softErr('beach',e);}};}
/* ---- THE SEA IS WATER TOO. What swims or floats and belongs to the sea lives in the bay off the beach, not in the pond.
   Where a thing belongs is decided once, when it is made: the player's own words first ("in the pond", "out at sea"),
   then the spot that was tapped, then what it is. It is kept in its spec as wat:'sea'|'pond'. Set down by hand at the
   beach or at the pond, a thing changes its water. Nobody walks into the sea after such a thing: Job goes out on the
   jetty and it comes to him; an owner looks at theirs from the shore. ---- */
const SEAW={re:/\b(ocean|sea|seas|beach|bay|harbou?r|coast|shore|surf|reef|salt ?water|open water)\b/i,pre:/\b(pond|lake|pool|fresh ?water)\b/i,
 pk:/\b(ducks?|ducklings?|swans?|goose|geese|goslings?|frogs?|toads?|koi|goldfish|carp|minnows?|tadpoles?|newts?|lily ?pads?|water ?lil(y|ies)|toy boats?|paper boats?|rubber duck(s|y|ie)?)\b/i};
function seaWants(spec,by,tap){try{if(!BCH.ok)return 'pond';if(spec.wat==='sea'||spec.wat==='pond')return spec.wat;if(spec.flk)return 'pond';
  if(tap){if(bchSea(tap.x,tap.z)||bchIn(tap.x,tap.z))return 'sea';if(Math.hypot(tap.x-POND.pos.x,tap.z-POND.pos.z)<(POND.rEff||POND.r)+2.5)return 'pond';}
  const said=String(spec.desc||''),sp=SEAW.pre.test(said),ss=SEAW.re.test(said);if(sp&&!ss)return 'pond';if(ss&&!sp)return 'sea';
  if(by==='job')return 'pond';   // what Job knocks together himself he launches on the pond, as ever
  if(spec.water==='pond'||spec.water==='sea')return spec.water;
  return SEAW.pk.test(said+' '+String(spec.name||''))||spec.model==='duck'?'pond':'sea';}catch(e){return 'pond';}}
function seaIs(o){return !!(o&&o.move==='swim'&&o.spec.wat==='sea'&&BCH.ok);}
function seaBoat(o){const s=o.spec;return boatName(s.name)||s.use==='vehicle'||(!o.creature&&s.category!=='creature');}
function seaRad(o){return clamp(o.radius||.5,.4,7);}
function seaDraft(o){return seaBoat(o)?.9:clamp(.4+((o.size&&o.size.y)||.5)*.55,.9,2.6);}
function seaOk(x,z,o){if(!bchSea(x,z))return false;const u=bchU(x,z),v=bchV(x,z),r=seaRad(o);if(Math.abs(v)>51-r||u>BCH.j1+61-r)return false;
 if(u<BCH.j1+1+r&&Math.abs(v-BCH.jv)<BCH.jw+3.2+r)return false;   // not under the jetty, not among the moored boats
 return COAST.y-heightRaw(x,z)>=seaDraft(o);}
function seaSpot(o,near,rng){for(let i=0;i<70;i++){let x,z;if(near){const a=Math.random()*TAU,d=Rn(2,rng||22);x=near.x+Math.sin(a)*d;z=near.z+Math.cos(a)*d;}else{const q=bchXZ(Rn(WR+2,BCH.j1+58),Rn(-48,48));x=q.x;z=q.z;}if(seaOk(x,z,o))return {x,z};}
 if(near)return seaSpot(o);for(let k=6;k<52;k+=2){const q=bchXZ(BCH.j1+k,BCH.jv-9);if(seaOk(q.x,q.z,o))return q;}return bchXZ(BCH.j1+14,BCH.jv-9);}
function seaSink(o){const h=(o.size&&o.size.y)||.5;if(o.person)return 1.08*((o.model&&o.model.scale.y)||1);if(o.spec.model&&LIB[o.spec.model])return .12;return seaBoat(o)?Math.min(.3,h*.1):clamp(h*.45,.1,2.2);}   // a hull rides high, a beast shows its back
function seaY(o){if(o.__sink==null)o.__sink=seaSink(o);return COAST.y-o.__sink+Math.sin(T*1.3+o.id)*.05;}
function seaPut(o){const p=o.g.position;if(!seaOk(p.x,p.z,o)){const s=seaSpot(o,bchXZ(bchWater(0)+13,Rn(-11,11)),13);p.x=s.x;p.z=s.z;}o._sx=p.x;o._sz=p.z;o.__sink=null;p.y=seaY(o);}
/* every frame: it stays in water deep enough for it. One step too far and it is back where it was; set down on land, it is back in the bay */
function seaKeep(o,p){if(o._sx==null||!seaOk(p.x,p.z,o)){let s=null;if(o._sx!=null&&seaOk(o._sx,o._sz,o))s={x:o._sx,z:o._sz};
  else{const d=o.__drop;o.__drop=null;s=seaSpot(o,d||(o._sx!=null?{x:o._sx,z:o._sz}:null),30);}
  if(Math.hypot(s.x-p.x,s.z-p.z)>8)try{poof(new THREE.Vector3(p.x,p.y+.3,p.z),8,'#cfeaff');}catch(e){}
  p.x=s.x;p.z=s.z;if(!o.__call)o.target=null;}
 o._sx=p.x;o._sz=p.z;p.y=seaY(o);}
function seaCallSpot(o){const r=seaRad(o);for(let k=0;k<18;k++){const q=bchXZ(BCH.j1+1.3+r+k,BCH.jv);if(seaOk(q.x,q.z,o))return q;}return null;}
function seaWander(o,p){const c=o.__call;if(c){if(T<c.t){o.run=true;return new THREE.Vector3(c.x,0,c.z);}o.__call=null;}
 if(seaBoat(o))return null;   // a boat lies where it was left
 if(o.seaWild&&Math.random()<.6){const b=BCH.boats.find(b=>b.st!=='moored'&&b.crew&&b.crew.length);if(b){const s=seaSpot(o,{x:b.x,z:b.z},9);return new THREE.Vector3(s.x,0,s.z);}}   // the dangerous ones shadow whoever is out sailing (and leave it at that)
 const s=seaSpot(o,p,26);return new THREE.Vector3(s.x,0,s.z);}
/* Job wants it: he walks out to the end of the jetty, and it comes alongside */
function seaCall(o){const s=seaCallSpot(o);if(!s)return null;const j=bchXZ(BCH.j1-.8,BCH.jv),f=bchXZ(BCH.j0+.3,BCH.jv),d=Math.hypot(j.x-KS.pos.x,j.z-KS.pos.z);
 o.__call={x:s.x,z:s.z,t:T+90+d/1.1};o.t=0;
 const on=Math.abs(bchV(KS.pos.x,KS.pos.z)-BCH.jv)<BCH.jw&&bchU(KS.pos.x,KS.pos.z)>BCH.j0;if(!on)Q(...toStand(),...bchLegs(f.x,f.z,.5));
 const wait=clamp(Math.hypot(s.x-o.g.position.x,s.z-o.g.position.z)/Math.max(.6,(o.speed||1.2)*1.8)+1.5-d/1.4,0,28);   // it has further to come than he has: he watches it come in
 if(wait>.5)Q(...(on?toStand():[]),A.fn(()=>{try{facePoint(o.g.position);}catch(e){}}),A.wait(wait));
 KS.nextAuto=Math.max(KS.nextAuto||0,T+25+wait+d/1.2);return j;}
{const _ap=approach;approach=function(o,dist){try{if(seaIs(o)&&KS.mode==='normal'&&!KS.riding){const j=seaCall(o);if(j)return [j.x,j.z];}}catch(e){softErr('sea',e);}return _ap(o,dist);};}
{const _mt=mount;mount=function(o){try{if(seaIs(o)){const s=o.__call||seaCallSpot(o),p=o.g.position;if(s&&Math.hypot(p.x-s.x,p.z-s.z)>3.5){p.x=s.x;p.z=s.z;o._sx=s.x;o._sz=s.z;}o.__call=null;o.__home=null;o.flyPhase=Math.PI;}}catch(e){}return _mt.apply(this,arguments);};}
{const _dm=dismount;dismount=function(instant){const o=KS.riding,r=_dm.apply(this,arguments);try{if(o&&seaIs(o)){const j=bchXZ(BCH.j1-.8,BCH.jv);KS.pos.set(j.x,0,j.z);o.__home=null;o.target=null;o.t=Rn(3,6);}}catch(e){}return r;};}
/* a ride at sea: a long loop out in the bay, then back to the jetty, where he steps off */
function seaRide(o,p,dt){const sp=clamp((o.speed||1.2)*1.7,2,4.5);let tx,tz;
 if(o.rideT<6||o.__home){if(!o.__home){const s=seaCallSpot(o)||{x:p.x,z:p.z};o.__home={x:s.x,z:s.z,t:T+50};}tx=o.__home.x;tz=o.__home.z;
  if(Math.hypot(tx-p.x,tz-p.z)<.8||T>o.__home.t){o.rideT=0;o.__home=null;}else o.rideT=Math.max(o.rideT,.3);}
 else{o.flyPhase=(o.flyPhase||0)+dt*sp/15;const q=bchXZ(BCH.j1+17+Math.cos(o.flyPhase)*10,BCH.jv-4+Math.sin(o.flyPhase)*19);tx=q.x;tz=q.z;}
 const dx=tx-p.x,dz=tz-p.z,d=Math.hypot(dx,dz);if(d>1e-3){const st=Math.min(d,sp*1.25*dt),nx=p.x+dx/d*st,nz=p.z+dz/d*st;if(seaOk(nx,nz,o)||!seaOk(p.x,p.z,o)){p.x=nx;p.z=nz;}o.g.rotation.y+=wrapA(Math.atan2(dx,dz)-o.g.rotation.y)*Math.min(1,dt*3);}
 o._sx=p.x;o._sz=p.z;p.y=seaY(o);o.moving=true;try{playObj(o,'walk');}catch(e){}}
/* an owner looks after theirs from the water's edge */
{const _oa=ownApproach;ownApproach=function(o,q,gap){try{if(seaIs(o)&&!ownJobHolds(o)){const p=o.g.position;return bchShore(p.x,p.z);}}catch(e){}return _oa(o,q,gap);};}
/* set down by the hand at the beach it lives in the sea from then on, at the pond in the pond; anywhere else it goes back where it lives */
{const _ro=releaseObjHold0;releaseObjHold0=function(){const o=OH.o,t=o?{x:OH.tgt.x,z:OH.tgt.z}:null,r=_ro.apply(this,arguments);
  try{if(o&&o.alive&&o.move==='swim'&&BCH.ok&&!o.spec.flk){const was=o.spec.wat;
    if(Math.hypot(t.x-POND.pos.x,t.z-POND.pos.z)<(POND.rEff||POND.r)+4){o.spec.wat='pond';if(o.seaWild){o.seaWild=false;o.hostile=true;}}
    else if(bchU(t.x,t.z)>WR-16&&Math.abs(bchV(t.x,t.z))<BCH.hw+12){o.spec.wat='sea';o._sx=null;o.__drop=t;o.__sink=null;if(o.hostile){o.hostile=false;o.seaWild=true;}}
    if(o.spec.wat!==was)saveWorldSoon();}}catch(e){softErr('sea',e);}return r;};}
/* the player made it and it is not where they are looking: one line says where it went */
/* ---------- people of the sea: someone made to live in the water has a life there, not a villager's day acted out on the waves ---------- */
function seaFolk(o){return !!(o&&o.person&&o.move==='swim'&&o.spec.wat==='sea'&&BCH.ok);}
function seaFolkList(){if(RT>=(BCH.ft||0)){BCH.ft=RT+2;BCH.folk=OBJ.list.filter(o=>o.alive&&seaFolk(o));}return BCH.folk||[];}
function seaFolkStep(o,dt){const p=o.g.position,l=o.life;let e=o.__sea;
 if(!o.alive||o.dying>0||o.held||o.air||o.carried||KS.riding===o){if(e&&e.folk){o.__sea=null;o.g.rotation.x=0;o.g.rotation.order='XYZ';}return;}
 if(!e||!e.folk){if(e&&e.b)return;e=o.__sea={folk:1,t:T,w:T+Rn(1,5),tx:null,tz:null,k:0,pw:0};if(o.spec.amb)void(o.spec.amb=undefined);o.seated=false;o.downT=0;o.upT=0;if(o._sx==null||!seaOk(p.x,p.z,o))seaKeep(o,p);}
 const sc=(o.model&&o.model.scale.y)||1,h=routine().hr,abed=h>=22.5||h<6,c=o.__call;let tx=null,tz=null,fast=false;
 if(c){if(T<c.t){tx=c.x;tz=c.z;fast=true;e.tx=null;}else o.__call=null;}
 if(!fast&&!o.talking&&!abed){if(e.tx==null&&T>e.w){const s=seaSpot(o,p,26);e.tx=s.x;e.tz=s.z;}tx=e.tx;tz=e.tz;}
 let mv=false;
 if(tx!=null){const dx=tx-p.x,dz=tz-p.z,d=Math.hypot(dx,dz);
  if(d<(fast?.7:.9)){if(!fast){e.tx=null;e.w=T+Rn(5,16);}}
  else{e.k=Math.min(1,e.k+dt*.8);const st=Math.min(d,(fast?2.6:1.25)*e.k*dt),nx=p.x+dx/d*st,nz=p.z+dz/d*st;
   if(seaOk(nx,nz,o)){p.x=nx;p.z=nz;mv=true;}else if(!fast){e.tx=null;e.w=T+Rn(1,3);}
   if(!o.talking)o.g.rotation.y+=wrapA(Math.atan2(dx,dz)-o.g.rotation.y)*Math.min(1,dt*3);}}
 if(!mv)e.k=Math.max(0,e.k-dt*1.2);
 const sw=!o._crw&&va(o,'swim'),fl=va(o,'float');let a=null;
 if(sw&&!o.talking){a=e.k>.25?sw:(fl||sw);o.g.rotation.order='YXZ';o.g.rotation.x=.1*e.k;p.y=COAST.y-.05*sc+Math.sin(T*2.3+o.id)*.03;}
 else{o.g.rotation.x=0;p.y=COAST.y-1.08*sc+Math.sin(T*1.6+o.id)*.04;}     // no stroke to show (a far-off figure, or speaking): up to the chest in it
 o._sx=p.x;o._sz=p.z;o.target=null;o.moving=mv;o.seated=false;o._yawT=null;o.curSpeed=mv?1.25:0;
 if(l){l.stage='do';l.act=null;l.until=T+5;l.label=abed?'asleep on the water':mv?'swimming in the bay':'floating in the bay';}
 if(a){if(o.lifeAnim!==a)o.lifeAnim=a;if(o.amap&&o.curA!==o.amap[a])playObj(o,a);}else if(!o.talking&&o.lifeAnim)o.lifeAnim=null;
 e.pw-=dt;if(e.pw<0){e.pw=.5;if(mv&&sw&&camera.position.distanceTo(p)<40)emit('puff',new THREE.Vector3(p.x,COAST.y+.08,p.z),new THREE.Vector3(0,.05,0),1.1,.2,'#f4fbff',.4,.96);}}
function seaTell(o){if(!seaIs(o))return;const p=o.g.position,v=p.clone().project(camera);if(Math.abs(v.x)<.95&&Math.abs(v.y)<.95&&v.z<1&&camera.position.distanceTo(p)<150)return;toast('🌊 It is out in the sea, off the beach.');}
setTimeout(()=>{try{Object.assign(window.__JOB,{BCH,bchCall:(...a)=>bchCall(...a),bchJob:(...a)=>bchJob(...a),bchAsk,bchWho,seaIs,seaOk:(...a)=>seaOk(...a),seaWants:(...a)=>seaWants(...a)});}catch(e){}},0);
