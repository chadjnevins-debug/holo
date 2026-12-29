/* ================= babies look like babies =================
   A baby is not a small grown person: a big round head, a short round body, short arms and legs, a sleepsuit; the very new ones are wrapped
   up and wear a little hat. One shape for all of them (made once), coloured for each child. It hangs on the same bones as everybody, so whoever
   carries, lifts or lays a baby down does it as before; only the way a baby moves is its own. If anything here fails, they are drawn the old way. */
const BB={on:true,geo:{},clips:null,rest:null,set:new Set(),t:0,err:0,K:.38};
const BB_BONES=['pelvis','spine_01','spine_02','spine_03','neck_01','Head','upperarm_l','upperarm_r','lowerarm_l','lowerarm_r','hand_l','hand_r','thigh_l','thigh_r','calf_l','calf_r','foot_l','foot_r'];
const BB_LEG=.6,BB_LEG2=.74,BB_ARM=.62;           // how much shorter a baby's legs and arms are (and the legs of one that walks)
const BB_CLOTH=['#9cc9f0','#f4b6cd','#f9de8c','#b2e0bb','#cfbcee','#f9c79c','#aedde0','#f1ede2'];
const BB_AMAP={idle:'bb_sit',walk:'bb_sit',run:'bb_sit',attack:'bb_sit',death:'bb_lie',hit:'bb_sit',talk:'bb_sit',dance:'bb_sit',sit:'bb_sit',sitTalk:'bb_sit',work:'bb_sit',chop:'bb_sit',crouch:'bb_sit',pick:'bb_sit',interact:'bb_sit',lie:'bb_lie',flail:'bb_dangle',eat:'bb_sit',nod:'bb_sit',no:'bb_sit',getup:'bb_sit',cradle:'bb_cradle',back:'bb_back',stand:'bb_stand',toddle:'bb_toddle'};
const bbIs=s=>!!s&&(s.age_stage==='baby'||s.role==='baby');
const BB_UP=4.5;                                  // days old when a baby gets up on its feet
const bbKind=s=>{const d=s.born?(NOW()-s.born)/864e5:3;return d<2?'new':d<BB_UP?'inf':'tod';};       // the first two days: wrapped up; then it sits; the last two and a half it is learning to walk
/* where every bone is when the body stands at rest */
function bbRest(){if(BB.rest)return BB.rest;let sm=null,any=null;ASSETS.female.scene.traverse(m=>{if(!m.isSkinnedMesh)return;any=any||m;if(!sm&&/Superhero/.test(m.material&&m.material.name||''))sm=m;});sm=sm||any;if(!sm)throw new Error('no body');
 const sk=sm.skeleton,R={},ix={},S=new THREE.Vector3();sk.bones.forEach((b,i)=>{const p=new THREE.Vector3(),q=new THREE.Quaternion();new THREE.Matrix4().copy(sk.boneInverses[i]).invert().decompose(p,q,S);R[b.name]={p,q,par:b.parent&&b.parent.isBone?b.parent.name:null};ix[b.name]=i;});
 for(const n of BB_BONES)if(!R[n])throw new Error('no bone '+n);return BB.rest={R,ix,n:sk.bones.length};}
/* ---------- the shape: round lumps, each hung on one or two bones ---------- */
function bbShape(kind){if(BB.geo[kind])return BB.geo[kind];const ix=bbRest().ix,P=[],Z=[],SI=[],SW=[],I=[];
 const SKIN=0,CLOTH=1,TRIM=2,HAIR=3,EYE=4,LASH=5,GLINT=6,MOUTH=7,BLUSH=8,POM=9;
 // one closed lump, its faces turned outward whichever way they were listed
 const add=(pts,tris,zone,w)=>{const b=P.length/3;let cx=0,cy=0,cz=0;for(const p of pts){cx+=p[0];cy+=p[1];cz+=p[2];}cx/=pts.length;cy/=pts.length;cz/=pts.length;let vol=0;
  for(let i=0;i<tris.length;i+=3){const a=pts[tris[i]],c=pts[tris[i+1]],d=pts[tris[i+2]],ax=a[0]-cx,ay=a[1]-cy,az=a[2]-cz,bx=c[0]-cx,by=c[1]-cy,bz=c[2]-cz,dx=d[0]-cx,dy=d[1]-cy,dz=d[2]-cz;vol+=ax*(by*dz-bz*dy)-ay*(bx*dz-bz*dx)+az*(bx*dy-by*dx);}
  pts.forEach((p,i)=>{P.push(p[0],p[1],p[2]);Z.push(typeof zone==='function'?zone(i,p):zone);const a=w(p);SI.push(ix[a[0]],a.length>2?ix[a[2]]:0,0,0);SW.push(a[1],a.length>2?a[3]:0,0,0);});
  for(let i=0;i<tris.length;i+=3){if(vol>=0)I.push(b+tris[i],b+tris[i+1],b+tris[i+2]);else I.push(b+tris[i],b+tris[i+2],b+tris[i+1]);}};
 // rings of n points between two end points
 const lathe=(e0,rings,e1,n,zone,w)=>{const pts=[e0],tr=[],m=rings.length;for(const r of rings)for(let i=0;i<n;i++){const a=i/n*Math.PI*2,c=Math.cos(a),s=Math.sin(a);pts.push([r.c[0]+r.u[0]*c+r.v[0]*s,r.c[1]+r.u[1]*c+r.v[1]*s,r.c[2]+r.u[2]*c+r.v[2]*s]);}
  pts.push(e1);const last=pts.length-1;for(let i=0;i<n;i++){const j=(i+1)%n;tr.push(0,1+i,1+j,last,1+(m-1)*n+j,1+(m-1)*n+i);for(let k=0;k<m-1;k++){const a=1+k*n+i,b=1+k*n+j;tr.push(a,a+n,b,b,a+n,b+n);}}
  add(pts,tr,typeof zone==='function'?(i,p)=>zone(i<1?0:i>=last?m-1:Math.floor((i-1)/n),p):zone,w);};
 const V=new THREE.Vector3(),rv=(q,x,y,z)=>{V.set(x,y,z);if(q)V.applyQuaternion(q);return [V.x,V.y,V.z];},pl=(c,d)=>[c[0]+d[0],c[1]+d[1],c[2]+d[2]];
 // a ball, squashed as wanted (r = half width, half height, half depth), turned by q
 const ball=(c,r,q,n,m,zone,w)=>{const rings=[];for(let k=0;k<m;k++){const f=(-90+(k+1)*180/(m+1))*Math.PI/180,cf=Math.cos(f),sf=Math.sin(f);rings.push({c:pl(c,rv(q,0,r[1]*sf,0)),u:rv(q,r[0]*cf,0,0),v:rv(q,0,0,r[2]*cf)});}lathe(pl(c,rv(q,0,-r[1],0)),rings,pl(c,rv(q,0,r[1],0)),n,zone,w);};
 const lin=(a,b,t)=>t<=0?[a,1]:t>=1?[b,1]:[a,1-t,b,t];
 const wH=()=>['Head',1],HC=[0,1.7,.005],HR=.2,D=Math.PI/180,E=new THREE.Euler();
 // something small sitting on the face, a degrees round from the front and b degrees up
 const face=(a,b,r,zone,sink,n,m,off)=>{const q=new THREE.Quaternion().setFromEuler(E.set(-b*D,a*D,0,'YXZ')),c=pl(HC,rv(q,off?off[0]:0,off?off[1]:0,HR-sink+(off?off[2]:0)));ball(c,r,q,n,m,zone,wH);};
 // the head; its top is hair (thin, as a baby's is) or, on the very new, a little hat with a rolled edge
 const top=kind==='new'?[.035,.1]:kind==='tod'?[.03,.15]:[.06,.16];ball(HC,[.208,.2,.2],null,16,11,(k,p)=>p[1]-HC[1]>top[0]+top[1]*(p[2]-HC[2])/HR?HAIR:SKIN,wH);
 for(const s of [-1,1]){ball([s*.202,1.69,-.012],[.028,.046,.034],null,6,3,SKIN,wH);
  face(s*21,-7,[.034,.043,.014],k=>k<2?LASH:EYE,.006,10,5);face(s*21,-7,[.01,.011,.006],GLINT,.006,6,2,[.011,.016,.012]);
  face(s*40,-25,[.046,.034,.012],BLUSH,.007,8,3);}
 face(0,-33,[.024,.013,.01],MOUTH,.004,8,3);face(0,-17,[.017,.015,.02],SKIN,.004,6,3);
 if(kind==='new'){ball([0,1.728,-.009],[.214,.026,.214],new THREE.Quaternion().setFromEuler(E.set(-26.57*D,0,0)),14,3,POM,wH);ball([0,1.93,-.03],[.046,.046,.046],null,6,4,POM,wH);}
 else ball([0,1.915,.0],[.03,.05,.03],new THREE.Quaternion().setFromEuler(E.set(25*D,0,12*D)),6,3,HAIR,wH);
 const wT=p=>{const y=p[1];return y<1?lin('pelvis','spine_01',(y-.9)/.12):y<1.13?lin('spine_01','spine_02',(y-1.04)/.1):lin('spine_02','spine_03',(y-1.16)/.12);};
 const body=(prof,zone)=>{const rings=prof.map(a=>({c:[0,a[0],a[3]||0],u:[a[1],0,0],v:[0,0,a[2]]})),a=prof[0],b=prof[prof.length-1];lathe([0,a[0]-.035,a[3]||0],rings,[0,b[0]+.02,b[3]||0],12,zone,wT);};
 if(kind==='new'){   // wrapped up: one bundle, narrower at the feet
  body([[.66,.075,.075,-.01],[.72,.135,.13,-.01],[.84,.175,.165,0],[.98,.2,.19,.005],[1.12,.215,.205,.012],[1.28,.205,.195,.008],[1.4,.175,.165,0],[1.47,.13,.125,-.005]],CLOTH);
  ball([0,1.455,.035],[.165,.05,.16],new THREE.Quaternion().setFromEuler(E.set(18*D,0,0)),10,3,TRIM,()=>['spine_03',1]);}
 else{
  body([[.83,.14,.14,-.03],[.92,.2,.19,-.02],[1.05,.215,.205,.005],[1.19,.21,.2,.012],[1.32,.19,.18,.005],[1.42,.16,.15,-.005],[1.485,.115,.11,-.01]],CLOTH);
  ball([0,1.49,-.008],[.128,.034,.124],null,10,3,TRIM,()=>['spine_03',1]);
  for(const s of [-1,1]){const t=s>0?'_l':'_r',wA=p=>lin('upperarm'+t,'lowerarm'+t,(Math.abs(p[0])-.34)/.1),ay=1.418,az=-.055,
    arm=[[.1,.1],[.2,.122],[.3,.118],[.392,.108],[.5,.108],[.6,.1]].map(a=>({c:[s*a[0],ay,az],u:[0,a[1],0],v:[0,0,a[1]]}));
   lathe([s*.07,ay,az],arm,[s*.63,ay,az],8,CLOTH,wA);ball([s*.615,ay,az],[.028,.112,.112],null,8,3,TRIM,()=>['lowerarm'+t,1]);ball([s*.705,ay,az],[.105,.092,.098],null,8,4,SKIN,()=>['hand'+t,1]);
   const wL=p=>lin('thigh'+t,'calf'+t,(.585-p[1])/.1),lx=s*.111,leg=[[.98,.15,-.05],[.86,.172,-.05],[.7,.162,-.045],[.535,.145,-.035],[.36,.135,-.04],[.18,.122,-.055],[.1,.115,-.065]].map(a=>({c:[lx,a[0],a[2]],u:[a[1],0,0],v:[0,0,a[1]]}));
   lathe([lx,1.02,-.05],leg,[lx,.07,-.065],8,CLOTH,wL);ball([lx,.055,.0],[.112,.085,.17],null,8,4,CLOTH,()=>['foot'+t,1]);}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(SI,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(SW,4));g.setAttribute('aZ',new THREE.Float32BufferAttribute(Z,1));
 g.setIndex(I);g.computeVertexNormals();g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.9,0),2.1);g.boundingBox=new THREE.Box3(new THREE.Vector3(-2,-1.2,-2),new THREE.Vector3(2,3,2));g.userData.bigBS=true;g.userData.keep=true;
 return BB.geo[kind]=g;}
/* ---------- the colours, per child ---------- */
function bbCols(spec,kind){const h=hashStr((spec.name||'baby')+'|bb'),skin=LC(spec.skin_tone||'#f0c3a0'),l=skin.r*.3+skin.g*.59+skin.b*.11;if(l<.1)skin.multiplyScalar(Math.pow(.1/Math.max(.02,l),.5));
 const pas=LC(BB_CLOTH[h%BB_CLOTH.length]),cream=LC('#f6efe2'),hair=LC(spec.hair_color||'#5a3a22').lerp(skin,.2),eye=LC('#1d1410').lerp(LC(spec.eye_color||'#3a2a20'),.16),nw=kind==='new';
 return [skin,nw?cream:pas,nw?pas:cream,nw?pas:hair,eye,LC('#2e1d14'),LC('#ffffff'),LC('#a8483f'),skin.clone().lerp(LC('#ff7f8e'),.38),nw?LC('#fffdf8'):pas.clone().lerp(LC('#ffffff'),.55),skin.clone().multiplyScalar(.8),LC('#6e1d22')];}
function bbPaint(o){const b=o.bb,P=b.mat.userData.pal,C=b.col,shut=b.sl||b.cry||b.bl;for(let i=0;i<10;i++){const c=(i===4||i===6)&&shut?C[10]:i===7&&b.cry?C[11]:C[i],m=typeof mghCol==='function'?mghCol(c.r,c.g,c.b):c;P[i].setRGB(m.r,m.g,m.b);}b.st=(typeof STYLE==='undefined'?'':STYLE)+(b.sl?1:0)+(b.cry?1:0)+(b.bl?1:0);}
function bbMat(pal){const m=new THREE.MeshStandardMaterial({skinning:true,roughness:.78,metalness:0,color:0xffffff});m.name='MI_Baby';m.envMapIntensity=.6;const up={value:pal};m.userData.pal=pal;
 m.onBeforeCompile=sh=>{sh.uniforms.uBP=up;sh.vertexShader='attribute float aZ;\nuniform vec3 uBP[10];\nvarying vec3 vBP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vBP=uBP[int(aZ+.5)];');
  sh.fragmentShader='varying vec3 vBP;\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb*=vBP;');};
 m.customProgramCacheKey=()=>'bbody1';return m;}
/* ---------- how a baby moves: sitting up, in somebody's arms, held up by the hand, asleep on its back ---------- */
function bbClips(){if(BB.clips)return BB.clips;const R=bbRest().R,D=Math.PI/180,E=new THREE.Euler(),q=new THREE.Quaternion(),ip=new THREE.Quaternion(),v=new THREE.Vector3(),s=Math.sin;
 const HY=R.thigh_l.p.y,UP=R.pelvis.p.y-(HY+.03)*(1-BB_LEG2);             // how high the hips are on those shorter legs
 const mk=(name,dur,n,f)=>{const tm=[],Q={},pp=[];for(const b of BB_BONES)Q[b]=[];
  for(let i=0;i<=n;i++){const ph=i/n*Math.PI*2,P=f(ph);tm.push(i/n*dur);
   for(const b of BB_BONES){const a=P[b]||[0,0,0],r=R[b],rp=r.par?R[r.par]:null;q.setFromEuler(E.set(a[0]*D,a[1]*D,a[2]*D,'YXZ')).multiply(r.q);if(rp)q.premultiply(ip.copy(rp.q).invert());Q[b].push(q.x,q.y,q.z,q.w);}
   const rp=R.pelvis.par?R[R.pelvis.par]:null;v.set(P.at[0],P.at[1],P.at[2]);if(rp)v.sub(rp.p).applyQuaternion(ip.copy(rp.q).invert());pp.push(v.x,v.y,v.z);}
  const tr=[new THREE.VectorKeyframeTrack('pelvis.position',tm,pp)];for(const b of BB_BONES)tr.push(new THREE.QuaternionKeyframeTrack(b+'.quaternion',tm,Q[b]));return new THREE.AnimationClip(name,dur,tr);};
 const lie=y=>ph=>({at:[0,y,.21],pelvis:[-90,0,0],spine_03:[1.6*s(ph),0,0],Head:[0,18,0],upperarm_l:[0,22,12],lowerarm_l:[0,0,82],upperarm_r:[0,-22,-12],lowerarm_r:[0,0,-82],thigh_l:[-30,0,38],calf_l:[55,0,0],thigh_r:[-30,0,-38],calf_r:[55,0,0]});
 return BB.clips={
  bb_sit:mk('bb_sit',6,24,ph=>({at:[0,.15,-.04],pelvis:[10,0,0],spine_02:[6,0,3*s(ph)],Head:[-12+3*s(2*ph),14*s(ph),0],
   upperarm_l:[0,-35,-48+12*s(2*ph)],lowerarm_l:[0,-40,0],upperarm_r:[0,35,48-12*s(2*ph+2.2)],lowerarm_r:[0,40,0],
   thigh_l:[-88,30,0],calf_l:[22,0,0],foot_l:[-15,0,0],thigh_r:[-88,-30,0],calf_r:[22,0,0],foot_r:[-15,0,0]})),
  bb_cradle:mk('bb_cradle',5,16,ph=>({at:[0,.58,-.34],spine_02:[8,0,0],spine_03:[1.5*s(ph),0,0],Head:[5,10*s(ph),0],
   upperarm_l:[0,-50,-62],lowerarm_l:[0,-75,0],upperarm_r:[0,50,62],lowerarm_r:[0,75,0],thigh_l:[-105,22,0],calf_l:[100,0,0],thigh_r:[-105,-22,0],calf_r:[100,0,0]})),
  bb_dangle:mk('bb_dangle',1.6,16,ph=>({at:[0,.932,-.046],Head:[-8,10*s(ph),0],upperarm_l:[0,-10,-20+18*s(2*ph)],lowerarm_l:[0,-25,0],upperarm_r:[0,10,20-18*s(2*ph+1.7)],lowerarm_r:[0,25,0],
   thigh_l:[-25+28*s(2*ph),12,0],calf_l:[35+20*s(2*ph+1),0,0],thigh_r:[-25-28*s(2*ph),-12,0],calf_r:[35+20*s(2*ph+2.6),0,0]})),
  bb_lie:mk('bb_lie',4,8,lie(0)),bb_back:mk('bb_back',4,8,lie(.16)),
  // on its feet: knees a little bent, arms out for balance; and a few steps, rolling from side to side
  bb_stand:mk('bb_stand',4,16,ph=>({at:[.02*s(ph),UP-.02,-.02],pelvis:[2,0,2.5*s(ph)],spine_02:[3,0,-2*s(ph)],Head:[-6,16*s(ph),0],upperarm_l:[0,-14,-34+9*s(2*ph)],lowerarm_l:[0,-30,0],upperarm_r:[0,14,34-9*s(2*ph+1.6)],lowerarm_r:[0,30,0],
   thigh_l:[-10,6,3-2.5*s(ph)],calf_l:[14,0,0],foot_l:[-4,0,0],thigh_r:[-10,-6,-3-2.5*s(ph)],calf_r:[14,0,0],foot_r:[-4,0,0]})),
  bb_toddle:mk('bb_toddle',.95,16,ph=>({at:[.045*s(ph),UP-.02+.022*s(2*ph+1.57),0],pelvis:[4,5*s(ph),-6*s(ph)],spine_02:[4,-4*s(ph),5*s(ph)],Head:[-8,0,3*s(ph)],upperarm_l:[0,-10+10*s(ph),-6],lowerarm_l:[0,-34,14],upperarm_r:[0,10+10*s(ph),6],lowerarm_r:[0,34,-14],
   thigh_l:[-8-20*s(ph),6,3+6*s(ph)],calf_l:[16+16*Math.max(0,s(ph+1.3)),0,0],thigh_r:[-8+20*s(ph),-6,-3+6*s(ph)],calf_r:[16+16*Math.max(0,s(ph+1.3+Math.PI)),0,0]}))};}
/* ---------- a baby's body ---------- */
function bbBuild(o,spec){const fem=/f/i.test(spec.gender||'')&&!/^m/i.test(spec.gender||'');personLook(spec,fem);
 if(crwLazy(o,spec,fem))return true;          // far away in a big village: a stand-in, like anybody (33-crowd.js)
 let scn=null;
 try{const kind=bbKind(spec),g=bbShape(kind),clips=bbClips();scn=THREE.SkeletonUtils.clone(ASSETS.female.scene);const bones={},old=[];let body=null;
  scn.traverse(m=>{if(m.isBone)bones[m.name]=m;else if(m.isMesh){old.push(m);if(m.isSkinnedMesh&&!body&&/Superhero/.test(m.material&&m.material.name||''))body=m;}});
  body=body||old.find(m=>m.isSkinnedMesh);if(!body||body.skeleton.bones.length!==bbRest().n)throw new Error('no body');
  const sk=body.skeleton,par=body.parent,bm=body.bindMatrix;for(const m of old)if(m.parent)m.parent.remove(m);
  const col=bbCols(spec,kind),mat=bbMat(col.slice(0,10).map(c=>c.clone())),mesh=new THREE.SkinnedMesh(g,mat);mesh.name='Baby';mesh.castShadow=true;mesh.receiveShadow=true;mesh.frustumCulled=false;
  mesh.position.copy(body.position);mesh.quaternion.copy(body.quaternion);mesh.scale.copy(body.scale);par.add(mesh);mesh.bind(sk,bm);
  for(const n of ['thigh_l','thigh_r'])bones[n].scale.setScalar(kind==='tod'?BB_LEG2:BB_LEG);for(const n of ['upperarm_l','upperarm_r'])bones[n].scale.setScalar(BB_ARM);
  const k=grwO(o,spec);o.__gk=k;scn.scale.setScalar(k);scn.position.y=.03*k;o.g.add(scn);o.model=scn;o.size=new THREE.Vector3(.6,1.8*k*(+spec.height||1),.4);o.human=true;o.ageStage='baby';o.fem=fem;
  o.mixer=new THREE.AnimationMixer(scn);o.clips=clips;o.amap=Object.assign({},BB_AMAP);o.curA=null;o.act=null;
  o.bb={kind,scn,mesh,mat,col,sk,lg:[bones.thigh_l,bones.thigh_r],sl:0,cry:0,bl:0,st:''};BB.set.add(o);bbPaint(o);return true;
 }catch(e){try{softErr('baby',e);}catch(_){}if(++BB.err>2)BB.on=false;try{if(scn&&scn.parent)scn.parent.remove(scn);}catch(_){}if(o.model===scn){o.model=null;o.mixer=null;}o.bb=null;BB.set.delete(o);return false;}}
{const f=buildPersonModel;buildPersonModel=function(o,spec){
  if(BB.on&&bbIs(spec)&&!spec.incarnate&&!ppHas(spec)&&ASSETS.female){if(bbBuild(o,spec))return;
   const w=o._crwW;o._crwW=1;try{return f.apply(this,arguments);}finally{o._crwW=w;}}        // (the old way; the crowd has counted this body already)
  return f.apply(this,arguments);};}
/* a baby made by the hand often comes with a little figure built of parts: a small grown person, in fact. A human baby is drawn as a baby all the same,
   and the figure waits until the child has grown out of its first weeks. Only one that is no human at all (a tail, wings, four legs, a robot) keeps its own. */
const BB_ODD=/robot|android|cyborg|alien|martian|dragon|monster|ghost|skelet|zombie|goblin|troll|ogre|demon|fairy|mermaid|merman|snowman|scarecrow|golem|puppet|dinosaur/i;
function bbOwn(spec){try{if(!Array.isArray(spec.parts))return false;if(spec.parts.some(p=>p&&/^(tail|wing|legF|legB|wheel|prop|rotor)/.test(String(p.group||''))))return true;return BB_ODD.test(String(spec.name||'')+' '+String(spec.description||''));}catch(e){return false;}}
{const f=ppHas;ppHas=function(spec){if(spec&&BB.on&&bbIs(spec)&&!bbOwn(spec))return false;return f.apply(this,arguments);};}
/* in arms it curls up, held up by the hand it kicks, the very new ones lie on their backs; a baby's movements simply go round */
{const f=playObj;playObj=function(o,kind,once){if(o&&o.bb){kind=kind==='flail'?'flail':o.carried&&!o.held&&!o.air?'cradle':kind==='lie'||kind==='death'?'lie':o.bb.kind==='new'?'back':kind;once=false;}return f.call(this,o,kind,once);};}
/* a few times a second: eyes shut when asleep or crying, a blink now and then, the colours of the art style, and out of the wraps after two days */
function bbTick(){if(RT<BB.t)return;BB.t=RT+.25;for(const o of BB.set){const b=o.bb;if(!b||!o.alive||o.model!==b.scn){BB.set.delete(o);if(b&&o.model!==b.scn)o.bb=null;continue;}
  const k=bbKind(o.spec);if(k!==b.kind&&!o.carried&&!o.held&&!o.air){b.kind=k;b.mesh.geometry=bbShape(k);for(const j of b.lg)j.scale.setScalar(k==='tod'?BB_LEG2:BB_LEG);b.col=bbCols(o.spec,k);b.st='';o.curA=null;}
  b.sl=(o.lifeAnim==='lie'||o.__doze)&&!o.held&&!o.air?1:0;b.cry=T<(o.speakUntil||0)?1:0;b.bl=!b.sl&&Math.random()<.05?1:0;
  if(b.st!==(typeof STYLE==='undefined'?'':STYLE)+(b.sl?1:0)+(b.cry?1:0)+(b.bl?1:0))bbPaint(o);}}
/* a baby nobody gave birth to (made by the hand, or come with a family) grows up like the others: its days as a baby are counted from when it came,
   and one that has been here a long while already gets a few more days of it */
function bbClock(){if(RT<(BB.t2||0))return;BB.t2=RT+20;if(!WORLDOK.ready||WORLDOK.loading)return;let n=0;for(const o of people()){const s=o.spec;if(!bbIs(s)||s.born||s.visitor||s.incarnate||s.storyTag||!o.alive)continue;
  const c=+o.created||0,now=NOW();s.born=(c&&now-c<2*864e5?c:now)-2.2*864e5;n++;}if(n)try{saveWorldSoon();}catch(e){}}
{const f=updObjects;updObjects=function(dt){const r=f.apply(this,arguments);try{if(BB.set.size)bbTick();if(running)bbClock();}catch(e){try{softErr('baby',e);}catch(_){}}return r;};}
{const f=removeObj;removeObj=function(o){if(o&&o.bb){BB.set.delete(o);try{o.bb.sk.dispose();}catch(e){}}return f.apply(this,arguments);};}
setTimeout(()=>{try{Object.assign(window.__JOB,{BB,bbBuild,bbShape,bbClips,bbKind,bbOwn});}catch(e){}},0);
