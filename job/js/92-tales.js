/* ================= company 92: the village's stories, each told once =================
   There were five kinds of stories, and most of them had only one way to go: a third of all news was the same shoe by the same water, the same tracks round the
   same stores. Now there are eighty-one, each a small story of its own in three or four parts, and the village remembers which ones it has told: one that has not been told
   yet always comes before one that has, and nothing comes back for weeks. Whoever is in them is really there, and what comes of them stays: friends, enemies, coins, a hen.
   And the grey dog of the oldest one is a dog: big, shaggy, called Ash, and Job's (further down). ================= */
const TL={next:null,mend:0};
const TL_CLASSIC=['stranger:soldier','stranger:brother','stranger:healer','stranger:thief','feud:old','beast:stray','beast:goblin','secret:old','lost:old'];
/* which ones have been told, and when. A village that is older than this list has heard the first nine already */
const tlS=()=>{const s=STORY();if(!s.used||typeof s.used!=='object'){s.used={};if(s.seq>0)for(const k of TL_CLASSIC)s.used[k]=NOW();}return s;};
/* ---------- who can be in a story ----------
   a, b, c: grown-ups who have lived here for a while and are well. e: an old one. k: a child of five or more. Nobody is in two stories at once */
function tlPools(){const s=tlS(),busy=new Set([heirName()]),seen=new Set(),now=NOW();for(const t of s.threads)if(!t.end&&t.d)for(const r of 'abcekv')if(typeof t.d[r]==='string')busy.add(t.d[r]);
 const ok=o=>{const q=o.spec;if(!o.alive||!q.name||q.name.length>26||busy.has(q.name)||seen.has(q.name)||q.visitor||q.incarnate||q.storyTag||q.due||o.hostile||o.__sea||o.move==='swim'||o.move==='none'||o.dying>0||(q.sickUntil||0)>now||(q.woundedUntil||0)>now||lwIn(o))return false;seen.add(q.name);return true;},
  fit=o=>{const d=o.spec.dis;return !(d&&(d.chair||d.blind||d.deaf||d.cane));};
 const all=people(),old=new Set(rtnOld()),G=all.filter(o=>/^(adult|elder)$/.test(o.spec.age_stage||'')&&old.has(o)&&ok(o)),F=G.filter(fit),K=all.filter(o=>o.spec.age_stage==='child'&&!isBaby(o)&&ageOf(o)>=5&&!(o.spec.nw&&now-o.spec.nw<864e5)&&ok(o)&&fit(o));
 return {n:all.length,G,A:F.filter(o=>!isElder(o)),K,E:F.filter(isElder),E2:G.filter(isElder),S:F.filter(o=>!o.spec.partner&&!o.spec.lover&&!kinRx.test(o.spec.relationship||'')&&o.spec.role!=='pastor'&&wdCan(o)),W:F.filter(o=>!isElder(o)&&TL_JOB.test(o.spec.role||'')&&ROLE_NAME[o.spec.role])};}
const TL_JOB=/^(woodcutter|gardener|fisher|cook|baker|smith|teacher|merchant|musician|builder|guard|doctor|librarian|courier|tailor|shopkeeper|engineer|author|actor|firefighter|innkeeper|waiter|farmer|shepherd|carpenter|potter|bartender|banker|clerk)$/;
/* two grown-ups who are free, of about the same age and not of one family: nothing else is ever a love story */
function tlPair(P){const S=P.S;for(let i=0;i<160&&S.length>1;i++){const a=pick(S),b=pick(S);if(a!==b&&a.spec.gender!==b.spec.gender&&Math.abs(ageOf(a)-ageOf(b))<14&&!wdKin(a,b))return [a,b];}return null;}
/* two who get on worst, of those who could be asked: no family, no couple */
function tlFoes(P){const A=P.A;let best=null,bv=1e9;for(let i=0;i<400&&A.length>1;i++){const a=pick(A),b=pick(A);if(a===b||a.spec.partner===b.spec.name||wdKin(a,b)||kinRx.test(a.spec.relationship||'')&&kinRx.test(b.spec.relationship||''))continue;const v=bondOf(a,b)+Math.random()*25;if(v<bv){bv=v;best=[a,b];}}return best;}
function tlCast(V,P){const R={},got=new Set(),any=V.any||'',take=(r,L)=>{const F=L.filter(o=>!got.has(o));if(!F.length)return false;const o=pick(F);got.add(o);R[r]=o;return true;},two=p=>{if(!p)return false;R.a=p[0];R.b=p[1];got.add(p[0]);got.add(p[1]);return true;};
 if(V.pair&&!two(tlPair(P)))return null;if(V.feud&&!two(tlFoes(P)))return null;
 if(V.jobs){const a=P.W.length?pick(P.W):null,b=a?P.W.filter(o=>o.spec.role!==a.spec.role):[];if(!b.length||!two([a,pick(b)]))return null;}
 if(V.lost){const L=V.lost==='z'&&P.K.length?P.K:P.A,c=camera.position,H=L.filter(o=>o.g.position.distanceToSquared(c)>900);if(!take('a',H.length?H:L))return null;}     // (whoever goes missing is not somebody you are just looking at)
 for(const r of V.who||''){if(R[r])continue;const h=any.includes(r);if(!take(r,r==='e'?(h?P.E2:P.E):r==='k'?P.K:h?P.G:P.A))return null;}
 return R;}
/* ---------- the words ----------
   {a} the name, {a's}, {a.he} {a.him} {a.his} {a.self} (He, Him, His at the start of a sentence), {a.job} "a baker"; {J} whoever the hero is; {n} coins */
function tlFill(t,d,job){return String(t).replace(/\{([a-zA-Z])(?:\.([a-zA-Z]+)|('s))?\}/g,(all,r,w,s)=>{if(r==='J'){const n=job||heirName();return s?n+"'s":n;}const x=d[r];if(x==null)return '';if(s)return x+"'s";if(!w)return String(x);
  if(w==='job')return d['j'+r]||'somebody';const f=d['g'+r]==='f',lo=w.toLowerCase(),y={he:f?'she':'he',him:f?'her':'him',his:f?'her':'his',self:f?'herself':'himself'}[lo]||'';return w===lo?y:y.charAt(0).toUpperCase()+y.slice(1);});}
const tlFem=o=>/^f/i.test(o.spec.gender||'')?'f':'m';
function tlPut(d,R){for(const r in R){const o=R[r];d[r]=o.spec.name;d['i'+r]=o.id;d['g'+r]=tlFem(o);if(ROLE_NAME[o.spec.role])d['j'+r]=aAn(String(ROLE_NAME[o.spec.role][1]).toLowerCase());}}
function tlWho(th,r){const d=th.d,id=d['i'+r],n=d[r];if(!n)return null;return OBJ.list.find(o=>o.id===id&&o.alive&&o.person)||people().find(o=>o.spec.name===n)||null;}
const tlIn=()=>{try{return !!(WORLDOK.ready&&!WORLDOK.loading&&!(WORLDOK.pending||[]).length&&!MX.fail);}catch(e){return false;}};
/* small things that come of it */
const tlB=(th,x,y,v)=>{const a=tlWho(th,x),b=tlWho(th,y);if(a&&b&&a!==b)try{bondAdd(a,b,v);}catch(e){}};
const tlF=v=>{try{const C=campState();C.food=Math.max(0,(C.food||0)+v);}catch(e){}};
function tlKeep(name,icon,kind,feel,from,v){if(OWN().items.some(i=>!i.lost&&i.name===name))return null;try{return ownAdd(name,icon,kind,feel,from,v);}catch(e){return null;}}
function tlNear(th,r,n,v){const o=tlWho(th,r);if(!o)return;const p=o.g.position,L=people().filter(q=>q!==o&&q.spec.age_stage==='adult'&&!q.spec.visitor).sort((x,y)=>(x.g.position.x-p.x)**2+(x.g.position.z-p.z)**2-(y.g.position.x-p.x)**2-(y.g.position.z-p.z)**2).slice(0,n);for(const q of L)try{bondAdd(o,q,v);}catch(e){}}
/* ---------- what the stories use ---------- */
/* the two of them are together from now on, really: in the village book, at home, at the next wedding. Only where nothing speaks against it */
function tlTwo(th,v){const a=tlWho(th,'a'),b=tlWho(th,'b');if(!a||!b||a===b)return;try{bondAdd(a,b,v);const s=a.spec,t=b.spec;if(s.partner||t.partner||s.lover||t.lover||!wdCan(a)||!wdCan(b)||wdKin(a,b))return;s.partner=t.name;t.partner=s.name;s.together=t.together=NOW();svKeep();saveSoon();}catch(e){softErr('tale two',e);}}
/* what the animals of the stories are called; there is never a second one of that name */
const TL_PET={chicken:'Boot',rabbit:'Radish',cat:'Landlord',donkey:'Please',dog:'Button',goat:''};
const tlPets=()=>OBJ.list.filter(o=>o.alive&&!o.person&&o.spec&&o.spec.pet);
function tlRoom(model,n){const L=tlPets(),nm=TL_PET[model];return L.length<9&&L.filter(o=>o.spec.model===model).length<n&&!(nm&&OBJ.list.some(o=>o.alive&&o.spec&&o.spec.name===nm));}
const tlDogs=()=>OBJ.list.filter(o=>o.alive&&o.spec&&/^(dog|hound)$/.test(o.spec.model||'')).length;
const tlAsh=()=>OBJ.list.find(o=>o.alive&&o.spec&&o.spec.model==='hound'&&o.spec.own===OWNS.JOB)||null;
const tlGraves=()=>{const J=heirName();return graves().filter(g=>g&&g.name&&g.name!==J&&g.name.length<=26&&NOW()-(g.t||0)>864e5);};
function tlFlower(th){const g=graves().find(g=>g.name===th.d.v);if(g)try{fnAddFlower(g);}catch(e){}}
/* a free place to stand near p, for an animal or somebody who has just come */
function tlSpot(p,r0,r1){for(let i=0;i<24;i++){const a=Math.random()*TAU,r=Rn(r0,r1+i*.2),x=p.x+Math.sin(a)*r,z=p.z+Math.cos(a)*r;if(Math.hypot(x,z)<WR-4&&!plcWet(x,z,1)&&!plcSolid(x,z,.7)&&!bldAt(x,z,.4))return [x,z];}return [p.x+r0,p.z];}
/* an animal that comes with a story is a real one: it walks after its person, and it stays */
function tlBeast(th,r,model,name){const o=tlWho(th,r),d=th.d;if(d.pet)return;if(!o){d.pw=[r,model,name];return;}d.pw=null;d.pet=1;d.pm=model;const [x,z]=tlSpot(o.g.position,1.8,4),L=LIB[model]||{},spec={category:L.cat||'creature',model,name,temperament:'friendly',own:o.spec.name,ownT:NOW(),use:'pet',pet:1};if(L.ride)spec.rideable=true;
 spawnObject(spec,new THREE.Vector3(x,0,z),{silent:true,landed:true,by:'village'}).then(q=>{if(!q)return;d.pid=q.id;if(d.pn){q.spec.name=d.pn;d.pn='';}svKeep();saveSoon();}).catch(()=>{});}
function tlPet(th){const id=th.d.pid;return id?OBJ.list.find(o=>o.id===id&&o.alive)||null:null;}
function tlName(th,name){const o=tlPet(th);if(o){o.spec.name=name;pplDirty();saveWorldSoon();}else if(th.d.pw)th.d.pw[2]=name;else if(th.d.pet&&!th.d.pid)th.d.pn=name;}

/* ---------- who comes to stay ---------- */
const TL_NAMES={f:['Odile','Tamsin','Hesper','Linnet','Marit','Bryony','Elspeth','Thora','Sela','Ysolde','Maren','Idra'],m:['Anselm','Corin','Osric','Barnaby','Piers','Lorcan','Ambrose','Casimir','Fergus','Tobit','Gareth','Rowan','Cael','Teodor']};
const tlNew=g=>freeName(g==='female'?TL_NAMES.f:TL_NAMES.m)||freeName(g==='female'?NAMES39.f:NAMES39.m)||pick(g==='female'?TL_NAMES.f:TL_NAMES.m);
const tlActor=th=>th.d.tag?OBJ.list.find(o=>o.alive&&o.spec&&o.spec.storyTag===th.d.tag)||null:null;
/* somebody out of a story who stays is from then on a villager like any other: gets a home, finds work, makes friends, grows older */
function tlSettle(o,keep){const s=o.spec;void(s.storyTag=undefined);if(!keep||!s.relationship||s.relationship==='stranger')s.relationship='villager';if(!s.role||s.role==='wanderer')s.role='villager';o.__lost=null;pplDirty();svKeep();saveSoon();saveWorldSoon();}
function tlStay(th,keep,then){const o=tlActor(th),d=th.d;if(o){tlSettle(o,keep);if(then)then(th);return;}
 const A=(th.actors||[])[0];if(!A||A.spawned)return;A.spawned=1;const s=Object.assign({},A.spec,{name:d.r||d.real||A.spec.name,relationship:'villager',role:d.id==='healer'?'healer':'villager'});delete s.storyTag;   // (all of it was told while you were away: here they are)
 spawnObject(s,new THREE.Vector3(A.at[0],0,A.at[1]),{silent:true,landed:true,by:'world'}).then(q=>{if(q){A.id=q.id;d.ir=q.id;if(then)then(th);}}).catch(()=>{});}

/* ---------- the stories themselves ----------
   One line a part: a picture, a heading, what is told, and (where there is any) what people say about it meanwhile (r) and what comes of it (f). Three or four parts, hours apart. */
const TALES={
 bottle:{w:.8,need:()=>{try{return !!BCH.ok;}catch(e){return false;}},L:[
  {v:'hello',who:'ab',b:[
   ['🍾','A bottle on the beach',"{a} found a bottle on the beach with a note in it. The note says: Is anybody there?",{r:["What do you write back to a bottle?","Is anybody there? Well, that depends who's asking."]}],
   ['✍️','The answer',"The village has been working on an answer to the bottle. It is eleven pages long so far, and page seven is only about soup.",{r:["I wrote page four. I'm quite proud of page four.","Should we tell them about the goats?"]}],
   ['🌊','Sent off',"{a} and {b} put the answer into the biggest jar they could find and threw it off the jetty. It sank. They went in after it.",{f:th=>tlB(th,'a','b',15)}],
   ['📜','Somebody wrote back',"Another bottle came in on the tide. The note says: Wrong address. But thank you for the recipe."]]},
  {v:'map',who:'bk',b:[
   ['🗺️','A map in a bottle',"The tide brought in a bottle with a map in it. There is a cross on the map, right beside the old oak. Spades have become hard to find.",{r:["I'm not digging for treasure. I'm airing the soil.","If anyone asks, I was never at the oak."]}],
   ['⛏️','Nineteen holes',"They dug nineteen holes by the old oak and filled in eighteen of them again. {b} was standing in the other one at the time."],
   ['🪙','The treasure',"Under the cross lay a tin with three marbles in it, a milk tooth, and a letter that begins: Dear pirate.",{r:["Dear pirate. That's how it starts. I had to sit down."]}],
   ['🧒','The pirate',"{k} has owned up. {k.He} buried the tin, drew the map, threw the bottle off the jetty and waited. {k.He} says it was the best week of {k.his} life, and wants the marbles back.",{f:th=>tlB(th,'b','k',15)}]]},
  {v:'love',pair:1,who:'c',b:[
   ['💌','A love letter from the sea',"A bottle washed up with a love letter in it. No name on it. It's very good. They have read it out at the fire twice, and {c} cried both times.",{r:["Who writes like that? Nobody I know writes like that.","My heart is a boat without oars. And it goes on like that."]}],
   ['🔍','That handwriting',"{a} says {a.he} knows that handwriting from somewhere. {a.He} won't say from where, but {a.he} went red up to the ears."],
   ['🚶','A walk by the water',"{a} and {b} were seen walking along the water, an arm's length apart. Towards the end it was a short arm.",{f:th=>tlB(th,'a','b',25)}],
   ['💞','Return to sender',"{b} wrote it. {b.He} has thrown one into the sea every week, because that was easier than saying it. {a} has asked to hear the others.",{f:th=>tlTwo(th,30)}]]},
  {v:'boot',who:'a',b:[
   ['🥾','The boot',"{a} threw {a.his} old boot off the jetty, because it leaks. The tide has brought it back."],
   ['🌊','The boot again',"{a} threw the boot further out. It's back. This time it was standing upright on the sand, as if it had walked.",{r:["That boot knows the way.","I'd keep it, if it wants you that badly."]}],
   ['🪴','Peace with the boot',"{a} has given up. The boot is a flowerpot now. It leaks, which turns out to be just what a flowerpot should do."]]}]},
 night:{w:1,L:[
  {v:'knock',who:'ab',b:[
   ['🚪','Three knocks',"Somebody goes round at night and knocks on doors. Three knocks, and nobody is there. {a} has stopped sleeping and started counting.",{r:["Three knocks. And then nothing. That's the worst part.","I've put a chair against the door. And a second chair against that one."]}],
   ['🕯️','The watch',"{a} sat up behind {a.his} door with a ladle. At the third knock {a.he} tore it open and screamed so loudly that four other doors opened."],
   ['😴','The knocker',"It's {b}. {b.He} walks in {b.his} sleep, and is very polite about it. {b.He} asked everybody why they look so tired."],
   ['🔔','A small bell',"{b} wears a little bell to bed now. Nobody minds the bell. {a} says it's quite soothing, once you know who it is.",{f:th=>tlB(th,'a','b',20)}]]},
  {v:'flute',who:'ab',b:[
   ['🎶','Music from the trees',"There was music in the trees last night: a flute, very far off. Everybody heard it. Nobody went to look.",{r:["I know that tune. I don't know where from.","It stopped when I sneezed. I've felt bad ever since."]}],
   ['🌲','After the music',"{a} and {b} went after the music with a lantern. It was always behind the next tree. They came back humming."],
   ['🪈','Your turn',"Under the old oak lay a flute, wiped clean, with a note beside it. The note says: Your turn."],
   ['🎵','Somebody sighs',"{a} plays the flute now, in the evenings. {a.He} plays it badly. Now and then somebody can be heard sighing, far out in the trees.",{f:th=>tlB(th,'a','b',12)}]]},
  {v:'lights',n:()=>TALES.bottle.need(),who:'ab',b:[
   ['🏮','Lights on the shore',"There were lights moving along the beach last night. A whole row of them, low over the sand, and not a sound.",{r:["Ghosts don't need lanterns. Think about it.","I counted seven lights. Then I stopped counting and ran."]}],
   ['👻','A theory',"{a} has worked it out: the dead are walking home. {a.He} has told everybody. Three people have packed."],
   ['🦀','Crabs',"It was {b} and five others with buckets. They have been catching crabs at night and told nobody, because then everybody would come.",{f:()=>tlF(6)}],
   ['🪣','Everybody came',"Everybody came. Forty people stood on the beach with lanterns, and there wasn't one crab. {b} isn't speaking to {a}.",{f:th=>tlB(th,'a','b',-14)}]]},
  {v:'owl',n:()=>!!bldOne('school'),who:'a',b:[
   ['🔔','The school bell',"The school bell rang in the middle of the night. Once. The school was locked, and empty.",{r:["It rang once. Once is worse than twice.","Somebody should go in. I vote for somebody else."]}],
   ['🔦','Somebody has to go in',"{a} went into the dark school with a lantern and a chair leg. {a.He} came straight out again, said that everything was fine, and walked home very fast."],
   ['🦉','The ringer',"It's an owl. It has moved in above the blackboard, and it pulls the rope when it wants quiet."],
   ['📚','Professor',"The owl may stay. It's the only one in class who listens to the end. The children call it Professor."]]}]},
 vanish:{w:.9,L:[
  {v:'spoons',who:'abc',b:[
   ['🥄','The spoons',"Spoons are going missing. It began with two. By now {a} is stirring {a.his} soup with a stick.",{r:["Check your pockets. Everyone, check your pockets.","I've hidden mine. No, I won't say where."]}],
   ['👉','A suspect',"{a} says it's {b}. {b.He} was seen near a spoon. {b} has never been so insulted, and has told everyone so.",{f:th=>tlB(th,'a','b',-18),r:["Near a spoon isn't a crime. Is it?"]}],
   ['🪹','The nest',"{c} climbed the old oak after a lost kite and found a magpie's nest with thirty-one spoons in it. And one fork, a little to the side."],
   ['🥧','A pie',"{a} has said sorry to {b} with a pie. They ate it with the spoons. A magpie watched the whole thing from a roof.",{f:th=>tlB(th,'a','b',34)}]]},
  {v:'socks',who:'abk',b:[
   ['🧦','Single socks',"Everybody is missing exactly one sock. Not a pair. One. {a} says that isn't theft, that's a message.",{r:["One sock. Who takes ONE sock?","I've got eleven left ones. What does it mean?"]}],
   ['🕵️','The investigation',"{a} and {b} have laid the remaining socks out in a row to look for a pattern. The pattern is that {b} has very large feet.",{f:th=>tlB(th,'a','b',8)}],
   ['🧵','Found',"{k} had them all. {k.He} has made a puppet of everybody in the village, with buttons for eyes. The one of {a} has a very big mouth."],
   ['🎭','The play',"{k} put on a play with all of them. The puppet of {J} had the main part and slept through most of it. Nobody has asked for a sock back.",{f:th=>{tlB(th,'k','a',12);tlB(th,'k','b',12);}}]]},
  {v:'shoes',n:()=>!!tlAsh(),who:'ab',b:[
   ['👢','Left shoes',"Somebody takes shoes from outside the doors. Only left ones. {a} came to the fire in one shoe and one loaf of bread, and won't discuss it.",{r:["Only left ones. Think about what that means. I can't.","Are you missing a shoe too?"]}],
   ['👣','Flour',"{b} put flour outside {b.his} door to catch the thief's footprints. The thief has eaten the flour."],
   ['🐕','The thief',"It was Ash. Eleven left shoes lay under {J's} blanket, in order of smell. He carried the best one back to {a} himself.",{f:th=>tlB(th,'a','b',8)}]]},
  {v:'day',who:'ab',b:[
   ['📅','The missing day',"{a} says the village has skipped a day. {a.He} has it in writing: yesterday isn't in {a.his} diary.",{r:["If yesterday is missing, do I still have to say sorry for it?","What day is it? And who says so?"]}],
   ['🧮','They counted',"{b} has counted the days to prove {a} wrong, and ended up somewhere else altogether. There are three opinions now, and one of them is Wednesday."],
   ['☀️','Found again',"It's settled. {a} had slept right through it. {a.He} says {a.he} would like that day back all the same.",{f:th=>tlB(th,'a','b',8)}]]}]},
 dig:{w:.8,L:[
  {v:'stone',who:'ab',b:[
   ['🪨','A stone with writing on it',"{a} was digging a bean bed and hit a stone with letters cut into it. The stone says: Do not dig here.",{r:["It says do not dig. That's very clear, for a stone.","Somebody went to a lot of trouble to write that."]}],
   ['⛏️','They dug',"They dug there. {b} said it was for science. Underneath was a second stone. It says: What did I just say."],
   ['🌱','The bean bed',"They have filled it all in again, very neatly, and put the first stone back straight. The beans there are doing suspiciously well.",{f:th=>{tlB(th,'a','b',10);tlF(4);}}]]},
  {v:'box',who:'ab',b:[
   ['🧰','The iron box',"{a} dug up an iron box. It has no key. It hasn't got a keyhole either.",{r:["What if it's full? What if it's empty? I can't sleep.","I knocked on it. I'm not saying anything knocked back."]}],
   ['🔨',"It won't open","The iron box has been hit with a hammer, sung to, and dropped off a roof. {b} asked it nicely. Nothing."],
   ['🌙','It opened',"The iron box opened by itself, as soon as nobody was looking. Inside is a smaller box. This one has a keyhole.",{r:["It waited until I went to get a biscuit."]}],
   ['🔑','You took your time',"{a} found the key in the mud {a.he} had thrown away. In the small box was a note. It says: You took your time.",{f:th=>tlB(th,'a','b',10)}]]},
  {v:'bone',who:'ab',b:[
   ['🦴','The bone',"{a} has dug up a bone as long as a man. Nobody is saying the word dragon. Everybody is thinking it.",{r:["I'm not saying dragon. Are you saying dragon?","It's a cow. It's a very, very tall cow."]}],
   ['🐉','Somebody said it',"{b} said dragon. There's a club now, and a song, and people look up when a cloud goes over."],
   ['🪑','What it was',"{a} has washed the bone. It's a table leg. The club has voted to keep the song.",{f:th=>tlB(th,'a','b',8)}]]},
  {v:'coin',who:'ab',b:[
   ['🪙','Gold',"{a} found an old gold coin in the meadow. {a.He} told one person. That person was {b}.",{r:["Why is everybody carrying a spade?","I'm only out for a walk. With a sieve."]}],
   ['🕳️','A fine day for digging',"Forty people were out in the meadow with spades. {J} stood there until every one of the holes was filled in again."],
   ['🤦','Whose coin',"{a} has had another look at the coin. It's {a.his} own. It fell out of {a.his} pocket on the way there. {b} has asked {a.him} to stop finding things.",{f:th=>tlB(th,'a','b',-6)}]]}]},
 contest:{w:.9,L:[
  {v:'pies',any:'abc',who:'abc',b:[
   ['🥧','Two pies',"{a} says {a.his} pie is the best in the valley. {b} has heard about that, and has bought flour.",{r:["I'm not taking sides. I'm taking seconds.","Never stand between those two and an oven."]}],
   ['🍽️','The tasting',"{c} is the judge. {c.He} has tried both pies nine times now, and says {c.he} has to be sure."],
   ['🏆','The verdict',"The winner is the crust of {a's} pie with the filling of {b's}. Both of them are furious.",{f:th=>tlB(th,'a','b',-10)}],
   ['🤝','One pie',"{a} and {b} are baking together now. It's the best pie anyone here has ever had, and they argue from start to finish.",{f:th=>{tlB(th,'a','b',38);tlF(5);}}]]},
  {v:'pumpkin',n:()=>!!bldOne('farm')||!!bldOne('field'),who:'ab',b:[
   ['🎃','Under the sheet',"{a} is growing something under a sheet behind {a.his} house. {a.He} says it's nothing. The nothing is bigger than {a.he} is.",{r:["It moved. I'm telling you, the sheet moved.","Nothing doesn't need that much water."]}],
   ['📖','The Admiral',"It's a pumpkin, and it's called the Admiral. {a} reads to it. {b} says plants don't listen. The Admiral has grown again."],
   ['⚖️','Weighing day',"Eight people tried to lift the Admiral onto the scales. One of them is still lying down."],
   ['🍲','Soup',"There was pumpkin soup for the whole village. {a} didn't have any. {a.He} keeps the seeds in a little box with a ribbon round it.",{f:()=>tlF(10)}]]},
  {v:'arm',any:'e',who:'ae',b:[
   ['💪','Arm wrestling',"{a} has beaten everybody at arm wrestling, twice, and mentions it.",{r:["I let {a.him} win. Ask anyone.","My arm is fine. It's supposed to hang like that."]}],
   ['🍵','One more',"There is one person {a} hasn't beaten. {e} put down {e.his} tea and said: Go on, then."],
   ['👀',"It's all in the stare","It took {e} four seconds. {e.He} says it's all in the stare. {a} has asked for lessons.",{f:th=>tlB(th,'a','e',22)}]]},
  {v:'silence',who:'ab',b:[
   ['🤐','A bet',"{a} and {b} have a bet on which of them can keep quiet longer. It's very peaceful round the two of them.",{r:["Ask {a} something. Go on. It's funny.","They've been like that for hours. I could get used to it."]}],
   ['🦆','Still quiet',"Not a word from either of them. {a} ordered bread by pointing, and came home with a duck."],
   ['🗯️','A draw',"{b} fell over the duck. What {b.he} said can't be repeated. {a} laughed out loud, so it's a draw.",{f:th=>tlB(th,'a','b',18)}]]}]},
 secretart:{w:.8,L:[
  {v:'doors',who:'abc',b:[
   ['🖼️','Little drawings',"Somebody leaves little drawings on people's doorsteps at night. The one of {a} shows {a.him} asleep with {a.his} mouth open. It's extremely good.",{r:["Mine makes me look kind. I'm keeping it.","My nose isn't that big. Is my nose that big?"]}],
   ['🎨','Everyone wants one',"People have started to sit at their windows looking interesting. {b} held the same pose until {b.his} leg went to sleep."],
   ['👤','The last one',"One more drawing was lying by the fire. It shows the artist from behind, and underneath it says: Guess."],
   ['🖌️','A blue thumb',"It's {c}. A blue thumb gave {c.him} away. {c.He} would like it known that {b} moved.",{f:th=>{tlB(th,'c','a',14);tlB(th,'c','b',14);}}]]},
  {v:'rhymes',any:'e',who:'abe',b:[
   ['📝','A rhyme in the bread',"Somebody hides rhymes in the bread baskets. {a} got this one: Your soup is thin, your heart is not. {a.He} is still working out if that's rude.",{r:["Mine said my hat was wrong but I was right.","I hope I get a nice one."]}],
   ['✒️','Another one',"{b} got one as well: You snore, my friend, but in the key of G. {b.He} has been humming ever since."],
   ['🎤','The poet',"It's {e}, who never says more than three words at a time. Asked why, {e.he} said: Rhymes are shorter.",{f:th=>{tlB(th,'e','a',14);tlB(th,'e','b',14);}}]]},
  {v:'steps',who:'ek',b:[
   ['💐','Flowers on the step',"There are flowers on {e's} doorstep in the mornings, tied up with string. Nobody has given {e.him} flowers in forty years. {e.He} has bought a hat.",{r:["Who is it? Do we know who it is?","{e} hums now. Have you heard {e.him}?"]}],
   ['👀','On the lookout',"{e} got up before dawn to see who brings the flowers, and fell asleep in the chair by the window. With the hat on."],
   ['🧒','The admirer',"It's {k}. {k.He} says that house looked as if it needed some. The two of them have breakfast together now.",{f:th=>tlB(th,'e','k',34)}]]}]},
 inherit:{w:.7,L:[
  {v:'beets',who:'ab',b:[
   ['📯','A letter from far away',"A rider brought {a} a letter. A great-aunt {a.he} has never heard of has left {a.him} everything.",{r:["I always liked {a}. I've always said so.","Everything? How much is everything?"]}],
   ['🎩','Suddenly popular',"Everybody is being very nice to {a}. {b} has carried {a.his} basket twice, and laughed at something that wasn't a joke."],
   ['🫙','Everything',"Everything has arrived. It's forty jars of pickled beets. {a} gave one to each new friend, and stayed to watch them eat.",{f:()=>tlF(6)}]]},
  {v:'castle',n:()=>tlRoom('goat',2),who:'a',b:[
   ['📯','An heir',"A rider brought {a} a letter: {a.he} has inherited a castle. {a} has stopped carrying things {a.self}.",{r:["Do we have to bow now?","A castle! And {a.he} still owes me an egg."]}],
   ['🏰','The second page',"{a} has read the second page. The castle has no roof and no walls. It does have a goat."],
   ['🐐','The goat',"The goat has arrived. It walked the whole way. It goes wherever {a} goes, and looks at people as if they owed it rent.",{f:th=>tlBeast(th,'a','goat','castle goat')}]]}]},
 follower:{w:.8,L:[
  {v:'hen',n:()=>tlRoom('chicken',2),who:'a',b:[
   ['🐔','The hen',"A hen has made up its mind that {a} is its mother. {a} wasn't asked.",{f:th=>tlBeast(th,'a','chicken','determined hen'),r:["Is that hen with {a}? It looks as if it's with {a}."]}],
   ['🐾','Everywhere',"The hen goes wherever {a} goes, and waits outside the doors. {a} says {a.he} hasn't noticed any hen."],
   ['🥚','A present',"The hen has laid an egg in {a's} boot. {a} found it with {a.his} foot. The hen has a name now. It's Boot.",{f:th=>tlName(th,'Boot')}]]},
  {v:'rabbit',n:()=>tlRoom('rabbit',2),who:'a',b:[
   ['🥕','The carrots',"Something eats {a's} carrots. Only {a's}. {a} has sat up in the beans three times with a net.",{r:["Mine are fine. I'm almost offended."]}],
   ['🕸️','Caught',"{a} has caught it. It's a rabbit, it weighs next to nothing, and it went on eating in the net."],
   ['🐇','House rules',"The rabbit lives with {a} now. It has its own row of carrots, and eats the one next to it. Its name is Radish.",{f:th=>tlBeast(th,'a','rabbit','Radish')}]]},
  {v:'cat',n:()=>tlRoom('cat',3),who:'e',b:[
   ['🐈','A visitor',"A cat walked into {e's} house, looked at everything, and sat down in the good chair.",{f:th=>tlBeast(th,'e','cat','gray cat')}],
   ['🪑','The good chair',"{e} has got {e.self} a second chair. The cat prefers that one."],
   ['🕯️','Landlord',"{e} sits on the floor and says {e.he} likes it there. {e.He} hasn't been alone one evening since. The cat's name is Landlord.",{f:th=>tlName(th,'Landlord')}]]},
  {v:'donkey',n:()=>tlRoom('donkey',1),who:'ab',b:[
   ['🐴',"It won't move","A donkey is standing in the middle of the path out by the trees, and it won't move. People have begun to walk round it and say good morning."],
   ['🪢','Pushing and pulling',"{a} pushed. {b} pulled. The donkey is where it was. {a} and {b} are lying in the grass.",{f:th=>tlB(th,'a','b',8)}],
   ['🤲','It only wanted to be asked',"{a} sat down beside the donkey and told it about {a.his} day. It got up and went home with {a.him}. Its name is Please.",{f:th=>tlBeast(th,'a','donkey','Please')}]]},
  {v:'crow',who:'ab',b:[
   ['🐦','The crow',"A crow brings {a} things. A button. A nail. Half a biscuit. {a} says thank you every time.",{r:["I feed it every day. It brings me nothing. Nothing!"]}],
   ['💍','The ring',"The crow has brought a ring. It's {b's}. {b.He} lost it weeks ago, and has blamed the whole street for it."],
   ['🍪','Door to door',"{b} went from door to door and said sorry to everybody. The crow got a whole biscuit. It went off and brought {a} another nail.",{f:th=>tlB(th,'a','b',20)}]]}]},
 knee:{w:.8,L:[
  {v:'pond',any:'e',who:'eab',b:[
   ['🦵','The knee',"{e's} knee is aching. That means somebody will fall into the pond today. It has never been wrong.",{r:["I'm staying away from the pond today. The knee said so.","My elbow does birthdays. Nobody's interested."]}],
   ['💦','Splash',"It was {a}. {a.He} had only gone to the pond to see who it would be."],
   ['🔮','Ask the knee',"People queue at {e's} door to ask the knee things. Will the bread rise? Does {b} like me? The knee is worn out.",{r:["The knee said maybe. What does maybe mean, from a knee?"]}],
   ['🪑','On holiday',"The knee has been wrong for the first time. {e} says it was on holiday. {e.He} has been sitting by the pond with {a}, feet in the water.",{f:th=>tlB(th,'e','a',18)}]]},
  {v:'tooth',who:'ka',b:[
   ['🦷','The loose tooth',"{k} has a loose tooth. The whole village has advice. {a} is holding a door handle and a piece of string.",{r:["Don't let {a} near it.","In my day we used a goat."]}],
   ['🌳','Up the oak',"{k} has climbed the old oak, and says {k.he} and the tooth will come down when everybody has gone home."],
   ['🪙','Out',"It came out by itself, in a slice of bread. {k} got a coin for it, and has asked what the other ones would bring in.",{f:th=>tlB(th,'k','a',10)}]]}]},
 graves:{w:.7,need:()=>tlGraves().length>0,L:[
  {v:'morning',who:'ab',i:th=>{const g=pick(tlGraves());th.d.v=g.name;th.d.gv=/^f/i.test((g.spec&&g.spec.gender)||'')?'f':'m';},b:[
   ['🌼','Fresh flowers',"Somebody has begun to put fresh flowers on {v's} grave. Nobody has seen who it is.",{f:th=>tlFlower(th),r:["It isn't the family. I asked."]}],
   ['🕯️','Among the graves',"{a} waited among the graves until it got dark. It's {b}. {b.He} didn't look round, and {a} didn't call out.",{f:th=>tlFlower(th)}],
   ['🤍','Good morning',"{b} hardly knew {v}. They said good morning to each other every day, that was all. {b.He} misses it.",{f:th=>{tlB(th,'a','b',16);tlFlower(th);}}]]},
  {v:'supper',any:'e',who:'abe',b:[
   ['🏮','A light among the graves',"A small light was seen among the graves after dark. It moved about, and then it sat down.",{r:["It sat down. Lights don't sit down."]}],
   ['🍲','Somebody eating',"{a} went to see, with {b} holding on to {a.his} sleeve. It was {e}, having supper."],
   ['🪦','A long table',"{e} eats there once a week, with the ones who can't come to the table any more. Last time nine people came along.",{f:th=>{tlB(th,'e','a',16);tlB(th,'e','b',16);}}]]}]},
 swap:{w:.8,L:[
  {v:'trades',jobs:1,b:[
   ['🔁','Trading places',"{a} is {a.job}. {b} is {b.job}. Each of them says the other one has it easy. They have swapped for the day.",{r:["This won't end well. Where can I stand to watch?"]}],
   ['😬',"How it's going","{a} was seen sitting on the ground with {a.his} head in {a.his} hands. {b} was last seen running, with smoke behind {b.him}."],
   ['🤝','Swapped back',"{a} and {b} have swapped back. Neither has said a word about it, but they nod to each other now, the way old soldiers do.",{f:th=>tlB(th,'a','b',28)}]]},
  {v:'coat',who:'ab',b:[
   ['🧥','The wrong coat',"{a} took the wrong coat home from the fire. It's {b's}. There was a folded paper in the pocket."],
   ['📄','The paper',"{a} shouldn't have read it, and did. It's a list of things {b} likes about people. {a} is on it. Twice.",{r:["Am I on that list? You can tell me."]}],
   ['🧣','Returned',"{a} has given {b} the coat back. There's a second list in the pocket now.",{f:th=>tlB(th,'a','b',32)}]]}]},
 whispers:{w:.9,L:[
  {v:'sneeze',any:'abc',who:'abc',b:[
   ['🤧','A sneeze',"{a} sneezed by the fire. {b} told {c} that {a} is coming down with something."],
   ['🗣️','It gets about',"By now {a} has a fever, a rash, and until Thursday. {a} has heard about it too, and feels fine.",{r:["Poor {a}. Such a shame.","Have you heard about {a}? No? Sit down first."]}],
   ['🍲','Fourteen pots',"Fourteen pots of soup were standing outside {a's} door. {a} has given up explaining and asked everybody in.",{f:th=>tlNear(th,'a',6,7)}]]},
  {v:'farewell',who:'ab',b:[
   ['🌊','A misunderstanding',"{a} said the sea must be nice this time of year. {b} understood that {a} is leaving for ever.",{r:["Just like that. After everything.","Did {a} say anything to you? {a.He} didn't say anything to me."]}],
   ['🎂','The farewell',"There was a cake, and there were speeches. {b} cried. {a} couldn't find the right moment to say something."],
   ['🎒','Welcome home',"{a} took a bag, walked once round the pond and came back. The welcome was wonderful. {a.He} says {a.he} missed them all.",{f:th=>{tlNear(th,'a',6,8);tlB(th,'a','b',10);}}]]},
  {v:'king',who:'kab',b:[
   ['👑','The king is coming',"{k} said that a king is coming. {k.He} meant the one on {k.his} playing card. Nobody asked.",{r:["What does one wear for a king?","I've washed the goat."]}],
   ['🧹','Everything is swept',"Everything is swept. {a} has practised bowing and got stuck. {b} has written a speech of welcome, in two parts."],
   ['🃏','The king of hearts',"{k} put the card on the best chair, and they held the feast anyway. {b} read out both parts. The king listened to all of it.",{f:th=>{tlB(th,'k','a',14);tlB(th,'k','b',14);tlF(-4);}}]]}]},
 likeness:{w:.6,L:[
  {v:'turnip',any:'ab',who:'ab',b:[
   ['🥕','The turnip',"{a} has pulled up a turnip that looks exactly like {J}. It's got the nose and everything.",{r:["From the side it's uncanny.","I said good morning to it. I'm not proud of that."]}],
   ['👀','Visitors',"People come by to see the turnip. {J} came as well. The two of them looked at each other for a long time."],
   ['🍲','An accident',"Somebody has eaten the turnip. {b} says it was an accident. It was stringy, and stubborn to the end.",{f:th=>tlB(th,'a','b',-6)}]]}]},
 dream:{w:.7,L:[
  {v:'door',who:'abc',b:[
   ['🚪','The blue door',"{a}, {b} and {c} have all dreamed of the same blue door. They compared. It had the same scratch.",{r:["Did you dream of it too? Be honest."]}],
   ['🌙','More of them',"Nine people now. In the dream the blue door is always open a crack, and it smells of cake.",{r:["I nearly went in. Then the goat woke me."]}],
   ['🎨','Paint',"{c} couldn't stand it any longer and painted {c.his} cupboard door blue. Nobody has had the dream since."],
   ['🍰','Cake',"There was cake behind the blue door. {c} says {c.he} never baked one. {a} and {b} aren't saying anything, and {b} has flour on {b.his} nose.",{f:th=>{tlB(th,'a','c',12);tlB(th,'b','c',12);tlB(th,'a','b',12);}}]]},
  {v:'fish',who:'ab',b:[
   ['🐟','What the fish say',"{a} dreamed that the fish in the pond talk about us at night. {a.He} says it was mostly complaints.",{r:["What did they say about me?"]}],
   ['🙇','An apology',"{b} has been down to the pond to say sorry to the fish. In general."],
   ['🎣','Nothing bites',"Nothing bites any more. The fishers say the fish are sulking. Everyone else says it's {a} and {b}, sitting there reading to them.",{f:th=>{tlB(th,'a','b',16);tlF(-2);}}]]}]},
 word:{w:.6,L:[
  {v:'flomp',who:'kab',b:[
   ['🗨️','A new word',"{k} has invented a word: flomp. {k.He} won't say what it means. People are using it anyway.",{r:["Don't be such a flomp.","I'm completely flomped today.","What does flomp mean? Don't ask. Just say it."]}],
   ['📖','A matter of meaning',"{a} and {b} nearly came to blows over what flomp means. Each of them had called the other one.",{f:th=>tlB(th,'a','b',-8),r:["I only said it was a flomp of a day."]}],
   ['🐄','What it means',"{k} has told them. Flomp is the sound a cow makes when it lies down. Nobody believes {k.him}.",{f:th=>tlB(th,'a','b',14)}]]}]},
 club:{w:.8,L:[
  {v:'society',any:'e',who:'abe',b:[
   ['🤫','A secret society',"There is a secret society in the village. It has a handshake. {a} has seen it. It takes four minutes.",{r:["I can't talk about it. I've said too much already.","If you have to ask, you're not in it."]}],
   ['🕯️','Behind the curtain',"The society meets after dark, behind a curtain. {b} listened at the door. There was clicking, and somebody whispered: Don't drop it."],
   ['🧶','The grand master',"It's knitting. {e} is the grand master. {a} and {b} are on the waiting list, and {J} has been given a scarf that is eleven steps long.",{f:th=>{tlB(th,'e','a',12);tlB(th,'e','b',12);tlKeep('a scarf that is eleven steps long','🧣','clothes','treasured','the secret society',4);}}]]},
  {v:'clouds',who:'ab',b:[
   ['☁️','The cloud club',"{a} has founded a club for looking at clouds. It has one member and one rule: no pointing."],
   ['☝️','A breach',"{b} joined the cloud club, and pointed.",{f:th=>tlB(th,'a','b',-8),r:["{b} pointed. At a small one, too."]}],
   ['🧺','Two clubs',"{b} has founded a second cloud club, for people who point. It meets at the same time, on the same blanket.",{f:th=>tlB(th,'a','b',28)}]]}]},
 circle:{w:.6,L:[
  {v:'grass',any:'e',who:'abce',b:[
   ['🛸','A circle in the grass',"Out past the trees somebody has pressed a circle into the tall grass. It's perfectly round. {c} says no human hand can draw like that.",{r:["I saw lights. I see lights most nights, but still."]}],
   ['👽','Six theories',"There are six theories about the circle. Five of them have to do with visitors from above. The sixth is {e's}, and goes: Bored people."],
   ['🪵','A plank and a rope',"{a} and {b} have owned up to the circle. A plank, a rope and one whole night. They're sorry, and very proud.",{f:th=>tlB(th,'a','b',16)}],
   ['🌾','The other one',"Everybody laughed. Then {c} asked who made the second circle. Nobody has said anything yet. It's rounder than the first.",{r:["Two. There are two. Nobody mentioned two."]}]]}]},
 trader:{w:.8,L:[
  {v:'beans',any:'ab',who:'ab',b:[
   ['🫘','Magic beans',"A trader came through at dawn and sold {a} three magic beans. {a} paid with a perfectly good hat."],
   ['🪴','The magic part',"{a} has planted the beans and is sitting next to them. {b} asked what they're supposed to do. {a} said: That's the magic part.",{r:["It was a good hat, too."]}],
   ['🌱',"They're up","The magic beans have come up. They're beans. {a} says they're the best {a.he} ever had, and nobody has said a word about the hat.",{f:()=>tlF(3)}]]},
  {v:'clock',who:'ab',b:[
   ['🕰️','The clock',"{a} has bought a clock from a passing trader. It runs backwards. The trader was gone before {a.he} noticed."],
   ['🌅','Living by it',"{a} goes by the clock all the same. {a.He} said good night at breakfast, and had {a.his} supper before {a.he} was hungry.",{r:["{a} wished me a happy last week."]}],
   ['⏳','Younger',"{b} says {a} looks younger. Now everybody wants to know when that trader is coming back.",{f:th=>tlB(th,'a','b',12)}]]},
  {v:'courage',who:'ab',i:(th,R)=>{th.d.n=Math.max(2,Math.min(6,Math.round(clsCoin(R.a)*.2)));},b:[
   ['🧪','Bottled courage',"A trader has sold {a} a bottle of courage for {n} coins. The label says: Shake well.",{f:th=>{const o=tlWho(th,'a');if(o)o.spec.coin=Math.max(0,clsCoin(o)-th.d.n);}}],
   ['🎶','Shaken well',"{a} drank all of it, went over to {b}, and told {b.him} what {a.he} really thinks of {b.his} singing.",{f:th=>tlB(th,'a','b',-14)}],
   ['💧','What was in it',"It was water with a bit of mint. {b} says {a} could have had that for nothing, and is expected to sing along next time.",{f:th=>tlB(th,'a','b',28)}]]}]},
 kids:{w:.9,need:P=>!P||P.K.length>=4,L:[
  {v:'strike',n:()=>!!bldOne('school'),who:'ka',b:[
   ['🪧','The children are on strike',"The children are on strike, every day from after school until supper. They want longer evenings, shorter lessons and a horse.",{r:["They've asked for a horse. Each, I think."]}],
   ['📜','Talks',"Talks have begun. {k} speaks for the children. {a} speaks for the grown-ups, and came out after an hour looking much older."],
   ['🖋️','An agreement',"There's an agreement. The children go to bed when they're told, and the grown-ups have to say why. {k} had it put in writing.",{f:th=>tlB(th,'k','a',14)}]]},
  {v:'shop',who:'ka',b:[
   ['🪨','A new shop',"{k} has opened a shop. It sells stones. The nice ones cost more."],
   ['🛍️','Good business',"Business is good at {k's} shop. {a} has bought the same stone twice.",{r:["It's a good stone. You can tell by the weight.","I only went in to look."]}],
   ['🔒','Closed',"{k} has shut the shop. The last stone went to {J}. {k.He} says {k.he} has enough money now, and has gone out to look for stones.",{f:th=>{tlB(th,'k','a',8);tlKeep('a very nice stone from a very small shop','🪨','keepsake','treasured',th.d.k,1);}}]]},
  {v:'moon',any:'e',who:'kabe',b:[
   ['🌕','A question',"{k} asked {a} why the moon follows {k.him} home. {a} said {a.he} would look into it.",{r:["It follows me too. It always has.","I went left. It went left."]}],
   ['🚶','Looking into it',"{a} hasn't slept. {a.He} asked {b}, {b} asked everybody, and now half the village walks up and down at night to test it."],
   ['🏠','The answer',"{e} has settled it: the moon wants to see that you get home all right. {k} says that's what {k.he} thought.",{f:th=>{tlB(th,'e','k',16);tlB(th,'a','k',10);}}]]}]},
 /* ---------- and new ways for the five old ones ---------- */
 lost:{old:1,L:[
  {v:'kite',lost:'z',who:'b',b:[
   ['🔦','{a} is missing',"{a} isn't home, and nobody has seen {a.him} for hours. People are out calling.",{r:["Did anybody look by the pond?","{a} knows these woods. {a.He} will be fine. Won't {a.he}?"]}],
   ['🪁','A string',"{b} found a kite string tied to a tree at the edge of the woods. The other end goes in, and keeps going."],
   ['🌲','At the other end',"They followed the string to the very end, and there sat {a}, holding it. {a.He} says the kite was tired, and {a.he} didn't want to leave it alone.",{home:1,f:th=>tlB(th,'a','b',14)}]]},
  {v:'nap',lost:'a',who:'b',b:[
   ['🍽️','A cold supper',"{a} hasn't come home. {a.His} soup has been warmed up four times. People are out looking.",{r:["{a} would never miss soup. That's what worries me."]}],
   ['🧥','A jacket',"{b} found {a's} jacket out past the trees, folded over a branch, as if {a.he} meant to come right back."],
   ['🌿','A short rest',"{a} is back, with twigs in {a.his} hair and the face of somebody who has slept properly for the first time in weeks. {a.He} only meant to sit down for a minute.",{home:1,f:th=>tlB(th,'a','b',10)}]]},
  {v:'world',lost:'z',who:'b',b:[
   ['🎒','The end of the world',"{a} told {b} that {a.he} was off to find the end of the world and would be back for supper. {b} thought it was a joke.",{r:["The end of the world? Which way is that?","Did {a.he} take a coat?"]}],
   ['🥪','Crumbs',"Supper has come and gone. There's a trail of crumbs out past the trees. It's {a's} sandwich, so {a.he} can't have got far."],
   ['🪑',"It's mostly grass","{a} is back. {a.He} found the end of the world. {a.He} says it's mostly grass, and that somebody should put a bench there.",{home:1,f:th=>tlB(th,'a','b',12)}]]}]},
 secret:{old:1,L:[
  {v:'letters',pair:1,who:'c',b:[
   ['💌','Under the door',"{a} gets letters with no name on them. They come under the door, and they smell of wood smoke.",{r:["Who still writes letters? By hand?","{a} reads them standing up. Every time."]}],
   ['🤐','The postman',"{a} has asked {c} to find out who writes them. {c} says {c.he} has no idea. {c} is the one who carries them."],
   ['🖋️','An answer',"{a} wrote an answer and pushed it out under {a.his} own door. It was gone within the hour.",{f:th=>tlB(th,'a','b',15)}],
   ['💞',"It's {b}","It's {b}. They have read all the letters out to each other, from the beginning, and both had to sit down.",{f:th=>tlTwo(th,35)}]]},
  {v:'dance',pair:1,who:'c',b:[
   ['👣','Lessons',"{b} is taking dancing lessons in secret. {c} teaches {b.him}. You can hear {c} counting, and now and then a scream."],
   ['🥾','Boots',"{b} has trodden on {c} so often that {c} teaches in boots now.",{f:th=>tlB(th,'b','c',10),r:["Who's it all for? That's what I'd like to know."]}],
   ['🌙','May I',"{b} asked {a} for a dance by the fire. {a} said: I thought you'd never ask. Both of them were counting under their breath.",{f:th=>tlTwo(th,45)}]]},
  {v:'soup',pair:1,b:[
   ['🍲','The wrong door',"{a} took soup to the wrong house. {b} ate it all the same, and said it was the best mistake of {b.his} week."],
   ['🚪','Again',"{a} has got the wrong house again. The right one is on the other side of the village.",{f:th=>tlB(th,'a','b',15),r:["Wrong house. Of course. Twice.","I'd like somebody to get the wrong house with a soup like that."]}],
   ['🥄','Two spoons',"{b} asked {a} what {a.he} needs the right house for. {a} couldn't think of a reason.",{f:th=>tlTwo(th,35)}]]}]},
 feud:{old:1,L:[
  {v:'rooster',feud:1,b:[
   ['🐓','The rooster',"{a} says {b's} rooster crows under {a.his} window on purpose. {b} says a rooster doesn't have a purpose.",{f:th=>tlB(th,'a','b',-12)}],
   ['🌅','Crowing back',"{a} has started to crow back. At three in the morning, under {b's} window.",{f:th=>tlB(th,'a','b',-8),r:["Which one was that? The rooster, or {a}?","I had slept. Nearly."]}],
   ['🤝',"Nobody's rooster","It turns out the rooster isn't {b's} at all. It's nobody's. It has moved on, and now both of them oversleep.",{f:th=>tlB(th,'a','b',42)}]]},
  {v:'line',feud:1,who:'c',b:[
   ['〰️','The line',"{a} and {b} have drawn a line on the ground between them. Neither will set foot across it.",{f:th=>tlB(th,'a','b',-12)}],
   ['🎩','The hat',"{a's} hat blew over the line. {b} is looking after it. {b.He} says it's being treated well.",{r:["Give the hat back, for pity's sake."]}],
   ['🧹','Swept away',"{c} swept the line away by mistake. Twice. {a} got {a.his} hat back. It had been brushed.",{f:th=>tlB(th,'a','b',42)}]]},
  {v:'chess',feud:1,who:'k',b:[
   ['♟️','A long game',"{a} and {b} have been playing the same game of chess for nine days. {a} says {b} moved a piece while {a.he} blinked.",{f:th=>tlB(th,'a','b',-12)}],
   ['🏃','Moves by messenger',"{a} and {b} aren't speaking any more. {k} carries the chess moves back and forth. {k} has begun to improve them."],
   ['👑','Checkmate',"{k} has won. Neither of them can say how. {a} and {b} sit side by side now and take lessons from {k.him}.",{f:th=>{tlB(th,'a','b',42);tlB(th,'k','a',10);tlB(th,'k','b',10);}}]]},
  {v:'song',feud:1,who:'e',b:[
   ['🎵','The same song',"{a} and {b} both say they wrote the same song. It has one verse, and neither of them will give it up.",{f:th=>tlB(th,'a','b',-12),r:["It goes: la, la, and then the sad bit."]}],
   ['🔊','Louder',"{a} and {b} sang it at each other across the fire, louder and louder. {e} sang along without looking up."],
   ['👵','An old one',"{e} says {e.his} grandmother used to sing that song. {a} and {b} have agreed to both be wrong. They do the harmonies now.",{f:th=>tlB(th,'a','b',42)}]]},
  {v:'ladder',feud:1,who:'c',b:[
   ['🪜','The thing with the ladder',"{a} and {b} aren't speaking, because of the thing with the ladder. Nobody remembers the thing with the ladder.",{f:th=>tlB(th,'a','b',-10)}],
   ['🤔','What was it',"{c} asked {a} and {b} what the thing with the ladder was. Both had to go home and think.",{r:["It was definitely about a ladder. Or on a ladder."]}],
   ['🪜','Whose ladder',"It was {c's} ladder. {a} and {b} have stopped talking to {c}, and talk to each other about it.",{f:th=>{tlB(th,'a','b',42);tlB(th,'a','c',-8);tlB(th,'b','c',-8);}}]]}]},
 beast:{old:1,L:[
  {v:'bear',who:'ab',b:[
   ['🍯','The honey is gone',"All the honey is gone, and the pots have been licked clean. There are scratches on the door, a good way above {a's} head.",{f:()=>tlF(-3),r:["I'm not saying bear. I'm saying something with a bear's hands.","It put one of the pots back. Who does that?"]}],
   ['🌲','On the path',"{b} met it on the path after dark. {b.He} says it was as big as a cart and said excuse me. People doubt the second part."],
   ['🐻','Two of them',"It's a bear with a cub. The cub had the honey. The mother stood at the edge of the trees and looked embarrassed."],
   ['🫙','A pot for the bears',"They leave a pot of honey out by the trees now, and no door has been scratched since. {a} says the bear nods. {a} says a lot of things."]]},
  {v:'hogs',who:'ab',b:[
   ['👂','Under the floor',"There's something under {a's} floor. It snores.",{r:["{a} snores too. Maybe it's an echo."]}],
   ['🔦','Eleven of them',"{a} and {b} lifted a floorboard and held a lantern down. They put the board back, and have been whispering ever since.",{f:th=>tlB(th,'a','b',8)}],
   ['🦔','Guests',"It's a family of hedgehogs. {a} goes about in socks until they wake up, and would like everybody to sneeze outside."]]},
  {v:'cheese',who:'ab',b:[
   ['🧀','The cheese',"Somebody eats the cheese at night. Not all of it. Only the middle.",{f:()=>tlF(-2),r:["Only the middle. What kind of person does that?","That isn't hunger. That's a signature."]}],
   ['🪤','The trap',"{b} set a trap for the cheese thief, with bells on it. It went off. Whatever it was, it said ow."],
   ['😴','Ow',"It was {a}, fast asleep, with a spoon. Nobody was more surprised than {a}. There's a plate put out for {a.him} now.",{f:th=>tlB(th,'a','b',14)}]]},
  {v:'button',n:()=>tlDogs()<4,who:'a',b:[
   ['🌫️','Something is whining',"Something is whining out past the trees. {a} says it's only the wind. {a} has gone out to the wind with a sausage.",{r:["The wind likes sausage, does it?"]}],
   ['🐕','It was a dog',"It's a dog: small and round, with a flat face and strong opinions. It ate the sausage, and then {a's} glove.",{f:th=>tlBeast(th,'a','dog','small round dog')}],
   ['🏠','Only for now',"The dog has moved in with {a}, only until it finds something better. It has stopped looking. Its name is Button.",{f:th=>tlName(th,'Button')}]]}]},
 stranger:{old:1,L:[
  {v:'postman',who:'ae',out:1,b:[
   ['🧥','A stranger with a bag',"A hooded stranger has made camp out past the trees, with a big leather bag that they never let go of.",{r:["What's in that bag? That's all I want to know."]}],
   ['🗣️','A name',"{a} says the stranger asked for {e} by {e.his} full name, and turned quite pale on hearing that {e.he} lives here."],
   ['📮','The postman',"The stranger is {r}, a postman. The letter for {e} is thirty-one years late. There was a bridge out.",{hood:1}],
   ['✉️','The letter',"{e} read the letter twice, laughed, and put it away. {e.He} won't say what's in it. {r} was asked to stay for supper, and is still here.",{stay:1,f:th=>tlB(th,'r','e',25)}]]},
  {v:'seek',who:'ae',out:1,old:1,b:[
   ['🌿','Behind the bush',"Somebody is sitting behind a bush out past the trees. If you wave, they duck.",{r:["I waved. It waved back, and then it was angry with itself."]}],
   ['🤫','A question',"{a} asked the stranger what they're doing there. The stranger whispered: Hiding. Is anyone still looking?"],
   ['🎭','A long game',"It's {r}, who has been playing hide and seek ever since {r.he} was a child. Nobody ever told {r.him} that the game was over.",{hood:1}],
   ['👉','Found you',"{e} walked out there, very slowly, and tapped {r} on the shoulder. Found you, {e.he} said. {e.He} had stopped looking far too early, and is sorry.",{stay:1,f:th=>tlB(th,'r','e',45)}]]},
  {v:'map',who:'a',out:1,b:[
   ['📏','Somebody measuring',"A hooded stranger has made camp out past the trees. They measure things. Trees, mostly. Then they measure them again."],
   ['🗣️','What is this place called',"{a} says the stranger asked what this place is called. {a} said: Here. The stranger wrote that down.",{r:["I've been measured. I'm told I'm a landmark."]}],
   ['🗺️','The mapmaker',"It's {r}, who makes maps. This valley isn't on any of them. {r.He} came a long way to see if it's real.",{hood:1}],
   ['🖋️','Off the map',"The map is finished. {r} has left the valley off it after all, so that it stays the way it is, and has asked {J} if there's a bed free.",{stay:1}]]},
  {v:'tax',who:'a',out:1,b:[
   ['📚','A very large book',"A hooded stranger with a very large book has made camp out past the trees."],
   ['🪟','Windows',"{a} says the stranger asked how many windows {a.he} has, wrote down the answer, and sighed.",{r:["I said none. I was looking out of one."]}],
   ['🎭','For the king',"It's {r}, who collects taxes for a king. {r.He} has been walking for nine years. The king has been gone for eight.",{hood:1}],
   ['📖','The book is closed',"{r} has shut the book and asked what people do all day, if they aren't collecting anything. {r.He} is staying to find out.",{stay:1}]]},
  {v:'cook',who:'a',out:1,b:[
   ['🍲','A smell',"A hooded stranger has made camp out past the trees. In the evenings a smell comes from there that makes people put down their spoons.",{r:["I'm not hungry. I'm just standing downwind."]}],
   ['🧅','One onion',"{a} says the stranger asked for one onion. {a} brought three, and stood there hoping to be asked to stay."],
   ['🎭',"The king's cook","It's {r}, who cooked for a king and walked out in the middle of the soup. {r.He} will only say this: He put salt in. Without tasting.",{hood:1}],
   ['📜','The quiet soup',"{r} cooked for the whole village, once. Nobody spoke for an hour. Then {r.he} was gone, the pot was clean, and the recipe lay under it.",{gone:1,f:th=>{tlF(12);tlKeep('the recipe for the quiet soup','📜','thing','treasured',th.d.r,5);}}]]}]}};

/* ---------- one part of a story ---------- */
const TLV={},TL_OLD={};
const tlRoles=V=>[...new Set(((V.lost?'a':'')+(V.pair||V.jobs||V.feud?'ab':'')+(V.who||'')).split(''))];
function tlBeat(th,i){const V=TLV[th.k+':'+th.v],B=V&&V.b&&V.b[i],d=th.d;if(!B){th.end=1;return null;}const o=B[3]||{};
 if(tlIn()){let gone=0;for(const r of tlRoles(V)){const q=tlWho(th,r);if(!q||lwIn(q)||q.dying>0||q.hostile){gone=1;break;}d['i'+r]=q.id;d[r]=q.spec.name;d['g'+r]=tlFem(q);}
  const A=(th.actors||[])[0];if(V.out&&A&&A.spawned&&!ST.busy&&!tlActor(th))gone=1;if(d.pid&&!tlPet(th))gone=1;
  if(gone){d.lostOn=0;if(V.out)th.removeTag=d.tag;th.end=1;return null;}}     // one of them has died, or sits in the lock-up: the story is not told on over their head
 if(V.lost)d.lostOn=o.home?0:1;
 if(o.hood){const q=tlActor(th);if(q){q.spec.name=d.r;d.ir=q.id;pplDirty();saveWorldSoon();}else if(th.actors[0])th.actors[0].spec.name=d.r;}
 const f=()=>{if(o.f)try{o.f(th);}catch(e){softErr('tale',e);}};if(o.stay)tlStay(th,0,f);else f();if(o.gone)th.removeTag=d.tag;
 const t=tlFill(B[2],d);return {ic:B[0],head:tlFill(B[1],d),text:t,knows:tlFill(B[2],d,'Job'),rumor:(o.r||[]).map(x=>tlFill(x,d)),end:i>=V.b.length-1?1:0};}
/* the first ways the five old kinds went, one by one. Their words are where they were (12-systems.js); here is who is in them */
const TLO={'stranger:soldier':{out:1},'stranger:brother':{out:1},'stranger:healer':{out:1},'stranger:thief':{out:1},'feud:old':{feud:1},'beast:stray':{n:()=>!tlAsh()&&!OWN().items.some(i=>!i.lost&&/^Ash,/.test(i.name))},'beast:goblin':{n:()=>!OWN().items.some(i=>!i.lost&&/goblin's little knife/.test(i.name))},'secret:old':{pair:1,who:'c'},'lost:old':{lost:'z'}};
function tlOldInit(th,k,id,V){const d=th.d;
 if(k==='stranger'){d.id=id;const g=id==='healer'?'female':id==='thief'?pick(['male','female']):'male';d.g=g;d.real=tlNew(g);tlHood(th,g);}
 else if(k==='beast'){d.id=id;d.tag='story-beast-'+th.id;}
 else if(k==='feud')d.cause=pick(['a broken fence','an axe that came back dull','something said at the fire','the best fishing spot','three coins that were never paid back']);
 else if(k==='lost')d.spot=edgePoint();}
/* somebody in a hood, out at the edge of the valley */
function tlHood(th,g,old){const d=th.d;d.tag='story-stranger-'+th.id;d.spot=edgePoint();const s={category:'person',name:'Hooded stranger',gender:g,age_stage:'adult',relationship:'stranger',role:'wanderer',storyTag:d.tag};if(old)s.age=Math.round(Rn(64,74));th.actors=[{tag:d.tag,spec:s,at:d.spot,stayUntilStage:2}];}
for(const k in TALES){const D=TALES[k];for(const V of D.L){V.k=k;TLV[k+':'+V.v]=V;}
 if(!D.old)THREADS[k]={w:D.w,need:()=>{try{return !D.need||!!D.need();}catch(e){return false;}},init:()=>{},stages:[0,1,2,3].map(i=>th=>tlBeat(th,i))};}
for(const x in TLO){const [k,id]=x.split(':'),V=TLO[x];V.k=k;V.v=id;V.old1=1;TLV[x]=V;}
for(const k of ['stranger','feud','beast','secret','lost']){const D=THREADS[k],old=D.stages.slice();TL_OLD[k]=D;
 D.stages=[0,1,2,3].map(i=>th=>{const V=th.v&&TLV[k+':'+th.v];if(V&&!V.old1)return tlBeat(th,i);const b=old[i](th);
  if(k==='stranger'&&b&&(b.end||i===3)&&!th.removeTag)tlStay(th,1);if(k==='beast'&&i===3&&th.d.id==='stray')tlAshCome(th);return b;});}

/* ---------- which one comes next ----------
   A story that has not been told yet comes before every one that has; the same kind does not come twice running; and nobody is asked to play a part they cannot play */
function tlW(k,v){const t=tlS().used[k+':'+v];if(!t)return 1;const d=(NOW()-t)/864e5;return .02*Math.min(1,(d/30)**4);}
function tlPick(only){const s=tlS(),act=new Set(s.threads.filter(t=>!t.end).map(t=>t.k)),P=tlPools(),L=[];
 for(const x in TLV){const V=TLV[x],k=V.k,D=THREADS[k];if(only?k!==only:act.has(k))continue;try{if(TALES[k]&&TALES[k].need&&!TALES[k].need(P))continue;if(TL_OLD[k]&&!TL_OLD[k].need())continue;if(V.n&&!V.n())continue;}catch(e){continue;}
  const ago=(NOW()-(s.done[k]||0))/864e5,n=TALES[k]?TALES[k].L.length:1;L.push([V,(D.w||1)*Math.max(.02,Math.min(1,ago/1.5)**2)*tlW(k,V.v)/Math.sqrt(n)]);}
 for(let q=0;q<16&&L.length;q++){let t=0;for(const x of L)t+=x[1];let r=Math.random()*t,i=0;while(i<L.length-1&&(r-=L[i][1])>0)i++;const V=L.splice(i,1)[0][0],R=tlCast(V,P);if(R)return {k:V.k,V,R,t:NOW()};}
 return null;}
{const f=storyPickKind;storyPickKind=function(){try{const n=tlPick();TL.next=n;if(n)return n.k;}catch(e){softErr('tale pick',e);}TL.next=null;return f.apply(this,arguments);};}
{const f=storyStart;storyStart=function(k){let n=TL.next;TL.next=null;if(!n||n.k!==k||NOW()-n.t>6e4)n=null;
  for(let q=0;q<6;q++)try{n=n||tlPick(q<3?k:null);if(!n)continue;const s=tlS(),V=n.V,R=n.R,kk=n.k,th={id:s.seq+1,k:kk,v:V.v,stage:0,at:NOW(),d:{},actors:[],knows:'',started:NOW()};n=null;
   tlPut(th.d,R);if(V.old1)tlOldInit(th,kk,V.v,V);else{if(V.lost)th.d.spot=edgePoint();if(V.out){const g=Math.random()<.5?'female':'male';th.d.r=tlNew(g);th.d.gr=g==='female'?'f':'m';tlHood(th,g,V.old);}if(V.i&&V.i(th,R)===false)continue;}
   s.seq++;s.threads.push(th);s.done[kk]=NOW();s.used[kk+':'+V.v]=NOW();return th;}catch(e){n=null;softErr('tale start',e);}
  return TALES[k]&&!TALES[k].old?null:f.apply(this,arguments);};}

/* ================= Ash =================
   The grey dog of the story "Something came in the night" was only ever a word: at the end it said that he sleeps by Job's fire and is called Ash, and out by the trees stood a small pug
   that nobody had given a name to. Now he is there: big, grey and shaggy, and Job's. He goes where Job goes, lies down beside him when he stays in one place, and at night he sleeps in front of the door */
const TL_ASH={category:'creature',model:'hound',name:'Ash',temperament:'friendly',use:'pet',pet:1};
function tlAshIs(o){const s=o.spec;s.name='Ash';s.temperament='friendly';s.own=OWNS.JOB;s.ownT=NOW();s.use='pet';s.pet=1;void(s.storyTag=undefined);o.hostile=false;o.by='village';pplDirty();svKeep();saveSoon();saveWorldSoon();}
function tlAshCome(th){if(tlAsh())return;const o=(th&&tlActor(th))||OBJ.list.find(x=>x.alive&&x.spec&&!x.person&&/^story-beast-/.test(x.spec.storyTag||'')&&/^(dog|hound)$/.test(x.spec.model||''));
 if(o&&o.spec.model==='hound'){tlAshIs(o);return;}
 const at=o?[o.g.position.x,o.g.position.z]:tlSpot(KS.pos,2,4),yaw=o?o.g.rotation.y:Math.random()*TAU;if(o)removeObj(o,false);
 spawnObject(Object.assign({own:OWNS.JOB,ownT:NOW()},TL_ASH),new THREE.Vector3(at[0],0,at[1]),{silent:true,landed:true,by:'village',yaw}).then(()=>{svKeep();saveSoon();}).catch(()=>{});}
/* lying down: when his person has stayed in one place for a while, and at night. He gets up when they go away, not every time they turn round */
function tlLie(o,q){const N=o.__pet||(o.__pet={n:0,rest:0,idle:0}),p=o.g.position;if(o.target||o.moving||o.oheld||o.oair||o.held){N.ly=N.si=0;return false;}
 const job=q==='job',c=job?KS.pos:q&&q.alive?q.g.position:null,d=c?Math.hypot(p.x-c.x,p.z-c.z):1e9,sl=job?!!KS.sleeping:!!(q&&q.life&&q.life.act==='sleep');
 if(c&&(N.px===undefined||Math.abs(c.x-N.px)+Math.abs(c.z-N.pz)>.7)){N.px=c.x;N.pz=c.z;N.pt=T;}
 if(job&&sl&&d>8&&d<90&&T>N.rest){const B=bldAt(c.x,c.z,.2);let x=c.x,z=c.z;if(B&&!B.K.open&&!bldBare(B)){const w=bldWorld(B,(B.K.doorX||0)+1.6,B.hd+2);x=w.x;z=w.z;}if(Math.hypot(p.x-x,p.z-z)>3.4){const s=beastSpot(o,x,z,.4,3);if(s){N.ly=0;beastGo(o,s,1.5);return true;}}}     // his person has gone to bed: he goes after them as far as the door
 N.si=d<5.8&&T-(N.pt||0)>2.5?1:0;     // (stays a moment: he sits down. Stays longer: he lies down)
 if(!(N.ly?sl&&d<24||d<5.8:sl&&d<24||d<5.5&&T-(N.pt||0)>16)){N.ly=0;if(N.si&&!sl){N.rest=Math.max(N.rest||0,T+.8);o.t=4;return true;}return false;}
 N.ly=1;N.sl=sl||routine().ph==='night'?1:0;N.rest=T+.8;o.t=4;return true;}
{const f=petGo;petGo=function(o,q){if(o.zoo==='hound')try{if(tlLie(o,q))return;}catch(e){softErr('dog',e);}return f.apply(this,arguments);};}
/* how he holds himself. He trots with his feet on the ground (as many steps as the way is long, the opposite paws together, each lifted on its way forward), sits down when Job stays a moment, lies down when Job stays longer, and asleep his head is on his paws.
   He looks up at Job, tilts his head now and then, sniffs at the grass, and wags when Job is near */
function tlDogPose(o,dt){const G=o.groups,m=o.model;if(!G||!m||!G.foreFL||!(dt>0))return;const N=o.__pet||(o.__pet={n:0,rest:0,idle:0}),p=o.g.position,h=m.scale.y||1,L=.42*h,U=m.userData;N.po=T;if(U.z0===undefined)U.z0=m.position.z;
 const v0=N.ox===undefined?0:Math.min(6,Math.hypot(p.x-N.ox,p.z-N.oz)/dt);N.ox=p.x;N.oz=p.z;const v=N.v=(N.v||0)+((o.moving?v0:0)-(N.v||0))*Math.min(1,dt*9);
 const up=o.moving||o.target||v>.15,nm=up?'stand':N.ly?N.sl?'rest':'lie':N.si?'sit':'stand',Q=HND_Q[nm],q=N.q||(N.q=Q.slice()),r=Math.min(1,dt*(up?7:nm==='sit'?3.4:2.4));for(let i=0;i<Q.length;i++)q[i]+=(Q[i]-q[i])*r;
 let w=null;if(v>.06){const A=Math.min(.62,v*.3+.04),k=Math.min(1,v*2);N.st=((N.st||0)+v*dt*Math.PI/(2*L*Math.sin(A)))%6.2832;w=N.w||(N.w=new Array(10).fill(0));for(let i=0;i<2;i++){const a=N.st+i*Math.PI,s=Math.sin(a)*A*k,f=Math.max(0,-Math.cos(a))*Math.min(1,A*3.2)*k,b=Math.max(0,Math.cos(a))*Math.min(1,A*3.2)*k;w[i*5]=s;w[i*5+1]=f*1.15;w[i*5+2]=-s*.9-b*.12;w[i*5+3]=b*.85;w[i*5+4]=-b*.75;}}
 const lo=houndSet(G,q,w);m.rotation.x=q[0];m.position.y=o.__zy-h*lo;m.position.z=U.z0-h*.3*q[0];
 const dx=KS.pos.x-p.x,dz=KS.pos.z-p.z,d=Math.hypot(dx,dz),ya=wrapA(Math.atan2(dx,dz)-o.g.rotation.y),sl=nm==='rest',c=Math.sin(T*.23+o.id);let nx=0,hx=0,yw=0,rl=0;
 if(sl){yw=.12;rl=.07;}else if(v>.3){nx=.16;hx=-.12+Math.sin(N.st*2)*.03;}
 else if(nm==='stand'&&c>.86){nx=1.05;hx=.3;yw=Math.sin(T*1.1)*.2;}
 else if(d<7&&c>-.5&&Math.abs(ya)<2&&!KS.sleeping){yw=clamp(ya,-1.3,1.3);hx=-Math.min(.62,Math.atan2(1.6-.85*h,Math.max(.6,d)))*.85;rl=Math.sin(T*.31+o.id*2)>.72?.3:0;}
 else yw=Math.sin(T*.37+o.id*1.3)*.5;
 const e=Math.min(1,dt*3.2);N.nx=(N.nx||0)+(nx-(N.nx||0))*e;N.hx=(N.hx||0)+(hx-(N.hx||0))*e;N.yw=(N.yw||0)+(yw-(N.yw||0))*Math.min(1,dt*2.6);N.rl=(N.rl||0)+(rl-(N.rl||0))*e;
 G.neck.rotation.x=q[7]+N.nx;G.neck.rotation.y=N.yw*.38;G.head.rotation.x=q[8]+N.hx;G.head.rotation.y=N.yw*.62;G.head.rotation.z=N.rl;
 const wag=d<3.2&&!sl&&!KS.sleeping,tu=up?.4:wag&&nm==='stand'?.8:0;N.tu=(N.tu||0)+(tu-(N.tu||0))*e;G.tail.rotation.x=q[9]+N.tu;G.tail.rotation.y=wag?Math.sin(T*11)*(nm==='stand'?.45:.3):up?Math.sin(N.st||0)*.14:q[10]*(sl?1:.5+Math.sin(T*.7+o.id)*.3);
 if(G.eyes)G.eyes.scale.y=sl?.12:(T*.23+o.id*.7)%1<.03?.12:1;
 const b=N.b||(N.b=m.children.find(c=>c.name==='body'));if(b)b.scale.x=1+Math.sin(T*(sl?1.3:2.1))*(up?0:.018);}
{const f=zooPose;zooPose=function(o,dt){if(o.zoo==='hound'){tlDogPose(o,dt);return;}return f.apply(this,arguments);};}
/* he knows his own dog */
{const f=soulPrompt;soulPrompt=function(){let s=f.apply(this,arguments);try{const o=tlAsh();if(o){const d=Math.hypot(o.g.position.x-KS.pos.x,o.g.position.z-KS.pos.z);s+='\n- HIS DOG: '+(o.spec.name||'Ash')+', big, shaggy and grey, came starving out of the woods and stayed. He is real, follows Job everywhere, lies beside him and sleeps in front of his door; right now '+(d<8?'he is right beside Job.':'he is about '+Math.round(d)+' metres away.');}}catch(e){}return s;};}
/* which animal Job goes to see: his own first of all */
function tlPetPick(L){const A=L.filter(o=>o.spec.own===OWNS.JOB);return A.length&&Math.random()<.65?pick(A):pick(L);}

/* ---------- putting right what the old stories left behind ----------
   Animals and strangers of stories long over still carried the mark of their story, and whoever carries it is left out of nearly everything in the village. Once at every opening they are let go of */
const TL_DOGS=['Biscuit','Pepper','Thimble','Bramble','Nugget','Clover','Truffle'];
function tlGive(o){const has=new Set(tlPets().map(q=>q.spec.own)),p=o.g.position,L=people().filter(q=>q.spec.age_stage==='adult'&&!q.spec.visitor&&!q.spec.incarnate&&!q.spec.storyTag&&!q.hostile&&!lwIn(q)&&q.spec.home&&!has.has(q.spec.name)&&!kinRx.test(q.spec.relationship||''));if(!L.length)return false;
 const w=L.sort((a,b)=>(a.g.position.x-p.x)**2+(a.g.position.z-p.z)**2-(b.g.position.x-p.x)**2-(b.g.position.z-p.z)**2)[0],s=o.spec,n=TL_DOGS.filter(x=>!OBJ.list.some(q=>q.spec&&q.spec.name===x));if(n.length)s.name=pick(n);s.own=w.spec.name;s.ownT=NOW();s.use='pet';s.pet=1;s.temperament='friendly';void(s.storyTag=undefined);o.by='village';return true;}
function tlMend(){const s=tlS(),on=new Set();for(const t of s.threads)if(t.d&&t.d.tag&&(!t.end||t.removeTag||NOW()-(t.at||0)<36e5))on.add(t.d.tag);let n=0;
 for(const o of OBJ.list.slice()){const q=o.spec;if(!o.alive||!q||!q.storyTag||on.has(q.storyTag))continue;n++;
  if(o.person){if(/^hooded stranger$/i.test(q.name||'')){const old=q.name,nn=tlNew(q.gender);q.name=nn;for(const x of people()){const b=x.spec.bonds;if(b&&b[old]!=null){b[nn]=b[old];delete b[old];}}}tlSettle(o,1);}
  else if(q.model==='goblin')removeObj(o,false);
  else if(/^(dog|hound)$/.test(q.model||'')){if(!tlAsh()&&!TL.ash&&OWN().items.some(i=>!i.lost&&/^Ash,/.test(i.name))){TL.ash=1;tlAshCome({d:{tag:q.storyTag}});}else if(!tlGive(o))void(q.storyTag=undefined);}
  else void(q.storyTag=undefined);}
 if(!s.mend){s.mend=1;const W=OWN(),got=new Set();W.items=W.items.filter(i=>{if(i.lost||!/^(Ash, a big grey dog|a goblin's little knife)$/.test(i.name))return true;if(got.has(i.name))return false;got.add(i.name);return true;});
  if(!TL.ash&&!tlAsh()&&got.has('Ash, a big grey dog')){TL.ash=1;tlAshCome(null);}n++;}
 if(n){pplDirty();svKeep();saveSoon();saveWorldSoon();}return n;}
{const f=storyTick;storyTick=function(){if(!TL.mend&&running&&!startOpen&&RT>8&&!S.dead)try{if(tlIn()){TL.mend=1;tlMend();}}catch(e){TL.mend=1;softErr('tale mend',e);}if(TL.mend)for(const t of STORY().threads)if(t.d&&t.d.pw)try{tlBeast(t,...t.d.pw);}catch(e){t.d.pw=null;}return f.apply(this,arguments);};}
setTimeout(()=>{try{Object.assign(window.__JOB,{TL,TLV,TALES,tlPools,tlCast,tlPick,tlFill,tlBeat,tlMend,tlAsh,tlAshCome,tlSettle,tlStay,tlRoles});}catch(e){}},0);
