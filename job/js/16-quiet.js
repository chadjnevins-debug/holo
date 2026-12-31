/* ================= a quiet screen =================
   1. Notes. Village news never opens anything on the screen: it goes to the Journal, and weighty news puts a small dot on the 📖 button.
      What may still pop up: an answer to your own tap, trouble with saving or loading, and a danger you could do something about.
   2. Wishes. Nobody asks you to press a button any more. Someone who needs something kneels, a little gold light rises from them, and they say it aloud.
      You answer by doing it: rain, food, healing, lightning, someone to keep them company, or your own voice.
   3. Questions he asks you (a nightmare, a hard choice, the old voice in the sky) are asked aloud and answered by speaking to him.
   4. The strip the Claude app draws above the game takes the colour of the sky. */
var NOTE={log:[],voice:'',n:0};
function noteOn(){try{return localStorage.getItem('job.news')==='1';}catch(e){return false;}}
function noteDot(v){try{const b=document.getElementById('journalBtn');if(b)b.classList.toggle('news',!!v);}catch(e){}}
function note(t){t=String(t||'').trim();if(!t)return;NOTE.n++;NOTE.log.push([Math.round(RT),t.slice(0,60)]);if(NOTE.log.length>40)NOTE.log.shift();
 if(noteOn()){QOL.news=1;try{toast(t);}finally{QOL.news=0;}return;}
 Promise.resolve().then(()=>{try{const m=t.match(/^([^\w"'“(]+)\s*(.*)$/),ic=m?m[1].trim():'',x=m?m[2]:t,core=x.slice(0,40),has=L=>(L||[]).slice(-8).some(n=>NOW()-n.t<9000&&String(n.text).includes(core));
  if(!has(mem.news)&&!(/^(📈|🕳️)/.test(t)&&has(mem.events)))addNews(ic,x);if(qolRank(t)>0||/^(✦|✉️|🐺|🔥|⏳|📖)/.test(t)||/^(The camp is now|Job (found|has))/.test(x))noteDot(true);}catch(e){softErr('note',e);}});}   // decided once the code that raised it has written its own news
function voiceNote(t){NOTE.voice=String(t||'').slice(0,160);}                                    // the voices sorting themselves out: kept for the bug report
(function(){const st=document.createElement('style');st.textContent='#journalBtn{position:relative}#journalBtn.news::after{content:"";position:absolute;right:7px;top:6px;width:9px;height:9px;border-radius:50%;background:#ff6a4d;box-shadow:0 0 0 2px rgba(255,255,255,.9)}#sndHint{display:none!important}';document.head.appendChild(st);   // any touch of the screen starts the sound: no sign needed for that
 const j=document.getElementById('journalBtn');if(j)j.addEventListener('click',()=>{if(!j.classList.contains('news'))return;noteDot(false);try{JR.f='news';jTab='jstory';renderJ();}catch(e){softErr('news',e);}});   // the dot leads to the news
 const b=document.getElementById('tNews');if(b){b.classList.toggle('on',noteOn());b.addEventListener('click',()=>{const v=!noteOn();try{localStorage.setItem('job.news',v?'1':'0');}catch(e){}b.classList.toggle('on',v);});}})();
{const _br=bugReport;bugReport=function(){let s=_br();try{s+='\nquiet: '+NOTE.n+' notes kept off the screen · news on screen '+(noteOn()?'on':'off')+' · wish '+(VPRAY.cur?VPRAY.cur.kind:'none')+'/'+(openPrayer()?openPrayer().kind:'none')+' · deeds '+(WISH.log.slice(-4).map(x=>x.join(':')).join(' ')||'none')+'\nanswers (first words / first sound, seconds): '+(MND.lag.map(x=>x.join('/')).join(' ')||'none yet')+' · mind '+['quick','balanced','deep'][MND.mode]+(NOTE.voice?'\nlast voice note: '+NOTE.voice:'');}catch(e){}return s;};}

/* ---------- 2. wishes ---------- */
var WISH={near:0,next:0,q:[],glow:null,held:null,spoke:false,log:[],night:null,myst:null,first:true};
const WISH_HOW={rain:'Make it rain.',heal:'The healing miracle would do it.',food:'Create food, or ripen the garden with a miracle.',love:'Create someone kind.',safety:'Strike down what threatens him.',sign:'Send lightning, or just answer him.',child:'That one is up to them, and to time.',peace:'Say something kind to him.',forgive:'Tell him it is all right.',
 save:'Stop what is happening.',grief:'Speak to them.',lonely:'Carry a friend over to them, create someone, or speak to them yourself.',thanks:''};
function wishHow(k){return WISH_HOW[k]||'';}
/* somebody you can see and hear, also from high above (the game's own in-view test stops at 30 steps from the camera) */
function wishNear(o){try{const p=o.g.position,t=controls.target;if(!(npcHear(o)>0)||Math.hypot(p.x-t.x,p.z-t.z)>20)return false;const c=(WISH.v||(WISH.v=new THREE.Vector3())).set(p.x,p.y+1,p.z).project(camera);return c.z<1&&Math.abs(c.x)<.95&&Math.abs(c.y)<.9;}catch(e){return false;}}
function wishSay(o,text){if(!o||!text)return;if(!cvActive()){npcSayYou(o,text,3,true);return;}WISH.q.push({o,text,t:RT,exp:RT+50});if(WISH.q.length>3)WISH.q.shift();wishSpeak();}
function wishSpeak(){if(!WISH.q.length)return;WISH.q=WISH.q.filter(x=>RT<x.exp&&x.o.alive);const x=WISH.q[0];if(!x||cvVoice()||CONV.on||(RT<CONV.qT&&RT-x.t<8))return;WISH.q.shift();wishVoice(x.o,x.text);}   // one voice at a time, like everyone else
/* it is said to you, so it is always really spoken when you are near enough to hear it */
function wishVoice(o,text){const n0=TK.n;NBvoice=Math.min(NBvoice,RT-.01);const v0=NBvoice;QOL.you=1;try{cvScene(o,text,3.5);}finally{QOL.you=0;}if(TK.n===n0)tkAdd(o.spec.name||'Someone',text,'say');
 if(VOICE.on&&NBvoice===v0&&!document.hidden&&npcHear(o)>0){NBvoice=RT+2.5;try{speakLine(text,true,o);}catch(e){}}}
function wishOpen(who,p){WISH.glow={who,until:RT+(who==='job'?22:45)};WISH.log.push(['open',p.kind]);if(WISH.log.length>30)WISH.log.shift();}
function wishTick(){if(WISH.first){WISH.first=false;WISH.next=RT+Rn(480,840);for(const p of vprayers())if(p.status==='open'&&p!==VPRAY.cur)p.status='unanswered';}
 const c=VPRAY.cur;if(c){const o=OBJ.list.find(q=>q.id===c.oid&&q.alive);if(!o)VPRAY.cur=null;else if(RT>c.exp)vprayAnswer('ignore');else if(c.kind==='heal'&&c.till>NOW()&&!(o.spec.sickUntil>NOW())&&!(o.spec.woundedUntil>NOW()))wishDone('was made well');return;}
 if(!running||S.dead||!here()||DRM.on||CAVE.on||INC.on||(SPACE.alt||0)>6||startOpen||playerChatting()||SELFTEST.on||(WATCH.speed||1)!==1)return;if(RT<WISH.next)return;
 if(cvVoice()||CONV.on||CONV.plan||VLF.ev||HEART.nm){WISH.next=RT+8;return;}
 let x=null;WISH.near=1;try{x=vprayPick();}finally{WISH.near=0;}if(!x){WISH.next=RT+45;return;}WISH.next=RT+Rn(1500,2700);wishMake(x);}
function wishMake(x){const [o,kind,text,,extra]=x,thanks=kind==='thanks';
 const p={id:Date.now(),t:NOW(),who:o.spec.name,oid:o.id,kind,text,extra,status:thanks?'thanks':'open',exp:RT+900,till:Math.max(o.spec.sickUntil||0,o.spec.woundedUntil||0)};vprayers().push(p);if(vprayers().length>40)mem.vprayers=vprayers().slice(-40);
 if(!thanks)VPRAY.cur=p;const l=o.life;npcLeave(o);if(o.seated)o.seated=false;l.stage='do';l.act='worship';l.label='praying to you';l.until=T+60;o.target=null;o.lifeAnim='crouch';o.lifeOnce=false;wishOpen(o,p);wishSay(o,text);return p;}
function wishDone(what,soft){const p=VPRAY.cur;if(!p)return false;WISH.log.push(['done',p.kind]);vprayAnswer('grant',what||'was heard');return true;}
/* what you did, and whose wish it was. type: weather, food, person, gift, brought, heal, strike, miracle, talk, stop */
function wishDeed(type,d){d=d||{};try{
 const p=VPRAY.cur,o=p&&OBJ.list.find(q=>q.id===p.oid&&q.alive);
 if(p&&o){const k=p.kind,near=q=>q&&q.g&&Math.hypot(q.g.position.x-o.g.position.x,q.g.position.z-o.g.position.z)<5;
  if((k==='rain'&&type==='weather'&&/rain|storm/.test(d.w))||(k==='food'&&type==='food')||(k==='heal'&&type==='heal')||(k==='save'&&type==='stop')||(k==='lonely'&&(type==='person'||(type==='brought'&&near(d.o))||(type==='talk'&&d.o===o)))||(k==='grief'&&((type==='talk'&&d.o===o)||(type==='gift'&&near(d.o))))){
   if(k==='lonely'&&d.o&&d.o!==o&&d.o.person){try{bondAdd(o,d.o,30);}catch(e){}}if(k==='lonely'||k==='grief')npcNeeds(o).social=Math.max(npcNeeds(o).social,75);if(k==='rain'){const C=campState();if(C.garden)C.garden.watered=NOW();}
   if(type==='talk')setTimeout(()=>{if(VPRAY.cur===p)wishDone();},6000);else setTimeout(()=>{if(VPRAY.cur===p)wishDone();},type==='weather'?5000:1500);}}
 const op=openPrayer();if(op&&!S.dead){const k=op.kind,at=q=>q&&q.g?Math.hypot(q.g.position.x-KS.pos.x,q.g.position.z-KS.pos.z):99;let r='',tw=false;
  if(k==='rain'&&type==='weather'&&/rain|storm|flood/.test(d.w)){tw=d.w==='flood';r=tw?'The rain came, and did not stop. The meadow flooded.':'The rain came.';}
  else if(k==='heal'&&type==='heal')r='He was healed.';
  else if(k==='food'&&type==='food')r='Food came out of the sky.';
  else if(k==='love'&&type==='person'&&!/child|baby|kid/.test((d.o&&d.o.spec.age_stage)||''))r='Someone came to the meadow.';
  else if(k==='safety'&&(type==='strike'||type==='stop'))setTimeout(()=>{const q=openPrayer();if(q&&q.id===op.id&&!OBJ.list.some(x=>x.alive&&x.hostile))answerPrayer(op.id,'answer','The god struck the threat down.');},4000);
  else if(k==='sign'&&(type==='miracle'||type==='heal'||(type==='strike'&&d.d<40)))r=type==='strike'?'Lightning fell from the sky, just after he asked.':'A miracle, just after he asked.';
  else if((k==='sign'||k==='peace'||k==='forgive')&&type==='talk'&&d.o==='job')r=k==='sign'?'A voice from the sky answered him.':'The god spoke to him.';
  if(r)setTimeout(()=>{const q=openPrayer();if(!q||q.id!==op.id)return;WISH.log.push(['job',k]);WISH.spoke=type==='talk';try{answerPrayer(op.id,tw?'twist':'answer',r);}finally{WISH.spoke=false;}},type==='talk'?500:2500);}
}catch(e){softErr('wish deed',e);}}
{const f=setWeather;setWeather=function(w){const was=W.weather,r=f.apply(this,arguments);if(w!==was&&W.weather===w){wishDeed('weather',{w});
  if(!WISH.stop&&/rain|storm|flood/.test(w)&&(DIS.on==='fire'||DIS.on==='drought'||mem.drought>NOW())&&performance.now()-QOL.tapT<2500){WISH.stop=1;setTimeout(()=>{try{const h=W.weather;stopDisaster();if(h!==W.weather)setWeather(h);}catch(e){softErr('stop',e);}WISH.stop=0;},400);}}return r;};}   // your rain ends a fire or a drought, and they know whose rain it was
{const f=strike;strike=function(x,z,ambient){const r=f.apply(this,arguments);if(!ambient){wishDeed('strike',{d:Math.hypot(x-KS.pos.x,z-KS.pos.z)});if(DIS.on==='wolves'&&!WISH.stop){WISH.stop=1;setTimeout(()=>{try{stopDisaster();}catch(e){softErr('stop',e);}WISH.stop=0;},900);}}return r;};}
{const f=stopDisaster;stopDisaster=function(){const had=!!(DIS.on||mem.drought>NOW()),r=f.apply(this,arguments);if(had)wishDeed('stop');return r;};}
{const f=miracle;miracle=function(k){const r=f.apply(this,arguments);wishDeed(k==='heal'?'heal':'miracle',{k});if(k==='harvest')wishDeed('food');if(k==='calm')wishDeed('stop');return r;};}
{const f=createThing;createThing=async function(desc,by){const o=await f.apply(this,arguments);if(o&&o.spec&&(by===undefined||by==='visitor'))wishDeed(o.person?'person':o.spec.edible?'food':'gift',{o});return o;};}
{const f=villagerHear;villagerHear=function(o){wishDeed('talk',{o});return f.apply(this,arguments);};}
{const f=sendMsg0;sendMsg0=function(text){if(String(text||'').trim()&&!S.dead){wishDeed('talk',{o:'job'});try{askedHeard(String(text));}catch(e){softErr('asked',e);}}return f.apply(this,arguments);};}
setInterval(()=>{if(WISH.q.length&&running)try{wishSpeak();}catch(e){softErr('wish say',e);}},250);
setInterval(()=>{try{if(!running)return;
 let h=null;if(VPRAY.cur)for(const o of OBJ.list)if(o.held){h=o;break;}if(h)WISH.held=h;else if(WISH.held&&!WISH.held.air){const o=WISH.held;WISH.held=null;if(o.alive)wishDeed('brought',{o});}
 const n=WISH.night;if(n&&RT>n.until){WISH.night=null;if(HEART.nm)nightmareAnswer('quiet');}const m=WISH.myst;if(m&&RT>m.until){WISH.myst=null;mystAnswer('silent');}}catch(e){softErr('wish loop',e);}},1000);
setInterval(()=>{const g=WISH.glow;if(!g)return;try{if(!running||RT>g.until||(g.who!=='job'&&(!g.who.alive||g.who.held))){WISH.glow=null;return;}const p=g.who==='job'?KS.pos:g.who.g.position;
 const far=clamp(camera.position.distanceTo(p)/16,1,3.2);                                       // seen from high up, the light is larger
 for(let i=0;i<2;i++){const a=Rn(0,TAU),r=Rn(.15,.55)*Math.sqrt(far);emit('spark',new THREE.Vector3(p.x+Math.cos(a)*r,p.y+Rn(.1,1),p.z+Math.sin(a)*r),new THREE.Vector3(0,Rn(.5,1)*Math.sqrt(far),0),Rn(1.4,2.2),.075*far,'#ffe39a',0,.985);}}catch(e){WISH.glow=null;}},260);

/* ---------- 3. what he asks you, he asks aloud ---------- */
function nightWait(line){setTimeout(()=>{if(HEART.nm&&KS.mode==='normal')say(line);},5200);WISH.night={until:RT+55};}
function mystWait(){WISH.myst={until:RT+240};}
function mystSay(t){if(WISH.spoke&&AI.fn)return;say(t);}                                          // he is already answering what you said
function askedHeard(text){const t=text.toLowerCase();
 if(WISH.night&&HEART.nm){WISH.night=null;HEART.nm=null;godShift(3,0);try{addFriend(3);}catch(e){}setEmotion('content',1,300);addDiary('I had the dream again tonight. I called out, and the sky answered. I didn\'t say it, but it helped.');addEvent('He woke from a nightmare in the night, and the god spoke to him until he settled.');if(!AI.fn)say(pick(['…You\'re there. Okay. Okay.','…Thanks. Stay a minute?']));
  setTimeout(()=>{if(KS.mode==='normal'&&!KS.sleeping&&!KS.cur&&routine().ph==='night')Q(A.wait(18),A.base('lie'),A.fn(()=>{KS.sleeping=true;}));},9000);}
 if(WISH.myst){const no=/\b(no|nope|not me|wasn'?t me|someone new|i'?m new|never|different)\b/.test(t),yes=/\b(yes|yeah|yep|it was me|that was me|i came back|i did|i left|i am|it'?s me)\b/.test(t);if(no!==yes){WISH.myst=null;WISH.spoke=true;try{mystAnswer(yes?'me':'new');}finally{WISH.spoke=false;}}}}
function dilAsk(D){const d=D.d;let ok=false;try{ok=!!AI.fn&&reactAI(`He is facing a real choice right now: ${D.q} He could "${d.a}" or "${d.b}". He says the problem out loud in one or two short sentences, in his own words and as "I", torn, and asks the god what they would do. He does not decide yet.`,1,true);}catch(e){}
 if(!ok)setTimeout(()=>{if(DIL.on===D&&KS.mode==='normal')say('I don\'t know what to do here. '+d.a+'? Or… '+d.b.toLowerCase()+'?');},1500);}
function dilHeard(D){if(D.wh)return;const L=(mem.log||[]).filter(x=>x.r==='you'&&x.t>=D.t).pop();if(!L)return;D.words=String(L.text).slice(0,160);const t=D.words.toLowerCase(),hit=s=>s.toLowerCase().split(/\W+/).filter(w=>w.length>3&&t.includes(w)).length,a=hit(D.d.a),b=hit(D.d.b);if(a!==b)D.wh=a>b?'a':'b';}
function electQuiet(votes,done){setTimeout(()=>{try{done();}catch(e){softErr('election',e);}try{const L=P4().log,x=L[L.length-1];if(x)note('🗳️ '+x.text);}catch(e){}},Math.min(14000,3000+votes.length*300));}
/* the how-to line is for the first visits only */
{const iv=setInterval(()=>{if(!running)return;clearInterval(iv);try{if((mem.visits||1)>3)document.getElementById('hint').style.display='none';}catch(e){}},400);}

/* when the words are a long time coming, he lets you know he is still with you: now and then, never every time */
{const _ca=callAI;callAI=async function(kind,p){let t=0;if(kind==='chat'&&!(p&&p.again))t=setTimeout(()=>{try{if(!MND.t0||!AI.busy||AI.kind!=='chat'||KS.sleeping||RT-(WISH.hum||-1e9)<150||cvVoice())return;WISH.hum=RT;speakLine(WISH.humX=pick(['Well…','Hold on…','Let me think.','Okay, so…','Right, let me see.','Give me a second.'].filter(x=>x!==WISH.humX)));}catch(e){}},3800);try{return await _ca.apply(this,arguments);}finally{clearTimeout(t);}};}

/* ---------- 4. the strip above the game ---------- */
const BAR={c:new THREE.Color(),last:'',t:0};
function barLum(c){const f=v=>v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4);return .2126*f(c.r)+.7152*f(c.g)+.0722*f(c.b);}
function barTick(){try{const c=BAR.c.copy(SU.uTop.value).lerp(SU.uHorizon.value,.35);c.r=clamp(c.r,0,1);c.g=clamp(c.g,0,1);c.b=clamp(c.b,0,1);c.convertLinearToSRGB();
 for(let i=0;i<20&&barLum(c)<.2;i++){c.r+=(1-c.r)*.07;c.g+=(1-c.g)*.07;c.b+=(1-c.b)*.07;}                    // never so dark that the black clock and battery cannot be read on it
 const h='#'+c.getHexString();if(h===BAR.last)return;BAR.last=h;document.documentElement.style.backgroundColor=h;document.body.style.backgroundColor=h;let m=document.querySelector('meta[name="theme-color"]');if(!m){m=document.createElement('meta');m.name='theme-color';document.head.appendChild(m);}m.content=h;}catch(e){}}
setInterval(barTick,6000);setTimeout(barTick,1500);
setTimeout(()=>{try{Object.assign(window.__JOB,{WISH,NOTE,wishTick,wishDeed,wishMake,wishHow,note16:t=>note(t),barTick,BAR,mystQuestion16:()=>mystQuestion()});}catch(e){}},0);
