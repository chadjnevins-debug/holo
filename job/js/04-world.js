/* ================= model library ================= */
// h: real height (m) to scale to; L: or real length; cat: category; a: anim map
const LIB={
 horse:{f:'animals_Horse',h:1.75,cat:'mount',move:'walk',temp:'friendly',ride:1,seat:[0,1.25,.05],a:{idle:'Idle',walk:'Walk',run:'Run',death:'Death'},d:'a brown horse (rideable)'},
 zebra:{f:'animals_Zebra',h:1.55,cat:'mount',move:'walk',temp:'shy',ride:1,seat:[0,1.15,.05],a:{idle:'Idle',walk:'Walk',run:'Run',death:'Death'},d:'a zebra (rideable)'},
 cow:{f:'animals_Cow',h:1.5,cat:'creature',move:'walk',temp:'friendly',a:{idle:'Idle',walk:'WalkSlow',run:'Run',death:'Death'},d:'a dairy cow'},
 llama:{f:'animals_Llama',h:1.8,cat:'creature',move:'walk',temp:'friendly',a:{idle:'Idle',walk:'Jump'},d:'a llama'},
 pig:{f:'animals_Pig',h:.85,cat:'creature',move:'walk',temp:'friendly',a:{idle:'Idle',walk:'Jump'},d:'a pink pig'},
 sheep:{f:'animals_Sheep',h:1,cat:'creature',move:'walk',temp:'shy',a:{idle:'Idle',walk:'Jump'},d:'a fluffy sheep'},
 dog:{f:'animals_Pug',h:.42,cat:'creature',move:'walk',temp:'friendly',a:{idle:'Idle',walk:'Jump'},d:'a pug dog (pet)'},
 trex:{f:'dinos_Trex',h:4.2,cat:'creature',move:'walk',temp:'hostile',hp:10,a:{idle:'TRex_Idle',walk:'TRex_Walk',run:'TRex_Run',attack:'TRex_Attack',death:'TRex_Death'},d:'a Tyrannosaurus rex (dangerous)'},
 raptor:{f:'dinos_Velociraptor',h:1.6,cat:'creature',move:'walk',temp:'hostile',hp:4,a:{idle:'Velociraptor_Idle',walk:'Velociraptor_Walk',run:'Velociraptor_Run',attack:'Velociraptor_Attack',death:'Velociraptor_Death'},d:'a velociraptor (dangerous)'},
 triceratops:{f:'dinos_Triceratops',h:2.8,cat:'creature',move:'walk',temp:'neutral',hp:8,ride:1,seat:[0,2.4,-.2],a:{idle:'Triceratops_Idle',walk:'Triceratops_Walk',run:'Triceratops_Run',attack:'Triceratops_Attack',death:'Triceratops_Death'},d:'a triceratops (rideable)'},
 stegosaurus:{f:'dinos_Stegosaurus',h:3.4,cat:'creature',move:'walk',temp:'neutral',hp:8,a:{idle:'Stegosaurus_Idle',walk:'Stegosaurus_Walk',run:'Stegosaurus_Run',attack:'Stegosaurus_Attack',death:'Stegosaurus_Death'},d:'a stegosaurus'},
 parasaurolophus:{f:'dinos_Parasaurolophus',h:3,cat:'creature',move:'walk',temp:'friendly',a:{idle:'Parasaurolophus_Idle',walk:'Parasaurolophus_Walk',run:'Parasaurolophus_Run',death:'Parasaurolophus_Death'},d:'a parasaurolophus'},
 brontosaurus:{f:'dinos_Apatosaurus',h:6,cat:'creature',move:'walk',temp:'friendly',a:{idle:'Apatosaurus_Idle',walk:'Apatosaurus_Walk',run:'Apatosaurus_Run'},d:'a huge gentle long-neck dinosaur'},
 fish:{f:'fish_Fish1',L:.45,cat:'creature',move:'swim',temp:'shy',a:{idle:'Swim',walk:'Swim'},d:'a fish'},
 fish2:{f:'fish_Fish2',L:.4,cat:'creature',move:'swim',temp:'shy',a:{idle:'Swim',walk:'Swim'},d:'a tropical fish (sea)'},
 dolphin:{f:'fish_Dolphin',L:2.2,cat:'creature',move:'swim',temp:'friendly',a:{idle:'Swim',walk:'Swim'},d:'a dolphin (sea)'},
 shark:{f:'fish_Shark',L:2.6,cat:'creature',move:'swim',temp:'hostile',hp:5,a:{idle:'Swim',walk:'Swim'},d:'a shark (sea, dangerous)'},
 bat:{f:'monsters_Bat',h:.6,cat:'creature',move:'fly',temp:'hostile',hp:2,a:{idle:'Bat_Flying',walk:'Bat_Flying',attack:'Bat_Attack',death:'Bat_Death',hit:'Bat_Hit'},d:'a giant bat (enemy)'},
 dragon:{f:'monsters_Dragon',h:2.4,cat:'creature',move:'fly',temp:'hostile',hp:9,ride:1,seat:[0,1.6,0],a:{idle:'Dragon_Flying',walk:'Dragon_Flying',attack:'Dragon_Attack',death:'Dragon_Death',hit:'Dragon_Hit'},d:'a dragon (enemy, or rideable if tamed)'},
 skeleton:{f:'monsters_Skeleton',h:1.8,cat:'creature',move:'walk',temp:'hostile',hp:4,a:{idle:'Skeleton_Idle',walk:'Skeleton_Running',attack:'Skeleton_Attack',death:'Skeleton_Death'},d:'an undead skeleton warrior (enemy)'},
 slime:{f:'monsters_Slime',h:.7,cat:'creature',move:'walk',temp:'hostile',hp:2,a:{idle:'Slime_Idle',walk:'Slime_Walk',attack:'Slime_Attack',death:'Slime_Death'},d:'a slime blob (enemy)'},
 imp:{f:'bestiary_Imp',h:1.3,cat:'person',human:1,temp:'hostile',hp:3,d:'a small horned imp (enemy)'},
 goblin:{f:'bestiary_Puglin',h:.95,cat:'person',human:1,temp:'hostile',hp:2,d:'a goblin-like puglin (enemy)'},
 elf_m:{f:'races_Elf_Male',h:1.85,cat:'person',human:1,temp:'friendly',d:'a male elf'},
 elf_f:{f:'races_Elf_Female',h:1.75,cat:'person',human:1,temp:'friendly',d:'a female elf'},
 orc_m:{f:'races_Orc_Male',h:1.9,cat:'person',human:1,temp:'hostile',hp:5,d:'a male orc (usually an enemy)'},
 orc_f:{f:'races_Orc_Female',h:1.8,cat:'person',human:1,temp:'hostile',hp:4,d:'a female orc'},
 car:{f:'cars_NormalCar1',L:4.2,cat:'mount',move:'drive',ride:1,seat:[-.35,.55,-.1],d:'a car'},
 sportscar:{f:'cars_SportsCar',L:4,cat:'mount',move:'drive',ride:1,seat:[-.35,.45,-.2],d:'a sports car'},
 suv:{f:'cars_SUV',L:4.3,cat:'mount',move:'drive',ride:1,seat:[-.4,.7,-.1],d:'an SUV'},
 police_car:{f:'cars_Cop',L:4,cat:'mount',move:'drive',ride:1,seat:[-.35,.55,-.1],d:'a police car'},
 taxi:{f:'cars_Taxi',L:4.2,cat:'mount',move:'drive',ride:1,seat:[-.35,.55,-.1],d:'a taxi'},
 spaceship:{f:'ships_Spaceship',L:7,cat:'mount',move:'fly',ride:1,seat:[0,.9,.6],d:'a spaceship'},
 spaceship2:{f:'ships_Spaceship3',L:8,cat:'mount',move:'fly',ride:1,seat:[0,1.2,.5],d:'a big spaceship'},
 bed:{f:'props_Bed_Twin1',sc:1,cat:'structure',sleep:1,d:'a bed'},
 chair:{f:'props_Chair_1',sc:1,cat:'structure',sit:1,seatH:.48,d:'a wooden chair'},
 stool:{f:'props_Stool',sc:1,cat:'structure',sit:1,seatH:.59,d:'a stool'},
 table:{f:'props_Table_Large',sc:1,cat:'structure',d:'a big wooden table'},
 bookcase:{f:'props_Bookcase_2',sc:1,cat:'structure',d:'a bookcase full of books'},
 books:{f:'props_Book_Stack_1',sc:1.4,cat:'item',hold:1,d:'a stack of books'},
 chest:{f:'props_Chest_Wood',sc:1,cat:'structure',treasure:1,d:'a wooden treasure chest'},
 gold:{f:'props_Coin_Pile_2',sc:2,cat:'item',treasure:1,d:'a pile of gold coins'},
 cauldron:{f:'props_Cauldron',sc:1,cat:'structure',cook:1,d:'an iron cauldron for cooking'},
 workbench:{f:'props_Workbench',sc:1,cat:'structure',craft:1,d:'a workbench'},
 anvil:{f:'props_Anvil_Log',sc:1,cat:'structure',craft:1,d:'a blacksmith anvil'},
 dummy:{f:'props_Dummy',sc:1,cat:'structure',train:1,d:'a training dummy for sword practice'},
 torch:{f:'props_Torch_Metal',sc:1.6,cat:'structure',light:1,d:'a torch'},
 candles:{f:'props_CandleStick_Stand',sc:1,cat:'structure',light:1,d:'a candle stand'},
 barrel:{f:'props_Barrel',sc:1,cat:'structure',d:'a barrel'},
 apple_barrel:{f:'props_Barrel_Apples',sc:1,cat:'food',edible:1,servings:5,d:'a barrel of apples'},
 apple_crate:{f:'props_FarmCrate_Apple',sc:1,cat:'food',edible:1,servings:3,d:'a crate of apples'},
 carrots:{f:'props_FarmCrate_Carrot',sc:1,cat:'food',edible:1,servings:3,d:'a crate of carrots'},
 carrot:{f:'props_Carrot',sc:1,cat:'food',edible:1,d:'a carrot'},
 mug:{f:'props_Mug',sc:1.4,cat:'food',drink:1,d:'a mug of something to drink'},
 potion:{f:'props_Potion_2',sc:1.5,cat:'food',drink:1,magic:1,d:'a magic potion'},
 chalice:{f:'props_Chalice',sc:1.5,cat:'food',drink:1,d:'a golden chalice'},
 crate:{f:'props_Crate_Wooden',sc:1,cat:'structure',d:'a wooden crate'},
 cart:{f:'props_Stall_Cart_Empty',sc:1,cat:'structure',d:'a market cart'},
 wagon:{f:'village_Prop_Wagon',sc:1,cat:'structure',d:'a wooden wagon'},
 fence:{f:'village_Prop_WoodenFence_Single',sc:1,cat:'structure',d:'a fence section'},
 weapon_rack:{f:'props_WeaponStand',sc:1,cat:'structure',d:'a weapon rack'},
 shield:{f:'props_Shield_Wooden',sc:1,cat:'item',hold:1,d:'a wooden shield'},
 axe:{f:'props_Axe_Bronze',sc:1,cat:'item',hold:1,d:'an axe'},
 pickaxe:{f:'props_Pickaxe_Bronze',sc:1,cat:'item',hold:1,d:'a pickaxe'},
 bucket:{f:'props_Bucket_Wooden_1',sc:1.2,cat:'item',hold:1,d:'a bucket'},
 banner:{f:'props_Banner_1',sc:1,cat:'structure',d:'a banner on a pole'},
 lantern:{f:'props_Lantern_Wall',sc:1,cat:'structure',light:1,d:'a lantern'},
 cage:{f:'props_Cage_Small',sc:1,cat:'structure',d:'a small cage'},
 scroll:{f:'props_Scroll_1',sc:2,cat:'item',hold:1,d:'a scroll / letter'},
 oak_tree:{f:'nature_CommonTree_1',h:7,cat:'structure',d:'a big leafy tree'},
 pine_tree:{f:'nature_Pine_1',h:8,cat:'structure',d:'a pine tree'},
 twisted_tree:{f:'nature_TwistedTree_1',h:9,cat:'structure',d:'a giant twisted ancient tree'},
 dead_tree:{f:'nature_DeadTree_1',h:7,cat:'structure',d:'a dead spooky tree'},
 bush:{f:'nature_Bush_Common_Flowers',sc:.7,cat:'structure',d:'a flowering bush'},
 rock:{f:'nature_Rock_Medium_1',sc:.5,cat:'structure',sit:1,seatH:.55,d:'a big rock'},
 mushroom:{f:'nature_Mushroom_Common',sc:.5,cat:'food',edible:1,d:'a mushroom'},
 flowers:{f:'nature_Flower_3_Group',sc:.4,cat:'structure',d:'a patch of flowers'}
};
function libSummary(){return Object.entries(LIB).map(([k,v])=>k+': '+v.d).join('\n');}
const MODEL_CACHE={};
/* frost: leaves, bushes and rocks whiten as snow settles (one shared amount, FROST.k). The shader is given the frost when the material first arrives,
   so every tree is built with it from the start and nothing has to compile when the first snow falls. Works the same on standard and lambert materials. */
const FROST={k:{value:0},c:{value:new THREE.Color(.8,.86,.95)}};
/* the edge of a leaf used to be in or out of a pixel, nothing between, so trees sparkled whenever the camera moved. Now a pixel that is half leaf is half leaf (the phone's own edge smoothing does the mixing) */
/* the pictures of the leaves are one flat green, and black where there is no leaf. From further away that black bled into every edge, as a dark line that sparkled. So the colour is read once, when the picture
   arrives, and the picture itself only says where there is leaf. (A picture of several colours, like the flowers, keeps them, and takes the middle one at its edges) */
const LEAF_C=new Map();
function leafCol(map){const im=map&&map.image;if(!im||!im.width)return null;if(LEAF_C.has(im))return LEAF_C.get(im);let r=null;try{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.drawImage(im,0,0,64,64);const D=x.getImageData(0,0,64,64).data,a=[0,0,0],b=[0,0,0];let n=0;
  for(let i=0;i<D.length;i+=4)if(D[i+3]>250){n++;for(let k=0;k<3;k++){a[k]+=D[i+k];b[k]+=D[i+k]*D[i+k];}}if(n>60){let sd=0;for(let k=0;k<3;k++){a[k]/=n;sd=Math.max(sd,Math.sqrt(Math.max(0,b[k]/n-a[k]*a[k])));}const q=new THREE.Color(a[0]/255,a[1]/255,a[2]/255).convertSRGBToLinear();r=new THREE.Vector4(q.r,q.g,q.b,sd<9?1:.3);}}catch(e){}LEAF_C.set(im,r);return r;}
const LEAF_T='#ifdef USE_MAP\nuniform vec4 uLeaf;float lfE=1.;vec4 leafTexel(vec4 t){if(uLeaf.a>.5){lfE=smoothstep(.2,.95,t.a);return vec4(uLeaf.rgb,t.a);}vec4 q=mapTexelToLinear(t);if(uLeaf.a>.1)q.rgb=mix(uLeaf.rgb,q.rgb,smoothstep(.35,.95,t.a));return q;}\n#endif\n';
const LEAF_N='#include <normal_fragment_begin>\n#if defined(DOUBLE_SIDED) && !defined(FLAT_SHADED)\n normal=normalize(normalize(vNormal)+.3*(viewMatrix*vec4(0.,1.,0.,0.)).xyz);geometryNormal=normal;\n#endif\n';   // both faces of a leaf take the light of its side of the tree
const LEAF_A=`#ifdef ALPHATEST
 #if __VERSION__>=300
 {float aW=max(fwidth(diffuseColor.a),.03);diffuseColor.a=clamp((diffuseColor.a-ALPHATEST)/aW+.5,0.,1.);if(diffuseColor.a<.02)discard;}
 #else
 if(diffuseColor.a<ALPHATEST)discard;
 #endif
#endif`;
function frostMat(m){if(!m||!m.isMaterial||m._frost)return;const nm=m.name||'',leaf=/^Leaves|^Flowers/.test(nm),rock=/^(Path)?Rocks$/.test(nm);if(!leaf&&!rock)return;m._frost=1;if(leaf&&m.alphaTest>0)m.alphaToCoverage=true;
 const ob=m.hasOwnProperty('onBeforeCompile')?m.onBeforeCompile:null,pk=m.hasOwnProperty('customProgramCacheKey')?m.customProgramCacheKey():(ob?ob.toString():''),amt={value:/Pine/.test(nm)?.62:.85};   // needles hold less than broad leaves
 m.onBeforeCompile=function(sh,r){if(ob)ob.call(this,sh,r);sh.uniforms.uFrost=FROST.k;sh.uniforms.uFrostC=FROST.c;sh.uniforms.uFrostA=amt;
  if(leaf){const lc=leafCol(m.map);sh.uniforms.uLeaf={value:lc||new THREE.Vector4()};}
  if(leaf)sh.fragmentShader='uniform float uFrost,uFrostA;uniform vec3 uFrostC;\n'+LEAF_T+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n{float fl=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(diffuseColor.rgb,uFrostC*(.5+fl*2.4),uFrost*uFrostA*smoothstep(.01,.16,fl));\n#ifdef USE_MAP\n diffuseColor.rgb*=mix(mix(.74,.93,uFrost),1.,lfE);\n#endif\n}').replace('#include <alphatest_fragment>',LEAF_A).replace('#include <normal_fragment_begin>',LEAF_N).replace('mapTexelToLinear(texture2D(map,vUv))','leafTexel(texture2D(map,vUv))').replace('#include <map_fragment>','#ifdef USE_MAP\n diffuseColor*=leafTexel(texture2D(map,vUv));\n#endif');   // the lit side of each leaf takes the rime
  else{sh.vertexShader='varying float vFrostUp;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vFrostUp=(modelMatrix*vec4(objectNormal,0.)).y/max(length(modelMatrix[1].xyz),1e-4);');
   sh.fragmentShader='uniform float uFrost;uniform vec3 uFrostC;varying float vFrostUp;\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb=mix(diffuseColor.rgb,uFrostC,uFrost*smoothstep(.35,.75,vFrostUp));');}};        // rocks: a white cap on whatever faces up
 m.customProgramCacheKey=()=>pk+(leaf?'|frostL':'|frostR');m.needsUpdate=true;}
function frostAll(root){root.traverse(m=>{if(m.isMesh&&m.material)(Array.isArray(m.material)?m.material:[m.material]).forEach(frostMat);});}
function loadModel(file){if(!MODEL_CACHE[file])MODEL_CACHE[file]=loadGLB('lib/'+file+'.glb').then(g=>{try{frostAll(g.scene);}catch(e){}return g;});return MODEL_CACHE[file];}

/* ================= world objects ================= */
const OBJ={list:[],seq:1};
const matCache={};
function pmat(c,metal,rough,glow,op){const k=[c,metal,rough,glow,op].join('|');if(matCache[k])return matCache[k];let col;try{col=LC(c||'#cccccc');}catch(e){col=LC('#cccccc');}
 const m=new THREE.MeshStandardMaterial({color:col,metalness:clamp(+metal||0,0,1),roughness:clamp(rough==null?.6:+rough,0,1),envMapIntensity:1.2});if(glow){m.emissive=col.clone();m.emissiveIntensity=clamp(+glow,0,3);}if(op!=null&&op<1){m.transparent=true;m.opacity=clamp(+op,.1,1);}return matCache[k]=m;}
const geoCache={};
function pgeo(shape){if(geoCache[shape])return geoCache[shape];let g;
 switch(shape){case 'sphere':case 'ellipsoid':g=new THREE.SphereGeometry(.5,20,14);break;case 'cylinder':g=new THREE.CylinderGeometry(.5,.5,1,18);break;case 'cone':g=new THREE.ConeGeometry(.5,1,18);break;
  case 'capsule':{const pts=[];for(let i=0;i<=8;i++){const a=-Math.PI/2+i/8*Math.PI/2;pts.push(new THREE.Vector2(Math.cos(a)*.5,-.25+Math.sin(a)*.25));}for(let i=0;i<=8;i++){const a=i/8*Math.PI/2;pts.push(new THREE.Vector2(Math.cos(a)*.5,.25+Math.sin(a)*.25));}g=new THREE.LatheGeometry(pts,18);break;}
  case 'torus':g=new THREE.TorusGeometry(.38,.12,10,24);g.rotateX(Math.PI/2);break;
  case 'wedge':{g=new THREE.CylinderGeometry(.5,.5,1,3);g.rotateZ(Math.PI/2);break;}
  case 'halfsphere':g=new THREE.SphereGeometry(.5,20,10,0,TAU,0,Math.PI/2);break;
  default:g=new THREE.BoxGeometry(1,1,1);}
 return geoCache[shape]=g;}
/* parts lying in exactly the same plane (a belt as deep as the body, hair as big as the head) flicker: the drawing can't tell which one is in front.
   Those stand out a hair's breadth from one another, the smaller one on top; only in the drawing, nothing in the save changes */
const PRT={m:new WeakMap()};
function prtFlush(parts){if(!Array.isArray(parts))return null;if(PRT.m.has(parts))return PRT.m.get(parts);let G=null;try{G=prtFlush0(parts);}catch(e){}PRT.m.set(parts,G);return G;}
function prtFlush0(parts){const L=[],F=[];let lo=1e9,hi=-1e9;
 const n=Math.min(90,parts.length),e=new THREE.Euler(),m4=new THREE.Matrix4();
 for(let i=0;i<n;i++){const p=parts[i];if(!p||typeof p!=='object')continue;const s=(Array.isArray(p.size)?p.size:[.3,.3,.3]).map(x=>clamp(+x||.1,.005,20)),c=(Array.isArray(p.pos)?p.pos:[0,0,0]).map(x=>clamp(+x||0,-30,30)),r=(Array.isArray(p.rot)?p.rot:[0,0,0]).map(x=>(+x||0)*Math.PI/180);
  while(s.length<3)s.push(.1);while(c.length<3)c.push(0);while(r.length<3)r.push(0);
  e.set(r[0],r[1],r[2]);const q=m4.makeRotationFromEuler(e).elements,ax=[[q[0],q[1],q[2]],[q[4],q[5],q[6]],[q[8],q[9],q[10]]],k=String(p.shape||'box');
  const t=/^(sphere|ellipsoid|halfsphere)$/.test(k)?'s':k==='cylinder'?'c':k==='capsule'?'p':k==='cone'?'o':k==='torus'?'t':k==='wedge'?'w':'b';
  const o={i,s,c,ax,t,v:s[0]*s[1]*s[2],l:0};L.push(o);lo=Math.min(lo,c[1]-s[1]/2);hi=Math.max(hi,c[1]+s[1]/2);
  for(const a of t==='b'?[0,1,2]:t==='c'||t==='o'?[1]:t==='w'?[0]:[])for(const g of t==='o'?[-1]:[1,-1]){const N=ax[a].map(x=>x*g),h=s[a]/2,C=[c[0]+N[0]*h,c[1]+N[1]*h,c[2]+N[2]*h],b=(a+1)%3,d=(a+2)%3;
   F.push({o,a,N,d:C[0]*N[0]+C[1]*N[1]+C[2]*N[2],C,u:ax[b],v:ax[d],hu:s[b]/2,hv:s[d]/2,r:t!=='b',A:s[b]*s[d]});}}
 const up=[],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
 const over=(a,b,A,B,x)=>{const top=A<B*.98?a:B<A*.98?b:a.i>b.i?a:b;up.push({a:top,b:top===a?b:a,x:top===a?x:[x[1],x[0]],k:Math.min(A,B)/Math.max(A,B)});};
 for(let i=0;i<F.length;i++)for(let j=i+1;j<F.length;j++){const a=F[i],b=F[j];if(a.o===b.o||Math.abs(a.d-b.d)>.0006||dot(a.N,b.N)<.9999)continue;
  const [p,q]=a.A<b.A?[a,b]:[b,a];let hit=0;for(let x=-4;x<=4&&!hit;x++)for(let y=-4;y<=4;y++){const fx=x/4.4,fy=y/4.4;if(p.r&&fx*fx+fy*fy>1)continue;
   const D=[p.C[0]+p.u[0]*p.hu*fx+p.v[0]*p.hv*fy-q.C[0],p.C[1]+p.u[1]*p.hu*fx+p.v[1]*p.hv*fy-q.C[1],p.C[2]+p.u[2]*p.hu*fx+p.v[2]*p.hv*fy-q.C[2]],X=dot(D,q.u)/q.hu,Y=dot(D,q.v)/q.hv;if(q.r?X*X+Y*Y<1:Math.abs(X)<1&&Math.abs(Y)<1){hit=1;break;}}
  if(hit)over(a.o,b.o,a.A,b.A,[1<<a.a,1<<b.a]);}
 // round things of the same size in the same place: hair on a head, a band round a neck
 const same=(a,b,k)=>k.every(i=>Math.abs(a.s[i]-b.s[i])<.0012);
 for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j],D=sub(a.c,b.c);
  if(a.t==='s'&&b.t==='s'){if(dot(D,D)<1e-6&&same(a,b,[0,1,2]))over(a,b,1,1,[7,7]);}
  else if('cp'.includes(a.t)&&'cp'.includes(b.t)&&Math.abs(dot(a.ax[1],b.ax[1]))>.9999){const h=dot(D,a.ax[1]),w=Math.sqrt(Math.max(0,dot(D,D)-h*h));
   if(w<.0006&&Math.abs(h)<(a.s[1]+b.s[1])/2-.001&&same(a,b,[0,2]))over(a,b,a.s[1],b.s[1],[5,5]);}}
 // a band round an arm or a leg, set a little off its middle: as wide as the limb needs on that side, or the limb pokes out through it in jagged bits
 const bd=[];for(const b of L)if(b.t==='c')for(const l of L){if(l===b||!'cp'.includes(l.t)||l.s[1]<b.s[1]*1.3||Math.abs(dot(b.ax[1],l.ax[1]))<.999||Math.abs(dot(b.ax[0],l.ax[0]))<.99)continue;
  const D=sub(b.c,l.c),h=Math.max(0,Math.abs(dot(D,l.ax[1]))-b.s[1]/2),q=l.s[1]/(l.t==='p'?4:2);if(h>=q*(l.t==='p'?2:1))continue;
  const f=l.t==='p'&&h>q?Math.sqrt(1-(h/q-1)*(h/q-1)):1,w=[0,2].map(k=>2*Math.abs(dot(D,l.ax[k]))+l.s[k]*f+.004-b.s[k]);
  if((b.s[0]>l.s[0]*f||b.s[2]>l.s[2]*f)&&Math.max(w[0],w[1])>.001&&Math.max(w[0]/l.s[0],w[1]/l.s[2])<.1)bd.push([b.i,w]);}
 if(!up.length&&!bd.length)return null;
 // who lies over whom, the clearest cases first; never round in a circle
 up.sort((p,q)=>p.k-q.k);const on=new Map(),reach=(a,b,s)=>{if(a===b)return true;if(s.has(a))return false;s.add(a);for(const q of on.get(a)||[])if(reach(q,b,s))return true;return false;};
 for(const q of up){if(reach(q.b,q.a,new Set())){const a=q.a;q.a=q.b;q.b=a;q.x=[q.x[1],q.x[0]];}let s=on.get(q.a);if(!s)on.set(q.a,s=new Set());s.add(q.b);}
 const lev=o=>{if(o.l)return o.l;let l=0;for(const q of on.get(o)||[])l=Math.max(l,lev(q)+1);return o.l=l;};
 const E=clamp((hi-lo)*.0013,.0007,.0035),G=new Float32Array(n*3);for(const q of up){const g=2*E*lev(q.a);for(let k=0;k<3;k++)if(q.x[0]>>k&1)G[q.a.i*3+k]=g;}for(const [i,w] of bd){G[i*3]=Math.max(G[i*3],w[0]);G[i*3+2]=Math.max(G[i*3+2],w[1]);}return G;}
function buildPrimitive(spec){const root=new THREE.Group();const groups={};
 const parts=(spec.parts||[]).slice(0,90),pf=prtFlush(spec.parts);let pi=-1;
 for(const p of parts){pi++;const s=(p.size||[.3,.3,.3]).map((v,k)=>clamp(+v||.1,.005,20)+(pf&&k<3?pf[pi*3+k]:0));const m=new THREE.Mesh(pgeo(p.shape),pmat(p.color,p.metal,p.rough,p.glow,p.opacity));
  m.scale.set(s[0],s[1],s[2]);const pos=(p.pos||[0,0,0]).map(v=>clamp(+v||0,-30,30));const rot=(p.rot||[0,0,0]).map(v=>(+v||0)*Math.PI/180);
  m.castShadow=true;m.receiveShadow=true;
  let parent=root;const gname=p.group&&p.group!=='body'?p.group:null;
  if(gname){if(!groups[gname]){const gp=new THREE.Group();const pv=(spec.pivots&&spec.pivots[gname])||pos;gp.position.set(+pv[0]||0,+pv[1]||0,+pv[2]||0);gp.userData.pivot=gp.position.clone();root.add(gp);groups[gname]=gp;}parent=groups[gname];m.position.set(pos[0]-parent.position.x,pos[1]-parent.position.y,pos[2]-parent.position.z);}
  else m.position.set(pos[0],pos[1],pos[2]);
  m.rotation.set(rot[0],rot[1],rot[2]);parent.add(m);}
 return {root,groups};}
function fitModel(scn,L){const box=new THREE.Box3().setFromObject(scn);const size=box.getSize(new THREE.Vector3());let s=1;
 if(L.h)s=L.h/Math.max(size.y,.01);else if(L.L)s=L.L/Math.max(size.z,size.x,.01);else s=L.sc||1;
 return {s,box};}
function humanoidClips(){return CH.clips;}
function boatName(n){n=String(n||'');return /\b\w*boats?\b|\b(rafts?|canoes?|kayaks?|yachts?|submarines?|ferry|ferries|galleons?|schooners?|barges?|dinghy|dinghies|catamarans?|gondolas?|(battle|war|steam|sailing|cargo|long|pirate )?ships?)\b/i.test(n)&&!/space|star ?ship|air ?ship|rocket|flying|hover/i.test(n);}
async function spawnObject(spec,at,opts={}){if(boatName(spec.name)){spec.rideable=true;spec.movement='swim';}
 const o=newBeing({id:OBJ.seq++,spec,alive:true,hp:spec.hp||3,maxhp:spec.hp||3,g:new THREE.Group(),state:'idle',t:0,target:null,claimed:false,by:opts.by||'visitor',created:opts.created||NOW(),mood:'calm'});
 const L=spec.model?LIB[spec.model]:null;
 o.person=!!(spec.category==='person'||(L&&L.human));o.creature=!o.person&&(spec.category==='creature'||(L&&L.cat==='creature'));
 o.hostile=spec.temperament==='hostile'||(spec.temperament==null&&L&&L.temp==='hostile');
 o.move=spec.movement||(L&&L.move)||(o.person?'walk':'none');
 o.speed=clamp(+spec.speed||(o.move==='fly'?3:o.move==='drive'?5:1.2),.2,12);
 const p=at||new THREE.Vector3(...diskPointR(2,8).flatMap((v,i)=>i?[0,v]:[v]));
 o.g.position.set(p.x,gY(p.x,p.z),p.z);o.g.rotation.y=opts.yaw!=null?opts.yaw:Math.atan2(KS.pos.x-p.x,KS.pos.z-p.z);scene.add(o.g);
 try{
  if(spec.category==='person'&&!spec.model){buildPersonModel(o,spec);}
  else if(L){const g=await loadModel(L.f);const scn=L.human?THREE.SkeletonUtils.clone(g.scene):(g.animations.length?THREE.SkeletonUtils.clone(g.scene):g.scene.clone(true));
   if(L.human||g.animations.length)oneSkel(scn);if(flipFBX(L.f))scn.rotation.y=Math.PI;const {s,box}=fitModel(scn,L);const sc=s*(clamp(+spec.scale||1,.2,4));scn.scale.setScalar(sc);
   const b2=new THREE.Box3().setFromObject(scn);scn.position.y=-b2.min.y;if(o.move==='swim')scn.position.y=-b2.min.y*.0-.05;
   scn.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;m.frustumCulled=false;if(spec.tint){m.material=m.material.clone();m.material.color.lerp(LC(spec.tint),.55);frostMat(m.material);}}});
   o.g.add(scn);o.model=scn;o.size=b2.getSize(new THREE.Vector3());
   if(g.animations.length){o.mixer=new THREE.AnimationMixer(scn);o.clips={};g.animations.forEach(c=>{const k=c.name.split('|').pop();o.clips[k]=c;});o.amap=L.a||{};}
   else if(L.human){o.mixer=new THREE.AnimationMixer(scn);o.clips=CH.clips;o.amap={idle:'Idle_Loop',walk:'Walk_Loop',run:'Jog_Fwd_Loop',dash:'Run_Loop',attack:'Punch_Jab',death:'Death01',hit:'Hit_Chest',talk:'Idle_Talking_Loop',dance:'Dance_Loop',sit:'Sitting_Idle_Loop',sitTalk:'Sitting_Talking_Loop',work:'Fixing_Kneeling',chop:'Sword_Attack',crouch:'Crouch_Idle_Loop',pick:'PickUp_Table',interact:'Interact',lie:'Death01',flail:'Jump_Loop',chop2:'TreeChopping_Loop',water:'Farm_Watering',harvest:'Farm_Harvest',plant:'Farm_PlantSeed',fold:'Idle_FoldArms_Loop',eat:'Consume',nod:'Yes',no:'Idle_No_Loop',getup:'LayToIdle',lantern:'Idle_Lantern_Loop'};}
   if(L.seat)o.seat=new THREE.Vector3(...L.seat);if(L.seatH)o.seatH=L.seatH;
  } else {const b=buildPrimitive(spec);o.g.add(b.root);o.model=b.root;o.groups=b.groups;o.size=new THREE.Box3().setFromObject(b.root).getSize(new THREE.Vector3());
   if(spec.seat)o.seat=new THREE.Vector3(...spec.seat.map(v=>+v||0));}
 }catch(e){console.warn('spawn fail',e);const b=buildPrimitive({parts:[{shape:'box',size:[.6,.6,.6],pos:[0,.3,0],color:'#c49a5c'}]});o.g.add(b.root);o.model=b.root;o.size=new THREE.Vector3(.6,.6,.6);}
 if(o.move==='swim'){spec.wat=seaWants(spec,o.by,opts.tap?p:null);const a=Math.random()*TAU;const rr=(POND.rEff||POND.r);if(spec.wat==='sea'){if(o.hostile){o.hostile=false;o.seaWild=true;}}   // (out of everybody's reach in the bay: no fight to walk to, no danger that never ends)
  else o.g.position.set(POND.pos.x+Math.cos(a)*rr*.5,POND.pos.y-(boatName(spec.name)?.02:.15),POND.pos.z+Math.sin(a)*rr*.5);}
 if(o.move==='fly'&&!opts.landed)o.g.position.y+=2.5;
 o.radius=Math.max(.3,Math.max(o.size.x,o.size.z)*.45);
 if(seaIs(o))seaPut(o);   // what belongs to the sea goes into the bay (26-beach.js); where it was saved, if that is still water
 o.hit=new THREE.Mesh(new THREE.BoxGeometry(Math.max(o.size.x,.5),Math.max(o.size.y,.5),Math.max(o.size.z,.5)),new THREE.MeshBasicMaterial({visible:false}));o.hit.position.y=Math.max(o.size.y,.5)/2;o.g.add(o.hit);o.hit.userData.obj=o;
 OBJ.list.push(o);pplDirty();playObj(o,'idle');
 if(!opts.silent){poof(o.g.position.clone(),16,'#ffffff');sfx('magic');}
 saveWorldSoon();return o;
}
function hashStr(t){let h=2166136261;for(const c of String(t))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0;}
function seeded(seed){let a=seed||1;return ()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};}
const LOOKS={hairF:['#2a1a12','#4a2c1a','#6b3f22','#8a4a24','#a8552a','#c8964f','#dcbf86','#e9d6a8','#1a1412','#7a2a1e'],hairM:['#1e1610','#3a2a1c','#5a3a22','#7a5434','#a87a46','#c9a46a','#2a2a2a','#8a8a86'],
 skin:['#f6d2bb','#f0c3a0','#e8b48e','#d9a07a','#c58a62','#a8714c','#8a5a3a','#6e4630','#f3c9b0'],outfitF:['#7a1f2e','#2f4f8a','#3d6b48','#6a3f7a','#1f2a3a','#b8643a','#d7c9a8','#8a2a5a','#2a6a6a'],outfitM:['#5a4632','#3a4a5a','#4a5a3a','#6a3a2a','#2a2a30','#7a6a4a','#3a5a6a'],
 eyes:['#3a6aa8','#4a7a3a','#6a4a2a','#2a2a2a','#5a8aa0','#7a6a3a']};
// fills in a distinct, stable look for anyone the AI didn't fully describe (saved into their spec)
function personLook(spec,fem){const r=seeded(hashStr((spec.name||'')+'|'+(spec.gender||'')+'|'+(spec.personality||'')+'|'+(spec.created||'')));const P=a=>a[Math.floor(r()*a.length)];
 if(!spec.hair_color)spec.hair_color=P(fem?LOOKS.hairF:LOOKS.hairM);if(!spec.skin_tone)spec.skin_tone=P(LOOKS.skin);if(!spec.outfit_color)spec.outfit_color=P(fem?LOOKS.outfitF:LOOKS.outfitM);if(!spec.eye_color)spec.eye_color=P(LOOKS.eyes);
 if(!spec.hair_style)spec.hair_style=fem?(r()<.72?'long':'buns'):(r()<.12?'bald':r()<.7?'long':'buns');
 if(spec.height==null)spec.height=+(fem?.93+r()*.07:.96+r()*.1).toFixed(3);if(spec.build==null)spec.build=+(r()*2-1).toFixed(2);
 if(!fem&&spec.beard==null)spec.beard=r()<.45?+(.3+r()*.7).toFixed(2):0;return spec;}
function buildPersonModel(o,spec){
 const fem=/f/i.test(spec.gender||'')&&!/^m/i.test(spec.gender||'');personLook(spec,fem);
 if(crwLazy(o,spec,fem))return;   // the village is big and there are bodies enough near the camera: this one starts as a stand-in (33-crowd.js)
 const base=fem?ASSETS.female:ASSETS.body;const scn=THREE.SkeletonUtils.clone(base.scene);
 const bones={};scn.traverse(b=>{if(b.isBone)bones[b.name]=b;});
 const hs=spec.hair_style;const hair=hs==='bald'||hs==='buzz'?null:/bun|up|short|tied|bob|pony/i.test(hs)?ASSETS.buns:ASSETS.hair;
 const clothes=fem?ASSETS.fclothes:ASSETS.clothes;
 const cl=g=>g?{scene:THREE.SkeletonUtils.clone(g.scene)}:null;
 const nu=typeof lookBody==='function'&&(()=>{try{return lookBody(scn,bones,spec,fem);}catch(e){try{softErr('looks',e);}catch(_){}LOOK.on=false;return null;}})();
 if(!nu){bindTo(scn,bones,cl(hair));bindTo(scn,bones,cl(clothes));oneSkel(scn);}
 const age=spec.age_stage||'adult';
 if(!nu)styleHuman(scn,{hair:spec.hair_color,brow:fem?spec.hair_color:new THREE.Color(spec.hair_color).multiplyScalar(.8).getStyle(),cut:fem?1.42:1.5,outfit:spec.outfit_color,skinTint:spec.skin_tone,armSkin:spec.skin_tone,eye:spec.eye_color});
 // body shape: women get a slimmer waist, fuller hips and chest, longer legs; men vary from lean to broad
 const adult=age==='adult'||age==='teen',bo=phOn(spec)&&bshOf(spec);const bw=bo?0:+spec.build||0;   // (somebody out of a photograph with a build of their own has it in the body, not in the bones: 96-ink.js)
 if(adult&&fem){if(bones.spine_01)bones.spine_01.scale.set(.9,1,.92);if(bones.pelvis)bones.pelvis.scale.set(1.07,1,1.04);if(bones.spine_03)bones.spine_03.scale.set(1.02,1,1.08);if(bones.neck_01)bones.neck_01.scale.set(.92,1,.92);if(bones.thigh_l){bones.thigh_l.scale.y=1.04;bones.thigh_r.scale.y=1.04;}if(age==='adult'&&!spec.elder){try{const fg=(+spec.age||30)>=20?clamp(+spec.figure||0,-1,1):0,c=bo&&bo.length>2?.75:fg>.1?1+1.5*fg:fg<-.1?.5+.9*fg:.55+.45*((hashStr((spec.name||'her')+'fig')%1000)/1000);const px=1.07+.05*c,pz=1.04+.08*Math.min(c,1.3),cz=1.08+.12*c;if(bones.pelvis)bones.pelvis.scale.set(px,1,pz);if(bones.spine_01)bones.spine_01.scale.set(.9*1.07/px,1,.92*1.04/pz);if(bones.spine_03)bones.spine_03.scale.set(1.02+.01*c,1,cz);if(bones.neck_01)bones.neck_01.scale.set(.92,1,.92*1.08/cz);for(const n of ['clavicle_l','clavicle_r'])if(bones[n])bones[n].scale.x=1-.07*clamp(c,.3,1);for(const n of ['calf_l','calf_r'])if(bones[n])bones[n].scale.set(1.07/px,1,1.04/pz);}catch(e){}}}
 else if(adult&&!fem){const w=1+bw*.07;if(bones.spine_02)bones.spine_02.scale.set(w,1,w);if(bones.spine_03)bones.spine_03.scale.set(1+bw*.06,1,1+bw*.05);}
  // somebody who trains: thicker arms, wider shoulders, a thicker neck (hands and head keep their size). Out of a photograph they have their arms in the body itself: 77-wear.js, wrBody
  if(adult&&spec.buff>0){const own=phOn(spec),f=Math.min(1,+spec.buff)*(own?.5:1),a=own?1:1+.2*f,b=own?1:1+.1*f,c=1+.05*f,n=1+.03*f;for(const s of ['_l','_r']){const cv=bones['clavicle'+s],u=bones['upperarm'+s],l=bones['lowerarm'+s],hd=bones['hand'+s];if(cv)cv.scale.y*=c;if(u)u.scale.set(a,1/c,a);if(l)l.scale.set(b/a,1,b/a);if(hd)hd.scale.set(1/b,1,1/b);}
   if(bones.neck_01){bones.neck_01.scale.x*=n;bones.neck_01.scale.z*=n;if(bones.Head){bones.Head.scale.x/=n;bones.Head.scale.z/=n;}}if(bones.spine_03){bones.spine_03.scale.x*=1+.07*f;bones.spine_03.scale.z*=1+.06*f;if(bo&&bones.neck_01){bones.neck_01.scale.x/=1+.07*f;bones.neck_01.scale.z/=1+.06*f;}}}
 if(adult&&bo){const w=bshArm(bo);if(w>.002)for(const n of ['upperarm_l','upperarm_r']){const u=bones[n];if(u)u.position.multiplyScalar(1+w/Math.max(.05,u.position.length()));}}
 const k=grwO(o,spec);o.__gk=k;scn.scale.setScalar(k*(adult?(+spec.height||1):1));if(k<1&&bones.Head)bones.Head.scale.setScalar(1+(1-k)*.55);
 if(!nu&&!fem&&adult&&spec.beard>0){try{const bm=buildBeard(scn);if(bm){bm.visible=true;setBeardMesh(bm,spec.beard);bm.material.color.copy(new THREE.Color(spec.hair_color)).multiplyScalar(.85);}}catch(e){}}
 scn.position.y=.03*k;o.g.add(scn);o.model=scn;o.size=new THREE.Vector3(.6,1.8*k*(+spec.height||1),.4);o.human=true;o.ageStage=age;o.fem=fem;
 o.mixer=new THREE.AnimationMixer(scn);o.clips=CH.clips;o.amap={idle:'Idle_Loop',walk:'Walk_Loop',run:'Jog_Fwd_Loop',dash:'Run_Loop',attack:'Punch_Jab',death:'Death01',hit:'Hit_Chest',talk:'Idle_Talking_Loop',dance:'Dance_Loop',sit:'Sitting_Idle_Loop',sitTalk:'Sitting_Talking_Loop',work:'Fixing_Kneeling',chop:'Sword_Attack',crouch:'Crouch_Idle_Loop',pick:'PickUp_Table',interact:'Interact',lie:'Death01',flail:'Jump_Loop',chop2:'TreeChopping_Loop',water:'Farm_Watering',harvest:'Farm_Harvest',plant:'Farm_PlantSeed',fold:'Idle_FoldArms_Loop',eat:'Consume',nod:'Yes',no:'Idle_No_Loop',getup:'LayToIdle',lantern:'Idle_Lantern_Loop'};
}
// walking, jogging or running: by how fast they really go. Whoever is in a hurry sets off walking, breaks into a jog, and walks the last step again
function moveKind(o){const A=o.amap;if(!A||!A.run)return 'walk';if(!o.person)return o.run?'run':'walk';const v=o.curSpeed||0,s=o.model?o.model.scale.x:1,n=o.curA,j=n==='Jog_Fwd_Loop'||n==='Run_Loop';
 if(A.dash&&v>(n==='Run_Loop'?3.5:4)*s)return 'dash';return v>(o.run&&o.run!==2?(j?1:1.3):(j?1.65:1.95))*s?'run':'walk';}
function playObj(o,kind,once){if(!o.mixer||!o.clips)return;const name=(o.amap&&o.amap[kind])||(o.amap&&o.amap.idle);const c=name&&o.clips[name];if(!c)return;if(o.curA===name&&!once)return;
 const a=o.mixer.clipAction(c);a.reset();a.timeScale=1;a.setLoop(once?THREE.LoopOnce:THREE.LoopRepeat,Infinity);a.clampWhenFinished=!!once;a.play();if(o.act&&o.act!==a)o.act.crossFadeTo(a,.3,false);o.act=a;o.curA=name;}
function removeObj(o,fx=true){o.alive=false;pplDirty();const i=OBJ.list.indexOf(o);if(i>=0)OBJ.list.splice(i,1);if(fx)poof(o.g.position.clone().add(new THREE.Vector3(0,.4,0)),14,'#ffffff');scene.remove(o.g);saveWorldSoon();}
function damageObj(o,d,src){if(!o.alive)return;o.hp-=d;o.flash=.3;if(o.person||/animal|monster|creature|dino|enemy|beast/i.test((o.spec&&o.spec.category)||''))blood(o.g.position.clone().add(new THREE.Vector3(0,(o.size?o.size.y:1)*.6,0)),10);playObj(o,'hit',true);
 if(o.hp<=0){o.alive=false;o.dying=1.6;pplDirty();playObj(o,'death',true);sfxAt('thud',.8,o.g.position);if(o.person)try{scoreSting('death');}catch(e){}
  const nm=o.spec.name||'it';
  if(src==='lightning'){addEvent('The visitor destroyed the '+nm+' with lightning.');try{if(o.person||(o.creature&&!o.hostile)){addGrudge('god','killed '+nm,o.person?6:3);addMajor('The god killed '+nm+' with lightning.');}}catch(e){}}
  else if(src==='storm')addEvent('The storm destroyed the '+nm+'.');
  else if(src==='fall')addEvent((o.person?nm:'The '+nm)+' died from a bad fall.');
  else if(src==='sword'||!src)addEvent('Job defeated '+(o.person?'':'the ')+nm+' in a fight.');
  if(o.hostile&&src!=='lightning'){setEmotion('proud',2,90);S.needs.fun=Math.min(100,S.needs.fun+15);stat('victories');
   setTimeout(()=>{if(!reactAI('Job just defeated '+(o.spec.name?'the '+o.spec.name:'the enemy')+' in a sword fight.',.2))say(pick(['Ha! Not today.','That… was terrifying. And awesome.','Victory!']));Q(A.g('cheer'));},900);}
  setTimeout(()=>removeObj(o),2200);}
}
const RIDE_POS=new THREE.Vector3();
const _ofr=new THREE.Frustum(),_ofm=new THREE.Matrix4(),_osph=new THREE.Sphere(new THREE.Vector3(),1.4);
function floorsApart(a,b){const fa=a&&a.__rise?a.__rise.f:0,fb=b&&b.__rise?b.__rise.f:0;return fa!==fb;}   // on different floors of a tower (41-tower.js): they share a spot on the ground, not a room
function objCamD2(o){const p=o.g.position,c=camera.position,dx=c.x-p.x,dy=c.y-p.y-o.model.position.y,dz=c.z-p.z;return dx*dx+dy*dy+dz*dz;}   // somebody drawn high above where they stand (on a floor of a tower)
/* ---------- a crowd: whoever is nearest the eye gets the full treatment, the rest get by on less ----------
   A few times a second everyone who is animated is ranked by distance from the eye. Each then carries:
   _rk rank among all (0 = nearest), _cd squared distance to the eye, _tr tier among those on screen (0 every frame,
   1 every 2nd, 2 every 3rd, 3 every 4th), _far true = casts no shadow, _vis on screen this frame,
   _pf 1 on a frame their animation moved on (hand-made poses and built bodies follow that beat), _bw 1 while their bones are up to date,
   _on false while nothing of them is drawn, _slow true while they are out of sight and unhurried (THRONG.slow=false puts everyone back on every frame). */
const THRONG={t:0,f:0,list:[],cast:MOBILE?14:48,tier:MOBILE?[30,70,120]:[60,120,200],ev:[1,2,3,4],ev30:[1,1,2,3],slow:true,read:0};   // (ev30: the steps used while the game draws 30 frames a second, so a tier still moves about as often as it would at 60)
const SLOWS=MOBILE?.095:.06;   // how long somebody out of the picture waits between two steps
// held, thrown, ridden, carried, hurt, dying, talking with Job or in someone's arms: always every frame
function throngBusy(o){return !!(o.held||o.air||KS.riding===o||o.talking||o.carried||o.__pair||o.vpose||o.downT||o.dying>0||o.flash>0);}
function throngRank(){THRONG.t=RT+.25;const L=THRONG.list,B=THRONG.tier;L.length=0;
 for(const o of OBJ.list){if(!o.mixer||!o.g)continue;if(o._ph==null)o._ph=(Math.random()*24)|0;o._cd=o.model&&o.model.position.y>1?objCamD2(o):camera.position.distanceToSquared(o.g.position);L.push(o);if(o.model&&o._cm!==o.model)throngHook(o);
  if(!o._fc){o._fc=1;o.g.traverse(m=>{if(m.isSkinnedMesh&&m.geometry){const gm=m.geometry;if(!gm.userData.bigBS){if(!gm.boundingSphere)gm.computeBoundingSphere();gm.boundingSphere.radius*=1.8;gm.userData.bigBS=1;}m.frustumCulled=true;}});}}
 L.sort((a,b)=>a._cd-b._cd);let seen=0;
 for(let i=0;i<L.length;i++){const o=L[i];o._rk=i;
  // shadows: only the nearest few throw one, and nobody past 20 m; whoever already has one keeps it a little longer, so it does not flicker
  const far=!(o._cd<400&&i<THRONG.cast+(o._far===false?3:0));if(o._far!==far){o._far=far;o.g.traverse(m=>{if(m.isMesh)m.castShadow=!far&&!m.userData.nosh;});}
  let tr=0;while(tr<3&&seen>=B[tr]+(o._tr<=tr?4:0))tr++;o._tr=tr;if(o._vis!==false)seen++;}}
// the bones only need walking through when the pose changed. A body that did nothing since is left alone; a built body's hidden bones are only walked when its pose is read
function throngHook(o){const m=o.model;o._cm=m;o._bw=0;o._mw=new THREE.Matrix4();o._fl=null;o._bk=0;m.__cv=1;
 m.updateMatrixWorld=function(force){if(this.matrixAutoUpdate)this.updateMatrix();if(this.parent===null)this.matrixWorld.copy(this.matrix);else this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix);this.matrixWorldNeedsUpdate=false;
  const c=this.children,quick=LMB.on&&!window.__noLimbs;let F=o._fl,n=c.length;if(o._cm!==this){for(let i=0;i<c.length;i++)c[i].updateMatrixWorld(true);o._bv=(o._bv|0)+1;return;}
  if(quick){if(!F||this.__cv!==0||((THRONG.f+(o._ph|0))&255)===0&&!o._bw)n=-1;else n=F.length;}else if(F)for(let i=0;i<F.length;i++)n+=F[i].children.length;   // (87-limbs.js is told when something is put on or taken off; and looks for itself now and then)
  if(!F||n!==F.length){F=o._fl=[];this.__cv=0;let bk=0;this.traverse(x=>{if(x===m)return;F.push(x);if(!x.isBone&&x.parent.isBone)bk++;if(x.isSkinnedMesh&&x.skeleton)x.skeleton.__bnO=o;});o._bk=bk;o._bw=0;if(quick)limbsMake(this);else this.__lm=null;}   // something was put in a hand or taken off: look again
  const quiet=(o.pp?!o._bk:!this.visible||!o.g.visible)&&!THRONG.read;   // nothing to see hangs on these bones; or nothing of this body is drawn at all just now (out of the picture, indoors): its bones wait until it is, or until someone asks for its pose
  if(o._bw){const a=this.matrixWorld.elements,b=o._mw.elements;let same=true;for(let i=0;i<16;i++)if(a[i]!==b[i]){same=false;break;}if(same)return;}
  if(quiet)return;
  if(quick&&this.__lm)limbsRun(this.__lm);else for(let i=0;i<c.length;i++)c[i].updateMatrixWorld(true);o._mw.copy(this.matrixWorld);o._bw=1;o._bv=(o._bv|0)+1;};}   // (_bv counts how often the bones moved: 82-bones.js)
// who stands where, in 1 m squares, written down once a frame: making room for each other is then a look at the squares around you, not at the whole village
const NEARBY={head:null,next:new Int16Array(8192),who:[],used:[],out:[],kx:0,kz:0,kn:0,ok:0};
function nearFill(){const G=NEARBY,H=G.head||(G.head=new Int16Array(512*512).fill(-1)),U=G.used,W=G.who,L=OBJ.list;for(let i=0;i<U.length;i++)H[U[i]]=-1;U.length=0;W.length=0;G.ok=0;
 // last in the list first, so each square hands its people back in list order
 // (who there is, and the place each stands, come from a list kept ready in 33-crowd.js: with thousands of people, asking each one every frame is what cost the time)
 const N=nearList(),Q=N.q,P=N.p;
 for(let i=Q.length-1;i>=0;i--){const p=P[i],cx=Math.floor(p.x)+256,cz=Math.floor(p.z)+256;if(!(cx>=0&&cx<512&&cz>=0&&cz<512)||W.length>=8192)continue;
  const k=cx*512+cz,n=W.length;W.push(Q[i]);G.next[n]=H[k];if(H[k]<0)U.push(k);H[k]=n;}}
// the people around a spot, in the order they stand in the list (so the pushing comes out the same as going through everyone). n squares each way: 1 reaches a metre, 2 reaches two
// (m, worked out in one go and always a whole number: with "n=n||1" an iPhone's engine gave this function up as hopeless on every single call, some 4,000 times a second)
function nearPeople(x,z,n){const m=n===undefined?1:n|0||1,G=NEARBY,out=G.out,H=G.head,W=G.who,ix=Math.floor(x)+256,iz=Math.floor(z)+256;if(G.ok&&G.kx===ix&&G.kz===iz&&G.kn>=m)return out;   // asked a moment ago from the same square
 out.length=0;G.kx=ix;G.kz=iz;G.kn=m;G.ok=1;if(!H)return out;
 for(let a=-m;a<=m;a++){const cx=ix+a;if(!(cx>=0&&cx<512))continue;for(let b=-m;b<=m;b++){const cz=iz+b;if(!(cz>=0&&cz<512))continue;
   for(let i=H[cx*512+cz];i>=0;i=G.next[i]){const q=W[i];let j=out.length;out.push(q);while(j>0&&out[j-1]._li>q._li){out[j]=out[j-1];j--;}out[j]=q;}}}
 return out;}
// bring one person's bones up to date right now (for whoever is about to read where a bone is)
function throngBones(o){o.g.updateWorldMatrix(true,false);if(!o.model)return;THRONG.read++;try{o.model.updateMatrixWorld(true);}finally{THRONG.read--;}}
function updObjects(dt0){
 _ofm.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);_ofr.setFromProjectionMatrix(_ofm);THRONG.f++;if(RT>=THRONG.t||RT<THRONG.t-1)throngRank();nearFill();const TE=coolPaced()&&COOL.rate<=30?THRONG.ev30:THRONG.ev,L=crwSteps(dt0);for(let i=0;i<L.length;i++)obStep(L[i],dt0,TE);}
/* what of them is seen, and their animation */
function obSee(o,dt,TE){o._mt=(o._mt||0)+dt;_osph.center.copy(o.g.position);if(o.model&&o.model.position.y>1)_osph.center.y+=o.model.position.y;const dc=camera.position.distanceTo(_osph.center);_osph.center.y+=.9;const vis=_ofr.intersectsSphere(_osph),hid=o.__bhd?bhdHid(o):!!o.__rise&&hrAbove(o);o._vis=vis;   // (hid: behind the closed walls of a house, 80-inside.js, or of a tower, 41-tower.js)
   let ev=(!vis||hid||!o.g.visible)?(o._on===false?16:dc>10?8:4):Math.max(TE[o._tr||0],dc>75?3:dc>42?2:1);if(ev>1&&throngBusy(o))ev=1;else if(ev<4&&o._zz&&o.lifeAnim==='lie'&&!throngBusy(o))ev=4;   // nothing of them drawn: the animation only ticks over
   {const sl=THRONG.slow&&(ev>=4||MOBILE&&dc>38&&ev>1)&&o.person&&o.alive&&!o.hostile&&(o.g.position.x-KS.pos.x)**2+(o.g.position.z-KS.pos.z)**2>25;if(sl&&!o._slow)o._ld=(o._ld||0)+(o._ph&3)*.015;o._slow=sl;}
   // one look decides it for the whole body: out of sight (with room to spare) and throwing no shadow, nothing of them is handed to the renderer. A built body's hidden bones are never handed over
   if(o.person&&o.model){const h=(o.size&&o.size.y)||1.8;_osph.center.y+=h*.5-.9;_osph.radius=Math.max(1.6,h*.75)+.6+dc*.18;const on=(ev===1||!o._far||_ofr.intersectsSphere(_osph))&&!hid;_osph.radius=1.4;o._on=on;
    const mv=on&&!(o.pp&&o._fl&&!o._bk&&o._cm===o.model);if(o.model.visible!==mv)o.model.visible=mv;if(o.pp&&o.pp.H&&o.pp.H.visible!==on)o.pp.H.visible=on;}
   if((THRONG.f+(o._ph||0))%ev===0){mxStep(o.mixer,Math.min(o._mt,.25));o._mt=0;o._pf=1;o._bw=0;}else o._pf=0;}
/* procedural limb animation for primitive builds. Which limb is which is read from its name once, not again in every picture */
function obKinds(G){const L=[];for(const k in G){let c=0,s=0;
  if(/leg/i.test(k)){c=1;s=/(FL|BR|L$)/.test(k.replace('leg',''))?0:Math.PI;}
  else if(/arm/i.test(k)){c=2;s=/L$/.test(k)?Math.PI:0;}
  else if(/wing/i.test(k)){c=3;s=/L$/.test(k)?1:-1;}
  else if(/tail/i.test(k))c=4;
  else if(/wheel/i.test(k))c=5;
  else if(/prop|rotor/i.test(k)){c=6;s=/rotor/.test(k)?25:0;}
  else if(/head/i.test(k))c=7;
  if(c)L.push({c,s,g:G[k]});}return {G,L};}
function obLimbs(o,dt){if(o.__pet&&o.__pet.po===T)return;let Q=o.__lmb;if(!Q||Q.G!==o.groups)Q=o.__lmb=obKinds(o.groups);const L=Q.L,mv=o.moving;
 for(let i=0;i<L.length;i++){const e=L[i],r=e.g.rotation,c=e.c;
  if(c===1)r.x=mv?Math.sin(T*(o.speed||1)*5+e.s)*.5:0;
  else if(c===2)r.x=mv?Math.sin(T*(o.speed||1)*5+e.s)*.4:0;
  else if(c===3)r.z=Math.sin(T*(o.move==='fly'?9:2))*(o.move==='fly'?.7:.1)*e.s;
  else if(c===4)r.y=Math.sin(T*4)*.35;
  else if(c===5)r.x=((r.x+dt*(o.curSpeed||0)*3)%6.2832)||0;
  else if(c===6){r.z=(r.z+dt*25)%6.2832;r.y=(r.y+dt*e.s)%6.2832;}
  else r.x=Math.sin(T*1.3+o.id)*.08;}}
/* whoever or whatever stays where it is */
function obRest(o,p,dt){if(o.spec.category==='food'||o.spec.category==='item'){const gy=gY(p.x,p.z);if(p.y>gy+.01){o.vy=(o.vy||0)-9.8*dt;p.y=Math.max(gy,p.y+o.vy*dt);}}else if(o.person&&!o.seated&&!o.carried&&!isBaby(o)&&(p.x!==o._hx||p.z!==o._hz)){o._hx=p.x;o._hz=p.z;p.y=gY(p.x,p.z);}}
/* somebody hostile near Job: they come at him, or strike (true: that was all this time) */
function obHostile(o,p,dJob,jx,jz){
   const reach=o.radius+.75;
   if(dJob>reach){o.target=new THREE.Vector3(KS.pos.x,0,KS.pos.z);o.run=true;}
   else{o.target=null;o.moving=false;o.g.rotation.y=Math.atan2(jx,jz);if(o.t<=0){o.t=Rn(1.4,2.2);playObj(o,'attack',true);setTimeout(()=>{if(o.alive&&KS.mode==='normal'&&Math.hypot(KS.pos.x-o.g.position.x,KS.pos.z-o.g.position.z)<reach+.4)jobHit(o);},450);}return true;}
   return false;}
/* nothing to do: where to next */
function obIdle(o,p,dJob,jx,jz){
   o.t=Rn(4,9);o.run=false;
   if(o.move==='swim'){if(seaIs(o))o.target=seaWander(o,p);else{const a=Math.random()*TAU,r=Math.random()*POND.r*.7;o.target=new THREE.Vector3(POND.pos.x+Math.cos(a)*r,0,POND.pos.z+Math.sin(a)*r);}}
   else if(o.person&&!o.hostile){const a=Math.random()*TAU;o.target=new THREE.Vector3(KS.pos.x+Math.cos(a)*Rn(1.6,3.5),0,KS.pos.z+Math.sin(a)*Rn(1.6,3.5));if(Math.random()<.35)o.target=null;}
   else if(!o.person&&beastIdle(o,p,dJob)){}
   else if(o.spec.temperament==='friendly'&&Math.random()<.4){o.target=new THREE.Vector3(KS.pos.x+Rn(-2,2),0,KS.pos.z+Rn(-2,2));}
   else if(o.spec.temperament==='shy'&&dJob<4){o.target=p.clone().sub(new THREE.Vector3(jx,0,jz).setLength(4));o.run=true;}
   else if(Math.random()<.65){const [x,z]=diskPointR(1,12);o.target=new THREE.Vector3(x,0,z);}else o.target=null;}
/* on their way somewhere */
function obGo(o,p,dt){const d=new THREE.Vector3(o.target.x-p.x,0,o.target.z-p.z);const dist=d.length();
   if(o._tg!==o.target){o._tg=o.target;o._bd=dist;o._bt=T;}else if(dist<o._bd-.15){o._bd=dist;o._bt=T;}else if(T-o._bt>2.4){o.target=null;o.moving=false;o._tg=null;}
   if(o.target)
   if(dist<.3+o.radius*.5){o.target=null;o.moving=false;}
   else{if(o.__via&&!o.person){const v=o.__via;if(T>v.t||Math.hypot(v.x-p.x,v.z-p.z)<.4)o.__via=v.nx||null;else{d.x=v.x-p.x;d.z=v.z-p.z;o._bt=T;}}d.normalize();if(o.person||o.human||(o.move!=='swim'&&o.move!=='fly'))steerAround(p,d,Math.min(.45,(o.radius||.3)*.7),o.target);if(o.person){o.curSpeed=npcWalk(o,p,d,dist,o._crw&&dt>.25?.25:dt);}else{const v0=(o.run?o.speed*1.8:o.speed)*(o.hostile?1:o.__pace||1);let sp=Math.min(dist,v0*dt);if(o.__wait>T)sp=0;const hd=o.g.rotation.y,hx=Math.sin(hd),hz=Math.cos(hd),al=hx*d.x+hz*d.z;if(o.move!=='swim'&&o.move!=='fly'){sp*=clamp(.35+al,.15,1);const mx=hx+d.x*.8,mz=hz+d.z*.8,ml=Math.hypot(mx,mz)||1;p.x+=mx/ml*sp;p.z+=mz/ml*sp;}else{p.x+=d.x*sp;p.z+=d.z*sp;}   /* a body turns, then goes: it does not slide sideways */
    o.curSpeed=v0;const want=Math.atan2(d.x,d.z);o.g.rotation.y+=wrapA(want-o.g.rotation.y)*Math.min(1,dt*5);}o.moving=!(o.__wait>T);o._yawT=null;if(o.human&&o.act&&(o.curA==='Walk_Loop'||o.curA==='Jog_Fwd_Loop'||o.curA==='Run_Loop'))o.act.timeScale=legPace(o.curA,o.curSpeed,o.model?o.model.scale.x:1);}}
/* standing: a look at Job who comes by, or a turn to where they mean to look */
function obTurn(o,p,dt,dJob){if(!o._yawT&&o._yawT!==0&&dJob<2.6&&!o.talking&&T>(o._lookUntil||0)&&Math.sin(T*.23+o.id)>.2&&o.lifeAnim!=='lie'&&!(o.life&&/work|sleep/.test(o.life.act||''))){o._yawT=Math.atan2(KS.pos.x-p.x,KS.pos.z-p.z);o._lookUntil=T+5;}
   if(o._yawT!=null){const dy=wrapA(o._yawT-o.g.rotation.y);o.g.rotation.y+=dy*Math.min(1,dt*4);if(Math.abs(dy)<.01){o.g.rotation.y=o._yawT;o._yawT=null;}}}
/* out of walls, things and each other */
function obPush(o,p){if(o.moving||!(RT<o._qt)||p.x!==o._qx||p.z!==o._qz){const x0=p.x,z0=p.z;pushOut(p,Math.min(.45,(o.radius||.3)*.7),o,o.target?o.target.x:null,o.target?o.target.z:null);{const dl=Math.hypot(p.x-LAKE.pos.x,p.z-LAKE.pos.z),lim=LAKE.r+.3;if(dl<lim&&dl>1e-3){p.x=LAKE.pos.x+(p.x-LAKE.pos.x)*lim/dl;p.z=LAKE.pos.z+(p.z-LAKE.pos.z)*lim/dl;}}
    if(p.x===x0&&p.z===z0){o._qx=x0;o._qz=z0;o._qt=RT+.45;}else o._qt=0;}   // whoever stands still where nothing is in the way is not measured against every wall again on the next frame
   if(!o.person)critApart(o,p);if(o.person&&!o.talking)npcSeparate(o);if(o.person&&!o.talking&&!(o.hostile&&KS.mode==='normal')){const dx=p.x-KS.pos.x,dz=p.z-KS.pos.z,d=Math.hypot(dx,dz);if(d<.6&&d>1e-4){const k=(.6-d)/d*.5;p.x+=dx*k;p.z+=dz*k;}}
   if(o.person){const N=nearPeople(p.x,p.z);for(let i=0;i<N.length;i++){const q=N[i];if(q===o||!q.alive||!q.person||q.dying>0||floorsApart(o,q))continue;const dx=p.x-q.g.position.x,dz=p.z-q.g.position.z,d=Math.hypot(dx,dz);if(d<.55&&d>1e-4){const k=(.55-d)/d*.5;p.x+=dx*k;p.z+=dz*k;}}}}
/* in the pond */
function obSwim(o,p){const dd=Math.hypot(p.x-POND.pos.x,p.z-POND.pos.z);const pr=(POND.rEff||POND.r);if(dd>pr*.8){p.x=POND.pos.x+(p.x-POND.pos.x)*pr*.8/dd;p.z=POND.pos.z+(p.z-POND.pos.z)*pr*.8/dd;}p.y=POND.frozen?POND.m.position.y+.03:POND.m.position.y-.12+Math.sin(T*2+o.id)*.03;}
/* which movement they show */
function obShow(o,p){if(o.moving)playObj(o,flySoar(o,p)?'swim':(o.moveAnim&&o.amap&&o.amap[o.moveAnim]&&o.clips&&o.clips[o.amap[o.moveAnim]])?o.moveAnim:moveKind(o));else{let k=o.lifeAnim||'idle';if(k==='talk'&&T>(o.speakUntil||0)&&o.life&&(o.life.act==='social'||o.life.act==='visit'))k=Math.sin(T*.7+o.id)>.2?'talk':(Math.sin(T*.37+o.id*3)>0?'nod':'idle');if(k==='idle'&&o.amap&&o.amap.fold&&Math.sin(T*.05+o.id*2.3)>.55)k=(W.night>.5&&Math.sin(o.id*5.1)>0)?'lantern':'fold';if(k==='sit'&&o.speakUntil>T)k='sitTalk';const nm=o.amap&&o.amap[k];if(!(o.lifeOnce&&o.curA===nm))playObj(o,k,!!o.lifeOnce&&(k==='lie'||k==='getup'));}}
/* back upright after a fall */
function obRight(r,dt){const k39=Math.pow(.002,dt);r.x*=k39;r.z*=k39;if(Math.abs(r.x)<.004)r.x=0;if(Math.abs(r.z)<.004)r.z=0;}
/* One step of one of them. (All of this used to stand in one long loop inside updObjects. An iPhone's engine compiles a function for speed from what it has seen of it, and when one of the
   people does something new it goes back to the slow way until that call is over: in one loop for everybody that was the rest of the village, nearly every picture. So each person is a call
   of their own, and what only some of them do stands by itself) */
function obStep(o,dt,TE){if(o.__bad>40&&RT%5>.1)return;OBJ.__cur=o;
  if(o.mixer)obSee(o,dt,TE);
  if(o.flash>0){o.flash-=dt;o.g.position.x+=Math.sin(T*90)*.004;}
  if(o.dying>0){o.dying-=dt;if(!o.mixer)o.g.scale.multiplyScalar(.97);return;}
  if(!o.alive)return;
  if(o.oheld||o.oair){objPhys(o,dt);return;}
  if(o.held||o.air||o.downT){npcPhys(o,dt);return;}if(o.person&&!o.carried&&(o.g.rotation.x||o.g.rotation.z))obRight(o.g.rotation,dt);
  // out of sight, away from Job and minding their own business: they think and walk about ten times a second (fifteen on a computer), and on a phone those who are seen from far off, where a step is a dot or so on the screen, on every other frame, in steps as long as the time that passed
  // ...and whoever is only a stand-in (33-crowd.js) in coarser steps still: five a second while walking, one a second while staying put. Their turns are
  // handed out by crwSteps(), which leaves them out of this loop altogether on the frames in between
  if(o._slow){if(o._crw){if(o._ld>0)dt=o._ld;o._ld=0;}else{if((o._ld=(o._ld||0)+dt)<(o._vis?.06:SLOWS))return;dt=Math.min(o._ld,.14);o._ld=0;}}else if(o._ld){dt=Math.min(dt+o._ld,.1);o._ld=0;}
  o.t-=dt;const p=o.g.position;
  const jx=KS.pos.x-p.x,jz=KS.pos.z-p.z,dJob=Math.sqrt(jx*jx+jz*jz);
  if(o.groups)obLimbs(o,dt);
  if(KS.riding===o)return;
  if(o.__lf&&hrLift(o,dt))return;                       // in the lift of a tower (41-tower.js)
  if(o.move==='swim'&&o.spec.wat==='sea'&&(o.spec.edible||o.spec.category==='structure'||o.spec.category==='item')&&seaIs(o)){seaKeep(o,p);return;}
  if(o.move==='none'||o.spec.edible||o.spec.category==='structure'||o.spec.category==='item'){obRest(o,p,dt);return;}
  // AI behaviors
  if(o.talking){o.moving=false;o.g.rotation.y=Math.atan2(KS.pos.x-p.x,KS.pos.z-p.z);playObj(o,T<(o.speakUntil||0)?'talk':'idle');return;}
  if(o.hostile&&KS.mode==='normal'&&dJob<14){if(obHostile(o,p,dJob,jx,jz))return;}
  else if(o.person&&!o.hostile&&o.ageStage!=='baby'&&npcTick(o,dt)){}
  else if(o.t<=0)obIdle(o,p,dJob,jx,jz);
  if(o.target)obGo(o,p,dt);else o.moving=false;
  if(!o.moving&&o.person&&!o.seated)obTurn(o,p,dt,dJob);
  if(o.move!=='swim'&&(o.move!=='fly'||o.person)&&!o.spec.visitorHold&&!o.seated&&o.lifeAnim!=='lie')obPush(o,p);
  if(!o.__sea&&!seaIs(o))bchFix(p);
  if(seaIs(o))seaKeep(o,p);else if(o.move==='swim')obSwim(o,p);
  else if(o.move==='fly'){const u=flyUp(o,p,dJob);p.y=lerp(p.y,gY(p.x,p.z)+u+(u>1?Math.sin(T*1.5+o.id)*.3:0),Math.min(1,dt*(u?2:4)));}
  else p.y=(p.x===o._hx&&p.z===o._hz&&RT<o._ht)?o._hy:(o._hx=p.x,o._hz=p.z,o._ht=RT+.5,o._hy=gY(p.x,p.z));   // whoever has not stirred stands on the ground they stood on a moment ago
  if(!o.flash||o.flash<=0)obShow(o,p);
}
/* ---------- collisions: people and creatures walk around solid things instead of through them ---------- */
const COL={list:[],t:-1};
function solidObstacles(){if(RT<COL.t)return COL.list;COL.t=RT+.4;const L=[{x:OAK.x,z:OAK.z,r:.8},{x:CAMP.pos.x,z:CAMP.pos.z,r:.62,s:1},{x:CAMP.block.x,z:CAMP.block.z,r:.3,s:1}];
 for(const q of CAMP.seats){const ax=Math.cos(q.yaw),az=-Math.sin(q.yaw);for(const k of [-.42,0,.42])L.push({x:q.p.x+ax*k,z:q.p.z+az*k,r:.2,s:1});}
 if(CAMPV.n>0)for(const k of [-.25,.25])L.push({x:CAMP.block.x+.35+k,z:CAMP.block.z-.88,r:.36,s:1});
 if(BENCH.pos)L.push({x:BENCH.pos.x,z:BENCH.pos.z,r:.6});
 for(const h of HOMES.values())L.push({x:h.pos.x,z:h.pos.z,r:(h.lvl>=3?1.15:1)*(h.f||1),s:1});
 for(const o of OBJ.list){if(!o.alive||o.dying>0||o.person||KS.riding===o||(o.move&&o.move!=='none')||o.spec.edible||o.spec.holdable||o.spec.category==='food')continue;
  if(o._colR==null||RT>(o._colT||0)){o._colT=RT+8;const b=new THREE.Box3().setFromObject(o.g),sz=b.getSize(new THREE.Vector3());o._colH=sz.y;o._colR=Math.min(3,Math.max(sz.x,sz.z)*.42);}
  if(o._colH<.45||o._colR<.18)continue;L.push({x:o.g.position.x,z:o.g.position.z,r:o._colR,o,f:o.__sol?1:0});}   // f: its real shape is known (29-solid.js), nobody is kept out by the round spot any more
 COL.list=L;return L;}
// the same list sorted into 2 m squares: a walker looks at what stands near enough to matter, not at every wall in the village. (The list is written anew more than twice a second, but nearly always with the very same things in it: then the squares are the same too)
const _colNone=[];
function colSame(A,B){if(A.length!==B.length)return false;for(let i=0;i<A.length;i++){const a=A[i],b=B[i];if(a!==b&&(!a||!b||a.x!==b.x||a.z!==b.z||a.r!==b.r||a.f!==b.f||a.o!==b.o||a.s!==b.s||a.h!==b.h))return false;}return true;}
function colGrid(L){const P=COL.gl;if(P&&P!==L&&P.__g&&P.__g.n===P.length&&colSame(P,L)){L.__g=P.__g;COL.gl=L;return L.__g;}COL.gl=L;const G=L.__g={n:L.length,m:new Map(),bad:0};for(let i=0;i<L.length;i++){const c=L[i];if(!c||!isFinite(c.x+c.z+c.r)||c.r>40){G.bad=1;break;}colPut(G.m,c);}return G;}
function colPut(M,c){const R=Math.hypot(c.r+2.2,c.r+.6)+.1,x1=Math.floor((c.x+R)/2),z0=Math.floor((c.z-R)/2),z1=Math.floor((c.z+R)/2);
 for(let a=Math.floor((c.x-R)/2);a<=x1;a++)for(let b=z0;b<=z1;b++){const k=(a+4096)*8192+b+4096;let q=M.get(k);if(!q)M.set(k,q=[]);q.push(c);}}
function colNear(L,x,z){let G=L.__g;if(!G||G.n!==L.length)G=colGrid(L);
 return G.bad?L:G.m.get((Math.floor(x/2)+4096)*8192+Math.floor(z/2)+4096)||_colNone;}
function pushOut(p,rad,skip,tx,tz){const S=solidObstacles(),L=rad>.45?S:colNear(S,p.x,p.z);for(let i=0;i<L.length;i++){const c=L[i];if(c.f||c.o&&c.o===skip)continue;const dx=p.x-c.x,dz=p.z-c.z,d=Math.hypot(dx,dz),m=c.r+rad;if(d>=m)continue;
  let mm=m;if(tx!=null){const tg=Math.hypot(tx-c.x,tz-c.z);if(tg<m-.02){mm=tg-.03;if(d>=mm)continue;}}   // walking right up to it on purpose: as close as the spot itself, no deeper
  if(d<1e-4){p.x+=mm;continue;}const k=(mm-d)/d;p.x+=dx*k;p.z+=dz*k;
  if(tx!=null){const tdx=tx-p.x,tdz=tz-p.z,side=Math.sign(-dz*tdx+dx*tdz)||1;p.x+=(-dz/d)*side*.015;p.z+=(dx/d)*side*.015;}}
 if(!(skip&&!skip.person))solPush(p,Math.min(rad,.24),tx,tz,.09);}
function collideJob(){if(KS.mode!=='normal'||KS.riding||KS.base==='sit'||KS.base==='lie'||KS.seat)return;const c=KS.cur;const tx=c&&c.t==='walk'?c.x:null,tz=c&&c.t==='walk'?c.z:null;const p=KS.pos;
 pushOut(p,.3,null,tx,tz);
 // (the people around him, from the squares of who stands where: not the whole village)
 for(const o of nearPeople(p.x,p.z,1).slice()){if(!o.alive||!o.person||o.carried||o.talking||o===KS.fight||o.dying>0||(o.__rise&&o.__rise.f))continue;const op=o.g.position,dx=p.x-op.x,dz=p.z-op.z,d=Math.hypot(dx,dz);
  if(d<.6&&d>1e-4&&!(tx!=null&&Math.hypot(tx-op.x,tz-op.z)<1.2)){const k=(.6-d)/d*.5;p.x+=dx*k;p.z+=dz*k;}}}
function jobHit(o){if(KS.mode!=='normal')return;try{bodyAdd('dirt',.08);if(Math.random()<.12)addScar('a fight with '+((o&&o.spec&&o.spec.name)||'a beast'));}catch(e){}sfxJ('hit');if(!ARMOR.on||Math.random()<.3)blood(bodyCenter(),ARMOR.on?5:12);lockAnim('Hit_Chest',.45,{once:true,fade:.08});S.needs.comfort=Math.max(0,S.needs.comfort-(ARMOR.on?4:9));S.needs.energy=Math.max(0,S.needs.energy-2);stat('hitsTaken');
 KS.hurtCount=(KS.hurtCount||0)+1;if(!ARMOR.on)S.health=Math.max(0,(S.health||100)-6);else S.health=Math.max(0,(S.health||100)-2);
 if(!KS.fight&&o.alive)startFight(o);setEmotion(KS.hurtCount>4?'scared':'angry',2,40);}

/* ---------- Job uses objects ---------- */
function approach(o,dist){const p=o.g.position;const d=new THREE.Vector3(KS.pos.x-p.x,0,KS.pos.z-p.z);if(d.lengthSq()<.01)d.set(0,0,1);d.setLength(o.radius+(dist||.55));return [p.x+d.x,p.z+d.z];}
function useObject(o,how){if(how==='romance'){setTimeout(()=>openRomance(o),50);return true;}
 if(!o||!o.alive||KS.mode!=='normal')return false;
 if(KS.sleeping)KS.sleeping=false;
 const nm=o.spec.name||'thing';KS.nextAuto=T+30;
 switch(how){
  case 'eat':case 'drink':{o.claimed=true;const [x,z]=approach(o,.4);Q(...toStand(),A.walk(x,z,.1),A.fn(()=>facePoint(o.g.position)),A.anim('PickUp_Table',.85,{once:true,fade:.2}),A.fn(()=>{if(!o.alive)return;if((o.spec.servings||1)>1){o.spec.servings--;o.claimed=false;const m=makeApple();if(o.spec.drink)m.traverse(x=>{if(x.isMesh)x.material=pmat('#8a5a3a');});scene.add(m);holdInHand({m,baseScale:1,temp:true});}else{const s=o.size.y>.35?.35/o.size.y:1;holdInHand({m:o.g,baseScale:o.g.scale.x*s,obj:o});o.g.scale.multiplyScalar(s);o.g.rotation.set(0,0,0);}}),A.fn(faceCamera),A.g(how==='drink'?'drink':'eat'),A.fn(()=>finishConsume(o,how)));return true;}
  case 'pet':{     // it may have walked on by the time he gets there: he goes after it once more, and it waits for him. Nobody strokes the air
   const near=()=>o.alive&&Math.hypot(o.g.position.x-KS.pos.x,o.g.position.z-KS.pos.z)<o.radius+1.15,go=()=>{const [x,z]=approach(o,.5);return A.walk(x,z,.15);},still=s=>{o.target=null;o.__via=null;o.moving=false;o.t=Math.max(o.t||0,s);const N=o.__pet||(o.__pet={n:0,rest:0,idle:0});N.rest=Math.max(N.rest||0,T+s);};
   const do1=()=>{if(!near())return;still(4);facePoint(o.g.position);KS.queue.unshift(A.g('pet'),A.fn(()=>{if(!o.alive)return;hearts(5,o.g.position.clone().add(new THREE.Vector3(0,o.size.y,0)));S.needs.fun=Math.min(100,S.needs.fun+8);S.needs.social=Math.min(100,S.needs.social+5);setEmotion('happy',2,60);sfxJ('sparkle',.5);let who='the '+nm;try{who=ownProper(o)?nm:ownThe(o);}catch(e){}addEvent('Job spent time with '+who+'.');}));};
   Q(...toStand(),go(),A.fn(()=>{if(!o.alive)return;if(near()){do1();return;}still(12);KS.queue.unshift(go(),A.fn(do1));}));return true;}
  case 'ride':{if(!o.spec.rideable&&!(o.seat))return false;const [x,z]=approach(o,.3);Q(...toStand(),A.walk(x,z,.15),A.fn(()=>mount(o)));return true;}
  case 'sit':{const fw=new THREE.Vector3(Math.sin(o.g.rotation.y),0,Math.cos(o.g.rotation.y));const front=o.g.position.clone().add(fw.clone().multiplyScalar(o.radius+.45));Q(...toStand(),A.walk(front.x,front.z,.12),A.fn(()=>{KS.yawT=o.g.rotation.y;}),A.wait(.45),A.fn(()=>{const p=o.g.position.clone().add(fw.clone().multiplyScalar(-(CH.sitPelvisZ||0)+.02));KS.slide={from:KS.pos.clone(),to:new THREE.Vector3(p.x,0,p.z),t:0};KS.seatH=o.seatH||Math.min(o.size.y,.6);}),A.base('sit'));return true;}
  case 'sleep':{const [x,z]=approach(o,.2);Q(...toStand(),A.walk(x,z,.15),A.fn(()=>{if(ARMOR.on)armorOff();}),A.wait(1),A.base('lie'),A.fn(()=>{KS.sleeping=true;S.needs.comfort=Math.min(100,S.needs.comfort+10);}));return true;}
  case 'play':case 'hold':{const [x,z]=approach(o,.35);Q(...toStand(),A.walk(x,z,.1),A.fn(()=>facePoint(o.g.position)),A.anim('PickUp_Table',.85,{once:true}),A.fn(()=>{if(!o.alive)return;holdInHand({m:o.g,baseScale:o.g.scale.x,obj:o,onDrop:c=>{c.m.scale.setScalar(c.baseScale);c.m.rotation.set(0,0,0);}});const s=o.size.y>.6?.6/o.size.y:1;o.g.scale.multiplyScalar(s);}),A.fn(faceCamera),A.g('hold',6),A.fn(()=>{dropCarry();S.needs.fun=Math.min(100,S.needs.fun+10);addEvent('Job played with the '+nm+'.');}));return true;}
  case 'talk':{const [x,z]=approach(o,1);Q(...toStand(),A.walk(x,z,.25),A.fn(()=>{facePoint(o.g.position);startConvo(o);}));return true;}
  case 'hug':{const [x,z]=approach(o,.15);Q(...toStand(),A.walk(x,z,.1),A.fn(()=>facePoint(o.g.position)),A.g('hug'),A.fn(()=>{hearts(9,o.g.position.clone().add(new THREE.Vector3(0,1.6,0)));setEmotion('loving',2,90);S.needs.social=Math.min(100,S.needs.social+15);addEvent('Job hugged '+nm+'.');}));return true;}
  case 'fight':startFight(o);return true;
  case 'flee':{const p=o.g.position;const d=new THREE.Vector3(KS.pos.x-p.x,0,KS.pos.z-p.z).setLength(8);const t=new THREE.Vector3(KS.pos.x+d.x,0,KS.pos.z+d.z);const r=Math.hypot(t.x,t.z);if(r>WR-2)t.multiplyScalar((WR-2)/r);Q(...toStand(),A.walk(t.x,t.z,.3,true),A.fn(()=>facePoint(o.g.position)));setEmotion('scared',2,30);return true;}
  case 'look':case 'inspect':{const [x,z]=approach(o,1.2);Q(...toStand(),A.walk(x,z,.3),A.fn(()=>{facePoint(o.g.position);KS.lookAt=o.g.position.clone().add(new THREE.Vector3(0,Math.min(o.size.y,1.6)*.6,0));setTimeout(()=>{KS.lookAt=null;},5000);}),A.wait(4));return true;}
  case 'train':{const [x,z]=approach(o,.7);Q(...toStand(),A.fn(()=>{if(!ARMOR.on)armorOn();}),A.walk(x,z,.15),A.fn(()=>facePoint(o.g.position)),A.g('practice',7),A.fn(()=>{S.needs.fun=Math.min(100,S.needs.fun+12);addEvent('Job trained with the '+nm+'.');}));return true;}
  case 'open':{const [x,z]=approach(o,.4);Q(...toStand(),A.walk(x,z,.12),A.fn(()=>facePoint(o.g.position)),A.base('kneel'),A.wait(1.5),A.fn(()=>{poof(o.g.position.clone().add(new THREE.Vector3(0,.6,0)),10,'#ffe27a');sfxJ('sparkle');setEmotion('excited',3,90);S.needs.fun=Math.min(100,S.needs.fun+20);stat('treasures');addEvent('Job opened the '+nm+'.');}),A.base('stand'),A.g('cheer'));return true;}
 }
 return false;
}
function finishConsume(o,how){const c=KS.carry;if(c){if(c.m.parent)c.m.parent.remove(c.m);KS.carry=null;}if(!c||!c.temp){if(o.alive){o.alive=false;pplDirty();const i=OBJ.list.indexOf(o);if(i>=0)OBJ.list.splice(i,1);scene.remove(o.g);saveWorldSoon();}}
 const n=S.needs;if(how==='drink'){n.thirst=Math.min(100,n.thirst+35);if(o.spec.magic){n.energy=100;S.health=100;setEmotion('joyful',3,90);poof(headWorld(),10,'#b6a0ff');}}else{n.hunger=Math.min(100,n.hunger+(o.spec.nutrition||28));}
 n.comfort=Math.min(100,n.comfort+5);sfxJ(how==='drink'?'gulp':'crunch');if(emotion().name!=='joyful')setEmotion('happy',2,60);addEvent('Job '+(how==='drink'?'drank':'ate')+' the '+(o.spec.name||'food')+'.');}
function startFight(o){if(!o||!o.alive||KS.mode!=='normal')return;if(KS.riding)dismount(true);KS.queue.length=0;KS.cur=null;KS.gesture=null;KS.walking=false;KS.sleeping=false;if(KS.base!=='stand')Q(A.base('stand'));
 KS.fight={o,t:0};if(swordHand){swordHand.visible=true;swordGround.visible=false;}if(!ARMOR.on&&Math.random()<.5)armorOn();sfxJ('draw');}
function updFight(dt){const F=KS.fight;if(!F)return;const o=F.o;if(!o.alive){KS.fight=null;if(swordHand){swordHand.visible=false;plantSword();swordGround.visible=true;}return;}
 if(KS.mode!=='normal'||KS.cur)return;
 const p=o.g.position;const d=Math.hypot(p.x-KS.pos.x,p.z-KS.pos.z);const reach=o.radius+1.05;
 if(d>reach+.2){KS.walking=true;KS.run=d>3;facePoint(p);const sp=Math.min(d-reach,(KS.run?3:1.3)*dt);KS.pos.x+=(p.x-KS.pos.x)/d*sp;KS.pos.z+=(p.z-KS.pos.z)/d*sp;KS.stepT-=dt;if(KS.stepT<=0){KS.stepT=.4;sfxJ('step');}return;}
 KS.walking=false;facePoint(p);F.t-=dt;
 if(F.t<=0){F.t=1.55;const sw=CH.clips.Sword_Regular_A?pick([['Sword_Attack',1.5],['Sword_Regular_A',.75],['Sword_Regular_B',.8],['Sword_Regular_C',1.5]]):['Sword_Attack',1.5];lockAnim(sw[0],sw[1],{once:true,fade:.12,key:'atk'+T});sfxJ('swoosh');setTimeout(()=>{if(o.alive&&Math.hypot(o.g.position.x-KS.pos.x,o.g.position.z-KS.pos.z)<reach+.6){damageObj(o,1,'sword');sfxJ('hit');const hp=o.g.position.clone().add(new THREE.Vector3(0,Math.min(o.size.y,1.5)*.6,0));for(let i=0;i<8;i++)emit('spark',hp,new THREE.Vector3(Rn(-2,2),Rn(0,2),Rn(-2,2)),.4,.08,'#fff2c0',0,.9);}},620);}
}
function mount(o){if(!o.alive)return;KS.riding=o;o.target=null;o.rideT=Rn(18,28);KS.base='stand';stat('rides');sfx('pop');setEmotion('excited',2,60);addEvent('Job rode the '+(o.spec.name||'mount')+'.');
 if(o.move==='fly')o.flyPhase=0;}
function dismount(instant){const o=KS.riding;KS.riding=null;if(!o)return;const p=o.g.position;const side=new THREE.Vector3(Math.cos(o.g.rotation.y),0,-Math.sin(o.g.rotation.y)).multiplyScalar(o.radius+.6);KS.pos.set(p.x+side.x,0,p.z+side.z);K.root.position.y=0;K.swing.rotation.set(0,0,0);
 if(o.move==='fly'){o.g.position.y=gY(p.x,p.z);}faceCamera();S.needs.fun=Math.min(100,S.needs.fun+15);}
function updRide(dt){const o=KS.riding;if(!o)return;if(!o.alive){dismount(true);return;}
 o.rideT-=dt;const p=o.g.position;
 if(o.move==='fly'){o.flyPhase=(o.flyPhase||0)+dt*.25;const r=7;const tx=Math.cos(o.flyPhase)*r,tz=Math.sin(o.flyPhase)*r;const ty=gY(tx,tz)+5+Math.sin(o.flyPhase*2)*1.5;const prev=p.clone();p.lerp(new THREE.Vector3(tx,ty,tz),Math.min(1,dt*1.2));const v=p.clone().sub(prev);if(v.lengthSq()>1e-6)o.g.rotation.y=Math.atan2(v.x,v.z);o.g.rotation.z=-.25;o.moving=true;playObj(o,'walk');}
 else if(seaIs(o))seaRide(o,p,dt);
 else if(o.move==='swim'||boatName(o.spec.name)){o.flyPhase=(o.flyPhase||0)+dt*.3;const r=(POND.rEff||POND.r)*.6;const tx=POND.pos.x+Math.cos(o.flyPhase)*r,tz=POND.pos.z+Math.sin(o.flyPhase)*r;const prev=p.clone();p.set(tx,POND.pos.y-.05+Math.sin(T*2)*.03,tz);const v=p.clone().sub(prev);o.g.rotation.y=Math.atan2(v.x,v.z);}
 else{if(!o.target||Math.hypot(o.target.x-p.x,o.target.z-p.z)<1){const [x,z]=diskPointR(2,12);o.target=new THREE.Vector3(x,0,z);}const d=new THREE.Vector3(o.target.x-p.x,0,o.target.z-p.z);const dist=d.length();const spd=o.move==='drive'?6:o.speed*2.2;d.normalize();p.x+=d.x*Math.min(dist,spd*dt);p.z+=d.z*Math.min(dist,spd*dt);p.y=gY(p.x,p.z);o.g.rotation.y+=wrapA(Math.atan2(d.x,d.z)-o.g.rotation.y)*Math.min(1,dt*3);o.moving=true;o.curSpeed=spd;playObj(o,'run');if(o.move==='drive'&&Math.random()<dt*.3)sfxJ('engine',.3);}
 // place Job on seat
 const seat=(o.seat||new THREE.Vector3(0,Math.max(o.size.y*.75,.5),0)).clone();const w=seat.applyMatrix4(o.g.matrixWorld);
 K.anchor.position.set(w.x,w.y-(CH.sitPelvis||.5)+.06,w.z);KS.pos.set(w.x,0,w.z);KS.yaw=KS.yawT=o.g.rotation.y;K.swing.rotation.set(0,0,o.g.rotation.z||0);
 if(o.rideT<=0&&(o.move!=='fly'||Math.abs(p.y-gY(p.x,p.z))<6)){if(o.move==='fly'){p.y=gY(p.x,p.z);o.g.rotation.z=0;}o.moving=false;playObj(o,'idle');dismount();say(pick(['That was amazing!','Whoa. Let me catch my breath.','Again! …Later.']));}
}

/* ---------- conversations with other characters ---------- */
function startConvo(o){if(!o.alive)return;o.talking=true;KS.convo=o;attend(0);KS.lookAt=o.g.position.clone().add(new THREE.Vector3(0,1.6*(o.model?o.model.scale.y:1),0));
 callAI('converse',{o}).then(lines=>{if(!lines||!lines.length){if(AI.fn&&o.alive&&o.ageStage!=='baby'&&!o.hostile)try{npcSay(o,pick(o.ageStage==='child'?NPC_LINES.child:NPC_LINES.toJob).replace('Job',S.name||'Job'),3,true);}catch(e){}o.talking=false;KS.convo=null;KS.lookAt=null;return;}playLines(lines,o);});}
async function playLines(lines,o){const cv0=performance.now();
 for(const L of lines){if(!o.alive||CONVX.stop>cv0)break;const job=/^job$/i.test(L.who||'')||L.who===(S.name||'Job');
  if(job){KS.speakingUntil=T+2+L.line.length*.06;caption('',L.line,jobHeadAnchor);}else{o.speakUntil=T+2+L.line.length*.06;caption(L.who||o.spec.name||'Them',L.line,objAnchor(o));}
  logLine(job?'knight':'other',(job?'':(L.who||o.spec.name)+': ')+L.line);
  await speakLine(L.line,job?null:(o.fem?'airy':'glassy'),job?null:o);
  await new Promise(r=>setTimeout(r,VOICE.on?350:1400+L.line.length*45));}
 o.talking=false;KS.convo=null;KS.lookAt=null;S.needs.social=Math.min(100,S.needs.social+18);addEvent('Job had a conversation with '+(o.spec.name||'someone')+'.');try{if(romEligible(o)){const L=love(o);L.j=Math.min(100,L.j+2);L.t=Math.min(100,L.t+3);if(stageIx(o)>=3)L.last=NOW();}}catch(e){}saveSoon();}

/* ---------- AI creation ---------- */
const CREATE_SCHEMA=`Return ONLY a JSON object (no prose) describing the thing so a tiny 3D engine can make it. Meters, y is up, ground is y=0, the front faces +z, centered on x=0,z=0.
FIELDS:
"name": short name (e.g. "Bessie the cow", "Lyra"),
"category": "food"|"creature"|"person"|"mount"|"structure"|"item",
"model": OPTIONAL id from the LIBRARY below when one is a real match (prefer it whenever it fits; it looks far more realistic). Omit when nothing fits.
"tint": optional "#hex" to recolor a library model, "scale": optional size multiplier (default 1),
"temperament": "friendly"|"shy"|"neutral"|"hostile", "hp": 1-10 (toughness, for anything that can fight),
"movement": "none"|"walk"|"fly"|"swim"|"drive", "speed": m/s (anything that lives in water or floats on it, a boat or a ship included, is "swim"),
"water": only for a "swim" thing, where it lives: "sea" (the usual answer: boats, ships, sea animals, anything large) or "pond" (only when the player asks for the pond or lake, or for a small pond animal such as a duck, a frog or a goldfish),
"edible": bool, "drink": bool, "nutrition": 5-60, "servings": 1-6, "rideable": bool, "sittable": bool, "holdable": bool, "sleepable": bool, "treasure": bool,
"use": what the thing is FOR, one of "home" (people live in it), "vehicle", "mount" (an animal to ride), "held" (carried and used in the hands: a tool, weapon, instrument, book, wand), "toy", "seat", "bed", "pet", "food", "place" (anything people visit or work at: a statue, a well, a fountain, a shrine, a stall),
"use_line": how a person uses it, as a short phrase that starts with an -ing verb and names the thing (e.g. "casting spells with the wand", "driving the red car round the meadow", "drawing water from the well"),
"use_pose": for a "held" thing, how it is used: "cast"|"swing"|"strum"|"read"|"hold"|"kick"; for a "place": "pray"|"dance"|"admire",
"belongs_to": ONLY when the thing is the well-known possession of one particular character, or was asked for somebody by name (Harry Potter's wand, Thor's hammer, "a hat for Mara"): that person's name, spelled exactly as in the names already in use here if they are among them; otherwise leave it out,
"seat": [x,y,z] where a rider's hips sit (if rideable/sittable),
Make every person look distinct (hair, coloring, outfit). Women should be good-looking, attractive and stylish, usually with long hair. For category "person" WITHOUT a library model also give: "gender": "male"|"female", "age_stage": "baby"|"child"|"teen"|"adult", "age": their age in years (a number that fits the age_stage; use 60 or more for old people), "hair_color": "#hex", "hair_style": "long"|"buns"|"short", "outfit_color": "#hex", "skin_tone": "#hex" (natural human skin), "eye_color": "#hex", "figure": only for a grown woman, and only when the player's own words speak of her figure: -1 (slight) to 1 (full), as a tailor would note it, "personality": few words, "relationship": how they relate to Job (e.g. "wife", "daughter", "rival", "stranger"); unless the player's own words say otherwise it is "newcomer": somebody who has only just come, knows nobody here and has no friends, enemies, family or work in the village yet.
Every category "person", with a library model or not, also gets "hello": the first thing they say out loud the moment they arrive, in their own voice and manner: one short sentence of plain spoken words, under 14 words, no stage directions. Leave it out for a baby.
OWN LOOK: an ordinary human in everyday clothes needs nothing more than those fields. But when the person has a look of their own that a plain villager body and plain clothes cannot show (a particular character the player names, armour or a full suit, a mask or helmet, a cape, a robot or alien body, an animal who talks, unusual skin, a giant or a tiny build), ALSO give "parts" and "pivots" as described below for their whole figure: 30-80 primitives, standing upright with the arms down at the sides, true proportions, about 1.8 tall unless they should be bigger or smaller, using the groups "head","armL","armR","legL","legR" (plus "tail","wingL","wingR" if they have them) and a pivot for each (neck, shoulders, hips). Every piece of the head (face, eyes, hair, hat or helmet) goes in "head", every piece of an arm or leg in that limb\'s group, the torso in no group. They are still category "person": give all the person fields too, and "movement":"walk". A human baby never gets "parts", whatever it wears: the engine draws babies itself, from the person fields alone.
For anything that is NOT a library model and NOT an ordinary-looking person, give "parts": an array of 12-80 primitives that together look as realistic and detailed as possible, with true real-world proportions and colors:
  {"shape":"box"|"sphere"|"cylinder"|"cone"|"capsule"|"torus"|"wedge"|"halfsphere", "size":[width,height,depth], "pos":[x,y,z] (center), "rot":[degX,degY,degZ], "color":"#hex", "metal":0-1, "rough":0-1, "glow":0-2 (light-emitting parts only), "opacity":0.1-1 (glass/water), "group": optional animation group}
  Keep it short: leave "rot" out of a part that is not turned, and leave out "metal", "glow" and "opacity" wherever a part does not need them.
  Animation groups: "legFL","legFR","legBL","legBR" (four legs), "legL","legR","armL","armR" (two-legged), "wingL","wingR","tail","head","wheel","prop","rotor". Give "pivots": {"groupName":[x,y,z]} (hip/shoulder/axle points) for every group you use.
  Build with care: a cake has tiers, frosting, candles with glowing flames; a boat has hull pieces, deck, mast, sail; a house has walls, a door, windows, a sloped roof, a chimney. Use many parts for detail.
"description": one sentence.`;
async function createThing(desc,by='visitor',at){
 const pho=phoIs(desc);if(!AI.fn&&!pho){toast('Creating needs AI. Open in the Claude app.');return null;}   // (somebody from a photo: 74-photo.js)
 const mark=at||null;if(mark)marker(mark);
 if(by==='visitor')toast('✨ Creating…');
 const prompt=`You are the world-builder for a 3D life game. The player (a god) wants to create: "${desc}".
Job (the main character) lives in a meadow with an oak, a bench and a pond; at the edge of the land there is a beach, a jetty and the open sea. ${nmTaken()}${by==='job'?'Job is building this himself, so it should be something a person could make by hand. His building skill is '+skillWord(lifeInit().skills.building)+': '+(lifeInit().skills.building<30?'make it simple, rough and a little crooked.':lifeInit().skills.building<65?'make it solid and decent.':'make it finely crafted with real detail.'):''}
LIBRARY (realistic 3D models available):
${libSummary()}
Anyone who can talk like a person is category "person" with no model: ordinary people (a wife, a friend, a child, a stranger, a villain) and equally any character, hero, robot, alien, giant, humanoid or talking animal the player asks for (see OWN LOOK below). Only an elf/orc/imp/goblin uses a library model. Animals, monsters, vehicles, furniture, food and nature should use a library model when one truly matches; otherwise build from parts.
${CREATE_SCHEMA}`;
 let spec=null;
 if(pho){spec=await phoTake(desc);if(!spec)return null;desc=spec.name;}else
 try{const r=await AI.fn(prompt,aiNow(Object.assign(brain('create'),{cache:false})));spec=parseJSON(r&&r.text);}catch(e){if(e&&e.code==='not_granted'){AI.fn=null;AI.state='denied';updNote();}}
 if(!spec||typeof spec!=='object'){if(by==='visitor')toast('Hmm, that one fizzled. Try describing it differently.');return null;}
 if(spec.model&&!LIB[spec.model])void(spec.model=undefined);
 if(spec.model&&LIB[spec.model]){const L=LIB[spec.model];if(spec.rideable==null&&L.ride)spec.rideable=true;if(spec.edible==null&&L.edible)spec.edible=true;if(spec.drink==null&&L.drink)spec.drink=true;if(spec.sittable==null&&L.sit)spec.sittable=true;if(spec.sleepable==null&&L.sleep)spec.sleepable=true;if(spec.treasure==null&&L.treasure)spec.treasure=true;if(spec.holdable==null&&L.hold)spec.holdable=true;if(spec.hp==null&&L.hp)spec.hp=L.hp;if(!spec.category)spec.category=L.cat;if(L.train)spec.train=true;if(L.cook)spec.cook=true;}
 if(spec.drink)spec.edible=true;
 if(typeof spec.name==='string')spec.name=spec.name.replace(/<[^>]*>|[<>]/g,' ').replace(/\s+/g,' ').trim().slice(0,60);     // a name is plain words
 spec.desc=desc;
 const pos=mark||(spec.category==='structure'?new THREE.Vector3(...((p)=>[p[0],0,p[1]])(diskPointR(3,9))):new THREE.Vector3(KS.pos.x+Math.sin(camYaw())*2.2+Rn(-1,1),0,KS.pos.z+Math.cos(camYaw())*2.2+Rn(-1,1)));
 const o=await spawnObject(spec,pos,{by,tap:!!mark});
 if(by==='visitor')try{seaTell(o);}catch(e){}
 stat(by==='job'?'built':'created');
 addEvent((by==='job'?'Job built ':by==='world'?'Arrived: ':'The visitor created ')+(spec.name||desc)+(spec.relationship?' ('+spec.relationship+')':'')+'.');
 if(spec.category==='person'){mem.people=mem.people||[];mem.people.push({id:o.id,name:spec.name,rel:spec.relationship||'',personality:spec.personality||'',gender:spec.gender,age:spec.age_stage||'adult',since:NOW()});}
 // Job reacts
 setTimeout(()=>{if(KS.mode==='normal'){KS.sleeping=false;attend(4);KS.lookAt=o.g.position.clone().add(new THREE.Vector3(0,Math.min(o.size.y,1.7)*.7,0));setTimeout(()=>{KS.lookAt=null;},4000);}
  if(by==='visitor'){godShift(1.5,2);reactToCreation(o);try{bookVerse(null,'The god spoke, and '+(o.person?(o.spec.name||'a person'):aAn(o.spec.name||'thing'))+' came to be.');if(o.person)addMajor((o.spec.name||'Someone')+' came into Job\'s life.');}catch(e){}}else if(by==='job'){try{skillUp('building',3);}catch(e){}};},600);
 return o;
}
function useBuilt(o){setEmotion('proud',2,90);S.needs.fun=Math.min(100,S.needs.fun+8);const s=o.spec;
 if(boatName(s.name)){s.rideable=true;o.move='swim';if(!seaIs(o))o.g.position.set(POND.pos.x,POND.pos.y-.05,POND.pos.z);setTimeout(()=>useObject(o,'ride'),1500);return;}
 if(s.edible&&S.needs.hunger<70){useObject(o,s.drink?'drink':'eat');return;}
 if(s.sleepable&&W.night>.6){useObject(o,'sleep');return;}
 if(s.sittable){useObject(o,'sit');return;}
 if(/house|home|cabin|hut|shelter|tent|cottage/i.test(s.name||'')){const [x,z]=approach(o,.6);Q(...toStand(),A.walk(x,z,.2),A.fn(()=>{KS.loc='oak';S.needs.comfort=Math.min(100,S.needs.comfort+20);facePoint(o.g.position);}));return;}
 useObject(o,'look');}
function objectUses(o){const s=o.spec;const u=['look'];if(s.edible&&!s.drink)u.push('eat');if(s.drink)u.push('drink');if(s.rideable||(o.seat&&o.spec.category==='mount'))u.push('ride');if(s.sittable)u.push('sit');if(s.sleepable)u.push('sleep');if(s.holdable)u.push('play');if(s.treasure)u.push('open');if(s.train)u.push('train');if(o.creature&&!o.hostile)u.push('pet');if(o.person&&!o.hostile)u.push('talk','hug');if(o.hostile||o.creature||o.person)u.push('fight','flee');if(o.person&&!o.hostile){const i=u.indexOf('look');if(i>=0)u.splice(i,1);try{if(romEligible(o))u.splice(Math.max(0,u.indexOf('hug')),0,'romance');}catch(e){}}return [...new Set(u)];}
function objLine(o){const s=o.spec;return '#'+o.id+' '+(s.name||s.model||'thing')+' ('+(s.category||'thing')+(o.hostile?', HOSTILE':'')+(s.relationship?', '+s.relationship:'')+(s.personality?', '+s.personality:'')+') — can: '+objectUses(o).join(', ');}
function reactToCreation(o){
 const desc=`The visitor (a god) just made ${o.spec.name||'something'} appear out of thin air in the meadow, a few steps from him: ${o.spec.description||o.spec.desc}. ${o.hostile?'It is hostile and coming at him.':''} Object id #${o.id}; things he can do with it: ${objectUses(o).join(', ')}.`;
 if(!reactAI(desc,0,true)){if(o.hostile)startFight(o);else if(o.spec.edible)useObject(o,o.spec.drink?'drink':'eat');else if(o.spec.rideable)useObject(o,'ride');else if(o.person)useObject(o,'talk');else if(o.creature)useObject(o,'pet');else useObject(o,'look');say(pick(['Whoa! Where did that come from?','Huh. Okay then.','You did that, didn\'t you?']));}
}
function parseJSON(t){if(!t)return null;let s=String(t).trim();s=s.replace(/^```(json)?/i,'').replace(/```$/,'');const a=s.indexOf('{'),b=s.lastIndexOf('}');const a2=s.indexOf('['),b2=s.lastIndexOf(']');try{let r;if(a2>=0&&(a<0||a2<a))r=JSON.parse(s.slice(a2,b2+1));else r=JSON.parse(s.slice(a,b+1));if(Array.isArray(r))r=r.filter(x=>x!=null);return r==null?null:r;}catch(e){return null;}}

/* ---------- fate ---------- */
async function fate(kind,desc){
 if(!AI.fn){toast('Fate needs AI. Open in the Claude app.');return;}
 toast(kind==='fortune'?'🍀 Fortune is coming…':'⛈️ Trouble is brewing…');
 const prompt=`${SET_MATURE?'\nMature mode is on (adult player): swearing, blood, dark themes and romance are allowed; any intimacy stays non-explicit (fade to black).':''}You are the narrator of a life-simulation game about Job, a young knight who lives alone in a meadow (with whatever the player has added). The player is a god and is bringing ${kind==='fortune'?'GOOD FORTUNE':'TROUBLE'} into Job's life${desc?': "'+desc+'"':'. Choose something fitting and surprising'}.
Current state: ${stateSummary()}
Things in the meadow now:
${OBJ.list.map(objLine).join('\n')||'(nothing)'}
Return ONLY JSON: {"headline":"short title shown to the player","narration":"one vivid sentence of what happens","spawn":[up to 2 short descriptions of new things/people/creatures to create, or []],"weather":"clear"|"rain"|"storm"|"snow"|"fog"|"flood"|null,"needs":{"energy":-30..30,"social":..,"fun":..,"comfort":..,"hunger":..,"thirst":..},"health":-30..30,"remove_ids":[ids of existing things that are lost/stolen/destroyed, if any],"job_feels":"one of ${Object.keys(EMO).join(', ')}","life_note":"one sentence for his diary"}`;
 let ev=null;try{const r=await AI.fn(prompt,aiNow(Object.assign(brain('create'),{cache:false})));ev=parseJSON(r&&r.text);}catch(e){}
 if(!ev){toast('Fate is quiet right now. Try again.');return;}
 if(ev.weather)setWeather(ev.weather);
 if(ev.needs)for(const k in ev.needs)if(S.needs[k]!=null)S.needs[k]=clamp(S.needs[k]+(+ev.needs[k]||0),0,100);
 if(ev.health)S.health=clamp((S.health||100)+(+ev.health||0),0,100);
 (ev.remove_ids||[]).forEach(id=>{const o=OBJ.list.find(x=>x.id===+id);if(o)removeObj(o);});
 if(ev.job_feels)setEmotion(ev.job_feels,3,600);
 addEvent((kind==='fortune'?'Fortune: ':'Trouble: ')+(ev.narration||ev.headline));if(ev.life_note)addDiary(ev.life_note);stat(kind);
  fateCard(kind,ev.headline,ev.narration);
 for(const s of (ev.spawn||[]).slice(0,2)){await createThing(s,'fate');}
 (FATE.narrating||Promise.resolve()).then(()=>setTimeout(()=>reactAI('FATE EVENT ('+kind+'): '+(ev.narration||ev.headline),0,true),500));
 saveSoon();
}

/* ================= scenery upgrade: real trees, bushes, rocks, butterflies ================= */
function flipFBX(file){return /^(animals|dinos|fish|monsters)_/.test(file);}

/* merge static scenery into a few big meshes per area (far fewer draw calls) */
function deinterleave(g){const out=new THREE.BufferGeometry();const G=['getX','getY','getZ','getW'];
 for(const name in g.attributes){const a=g.attributes[name];if(a.isInterleavedBufferAttribute){const n=a.count,k=a.itemSize;const arr=new a.array.constructor(n*k);for(let i=0;i<n;i++)for(let j=0;j<k;j++)arr[i*k+j]=a[G[j]](i);out.setAttribute(name,new THREE.BufferAttribute(arr,k,a.normalized));}else out.setAttribute(name,a.clone());}
 if(g.index)out.setIndex(g.index.clone());return out;}
// the same shape from far fewer points: points that fall into one little cube become one point, and triangles that collapse are dropped. For small things lying on the ground
// that nobody looks at facet by facet (the stepping stones were 86,000 triangles, a sixth of everything on screen)
function geoThin(g,c){try{const P=g.attributes.position,N=g.attributes.normal;if(!P||!N||P.count<300)return g;const n=P.count,I=g.index,ni=I?I.count:n;
  const cell=new Map(),vert=new Map(),rep=new Int32Array(n),cp=[],cn=[],names=Object.keys(g.attributes).filter(k=>k!=='position'),A=names.map(k=>g.attributes[k]),S=names.map(()=>[]),vc=[],vcell=[];
  for(let i=0;i<n;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),k=Math.floor(x/c)+','+Math.floor(y/(c*.5))+','+Math.floor(z/c);let ci=cell.get(k);if(ci==null){ci=cn.length;cell.set(k,ci);cp.push(0,0,0);cn.push(0);}cp[ci*3]+=x;cp[ci*3+1]+=y;cp[ci*3+2]+=z;cn[ci]++;
   const o=(N.getX(i)>0?1:0)|(N.getY(i)>0?2:0)|(N.getZ(i)>0?4:0),vk=ci*8+o;let vi=vert.get(vk);if(vi==null){vi=vc.length;vert.set(vk,vi);vc.push(0);vcell.push(ci);for(let a=0;a<A.length;a++)for(let j=0;j<A[a].itemSize;j++)S[a].push(0);}
   vc[vi]++;for(let a=0;a<A.length;a++){const at=A[a],k2=at.itemSize,b=vi*k2;S[a][b]+=at.getX(i);if(k2>1)S[a][b+1]+=at.getY(i);if(k2>2)S[a][b+2]+=at.getZ(i);if(k2>3)S[a][b+3]+=at.getW(i);}rep[i]=vi;}
  const m=vc.length;if(m>n*.7)return g;const out=new THREE.BufferGeometry(),pos=new Float32Array(m*3);for(let v=0;v<m;v++){const ci=vcell[v],k=1/cn[ci];pos[v*3]=cp[ci*3]*k;pos[v*3+1]=cp[ci*3+1]*k;pos[v*3+2]=cp[ci*3+2]*k;}out.setAttribute('position',new THREE.BufferAttribute(pos,3));
  for(let a=0;a<A.length;a++){const at=A[a],k2=at.itemSize,fl=at.array instanceof Float32Array,arr=new at.array.constructor(m*k2);for(let v=0;v<m;v++){for(let j=0;j<k2;j++){const q=S[a][v*k2+j]/vc[v];arr[v*k2+j]=fl?q:Math.round(q);}if(fl&&names[a]==='normal'){const b=v*3,l=Math.hypot(arr[b],arr[b+1],arr[b+2])||1;arr[b]/=l;arr[b+1]/=l;arr[b+2]/=l;}}out.setAttribute(names[a],new THREE.BufferAttribute(arr,k2,at.normalized));}
  const ix=[];for(let t=0;t+2<ni;t+=3){const a=rep[I?I.getX(t):t],b=rep[I?I.getX(t+1):t+1],d=rep[I?I.getX(t+2):t+2],ca=vcell[a],cb=vcell[b],cd=vcell[d];if(ca===cb||cb===cd||ca===cd)continue;ix.push(a,b,d);}
  if(ix.length<9)return g;out.setIndex(ix);return out;}catch(e){return g;}}
function mergeScenery(list){if(!THREE.BufferGeometryUtils||!list.length)return;const groups=new Map();const keep=[];
 for(const s of list){if(!s.parent)continue;s.updateMatrixWorld(true);let bad=false;s.traverse(m=>{if(m.isMesh&&(Array.isArray(m.material)||m.isSkinnedMesh||m.isInstancedMesh))bad=true;});if(bad){keep.push(s);continue;}
  const a=Math.atan2(s.position.x,s.position.z);const sector=Math.floor(((a+Math.PI)/TAU)*4)%4;const ring=0;
  s.traverse(m=>{if(!m.isMesh)return;frostMat(m.material);const g=m.geometry;let gg=deinterleave(g);gg.applyMatrix4(m.matrixWorld);const th=s.userData.slim?geoThin(gg,s.userData.slim):gg,thin=th!==gg;gg=th;const sig=Object.keys(g.attributes).sort().join(',')+(thin?(gg.index?'|ti':'|tn'):g.index?'|i':'|n');const key=m.material.uuid+'|'+sig+'|'+sector+'|'+ring+'|'+(m.castShadow?1:0);
   let e=groups.get(key);if(!e){e={mat:m.material,cast:m.castShadow,geos:[]};groups.set(key,e);}e.geos.push(gg);});
  s.parent.remove(s);}
 let made=0;groups.forEach(e=>{let geo=null;try{geo=THREE.BufferGeometryUtils.mergeBufferGeometries(e.geos,false);}catch(err){geo=null;}
  if(geo){const mesh=new THREE.Mesh(geo,e.mat);mesh.castShadow=e.cast;mesh.receiveShadow=true;mesh.matrixAutoUpdate=false;mesh.updateMatrix();scene.add(mesh);made++;e.geos.forEach(g=>g.dispose());}
  else e.geos.forEach(g=>{const mesh=new THREE.Mesh(g,e.mat);mesh.castShadow=e.cast;mesh.receiveShadow=true;mesh.matrixAutoUpdate=false;scene.add(mesh);made++;});});
 PERF.merged=made;}
const PERF={tier:2,merged:0,frameN:0,shadowEvery:GFX==='smooth'?4:GFX==='sharp'?2:(MOBILE?3:2),thinned:false};
async function loadScenery(){
 const get=f=>loadModel(f).catch(()=>null);const TINTC=new Map();const SCN=[];
 const lumTint=(mat,col)=>{mat.color=LC(col);mat.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','#ifdef USE_MAP\nvec4 texelColor=mapTexelToLinear(texture2D(map,vUv));float lum=dot(texelColor.rgb,vec3(.3,.59,.11));diffuseColor*=vec4(vec3(.35+lum*1.5),texelColor.a);\n#endif');};mat.customProgramCacheKey=()=>'lum';mat.needsUpdate=true;frostMat(mat);};
 const tint=(scn,autumn)=>{scn.traverse(m=>{if(!m.isMesh)return;m.castShadow=false;m.receiveShadow=true;const n=(m.material&&m.material.name)||'';if(!/leaf|leaves|foliage/i.test(n)||/bark|trunk/i.test(n))return;const tw=/Twisted/i.test(n);if(!autumn&&!tw)return;const col=autumn?pick(['#c98a2e','#d6a03a','#b8742a','#a8a03c']):pick(['#5f8a36','#6b9a3c']);const key=m.material.uuid+col;let mm=TINTC.get(key);if(!mm){mm=m.material.clone();lumTint(mm,col);TINTC.set(key,mm);}m.material=mm;});};
 const place=(g,x,z,h,yaw,shadow,autumn)=>{if(!g)return null;const s=g.scene.clone(true);const box=new THREE.Box3().setFromObject(s);const sz=box.getSize(new THREE.Vector3());const k=h/Math.max(sz.y,.01);s.scale.setScalar(k);s.position.set(x,gY(x,z)-box.min.y*k-.05,z);s.rotation.y=yaw;tint(s,autumn);if(shadow)s.traverse(m=>{if(m.isMesh)m.castShadow=true;});scene.add(s);SCN.push(s);return s;};
 // the old oak becomes a real twisted tree
 const tw=await get('nature_TwistedTree_1');
 if(tw){const t=place(tw,OAK.x-.4,OAK.z-.6,7,.6,true,AUTUMN);if(t){oakG.visible=false;SEAS.oak=[];t.traverse(m=>{if(m.isMesh&&!Array.isArray(m.material)&&/leaf|leaves|foliage/i.test(m.material.name||''))SEAS.oak.push(m.material);});}}
 // forest ring
 const kinds=['nature_CommonTree_1','nature_CommonTree_2','nature_CommonTree_3','nature_CommonTree_4','nature_CommonTree_5','nature_Pine_1','nature_Pine_2','nature_Pine_3','nature_Pine_4','nature_Pine_5'];
 const models=await Promise.all(kinds.map(get));
 let n=0;
 for(let i=0;i<900&&n<56;i++){const a=Math.random()*TAU,r=Rn(WR+10,WR+34);const x=Math.sin(a)*r,z=Math.cos(a)*r;if(Math.hypot(x-POND.pos.x,z-POND.pos.z)<POND.r+3)continue;if(gY(x,z)<COAST.y+3||(woodsK(x,z)<.35&&Math.random()<(i<600?.94:.5)))continue;   // in small woods, not one by one; never on the beach
 
  const k=Math.floor(Math.random()*models.length);const isPine=k>=5;const tr=place(models[k],x,z,isPine?Rn(7,11):Rn(6,9.5),Math.random()*TAU,false,AUTUMN&&!isPine&&Math.random()<.7);if(tr)tr.traverse(m=>{if(m.isMesh&&!Array.isArray(m.material))clearMat(m.material);});n++;}
 // hide the old low-poly forest close in (keep it far away as filler)
 scene.traverse(o=>{if(o.isInstancedMesh&&o.geometry&&(o.geometry.type==='ConeGeometry'||o.geometry.type==='IcosahedronGeometry')&&o.parent===scene){o.visible=false;}});
 // bushes, rocks, ferns, mushrooms, flower clumps
 try{await bldWaitReady();}catch(e){}
 const [bush,bush2,rock1,rock2,rock3,fern,mush,mush2,fl3,fl4,clover]=await Promise.all(['nature_Bush_Common_Flowers','nature_Bush_Common','nature_Rock_Medium_1','nature_Rock_Medium_2','nature_Rock_Medium_3','nature_Fern_1','nature_Mushroom_Common','nature_Mushroom_Laetiporus','nature_Flower_3_Group','nature_Flower_4_Group','nature_Clover_1'].map(get));
 for(let i=0;i<14;i++){const [x,z]=diskPointR(9,16);const sc=Rn(.8,1.4);place(Math.random()<.6?bush:bush2,x,z,sc,Math.random()*TAU);SCENCOL.push({x,z,r:.42*sc,s:1,h:.9});}
 for(let i=0;i<7;i++){const [x,z]=diskPointR(6,15);const sc=Rn(.5,1.1);const r=place(pick([rock1,rock2,rock3]),x,z,sc,Math.random()*TAU,true);SCENCOL.push({x,z,r:.5*sc,s:1,h:.8});}
 for(let i=0;i<10;i++){const a=Math.random()*TAU,r=Rn(1,3.2);place(fern,OAK.x+Math.cos(a)*r,OAK.z+Math.sin(a)*r,Rn(.4,.7),Math.random()*TAU);}
 for(let i=0;i<9;i++){const a=Math.random()*TAU,r=Rn(.8,3);place(Math.random()<.6?mush:mush2,OAK.x+Math.cos(a)*r,OAK.z+Math.sin(a)*r,Rn(.12,.25),Math.random()*TAU);}
 for(let i=0;i<16;i++){const [x,z]=diskPointR(2,11);place(Math.random()<.5?fl3:fl4,x,z,Rn(.45,.7),Math.random()*TAU);}
 for(let i=0;i<10;i++){const [x,z]=diskPointR(1,9);place(clover,x,z,Rn(.18,.3),Math.random()*TAU);}
 // stepping stones from the bench to the pond
 const stones=await Promise.all(['nature_RockPath_Round_Small_1','nature_RockPath_Round_Small_2','nature_RockPath_Round_Small_3'].map(get));
 const A0=BENCH.pos.clone(),B0=POND.pos.clone();const dir=B0.clone().sub(A0);const L=dir.length();dir.normalize();
 for(let d=1.4;d<L-POND.r-.4;d+=.95){const p=A0.clone().add(dir.clone().multiplyScalar(d));const s=pick(stones);if(!s)continue;const m=s.scene.clone(true);const k=.55;m.scale.setScalar(k);m.userData.slim=.03;m.position.set(p.x+Rn(-.15,.15),gY(p.x,p.z)+.005,p.z+Rn(-.15,.15));SCN.push(m);m.rotation.y=Math.random()*TAU;m.traverse(x=>{if(x.isMesh)x.receiveShadow=true;});scene.add(m);}
 try{mergeScenery(SCN);}catch(e){}
 updateEnv();
}
/* ground detail texture */
(function(){const c=cnv(512,512);const x=c.getContext('2d');x.fillStyle='#bcbcbc';x.fillRect(0,0,512,512);
 for(let i=0;i<9000;i++){const px=Math.random()*512,py=Math.random()*512,l=Math.random()*9+3,a=-Math.PI/2+Rn(-.5,.5);const v=Math.floor(Rn(150,255));x.strokeStyle=`rgba(${v},${v},${v},${Rn(.25,.6)})`;x.lineWidth=Rn(.6,1.6);x.beginPath();x.moveTo(px,py);x.lineTo(px+Math.cos(a)*l,py+Math.sin(a)*l);x.stroke();}
 for(let i=0;i<260;i++){const px=Math.random()*512,py=Math.random()*512,r=Rn(2,10);const v=Math.floor(Rn(110,160));x.fillStyle=`rgba(${v},${v-8},${v-20},.35)`;x.beginPath();x.arc(px,py,r,0,TAU);x.fill();}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(70,70);t.encoding=THREE.sRGBEncoding;t.anisotropy=Math.min(MOBILE?4:8,renderer.capabilities.getMaxAnisotropy()||4);ground.material.map=t;ground.material.color=new THREE.Color(1.15,1.15,1.15);ground.material.needsUpdate=true;})();
/* butterflies */
const BF=[];(function(){const wingG=new THREE.PlaneGeometry(.09,.07);wingG.translate(.045,0,0);const cols=['#ffb347','#7fc4ff','#ffffff','#ff8fc2','#ffe066','#b39dff'];
 for(let i=0;i<12;i++){const g=new THREE.Group();const m=new THREE.MeshStandardMaterial({color:LC(pick(cols)),side:THREE.DoubleSide,roughness:.6,emissive:LC('#000000')});const l=new THREE.Mesh(wingG,m),r=new THREE.Mesh(wingG,m);r.scale.x=-1;g.add(l);g.add(r);scene.add(g);
  const [x,z]=diskPointR(1,10);BF.push({g,l,r,home:new THREE.Vector3(x,0,z),ph:Math.random()*TAU,sp:Rn(.4,.9)});}})();
function updButterflies(dt){const vis=W.day>.4&&W.rain<.3&&W.snow<.3&&SNW.k<.3;for(const b of BF){b.g.visible=vis;if(!vis)continue;b.ph+=dt*b.sp;const t=b.ph;const x=b.home.x+Math.sin(t*.7)*1.6+Math.sin(t*1.9)*.4,z=b.home.z+Math.cos(t*.5)*1.6;const y=gY(x,z)+.5+Math.sin(t*1.3)*.25;const p=b.g.position;const dx=x-p.x,dz=z-p.z;p.set(x,y,z);if(dx*dx+dz*dz>1e-6)b.g.rotation.y=Math.atan2(dx,dz);const f=Math.sin(T*18+b.ph*7)*1.1;b.l.rotation.y=f;b.r.rotation.y=-f;}}
/* cinematic grade */
function addGrade(){if(!composer||!THREE.ShaderPass)return;const sh={uniforms:{tDiffuse:{value:null},uVig:{value:.32},uSat:{value:1.12},uWarm:{value:.03}},
 vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform sampler2D tDiffuse;uniform float uVig,uSat,uWarm;varying vec2 vUv;void main(){vec4 c=LinearTosRGB(texture2D(tDiffuse,vUv));float l=dot(c.rgb,vec3(.299,.587,.114));c.rgb=mix(vec3(l),c.rgb,uSat);c.rgb=(c.rgb-.5)*1.05+.5;c.rgb+=vec3(uWarm,uWarm*.4,-uWarm*.6);vec2 d=vUv-.5;c.rgb*=1.-uVig*dot(d,d)*1.6;gl_FragColor=c;}'};
 const gp=composer.passes.find(x=>x.material&&x.material.fragmentShader&&/LinearTosRGB/.test(x.material.fragmentShader)&&x!==bloom);if(gp){const ix=composer.passes.indexOf(gp);composer.passes.splice(ix,1);}
 const p=new THREE.ShaderPass(sh);composer.addPass(p);GRADE=p;}
let GRADE=null;

/* ================= weather & world update ================= */
const PRESETS=[null,'dawn','day','sunset','night'];const PLABEL=['Live time','Dawn','Midday','Sunset','Night'];const PICON=['🕰️','🌄','☀️','🌇','🌙'];
let presetIdx=0;
const DYI={k:-1,len:12};   // (a day is as long as it is: worked out once in a quarter of an hour)
function dayInfo(d){const k=Math.floor(d.getTime()/9e5);if(k!==DYI.k){const doy=Math.floor((d-new Date(d.getFullYear(),0,0))/864e5);DYI.len=12+2.4*Math.cos((doy-172)/365*TAU);DYI.k=k;}const len=DYI.len,noon=12.4;return {rise:noon-len/2,set:noon+len/2,len};}
const SNT={s:-1,p:-1,t:0,hr:0,am:false};   // (the clock goes by whole seconds, and so does the sun)
function sunState(){const n=NOW(),s=Math.floor(n/1000);if(s!==SNT.s||presetIdx!==SNT.p){const q=sunWork(new Date(n));SNT.s=s;SNT.p=presetIdx;SNT.t=q.t;SNT.hr=q.hr;SNT.am=q.morning;}return {t:SNT.t,hr:SNT.hr,morning:SNT.am};}
function sunWork(d){const di=dayInfo(d);let hr=d.getHours()+d.getMinutes()/60+d.getSeconds()/3600;const p=PRESETS[presetIdx];
 if(p==='dawn')hr=di.rise+.35;else if(p==='day')hr=12.4;else if(p==='sunset')hr=di.set-.32;else if(p==='night')hr=23.2;
 let t;if(hr>=di.rise&&hr<=di.set)t=(hr-di.rise)/di.len*Math.PI;else{const nl=24-di.len;const since=hr>di.set?hr-di.set:hr+24-di.set;t=Math.PI+since/nl*Math.PI;}
 return {t,hr,morning:hr<12.4};}
function sunDirFor(t){return SET.clone().multiplyScalar(-Math.cos(t)).addScaledVector(UP,Math.sin(t)*.78).addScaledVector(SOUTH,Math.sin(t)*.35).normalize();}
const PAL={day:{top:'#2f86ff',hor:'#bfe6ff',cb:'#c8d8ec',cl:'#ffffff',sun:'#fff4e0',sunI:2.7,hs:'#d2e8ff',hg:'#6a9a3a',hI:.8,fog:'#cfe8ff',exp:1.0,glow:0,cover:.36,env:'#4f8a2a'},
 dusk:{top:'#2a3f86',hor:'#ff9a5a',cb:'#5a4a86',cl:'#ffb070',sun:'#ffb070',sunI:2.3,hs:'#b098d0',hg:'#7a5a40',hI:.7,fog:'#e8a080',exp:1.18,glow:.15,cover:.55,env:'#4a3a2a'},
 night:{top:'#0a1640',hor:'#1d3a80',cb:'#16245a',cl:'#2d4890',sun:'#a9c4ff',sunI:.78,hs:'#5470c8',hg:'#22325f',hI:.64,fog:'#152a60',exp:1.42,glow:1,cover:.22,env:'#101a40'}};
const RAINP={top:'#4a5566',hor:'#8a94a4',cb:'#5a6474',cl:'#a8b0bc',fog:'#7a8494'};
const PL={};for(const k in PAL){PL[k]={};for(const f in PAL[k])PL[k][f]=typeof PAL[k][f]==='string'?LC(PAL[k][f]):PAL[k][f];}
const RL={};for(const f in RAINP)RL[f]=LC(RAINP[f]);
const mixC=(f,out)=>out.setRGB(0,0,0).add(PL.day[f].clone().multiplyScalar(W.day)).add(PL.dusk[f].clone().multiplyScalar(W.dusk)).add(PL.night[f].clone().multiplyScalar(W.night));
const mixN=f=>PL.day[f]*W.day+PL.dusk[f]*W.dusk+PL.night[f]*W.night;
let envKey='';let envTimer=0;
const rainN=1600;const rainGeo=new THREE.BufferGeometry();const rainPos=new Float32Array(rainN*6);const rainSeed=[];
for(let i=0;i<rainN;i++)rainSeed.push({x:Rn(-12,12),y:Rn(0,14),z:Rn(-12,12),s:Rn(11,15)});
rainGeo.setAttribute('position',new THREE.BufferAttribute(rainPos,3));
const rainMat=new THREE.LineBasicMaterial({color:LC('#c8d8ec'),transparent:true,opacity:0,depthWrite:false});
const rainL=new THREE.LineSegments(rainGeo,rainMat);rainL.frustumCulled=false;scene.add(rainL);
/* ---------- snow ----------
   Falling: small crisp flakes that fall in the world, not round the camera. They fill a 24 x 14 x 24 m box that wraps ahead of the view; the fall, the sway and
   the drift are all worked out in the vertex shader from one clock (no per-flake work here, nothing uploaded each frame). The clock wraps every 840 s without a
   seam: every fall speed is a whole number of box heights per 840 s and every sway a whole number of turns. The flakes are always in the draw list with an empty
   draw range while it is dry, so their shader is built at start-up with all the others and not at the first snowfall. */
const snowN=1400;const snowGeo=new THREE.BufferGeometry();{const p=new Float32Array(snowN*3),a=new Float32Array(snowN*4);
 for(let i=0;i<snowN;i++){p[i*3]=Math.random()*24;p[i*3+1]=Math.random()*14;p[i*3+2]=Math.random()*24;a[i*4]=Math.floor(33+Math.random()*42)/60;a[i*4+1]=Math.random()*TAU;a[i*4+2]=.6+Math.random()*.9;a[i*4+3]=TAU*Math.floor(80+Math.random()*95)/840;}   // aS: fall m/s, phase, size, sway rad/s
 snowGeo.setAttribute('position',new THREE.BufferAttribute(p,3));snowGeo.setAttribute('aS',new THREE.BufferAttribute(a,4));snowGeo.setDrawRange(0,0);}
const snowMat=new THREE.ShaderMaterial({uniforms:{uT:{value:0},uC:{value:new THREE.Vector3()},uH:{value:600},uOp:{value:0},uCol:{value:new THREE.Color(1,1,1)},uDrift:{value:new THREE.Vector2()}},transparent:true,depthWrite:false,fog:false,
vertexShader:`uniform float uT,uH;uniform vec3 uC;uniform vec2 uDrift;attribute vec4 aS;varying float vA;
void main(){vec3 p=position;p.y-=uT*aS.x;p.x+=uDrift.x+sin(uT*aS.w+aS.y)*.28;p.z+=uDrift.y+cos(uT*aS.w+aS.y*1.7)*.28;
 vec3 B=vec3(24.,14.,24.);p=mod(p-uC+B*.5,B)-B*.5+uC;
 vec4 mv=viewMatrix*vec4(p,1.);float d=-mv.z;gl_Position=projectionMatrix*mv;
 float px=aS.z*.02*uH*projectionMatrix[1][1]/max(d,.1);gl_PointSize=clamp(px,1.5,uH*.0075);
 vA=smoothstep(.6,2.2,d)*(1.-smoothstep(9.,12.,length(p-uC)))*min(1.,px/1.5);}`,
fragmentShader:`uniform vec3 uCol;uniform float uOp;varying float vA;
void main(){float r=length(gl_PointCoord-.5);float a=smoothstep(.5,.12,r)*vA*uOp;if(a<.01)discard;gl_FragColor=vec4(uCol,a);}`});
const snowP=new THREE.Points(snowGeo,snowMat);snowP.frustumCulled=false;snowP.renderOrder=3;scene.add(snowP);
/* Lying: SNW.c is the one driver (0 bare .. 1 full). Winter keeps a full cover, a snowfall in any other season leaves a dusting of .5, and it melts when the
   snow stops. The snow is painted inside the ground's own shader (no second sheet over the land): each ground vertex carries how well snow holds there (aSnow.x:
   not on steep faces, thin round the fire, none under the water) and how bright it lies (aSnow.y: lit slopes and drifts), and that brightness is also its
   threshold, so open lit ground whitens first (from a cover of about .1) and shaded hollows fill in last (by about .9). The same cover frosts trees and rocks
   (FROST) and turns the bounce light and the reflections in the armour from meadow green to snow. The meadow follows a little behind (SNW.v): a dusting leaves the
   grass green and most flowers out; only as the blanket closes does the grass shorten to pale straw and the flowers go under (vegSnow). */
const SNW={c:0,k:0,v:0,first:true,mesh:null,geo:null,uC:{value:0},uA:{value:new THREE.Color(.82,.86,.93)},uB:{value:new THREE.Color(.5,.6,.8)},uP:{value:new THREE.Color(.7,.77,.9)},uG:{value:new THREE.Color(.21,.24,.185)},uK:{value:new THREE.Vector4(.26,.49,.72,.78)},uTr:{value:null},uN:{value:null},uTs:{value:new THREE.Vector4(1/192,0,0,0)},uW:{value:null},uWs:{value:new THREE.Vector2(1/192,0)}};   // k: the eased cover everything draws with; uA lit snow, uB its blue shade
const PATH_RGB='.395,.305,.2025';                                     // the earth of a worn path (the root of it: it is mixed the way the screen mixes)
function snwGround(m){if(!m||m._snw)return;m._snw=1;const ob=m.hasOwnProperty('onBeforeCompile')?m.onBeforeCompile:null,pk=m.hasOwnProperty('customProgramCacheKey')?m.customProgramCacheKey():(ob?ob.toString():'');
 m.onBeforeCompile=function(sh,r){if(ob)ob.call(this,sh,r);sh.uniforms.uSnowC=SNW.uC;sh.uniforms.uSnowA=SNW.uA;sh.uniforms.uSnowB=SNW.uB;sh.uniforms.uSnowP=SNW.uP;sh.uniforms.uSnowG=SNW.uG;sh.uniforms.uSnowK=SNW.uK;sh.uniforms.uTrail=SNW.uTr;sh.uniforms.uSnowN=SNW.uN;sh.uniforms.uTrailS=SNW.uTs;sh.uniforms.uWay=SNW.uW;sh.uniforms.uWayS=SNW.uWs;
  sh.vertexShader='attribute vec2 aSnow;varying vec2 vSnow;varying vec2 vSnW;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vSnow=aSnow;vSnW=(modelMatrix*vec4(transformed,1.)).xz;');
  /* the snow is not one white sheet: here and there it lies thin, as a dusting over pale frosted grass (wide soft edges and one calm colour: the meadow's own dark flecks showing through
     in sharp-edged patches looked like mould); it is a shade darker where people walk and worn down to the earth where they walk all day (uTrail: a small map of the land that every
     walker leaves a mark in), and its own colour runs from a warm lit white to a blue shade */
  sh.fragmentShader='uniform float uSnowC;uniform vec3 uSnowA,uSnowB,uSnowP,uSnowG;uniform vec4 uSnowK;uniform sampler2D uTrail,uSnowN,uWay;uniform vec4 uTrailS;uniform vec2 uWayS;varying vec2 vSnow;varying vec2 vSnW;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
if(uWayS.y>.003){float wy=texture2D(uWay,vSnW*uWayS.x+.5).r*uWayS.y;vec3 wq=mix(sqrt(diffuseColor.rgb),vec3(${PATH_RGB}),wy);diffuseColor.rgb=wq*wq;}
if(uSnowC>.003){float sg=.5;
#ifdef USE_MAP
 sg=texelColor.g;
#endif
 vec2 sq=vSnW*uTrailS.x+.5;float thin=texture2D(uSnowN,vSnW*uTrailS.z).r,tr=uTrailS.y>.5?texture2D(uTrail,sq).r:0.;
 float sy=clamp(vSnow.y+(texture2D(uSnowN,vSnW*uTrailS.z*.37+vec2(.31,.67)).r-.5)*.9,0.,1.);
 float st=clamp((uSnowC-.06-(1.-sy)*.72)*5.,0.,1.);float sk=smoothstep(.2,.45,vSnow.x*st+(sg-.5)*.12);
 float bare=(1.-smoothstep(uSnowK.x,uSnowK.y,thin))*uSnowK.z;
 float pack=smoothstep(.06,.5,tr),mud=smoothstep(.6,1.,tr);
 vec3 sn=mix(uSnowB,uSnowA,clamp(sy*.62+thin*.55-.08,0.,1.))*(.97+.06*sg);sn*=mix(vec3(1.),uSnowP,pack*.85);
 float sk2=sk*(1.-bare)*(1.-mud*.7);
 vec3 gr=diffuseColor.rgb;gr=mix(gr,uSnowG*(.9+.2*sg),sk*uSnowK.w);gr=mix(gr,gr*vec3(.95,.8,.62),sk*max(mud,pack*.4));
 diffuseColor.rgb=mix(gr,sn,sk2);}`);};
 m.customProgramCacheKey=()=>pk+'|gsnow9';m.needsUpdate=true;}
snwGround(ground.material);
function snwPaint(){const P=groundGeo.attributes.position,N=groundGeo.attributes.normal,n=P.count,a2=new Float32Array(n*2),cp=CAMP.pos;
 for(let i=0;i<n;i++){const x=P.getX(i),z=P.getZ(i),nx=N.getX(i),ny=N.getY(i),nz=N.getZ(i);
  let a=1-smooth(.2,.5,1-ny)*.92;                                     // it does not lie on steep ground
  a*=.3+.7*smooth(.9,2.8,Math.hypot(x-cp.x,z-cp.z));                 // trodden thin round the fire
  a*=smooth(PONDC.r-2.4,PONDC.r-.8,Math.hypot(x-PONDC.x,z-PONDC.z));a*=smooth(LAKEC.r-3,LAKEC.r-1,Math.hypot(x-LAKEC.x,z-LAKEC.z));   // none on the pond and lake beds (the edge of it is hidden under the water)
  const f=clamp((nx*.42+ny*.8+nz*.43-.62)/.3,0,1);                   // a soft light from the south-east (the long drifts and their small ripples are drawn point by point now: kept here, one value for every two steps of ground, they showed as square blocks)
  a2[i*2]=a;a2[i*2+1]=.25+f*.45;}
 groundGeo.setAttribute('aSnow',new THREE.BufferAttribute(a2,2));SNW.geo=groundGeo;}
/* the look of snowy weather, as it should appear on screen: a bright soft overcast, never a dark lid. Day, dusk/dawn and night are blended like the main palette.
   The sky and the fog reach the screen as they are on a phone (no post pass) but go through the gamma pass on a desktop, so each colour is kept both ways. */
const SN54={last:-1,frost:new THREE.Color(.78,.7,.5),white:new THREE.Color(1,1,1),v:new THREE.Vector3(),raw:{},lin:{},mix:{},
 scr:{day:{top:'#8497b5',hor:'#c3d0e2',cb:'#93a3bc',cl:'#e2e9f2',fog:'#a9b8d0',sun:'#ccccd9',flake:'#ffffff'},dusk:{top:'#7c86a6',hor:'#cfc6d3',cb:'#8a90ad',cl:'#e9d9da',fog:'#cfc6d3',sun:'#ccccd9',flake:'#f4f0f4'},night:{top:'#1c2438',hor:'#3a4763',cb:'#252e45',cl:'#45526f',fog:'#2a3550',sun:'#ccccd9',flake:'#8ca1cc'}},
 lit:{day:{hs:[.8,.87,1],hg:[.55,.62,.75],env:[.62,.7,.82]},dusk:{hs:[.72,.66,.82],hg:[.5,.46,.55],env:[.42,.38,.45]},night:{hs:[.33,.44,.78],hg:[.1,.14,.26],env:[.045,.06,.13]}}};   // scr: colours as seen (sky, cloud, fog, sun haze, flakes); lit: light that falls on things (sky light, bounce off the snow, the floor the armour mirrors)
for(const t in SN54.scr){SN54.raw[t]={};SN54.lin[t]={};for(const f in SN54.scr[t]){SN54.raw[t][f]=new THREE.Color(SN54.scr[t][f]);SN54.lin[t][f]=LC(SN54.scr[t][f]);SN54.mix[f]=new THREE.Color();}for(const f in SN54.lit[t]){SN54.raw[t][f]=SN54.lin[t][f]=new THREE.Color(...SN54.lit[t][f]);SN54.mix[f]=new THREE.Color();}}
function snowPal(){const P=(composer&&PERF.tier>0)?SN54.lin:SN54.raw,o=SN54.mix,d=W.day,k=W.dusk,n=W.night;for(const f in o){const a=P.day[f],b=P.dusk[f],c=P.night[f];o[f].setRGB(a.r*d+b.r*k+c.r*n,a.g*d+b.g*k+c.g*n,a.b*d+b.b*k+c.b*n);}return o;}
function vegTint(){const cur=SEAS.cur;if(!cur)return;const tn=SEASON_TINT[cur],q=VEG.q;     // the season's tint; under snow the grass is left to its own straw colours and what flowers still show look dry and dull
 for(const g of grassList()){const c=g.material.color.setRGB(tn[0]*(cur==='winter'?.92:1),tn[1],tn[2]);if(g.userData.veg==='grass')c.lerp(SN54.white,q);else c.lerp(SN54.frost,q*.7).multiplyScalar(1-q*.2);}}
function snwTick(dt){if(!SNW.geo)snwPaint();if(!ground.material._snw)snwGround(ground.material);
 const winter=(SEAS.cur||SEASON0.name)==='winter',want=winter?1:(W.snow>.35?.5:0);                                      // outside winter a snowfall leaves a dusting, not a blanket
 if(SNW.first){SNW.first=false;SNW.c=winter?1:(W.weather==='snow'?.5:0);}else SNW.c+=clamp(want-SNW.c,-dt/55,dt/(winter?10:38));
 const k=SNW.k=smooth(0,1,SNW.c),v=SNW.v=smooth(.35,1,k);SNW.uC.value=k;FROST.k.value=k;WIND.uSnowG.value=v;
 const q=Math.round(v*20)/20,key=q+'|'+SEAS.cur;if(key!==SN54.last){SN54.last=key;vegSnow(q);vegTint();}}                // grass and flowers follow in twenty small steps
function sn54Tick(dt){const s=W.snow,on=s>.02,U=snowMat.uniforms;snowGeo.setDrawRange(0,on?snowN:0);if(!on)return;
 camera.getWorldDirection(SN54.v);U.uT.value=T%840;U.uH.value=renderer.domElement.height;U.uC.value.set(camera.position.x+SN54.v.x*6,controls.target.y+4,camera.position.z+SN54.v.z*6);
 const d=U.uDrift.value;d.x=(d.x+dt*.22)%24;d.y=(d.y+dt*.08)%24;U.uOp.value=Math.min(1,s*1.1);U.uCol.value.copy(SN54.mix.flake);}
function snwMesh(){return null;}   // there is no snow sheet any more (kept for anything that still asks)
const WEATHERS=['clear','rain','storm','snow','fog','flood'];const WICON={clear:'🌤️',rain:'🌧️',storm:'⛈️',snow:'❄️',fog:'🌫️',flood:'🌊'};
let nextStormBolt=0;
function setWeather(w){if(!WEATHERS.includes(w))return;W.weather=w;W.rainT=(w==='rain'||w==='storm'||w==='flood')?1:0;W.floodT=w==='flood'?1:0;W.storm=w==='storm'||w==='flood';if(w==='flood'){addEvent('A flood is rising over the meadow.');setTimeout(()=>situationCheck(true),6000);}W.snowT=w==='snow'?1:0;W.fogT=w==='fog'?1:0;$('#pRain').firstChild.nodeValue=WICON[w];$('#pRainLbl').textContent=w[0].toUpperCase()+w.slice(1);mem.weather=w;saveSoon();}
function updWorld(dt){
 const ss=sunState();W.hr=ss.hr;W.morning=ss.morning;const sd=sunDirFor(ss.t);W.e=sd.y;
 W.night=smooth(-.02,-.22,W.e);W.day=smooth(.06,.38,W.e);W.dusk=Math.max(0,1-W.night-W.day);
 W.rain+=(W.rainT-W.rain)*Math.min(1,dt*.35);W.flood=(W.flood||0)+((W.floodT||0)-(W.flood||0))*Math.min(1,dt*.05);{const k=(1+W.flood*4.3)*(POND.pf||1);POND.m.scale.set(k,k,1);POND.m.position.y=POND.y0+W.flood*.14;POND.rEff=POND.r*k;}W.snow+=(W.snowT-W.snow)*Math.min(1,dt*.3);W.fog+=(W.fogT-W.fog)*Math.min(1,dt*.3);
 snwTick(dt);const s=W.snow,cv=SNW.k,SP=snowPal();        // s: snow falling, cv: snow lying, SP: the snowy-weather colours for this hour
 const gray=Math.max(W.rain,W.fog*.7)*.8;                 // rain and fog grey the sky; snow has its own bright overcast, blended in by s
 mixC('top',SU.uTop.value).lerp(RL.top,gray*(1-W.night*.7)).lerp(SP.top,s);mixC('hor',SU.uHorizon.value).lerp(RL.hor,gray*(1-W.night*.7)).lerp(SP.hor,s);
 mixC('cb',SU.uCloudBase.value).lerp(RL.cb,gray*(1-W.night*.7)).lerp(SP.cb,s);mixC('cl',SU.uCloudLit.value).lerp(RL.cl,gray*(1-W.night*.7)).lerp(SP.cl,s);mixC('sun',SU.uSunColor.value);
 SU.uSunDir.value.copy(sd);SU.uTime.value=T;SU.uNight.value=W.night;SU.uDusk.value=W.dusk;SU.uCover.value=lerp(lerp(mixN('cover'),.97,W.rain),.82,s);SU.uRain.value=Math.max(W.rain,W.snow,W.fog*.6);SU.uSnow.value=Math.max(s,cv);
 W.flash=Math.max(0,W.flash-dt*4.5);SU.uFlash.value=W.flash>.01?W.flash*(.6+.4*Math.sin(T*90)):0;
 mixC('hs',hemi.color).lerp(SP.hs,Math.max(s,cv*.5));mixC('hg',hemi.groundColor).lerp(SP.hg,cv);hemi.intensity=mixN('hI')*(1-gray*.2)*lerp(1,.9,Math.max(s,cv*.5))*styleHemi()+W.flash*.8;   // light bounced up off snow is pale blue, not meadow green
 const lightDir=W.night>.5?SU.uMoonDir.value:sd;if(W.night>.5)sun.color.set(PL.night.sun);else sun.color.copy(SU.uSunColor.value);SU.uSunColor.value.lerp(SP.sun,s*.75);
 sun.intensity=lerp(mixN('sunI')*(1-gray*.85)*lerp(1,.94,cv*W.day),lerp(1.4,.55,W.night),s)*(W.e<-.02&&W.night<.5?Math.max(0,1+W.e*8):W.night>.5?.04+.96*smooth(.5,.8,W.night):1);   // snowfall: a soft sun through thin cloud; a clear day on snow: less sun, or the white glares
 const f=KS.pos;sun.position.set(f.x+lightDir.x*25,gY(f.x,f.z)+Math.max(lightDir.y,.12)*25,f.z+lightDir.z*25);sun.target.position.set(f.x,gY(f.x,f.z),f.z);
 mixC('fog',scene.fog.color).lerp(RL.fog,gray*(1-W.night*.6)).lerp(SP.fog,s);scene.fog.density=.0034+W.rain*.0121+W.snow*.0062+W.fog*.052;
 renderer.toneMappingExposure=(mixN('exp')+W.flash*.5)*styleExp()*(1-cv*(.05*W.day+.12*W.night+.04*W.dusk)-.05*s*(1-W.night));   // white ground needs less exposure, most of all under the night's boosted one
 glowMat.emissiveIntensity=mixN('glow')*1.7;ffMat.opacity=mixN('glow')*(1-W.rain)*(1-W.snow)*(1-cv)*.95;
 if(bloom){bloom.strength=.32+W.night*.42;bloom.threshold=.88-W.night*.2;}
 boltLight.intensity=Math.max(0,boltLight.intensity-dt*200);
 WIND.uTime.value=T;WIND.uWind.value=1+W.rain*1.4+(W.storm?1.2:0);WIND.uJob.value.set(KS.pos.x,0,KS.pos.z);WIND.uCam.value.copy(camera.position);
 mixC('env',envGroundMat.color).lerp(SP.env,cv);          // the floor the armour mirrors: snow, not meadow
 envTimer-=dt;const key=Math.round(W.e*40)+'|'+Math.round(gray*5)+'|'+presetIdx+'|'+Math.round(s*4)+'|'+Math.round(cv*4);if(envTimer<=0&&key!==envKey){envKey=key;envTimer=MOBILE?6:2;updateEnv();}
 for(let i=0;i<FF;i++){const s=ffSeed[i];ffPos[i*3]=s.x+Math.sin(T*s.s+s.p)*.6;ffPos[i*3+1]=(RT<s.gt?s.gy:(s.gt=RT+2+i%7*.1,s.gy=gY(s.x,s.z)))+s.y+Math.sin(T*s.s*1.3+s.p*2)*.25;ffPos[i*3+2]=s.z+Math.cos(T*s.s*.8+s.p)*.6;}ffGeo.attributes.position.needsUpdate=true;
 rainMat.opacity=W.rain*.42;rainL.visible=W.rain>.02;const c=controls.target;
 if(rainL.visible){for(let i=0;i<rainN;i++){const s=rainSeed[i];s.y-=s.s*dt;if(s.y<-1){s.y+=15;s.x=Rn(-12,12);s.z=Rn(-12,12);}const x=c.x+s.x,z=c.z+s.z,y=c.y+s.y-3;rainPos[i*6]=x;rainPos[i*6+1]=y;rainPos[i*6+2]=z;rainPos[i*6+3]=x+.03;rainPos[i*6+4]=y+.38;rainPos[i*6+5]=z+.01;}rainGeo.attributes.position.needsUpdate=true;}
 sn54Tick(dt);
 if(W.storm&&T>nextStormBolt){nextStormBolt=T+Rn(6,15);const a=Math.random()*TAU,r=Rn(18,40);strike(Math.cos(a)*r,Math.sin(a)*r,true);}
 if(fallMesh){for(let i=0;i<falling.length;i++){const l=falling[i];l.y-=l.vy*dt*(1+W.rain);l.x+=Math.sin(T*l.sp+l.ph)*dt*.35+dt*.12;l.z+=Math.cos(T*l.sp*.7+l.ph)*dt*.2;if(l.y<gY(l.x,l.z))resetLeaf(l);dummy.position.set(l.x,l.y,l.z);dummy.rotation.set(T*l.sp+l.ph,T*l.sp*.6,l.ph);dummy.scale.set(1,1,1);dummy.updateMatrix();fallMesh.setMatrixAt(i,dummy.matrix);}fallMesh.instanceMatrix.needsUpdate=true;}
 for(let i=bolts.length-1;i>=0;i--){const b=bolts[i];b.life-=dt;b.g.visible=b.life>0&&Math.sin(T*70)>-.4;if(b.life<=0){scene.remove(b.g);bolts.splice(i,1);}}
 for(let i=scorches.length-1;i>=0;i--){const s=scorches[i];s.life-=dt;s.m.material.opacity=Math.min(.7,s.life/10*.7);if(s.life<=0){scene.remove(s.m);s.m.geometry.dispose();scorches.splice(i,1);}}
 if(POND.m)POND.m.material.color.setHSL(.58,.62,.45+Math.sin(T*.6)*.01-W.night*.2);
}

