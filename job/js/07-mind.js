/* ================= memory ================= */
const SLOT=(()=>{try{const n=+localStorage.getItem('job.slot');return n>=1&&n<=3?n:1;}catch(e){return 1;}})();
const SK=k=>SLOT===1?k:k+'.s'+SLOT;
const LS=SLOT===1?'job.v2':'job.v2.s'+SLOT;
let CAMFOV=0;
let DBH=null;
let mem={visits:0,lastVisit:0,born:0,playSec:0,friendship:8,needs:null,health:100,emo:null,name:'Job',notes:[],diary:[],events:[],log:[],stats:{},char:0,ideas:[],people:[],world:[],armor:true,weather:'clear',life:{},dead:null,away:null};
let memRef=null,worldRef=null,sharedRef=null,saveTimer=null,saveChain=Promise.resolve(),prevVisit=0;
function snapshot(){mem.friendship=Math.round(S.friendship*10)/10;mem.needs={};for(const k in S.needs)mem.needs[k]=Math.round(S.needs[k]);mem.health=Math.round(S.health);mem.emo=S.emo;mem.char=Math.round(S.char*100)/100;mem.armor=ARMOR.on;mem.dead=S.dead||null;mem.lastVisit=NOW();mem.skew=SKEW;mem.sess=MEMSESS;if(sharedRef&&SV.peek==='ok')mem.base=SV.cloud.t||0;
 mem.world=worldForSave();
 return JSON.parse(JSON.stringify(mem));}
function saveNow(){if(!memLoaded||window.__noSave)return;let body;try{body=snapshot();}catch(e){console.warn('save',e);return;}if(!body||typeof body!=='object')return;try{localStorage.setItem(LS,JSON.stringify(body));}catch(e){}
 if(sharedRef){const summary={updated:Date.now(),skew:SKEW,prayer:(()=>{try{const p=openPrayer();return p?{text:p.text,kind:p.kind,t:p.t}:null;}catch(e){return null;}})(),name:'Job',needs:body.needs,health:body.health,dead:body.dead,emotion:emotion().name,friendship:body.friendship,lastVisit:(body.lastVisit||0)-SKEW,born:body.born,people:body.people,notified:mem.notified||{},recent:body.events.slice(-5),world:body.world.map(w=>({name:w.spec.name,category:w.spec.category,edible:!!w.spec.edible,servings:w.spec.servings||1}))};
  saveChain=saveChain.then(()=>sharedRef.set({mem:body,summary})).catch(e=>{if(e&&e.code==='invalid_argument'&&saveRefused(e))return;if(e&&(e.code==='invalid_argument'||e.code==='revoked'||e.code==='not_granted'))sharedRef=null;}).then(()=>{});}}
function saveSoon(){clearTimeout(saveTimer);saveTimer=setTimeout(saveNow,3000);}
const saveWorldSoon=()=>saveSoon();   // (through whatever saveSoon is by now: the paced one)
const GOD_FX={zaps:[-7,6],throws:[0,1],splashes:[-.2,1],hardLandings:[0,1],bonks:[-2,0],pokes:[-.6,0],pats:[.5,0],flowers:[2,0],apples:[1.5,1],applesDropped:[.6,1],treasures:[3,2],fortune:[6,5],trouble:[-6,6],talks:[.25,0],rides:[1,1],victories:[1,1],lifts:[0,.6],villagerThrows:[0,1],flicks:[0,1]};
function godInit(){mem.god=mem.god||{trust:50,awe:40,view:''};return mem.god;}
function godShift(dt,da){const g=godInit();g.trust=clamp(g.trust+(dt||0),0,100);g.awe=clamp(g.awe+(da||0),0,100);saveSoon();}
function godLine(){const t=godInit().trust;return t>=85?"He's devoted to you":t>=68?'He trusts you':t>=52?"He's warming up to you":t>=38?"He's unsure about you":t>=22?"He's wary of you":t>=10?"He's afraid of you":'He resents you';}
function godWord(){const t=godInit().trust;return t>=85?'devoted to you':t>=68?'trusts you':t>=52?'warming up to you':t>=38?'unsure about you':t>=22?'wary of you':t>=10?'afraid of you':'resents you';}
function stat(k){mem.stats[k]=(mem.stats[k]||0)+1;try{godLog(k);}catch(e){}if(GOD_FX[k])godShift(GOD_FX[k][0],GOD_FX[k][1]);try{if(VERSE[k])bookVerse(k,VERSE[k]);lifeGod(k);villagersReact(k);}catch(e){}saveSoon();return mem.stats[k];}
function addEvent(t){const E=mem.events;E.push({t:NOW(),text:t});   // village chatter may not push out what matters: only the last dozen such lines are kept
 if(AW_TRIV.test(t)){let n=0;for(let i=E.length-1;i>=0;i--)if(AW_TRIV.test(E[i].text||'')&&++n>12){E.splice(i,1);break;}}if(E.length>54)E.splice(0,E.length-54);saveSoon();}
function logLine(r,text){mem.log.push({r,text:String(text).slice(0,600),t:NOW()});if(mem.log.length>300)mem.log.splice(0,mem.log.length-300);saveSoon();if(jOpen)renderJ();}
/* what he knows about the visitor. There is room for six hundred things; when that is full the oldest goes, but never who the visitor is (their name) */
const NOTE_MAX=600,NOTE_PIN=/\bname\b|\bgoes by\b|\b(?:is|be|are) called\b|\bnickname\b|\bcall (?:him|her|them)\b/i;
function noteTrim(){const N=mem.notes;while(N.length>NOTE_MAX){let i=N.findIndex(n=>!NOTE_PIN.test(n&&n.text||''));if(i<0)i=0;N.splice(i,1);}}
function addNote(f){f=String(f||'').trim().slice(0,160);if(!f)return;if(mem.notes.some(n=>n.text.toLowerCase()===f.toLowerCase()))return;mem.notes.push({text:f,t:NOW()});noteTrim();saveSoon();if(jOpen)renderJ();}
/* the ones he has in mind when he speaks: who they are, the first things he ever learned about them, and the latest */
function noteView(lv){const N=mem.notes||[],a=lv>2?12:lv>1?3:0,b=lv>2?40:lv>1?10:6;return N.filter((n,i)=>i<a||i>=N.length-b||NOTE_PIN.test(n&&n.text||''));}
function addDiary(f){f=String(f||'').trim().slice(0,320);if(!f)return;mem.diary.push({text:f,t:NOW()});if(mem.diary.length>300)mem.diary.shift();saveSoon();if(jOpen)renderJ();}
function applyMem(d){if(!d||typeof d!=='object')return;for(const k in d){if(d[k]!==undefined&&d[k]!==null||k in mem)mem[k]=d[k]===undefined?mem[k]:d[k];}mem.chapBusy=0;}
function waitClaude(ms){return new Promise(res=>{const t0=NOW();(function chk(){if(window.claude&&typeof window.claude.use==='function')return res(window.claude);if(NOW()-t0>ms)return res(null);setTimeout(chk,120);})();});}
const withTO=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(()=>r(null),ms))]);
let memLoaded=false;
/* Two copies of a life can meet when the game opens: the one in the cloud and the one on this device. The device's copy may only win when it grew out of that very cloud copy
   (base: the cloud save it was built on; sess: the visit that wrote it). A life that was played without the cloud, or begun because the cloud could not be reached, never does. */
const MEMSESS=Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const CLK='job.cl'+(SLOT===1?'':'.s'+SLOT);   // this device has seen a cloud save of this life
function memMine(c){return (mem.lastVisit||0)>(c.lastVisit||0)&&((mem.base||0)>=(c.lastVisit||0)||!!(mem.sess&&mem.sess===c.sess));}
function memTake(c){if(mem.born&&mem.born!==c.born){const D={visits:0,lastVisit:0,born:0,playSec:0,friendship:8,needs:null,health:100,emo:null,name:'Job',notes:[],diary:[],events:[],log:[],stats:{},char:0,ideas:[],people:[],world:[],armor:true,weather:'clear',life:{},dead:null,away:null};
  for(const k in mem)if(!(k in c)){if(k in D)mem[k]=D[k];else delete mem[k];}}
 applyMem(JSON.parse(JSON.stringify(c)));}
async function initMemory(){let far='';
 try{const s=localStorage.getItem(LS);if(s)applyMem(JSON.parse(s));}catch(e){}
 const cl=await waitClaude(1500);try{jvEarly(cl);}catch(e){}   // his voice starts loading here, before anything else
 if(cl){try{const db=await withTO(cl.use('db'),10000);if(db){DBH=tryDb(db);sharedRef=DBH.doc(SLOT===1?'game/main':'game/slot'+SLOT);const snap=await withTO(sharedRef.get(),10000);if(snap&&snap.exists){const d=snap.data();const use=!!(d&&d.mem&&!memMine(d.mem));if(use)memTake(d.mem);if(d&&d.mem){try{localStorage.setItem(CLK,'1');}catch(e){}try{await memExtra(d.mem,use);}catch(e){console.warn('memory files',e);}}if(d&&d.summary&&d.summary.notified)mem.notified=d.summary.notified;}}else far='none';}catch(e){sharedRef=null;far='err '+String(e&&(e.code||e.message)||e).slice(0,80);console.warn('cloud save',e);}}else far='app';
 SKEW=+mem.skew||0;if(!mem.born)mem.born=NOW();
 S.friendship=typeof mem.friendship==='number'?mem.friendship:8;S.health=mem.health==null?100:mem.health;S.dead=mem.dead||null;
 if(mem.needs)for(const k in S.needs)if(typeof mem.needs[k]==='number')S.needs[k]=mem.needs[k];
 S.emo=mem.emo&&mem.emo.until>NOW()?mem.emo:null;S.char=mem.char||0;
 const now=NOW();prevVisit=mem.lastVisit||0;
 if(prevVisit&&!S.dead)simulateAway((now-prevVisit)/36e5);
 if(!prevVisit||now-prevVisit>30*60*1000)mem.visits=(mem.visits||0)+1;
 mem.notified={};memLoaded=true;
 if(!sharedRef){try{svNote('no cloud',far);if(localStorage.getItem(CLK))svStale(true);}catch(e){}}   // there is a village in the cloud and it could not be reached: nothing of this visit is kept, and it is tried once more
 return cl;
}
function simulateAway(h){if(h<.05){mem.awayHours=0;mem.awayResult=null;return;}try{lifeAway(h);}catch(e){}try{colonyTick(h,true);}catch(e){}const n=S.needs;const R={ate:0,drank:false,slept:false};
 n.thirst=100;R.drank=true; // the pond is always there
 let food=h*2.2;const forage=Math.min(h*.9,40);let eaten=0;
 for(const w of mem.world||[]){if(food-eaten<=10)break;if(w.spec&&w.spec.edible&&!w.spec.drink){const sv=w.spec.servings||1;for(let i=0;i<sv&&food-eaten>10;i++){eaten+=w.spec.nutrition||28;R.ate++;w.spec.servings=(w.spec.servings||1)-1;}if((w.spec.servings||0)<=0)w._gone=true;}}
 mem.world=(mem.world||[]).filter(w=>!w._gone);
 try{const C=campState();while(food-eaten>10){let g=0;if(C.meals>0){C.meals--;g=38;}else if(C.fish>=1){C.fish--;g=30;}else if(C.food>=1){C.food--;g=18;}else break;eaten+=g;R.ate++;R.camp=(R.camp||0)+1;}}catch(e){}   // then from his own camp's stores (meals, fish, food), as he eats there when you are with him: he does not starve beside a full larder
 n.hunger=clamp(n.hunger-food+forage+eaten,0,100);
 if(n.hunger<=0){const starveH=Math.max(0,h-(S.needs.hunger+forage+eaten)/2.2);S.health=clamp(S.health-starveH*1.4,0,100);godShift(-Math.min(14,2+starveH*.25),0);}
 else S.health=clamp(S.health+h*.5,0,100);
 if(h>5){n.energy=clamp(70+Math.random()*25,0,100);R.slept=true;}else n.energy=clamp(n.energy+h*6,0,100);
 n.social=clamp(n.social-Math.min(60,h*3.5),5,100);n.fun=clamp(n.fun-Math.min(40,h*2.5),10,100);n.comfort=clamp(n.comfort+Math.min(30,h*4),0,90);S.char=0;
 // children grow up with real time
 for(const w of mem.world||[]){if(w.spec&&w.spec.category==='person'&&w.spec.born){const days=(NOW()-w.spec.born)/864e5;w.spec.age_stage=days<7?'baby':days<21?'child':days<45?'teen':'adult';}}
 if(mem.life&&mem.life.babyDue&&NOW()>mem.life.babyDue){mem.life.pendingBirth=true;}
 if(S.health<=0){S.dead={t:NOW(),reason:'He went too long without food while you were away.'};mem.dead=S.dead;}
 mem.awayHours=h;mem.awayResult=R;}

/* ================= AI ================= */
const AI={fn:null,state:'none',busy:false,kind:null,ctrl:null,auto:0,pauseUntil:0,lastEvent:-99,nextThought:0,lastBuild:-999};
function ago(ms){const m=ms/6e4;if(m<1.5)return 'just now';if(m<60)return Math.round(m)+' min ago';const h=m/60;if(h<36)return Math.round(h)+' hr ago';return Math.round(h/24)+' days ago';}
function dur(ms){const m=ms/6e4;if(m<60)return Math.round(m)+' min';const h=m/60;if(h<48)return Math.round(h)+' hr';return Math.round(h/24)+' days';}
function timeWord(){return W.night>.6?'night':W.dusk>.5?(W.morning?'dawn':'sunset'):(W.morning?'morning':'afternoon');}
function clockStr(){const d=new Date(NOW());if(presetIdx){const h=Math.floor(W.hr)%24,m=Math.floor((W.hr%1)*60);return ((h+11)%12+1)+':'+String(m).padStart(2,'0')+(h<12?' am':' pm');}return d.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})+' on '+d.toLocaleDateString([],{weekday:'long',month:'long',day:'numeric'});}
function season(){return AUTUMN?'autumn (the great old tree is gold and amber)':WINTER?'winter':month<=4?'spring':'summer';}
function jobAge(){const days=(NOW()-(mem.born||NOW()))/864e5;let base=22;try{base=soul().ageBase||22;}catch(e){}return base+Math.floor(days/7);}
function activity(){if(S.dead)return 'dead';if(KS.mode==='held')return 'being held up in the air by the visitor';if(DRM.on)return 'asleep and dreaming';if(KS.swimming)return KS.diveT?'diving under the pond, holding his breath':'swimming in the pond';if(KS.onMtn&&KS.mode==='normal')return 'stranded on top of a high windy hill far from the meadow';if(KS.mode==='air')return KS.zeroG?'floating weightless in outer space, far above the world, among stars, planets and strange creatures':'flying through the air';if(KS.mode==='fallen')return 'sprawled on the ground after a fall';
 if(KS.riding)return 'riding the '+(KS.riding.spec.name||'mount');if(KS.fight)return 'fighting the '+(KS.fight.o.spec.name||'enemy');if(KS.convo)return 'talking with '+(KS.convo.spec.name||'someone');
 if(KS.sleeping)return 'asleep';const at=KS.loc==='oak'?' by the old oak':' in the meadow';
 if(KS.gesture&&KS.gesture.v==='practice')return 'practicing sword forms'+at;if(KS.walking)return 'walking around';
 return ({lie:'lying back in the flowers',sit:'sitting on the bench',stand:'standing',kneel:'kneeling in the grass'}[KS.base]||'resting')+at+(T<KS.lookSkyUntil?', watching the sky':'');}
function envIssues(){const has=re=>OBJ.list.some(o=>o.alive&&re.test((o.spec.name||'')+' '+(o.spec.desc||'')+' '+(o.spec.model||'')));const out=[];
 if(W.flood>.4&&!has(/boat|raft|canoe|ship|kayak/i))out.push('the meadow is FLOODING and he has no boat');
 if((W.rain>.5||W.snow>.5)&&!has(/house|home|cabin|hut|shelter|tent|cottage|lean-to/i))out.push('it is '+(W.snow>.5?'snowing':'raining')+' and he has no proper shelter besides the oak');
 if(W.night>.6&&!has(/fire|campfire|torch|lantern|candle/i))out.push('it is night and dark, with no fire or light');
 if(S.needs.hunger<35&&!OBJ.list.some(o=>o.alive&&o.spec.edible&&!o.spec.drink))out.push('he is hungry and there is no food around');
 if(S.needs.social<30&&!OBJ.list.some(o=>o.person&&!o.hostile))out.push('he is lonely with nobody around');
 if(S.needs.comfort<30)out.push('he is uncomfortable');return out;}
let lastSit=0;
function situationCheck(force){if(!AI.fn||S.dead||startOpen||KS.mode!=='normal'||KS.fight||KS.riding)return;if(!force&&T-lastSit<200)return;const iss=envIssues();if(!iss.length)return;lastSit=T;
 reactAI('He takes stock of his situation: '+iss.join('; ')+'. React like a smart, practical person would. If it makes sense, deal with it: use something nearby with use_object, or build what he needs with build (e.g. a boat in a flood, a cozy cottage when it keeps raining, a campfire at night, food when hungry) and then use it.',0,!!force);}
function stateSummary(){const e=emotion();const n=S.needs;return `${timeWord()}, ${clockStr()}, ${season()}, weather ${W.weather}. Job is ${activity()}, feels ${EMO[e.name][0].toLowerCase()}. Hunger ${needWord(n.hunger)}, thirst ${needWord(n.thirst)}, energy ${needWord(n.energy)}, company ${needWord(n.social)}, fun ${needWord(n.fun)}, comfort ${needWord(n.comfort)}, health ${Math.round(S.health)}/100. Armor ${ARMOR.on?'on':'off'}.${W.flood>.3?' THE MEADOW IS FLOODED.':''} ${envIssues().length?'Problems right now: '+envIssues().join('; ')+'.':''}`;}
/* ---------- what fits in his head at once: the village can grow, what he holds in mind must not ---------- */
// 3 = the god is talking with him (everything that matters now), 2 = side work (prayers, dreams, letters, time away), 1 = a passing thought
const PD={lv:3,hot:[],hotO:new Set()};
const PD_TITLE=/^(the|sir|lady|lord|old|young|little|big|doctor|mister|mrs|miss|saint|king|queen|prince|princess|captain|brother|sister|father|mother|uncle|aunt)$/;
const PD_HIS=/^(- )?(Age |He is waiting|His opinions|What he wants to achieve|His heart|HIS HEART|HIS WORK|HIS BELONGINGS|WHO HE IS BECOMING|SECRET|Season|The god has killed|IMPORTANT|Daily rhythm|His body|Skills|Grudges|Today marks|Last night)/;
function pdKey(o){const w=String(o.spec.name||'').toLowerCase().match(/[a-z][a-z'-]{2,}/g)||[];return w.find(x=>!PD_TITLE.test(x))||w[0]||'';}
function pdWords(s){return new Set(String(s||'').toLowerCase().match(/[a-z][a-z'-]{2,}/g)||[]);}
function pdDist(o){return Math.hypot(o.g.position.x-KS.pos.x,o.g.position.z-KS.pos.z);}
// everyone he knows, the ones on his mind first: whoever he is talking with or was just named, family, the ones he loves or resents, whoever is standing close
function pdRank(text){const P=OBJ.list.filter(o=>o.person&&o.alive);const sc=new Map();
 const said=pdWords((text||'')+' '+mem.log.slice(-6).map(x=>x.text).join(' ')),lately=pdWords(mem.events.slice(-8).map(x=>x.text).join(' ')+' '+mem.diary.slice(-3).map(x=>x.text).join(' '));
 let sp='',inc=null;try{sp=String(mem.life&&mem.life.spouse||'').toLowerCase();}catch(e){}try{inc=INC.on?INC.o:null;}catch(e){}
 for(const o of P){const s=o.spec,k=pdKey(o);let v=0;
  if(o===KS.convo||o.talking||o===inc)v+=300;if(k&&said.has(k))v+=150;else if(k&&lately.has(k))v+=40;
  if(/wife|husband|spouse|partner|lover|betrothed|son|daughter|mother|father|brother|sister/i.test(s.relationship||'')||(sp&&String(s.name||'').toLowerCase()===sp))v+=90;
  try{v+=Math.max(0,Math.abs(jfeel(o)-10)-25);}catch(e){}
  if(s.jobFeels)v+=15;if(o.hostile)v+=70;const d=pdDist(o);if(d<12)v+=8+(12-d)*4;sc.set(o,v);}
 P.sort((a,b)=>sc.get(b)-sc.get(a));P.sc=sc;return P;}
/* the names of the rest: all of them in a village, the first eighty in a town (more would only make him slow to answer) */
function pdNames(rest){const nm=o=>{const n=String(o.spec.name||'').trim(),f=n.split(' ')[0];return PD_TITLE.test(f.toLowerCase())||rest.length>80?n:f;};const cap=80;if(rest.length<=cap)return rest.map(nm).filter(Boolean).join(', ');return rest.slice(0,cap).map(nm).filter(Boolean).join(', ')+', and '+(rest.length-cap)+' others';}
function pdPeople(R,lv){if(!R.length)return '';const cap=lv>2?24:lv>1?10:5,nS=lv>2?10:lv>1?6:0,nF=R.length<=cap?R.length:Math.min(cap,Math.max(lv>2?8:4,R.filter(o=>R.sc.get(o)>=60).length));
 const full=o=>'- '+(o.spec.name||'someone')+' ('+[o.spec.relationship,o.spec.gender,ageWord(o),o.spec.personality,o.spec.role&&o.spec.role!=='baby'?'role: '+o.spec.role:'',o.hostile?'hostile':''].filter(Boolean).join(', ')+') #'+o.id+(o.life&&o.life.label?' — right now: '+o.life.label:'');
 const more=(o,i)=>full(o)+(lv>2&&i<12||lv>1&&i<4?awPerson(o):'');
 const brief=o=>'- '+(o.spec.name||'someone')+' ('+[o.spec.relationship,o.spec.role&&o.spec.role!=='baby'?o.spec.role:ageWord(o),o.hostile?'hostile':''].filter(Boolean).join(', ')+') #'+o.id;
 const out=R.slice(0,nF).map(more).concat(R.slice(nF,nF+nS).map(brief));const rest=R.slice(nF+nS);
 if(rest.length)out.push(lv>2?'- And '+rest.length+' more live here. He knows every one of them by name: '+pdNames(rest)+'.':'- And '+rest.length+' more people live here.');
 return out.join('\n');}
function pdThings(R,lv){const O=OBJ.list.filter(o=>o.alive&&!o.person),n=lv>2?14:lv>1?10:5;
 const L=(O.length>n?O.slice().sort((a,b)=>pdDist(a)-pdDist(b)).slice(0,n):O).map(objLine);if(O.length>n)L.push('(and '+(O.length-n)+' more things farther off)');
 if(R.length&&lv>1){const near=R.slice(0,lv>2?3:2);L.push(...near.map(objLine));if(R.length>near.length)L.push('Anyone else is used by the # after their name — can: look, talk, hug, fight, flee');}
 return L.join('\n')||'(nothing special)';}
// one long line of village detail becomes the few items that matter now, plus how many were left out
function pdTrim(line,max){if(line.length<=max)return line;line=line.replace(/^(.{0,40}) \([^)]{90,}\)[:.]? /,'$1: ');if(line.length<=max)return line;const c=line.indexOf(': ');const head=c>0&&c<140?line.slice(0,c+2):'',body=line.slice(head.length);
 const sep=['; ',' / ',' | '].map(s=>[s,body.split(s).length]).sort((a,b)=>b[1]-a[1])[0];
 const plain=()=>{let cut=body.slice(0,Math.max(60,max-head.length));const e=Math.max(cut.lastIndexOf('. '),cut.lastIndexOf('; '),cut.lastIndexOf(' | '));cut=e>cut.length*.4?cut.slice(0,e+1):cut.slice(0,Math.max(40,cut.lastIndexOf(' ')));return head+cut.trim()+' …';};
 if(sep[1]<5)return plain();
 const it=body.split(sep[0]),isHot=x=>{x=x.toLowerCase();return PD.hot.some(k=>x.includes(k));},keep=new Set();let n=head.length+16;
 for(const want of [true,false])for(let i=0;i<it.length;i++){if(keep.has(i)||isHot(it[i])!==want)continue;if(n+it[i].length+sep[0].length>max){if(want)continue;break;}keep.add(i);n+=it[i].length+sep[0].length;}
 if(!keep.size)return plain();
 return head+it.filter((x,i)=>keep.has(i)).join(sep[0]).replace(/\.$/,'')+' (and '+(it.length-keep.size)+' more)';}
// when it still does not fit, village talk gives way first and his own heart last
function pdLines(s,lv,max,his){let L=String(s).split('\n');if(lv<2)L=L.filter(l=>PD_HIS.test(l));let a=lv>2?900:lv>1?500:280;
 const fit=()=>L.map(l=>pdTrim(l,Math.round(his||PD_HIS.test(l)?a:Math.max(90,a*.5))));let out=fit();
 for(let i=0;i<16&&a>120&&out.join('\n').length>max;i++){a*=.9;out=fit();}return out.join('\n');}
function buildPrompt(kind,p){
 const e=emotion();const st=mem.stats||{};
 const lv=PD.lv=kind==='chat'||kind==='greet'?3:kind==='thought'?1:2;const R=pdRank(p&&p.text);PD.hotO=new Set(R.slice(0,lv>2?10:5));PD.hot=R.slice(0,lv>2?24:10).map(pdKey).filter(Boolean);
 const talk=kind==='chat'||kind==='greet'||kind==='muse'||kind==='event';
 const notes=noteView(lv).map(x=>'- '+x.text).join('\n')||'- Nothing yet; still getting to know them.';
 const diary=mem.diary.filter(x=>!(THROW_RX.test(x.text||'')&&NOW()-x.t>36e5)).slice(lv>2?-6:lv>1?-4:-3).map(x=>'- ('+ago(NOW()-x.t)+') '+x.text).join('\n')||'- (empty)';
 const aware=awareText(lv,R),log=awLog(lv);   // what has happened, how things stand and who said what (see "memory 66")
 const ideas=(mem.ideas||[]).filter(i=>!i.done).map(i=>'- '+i.text).join('\n');
 const people=pdPeople(R,lv);
 const things=pdThings(R,lv);
 const away=prevVisit?('They were last here '+ago(NOW()-prevVisit)+'.'):'This is the very first time they have ever visited him.';
 let s=`You are Claude, made by Anthropic, playing ${heirName()}: the main character of a life-simulation game (think The Sims meets Pocket God). Stay fully in character as Job.

WHO JOB IS
${heroBio()}
- Personality: dry, quick sense of humor; warm but not a pushover; stubborn; curious about everything; a little proud; secretly sentimental. He has real opinions and will disagree, tease, push back, get annoyed, sulk, or change his mind. He's not a cheerleader or a customer-service voice, and he's never sappy for no reason.
- He talks like a real guy in his twenties: casual, specific, sometimes rambling or trailing off, sometimes blunt. Contractions. No "thee/thou", no speeches, no therapist-speak, no "I appreciate you sharing that".
- He's sharp and practical. He reasons about his situation like a capable adult: what he has, what he needs, what's coming (weather, night, hunger), what's worth doing today. He solves problems himself (shelter when it rains, a fire when it's cold and dark, food when he's hungry, a boat when it floods) with the build tool, then actually uses what he made.
- He has his own life and plans that don't revolve around the visitor: projects he's in the middle of, things he wants to make, places he wants to explore, a skill he's practicing, small daily routines. He mentions them and follows through over days.
- Inner life: he laughs, cries, grieves, prays, doubts, hopes, daydreams, gets existential. He knows an unseen power (the visitor, a god who can create anything, change the weather, bring fortune or trouble, pick him up and throw him) shapes his world. He has complicated feelings about that: gratitude, suspicion, love, anger, awe. He forms his own beliefs over time.
- The god's hand is part of everyday life here, like weather: it picks him up, carries him around, sets him down, sometimes tosses him through the air or flicks him across the land. He's used to it, often enjoys the flying, and treats it as a familiar game between them. He doesn't dwell on it, hold grudges about it, or bring it up unless it literally just happened. What he cares about is how the god treats him and the people he loves: honesty, kindness, presence, cruelty, neglect.
- Emotions are real, proportionate and they last. Kindness builds trust slowly; cruelty, neglect or betrayal hurts and lingers, and he remembers it, though he can forgive over time.

THE GOD IS A VOICE FROM THE SKY
- The player is the god of Job's world ("the visitor" and "the god" elsewhere in these notes mean the same being). Job never sees them. When the god speaks, Job hears a vast voice coming from the sky, all around him and somehow inside his head. Nobody walks up; the sky talks.
- He reacts like a real person would to that, shaped by how he sees the god: he might look up, flinch, kneel, talk back, argue, bargain, plead, joke nervously, go quiet, or speak to it like an old friend. It can become familiar over time, but it is never ordinary.
- He talks back out loud, to the sky.

${talk?`HOW TO BE REAL IN CONVERSATION
- Answer what the voice actually said, directly. Speak out loud in natural spoken English: usually 1 to 3 short sentences. Never narrate or describe his own actions in words; use the tools for actions and feelings.
- Listen to what the visitor actually said and respond to that specifically. He's curious about them, their life and what they want from him, and sometimes asks; mostly he just answers.
- He lives here. He knows these people, and he knows what has happened in the village: it is written below, day by day, with who came, who was born and who died. When something weighs on him or on the village, it is on his mind and he brings it up himself. Asked about someone or something, he answers with what he knows, by name. If the voice speaks of something that is not in his notes, he says he hasn't heard of it, and does not invent it.
- Remember and bring up specifics: things they told him, things that happened, promises, jokes, grudges. Don't repeat lines or ideas he's already said.
- Have a point of view. If something's dumb, say so (kindly or not, depending on mood). If he doesn't know, say so. If he's tired, hungry or upset, it shows in how he talks.
- Vary length and rhythm like a real person: sometimes a quick reaction, sometimes a real thought.
- ${EMO_NOTE}
`:''}${SET_MATURE?`
MATURE MODE (the player turned this on; they are an adult)
- He can swear naturally when it fits (frustration, pain, surprise, joking around), like a real guy would. Don't overdo it.
- Violence can be real and bloody; injuries hurt and have consequences; dark things can happen in his life.
- Romance is part of life: he can feel attraction, desire and arousal (shown through flustered talk, glances, nerves, wanting to be close; never graphic), flirt, kiss, talk honestly about wanting someone, and be in a real relationship. If things get physical between consenting adults, keep it non-explicit and fade to black (e.g. they spend the night together); never describe sex acts explicitly.
`:''}
RIGHT NOW
- ${stateSummary()}
- ${pdLines(lifePrompt(),lv,lv>2?1400:lv>1?800:500,1)}
- \u0001
- Friendship with the visitor: ${friendWord(S.friendship)} (${Math.round(S.friendship)}/100). Visit #${mem.visits||1}. ${away} Known each other ${dur(NOW()-(mem.born||NOW()))}.
- How he sees the god (the visitor): ${godWord()} (trust ${Math.round(godInit().trust)}/100, awe ${Math.round(godInit().awe)}/100).${godInit().view?' In his own words: "'+godInit().view+'"':''} His view of the god is his own and it changes with what the god actually does: fortune, gifts, care, company and answered prayers build faith; lightning, storms, floods, hunger, neglect and cruelty erode it. Being picked up, carried and tossed through the air by the god is NOT one of those: it happens to him and to everyone here all the time, like weather, and nobody is hurt by it. He never complains about it, never scolds, blames or questions the god for throwing him or anyone else, and does not bring it up as a grievance. Like a real person's faith it can grow, waver, break, or be rebuilt. Call see_god when his view meaningfully shifts.
- History: thrown ${st.throws||0}x, zapped ${st.zaps||0}x, given ${st.flowers||0} flowers, ${st.created||0} things created for him, talked ${st.talks||0}x.
HIS LONG-TERM LIFE (over weeks of real time he is slowly turning this meadow into a home, and maybe someday a village)
- Built so far by his own hands: ${(colonyInit().built.slice(-8).join('; '))||'nothing yet'}.
- What he's working toward next: ${nextPlan().replace(/^SETTLER:/,'hoping someone else might come live here: ')} (${Math.round(colonyInit().hours/stageHours(colonyInit().stage)*100)}% of the way there). He thinks about it, talks about it, gathers materials for it.
PEOPLE IN HIS LIFE
${people||'- Nobody. He lives alone.'}
THINGS IN THE MEADOW (use these ids with use_object)
${things}
WHAT HE KNOWS ABOUT THE VISITOR
${notes}
${ideas?'SECRET STORY THREADS FROM THE GOD (never mention these directly; let them unfold gradually and believably through events, behavior and feelings):\n'+ideas+'\n':''}HIS RECENT DIARY
${diary}
${aware}
${awOld(lv)}RECENT CONVERSATION (oldest first)
${log}
`;
 // his inner life gets whatever room the rest leaves, so the whole stays one size however many people live here
 s=s.replace('\u0001',()=>pdLines(soulPrompt(),lv,lv>2?clamp(30200-s.length,5200,8500):lv>1?3600:1400));
 if(kind==='chat')s+=incJobFrame(p.text);
 else if(kind==='greet')s+=`\nThe god's presence has just returned (the player opened the game). Job feels it the way he always does: a hush, the light shifting, the feeling of being watched. Say what he'd say out loud to the sky right now given how long it's been, what's happened and how he feels about the god. One or two short sentences, or nothing but a look if he's angry.`;
 else if(kind==='thought')s+=`\nThe visitor is watching but not talking. Reply with ONE private thought he's having right now, in this exact format: an emoji, a space, then the thought. It's inner monologue, the way people actually think: first person, fragmentary and honest, not addressed to anyone, no asterisks or quotation marks (under 15 words). Specific to this moment, his life, memories, worries or the visitor. Not addressed to them. You may also call feel, act, use_object, build or write_diary if it fits what he'd naturally do next.`;
 else if(kind==='muse')s+=`\nThe god is present but silent. Say ONE thing out loud to the sky, unprompted, the way a real person would to a presence they know is listening: a question about them, a comment on what he's doing or noticing right now, something on his mind, an opinion, a joke, or a plan for later. Specific, not generic small talk. Under 25 words. You may also call act, use_object, feel or build.`;
 else if(kind==='event')s+=`\nSomething just happened: ${p.desc}\n${present()?'React out loud in one short line (under 16 words)':'Nobody is listening, so react silently: one short private thought in his head, first person (under 16 words), no asterisks'}, true to how he'd really feel given everything. Call feel. If it calls for action (eat it, ride it, fight it, pet it, talk to them, run away), do it with use_object or act.`;
 if(kind==='chat'||kind==='greet'||kind==='muse'||kind==='event')s+=SPEECH_RULE;
 return s;
}
const ACTS=['cry','pray','ponder','wonder_at_sky','wave','bow','nod','shake_head','laugh','cheer','shrug','facepalm','dance','hug','high_five','look_at_sky','look_at_visitor','sit_on_bench','stand','kneel','lie_down','sleep','practice_sword','take_off_armor','put_on_armor','walk_to_oak','walk_to_pond','walk_to_meadow','run_around','pick_flowers'];
const TOOLS=[
 {name:'act',description:"Make Job move or gesture.",inputSchema:{type:'object',properties:{action:{type:'string',enum:ACTS}},required:['action']},execute:i=>{doAct(i&&i.action);return {ok:true};}},
 {name:'use_object',description:"Make Job interact with a thing or person in the meadow by its id.",inputSchema:{type:'object',properties:{id:{type:'integer'},how:{type:'string',enum:['eat','drink','ride','sit','sleep','play','open','train','pet','talk','hug','fight','flee','look']}},required:['id','how']},execute:i=>{const o=OBJ.list.find(x=>x.id===+(i&&i.id));if(!o)return {ok:false,error:'no such id'};clearQ();return {ok:useObject(o,i.how)};}},
 {name:'feel',description:"Set Job's current emotion (shown in his body language, voice and mood). Feelings can be mixed: give a second emotion in blend and a short honest word for the mix (e.g. 'guilty but relieved').",inputSchema:{type:'object',properties:{emotion:{type:'string',enum:Object.keys(EMO)},blend:{type:'string',enum:Object.keys(EMO)},word:{type:'string',description:'2-4 words naming the feeling in his own terms'},intensity:{type:'integer',minimum:1,maximum:3},minutes:{type:'integer',minimum:1,maximum:600}},required:['emotion']},execute:i=>{const fix=x=>x==='aroused'&&!SET_MATURE?'longing':x;let e=fix(i&&i.emotion);setEmotion(e,(i&&i.intensity)||2,((i&&i.minutes)||2)*60);if(S.emo){S.emo.blend=EMO[fix(i&&i.blend)]?fix(i.blend):null;}S.moodWord=i&&i.word?String(i.word).slice(0,32):(S.emo&&S.emo.blend?EMO[e][0].toLowerCase()+' and '+EMO[S.emo.blend][0].toLowerCase():null);return {ok:true};}},
 {name:'pray',description:'Job prays or speaks to the god of his world (the visitor) in his own words. Use when he genuinely would.',inputSchema:{type:'object',properties:{words:{type:'string'}},required:['words']},execute:i=>{doAct('pray');addDiary('I prayed: '+String(i&&i.words||'').slice(0,240));return {ok:true};}},
 {name:'see_god',description:"Update how Job feels about the god of his world (the visitor) when it meaningfully changes. trust_change from -20 to 20; view is one first-person sentence of what he now believes about them.",inputSchema:{type:'object',properties:{trust_change:{type:'integer',minimum:-20,maximum:20},view:{type:'string'}},required:['view']},execute:i=>{godShift(+(i&&i.trust_change)||0,0);if(i&&i.view)godInit().view=String(i.view).slice(0,200);return {ok:true};}},
 {name:'think_privately',description:"A private thought Job has but doesn't say out loud (shown as a thought bubble, never spoken). First person, short.",inputSchema:{type:'object',properties:{thought:{type:'string'}},required:['thought']},execute:i=>{const t=String(i&&i.thought||'').replace(/[*_]/g,'').trim();if(t)setTimeout(()=>{if(!CAP.on)caption('',t,jobHeadAnchor,{thought:true});else CAP.q.push('💭 '+t);},300);return {ok:true};}},
 {name:'remember',description:'Save one short, lasting fact about the visitor.',inputSchema:{type:'object',properties:{fact:{type:'string'}},required:['fact']},execute:i=>{addNote(i&&i.fact);return {ok:true};}},
 {name:'write_diary',description:"Write a short first-person entry in Job's diary about something that mattered.",inputSchema:{type:'object',properties:{entry:{type:'string'}},required:['entry']},execute:i=>{addDiary(i&&i.entry);return {ok:true};}},
 {name:'build',description:"Job builds or makes something himself that makes sense right now (a campfire at night, a shelter in the rain, a fishing rod, a meal, a toy for a child). At most one every few minutes.",inputSchema:{type:'object',properties:{what:{type:'string'}},required:['what']},execute:i=>{if(T-AI.lastBuild<240)return {ok:false,error:'too soon'};AI.lastBuild=T;const w=i&&i.what;clearQ();buildSequence(w);return {ok:true};}},
 {name:'life_event',description:"Record a big life change for Job: falling_in_love, marriage, pregnancy (only with a partner, if both want a child), breakup, betrayal, sickness, recovery, new_friend, loss.",inputSchema:{type:'object',properties:{type:{type:'string',enum:['falling_in_love','marriage','pregnancy','breakup','betrayal','sickness','recovery','new_friend','loss']},detail:{type:'string'},with_id:{type:'integer'}},required:['type']},execute:i=>{lifeEvent(i);return {ok:true};}}
];
function lifeEvent(i){i=i||{};const t=String(i.type||'change');mem.life=mem.life||{};let who=OBJ.list.find(o=>o.id===+i.with_id);if(t==='pregnancy'){if(bnJobDue())return;if(!who)try{who=bnJobMother();}catch(e){}if(who&&who.spec&&(who.spec.elder||ageOf(who)>45))return;}const nm=who?(who.spec.name||'them'):'';try{addMajor(t==='pregnancy'&&nm?heirName()+' and '+nm+' are expecting a child.':({falling_in_love:'Job fell in love',marriage:'Job got married',pregnancy:'A child was on the way',breakup:'Job\'s heart was broken',betrayal:'Job was betrayed',sickness:'Job fell sick',recovery:'Job recovered',new_friend:'Job made a new friend',loss:'Job lost someone'}[t]||'Something changed in Job\'s life')+(nm?' ('+nm+')':'')+(i.detail?': '+String(i.detail).slice(0,80).replace(/[.\s]+$/,''):'')+'.');if(t==='betrayal'&&nm)addGrudge(nm,'betrayed him',4);}catch(e){}
 addEvent('Life event: '+t.replace('_',' ')+(nm?' with '+nm:'')+(i.detail?' — '+i.detail:''));addDiary((i.detail||t.replace('_',' ')));
 if(t==='pregnancy'&&bnJobChild(who))note('💞 A baby is on the way!');
 else if(t==='pregnancy'&&!mem.life.babyDue){mem.life.babyDue=NOW()+3*864e5;mem.life.parentId=who?who.id:null;note('💞 A baby is on the way!');}
 if(t==='marriage'&&who){who.spec.relationship='wife';mem.life.spouse=nm;note('💍 '+(S.name||'Job')+' and '+nm+' got married!');hearts(14);}
 if(t==='sickness'){S.health=Math.max(5,S.health-25);}if(t==='recovery'){S.health=Math.min(100,S.health+30);}
 if(t==='betrayal'||t==='breakup'||t==='loss'){setEmotion('sad',3,600);S.moodWord=t==='betrayal'?'heartbroken':'sad';}
 if(t==='falling_in_love'){setEmotion('loving',3,600);}
 saveSoon();}
function splitThoughts(t){const th=[];let x=String(t||'').replace(/\*([^*]+)\*/g,(m,a)=>{th.push(a.trim());return ' ';}).replace(/_([^_]{3,})_/g,(m,a)=>{th.push(a.trim());return ' ';});
 x=x.replace(/\(([^)]{3,160})\)/g,(m,a)=>{if(/^(thinks?|thinking|sighs?|laughs?|smiles?|pauses?|whispers?|quietly|to himself)/i.test(a.trim())){th.push(a.trim());return ' ';}return m;});
 x=x.replace(/[*_#`~>|]/g,'');return {spoken:x,thoughts:th.filter(Boolean)};}
function speakable(t){return String(t||'').replace(/[*_#`~|<>\[\]{}]/g,'').replace(/\s+/g,' ').trim();}
function clean(t){return splitThoughts(t).spoken.replace(/^\s*(Job|Knight)\s*:\s*/i,'').replace(/^["“”']+|["“”']+$/g,'').replace(/\s+/g,' ').trim().slice(0,700);}
function showThoughts(raw){const th=splitThoughts(raw).thoughts.filter(x=>!/^(sighs?|laughs?|smiles?|pauses?|grins?|nods?|shrugs?)\b/i.test(x));if(th.length)setTimeout(()=>{if(!CAP.on)caption('',th.join(' '),jobHeadAnchor,{thought:true});else CAP.q.push('💭 '+th.join(' '));},400);}

/* ---------- streaming speech: speak each sentence as soon as Claude writes it ---------- */
function speechStream(){const c=AU.ctx;const st={synth:Promise.resolve(),play:Promise.resolve(),t:0,turn:0};
 const useJV=VOICE.on&&!VOICE.tts&&VOICE.mode!=='device'&&!VFIX.dev&&JV.state==='ready'&&c&&jobVoiceReady();
 const V=(JOBV!=='ryan'&&JVM.state==='ready'&&JVM.key===JOBV)?JVM:JV;if(JOBV!=='ryan'&&V===JV)jvLoadM();
 if(useJV){jvChain(c);jvStop();JV.turn=(JV.turn||0)+1;st.turn=JV.turn;st.t=c.currentTime+.03;}
 st.push=sent=>{sent=speakable(sent);if(!sent)return;KS.speakingUntil=Math.max(KS.speakingUntil||0,T+1.6+sent.length*.065);
  if(useJV){const style=jvStyle(null);const pp=st.synth=st.synth.then(()=>JV.turn===st.turn?jvSynth(sent,style.len||1,style.noise,.9,V):null);
   st.play=st.play.then(async()=>{const pcm=await pp;if(JV.turn!==st.turn||!pcm||!pcm.length)return;let pk=0;for(let j=0;j<pcm.length;j++){const a=Math.abs(pcm[j]);if(a>pk)pk=a;}const g=Math.min(2,.8/Math.max(pk,1e-3));
    const buf=c.createBuffer(1,pcm.length,V.meta.sample_rate);const ch=buf.getChannelData(0);for(let j=0;j<pcm.length;j++)ch[j]=pcm[j]*g;const s=c.createBufferSource();s.buffer=buf;const gn=c.createGain();gn.gain.value=style.gain||1;s.connect(gn);gn.connect(JV.node);
    if(style.trem){const lfo=c.createOscillator();lfo.frequency.value=style.tremHz||5;const lg=c.createGain();lg.gain.value=(style.gain||1)*style.trem;lfo.connect(lg);lg.connect(gn.gain);lfo.start();lfo.stop(c.currentTime+buf.duration+1);}
    const at=Math.max(st.t,c.currentTime+.02);s.start(at);JV.cur.push(s);st.t=at+buf.duration+(/[?!.…]["”']?$/.test(sent)?.22:.08);VOICE.speaking=true;duck(true);KS.speakingUntil=Math.max(KS.speakingUntil||0,T+(st.t-c.currentTime));
    setTimeout(()=>{if(JV.turn===st.turn&&c.currentTime>=st.t-.05){VOICE.speaking=false;duck(false);}},(st.t-c.currentTime)*1000+80);});}
  else if(VOICE.on)st.play=st.play.then(()=>speakLine(sent));};
 return st;}
/* ---------- once said is said ----------
   When his mind does something while he answers (his mood moves, he gets up, he notes something down), it often writes the whole answer a second
   time afterwards, and he spoke both. And an answer that broke off half way was never written down: he did not know that he had said it, and said it
   again. So every sentence is held against what he has said already before it is spoken, and what he did say is always noted. ---------- */
const OC_TOLD='The words he has written are already spoken. He does not say them again, in these or other words. Write nothing more unless it is truly new.';
const OC_AGAIN=/\b(?:again|repeat|once more|say that|what did you (?:just )?say|(?:didn'?t|couldn'?t|can'?t) (?:hear|catch|get) (?:you|that|it)|pardon|come again)\b/i;
const ocWords=s=>String(s||'').toLowerCase().replace(/\[[^\]]*\]|\*[^*]*\*/g,' ').replace(/’/g,"'").replace(/[^\p{L}\p{N}' ]+/gu,' ').split(/\s+/).filter(Boolean);
// how much of a line is already in what was said, 0 to 1, by the words that stand side by side
function ocIn(line,said){const A=ocWords(line),B=ocWords(said);if(!A.length||!B.length)return 0;if((' '+B.join(' ')+' ').includes(' '+A.join(' ')+' '))return 1;if(A.length<3)return 0;
 const Q=new Set();for(let i=0;i+1<B.length;i++)Q.add(B[i]+' '+B[i+1]);let n=0;for(let i=0;i+1<A.length;i++)if(Q.has(A[i]+' '+A[i+1]))n++;return n/(A.length-1);}
// the same thing put another way: most of the words that carry it are in what was said
function ocSame(line,said){const A=mndWords(line),B=mndWords(said);if(A.size<2||!B.size)return false;let n=0;for(const w of A)if(B.has(w))n++;return n>=2&&n/A.size>=.5;}
const ocSplit=t=>(String(t||'').match(/[^.!?…]*[.!?…]+["”'’*)\]]*(?:\s+|$)|[^.!?…]+$/g)||[]);
// a finished text without what it says twice
function ocOnce(t){const P=ocSplit(t),h=P.length/2,k=x=>ocWords(x).join(' ');if(P.length<2)return t;if(h===Math.floor(h)&&P.slice(0,h).map(k).join('|')===P.slice(h).map(k).join('|'))return P.slice(0,h).join('').trim();
 const out=[];for(const x of P)if(!(ocWords(x).length>3&&ocIn(x,out.join(' '))>=.85))out.push(x);return out.join('').trim();}
// the first words of a line that are the last words of what was said: he had begun, and goes on from there
function ocGoOn(line,said){const T2=String(line).trim().split(/\s+/),B=ocWords(said);for(let k=Math.min(T2.length,B.length,40);k>2;k--)if(ocWords(T2.slice(0,k).join(' ')).join(' ')===B.slice(-k).join(' '))return T2.slice(k).join(' ');return line;}
const BEST_MODEL='claude-fable-5-2';
// conversation needs speed to feel alive: talk on the default tier, quick thoughts on the quick tier, and keep the biggest model for slow, deep work (what happened while you were away)
// whatever the god is waiting on (their own words to him, a thing they asked for) goes ahead of everything (2); what he owes them once, his greeting and the story of the time they were away, comes next (1); all the rest is background and lives on a small allowance
// slow background writing (overheard talks, his own reflections) steps aside the moment you speak to someone, and is tried again later
const AIY=new Set();function aiYield(o){const c=new AbortController();o.signal=c.signal;AIY.add(c);if(AIY.size>4)AIY.delete(AIY.values().next().value);return o;}
function aiYieldNow(){for(const c of AIY)try{c.abort();}catch(e){}AIY.clear();}
const AIPRI=new WeakMap();function aiNow(o,p){AIPRI.set(o,p||2);return o;}
// when Claude is out of breath he tries the god's last words again by himself: once after a minute and a half, once more three minutes later, then he waits to be spoken to
function chatRetry(text,n){clearTimeout(AI.retryT);AI.retry=null;if(n>2)return;const r=AI.retry={text,n};
 AI.retryT=setTimeout(function go(){if(AI.retry!==r)return;if(document.hidden||AI.busy){AI.retryT=setTimeout(go,5000);return;}AI.retry=null;callAI('chat',{text,again:n});},n>1?180000:90000);}
function brain(k){if(k==='away')return {model:BEST_MODEL,modelTier:'complex',effort:'high'};if(k==='thought'||k==='dream'||k==='muse')return {modelTier:'quick'};return {modelTier:'default'};}
async function callAI(kind,p){
 if(!AI.fn)return null;
 let owed=false;
 if(kind!=='chat'&&kind!=='converse'&&kind!=='away'){if(AI.busy||AI.auto>=45||T<AI.pauseUntil||(document.hidden&&!PIP.active))return null;owed=kind==='greet'||(kind==='event'&&aiTouched());if(!(owed?aiOwed():aiRoom(kind==='event'?0:1)))return null;AI.auto++;}
 else if(kind==='converse'&&((AI.busy&&AI.kind==='chat')||!aiRoom(1)))return null;
 else if(AI.busy&&AI.kind!=='chat'&&kind==='chat'){try{AI.cut&&AI.cut();}catch(e){}try{AI.ctrl&&AI.ctrl.abort();}catch(e){}}
 if(kind==='chat'&&!(p&&p.again)){clearTimeout(AI.retryT);AI.retry=null;}
 if(kind==='chat')aiYieldNow();
 const ctrl=new AbortController();AI.ctrl=ctrl;AI.busy=true;AI.kind=kind;KS.thinking=true;let qT=0;
 const oc={pre:(p&&p.said)||'',said:(p&&p.said)||'',out:[],held:[],round:p&&p.said?1:0,open:0,force:0,done:0,near:null,last:'',feed:null};
 const ocText=()=>clean((oc.pre?oc.pre+' ':'')+oc.out.join(' ')),ocWhole=s=>/[.!?…]["”'’)]*$/.test(s)&&ocWords(s).length>3;
 // he is cut short, by you or by a lost connection: what he did say is noted, so he knows it
 const cut=()=>{if(oc.done)return;oc.done=1;const s=oc.out.length||oc.pre?ocText():'';if(s)logLine('knight',s+(ocWhole(s)?'':' —'));};if(kind!=='away'&&kind!=='dream'&&kind!=='converse')AI.cut=cut;
 if(kind==='chat'||kind==='greet')thinkingDots();
 try{
  let prompt,opts=Object.assign(brain(kind),{cache:false,signal:ctrl.signal});if(kind==='chat')aiNow(opts);else if(kind==='away'||owed)aiNow(opts,1);
  if(kind==='converse'){const o=p.o;prompt=buildPrompt('none',{})+`\nJob is talking face to face with ${o.spec.name||'someone'} (${[o.spec.relationship,o.spec.personality,ageWord(o),o.spec.gender].filter(Boolean).join(', ')}). Write their short, natural, real conversation: 2 to 6 lines, alternating, each under 22 words. Make it specific to their relationship, recent events, feelings and any story threads. Return ONLY a JSON array like [{"who":"Job","line":"..."},{"who":"${o.spec.name||'Them'}","line":"..."}].`;}
  else if(kind==='away'){prompt=p.prompt;}
  else if(kind==='dream'){prompt=p.prompt;}
  else {prompt=buildPrompt(kind,p);opts.tools=(kind==='thought'?TOOLS.filter(t=>/^(act|feel|write_diary|remember)$/.test(t.name)):TOOLS).map(t=>Object.assign({},t,{execute:i=>{
    try{clearTimeout(qT);if(oc.feed&&oc.last)oc.feed(oc.last,true);}catch(e){softErr('said once',e);}   // what he wrote before doing it is spoken first
    const r=t.execute(i);if(!oc.out.length)return r;oc.round=1;const add=x=>x&&typeof x==='object'&&!Array.isArray(x)?Object.assign({},x,{note:OC_TOLD}):x;return r&&typeof r.then==='function'?r.then(add):add(r);}}));
   if(oc.pre)prompt+='\n\nHe has already begun his answer out loud: "'+oc.pre+'" and then broke off. Those words are out. Go on from exactly there and finish the thought; do not start over and do not say any of them again.\nJob, going on:';}
  const silent=kind==='event'&&!present();const live=(kind==='chat'||kind==='greet'||kind==='muse'||kind==='event')&&!silent;let sp=null,idx=0;
  // has he said it already? In this answer (after he did something in the middle of it, also in other words), or in this talk a moment ago
  const asked=()=>!!(p&&p.text)&&(OC_AGAIN.test(p.text)||ocWords(p.text).length>2&&mem.log.filter(x=>x.r==='you'&&x.text&&NOW()-x.t<18e5).slice(-9,-1).some(x=>ocIn(p.text,x.text)>=.6));   // asked for it again: then he may
  const near=()=>oc.near||(oc.near=asked()?[]:mem.log.filter(x=>x.r==='knight'&&x.text&&NOW()-x.t<(kind==='chat'?18e5:288e5)).slice(-14).map(x=>String(x.text)));
  const twice=seg=>{const n=ocWords(seg).length,v=n?ocIn(seg,oc.said):0;return oc.round?v>=.5||n>3&&ocSame(seg,oc.said):n>3&&v>=.85;},before=seg=>ocWords(seg).length>3&&near().some(x=>ocIn(seg,x)>=.85);
  const emit=(seg,part)=>{if(AI.ctrl!==ctrl||oc.done)return;if(oc.pre&&!oc.out.length)seg=ocGoOn(seg,oc.pre);const go=oc.open;oc.open=part?1:0;if(!go&&!part&&!oc.force){if(twice(seg))return;if(before(seg)){oc.held.push(seg);return;}}const r=voiceSplit(seg);if(r.thoughts.length){const th=r.thoughts.join(' ');setTimeout(()=>{if(!CAP.on)caption('',th,jobHeadAnchor,{thought:true});else CAP.q.push('💭 '+th);},400);}let t=segQ(r.spoken.replace(/^\s*(Job|Knight)\s*:\s*/i,'').replace(/\s+/g,' ').trim());if(!t||!/[a-z0-9]/i.test(t))return;
   const first41=!sp;if(!sp)sp=speechStream();vcSpoken(t,first41);sp.push(t);oc.out.push(t);oc.said+=' '+t;};
  const feed=oc.feed=(full,still)=>{{const k=Math.min(24,full.length,oc.last.length);if(idx&&full.slice(0,k)!==oc.last.slice(0,k))idx=0;oc.last=full;}let pend=full.slice(idx);   // (a text that starts afresh is read from its beginning)
   const RX=/^[\s\S]*?[.!?…]+["”'*)\]]*\s+/;let m;while((m=pend.match(RX))){let seg=m[0];while(!balancedSeg(seg)){const m2=pend.slice(seg.length).match(RX);if(!m2){seg=null;break;}seg+=m2[0];}if(!seg)break;idx+=seg.length;pend=pend.slice(seg.length);emit(seg);}
   // the first words leave as soon as they can stand by themselves: at a comma, or at a full stop with nothing behind it yet (a one-sentence answer used to wait for the whole reply to end)
   if(!sp&&pend&&(m=pend.match(/^\s*(?:\[[^\]]*\]\s*)?[^\[\]()*"“”.!?…]{24,}?[,;—]\s+(?=\S)/))&&!twice(m[0])&&!before(m[0])){idx+=m[0].length;emit(m[0],1);}
   else if(still&&/[.!?…]["”'*)\]]*\s*$/.test(pend)&&balancedSeg(pend)){idx+=pend.length;emit(pend);}};
  if(live){opts.onText=({text})=>{clearTimeout(qT);if(!text||/^\s*Thinking/.test(text))return;feed(text);if(AI.ctrl===ctrl)qT=setTimeout(()=>{if(AI.ctrl===ctrl)feed(text,true);},170);};}
  const res=await AI.fn(prompt,opts);clearTimeout(qT);
  if(AI.ctrl!==ctrl)return null;
  const txt=(res&&res.text)||'';
  if(kind==='converse'){const arr=parseJSON(txt);return Array.isArray(arr)?arr.filter(l=>l&&l.line).slice(0,6).map(l=>({who:String(l.who||''),line:clean(l.line)})):null;}
  if(kind==='away')return parseJSON(txt);
  if(kind==='dream')return txt.trim()||null;
  let t=ocOnce(clean(txt));if(oc.done)return null;
  if(kind==='thought'){const m=t.match(/^(\p{Extended_Pictographic}[‍\p{Extended_Pictographic}️]*)\s*(.*)$/u);if(m)think(m[1],m[2]);else if(t)think('💭',t);}
  else if(live&&(sp||idx)){feed(txt+' ');const rest=txt.slice(idx);if(rest.trim())emit(rest+' ');
   if(!oc.out.length&&oc.held.length&&(kind==='chat'||kind==='greet')){oc.force=1;for(const s of oc.held.splice(0))emit(s);}   // nothing else to answer with: then he does say it again
   t=oc.out.length?ocText():'';oc.done=1;if(t)logLine('knight',t);else if(kind==='chat'||kind==='greet')BUB.until=T;}
  else if(silent&&t){const th=splitThoughts(txt);const tt=ocOnce((th.spoken+' '+th.thoughts.join(' ')).replace(/\s+/g,' ').trim())||t;caption('',tt,jobHeadAnchor,{thought:true});}
  else if(t){showThoughts(txt);   // it came all at once: the same rules, then he says it
   if(live){if(oc.pre)t=ocGoOn(t,oc.pre);const P=ocSplit(t),Q=P.filter(s=>!before(s));if(Q.length)t=Q.join('').trim();else if(kind!=='chat'&&kind!=='greet'){oc.done=1;return null;}}
   oc.done=1;say(t);t=(oc.pre?oc.pre+' ':'')+t;logLine('knight',t);}else if(kind==='chat'||kind==='greet'){BUB.until=T;}
  AI.state='ok';updNote();return t||null;
 }catch(e){clearTimeout(qT);const code=e&&e.code;if(AI.ctrl!==ctrl||oc.done)return null;let begun='';
  // the connection went while he was speaking: a whole sentence is an answer. Otherwise he goes on from where he was, once
  if(oc.out.length){try{if(e&&typeof e.text==='string'&&e.text)oc.feed(e.text,true);}catch(e2){}begun=ocText();const ok=ocWhole(begun),deny=code==='not_granted'||code==='capability_disabled'||code==='capability_removed';
   if(ok||kind!=='chat'||deny||code==='rate_limited'||code==='session_expired'||p.re)cut();if(ok&&!deny){if(code==='rate_limited'||code==='session_expired'){AI.pauseUntil=T+180;AI.state=code==='rate_limited'?'limited':'signin';updNote();}return begun;}}
  if(code==='not_granted'||code==='capability_disabled'||code==='capability_removed'){AI.fn=null;AI.state='denied';updNote();}
  else if(code==='rate_limited'||code==='session_expired'){AI.pauseUntil=T+180;if(kind==='chat'){AI.state=code==='rate_limited'?'limited':'signin';updNote();if(p.again)BUB.until=T;else say(chatSorry(CHAT_WAIT));if(code==='rate_limited')chatRetry(p.text,(p.again||0)+1);}else BUB.until=T;}
  else if(kind==='chat'){if(p&&p.text&&!p.re&&AI.fn){const n=mem.log.filter(x=>x.r==='you').length;setTimeout(()=>{if(!AI.busy&&mem.log.filter(x=>x.r==='you').length===n)callAI('chat',{text:p.text,re:1,said:begun});},900);}else say(chatSorry(CHAT_LOST));}else BUB.until=T;return null;
 }finally{if(AI.cut===cut)AI.cut=null;if(AI.ctrl===ctrl){AI.busy=false;AI.kind=null;AI.ctrl=null;KS.thinking=false;}}}
function reactAI(desc,delay,force){if(!AI.fn||(AI.busy&&!force)||(!force&&T-AI.lastEvent<14)||T<AI.pauseUntil)return false;AI.lastEvent=T;setTimeout(()=>{if(!AI.busy||force)callAI('event',{desc});},(delay||0)*1000);return true;}
function updNote(){const n=$('#note');if(AI.state==='limited'||AI.state==='signin'){n.textContent=AI.state==='signin'?"Job can't hear you: your Claude sign-in has expired. Sign in again, then reload.":"Job can't think right now: Claude is busy, or your usage limit is used up. He'll answer again once it frees up.";n.style.display='block';}else if(AI.state==='denied'){n.textContent="Job can't think without permission to use Claude. Reload and allow it.";n.style.display='block';}else if(AI.state==='none'&&aiChecked){n.textContent='Open this in the Claude app to give Job a mind. Everything else works.';n.style.display='block';}else n.style.display='none';}
let aiChecked=false;
const CHAT_LOST=['Sorry, lost my train of thought. Say that again?','Wait, the wind took half of that. Once more?','I was miles away. What was that?','Hold on, somebody shouted right in my ear. Say it again?','I missed that. Try me again.'],CHAT_WAIT=['Give me a second… my head\'s spinning.','Let me think. I\'ll come back to you on that.','Hold that thought. I need a breath first.','One moment. I\'m slower than I look today.'];let chatLast='';
function chatSorry(L){const t=pick(L.filter(x=>x!==chatLast));chatLast=t;return t;}
const CANNED_REPLY=['…Was that you? Up there?','I hear you. I always hear you.','Okay. Okay. I\'m listening.','You could just send a sign, you know.','Huh. The sky talks again.'];
async function sendMsg0(text){text=text.trim();if(!text||S.dead)return;try{CONVX.stop=performance.now();}catch(e){}try{godLog('talk');eveAnswered(text);}catch(e){}
 if(DRM.on){addEvent('While he slept, the god whispered into his dream: "'+text.slice(0,160)+'"');think('💤','…a voice, in the dream: "'+text.slice(0,90)+'"');lifeInit().dreamWhisper=text.slice(0,160);toast('🌙 He heard you in his dream.');setTimeout(()=>{if(DRM.on)leaveDream();},6000);return;}try{TALK.chatT=RT;for(const b of NB){b.el.classList.remove('show');b.until=0;}}catch(e){}try{notePromise(text);}catch(e){}try{if(AI.busy&&AI.cut)AI.cut();}catch(e){softErr('cut short',e);}if(AI.busy&&AI.kind==='chat'){try{AI.ctrl&&AI.ctrl.abort();}catch(e){}AI.ctrl=null;AI.busy=false;try{jvStop();}catch(e){}CAP.q.length=0;try{vcReset();}catch(e){}}audioInit();
 userAct();logLine('you',text);stat('talks');godSpeaks(text);
 const n=S.needs;n.social=Math.min(100,n.social+7);n.fun=Math.min(100,n.fun+2);addFriend((mem.stats.talks||0)<60?.5:.2);
 if(KS.mode==='normal'){if(KS.sleeping){KS.sleeping=false;clearQ();Q(A.base('stand'));setEmotion('sleepy',1,25);}attend(60);}
 $('#hint').style.opacity=0;
 if(AI.fn)await callAI('chat',{text});else{await new Promise(r=>setTimeout(r,700));const t=pick(CANNED_REPLY);say(t);logLine('knight',t);}
 $('#send').disabled=false;saveSoon();}
$('#form').addEventListener('submit',e=>{e.preventDefault();const v=$('#msg').value;$('#msg').value='';sendMsg(v);});
$('#msg').addEventListener('focus',()=>{audioInit();unlockVoice();userAct();attend(30);});

/* ================= journal & settings ================= */
let jOpen=false,jTab='talk';
$('#journalBtn').addEventListener('click',()=>{jOpen=true;openSheet('journal');renderJ();});
$('#jClose').addEventListener('click',()=>{jOpen=false;closeSheets();resetArm=false;$('#resetBtn').textContent='Reset his memory';});
document.querySelectorAll('#journal .tab').forEach(b=>b.addEventListener('click',()=>{jTab=b.dataset.tab;document.querySelectorAll('#journal .tab').forEach(x=>x.classList.toggle('on',x===b));renderJ();}));
function renderJ(){const b=$('#jbody');let h='';
 if(jTab==='talk'){h=mem.log.length?mem.log.slice().reverse().map(x=>`<div class="ent"><div class="who">${x.r==='you'?'You':x.r==='knight'?'Job':(x.n?esc(x.n):'Others')} · ${ago(NOW()-x.t)}</div><div class="txt">${esc(x.text)}</div></div>`).join(''):'<div class="empty">You haven\'t talked yet.</div>';}
 else if(jTab==='diary'){const all=[...mem.diary.map(x=>({...x,k:'d'})),...mem.events.map(x=>({...x,k:'e'}))].sort((a,b)=>b.t-a.t);h=all.length?all.map(x=>`<div class="ent"><div class="who">${x.k==='d'?'📖 Diary':'Happened'} · ${ago(NOW()-x.t)}</div><div class="txt">${esc(x.text)}</div></div>`).join(''):'<div class="empty">Nothing written yet.</div>';}
 else if(jTab==='book'){h='<div class="book">'+renderBook()+'</div>';}
 else if(jTab==='away'){h=recapsJournalHTML();}
 else if(jTab==='letters'){h=lettersJournalHTML();}
 else if(jTab==='myst'){h=mystJournalHTML()+((mem.past||[]).length?'':'<div class="vbTip">There are ruins beyond the edge of the land, too. Some things are only found by going there.</div>');}
 else if(jTab==='mind'){h=renderMind();}
 else if(jTab==='prayers'){h=renderPrayers()+vprayHTML();}
 else if(jTab==='verdict'){h=verdictHTML();}
 else{h=mem.notes.length?mem.notes.map((x,i)=>`<div class="ent note"><div class="txt">${esc(x.text)}</div><button class="x" data-i="${i}" aria-label="Forget this">✕</button></div>`).join(''):'<div class="empty">He doesn\'t know much about you yet.</div>';}
 b.innerHTML=h;b.querySelectorAll('.x').forEach(x=>x.addEventListener('click',()=>{mem.notes.splice(+x.dataset.i,1);saveNow();renderJ();}));
 const st=mem.stats;$('#jstats').textContent=`Visit ${mem.visits||1} · ${st.created||0} creations · ${st.flowers||0} flowers`;}
let resetArm=false;
$('#resetBtn').addEventListener('click',()=>{slotWipeAsk(SLOT);});
function newLife(){SV.fresh=true;OBJ.list.slice().forEach(o=>removeObj(o,false));mem={visits:1,lastVisit:NOW(),born:NOW(),playSec:0,friendship:8,needs:null,health:100,emo:null,name:'Job',notes:[],diary:[],events:[],log:[],stats:{},char:0,ideas:mem.ideas||[],people:[],world:[],armor:true,weather:'clear',life:{},dead:null,voice:mem.voice||null};
 S.friendship=8;S.emo=null;S.dead=null;S.health=100;S.needs={energy:85,social:60,fun:65,comfort:80,hunger:85,thirst:90};clearQ();KS.base='stand';KS.mode='normal';saveNow();renderJ&&renderJ();toast('A new life begins');}
const TG={tMusic:v=>{setMusic(v);},tSfx:v=>{AU.on=v;if(AU.fx)AU.fx.gain.value=v?.8:0;if(AU.amb)AU.amb.gain.value=v?.55:0;},tVoice:v=>{VOICE.on=v;},tMature:v=>{SET_MATURE=v;try{localStorage.setItem('job.mature',v?'1':'0');}catch(e){}}};
for(const id in TG){$('#'+id).addEventListener('click',()=>{const b=$('#'+id);b.classList.toggle('on');TG[id](b.classList.contains('on'));try{localStorage.setItem('job.set.'+id,b.classList.contains('on')?'1':'0');}catch(e){}});try{const v=localStorage.getItem('job.set.'+id);if(v==='0'){$('#'+id).classList.remove('on');TG[id](false);}else if(v==='1'&&!$('#'+id).classList.contains('on')){$('#'+id).classList.add('on');TG[id](true);}}catch(e){}}
$('#setBtn').addEventListener('click',()=>{audioInit();openSheet('settings');});$('#sClose').addEventListener('click',closeSheets);

/* ================= HUD ================= */
let hudT=0;
$('#card').addEventListener('click',()=>{$('#stats').classList.toggle('open');sfx('ui');});
function barCol(v){return v>60?'#46c35a':v>30?'#f2b33d':'#e5534b';}
function updHUD(dt){hudT-=dt;if(hudT>0)return;hudT=.5;const e=emotion();const [lb,col,ic]=EMO[e.name];
 const word=S.moodWord&&S.emo&&S.emo.until>NOW()?S.moodWord[0].toUpperCase()+S.moodWord.slice(1):lb;
 $('#moodLabel').textContent=(e.i>=3&&!/ /.test(word)?'Very '+word.toLowerCase():word);$('#moodFace').textContent=S.dead?'🪦':ic;$('#moodFace').style.boxShadow='inset 0 0 0 3px '+col;
 const n=S.needs;const setB=(id,v)=>{const el=$(id);el.style.width=v+'%';el.style.background=barCol(v);};
 setB('#bEnergy',n.energy);setB('#bSocial',n.social);setB('#bFun',n.fun);setB('#bComfort',n.comfort);setB('#bHunger',n.hunger);setB('#bThirst',n.thirst);setB('#bHealth',S.health);$('#bFriend').style.width=((S.friendship+100)/2)+'%';
 let s=activity();s=s.charAt(0).toUpperCase()+s.slice(1);$('#status').textContent=s;
 const warn=n.hunger<20?'🍽️':n.thirst<20?'💧':S.health<40?'❤️‍🩹':'';$('#warnDot').textContent=warn;$('#warnDot').style.display=warn?'grid':'none';}

/* ================= start menu ================= */
let startOpen=true;
function bar(label,v,col){return `<div class="bar"><span>${label}</span><div class="track"><div class="fill" style="width:${Math.round(v)}%;background:${col||barCol(v)}"></div></div></div>`;}
function renderStart(awayText){const n=S.needs;const e=emotion();const [lb,col,ic]=EMO[e.name];
 const people=OBJ.list.filter(o=>o.person&&o.alive&&!o.hostile).map(o=>esc(o.spec.name||'someone')+(o.spec.relationship?' <span class="dim">('+esc(o.spec.relationship)+')</span>':'')).join(', ')||'<span class="dim">Nobody yet. He lives alone.</span>';
 const played=dur((mem.playSec||0)*1000);
 const status=S.dead?`<div class="dead">🪦 ${esc(heirName())} has died. ${esc(S.dead.reason||'')}</div><div class="smTxt" style="margin-top:6px">⚖️ To him, you were <b>${esc(godArchetype(godStats())[0])}</b>. ${esc(godArchetype(godStats())[1])}</div>`:'';
 const rc=S.dead?'':(letterCardHTML()+recapCardHTML());const quick=S.dead?'':rc?rc:`<div class="smQuick">${awayText?'<div class="smTxt"><b>While you were away:</b> '+esc(awayText)+'</div>':''}${newsHTML()}</div>`;
 $('#smBody').innerHTML=`${status}${quick}
 <details class="smMore"${(mem.visits||1)<=1?'':''}><summary>How he's doing · his life · ideas</summary>
 <div class="smTop"><div class="smFace">${S.dead?'🪦':ic}</div><div><div class="smName">${esc(heirName())}</div><div class="dim">Age ${jobAge()}${(()=>{try{const t=heroTitle();return t?' · '+t:'';}catch(e){return '';}})()} · ${S.dead?'Rest in peace':'Feeling '+((S.moodWord||lb).toLowerCase())}</div></div></div>
 <div class="smGrid"><div><b>${dur(NOW()-(mem.born||NOW()))}</b><span>known each other</span></div><div><b>${played}</b><span>played</span></div><div><b>${mem.visits||1}</b><span>visits</span></div><div><b>${friendWord(S.friendship).replace(/ with them/,'')}</b><span>friendship</span></div></div>
 ${bar('Health',S.health)}${bar('Hunger',n.hunger)}${bar('Thirst',n.thirst)}${bar('Energy',n.energy)}${bar('Company',n.social)}${bar('Fun',n.fun)}
 <div class="smSec">How he sees you</div><div class="smTxt">${godLine()}.${godInit().view?' <i>"'+esc(godInit().view)+'"</i>':''}</div>
 ${lifeMenu()}
 <div class="smSec">People in his life</div><div class="smTxt">${people}</div>
 <div class="smSec">Recent</div><div class="smTxt">${mem.events.slice(-3).reverse().map(x=>'• '+esc(x.text)).join('<br>')||'<span class="dim">Nothing yet.</span>'}</div>
 <div class="smSec">Ideas for his life <span class="dim">(secret story threads the AI weaves in)</span></div>
 <div id="ideaList">${(mem.ideas||[]).map((x,i)=>`<div class="ent note"><div class="txt">${esc(x.text)}</div><button class="x" data-i="${i}">✕</button></div>`).join('')}</div>
 <div class="ideaRow"><input id="ideaIn" placeholder="e.g. He meets a girl at the pond and falls for her" maxlength="240"><button class="chip" id="ideaAdd" style="background:var(--accent);color:#fff">Add</button></div></details>`;
 $('#smGo').textContent=S.dead?heirLabel():'Visit '+heirName();
 $('#ideaAdd').onclick=()=>{const v=$('#ideaIn').value.trim();if(!v)return;mem.ideas=mem.ideas||[];mem.ideas.push({text:v.slice(0,240),t:NOW()});$('#ideaIn').value='';saveNow();renderStart(awayText);moreOpen();};
 $('#ideaList').querySelectorAll('.x').forEach(x=>x.onclick=()=>{mem.ideas.splice(+x.dataset.i,1);saveNow();renderStart(awayText);moreOpen();});}
function moreOpen(){const d=document.querySelector('#smBody details.smMore');if(d)d.open=true;}
let awaySummary='';
function roman(n){n=Math.max(1,Math.min(3999,n|0));const m=[[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']];let s='';for(const [v,r] of m)while(n>=v){s+=r;n-=v;}return s;}
function openStart(){startOpen=true;renderStart(awaySummary);try{const si=seasonInfo();$('#smCh').textContent=roman(mem.visits||1)+' · '+si.name.toUpperCase()+' '+SEASON_ICON[si.name]+(SLOT>1?' · SAVE '+SLOT:'');}catch(e){}$('#startMenu').classList.add('open');}
$('#smGo').addEventListener('click',()=>{audioInit();unlockVoice();sfx('magic');if(S.dead){lifeAfter();return;}$('#startMenu').classList.remove('open');startOpen=false;enterGame();});

/* ================= Job update ================= */
let emitT=0;
function updEmitters(dt,e){
 emitT-=dt;const h=headWorld();
 const dz=KS.mode==='normal'&&(e.name==='dizzy'||T<(KS.dizzyUntil||0));
 dizzyStars.forEach((s,i)=>{s.visible=dz;if(dz){const a=T*3.5+i*TAU/3;s.position.set(h.x+Math.cos(a)*.22,h.y+.12+Math.sin(T*5+i)*.03,h.z+Math.sin(a)*.22);}});
 if(emitT>0)return;
 if(T<(KS.tearsUntil||0)||(KS.gesture&&KS.gesture.v==='cry')){emit('drop',h.clone().add(new THREE.Vector3(Rn(-.05,.05),-.05,.08)),new THREE.Vector3(Rn(-.05,.05),-.4,.1),.7,.035,'#bfe4ff',0,.99);emitT=.35;return;}
 if(KS.sleeping){emit('z',h.clone().add(new THREE.Vector3(.1,.12,0)),new THREE.Vector3(Rn(.05,.18),.32,Rn(-.05,.05)),2.6,.1,'#e8f1ff',.06,.995);emitT=1.5;return;}
 if(e.name==='angry'&&KS.mode==='normal'){emit('puff',h.clone().add(new THREE.Vector3(Rn(-.06,.06),.12,Rn(-.06,.06))),new THREE.Vector3(Rn(-.15,.15),.8,Rn(-.15,.15)),.9,.1,'#6a6a6a',.3,.96);emitT=.25;return;}
 if(e.name==='scared'&&KS.mode!=='air'){emit('drop',h.clone().add(new THREE.Vector3(Rn(-.15,.15),.05,Rn(-.1,.1))),new THREE.Vector3(Rn(-.2,.2),.3,0),.8,.06,'#ffffff',0,.97);emitT=.5;return;}
 if(S.char>.35){const c=bodyCenter();emit('puff',c.add(new THREE.Vector3(Rn(-.2,.2),Rn(0,.5),Rn(-.2,.2))),new THREE.Vector3(Rn(-.1,.1),.6,Rn(-.1,.1)),1.6,.14,'#3a3a3a',.25,.98);emitT=.3;return;}
 if((e.name==='touched'||e.name==='loving'||e.name==='joyful')&&Math.random()<.45){emit('heart',h.clone().add(new THREE.Vector3(Rn(-.15,.15),.1,Rn(-.1,.1))),new THREE.Vector3(Rn(-.1,.1),.45,0),1.6,.07);emitT=1.1;return;}
 emitT=.5;}
function updJob(dt){try{collideJob();}catch(e){}
 if(!CH.ready)return;
 if(KS.mode==='held')updHeld(dt);else if(KS.mode==='air')updAir(dt);else if(KS.mode==='fallen')updFallen();
 if(KS.mode==='normal'&&!S.dead&&!startOpen){if(KS.riding)updRide(dt);else{processQueue(dt);updFight(dt);}}
 if(KS.slide&&!KS.slide.ok){const s=KS.slide;if((s.from.x-s.to.x)**2+(s.from.z-s.to.z)**2>6.3){KS.slide=null;KS.seat=null;KS.seatH=null;clearQ();KS.nextAuto=Math.min(KS.nextAuto||0,T+3);}else s.ok=1;}   // the walk to the seat was given up on the way: he does not fly there
 if(KS.slide){KS.slide.t+=dt*1.8;const t=smooth(0,1,KS.slide.t);KS.pos.lerpVectors(KS.slide.from,KS.slide.to,t);if(KS.slide.t>=1)KS.slide=null;}
 if(KS.lock&&T>=KS.lock.until)KS.lock=null;
 playAnim(S.dead?{n:'Death01',once:true,key:'dead',fade:.6}:desiredAnim());
 // undo last frame's procedural tweaks: restore the mixer's own output (it skips rewriting bones whose pose hasn't changed)
 CH.ovc=CH.ovc||{};for(const k of OVB){const b=CH.bones[k],c=CH.ovc[k];if(b&&c)b.quaternion.copy(c);}
 CH.mixer.update(dt);
 for(const k of OVB){const b=CH.bones[k];if(b)(CH.ovc[k]||(CH.ovc[k]=new THREE.Quaternion())).copy(b.quaternion);}
 if((KS.mode==='normal'||KS.mode==='fallen')&&!KS.riding){KS.yaw+=wrapA(KS.yawT-KS.yaw)*Math.min(1,dt*(KS.walking?6:3));KS.tx*=Math.exp(-dt*6);KS.tz*=Math.exp(-dt*6);const dz=T<(KS.dizzyUntil||0)?Math.sin(T*2.4)*.05:0;
  {let wy=null;try{wy=jobWater(dt);}catch(e){}K.anchor.position.set(KS.pos.x,wy!=null?wy:gY(KS.pos.x,KS.pos.z),KS.pos.z);if(KS.swimming&&KS.swPitch){const q9=KS._swx||(KS._swx=new THREE.Vector3());q9.set(Math.cos(KS.yaw),0,-Math.sin(KS.yaw));K.swing.quaternion.setFromAxisAngle(q9,KS.swPitch);}else K.swing.rotation.set(KS.tx,0,KS.tz+dz);K.root.position.y=0;}}
 if(KS.riding)K.root.position.y=0;
 else if(KS.base==='sit'&&KS.seatH&&KS.mode==='normal')K.root.position.y=KS.seatH-BENCH.h;
 else if(KS.bedY&&KS.mode==='normal')K.root.position.y=KS.bedY;   // in a bed he lies on it, not in it (30-hand)
 K.root.rotation.y=KS.yaw;
 overlays(dt);
 S.char=Math.max(0,S.char-dt*.018);
 updArmor(dt);updEmitters(dt,emotion());
}

