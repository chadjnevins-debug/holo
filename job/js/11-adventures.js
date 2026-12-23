/* ================= inside his dreams, the cave under the mountain, the ruined castle ================= */
const DRM={on:false,scene:null,mode:null,t:0,hand:null,lights:[],isl:[]};
function pocketScene(fogCol,dens){const sc=new THREE.Scene();sc.fog=new THREE.FogExp2(fogCol,dens);sc.background=new THREE.Color(fogCol);return sc;}
function moveJobTo(sc){sc.add(K.anchor);}
function enterDream(){if(DRM.on||!KS.sleeping||CAVE.on)return;closeMenu&&closeMenu();const sc=pocketScene(0x1a0f33,.045);DRM.scene=sc;DRM.on=true;DRM.t=T;DRM.mode='watch';const P=K.anchor.position.clone();
 const hemi=new THREE.HemisphereLight(0x9f8cff,0x1a0f33,.9);sc.add(hemi);const key=new THREE.PointLight(0xc9b6ff,1.6,30);key.position.set(P.x,P.y+4,P.z);sc.add(key);DRM.lights=[hemi,key];
 const rockM=new THREE.MeshStandardMaterial({color:0x5a4a7a,roughness:.9,flatShading:true});const grassM=new THREE.MeshStandardMaterial({color:0x6a8f6a,roughness:.9,flatShading:true});
 const ppl=people().slice(0,4);const mem2=[...(lifeInit().major||[]).slice(-3).map(m=>m.text)];DRM.isl=[];
 for(let i=0;i<7;i++){const g=new THREE.Group();const a=i/7*TAU,r=Rn(4,8);g.position.set(P.x+Math.cos(a)*r,P.y+Rn(-1.5,2.5),P.z+Math.sin(a)*r);const rk=new THREE.Mesh(new THREE.DodecahedronGeometry(1.3,0),rockM);rk.scale.set(1,.45,1);g.add(rk);const top=new THREE.Mesh(new THREE.CylinderGeometry(1.15,1.2,.15,8),grassM);top.position.y=.55;g.add(top);
  if(i===0){const tr=new THREE.Mesh(new THREE.CylinderGeometry(.08,.12,1.2,6),new THREE.MeshStandardMaterial({color:0x4a3525}));tr.position.y=1.2;g.add(tr);const cr=new THREE.Mesh(new THREE.SphereGeometry(.7,10,8),new THREE.MeshStandardMaterial({color:0x7fae6a,flatShading:true}));cr.position.y=2;g.add(cr);}
  else if(i===1){const pd=new THREE.Mesh(new THREE.CircleGeometry(.8,20),new THREE.MeshStandardMaterial({color:0x6fc3ff,emissive:0x2a5a9a,emissiveIntensity:.8}));pd.rotation.x=-Math.PI/2;pd.position.y=.64;g.add(pd);}
  else if(ppl[i-2]){const fig=new THREE.Mesh(new THREE.CylinderGeometry(.18,.24,1.1,10),new THREE.MeshBasicMaterial({color:0xffe9c2,transparent:true,opacity:.75}));fig.position.y=1.2;g.add(fig);const hd=new THREE.Mesh(new THREE.SphereGeometry(.2,12,10),fig.material);hd.position.y=1.95;g.add(hd);g.userData.name=ppl[i-2].spec.name;}
  else{const lan=new THREE.Mesh(new THREE.SphereGeometry(.16,10,8),new THREE.MeshBasicMaterial({color:0xffd27a}));lan.position.y=1.3;g.add(lan);}
  g.userData.ph=Math.random()*TAU;sc.add(g);DRM.isl.push(g);}
 const hand=new THREE.Group();const hm=new THREE.MeshStandardMaterial({color:0xf3d9c4,emissive:0x8a6040,emissiveIntensity:.35,roughness:.7});const palm=new THREE.Mesh(new THREE.BoxGeometry(2.2,.5,2.4),hm);hand.add(palm);for(let f=0;f<4;f++){const fg=new THREE.Mesh(new THREE.CylinderGeometry(.22,.24,1.8,8),hm);fg.rotation.x=Math.PI/2;fg.position.set(-.8+f*.53,0,2.1);hand.add(fg);}const th=new THREE.Mesh(new THREE.CylinderGeometry(.25,.27,1.3,8),hm);th.rotation.z=Math.PI/2.6;th.position.set(1.5,0,.5);hand.add(th);
 hand.position.set(P.x,P.y+7,P.z-1.5);hand.rotation.x=.25;sc.add(hand);DRM.hand=hand;
 const mg=new THREE.BufferGeometry(),mp=new Float32Array(300*3);for(let i=0;i<300;i++){mp[i*3]=P.x+Rn(-12,12);mp[i*3+1]=P.y+Rn(-3,9);mp[i*3+2]=P.z+Rn(-12,12);}mg.setAttribute('position',new THREE.BufferAttribute(mp,3));const motes=new THREE.Points(mg,new THREE.PointsMaterial({size:.12,map:TEX.glow,color:0xd9c9ff,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));sc.add(motes);DRM.motes=motes;
 moveJobTo(sc);KS.dreamPos=P;controls.r=Math.max(controls.r,8);
 const L=lifeInit();const txt=L.lastDream&&NOW()-L.lastDream.t<12*36e5?L.lastDream.text:pick(DREAM_CANNED);showCard('🌙 His dream',txt,'You are inside it. He doesn\'t know you\'re here… yet.');stat('dreamsEntered');
 setTimeout(()=>{if(!DRM.on)return;choiceSheet('🌙 Inside his dream','What do you do here?',[['comfort','🕊️','Comfort him','Warm light. A gentle hand.'],['haunt','🕸️','Haunt him','Make the hand close in.'],['speak','💬','Whisper to him','Type below — he\'ll hear it as a dream.'],['leave','🚪','Leave his dream','']],k=>dreamChoice(k));},3500);}
function dreamChoice(k){if(!DRM.on)return;if(k==='leave'){leaveDream();return;}DRM.mode=k;
 if(k==='comfort'){DRM.scene.fog.color.set(0x3a2a18);DRM.scene.background.set(0x3a2a18);DRM.lights[0].color.set(0xffd9a0);DRM.lights[1].color.set(0xffc870);hearts(10);setTimeout(()=>think('💤','mm… warm…'),1500);lifeInit().dreamMood='comfort';addEvent('In his dream, a great warm hand cradled him and everything was safe. He will remember this.');godShift(5,3);}
 else if(k==='haunt'){DRM.scene.fog.color.set(0x2a0608);DRM.scene.background.set(0x2a0608);DRM.lights[0].color.set(0xff5040);DRM.lights[1].color.set(0xff2a1a);setTimeout(()=>think('💤','no… no, not the hand… please…'),1500);lifeInit().dreamMood='haunt';addEvent('In his dream, a giant hand closed in on him and the sky turned red. He will wake shaken.');godShift(-6,6);}
 else if(k==='speak'){DRM.whisper=true;toast('🌙 Type below. He will hear it in his dream.');try{$('#msg').focus();}catch(e){}}
 setTimeout(()=>{if(DRM.on&&k!=='speak')leaveDream();},16000);}
function dreamTick(dt){if(!DRM.on)return;if(!KS.sleeping){leaveDream();return;}const t=T-DRM.t;for(const g of DRM.isl){g.position.y+=Math.sin(T*.6+g.userData.ph)*dt*.3;g.rotation.y+=dt*.08;}
 if(DRM.hand){const P=KS.dreamPos;const close=DRM.mode==='haunt'?Math.min(1,(T-DRM.t)/14):0;const ty=P.y+7-close*4.6;DRM.hand.position.y+=(ty-DRM.hand.position.y)*dt*.6;DRM.hand.position.y+=Math.sin(T*.7)*.004;DRM.hand.scale.setScalar(1+close*.6);if(DRM.mode==='comfort'){DRM.hand.position.y+=((P.y+2.4)-DRM.hand.position.y)*dt*.4;}}
 if(DRM.motes)DRM.motes.rotation.y+=dt*.03;}
function leaveDream(){if(!DRM.on)return;DRM.on=false;scene.add(K.anchor);const sc=DRM.scene;DRM.scene=null;sc.traverse(o=>{if(o.geometry&&o!==K.anchor)try{o.geometry.dispose();}catch(e){}});toast('🌙 You slip out of his dream.');saveSoon();}
/* ---------- the cave ---------- */
const CAVE={on:false,scene:null,ent:null,mtn:null,t:0,floorY:0,step:0};
function caveEntrance(){if(CAVE.ent)return CAVE.ent;const m=MTNS.slice().sort((a,b)=>Math.hypot(a.x,a.z)-Math.hypot(b.x,b.z))[0];if(!m)return null;const dir=new THREE.Vector3(-m.x,0,-m.z).normalize();let x=m.x+dir.x*m.R*.62,z=m.z+dir.z*m.R*.62;CAVE.mtn=m;
 const g=new THREE.Group();g.position.set(x,gY(x,z),z);g.rotation.y=Math.atan2(dir.x,dir.z);const dark=new THREE.Mesh(new THREE.CircleGeometry(2.1,24,0,Math.PI),new THREE.MeshBasicMaterial({color:0x050404}));dark.position.set(0,0,.2);g.add(dark);
 const arch=new THREE.Mesh(new THREE.TorusGeometry(2.2,.55,6,16,Math.PI),new THREE.MeshStandardMaterial({color:LC('#6a645c'),roughness:1,flatShading:true}));arch.position.z=.3;g.add(arch);for(let i=0;i<5;i++){const r=new THREE.Mesh(new THREE.DodecahedronGeometry(Rn(.3,.7),0),arch.material);r.position.set(Rn(-2.8,2.8),Rn(0,.3),Rn(.4,1.4));g.add(r);}
 const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:radTex('rgba(120,220,255,.7)','rgba(80,120,255,.15)'),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));glow.scale.set(3,2,1);glow.position.set(0,.8,-.2);g.add(glow);
 g.userData.ev={kind:'cave'};scene.add(g);EVID.add(g);CAVE.ent=g;return g;}
function caveNear(){const e=CAVE.ent;return e&&KS.mode==='normal'&&!CAVE.on&&!DRM.on&&Math.hypot(KS.pos.x-e.position.x,KS.pos.z-e.position.z)<3.2;}
function enterCave(){if(CAVE.on)return;const e=CAVE.ent;const sc=pocketScene(0x07090c,.06);CAVE.scene=sc;CAVE.on=true;CAVE.t=T;CAVE.step=0;const P=new THREE.Vector3(e.position.x,e.position.y,e.position.z);CAVE.floorY=P.y;CAVE.origin=P.clone();
 sc.add(new THREE.HemisphereLight(0x3a4a70,0x0e0c0a,.4));const torch=new THREE.PointLight(0xffa860,2.2,12,1.3);sc.add(torch);CAVE.torch=torch;
 const wallM=new THREE.MeshStandardMaterial({color:0x463f37,roughness:1,flatShading:true,side:THREE.BackSide,emissive:0x0c0a10});const shell=new THREE.Mesh(new THREE.SphereGeometry(11,18,12),wallM);shell.scale.set(1,.42,1);shell.position.set(P.x,P.y+2.2,P.z);sc.add(shell);
 const floor=new THREE.Mesh(new THREE.CircleGeometry(10.5,32),new THREE.MeshStandardMaterial({color:0x332e28,roughness:1}));floor.rotation.x=-Math.PI/2;floor.position.set(P.x,P.y+.01,P.z);sc.add(floor);
 const stM=new THREE.MeshStandardMaterial({color:0x3e3832,roughness:1,flatShading:true});for(let i=0;i<26;i++){const a=Math.random()*TAU,r=Rn(1.5,9);const st=new THREE.Mesh(new THREE.ConeGeometry(Rn(.12,.35),Rn(.6,1.8),6),stM);st.rotation.x=Math.PI;st.position.set(P.x+Math.cos(a)*r,P.y+Rn(3.4,4.4),P.z+Math.sin(a)*r);sc.add(st);}
 CAVE.crystals=[];const cc=[0x6fe8ff,0xb48cff,0x7dffb0];for(let i=0;i<4;i++){const a=i/4*TAU+.6,r=Rn(4,7.5);const x=P.x+Math.cos(a)*r,z=P.z+Math.sin(a)*r;const col=cc[i%3];const grp=new THREE.Group();grp.position.set(x,P.y,z);for(let k=0;k<5;k++){const cr=new THREE.Mesh(new THREE.OctahedronGeometry(Rn(.18,.42),0),new THREE.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:1.1,roughness:.2,metalness:.1,transparent:true,opacity:.92,toneMapped:false}));cr.scale.y=2.2;cr.position.set(Rn(-.4,.4),Rn(.2,.6),Rn(-.4,.4));cr.rotation.set(Rn(-.4,.4),Rn(0,3),Rn(-.4,.4));grp.add(cr);}const pl=new THREE.PointLight(col,1.8,10,1.2);pl.position.y=.8;grp.add(pl);sc.add(grp);CAVE.crystals.push(grp);}
 const pool=new THREE.Mesh(new THREE.CircleGeometry(2.2,28),new THREE.MeshStandardMaterial({color:0x10303a,emissive:0x0a3a4a,emissiveIntensity:.6,roughness:.05,metalness:.4}));pool.rotation.x=-Math.PI/2;const pa=Math.random()*TAU;pool.position.set(P.x+Math.cos(pa)*6.5,P.y+.03,P.z+Math.sin(pa)*6.5);sc.add(pool);CAVE.pool=pool;
 const cr=new THREE.Group();const sk=new THREE.MeshStandardMaterial({color:0xd9d3c4,roughness:.5,emissive:0x2a2620});const body=new THREE.Mesh(new THREE.SphereGeometry(.5,16,10),sk);body.scale.set(2.6,.7,1);cr.add(body);const head=new THREE.Mesh(new THREE.SphereGeometry(.4,14,10),sk);head.scale.set(1.3,.8,1.1);head.position.x=1.4;cr.add(head);for(const zz of [-.18,.18]){const ey=new THREE.Mesh(new THREE.SphereGeometry(.08,8,6),new THREE.MeshBasicMaterial({color:0xaaffff}));ey.position.set(1.75,.12,zz);cr.add(ey);}
 const tail=new THREE.Mesh(new THREE.ConeGeometry(.25,1.6,8),sk);tail.rotation.z=Math.PI/2;tail.position.x=-1.9;cr.add(tail);for(const [lx,lz] of [[.8,.5],[.8,-.5],[-.7,.5],[-.7,-.5]]){const lg=new THREE.Mesh(new THREE.CylinderGeometry(.08,.1,.5,6),sk);lg.position.set(lx,-.3,lz);lg.rotation.x=lz>0?.6:-.6;cr.add(lg);}
 cr.position.copy(pool.position).add(new THREE.Vector3(0,.35,0));cr.position.x+=1.4;cr.rotation.y=Math.atan2(P.x-cr.position.x,P.z-cr.position.z)-Math.PI/2;sc.add(cr);CAVE.beast=cr;
 moveJobTo(sc);KS.inCave=true;clearQ();KS.nextAuto=T+9999;controls.r=Math.min(controls.r,6);$('#caveOut').classList.add('show');stat('caves');addEvent('He went down into the dark cave under the mountain.');addNews('🕳️','Job went into the cave under the mountain.');
 const c0=CAVE.crystals[0],c1=CAVE.crystals[1];Q(A.wait(1.5),A.fn(()=>say(pick(['It\'s so dark… wait. Something\'s glowing.','Hello? …Hello-o-o…','I can hear water dripping.']))),A.walk(c0.position.x+.8,c0.position.z+.8,.3),A.fn(()=>facePoint(c0.position)),A.anim('Interact',2.2,{once:true}),A.fn(()=>{think('💎',pick(['They\'re warm. Crystals that are WARM.','It hums when I touch it.']));mem.crystals=(mem.crystals||0)+1;}),A.wait(2),A.walk(c1.position.x+.8,c1.position.z+.8,.3),A.fn(()=>facePoint(CAVE.pool.position)),A.wait(1),A.fn(()=>{CAVE.step=1;say(pick(['There\'s something in the water…','Don\'t move. Don\'t. Move.','…It\'s looking at me.']));setTimeout(()=>{if(CAVE.on&&!reactAI('Deep in a crystal cave under the mountain, a huge pale blind creature has risen from an underground pool and is slowly turning its glowing eyes toward him. React — terrified, fascinated, or both.',.2,true)){}},1800);}));
 showCard('🕳️ The cave','He\'s inside the mountain.','Crystals glow in the dark. Something lives in the pool. Tap "Pull him out" when you want him back.');}
function caveTick(dt){if(!CAVE.on)return;const a=K.anchor.position;CAVE.torch.position.set(a.x,a.y+2,a.z);if(CAVE.beast){const b=CAVE.beast;b.position.y=CAVE.pool.position.y+.35+(CAVE.step?Math.min(.6,(T-CAVE.t)*.02):0)+Math.sin(T*1.2)*.03;b.rotation.y+=wrapA(Math.atan2(a.x-b.position.x,a.z-b.position.z)-Math.PI/2-b.rotation.y)*dt*(CAVE.step?.6:.05);}
 for(const g of CAVE.crystals)g.children.forEach((c,i)=>{if(c.isMesh)c.material.emissiveIntensity=.9+Math.sin(T*2+i)*.25;});const d=Math.hypot(KS.pos.x-CAVE.origin.x,KS.pos.z-CAVE.origin.z);if(d>9.6){const k=9.6/d;KS.pos.x=CAVE.origin.x+(KS.pos.x-CAVE.origin.x)*k;KS.pos.z=CAVE.origin.z+(KS.pos.z-CAVE.origin.z)*k;}}
function leaveCave(){if(!CAVE.on)return;CAVE.on=false;KS.inCave=false;scene.add(K.anchor);const e=CAVE.ent;const out=new THREE.Vector3(-e.position.x,0,-e.position.z).normalize().multiplyScalar(4);KS.pos.set(e.position.x+out.x,0,e.position.z+out.z);clearQ();KS.nextAuto=T+20;$('#caveOut').classList.remove('show');
 const sc=CAVE.scene;CAVE.scene=null;sc.traverse(o=>{if(o.geometry&&o!==K.anchor)try{o.geometry.dispose();}catch(_){}});say(pick(['LIGHT. Oh, light. Thank you.','You won\'t BELIEVE what\'s down there.','I brought a crystal. It\'s still warm.']));addEvent('He came back up out of the cave under the mountain'+(mem.crystals?' with a warm glowing crystal':'')+'.');try{snapshot('Back from the cave');}catch(_){}saveSoon();}
/* ---------- the ruined castle: who he was before ---------- */
const PAST=[{k:'crest',title:'A cracked shield',text:'A shield half-buried in moss. The crest: a silver heron over a blue lake.',fact:'The ruined castle bears a crest of a silver heron over a blue lake — his family\'s crest, though he didn\'t know it until now.'},
 {k:'tapestry',title:'A burned tapestry',text:'What\'s left of it shows a boy with a wooden sword, and a woman holding his hand.',fact:'A burned tapestry in the ruins shows a boy with a wooden sword — him, as a child — and his mother.'},
 {k:'grave',title:'A knight\'s grave',text:'"SER ALDRIC OF HOLLOWMERE. HE HELD THE GATE." The stone is old. The name makes Job\'s chest hurt.',fact:'Ser Aldric of Hollowmere, who died holding the castle gate, was his father.'},
 {k:'letter',title:'A letter in a tin box',text:'"Take him to the meadow. Hide him in the grass. If the sky asks, tell it nothing." — unsigned.',fact:'His mother hid him in the meadow as a child when the castle fell, and left a letter warning about the sky. He has no memory of it.'}];
const RUIN={g:null,pos:null,clues:[]};
function ruinsBuild(){if(RUIN.g)return;const aSet=Math.atan2(SET.x,SET.z);let best=null,bs=-1e9;for(let a=0;a<TAU;a+=.2){const d=WR+15;const x=Math.sin(a)*d,z=Math.cos(a)*d;if(MTNS.some(m=>Math.hypot(x-m.x,z-m.z)<m.R+6))continue;if(Math.hypot(x-LAKE.pos.x,z-LAKE.pos.z)<LAKE.r+8)continue;const sc=Math.abs(wrapA(a-aSet))*3+Math.abs(wrapA(a-Math.atan2(LAKE.pos.x,LAKE.pos.z)));if(sc>bs){bs=sc;best=[x,z,a];}}if(!best)return;
 const [x,z,a]=best;const g=new THREE.Group();g.position.set(x,gY(x,z),z);g.rotation.y=a+Math.PI;RUIN.pos=new THREE.Vector3(x,0,z);const sM=new THREE.MeshStandardMaterial({color:LC('#8a857a'),roughness:1,flatShading:true}),moss=new THREE.MeshStandardMaterial({color:LC('#5f7a44'),roughness:1,flatShading:true});
 const wall=(wx,wz,len,rot,h)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(len,h,.6),sM);m.position.set(wx,h/2-.2,wz);m.rotation.y=rot;m.castShadow=true;m.receiveShadow=true;g.add(m);const mo=new THREE.Mesh(new THREE.BoxGeometry(len*.9,.12,.64),moss);mo.position.set(wx,h-.2,wz);mo.rotation.y=rot;g.add(mo);};
 wall(-4,0,7,Math.PI/2,2.6);wall(4,1.5,4,Math.PI/2,1.4);wall(0,-4,8,0,3.2);wall(-2.5,4,3,0,1.1);wall(2.8,4,2.2,0,.9);
 const tw=new THREE.Mesh(new THREE.CylinderGeometry(1.6,1.9,5.5,10,1,true),new THREE.MeshStandardMaterial({color:LC('#8a857a'),roughness:1,flatShading:true,side:THREE.DoubleSide}));tw.position.set(-4,2.5,-4);g.add(tw);
 const ar=new THREE.Mesh(new THREE.TorusGeometry(1.3,.35,6,12,Math.PI),sM);ar.position.set(0,2.2,4.2);g.add(ar);for(const sx of [-1.3,1.3]){const p=new THREE.Mesh(new THREE.BoxGeometry(.7,2.4,.7),sM);p.position.set(sx,1,4.2);g.add(p);}
 for(let i=0;i<16;i++){const r=new THREE.Mesh(new THREE.DodecahedronGeometry(Rn(.2,.6),0),sM);r.position.set(Rn(-5,5),.1,Rn(-5,5));r.rotation.set(Rn(0,3),Rn(0,3),0);g.add(r);}
 const spots=[[-3.4,.3,-1,'crest'],[0,.3,-3.4,'tapestry'],[2.8,.3,-1.5,'grave'],[-1.5,.3,2.3,'letter']];RUIN.clues=[];for(const [cx,cy,cz,k] of spots){let m;if(k==='crest'){m=new THREE.Group();const sh=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.08,16),new THREE.MeshStandardMaterial({color:0x3a6aa0,metalness:.5,roughness:.4}));sh.rotation.x=Math.PI/2;m.add(sh);const her=new THREE.Mesh(new THREE.ConeGeometry(.12,.4,4),new THREE.MeshStandardMaterial({color:0xdfe6ee,metalness:.8,roughness:.3}));her.position.z=.06;m.add(her);m.position.set(cx,1.1,cz);m.rotation.y=Math.PI/2;}
  else if(k==='tapestry'){m=new THREE.Mesh(new THREE.PlaneGeometry(1.4,1.8),new THREE.MeshStandardMaterial({color:0x7a2a2a,side:THREE.DoubleSide,roughness:1}));m.position.set(cx,1.6,cz+.35);}
  else if(k==='grave'){m=new THREE.Mesh(new THREE.BoxGeometry(.7,.9,.18),new THREE.MeshStandardMaterial({color:0x9a968c,roughness:1,flatShading:true}));m.position.set(cx,.45,cz);}
  else{m=new THREE.Mesh(new THREE.BoxGeometry(.32,.12,.24),new THREE.MeshStandardMaterial({color:0x8a8070,metalness:.6,roughness:.4}));m.position.set(cx,.08,cz);}
  m.userData.ev={kind:'clue',k};g.add(m);EVID.add(m);RUIN.clues.push(m);const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:radTex('rgba(255,230,160,.55)','rgba(255,200,120,.1)'),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));sp.scale.set(1.2,1.2,1);sp.position.copy(m.position);g.add(sp);m.userData.sp=sp;}
 scene.add(g);RUIN.g=g;try{clearGrass([[RUIN.pos,6]]);}catch(e){}ruinsRefresh();}
function ruinsRefresh(){const f=new Set((mem.past||[]).map(p=>p.k));for(const c of RUIN.clues){if(c.userData.sp)c.userData.sp.visible=!f.has(c.userData.ev.k);}}
function findClue(k,byJob){mem.past=mem.past||[];if(mem.past.some(p=>p.k===k))return false;const c=PAST.find(p=>p.k===k);if(!c)return false;mem.past.push({k,t:NOW()});ruinsRefresh();addEvent('In the ruined castle: '+c.fact);addNews('🏰',(byJob?'Job':'You')+' found something in the ruined castle: '+c.title.toLowerCase()+'.');stat('clues');
 if(mem.past.length===PAST.length)addMajor('Job learned who he was: the son of Ser Aldric of Hollowmere, hidden in the meadow as a child.');try{takeSnap('The ruins: '+c.title);}catch(e){}
 setTimeout(()=>{if(!reactAI('At the ruined castle on the far hill, '+(byJob?'he':'the god')+' just found: '+c.text+' What it means: '+c.fact+' He is starting to remember who he was before the meadow. React honestly.',.3,true))say(pick(['I know this place. How do I know this place?','My head hurts. There\'s something… a woman\'s voice.']));},1200);saveSoon();return true;}
function ruinsTick(){if(!RUIN.g)return;if(KS.mode==='normal'&&Math.hypot(KS.pos.x-RUIN.pos.x,KS.pos.z-RUIN.pos.z)<7&&T>(RUIN.next||0)){RUIN.next=T+25;const left=PAST.filter(p=>!(mem.past||[]).some(q=>q.k===p.k));if(left.length&&Math.random()<.5)findClue(left[0].k,true);}}
function pastPrompt(){const P=(mem.past||[]).map(p=>PAST.find(x=>x.k===p.k)).filter(Boolean);return P.length?'What he has pieced together about his forgotten past (from the ruined castle): '+P.map(p=>p.fact).join(' '):'There is a ruined castle on the far hill. He feels drawn to it and doesn\'t know why.';}

/* ================= village life, part three: needs, real errands, carrying things home, walks together ================= */
function npcNeeds(o){const s=o.spec;if(!s.nd||typeof s.nd!=='object')s.nd={food:Rn(55,90),rest:Rn(60,95),social:Rn(40,85)};return s.nd;}
function vDay(){return new Date(NOW()).toDateString();}
const HAUL_ICON={logs:'🪵',basket:'🧺',fish:'🐟',plank:'🪵',bucket:'💧'};
const ACT_ICON={sleep:'💤',nap:'💤',eat:'🍲',rest:'🔥',social:'💬',stroll:'👣',follow:'👣',visit:'🏠',home:'🏠',shelter:'☔',worship:'🙏',dance:'💃',play:'⚽',explore:'🧭',wash:'💦',fetch:'💧'};
const ROLE_ICON={woodcutter:'🪓',gardener:'🌱',fisher:'🎣',cook:'🍲',builder:'🔨',forager:'🧺'};
const VICO={tex:{},list:new Set()};
function vIconTex(e){if(VICO.tex[e])return VICO.tex[e];const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d');
 x.fillStyle='rgba(20,22,30,.55)';x.beginPath();x.arc(48,48,44,0,TAU);x.fill();x.strokeStyle='rgba(255,230,170,.55)';x.lineWidth=3;x.stroke();
 x.font='54px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(e,48,52);
 const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return VICO.tex[e]=t;}
function vIconFor(o){const l=o.life;if(!l||!l.act)return null;if(l.haul)return HAUL_ICON[l.haul]||'📦';if(l.act==='work')return l.sub==='fell'?'🪓':ROLE_ICON[o.spec.role]||'🔨';if(l.act==='wander')return null;return ACT_ICON[l.act]||null;}
function vIconTick(o){let sp=o._ico;const e=o.alive&&!o.held&&!o.air&&!(o.dying>0)&&!(o.downT>0)&&T>(o.speakUntil||0)?vIconFor(o):null;
 const d=camera.position.distanceTo(o.g.position);const show=e&&d<34&&!DRM.on&&!CAVE.on&&(SPACE.alt||0)<20&&SET_ICONS;
 if(!show){if(sp)sp.visible=false;return;}
 if(!sp){sp=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,depthWrite:false,toneMapped:false}));sp.scale.set(.36,.36,.36);sp.renderOrder=4;scene.add(sp);o._ico=sp;sp.userData.o=o;VICO.list.add(sp);}
 if(sp.userData.e!==e){sp.material.map=vIconTex(e);sp.material.needsUpdate=true;sp.userData.e=e;}
 sp.visible=true;const h=o.size?Math.min(o.size.y,2.2):1.8;sp.position.set(o.g.position.x,o.g.position.y+h+.42+Math.sin(T*2.2+o.id)*.04,o.g.position.z);sp.material.opacity=clamp((34-d)/8,0,.92);const k=.3+d*.012;sp.scale.set(k,k,k);}
function vIconSweep(){if(RT<(VICO.sw||0))return;VICO.sw=RT+1;for(const sp of VICO.list){const o=sp.userData.o;if(!o||!o.alive||!o.person){scene.remove(sp);VICO.list.delete(sp);if(o)o._ico=null;}}}
/* plans driven by how they actually feel */
function npcPlan(o){const s=o.spec;if(o.forcePlan){const f=o.forcePlan;o.forcePlan=null;return f;}
 const ph=routine().ph;if(ph==='night'&&!s.visitor)return 'sleep';if(W.rain>.55||W.snow>.6)return npcPlan0(o);
 const n=npcNeeds(o),adult=s.role!=='baby'&&s.role!=='child'&&!s.visitor;o._why=null;
 if(adult){if(n.food<28&&Math.random()<.75){o._why='hungry';return 'eat';}
  if(n.rest<22&&Math.random()<.6&&s.home){o._why='tired';return 'nap';}
  if(n.social<22&&Math.random()<.6){o._why='lonely';return Math.random()<.5?'stroll':'social';}
  if(ph==='morning'&&o._wash!==vDay()&&Math.random()<.4){o._wash=vDay();return 'wash';}}
 let a=npcPlan0(o);if(a==='social'&&adult&&Math.random()<.35)a='stroll';return a;}
const WHY_LINES={lazy:['Work can wait.','Not today.','Five more minutes.'],hungry:['Starving.','I could eat a horse.','Is there food left?'],tired:['I need a nap.','Can barely keep my eyes open.','Just a quick lie-down.'],lonely:['Where is everybody?','I could use some company.']};
function npcStart(o){npcStart0(o);const l=o.life,s=o.spec,p=o.g.position;l.haul=null;l.sub=null;
 if(o._why&&Math.random()<.35)setTimeout(()=>{if(o.alive)npcSay(o,pick(WHY_LINES[o._why]),2.6);},800);
 switch(l.act){
  case 'nap':{l.label='napping at home';const d=npcDoor(o);npcGo(o,d.x+Rn(-.3,.3),d.z+Rn(-.3,.3));break;}
  case 'wash':{l.label='washing up at the pond';const a=Math.atan2(p.x-POND.pos.x,p.z-POND.pos.z)+Rn(-.5,.5),r=(POND.rEff||POND.r)+.5;npcGo(o,POND.pos.x+Math.sin(a)*r,POND.pos.z+Math.cos(a)*r);break;}
  case 'stroll':{const cand=people().filter(q=>q!==o&&q.life&&!q.held&&!q.air&&q.spec.role!=='baby'&&q.life.act!=='sleep'&&q.life.act!=='nap'&&q.life.act!=='follow'&&q.life.act!=='stroll'&&(q.life.stage==='idle'||['wander','home','rest','explore'].includes(q.life.act))&&!q.seated&&bondOf(o,q)>-10&&Math.hypot(q.g.position.x-p.x,q.g.position.z-p.z)<WR*.6);
   const f=cand.length?pickFriend(o,cand):null;if(!f){l.act='wander';l.label='wandering';break;}
   const [a,b]=diskPointR(5,Math.max(8,WR*.55));l.with=f;l.label='going for a walk with '+(f.spec.name||'a friend');npcGo(o,a,b);o.run=false;
   npcLeave(f);if(f.seated)f.seated=false;const fl=f.life;fl.act='follow';fl.lead=o;fl.stage='go';fl.label='going for a walk with '+(s.name||'a friend');fl.until=T+90;fl.ft=0;f.run=false;
   if(Math.random()<.5)setTimeout(()=>{if(o.alive)npcSay(o,pick(['Walk with me?','Come on, let\'s get out of here a bit.','Got a minute? Walk with me.']),2.6);},400);
   l.until=T+90;break;}
  case 'work':{
   if(s.role==='woodcutter'&&Math.random()<.5){l.sub='fell';l.label='felling a tree in the woods';const [a,b]=diskPointR(Math.min(14,WR*.4),WR*.7);npcGo(o,a,b);}
   else if(s.role==='gardener'&&Math.random()<.5){l.act='fetch';const [wx,wz,wp]=waterSpot(o);l.wp=wp;l.label=TOWNG.well?'drawing water at the well':'fetching water from the pond';npcGo(o,wx,wz);propOn(o.handR,'bucket',o);}
   else if(s.role==='forager'){l.label=pick(['gathering berries','foraging for mushrooms','picking wild greens']);propOn(o.handR,'basket',o);}
   else if(s.role==='builder'){propOn(o.handR,'plank',o);l.label='carrying planks to the building site';}
   break;}}
 if(l.act==='worship'&&TOWNG.chapel){const c=town().spots.chapel;const dx=CAMP.pos.x-c.x,dz=CAMP.pos.z-c.z,dl=Math.hypot(dx,dz)||1;npcGo(o,c.x+dx/dl*2.9+Rn(-.6,.6),c.z+dz/dl*2.9+Rn(-.4,.4));l.label='praying at the chapel';}
 if(o.target){const dd=Math.hypot(o.target.x-p.x,o.target.z-p.z);l.until=T+12+dd/Math.max(.5,o.speed)*1.7;if(dd>22&&l.act!=='sleep')o.run=true;}}
function npcArrive(o){const l=o.life,s=o.spec,p=o.g.position;
 const face=(x,z)=>{o._yawT=Math.atan2(x-p.x,z-p.z);};
 if(l.act==='nap'){l.stage='do';o.lifeAnim='lie';o.lifeOnce=true;l.until=T+Rn(40,80);return;}
 if(l.act==='wash'){l.stage='do';face(POND.pos.x,POND.pos.z);o.lifeAnim='crouch';l.until=T+Rn(6,10);l.tick=T+1;return;}
 if(l.act==='fetch'){l.stage='do';face(l.wp?l.wp.x:POND.pos.x,l.wp?l.wp.z:POND.pos.z);o.lifeAnim='crouch';l.until=T+Rn(3.5,5.5);sfxAt('splash',.25,p);return;}
 if(l.act==='haul'){l.stage='do';face(l.to.x,l.to.z);o.lifeAnim='pick';o.lifeOnce=true;l.until=T+2.4;return;}
 if(l.act==='stroll'){l.stage='do';l.until=T+Rn(14,22);const f=l.with;if(f&&f.alive&&f.life&&f.life.act==='follow'&&f.life.lead===o){face(f.g.position.x,f.g.position.z);o.lifeAnim='talk';bondAdd(o,f,4);bondAdd(f,o,3);npcNeeds(o).social=Math.min(100,npcNeeds(o).social+20);npcNeeds(f).social=Math.min(100,npcNeeds(f).social+20);npcConversation(o,f);}else{o.lifeAnim=pick(['idle','fold']);l.until=T+Rn(5,9);}return;}
 if(l.act==='follow'){const ld=l.lead;if(ld&&ld.alive&&ld.life&&ld.life.stage==='go')return;l.stage='do';if(ld&&ld.alive){face(ld.g.position.x,ld.g.position.z);o.lifeAnim='talk';l.until=Math.max(T+8,ld.life&&ld.life.until||0);}else{l.until=T+3;o.lifeAnim='idle';}return;}
 if(l.act==='work'&&l.sub==='fell'){l.stage='do';l.until=T+Rn(16,26);l.tick=1e12;l.ft=T+1;o.lifeAnim=o.clips.TreeChopping_Loop?'chop2':'chop';propOn(o.handR,'axe',o);return;}
 npcArrive0(o);
 if(l.act==='wander'){o.lifeAnim=pick(['idle','fold','idle','crouch']);if(Math.random()<.12)npcSay(o,pick(['Nice out.','Hm.','Where was I going?','Smells like rain.']),2.2);}
 if(l.act==='work'&&s.role==='builder'){propOff(o);o.lifeAnim='work';l.bt=T+1;l.label='working on a building';}
 if(l.act==='work'&&s.role==='forager'){o.lifeAnim='pick';}}
function npcHaul(o,kind,to,label){const l=o.life;npcLeave(o);if(o.seated)o.seated=false;l.act='haul';l.haul=kind;l.to=to;l.stage='go';l.label=label;l.sub=null;propOn(o.handR,kind,o);npcGo(o,to.x,to.z);const dd=Math.hypot(to.x-o.g.position.x,to.z-o.g.position.z);l.until=T+12+dd/Math.max(.5,o.speed)*1.7;}
function npcFinish(o){const l=o.life,s=o.spec,C=campState(),n=npcNeeds(o);
 if(l.act==='work'&&l.sub==='fell'){npcHaul(o,'logs',new THREE.Vector3(CAMP.block.x-.9,0,CAMP.block.z+.3),'hauling logs back to camp');return;}
 if(l.act==='work'&&s.role==='forager'){npcHaul(o,'basket',new THREE.Vector3(CAMP.pos.x+Rn(-1.4,1.4),0,CAMP.pos.z-2.2),'bringing food back to camp');return;}
 if(l.act==='work'&&s.role==='fisher'&&Math.random()<.55){npcSay(o,pick(['Got one!','Ha! Dinner.','Look at this one!']),2.5);npcHaul(o,'fish',new THREE.Vector3(CAMP.pos.x-1.1,0,CAMP.pos.z-.9),'bringing a fish to the fire');return;}
 if(l.act==='work'&&s.role==='fisher'){l.act='haul';npcFinish0(o);return;}
 if(l.act==='fetch'){l.act='work';l.stage='go';l.label='watering the garden';npcGo(o,CAMP.garden.x-1.5,CAMP.garden.z-.2);l.until=T+25;return;}
 if(l.act==='haul'){const k=l.haul;l.haul=null;
  if(k==='logs'){C.wood=Math.min(30,C.wood+2);updCampVisuals();}
  else if(k==='basket'){C.food+=2;if(Math.random()<.3)npcSay(o,pick(['Berries! Help yourselves.','Found mushrooms. Don\'t eat the red ones.']),2.6);}
  else if(k==='fish'){C.fish++;}
  propOff(o);npcFinish0(o);n.food=Math.max(0,n.food-4);return;}
 if(l.act==='eat')n.food=Math.min(100,n.food+48);
 if(l.act==='nap'){n.rest=Math.min(100,n.rest+45);}
 const cook=l.act==='work'&&s.role==='cook';
 npcFinish0(o);
 if(cook&&C.meals>0){for(const q of people()){if(q===o||!q.life||q.held||q.air||q.spec.role==='baby')continue;const qn=npcNeeds(q);const free=q.life.stage==='idle'||['wander','home','explore','rest','social'].includes(q.life.act);
   if(free&&qn.food<75&&Math.hypot(q.g.position.x-CAMP.pos.x,q.g.position.z-CAMP.pos.z)<34&&q.life.act!=='sleep'){npcLeave(q);if(q.seated)q.seated=false;q.forcePlan='eat';q.life.stage='idle';q.life.act=null;q.life.wait=T+Rn(.5,4);q.target=null;}}}}
function npcTick(o,dt){try{const n=npcNeeds(o),l=o.life;if(l){const a=l.act,doing=l.stage==='do';
  n.food=Math.max(0,n.food-dt*.02);n.social=Math.max(0,n.social-dt*.016);n.rest=Math.max(0,n.rest-dt*.011);
  if(doing&&(a==='sleep'))n.rest=Math.min(100,n.rest+dt*.06);if(doing&&a==='rest')n.rest=Math.min(100,n.rest+dt*.04);
  if(doing&&(a==='social'||a==='visit'||a==='dance'||a==='follow'))n.social=Math.min(100,n.social+dt*.14);
  if(a==='follow'){const ld=l.lead;if(!ld||!ld.alive||!ld.life||ld.held||ld.air||ld.life.act!=='stroll'||(ld.life.stage!=='go'&&ld.life.stage!=='do')){l.lead=null;l.act='wander';l.stage='idle';l.wait=T+Rn(1,3);o.target=null;}
   else if(l.stage==='go'){if(T>(l.ft||0)){l.ft=T+.4;const lp=ld.g.position,ang=ld.g.rotation.y+Math.PI/2;const tx=lp.x+Math.sin(ang)*.85,tz=lp.z+Math.cos(ang)*.85;const dd=Math.hypot(tx-o.g.position.x,tz-o.g.position.z);if(ld.life.stage==='do'&&dd<.6)o.target=null;else if(dd>.25)npcGo(o,tx,tz,dd>5);}
    if(ld.life.stage==='do'&&!o.target&&!o.moving)npcArrive(o);}
   else if(l.stage==='do'&&(ld.life.stage!=='do'||T>l.until)){l.lead=null;npcLeave(o);l.stage='idle';l.act=null;l.wait=T+Rn(1,4);}}
  if(doing&&a==='work'&&l.sub==='fell'&&T>(l.ft||0)){l.ft=T+(o.lifeAnim==='chop2'?.97:1.15);sfxAt('chop',.32,o.g.position);if(Math.random()<.5)emit('puff',o.g.position.clone().add(new THREE.Vector3(Math.sin(o.g.rotation.y)*.6,.9,Math.cos(o.g.rotation.y)*.6)),new THREE.Vector3(Rn(-1,1),Rn(.6,1.2),Rn(-1,1)),.5,.04,'#c9a46a',0,.9);}
  if(doing&&a==='work'&&o.spec.role==='builder'&&T>(l.bt||0)){l.bt=T+Rn(.8,1.6);sfxAt('clink',.18,o.g.position);}
  if(doing&&a==='wash'&&T>(l.tick||0)){l.tick=T+Rn(.8,1.6);const q=o.g.position;for(let i=0;i<5;i++)emit('drop',new THREE.Vector3(q.x+Math.sin(o.g.rotation.y)*.4,gY(q.x,q.z)+.4,q.z+Math.cos(o.g.rotation.y)*.4),new THREE.Vector3(Rn(-.8,.8),Rn(1,2),Rn(-.8,.8)),Rn(.4,.7),.05,'#cfe9ff',0,.97);if(Math.random()<.2)sfxAt('splash',.15,q);}
  if(doing&&a==='nap'&&routine().ph==='night'){l.act='sleep';l.label='asleep at home';}}}catch(e){}
 const r=npcTick0(o,dt);try{vIconTick(o);}catch(e){}return r;}

/* ================= free look: the camera stops following Job; drag to pan, pinch to zoom, twist to turn ================= */
const FREECAM={on:false,pv:new THREE.Vector3(),ang:null,midY:null,btn:null};
try{FREECAM.on=localStorage.getItem('job.freecam')==='1';}catch(e){}
function freeActive(){return FREECAM.on&&!CAVE.on&&!DRM.on&&(SPACE.alt||0)<6&&!(KS.swim&&KS.swimPitch<-.2);}
function freeBtnSync(){const b=FREECAM.btn;if(!b)return;b.innerHTML=FREECAM.on?'📍 Back to Job':'🎥 Free look';b.classList.toggle('on',FREECAM.on);}
function setFreecam(on){FREECAM.on=!!on;FREECAM.pv.set(0,0,0);try{localStorage.setItem('job.freecam',FREECAM.on?'1':'0');}catch(e){}freeBtnSync();
 if(FREECAM.on){if(!mem.freeHint){mem.freeHint=1;toast('🎥 Free look: drag to move around, pinch to zoom, twist two fingers to turn.');}}
 else{CAMGO={az:controls.az,el:Math.min(controls.el,.6),r:Math.min(controls.r,9),t:0};}}
function freeBtnInit(){if(FREECAM.btn)return;const b=document.createElement('button');b.id='freeBtn';b.className='glass';b.setAttribute('aria-label','Free look camera');
 b.style.cssText='position:fixed;left:12px;top:calc(env(safe-area-inset-top,0px) + 74px);z-index:5;border:0;border-radius:999px;padding:8px 13px;font:600 13px/1 -apple-system,system-ui,sans-serif;color:var(--ink,#fff);pointer-events:auto;-webkit-tap-highlight-color:transparent';
 b.addEventListener('pointerdown',e=>e.stopPropagation());b.addEventListener('click',e=>{e.stopPropagation();setFreecam(!FREECAM.on);});document.body.appendChild(b);FREECAM.btn=b;freeBtnSync();}
/* the ground point under a screen position (flat plane at the target's height; cheap) */
function freeGround(px,py){setNDC(px,py);const d=ray.ray.direction,o=ray.ray.origin;const y=controls.target.y-1;if(d.y>-.02)return null;const t=(y-o.y)/d.y;if(!(t>0))return null;return new THREE.Vector3(o.x+d.x*t,y,o.z+d.z*t);}
function freePan(px,py,dx,dy,now){const a=freeGround(px-dx,py-dy),b=freeGround(px,py);if(!a||!b)return;let mx=a.x-b.x,mz=a.z-b.z;const m=Math.hypot(mx,mz),cap=Math.max(2,controls.r*.6);if(m>cap){mx*=cap/m;mz*=cap/m;}
 const t=controls.target;t.x+=mx;t.z+=mz;freeClamp();const dtm=clamp(now-(FREECAM.lt||now-16),6,60);FREECAM.lt=now;FREECAM.pv.x=FREECAM.pv.x*.35+mx/dtm*1000*.65;FREECAM.pv.z=FREECAM.pv.z*.35+mz/dtm*1000*.65;FREECAM.pv.y=now;}
function freeClamp(){const t=controls.target,r=Math.hypot(t.x,t.z),lim=Math.max(WR+4,Math.hypot(KS.pos.x,KS.pos.z)+10);if(r>lim){t.x*=lim/r;t.z*=lim/r;}}
function freeRelease(){if(performance.now()-(FREECAM.pv.y||0)>90){FREECAM.pv.set(0,0,0);}}
function freeTick(dt){if(!freeActive())return false;const v=FREECAM.pv;if(!downInfo&&(Math.abs(v.x)+Math.abs(v.z))>.05){const t=controls.target;t.x+=v.x*dt;t.z+=v.z*dt;freeClamp();const k=Math.pow(.04,dt);v.x*=k;v.z*=k;}
 const t=controls.target;t.y+=(gY(t.x,t.z)+1-t.y)*Math.min(1,dt*3);return true;}
/* two fingers: twist to turn, slide up/down together to tilt */
function freeTwo(a,b){const ang=Math.atan2(b.y-a.y,b.x-a.x),my=(a.y+b.y)/2;if(FREECAM.ang!=null){controls.az-=wrapA(ang-FREECAM.ang);controls.el=clamp(controls.el+(my-FREECAM.midY)*.004,.06,1.45);}FREECAM.ang=ang;FREECAM.midY=my;}

/* ================= while you were away: a recap on the start screen, kept forever in the journal ================= */
function recapBuild(){const h=+mem.awayHours||0;if(!(h>=.33)||S.dead){mem.curRecap=0;return;}
 const since=NOW()-h*36e5-9e4,seen=new Set(),items=[];
 const add=(i,t)=>{t=String(t||'').trim();if(!t)return;const k=t.toLowerCase().slice(0,60);if(seen.has(k))return;seen.add(k);items.push({i,t:t.slice(0,220)});};
 for(const n of (mem.news||[]))if(n.t>=since&&!/secret|does not know/i.test(n.text))add(n.icon||'🗞️',n.text);
 for(const e of (mem.events||[]))if(e.t>=since&&!/^While you were away|secret|does not know|doesn't know|hidden from|\(god|^\(/i.test(e.text))add('•',e.text);
 for(const d of (mem.diary||[]))if(d.t>=since&&items.length<16)add('📖','From his diary: “'+cutNice(d.text,160)+'”');
 const sum=String(awaySummary||'').trim()||(h<3?'He napped, practiced a little and watched the clouds.':h<24?'He kept himself busy around the meadow while you were gone.':'Days passed. He kept the meadow going on his own and wondered when you\'d be back.');const rec={t:NOW(),h:+h.toFixed(2),summary:sum.slice(0,600),items:items.slice(0,16)};
 mem.recaps=(mem.recaps||[]).filter(r=>r&&r.t);mem.recaps.push(rec);if(mem.recaps.length>40)mem.recaps=mem.recaps.slice(-40);mem.curRecap=rec.t;}
function recapNow(){const r=(mem.recaps||[]).find(x=>x.t===mem.curRecap);return r&&NOW()-r.t<12*36e5?r:null;}
function goneFor(h){return h<1?Math.max(1,Math.round(h*60))+' minutes':h<48?Math.round(h)+(Math.round(h)===1?' hour':' hours'):Math.round(h/24)+' days';}
function recapCardHTML(){const r=recapNow();if(!r)return '';const show=r.items.slice(0,6),more=r.items.length-show.length;
 return `<div class="awayCard"><div class="awH">🌙 While you were away <span>· gone ${goneFor(r.h)}</span></div>${r.summary?`<div class="awS">${esc(r.summary)}</div>`:''}${show.length?`<ul>${show.map(x=>`<li><b>${x.i}</b> ${esc(x.t)}</li>`).join('')}</ul>`:''}<button class="awJ" id="awJ">${more>0?'+'+more+' more · ':''}Read it in the journal 📖</button></div>`;}
function recapsJournalHTML(){const L=(mem.recaps||[]).slice().reverse();if(!L.length)return '<div class="empty">Nothing yet. Come back after some time away and everything you missed will be written here.</div>';
 return L.map(r=>{const d=new Date(r.t);const when=d.toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'})+' · '+d.toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'});
  return `<div class="ent awEnt"><div class="who">🌙 ${when} · you were gone ${goneFor(r.h)}</div>${r.summary?`<div class="txt"><i>${esc(r.summary)}</i></div>`:''}${(r.items||[]).length?`<div class="txt awList">${r.items.map(x=>`<div>${x.i} ${esc(x.t)}</div>`).join('')}</div>`:''}</div>`;}).join('');}
function openAwayJournal(){jTab='away';document.querySelectorAll('#journal .tab').forEach(x=>x.classList.toggle('on',x.dataset.tab==='away'));jOpen=true;openSheet('journal');renderJ();}
document.addEventListener('click',e=>{if(e.target&&e.target.id==='awJ'){e.preventDefault();openAwayJournal();}});

/* =====================================================================
   LIFE 3: the village grows · the village book · speaking to villagers · their prayers · the score
   ===================================================================== */
/* ---------- growth: camp → hamlet → village → town → holy city ---------- */
let VLAST=-1e9;addEventListener('pointerdown',()=>{VLAST=RT;},true);addEventListener('keydown',()=>{VLAST=RT;},true);
function here(){return !document.hidden&&!WATCH.on&&(RT-VLAST<240||present());}
const TOWN_LV=[
 {n:'Camp',i:'⛺'},
 {n:'Hamlet',i:'🏡',need:{pop:3,homes:2,food:12,days:1},gift:'well',msg:'They dug a well in the middle of camp. No more hauling water from the pond.'},
 {n:'Village',i:'🏘️',need:{pop:5,homes:4,food:20,wood:14,days:3},gift:'market',msg:'Market stalls went up. Every few days there is a market day.'},
 {n:'Town',i:'🏰',need:{pop:8,homes:6,food:28,faith:10,days:6},gift:'chapel',msg:'They raised a chapel to the god in the sky. Its bell rings at noon.'},
 {n:'Holy City',i:'✨',need:{pop:11,homes:8,food:36,faith:30,days:10},gift:'statue',msg:'They carved a great statue of Job in the square.'}];
const NEED_LBL={pop:['👥','Villagers'],homes:['🏠','Homes'],food:['🍞','Food stored'],wood:['🪵','Firewood'],faith:['🙏','Village faith'],days:['📅','Days together']};
function town(){mem.town=mem.town||{lv:0,since:NOW(),spots:{},drift:0,market:''};if(!mem.town.spots)mem.town.spots={};return mem.town;}
function townStats(){const ps=people().filter(o=>!o.spec.visitor);const homes=new Set();for(const o of ps){const h=o.spec.home;if(h)homes.add(Math.round(h.x)+','+Math.round(h.z));}
 const C=campState();let f=0;for(const o of ps)f+=villagerFaith(o);
 return {pop:ps.length,homes:homes.size,food:Math.round((C.food||0)+(C.fish||0)+(C.meals||0)),wood:Math.round(C.wood||0),faith:ps.length?Math.round(f/ps.length):0,days:Math.floor((NOW()-(mem.born||NOW()))/864e5)};}
function townNext(){const t=town();return TOWN_LV[t.lv+1]||null;}
function townMet(){const nx=townNext();if(!nx)return false;const st=townStats();return Object.entries(nx.need).every(([k,v])=>st[k]>=v);}
function townCheck(){if(S.dead||!running||DRM.on||CAVE.on)return;if(townMet())townLevelUp();townDrift();marketCheck();bellCheck();}
function townLevelUp(){const t=town();t.lv++;t.since=NOW();const L=TOWN_LV[t.lv];saveSoon();
 try{townBuild(L.gift,true);}catch(e){console.warn('town build',e);}
 addNews(L.i,'The camp has grown into a '+L.n.toLowerCase()+'. '+L.msg);addEvent('The settlement grew into a '+L.n.toLowerCase()+'. '+L.msg);try{addMajor('The camp became a '+L.n.toLowerCase()+'.');}catch(e){}
 try{scoreSting('fanfare');}catch(e){}townBanner(L);
 const c=CAMP.pos;for(let i=0;i<70;i++)emit('spark',new THREE.Vector3(c.x+Rn(-3,3),gY(c.x,c.z)+Rn(2,5),c.z+Rn(-3,3)),new THREE.Vector3(Rn(-3,3),Rn(1,5),Rn(-3,3)),Rn(1,2.2),Rn(.06,.12),pick(['#ffd27a','#ff8fb0','#8fd3ff','#b7ff8f','#ffffff']),0,.96);
 for(const o of people()){if(!o.life||o.held||o.air||o.life.act==='sleep')continue;npcLeave(o);if(o.seated)o.seated=false;o.forcePlan='dance';o.life.stage='idle';o.life.act=null;o.life.wait=T+Rn(.5,3);}
 setTimeout(()=>{if(KS.mode==='normal'&&!KS.sleeping)say(pick(['Look at this place. It\'s really becoming something.','A '+L.n.toLowerCase()+'. Huh. When did that happen?','We built this. All of us.']));},2500);
 setTimeout(()=>townNewcomer('Word spread that a '+L.n.toLowerCase()+' had grown here.'),9000);}
function townBanner(L){let b=document.getElementById('lvBanner');if(!b){b=document.createElement('div');b.id='lvBanner';document.body.appendChild(b);}
 b.innerHTML=`<div class="lvI">${L.i}</div><div class="lvT">Your camp is now a ${esc(L.n)}</div><div class="lvS">${esc(L.msg)}</div><button class="lvB">Open the village book</button>`;b.classList.add('show');
 b.querySelector('.lvB').onclick=e=>{e.stopPropagation();b.classList.remove('show');openVillage('grow');};b.onclick=()=>b.classList.remove('show');setTimeout(()=>b.classList.remove('show'),11000);}
/* newcomers drift in while the village still needs people */
async function townNewcomer(why){if(S.dead)return null;const fem=Math.random()<.5;const nm=freeName(fem?NEWCOMERS.f:NEWCOMERS.m)||freeName(fem?NAMES39.f:NAMES39.m)||pick(fem?NEWCOMERS.f:NEWCOMERS.m);
 const [x,z]=edgePoint?edgePoint():[WR*.8,0];try{await spawnObject({category:'person',name:nm,gender:fem?'female':'male',age_stage:'adult'},new THREE.Vector3(x,0,z),{silent:true,landed:true});}catch(e){return null;}
 const o=OBJ.list.find(q=>q.person&&q.spec.name===nm&&q.alive);if(!o)return null;addNews('🧳',nm+' arrived from beyond the hills'+(why?'. '+why:'.'));addEvent(nm+' arrived and asked to stay.');
 if(o.life){o.forcePlan='social';}setTimeout(()=>{if(o.alive)npcSay(o,pick(['Hello? Is there room for one more?','I heard there was a place here.','Travelled a long way. Mind if I stay?']),3,true);},2500);saveSoon();return o;}
function townDrift(){const t=town(),nx=townNext();if(!nx||!here()||(SPACE.alt||0)>6)return;const st=townStats();if(st.pop>=nx.need.pop)return;const gap=(st.pop<2?7:11)*6e4;if(NOW()-(t.drift||0)<gap)return;t.drift=NOW();townNewcomer();}
/* gifts of each level */
function townSpot(kind,r0,r1){const t=town();if(t.spots[kind])return t.spots[kind];const c=CAMP.pos;const h0=hashStr(kind+'spot');
 for(let k=0;k<120;k++){const a=((h0+k*137)%6283)/1000,r=r0+((k*53)%100)/100*(r1-r0);const x=c.x+Math.sin(a)*r,z=c.z+Math.cos(a)*r;
  if(Math.hypot(x,z)>WR-4)continue;if(Math.hypot(x-POND.pos.x,z-POND.pos.z)<(POND.rEff||POND.r)+3)continue;if(Math.hypot(x-OAK.x,z-OAK.z)<4)continue;if(SHRINE.pos&&Math.hypot(x-SHRINE.pos.x,z-SHRINE.pos.z)<3)continue;
  if(Math.hypot(x-CAMP.garden.x,z-CAMP.garden.z)<3.2||Math.hypot(x-CAMP.block.x,z-CAMP.block.z)<2.5)continue;if(inLake&&inLake(x,z,3))continue;
  if(Object.values(t.spots).some(p=>Math.hypot(p.x-x,p.z-z)<5))continue;if(people().some(o=>o.spec.home&&Math.hypot(o.spec.home.x-x,o.spec.home.z-z)<3.5))continue;
  return t.spots[kind]={x,z};}
 return t.spots[kind]={x:c.x+r1,z:c.z};}
const TOWNG={};
function townBuild(kind,fresh){if(!kind||TOWNG[kind])return;const stone=new THREE.MeshStandardMaterial({color:LC('#9a958b'),roughness:.95}),wood=new THREE.MeshStandardMaterial({color:LC('#6d5136'),roughness:.9}),dark=new THREE.MeshStandardMaterial({color:LC('#2c2a28'),roughness:1});
 const g=new THREE.Group();const M=(geo,mat,x,y,z)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;g.add(m);return m;};let p;
 if(kind==='well'){p=townSpot('well',3.2,5.5);const ring=M(new THREE.CylinderGeometry(.72,.78,.62,16,1,true),stone,0,.31,0);ring.material.side=THREE.DoubleSide;M(new THREE.TorusGeometry(.75,.08,6,18),stone,0,.62,0).rotation.x=Math.PI/2;
  M(new THREE.CircleGeometry(.7,16),new THREE.MeshStandardMaterial({color:LC('#1c3a4a'),roughness:.15,metalness:.2}),0,.18,0).rotation.x=-Math.PI/2;
  for(const sx of [-.7,.7])M(new THREE.BoxGeometry(.1,1.5,.1),wood,sx,.75,0);M(new THREE.CylinderGeometry(.05,.05,1.5,6),wood,0,1.25,0).rotation.z=Math.PI/2;
  const roof=M(new THREE.ConeGeometry(1.05,.55,4),new THREE.MeshStandardMaterial({color:LC('#7b4b33'),roughness:.9}),0,1.78,0);roof.rotation.y=Math.PI/4;M(new THREE.CylinderGeometry(.13,.1,.2,10),wood,.22,.95,0);}
 else if(kind==='market'){p=townSpot('market',6,9);const cloth=[LC('#c0413b'),LC('#e9dcc0'),LC('#3f6fa8'),LC('#e2b13c')];
  for(const [ox,ci] of [[-1.3,0],[1.3,2]]){M(new THREE.BoxGeometry(1.8,.1,.8),wood,ox,.85,0);for(const sx of [-.82,.82])for(const sz of [-.36,.36])M(new THREE.BoxGeometry(.08,sz>0?1.7:1.95,.08),wood,ox+sx,sz>0?.85:.97,sz);
   for(let k=0;k<4;k++){const r=M(new THREE.BoxGeometry(.46,.04,1.05),new THREE.MeshStandardMaterial({color:cloth[(ci+k%2)%4],roughness:.9,side:THREE.DoubleSide}),ox-.68+k*.45,1.92,0);r.rotation.x=.18;}
   for(let k=0;k<6;k++)M(new THREE.SphereGeometry(.07,7,6),new THREE.MeshStandardMaterial({color:LC(pick(['#c23b22','#e8a33d','#7aa63a','#8a1c2b','#d9c36a'])),roughness:.6}),ox+Rn(-.7,.7),.95,Rn(-.25,.25));
   M(new THREE.BoxGeometry(.4,.32,.4),wood,ox+Rn(-.6,.6),.16,.7);}}
 else if(kind==='chapel'){p=townSpot('chapel',9,13);const wall=new THREE.MeshStandardMaterial({color:LC('#c9c1b0'),roughness:.95}),roofM=new THREE.MeshStandardMaterial({color:LC('#5b4a44'),roughness:.85});
  M(new THREE.BoxGeometry(2.6,2.1,3.6),wall,0,1.05,0);const rf=M(new THREE.CylinderGeometry(1.75,1.75,3.8,3,1),roofM,0,2.55,0);rf.rotation.set(Math.PI/2,0,0);rf.rotation.y=0;rf.scale.set(1,1,.62);
  M(new THREE.BoxGeometry(.8,1.3,.05),dark,0,.65,1.81);const win=M(new THREE.CircleGeometry(.32,16),new THREE.MeshStandardMaterial({color:LC('#ffd98a'),emissive:LC('#ffb84a'),emissiveIntensity:.6,roughness:.4}),0,1.65,1.81);g.userData.win=win;
  M(new THREE.BoxGeometry(.8,1.4,.8),wall,0,3.5,-1.2);M(new THREE.ConeGeometry(.65,.9,4),roofM,0,4.65,-1.2).rotation.y=Math.PI/4;const bell=M(new THREE.CylinderGeometry(.12,.24,.3,12,1,true),new THREE.MeshStandardMaterial({color:LC('#b8892c'),metalness:.8,roughness:.35,side:THREE.DoubleSide}),0,3.75,-1.2);g.userData.bell=bell;
  M(new THREE.TorusGeometry(.18,.03,6,16),new THREE.MeshStandardMaterial({color:LC('#e7c46a'),metalness:.7,roughness:.3}),0,2.85,1.82);}
 else if(kind==='statue'){p=townSpot('statue',4.5,7.5);M(new THREE.BoxGeometry(1.2,1,1.2),stone,0,.5,0);M(new THREE.BoxGeometry(1.4,.15,1.4),stone,0,1.05,0);const ss=new THREE.MeshStandardMaterial({color:LC('#b9b4aa'),roughness:.8});
  M(new THREE.CylinderGeometry(.28,.34,1.1,10),ss,0,1.7,0);M(new THREE.SphereGeometry(.22,12,10),ss,0,2.45,0);M(new THREE.CylinderGeometry(.09,.09,.75,8),ss,-.38,2.05,0).rotation.z=.5;const arm=M(new THREE.CylinderGeometry(.09,.09,.75,8),ss,.36,2.35,0);arm.rotation.z=-2.6;
  M(new THREE.BoxGeometry(.06,1.2,.14),new THREE.MeshStandardMaterial({color:LC('#a7a9ad'),metalness:.6,roughness:.4}),.62,3.1,0);for(const sx of [-.13,.13])M(new THREE.CylinderGeometry(.1,.1,.75,8),ss,sx,1.42-.25,0);}
 if(!p)return;g.position.set(p.x,gY(p.x,p.z),p.z);g.rotation.y=Math.atan2(CAMP.pos.x-p.x,CAMP.pos.z-p.z);scene.add(g);TOWNG[kind]=g;g.userData.noGrass=true;try{clearGrass&&clearGrass(p.x,p.z,kind==='chapel'?3:1.8);}catch(e){}
 if(fresh){poof(new THREE.Vector3(p.x,gY(p.x,p.z)+1,p.z),30,'#ffe9b0');}}
function townInit(){const t=town();for(let i=1;i<=t.lv;i++)try{townBuild(TOWN_LV[i].gift,false);}catch(e){console.warn('town',e);}}
function waterSpot(o){if(TOWNG.well){const w=town().spots.well;const a=Math.atan2(o.g.position.x-w.x,o.g.position.z-w.z);return [w.x+Math.sin(a)*1.15,w.z+Math.cos(a)*1.15,w];}
 const p=o.g.position,a=Math.atan2(p.x-POND.pos.x,p.z-POND.pos.z)+Rn(-.4,.4),r=(POND.rEff||POND.r)+.5;return [POND.pos.x+Math.sin(a)*r,POND.pos.z+Math.cos(a)*r,POND.pos];}
function marketCheck(){const t=town();if(t.lv<2||!TOWNG.market)return;const ph=routine().ph;if(ph!=='work'&&ph!=='afternoon')return;const st=townStats();if(st.days%3!==0)return;const key=new Date(NOW()).toDateString();if(t.market===key||!here())return;t.market=key;
 const m=t.spots.market;addNews('🧺','It was market day. The whole village traded and gossiped at the stalls.');addEvent('Market day: the villagers gathered at the stalls to trade and talk.');SCORE.force={mood:'festival',until:RT+150};
 for(const o of people()){if(!o.life||o.held||o.air||o.life.act==='sleep'||o.spec.role==='baby')continue;npcLeave(o);if(o.seated)o.seated=false;const l=o.life;l.act='social';l.stage='go';l.label='at the market';npcGo(o,m.x+Rn(-3,3),m.z+Rn(1,3.5));l.until=T+90;}
 setTimeout(()=>{if(KS.mode==='normal'&&!KS.sleeping&&!KS.cur)say(pick(['Market day! Let\'s see what they\'ve got.','Smell that? Fresh bread.']));},4000);}
function bellCheck(){const t=town();if(!TOWNG.chapel)return;const r=routine();const key=r.key;if(r.hr<12||r.hr>12.6||t.bell===key)return;t.bell=key;const b=TOWNG.chapel.userData.bell;
 for(let i=0;i<5;i++)setTimeout(()=>{try{bellSound(i===4?.5:.8);if(b){b.rotation.z=.35*(i%2?1:-1);setTimeout(()=>{if(b)b.rotation.z=0;},500);}}catch(e){}},i*1500);
 for(const o of people())if(o.life&&o.life.stage==='do'&&Math.random()<.3&&villagerFaith(o)>20){o.lifeAnim='nod';}}
function bellSound(v){if(!AU.ctx||!AU.started||!AU.on)return;const c=AU.ctx,t=c.currentTime;const f=196;for(const [m,a,d] of [[1,.12,4],[2.0,.05,2.5],[2.76,.04,2],[5.4,.02,1]]){tone(f*m,'sine',t,.005,a*v,d,AU.fx);}}
/* ---------- the village book ---------- */
let VB_TAB='people';
function villageSheet(){let el=document.getElementById('vbook');if(el)return el;el=document.createElement('div');el.id='vbook';el.className='sheetWrap';
 el.innerHTML=`<div class="sheet"><div class="sheetHead"><h2>The Village</h2><button class="chip glass" id="vbClose">Done</button></div><div class="tabs"><button class="tab" data-vt="grow">Growth</button><button class="tab" data-vt="people">People</button><button class="tab" data-vt="gone">Remembered</button></div><div id="vbBody"></div></div>`;
 document.body.appendChild(el);el.querySelector('#vbClose').onclick=()=>closeSheets();el.querySelectorAll('[data-vt]').forEach(b=>b.onclick=()=>{VB_TAB=b.dataset.vt;renderVillage();});
 el.addEventListener('click',e=>{const b=e.target.closest('[data-vact]');if(!b)return;const o=OBJ.list.find(q=>q.id==b.dataset.id&&q.alive);if(!o)return;if(b.dataset.vact==='talk'){closeSheets();startTalk(o);}else if(b.dataset.vact==='show'){closeSheets();showPerson(o);}});
 el.addEventListener('click',e=>{if(e.target===el)closeSheets();});return el;}
function openVillage(tab){villageSheet();if(tab)VB_TAB=tab;renderVillage();openSheet('vbook');}
function avatarHTML(o){const s=o.spec;const sk=s.skin_tone||'#c99a76',hr=s.hair_color||'#4a3426';const ini=(s.name||'?')[0];const kid=s.role==='baby'||s.role==='child';
 return `<div class="vbAv" style="background:radial-gradient(circle at 50% 62%,${esc(sk)} 0 46%,transparent 47%),radial-gradient(circle at 50% 38%,${esc(hr)} 0 56%,transparent 57%),#2d3440;${kid?'transform:scale(.86)':''}"><span>${esc(ini)}</span></div>`;}
const ROLE_NAME={woodcutter:['🪓','Woodcutter'],gardener:['🌱','Gardener'],fisher:['🎣','Fisher'],cook:['🍲','Cook'],builder:['🔨','Builder'],forager:['🧺','Forager'],child:['🧒','Child'],baby:['👶','Baby']};
function tiesOf(o){const ps=people().filter(q=>q!==o);const out=[];const s=o.spec;
 try{const lv=love(o);if(lv&&lv.stage&&lv.stage!=='none'&&lv.stage!=='broken'&&romEligible(o))out.push('❤️ '+(STAGE_TXT[lv.stage]?'Job '+(lv.stage==='crush'?'has a crush on her/him':STAGE_TXT[lv.stage].replace(/^is /,'is ')+' '+(s.name||'')):'with Job').replace(/her\/him/,s.gender==='female'?'her':'him'));}catch(e){}
 if(s.relationship&&!/friend|stranger|villager|neighbor/i.test(s.relationship))out.push('🏷️ Job\'s '+esc(s.relationship));
 if(s.partner){const p=ps.find(q=>q.spec.name===s.partner);if(p)out.push('💞 with '+esc(p.spec.name));}
 const b=ps.map(q=>[q,bondOf(o,q)]).sort((x,y)=>y[1]-x[1]);const fr=b.filter(x=>x[1]>=30).slice(0,2);if(fr.length)out.push('🤝 '+fr.map(x=>esc(x[0].spec.name)).join(', ')+(fr.length>1?' are friends':' is a friend'));
 const rv=b.filter(x=>x[1]<=-25).slice(-1);if(rv.length)out.push('⚡ can\'t stand '+esc(rv[0][0].spec.name));
 const gone=graves().filter(g=>NOW()-(g.t||0)<7*864e5&&g.name&&s.bonds&&(s.bonds[g.name]||0)>=25);if(gone.length)out.push('🖤 mourning '+gone.map(g=>esc(g.name)).join(', '));
 return out;}
function needsMini(o){const n=npcNeeds(o);const bar=(i,v)=>`<span class="vbN" title="${i}"><i>${i}</i><b><s style="width:${Math.round(clamp(v,0,100))}%;background:${v<25?'#e0664f':v<55?'#e0b04f':'#5bc06a'}"></s></b></span>`;return bar('🍞',n.food)+bar('💤',n.rest)+bar('💬',n.social);}
function renderVillage(){const el=villageSheet();el.querySelectorAll('[data-vt]').forEach(b=>b.classList.toggle('on',b.dataset.vt===VB_TAB));const body=el.querySelector('#vbBody');let h='';
 if(VB_TAB==='grow'){const t=town(),L=TOWN_LV[t.lv],nx=townNext(),st=townStats();
  h+=`<div class="vbLv"><div class="vbLvI">${L.i}</div><div><div class="vbLvN">${esc(L.n)}</div><div class="dim">${st.pop} villager${st.pop===1?'':'s'} · ${st.homes} home${st.homes===1?'':'s'} · faith ${st.faith>0?'+':''}${st.faith}</div></div></div>`;
  if(nx){h+=`<div class="smSec">Next: ${nx.i} ${esc(nx.n)}</div>`;for(const [k,v] of Object.entries(nx.need)){const have=st[k],ok=have>=v;h+=`<div class="vbReq${ok?' ok':''}"><span>${NEED_LBL[k][0]} ${NEED_LBL[k][1]}</span><b><s style="width:${Math.round(clamp(have/v,0,1)*100)}%"></s></b><em>${ok?'✓':Math.max(0,have)+' / '+v}</em></div>`;}
   h+=`<div class="vbTip">${esc(growTip(nx,st))}</div><div class="vbTip">🎁 When it grows: ${esc(nx.msg)}</div>`;}
  else h+='<div class="vbTip">✨ The Holy City is complete. It will keep living and changing without you, and with you.</div>';
  const got=TOWN_LV.slice(1,t.lv+1);if(got.length)h+=`<div class="smSec">Built so far</div>`+got.map(x=>`<div class="vbTip">${x.i} ${esc(x.msg)}</div>`).join('');}
 else if(VB_TAB==='people'){const ps=people().slice().sort((a,b)=>(a.spec.visitor?1:0)-(b.spec.visitor?1:0));if(!ps.length)h='<div class="empty">Nobody lives here yet. People drift in over time, or you can create someone with ✨.</div>';
  else h=ps.map(o=>{const s=o.spec,r=ROLE_NAME[s.role]||['🧑',s.role||'Villager'];const ties=tiesOf(o);const fa=villagerFaith(o);
   return `<div class="vbCard">${avatarHTML(o)}<div class="vbInfo"><div class="vbName">${esc(s.name||'Someone')}${s.visitor?' <span class="dim">(visiting)</span>':''}</div><div class="dim">${r[0]} ${esc(r[1])} · ${esc(ageLabel(o))} · ${esc(faithWord(fa))}</div>
    <div class="vbNow">Now: ${esc((o.life&&o.life.label)||'around')}</div><div class="vbNeeds">${needsMini(o)}</div>${ties.length?`<div class="vbTies">${ties.map(x=>'<div>'+x+'</div>').join('')}</div>`:''}
    <div class="vbBtns"><button class="chip" data-vact="talk" data-id="${o.id}">💬 Speak</button><button class="chip glass" data-vact="show" data-id="${o.id}">📍 Show me</button></div></div></div>`;}).join('');}
 else{const g=graves().slice().reverse();h=g.length?g.map(x=>`<div class="vbCard gone"><div class="vbAv" style="background:#3a3a40"><span>🕯️</span></div><div class="vbInfo"><div class="vbName">${esc(x.name||'Someone')}</div><div class="dim">${x.t?new Date(x.t).toLocaleDateString(undefined,{month:'short',day:'numeric'}):''}${x.how?' · '+esc(x.how):''}</div>${x.epitaph?`<div class="vbNow"><i>“${esc(x.epitaph)}”</i></div>`:''}</div></div>`).join(''):'<div class="empty">No one has died. Long may it stay that way.</div>';}
 body.innerHTML=h;}
function growTip(nx,st){const n=nx.need;if(st.pop<n.pop)return 'Newcomers drift in every so often while you are here. You can also create a person with ✨, and answering prayers makes the village more welcoming.';
 if(st.homes<n.homes)return 'Newcomers pitch tents and their builders slowly turn them into huts. More people means more homes.';if(st.food<n.food)return 'Foragers, fishers and gardeners fill the stores. Rain helps the garden; the 🌟 harvest miracle helps a lot.';
 if(n.wood&&st.wood<n.wood)return 'Woodcutters bring in logs. Give them time (and dry weather).';if(n.faith!=null&&st.faith<n.faith)return 'Faith grows when you answer villagers\' prayers and do good. Wrath and cruelty make them doubt you.';if(st.days<n.days)return 'Some things just take time. Come back tomorrow.';return 'Almost there.';}
function showPerson(o){setFreecam(true);const t=controls.target;t.set(o.g.position.x,gY(o.g.position.x,o.g.position.z)+1,o.g.position.z);controls.r=Math.min(controls.r,9);FREECAM.pv.set(0,0,0);
 const p=o.g.position.clone();for(let i=0;i<14;i++)emit('spark',p.clone().add(new THREE.Vector3(Rn(-.4,.4),Rn(1.6,2.4),Rn(-.4,.4))),new THREE.Vector3(0,Rn(.4,1),0),1.2,.07,'#ffe39a',0,.95);}
/* ---------- speaking to villagers ---------- */
const TALKTO={o:null,chip:null,busy:false};
function talkChip(){if(TALKTO.chip)return TALKTO.chip;const c=document.createElement('div');c.id='talkChip';c.innerHTML='<span></span><button aria-label="Stop speaking to them">✕</button>';document.body.appendChild(c);c.querySelector('button').onclick=e=>{e.stopPropagation();endTalk();};const sp=c.querySelector('span');sp.style.cssText='max-width:68vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';TALKTO.chip=c;return c;}
// the bar sits just above the text box wherever that is: a note under the box moves it up, and the bar's ✕ then lay over Send
function chipPlace(){try{const c=TALKTO.chip;if(!c||!TALKTO.o)return;const f=$('#send').closest('form')||$('#send'),b=f.getBoundingClientRect();if(b.height>0){const v=Math.max(8,Math.round(innerHeight-b.top+8))+'px';if(c.style.bottom!==v)c.style.bottom=v;}}catch(e){}}
setInterval(chipPlace,250);addEventListener('resize',chipPlace);
function startTalk(o){if(!o||!o.alive)return;TALKTO.o=o;const c=talkChip();c.querySelector('span').textContent='💬 Speaking to '+(o.spec.name||'them');c.classList.add('show');chipPlace();const m=$('#msg');if(m){m.dataset.ph0=m.dataset.ph0||m.placeholder;m.placeholder='Say something to '+(o.spec.name||'them')+'…';}
 const l=o.life;if(l&&l.act!=='sleep'&&!o.held&&!o.air){l.wait=T+30;o._yawT=Math.atan2(camera.position.x-o.g.position.x,camera.position.z-o.g.position.z);}
 if(!mem.talkHint){mem.talkHint=1;toast('💬 Type below. Your voice reaches '+(o.spec.name||'them')+' instead of Job. Tap ✕ to stop.');}}
function endTalk(){TALKTO.o=null;if(TALKTO.chip)TALKTO.chip.classList.remove('show');const m=$('#msg');if(m&&m.dataset.ph0)m.placeholder=m.dataset.ph0;}
const VILLAGER_CANNED={believer:['You… you speak to me? I\'m not worthy.','I knew you were there. I always knew.','Whatever you ask, I\'ll try.','Thank you for watching over us.'],unsure:['Is that… the voice from the sky?','I don\'t know what you are. But I\'m listening.','Why me? Why talk to me?'],doubter:['So you\'re real. You have a lot to answer for.','I don\'t trust you. Say what you want.','Leave us alone. Please.']};
function sendMsg(text){const o=TALKTO.o;if(!o||!o.alive||S.dead||DRM.on){if(o&&!o.alive)endTalk();return sendMsg0(text);}text=String(text||'').trim();if(!text)return;userAct();audioInit();villagerHear(o,text);}
async function villagerHear(o,text){const s=o.spec,nm=s.name||'someone',t0=NOW(),me=TALKTO.seq=(TALKTO.seq||0)+1;mem.log.push({r:'you',text:'(to '+nm+') '+text.slice(0,500),t:t0,q:t0});s.heard=(s.heard||[]).concat([{w:'god',t:text.slice(0,240),a:t0}]).slice(-14);try{TALK.chatT=RT;}catch(e){}
 const l=o.life,look=()=>{if(l&&l.act!=='sleep'&&!o.held&&!o.air){l.wait=T+40;if(l.stage==='go'){o.target=null;}o._yawT=Math.atan2(camera.position.x-o.g.position.x,camera.position.z-o.g.position.z);o.lifeAnim='talk';}};look();
 if(l&&l.act==='sleep'&&l.stage==='do'){npcSay(o,'Mm… what…? Who\'s there?',3,true);}
 sfx('magic',.4);const fa=villagerFaith(o);let reply=null,dF=0,why='';const chip=on=>{try{const c=TALKTO.chip;if(c&&TALKTO.o===o)c.querySelector('span').textContent=on?'💬 '+nm+' is thinking…':'💬 Speaking to '+nm;}catch(e){}};
 if(AI.fn){chip(true);
  for(let i=0;i<150&&TALKTO.busy&&me===TALKTO.seq;i++)await new Promise(r=>setTimeout(r,200));   // still answering the line before: this one waits its turn instead of getting a stock answer
  if(me!==TALKTO.seq){return;}                                                                  // and only the newest of several waiting lines is answered; they see all of them
  TALKTO.busy=true;look();
  const hist=(s.heard||[]).slice(-12).map(h=>(h.w==='god'?'GOD: ':nm.toUpperCase()+': ')+h.t).join('\n');
  const prompt=`You are ${nm}, a ${s.gender||''} villager, ${ageWord(o)}, (${s.role||'villager'}) in a small medieval settlement beside a knight named ${heirName()}.${s.personality?' Your nature: '+s.personality+'.':''} A god lives in the sky above you; it can lift people, throw lightning, work miracles, kill. ${incVillagerFrame(o)} You are ${faithWord(fa)} (faith ${fa} on -100..100). Your relationship to ${heirName()}: ${s.relationship||'neighbor'}. It is ${routine().ph}, weather ${W.weather}. You are currently: ${(l&&l.label)||'around'}. Hunger ${Math.round(npcNeeds(o).food)}/100, tiredness ${Math.round(100-npcNeeds(o).rest)}/100.
YOUR LIFE
${villageKnow(o)}
Your talk with the god so far:\n${hist}
${SET_MATURE?'Mature mode is on (adult player): you may swear and be blunt; keep any intimacy non-explicit.':'Keep it family friendly.'}
Reply in character, spoken aloud, 1-3 short sentences, plain words like a real person (no stage directions, no asterisks). Answer what the god just said, from your own life: use names and things that really happened when they fit, and do not invent deaths, births or marriages. You can be awed, scared, angry, funny, grateful, suspicious, ask for something, or ask something back.${isKid(o)?' You are a child: talk like one, short, direct and curious.':''} Never mention being an AI.
Return ONLY JSON: {"reply":"what you say","faith_change":-8..8}`;
  for(let i=0;i<2&&!reply;i++){try{if(i)await new Promise(r=>setTimeout(r,1500));const r=await withTO(AI.fn(prompt,aiNow({cache:false})),25000);const j=parseJSON(r&&r.text);if(j&&typeof j.reply==='string')reply=j.reply;else if(r&&r.text&&!/^\s*[\[{]/.test(r.text))reply=String(r.text);if(j&&isFinite(+j.faith_change))dF=clamp(+j.faith_change,-8,8);}
   catch(e){why=String(e&&e.code||'');if(/rate_limited|session_expired|not_granted|capability/.test(why))break;}}
  TALKTO.busy=false;chip(false);}
 if(!o.alive)return;const real=!!reply;
 if(!reply){let x=null;try{x=murLine(o);}catch(e){}reply=pick(VILLAGER_CANNED[fa>30?'believer':fa>-25?'unsure':'doubter'])+(x&&(s.heard||[]).length>2?' '+x:'');   // no answer to be had: something of their own, and the reason is said once
  if(/rate_limited|session_expired/.test(why)&&!(RT-(TALKTO.toldT||-1e9)<300)){TALKTO.toldT=RT;toast(why==='rate_limited'?'💬 Claude is busy or your usage limit is used up, so '+nm+' can only say a few words for now.':'💬 Your Claude sign-in has expired, so '+nm+' can only say a few words. Sign in again, then reload.');}}
 reply=cutNice(clean(String(reply)),260);
 s.heard.push({w:'me',t:reply,a:NOW()});s.faith=clamp(villagerFaith(o)+dF,-100,100);try{TALK.chatT=RT;}catch(e){}npcSay(o,reply,Math.max(3.5,reply.length/12),true);mem.log.push({r:'npc',n:nm,text:reply,t:NOW(),q:t0});if(mem.log.length>80)mem.log.splice(0,mem.log.length-80);
 const told=real?awTell(o,text,reply,t0):null;
 if(jOpen)renderJ();saveSoon();
 if(told&&told.h&&!told.s&&RT-(TALKTO.jobT||-1e9)>240&&Math.random()<.5){TALKTO.jobT=RT;setTimeout(()=>{if(KS.mode==='normal'&&!KS.sleeping&&!(TALKTO.busy)&&T>=(KS.speakingUntil||0)&&chatterOK0())say(pick(s.toldJob?['So you\'re talking to '+nm+' again.','You and '+nm+' have a lot to say to each other.']:['Did… the sky just talk to '+nm+'?','Why does it talk to '+nm+' and not me?','Huh. '+nm+' too?']));if(!s.toldJob){s.toldJob=1;addEvent('The god spoke to '+nm+' directly.');}},9000);}}
function chatterOK0(){try{return !SPK.cur&&!SPK.pend&&!document.hidden&&!FATE.stop;}catch(e){return true;}}
/* ---------- villagers pray to you ---------- */
const VPRAY={cur:null,next:0,el:null};
function vprayers(){return mem.vprayers=mem.vprayers||[];}
function vprayPick(){const ps=people().filter(o=>o.life&&o.spec.role!=='baby'&&!o.spec.visitor&&o.life.act!=='sleep'&&!o.held&&!o.air&&!(o.downT>0));if(!ps.length)return null;const C=campState();const dead=graves().filter(g=>NOW()-(g.t||0)<3*864e5);
 const opts=[];for(const o of ps){const n=npcNeeds(o),s=o.spec,nm=s.name;
  if(DIS&&DIS.on)opts.push([o,'save',`Please, make it stop. Save us.`,5]);
  if((C.food||0)+(C.fish||0)<8)opts.push([o,'food',`There isn't enough food. Please. The stores are almost empty.`,4]);
  if(s.sickUntil>NOW()||s.woundedUntil>NOW())opts.push([o,'heal',`It hurts. Please make me well.`,4]);
  const loved=dead.find(g=>s.bonds&&(s.bonds[g.name]||0)>=25);if(loved)opts.push([o,'grief',`Watch over ${loved.name}. Wherever they are now.`,3,loved.name]);
  if(n.social<30)opts.push([o,'lonely',`I'm so alone here. Send me someone. A friend. Anyone.`,2]);
  if(seasonInfo().name==='summer'&&W.weather==='clear'&&Math.random()<.5)opts.push([o,'rain',`The garden is dry. Please, send rain.`,1.5]);
  if(s.role&&ROLE_NAME[s.role]&&s.role!=='child')opts.push([o,'work',`Bless my work. Let it go well today.`,1]);
  if(villagerFaith(o)>40)opts.push([o,'thanks',`Thank you. For all of it. I just wanted you to know.`,.8]);}
 if(!opts.length)return null;let tot=opts.reduce((a,b)=>a+b[3],0),r=Math.random()*tot;for(const x of opts){r-=x[3];if(r<=0)return x;}return opts[0];}
function vprayTick(){if(VPRAY.cur){if(RT>VPRAY.cur.exp)vprayAnswer('ignore');return;}if(!running||S.dead||!here()||DRM.on||CAVE.on||(SPACE.alt||0)>6||startOpen||playerChatting())return;
 if(!VPRAY.next){VPRAY.next=RT+Rn(150,260);return;}if(RT<VPRAY.next)return;VPRAY.next=RT+Rn(360,600);const x=vprayPick();if(!x)return;const [o,kind,text,,extra]=x;
 const p={id:Date.now(),t:NOW(),who:o.spec.name,oid:o.id,kind,text,extra,status:'open',exp:RT+100};VPRAY.cur=p;vprayers().push(p);if(vprayers().length>40)mem.vprayers=vprayers().slice(-40);
 const l=o.life;npcLeave(o);if(o.seated)o.seated=false;l.stage='do';l.act='worship';l.label='praying to you';l.until=T+60;o.target=null;o.lifeAnim='crouch';o.lifeOnce=false;npcSay(o,'🙏',3,true);try{scoreSting('prayer');}catch(e){}
 const el=VPRAY.el||(VPRAY.el=document.createElement('div'));el.id='vpray';if(!el.parentNode)document.body.appendChild(el);
 const grant={food:'Fill the stores',heal:'Heal them',grief:'Give them peace',lonely:'Send a friend',rain:'Send rain',work:'Bless their work',save:'Save them',thanks:'Bless them'}[kind];
 el.innerHTML=`<div class="vpH">🙏 ${esc(o.spec.name)} is praying to you</div><div class="vpT">“${esc(text)}”</div><div class="vpB"><button data-vp="grant">✨ ${grant}</button><button data-vp="refuse">✋ Refuse</button><button data-vp="ignore">Later</button></div>`;
 el.classList.add('show');el.onclick=e=>{const b=e.target.closest('[data-vp]');if(b){e.stopPropagation();vprayAnswer(b.dataset.vp);}};}
function vprayAnswer(how){const p=VPRAY.cur;if(!p)return;VPRAY.cur=null;if(VPRAY.el)VPRAY.el.classList.remove('show');const o=OBJ.list.find(q=>q.id===p.oid&&q.alive);p.status=how==='grant'?'granted':how==='refuse'?'refused':'unanswered';saveSoon();if(!o)return;
 const s=o.spec,C=campState();if(o.life&&o.life.act==='worship'&&o.life.label==='praying to you'){o.life.until=T+2;}
 if(how==='grant'){s.faith=clamp(villagerFaith(o)+14,-100,100);for(const q of people())if(q!==o)q.spec.faith=clamp(villagerFaith(q)+3,-100,100);try{godShift(2,0);}catch(e){}
  const at=o.g.position.clone();for(let i=0;i<30;i++)emit('spark',at.clone().add(new THREE.Vector3(Rn(-.6,.6),Rn(.2,2.4),Rn(-.6,.6))),new THREE.Vector3(Rn(-.4,.4),Rn(.5,1.5),Rn(-.4,.4)),Rn(.8,1.6),.08,'#ffe39a',0,.95);
  if(p.kind==='food'){C.food=(C.food||0)+10;C.fish=(C.fish||0)+2;try{for(let i=0;i<4;i++)setTimeout(()=>dropApple(CAMP.pos.x+Rn(-2,2),CAMP.pos.z+Rn(-2,2)),i*250);}catch(e){}}
  else if(p.kind==='heal'){s.sickUntil=0;s.woundedUntil=0;o.hp=o.maxHp||o.hp;}
  else if(p.kind==='lonely'){const cand=people().filter(q=>q!==o&&q.spec.role!=='baby');if(cand.length){const f=cand.sort((a,b)=>bondOf(o,b)-bondOf(o,a))[0];bondAdd(o,f,30);npcNeeds(o).social=80;o.forcePlan='stroll';setTimeout(()=>{if(f.alive)npcSay(f,pick(['Hey… want to take a walk?','You look like you could use some company.']),3,true);},2500);}else townNewcomer('They said a voice in a dream told them to come.');}
  else if(p.kind==='rain'){try{setWeather('rain');}catch(e){}C.garden&&(C.garden.watered=NOW());}
  else if(p.kind==='work'){if(s.role==='woodcutter')C.wood=Math.min(30,C.wood+6);else if(s.role==='forager'||s.role==='gardener'||s.role==='cook')C.food+=6;else if(s.role==='fisher')C.fish+=3;}
  else if(p.kind==='save'){try{stopDisaster();}catch(e){}}
  else if(p.kind==='grief'){npcNeeds(o).social=Math.max(npcNeeds(o).social,60);}
  try{scoreSting('miracle');}catch(e){}setTimeout(()=>{if(o.alive)npcSay(o,pick(['It… it heard me. Thank you.','Thank you. Thank you.','I knew it. I knew you were there.']),3,true);},900);
  addEvent('The god answered '+s.name+'\'s prayer ('+p.kind+').');addNews('🙏',s.name+' prayed, and the god answered.');}
 else if(how==='refuse'){s.faith=clamp(villagerFaith(o)-12,-100,100);setTimeout(()=>{if(o.alive)npcSay(o,pick(['So that\'s how it is.','I shouldn\'t have asked.','Then what are you FOR?']),3,true);},700);addEvent('The god refused '+s.name+'\'s prayer.');}
 else{s.faith=clamp(villagerFaith(o)-3,-100,100);setTimeout(()=>{if(o.alive&&Math.random()<.6)npcSay(o,pick(['…Nothing. Of course.','Maybe it\'s busy.','Hello? …No?']),3,true);},500);}}
function vprayHTML(){const L=vprayers().slice().reverse().slice(0,20);if(!L.length)return '';return '<div class="smSec">From the villagers</div>'+L.map(p=>`<div class="mindS"><div class="dim" style="font-size:11px">${ago(NOW()-p.t)} · ${esc(p.who)} · <b>${esc(p.status)}</b></div><div class="smTxt">“${esc(p.text)}”</div></div>`).join('');}
/* ---------- the score: an adaptive, generative soundtrack ---------- */
const MOODS={
 day:{bpm:84,root:55,sc:[0,2,4,5,7,9,11],prog:[[0,4,7],[5,9,12],[9,12,16],[7,11,14]],pad:.022,harp:.05,flute:.04,bass:.045,bells:0,drum:0,choir:0,dens:.55,cut:1500},
 morning:{bpm:76,root:57,sc:[0,2,4,6,7,9,11],prog:[[0,4,7],[2,6,9],[7,11,14],[0,4,7]],pad:.02,harp:.05,flute:.035,bass:.035,bells:.018,drum:0,choir:0,dens:.5,cut:1700},
 evening:{bpm:70,root:52,sc:[0,2,3,5,7,9,10],prog:[[0,3,7],[5,9,12],[3,7,10],[10,14,17]],pad:.025,harp:.045,flute:.035,bass:.04,bells:.01,drum:0,choir:0,dens:.42,cut:1200},
 night:{bpm:56,root:50,sc:[0,2,3,5,7,8,10],prog:[[0,3,7],[8,12,15],[3,7,10],[10,14,17]],pad:.028,harp:.03,flute:.02,bass:.035,bells:.022,drum:0,choir:0,dens:.28,cut:900},
 rain:{bpm:60,root:50,sc:[0,2,3,5,7,9,10],prog:[[0,3,7],[5,8,12],[3,7,10],[7,10,14]],pad:.03,harp:.03,flute:0,bass:.04,bells:.012,drum:0,choir:0,dens:.3,cut:800},
 danger:{bpm:108,root:45,sc:[0,1,3,5,7,8,10],prog:[[0,3,7],[1,5,8],[0,3,7],[10,13,17]],pad:.03,harp:.03,flute:0,bass:.07,bells:0,drum:.13,choir:0,dens:.7,cut:1100,ost:true},
 grief:{bpm:52,root:48,sc:[0,2,3,5,7,8,10],prog:[[0,3,7],[8,12,15],[5,8,12],[7,11,14]],pad:.03,harp:.02,flute:.035,bass:.035,bells:.02,drum:0,choir:.012,dens:.3,cut:900},
 romance:{bpm:66,root:53,sc:[0,2,4,5,7,9,11],prog:[[0,4,7,11],[9,12,16],[5,9,12,16],[7,11,14,17]],pad:.026,harp:.05,flute:.04,bass:.04,bells:.01,drum:0,choir:0,dens:.45,cut:1400},
 festival:{bpm:116,root:57,sc:[0,2,4,5,7,9,10],prog:[[0,4,7],[10,14,17],[5,9,12],[7,11,14]],pad:.012,harp:.06,flute:.05,bass:.055,bells:0,drum:.1,choir:0,dens:.8,cut:2200,dance:true},
 space:{bpm:48,root:48,sc:[0,2,4,6,7,9,11],prog:[[0,4,7,11],[2,6,9,14],[7,11,14,18],[4,7,11,14]],pad:.02,harp:0,flute:0,bass:.03,bells:.03,drum:0,choir:.022,dens:.25,cut:2400},
 cave:{bpm:50,root:45,sc:[0,1,3,5,7,8,10],prog:[[0,3,7],[0,3,7],[1,5,8],[0,3,7]],pad:.028,harp:0,flute:0,bass:.04,bells:.025,drum:0,choir:.01,dens:.2,cut:700},
 dream:{bpm:54,root:52,sc:[0,2,4,6,8,10],prog:[[0,4,8],[2,6,10],[4,8,12],[6,10,14]],pad:.022,harp:.035,flute:0,bass:.02,bells:.03,drum:0,choir:.02,dens:.35,cut:1800}};
const SCORE={mood:null,t:0,step:0,bar:0,force:null,motif:{},q:[],lastNote:0};
function scoreMood(){if(SCORE.force&&RT<SCORE.force.until)return SCORE.force.mood;
 if(DRM.on)return 'dream';if(CAVE.on||(KS.swim&&KS.swimPitch<-.2))return 'cave';if((SPACE.alt||0)>25)return 'space';
 if((DIS&&DIS.on)||KS.fight||OBJ.list.some(o=>o.alive&&o.hostile&&Math.hypot(o.g.position.x-KS.pos.x,o.g.position.z-KS.pos.z)<18))return 'danger';
 const g=graves();if(g.length&&NOW()-(g[g.length-1].t||0)<4*6e4)return 'grief';
 if(RT<(SCORE.romUntil||0))return 'romance';if(RT<(SCORE.festUntil||0))return 'festival';
 if(W.rain>.45||W.weather==='storm')return 'rain';const ph=routine().ph;return ph==='night'?'night':ph==='morning'?'morning':ph==='evening'?'evening':'day';}
function hz(m){return 440*Math.pow(2,(m-69)/12);}
function sNote(type,f,t,a,peak,d,dest,opt){const c=AU.ctx;const o=c.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);const g=c.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);let n=o;
 if(opt&&opt.vib){const l=c.createOscillator(),lg=c.createGain();l.frequency.value=5.2;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(f*.006,t+a+.25);l.connect(lg);lg.connect(o.frequency);l.start(t);l.stop(t+a+d+.1);}
 if(opt&&opt.lp){const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(opt.lp,t);if(opt.lpEnv)lp.frequency.exponentialRampToValueAtTime(Math.max(200,opt.lp*.25),t+a+d);o.connect(lp);n=lp;}
 if(opt&&opt.det)o.detune.value=opt.det;n.connect(g);g.connect(dest||AU.mus);o.start(t);o.stop(t+a+d+.1);}
function sNoise(t,dur,f,q,peak,dest){const c=AU.ctx;const s=noiseSrc(false);const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=f;bp.Q.value=q;const g=c.createGain();g.gain.setValueAtTime(peak,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(bp);bp.connect(g);g.connect(dest||AU.mus);s.start(t);s.stop(t+dur+.05);}
function motifFor(name,M){if(SCORE.motif[name])return SCORE.motif[name];let h=hashStr('job-theme-'+name);const rnd=()=>{h=(h*1103515245+12345)>>>0;return (h>>>8)/16777216;};
 // Job's theme is the same every time: it returns, changed by mood
 const base=[0,2,4,4,3,2,0,1, 2,4,5,4,2,1,0,-1];const rh=[1,0,1,1,0,1,1,0, 1,0,1,1,1,0,1,0];
 const mot=base.map((d,i)=>({d:d+(rnd()<.25?(rnd()<.5?1:-1):0),on:rh[i]&&rnd()<.92}));return SCORE.motif[name]=mot;}
function scoreTick(){if(!AU.ctx||!AU.started||!AU.music)return;const c=AU.ctx;if(SCORE.t<c.currentTime-1)SCORE.t=c.currentTime+.1;
 while(SCORE.t<c.currentTime+.35){if(SCORE.step%8===0){const nm=scoreMood();if(nm!==SCORE.mood&&SCORE.step%32===0||SCORE.mood==null)SCORE.mood=nm;}
  const M=MOODS[SCORE.mood]||MOODS.day,st=60/M.bpm/2,t=SCORE.t,step=SCORE.step%8,bar=Math.floor(SCORE.step/8);const ch=M.prog[bar%M.prog.length];const R=M.root+(isWinter()?-2:0);const sc=M.sc;
  const deg=d=>{const n=sc.length,o=Math.floor(d/n),i=((d%n)+n)%n;return sc[i]+12*o;};
  if(step===0){const barLen=st*8;
   if(M.pad)for(const iv of ch)for(const det of [-7,7])sNote('sawtooth',hz(R+iv),t,barLen*.35,M.pad*.5,barLen*1.05,AU.mus,{lp:M.cut,det});
   if(M.choir)for(const iv of ch.slice(0,3)){const f=hz(R+12+iv);for(const fm of [700,1150]){const cc=AU.ctx;const o=cc.createOscillator();o.type='sawtooth';o.frequency.value=f;o.detune.value=Rn(-8,8);const bp=cc.createBiquadFilter();bp.type='bandpass';bp.frequency.value=fm;bp.Q.value=6;const g=cc.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(M.choir,t+barLen*.45);g.gain.linearRampToValueAtTime(.0001,t+barLen*1.15);o.connect(bp);bp.connect(g);g.connect(AU.mus);o.start(t);o.stop(t+barLen*1.2);}}
   if(M.bass)sNote('triangle',hz(R-12+ch[0]),t,.04,M.bass,barLen*.9,AU.mus,{lp:500});
   if(M.bells&&Math.random()<.5)sNote('sine',hz(R+24+ch[Math.floor(Math.random()*ch.length)]),t+st*Math.floor(Math.random()*4),.005,M.bells,3.2,AU.mus);}
  if(M.bass&&(M.dance||M.ost)&&step===4)sNote('triangle',hz(R-12+ch[M.ost?0:2]),t,.02,M.bass*.8,st*3,AU.mus,{lp:500});
  if(M.ost&&M.harp)sNote('sawtooth',hz(R+ch[step%3]+(step%2?12:0)),t,.01,M.harp*.35,st*.9,AU.mus,{lp:1400,lpEnv:true});
  else if(M.harp&&Math.random()<M.dens){const arp=[0,1,2,1,2,0,1,2];const iv=ch[arp[step]%ch.length]+(step>3?12:0);const f=hz(R+12+iv);sNote('triangle',f,t,.004,M.harp,M.bpm>90?.5:1.2,AU.mus);sNote('sine',f*2,t,.003,M.harp*.25,.35,AU.mus);}
  if(M.flute){const mot=motifFor(SCORE.mood,M);const ph=(bar%4);if(ph!==3||M.dance){const k=((bar%2)*8+step)%16;const x=mot[k];if(x.on&&Math.random()<.95){let d=x.d+(ph===2?2:0);let m=R+12+deg(d);
     if(step%4===0){let best=m,bd=99;for(const iv of ch){for(const o of [0,12,24]){const cand=R+iv+o;const dd=Math.abs(cand-m);if(dd<bd&&dd<=2){bd=dd;best=cand;}}}m=best;}
     sNote('sine',hz(m),t,.06,M.flute,st*(x.on&&!mot[(k+1)%16].on?1.8:1.1)+.15,AU.mus,{vib:true});sNote('triangle',hz(m),t,.06,M.flute*.18,st*1.2,AU.mus);}}}
  if(M.drum){if(step%4===0){sNote('sine',M.dance?110:70,t,.003,M.drum,.25,AU.mus);sNote('sine',M.dance?55:40,t,.003,M.drum*.7,.3,AU.mus);}if(M.dance&&step%2===1)sNoise(t,.08,6500,1.2,M.drum*.35);if(M.ost&&step%2===1)sNote('sine',90,t,.003,M.drum*.45,.15,AU.mus);}
  SCORE.t+=st;SCORE.step++;}}
function isWinter(){try{return seasonInfo().name==='winter';}catch(e){return false;}}
function scoreSting(kind){if(!AU.ctx||!AU.started||!AU.music)return;const t=AU.ctx.currentTime+.05;const R=60;
 if(kind==='fanfare'){const seq=[[0,4,7],[5,9,12],[7,11,14],[12,16,19]];seq.forEach((ch,i)=>{for(const iv of ch)for(const det of [-6,6])sNote('sawtooth',hz(R+iv),t+i*.32,.02,.05,i===3?2.4:.36,AU.mus,{lp:2600,lpEnv:true,det});});sNoise(t+.96,1.6,5000,.6,.06);sNote('sine',hz(R-12),t+.96,.01,.08,2.2,AU.mus);}
 else if(kind==='miracle'){for(let i=0;i<12;i++)sNote('triangle',hz(R+12+[0,4,7,11][i%4]+12*Math.floor(i/4)),t+i*.06,.004,.045,1.2,AU.mus);for(const iv of [0,4,7,11])sNote('sine',hz(R+iv),t,.6,.03,2.5,AU.mus,{vib:true});}
 else if(kind==='prayer'){for(const [m,d] of [[R+19,0],[R+24,.5]])sNote('sine',hz(m),t+d,.005,.04,2.6,AU.mus);}
 else if(kind==='death'){sNote('sine',hz(R-15),t,.01,.09,4,AU.mus);sNote('sine',hz(R-15)*2.76,t,.01,.02,3,AU.mus);for(const iv of [0,3,7])sNote('sawtooth',hz(R-12+iv),t+.2,1.2,.02,3.5,AU.mus,{lp:700});}
 else if(kind==='love'){for(const iv of [0,4,7,11,14])sNote('triangle',hz(R+iv),t+iv*.02,.01,.035,2.2,AU.mus);}}

function updMusic(){try{scoreTick();}catch(e){}}
try{{const f=miracle;miracle=function(){try{scoreSting('miracle');}catch(e){}return f.apply(this,arguments);};}}catch(e){}
try{const f=romMoment;romMoment=function(){SCORE.romUntil=RT+150;return f.apply(this,arguments);};}catch(e){}
try{const f=nightTogether;nightTogether=function(){SCORE.romUntil=RT+150;try{scoreSting('love');}catch(e){}return f.apply(this,arguments);};}catch(e){}
try{const f=propose;propose=function(){SCORE.romUntil=RT+180;try{scoreSting('love');}catch(e){}return f.apply(this,arguments);};}catch(e){}


function bugReport(){const st=(()=>{try{return townStats();}catch(e){return {};}})();const C=(()=>{try{return campState();}catch(e){return {};}})();
 const lines=['THE BOOK OF JOB — bug report',new Date().toString(),navigator.userAgent,'screen '+innerWidth+'x'+innerHeight+' dpr '+(devicePixelRatio||1)+' gfx '+(localStorage.getItem('job.gfx')||'auto')+' fps '+(window.__fpsE?Math.round(window.__fpsE):'?'),
  'AI '+(AI.fn?'on':'off')+' · voice '+(VOICE.tts?'claude':VOICE.mode||'web')+' · cloud '+(sharedRef?'yes':'no')+' · visits '+(mem.visits||0)+' · played '+Math.round((mem.playSec||0)/60)+' min',
  'Job: mode '+KS.mode+' base '+KS.base+' sleeping '+!!KS.sleeping+' pos '+KS.pos.x.toFixed(1)+','+KS.pos.z.toFixed(1)+' health '+Math.round(S.health)+' dead '+!!S.dead+' cur '+(KS.cur&&KS.cur.name||'-')+' queue '+KS.queue.length,
  'app hand-over: '+(()=>{try{return JSON.stringify(window.__HAND||null);}catch(e){return '?';}})(),
  'place: space '+Math.round(SPACE.alt||0)+' cave '+!!CAVE.on+' dream '+!!DRM.on+' swim '+!!KS.swim+' free-look '+!!(FREECAM&&FREECAM.on)+' weather '+W.weather+' phase '+routine().ph,
  'village: lv '+(mem.town?mem.town.lv:0)+' '+JSON.stringify(st)+' camp '+JSON.stringify({wood:C.wood,food:C.food,fish:C.fish,meals:C.meals}),
  'people: '+people().map(o=>(o.spec.name||'?')+'['+(o.life&&o.life.act||'-')+'/'+(o.life&&o.life.stage||'-')+']').join(', '),
  'voice: '+(()=>{try{return (VOICE.tts?'claude':VFIX.dev?'phone':VOICE.mode==='device'?'phone (chosen)':'built-in '+JOBV)+' · job voice '+JV.state+(JOBV!=='ryan'?'/'+JVM.state:'')+' · '+(VFIX.log.join(' | ')||'no notes');}catch(e){return '?';}})(),'save: '+(()=>{try{const z=saveSizes();const L=SAVEFIT.last||{};return Math.round(z.tot/1024)+'KB ('+z.top.slice(0,4).map(x=>x[0]+' '+Math.round(x[1]/1024)).join(', ')+') · world '+(mem.world||[]).length+'+'+((mem.worldX&&mem.worldX.n)||0)+' extra · backup '+(WORLDOK.bak?WORLDOK.bak.n+' things':'none yet')+(WX.fail?' · EXTRA FILES NOT LOADED':'');}catch(e){return '?';}})(),'— recent events —',...(mem.events||[]).slice(-6).map(e=>'· '+e.text.slice(0,140)),'— errors and warnings —',...(window.__ERRS||[]).slice(-25).map(e=>new Date(e.t).toLocaleTimeString()+' '+e.lv+': '+e.m)];
 return lines.join('\n');}
function copyBug(){const txt=bugReport();const ok=()=>toast('📋 Bug report copied. Paste it to Claude.');
 const fallback=()=>{let ta=document.getElementById('bugTA');if(!ta){ta=document.createElement('textarea');ta.id='bugTA';ta.style.cssText='position:fixed;left:5%;top:12%;width:90%;height:60%;z-index:99999;font:11px monospace;border-radius:12px;padding:10px';document.body.appendChild(ta);ta.addEventListener('blur',()=>ta.remove());}ta.value=txt;ta.focus();ta.select();try{if(document.execCommand('copy')){ok();return;}}catch(e){}toast('Select all and copy this text, then paste it to Claude.');};
 try{if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).then(ok,fallback);else fallback();}catch(e){fallback();}}
document.addEventListener('click',e=>{if(e.target&&e.target.id==='bugBtn'){e.preventDefault();copyBug();}});

/* ================= self-test: plays through the game on this device and reports what broke ================= */
const SELFTEST={on:false,res:[]};
function stUI(){let el=document.getElementById('stPanel');if(!el){el=document.createElement('div');el.id='stPanel';document.body.appendChild(el);}
 el.innerHTML='<div class="stH">🧪 Self-test <span id="stCur">starting…</span></div><div id="stList"></div><div id="stEnd"></div>';el.classList.add('show');
 return {cur:n=>{const c=document.getElementById('stCur');if(c)c.textContent=n+'…';},add:(n,ok,msg)=>{const d=document.createElement('div');d.className='stRow '+(ok?'ok':'bad');d.innerHTML='<b>'+(ok?'✓':'✗')+'</b> '+esc(n)+(msg?' <span>'+esc(msg)+'</span>':'');const L=document.getElementById('stList');L.appendChild(d);L.scrollTop=L.scrollHeight;},el};}
async function selfTest(){if(SELFTEST.on||S.dead)return;SELFTEST.on=true;SELFTEST.res=[];closeSheets();closeMenu();endTalk&&endTalk();
 const W8=ms=>new Promise(r=>setTimeout(r,ms));const until=async(f,ms)=>{const t0=performance.now();while(performance.now()-t0<ms){try{if(f())return true;}catch(e){}await W8(60);}return false;};
 const ptr=(t,x,y,id)=>canvas.dispatchEvent(new PointerEvent(t,{pointerId:id||91,clientX:x,clientY:y,bubbles:true,cancelable:true,pointerType:'touch',isPrimary:true}));
 const scr=v=>{const p=v.clone().project(camera);return [(p.x*.5+.5)*innerWidth,(-p.y*.5+.5)*innerHeight];};
 const ui=stUI();const snap={weather:W.weather,free:FREECAM.on};
 const step=async(name,fn)=>{ui.cur(name);const e0=(window.__ERRS||[]).length;let ok=true,msg='';
  try{const r=await Promise.race([fn(),W8(30000).then(()=>{throw new Error('timed out');})]);if(r===false){ok=false;msg='did not work';}else if(typeof r==='string')msg=r;}catch(e){ok=false;msg=(e&&e.message)||String(e);}
  const errs=(window.__ERRS||[]).slice(e0).filter(x=>x.lv==='crash'||x.lv==='error');if(errs.length){ok=false;msg=(msg?msg+' · ':'')+String(errs[0].m).slice(0,140);}
  SELFTEST.res.push({name,ok,msg});ui.add(name,ok,msg);await W8(350);};
 const jobReady=async()=>{if(FREECAM.on)setFreecam(false);if(KS.sleeping){try{wake(false);}catch(e){}}await until(()=>KS.mode==='normal',8000);await W8(1500);};
 await step('Game loop',async()=>{const r0=RT;await W8(1200);return RT>r0?'':false;});
 await step('Frame rate',async()=>{const n0=COOL.n;await W8(3000);const fps=Math.round((COOL.n-n0)/3);if(fps<24)throw new Error(fps+' fps (low)');return fps+' fps';});
 await step('Tap Job to open his menu',async()=>{await jobReady();const [x,y]=scr(new THREE.Vector3(KS.pos.x,gY(KS.pos.x,KS.pos.z)+1.1,KS.pos.z));ptr('pointerdown',x,y);await W8(60);ptr('pointerup',x,y);const ok=await until(()=>menuOpen,2500);closeMenu();return ok;});
 await step('Pick up and carry Job',async()=>{await jobReady();const p0=KS.pos.clone();const [x,y]=scr(new THREE.Vector3(KS.pos.x,gY(KS.pos.x,KS.pos.z)+1.1,KS.pos.z));ptr('pointerdown',x,y);
  if(!await until(()=>KS.mode==='held',4000)){ptr('pointerup',x,y);throw new Error('long-press did not pick him up');}
  const tx=x+(x<innerWidth/2?70:-70),ty=y-innerHeight*.12;for(let i=1;i<=10;i++){ptr('pointermove',x+(tx-x)*i/10,y+(ty-y)*i/10);await W8(40);}await W8(700);ptr('pointerup',tx,ty);
  if(!await until(()=>KS.mode==='normal'||KS.mode==='fallen',9000))throw new Error('he never landed (mode '+KS.mode+')');const d=KS.pos.distanceTo(p0);return d>1?'moved '+d.toFixed(1)+' m':false;});
 await step('Carry a villager',async()=>{const o=people().find(q=>q.spec.role!=='baby'&&!q.held&&!q.air&&camera.position.distanceTo(q.g.position)<30);if(!o)return 'skipped (nobody nearby)';
  const p0=o.g.position.clone();const [x,y]=scr(o.g.position.clone().add(new THREE.Vector3(0,1,0)));if(x<0||x>innerWidth||y<0||y>innerHeight)return 'skipped (off screen)';ptr('pointerdown',x,y,92);
  if(!await until(()=>o.held,2500)){ptr('pointerup',x,y,92);return 'skipped (could not grab)';}for(let i=1;i<=8;i++){ptr('pointermove',x+i*6,y-i*8,92);await W8(40);}await W8(600);ptr('pointerup',x+48,y-64,92);
  await until(()=>!o.held&&!o.air,8000);return o.g.position.distanceTo(p0)>.5?'':false;});
 await step('Weather',async()=>{for(const w of ['rain','snow','storm','clear']){setWeather(w);await W8(900);}setWeather(snap.weather);});
 await step('Time of day',async()=>{const b=$('#pTime');for(let i=0;i<PRESETS.length;i++){b.click();await W8(500);}});
 await step('Free look camera',async()=>{setFreecam(true);await W8(400);const t0=controls.target.clone();let x=-1,y=-1;const pts=[[.5,.72],[.25,.68],[.75,.68],[.5,.58],[.3,.5],[.7,.5]];for(const fy of [.8,.66,.54,.44,.36])for(const fx of [.12,.88,.4,.6,.22,.78])pts.push([fx,fy]);   // in a full village most of the screen is somebody: look further for open ground, and never drag on a person instead
  for(const [fx,fy] of pts){const cx=innerWidth*fx,cy=innerHeight*fy;if(!hitKnight(cx,cy)&&!hitPerson(cx,cy)&&!hitMovable(cx,cy)&&freeGround(cx,cy)){x=cx;y=cy;break;}}if(x<0){setFreecam(false);await W8(300);return 'skipped (no open ground on screen)';}ptr('pointerdown',x,y,93);for(let i=1;i<=8;i++){ptr('pointermove',x-i*12,y-i*10,93);await W8(30);}ptr('pointerup',x-96,y-80,93);await W8(500);const moved=controls.target.distanceTo(t0);setFreecam(false);await W8(800);return moved>.5?'':false;});
 await step('Village book',async()=>{for(const t of ['grow','people','gone']){openVillage(t);await W8(500);if(!$('#vbBody').innerHTML.length)throw new Error(t+' tab empty');}closeSheets();});
 await step('Journal',async()=>{$('#journalBtn').click();await W8(400);for(const b of document.querySelectorAll('#journal .tab')){b.click();await W8(250);if(!$('#jbody').innerHTML.length)throw new Error(b.textContent+' tab empty');}$('#jClose').click();});
 await step('Settings',async()=>{$('#setBtn').click();await W8(500);const sh=document.querySelector('#settings .sheet');sh.scrollTop=sh.scrollHeight;await W8(300);const r=$('#tMature').getBoundingClientRect();$('#sClose').click();return r.bottom<=innerHeight+2&&r.top>=0?'':'mature toggle not reachable';});
 await step('Speaking to a villager (screen only)',async()=>{const o=people()[0];if(!o)return 'skipped (nobody lives here)';startTalk(o);await W8(400);const ok=TALKTO.chip&&TALKTO.chip.classList.contains('show');endTalk();return ok;});
 await step('The cave',async()=>{if(!CAVE.ent)return 'skipped (no cave yet)';await jobReady();enterCave();await W8(2500);const ok=CAVE.on;leaveCave();await W8(1800);return ok&&!CAVE.on;});
 await step('His dream',async()=>{await jobReady();const was=KS.sleeping;KS.sleeping=true;enterDream();await W8(2500);const ok=DRM.on;leaveDream();KS.sleeping=was;await W8(1200);return ok&&!DRM.on;});
 await step('Space trip',async()=>{await jobReady();const p0=KS.pos.clone();startHold();if(KS.mode!=='held')throw new Error('could not lift him');KS.holdSky=true;CARRY.on=true;CARRY.px=innerWidth/2;CARRY.py=4;CARRY.reT=1e12;CARRY.goal.set(KS.grab.x,gY(KS.grab.x,KS.grab.z)+7.6,KS.grab.z);CARRY.hasGoal=true;
  const up=await until(()=>(SPACE.alt||0)>35,22000);const top=Math.round(SPACE.alt||0);CARRY.on=false;KS.holdSky=false;carryEnd();releaseHoldNow();await W8(1500);
  if(KS.zeroG){sendDown();}const down=await until(()=>KS.mode==='normal'||KS.mode==='fallen',25000);if(!down)throw new Error('stuck in the sky (mode '+KS.mode+')');await until(()=>KS.mode==='normal',8000);return up?'reached '+top+' m and came home':'only reached '+top+' m';});
 await step('Swimming in the lake',async()=>{if(!LAKE.m)return 'skipped (no lake)';if(LAKE.frozen)return 'skipped (lake is frozen)';await jobReady();KS.mode='air';KS.spaceFall=false;KS.farHold=false;const a=K.anchor.position;a.set(LAKEC.x,LAKE.m.position.y+2.5,LAKEC.z);KS.vel.set(0,-2,0);
  const wet=await until(()=>KS.swimming,8000);if(!wet)throw new Error('did not end up swimming (mode '+KS.mode+')');await W8(2500);startHold();CARRY.on=false;KS.grabT.set(LAKEC.x+LAKEC.r+3,gY(LAKEC.x+LAKEC.r+3,LAKEC.z)+2.2,LAKEC.z);await W8(2500);KS.placed=true;releaseHoldNow();await until(()=>KS.mode==='normal'&&!KS.swimming,10000);return KS.swimming?'still swimming':'';});
 await step('Powers menu',async()=>{const t=$('#pwTog');t.click();await W8(500);const ok=document.body.classList.contains('pwOpen');t.click();await W8(300);return ok;});
 await step('Life & work page',async()=>{openLife();await W8(500);const ok=/Guide/.test($('#jbody').textContent);closeSheets();return ok;});
 await step('Inspect',async()=>{await jobReady();inspectToggle(true);const [x,y]=scr(new THREE.Vector3(KS.pos.x,gY(KS.pos.x,KS.pos.z)+1.1,KS.pos.z));ptr('pointerdown',x,y);await W8(60);ptr('pointerup',x,y);await W8(400);const ok=$('#insCard').classList.contains('show');inspectToggle(false);return ok;});
 await step('Thoughts stay silent',async()=>{const r=voiceSplit('He looks up at the sky. Hello there. *Why is it so quiet?*');return r.spoken==='Hello there.'&&r.thoughts.length===2;});
 await step('Work',async()=>{const rs=pathRoles();if(!rs.length)return 'skipped (no trade yet)';await jobReady();clearQ();const ok=pathWork(rs[0]);await W8(300);clearQ();return ok?'':false;});
 await step('Walk among them',async()=>{if(INC.on)return 'skipped (already among them)';await incStart('Tester',false);await W8(800);const ok=INC.on&&INC.o&&INC.o.alive;incEnd('leave');await W8(300);if(INC.o)return false;for(const o of OBJ.list)if(o.spec&&o.spec.incarnate&&o.alive)removeObj(o,false);return ok?'':false;});
 await step('A miracle',async()=>{miracle('calm');await W8(1500);});
 await step('Music',async()=>{if(!AU.ctx||AU.ctx.state!=='running')return 'sound is locked (tap the screen once, then retry)';if(!AU.music)return 'music is off in Settings';for(const m of ['day','night','danger','festival','space','grief']){SCORE.force={mood:m,until:RT+5};SCORE.mood=m;await W8(1100);}SCORE.force=null;});
 await step('Saving',async()=>{const t0=NOW();saveNow();await W8(300);if(sharedRef){for(let i=0;i<50&&SV.okT<t0-1500&&!SV.stop;i++)await W8(300);if(SV.okT>=t0-1500)return 'saved to your account';if(SV.okT&&NOW()-SV.okT<9e4)return 'last saved '+Math.round((NOW()-SV.okT)/1000)+' s ago';}let d=null;try{d=JSON.parse(localStorage.getItem(LS)||'null');}catch(e){}return d&&d.needs?'':false;});
 await step('Cloud save',async()=>{if(!sharedRef)return 'not available here (fine outside the Claude app)';const snapD=await withTO(sharedRef.get(),10000);return snapD&&snapD.exists?'':'no cloud copy yet';});
 await step('Job\'s mind (Claude)',async()=>{if(!AI.fn)return 'not connected (open in the Claude app)';const t0=performance.now();const r=await withTO(AI.fn('Reply with only the word OK.',aiNow({})),25000);const ms=Math.round(performance.now()-t0);if(!r||!r.text)throw new Error('empty reply');return 'replied in '+(ms/1000).toFixed(1)+' s';});
 await step('Voice',async()=>VOICE.tts?'Claude voice':JV&&JV.state==='ready'?'built-in voice ready':window.speechSynthesis?'device voice':'no voice available');
 try{if(KS.mode==='held'){carryEnd();releaseHoldNow();}if(KS.zeroG)sendDown();if(CAVE.on)leaveCave();if(DRM.on)leaveDream();}catch(e){}CARRY.reT=0;
 if(snap.free)setFreecam(true);setWeather(snap.weather);SELFTEST.on=false;window.__STRES=SELFTEST.res;
 const bad=SELFTEST.res.filter(r=>!r.ok).length,n=SELFTEST.res.length;$('#stCur').textContent=bad?bad+' of '+n+' had problems':'all '+n+' passed ✓';
 $('#stEnd').innerHTML='<button id="stCopy">📋 Copy results for Claude</button><button id="stClose">Close</button>';
 $('#stCopy').onclick=()=>{const txt='SELF-TEST: '+(n-bad)+'/'+n+' passed\n'+SELFTEST.res.map(r=>(r.ok?'✓ ':'✗ ')+r.name+(r.msg?' — '+r.msg:'')).join('\n')+'\n\n'+bugReport();try{navigator.clipboard.writeText(txt).then(()=>toast('📋 Copied. Paste it to Claude.'),()=>{copyBug();});}catch(e){copyBug();}};
 $('#stClose').onclick=()=>{const p=document.getElementById('stPanel');if(p)p.classList.remove('show');};}
document.addEventListener('click',e=>{if(e.target&&(e.target.id==='smSaves'||e.target.id==='setSaves')){e.preventDefault();openSlots();}});
document.addEventListener('click',e=>{if(e.target&&e.target.id==='stBtn'){e.preventDefault();closeSheets();setTimeout(selfTest,400);}});

/* =====================================================================
   HEART: reasons to care about him, and a mystery to pull you back
   letters · nightmares · the tally on the oak · greetings · the sky before you · a first meeting
   ===================================================================== */
const HEART={letterBusy:false,nmNext:0,nm:null,tallyMesh:null,mystNext:0,mystMarker:null,introOn:false};
/* ---------- letters he leaves you ---------- */
function letters(){return mem.letters=mem.letters||[];}
function letterCanned(h){const g=godInit().trust,nm=heirName();const all=(recapNow()&&recapNow().items||[]);const strange=all.some(x=>x.i==='✦');const items=all.filter(x=>!['📖','✦','🪵'].includes(x.i)&&!/^The camp|found something|^Job's faith|^He carved/i.test(x.t)).slice(0,2).map(x=>x.t.replace(/^Job's /,'My ').replace(/^Job /,'I ').replace(/\bJob's\b/g,'my').replace(/\bJob\b/g,'me'));
 const open=g>=68?'Hey, you.':g>=45?'To whoever you are up there,':g>=25?'Sky,':'If you\'re even reading this,';
 const gone=h<10?'You were gone most of the day.':h<36?'You were gone a whole day.':'You were gone '+Math.round(h/24)+' days. I counted.';
 const did=(items.length?' '+items.join(' '):' Not much happened. I kept the fire going and talked to the oak, which is a bad sign.')+(strange?' And I found something out there I can\'t explain. I\'ll show you.':'');
 const feel=fearNow()>35?'I\'m scared of you. I don\'t know if you\'ll even read this. Please don\'t hurt anyone else.':g>=68?'I caught myself looking up a lot. Waiting for the voice. Don\'t tell anyone.':g>=45?'It\'s strange how quiet it gets when you\'re not here. I don\'t know if I like that or not.':g>=25?'I still don\'t know what you want from me. Maybe you don\'t either.':'I keep wondering if you\'re watching even when you\'re gone. I hope not.';
 const ask=pick(['What is it like, where you are?','Do you sleep?','Are you the only one up there?','What do you want me to call you?','Do you ever get lonely too?','Why me?']);
 return open+'\n\n'+gone+did+'\n\n'+feel+' '+ask+'\n\n— '+nm;}
async function letterWrite(){const h=+mem.awayHours||0;if(h<3||S.dead||HEART.letterBusy)return;if(letters().some(l=>NOW()-l.t<60*6e4))return;HEART.letterBusy=true;let text=null;
 if(AI.fn){try{const r=recapNow();const prompt=buildPrompt('none',{})+`

TASK: While the god was away (${Math.round(h)} hours), Job wrote a short handwritten letter to the god, the voice in the sky. He left it on the shrine for when they come back.
What happened while they were gone: ${(r&&r.summary)||''} ${(r&&r.items||[]).map(x=>x.t).join(' ')}
Write the letter in Job's own voice: 60-140 words, plain and real, like a guy writing by firelight. Specific details from his actual life, how he really feels about the god right now (honest, can be warm, hurt, funny, wary), one real question for the god. No stage directions. Start with how he'd address the god, end with "— ${heirName()}".
Return ONLY JSON: {"letter":"the full letter text"}`;
  const res=await withTO(AI.fn(prompt,{}),40000);const j=parseJSON(res&&res.text);if(j&&typeof j.letter==='string'&&j.letter.length>40)text=j.letter;}catch(e){}}
 if(!text)text=letterCanned(h);text=String(text).replace(/\*[^*]*\*/g,'').trim().slice(0,1400);
 letters().push({t:NOW(),text,h:+h.toFixed(1),read:false});if(letters().length>40)mem.letters=letters().slice(-40);HEART.letterBusy=false;saveSoon();
 try{if(startOpen)renderStart(awaySummary);else toast('📜 Job left you a letter. It\'s in the journal.');}catch(e){}}
function letterNow(){const L=letters();const l=L[L.length-1];return l&&!l.read&&NOW()-l.t<18*36e5?l:null;}
function letterCardHTML(){const l=letterNow();if(!l)return '';const first=esc(l.text.split('\n').find(x=>x.trim())||'').slice(0,80);
 return `<button class="ltCard" id="ltOpen"><span class="ltSeal">📜</span><span><b>He left you a letter</b><i>${first}…</i></span></button>`;}
function openLetter(l){l=l||letterNow()||letters()[letters().length-1];if(!l)return;l.read=true;saveSoon();let el=document.getElementById('ltView');if(!el){el=document.createElement('div');el.id='ltView';document.body.appendChild(el);}
 const d=new Date(l.t);el.innerHTML=`<div class="ltPaper"><div class="ltDate">${d.toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'})}</div><div class="ltText">${esc(l.text).replace(/\n/g,'<br>')}</div><button class="ltClose">Fold it up</button></div>`;
 el.classList.add('show');el.querySelector('.ltClose').onclick=()=>{el.classList.remove('show');try{if(startOpen)renderStart(awaySummary);}catch(e){}};try{sfx('ui');}catch(e){}}
function lettersJournalHTML(){const L=letters().slice().reverse();if(!L.length)return '<div class="empty">No letters yet. Stay away a while and he may write to you.</div>';
 return L.map((l,i)=>`<div class="ent ltEnt" data-lt="${L.length-1-i}"><div class="who">📜 ${new Date(l.t).toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'})}${l.read?'':' · <b>new</b>'}</div><div class="txt ltPrev">${esc(l.text).replace(/\n/g,'<br>')}</div></div>`).join('');}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#ltOpen');if(b){e.preventDefault();openLetter();return;}const x=e.target.closest&&e.target.closest('[data-lt]');if(x){const l=letters()[+x.dataset.lt];if(l)openLetter(l);}});
/* ---------- nightmares ---------- */
const NIGHTMARES=['The gate… someone was holding the gate… and I just ran.','There was fire on the water. And a woman singing so I wouldn\'t hear.','Someone kept whispering "don\'t look up." Over and over.','I was small. Hiding in the grass. Something huge was looking for me.','A voice in the sky said my name, and then it stopped. Forever.'];
function nightmareTick(){if(!running||S.dead||!here()||!KS.sleeping||KS.mode!=='normal'||DRM.on||CAVE.on||HEART.nm||startOpen)return;if(routine().ph!=='night')return;
 if(!HEART.nmNext){HEART.nmNext=RT+Rn(90,200);return;}if(RT<HEART.nmNext)return;HEART.nmNext=RT+Rn(500,900);if(Math.random()>.45)return;
 const line=pick(NIGHTMARES);HEART.nm={t:RT,line};KS.sleeping=false;clearQ();Q(A.base('sit'),A.wait(.4),A.fn(()=>{say(pick(['—!','Hah— hah—','No— no!']));setEmotion('scared',2,40);}),A.wait(2.2),A.fn(()=>{say(pick(['…Is anyone there?','…Hello? Are you up there?','…Just a dream. Just a dream.']));}));
 setTimeout(()=>{if(!HEART.nm)return;choiceSheet('🌙 Job woke from a nightmare','<i>"'+esc(line)+'"</i>',[['stay','🕯️','Stay with him','Speak softly until he sleeps again'],['tell','💬','Say something','Your own words'],['quiet','🌑','Let him be','He\'ll settle on his own… probably']],k=>nightmareAnswer(k),'nmSheet');},4200);}
function nightmareAnswer(k){const nm=HEART.nm;HEART.nm=null;if(!nm)return;const g=godInit();
 if(k==='stay'){godShift(3,0);addFriend&&addFriend(3);setEmotion('content',1,300);say(pick(['…You\'re there. Okay. Okay.','…Thanks. Stay a minute?','I didn\'t think you\'d… thank you.']));addDiary('I had the dream again tonight. The sky stayed with me until I fell asleep. I didn\'t say it, but it helped.');addEvent('He woke from a nightmare in the night, and the god stayed with him until he slept.');Q(A.wait(4),A.base('lie'),A.fn(()=>{KS.sleeping=true;}));try{scoreSting('prayer');}catch(e){}}
 else if(k==='tell'){const m=$('#msg');if(m){m.placeholder='Say something to him…';m.focus();}setTimeout(()=>{if(KS.mode==='normal'&&!KS.sleeping&&!KS.cur)Q(A.wait(25),A.base('lie'),A.fn(()=>{KS.sleeping=true;}));},1000);}
 else{godShift(-.5,0);say(pick(['…Right. Just me.','…Okay.','Go back to sleep, Job.']));addEvent('He woke from a nightmare and sat alone in the dark for a while.');Q(A.wait(14),A.base('lie'),A.fn(()=>{KS.sleeping=true;}));}}
/* ---------- the tally on the oak: one mark for every day you came ---------- */
function tallyDays(){mem.tally=mem.tally||[];return mem.tally;}
function tallyDraw(){const n=tallyDays().length;if(!n)return;let m=HEART.tallyMesh;if(!m){const c=document.createElement('canvas');c.width=256;c.height=256;const tex=new THREE.CanvasTexture(c);m=new THREE.Mesh(new THREE.PlaneGeometry(.62,.62),new THREE.MeshStandardMaterial({map:tex,transparent:true,roughness:1,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}));m.userData.c=c;m.userData.tex=tex;scene.add(m);HEART.tallyMesh=m;
  const toCamp=Math.atan2(CAMP.pos.x-OAK.x,CAMP.pos.z-OAK.z);const r=.62;m.position.set(OAK.x+Math.sin(toCamp)*r,gY(OAK.x,OAK.z)+1.15,OAK.z+Math.cos(toCamp)*r);m.rotation.y=toCamp;}
 const c=m.userData.c,x=c.getContext('2d');x.clearRect(0,0,256,256);x.strokeStyle='rgba(58,38,22,.92)';x.lineCap='round';x.lineWidth=7;
 const show=Math.min(n,60);for(let i=0;i<show;i++){const grp=Math.floor(i/5),k=i%5,gx=14+(grp%5)*48,gy=18+Math.floor(grp/5)*84;x.beginPath();if(k<4){x.moveTo(gx+k*9,gy);x.lineTo(gx+k*9+2,gy+58);}else{x.moveTo(gx-6,gy+44);x.lineTo(gx+36,gy+12);}x.stroke();}
 m.userData.tex.needsUpdate=true;}
function tallyTick(){if(!running||S.dead||!here()||KS.mode!=='normal'||KS.sleeping||KS.cur||KS.queue.length||DRM.on||CAVE.on)return;const key=new Date(NOW()).toDateString();const T0=tallyDays();if(T0.includes(key))return;if(RT<(HEART.tallyAfter||0))return;
 if(!HEART.tallyAfter){HEART.tallyAfter=RT+Rn(25,60);return;}T0.push(key);const n=T0.length;const toCamp=Math.atan2(CAMP.pos.x-OAK.x,CAMP.pos.z-OAK.z);const sx=OAK.x+Math.sin(toCamp)*1.25,sz=OAK.z+Math.cos(toCamp)*1.25;
 Q(...toStand(),A.walk(sx,sz,.2),A.fn(()=>{KS.yawT=Math.atan2(OAK.x-KS.pos.x,OAK.z-KS.pos.z);}),A.g('point',1.6),A.fn(()=>{try{sfx('chop',.25);}catch(e){}tallyDraw();if(n===1)say('There. One mark for every day you show up.');else if(n%7===0)say(pick([n+' days. A whole week of you, '+n/7+' times over.','That\'s '+n+'. Huh.']));else if(Math.random()<.35)say(pick(['Day '+n+'.',n+'.','Another one.']));addEvent(n===1?'He started carving a mark into the old oak for every day the god visits.':'He carved mark number '+n+' into the old oak.');saveSoon();}));KS.nextAuto=T+20;}
/* ---------- he greets the sky when you come back ---------- */
function greetSky(){if(S.dead||(mem.visits||1)<2||KS.sleeping)return;try{if(fearNow()>35){setTimeout(()=>{if(KS.mode==='normal'&&!KS.cur&&Math.random()<.6)say(pick(['…You\'re back.','…Oh. It\'s you.']));},3500);return;}}catch(e){}const g=godInit().trust;if(g<35)return;setTimeout(()=>{if(KS.mode!=='normal'||KS.cur||KS.sleeping)return;Q(A.fn(faceCamera),A.g('wave'));if(Math.random()<.5&&!AI.fn)say(pick(g>=68?['There you are.','Hey! You\'re back.']:['Oh. Hi.','You\'re back.']));},3500);}
/* ---------- the sky before you: a slow mystery ---------- */
const MYST=[
 {k:'offerings',day:0,where:'shrine',title:'Old offerings',text:'Half-sunk in the grass behind the shrine: a ring of worn stones, and between them rotted ribbons, a cracked bowl, a child\'s carved bird. Older than the camp. Older than Job.',job:['Someone prayed here. Long before me.','These are old. Really old. Who were they praying to?'],fact:'Behind the shrine he found a ring of very old offerings: people prayed to the sky here long before he came.'},
 {k:'eye',day:1,where:'oak',title:'Under the bark',text:'Where the bark has split on the old oak, something was carved deep, long ago: an eye, with lines falling from it like rain. Beneath it, three words. IT LIFTS YOU.',job:['"It lifts you." …That\'s you. Isn\'t it.','Someone carved this about you. Or about something like you.'],fact:'Carved deep in the old oak, long ago: an eye in the sky and the words IT LIFTS YOU.'},
 {k:'song',day:2,where:'night',title:'A song he never learned',text:'In his sleep he hummed a tune. In the morning a villager went pale: it is an old Hollowmere lullaby, sung to children so they would stay hidden in the grass "until the sky looks away."',job:['How do I know that song? I\'ve never heard it.','"Until the sky looks away." …Looks away from what?'],fact:'He knows an old Hollowmere lullaby he never learned: a song for children to stay hidden "until the sky looks away."'},
 {k:'letsgo',day:3,where:'cave',title:'The second carving',text:'At the mouth of the cave under the mountain, someone carved the same eye. Under it, the rest of the sentence. IT LIFTS YOU. IT LETS GO.',job:['"It lets go." …Are you going to let go?','I don\'t like how that ends.'],fact:'At the cave mouth, the same carved eye, finishing the sentence: IT LIFTS YOU. IT LETS GO.'},
 {k:'keeper',day:5,where:'lake',title:'The keeper\'s page',text:'Wedged in a stone by the lake, a scrap of oiled parchment. "Forty winters the voice spoke to us, and we were never alone. Then one spring it fell silent. Then the fire came. If it ever speaks again — ask it why."',job:['There was another one. Before you. A voice. And it left them.','"Ask it why." …Should I ask you?'],fact:'A keeper\'s page by the lake: a voice in the sky spoke to Hollowmere for forty winters, then fell silent, and then the fire came.'},
 {k:'question',day:7,where:'here',title:'The question',text:'',job:[],fact:''}];
function myst(){mem.myst=mem.myst||{found:[],last:0,answer:null};return mem.myst;}
function mystNextItem(){const M=myst();const days=(NOW()-(mem.born||NOW()))/864e5;for(const it of MYST){if(M.found.includes(it.k))continue;return days>=it.day?it:null;}return null;}
function mystSpot(it){const t=n=>new THREE.Vector3(n.x,0,n.z);
 if(it.where==='shrine'&&SHRINE.pos)return new THREE.Vector3(SHRINE.pos.x+1.6,0,SHRINE.pos.z-1.4);
 if(it.where==='oak'){const a=Math.atan2(CAMP.pos.x-OAK.x,CAMP.pos.z-OAK.z)+1.6;return new THREE.Vector3(OAK.x+Math.sin(a)*1.2,0,OAK.z+Math.cos(a)*1.2);}
 if(it.where==='cave'&&CAVE.ent)return t(CAVE.ent.position);
 if(it.where==='lake'&&LAKEC){const a=Math.atan2(-LAKEC.x,-LAKEC.z);return new THREE.Vector3(LAKEC.x+Math.sin(a)*(LAKEC.r+1.5),0,LAKEC.z+Math.cos(a)*(LAKEC.r+1.5));}
 return null;}
function mystTick(){if(!running||S.dead||!here()||DRM.on||CAVE.on||HEART.mystMarker||HEART.nm||startOpen||(SPACE.alt||0)>6)return;const M=myst();if(NOW()-(M.last||0)<35*6e4&&M.found.length)return;if(RT<(HEART.mystNext||0))return;if(!HEART.mystNext){HEART.mystNext=RT+Rn(60,140);return;}
 const it=mystNextItem();if(!it)return;HEART.mystNext=RT+120;
 if(it.where==='night'){if(routine().ph!=='night'||!KS.sleeping)return;mystReveal(it);return;}
 if(it.where==='here'){if(KS.mode!=='normal'||KS.sleeping||KS.cur)return;mystQuestion();return;}
 const p=mystSpot(it);if(!p)return;mystMarker(it,p);}
function mystMarker(it,p){const g=new THREE.Group();g.position.set(p.x,gY(p.x,p.z),p.z);const glow=new THREE.Mesh(new THREE.SphereGeometry(.12,10,8),new THREE.MeshBasicMaterial({color:0xffe3a0,toneMapped:false}));glow.position.y=.4;g.add(glow);
 const ring=new THREE.Mesh(new THREE.RingGeometry(.35,.45,32),new THREE.MeshBasicMaterial({color:0xffd27a,transparent:true,opacity:.5,toneMapped:false,side:THREE.DoubleSide,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.y=.04;g.add(ring);scene.add(g);
 HEART.mystMarker={it,g,glow,ring,p,t:RT,noticed:false};}
function mystMarkerTick(dt){const mk=HEART.mystMarker;if(!mk)return;mk.glow.position.y=.4+Math.sin(RT*2.4)*.08;mk.ring.scale.setScalar(1+Math.sin(RT*3)*.12);if(Math.random()<.2)emit('spark',mk.g.position.clone().add(new THREE.Vector3(Rn(-.2,.2),.4,Rn(-.2,.2))),new THREE.Vector3(Rn(-.2,.2),Rn(.4,.9),Rn(-.2,.2)),1,.05,'#ffe3a0',0,.97);
 const d=Math.hypot(KS.pos.x-mk.p.x,KS.pos.z-mk.p.z);
 if(!mk.noticed&&KS.mode==='normal'&&!KS.sleeping&&!KS.cur&&!KS.queue.length&&RT-mk.t>6){mk.noticed=true;say(pick(['Huh. What\'s that?','Something\'s glinting over there.','…What is that?']));Q(...toStand(),A.walk(mk.p.x+.8,mk.p.z+.6,.3),A.fn(()=>{KS.yawT=Math.atan2(mk.p.x-KS.pos.x,mk.p.z-KS.pos.z);}),A.base('stand'),A.g('ponder',2.5),A.fn(()=>mystReveal(mk.it)));}
 else if(mk.noticed&&d<2.2&&KS.mode==='normal'&&!KS.queue.length&&!KS.cur&&RT-mk.t>40)mystReveal(mk.it);}
function mystReveal(it){const M=myst();if(M.found.includes(it.k))return;M.found.push(it.k);M.last=NOW();saveSoon();const mk=HEART.mystMarker;if(mk&&mk.it===it){scene.remove(mk.g);HEART.mystMarker=null;}
 addEvent('He discovered something: '+it.fact);try{addMajor(it.title+': '+it.fact);}catch(e){}addNews('✦','Job found something: '+it.title.toLowerCase()+'.');try{scoreSting('prayer');}catch(e){}
 choiceSheet('✦ '+esc(it.title),'<div style="font-style:italic;line-height:1.5">'+esc(it.text)+'</div><div class="dim" style="margin-top:8px;font-size:12px">'+(MYST.length-1-M.found.length>0?(MYST.length-1-M.found.length)+' more to find. They surface over the coming days.':'Something is coming. He has a question for you.')+'</div>',[['ok','👁','Keep it in the journal']],()=>{},'mystSheet');
 setTimeout(()=>{if(KS.mode==='normal'&&!KS.sleeping){if(!reactAI||!AI.fn||!reactAI('He just discovered something: '+it.fact+' This is unsettling and important to him; react honestly, in one or two lines, maybe to the sky.',1.5))say(pick(it.job));}},2200);}
function mystQuestion(){const M=myst();M.found.push('question');saveSoon();clearQ();Q(A.fn(faceCamera),A.base('stand'),A.fn(()=>say('I need to ask you something. And I need you to be honest.')),A.wait(3.2),A.fn(()=>say('There was a voice before you. Forty winters. Then it left, and Hollowmere burned.')),A.wait(4),A.fn(()=>{say('…Was that you?');
 choiceSheet('He\'s looking straight up at you','"Was that you? Are you the voice that left?"',[['new','🌅','No. I\'m someone new.','The old voice is gone. You are not it.'],['me','🕯️','Yes. I came back.','Whatever happened then, you are here now.'],['silent','🌑','Say nothing','Let him wonder.']],k=>mystAnswer(k),'mystSheet');}));}
function mystAnswer(k){const M=myst();M.answer=k;M.last=NOW();const g=godInit();
 if(k==='new'){godShift(4,0);g.view='The god says it is not the voice that abandoned Hollowmere. He wants to believe that.';say(pick(['…Okay. Okay. Someone new.','Then don\'t do what it did. Don\'t go quiet on us.']));addMajor('Job asked the god if it was the voice that left Hollowmere. The god said it was someone new.');}
 else if(k==='me'){godShift(-2,6);g.view='The god admitted it is the same voice that once fell silent over Hollowmere, before the fire. It came back.';setEmotion('surprised',2,300);say(pick(['…Why did you leave?','You let them burn. …And now you\'re here. Why?']));addMajor('Job asked the god if it was the voice that left Hollowmere. The god said yes.');}
 else{godShift(-1,2);g.view='He asked the god if it was the voice that abandoned Hollowmere. The god did not answer. He does not know what that means.';say(pick(['…That\'s an answer too, I guess.','Fine. Keep your secrets.']));addMajor('Job asked the god if it was the voice that left Hollowmere. The god said nothing.');}
 addEvent('He asked the god whether it was the old voice that left Hollowmere. '+(k==='new'?'The god said it is someone new.':k==='me'?'The god said yes.':'The god stayed silent.'));saveSoon();}
function mystPrompt(){const M=myst();const F=MYST.filter(it=>M.found.includes(it.k)&&it.fact).map(it=>it.fact);if(!F.length)return '';
 return ' What he has uncovered about the sky before this god: '+F.join(' ')+(M.answer?(' He asked the god if it was that old voice; '+(M.answer==='new'?'it said it is someone new.':M.answer==='me'?'it said yes, it came back.':'it did not answer.')):'');}
function mystJournalHTML(){const M=myst();const days=(NOW()-(mem.born||NOW()))/864e5;let h='<div class="smSec">The sky before you</div>';
 for(const it of MYST){if(it.k==='question'){if(M.found.includes('question'))h+=`<div class="mindS"><b>✦ The question</b><div class="smTxt">He asked if you were the voice that left Hollowmere. You ${M.answer==='new'?'told him you are someone new.':M.answer==='me'?'told him yes.':'said nothing.'}</div></div>`;else h+='<div class="mindS dim">✦ ??? <span style="font-size:12px">· something he will ask you</span></div>';continue;}
  if(M.found.includes(it.k))h+=`<div class="mindS"><b>✦ ${esc(it.title)}</b><div class="smTxt">${esc(it.text)}</div></div>`;else{const wait=Math.max(0,Math.ceil(it.day-days));h+=`<div class="mindS dim">✦ ??? <span style="font-size:12px">· ${wait?'surfaces in about '+wait+' day'+(wait>1?'s':''):'waiting to be found'}</span></div>`;}}
 return h;}
/* ---------- a first meeting (for someone new) ---------- */
function firstMeeting(){if(mem.introDone||(mem.visits||1)>1||WATCH.on||S.dead)return false;mem.introDone=1;HEART.introOn=true;saveSoon();
 const el=document.createElement('div');el.id='introFx';el.innerHTML='<div class="inL"></div><button class="inSkip">Skip</button>';document.body.appendChild(el);
 const lines=['He doesn\'t know you exist yet.','He has a past he doesn\'t remember, and a life that is his own.','Everything you do, he will remember.','Say hello.'];let i=0;const L=el.querySelector('.inL');
 const end=()=>{if(!HEART.introOn)return;HEART.introOn=false;el.classList.add('out');setTimeout(()=>el.remove(),900);const m=$('#msg');if(m){m.placeholder='Say hello to him…';m.classList.add('pulse');setTimeout(()=>m.classList.remove('pulse'),9000);}setTimeout(()=>{if(!mem.guided)showGuide();},10000);};
 el.querySelector('.inSkip').onclick=e=>{e.stopPropagation();end();};
 const next=()=>{if(!HEART.introOn)return;if(i>=lines.length){setTimeout(end,1400);return;}L.classList.remove('show');setTimeout(()=>{L.textContent=lines[i++];L.classList.add('show');setTimeout(next,i===lines.length?1800:2900);},500);};setTimeout(next,600);return true;}
/* ---------- heartbeat ---------- */
function heartTick(){try{fearDecay(3);}catch(e){}try{nightmareTick();}catch(e){console.warn('nightmare',e);}try{tallyTick();}catch(e){console.warn('tally',e);}try{mystTick();}catch(e){console.warn('myst',e);}}

