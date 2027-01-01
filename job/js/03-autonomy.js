/* ================= autonomy ================= */
function decide(){
 if(KS.mode!=='normal'||KS.cur||KS.queue.length||T<KS.nextAuto||KS.riding||KS.fight||KS.convo)return;
 KS.nextAuto=T+Rn(14,28);
 const n=S.needs,night=W.night>.6,wet=W.rain>.5||W.snow>.5;
 const foe=OBJ.list.find(o=>o.hostile&&o.alive);if(foe){startFight(foe);return;}
 if(KS.sleeping){const rr=routine();if((n.energy>97&&rr.ph!=='night')||(rr.ph!=='night'&&n.energy>55)||(!night&&rr.ph!=='night'&&n.energy>70)){KS.sleeping=false;Q(A.base('stand'),A.g('shrug',1.4));setEmotion('sleepy',1,40);}return;}
 const ap=apples.find(a=>a.rest&&!a.claimed);if(ap&&n.hunger<90){claimApple(ap);return;}
 const food=OBJ.list.find(o=>o.spec.edible&&o.alive&&!o.claimed);if(food&&n.hunger<70){useObject(food,'eat');return;}
 if(W.rain>.5&&KS.loc!=='oak'){try{if(jhShelter())return;}catch(e){}Q(...sitBench());cannedThought('rain');return;}   // rain sends him under a roof: his own, if he has one. Falling snow does not: it snows all winter, and he sat under the oak all winter
 if(eveHold()&&(night||routine().ph==='night')&&n.energy>12){if(KS.base!=='sit')Q(A.base('sit'));KS.nextAuto=T+40;if(Math.random()<.35&&chatterOK())think('🌙',pick(['I\'m still waiting for your answer.','I can\'t sleep until you answer me.','…Are you going to answer?']));return;}
 if(n.energy<20||(night&&n.energy<50&&Math.random()<.5)){doAct('sleep');return;}
 {const rr=routine();const wired=/anxious|overwhelmed|excited|angry|hateful/.test(emotion().name);if(rr.ph==='night'&&(!wet||KS.loc==='oak')&&Math.random()<(wired?.3:.8)){doAct('sleep');return;}}
 if(n.social<35&&T-lastUser>50){const p=OBJ.list.find(o=>o.person&&o.alive&&!o.hostile&&!o.__sea);if(p&&Math.random()<.6){useObject(p,'talk');return;}if(Math.random()<.5){attend(15);Q(...toStand(),A.g('wave'));cannedThought('lonely');return;}}
 const o=[];
 const pets=OBJ.list.filter(o=>o.creature&&o.alive&&!o.hostile&&!o.wildZ&&o.move!=='swim'&&o.move!=='fly'&&o.spec.temperament!=='shy'&&Math.hypot(o.g.position.x-KS.pos.x,o.g.position.z-KS.pos.z)<70);const jm60=o=>{try{return ownJobMay(o);}catch(e){return true;}};const mounts=OBJ.list.filter(o=>o.spec.rideable&&o.alive&&jm60(o));const seats=OBJ.list.filter(o=>o.spec.sittable&&o.alive&&!o.spec.rideable&&jm60(o));const toys=OBJ.list.filter(o=>o.spec.holdable&&o.alive&&!o.spec.edible&&jm60(o));const people=OBJ.list.filter(o=>o.person&&o.alive&&!o.hostile&&!o.__sea);
 if(!night&&!wet&&n.energy>35)o.push(['practice',n.fun<50?2.2:.9]);
 if(W.night>.3||W.dusk>.5)o.push(['stargaze',night?2.6:1.2]);
 o.push(['bench',n.energy<60?2.2:1]);
 if(!wet){o.push(['wander',1]);o.push(['flowers',night?.3:1]);o.push(['pond',.8]);}
 if(n.fun<70&&!wet)o.push(['run',.5]);
 if(emotion().name==='happy'||emotion().name==='joyful')o.push(['dance',1]);
 if(n.hunger<50)o.push(['forage',2]);
 if(pets.length)o.push(['pet',1.6]);if(mounts.length&&!wet)o.push(['ride',n.fun<60?2.4:1.2]);if(seats.length)o.push(['seat',1]);if(toys.length)o.push(['toy',1.2]);if(people.length)o.push(['talkp',n.social<70?2.5:1.2]);{const ap=activePursuit();if(ap&&!night&&!wet&&n.energy>35)o.push(['pursue',1.3]);}{const ph=routine().ph;if(hasRitual('offer')&&ph==='morning'&&!night)o.push(['r_offer',1.4]);if(hasRitual('pray')&&(ph==='morning'||ph==='evening'))o.push(['r_pray',1]);if(RUIN.pos&&!night&&!wet&&n.energy>50&&(mem.past||[]).length<PAST.length)o.push(['ruins',.35]);if(LAKE.frozen&&!night)o.push(['skate',.5]);}{try{const cr=romCrush();if(cr&&!wet){const ix=stageIx(cr);if(ix>=3&&(W.dusk>.3||routine().ph==='evening'))o.push(['date',1.6]);else if(ix<3&&!night&&love(cr).j>=40)o.push(['court',ix>=1?1.2:.6]);}}catch(e){}}if(people.length&&HOMES.size&&!night&&!wet)o.push(['visit',n.social<70?1.3:.5]);if(!night&&!wet&&n.energy>45)o.push(['longwalk',.45]);if(!night&&!wet&&n.energy>35&&!(W.snow>.3))o.push(['swim',(new Date().getMonth()>=5&&new Date().getMonth()<=8)?1:.5]);
 if(!ARMOR.on&&!night&&Math.random()<.3)o.push(['armorOn',.6]);
 if(AI.fn&&T-AI.lastBuild>420&&!wet)o.push(['project',n.fun<60?1.6:.7]);if(ARMOR.on&&(W.dusk>.5||night))o.push(['armorOff',.8]);
 {const em=emotion(),en=em.name,ei=em.i||1;const g=godInit();
  if(/sad|lonely|heartbroken|grie|despair|hurt/.test(en)){o.push(['mope',1.5+ei]);if(ei>=2)o.push(['cry',ei*.6]);}
  if(/despair|grie|scared|heartbroken/.test(en)||g.awe>65)o.push(['pray',.5+(g.awe>65?.6:0)]);
  if(/angry|furious|frustrated|annoyed/.test(en)){o.push(['pace',2]);o.push(['practice',1.5]);}
  if(/happy|joyful|excited|proud/.test(en)&&!wet)o.push(['run',.6]);
  const fire=OBJ.list.find(x=>x.alive&&/fire|hearth|stove|oven/i.test(x.spec.name||''));if(fire&&(W.dusk>.3||night||W.snow>.3))o.push(['firewood',1.6]);
  if(!night&&!wet&&n.energy>40){o.push(['explore',.7]);if(colonyInit().stage<LIFE_PLAN.length+5)o.push(['prep',1.1]);}
 }
 try{routineMods(o);}catch(e){}
 let tot=o.reduce((s,x)=>s+x[1],0),r=Math.random()*tot,ch=o[0][0];for(const [k,w] of o){r-=w;if(r<=0){ch=k;break;}}
 switch(ch){
  case 'wash':{const a=Math.random()*TAU;const px=POND.pos.x+Math.cos(a)*((POND.rEff||POND.r)+.5),pz=POND.pos.z+Math.sin(a)*((POND.rEff||POND.r)+.5);Q(...toStand(),A.walk(px,pz,.1),A.fn(()=>facePoint(POND.pos)),A.base('kneel'),A.fn(()=>{let k=0;const iv=setInterval(()=>{if(++k>4||KS.base!=='kneel'){clearInterval(iv);return;}sfxJ('splash',.25);},900);}),A.wait(4),A.fn(()=>{const L=lifeInit();L.day.washed=true;L.body.dirt=0;S.needs.comfort=Math.min(100,S.needs.comfort+8);if(L.body.beard>.55&&Math.random()<.35){L.body.beard=.03;think('🗡️','Shaved with the edge of my sword. Only bled a little.');addEvent('Job shaved his beard.');}else think('💧',pick(['Cold water. Wakes you right up.','Better. I was starting to smell like a horse.','Ahh. That\'s the stuff.']));applyBody(true);}),A.base('stand'));break;}
  case 'cook':{const f=litFire();if(!f)break;const fp=f.g.position;Q(...toStand(),A.walk(fp.x+1,fp.z+.5,.3),A.fn(()=>facePoint(fp)),A.base('kneel'),A.wait(5),A.fn(()=>{const L=lifeInit(),c=L.skills.cooking;S.needs.hunger=Math.min(100,S.needs.hunger+16+c*.22);S.needs.fun=Math.min(100,S.needs.fun+4);skillUp('cooking',2);L.day.cooked=true;if(routine().ph==='midday')L.day.cookedMid=true;sfxJ('crunch',.5);think('🍲',c<25?pick(['Burnt. Still eating it.','It\'s... food. Technically.']):c<60?pick(['Not bad, if I say so myself.','Smells good at least.']):pick(['Honestly? That\'s delicious.','A knight who can cook. Imagine that.']));addEvent('Job cooked a meal over the fire.');}),A.base('stand'));break;}
  case 'warm':{const f=litFire();if(!f)break;const fp=f.g.position;Q(...toStand(),A.walk(fp.x+1.1,fp.z+.4,.3),A.fn(()=>facePoint(fp)),A.base('kneel'),A.wait(14),A.fn(()=>{bodyAdd('sick',-6);S.needs.comfort=Math.min(100,S.needs.comfort+10);}),A.base('stand'));break;}
  case 'relight':{const f=fires().find(x=>x.spec.doused);if(f===CAMPFIRE&&campState().wood<=0){jobWork('chop');break;}if(!f)break;const fp=f.g.position;Q(...toStand(),A.walk(fp.x+1,fp.z+.5,.3),A.fn(()=>facePoint(fp)),A.base('kneel'),A.wait(3.5),A.fn(()=>{relight(f);think('🔥','There we go. Come on, catch…');addEvent('Job got the fire going again.');}),A.base('stand'));break;}
  case 'stretchy':Q(...toStand(),A.g('stretch'),A.wait(.6),A.g('lookaround'));break;
  case 'shrine':{const sp=SHRINE.pos;Q(...toStand(),A.walk(sp.x+.2,sp.z+1.25,.12),A.fn(()=>facePoint(sp)),A.base('kneel'),A.fn(()=>lookUp(5)),A.wait(8),A.fn(()=>think('🕯️',pick(['Thank you. For whatever this is.','I lit a candle. I hope you saw.','Watch over them tonight.']))),A.base('stand'));break;}
  case 'chop':case 'fish':case 'garden':case 'eatcamp':case 'fireside':case 'sharpen':jobWork(ch);break;
  case 'practice':doAct('practice_sword');break;
  case 'mope':Q(...sitBench(),A.g('ponder'),A.wait(6));break;
  case 'cry':doAct('cry');break;
  case 'pray':doAct('pray');break;
  case 'pace':{const [x1,z1]=diskPointR(1,6);const [x2,z2]=[x1+Rn(-2.5,2.5),z1+Rn(-2.5,2.5)];Q(...toStand(),A.walk(x1,z1),A.g('shake'),A.walk(x2,z2),A.walk(x1,z1),A.g('facepalm'));break;}
  case 'firewood':{const f=OBJ.list.find(x=>x.alive&&/fire|hearth|stove|oven/i.test(x.spec.name||''));if(!f)break;const [gx,gz]=gatherPoint(KS.pos);const fp=f.g.position;Q(...toStand(),A.walk(gx,gz,.3),A.anim('PickUp_Table',.85,{once:true,fade:.2}),A.fn(()=>holdBundle('logs')),A.walk(fp.x+1,fp.z+.6,.3),A.fn(()=>{facePoint(fp);dropBundle(false);think('🔥','That should keep it going tonight.');}));break;}
  case 'explore':{const [gx,gz]=gatherPoint(KS.pos),gk=LBIG?1:1.02;Q(...toStand(),A.walk(gx*gk,gz*gk,.3),A.g('lookaround'),A.wait(2),A.g('point'),A.fn(()=>{if(!AI.fn)think('🌲',pick(['Wonder what is past those trees.','Found deer tracks. Huh.','The forest goes on forever.']));else reactAI('He just wandered to the edge of the forest to explore and look around.',.2);}));break;}
  case 'prep':{const home=new THREE.Vector3(KS.pos.x,0,KS.pos.z);const [gx,gz]=gatherPoint(home);const pile=settleSpot();Q(...toStand(),A.walk(gx,gz,.3),A.anim('PickUp_Table',.85,{once:true,fade:.2}),A.fn(()=>holdBundle(Math.random()<.3?'stones':'logs')),A.walk(pile.x,pile.z,.4),A.fn(()=>{dropBundle(false);colonyInit().hours+=.4;think('🪵','Gathering what I need for '+nextPlan().replace(/^SETTLER:.*/,'the future').replace(/^a /,'the ')+'.');}));break;}
  case 'stargaze':Q(...toStand(),...jsdOut(),A.base('lie'),A.fn(()=>{KS.lookSkyUntil=T+40;}));break;
  case 'bench':Q(...sitBench());break;
  case 'wander':{const [x,z]=diskPointR(1,13);Q(...toStand(),A.walk(x,z),A.fn(faceCamera));break;}
  case 'visit':{const hs=people.filter(q=>q.spec.home&&!q.spec.homeShared);if(!hs.length)break;const q=pick(hs);const d=npcDoor(q);Q(...toStand(),A.walk(d.x+Rn(-.5,.5),d.z+Rn(-.5,.5),.3),A.fn(()=>{if(q.alive&&Math.hypot(q.g.position.x-KS.pos.x,q.g.position.z-KS.pos.z)<5&&q.life&&q.life.act!=='sleep'&&!q.held&&!q.air){useObject(q,'talk');}else think('🏠',pick([(q.spec.name||'They')+'\'s not home.','Nobody here. I\'ll come back.','Their lantern\'s out. Must be off somewhere.']));}));break;}
  case 'court':{const cr=romCrush();if(cr)court(cr,false);break;}
  case 'date':{const cr=romCrush();if(cr)romMoment(cr);break;}
  case 'career':pathWork();break;
  case 'heart':heartAct();break;
  case 'play':playAct();break;
  case 'carry':jcarryAct();break;
  case 'beach':bchJob('beach');break;
  case 'sail':bchJob('sail');break;
  case 'pursue':{const p=activePursuit();if(!p)break;const d=pursuitDef(p);const nm=CH.clips[d.anim]?d.anim:'Fixing_Kneeling';Q(...toStand(),A.walk(p.x+Rn(-.7,.7),p.z+Rn(-.7,.7),.3),A.fn(()=>facePoint(new THREE.Vector3(p.x,0,p.z))),A.anim(nm,6.5,{}),A.fn(()=>{const seen=present()&&camera.position.distanceTo(new THREE.Vector3(p.x,1,p.z))<26;if(seen&&!p.found){p.found=true;note('👀 You caught him working on something of his own: '+d.text);addNews('👀','You caught Job working on his own project: '+d.text+'.');}pursuitAdvance(p,Rn(.03,.06),seen);if(!p.done){if(!AI.fn||Math.random()<.6)think('🔨',pick(['Almost. Not yet.','This is mine. Just mine.','Nobody asked me to do this. That\'s the point.','Getting closer.']));else reactAI('He is working on his own project ('+d.text+'), alone, and thinking about it.',.2);}}));break;}
  case 'r_offer':{if(!RSTONE)break;const p=RSTONE.position;Q(...toStand(),A.walk(p.x+.9,p.z+.9,.3),A.fn(()=>facePoint(p)),A.base('kneel'),A.wait(2.5),A.fn(()=>{const f=new THREE.Mesh(new THREE.SphereGeometry(.06,6,4),new THREE.MeshStandardMaterial({color:LC(pick(['#ff7aa8','#ffd34d','#b88cff']))}));f.position.set(p.x+Rn(-.4,.4),gY(p.x,p.z)+.06,p.z+.5+Rn(-.2,.2));scene.add(f);if(chatterOK())think('🌸','For you. Like always.');}),A.base('stand'));break;}
  case 'r_pray':Q(...toStand(),A.fn(()=>{lookUp&&lookUp(4);}),A.g('pray'));break;
  case 'ruins':{if(!RUIN.pos)break;Q(...toStand(),A.walk(RUIN.pos.x+Rn(-2,2),RUIN.pos.z+Rn(-2,2),.6),A.g('lookaround'),A.fn(()=>{if(chatterOK())think('🏰',pick(['Why does this place feel like home?','I\'ve been here before. I know I have.','There\'s something here. Waiting for me.']));}));break;}
  case 'skate':{if(wetJobSkate())break;const R=LAKE.r*.6;const a=Math.random()*TAU;Q(...toStand(),A.walk(LAKE.pos.x+Math.cos(a)*R,LAKE.pos.z+Math.sin(a)*R,.4),A.walk(LAKE.pos.x-Math.cos(a)*R,LAKE.pos.z-Math.sin(a)*R,.4),A.fn(()=>{if(chatterOK())think('⛸️',pick(['Wheee— oh no— okay, okay, I\'m fine.','The whole lake is ICE!']));}));break;}
  case 'swim':{if(LAKE.frozen)break;if(wetJobDip())break;const R=LAKE.r*.55;const a1=Math.random()*TAU,a2=a1+Rn(1.5,3);const p1=[LAKE.pos.x+Math.cos(a1)*R,LAKE.pos.z+Math.sin(a1)*R],p2=[LAKE.pos.x+Math.cos(a2)*R,LAKE.pos.z+Math.sin(a2)*R];const sh=new THREE.Vector3(KS.pos.x-LAKE.pos.x,0,KS.pos.z-LAKE.pos.z);if(sh.lengthSq()<.01)sh.set(1,0,0);sh.setLength(LAKE.r+.9);
   Q(...toStand(),A.walk(p1[0],p1[1],.3),A.wait(Rn(3,6)),A.fn(jobDive),A.wait(7.5),A.walk(p2[0],p2[1],.3),A.wait(Rn(3,6)),A.fn(()=>{if(Math.random()<.5)jobDive();}),A.wait(5),A.walk(LAKE.pos.x+sh.x,LAKE.pos.z+sh.z,.3),A.fn(()=>{if(chatterOK())think('💧',pick(['That was exactly what I needed.','Cold. Good cold.','I could live in there. Well. Not really.']));S.needs.fun=Math.min(100,S.needs.fun+15);}));break;}
  case 'longwalk':{const [x,z]=edgePoint();Q(...toStand(),A.walk(x,z,.4),A.g('lookaround'),A.wait(3),A.fn(()=>{if(!AI.fn||Math.random()<.5)think('🌄',pick(['The edge of everything. It just… stops.','Quiet out here. Nobody watching. Well. Almost nobody.','I can see the whole camp from here. It looks so small.']));else reactAI('He walked all the way out to the far edge of the land, alone, and is looking back at the camp.',.3);}));break;}
  case 'flowers':doAct('pick_flowers');break;
  case 'pond':doAct('walk_to_pond');break;
  case 'run':doAct('run_around');break;
  case 'dance':doAct('dance');break;
  case 'forage':{const [x,z]=diskPointR(2,9);Q(...toStand(),A.walk(x,z),A.base('kneel'),A.wait(4),A.fn(()=>{S.needs.hunger=Math.min(100,S.needs.hunger+10+lifeInit().skills.foraging*.12);skillUp('foraging',.9);bodyAdd('dirt',.05);if((SNW.k||0)>.4)think('🌰',pick(['Rose hips under the snow. Sour, but they fill a corner.','A few nuts the squirrels forgot.']));else think('🫐',lifeInit().skills.foraging>50?pick(['Found the good berry bush. Knew it.','Mushrooms, berries, wild onion. Not bad.']):'Berries. Not a feast, but it helps.');}),A.base('stand'));break;}
  case 'pet':useObject(tlPetPick(pets),'pet');break;
  case 'ride':useObject(pick(mounts),'ride');break;
  case 'seat':useObject(pick(seats),'sit');break;
  case 'toy':useObject(pick(toys),'play');break;
  case 'talkp':useObject(pick(people),'talk');break;
  case 'armorOn':doAct('put_on_armor');break;
  case 'armorOff':doAct('take_off_armor');break;
  case 'project':{const has=re=>OBJ.list.some(o=>o.alive&&re.test(o.spec.name||''));const ideas=[];if(!has(/house|home|cabin|hut|cottage/i))ideas.push('he has no real home yet');if(!has(/garden/i))ideas.push('there is no garden');if(!has(/fish/i))ideas.push('he has never fished the pond');reactAI('He has some free time and feels '+(n.fun<50?'bored':'curious')+'. '+(ideas.length?'(He notices '+ideas.join(', ')+'.) ':'')+'Decide something a real person would want to do with an afternoon like this, maybe start a project and build it, or go do something. Say a short line about it.',0);break;}
 }
 try{jobAim(ch);}catch(e){}
}

/* ================= apples ================= */
const appleGeo=new THREE.SphereGeometry(.06,14,10);const appleMat=new THREE.MeshStandardMaterial({color:LC('#d22a20'),roughness:.32});
const stemMat=new THREE.MeshStandardMaterial({color:LC('#4a3020')});
function makeApple(){const g=new THREE.Group();const a=new THREE.Mesh(appleGeo,appleMat);a.scale.y=.92;a.castShadow=true;g.add(a);const s=new THREE.Mesh(new THREE.CylinderGeometry(.005,.005,.04,4),stemMat);s.position.y=.07;g.add(s);return g;}
const apples=[];
function dropApple(x,z){const r=Math.hypot(x,z);if(r>WR-1){x*=(WR-1)/r;z*=(WR-1)/r;}const m=makeApple();m.position.set(x,gY(x,z)+12,z);scene.add(m);apples.push({m,vel:new THREE.Vector3(Rn(-.2,.2),0,Rn(-.2,.2)),rest:false,claimed:false,hit:false});sfx('whoosh',.4);
 if(KS.mode==='normal'&&!KS.sleeping){attend(6);KS.nextAuto=Math.min(KS.nextAuto,T+2.5);}}
function updApples(dt){for(let i=apples.length-1;i>=0;i--){const a=apples[i];if(a.rest||a.held)continue;a.vel.y-=9.8*dt;a.m.position.addScaledVector(a.vel,dt);
 const gy=gY(a.m.position.x,a.m.position.z)+.055;
 if(!a.hit&&KS.mode==='normal'&&a.vel.y<0){const h=headWorld();const dx=a.m.position.x-h.x,dz=a.m.position.z-h.z,dy=a.m.position.y-h.y;if(dx*dx+dz*dz<.06&&Math.abs(dy)<.2){a.hit=true;a.vel.set(Rn(-1.5,1.5),2.6,Rn(-1.5,1.5));onBonk();}}
 if(a.m.position.y<gy){a.m.position.y=gy;if(Math.abs(a.vel.y)<.9){a.rest=true;a.vel.set(0,0,0);}else{a.vel.y*=-.35;a.vel.x*=.6;a.vel.z*=.6;sfxAt('bonk',.35,a.m.position);}}}}
function onBonk(){sfx('bonk');clearQ();lockAnim('Hit_Head',.8,{once:true,fade:.1});setEmotion('dizzy',2,10);KS.dizzyUntil=T+5;say(pick(['Ow! My head—','Hey! Who throws apples?!','…did the sky just attack me?']));addEvent('An apple fell out of the sky and bonked him on the head.');stat('bonks');reactAI('An apple the visitor dropped from the sky just bonked him on the head.',1.6);}
function claimApple(ap){ap.claimed=true;const p=ap.m.position;const dx=p.x-KS.pos.x,dz=p.z-KS.pos.z;const d=Math.hypot(dx,dz)||1;const tx=p.x-dx/d*.45,tz=p.z-dz/d*.45;
 Q(...toStand(),A.walk(tx,tz,.08),A.fn(()=>facePoint(p)),A.anim('PickUp_Table',.85,{once:true,fade:.2}),A.fn(()=>{if(apples.includes(ap)){ap.held=true;holdInHand({m:ap.m,baseScale:1});}}),A.fn(faceCamera),A.g('eat'),A.fn(()=>{finishEat(ap);}));}
function holdInHand(o){KS.carry=o;CH.bones.hand_r.updateWorldMatrix(true,false);const H=CH.bones.hand_r;H.attach(o.m);const M2=CH.rest.middle_01_r.wp;o.m.position.set(0,0,0);H.add(o.m);o.m.position.copy(CH.bones.middle_01_r.position).multiplyScalar(.6);o.m.position.z+=.05;}
function dropCarry(){const c=KS.carry;KS.carry=null;if(!c||!c.m)return;const w=new THREE.Vector3();c.m.getWorldPosition(w);scene.attach(c.m);c.m.position.copy(w);c.m.position.y=gY(w.x,w.z)+.06;c.m.rotation.set(0,0,0);if(c.onDrop)c.onDrop(c);else{const ap=apples.find(a=>a.m===c.m);if(ap){ap.held=false;ap.rest=false;ap.claimed=false;ap.vel.set(0,0,0);}}}
function finishEat(ap){const i=apples.indexOf(ap);if(i>=0)apples.splice(i,1);if(ap.m.parent)ap.m.parent.remove(ap.m);if(KS.carry&&KS.carry.m===ap.m)KS.carry=null;
 const n=S.needs;n.hunger=Math.min(100,n.hunger+22);n.energy=Math.min(100,n.energy+8);n.comfort=Math.min(100,n.comfort+6);setEmotion('happy',2,70);stat('apples');addEvent('He ate an apple that fell from the sky.');
 if(!reactAI('He just ate an apple the visitor dropped into the meadow for him.',.2))say(pick(['Mm. Not bad at all.','Okay, that hit the spot.','Thanks for that.']));}

/* ================= physics: drag / throw ================= */
const ray=new THREE.Raycaster();const ndc=new THREE.Vector2();
const dragPlane=new THREE.Plane();
let recentThrows=[];let holdHist=[];
function startHold(){startHold0();KS.holdSky=false;KS.farHold=false;carryBegin('job');}
function startHold0(){
 if(KS.carry)dropCarry();if(KS.riding)dismount(true);if(KS.fight)KS.fight=null;
 const wasSleeping=KS.sleeping;const was=KS.mode;
 clearQ();KS.sleeping=false;KS.seat=null;KS.mode='held';KS.heldMaxH=0;KS.getUpAt=0;
 const neck=new THREE.Vector3();CH.bones.neck_01.updateWorldMatrix(true,false);neck.setFromMatrixPosition(CH.bones.neck_01.matrixWorld);
 if(was==='air')neck.copy(K.anchor.position).add(new THREE.Vector3(0,.55,0));
 KS.grab.copy(neck);KS.grabT.copy(neck);KS.gv.set(0,0,0);{KS.farHold=false;const al=neck.y-gY(neck.x,neck.z);SPACE.h=al>8?al:0;KS.spaceFall=false;KS.zeroG=false;KS.holdPy=null;$('#spaceDown').classList.remove('show');}KS.pgv.set(0,0,0);KS.sw={x:0,z:0,vx:0,vz:0};
 const n=new THREE.Vector3();camera.getWorldDirection(n);n.y=0;n.normalize().negate();dragPlane.setFromNormalAndCoplanarPoint(n,neck);
 userAct();stat('pickups');sfx('whoosh',.5);
 KS.heldT=T;KS.carriedAsleep=false;KS.placed=false;try{carryPickup(wasSleeping);}catch(e){}
}
function moveHoldHigh(px,py){ndc.set(px/innerWidth*2-1,-(py/innerHeight)*2+1);ray.setFromCamera(ndc,camera);const p=new THREE.Vector3();
 {const gh=ray.intersectObject(ground,false)[0];if(gh&&SPACE.h<=8&&Math.hypot(gh.point.x,gh.point.z)>WR+6&&mountainAt(gh.point.x,gh.point.z)){p.copy(gh.point);p.y+=2.6;KS.farHold=true;KS.holdPy=py;KS.grabT.copy(p);const now=performance.now();holdHist.push({t:now,p:p.clone()});while(holdHist.length>2&&now-holdHist[0].t>220)holdHist.shift();return;}}
 if(!ray.ray.intersectPlane(dragPlane,p))return;bchHold(p,WR);KS.holdPy=py;p.y=SPACE.h>8?gY(p.x,p.z)+SPACE.h:clamp(p.y,gY(p.x,p.z)+1.5,gY(p.x,p.z)+8);KS.grabT.copy(p);const now=performance.now();holdHist.push({t:now,p:p.clone()});while(holdHist.length>2&&now-holdHist[0].t>220)holdHist.shift();}
function releaseHoldNow(){if(hasRitual('brace'))KS.gv.multiplyScalar(.75);{const al=KS.grab.y-gY(KS.grab.x,KS.grab.z);KS.zeroG=al>140;KS.spaceFall=al>25&&!KS.zeroG;if(KS.zeroG){KS.zgT=T;DS.zgSaid=0;}}KS.holdPy=null;const v=KS.gv.clone().multiplyScalar(.35);const now=performance.now();const last=holdHist[holdHist.length-1];if(last&&now-last.t<110){let s0=holdHist[0];for(const h of holdHist){if(last.t-h.t<=100){s0=h;break;}}const dtt=(last.t-s0.t)/1000;if(dtt>.016){v.addScaledVector(last.p.clone().sub(s0.p).divideScalar(dtt),.65);}}else v.multiplyScalar(.5);holdHist=[];if(v.length()>14)v.setLength(14);if(v.length()<1)v.multiplyScalar(.3);const c=KS.grab.clone().add(new THREE.Vector3(0,-.57,0).applyEuler(new THREE.Euler(KS.sw.x,0,KS.sw.z)));
 KS.mode='air';KS.vel.copy(v);KS.bounced=false;KS.launch=false;K.anchor.position.copy(c);KS.tum.set(KS.sw.x,0,KS.sw.z);
 const sp=v.length();KS.spin.set(v.z*.9+Rn(-1,1)*sp*.15,Rn(-1,1)*sp*.2,-v.x*.9+Rn(-1,1)*sp*.15);KS.throwSpeed=sp;if(sp>4){recentThrows.push(T);stat('throws');sfx('whoosh',.9);}}
function stepHeld(h){const k=CARRY.on?190:90,c=2*Math.sqrt(k)*.85;const g=KS.grab,gt=KS.grabT,v=KS.gv;
 v.x+=((gt.x-g.x)*k-v.x*c)*h;v.y+=((gt.y-g.y)*k-v.y*c)*h;v.z+=((gt.z-g.z)*k-v.z*c)*h;g.addScaledVector(v,h);
 const ax=clamp((v.x-KS.pgv.x)/h,-45,45),az=clamp((v.z-KS.pgv.z)/h,-45,45);KS.pgv.copy(v);
 const s=KS.sw,L=.95,w2=9.8/L,dmp=2.6;s.vz+=(-w2*Math.sin(s.z)-ax/L*Math.cos(s.z)-dmp*s.vz)*h;s.vx+=(-w2*Math.sin(s.x)+az/L*Math.cos(s.x)-dmp*s.vx)*h;s.z=clamp(s.z+s.vz*h,-1.25,1.25);s.x=clamp(s.x+s.vx*h,-1.25,1.25);}
function updHeld(dt){carryJobTick(dt);let rem=Math.min(dt,.1);while(rem>1e-5){const h=Math.min(rem,1/180);rem-=h;stepHeld(h);}const g=KS.grab,s=KS.sw;
 K.anchor.position.copy(g);K.swing.rotation.set(s.x,0,s.z);K.root.position.y=-1.52;
 const hgt=g.y-gY(g.x,g.z);KS.heldMaxH=Math.max(KS.heldMaxH,hgt);
 if(hgt>4&&!KS.saidHigh){KS.saidHigh=true;if(carryMaySpeak(.3)){say(pick(carryTier()===0?['Whoa, that\'s high.','Okay, don\'t drop me. Or do. Gently.','The view up here, though.']:['Look at this view.','You can see the whole land from up here.','Ha. Bird\'s-eye view.']));}}if(hgt<3)KS.saidHigh=false;}
function updAir(dt){if(KS.zeroG){zeroGTick(dt);return;}KS.vel.y-=(KS.spaceFall?24:10.5)*dt;KS.vel.multiplyScalar(Math.pow(.995,dt*60));const a=K.anchor.position;a.addScaledVector(KS.vel,dt);
 const r=Math.hypot(a.x,a.z),RW=KS.farHold?WR+130:WR-1;if(r>RW&&!KS.farHold&&BCH.ok&&bchU(a.x,a.z)>WR*.6){if(r>WR){const ox=a.x,oz=a.z;if(bchHold(a,WR)&&KS.vel.x*(a.x-ox)+KS.vel.z*(a.z-oz)<0){KS.vel.x*=-.4;KS.vel.z*=-.4;}if(a.y<COAST.y+.2&&KS.vel.y<0&&bchSea(a.x,a.z)){bchJobFall();return;}}}else if(r>RW){const nx=a.x/r,nz=a.z/r;const vd=KS.vel.x*nx+KS.vel.z*nz;if(vd>0){KS.vel.x-=2*vd*nx*.8;KS.vel.z-=2*vd*nz*.8;}a.x=nx*RW;a.z=nz*RW;}
 KS.tum.addScaledVector(KS.spin,dt);K.swing.rotation.set(KS.tum.x,KS.tum.y,KS.tum.z);K.root.position.y=-.95;
 const gy=gY(a.x,a.z);
 if(inLake(a.x,a.z,.2)&&KS.vel.y<0){if(LAKE.frozen){if(a.y<LAKE.m.position.y+.6){a.y=LAKE.m.position.y+.03;land(Math.min(3,-KS.vel.y*.4));return;}}else if(a.y<LAKE.m.position.y+.2){lakeLand();return;}}
 if(Math.hypot(a.x-POND.pos.x,a.z-POND.pos.z)<POND.r&&a.y<gy+.6&&KS.vel.y<0){splashLand();return;}
 if(KS.spaceFall&&a.y<gy+.55&&KS.vel.y<0){spaceLand();return;}
 if(a.y<gy+.55&&KS.vel.y<0){const impact=-KS.vel.y+Math.hypot(KS.vel.x,KS.vel.z)*.3;
  if(impact>7.5&&!KS.bounced){KS.bounced=true;KS.vel.y=-KS.vel.y*.3;KS.vel.x*=.55;KS.vel.z*=.55;KS.spin.multiplyScalar(.5);a.y=gy+.55;dust(new THREE.Vector3(a.x,gy,a.z),12);sfx('thud',.7);return;}
  land(impact);}}
function lakeLand(){KS.spaceFall=false;KS.farHold=false;const a=K.anchor.position;KS.pos.set(a.x,0,a.z);KS.swimming=true;KS.swimT=T;KS.diveT=T-.3;KS.swP=0;for(let i=0;i<30;i++)emit('drop',new THREE.Vector3(a.x,LAKE.m.position.y+.1,a.z),new THREE.Vector3(Rn(-2.4,2.4),Rn(2.5,5.5),Rn(-2.4,2.4)),Rn(.6,1.2),.09,'#cfe9ff',0,.97);sfx('splash');KS.mode='normal';K.swing.rotation.set(0,0,0);KS.tum.set(0,0,0);KS.base='stand';KS.cur=null;faceCamera();KS.yaw=KS.yawT;S.needs.comfort=Math.max(0,S.needs.comfort-8);setEmotion('surprised',2,40);setTimeout(()=>say(pick(SWIM_LINES.dropped)),2600);addEvent('The god dropped him into the deep lake. He went under, came up spluttering, and swam.');stat('splashes');reactAI('The god just dropped him into the deep lake far from camp. He went all the way under and came up spluttering.',2.2);}
function splashLand(){KS.spaceFall=false;const a=K.anchor.position;const d=new THREE.Vector3(a.x-POND.pos.x,0,a.z-POND.pos.z).setLength(POND.r+.6);KS.pos.set(POND.pos.x+d.x,0,POND.pos.z+d.z);
 for(let i=0;i<24;i++)emit('drop',new THREE.Vector3(a.x,POND.pos.y+.1,a.z),new THREE.Vector3(Rn(-2,2),Rn(2,4.5),Rn(-2,2)),Rn(.6,1.1),.08,'#bfe4ff',0,.97);sfx('splash');
 KS.mode='normal';K.swing.rotation.set(0,0,0);KS.tum.set(0,0,0);KS.base='stand';KS.cur=null;faceCamera();KS.yaw=KS.yawT;
 S.needs.comfort=Math.max(0,S.needs.comfort-12);setEmotion('annoyed',2,50);say(pick(['…I am SOAKED.','Really? The pond?','Pfft— ugh, there was a frog in there.']));addEvent('The visitor threw him into the pond. He climbed out soaking wet.');stat('splashes');reactAI('The visitor just threw him into the pond and he climbed out soaking wet.',1.8);}
function land(impact){const a=K.anchor.position;KS.pos.set(a.x,0,a.z);dust(new THREE.Vector3(a.x,gY(a.x,a.z),a.z),impact>4?14:6);sfx('thud',clamp(impact/8,.3,1));
 const tilt=Math.abs(wrapA(KS.tum.x))+Math.abs(wrapA(KS.tum.z));KS.tx=wrapA(KS.tum.x)*.3;KS.tz=wrapA(KS.tum.z)*.3;KS.tum.set(0,0,0);
 KS.mode='normal';K.swing.rotation.set(0,0,0);K.root.position.y=0;faceCamera();KS.yaw=KS.yawT;
 const gentle=(KS.placed&&!KS.launch)||(impact<3.6&&tilt<1.4&&!KS.launch);KS.placed=false;const many=recentThrows.filter(t=>T-t<120).length;if(gentle&&CH.clips.Jump_Land)lockAnim('Jump_Land',.55,{once:true,fade:.08});
 if(KS.launch){KS.mode='fallen';KS.getUpAt=T+2.8;KS.launch=false;
  setTimeout(()=>{setEmotion('angry',2,90);say(pick(['…Was that really necessary?','I can smell my own hair burning.','Okay. Ow. Rude.']));reactAI('The visitor just struck him with a lightning bolt from the sky. It blasted him off his feet and singed him. He is shaken and upset.',1.4);},800);return;}
 if(gentle){KS.base='stand';KS.cur=null;lockAnim('Jump_Land',1.1,{once:true,fade:.1});const wasAsleep=KS.carriedAsleep;KS.carriedAsleep=false;
  try{carryLanded(KS.throwSpeed>4);}catch(e){}if(wasAsleep&&routine().ph==='night'){setTimeout(()=>{if(KS.mode==='normal'&&!KS.cur)Q(A.base('lie'),A.fn(()=>{KS.sleeping=true;}));},1400);}return;}
 try{carryHard();}catch(e){}
 KS.mode='fallen';KS.getUpAt=T+Rn(1.1,1.9);stat('hardLandings');if(impact>15)KS.limpUntil=T+35;
 try{throwReact(impact,many);}catch(e){}
 S.needs.comfort=Math.max(0,S.needs.comfort-1.5);}
const THROW_LINES={soft:[['Whoa… the sky is spinning.','Which way is up?','Okay. Okay. Ground. Good.'],['Wheee— okay.','Ha. Fine. That was kind of fun.','Every time. Every single time.'],['Again!','Woo! Okay, that was fun.','Best view in the land.','Ha! I think I\'m getting good at landing.']],
 hard:[['Ow.','…ow. Okay. I\'m okay.','Note to self: grass is not soft.'],['Oof. Still in one piece.','Ha— ow. Worth it.','That one rattled my teeth.'],['HA. Okay, that was a big one.','Again? …Maybe in a minute.','Ten out of ten. Ow.']],
 lots:['Okay… the world\'s spinning. Give me a second.','Woo… so dizzy.','Which one of you is the real sky?','Hold on, hold on, let the ground stop moving.']};
const THROW_RX=/(thr[eo]w|thrown|toss|flick|fling|flung|slam|hurl|like a toy|like a pebble|into the ground|kept throwing|carr(y|ied|ies) me|picks? me up|picked me up)/i;
function throwAmnesty(){if(mem.amnesty>=1)return;mem.amnesty=1;const rx=THROW_RX;
 try{const g=godInit(),st=mem.stats||{};const refund=Math.min(25,((st.throws||0)*1.2+(st.hardLandings||0)*3+(st.flicks||0)+(st.lifts||0)*.3)*.5);if(g.trust<60)g.trust=Math.min(60,g.trust+refund);if(g.view&&rx.test(g.view))g.view='';}catch(e){}
 try{const L=lifeInit();L.grudges=(L.grudges||[]).filter(g=>!(g.who==='god'&&rx.test(g.what||'')));}catch(e){}
 const ev=mem.events||[];let kept=0;mem.events=ev.slice().reverse().filter(e=>{if(!rx.test(e.text||''))return true;kept++;return kept<=1;}).reverse();
 try{const C=carryC();C.c=Math.max(C.c,30);}catch(e){}if(typeof S.friendship==='number'&&S.friendship<15)S.friendship=Math.min(15,S.friendship+6);}
function throwReact(impact,many){const tier=carryTier();const C=carryC();
 if(many>=6&&tier<2){setEmotion('dizzy',2,20);KS.dizzyUntil=T+6;if(carryMaySpeak(.6))say(pick(THROW_LINES.lots));}
 else if(impact>12){setEmotion(tier>=2?'amused':'dizzy',1,12);KS.dizzyUntil=T+3;if(carryMaySpeak(.6))say(pick(THROW_LINES.hard[tier]));}
 else{setEmotion(tier>=1?'amused':'dizzy',1,12);KS.dizzyUntil=T+3;if(carryMaySpeak(.5))say(pick(THROW_LINES.soft[tier]));}
 if(tier>=1)S.needs.fun=Math.min(100,S.needs.fun+5);
 if(NOW()-(mem.throwLogT||0)>20*6e4){mem.throwLogT=NOW();}}
function updFallen(){if(KS.getUpAt&&T>KS.getUpAt+1.7){KS.mode='normal';KS.getUpAt=0;KS.base='stand';clearQ();Q(A.wait(.3),A.fn(faceCamera));}}

/* ================= lightning ================= */
const boltGeo=new THREE.CylinderGeometry(1,1,1,5);const boltMat=new THREE.MeshBasicMaterial({color:new THREE.Color(3.2,3.5,4.2),toneMapped:false,transparent:true});
const bolts=[];const scorches=[];
function seg(g,a,b,r){const len=a.distanceTo(b);const m=new THREE.Mesh(boltGeo,boltMat);m.scale.set(r,len,r);m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(UP,b.clone().sub(a).normalize());g.add(m);}
function strike(x,z,ambient){
 const gy=gY(x,z);const g=new THREE.Group();const pts=[];const sx=x+Rn(-6,6),sz=z+Rn(-6,6);
 for(let i=0;i<=16;i++){const f=i/16;const j=(i&&i<16)?(1-f*.5)*1.3:0;pts.push(new THREE.Vector3(lerp(sx,x,f)+Rn(-j,j),lerp(48,gy,f),lerp(sz,z,f)+Rn(-j,j)));}
 for(let i=0;i<16;i++)seg(g,pts[i],pts[i+1],.07);
 for(let b=0;b<3;b++){let p=pts[3+Math.floor(Math.random()*9)].clone();for(let k=0;k<4;k++){const q=p.clone().add(new THREE.Vector3(Rn(-2,2),-Rn(1.5,3),Rn(-2,2)));seg(g,p,q,.035);p=q;}}
 scene.add(g);bolts.push({g,life:.38});W.flash=1.2;boltLight.position.set(x,gy+3,z);boltLight.intensity=60;sfx('thunder',ambient?.5:1);
 if(ambient)return;
 const sc=new THREE.Mesh(new THREE.CircleGeometry(.9,20),new THREE.MeshBasicMaterial({color:0x0a0806,transparent:true,opacity:.7,depthWrite:false}));gLay(sc,x,z);sc.position.set(x,gy+.03,z);scene.add(sc);scorches.push({m:sc,life:40});
 for(let i=0;i<10;i++)emit('puff',new THREE.Vector3(x+Rn(-.3,.3),gy+.1,z+Rn(-.3,.3)),new THREE.Vector3(Rn(-.4,.4),Rn(.6,1.4),Rn(-.4,.4)),Rn(1.5,2.6),Rn(.3,.5),'#555555',.5,.97);
 for(let i=0;i<14;i++)emit('spark',new THREE.Vector3(x,gy+.2,z),new THREE.Vector3(Rn(-3,3),Rn(1,4),Rn(-3,3)),Rn(.3,.7),.1,'#fff2c0',0,.9);
 userAct();stat('zaps');
 OBJ.list.forEach(o=>{if(o.alive&&Math.hypot(o.g.position.x-x,o.g.position.z-z)<2.2){damageObj(o,99,'lightning');}});
 try{npcWitness(new THREE.Vector3(x,0,z),'bolt');}catch(e){}
 const kp=KS.mode==='held'?KS.grab:KS.pos;const d=Math.hypot(kp.x-x,kp.z-z);try{if(!ambient){if(d<2.1)cruelty('bolt',28);else startle(x,z);}}catch(e){}
 if(d<2.1){KS.sleeping=false;if(KS.carry)dropCarry();if(KS.riding)dismount(true);clearQ();KS.fight=null;
  const c=KS.mode==='air'||KS.mode==='held'?K.anchor.position.clone():bodyCenter();
  KS.mode='air';K.anchor.position.copy(c);const dir=new THREE.Vector3(kp.x-x,0,kp.z-z);if(dir.lengthSq()<.01)dir.set(Rn(-1,1),0,Rn(-1,1));dir.normalize();
  KS.vel.set(dir.x*3,6.2,dir.z*3);KS.spin.set(Rn(-5,5),Rn(-3,3),Rn(-5,5));KS.tum.set(0,0,0);KS.bounced=false;KS.launch=true;
  S.char=1;S.needs.comfort=Math.max(0,S.needs.comfort-25);addFriend(-6);setEmotion('scared',3,6);say(pick(['AAAH—!','WHAT THE—','Aaah— ZAP!']));
  addEvent('The visitor struck him with lightning. It blasted him into the air and singed him.');}
 else if(d<6){if(KS.mode==='normal'){wake(false);clearQ();lockAnim('Hit_Chest',.5,{once:true,fade:.1});attend(10);}
  setEmotion('scared',2,25);addFriend(-1);say(pick(['WHOA! That was close!','Hey! Watch where you point that!','Was that… aimed at me?']));
  addEvent('Lightning struck the meadow right next to him.');reactAI('A lightning bolt just struck the ground a few steps away from him. The visitor controls the weather.',1.6);}
 else if(KS.mode==='normal'&&!KS.sleeping){attend(6);}
}

/* ================= visitor interactions ================= */
let pokes=[],pats=[];
function refuses(what){const g=godInit();const n=S.needs;let p=0;
 if(g.trust<15)p=.7;else if(g.trust<25)p=.5;else if(g.trust<40)p=.22;else if(g.trust<52)p=.06;
 if(n.energy<15||n.hunger<12)p+=.25;const e=emotion().name;if(/angry|furious|heartbroken|despair/.test(e))p+=.2;
 if(Math.random()>=Math.min(.85,p))return false;
 attend(8);Q(A.g(pick(['shake','shrug'])));stat('refusals');if(!AUTO.owed&&Math.random()<.45)AUTO.owed={what:what,opposite:false,t:T+Rn(45,100)};
 if(!reactAI('The god (visitor) wanted him to '+what+', and he decided NOT to do it right now. Say why, honestly, given how he feels about them (trust '+Math.round(g.trust)+'/100).',.1))say(pick(g.trust<25?["No. Not for you.","Why should I?","Do it yourself.","…No."]:["Not right now.","Eh, I'd rather not.","Give me a minute, okay?","Maybe later."]));
 return true;}
function interact(kind){
 userAct();if(KS.mode!=='normal')return;const asleep=KS.sleeping;
 if((kind==='highfive'||kind==='dance'||kind==='pat')&&!asleep&&refuses(kind==='pat'?'let them pat him':kind==='dance'?'dance for them':'high-five them'))return;
 if(kind==='talk'){attend(60);$('#msg').focus();if(asleep)wake(false);return;}
 if(kind==='armor'){if(ARMOR.busy)return;if(ARMOR.on){clearQ();doAct('take_off_armor');say(pick(['Ahh, that feels better.','Finally. This stuff weighs a ton.','Okay, okay, armor off.']));}else{clearQ();doAct('put_on_armor');say(pick(['Suiting up!','Alright, back in the tin can.','Gear on.']));}return;}
 if(kind==='pat'){pats=pats.filter(t=>T-t<60);pats.push(T);sfx('pop');
  if(asleep){KS.sleeping=false;clearQ();Q(A.base('stand'),A.g('nod'));setEmotion('sleepy',1,30);say(pick(['Mm…? Oh. Hey.','Five more minutes…']));return;}
  if(pats.length>5){setEmotion('annoyed',1,20);say(pick(["Okay, okay. I'm not a dog.","Alright, that's plenty."]));Q(A.g('shake'));return;}
  S.needs.social=Math.min(100,S.needs.social+5);addFriend(pats.length<=2?1.2:.3);stat('pats');attend(20);
  if(S.friendship<0){setEmotion('annoyed',1,20);Q(A.g('shrug'));say(pick(["Don't think a pat fixes everything.","…Hmph."]));}
  else if(S.friendship<15){setEmotion('embarrassed',1,25);Q(A.g('nod'));say(pick(['Oh. Uh— thanks.','Heh. Okay.']));}
  else{setEmotion('happy',2,40);Q(A.g('nod'));if(!reactAI('The visitor gave him a friendly pat.',.2))say(pick(['Heh. I needed that.',"You're alright, you know that?"]));}return;}
 if(kind==='flower'){if(asleep)wake(false);const g=stat('flowers');S.needs.social=Math.min(100,S.needs.social+6);S.needs.fun=Math.min(100,S.needs.fun+3);addFriend(g<=3?4:1.2);sfx('sparkle');
  setEmotion('touched',2,90);hearts(8);clearQ();Q(...toStand(),A.anim('Interact',1.6,{once:true}),A.g('nod'));attend(30);addEvent('The visitor gave him a flower.');
  if(!reactAI('The visitor just picked a flower and gave it to him.',.3))say(pick(['For me? …Thank you. Really.',"Huh. Nobody's given me a flower before.","I'll keep this one."]));return;}
 if(kind==='poke'){pokes=pokes.filter(t=>T-t<25);pokes.push(T);stat('pokes');sfx('pop');
  if(asleep){KS.sleeping=false;clearQ();Q(A.base('stand'));setEmotion('annoyed',2,40);say(pick(['HUH— what?! …Seriously?','I was sleeping…']));return;}
  clearQ();lockAnim('Hit_Chest',.45,{once:true,fade:.08});attend(15);
  if(pokes.length<=1){setEmotion('curious',1,15);say(pick(['Yes?','Hm? What is it?','Hey.']));}
  else if(pokes.length<=3){setEmotion('amused',1,15);say(pick(['Okay, what.','Can I help you?','Ha. Stop it.']));}
  else if(pokes.length<=5){setEmotion('annoyed',2,40);say(pick(['Alright, cut it out.','Poke me one more time…']));addFriend(-.5);}
  else{setEmotion('angry',2,60);addFriend(-2);say(pick(['ENOUGH with the poking!','I swear—']));if(pokes.length===6)reactAI('The visitor will not stop poking him. Six pokes in a row.',.8);}return;}
 if(kind==='highfive'){if(asleep)wake(false);clearQ();Q(...toStand(),A.g('highfive'));addFriend(.8);setEmotion('happy',2,30);setTimeout(()=>{const p=new THREE.Vector3();CH.bones.hand_r.getWorldPosition(p);for(let i=0;i<8;i++)emit('spark',p,new THREE.Vector3(Rn(-1.5,1.5),Rn(-.5,2),Rn(-1.5,1.5)),.5,.08,'#fff2c0',0,.9);sfx('clap');say(pick(['Yeah!','Up top!','Heh, nice.']));},(plannedBase()!=='stand'?1300:0)+800);return;}
 if(kind==='dance'){if(asleep)wake(false);clearQ();doAct('dance');setEmotion('joyful',2,40);if(!reactAI('The visitor asked him to dance, and he started dancing.',.2))say(pick(["Oh, we're dancing? Okay!","Don't laugh at my moves.","Alright, alright!"]));return;}
}

