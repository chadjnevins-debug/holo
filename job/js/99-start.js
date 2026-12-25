/* ================= start ================= */
function setBenchHeightTo(h){h=clamp(h,.35,.6);BENCH.h=h;const g=BENCH.g;g.children[0].position.y=h-.06;g.children[1].scale.y=g.children[2].scale.y=(h-.12)/.30;g.children[1].position.y=g.children[2].position.y=(h-.12)/2;}
async function restoreWorld(){const list=(mem.world||[]).slice();let maxId=0;for(const w of list){if(!w||!w.spec)continue;maxId=Math.max(maxId,w.id||0);}OBJ.seq=maxId+1;
 for(const w of list){if(!w||!w.spec)continue;try{const o=await spawnObject(w.spec,new THREE.Vector3(w.x,0,w.z),{silent:true,yaw:w.yaw,created:w.created,by:w.by,landed:true});if(w.id){o.id=w.id;}if(w.hp!=null)o.hp=w.hp;}catch(e){}}
 OBJ.seq=Math.max(OBJ.seq,maxId+1);}
function initialState(){const ss=sunState();const e=sunDirFor(ss.t).y;KS.base=e<-.15?'lie':'stand';KS.lieInstant=KS.base==='lie';if(e<-.15){KS.lookSkyUntil=T+30;}updCamera(0);faceCamera();KS.yaw=KS.yawT;plantSword();}
// told once per absence: when the page is thrown out and reloaded a few minutes later, he does not live those hours a second time, and he does not greet the god all over again
function onceIn(key,mins,mark){try{const k=LS+'.'+key,a=JSON.parse(localStorage.getItem(k)||'null');if(a&&(Math.abs(Date.now()-a.t)<mins*6e4||(mark!=null&&a.m===mark&&Math.abs(Date.now()-a.t)<432e5)))return false;localStorage.setItem(k,JSON.stringify({t:Date.now(),m:mark}));}catch(e){}return true;}
async function awayStory(){
 const h=mem.awayHours||0;if(!AI.fn||h<.33||S.dead)return null;if(!onceIn('awayAt',30,prevVisit||0))return null;
 const R=mem.awayResult||{};
 const prompt=buildPrompt('none',{})+`${SET_MATURE?'\nMature mode is on (adult player): swearing, blood, dark themes and romance are allowed; any intimacy stays non-explicit (fade to black).':''}
The player was away for ${dur(h*36e5)}. Simulate Job's life during that time, consistent with his personality, his needs, the people and things in his world, and any secret story threads. Scale it to the time: minutes = one tiny thing; hours = two or three small things; a day or more = several real happenings that change his life a little (a mood shift, something he made, progress in a relationship or story thread). Things that happened to the villagers meanwhile: ${(VNEWS||[]).slice(0,30).map(x=>x[1]).join(' ')||'nothing notable'}. Facts already simulated: he ${R.ate?'ate '+R.ate+' servings of '+(R.camp?(R.camp>=R.ate?'food from his camp\'s stores':'the food in the meadow and from his camp\'s stores'):'the food in the meadow'):'found only a few berries to eat'}, drank from the pond, ${R.slept?'slept':'stayed up'}; his hunger is now ${needWord(S.needs.hunger)} and health ${Math.round(S.health)}/100.
Return ONLY JSON: {"summary":"2-4 sentences, third person, past tense, for the player's menu","greeting":"what Job says out loud when the player shows up (1-2 natural sentences)","diary":["0-3 short first-person diary entries"],"mood":"one of ${Object.keys(EMO).join(', ')}","god_view":"one first-person sentence: how he feels about the god (the visitor) right now, given what happened while they were gone","god_trust_change":integer from -15 to 15,"village_news":["0-4 short past-tense news items about the OTHER villagers (gossip, small dramas, work, love), only if away 2+ hours"],"built":null or "short description of ONE thing he built or made (only if away 12+ hours and it fits)","life_event":null or {"type":"falling_in_love|marriage|pregnancy|breakup|betrayal|sickness|recovery|new_friend|loss","detail":"...","with_name":"..."}}`;
 const r=await callAI('away',{prompt});return r;}
let awayPlan=null,VNEWS=[];
async function boot(){
 const loaderBar=$('#pbar');
 const memP=initMemory();
 await loadAssets(p=>{loaderBar.style.width=(10+p*80)+'%';});
 if(!ASSETS.body||!ASSETS.anims){showBootErr("Couldn't load Job's model. Check your connection and try again.");return;}
 buildJob();
 if(CH.sitPelvis)setBenchHeightTo(CH.sitPelvis-.07);
 loadScenery().catch(e=>console.warn(e));addGrade();
 const cl=await memP;loaderBar.style.width='93%';
 try{if(!!(mem.hero&&mem.hero.fem)!==!!CH.fem&&!sessionStorage.getItem('job.heroFix')){sessionStorage.setItem('job.heroFix','1');location.reload();return;}sessionStorage.removeItem('job.heroFix');}catch(e){}
 /* a village that has spread out onto the largest land is only ever opened there: on a smaller land its far homes would be moved and its far buildings left out in the wild.
    Looked at before anything of the save is put back or changed */
 try{if(!LBIG&&landFar()>LAND_SIZES.vast-1.5&&!sessionStorage.getItem('job.landFix')){sessionStorage.setItem('job.landFix','1');localStorage.setItem('job.land','gigantic');localStorage.setItem('job.land.g1','1');location.reload();return;}sessionStorage.removeItem('job.landFix');}catch(e){}
 try{$('#kname').textContent=heirName();}catch(e){}
 S.needs.hunger=S.needs.hunger??85;S.needs.thirst=S.needs.thirst??90;
 if(mem.needs){if(typeof mem.needs.hunger==='number')S.needs.hunger=mem.needs.hunger;if(typeof mem.needs.thirst==='number')S.needs.thirst=mem.needs.thirst;}
 setArmorVisibleInstant(mem.armor!==false);
 if(mem.weather)setWeather(mem.weather);
 try{initialState();}catch(e){console.warn(e);}
 try{await restoreWorld();}catch(e){console.warn('restore',e);}
 jvWorldBack();try{initVoice(cl);}catch(e){console.warn(e);}
 if(cl){try{AI.fn=await withTO(cl.use('sample'),10000);}catch(e){AI.fn=null;}}aiqWrap();
 AI.state=AI.fn?'ok':'none';aiChecked=true;updNote();
 loaderBar.style.width='100%';
 frameStarted||frame();frameStarted=true;
 $('#loader').style.opacity=0;setTimeout(()=>$('#loader').remove(),1100);
 try{VNEWS=await villageAway(mem.awayHours||0);}catch(e){console.warn(e);VNEWS=[];}
 try{autoAway(mem.awayHours||0,prevVisit);autoInit();}catch(e){console.warn('auto',e);}
 try{gravesInit();}catch(e){console.warn('graves',e);}
 try{seasonApply(true);buildRuleStone();ruinsBuild();if(mem.cave&&!mem.cave.gone){mem.cave.gone=1;if(mem.cave.visits)addEvent('The old cave under the hill fell in. Nobody was hurt; there is only grass there now, and no way in.');}}catch(e){console.warn('life2 init',e);}
 try{townInit();}catch(e){console.warn('town init',e);}
 try{throwAmnesty();}catch(e){console.warn('amnesty',e);}
 try{canvas.style.imageRendering='';if(STYLE!=='classic'){resize();styleScene(true);}}catch(e){console.warn('style',e);}
 try{tallyDraw();}catch(e){console.warn('tally',e);}
 try{fearDecay((+mem.awayHours||0)*3600*.5);}catch(e){}
 openStart();
 if(AI.fn&&(mem.awayHours||0)>=.33&&!S.dead){const lbl=$('#smGo').textContent;$('#smGo').textContent=lbl+'  ·  catching up…';
  try{awayPlan=await withTO(awayStory(),45000);}catch(e){awayPlan=null;}$('#smGo').textContent=lbl;
  if(awayPlan&&Array.isArray(awayPlan.village_news))awayPlan.village_news.slice(0,4).forEach(t=>{if(t)addNews('🗞️',t);});
  if(running&&awayPlan&&awayPlan.greeting){setTimeout(()=>{say(awayPlan.greeting);logLine('knight',awayPlan.greeting);},1500);}
  if(awayPlan){awaySummary=String(awayPlan.summary||'').replace(/^\s*while (the god|you) (was|were) (away|gone),?\s*/i,'').replace(/^./,c=>c.toUpperCase());if(awayPlan.god_view)godInit().view=String(awayPlan.god_view).slice(0,200);if(awayPlan.god_trust_change)godShift(+awayPlan.god_trust_change||0,0);(Array.isArray(awayPlan.diary)?awayPlan.diary:awayPlan.diary?[awayPlan.diary]:[]).slice(0,3).forEach(d=>addDiary(String(d)));if(awayPlan.mood&&EMO[awayPlan.mood])setEmotion(awayPlan.mood,2,900);addEvent('While you were away: '+String(awayPlan.summary||'').replace(/^\s*while (the god|you) (was|were) (away|gone),?\s*/i,''));}
  $('#smGo').disabled=false;renderStart(awaySummary);}
 else if(mem.awayHours>=.33&&!S.dead){const h=mem.awayHours;awaySummary=h<3?'He napped, practiced a little and watched the clouds.':h<24?'He kept himself busy around the meadow: foraging, practicing, a long nap under the oak.':'Days passed. He kept the meadow going on his own and wondered when you\'d be back.';renderStart(awaySummary);}
 try{recapBuild();renderStart(awaySummary);}catch(e){console.warn('recap',e);}
 try{letterWrite();}catch(e){console.warn('letter',e);}
  try{saveNow();}catch(e){console.warn('save',e);}
}
let frameStarted=false;
const GUIDE=[['👆','Tap Job','Talk to him, comfort him, or give him something to do. He may say no.'],
 ['✋','Hold anyone or anything','Press and hold to lift Job, a villager, an object or a home. Slide your finger to the spot you want and let go; push to a screen edge to carry them across the land. Flick to throw. Hold Job up in the sky to take him higher… much higher.'],
 ['☁️','Speak from the sky','Type below and your voice booms from the heavens. He hears you, remembers you, and decides for himself what you are.'],
 ['⚡','Your powers','Right side: time, weather, lightning, create anything, fate, and wrath. Everything you do is remembered.'],
 ['📖','His life goes on','He has his own projects, secrets and loves, and life continues while you are gone. Check the Journal, and the news when you come back.']];
function showGuide(){const g=$('#guide');let i=0;const show=()=>{const [ic,t,d]=GUIDE[i];g.querySelector('.gi').textContent=ic;g.querySelector('.gt').textContent=t;g.querySelector('.gd').textContent=d;g.querySelector('.gdots').textContent=GUIDE.map((_,k)=>k===i?'●':'○').join('');g.querySelector('.gn').textContent=i===GUIDE.length-1?'Begin':'Next';};
 const done=()=>{g.classList.remove('open');mem.guided=1;try{localStorage.setItem('job.guided','1');}catch(e){}saveSoon();document.body.classList.add('plabels');setTimeout(()=>document.body.classList.remove('plabels'),7000);};
 g.querySelector('.gn').onclick=()=>{i++;if(i>=GUIDE.length)done();else show();};g.querySelector('.gs').onclick=done;show();g.classList.add('open');}
function enterGame(){running=true;if(!window.__townIv)window.__townIv=setInterval(()=>{try{townCheck();}catch(e){console.warn('town',e);}try{vprayTick();}catch(e){console.warn('vpray',e);}try{heartTick();}catch(e){console.warn('heart',e);}},3000);try{freeBtnInit();}catch(e){}try{if(localStorage.getItem('job.guided')==='1'||(mem.visits||1)>2)mem.guided=mem.guided||1;}catch(e){}if(firstMeeting()){}else if(!mem.guided&&!WATCH.on)setTimeout(showGuide,1200);else{greetSky();if((mem.visits||1)<=4){document.body.classList.add('plabels');setTimeout(()=>document.body.classList.remove('plabels'),5000);}}setTimeout(()=>{mem.lastNewsSeen=NOW();saveSoon();},4000);audioInit();unlockVoice();if(!VOICE.tts)setTimeout(()=>{if(!VOICE.tts&&APV.known)jvLoad();},1200);
 if(S.dead)return;
 attend(20);
 setTimeout(()=>{const c=colonyInit();if(c.pending.length>1){const n=c.pending.length;colonyFlushAll();}else colonyFlush(true);},9000);
 setTimeout(()=>{
  if(mem.life&&mem.life.pendingBirth){mem.life.pendingBirth=false;mem.life.babyDue=null;const girl=Math.random()<.5;const nm=pick(girl?['Lily','Rose','Ivy','Nora','Clara']:['Leo','Finn','Owen','Theo','Sam']);
   const mom=OBJ.list.find(o=>o.alive&&o.person&&/wife|partner|lover/i.test(o.spec.relationship||''));spawnObject({name:nm,category:'person',gender:girl?'female':'male',age_stage:'baby',movement:'none',relationship:girl?'daughter':'son',born:NOW(),hair_color:mom&&mom.spec.hair_color&&Math.random()<.5?mom.spec.hair_color:HAIR_COL,eye_color:mom&&mom.spec.eye_color&&Math.random()<.5?mom.spec.eye_color:'#2f8cff',skin_tone:mom&&mom.spec.skin_tone||undefined,faith:Math.round(godInit().trust-50),personality:'a brand-new baby',description:'Job\'s newborn '+(girl?'daughter':'son')},new THREE.Vector3(KS.pos.x+1.2,0,KS.pos.z+.6));
   addEvent('Job became a father! A baby '+(girl?'girl':'boy')+' named '+nm+' was born.');setEmotion('joyful',3,1800);note('👶 '+nm+' was born!');reactAI('Job just became a father. His newborn '+(girl?'daughter':'son')+' '+nm+' is here.',1.5,true);return;}
  if(awayPlan&&awayPlan.greeting){say(awayPlan.greeting);logLine('knight',awayPlan.greeting);if(awayPlan.life_event&&awayPlan.life_event.type){const w=OBJ.list.find(o=>o.spec.name&&awayPlan.life_event.with_name&&o.spec.name.toLowerCase()===String(awayPlan.life_event.with_name).toLowerCase());lifeEvent({type:awayPlan.life_event.type,detail:awayPlan.life_event.detail,with_id:w?w.id:null});}if(awayPlan.built)setTimeout(()=>createThing(awayPlan.built,'job',new THREE.Vector3(KS.pos.x+1.6,0,KS.pos.z+.4)),3000);awayPlan=null;}
  else if(AI.fn&&onceIn('greetAt',20))callAI('greet');
  else{const v=mem.visits||1;lookUp(5);say(v<=1?"…Hello? Is someone up there?":pick(["You're back. I can always tell.","There you are. The sky goes quiet when you're watching.","Oh. It's you again."]));}
 },900);
 AI.nextThought=T+Rn(70,110);
 setTimeout(()=>{$('#hint').style.opacity=0;},30000);
}
window.__JOB={cruelty,hurtState,fearNow,startle,kindness,CRUEL,wrath:(...a)=>wrath(...a),setStyle,styleScene,get STYLE(){return STYLE},SLOT,openSlots,slotSwitch,slotWipeAsk,slotWipe,slotMeta,letterWrite,openLetter,letters,nightmareTick,nightmareAnswer,HEART,tallyDays,tallyDraw,myst,mystTick,mystReveal,mystQuestion,MYST,firstMeeting,selfTest,SELFTEST,bugReport,vprayWhy:()=>({running,dead:!!S.dead,present:here(),drm:DRM.on,cave:CAVE.on,alt:SPACE.alt,startOpen,chat:playerChatting(),next:VPRAY.next,RT,pick:(()=>{const x=vprayPick();return x&&[x[0].spec.name,x[1]];})()}),saveNow,town,townStats,townLevelUp,townCheck,townNewcomer,openVillage,startTalk,endTalk,villagerHear,vprayTick,VPRAY,vprayAnswer,SCORE,scoreMood,scoreSting,TOWNG,recapBuild,recapNow,openAwayJournal,FREECAM,setFreecam,freeActive,carryC,heldAnim,CARRY,carryAt,camFrozen,get controlsT(){return controls.target},die,continueAs,heir,soul,makePrayer,answerPrayer,testFaith,faithPath,renderMind,renderPrayers,weeklyLetter,people,villagerFaith,get SHRINE(){return SHRINE},buildShrine,jobAge,CAMP,campState,get CAMPFIRE(){return CAMPFIRE},routine,fateCard,OAK,get composer(){return composer},sun,render,setupComposer,BODY,applyBody,ARMOR,CAP,get T(){return T},AN,AI,callAI,buildSequence,holdBundle,dropBundle,PERF,scene,renderer,say,moveHold,KS,S,W,mem,OBJ,strike,dropApple,interact,doAct,setEmotion,createThing,spawnObject,useObject,setWeather,presetIdx:v=>{presetIdx=v;},startHold,releaseHold,get downInfo(){return downInfo},startNpcHold,moveNpcHold,seasonInfo,seasonApply,SEAS,openMiracles,miracle,startDisaster,stopDisaster,DIS,ritualCheck,RITUALS,askEvening,eveWaiting,enterDream,leaveDream,DRM,findClue,RUIN,chapterCheck,takeSnap,snapshot,snaps,chaptersHTML,godLog,LAKE,inLake,hAt:(x,z)=>heightAt(x,z),Q,A,K,MTNS,mountainAt,jobDive,inPond,UW,POND,sayName,DS,dsTick,alienTalk,beamAboard,sendDown,ufoAt,openUfo,SPACE,spaceTick,TALK,chatterOK,FPSM,hitGroundAt:(x,y)=>hitGround(x,y),startObjHold,moveObjHold,releaseObjHold,hitMovable,OH,love,court,romMoment,nightTogether,propose,openRomance,romTick,romPrompt,openWrath,wrath,graves,auto,autoAway,autoInit,makeSecret,newPursuit,activePursuit,pursuitAdvance,notePromise,jobDebate,AUTO,tapEvidence,autoPrompt,villageAway,npcWitness,goFull,newsHTML,HOMES,PATHS,updPaths,pathStep,bondOf,npcDoor,stopNarration,FATE,people,releaseNpcHold,flickJob,flickNpc,NH,canLift,hitPerson,orbitBy,moveHold,camera,controls,armorOff,armorOn,CH,LIB,enterGame,openStart};
window.__ERRS=window.__ERRS||[];{const w0=console.warn.bind(console),e0=console.error.bind(console);const keep=(lv,a)=>{try{window.__ERRS.push({t:Date.now(),lv,m:[...a].map(x=>x&&x.stack?String(x.stack).split('\n').slice(0,3).join(' | '):String(x)).join(' ').slice(0,300)});if(window.__ERRS.length>40)window.__ERRS.shift();}catch(e){}};console.warn=(...a)=>{keep('warn',a);w0(...a);};console.error=(...a)=>{keep('error',a);e0(...a);};}
(function(){const seen=new Set();let n=0;function show(msg,where){msg=String(msg||'unknown').slice(0,160);const k=msg+where;try{window.__ERRS.push({t:Date.now(),lv:'crash',m:msg+' @ '+where});}catch(e){}if(seen.has(k)||n>=3)return;seen.add(k);n++;const d=document.createElement('div');d.style.cssText='position:fixed;left:10px;right:10px;top:calc(env(safe-area-inset-top,0px) + 54px);z-index:99999;background:rgba(40,10,10,.92);color:#ffd9d0;border:1px solid #a54;border-radius:12px;padding:10px 12px;font:12px/1.35 -apple-system,system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.5)';d.innerHTML='<b>⚠️ Something glitched</b> (tap to hide)<br>'+msg.replace(/[<>&]/g,'')+'<br><span style="opacity:.7">'+where+'</span>';d.onclick=()=>d.remove();document.body.appendChild(d);setTimeout(()=>d.remove(),20000);}
 window.addEventListener('error',e=>{if(!e||!e.message)return;const st=(e.error&&e.error.stack||'').split('\n').slice(0,2).join(' ').replace(/https?:\/\/[^\s)]*\//g,'');show(e.message,(window.__jobLine&&e.lineno&&/job-game/.test(e.filename||'')?window.__jobLine(e.lineno):'line '+(e.lineno||'?'))+(st?' · '+st.slice(0,140):''));});
 window.addEventListener('unhandledrejection',e=>{const r=e&&e.reason;if(!r||r.name==='AbortError')return;const m=r.message||String(r);if(/abort|rate|not_granted|capability/i.test(m+(r.code||'')))return;show(m,((r.stack||'').split('\n').slice(0,2).join(' ').replace(/https?:\/\/[^\s)]*\//g,'')).slice(0,160));});})();
function showBootErr(msg){const e=$('#err');e.innerHTML='<div style="max-width:320px;text-align:center"><div style="font-size:15px;line-height:1.45;margin-bottom:14px">'+esc(msg)+'</div><button id="errRetry" style="border:0;border-radius:14px;padding:12px 22px;font:800 15px Nunito,system-ui;background:linear-gradient(180deg,#f3cf86,#d9a54e);color:#2b1e0c">Try again</button></div>';e.style.display='grid';$('#errRetry').onclick=()=>location.reload();}
setTimeout(()=>{const L=document.getElementById('loader');if(L&&!frameStarted&&!document.getElementById('ldRetry')){const b=document.createElement('button');b.id='ldRetry';b.textContent='Taking a while… tap to try again';b.style.cssText='margin-top:14px;border:1px solid rgba(240,200,130,.4);background:rgba(240,200,130,.12);color:#f3d495;border-radius:12px;padding:9px 14px;font:800 13px Nunito,system-ui';b.onclick=()=>location.reload();const li=L.querySelector('.lIn')||L;li.appendChild(b);}},45000);
boot().catch(e=>{console.error(e);showBootErr('Something went wrong loading the game: '+(e&&e.message||e));});
})();
