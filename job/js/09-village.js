/* ================= his soul: prayers, faith, beliefs, ambitions, aging, generations and reckonings ================= */
function soul(){const L=lifeInit();if(!L.soul)L.soul={prayers:[],faith:{tests:0,endured:0,answered:0,ignored:0,twisted:0,path:'unsure',lastPath:'unsure'},opinions:[],goals:[],letters:[],lastReflect:0,lastLetter:NOW(),nextPrayer:NOW()+Rn(1.5,4)*36e5,lineage:[],ageBase:22,shrine:false};return L.soul;}
function heirName(){return S.name||mem.name||'Job';}
const PATH_TXT={devoted:'devoted: he believes the god is good, even when it hurts',trusting:'trusting, mostly',unsure:'unsure what the god even is',doubting:'doubting: he wonders if the god cares at all',bitter:'bitter: he believes the god is cruel or careless',rebel:'defiant: he refuses to bow and says so out loud',unbeliever:'an unbeliever: he has decided nothing up there deserves prayer'};
function faithPath(){const g=godInit(),f=soul().faith;const t=g.trust,a=g.awe;let p;
 if(t>=72&&a>=35)p='devoted';else if(t>=56)p='trusting';else if(t<18&&a<40)p='unbeliever';else if(t<26)p=(f.twisted+f.tests>=2)?'rebel':'bitter';else if(t<44)p='doubting';else p='unsure';
 if(p!==f.lastPath){const old=f.lastPath;f.lastPath=p;f.path=p;if(mem.born&&NOW()-mem.born>36e5){addEvent(heirName()+'\'s faith changed: now '+p+'.');verse('And '+heirName()+' became '+({devoted:'devoted to the god',trusting:'trusting of the god',unsure:'uncertain',doubting:'full of doubt',bitter:'bitter toward the god',rebel:'defiant before the god',unbeliever:'an unbeliever'})[p]+'.','');}}
 return p;}
function verse(text,reading){const L=lifeInit();L.book.push({t:NOW(),k:null,text,reading:reading||''});if(L.book.length>600)L.book.splice(0,L.book.length-600);saveSoon();}
/* ---------- prayers ---------- */
const PRAY={rain:{label:'rain',ans:'rain'},heal:{label:'healing'},food:{label:'food'},love:{label:'someone to love'},safety:{label:'protection'},sign:{label:'a sign that you are real'},child:{label:'a child'},peace:{label:'peace'},forgive:{label:'forgiveness'}};
const PRAY_CANNED={rain:['Please. Rain. The garden is dying and so am I, a little.','If you\'re up there, send rain. Just this once.'],heal:['I\'m sick and I\'m scared. Make it stop. Please.','Heal me. I don\'t ask for much.'],food:['There\'s nothing left to eat. Help me.','Give us food. Anything.'],
 love:['I\'m tired of being alone out here. Send someone. Anyone kind.','Is it too much to ask for someone to share this with?'],safety:['Keep that thing away from me. Please.','Protect us. I can\'t do it alone.'],sign:['If you\'re real, show me. Just once. A sign.','Are you even there? Prove it.'],child:['We want a child. Bless us with one.','Let us be a family.'],peace:['Just give me one quiet day. Please.','Let tomorrow be easier.'],forgive:['Forgive me for what I said. I didn\'t mean it. Mostly.','I\'m sorry. Don\'t turn away from me.']};
function openPrayer(){return soul().prayers.find(p=>p.status==='open');}
function prayerNeed(){const n=S.needs,L=lifeInit(),C=campState(),b=L.body;const dry=(NOW()-L.lastRain)/864e5;const ppl=people();const partner=ppl.find(o=>/wife|husband|partner|lover|girlfriend|boyfriend/i.test(o.spec.relationship||''));const path=faithPath();
 const opts=[];const add=(k,w)=>opts.push([k,w]);
 if(S.health<55||b.sick>35)add('heal',6);if(dry>2.5||C.garden.growth<.6&&NOW()-(C.garden.watered||0)>864e5)add('rain',dry>2.5?5:1.5);if(n.hunger<40&&C.food+C.fish+C.meals<2&&fdState()<2)add('food',5);
 if(OBJ.list.some(o=>o.alive&&o.hostile))add('safety',6);if(!partner&&n.social<55&&jobAge()>=19)add('love',2.2);if(partner&&!ppl.some(o=>/son|daughter/.test(o.spec.relationship||''))&&!bnJobDue())add('child',1.6);
 if(path==='doubting'||path==='unsure')add('sign',2.5);if(lifeInit().grudges.some(g=>g.who==='god'&&grudgeLeft(g)>2))add('forgive',.6);add('peace',1);
 let tot=opts.reduce((a,x)=>a+x[1],0),r=Math.random()*tot;for(const [k,w] of opts){r-=w;if(r<=0)return k;}return 'peace';}
async function makePrayer(){const s=soul(),path=faithPath();if(openPrayer()||path==='unbeliever'||S.dead)return;const kind=prayerNeed();let text=null;
 if(AI.fn){try{const r=await AI.fn(buildPrompt('none',{})+`\n${heirName()} kneels to pray to the god in the sky. He is asking for: ${PRAY[kind].label}. Write his prayer: one or two short spoken sentences in his own voice, honest to how he feels about the god right now (${PATH_TXT[path]}). ${path==='rebel'||path==='bitter'?'He may pray with anger or bargaining. ':''}Return only the prayer.`,{modelTier:'quick',cache:false});text=r&&cutNice(String(r.text||'').replace(/^["“]|["”]$/g,'').trim(),240);}catch(e){}}
 if(!text)text=pick(PRAY_CANNED[kind]);const p={id:Date.now(),t:NOW(),kind,text,status:'open',due:NOW()+20*36e5};s.prayers.push(p);if(s.prayers.length>40)s.prayers.shift();
 addEvent(heirName()+' prayed for '+PRAY[kind].label+'.');addDiary('I prayed for '+PRAY[kind].label+'.');
 if(KS.mode==='normal'&&!KS.sleeping){clearQ();Q(...toStand(),A.base('kneel'),A.fn(()=>{lookUp(6);if(present())say(text);}),A.wait(6),A.base('stand'));}
 try{wishOpen('job',p);}catch(e){}saveSoon();}
function answerPrayer(id,how,deed){const s=soul(),p=s.prayers.find(x=>x.id==id);if(!p||p.status!=='open')return;const C=campState(),L=lifeInit(),f=s.faith;const nm=heirName();
 const P=new THREE.Vector3(KS.pos.x,0,KS.pos.z);let result='';
 if(how==='ignore'){p.status='ignored';f.ignored++;godShift(-5,0);try{cruelty('ignored',4);}catch(e){}addGrudge('god','was silent when he prayed for '+PRAY[p.kind].label,1.4);verse('And '+nm+' prayed for '+PRAY[p.kind].label+', and the heavens were silent.','And he waited, and nothing came.');reactAI(`He prayed for ${PRAY[p.kind].label} and the god chose to ignore him. Nothing happened.`,1,true);faithPath();saveSoon();return;}
 const twist=how==='twist';p.status=twist?'twisted':'answered';if(twist)f.twisted++;else f.answered++;
 if(deed)result=deed;else switch(p.kind){
  case 'rain':setWeather(twist?'flood':'rain');result=twist?'The rain came, and did not stop. The meadow flooded.':'The rain came.';break;
  case 'heal':S.health=100;L.body.sick=0;hearts(8);if(twist){const v=pick(people());if(v){v.spec.sickUntil=NOW()+2*864e5;result='He was healed, but the sickness passed to '+(v.spec.name||'another')+'.';}else{L.body.scars.length<6&&addScar('the god\'s healing');result='He was healed, but it left a mark on him.';}}else result='He was healed.';break;
  case 'food':C.food+=10;C.fish+=4;if(!twist)fdGift(1);for(let i=0;i<4;i++)dropApple(P.x+Rn(-2,2),P.z+Rn(-2,2));updCampVisuals();if(twist){bodyAdd('sick',45);result='Food fell from the sky. Some of it was rotten, and it made him sick.';}else result='Food fell from the sky.';break;
  case 'love':{const fem=true;const spec=twist?{category:'person',name:pick(['Lysa','Vera','Mira','Selene']),gender:'female',age_stage:'adult',personality:'charming, beautiful, secretly cruel and manipulative',relationship:'stranger'}:{category:'person',name:pick(['Elena','Rose','Ada','Clara','Maren','Liv']),gender:'female',age_stage:'adult',personality:'kind, funny, curious, a little shy',relationship:'stranger'};
   spawnObject(spec,new THREE.Vector3(P.x+Rn(3,5),0,P.z+Rn(3,5)),{by:'world'});result=twist?'Someone came. She is beautiful. She is not kind.':'Someone came to the meadow.';break;}
  case 'safety':{const hs=OBJ.list.filter(o=>o.alive&&o.hostile);hs.forEach((o,i)=>setTimeout(()=>strike(o.g.position.x,o.g.position.z),i*500));if(twist){C.wood=0;C.garden.growth=.05;updCampVisuals();result='The threat was struck down, and the lightning burned his woodpile and garden too.';}else result='The god struck the threat down.';break;}
  case 'sign':{const n=twist?2:4;for(let i=0;i<n;i++){const a=i/n*TAU;setTimeout(()=>strike(P.x+Math.sin(a)*(twist?1.4:5),P.z+Math.cos(a)*(twist?1.4:5)),i*450);}godSpeaks(twist?'Be careful what you ask for.':'I am here.');godShift(0,10);result=twist?'Lightning fell all around him, close enough to burn.':'Lightning circled him, and a voice said: I am here.';break;}
  case 'child':{const partner=people().find(o=>/wife|husband|partner|lover/i.test(o.spec.relationship||''));if(partner&&!bnJobDue())lifeEvent({type:'pregnancy',with_id:partner.id,detail:twist?'a child is coming, but it is a hard pregnancy':'a child is coming'});if(twist&&partner){partner.spec.sickUntil=NOW()+3*864e5;}result=twist?'A child is coming, but his partner fell ill.':'A child is coming.';break;}
  default:{setEmotion(twist?'anxious':'relieved',2,600);result=twist?'Peace came, but it felt like being watched.':'Peace came over him.';}}
 godShift(twist?-6:6,twist?7:4);verse('And '+nm+' prayed for '+PRAY[p.kind].label+', and the god answered'+(twist?', but not as he asked.':'.'),result);addEvent('Prayer '+(twist?'answered, but twisted':'answered')+': '+result);
 if(!WISH.spoke)reactAI(`His prayer for ${PRAY[p.kind].label} was just ${twist?'answered, but twisted cruelly':'answered'}: ${result}`,1.5,true);faithPath();saveSoon();}
function expirePrayers(){const s=soul();for(const p of s.prayers)if(p.status==='open'&&NOW()>p.due){p.status='unanswered';godShift(-1,0);verse('And '+heirName()+' prayed for '+PRAY[p.kind].label+', and the heavens were silent.','And he stopped waiting.');}}
/* ---------- tests of faith ---------- */
function testFaith(what){const s=soul(),C=campState(),L=lifeInit(),nm=heirName();let desc='';closeSheets();
 if(what==='harvest'){C.food=0;C.fish=0;C.meals=0;C.garden.growth=.03;updCampVisuals();for(let i=0;i<10;i++)emit('puff',new THREE.Vector3(CAMP.garden.x+Rn(-1,1),gY(CAMP.garden.x,CAMP.garden.z)+.3,CAMP.garden.z+Rn(-.6,.6)),new THREE.Vector3(0,.6,0),2,.2,'#5a4a3a',.4,.97);desc='Blight took his garden and every scrap of stored food.';}
 else if(what==='health'){bodyAdd('sick',75);S.health=Math.min(S.health,40);desc='A fever took hold of him without warning.';}
 else if(what==='home'){C.wood=0;updCampVisuals();const b=OBJ.list.filter(o=>o.alive&&!o.person&&!o.creature&&!o.spec.edible);const o=b.length?pick(b):null;if(o){strike(o.g.position.x,o.g.position.z);setTimeout(()=>{if(o.alive)removeObj(o,true);},600);}strike(CAMP.block.x,CAMP.block.z);desc='Fire from the sky took his woodpile'+(o?' and his '+(o.spec.name||'home'):'')+'.';}
 else if(what==='loved'){const ppl=people();const o=ppl.find(q=>/wife|husband|partner|lover/i.test(q.spec.relationship||''))||ppl.find(q=>/son|daughter/.test(q.spec.relationship||''))||ppl[0];if(!o){toast('There is no one in his life to take.');return;}const pn=o.spec.name||'someone';
  if(SET_MATURE){o.alive&&damageObj(o,99,'sorrow');desc=pn+' fell ill in the night and died.';addMajor(pn+' died.');}else{removeObj(o,true);desc=pn+' left the meadow in the night and did not come back.';addMajor(pn+' left.');}}
 s.faith.tests++;godShift(-8,7);s.testCheck={due:NOW()+864e5,trust:godInit().trust,what:desc};addEvent('A trial: '+desc);verse('And the god said: let us see if he will curse me. '+desc,'');
 fateCard('trouble','A Trial',desc);(FATE.narrating||Promise.resolve()).then(()=>reactAI('A TERRIBLE TRIAL just struck him, and he suspects the god did it: '+desc+' How does he take it? This tests his faith.',.5,true));faithPath();saveSoon();}
function checkTest(){const s=soul(),t=s.testCheck;if(!t||NOW()<t.due)return;s.testCheck=null;const held=godInit().trust>=Math.max(30,t.trust-6);if(held){s.faith.endured++;verse('And in all this '+heirName()+' did not curse the god.','');addMajor(heirName()+' endured a trial and kept his faith.');}else{verse('And '+heirName()+' cursed the god.','');addMajor(heirName()+' cursed the god after a trial.');}faithPath();}
/* ---------- the villagers' religion ---------- */
function villagerFaith(o){if(o.spec.faith==null)o.spec.faith=Math.round(clamp(godInit().trust-50+Rn(-30,30),-90,90));return o.spec.faith;}
function faithWord(v){return v>45?'a believer':v>10?'quietly faithful':v>-20?'unsure':v>-50?'a doubter':'a heretic';}
function villagersReact(k){const fx=GOD_FX[k];if(!fx)return;for(const o of people()){villagerFaith(o);o.spec.faith=clamp(o.spec.faith+fx[0]*Rn(.4,1.6)*1.5,-100,100);}}
const FAITH_LINES={believer:['The god watches over us. I feel it.','I left an offering at the shrine.','Say what you want. The sky saved us.','Pray tonight. It listens.'],heretic:['There\'s no god up there. Just weather and bad luck.','If something\'s up there, it\'s cruel.','Job talks to the sky. I worry about him.','Don\'t pray. It only makes it worse.']};
const SHRINE={pos:null,g:null};
function buildShrine(){if(SHRINE.g)return;const p=new THREE.Vector3(CAMP.pos.x+.5,0,CAMP.pos.z-4.6);SHRINE.pos=p;const g=new THREE.Group();g.position.set(p.x,gY(p.x,p.z),p.z);scene.add(g);
 const st=new THREE.MeshStandardMaterial({color:LC('#a7a39a'),roughness:.95});const base=new THREE.Mesh(new THREE.CylinderGeometry(.75,.85,.22,10),st);base.position.y=.11;base.receiveShadow=true;g.add(base);
 const ston=new THREE.Mesh(new THREE.BoxGeometry(.42,1.25,.24),st);ston.position.y=.82;ston.castShadow=true;g.add(ston);const cap=new THREE.Mesh(new THREE.BoxGeometry(.56,.1,.32),st);cap.position.y=1.48;g.add(cap);
 const sun=new THREE.Mesh(new THREE.TorusGeometry(.12,.025,6,16),new THREE.MeshStandardMaterial({color:LC('#e8c27a'),metalness:.8,roughness:.3,emissive:LC('#a87a2a'),emissiveIntensity:.4}));sun.position.set(0,1.1,.13);g.add(sun);
 const wax=new THREE.MeshStandardMaterial({color:LC('#f4ead6')}),fl=new THREE.MeshStandardMaterial({color:LC('#ffd27a'),emissive:LC('#ffb040'),emissiveIntensity:2});SHRINE.flames=[];
 for(const x of [-.45,.45,-.25,.25]){const c=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.16,6),wax);c.position.set(x,.3,.4-Math.abs(x)*.3);g.add(c);const f=new THREE.Mesh(new THREE.ConeGeometry(.02,.06,5),fl);f.position.set(x,.41,.4-Math.abs(x)*.3);g.add(f);SHRINE.flames.push(f);}
 SHRINE.g=g;clearGrass([[p,1.6]]);}
/* ---------- his mind: nightly reflection ---------- */
async function reflect(){const s=soul();if(NOW()-s.lastReflect<10*36e5)return;s.lastReflect=NOW();const nm=heirName();
 if(!AI.fn){addDiary(pick(['Long day. ','Another day. ','Quiet day. '])+(mem.events.slice(-1)[0]?mem.events.slice(-1)[0].text:''));return;}
 const prompt=buildPrompt('none',{})+`\nIt is night. ${nm} lies down to sleep and thinks back over the day. Return ONLY JSON:
{"diary":"his diary entry for today, 2-4 sentences, first person, honest and specific","opinions":[{"topic":"short topic","opinion":"his current opinion, one sentence"}] (0-2 opinions he formed or changed today, about anything: the god, a person, himself, life, an idea),"ambition":"one thing he wants to achieve in the coming weeks, or null","feelings":[{"name":"person's name","feeling":"how he feels about them now, a few words"}],"belief":"one sentence: what he now believes the god is"}`;
 try{const r=await AI.fn(prompt,{modelTier:'default',cache:false});const j=parseJSON(r&&r.text);if(!j)return;if(j.diary)addDiary(String(j.diary).slice(0,500));
  for(const o of (j.opinions||[]).slice(0,2)){if(!o||!o.topic||!o.opinion)continue;const ex=s.opinions.find(x=>x.topic.toLowerCase()===String(o.topic).toLowerCase());if(ex){ex.was=ex.opinion;ex.opinion=String(o.opinion).slice(0,200);ex.t=NOW();}else s.opinions.push({topic:String(o.topic).slice(0,40),opinion:String(o.opinion).slice(0,200),t:NOW()});}
  if(s.opinions.length>16)s.opinions.splice(0,s.opinions.length-16);
  if(j.ambition){s.goals=s.goals.filter(g=>g.text!==j.ambition);s.goals.push({text:String(j.ambition).slice(0,160),t:NOW()});if(s.goals.length>5)s.goals.shift();}
  for(const f of (j.feelings||[])){const o=people().find(q=>(q.spec.name||'').toLowerCase()===String(f.name||'').toLowerCase());if(o)o.spec.jobFeels=String(f.feeling||'').slice(0,60);}
  if(j.belief){godInit().view=String(j.belief).slice(0,200);}saveSoon();}catch(e){}}
/* ---------- the weekly reckoning ---------- */
async function weeklyLetter(){const s=soul();if(NOW()-s.lastLetter<7*864e5||S.dead)return;s.lastLetter=NOW();const wk=s.letters.length+1,nm=heirName(),f=s.faith;let text=null;
 if(AI.fn){try{const r=await AI.fn(buildPrompt('none',{})+`\nA week has passed. ${nm} sits down by the fire and writes a letter to the god in the sky, about this past week: what the god did and didn't do, what it meant, how he feels, what he wants from the god now. Raw, honest, specific, 4-7 sentences, first person, addressed to the god. Return only the letter.`,{modelTier:'default',cache:false});text=r&&String(r.text||'').trim().slice(0,1400);}catch(e){}}
 if(!text)text=`To whoever is up there. This week you answered ${f.answered} of my prayers${f.ignored?' and ignored '+f.ignored:''}. ${f.twisted?'Some answers felt like jokes at my expense. ':''}${mem.stats&&mem.stats.zaps?'You threw lightning at me. ':''}I'm still here. I don't know what you want from me. — ${nm}`;
 s.letters.push({t:NOW(),week:wk,text});verse('The Letter of '+nm+', week '+wk+': '+text,'');note('✉️ '+nm+' wrote you a letter.');saveSoon();}
function letterCard(wk,text){const c=$('#fateCard');$('#fcK').textContent='✉️ A letter to you · week '+wk;c.classList.remove('trouble');$('#fcH').textContent='From '+heirName();$('#fcN').textContent=text;c.classList.add('show');clearTimeout(FATE.t);FATE.narrating=narrate(text);FATE.narrating.then(()=>{FATE.t=setTimeout(()=>c.classList.remove('show'),9000);});}
/* ---------- aging and generations ---------- */
function oldAge(){}   // how he grows old and dies: 54-oldjob.js
function heir(){return people().find(o=>/son/.test(o.spec.relationship||'')&&!/daughter/.test(o.spec.relationship||'')&&o.spec.gender!=='female'&&/teen|adult/.test(o.spec.age_stage||''));}
function continueAs(o){const s=soul(),old=heirName();try{const [vt,vl]=godArchetype(godStats());verse('The verdict of '+old+'\'s life: the god was '+vt+'.',vl);}catch(e){}s.lineage.push({name:old,died:(S.dead&&S.dead.reason)||'',t:NOW()});addMajor(old+' died. His son '+o.spec.name+' inherited the meadow.');verse('And '+old+' died, and his son '+o.spec.name+' took up his life.','');
 S.dead=null;mem.dead=null;S.name=o.spec.name;mem.name=o.spec.name;s.ageBase=o.spec.age_stage==='teen'?16:20;mem.born=NOW();S.health=100;for(const k in S.needs)S.needs[k]=Math.max(S.needs[k],70);
 const g=godInit();g.trust=Math.round(g.trust*.5+(villagerFaith(o)+100)/4);g.awe=Math.round(g.awe*.7);g.view='My father talked to the sky. I never knew if anything answered.';
 const hc=new THREE.Color(o.spec.hair_color||HAIR_COL);(CH.hairMeshes||[]).forEach(h=>{if(h.material&&h.material.color)h.material.color.copy(hc);});KS.pos.x=o.g.position.x;KS.pos.z=o.g.position.z;removeObj(o,false);
 KS.base='stand';setEmotion('sad',2,1800);s.prayers.forEach(p=>{if(p.status==='open')p.status='ignored';});$('#kname').textContent=o.spec.name;saveNow();closeSheets&&closeSheets();$('#startMenu').classList.remove('open');startOpen=false;enterGame();}
/* ---------- tick ---------- */
let soulChk=0,soulWasSleeping=false;
function soulTick(){if(!running||startOpen||!memLoaded||RT<soulChk)return;soulChk=RT+5;const s=soul();
 expirePrayers();checkTest();faithPath();oldAge();
 if(!S.dead&&!KS.sleeping&&KS.mode==='normal'&&!openPrayer()&&NOW()>s.nextPrayer&&RT>420&&(!KS.queue.length&&!KS.cur||RT>1500)){s.nextPrayer=NOW()+Rn(9,18)*36e5;makePrayer();}
 if(KS.sleeping&&!soulWasSleeping)setTimeout(reflect,8000);soulWasSleeping=KS.sleeping;
 if(!S.dead&&present()&&RT>12)weeklyLetter();
 if(!s.shrine){const ppl=people();const believers=ppl.filter(o=>villagerFaith(o)>40).length;const p=faithPath();if((p==='devoted'&&ppl.length>=1)||believers>=2){s.shrine=true;buildShrine();addMajor('A shrine was raised to the god at the edge of the camp.');verse('And they raised a stone to the god at the edge of the camp.','');}}
 else if(!SHRINE.g)buildShrine();
 if(SHRINE.flames)for(const f of SHRINE.flames)f.visible=(W.night||0)>.3;}
function soulPrompt(){const s=soul(),out=[];const p=faithPath();
 out.push(`Age ${jobAge()}. His faith in the god: ${PATH_TXT[p]}. Prayers: ${s.faith.answered} answered, ${s.faith.twisted} answered cruelly, ${s.faith.ignored} ignored. Trials endured: ${s.faith.endured} of ${s.faith.tests}.`);
 const op=openPrayer();if(op)out.push(`He is waiting on a prayer he made ${ago(NOW()-op.t)}: "${op.text}" (asking for ${PRAY[op.kind].label}).`);
 if(s.opinions.length)out.push('His opinions (keep them consistent, but they can change when something changes his mind): '+s.opinions.slice(-8).map(o=>o.topic+': '+o.opinion).join(' | '));
 if(s.goals.length)out.push('What he wants to achieve: '+s.goals.map(g=>g.text).join('; '));
 try{const ap=autoPrompt();if(ap)out.push(ap);}catch(e){}
 try{const rp=romPrompt();if(rp)out.push(rp);}catch(e){}
 try{const rs=(mem.rituals||[]).map(r=>RITUALS.find(x=>x.k===r.k)).filter(Boolean);out.push('Season: '+(SEAS.cur||seasonInfo().name)+(mem.drought>NOW()?', in a drought':'')+(DIS.on?'. Happening right now: '+DIS.on:'')+'.'+(eveWaiting()?' At sunset he asked the god "'+S.eveQ.q+'" and is waiting for an answer before he sleeps.':'')+(lifeInit().dreamMood?' Last night, in a dream, the god '+(lifeInit().dreamMood==='comfort'?'comforted him with a warm hand':'haunted him; a giant hand closed in')+'.':'')+crueltyPrompt()+(rs.length?' Rituals he has made because of the god: '+rs.map(r=>r.rule).join(' '):'')+' '+pastPrompt()+mystPrompt());}catch(e){}
 try{const gv=(mem.graves||[]).filter(g=>g.by==='the god');if(gv.length)out.push('The god has killed: '+gv.map(g=>g.name).join(', ')+'. Their graves are in the meadow. He does not forget this.');}catch(e){}
 if(s.lineage.length)out.push(`IMPORTANT: Job has died. You are now ${heirName()}, his son, who inherited the meadow, the camp, the people and his father's strange god. Everything above about "Job" now describes ${heirName()} where it fits; he remembers his father: ${s.lineage.map(l=>l.name+' ('+l.died+')').join(', ')}.`);
 const ppl=people();if(ppl.length){const fw=o=>(o.spec.name||'someone')+' is '+faithWord(villagerFaith(o))+(o.spec.jobFeels?' (he feels: '+o.spec.jobFeels+')':'')+(o.spec.sickUntil&&NOW()<o.spec.sickUntil?' (sick)':'');let t;
  if(ppl.length<=14)t=ppl.map(fw).join('; ')+'.';
  else{const by={};for(const o of ppl){const w=faithWord(villagerFaith(o));by[w]=(by[w]||0)+1;}const hot=ppl.filter(o=>PD.hotO.has(o)),sick=ppl.filter(o=>o.spec.sickUntil&&NOW()<o.spec.sickUntil).length; // a whole village is told as numbers, plus the few people on his mind
   t='of the '+ppl.length+' people here, '+Object.entries(by).sort((x,y)=>y[1]-x[1]).map(e=>e[1]+' '+(e[1]>1?'are':'is')+' '+e[0]).join(', ')+'.'+(sick?' '+sick+' of them '+(sick>1?'are':'is')+' sick.':'')+(hot.length?' Among those on his mind: '+hot.map(fw).join('; ')+'.':'');}
  out.push('What the people here believe about the god: '+t+(s.shrine?' There is a shrine to the god at the edge of camp.':''));}
 return out.join('\n- ');}
function renderMind(){const s=soul(),g=godInit(),p=faithPath(),nm=heirName();const sec=(t,b)=>`<div class="mindS"><div class="mindH">${t}</div>${b}</div>`;
 const bar=(l,v,c)=>`<div class="bar"><span>${l}</span><div class="track"><div class="fill" style="width:${Math.round(v)}%;background:${c}"></div></div></div>`;
 let h=sec('Who he is',`<div class="smTxt">${esc(nm)}, age ${jobAge()}${s.lineage.length?' · son of '+esc(s.lineage[s.lineage.length-1].name):''}</div>`);
 h+=sec('What he believes about you',`<div class="smTxt"><b>${esc(p[0].toUpperCase()+p.slice(1))}.</b> ${g.view?'“'+esc(g.view)+'”':''}</div>${bar('Trust',g.trust,'#6fc3ff')}${bar('Awe',g.awe,'#ffc36b')}<div class="dim" style="font-size:12px">Prayers answered ${s.faith.answered} · twisted ${s.faith.twisted} · ignored ${s.faith.ignored} · trials ${s.faith.endured}/${s.faith.tests} endured</div>`);
 h+=sec('His opinions',s.opinions.length?s.opinions.slice().reverse().map(o=>`<div class="smTxt"><b>${esc(o.topic)}:</b> ${esc(o.opinion)}${o.was?' <span class="dim">(used to think: '+esc(o.was)+')</span>':''}</div>`).join(''):'<div class="dim">He forms opinions as he lives. Check back after a few days.</div>');
 h+=sec('What he wants',(s.goals.length?s.goals.slice().reverse().map(g=>'<div class="smTxt">• '+esc(g.text)+'</div>').join(''):'')+`<div class="smTxt dim">• ${esc(nextPlan().replace(/^SETTLER:/,'hoping someone might come live here: '))}</div>`);
 try{const rm=romMind();if(rm)h+=sec('His heart',rm);}catch(e){}
 const ppl=people();if(ppl.length)h+=sec('The people in his life',ppl.map(o=>`<div class="smTxt"><b>${esc(o.spec.name||'Someone')}</b> <span class="dim">${esc(o.spec.relationship||'')}${o.spec.role&&o.spec.role!=='baby'?' · '+esc(o.spec.role):''} · ${faithWord(villagerFaith(o))}</span>${o.spec.jobFeels?'<br>He feels: '+esc(o.spec.jobFeels):''}</div>`).join(''));
 const op=openPrayer();if(op)h+=sec('What he is hoping for',`<div class="smTxt">“${esc(op.text)}”</div><div class="dim" style="font-size:12px;margin-top:4px">${esc(wishHow(op.kind,1))}</div>`);
 return h;}
function renderPrayers(){const s=soul();if(!s.prayers.length)return '<div class="empty">He hasn\'t prayed to you yet.</div>';return s.prayers.slice().reverse().map(p=>`<div class="mindS"><div class="dim" style="font-size:11px">${ago(NOW()-p.t)} · for ${PRAY[p.kind].label} · <b>${p.status}</b></div><div class="smTxt">“${esc(p.text)}”</div>${p.status==='open'?`<div class="dim" style="font-size:12px;margin-top:4px">${esc(wishHow(p.kind,1))}</div>`:''}</div>`).join('');}

/* ================= speaking out loud (fallbacks when Claude's dictation isn't offered, e.g. on iPhone) ================= */
const VM={on:false,t:0,rec:null,mode:null};
function initSpeakFallback(){const mic=$('#mic');mic.style.display='grid';const SR=window.SpeechRecognition||window.webkitSpeechRecognition;VM.mode=SR?'sr':'keyboard';
 const stopVM=()=>{VM.on=false;mic.classList.remove('on');clearTimeout(VM.t);};
 mic.addEventListener('click',()=>{if(VOICE.dict)return;userAct();audioInit();
  if(VM.on){if(VM.rec){try{VM.rec.stop();}catch(e){}}else{const v=$('#msg').value.trim();$('#msg').value='';stopVM();if(v)sendMsg(v);}return;}
  if(VM.mode==='sr'){try{const r=new SR();VM.rec=r;r.lang='en-US';r.interimResults=true;r.continuous=false;let fin='';$('#msg').value='';
    r.onresult=e=>{let s='';for(let i=0;i<e.results.length;i++){s+=e.results[i][0].transcript;if(e.results[i].isFinal)fin=s;}$('#msg').value=s;};
    r.onerror=e=>{if(e.error==='not-allowed'||e.error==='service-not-allowed'||e.error==='audio-capture'){VM.mode='keyboard';toast('Use the 🎤 on your keyboard instead. I\'ll send it when you pause.');}};
    r.onend=()=>{VM.rec=null;const v=($('#msg').value||fin).trim();stopVM();if(v&&VM.mode==='sr'){$('#msg').value='';sendMsg(v);}else if(VM.mode==='keyboard')mic.click();};
    r.start();VM.on=true;mic.classList.add('on');if(VOICE.tts)VOICE.tts.stop().catch(()=>{});try{jvStop();}catch(e){}return;}catch(e){VM.mode='keyboard';}}
  // keyboard dictation: focus the box, the player taps the keyboard's mic, and it sends itself when they pause
  VM.on=true;mic.classList.add('on');const m=$('#msg');m.value='';m.focus();if(!mem.vmHint){mem.vmHint=1;toast('🎤 Tap the microphone on your keyboard and speak. It sends when you pause.');}});
 $('#msg').addEventListener('input',()=>{if(!VM.on||VM.mode!=='keyboard')return;clearTimeout(VM.t);VM.t=setTimeout(()=>{const v=$('#msg').value.trim();if(!v)return;$('#msg').value='';VM.on=false;mic.classList.remove('on');$('#msg').blur();sendMsg(v);},1800);});
 $('#msg').addEventListener('blur',()=>{if(VM.on&&VM.mode==='keyboard')setTimeout(()=>{if(document.activeElement!==$('#msg')){VM.on=false;mic.classList.remove('on');}},400);});}
/* ================= your verdict: what kind of god you have been ================= */
function godStats(){const st=mem.stats||{},s=soul(),f=s.faith,g=godInit();const gifts=(st.flowers||0)+(st.apples||0)+(st.treasures||0)+(st.fortune||0)+(st.created||0);
 const harm=(st.zaps||0)*1+(st.trouble||0)*2+(f.tests||0)*3+(f.twisted||0)*2;const prayed=f.answered+f.ignored+f.twisted;
 const mercy=prayed?f.answered/prayed:.5,presence=Math.min(1,((st.talks||0)+(mem.visits||0)*2)/120),cruelty=Math.min(1,harm/(harm+gifts+6));
 return {st,f,g,gifts,harm,prayed,mercy,presence,cruelty,trust:g.trust,awe:g.awe,days:Math.max(1,Math.round((NOW()-(mem.born||NOW()))/864e5)),lineage:s.lineage.length};}
function godArchetype(v){const {f,mercy,presence,cruelty,trust,prayed,gifts}=v;
 if(f.tests>=2&&f.endured>=f.tests-1&&trust>=45)return ['The God of Job','You took everything from him to see if he would curse you. He didn\'t.'];
 if(cruelty>.6&&f.twisted>=2)return ['The Trickster','You answered his prayers in ways that hurt. He learned to fear what he asked for.'];
 if(cruelty>.6&&presence>.4)return ['The Tormentor','You were always there, and you were rarely kind.'];
 if(cruelty>.55)return ['The Storm','Your hand fell on him like weather: sudden, heavy, and without explanation.'];
 if(prayed>=3&&f.ignored/prayed>.6)return ['The Silent God','He spoke to the sky, and the sky mostly said nothing.'];
 if(mercy>.7&&presence>.5)return ['The Shepherd','You were near, you listened, and you answered.'];
 if(mercy>.7)return ['The Distant Benefactor','You were kind, but you were rarely there.'];
 if(gifts>12&&cruelty<.2)return ['The Indulgent God','You gave him almost everything he could want.'];
 if(presence>.5&&cruelty<.3)return ['The Friend in the Sky','You talked with him more than you ruled him.'];
 if(trust<25)return ['The Feared One','Whatever you meant to be, he came to dread you.'];
 return ['The Unknowable','He still can\'t say what you are. Neither, maybe, can you.'];}
function verdictHTML(){const v=godStats(),s=soul(),[title,line]=godArchetype(v),nm=heirName();const pct=x=>Math.round(x*100);
 const bar=(l,x,c)=>`<div class="bar"><span>${l}</span><div class="track"><div class="fill" style="width:${pct(x)}%;background:${c}"></div></div></div>`;
 const moments=(lifeInit().book||[]).filter(b=>b.text&&!/^The Letter/.test(b.text)).slice(-40).filter((b,i,a)=>/killed|trial|prayed|died|faith|shrine|first|cursed|endured|answered/i.test(b.text)).slice(-4);
 const ai=s.verdict&&NOW()-s.verdict.t<6*36e5?s.verdict:null;
 return `<div class="verdict"><div class="vK">Your verdict</div><div class="vT">${esc(ai&&ai.title||title)}</div><div class="vL">${esc(ai&&ai.text||line)}</div>
 ${bar('Mercy',v.mercy,'#46c35a')}${bar('Presence',v.presence,'#6fc3ff')}${bar('Cruelty',v.cruelty,'#e5534b')}${bar('His trust',v.trust/100,'#ffc36b')}${bar('His awe',v.awe/100,'#b08aff')}
 <div class="dim" style="font-size:12px;margin-top:6px">${v.days} day${v.days>1?'s':''} as ${esc(nm)}'s god · prayers answered ${v.f.answered}, twisted ${v.f.twisted}, ignored ${v.f.ignored} · ${v.st.zaps||0} lightning strikes · ${v.gifts} gifts · ${v.f.tests} trials${v.lineage?' · '+v.lineage+' generation'+(v.lineage>1?'s':'')+' passed':''}</div>
 ${moments.length?'<div class="mindH" style="margin-top:12px">Moments that defined you</div>'+moments.map(m=>'<div class="smTxt">“'+esc(m.text)+'”</div>').join(''):''}
 <div class="tr" style="margin-top:12px"><button class="chip glass" id="vAsk" style="flex:1">${AI.fn?'Ask '+esc(nm)+' to judge you':''}</button></div></div>`;}
async function judgeMe(){const s=soul(),v=godStats(),[title,line]=godArchetype(v);if(!AI.fn)return;toast('⚖️ '+heirName()+' is thinking about what you are…');
 try{const r=await AI.fn(buildPrompt('none',{})+`\nThe god asks ${heirName()} to judge them: what kind of god have they been to him? Based on everything that actually happened (prayers answered ${v.f.answered}, twisted ${v.f.twisted}, ignored ${v.f.ignored}; ${v.st.zaps||0} lightning strikes; ${v.f.tests} trials; ${v.gifts} gifts; trust ${Math.round(v.trust)}, awe ${Math.round(v.awe)}), give his verdict in his own voice, honest even if it hurts. The game's own reading is "${title}". Return ONLY JSON: {"title":"The ___ (a 2-4 word name for this god, his words)","text":"his verdict, 2-4 sentences, first person, spoken to the god"}`,aiNow({modelTier:'default',cache:false}));
  const j=parseJSON(r&&r.text);if(j&&j.title&&j.text){s.verdict={t:NOW(),title:String(j.title).slice(0,60),text:String(j.text).slice(0,600)};verse('And '+heirName()+' judged the god, and named it '+s.verdict.title+'.',s.verdict.text);saveSoon();renderJ&&renderJ();narrate(s.verdict.text);}}catch(e){}}

try{initSpeakFallback();}catch(e){console.warn(e);}
/* ================= a real place: homes across the land, worn paths, lanterns, bonds ================= */
const HOMES=new Map();
const TENT_COLS=['#b89a6e','#8c7a52','#7d5a46','#6f7a5a','#a8865c','#8a6f5e','#9a8f7a','#6d6255'];
function npcDoor(o){const h=o.spec.home;if(!h)return {x:o.g.position.x,z:o.g.position.z};if(o.spec.homeShared)return {x:h.x,z:h.z};const r=Math.hypot(h.x,h.z)||1;return {x:h.x-h.x/r*1.45,z:h.z-h.z/r*1.45};}
function homeSpot(o){const others=people().filter(q=>q!==o&&q.spec.homeV===2&&q.spec.home&&!q.spec.homeShared).map(q=>q.spec.home);const h0=hashStr((o.spec.name||'')+'home2'+o.id);
 for(let t=0;t<80;t++){const h=hashStr(h0+':'+t);const a=(h%6283)/1000,u=((h>>>13)%1000)/1000;const r=vilR()*(.3+.6*Math.sqrt(u));const x=Math.sin(a)*r,z=Math.cos(a)*r;
  if(Math.hypot(x-POND.pos.x,z-POND.pos.z)<POND.r+3.2)continue;if(Math.hypot(x-LAKE.pos.x,z-LAKE.pos.z)<LAKE.r+3.5)continue;if(Math.hypot(x-CAMP.pos.x,z-CAMP.pos.z)<6.5)continue;if(Math.hypot(x-CAMP.garden.x,z-CAMP.garden.z)<3.5)continue;if(Math.hypot(x-OAK.x,z-OAK.z)<3.2)continue;
  if(SHRINE.pos&&Math.hypot(x-SHRINE.pos.x,z-SHRINE.pos.z)<3.5)continue;if(others.some(p=>Math.hypot(p.x-x,p.z-z)<(t<40?6:3.5)))continue;
  if(OBJ.list.some(q=>q.alive&&!q.person&&q.move==='none'&&Math.hypot(q.g.position.x-x,q.g.position.z-z)<2.6))continue;
  return {x:+x.toFixed(2),z:+z.toFixed(2)};}
 const [x,z]=diskPointR(5,13);return {x,z};}
function assignHome(o){const s=o.spec;if(s.role==='baby')return;
 if(s.role==='child'){const adults=people().filter(q=>q!==o&&q.spec.homeV===2&&!q.spec.homeShared&&q.spec.role!=='child'&&q.spec.role!=='baby');if(adults.length){const par=adults[hashStr((s.name||'')+o.id)%adults.length],d=npcDoor(par);s.home={x:+(d.x+Rn(-.8,.8)).toFixed(2),z:+(d.z+Rn(-.8,.8)).toFixed(2)};s.homeShared=par.spec.name||true;s.homeV=2;return;}}
 s.home=homeSpot(o);s.homeShared=false;s.homeV=2;}
let LANTEX=null;function lanTex(){if(LANTEX)return LANTEX;const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,210,140,1)');g.addColorStop(.3,'rgba(255,170,80,.45)');g.addColorStop(1,'rgba(255,140,40,0)');x.fillStyle=g;x.fillRect(0,0,64,64);LANTEX=new THREE.CanvasTexture(c);return LANTEX;}
/* huts are not all cut from the same tree: a handful of wood and roof tones, the same one for a home every time it is drawn */
const HUT_WOOD=['#6b4a2e','#75532f','#5e4229','#7a5a3a'],HUT_ROOF=['#5a3b2a','#4d3a30','#6a4a2c','#5b4636','#74593a'];
/* a stovepipe on the roof, cut into the roof's own shape so it goes where the roof goes (see-through with it, off with it in a storm); smoke rises from it when somebody is in */
function hutFlue(rg){try{const b=new THREE.BoxGeometry(.17,.62,.17);b.rotateY(-Math.PI/4);b.translate(-.106,.25,-.576);const n=rg.attributes.position.count,I=Array.from(rg.index.array);for(const i of b.index.array)I.push(i+n);
  for(const k of ['position','normal','uv']){const a=rg.attributes[k],c=b.attributes[k],A=new Float32Array(a.array.length+c.array.length);A.set(a.array);A.set(c.array,a.array.length);rg.setAttribute(k,new THREE.BufferAttribute(A,a.itemSize));}
  rg.setIndex(I);rg.clearGroups();rg.computeBoundingSphere();b.dispose();}catch(e){}return rg;}
/* (a big person's tent is taller than four and a half metres, and the scan that makes the trees solid took it for one: then the tent stood too close to a tree, its own, and moved a few steps away on every visit, and left a tree nobody could see behind) */
function buildHome(o){const s=o.spec,h=s.home;const g=new THREE.Group();g.userData.__trChk=1;g.position.set(h.x,gY(h.x,h.z),h.z);g.rotation.y=Math.atan2(-h.x,-h.z);scene.add(g);
 const col=LC(TENT_COLS[hashStr((s.name||'')+o.id)%TENT_COLS.length]);
 const cloth=new THREE.MeshStandardMaterial({color:col,roughness:.95,flatShading:true});
 const lvl=s.homeLvl||0,hv=hashStr('hut'+(s.name||'')+o.id);const F=slpSize(o),woodM=new THREE.MeshStandardMaterial({color:LC(lvl>=3?HUT_WOOD[hv%HUT_WOOD.length]:'#6b4a2e'),roughness:.9});
 // the ground under a home is seldom level. A home on a slope stands on a level floor of planks (a cabin on a footing of stone), as high as the ground at its upper side, with a step or two
 // up to the door where the ground falls away; and what lies in its yard lies on the ground where it is, not in the air beside the hill or inside it
 // (the home itself is as it always was, only lifted: its own parts keep their places, so homes stay alike and far ones can be drawn together)
 const ca=Math.cos(g.rotation.y),sa=Math.sin(g.rotation.y),gl=(x,z)=>gY(h.x+x*ca+z*sa,h.z-x*sa+z*ca)-g.position.y;let fl=0,stp=0;
 if(SLP.on){const R=F*(lvl>=3?1.2:1.07);let hi=0,lo=0;for(let i=0;i<16;i++){const r=i<8?R:R*.55,a=i*.7854+(i<8?0:.39),y=gl(Math.sin(a)*r,Math.cos(a)*r);if(y>hi)hi=y;if(y<lo)lo=y;}
  if(hi-lo>.1){fl=Math.ceil((hi+.03)/.08)*.08;g.position.y+=fl;const Hq=Math.ceil((fl-lo+.1)/.12)*.12,flM=new THREE.MeshStandardMaterial({color:LC(lvl>=3?'#4d4943':'#6b4a2e'),roughness:lvl>=3?.96:.91,flatShading:lvl>=3});
   const part=(ge,x,y,z)=>{const m=new THREE.Mesh(ge,flM);m.position.set(x,y,z);m.scale.y=Hq;m.receiveShadow=true;m.userData.flo=1;g.add(m);return m;};
   if(lvl>=3)part(new THREE.BoxGeometry(1.9,1,1.7).translate(0,-.5,0),0,0,0).scale.set(F,Hq,F);
   else{part(slpGeo('deck'),0,0,0).scale.set(F,.09,F);part(slpGeo('posts'),0,-.09,0).scale.set(F,Hq,F);}
   const zd=(lvl>=3?.85:.964)*F,gd=gl(0,zd+.3);stp=clamp(Math.ceil(-gd/.18-.35)-1,0,3);
   for(let i=0;i<stp;i++)part(new THREE.BoxGeometry(.72,1,.26).translate(0,-.5,0),0,-(i+1)*.18,zd+.13+i*.26);}}
 if(lvl>=3){const walls=new THREE.Mesh(new THREE.BoxGeometry(1.8,1.15,1.6),woodM);walls.position.y=.575*F;walls.scale.setScalar(F);walls.castShadow=true;walls.receiveShadow=true;g.add(walls);const roof=new THREE.Mesh(hutFlue(new THREE.ConeGeometry(1.55,.85,4)),new THREE.MeshStandardMaterial({color:LC(HUT_ROOF[(hv>>>3)%HUT_ROOF.length]),roughness:.95,flatShading:true}));roof.position.y=1.57*F;roof.rotation.y=Math.PI/4;roof.scale.set(F,F,.92*F);roof.castShadow=true;g.add(roof);const win=new THREE.Mesh(new THREE.PlaneGeometry(.32,.26),new THREE.MeshStandardMaterial({color:LC('#ffcf7a'),emissive:LC('#ff9a3a'),emissiveIntensity:0}));win.position.set(.55*F,.72*F,.83*F);win.scale.setScalar(F);g.add(win);g.userData.win=win;}
 else{const tent=new THREE.Mesh(new THREE.ConeGeometry(1.05,1.75,7),cloth);tent.position.y=.875*F;tent.scale.setScalar(F);tent.rotation.y=Math.PI/7;tent.castShadow=true;tent.receiveShadow=true;g.add(tent);
 const pole=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,.35,5),new THREE.MeshStandardMaterial({color:LC('#4a3525')}));pole.position.y=1.75*F+.1;g.add(pole);}
 if(lvl>=1){const xl=-1.25*F-(fl?.3:0),yl=gl(xl+.22,-.2);for(let i=0;i<7;i++){const lg=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,.55,7),woodM);lg.rotation.x=Math.PI/2;lg.position.set(xl+(i%4)*.15+((i/4|0)%2)*.075,.07+(i/4|0)*.13+yl,-.2);lg.castShadow=true;g.add(lg);}
  const rack=new THREE.Group();for(const x of [-.35,.35]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,.9,5),woodM);p.position.set(x,.45,0);rack.add(p);}const bar=new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,.75,5),woodM);bar.rotation.z=Math.PI/2;bar.position.y=.86;rack.add(bar);const cl=new THREE.Mesh(new THREE.PlaneGeometry(.3,.4),new THREE.MeshStandardMaterial({color:col,side:THREE.DoubleSide,roughness:1}));cl.position.set(.1,.66,0);rack.add(cl);rack.position.set(1.3*F,gl(1.3*F,-.3),-.3);rack.rotation.y=.4;g.add(rack);}
 if(lvl>=2){const fM=woodM;const R=2.1;for(let i=0;i<14;i++){const a=i/14*TAU;if(Math.abs(wrapA(a))<.45)continue;const p=new THREE.Mesh(new THREE.BoxGeometry(.06,.45,.06),fM);const y1=gl(Math.sin(a)*R,Math.cos(a)*R);p.position.set(Math.sin(a)*R,.22+y1,Math.cos(a)*R);g.add(p);const a2=(i+1)/14*TAU;if(Math.abs(wrapA(a2))<.45)continue;const rl=new THREE.Mesh(new THREE.BoxGeometry(.04,.04,2*R*Math.sin(Math.PI/14)),fM);const y2=gl(Math.sin(a2)*R,Math.cos(a2)*R),ln=2*R*Math.sin(Math.PI/14);rl.position.set(Math.sin(a+Math.PI/14)*R*Math.cos(Math.PI/14),.34+(y1+y2)/2,Math.cos(a+Math.PI/14)*R*Math.cos(Math.PI/14));rl.rotation.order='YXZ';rl.rotation.y=a+Math.PI/14+Math.PI/2;rl.rotation.x=-Math.atan2(y2-y1,ln);rl.scale.z=Math.hypot(ln,y2-y1)/ln;g.add(rl);}
  const fl=[LC('#ff6fa0'),LC('#ffd34d'),LC('#b88cff'),LC('#ff8a4d')];for(let i=0;i<10;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.05,6,4),new THREE.MeshStandardMaterial({color:fl[i%4],roughness:.7}));const a=Rn(-.9,.9);m.position.set(Math.sin(a)*1.75,.12+gl(Math.sin(a)*1.75,Math.cos(a)*1.75+.05),Math.cos(a)*1.75+.05);g.add(m);}}
 const dsh=new THREE.Shape();dsh.moveTo(-.32,0);dsh.lineTo(.32,0);dsh.lineTo(0,.95);dsh.lineTo(-.32,0);
 const door=new THREE.Mesh(new THREE.ShapeGeometry(dsh),new THREE.MeshBasicMaterial({color:0x1a120c}));door.position.set(0,.02,.93*F);door.scale.setScalar(F);door.rotation.x=-.52;g.add(door);
 const roll=new THREE.Mesh(new THREE.BoxGeometry(.55,.07,1.35),new THREE.MeshStandardMaterial({color:LC(pick(['#7a4b3a','#5d6b7a','#6b5a3a','#7a6a5a'])),roughness:1}));{const zr=.93*F+.62+stp*.26+(fl?.12:0);roll.position.set(0,.035+gl(0,zr),zr);roll.rotation.x=-Math.atan2(gl(0,zr+.55)-gl(0,zr-.55),1.1);}roll.receiveShadow=true;g.add(roll);
 const post=new THREE.Mesh(new THREE.CylinderGeometry(.03,.035,1.15,5),new THREE.MeshStandardMaterial({color:LC('#4a3525'),roughness:.9}));{const gp=Math.min(.6,gl(.8*F,F)),lp=1.15-gp;post.scale.y=lp/1.15;post.position.set(.8*F,gp+lp/2,1.0*F);post.userData.flo=1;}g.add(post);   // (the lamp hangs where it always hung; its post is as long as the ground is far)
 const lampM=new THREE.MeshStandardMaterial({color:LC('#ffd08a'),emissive:LC('#ff9a3a'),emissiveIntensity:0,roughness:.5});const lamp=new THREE.Mesh(new THREE.BoxGeometry(.12,.16,.12),lampM);lamp.position.set(.8*F,1.08,1.0*F);g.add(lamp);
 const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:lanTex(),color:0xffffff,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}));halo.scale.set(1.6,1.6,1);halo.position.copy(lamp.position);g.add(halo);
 // a few belongings so every home looks lived in
 const stoneM=new THREE.MeshStandardMaterial({color:LC('#8d8a82'),roughness:.95});for(let i=0;i<6;i++){const a=i/6*TAU;const st=new THREE.Mesh(new THREE.DodecahedronGeometry(.07,0),stoneM);st.position.set(-.95*F+Math.sin(a)*.22,.03+gl(-.95*F+Math.sin(a)*.22,1.35*F+Math.cos(a)*.22),1.35*F+Math.cos(a)*.22);g.add(st);}
 const pot=new THREE.Mesh(new THREE.CylinderGeometry(.09,.07,.14,8),new THREE.MeshStandardMaterial({color:LC('#3a3430'),roughness:.6,metalness:.3}));pot.position.set(-.95*F,.07+gl(-.95*F,1.35*F),1.35*F);g.add(pot);
 clearGrass([[new THREE.Vector3(h.x,0,h.z),2.2]]);
 const rec={g,f:F,fl,stp,__cr:slpTiny(o),lampM,halo,pos:{x:h.x,z:h.z},lvl:s.homeLvl||0,owner:o,lit:0,ph:Math.random()*TAU};HOMES.set(o.id,rec);COL.t=-1;return rec;}
function dropHome(id){const r=HOMES.get(id);if(!r)return;scene.remove(r.g);r.g.traverse(m=>{if(m.geometry)m.geometry.dispose();});HOMES.delete(id);COL.t=-1;}
let homesT=0;
let homesF=0;
function updHomes(dt){if(RT>homesT){homesT=RT+2;const ps=people();const ids=new Set();
  for(const o of ps){npcInit(o);if(o.spec.homeShared||!o.spec.home||o.spec.role==='baby'||o.spec.visitor)continue;ids.add(o.id);const r=HOMES.get(o.id);if(r&&(r.pos.x!==o.spec.home.x||r.pos.z!==o.spec.home.z||r.lvl!==(o.spec.homeLvl||0)))dropHome(o.id);if(!HOMES.has(o.id))buildHome(o);}
  for(const id of [...HOMES.keys()])if(!ids.has(id))dropHome(id);}
 const night=W.night||0,dusk=W.dusk||0,dark=Math.max(night,dusk*.7);
 // (with hundreds of homes, a quarter of the lamps are seen to each frame)
 const part=HOMES.size>240?4:1,turn=(homesF=(homesF+1)%4);let hi=0;if(part>1)dt*=4;
 for(const r of HOMES.values())if(part===1||(hi++&3)===turn)homLamp(r,dt,dark);}
function homLamp(r,dt,dark){if(r.off&&dark<=.25)return;const o=r.owner;const asleep=o.life&&o.life.act==='sleep'&&o.life.stage==='do';const want=dark>.25&&!(asleep&&Math.sin(o.id*1.7)>0)?1:0;r.lit+=(want-r.lit)*Math.min(1,dt*.8);if(!want&&r.lit<1e-4)r.lit=0;r.off=r.lit===0?1:0;   // (by day a lamp that is out is left alone)
  const f=r.lit*(1+Math.sin(T*9+r.ph)*.06+Math.sin(T*23+r.ph)*.04);r.lampM.emissiveIntensity=f*2.2;if(r.g.userData.win)r.g.userData.win.material.emissiveIntensity=r.lit*(1+Math.sin(T*.9+r.ph)*.04)*1.6;r.halo.material.opacity=f*.85;r.halo.visible=r.lit>.02;}
/* ---------- worn paths: where people walk often, the grass wears down to dirt ---------- */
/* The worn spots used to be up to nine hundred flat, half see-through squares laid level over the grass. On any slope one half of each stuck into the hill and ended there in a hard
   straight line, and where many lay over each other the phone lit the same bit of ground three and four times. Now they are painted into a small map of the land (one number for every
   .4 m, PATHS.d) and the ground itself, which is being coloured anyway, reads it: the same soft spots, on any slope, for one look into a small picture. */
const PATHS={c:1.3,m:new Map(),on:0,max:LBIG?4200:1300,t:0,saveT:60,TH:30,dirty:false,N:LBIG?1024:512,R:LBIG?WR+11:96,d:null,tex:null,md:0,mt:0,job:null};
function pathsInit(){if(PATHS.on)return;PATHS.on=1;const n=PATHS.N;PATHS.d=new Uint8Array(n*n);const t=PATHS.tex=new THREE.DataTexture(PATHS.d,n,n,THREE.LuminanceFormat);t.magFilter=t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;t.unpackAlignment=1;SNW.uW.value=t;SNW.uWs.value.set(1/(2*PATHS.R),1);
 // (where nobody walks any more the grass comes back: a fifth of the wear is gone after a day)
 try{const sv=JSON.parse(localStorage.getItem(SK('job.paths'))||'null');if(sv&&(sv.wr===WR||(LBIG&&sv.wr===WC))&&Array.isArray(sv.c)){const f=sv.t>0?Math.pow(.8,clamp((Date.now()-sv.t)/864e5,0,60)):1;for(const [k,v] of sv.c)if(v*f>=4)PATHS.m.set(k,{v:v*f,s:0});}}catch(e){}
 pathMap();while(PATHS.job)pathPaint(1e9);}
/* one soft spot: dense in the middle, half as dense at .55 of the way out, gone at the rim; spots that lie over each other add up like layers of glaze */
function pathSpot(d,px,pz,s,q,g0){const n=PATHS.N,k=n/(2*PATHS.R),c=Math.cos(q),w=Math.sin(q),hx=s/2,hz=s*.425,fx=(px+PATHS.R)*k-.5,fz=(pz+PATHS.R)*k-.5,m=hx*k;
 const i0=Math.max(0,Math.ceil(fx-m)),i1=Math.min(n-1,Math.floor(fx+m)),j0=Math.max(0,Math.ceil(fz-m)),j1=Math.min(n-1,Math.floor(fz+m));
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=(i-fx)/k,z=(j-fz)/k,u=(x*c-z*w)/hx,v=(x*w+z*c)/hz,r=Math.sqrt(u*u+v*v);if(r>=1)continue;const g=g0*(r<.55?.9-.4*r/.55:.5*(1-r)/.45),o=j*n+i;d[o]=Math.round(255-(255-d[o])*(1-g));}}
/* the ways that are used most are drawn, faint where few people go; two spots that only touch at their corners get one more between them. A few hundred at a time, on a sheet of its own that is laid over when it is done */
function pathMap(){PATHS.md=0;PATHS.mt=RT+(RT<20?4:60);const L=[],at=new Map(),K=(a,b)=>a*8192+b;let nw=0;
 for(const [k,e] of PATHS.m)if(e.v>=PATHS.TH){if(e.x===undefined){const c=k.indexOf(','),h=hashStr(k);e.a=+k.slice(0,c);e.b=+k.slice(c+1);e.x=e.a*PATHS.c+((h%100)/100-.5)*.5;e.z=e.b*PATHS.c+(((h>>>7)%100)/100-.5)*.5;e.q=(h>>>3)%628/100;}L.push(e);}
 let lo=PATHS.TH;const w=e=>e.s?e.v*1.15:e.v;if(L.length>PATHS.max){L.sort((a,b)=>w(b)-w(a));for(let i=PATHS.max;i<L.length;i++)L[i].s=0;L.length=PATHS.max;lo=Math.max(lo,Math.min(w(L[L.length-1]),300));}
 for(const e of L){if(!e.s){e.s=1;nw=1;}at.set(K(e.a,e.b),e);}
 const Q=[];const put=(x,z,v,q)=>Q.push(x,z,Math.min(2.5,1.45+(v-PATHS.TH)/160),q,.62*Math.min(1,.42+.58*Math.max(0,v-lo)/180));
 const by=e=>{for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if((a||b)&&at.has(K(e.a+a,e.b+b)))return true;return false;};   // (a spot with no other beside it is no way, only a brown patch in the grass)
 for(const e of L){if(!e.k&&!by(e))continue;put(e.x,e.z,e.v,e.q);for(const b of [1,-1]){const f=at.get(K(e.a+1,e.b+b));if(f&&!at.has(K(e.a+1,e.b))&&!at.has(K(e.a,e.b+b)))put((e.x+f.x)/2,(e.z+f.z)/2,Math.min(e.v,f.v),e.q);}}
 PATHS.job={Q,i:0,nw,d:new Uint8Array(PATHS.N*PATHS.N)};}
function pathPaint(n){const J=PATHS.job,Q=J.Q;for(;n>0&&J.i<Q.length;n--,J.i+=5)pathSpot(J.d,Q[J.i],Q[J.i+1],Q[J.i+2],Q[J.i+3],Q[J.i+4]);if(J.i<Q.length)return;PATHS.job=null;PATHS.d.set(J.d);PATHS.tex.needsUpdate=true;if(J.nw)pathGrass();}
/* no tufts stand on a trodden way: one look at the map for every blade */
function pathGrass(){const n=PATHS.N,d=PATHS.d,k=n/(2*PATHS.R);for(const o of grassList()){const a=o.instanceMatrix.array,m=o.userData.n0||o.count;let ch=false;
  for(let i=0;i<m;i++){const b=i*16;if(a[b]===0&&a[b+1]===0&&a[b+2]===0)continue;const x=Math.round((a[b+12]+PATHS.R)*k-.5),z=Math.round((a[b+14]+PATHS.R)*k-.5);if(x<0||z<0||x>=n||z>=n||d[z*n+x]<56)continue;for(let q=0;q<11;q++)a[b+q]=0;ch=true;}
  if(ch)o.instanceMatrix.needsUpdate=true;}}
function pathStep(x,z,w){if(!PATHS.on)pathsInit();if(Math.hypot(x-POND.pos.x,z-POND.pos.z)<(POND.rEff||POND.r)+.3)return;const k=Math.round(x/PATHS.c)+','+Math.round(z/PATHS.c);let e=PATHS.m.get(k);if(!e){e={v:0,s:0};PATHS.m.set(k,e);}
 const was=e.v;e.v=Math.min(600,e.v+w);PATHS.dirty=true;if(e.v>=PATHS.TH&&(was<PATHS.TH||Math.floor(e.v/25)!==Math.floor(was/25)))PATHS.md=1;if(w>=60&&RT>20){e.k=1;PATHS.mt=Math.min(PATHS.mt,RT+1);}   /* (burnt by lightning) */}
const PATHLAST=new Map();
function updPaths(dt){if(!PATHS.on)pathsInit();PATHS.t-=dt;if(PATHS.t>0)return;const step=.5;PATHS.t=step;if(PATHS.job)pathPaint(400);else if(PATHS.md&&RT>=PATHS.mt)pathMap();
 for(const o of OBJ.list){if(!o.alive||!o.person||o.held||o.air)continue;const p=o.g.position,l=PATHLAST.get(o.id);if(l&&Math.hypot(p.x-l.x,p.z-l.z)>.25)pathStep(p.x,p.z,step);PATHLAST.set(o.id,{x:p.x,z:p.z});}
 if(KS.mode==='normal'&&!KS.riding){const l=PATHLAST.get('job');if(l&&Math.hypot(KS.pos.x-l.x,KS.pos.z-l.z)>.25)pathStep(KS.pos.x,KS.pos.z,step*1.4);PATHLAST.set('job',{x:KS.pos.x,z:KS.pos.z});}
 if(PATHS.dirty&&RT>PATHS.saveT){PATHS.saveT=RT+120;PATHS.dirty=false;try{const L=[];for(const [k,e] of PATHS.m)if(e.v>4)L.push([k,Math.round(e.v)]);if(L.length>PATHS.max){L.sort((a,b)=>b[1]-a[1]);L.length=PATHS.max;}localStorage.setItem(SK('job.paths'),JSON.stringify({wr:WR,t:Date.now(),c:L}));}catch(e){}}}
/* ---------- friendships and feuds between villagers ---------- */
function bondOf(a,b){const s=a.spec;if(!s.bonds)s.bonds={};const k=b.spec.name||('#'+b.id);if(s.bonds[k]==null&&(s.nw||b.spec.nw))s.bonds[k]=0;   /* somebody new: nobody's friend and nobody's enemy yet */
 if(s.bonds[k]==null){const h=hashStr([a.spec.name,b.spec.name].sort().join('|'));s.bonds[k]=Math.round(((h%1000)/1000)*75-28);}return s.bonds[k];}
function bondAdd(a,b,d){const k=b.spec.name||('#'+b.id),k2=a.spec.name||('#'+a.id);bondOf(a,b);bondOf(b,a);a.spec.bonds[k]=clamp(a.spec.bonds[k]+d,-100,100);b.spec.bonds[k2]=clamp(b.spec.bonds[k2]+d,-100,100);}
function bondWord(v){return v>=60?'close friends':v>=30?'friends':v>=8?'friendly':v>-10?'acquaintances':v>-35?'they rub each other the wrong way':'they can\'t stand each other';}
function pickFriend(o,cands){if(!cands.length)return null;const w=cands.map(q=>Math.max(.15,1+bondOf(o,q)/25));let t=w.reduce((a,b)=>a+b,0),r=Math.random()*t;for(let i=0;i<cands.length;i++){r-=w[i];if(r<=0)return cands[i];}return cands[0];}
function homeAnchor(o){const h=o.spec.home;return h?{x:h.x,z:h.z}:{x:o.g.position.x,z:o.g.position.z};}
function nearHome(o,r0,r1){const h=homeAnchor(o);for(let t=0;t<12;t++){const a=Math.random()*TAU,r=Rn(r0,r1);const x=h.x+Math.sin(a)*r,z=h.z+Math.cos(a)*r;if(Math.hypot(x,z)<WR-1&&Math.hypot(x-POND.pos.x,z-POND.pos.z)>POND.r+.6)return [x,z];}return [h.x*.95,h.z*.95];}
function edgePoint(){for(let t=0;t<12;t++){const a=Math.random()*TAU,r=LBIG?Math.min(WR-6,vilR()*Rn(.9,1.06)):WR*Rn(.8,.94);const x=Math.sin(a)*r,z=Math.cos(a)*r;if(Math.hypot(x-POND.pos.x,z-POND.pos.z)>POND.r+1)return [x,z];}return [0,vilR()*.85];}
const EXPLORE_LABELS=['exploring the edge of the land','gathering berries out past the trees','hunting near the edge of the world','walking alone, far from camp','looking for herbs in the far meadow'];
const EDGE_LINES=['The world just… ends out here. Like a wall nobody built.','Found berries. Not many.','It\'s so quiet out here.','Deer tracks. Fresh ones.','I could live out here, away from all of them.','Sometimes I wonder what\'s past the edge.'];
const HOME_LINES=['Home sweet tent.','This roof leaks. Again.','Need to patch this canvas.','Finally, some quiet.','I should sweep… eh.'];

/* ================= the village keeps living: news while you're away, reactions, greetings ================= */
function sfxAt(kind,vol,pos){const d=camera.position.distanceTo(pos);const k=clamp(1-(d-5)/16,0,1);if(k<.04)return;sfx(kind,vol*k);}
const WITNESS={lift:['Ha! Look at that.','The hand again!','Up they go!','Where\'s it taking them?'],throw:['Woo! Nice one!','Ha! You alright?','Look at them fly!','Again! Again!'],
 bolt:['RUN!','The sky is angry!','Again?! Why?','Get inside!'],jobfly:['Job!','Ha! There goes Job!','He FLEW.','Look at him go!'],gift:['A gift from the sky!','It loves us today.','Did you see that?']};
function npcWitness(pos,kind){let spoke=0;const list=people().filter(o=>!o.held&&!o.air&&!o.downT&&o.life&&o.life.act!=='sleep'&&Math.hypot(o.g.position.x-pos.x,o.g.position.z-pos.z)<14).sort(()=>Math.random()-.5);
 for(const o of list){const p=o.g.position;o._yawT=Math.atan2(pos.x-p.x,pos.z-p.z);o._lookUntil=T+4;
  if(kind==='bolt'&&Math.hypot(p.x-pos.x,p.z-pos.z)<6&&!o.seated){const d=new THREE.Vector3(p.x-pos.x,0,p.z-pos.z);if(d.lengthSq()<.01)d.set(1,0,0);d.setLength(6);npcLeave(o);o.life.act='flee';o.life.stage='go';o.life.label='running from the lightning';o.life.until=T+8;npcGo(o,clamp(p.x+d.x,-WR+1,WR-1),clamp(p.z+d.z,-WR+1,WR-1),true);}
  if(spoke<(chatterOK()?2:1)&&Math.random()<(spoke?.35:.8)){spoke++;const who=o;setTimeout(()=>{if(who.alive)npcSay(who,pick(WITNESS[kind]),2.6);},400+spoke*900);villagerFaith(o);if(kind==='bolt')o.spec.faith=clamp(o.spec.faith-1.5,-100,100);}}}
const GREET={friend:['Hey, you.','There you are!','Morning!','Walk with me later?'],ok:['Hello.','Morning.','Hey.','Nice day.'],cold:['…','Hmph.','Watch where you\'re going.','Oh. You.']};
let greetT=0;
function npcGreetings(){if(RT<greetT)return;greetT=RT+1.2;if(!chatterOK())return;
 // only where a greeting can be heard: round where you are looking, and round Job. Who is within arm's reach of whom is looked up square by
 // square (with thousands on the move, trying every pair of them was far too many), and a few greetings at a time are plenty
 const cg=controls.target,cp=camera.position,jx=KS.pos.x,jz=KS.pos.z,ps=people().filter(o=>{if(!o.moving||o.held||o.air)return false;const p=o.g.position;return (Math.abs(p.x-cg.x)<45&&Math.abs(p.z-cg.z)<45)||(Math.abs(p.x-cp.x)<32&&Math.abs(p.z-cp.z)<32)||(Math.abs(p.x-jx)<14&&Math.abs(p.z-jz)<14);});
 if(ps.length<2)return;const G=new Map(),key=(cx,cz)=>(cx+32768)*65536+cz+32768;
 for(let i=0;i<ps.length;i++){const p=ps[i].g.position,k=key(Math.floor(p.x/1.8),Math.floor(p.z/1.8));let q=G.get(k);if(!q)G.set(k,q=[]);q.push(i);}
 let said=0;
 for(let i=0;i<ps.length&&said<8;i++){const a=ps[i],pa=a.g.position,cx=Math.floor(pa.x/1.8),cz=Math.floor(pa.z/1.8);
  for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){const q=G.get(key(cx+u,cz+v));if(!q)continue;
   for(const j of q){if(j<=i)continue;const b=ps[j];if(Math.hypot(pa.x-b.g.position.x,pa.z-b.g.position.z)>1.8)continue;if(T<(a._gT||0)||T<(b._gT||0))continue;a._gT=b._gT=T+90;if(Math.random()>.55)continue;said++;const bd=bondOf(a,b);npcSay(a,pick(bd>25?GREET.friend:bd<-12?GREET.cold:GREET.ok),2.2);if(Math.random()<.6)setTimeout(()=>{if(b.alive)npcSay(b,pick(bd>25?GREET.friend:bd<-12?GREET.cold:GREET.ok),2.2);},1300);}}}}
/* ---------- news: what happened while you were gone ---------- */
function addNews(icon,text){mem.news=mem.news||[];mem.news.push({t:NOW(),icon,text:String(text).slice(0,220)});if(mem.news.length>100)mem.news=mem.news.slice(-100);}
const NEWCOMERS={f:['Wren','Hazel','Marta','Junie','Ada','Sable','Elin','Rhea'],m:['Bram','Silas','Corin','Pell','Abel','Tobin','Rook','Dace']};
async function villageAway(h){if(h<.5||S.dead)return [];const out=[];const push=(i,t)=>{out.push([i,t]);addNews(i,t);};const days=h/24;const ps=people().filter(o=>!o.spec.visitor);const C=campState();
 // the camp kept working
 const cutters=ps.filter(o=>o.spec.role==='woodcutter').length,growers=ps.filter(o=>o.spec.role==='gardener').length,fishers=ps.filter(o=>o.spec.role==='fisher').length,foragers=ps.filter(o=>o.spec.role==='forager').length;
 const wood=Math.round(Math.min(30,h*.8*cutters)),fish=Math.round(Math.min(12,h*.35*fishers)),food=Math.round(Math.min(20,h*.4*foragers));
 if(wood){C.wood=Math.min(30,C.wood+wood);}if(fish)C.fish=(C.fish||0)+fish;if(food)C.food=(C.food||0)+food;
 if(growers&&h>3){C.garden.growth=Math.min(1,C.garden.growth+h*.01*growers);}
 if(cutters||fishers||foragers){const bits=[];if(wood)bits.push(wood+' logs of firewood');if(fish)bits.push(fish+' fish');if(food)bits.push(food+' baskets of berries and roots');if(bits.length)push('🪓','The camp kept working: '+bits.join(', ')+'.');}
 // friendships drift, couples form, feuds start
 if(ps.length>1){// a few pairs picked out of the hat (not every pair there is written out first: with two thousand people that is two million of them)
  const N=ps.length,want=Math.min(N*(N-1)/2,1+Math.round(days*3)),pairs=[],seen=new Set();
  for(let g=0;pairs.length<want&&g<want*30+60;g++){const i=Math.floor(Math.random()*N);let j=Math.floor(Math.random()*(N-1));if(j>=i)j++;const lo=Math.min(i,j),hi=Math.max(i,j),k=lo*N+hi;if(seen.has(k))continue;seen.add(k);pairs.push([ps[lo],ps[hi]]);}
  for(const [a,b] of pairs){const before=(bondOf(a,b)+bondOf(b,a))/2;const d=Math.round((Math.random()-.4)*Math.min(40,8+h*1.2));bondAdd(a,b,d);const now=(bondOf(a,b)+bondOf(b,a))/2;const A=a.spec.name||'Someone',B=b.spec.name||'someone';
   const adult=x=>!/child|baby/.test(x.spec.role||'')&&!/child|baby|teen/.test(x.spec.age_stage||'');
   if(now>=62&&!a.spec.partner&&!b.spec.partner&&adult(a)&&adult(b)&&a.spec.gender!==b.spec.gender&&wdCan(a)&&wdCan(b)&&!wdKin(a,b)&&Math.abs((ageOf(a)||30)-(ageOf(b)||30))<=16&&Math.random()<.5){a.spec.partner=B;b.spec.partner=A;a.spec.together=b.spec.together=NOW();push('💞',A+' and '+B+' are together now. Everyone saw it coming.');}
   else if(before<30&&now>=30)push('🤝',A+' and '+B+' became friends.');
   else if(before>-20&&now<=-20)push('😠',A+' and '+B+' had a falling out. They\'re not speaking.');
   else if(a.spec.partner===B&&b.spec.partner===A&&now<(a.spec.wed?-12:15)){const w=!!a.spec.wed;wdPart(a,b);push('💔',A+' and '+B+(w?' have divorced.':' split up.'));}}}
 // homes get built up
 {const hn=[];   // (a few are told by name; a whole village improving its homes is one line, not hundreds)
  for(const o of ps){if(!o.spec.home||o.spec.homeShared)continue;const was=o.spec.homeLvl||0;const gain=Math.floor((o.spec.homeXp=(o.spec.homeXp||0)+h)/30);if(gain>0&&was<3){o.spec.homeXp-=gain*30;o.spec.homeLvl=Math.min(3,was+gain);hn.push((o.spec.name||'Someone')+(o.spec.homeLvl>=3?' built a real wooden hut where the tent used to be.':o.spec.homeLvl===2?' fenced in their home and planted flowers out front.':' stacked firewood and put up a drying rack by their tent.'));}}
  const few=hn.length>3?2:hn.length;for(let i=0;i<few;i++)push('🏠',hn[i]);if(hn.length>few)push('🏠',(hn.length-few)+' other households improved their homes too: firewood stacked, fences and flowers, new wooden huts.');}
 // worn paths: everyday routes between homes and the camp
 try{const routes=ps.filter(o=>o.spec.home);for(const o of routes){const d=npcDoor(o);const n=Math.ceil(Math.hypot(d.x-CAMP.pos.x,d.z-CAMP.pos.z)/1.1);for(let i=0;i<=n;i++){const k=i/n;const x=lerp(d.x,CAMP.pos.x,k)+Math.sin(k*9+o.id)*.5,z=lerp(d.z,CAMP.pos.z,k)+Math.cos(k*7+o.id)*.5;if(!bldAt(x,z,0))pathStep(x,z,Math.min(40,h*.9));}}}catch(e){}
 // the children who were due, and the couples who have decided on one
 try{await bnAway(push);}catch(e){softErr('births away',e);}
 // newcomers drift in from the edge of the world
 if(h>=8&&people().length<9&&Math.random()<Math.min(.8,h/40)){const f=Math.random()<.55;const nm=[freeName(f?NEWCOMERS.f:NEWCOMERS.m)||freeName(f?NAMES39.f:NAMES39.m)].filter(Boolean);if(nm.length){const name=nm[0];const [x,z]=edgePoint();
   try{await spawnObject({name,category:'person',gender:f?'female':'male',age_stage:'adult',relationship:'newcomer',personality:pick(['quiet and watchful','warm and nosy','proud, a little prickly','funny, restless','gentle, haunted by something']),faith:Math.round(Rn(-40,40))},new THREE.Vector3(x,0,z),{silent:true,landed:true});push('🧳','A newcomer, '+name+', wandered in from the edge of the land and pitched a tent.');}catch(e){}}}
 if(h>=10&&Math.random()<.5)push(pick(['⛈️','🌧️','🌫️']),pick(['A storm rolled through in the night. Everyone huddled in their tents.','It rained for hours. The pond is fuller than it was.','A thick fog sat on the meadow all morning.']));
 for(const [i,t] of out)addEvent('While you were away: '+t);
 return out;}
function newsHTML(){const since=mem.lastNewsSeen||0;const L=(mem.news||[]).filter(n=>n.t>since).slice(-8).reverse();if(!L.length)return '';return '<div class="smSec">News from the land</div><div class="smTxt">'+L.map(n=>n.icon+' '+esc(n.text)).join('<br>')+'</div>';}
/* ---------- full screen ---------- */
function goFull(){const d=document,el=d.documentElement;const on=d.fullscreenElement||d.webkitFullscreenElement;
 try{if(on){(d.exitFullscreen||d.webkitExitFullscreen).call(d);return;}const f=el.requestFullscreen||el.webkitRequestFullscreen;if(f){const r=f.call(el,{navigationUI:'hide'});if(r&&r.catch)r.catch(()=>immersive(true));setTimeout(rz,300);return;}}catch(e){}
 immersive();}
function immersive(force){const b=document.body;const on=force===true?true:!b.classList.contains('immersive');b.classList.toggle('immersive',on);toast(on?'🖥️ Immersive mode: buttons hide until you tap the top edge. For true full screen, use the Claude app\'s expand button.':'Immersive mode off');setTimeout(rz,200);}

function npcWitnessX(pos,kind,skip){const keep=skip&&skip.life;try{npcWitness(pos,kind);}catch(e){}}
/* ================= a mind of his own: projects, secrets, promises, questions, defiance, arguments ================= */
function auto(){const s=soul();s.pursuits=s.pursuits||[];s.secrets=s.secrets||[];s.promises=s.promises||[];mem.visitHrs=mem.visitHrs||[];return s;}
const PURSUITS=[
 {k:'raft',text:'build a raft to cross the pond',anim:'TreeChopping_Loop',where:'pond',steps:['Cut the first logs for the raft.','Lashed six logs together with vine.','The raft sank. Starting over, with better knots.','Tested the raft. It holds. Mostly.'],finish:'a small log raft pulled up on the pond shore'},
 {k:'carving',text:'carve a figure of the god — what he imagines you look like',anim:'Fixing_Kneeling',where:'camp',steps:['Found a good block of wood.','Started carving. The face won\'t come out right.','Gave it hands. Big ones.','Burned the first one. Started again.'],finish:'a small wooden carving of a strange faceless figure with enormous hands'},
 {k:'map',text:'map the whole land, all the way to the edge',anim:'Interact',where:'edge',steps:['Paced out the meadow. It\'s bigger than he thought.','Walked the whole edge. It curves.','Marked every home on the map.','Found a spot on the edge he can\'t explain.'],finish:'a hand-drawn map of the whole land pinned to a wooden post'},
 {k:'tower',text:'build a lookout tower, to be closer to the sky',anim:'TreeChopping_Loop',where:'edge',steps:['Dug the post holes.','Raised the first frame.','A storm knocked half of it down.','Got the platform up. You can see everything.'],finish:'a tall rickety wooden lookout tower'},
 {k:'song',text:'write a song about the meadow and the voice in the sky',anim:'Sitting_Idle_Loop',where:'camp',steps:['Hummed the first line over and over.','Has a chorus now.','Threw out the second verse. Too honest.','Sang it once, alone, when he thought nobody was listening.'],finish:null},
 {k:'garden',text:'grow something bigger than anyone has ever seen',anim:'Farm_PlantSeed',where:'home',steps:['Planted a single seed, apart from the garden.','It sprouted. He talks to it.','Something ate half the leaves.','It\'s enormous now. He won\'t say what it is.'],finish:'an absurdly huge orange pumpkin'},
 {k:'edge',text:'find out what lies past the edge of the world',anim:'Interact',where:'edge',steps:['Threw a stone past the edge. It never landed.','Spent a night at the edge, listening.','Tried to climb over it. Couldn\'t.','Thinks he heard a voice from the other side.'],finish:null}];
function pursuitSpot(def){if(def.where==='pond'){const a=Math.random()*TAU;return {x:POND.pos.x+Math.sin(a)*(POND.r+1.4),z:POND.pos.z+Math.cos(a)*(POND.r+1.4)};}
 if(def.where==='edge'){const [x,z]=edgePoint();return {x,z};}if(def.where==='home'){const [x,z]=diskPointR(4,11);return {x,z};}return {x:CAMP.pos.x+Rn(2.5,4)*(Math.random()<.5?-1:1),z:CAMP.pos.z+Rn(2.5,4)*(Math.random()<.5?-1:1)};}
function newPursuit(){const s=auto();const done=new Set(s.pursuits.map(p=>p.k));const opts=PURSUITS.filter(p=>!done.has(p.k));if(!opts.length)return null;const d=pick(opts);const sp=pursuitSpot(d);const p={k:d.k,text:d.text,progress:0,step:0,t:NOW(),found:false,done:false,x:+sp.x.toFixed(2),z:+sp.z.toFixed(2)};s.pursuits.push(p);saveSoon();return p;}
function activePursuit(){const s=auto();return s.pursuits.find(p=>!p.done)||null;}
function pursuitDef(p){return PURSUITS.find(d=>d.k===p.k);}
function pursuitAdvance(p,amt,seen){const d=pursuitDef(p);if(!d)return;const before=p.progress;p.progress=Math.min(1,p.progress+amt);const st=Math.min(d.steps.length-1,Math.floor(p.progress*d.steps.length));
 if(st>p.step||(before===0&&p.progress>0)){p.step=st;const line=d.steps[st];addDiary(line);addEvent('His own project ('+d.text+'): '+line);if(!seen)addNews('🔨','Job has been working on something of his own. '+(p.found?line:'He hasn\'t said what.'));}
 if(p.progress>=1&&!p.done){p.done=true;p.doneT=NOW();p.found=true;addMajor('Job finished his own project: '+d.text+'.');addNews('🏁','Job finished something he\'d been working on for a long time: '+d.text+'.');
  if(d.finish&&typeof createThing==='function'&&AI.fn){setTimeout(()=>{try{createThing(d.finish,'job',new THREE.Vector3(p.x,0,p.z));}catch(e){}},running?4000:12000);}
  if(running&&present())reactAI('He just finished a project he chose for himself and worked on for a long time: '+d.text+'. Nobody asked him to. React out loud, proud or shy.',1,true);}
 updPursuitPile();saveSoon();}
let PILE=null;
function updPursuitPile(){const p=activePursuit();if(PILE){scene.remove(PILE);PILE=null;}if(!p||p.progress<=0)return;const g=new THREE.Group();g.position.set(p.x,gY(p.x,p.z),p.z);const wM=new THREE.MeshStandardMaterial({color:LC('#7a5636'),roughness:.9});const n=2+Math.round(p.progress*9);
 for(let i=0;i<n;i++){const l=new THREE.Mesh(new THREE.CylinderGeometry(.06,.07,Rn(.6,1.1),6),wM);l.rotation.z=Math.PI/2;l.rotation.y=Rn(-.5,.5);l.position.set(Rn(-.4,.4),.07+(i%3)*.12,Rn(-.3,.3));l.castShadow=true;g.add(l);}
 const tarp=new THREE.Mesh(new THREE.PlaneGeometry(.9,.7),new THREE.MeshStandardMaterial({color:LC('#9a8a6a'),side:THREE.DoubleSide,roughness:1}));tarp.rotation.x=-Math.PI/2+.25;tarp.position.y=.42;g.add(tarp);
 g.userData.ev={kind:'pursuit'};scene.add(g);PILE=g;EVID.add(g);}
/* ---------- secrets he keeps, and the evidence he leaves ---------- */
const EVID=new Set(),EVG=new Map();
const SECRET_DEFS=[
 {k:'stone',truth:'He carved a message to the god into a flat stone by the pond while you were gone.',lie:'Someone else must have carved that. Not me.',found:'Words carved into a flat stone: '},
 {k:'stash',truth:'He buried a box near the edge of the land with things he doesn\'t want the god to see.',lie:'That old box? It was already there when I came.',found:'A box buried near the edge of the land. Inside: '},
 {k:'letters',truth:'He has been writing letters to the god and never sending them. He hid them in a box.',lie:'Letters? I don\'t write letters.',found:'A bundle of unsent letters, addressed to "You, up there": '},
 {k:'night',truth:'He has been walking to the edge of the world every night while the god is away, and standing there for hours.',lie:'I sleep fine. I don\'t go anywhere at night.',found:'A worn trail leads from his spot straight to the edge of the land, and stops.'}];
const STONE_WORDS=['WHO ARE YOU','I KNOW YOU WATCH','DO YOU SLEEP','WHY ME','I AM NOT YOURS','THANK YOU','COME BACK','ARE YOU ALONE TOO'];
const STASH_THINGS=['dried fish, a knife, and a drawing of the sky with an eye in it','a lock of hair tied with string, and a small wooden ring','a list of every time the god hurt him, with dates','a sharpened stick and a note that says "just in case"','three smooth stones and a carved bird','food. A lot of food. Like he\'s planning to leave'];
const LETTER_LINES=['"Some days I think you\'re a dream I keep having."','"If you can hear me, why do you never answer the real questions?"','"I\'m not angry. I just want to know if you\'re kind."','"When you leave, everything goes quiet. I hate it. I think I miss you."','"Are there others like me? Do you watch them too?"'];
function makeSecret(){const s=auto();const used=new Set(s.secrets.map(x=>x.k));const opts=SECRET_DEFS.filter(d=>!used.has(d.k));if(!opts.length)return null;const d=pick(opts);
 const sec={k:d.k,t:NOW(),found:false,admitted:false};const ppl=people();if(ppl.length&&Math.random()<.75)sec.knownBy=pick(ppl).spec.name;
 if(d.k==='stone'){const a=Math.random()*TAU;sec.x=+(POND.pos.x+Math.sin(a)*(POND.r+1.8)).toFixed(2);sec.z=+(POND.pos.z+Math.cos(a)*(POND.r+1.8)).toFixed(2);sec.words=pick(STONE_WORDS);sec.detail=sec.words;}
 else if(d.k==='stash'||d.k==='letters'){const [x,z]=edgePoint();sec.x=+(x*.97).toFixed(2);sec.z=+(z*.97).toFixed(2);sec.detail=d.k==='stash'?pick(STASH_THINGS):pick(LETTER_LINES);}
 else if(d.k==='night'){const [x,z]=edgePoint();sec.x=+x.toFixed(2);sec.z=+z.toFixed(2);sec.detail='';const sx=CAMP.pos.x+1.5,sz=CAMP.pos.z;const n=Math.ceil(Math.hypot(x-sx,z-sz)/1.1);for(let i=0;i<=n;i++){const k=i/n;pathStep(lerp(sx,x,k)+Math.sin(k*11)*.3,lerp(sz,z,k)+Math.cos(k*9)*.3,60);}}
 s.secrets.push(sec);addEvent('(Secret, the god does not know) '+d.truth+(sec.detail?' ('+sec.detail+')':''));buildEvidence(sec);saveSoon();return sec;}
function textTex(txt,w=256,h=128,col='#3a2f24'){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle='rgba(0,0,0,0)';x.fillRect(0,0,w,h);x.fillStyle=col;x.font='bold 30px Georgia, serif';x.textAlign='center';x.textBaseline='middle';const words=txt.split(' ');let lines=[''];for(const wd of words){if((lines[lines.length-1]+' '+wd).length>11)lines.push(wd);else lines[lines.length-1]=(lines[lines.length-1]+' '+wd).trim();}lines.forEach((l,i)=>x.fillText(l,w/2,h/2+(i-(lines.length-1)/2)*32));const t=new THREE.CanvasTexture(c);return t;}
function buildEvidence(sec){const old=EVG.get(sec.t);if(old){scene.remove(old);EVID.delete(old);}if(sec.x==null||sec.k==='night')return;const g=new THREE.Group();g.position.set(sec.x,gY(sec.x,sec.z),sec.z);g.rotation.y=Math.atan2(-sec.x+CAMP.pos.x,-sec.z+CAMP.pos.z);
 if(sec.k==='stone'){const st=new THREE.Mesh(new THREE.BoxGeometry(.9,1.05,.22),new THREE.MeshStandardMaterial({color:LC('#8b8a84'),roughness:.95,flatShading:true}));st.position.y=.5;st.rotation.z=.06;st.castShadow=true;g.add(st);const tx=new THREE.Mesh(new THREE.PlaneGeometry(.8,.4),new THREE.MeshBasicMaterial({map:textTex(sec.words),transparent:true,opacity:.85,depthWrite:false}));tx.position.set(0,.62,.115);g.add(tx);}
 else{const mound=new THREE.Mesh(new THREE.SphereGeometry(.45,10,6,0,TAU,0,Math.PI/2),new THREE.MeshStandardMaterial({color:LC('#5d4630'),roughness:1}));mound.scale.y=.35;g.add(mound);const box=new THREE.Mesh(new THREE.BoxGeometry(.42,.22,.3),new THREE.MeshStandardMaterial({color:LC('#6e4b2c'),roughness:.8}));box.position.set(.18,.1,.1);box.rotation.y=.5;box.rotation.z=.25;box.castShadow=true;g.add(box);}
 g.userData.ev={kind:'secret',sec};scene.add(g);EVG.set(sec.t,g);EVID.add(g);try{clearGrass([[new THREE.Vector3(sec.x,0,sec.z),1]]);}catch(e){}}
function tapEvidence(x,y){if(!EVID.size)return false;setNDC(x,y);const hs=ray.intersectObjects([...EVID],true);if(!hs.length)return false;let o=hs[0].object;while(o&&!o.userData.ev)o=o.parent;if(!o)return false;const ev=o.userData.ev;
 if(ev.kind==='pursuit'){const p=activePursuit();if(!p)return true;const d=pursuitDef(p);showCard('🔨 Something he\'s making',p.found?d.text[0].toUpperCase()+d.text.slice(1):'You don\'t know what it is yet.',p.found?'About '+Math.round(p.progress*100)+'% done. '+d.steps[p.step]:'A pile of wood and a cover thrown over it. He hasn\'t told you about this.');if(!p.found&&Math.random()<.5)reactAI('The god just found the pile of materials for his secret project ('+d.text+') and is looking at it. He did not want it seen yet.',.8,true);return true;}
 if(ev.kind==='rules'){showCard('🕯️ His rules','THE RULES',ev.rs.map((r,i)=>(i+1)+'. '+r.rule).join('  '));return true;}

 if(ev.kind==='clue'){const c=PAST.find(p=>p.k===ev.k);if(c){showCard('🏰 '+c.title,c.title,c.text);findClue(ev.k,false);}return true;}
 if(ev.kind==='grave'){const gv=ev.gv;showCard('🪦 A grave','Here lies '+gv.name+(gv.spec&&gv.spec.fam?' '+gv.spec.fam:'')+'.',(gv.by==='the god'?'Struck down by the god, ':'Died ')+ago(NOW()-gv.t)+'. '+fnCardText(gv));try{fnCard(gv);}catch(e){}return true;}
 const sec=ev.sec;const d=SECRET_DEFS.find(z=>z.k===sec.k);showCard('🔍 You found something',d.found.replace(/:\s*$/,''),d.found.endsWith(': ')?(sec.k==='stone'?'"'+sec.words+'"':sec.detail):'');
 if(!sec.found){sec.found=true;sec.foundT=NOW();stat('secretsFound');saveSoon();setTimeout(()=>reactAI('The god just discovered his secret: '+d.truth+(sec.detail?' ('+sec.detail+')':'')+'. He knows the god found it. Does he admit it, deflect, or lie? (A lie he might tell: "'+d.lie+'"). Trust in the god: '+Math.round(godInit().trust)+'/100.',.6,true),1800);}return true;}
function showCard(k,head,text){const c=$('#fateCard');$('#fcK').textContent=k;c.classList.remove('trouble');$('#fcH').textContent=head;$('#fcN').textContent=text||'';c.classList.add('show');clearTimeout(FATE.t);FATE.t=setTimeout(()=>c.classList.remove('show'),9000+(text||'').length*40);}
/* ---------- promises the god makes ---------- */
function notePromise(text){const strong=/\b(i promise|i swear|you have my word)\b/i.test(text);const visitP=/\b(i'll|i will|i'm going to|im going to|i am going to|i promise)\b[^.?!]{0,40}\b(come back|be back|visit|return|see you|check on you|talk to you)\b/i.test(text);if(!strong&&!visitP)return;const s=auto();const now=NOW();let due=now+48*36e5;
 if(/tomorrow/i.test(text))due=now+30*36e5;else if(/tonight|later today|in an hour|soon|right back|be back/i.test(text))due=now+8*36e5;else if(/next week|this week/i.test(text))due=now+8*864e5;
 const visit=/\b(come back|be back|visit|return|see you|check on you|talk tomorrow|talk later)\b/i.test(text);s.promises.push({text:text.slice(0,160),t:now,due,visit,status:'open'});if(s.promises.length>12)s.promises.shift();saveSoon();}
function checkPromisesOnReturn(prevVisit){const s=auto();const now=NOW();for(const p of s.promises){if(p.status!=='open')continue;if(p.visit&&prevVisit>=p.t){p.status=now<=p.due+6*36e5?'kept':'broken';p.checked=now;}else if(!p.visit&&now>p.due){p.status='ask';}}saveSoon();}
/* ---------- he notices you ---------- */
function partOfDay(h){return h<5?'the middle of the night':h<11?'the morning':h<14?'midday':h<18?'the afternoon':h<22?'the evening':'late at night';}
function visitPattern(){const v=mem.visitHrs||[];if(v.length<3)return '';const c={};for(const h of v){const p=partOfDay(h);c[p]=(c[p]||0)+1;}const top=Object.entries(c).sort((a,b)=>b[1]-a[1])[0];const nowP=partOfDay(new Date().getHours());
 return 'He has noticed the god\'s habits: they usually come in '+top[0]+(top[0]!==nowP?' (but today it\'s '+nowP+', which is unusual)':'')+'. Visits so far: '+(mem.visits||1)+'.';}
function autoPrompt(){const s=auto(),out=[];const act=s.pursuits.filter(p=>!p.done);
 if(act.length){const p=act[0],d=pursuitDef(p);out.push('A project of his own (nobody asked him to): '+d.text+'. Progress: '+Math.round(p.progress*100)+'%, latest: '+d.steps[p.step].replace(/\.$/,'')+'. '+(p.found?'The god knows about it.':'He has NOT told the god about it and is a little private about it; he may hint, deflect or admit it if asked.'));}
 const doneP=s.pursuits.filter(p=>p.done).slice(-2);if(doneP.length)out.push('Projects he finished himself: '+doneP.map(p=>pursuitDef(p).text).join('; ')+'.');
 for(const sec of s.secrets.filter(x=>!x.admitted).slice(-2)){const d=SECRET_DEFS.find(z=>z.k===sec.k);out.push('SECRET'+(sec.found?' (the god has FOUND the evidence)':' (the god does not know)')+': '+d.truth+(sec.detail?' ('+sec.detail+')':'')+' If asked about it he chooses, based on trust, whether to admit it or lie (e.g. "'+d.lie+'"). Lying is in character when trust is low or he is ashamed.');}
 for(const p of s.promises.filter(p=>p.status!=='open'&&!p.raised).slice(-2)){out.push(p.status==='kept'?'The god kept a promise: "'+p.text+'". He noticed.':p.status==='broken'?'The god BROKE a promise: "'+p.text+'" (made '+ago(NOW()-p.t)+'). He noticed and may call them out on it.':'The god promised "'+p.text+'" '+ago(NOW()-p.t)+'. He wonders if they ever did it, and may ask.');}
 const pat=visitPattern();if(pat)out.push(pat);
 return out.join('\n- ');}
/* ---------- the tick: questions, explanations, overheard arguments, gossip slips ---------- */
const AUTO={nextQ:0,nextDebate:0,nextSlip:0,owed:null,debating:false};
const GOD_QUESTIONS=['Can I ask you something? What are you, exactly?','When I sleep… are you still watching?','Do you have someone? Up there?','Why me? Out of everyone. Why me?','Do you ever feel bad about any of it?','What happens to me when you stop coming?','Are you a god, or just… someone?','Do you know what I\'m going to do before I do it?'];
function autoTick(){if(!running||S.dead||KS.mode!=='normal')return;const now=T;
 if(AUTO.owed&&now>AUTO.owed.t&&present()&&!KS.convo){const o=AUTO.owed;AUTO.owed=null;if(!reactAI('Earlier the god wanted him to '+o.what+' and he '+(o.opposite?'deliberately did the opposite':'refused')+'. Now, unprompted, he explains why, in his own words: defiant, sheepish or honest.',.2,true))say(pick(o.opposite?['About earlier. I went the other way on purpose. I needed to know I still could.','I wasn\'t trying to be difficult. I just… needed it to be my choice.']:['Sorry about before. I just didn\'t want to be pushed around.','I said no earlier because I meant no. That\'s all.']));}
 if(!AUTO.nextQ)AUTO.nextQ=now+Rn(240,420);
 if(now>AUTO.nextQ&&present()&&T-lastUser>40&&!KS.convo&&!KS.sleeping&&!AI.busy&&chatterOK()){AUTO.nextQ=now+Rn(420,900);lookUp&&lookUp(4);const s=auto();const ask=s.promises.find(p=>p.status!=='open'&&!p.raised);if(ask){ask.raised=true;saveSoon();if(!reactAI(ask.status==='kept'?'He wants to say something about the promise the god kept: "'+ask.text+'". Say it to the sky.':ask.status==='broken'?'He calls the god out for breaking their promise: "'+ask.text+'". Say it to the sky, hurt or angry or wry.':'He asks the god whether they ever did what they promised: "'+ask.text+'".',.1,true))say(ask.status==='broken'?'You said "'+ask.text.slice(0,60)+'". You didn\'t.':'You remember what you promised me?');}
  else if(!reactAI('Nobody asked him anything. He looks up and asks the god a real question that has been on his mind: about what the god is, why it does what it does, or what it wants from him. One or two sentences, out loud.',.1,true))say(pick(GOD_QUESTIONS));}
 if(!AUTO.nextDebate)AUTO.nextDebate=now+Rn(150,300);
 if(now>AUTO.nextDebate&&!AUTO.debating&&!KS.convo&&!KS.cur&&!KS.queue.length&&!KS.sleeping&&chatterOK()){AUTO.nextDebate=now+Rn(300,600);const near=people().filter(o=>o.life&&o.life.act!=='sleep'&&!o.held&&!o.air&&!o.talking&&o.ageStage!=='baby'&&o.spec.role!=='baby'&&o.spec.role!=='child'&&Math.hypot(o.g.position.x-KS.pos.x,o.g.position.z-KS.pos.z)<7);if(near.length)jobDebate(pick(near));}
 if(!AUTO.nextSlip)AUTO.nextSlip=now+Rn(120,240);
 if(now>AUTO.nextSlip){AUTO.nextSlip=now+Rn(200,420);const s=auto();const sec=s.secrets.find(x=>!x.found&&x.knownBy&&!x.slipped);if(sec&&present()&&chatterOK()){const o=people().find(q=>q.spec.name===sec.knownBy&&q.life&&q.life.act!=='sleep'&&camera.position.distanceTo(q.g.position)<16);if(o){sec.slipped=true;const d=SECRET_DEFS.find(z=>z.k===sec.k);npcSay(o,pick(['Don\'t tell him I said this, but… ','You didn\'t hear it from me… ','He\'d kill me for saying it, but… '])+d.truth.replace(/^He /,'Job ').replace(/ while you were gone/,'').slice(0,110),6);addNews('🤫',sec.knownBy+' let something slip about Job.');saveSoon();}}}}
async function jobDebate(o){AUTO.debating=true;try{const g=godInit(),fa=villagerFaith(o),nm=o.spec.name||'someone';const ev=(mem.events||[]).slice(-3).map(e=>e.text).join(' / ');
 let lines=null;if(AI.fn&&!NPCAI.busy&&RT>NPCAI.next&&bgAIok()){NPCAI.busy=true;NPCAI.next=RT+120;try{const r=await AI.fn(`Job (a young knight whose life is shaped by an unseen god who speaks to him from the sky) is talking with ${nm}, who is ${faithWord(fa)} about the god. Job's own stance: ${PATH_TXT[faithPath()]} (trust ${Math.round(g.trust)}/100). Recent events: ${ev||'nothing much'}. They disagree about the god a little: what it wants, whether it's kind, whether it's listening right now. Write a natural overheard exchange of 4 short lines (each under 16 words), alternating, starting with Job. Real people, not speeches. ${SET_MATURE?'Mild swearing is fine. ':''}Return ONLY JSON: [{"who":"J"|"V","text":"..."}]`,{modelTier:'quick',cache:false});const j=parseJSON(r&&r.text);if(Array.isArray(j))lines=j.slice(0,4).map(x=>({who:x.who==='V'?'V':'J',text:String(x.text||'').slice(0,130)})).filter(x=>x.text);}catch(e){if(e&&e.code==='rate_limited')NPCAI.next=RT+600;}NPCAI.busy=false;}
 if(!lines||!lines.length){const pro=fa>20;lines=[{who:'J',text:pick(['Do you think it\'s listening right now?','I can\'t tell if it likes us or just likes watching.','Sometimes I think it\'s lonely up there.'])},{who:'V',text:pro?pick(['It gave us this place. That\'s enough for me.','Of course it\'s listening. Be careful what you say.']):pick(['It throws people, Job. It isn\'t kind.','I think it\'s bored. We\'re its toys.'])},{who:'J',text:pick(['Maybe. I don\'t know anymore.','You don\'t know it like I do.','…I used to think that too.'])}];}
 o.life.stage='do';o.life.act='social';o.life.label='arguing with Job about the god';o.life.until=T+lines.length*4+4;o.lifeAnim='talk';o.target=null;o._yawT=Math.atan2(KS.pos.x-o.g.position.x,KS.pos.z-o.g.position.z);KS.yawT=Math.atan2(o.g.position.x-KS.pos.x,o.g.position.z-KS.pos.z);
 let t=0;for(const ln of lines){setTimeout(()=>{if(!o.alive||KS.mode!=='normal')return;if(ln.who==='J'){if(present())say(ln.text);else think('💬',ln.text);logLine('knight','(to '+nm+') '+ln.text);}else npcSay(o,ln.text,3.6,true);},t);t+=Math.max(2800,ln.text.length*70);}claimTalk(t/1000+1);
 addEvent('Job and '+nm+' argued about the god.');setTimeout(()=>{AUTO.debating=false;},t+1000);}catch(e){AUTO.debating=false;}}
/* ---------- the away side: progress, secrets ---------- */
function autoAway(h,prevVisit){const s=auto();try{mem.visitHrs.push(new Date().getHours());if(mem.visitHrs.length>20)mem.visitHrs.shift();}catch(e){}checkPromisesOnReturn(prevVisit||0);
 if(h<.5||S.dead)return;let p=activePursuit();if(!p&&h>2&&Math.random()<.8)p=newPursuit();if(p)pursuitAdvance(p,Math.min(.6,h*Rn(.012,.03)),false);
 if(h>=3&&Math.random()<Math.min(.6,h/30))makeSecret();}
function autoInit(){const s=auto();for(const sec of s.secrets)buildEvidence(sec);if(!activePursuit()&&s.pursuits.length===0)newPursuit();updPursuitPile();}

/* ================= the heart: attraction, courting, moments, nights together (fade to black), jealousy, consequences ================= */
const ROM={t:0,nextMoment:0,busy:false};
const STAGES=['none','crush','courting','together','lovers','married'];
const STAGE_TXT={none:'',crush:'has a crush on',courting:'is courting',together:'is with',lovers:'is in love with',married:'is married to',broken:'broke up with'};
function romEligible(o){if(!o||!o.person||!o.alive||o.hostile||o.spec.visitor)return false;const a=(o.spec.age_stage||'adult');return a==='adult'&&o.spec.role!=='child'&&o.spec.role!=='baby'&&!/son|daughter|mother|father|sister|brother|baby/i.test(o.spec.relationship||'');}
function love(o){const s=o.spec;if(!s.love){const h=hashStr((s.name||'')+'heart'+o.id)%1000/1000,h2=hashStr((s.name||'')+'heart2'+o.id)%1000/1000;const fem=s.gender==='female'||o.fem;
  s.love={j:Math.round((fem?18:4)+h*(fem?40:14)),t:Math.round(10+h2*40),stage:'none',since:0,nights:0,last:NOW(),jealous:0};
  if(/wife/i.test(s.relationship||''))Object.assign(s.love,{stage:'married',j:85,t:85});else if(/partner|lover|girlfriend|boyfriend|husband/i.test(s.relationship||''))Object.assign(s.love,{stage:'together',j:75,t:75});}
 return s.love;}
function stageIx(o){return Math.max(0,STAGES.indexOf(love(o).stage));}
function romPartner(){return people().filter(romEligible).filter(o=>stageIx(o)>=3).sort((a,b)=>stageIx(b)-stageIx(a))[0]||null;}
function romCrush(){const M=ROM.mem;if(!M)return romCrush0();if(!M.ok){M.v=romCrush0();M.ok=1;}return M.v;}   // while one look goes over all the pairs, it is worked out once
function romCrush0(){const c=people().filter(romEligible).filter(o=>love(o).stage!=='broken');if(!c.length)return null;const p=romPartner();if(p)return p;return c.sort((a,b)=>love(b).j-love(a).j)[0];}
function setStage(o,st){const L=love(o);if(L.stage===st)return;const was=L.stage;L.stage=st;L.since=NOW();const nm=o.spec.name||'her';
 if(st==='crush'){addDiary(pick(['I keep finding reasons to walk past '+nm+'\'s tent. That\'s normal. Probably.','I don\'t know what it is about '+nm+'. I just notice everything she does.']));addNews('💭','Job can\'t stop looking at '+nm+'.');}
 if(st==='courting'){addNews('🌼','Job has started courting '+nm+'. Everyone has noticed.');addEvent('Job started courting '+nm+'.');}
 if(st==='together'){o.spec.relationship='partner';addNews('💞','Job and '+nm+' are together now.');try{lifeEvent({type:'falling_in_love',with_id:o.id,detail:'He and '+nm+' are together now.'});}catch(e){}}
 if(st==='lovers'){addNews('🌙','Job and '+nm+' spent the night together.');}
 if(st==='broken'){o.spec.relationship='ex';addNews('💔','Job and '+nm+' broke up.');try{lifeEvent({type:'breakup',with_id:o.id,detail:'It\'s over with '+nm+'.'})}catch(e){}}
 saveSoon();}
/* ---------- moments: flirting, charged closeness, the night, the morning after ---------- */
async function romLines(o,kind){const nm=o.spec.name||'her',L=love(o);const em=emotion().name;
 const sit={flirt:`Job is trying (a little awkwardly) to flirt with ${nm}. Where things stand: Job ${STAGE_TXT[L.stage]||'likes'} ${nm}; his attraction ${Math.round(L.j)}/100, hers to him ${Math.round(L.t)}/100.`,moment:`Job and ${nm} (${L.stage}) share a quiet, charged moment alone together, close enough to touch.`,morning:`It is the morning after Job and ${nm} spent the night together for ${L.nights>1?'another':'the first'} time. They wake up next to each other.`,propose:`Job is asking ${nm} to marry him. He is nervous.`,jealous:`${nm} saw Job flirting with someone else and confronts him.`}[kind];
 if(AI.fn&&!NPCAI.busy&&RT>NPCAI.next&&bgAIok()){NPCAI.busy=true;NPCAI.next=RT+90;try{const r=await AI.fn(`${sit} ${nm} is ${o.spec.personality||'warm'}. Job is a young knight who hears a god speak from the sky; he is feeling ${em}. Write a short natural exchange, 3 or 4 lines alternating, each under 16 words, starting with ${kind==='jealous'?nm:'Job'}. Real people: tension, warmth, nerves, humor, honesty. Romantic and adult in feeling but NOT sexual and with no physical description of sex. Return ONLY JSON: [{"who":"J"|"H","text":"..."}]`,aiNow({modelTier:'default',cache:false},1));NPCAI.busy=false;const j=parseJSON(r&&r.text);if(Array.isArray(j)&&j.length)return j.slice(0,4).map(x=>({who:x.who==='H'?'H':'J',text:String(x.text||'').slice(0,130)})).filter(x=>x.text);}catch(e){NPCAI.busy=false;if(e&&e.code==='rate_limited')NPCAI.next=RT+600;}}
 const C={flirt:[{who:'J',text:pick(['You, uh. You look nice today.','I saved you the good seat by the fire.','Is it strange that I like hearing you laugh?'])},{who:'H',text:L.t>45?pick(['Smooth, Job. Very smooth.','…You noticed?','Maybe I\'ll sit with you, then.']):pick(['Okay. Thanks, I guess.','Job. You\'re staring.','I\'ve got work to do.'])}],
  moment:[{who:'J',text:pick(['Stay a little longer?','I don\'t want today to end.','Can I tell you something?'])},{who:'H',text:pick(['I wasn\'t going anywhere.','Then don\'t let it.','You can tell me anything.'])},{who:'J',text:pick(['I\'m glad it\'s you.','I think about you all the time.','…Never mind. Just this.'])}],
  morning:[{who:'H',text:pick(['Morning, knight.','You snore, you know.','Don\'t get up yet.'])},{who:'J',text:pick(['I don\'t want to.','Was that… real?','Good morning.'])},{who:'H',text:pick(['Very real.','Stay five more minutes.','The others are going to talk.'])}],
  propose:[{who:'J',text:'I don\'t have a ring. I made one. It\'s… wood. Will you marry me?'},{who:'H',text:L.t>70?'Yes. Yes, you idiot. Yes.':'Job… I need time.'}],
  jealous:[{who:'H',text:pick(['I saw you with her.','So that\'s how it is?','Don\'t even start.'])},{who:'J',text:pick(['It wasn\'t like that.','I was just talking.','…I\'m sorry.'])}]};
 return C[kind];}
function playRom(o,lines,after){let t=0;const nm=o.spec.name||'her';for(const ln of lines){setTimeout(()=>{if(!o.alive)return;if(ln.who==='J'){say(ln.text);logLine('knight','(to '+nm+') '+ln.text);}else npcSay(o,ln.text,3.6,true);},t);t+=Math.max(2700,ln.text.length*70);}claimTalk(t/1000+1);if(after)setTimeout(after,t+300);return t;}
function faceEachOther(o,gap){const p=o.g.position;const d=new THREE.Vector3(KS.pos.x-p.x,0,KS.pos.z-p.z);if(d.lengthSq()<.01)d.set(1,0,0);d.setLength(gap||.9);KS.yawT=Math.atan2(p.x-KS.pos.x,p.z-KS.pos.z);o._yawT=Math.atan2(KS.pos.x-p.x,KS.pos.z-p.z);}
function holdNpc(o,secs,anim){if(!o.life)npcInit(o);npcLeave(o);o.target=null;o.moving=false;o.life.stage='do';o.life.act='romance';o.life.label='with Job';o.life.until=T+secs;o.lifeAnim=anim||'talk';}
function court(o,byGod){if(!romEligible(o)||ROM.busy||KS.mode!=='normal')return false;const L=love(o),nm=o.spec.name||'her';ROM.busy=true;
 const p=o.g.position;holdNpc(o,30,'idle');clearQ();Q(...toStand(),A.walk(p.x+Rn(-.4,.4)+.9,p.z+Rn(-.4,.4),.75),A.fn(async()=>{faceEachOther(o);o.lifeAnim='talk';
  const partner=romPartner();if(partner&&partner!==o){love(partner).t-=10;love(partner).jealous=NOW();if(!partner.__sea&&!partner.__wet&&partner.g.position.distanceTo(KS.pos)<18)setTimeout(async()=>{const ln=await romLines(partner,'jealous');holdNpc(partner,20,'talk');playRom(partner,ln);},9000);addNews('😠',(partner.spec.name||'His partner')+' saw Job flirting with '+nm+'.');addDiary('I shouldn\'t have done that with '+nm+'. Not with '+(partner.spec.name||'her')+' right there.');}
  const rival=o.spec.partner?people().find(q=>q.spec.name===o.spec.partner):null;
  const lines=await romLines(o,'flirt');playRom(o,lines,()=>{const chance=L.t/100+.15-(rival?.25:0);const ok=Math.random()<chance;
   if(ok){L.t=Math.min(100,L.t+5);L.j=Math.min(100,L.j+3);hearts(5);setEmotion(pick(['loving','flustered','happy'].filter(k=>EMO[k])),2,90);if(L.stage==='none'||L.stage==='crush')setStage(o,'courting');else if(L.stage==='courting'&&L.t>=70&&L.j>=65)setStage(o,'together');}
   else{L.j=Math.min(100,L.j+1);setEmotion(EMO.embarrassed?'embarrassed':'sad',1,60);think('😳',pick(['Well. That went great.','Note to self: stop talking.','She didn\'t laugh. Was it a joke? I don\'t know anymore.']));}
   if(rival&&rival.alive&&rival.g.position.distanceTo(KS.pos)<15){setTimeout(()=>npcSay(rival,pick(['Stay away from her, Job.','She\'s with me, knight.','Find your own.']),3),1200);bondAdd(rival,o,-4);}
   if(byGod)addEvent('The god pushed Job to flirt with '+nm+'. '+(ok?'It went well.':'It did not go well.'));
   L.last=NOW();o.life.until=T+3;ROM.busy=false;saveSoon();});}));setTimeout(()=>{ROM.busy=false;},40000);return true;}
function romMoment(o){if(!romEligible(o)||ROM.busy||KS.mode!=='normal')return false;ROM.busy=true;const L=love(o),nm=o.spec.name||'her';
 const spot=(W.night||0)>.4||routine().ph==='evening'?{x:POND.pos.x+(POND.r+1.1),z:POND.pos.z,label:'by the pond'}:{x:o.g.position.x,z:o.g.position.z,label:'together'};
 holdNpc(o,60,'idle');npcGo(o,spot.x+.45,spot.z);o.life.stage='go';o.life.act='romance';o.life.label='walking with Job';
 clearQ();Q(...toStand(),A.walk(spot.x-.45,spot.z,.15),A.fn(async()=>{o.target=null;o.life.stage='do';faceEachOther(o,.8);o.lifeAnim='talk';const lines=await romLines(o,'moment');
  playRom(o,lines,()=>{hearts(9,headWorld().lerp(o.g.position.clone().add(new THREE.Vector3(0,1.5,0)),.5));L.t=Math.min(100,L.t+4);L.j=Math.min(100,L.j+3);L.last=NOW();setEmotion(EMO.loving?'loving':'happy',2,300);addEvent('Job and '+nm+' shared a quiet moment '+spot.label+'.');
   if(L.stage==='courting'&&L.t>=65)setStage(o,'together');ROM.busy=false;o.life.until=T+4;
   const late=(W.night||0)>.35||routine().ph==='evening'||routine().ph==='night';if(stageIx(o)>=3&&late&&L.t>=60&&Math.random()<.55)setTimeout(()=>nightTogether(o,false),3000);saveSoon();});}));
 setTimeout(()=>{ROM.busy=false;},60000);return true;}
const NIGHT_TXT=['The fire burned low. Neither of them said much, and neither of them needed to.','Somewhere a frog sang to the pond. Inside the tent, the world got very small.','He forgot, for one whole night, that anything was watching.','She laughed at him once, softly, and then didn\'t laugh at all.','The lantern went out. The stars stayed.'];
let FADE=null;function fadeEl(){if(FADE)return FADE;FADE=document.createElement('div');FADE.id='nightFade';FADE.innerHTML='<div class="nfT"></div>';document.body.appendChild(FADE);FADE.addEventListener('click',()=>{FADE.classList.add('skip');});return FADE;}
async function nightTogether(o,byGod){if(!romEligible(o)||KS.mode!=='normal'||S.dead)return false;const L=love(o),nm=o.spec.name||'her';
 if(L.t<55){npcSay(o,pick(['Not tonight, Job.','I\'m not ready for that.','Slow down, knight.']),3);if(byGod)addEvent('The god tried to push Job and '+nm+' together for the night. She wasn\'t ready.');return false;}
 if(byGod&&refuses('spend the night with '+nm+' because the god said so'))return false;
 ROM.busy=true;let line=pick(NIGHT_TXT);
 if(AI.fn){try{const r=await withTO(AI.fn(`Write ONE short literary sentence (under 22 words) for a fade-to-black moment: Job, a young knight, and ${nm} spend their ${L.nights?'another':'first'} night together. Tender and suggestive at most, NOT explicit: no body parts, no sex acts. Atmosphere only (fire, dark, quiet). Return only the sentence.`,{modelTier:'quick',cache:false}),9000);const t=String(r&&r.text||'').trim().replace(/^"|"$/g,'');if(t&&t.length<200)line=t;}catch(e){}}
 const f=fadeEl();f.querySelector('.nfT').textContent=line;f.className='on';try{duck(true);}catch(e){}sfx('whoosh',.3);
 const d=npcDoor(o);clearQ();KS.sleeping=false;holdNpc(o,99999,'lie');o.lifeOnce=true;o.life.act='sleep';o.life.label='asleep beside Job';
 setTimeout(()=>{const ax=d.x,az=d.z;o.g.position.set(ax+.35,gY(ax,az),az);o.g.rotation.y=Math.atan2(-ax,-az);o.curA=null;playObj(o,'lie',true);KS.pos.set(ax-.35,0,az);KS.yaw=KS.yawT=o.g.rotation.y;KS.base='lie';KS.sleeping=true;},1400);
 const hold=f.classList.contains('skip')?2500:7000;await new Promise(r=>setTimeout(r,hold));f.className='off';try{duck(false);}catch(e){}
 L.nights++;L.last=NOW();L.t=Math.min(100,L.t+6);L.j=Math.min(100,L.j+5);if(stageIx(o)<4)setStage(o,'lovers');else addNews('🌙','Job and '+nm+' spent the night together again.');
 S.needs.comfort=Math.min(100,S.needs.comfort+30);S.needs.social=Math.min(100,S.needs.social+30);S.needs.fun=Math.min(100,S.needs.fun+20);addFriend(byGod?-1:2);
 addEvent('Job and '+nm+' spent the night together'+(byGod?', and he suspects the god arranged it':'')+'.');stat('nights');
 if(!o.spec.due&&!(mem.life&&mem.life.babyDue)){if(stageIx(o)>=4&&Math.random()<.16){setTimeout(()=>{try{lifeEvent({type:'pregnancy',with_id:o.id,detail:nm+' is pregnant.'});if(o.alive)addNews('🤰',nm+' is pregnant. '+heirName()+' is the father.');}catch(e){}},90000);}}
 setTimeout(async()=>{if(!o.alive)return;if(KS.sleeping){KS.sleeping=false;Q(A.base('stand'));}o.curA=null;o.lifeAnim='getup';o.lifeOnce=true;o.life.until=T+30;o.life.act='romance';
  setTimeout(async()=>{o.lifeAnim='talk';o.lifeOnce=false;faceEachOther(o);const lines=await romLines(o,'morning');playRom(o,lines,()=>{o.life.until=T+2;ROM.busy=false;});
   let diary=null;if(AI.fn){try{const r=await withTO(AI.fn(`Write Job's private diary entry (2 short sentences, first person, in his voice: a young knight who hears a god in the sky) the morning after spending the night with ${nm}. Feelings, nerves, what it means to him, maybe what the god must think. NOT explicit, no physical description. Return only the entry.`,{modelTier:'quick',cache:false}),9000);diary=String(r&&r.text||'').trim();}catch(e){}}
   addDiary(diary||pick(['Woke up next to '+nm+'. I didn\'t know a morning could feel like that.','I keep smiling at nothing. '+nm+' noticed. She smiled too.','I wonder if you saw. I hope you didn\'t. I hope you did. I don\'t know.']));},1800);},12000);
 saveSoon();return true;}
function propose(o){if(!romEligible(o)||ROM.busy)return false;const L=love(o),nm=o.spec.name||'her';if(stageIx(o)<4){npcSay(o,'…Propose? Job, we barely—',3);return false;}ROM.busy=true;
 const p=o.g.position;holdNpc(o,40,'idle');clearQ();Q(...toStand(),A.walk(p.x+.85,p.z,.15),A.fn(async()=>{faceEachOther(o);KS.base='kneel';const lines=await romLines(o,'propose');playRom(o,lines,()=>{KS.base='stand';ROM.busy=false;if(L.t>=70){setStage(o,'married');try{lifeEvent({type:'marriage',with_id:o.id,detail:'He asked. She said yes.'});}catch(e){}hearts(16);npcWitness(KS.pos,'gift');}else{L.t=Math.max(0,L.t-6);setEmotion(EMO.heartbroken?'heartbroken':'sad',2,400);addDiary('I asked '+nm+' to marry me. She said she needs time. I don\'t know how much time I have.');}saveSoon();});}));setTimeout(()=>{ROM.busy=false;},45000);return true;}
/* ---------- the god's hand in it: a romance menu for each person ---------- */
function openRomance(o){closeMenu();const L=love(o),nm=esc(o.spec.name||'her'),st=L.stage,ix=stageIx(o);const late=(W.night||0)>.3||/evening|night/.test(routine().ph);
 const opts=[['push','🌼','Push him toward '+nm,'He may do it, or refuse you.']];
 if(ix>=2||st==='broken')opts.push(['moment','🌅','Give them a moment alone',late?'Somewhere quiet, just the two of them.':'A walk together.']);
 if(ix>=3)opts.push(['night','🌙','A night together',L.t<55?'She may not be ready.':'Fade to black.']);
 if(ix>=4&&st!=='married')opts.push(['propose','💍','Make him propose','It\'s her answer, not yours.']);
 let el=$('#romSheet');if(!el){el=document.createElement('div');el.id='romSheet';document.body.appendChild(el);}
 const heart=(v)=>'<div class="rsBar"><i style="width:'+Math.round(clamp(v,0,100))+'%"></i></div>';
 el.innerHTML=`<div class="rsCard glass"><div class="rsH">💞 Job &amp; ${nm}</div><div class="rsS">${st==='none'?'Nothing yet.':st==='broken'?'They broke up.':'Job '+STAGE_TXT[st]+' '+nm+'.'}</div>
 <div class="rsRow"><span>Him → her</span>${heart(L.j)}</div><div class="rsRow"><span>Her → him</span>${heart(L.t)}</div>
 ${opts.map(([k,i,t,s])=>`<button data-r="${k}"><b>${i} ${t}</b><span>${s}</span></button>`).join('')}<button data-r="x" class="rsX">Leave them be</button></div>`;
 el.classList.add('open');el.onclick=e=>{const b=e.target.closest('button');if(!b&&e.target!==el)return;el.classList.remove('open');if(!b)return;const k=b.dataset.r;userAct();stat('romance');
  if(k==='push'){if(refuses('go flirt with '+(o.spec.name||'her')))return;court(o,true);}
  else if(k==='moment')romMoment(o);else if(k==='night')nightTogether(o,true);else if(k==='propose'){if(refuses('propose to '+(o.spec.name||'her')))return;propose(o);}};}
/* ---------- the slow part: attraction grows, love fades if neglected ---------- */
function romTick(){if(RT<ROM.t||!running||S.dead)return;ROM.t=RT+3;const ps=people().filter(romEligible);if(!ps.length)return;
 for(const o of ps){const L=love(o);const d=Math.hypot(o.g.position.x-KS.pos.x,o.g.position.z-KS.pos.z);
  if(d<4&&KS.mode==='normal'){L.j=Math.min(100,L.j+.12*(L.j>30?1:.4));L.t=Math.min(100,L.t+.06*(S.friendship>30?1.5:1));if(stageIx(o)>=3)L.last=NOW();}
  if(L.stage==='none'&&L.j>=48)setStage(o,'crush');
  if(stageIx(o)>=3&&NOW()-L.last>2*864e5&&!L.decayT){L.decayT=NOW();}
  if(L.decayT&&NOW()-L.decayT>864e5){L.decayT=NOW();L.t=Math.max(0,L.t-12);addNews('🥀',(o.spec.name||'She')+' feels like Job has been ignoring her.');if(L.t<28&&L.stage!=='married')setStage(o,'broken');}
  if(stageIx(o)>=3&&NOW()-L.last<864e5)L.decayT=0;}
 // charged moments happen on their own
 if(T>ROM.nextMoment&&!ROM.busy&&KS.mode==='normal'&&!KS.cur&&!KS.queue.length&&!KS.convo&&!KS.sleeping&&chatterOK()){const p=romPartner();ROM.nextMoment=T+Rn(240,480);
  if(p&&p.life&&p.life.act!=='sleep'&&!p.held&&!p.air&&!p.__sea&&!p.__wet&&Math.hypot(p.g.position.x-KS.pos.x,p.g.position.z-KS.pos.z)<9&&Math.random()<.6){holdNpc(p,25,'talk');faceEachOther(p);romLines(p,'moment').then(ln=>playRom(p,ln,()=>{hearts(6);love(p).last=NOW();p.life.until=T+2;}));}}}
function romPrompt(){let ps=people().filter(romEligible);if(!ps.length)return '';if(ps.length>6)ps=ps.filter(o=>{const L=love(o);return !(L.stage==='none'&&L.j<35);}).sort((a,b)=>stageIx(b)-stageIx(a)||love(b).j-love(a).j).slice(0,5); // in a crowd, only the hearts that matter most to him
 const out=[];for(const o of ps){const L=love(o);if(L.stage==='none'&&L.j<35)continue;const nm=o.spec.name||'someone';
  out.push(L.stage==='none'?'He is quietly drawn to '+nm+' ('+Math.round(L.j)+'/100) and hasn\'t admitted it.':'He '+STAGE_TXT[L.stage]+' '+nm+' (his feelings '+Math.round(L.j)+'/100, hers for him '+Math.round(L.t)+'/100'+(L.nights?', they have spent '+L.nights+' night'+(L.nights>1?'s':'')+' together':'')+(L.jealous&&NOW()-L.jealous<864e5?', she is jealous right now':'')+').');}
 return out.length?'His heart: '+out.join(' ')+' Romance is real and adult in feeling; anything physical stays private and off-screen.':'';}
function romMind(){const ps=people().filter(romEligible).filter(o=>love(o).stage!=='none'||love(o).j>=40);if(!ps.length)return '';return ps.map(o=>{const L=love(o);return `<div class="smTxt"><b>${esc(o.spec.name||'Someone')}</b> <span class="dim">${L.stage==='none'?'he keeps glancing at her':esc(L.stage)}</span><br><span class="dim">him → her ${Math.round(L.j)} · her → him ${Math.round(L.t)}${L.nights?' · '+L.nights+' night'+(L.nights>1?'s':''):''}</span></div>`;}).join('');}

