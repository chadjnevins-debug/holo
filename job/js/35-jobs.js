/* ================= 35: fifteen more trades =================
   Engineers, software engineers, authors, directors and shop owners, and with them nurses, librarians, mail carriers, reporters, painters,
   photographers, vets, firefighters, tailors and scientists. Each has somewhere to be, something to carry and somebody at the other end of the work.
   The village takes them on as it grows, and nobody who feeds the village is taken off the fields for it.
   Saved: mem.jb (a few counters, the books written and the pictures painted). On a person: spec.wk (pages, programs or canvases on the way). ================= */
const JBX={t:0,t0:0,fT:0,ez:new Map(),fire:0,fought:new Set(),log:[]};
/* trade: [icon, name, what they do, what tapping them says, how many grown people the village needs first, one for every so many, at most] */
const JB={
 engineer:['📐','Engineer','checks the building work and keeps the machines running','looking over the plans',30,55,5],
 programmer:['💻','Software engineer','writes programs on a laptop','writing a program',46,60,5],
 author:['📝','Author','writes books about the village','writing',26,80,3],
 director:['🎬','Director','puts the plays and the films together','working on a scene',30,100,2],
 shopkeeper:['🛍️','Shop owner','keeps the shop','keeping the shop',14,0,1],
 nurse:['💉','Nurse','looks after the sick, day and night','on the ward',18,60,4],
 librarian:['📖','Librarian','keeps the library','seeing to the books',14,0,1],
 courier:['✉️','Mail carrier','carries letters from door to door','on the mail round',22,70,4],
 reporter:['📰','Reporter','finds out what happened and writes it down','after a story',34,90,2],
 painter:['🎨','Painter','paints the village as it is','painting',24,90,3],
 photographer:['📷','Photographer','takes pictures of people','taking pictures',38,110,2],
 vet:['🐾','Vet','looks after the animals','seeing to the animals',20,90,2],
 firefighter:['🚒','Firefighter','puts out fires, and waits for fires','on fire watch',20,50,5],
 tailor:['🧵','Tailor','makes and mends clothes','sewing',16,80,3],
 scientist:['🔬','Scientist','measures things and writes the numbers down','measuring something',42,90,3]};
for(const r in JB){const q=JB[r];ROLE_NAME[r]=[q[0],q[1]];NR_INFO[r]=[q[0],q[2]];ROLE_LABEL[r]=q[3];ROLE_ICON[r]=q[0];}
try{Object.assign(CLS_WAGE,{engineer:7.4,programmer:7.6,author:4.6,director:5.6,shopkeeper:6.4,nurse:5.2,librarian:4.8,courier:4.4,reporter:4.8,painter:4,photographer:4.6,vet:6,firefighter:5,tailor:4.8,scientist:6});
 Object.assign(CLS_JOB,{engineer:16,programmer:15,author:12,director:12,shopkeeper:13,nurse:10,librarian:10,courier:5,reporter:9,painter:7,photographer:7,vet:14,firefighter:10,tailor:7,scientist:15});}catch(e){}
try{BLD_FOUND.shop.push('shopkeeper');BLD_FOUND.hosp.push('nurse');BLD_FOUND.lib.push('librarian','author');BLD_FOUND.stage.push('director');SNS_DREAM.push('firefighter','vet','author','engineer','painter','nurse','photographer','scientist');
 VOX_ROLE.push([/engineer|programmer|scientist|reporter|author/,{l:1.04,eq:'clear'}],[/director|photographer|painter/,{n:.85,eq:'bright'}],[/firefighter|courier|vet/,{p:.97,eq:'chest'}]);}catch(e){}
function jbMem(){const m=mem.jb=mem.jb&&typeof mem.jb==='object'?mem.jb:{};if(!Array.isArray(m.books))m.books=[];if(!Array.isArray(m.art))m.art=[];return m;}
function jbCount(k,n){const m=jbMem();m[k]=(m[k]||0)+(n||1);return m[k];}
const jbNm=o=>(o&&o.spec&&o.spec.name)||'Someone';
const jbCap=s=>String(s).replace(/^./,c=>c.toUpperCase());
function jbSeason(){try{return String(SEAS.cur||seasonInfo().name||'winter');}catch(e){return 'winter';}}
/* not more than one such line from one person in most of a day: the chronicle is for what matters */
function jbOnce(o,k,hours){const s=o.spec,t=s.jbt||0;if(NOW()-t<(hours||20)*36e5)return false;s.jbt=NOW();return true;}

/* ---------- what they carry ---------- */
{const _mp=makeProp;makeProp=function(kind){if(!/^(laptop|camera|brush|letter)$/.test(kind))return _mp.apply(this,arguments);
  const g=new THREE.Group(),mt=(c,r,m)=>new THREE.MeshStandardMaterial({color:LC(c),roughness:r==null?.7:r,metalness:m||0}),M=(geo,m,x,y,z)=>{const q=new THREE.Mesh(geo,m);q.position.set(x,y,z);q.castShadow=true;g.add(q);return q;};
  if(kind==='laptop'){const sh=mt('#8d939b',.45,.45);M(new THREE.BoxGeometry(.3,.016,.2),sh,0,.02,.13);M(new THREE.BoxGeometry(.24,.004,.1),mt('#4a4f57',.6),0,.03,.12);
   const lid=new THREE.Group();lid.position.set(0,.028,.232);lid.rotation.x=.3;g.add(lid);const a=new THREE.Mesh(new THREE.BoxGeometry(.3,.19,.012),sh);a.position.set(0,.095,0);a.castShadow=true;lid.add(a);
   const sc=new THREE.Mesh(new THREE.PlaneGeometry(.26,.15),new THREE.MeshBasicMaterial({color:'#9cc7e6'}));sc.position.set(0,.095,-.0075);sc.rotation.y=Math.PI;lid.add(sc);}
  else if(kind==='camera'){const dk=mt('#2b2c31',.5,.3);M(new THREE.BoxGeometry(.15,.1,.07),dk,0,.06,.03);const ln=M(new THREE.CylinderGeometry(.036,.04,.06,12),mt('#c9a04a',.35,.7),0,.06,.09);ln.rotation.x=Math.PI/2;M(new THREE.BoxGeometry(.05,.03,.05),dk,-.03,.125,.03);}
  else if(kind==='brush'){M(new THREE.CylinderGeometry(.008,.011,.3,6),mt('#7a5634',.8),0,.03,.13).rotation.x=Math.PI/2;M(new THREE.CylinderGeometry(.014,.008,.05,6),mt('#c8442f',.6),0,.03,.3).rotation.x=Math.PI/2;}
  else{M(new THREE.BoxGeometry(.17,.006,.11),mt('#f1ead8',.9),0,.02,.06);M(new THREE.BoxGeometry(.03,.008,.03),mt('#a8322a',.6),0,.024,.06);}
  return g;};}
/* both hands up to the eye, for the camera */
LP.snap=function(o,B,ax,v,el,w){lpArm(B,ax,'r',lpV(v,.55,-.45,.4),lpV(v,.4,.86,-.3),w);lpArm(B,ax,'l',lpV(v,.55,-.45,-.4),lpV(v,.4,.86,.3),w);};
/* a pose for a few seconds in the middle of a shift */
function jbPose(o,l,k,sec){o.lifeAnim='idle';lpSet(o,k);l.pE=T+(sec||2);}
function jbPoseEnd(o,l){if(l.pE&&T>l.pE){l.pE=0;o.lpose=null;}}
/* a place of one's own inside a building: [x, z, facing x, facing z] in the building's own measure */
function jbPlaceAt(o,l,kind,L,lab){const B=bldOne(kind);if(!B)return false;const a=Math.floor(Math.random()*L.length);for(let j=0;j<L.length;j++){const s=L[(a+j)%L.length],w=bldWorld(B,s[0],s[1]);if(plcNear(w.x,w.z,.55,o))continue;const f=bldWorld(B,s[2],s[3]);l.place={x:w.x,z:w.z,face:{x:f.x,z:f.z}};l.bw=B.id;vSetGo(o,w.x,w.z,lab);return true;}return false;}
/* an easel that stands where the painter stands, for as long as the painting lasts */
function jbEaselOn(o,x,z,yaw,col){jbEaselOff(o);const g=new THREE.Group(),wood=new THREE.MeshStandardMaterial({color:LC('#7a5634'),roughness:.85}),B=(w,h,d,m,px,py,pz,rx,rz)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);q.position.set(px,py,pz);if(rx)q.rotation.x=rx;if(rz)q.rotation.z=rz;q.castShadow=true;g.add(q);return q;};
 B(.035,1.5,.035,wood,-.24,.74,0,0,.13);B(.035,1.5,.035,wood,.24,.74,0,0,-.13);B(.035,1.45,.035,wood,0,.7,-.3,.36,0);B(.56,.03,.06,wood,0,.74,.03);
 B(.6,.46,.02,new THREE.MeshStandardMaterial({color:LC('#efe7d2'),roughness:.9}),0,1.0,.035);B(.5,.36,.006,new THREE.MeshStandardMaterial({color:LC(col||'#7fa8c9'),roughness:.9}),0,1.0,.05);
 g.position.set(x,gY(x,z),z);g.rotation.y=yaw;scene.add(g);JBX.ez.set(o,g);return g;}
function jbEaselOff(o){const g=JBX.ez.get(o);if(!g)return;JBX.ez.delete(o);try{scene.remove(g);g.traverse(q=>{if(q.geometry)q.geometry.dispose();if(q.material)q.material.dispose();});}catch(e){}}

/* ---------- a round: several stops in one shift, like the guard's patrol, with something to do at each ---------- */
function jbRoundGo(o,l,S,lab){l.rs=S;l.ri=0;l.rT=0;l.ns='round';const s=S[0];vSetGo(o,s.x,s.z,s.go||lab);}
function jbStopAt(o,l){const s=l.rs[l.ri],p=o.g.position;o.target=null;if(Math.hypot(s.x-p.x,s.z-p.z)>3.4){l.miss=1;l.rT=T+.4;return;}l.miss=0;if(s.fx!=null)evFace(o,s.fx,s.fz);o.lpose=null;if(s.prop)vlProp(o,s.prop);
 if(s.pose){o.lifeAnim='idle';lpSet(o,s.pose);}else vAnim(o,s.anim||'interact','interact');if(s.lab)l.label=s.lab;poseSuit(o);l.rT=T+Rn(...(s.dur||[5,8]));try{s.at&&s.at(o,l,s);}catch(e){softErr('job stop',e);}}
function jbRoundArrive(o,l){l.until=T+Math.min(170,l.rs.length*36+24);jbStopAt(o,l);}
function jbRoundTick(o,l){if(l.ns!=='round'||!l.rs)return false;if(o.target||o.moving)return true;if(l.rT>1e8){jbStopAt(o,l);return true;}if(T<l.rT)return true;
 const s=l.rs[l.ri];if(!l.miss)try{s.done&&s.done(o,l,s);}catch(e){softErr('job stop',e);}l.ri++;o.lpose=null;if(s.prop&&l.jp)vlProp(o,l.jp);if(l.ri>=l.rs.length){l.rs=null;l.until=Math.min(l.until,T+.4);return true;}
 const n=l.rs[l.ri];npcGo(o,n.x,n.z);if(n.go)l.label=n.go;l.rT=1e9;return true;}
/* the way in to wherever somebody lives: the door of the house, or the front of the tent */
function jbDoorOf(q){const h=q.spec.home;let B=null;try{B=bldAt(h.x,h.z,.4);}catch(e){}if(B){const d=bldDoor(B,1.15);return {x:d.x,z:d.z,fx:B.x,fz:B.z};}const d=npcDoor(q);return {x:d.x,z:d.z,fx:h.x,fz:h.z};}
function jbUp(q,o,r){const a=q.g.position,b=o.g.position;return !!(q.alive&&q.life&&q.life.act!=='sleep'&&!q.held&&!q.air&&!q.carried&&Math.hypot(a.x-b.x,a.z-b.z)<(r||4));}
/* somebody turns to whoever has come up to them, if they have a moment */
function jbTurn(q,o,sec){if(!q.life||q.life.stage!=='do'||q.seated||q.__ev||q.moving||q.talking)return false;q._yawT=Math.atan2(o.g.position.x-q.g.position.x,o.g.position.z-q.g.position.z);q.life.until=Math.max(q.life.until||0,T+(sec||4));return true;}
function jbIn(kind,why){const B=bldOne(kind);return B?people().filter(q=>q.life&&q.life.act==='bgo'&&q.life.b===B.id&&q.life.stage==='do'&&(!why||q.life.why===why)):[];}

/* ---------- seats: a table at the library or the tavern for the ones who work sitting down ---------- */
try{Object.assign(BGO,{code:{k:'lib',sp:'sit',go:'taking the laptop to the library',lab:'writing a program at the library',anim:'sit',seat:.34,dur:[44,70]},codet:{k:'tavern',sp:'sit',go:'taking the laptop to the tavern',lab:'writing a program in a corner of the tavern',anim:'sit',seat:.34,dur:[40,64]},
  write:{k:'lib',sp:'sit',go:'going to the library to write',lab:'writing at the library',anim:'sit',seat:.34,dur:[44,70]},writet:{k:'tavern',sp:'sit',go:'going to the tavern to write',lab:'writing at a table in the tavern',anim:'sit',seat:.34,dur:[40,64]},
  exper:{k:'college',sp:'lab',go:'going to the laboratory',lab:'running an experiment',anim:'interact',dur:[30,48]}});
 Object.assign(PLC_BWHY,{code:'the program will not write itself',codet:'thinks better with some noise about',write:'the book will not write itself',writet:'listens to how people really talk',exper:'wants to know why'});}catch(e){}
const JB_SEAT={programmer:[.75,'code','codet'],author:[.6,'write','writet'],scientist:[.7,'exper']};
/* a seat is taken only when it leaves one for somebody who came to read or to drink */
function jbSeat(o){const S=JB_SEAT[o.spec.role];if(!S||Math.random()>S[0])return null;const p=o.g.position;for(let i=1;i<S.length;i++){const D=BGO[S[i]],B=bldOne(D.k);if(!B||Math.hypot(B.x-p.x,B.z-p.z)>(LBIG?420:80))continue;const L=B.K.spots&&B.K.spots[D.sp];if(!L)continue;let free=0;for(let j=0;j<L.length;j++)if(bldSpotFree(B,D.sp+j,o))free++;if(free>=2)return {a:'bgo',b:B.id,why:S[i]};}return null;}
{const _np=npcPlan;npcPlan=function(o){const forced=o&&o.forcePlan,a=_np.apply(this,arguments);try{if(a==='work'&&!forced&&o&&o.spec&&JB_SEAT[o.spec.role]){const bp=jbSeat(o);if(bp){o.__bp=bp;return 'bgo';}}}catch(e){softErr('job seat',e);}return a;};}
const JB_CODE=['writing a program that counts the grain','teaching the laptop to add up','hunting a mistake in the program','writing a program to keep the mail in order','making the laptop draw a map of the village','writing a program that knows whose turn it is at the oven'];
{const _ud=bldUseDo;bldUseDo=function(o,l,B){const r=_ud.apply(this,arguments);try{const w=l.why;
   if(w==='code'||w==='codet'){vlProp(o,'laptop');if(Math.random()<.6)l.label=pick(JB_CODE)+(w==='codet'?', at the tavern':', at the library');}
   else if(w==='write'||w==='writet'){vlProp(o,'scroll');if(Math.random()<.5)l.label=pick(['writing a chapter','crossing out yesterday\'s pages','looking for the right word'])+(w==='writet'?' at the tavern':' at the library');}
   else if(w==='exper')vlProp(o,'scroll');
   else if(w==='read'){const b=jbMem().books;if(b.length&&Math.random()<.4)l.label='reading "'+b[b.length-1-Math.floor(Math.random()*Math.min(4,b.length))][1]+'"';}}catch(e){softErr('job seat',e);}return r;};}
{const _dn=bldUseDone;bldUseDone=function(o,l,B){try{const w=l.why;if(w==='code'||w==='codet')jbCoded(o);else if(w==='write'||w==='writet')jbWrote(o);else if(w==='exper')jbFinding(o);}catch(e){softErr('job seat',e);}return _dn.apply(this,arguments);};}

/* ---------- engineer: the building sites, the machines, and the ground for the next road ---------- */
NR.engineer={go(o,l){l.ns='';vlProp(o,'scroll');const p=o.g.position;
  const S=bldActive().filter(B=>B.stage>=1&&Math.hypot(B.x-p.x,B.z-p.z)<95).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z)+Rn(-16,16));
  if(S.length&&Math.random()<.68){const B=S[0],d=bldDoor(B,2+Rn(0,.9)),k=plcSpot(o,d.x+Rn(-1.3,1.3),d.z+Rn(-.4,.4),.8,14);if(k){l.ns='site';l.bs=B.id;l.place={x:k[0],z:k[1],face:{x:B.x,z:B.z}};vSetGo(o,k[0],k[1],'going to look over the work on '+bldName(B));return;}}
  if(bldOne('factory')&&Math.random()<.6&&twPlace(o,l,'factory','going to see to the machines at the factory')){l.ns='fac';return;}
  const k=diskPointR(8,16),a=Math.random()*TAU,s1=plcSpot(o,k[0],k[1],.9,14),s2=plcSpot(o,k[0]+Math.sin(a)*5,k[1]+Math.cos(a)*5,.9,14);
  if(s1&&s2&&Math.hypot(s1[0]-s2[0],s1[1]-s2[1])>2.5){jbRoundGo(o,l,[{x:s1[0],z:s1[1],fx:s2[0],fz:s2[1],anim:'crouch',lab:'driving in a stake',dur:[5,8]},{x:s2[0],z:s2[1],fx:s1[0],fz:s1[1],pose:'point',go:'pacing out a line',lab:'sighting along the line',dur:[6,9]},
    {x:s1[0],z:s1[1],fx:s2[0],fz:s2[1],anim:'interact',go:'pacing it out again',lab:'writing the measurements down',dur:[5,8]}],'going to measure the ground for a road');return;}
  twIdle(o,l,'going home to the drawing board');},
 arrive(o,l){if(l.ns==='round')return jbRoundArrive(o,l);const B=l.ns==='site'?BLD.byId.get(l.bs):null;
  if(B&&B.stage<5){twStand(o,l,['interact','fold'],pick(['checking the '+BLD_ST[B.stage]+' of '+bldName(B)+' against the plans','measuring the '+BLD_ST[B.stage]+' of '+bldName(B),'counting the beams for '+bldName(B)]),14,22);l.pT=T+Rn(4,7);return;}
  if(l.ns==='fac'){twStand(o,l,['work','interact'],pick(['oiling the big wheel','tightening a belt at the factory','listening to a machine that sounds wrong']),22,34);return;}
  twStand(o,l,['interact','fold'],l.ns==='home'?'drawing plans at home':'looking over the plans',14,22);},
 tick(o,l){if(jbRoundTick(o,l))return;jbPoseEnd(o,l);if(l.ns==='site'&&T>(l.pT||1e9)){l.pT=T+Rn(7,11);jbPose(o,l,'point',2.2);}},
 done(o,l){o.lpose=null;const B=l.ns==='site'?BLD.byId.get(l.bs):null;if(B&&B.stage<5)try{bldAdvance(B,.03);}catch(e){}jbCount('eng');}};

/* ---------- software engineer: a laptop, and anywhere quiet enough ---------- */
NR.programmer={go(o,l){l.ns='';const q=Math.random()<.4?plcShore(o):null;if(q){l.ns='out';l.place={x:q[0],z:q[1],face:{x:q[2],z:q[3]}};vSetGo(o,q[0],q[1],'taking the laptop down to the water');}else twIdle(o,l,'going home to the laptop');vlProp(o,'laptop');},
 arrive(o,l){const f=l.place&&l.place.face;if(f)evFace(o,f.x,f.z);o.lifeAnim='idle';lpSet(o,'hold');l.label=pick(JB_CODE);l.until=T+Rn(26,40);l.cT=T+Rn(6,11);},
 tick(o,l){if(T<l.cT)return;l.cT=T+Rn(8,14);if(Math.random()<.3){o.lpose=null;vAnim(o,'fold','idle');l.label='staring at the screen';}else{o.lifeAnim='idle';lpSet(o,'hold');l.label=pick(JB_CODE);}},
 done(o,l){o.lpose=null;jbCoded(o);}};
function jbCoded(o){const s=o.spec;s.wk=(s.wk||0)+1;jbCount('code');if(s.wk<16)return;if(!jbOnce(o,'code'))return;s.wk=0;const n=people().length,nm=jbNm(o),k=jbCount('apps');
 drama(nm+' '+pick(['wrote a program that counts the village. It says '+n+'. '+murFirst(nm)+' counted by hand to be sure.','finished a program that remembers who owes whom a loaf.','taught a laptop to sort the mail. It sorts it by smell, nobody knows why.','wrote a program that draws the village from above. Everybody looked for their own roof.','got the laptop to answer "yes" or "no". It mostly says no.']),k<=1,'💻');saveSoon();}

/* ---------- author: the library, a table at the tavern, or the bank of the pond ---------- */
NR.author={go(o,l){l.ns='';vlProp(o,'scroll');const q=Math.random()<.5?plcShore(o):null;if(q){l.ns='out';l.place={x:q[0],z:q[1],face:{x:q[2],z:q[3]}};vSetGo(o,q[0],q[1],'going to write by the water');}else twIdle(o,l,'going home to write');},
 arrive(o,l){twStand(o,l,['interact','fold'],pick(['writing in a notebook','reading yesterday\'s pages and crossing them out','looking for the right word','writing down something somebody said']),26,40);},
 done(o,l){jbWrote(o);}};
function jbTitle(o){let G=[];try{G=graves().filter(g=>g.name).slice(-14);}catch(e){}const g=G.length?murFirst(pick(G).name):null,hn=heirName(),se=jbSeason(),n=people().length;let b=null;try{const B=bldDone().filter(x=>x.k!=='home');if(B.length)b=jbCap(pick(B).K.n.toLowerCase());}catch(e){}
 const L=['The Hand in the Sky and What It Wanted','A Short History of the Pond',n+' Neighbours','The '+jbCap(se)+' Nobody Mentions','What the Fire Heard','How to Be Picked Up Gracefully',hn+', As I Knew Him','Turnips: A Life','Weather and Other Arguments','The Village from Above'];
 if(g)L.push('What '+g+' Told Me','The Chair Where '+g+' Sat','Letters '+g+' Never Answered');if(b)L.push('The '+b+' at Night','Who Really Built the '+b);const used=jbMem().books.map(x=>x[1]),F=L.filter(t=>!used.includes(t));return pick(F.length?F:L);}
function jbWrote(o){const s=o.spec;s.wk=(s.wk||0)+1;if(s.wk<40)return;if(!jbOnce(o,'book'))return;s.wk=0;const m=jbMem(),t=jbTitle(o),nm=jbNm(o);m.books.push([NOW(),t,nm]);if(m.books.length>30)m.books.splice(0,m.books.length-30);s.fame=Math.min(99,(s.fame||0)+3);
 drama(nm+' has finished a book: "'+t+'".'+(bldOne('lib')?' There is a copy at the library.':''),true,'📖');saveSoon();}

/* ---------- director: an empty stage, a megaphone, and whoever is rehearsing ---------- */
function jbCast(B){return B?people().filter(q=>/^(actor|musician)$/.test(q.spec.role||'')&&q.life&&q.life.act==='work'&&q.life.stage==='do'&&!q.held&&Math.hypot(q.g.position.x-B.x,q.g.position.z-B.z)<5):[];}
NR.director={go(o,l){l.ns='';const B=bldOne('stage');if(B&&!VLF.ev){vlProp(o,'megaphone');const w=bldWorld(B,Rn(-.3,.3),1.5),f=bldWorld(B,0,-.7);l.ns='stage';l.place={x:w.x,z:w.z,face:{x:f.x,z:f.z}};vSetGo(o,w.x,w.z,'going to the stage to run a rehearsal');return;}
  vlProp(o,'scroll');twIdle(o,l,'walking up and down with a script');},
 arrive(o,l){const C=l.ns==='stage'?jbCast(bldOne('stage')):[];twStand(o,l,['talk','fold'],C.length?'directing '+C.slice(0,2).map(q=>murFirst(jbNm(q))).join(' and ')+' on the stage':l.ns==='stage'?pick(['blocking out a scene on the empty stage','counting steps across the stage','deciding where everybody will stand']):'reading a script out loud to nobody',30,46);l.cT=T+Rn(5,9);l.n=C.length;},
 tick(o,l){jbPoseEnd(o,l);if(T<l.cT)return;l.cT=T+Rn(7,12);const u=Math.random();if(u<.4){o.lpose=null;vAnim(o,'call','talk');}else if(u<.7)jbPose(o,l,'point',2.4);else{o.lpose=null;vAnim(o,'fold','idle');}},
 done(o,l){o.lpose=null;if(l.ns==='stage')for(const q of jbCast(bldOne('stage'))){q.spec.fame=Math.min(99,(q.spec.fame||0)+1);try{bondAdd(q,o,1);}catch(e){}}jbCount('rehe');}};
try{FILMS.push('The Mail Must Get Through','Seven Buckets','The Goat Who Knew Too Much','An Engineer Looks at a Bridge','Nobody Blinks','The Long Way Round the Pond');
 PLAYS.push({t:'The Letter',L:[[0,'A letter! For me! Who would write to me?','cast'],[1,'It is from the bakery. You owe for nine loaves.','talk'],[0,'Then it is not for me. I have never been here.','no'],[1,'You are standing in your own doorway.','point'],[0,'And a fine doorway it is. Whoever owns it.','talk']]},
  {t:'The Measuring',L:[[0,'I have measured the pond. It is exactly one pond wide.','point'],[1,'And how deep?','talk'],[0,'I sent a boy in to find out.','talk'],[1,'And?','talk'],[0,'He says it goes up to here. On him.','point']]},
  {t:'The Portrait',L:[[0,'Hold still. I am painting your soul.','cast'],[1,'Does my soul have such a large nose?','no'],[0,'Your soul has exactly that nose.','point'],[1,'Then paint my soul from further away.','talk']]},
  {t:'The Fire Drill',L:[[0,'Fire! Fire! Everyone out!','cast'],[1,'Where is the fire?','talk'],[0,'There is none. It is a drill.','no'],[1,'Then I shall only pretend to run.','nod'],[0,'Pretend faster.','point']]});}catch(e){}

/* ---------- shop owner: the counter, and whoever comes in ---------- */
NR.shopkeeper={go(o,l){l.ns='';if(!twPlace(o,l,'shop','going to open the shop'))twIdle(o,l,'setting out a few things to sell by the door');},
 arrive(o,l){twStand(o,l,['interact','work'],l.ns==='home'?'selling a few things from the doorstep':pick(['behind the counter of the shop','stacking the shelves','weighing out flour','doing the sums at the counter']),40,64);l.cT=T+Rn(5,9);l.sold=0;},
 tick(o,l){if(l.ns==='home'||T<l.cT)return;l.cT=T+Rn(7,12);const C=jbIn('shop','shop');if(!C.length){vAnim(o,pick(['interact','work','fold']),'interact');return;}const q=pick(C);evFace(o,q.g.position.x,q.g.position.z);vAnim(o,'talk','interact');l.label='serving '+jbNm(q);
  if(!(q.__srv>T-90)){q.__srv=T;l.sold++;}},
 done(o,l){if(l.sold){o.spec.coin=Math.min(999,(o.spec.coin||0)+l.sold*2);jbCount('sold',l.sold);}}};

/* ---------- nurse: the ward, and the ones who are sick at home ---------- */
function jbEase(q,o,h){const now=NOW();for(const k of ['sickUntil','woundedUntil'])if(q.spec[k]>now)q.spec[k]=Math.max(now,q.spec[k]-h*36e5);try{bondAdd(q,o,2);}catch(e){}}
NR.nurse={go(o,l){l.ns='';l.with=null;const p=o.g.position;vlProp(o,'bag');
  if(bldOne('hosp')&&Math.random()<.75&&(jbPlaceAt(o,l,'hosp',[[-1.9,-.35,-2.8,-1.7],[2.85,1.2,3.7,1.2]],'going on shift at the hospital')||twPlace(o,l,'hosp','going on shift at the hospital'))){l.ns='ward';return;}
  const q=rtnNear(o,nrSick,60);if(q){const tp=q.g.position,an=Math.atan2(p.x-tp.x,p.z-tp.z);l.with=q;l.ns='visit';vSetGo(o,tp.x+Math.sin(an)*.95,tp.z+Math.cos(an)*.95,'going to look in on '+jbNm(q));return;}
  twIdle(o,l,'going home to roll bandages');},
 arrive(o,l){const w=l.with;if(l.ns==='visit'){if(w&&w.alive&&evNear(o,w.g.position.x,w.g.position.z,2.6)){evFace(o,w.g.position.x,w.g.position.z);o.lifeAnim='work';l.label='changing '+jbNm(w)+'\'s bandage';l.until=T+Rn(10,15);jbTurn(w,o,6);return;}l.ns='';l.until=T+1.5;o.lifeAnim='idle';return;}
  if(l.ns==='ward'){twStand(o,l,['interact','work'],jbIn('hosp','heal').length?pick(['taking a temperature','changing a dressing','sitting with a patient','bringing round the soup']):pick(['making the beds at the hospital','boiling the instruments','folding sheets']),24,38);return;}
  twStand(o,l,['interact','crouch'],'rolling bandages at home',14,22);},
 done(o,l){if(l.ns==='ward')for(const q of jbIn('hosp','heal'))jbEase(q,o,3);else if(l.ns==='visit'&&l.with&&l.with.alive)jbEase(l.with,o,3);}};

/* ---------- librarian ---------- */
NR.librarian={go(o,l){l.ns='';vlProp(o,'book');if(!twPlace(o,l,'lib','going to open the library'))twIdle(o,l,'going home to sort books');},
 arrive(o,l){const b=jbMem().books,nb=b.length?b[b.length-1]:null;twStand(o,l,['interact','work'],l.ns==='home'?'sorting books at home':pick(['stamping books at the library','putting books back on the shelves','mending a torn page',nb?'reading "'+nb[1]+'" before anyone else can':'dusting the top shelf']),34,54);l.cT=T+Rn(8,14);},
 tick(o,l){if(l.ns==='home'||T<l.cT)return;l.cT=T+Rn(10,16);vAnim(o,pick(['interact','work','fold']),'interact');},
 done(o,l){}};

/* ---------- mail carrier: the letters are fetched, and then it is door after door ---------- */
function jbDoors(o,from,n){const C=[],seen=new Set();for(const q of people()){const h=q.spec.home;if(q===o||!h||isBaby(q)||isKid(q)||q.spec.visitor||q.spec.incarnate)continue;const k=Math.round(h.x)+','+Math.round(h.z);if(seen.has(k))continue;const d=Math.hypot(h.x-from.x,h.z-from.z);if(d>60||d<3)continue;seen.add(k);C.push(q);}
 const L=[];let x=from.x,z=from.z;for(let i=0;i<n&&C.length;i++){let b=0,bs=1e9;for(let j=0;j<C.length;j++){const h=C[j].spec.home,s=Math.hypot(h.x-x,h.z-z)+Math.random()*16;if(s<bs){bs=s;b=j;}}const q=C.splice(b,1)[0];L.push(q);x=q.spec.home.x;z=q.spec.home.z;}return L;}
function jbLetter(o,l,s){const q=s.q;if(!q||!q.alive)return;jbCount('mail');const n=npcNeeds(q);n.social=Math.min(100,n.social+6);if(s.met)try{bondAdd(o,q,1);}catch(e){}
 if(Math.random()<.3){const B=q.spec.bonds||{},N=Object.keys(B).filter(k=>B[k]>=20);if(N.length){const nm=pick(N),f=people().find(x=>x.spec.name===nm);if(f&&f!==o)try{bondAdd(q,f,1);}catch(e){}}}}
NR.courier={go(o,l){l.ns='';vlProp(o,'bag');const d0=rtnDoorOf(['capitol','market','shop','bank'],o)||{x:CAMP.pos.x+Rn(2.6,3.6)*(Math.random()<.5?1:-1),z:CAMP.pos.z+Rn(2.6,3.6),fx:CAMP.pos.x,fz:CAMP.pos.z,n:'the square'};
  const H=jbDoors(o,d0,4+Math.floor(Math.random()*2));if(!H.length){twIdle(o,l,'going home to sort letters');return;}
  const S=[{x:d0.x,z:d0.z,fx:d0.fx,fz:d0.fz,anim:'pick',lab:'picking up the letters at '+d0.n,dur:[5,8]}];
  for(const q of H){const d=jbDoorOf(q);S.push({x:d.x,z:d.z,fx:d.fx,fz:d.fz,q,prop:'letter',anim:'interact',go:'on the mail round',lab:'bringing a letter to '+jbNm(q),dur:[3.5,5.5],at:(o,l,s)=>{s.met=jbUp(s.q,o,4)&&jbTurn(s.q,o,4);},done:jbLetter});}
  jbRoundGo(o,l,S,'going to fetch the mail');l.jp='bag';},
 arrive(o,l){if(l.ns==='round')return jbRoundArrive(o,l);twStand(o,l,['interact','crouch'],'sorting letters at home',12,18);},
 tick(o,l){jbRoundTick(o,l);},done(o,l){}};

/* ---------- reporter: wherever something is going on; failing that, whoever will talk ---------- */
NR.reporter={go(o,l){l.ns='';l.with=null;vlProp(o,'scroll');const p=o.g.position,E=VLF.ev;
  if(E&&E.c&&isFinite(E.c.x)&&Math.random()<.8){const a=Math.random()*TAU,k=plcSpot(o,E.c.x+Math.sin(a)*6.5,E.c.z+Math.cos(a)*6.5,.8,16);if(k){l.ns='ev';l.what=E.label||'what is going on';l.place={x:k[0],z:k[1],face:{x:E.c.x,z:E.c.z}};vSetGo(o,k[0],k[1],'hurrying to see '+l.what,true);return;}}
  const S=bldActive().filter(B=>B.stage>=1&&Math.hypot(B.x-p.x,B.z-p.z)<80);
  if(S.length&&Math.random()<.3){const B=pick(S),d=bldDoor(B,3+Rn(0,1.5)),k=plcSpot(o,d.x+Rn(-2,2),d.z,.8,14);if(k){l.ns='site';l.what=bldName(B);l.place={x:k[0],z:k[1],face:{x:B.x,z:B.z}};vSetGo(o,k[0],k[1],'going to write about '+l.what);return;}}
  const q=rtnNear(o,q=>!isKid(q)&&q.life&&q.life.stage==='do'&&!q.seated&&!q.__ev&&q.life.act!=='sleep'&&!bldAt(q.g.position.x,q.g.position.z,0),45);
  if(q){const tp=q.g.position,an=Math.atan2(p.x-tp.x,p.z-tp.z);l.with=q;l.ns='ask';vSetGo(o,tp.x+Math.sin(an)*1.05,tp.z+Math.cos(an)*1.05,'going to ask '+jbNm(q)+' a few questions');return;}
  twIdle(o,l,'going home to write it all up');},
 arrive(o,l){const w=l.with;if(l.ns==='ask'){if(w&&jbUp(w,o,3)){evFace(o,w.g.position.x,w.g.position.z);o.lifeAnim='talk';l.label='asking '+jbNm(w)+' a great many questions';l.until=T+Rn(10,15);l.met=jbTurn(w,o,7);return;}l.ns='';l.until=T+1.5;o.lifeAnim='idle';return;}
  if(l.ns==='ev'||l.ns==='site'){twStand(o,l,['interact','fold'],'taking notes on '+l.what,16,26);return;}twStand(o,l,['interact'],'writing it all up',12,18);},
 done(o,l){const w=l.with;if(l.ns==='ask'&&l.met&&w&&w.alive){try{bondAdd(o,w,1);}catch(e){}w.spec.fame=Math.min(99,(w.spec.fame||0)+1);}if(l.ns)jbCount('news');}};

/* ---------- painter: an easel wherever there is something worth looking at ---------- */
NR.painter={go(o,l){l.ns='paint';vlProp(o,'brush');const p=o.g.position,q=Math.random()<.5?plcShore(o):null;let s=null,sub='';
  if(q){s={x:q[0],z:q[1],fx:q[2],fz:q[3]};sub=q[4]?'the lake':'the pond';}
  else{let B=[];try{B=bldDone().filter(b=>b.k!=='home'&&Math.hypot(b.x-p.x,b.z-p.z)<70);}catch(e){}const b=B.length?pick(B):null;if(b){const d=bldDoor(b,4.6+Rn(0,2)),k=plcSpot(o,d.x+Rn(-2,2),d.z+Rn(-1,1),.9,16);if(k){s={x:k[0],z:k[1],fx:b.x,fz:b.z};sub=bldName(b);}}}
  if(!s){const h=nearHome(o,2,4);s={x:h[0],z:h[1],fx:CAMP.pos.x,fz:CAMP.pos.z};sub='the village';}
  l.pj=sub;l.place={x:s.x,z:s.z,face:{x:s.fx,z:s.fz}};vSetGo(o,s.x,s.z,'carrying the easel out to paint '+sub);},
 arrive(o,l){const f=l.place.face,p=o.g.position;l.until=T+Rn(34,50);l.cT=T+Rn(5,8);l.label='painting '+l.pj;if(Math.hypot(l.place.x-p.x,l.place.z-p.z)>2.6){l.until=T+1;o.lifeAnim='idle';return;}
  const a0=Math.atan2(f.x-p.x,f.z-p.z);let a=null;for(const d of [0,.5,-.5,1,-1]){const x=p.x+Math.sin(a0+d)*.72,z=p.z+Math.cos(a0+d)*.72;if(!plcSolid(x,z,.25)&&!plcWet(x,z,.2)&&!plcNear(x,z,.6,o)){a=a0+d;break;}}
  if(a==null){evFace(o,f.x,f.z);vlProp(o,'scroll');vAnim(o,'interact','idle');l.label='sketching '+l.pj;l.cT=1e9;return;}
  evFace(o,p.x+Math.sin(a),p.z+Math.cos(a));try{jbEaselOn(o,p.x+Math.sin(a)*.72,p.z+Math.cos(a)*.72,a+Math.PI,pick(['#7fa8c9','#8fb56a','#c9a56a','#b98ab5','#d9b64a']));}catch(e){softErr('easel',e);}o.lifeAnim='idle';lpSet(o,'point');},
 tick(o,l){if(T<l.cT)return;l.cT=T+Rn(5,9);if(Math.random()<.3){o.lpose=null;vAnim(o,'fold','idle');l.label='standing back to look at it';}else{o.lifeAnim='idle';lpSet(o,'point');l.label='painting '+l.pj;}},
 done(o,l){o.lpose=null;const had=JBX.ez.has(o);jbEaselOff(o);if(!had)return;const s=o.spec;s.wk=(s.wk||0)+1;if(s.wk<9||!jbOnce(o,'art'))return;s.wk=0;const m=jbMem(),nm=jbNm(o);m.art.push([NOW(),l.pj,nm]);if(m.art.length>20)m.art.splice(0,m.art.length-20);
  const B=s.bonds||{},N=Object.keys(B).filter(k=>B[k]>=25),fr=N.length?people().find(x=>x.spec.name===pick(N)):null;if(fr)try{bondAdd(o,fr,3);}catch(e){}drama(nm+' has finished a painting of '+l.pj+'.'+(fr?' It was a present for '+jbNm(fr)+'.':''),false,'🎨');saveSoon();}};

/* ---------- photographer: two or three people who happen to be standing still ---------- */
function jbSnapAt(o,l,s){const q=s.q;s.ok=0;if(!q||!jbUp(q,o,5.5)){l.rT=T+.8;return;}evFace(o,q.g.position.x,q.g.position.z);if(jbTurn(q,o,5)){s.ok=1;if(!q.lpose&&!q.rprop&&!q.prop&&Math.random()<.5){lpSet(q,'cheer');q.__lpEnd=T+3.2;s.posed=1;}}else if(!q.moving)s.ok=1;}
function jbSnap(o,l,s){const q=s.q;if(!s.ok||!q||!q.alive)return;const p=vFrame(o).fwd.multiplyScalar(.45).add(o.g.position);p.y+=1.45;try{if(camera.position.distanceTo(p)<40){emit('glow',p,new THREE.Vector3(0,0,0),.22,.7,'#ffffff',0,.9);sfxAt('clink',.18,p);}}catch(e){}
 jbCount('photos');try{bondAdd(o,q,1);}catch(e){}const n=npcNeeds(q);n.social=Math.min(100,n.social+4);}
NR.photographer={go(o,l){l.ns='';vlProp(o,'camera');const p=o.g.position,C=[];
  for(const q of people()){if(q===o||!q.life||q.life.stage!=='do'||q.seated||q.__ev||q.held||q.air||isBaby(q)||q.life.act==='sleep'||q.spec.visitor)continue;const qp=q.g.position,d=Math.hypot(qp.x-p.x,qp.z-p.z);if(d>50||d<2)continue;try{if(bldAt(qp.x,qp.z,0))continue;}catch(e){}C.push([q,d+Math.random()*22]);}
  C.sort((a,b)=>a[1]-b[1]);const S=[];for(const [q] of C.slice(0,3)){const qp=q.g.position,a=Math.atan2(p.x-qp.x,p.z-qp.z)+Rn(-.5,.5),k=plcSpot(o,qp.x+Math.sin(a)*2.3,qp.z+Math.cos(a)*2.3,.8,10);if(!k)continue;
   S.push({x:k[0],z:k[1],fx:qp.x,fz:qp.z,q,pose:'snap',go:'looking for a good picture',lab:'taking '+jbNm(q)+'\'s picture',dur:[4,6],at:jbSnapAt,done:jbSnap});}
  if(S.length){jbRoundGo(o,l,S,'going to take '+jbNm(S[0].q)+'\'s picture');return;}
  const q=plcShore(o);if(q){l.ns='view';l.place={x:q[0],z:q[1],face:{x:q[2],z:q[3]}};vSetGo(o,q[0],q[1],'going to photograph the water');return;}twIdle(o,l,'going home to hang pictures up to dry');},
 arrive(o,l){if(l.ns==='round')return jbRoundArrive(o,l);if(l.ns==='view'){const f=l.place.face;evFace(o,f.x,f.z);o.lifeAnim='idle';lpSet(o,'snap');l.label='photographing the water';l.until=T+Rn(12,18);return;}twStand(o,l,['interact'],'hanging pictures up to dry',12,18);},
 tick(o,l){jbRoundTick(o,l);},done(o,l){o.lpose=null;}};

/* ---------- vet: the pasture and the barn ---------- */
NR.vet={go(o,l){l.ns='';vlProp(o,'bag');if(twPlace(o,l,'pen','going to look over the herd')){l.ns='pen';return;}if(twPlace(o,l,'barn','going to see to the animals in the barn')){l.ns='barn';return;}twIdle(o,l,'going home to mix a poultice');},
 arrive(o,l){twStand(o,l,l.ns==='home'?['interact']:['crouch','interact'],l.ns==='home'?'mixing a poultice at home':pick(['checking a hoof','looking at a hen that is off her feed','listening to a goat breathe','counting the young ones','rubbing ointment into a sore leg']),22,34);},
 done(o,l){if(l.ns==='pen'||l.ns==='barn')try{fdMem().vet=NOW();}catch(e){}}};
/* a herd that is looked after gives a little more */
try{const _zy=zooYield;zooYield=function(){_zy.apply(this,arguments);try{const F=fdMem();if(F.vet&&NOW()-F.vet<2*864e5&&people().some(q=>q.spec.role==='vet'))F.herd=(F.herd||0)*1.12;}catch(e){}};}catch(e){}

/* ---------- firefighter: to the fire when there is one; buckets, chimneys and the watch when there is none ---------- */
function jbFireAt(o){const p=o.g.position,b=wzFront(p);if(b<0)return null;const fx=wzX(b),fz=wzZ(b),d=Math.hypot(fx-p.x,fz-p.z)||1,k=Math.max(0,(d-2.8)/d);return {fx,fz,d,x:p.x+(fx-p.x)*k,z:p.z+(fz-p.z)*k};}
NR.firefighter={go(o,l){l.ns='';l.with=null;const p=o.g.position;
  if(WZF.L.length){const f=jbFireAt(o);if(f&&f.d<120){l.ns='fire';o.__fire=T+40;vlProp(o,'bucket');vSetGo(o,f.x,f.z,'running to the fire',true);return;}}
  const u=Math.random(),q=u<.38?plcShore(o):null;if(q){l.ns='fill';vlProp(o,'bucket');l.place={x:q[0],z:q[1],face:{x:q[2],z:q[3]}};vSetGo(o,q[0],q[1],'going to fill the fire buckets');return;}
  const h=u<.72?rtnNear(o,x=>x.spec.home&&!isKid(x)&&!isBaby(x),45):null;if(h){const d=jbDoorOf(h);l.ns='chim';l.with=h;l.place={x:d.x,z:d.z,face:{x:d.fx,z:d.fz}};vSetGo(o,d.x,d.z,'going to look at the chimney at '+jbNm(h)+'\'s');return;}
  const a=Math.random()*TAU,k=plcSpot(o,CAMP.pos.x+Math.sin(a)*5,CAMP.pos.z+Math.cos(a)*5,.9,16);if(k){l.ns='watch';l.place={x:k[0],z:k[1],face:{x:k[0]*2-CAMP.pos.x,z:k[1]*2-CAMP.pos.z}};vSetGo(o,k[0],k[1],'going on fire watch');return;}twIdle(o,l,'going home to mend the ladder');},
 arrive(o,l){if(l.ns==='fire'){o.lifeAnim='idle';if(!WZF.L.length){l.until=T+1.5;l.label='too late for the fire';return;}l.until=T+50;l.qT=T+.4;l.label='throwing water on the fire';JBX.fought.add(jbNm(o));return;}
  if(l.ns==='fill'){twStand(o,l,['crouch','interact'],'filling the fire buckets',12,18);return;}if(l.ns==='chim'){twStand(o,l,['interact','fold'],'looking over the chimney at '+jbNm(l.with)+'\'s',10,16);if(l.with&&jbUp(l.with,o,4))jbTurn(l.with,o,4);return;}
  if(l.ns==='watch'){twStand(o,l,['fold','idle'],'on fire watch',26,40);if(Math.random()<.35){jbPose(o,l,'stretch',7);l.label='doing the drill';}return;}twStand(o,l,['interact','work'],'mending the ladder',14,22);},
 tick(o,l){jbPoseEnd(o,l);if(l.ns!=='fire')return;o.__fire=T+5;if(!WZF.L.length){l.until=Math.min(l.until,T+1.2);o.lpose=null;return;}if(T<l.qT||o.target||o.moving)return;l.qT=T+3;const f=jbFireAt(o);if(!f)return;
  if(f.d>4.4){npcGo(o,f.x,f.z,true);l.until=Math.max(l.until,T+12);return;}evFace(o,f.fx,f.fz);lpSet(o,'wzthrow');o.__lpT=T;l.pE=T+1.05;const p=o.g.position,dx=(f.fx-p.x)/f.d,dz=(f.fz-p.z)/f.d;
  try{if(camera.position.distanceTo(p)<45){for(let i=0;i<10;i++)emit('drop',new THREE.Vector3(p.x+dx*.5,p.y+1.15,p.z+dz*.5),new THREE.Vector3(dx*Rn(2,4)+Rn(-.5,.5),Rn(1.4,2.6),dz*Rn(2,4)+Rn(-.5,.5)),Rn(.5,.8),Rn(.06,.11),'#bfe4ff',0,.98);sfxAt('splash',.3,p);}}catch(e){}
  try{WZF.byLine+=wzQuench(f.fx,f.fz,2);WZF.bud=Math.max(0,WZF.bud-3);}catch(e){softErr('quench',e);}},
 done(o,l){o.lpose=null;if(l.ns==='fire')o.__fire=0;}};
/* a fire: every firefighter who can drops what they are doing */
function jbAlarm(){for(const o of people()){if(o.spec.role!=='firefighter'||!o.life||o.held||o.air||o.carried||o.__ev||o.__pair||o.__story||o.__sea||o.__wet||lwIn(o)||nrSick(o)||(o.downT>0))continue;const l=o.life;if(/^(sleep|jail|birth|birthwait)$/.test(l.act||''))continue;if(l.act==='work'&&l.ns==='fire')continue;
  try{npcLeave(o);}catch(e){}jbEaselOff(o);if(o.seated)o.seated=false;o.target=null;l.stage='idle';l.act=null;l.wait=T+Rn(.2,1.5);o.forcePlan='work';o.__fire=T+40;}}

/* ---------- tailor ---------- */
NR.tailor={go(o,l){l.ns='';if(bldOne('market')&&Math.random()<.4&&twPlace(o,l,'market','going to the stall at the market hall')){l.ns='stall';return;}twIdle(o,l,'going home to the sewing');},
 arrive(o,l){twStand(o,l,l.ns==='stall'?['interact','talk']:['interact','crouch'],pick(l.ns==='stall'?['selling thread and buttons at the market','measuring cloth at the stall']:['sewing a coat','cutting cloth','letting out a pair of trousers','sewing on a great many buttons','darning socks']),24,38);},
 done(o,l){jbCount('sewn');}};

/* ---------- scientist: the water, the sky, and the laboratory once there is one ---------- */
NR.scientist={go(o,l){l.ns='';vlProp(o,'scroll');const q=Math.random()<.4?plcShore(o):null;if(q){l.ns='water';l.place={x:q[0],z:q[1],face:{x:q[2],z:q[3]}};vSetGo(o,q[0],q[1],'going to measure the water');return;}
  const k=diskPointR(6,15),s=plcSpot(o,k[0],k[1],.9,14);if(s){l.ns='field';l.place={x:s[0],z:s[1],face:null};vSetGo(o,s[0],s[1],pick(['going to look at the sky','going to count beetles','going to see how far a turnip rolls']));return;}twIdle(o,l,'going home to write up the numbers');},
 arrive(o,l){let ice=false;try{ice=!!(POND.frozen||LAKE.frozen);}catch(e){}const lab=l.ns==='water'?pick([ice?'measuring how thick the ice is':'measuring how deep the water is','counting the ducks twice','taking the temperature of the water']):l.ns==='field'?pick(['watching the clouds and writing numbers down','counting beetles','measuring a shadow','weighing a turnip']):'writing up the numbers at home';
  twStand(o,l,l.ns==='home'?['interact']:['crouch','interact','fold'],lab,22,34);l.pT=T+Rn(5,9);},
 tick(o,l){if(l.ns==='home'||T<(l.pT||1e9))return;l.pT=T+Rn(8,14);if(Math.random()>.35)return;const p=vFrame(o).fwd.multiplyScalar(.6).add(o.g.position);p.y+=1.1;if(camera.position.distanceTo(p)>34)return;const c=pick(['#5fd08a','#c86ad0','#f0a040','#6ab8f0']);for(let i=0;i<5;i++)emit('puff',p.clone(),new THREE.Vector3(Rn(-.25,.25),Rn(.5,1.1),Rn(-.25,.25)),1,.06,c,.3,.95);},
 done(o,l){jbFinding(o);}};
function jbFinding(o){const s=o.spec;s.wk=(s.wk||0)+1;if(s.wk<14||!jbOnce(o,'find'))return;s.wk=0;const nm=jbNm(o),P=people(),n=P.length,k=P.filter(isKid).length,se=jbSeason();let ice=false;try{ice=!!(POND.frozen||LAKE.frozen);}catch(e){}
 const L=[nm+' has counted everybody: '+n+' people, '+k+' of them children. '+murFirst(nm)+' counted twice and got the same number, which was a surprise.',nm+' has kept the numbers all '+se+' and says it is a perfectly ordinary '+se+'. Nobody believes it.',nm+' wrote down a light over the hills last night that was not a star. Nobody else saw it.'];
 if(ice)L.push(nm+' measured the ice on the pond: a hand and a half thick. Safe enough for skating.');if(bldOne('bake'))L.push(nm+' weighed the loaves at the bakery. They are honest loaves.');jbCount('found');drama(pick(L),false,'🔬');saveSoon();}

/* ---------- the chain of each trade: who is at the other end of the work ---------- */
try{Object.assign(JBS,{
 engineer:{pre:[o=>Math.random()<.4?rtnHome(o,'going over the plans','interact',{prop:'scroll',dur:[8,13]}):null],post:[o=>rtnTo(o,rtnRole(o,/^(builder|smith|worker|woodcutter)$/),'showing the plans to',{anim:'talk',prop:'scroll',dur:[8,12]})]},
 programmer:{post:[o=>Math.random()<.6?rtnTo(o,rtnRole(o,/^(merchant|shopkeeper|banker|storekeeper|clerk|librarian|teacher)$/),'showing a new program to',{anim:'talk',prop:'laptop',dur:[9,14]}):null]},
 author:{post:[o=>Math.random()<.5?rtnTo(o,rtnNear(o,isElder,50)||rtnNear(o,q=>!isKid(q),40),'hearing about the old days from',{anim:'talk',prop:'scroll',dur:[10,16]}):null]},
 director:{pre:[o=>Math.random()<.5?rtnHome(o,'marking up a script','interact',{prop:'scroll',dur:[8,13]}):null],post:[o=>rtnTo(o,rtnRole(o,/^(actor|musician)$/),'going over a scene with',{anim:'talk',prop:'scroll',dur:[9,14]})]},
 shopkeeper:{pre:[o=>{const d=rtnDoorOf(['ware','barn','bake','market'],o);return d&&Object.assign(d,{lab:'fetching stock from '+d.n,anim:'pick',prop:'crate',dur:[7,11]});}],
  post:[o=>{const d=rtnDoorOf(['bank'],o);return d?Object.assign(d,{lab:'taking the day\'s takings to the bank',anim:'interact',prop:'bag',dur:[6,9]}):rtnTo(o,rtnNeedy(o),'dropping off groceries for',{prop:'basket',food:14});}]},
 nurse:{post:[o=>rtnTo(o,rtnNeedy(o),'bringing medicine to',{prop:'bag',heal:1,dur:[8,12]})]},
 librarian:{post:[o=>rtnTo(o,rtnNear(o,isKid,45),'reading a story to',{anim:'talk',prop:'book',dur:[12,18]})]},
 courier:{},photographer:{},
 reporter:{post:[o=>{const d=rtnDoorOf(['capitol','tavern','market','church'],o);return d&&Object.assign(d,{lab:'pinning up the Gazette at '+d.n,anim:'interact',prop:'scroll',dur:[5,8]});}]},
 painter:{pre:[o=>Math.random()<.4?rtnHome(o,'mixing paints','crouch',{dur:[8,13]}):null]},
 vet:{post:[o=>rtnTo(o,rtnRole(o,/^(gardener|forager|cook)$/),'telling the news of the herd to',{anim:'talk',prop:'bag',dur:[7,11]})]},
 firefighter:{pre:[o=>Math.random()<.35?rtnHome(o,'checking the buckets and the ladder','interact',{prop:'bucket',dur:[8,12]}):null]},
 tailor:{pre:[o=>{const d=Math.random()<.5?rtnDoorOf(['ware','market','shop','factory'],o):null;return d&&Object.assign(d,{lab:'fetching cloth from '+d.n,anim:'pick',prop:'sack',dur:[6,10]});}],post:[o=>rtnTo(o,rtnNeedy(o)||rtnNear(o,q=>!isKid(q),40),'bringing a mended coat to',{prop:'sack',dur:[6,9]})]},
 scientist:{post:[o=>Math.random()<.5?rtnTo(o,rtnRole(o,/^(teacher|professor|doctor|engineer)$/)||rtnNear(o,isKid,40),'explaining the numbers to',{anim:'talk',prop:'scroll',dur:[9,14]}):null]}});}catch(e){softErr('job chains',e);}

/* ---------- what they have to say for themselves, and what the menus say about them ---------- */
const JB_MIND={engineer:['It will hold. I checked it twice and then I worried.','Nobody thanks a bridge.','Measure twice. Then let me measure.'],programmer:['It worked yesterday. I changed nothing. Almost nothing.','The laptop does exactly what I say. That is the trouble.','I asked it to count the turnips and it counted the question.'],
 author:['I wrote four pages and kept one sentence.','Everybody here is in the book. Nobody will be pleased.','The ending came to me at the pond and left again.'],director:['Nobody can stand still any more. It is a lost art.','I said louder, not angrier.','The best scene is the one they cut. Always.'],
 shopkeeper:['They all want the last one of whatever I have run out of.','I know what everybody eats. It explains a great deal.','On the slate, on the slate. The slate is full.'],nurse:['They all say it is nothing. It is never nothing.','I have washed these hands a hundred times today.','Nobody is brave at three in the morning.'],
 librarian:['Somebody has been reading with jam again.','It is three days late and I know exactly who has it.','Silence is not empty. I keep it full.'],courier:['I know every dog and every doorstep.','Rain or snow. Nobody writes that part down.','Bad news weighs the same as good news. I checked.'],
 reporter:['Everybody saw it and nobody agrees what it was.','If they will not say, that is a story too.','I spelled the name right this time.'],painter:['The light was perfect and then a goat stood in it.','It is finished when I can no longer fix it.','Nobody looks like their portrait. That is their fault.'],
 photographer:['Hold still. No, stiller than that.','Everybody blinks. It is the one thing they agree on.','I caught the light just as it was leaving.'],vet:['She cannot tell me where it hurts. Then again, neither can most people.','The goat ate the bandage.','Animals are honest patients. They bite when they mean it.'],
 firefighter:['A quiet day is a good day. I say so every day.','I can smell a chimney that wants sweeping from here.','Buckets full, ladder mended. Now we wait.'],tailor:['Everybody has grown since last winter. Sideways, mostly.','I can tell who works hard by the elbows.','A button is a small thing until it is gone.'],
 scientist:['I measured it again. It is still wrong, which is exciting.','The numbers do not care what we hoped.','I have a theory about the hand in the sky. I am keeping it to myself.']};
{const _mm=murMind;murMind=function(o){const L=_mm(o);try{const M=JB_MIND[o.spec.role],F=M&&murFresh(M);if(F)L.push([3,F]);}catch(e){}return L;};}
const JB_DAY={engineer:'looks over the building work',programmer:'sits over the laptop until it gives in',author:'writes in the morning and crosses it out after lunch',director:'shouts at a stage',shopkeeper:'opens the shop early and counts the till twice',nurse:'works the ward',librarian:'keeps the library quiet',courier:'walks the mail round',
 reporter:'goes wherever something has happened',painter:'paints while the light is good',photographer:'goes about taking pictures',vet:'sees to the animals',firefighter:'keeps the fire watch',tailor:'sews until the light goes',scientist:'measures things and writes them down'};
try{const _dt=lvDayText;lvDayText=function(o){const t=_dt.apply(this,arguments);try{const w=o&&o.spec&&JB_DAY[o.spec.role];if(w&&t)return t.replace('keeps busy',w);}catch(e){}return t;};}catch(e){}
const JB_AT={shop:['shopkeeper'],hosp:['nurse'],lib:['librarian'],stage:['director']};
{const _bi=bldInfo;bldInfo=function(B){const I=_bi.apply(this,arguments);try{if(B&&B.stage>=5&&I&&Array.isArray(I.l)){for(const r of JB_AT[B.k]||[]){const L=people().filter(o=>o.spec.role===r).map(jbNm);if(L.length)I.l.push(JB[r][1]+(L.length>1?'s: ':': ')+L.slice(0,6).join(', ')+'.');}
   if(B.k==='lib'){const b=jbMem().books;if(b.length){const x=b[b.length-1];I.l.splice(1,0,'Newest book: "'+x[1]+'", by '+x[2]+'.'+(b.length>1?' '+b.length+' books written here so far.':''));}}}}catch(e){}return I;};}

/* ---------- who takes the new trades up ---------- */
/* how much of the village can live by a trade that does not put food on the table: half of a small one, more of a big one */
function jbShare(n){return n<30?.5:Math.min(.72,.5+(n-30)/90*.22);}
const JB_FOOD=/^(gardener|fisher|forager|cook|baker)$/;
/* the fields, the pots, the timber and the firewood keep the hands they need */
function jbKeeps(r,c,A){if(JB_FOOD.test(r))return A>=40&&c<=Math.ceil(A/9);if(r==='builder')return A>=40&&c<=Math.ceil(A/12);if(r==='woodcutter')return A>=40&&c<=Math.ceil(A/14);return false;}
/* the new trades are stricter still, at any size: a small village cannot spare its second gardener for a painter */
function jbFloor(r,A){return JB_FOOD.test(r)?Math.max(2,Math.ceil(A/8)):r==='builder'?Math.max(2,Math.ceil(A/12)):Math.max(1,Math.ceil(A/14));}
function jbWorking(){return people().filter(o=>!isKid(o)&&!isBaby(o)&&!o.spec.visitor&&!o.spec.incarnate&&!o.spec.storyTag&&o.spec.role&&o.spec.role!=='child'&&o.spec.role!=='baby'&&o.spec.role!=='villager');}
function jbCanGive(o,cnt,A){const s=o.spec,r=s.role,c=cnt[r]||0;if(!r||JB[r]||s.ret||lwIn(o)||o.__ev||(o.dying>0)||!o.life||o.move==='none'||o===KS.obj||s.incarnate||s.visitor||s.storyTag||o.held||o.air||o.__story)return false;try{if(snsYoung(o))return false;}catch(e){}
 if(r==='villager')return !s.ap&&s.age_stage!=='teen'&&!(s.nw&&NOW()-s.nw<864e5)&&!s.dream;
 if(JB_FOOD.test(r)||r==='builder'||r==='woodcutter')return c>jbFloor(r,A);
 if(r==='doctor'||r==='athlete')return c>Math.ceil(A/40)+1;if(r==='actor')return c>Math.ceil(A/50)+1;if(r==='merchant')return c>=2;return false;}
const JB_KIN={doctor:['nurse',3],healer:['nurse',3],actor:['director',3.5],merchant:['shopkeeper',3],builder:['engineer',1.6],smith:['engineer',1.6],athlete:['firefighter',2.2],woodcutter:['firefighter',1],forager:['vet',1.4],gardener:['vet',1.2]};
function jbFit(r,o){let t={};try{t=vtr(o);}catch(e){}const k=t.kind||0,so=t.social||0,w=t.work||0,te=t.temper||0,ho=t.honest||0,pi=t.pious||0,el=isElder(o)?1:0,K=JB_KIN[o.spec.role];
 return ({engineer:w*1.3+ho*.5-el,programmer:w*.9-so*.7-el*1.5,author:-so*.5+k*.5+pi*.3+el*.8,director:so*1.1+te*.8,shopkeeper:so+ho*.6,nurse:k*1.5+w*.5-el*.6,librarian:-so*.6+ho*.6+el,courier:w*.8+so*.6-el*3,reporter:so*1.2-ho*.2+te*.3-el*.5,painter:-w*.4+k*.4+pi*.4+el*.3,
  photographer:so*.9+k*.3-el*.5,vet:k*1.3+w*.4-el*.6,firefighter:w*.9+te*.5+k*.4-el*4,tailor:w*.8+ho*.4+el*.5,scientist:w*.7-pi*.9+ho*.4}[r]||0)+(K&&K[0]===r?K[1]:0)+(o.spec.role==='villager'?.6:0)+vlRand(hashStr((o.spec.name||'')+r),7)*.5;}
function jbWant(r,A,cnt){const q=JB[r];if(A<q[4])return 0;if(r==='director'&&!cnt.actor&&!bldOne('stage'))return 0;if(r==='shopkeeper'&&!bldOne('shop')&&A<20)return 0;if(r==='librarian'&&!bldOne('lib')&&A<28)return 0;if(r==='vet'){let h=0;try{h=zooHerd().length;}catch(e){}if(!h&&!bldOne('barn'))return 0;}
 return q[5]?clamp(Math.ceil(A/q[5]),1,q[6]):1;}
/* one more person takes up one of the trades the village is shortest of; quiet = say nothing yet */
function jbFillOne(quiet){const W=jbWorking(),A=W.length;if(A<8)return null;const cnt={};for(const o of people())if(o.spec.role)cnt[o.spec.role]=(cnt[o.spec.role]||0)+1;
 if(W.filter(o=>NR[o.spec.role]).length>=Math.floor(A*jbShare(A))||W.filter(o=>JB[o.spec.role]).length>=Math.floor(A*.24))return null;
 const N=[];for(const r in JB){const want=jbWant(r,A,cnt),has=cnt[r]||0;if(has<want)N.push([r,(has?1:3)+(want-has)/want-JB[r][4]*.01]);}if(!N.length)return null;N.sort((a,b)=>b[1]-a[1]);
 const D=people().filter(o=>jbCanGive(o,cnt,A));if(!D.length)return null;
 for(const [r] of N.slice(0,4)){let b=null,bs=-1e9;for(const o of D){const f=hlFits(o,r)?jbFit(r,o):-99;if(f>bs){bs=f;b=o;}}if(!b||bs<-2.2)continue;const s=b.spec,was=s.role,first=!cnt[r];s.role=r;s.wk=0;b.__jb=null;
  try{if(b.life&&(b.life.act==='work'||b.life.act==='job')&&!b.held&&!b.air){npcLeave(b);b.life.stage='idle';b.life.act=null;b.life.wait=T+Rn(1,4);}}catch(e){}
  JBX.log.push([Math.round(RT),r,was]);if(JBX.log.length>80)JBX.log.splice(0,30);
  if(!quiet){const nm=jbNm(b),ti=JB[r][1].toLowerCase();drama(was==='villager'?nm+' has found a trade: '+(first?'the village\'s first '+ti:ti)+'.':nm+', who was '+aAn(was)+', is now '+(first?'the village\'s first '+ti:(/^[aeiou]/.test(ti)?'an ':'a ')+ti)+'.',first,JB[r][0]);saveSoon();}
  return [b,r,was];}return null;}
/* the first time a grown village meets the new trades, a good many take them up at once, and it is said once */
/* people's trades are kept in the big people files, which are rewritten only every few minutes: ask for it now, so that a short visit keeps them */
function jbKeep(){try{if(!MX.dirty)MX.dirty=NOW();}catch(e){}try{svKeep();saveSoon();}catch(e){}}
function jbFound(again){const m=jbMem();if(m.v&&!again)return 0;const first=!m.v;m.v=1;const got={};let n=0;for(let i=0;i<60;i++){const x=jbFillOne(true);if(!x)break;got[x[1]]=(got[x[1]]||0)+1;n++;}
 if(n&&first){const K=Object.keys(got).sort((a,b)=>got[b]-got[a]),L=K.slice(0,5).map(r=>JB[r][1].toLowerCase()+'s');drama('New trades have come to the village: '+n+(n>1?' people have':' person has')+' taken up work as '+L.join(', ')+(K.length>5?' and more.':'.'),true,'🧰');}
 if(n)jbKeep();else saveSoon();return n;}
function jbTick(){if(RT<JBX.t)return;JBX.t=RT+1.5;if(!JBX.t0)JBX.t0=RT;
 for(const [o,g] of JBX.ez){const l=o.life;if(!o.alive||o.held||o.air||!l||l.act!=='work'||l.stage!=='do'||o.spec.role!=='painter'||g.parent!==scene)jbEaselOff(o);}
 let hot=0;try{hot=WZF.L.length;}catch(e){}
 if(hot){if(!JBX.fire)JBX.fought.clear();if(!JBX.fire||RT>JBX.fire){JBX.fire=RT+25;try{jbAlarm();}catch(e){softErr('alarm',e);}}}
 else if(JBX.fire){JBX.fire=0;if(JBX.fought.size){const N=[...JBX.fought].slice(0,4);JBX.fought.clear();try{drama((N.length>1?N.slice(0,-1).join(', ')+' and '+N[N.length-1]:N[0])+' ran to the fire with buckets and stayed until it was out.',false,'🚒');jbCount('fires');}catch(e){}}}
 if(!running||S.dead||window.__NOAUTO)return;
 if(RT-JBX.t0<14)return;try{if(!WORLDOK.ready||WORLDOK.loading)return;}catch(e){}
 if(!jbMem().v){jbFound();JBX.seen=1;return;}
 if(!JBX.seen){JBX.seen=1;if(!people().some(o=>JB[o.spec.role])){jbFound(true);return;}}   // the founding was noted but the people were not kept (the game was closed too soon): once more, without saying it again
 if(!JBX.fT)JBX.fT=T+Rn(120,200);if(T>JBX.fT){JBX.fT=T+Rn(170,280);jbFillOne(false);}}
{const _vt=vlLifeTick;vlLifeTick=function(dt){_vt.apply(this,arguments);try{jbTick();}catch(e){softErr('jobs',e);}};}
/* an easel is a thing: people walk round it */
{const _so=solidObstacles;solidObstacles=function(){const fresh=RT>=COL.t,L=_so.apply(this,arguments);if(fresh&&JBX.ez.size)for(const g of JBX.ez.values())L.push({x:g.position.x,z:g.position.z,r:.32,s:1});return L;};}
/* whoever is put down, carried off or sent elsewhere in the middle of a painting leaves no easel standing in the grass */
{const _nl=npcLeave;npcLeave=function(o){try{if(o&&JBX.ez.size&&JBX.ez.has(o))jbEaselOff(o);}catch(e){}return _nl.apply(this,arguments);};}
