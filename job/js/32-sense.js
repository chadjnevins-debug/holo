/* ================= a village that makes sense =================
   Babies had friends, enemies and opinions; children of twelve were smiths and led companies; every child and half the grown-ups
   wanted the very same thing and nobody could give it to them; "Job's" was written in front of things that were not his.
   Here: what a villager is and has goes by their age, wishes are their own and the player can grant them, and babies sleep in cribs. */
const SNS={t:0,fixed:0,log:[],fly:null,cribs:new Map(),cribT:0,first:0};
function snsAge(o){try{return ageOf(o);}catch(e){return 30;}}
function snsTeen(o){return !!(o&&o.spec&&o.spec.age_stage==='teen');}
/* under sixteen: a child in everything that matters. No trade, no company, no standing, no feud with a grown man */
function snsYoung(o){return !!(o&&o.spec)&&(isBaby(o)||isKid(o)||(snsTeen(o)&&snsAge(o)<16));}
function snsMinor(o){return !!(o&&o.spec)&&(isBaby(o)||isKid(o)||snsTeen(o));}
function snsWorkRole(r){return !!r&&!/^(villager|wanderer|none|child|baby)$/.test(r)&&!!(ROLE_NAME[r]||NR_INFO[r]||JBS[r]);}
function snsNote(){SNS.log.push([Math.round(RT)].concat([].slice.call(arguments)));if(SNS.log.length>60)SNS.log.shift();}

/* ---------- trades are for grown people; a lad of sixteen is an apprentice ---------- */
{const f=gpGrown;gpGrown=function(o){return f(o)&&!snsYoung(o);};}
function snsTrades(){for(const o of people()){const s=o.spec;if(!snsYoung(o))continue;if(s.ap){s.ap=null;try{const l=o.life;if(l&&/learning the trade/.test(l.label||'')){l.until=Math.min(l.until||T,T+.5);o._why=null;}}catch(e){}}
  if(snsWorkRole(s.role)){s.role0=s.role;s.role=isBaby(o)?'baby':isKid(o)?'child':'villager';o.__jb=null;SNS.fixed++;snsNote('trade off',snsAge(o));
   try{const l=o.life;if(l&&(l.act==='work'||l.act==='job')){npcLeave(o);l.stage='idle';l.act=null;o.target=null;}}catch(e){}saveSoon();}}
 /* nobody under eighteen leads a company or a faith */
 try{const G=gpMem().L||[];for(const g of G){if(!g||!g.ld)continue;const L=plWho(g.ld);if(!L||!snsTeen(L))continue;const kk=gpIsRe(g)?'grl':'gfl',M=gpMembers(g).filter(q=>!snsTeen(q));if(!M.length)continue;
   const o=M.slice().sort((a,b)=>(b.spec[kk]||0)-(a.spec[kk]||0))[0];g.ld=gpNm(o);o.spec[kk]=Math.max(o.spec[kk]||0,75);snsNote('leader');saveSoon();}}catch(e){}}

/* ---------- who somebody is to the hero, in words that are true ---------- */
const SNS_KIN=/^(wife|husband|son|daughter|brother|sister|mother|father|lover|girlfriend|boyfriend|fianc[eé]e?|grandson|granddaughter|grandmother|grandfather|uncle|aunt|cousin|nephew|niece|twin|twin brother|twin sister|rival|mentor|apprentice|stepson|stepdaughter|stepmother|stepfather|half-brother|half-sister|ex-wife|ex-husband|bride|groom|dog|cat|horse|pet)$/i;
function snsRel(o){const s=o.spec,r=String(s.relationship||'').trim();if(!r)return '';const par=famParents(o);
 if(par.length){const kind=isBaby(o)?'Baby':/daughter|girl/i.test(r)?'Daughter':/\bson\b|boy/i.test(r)?'Son':snsMinor(o)?'Child':/^f/i.test(s.gender||'')?'Daughter':'Son';return kind+' of '+par[0]+' and '+par[1];}
 if(SNS_KIN.test(r))return heirName()+'\'s '+r.toLowerCase();return r.charAt(0).toUpperCase()+r.slice(1);}

/* ---------- the lines on a villager's card, by age ---------- */
function snsFamily(o,name){if(!name)return false;const s=o.spec;if(famParents(o).includes(name))return true;const last=n=>String(n||'').trim().split(' ').slice(1).join(' ');return !!(s.fam&&last(name)&&last(name)===String(s.fam));}
function snsKidWords(o){let t={};try{t=vtr(o);}catch(e){}const w=[],teen=snsTeen(o);
 if(t.kind>.5)w.push(teen?'kind':'sweet-natured');else if(t.kind<-.45)w.push(teen?'sharp-tongued':'a little terror');
 if(t.social<-.5)w.push('shy');else if(t.social>.55)w.push('a chatterbox');
 if(t.temper>.5)w.push(teen?'moody':'quick to tears');
 if(t.work>.5)w.push(teen?'keen':'always helping');else if(t.work<-.5)w.push('a daydreamer');
 if(t.honest<-.45)w.push('tells tall tales');return w;}
function snsPals(o){const me=o,L=[],F=[];for(const q of people()){if(q===me||isBaby(q)||!snsMinor(q)||q.spec.visitor)continue;const v=bondOf(me,q);if(v>=18)L.push([q,v]);else if(v<=-25)F.push([q,v]);}
 L.sort((a,b)=>b[1]-a[1]);F.sort((a,b)=>a[1]-b[1]);return [L.slice(0,2).map(x=>x[0]),F.slice(0,1).map(x=>x[0])];}
function snsTies(o,out){const baby=isBaby(o),kid=isKid(o),teen=snsTeen(o);if(!baby&&!kid&&!teen)return out;const young=snsYoung(o),s=o.spec,R=[];
 for(const x of out){const t=String(x);
  if(/^🧭/.test(t)){if(!baby){const w=snsKidWords(o);if(w.length)R.push('🧭 '+esc(w.join(', ')));}continue;}
  if(/^🤝/.test(t)||/^⚡/.test(t)){if(!young)R.push(x);continue;}              // friends and squabbles of the young: worked out afresh below, among their own
  if(/^⚔️/.test(t)||/^🚨/.test(t)){if(!young)R.push(x);continue;}
  if(/^💭/.test(t)){if(!baby)R.push(x);continue;}
  if(/^🖤/.test(t)){if(baby)continue;if(young){const fam=graves().filter(g=>NOW()-(g.t||0)<7*864e5&&g.name&&snsFamily(o,g.name));if(fam.length)R.push('🖤 mourning '+fam.map(g=>esc(g.name)).join(', '));continue;}R.push(x);continue;}
  if(baby&&/class="amb/.test(t))continue;
  R.push(x);}
 if(young&&!baby){const [pals,foes]=snsPals(o);const at=R.findIndex(x=>/^💭/.test(String(x)));const add=[];
  if(pals.length)add.push('🤝 '+(kid?'plays with ':'friends with ')+pals.map(q=>esc(q.spec.name)).join(' and '));
  if(foes.length)add.push('⚡ '+(kid?'squabbles with ':'does not get on with ')+esc(foes[0].spec.name));
  if(add.length){if(at>=0)R.splice(at,0,...add);else R.push(...add);}}
 return R;}
{const f=tiesOf;tiesOf=function(o){let out=f.apply(this,arguments);try{if(Array.isArray(out)&&o&&o.spec)out=snsTies(o,out);}catch(e){softErr('sense ties',e);}return out;};}
/* why somebody does what they do: a baby makes up no mind */
{const f=ambWhy;ambWhy=function(o){try{if(isBaby(o))return '';if(isKid(o)&&o.life&&(o.life.stage==='idle'||!o.life.act))return '';}catch(e){}return f.apply(this,arguments);};}
/* the head of the card: what they are */
function snsHead(o){const s=o.spec,age=ageLabel(o);if(isBaby(o))return nurHead(o,age);if(isKid(o))return '🧒 Child · '+age;
 if(snsTeen(o)){if(snsAge(o)<16||!snsWorkRole(s.role))return '🎒 '+(/^f/i.test(s.gender||'')?'Girl':'Lad')+', not yet in a trade · '+age;
  const r=ROLE_NAME[s.role]||NR_INFO[s.role]||['🧑',s.role];const nm=ROLE_NAME[s.role]?ROLE_NAME[s.role][1]:String(s.role);return r[0]+' Apprentice '+String(nm).toLowerCase()+' · '+age+' · '+faithWord(villagerFaith(o));}
 return null;}
{const f=renderVillage;renderVillage=function(){const r=f.apply(this,arguments);try{if(VB_TAB==='people')for(const b of document.querySelectorAll('#vbook .vbCard [data-vact="talk"]')){const c=b.closest('.vbCard');if(!c||c.dataset.sns)continue;c.dataset.sns=1;
    const o=OBJ.list.find(q=>String(q.id)===b.dataset.id);if(!o||!o.spec)continue;const h=snsHead(o);if(h){const d=c.querySelector('.vbInfo > .dim');if(d)d.textContent=h;}
    if(isBaby(o)){const n=c.querySelector('.vbNow');if(n)n.textContent='Now: '+cribLabel(o);}}}catch(e){softErr('sense book',e);}return r;};}

/* ---------- wishes: more of them, each one's own, none that sits there for ever, and the player can grant any of them ---------- */
function snsCouple(o){const q=f57Partner(o);if(!q)return null;const f=o.spec.gender==='female'?o:q.spec.gender==='female'?q:null;return f?[f,f===o?q:o]:null;}
function snsLack(){const cnt={};for(const q of people())cnt[q.spec.role]=(cnt[q.spec.role]||0)+1;return ROLES.slice().sort((a,b)=>(cnt[a]||0)-(cnt[b]||0))[0];}
const snsRoleWord=r=>String((ROLE_NAME[r]&&ROLE_NAME[r][1])||r||'').toLowerCase();
AMBK.trade={i:'🧰',ok:o=>ambCan(o)&&!snsYoung(o)&&!isKid(o)&&o.spec.role==='villager'&&!lwIn(o)?3:0,init:()=>({}),want:o=>'a trade of '+ambHis(o)+' own',
 prog:o=>o.spec.ap?clamp(.35+(o.spec.ap.d||0)/14,0,.95):.1,won:o=>snsWorkRole(o.spec.role),lost:()=>null,plan:()=>null,why:'',say:['I want to be good at one thing.','Everybody here has work to go to but me.','Somebody will take me on. They must.'],
 win:o=>`${o.spec.name} has a trade at last, and works as a ${snsRoleWord(o.spec.role)}.`,cheer:['I have work. Real work!','Ask me what I do. Go on, ask.']};
AMBK.coin={i:'🪙',ok:o=>ambGrown(o)&&o.spec.cls===0&&!lwIn(o)?2.2:0,init:o=>({c:Math.round(clsCoin(o))}),want:()=>'never to count pennies again',
 prog:(o,a)=>clamp(.1+(clsCoin(o)-(a.c||0))/50,0,.95),won:o=>o.spec.cls>=1,lost:()=>null,plan:(o,a,act)=>Math.random()<.4?'work':null,why:'to put something by',say:['One good season. That is all I ask.','I am done being the one who goes without.','A little put by. Just a little.'],
 win:o=>`${o.spec.name} is not poor any more.`,cheer:['Look at that. Coins that stay.','I can breathe now.']};
AMBK.free={i:'🔓',ok:o=>ambCan(o)&&lwIn(o)?7:0,init:()=>({}),want:()=>'to walk free again',prog:()=>.2,won:o=>!lwIn(o),lost:()=>null,plan:()=>null,why:'',say:['I count the days.','Let me out and I will mend it.','The sky is a small square from in here.'],
 win:o=>`${o.spec.name} walks free again.`,cheer:['Air! Open air!','I will not waste it.']};
AMBK.child={i:'🍼',ok:o=>{if(!ambGrown(o)||isElder(o)||lwIn(o))return 0;const c=snsCouple(o);if(!c||c[0].spec.due)return 0;let e=false;try{e=f57Elig(c[0],c[1]);}catch(x){}return e&&f57Kids(c[0],c[1])<2?2.4:0;},
 init:o=>{const c=snsCouple(o);return c?{n:f57Kids(c[0],c[1])}:null;},want:()=>'a child of their own',prog:o=>{const c=snsCouple(o);return c&&c[0].spec.due?.85:.15;},
 won:(o,a)=>{const c=snsCouple(o);return !!c&&(!!c[0].spec.due||f57Kids(c[0],c[1])>(a.n||0));},lost:o=>f57Partner(o)?null:'It was not to be.',plan:()=>null,why:'',say:['The house is too quiet.','We have room for one more.','I keep making things too small for us.'],
 win:o=>`${o.spec.name} is going to have the child ${ambHe(o)} hoped for.`,cheer:['We are going to be three!','I have to tell everyone.'],lose:(o,a,why)=>`${o.spec.name} had hoped for a child. ${why}`,sad:['Another time. Maybe.']};
AMBK.voice={i:'👂',ok:o=>ambCan(o)&&!o.spec.visitor&&villagerFaith(o)>-10?(isKid(o)?1.5:.55):0,init:()=>({}),want:o=>'to hear the god speak to '+ambHim(o)+', just once',prog:(o,a)=>a.g?1:.1,won:(o,a)=>!!a.g,lost:(o,a)=>NOW()-(a.t||0)>SNS_FADE?'In the end '+ambHe(o)+' stopped listening for it.':null,plan:()=>null,why:'',
 say:['Would it know my name?','I would not need an answer. Only the voice.','They say it speaks to some.'],win:o=>`You spoke to ${o.spec.name}. ${ambCap(ambHe(o))} had waited to hear that voice.`,cheer:['It KNOWS me!','It spoke. To me!']};
Object.assign(AMB_ACT,{coin:['work']});
/* the wish to see the valley from the sky, and the wish to be answered, never ended by themselves, so in the end nearly everybody had one of the two.
   Now they are rarer, they fade after some days if nothing comes of them, and the first time a village opens most of the old ones are let go */
const SNS_FADE=6*864e5;
{const K=AMBK.sky,f=K.ok;K.ok=o=>{const v=f(o);return v>0?v*.38:0;};K.lost=(o,a)=>NOW()-(a.t||0)>SNS_FADE?'In the end '+ambHe(o)+' stopped looking up.':null;K.lose=(o,a,why)=>`${o.spec.name} used to want to see the valley from the sky. ${why}`;}
{const K=AMBK.heard,f=K.ok,g=K.lost;K.ok=o=>{const v=f(o);return v>0?v*.45:0;};K.lost=(o,a)=>g(o,a)||(NOW()-(a.t||0)>SNS_FADE?'Nothing ever came.':null);}
function snsThin(k,keep,min){const L=people().filter(o=>o.spec.amb&&o.spec.amb.k===k&&!o.spec.amb.g);if(L.length<=min)return 0;let n=0;L.sort((a,b)=>hashStr((a.spec.name||'')+k)-hashStr((b.spec.name||'')+k));const kp=Math.max(min,Math.round(L.length*keep));
 L.forEach((o,i)=>{const s=o.spec;if(i<kp){s.amb.t=NOW()-Math.random()*2*864e5;return;}s.amb=null;s.ambR=NOW()+Math.random()*5*36e5;n++;});snsNote('thinned',k,n,L.length);return n;}
function snsSkyThin(){if(mem.sns13)return;mem.sns13=1;snsThin('sky',.16,8);snsThin('heard',.3,8);saveSoon();}
/* a wish come true is seen and heard at once, not a minute later when its turn comes round */
function snsWinNow(o){try{const a=o&&o.alive&&o.spec.amb,K=a&&AMBK[a.k];if(K&&K.won(o,a)){ambWin(o);return true;}}catch(e){softErr('wish',e);}return false;}
function snsGlow(o,n){try{const at=o.g.position;for(let i=0;i<(n||14);i++)emit('spark',at.clone().add(new THREE.Vector3(Rn(-.5,.5),Rn(.3,2.2),Rn(-.5,.5))),new THREE.Vector3(Rn(-.2,.2),Rn(.5,1.2),Rn(-.2,.2)),Rn(.8,1.4),.07,'#ffe39a',0,.95);sfxAt('magic',.4,at.clone());}catch(e){}}
function snsFace(a,b){try{a._yawT=Math.atan2(b.g.position.x-a.g.position.x,b.g.position.z-a.g.position.z);}catch(e){}}
/* what granting does, kind by kind: the real thing in the world, never just a tick in a list */
const SNS_GRANT={
 home:o=>{o.spec.homeLvl=3;o.spec.homeXp=0;return true;},
 love:(o,a)=>{const q=ambWho(a.w);if(!q||q.spec.partner||o.spec.partner||!wdCan(o)||!wdCan(q)||wdKin(o,q))return false;o.spec.partner=q.spec.name;q.spec.partner=o.spec.name;o.spec.together=q.spec.together=NOW();bondAdd(o,q,30);snsFace(o,q);snsFace(q,o);
   try{for(const x of [o,q])for(let i=0;i<5;i++)emit('heart',x.g.position.clone().add(new THREE.Vector3(Rn(-.2,.2),1.7,Rn(-.2,.2))),new THREE.Vector3(Rn(-.3,.3),Rn(.5,.9),Rn(-.3,.3)),Rn(1.3,2),Rn(.07,.12));}catch(e){}return true;},
 friends:o=>{const C=people().filter(q=>q!==o&&ambCan(q)&&!q.spec.visitor&&q.spec.name!==o.spec.partner&&(isKid(o)?snsMinor(q):!snsYoung(q))).map(q=>[q,ambMut(o,q)-Math.hypot(q.g.position.x-o.g.position.x,q.g.position.z-o.g.position.z)*.25]).sort((x,y)=>y[1]-x[1]).slice(0,3);
   for(const [q] of C){const need=34-ambMut(o,q);if(need>0)bondAdd(o,q,Math.ceil(need));}return C.length>=3;},
 master:(o,a)=>{a.n=30;return true;},
 sky:(o,a)=>snsFly(o),
 heard:(o,a)=>{a.g=1;return true;},
 remember:(o,a)=>{a.n=4;return true;},
 peace:(o,a)=>{const q=ambWho(a.w);if(!q)return false;const need=17-ambMut(o,q);if(need>0)bondAdd(o,q,Math.ceil(need));snsFace(o,q);snsFace(q,o);try{lpSet(q,'bow');q.__lpEnd=T+3;}catch(e){}return true;},
 trade:o=>{const s=o.spec;let r=(s.ap&&s.ap.r)||s.role0&&snsWorkRole(s.role0)&&s.role0||snsLack();if(!hlFits(o,r))r=ROLES.concat(['teacher','storyteller']).find(k=>hlFits(o,k)&&(ROLES.includes(k)||NR[k]))||r;void(s.ret=undefined);s.role=r;s.ap=null;o.__jb=null;return true;},
 coin:o=>{const s=o.spec;s.coin=Math.round(clsCoin(o)+90);s.cls=1;s.clt=NOW();s.clm=1;return true;},
 rise:o=>{const s=o.spec;s.coin=Math.round(Math.max(clsCoin(o)+160,230));s.cls=Math.max(2,s.cls||0);s.clt=NOW();s.clm=1;return true;},
 free:o=>{const I=lwIn(o),c=I&&lwCase(I.c);if(c){c.god='pardon';if(I.k==='held')c.st='cold';}lwRelease(o,'pardon');return true;},
 child:o=>{const c=snsCouple(o);if(!c||c[0].spec.due)return false;f57Decide(c[0],c[1],true);return true;},
 lead:(o,a)=>{const g=gpGet(a.g);if(!g||gpOf(o,gpIsRe(g))!==g)return false;const kk=gpIsRe(g)?'grl':'gfl';g.ld=gpNm(o);o.spec[kk]=Math.max(o.spec[kk]||0,80);return true;},
 voice:o=>{closeSheets();startTalk(o);return 'talk';}};
function snsGrant(o){const s=o&&o.spec,a=s&&s.amb,K=a&&AMBK[a.k],G=a&&SNS_GRANT[a.k];if(!K||!G||!o.alive)return false;if(o.held||o.air){toast('Set '+ambHim(o)+' down first.');return false;}let r=false;
 try{r=G(o,a);}catch(e){softErr('grant',e);}if(!r){if(a.k!=='sail'&&a.k!=='sea')toast('That cannot be given just now.');return false;}snsNote('grant',a.k);
 if(r==='talk')return true;try{stat('wishGranted');}catch(e){}try{s.faith=clamp(villagerFaith(o)+8,-100,100);}catch(e){}
 if(r==='later')return true;snsGlow(o);if(!snsWinNow(o))setTimeout(()=>snsWinNow(o),2500);saveSoon();return true;}
/* the player speaks to the one who longed to be spoken to */
{const f=sendMsg;sendMsg=function(text){try{const o=TALKTO.o,a=o&&o.alive&&o.spec.amb;if(a&&a.k==='voice'&&!a.g&&String(text||'').trim()){a.g=1;setTimeout(()=>snsWinNow(o),9000);}}catch(e){}return f.apply(this,arguments);};}

/* ---------- lifted into the sky: the hand takes them up over the valley, round once, and sets them down where they stood ---------- */
function snsFly(o){if(SNS.fly&&SNS.fly.o.alive&&SNS.fly.o.air&&SNS.fly.o.air.wish)return false;const p=o.g.position;try{npcLeave(o);}catch(e){}o.target=null;if(o.life){o.life.stage='do';o.life.act='rest';o.life.label='high above the valley';o.life.until=T+30;}
 o.air={v:new THREE.Vector3(),sx:0,sz:0,thrown:false,wish:{t:0,x:p.x,z:p.z,a0:Math.random()*TAU,yaw:o.g.rotation.y}};SNS.fly={o};snsGlow(o,10);return 'later';}
function snsFlyStep(o,dt){const w=o.air.wish,p=o.g.position;w.t+=dt;const UP=3.2,RND=6.5,DN=3.4,H=13,R=5.5,t=w.t,ez=x=>x*x*(3-2*x);
 let h,k;if(t<UP){k=ez(t/UP);h=H*k;}else if(t<UP+RND){k=1;h=H+Math.sin((t-UP)*1.3)*.5;}else{k=1-ez(clamp((t-UP-RND)/DN,0,1));h=H*k;}
 const u=clamp((t-UP*.5)/(RND+UP*.5),0,1),ang=w.a0+ez(u)*TAU,r=R*Math.sin(Math.PI*clamp((t-UP*.4)/(RND+UP*.6+DN*.5),0,1));
 p.x=w.x+Math.cos(ang)*r-Math.cos(w.a0)*0;p.z=w.z+Math.sin(ang)*r;p.y=gY(p.x,p.z)+h;o.g.rotation.y=ang+Math.PI/2;o.g.rotation.x=0;o.g.rotation.z=Math.sin(t*1.1)*.12*k;
 try{if(!w.pose&&o.model){w.pose=1;playObj(o,'cheer');}}catch(e){}
 if(Math.random()<dt*9)try{emit('spark',p.clone().add(new THREE.Vector3(Rn(-.3,.3),Rn(0,1),Rn(-.3,.3))),new THREE.Vector3(0,-.4,0),.9,.05,'#fff3c4',0,.96);}catch(e){}
 if(t>UP+.8&&!w.won){w.won=1;try{const a=o.spec.amb;if(a&&a.k==='sky'){a.g=1;a.h=6;}}catch(e){}if(here()&&Math.random()<.9)try{npcSay(o,pick(['I can see EVERYTHING!','The whole valley! The whole world!','Higher! No… this is high enough!']),3.2,true);}catch(e){}}
 if(t>=UP+RND+DN){p.x=w.x;p.z=w.z;o.air=null;o.g.rotation.z=0;npcResume(o,1);o.g.rotation.y=w.yaw;SNS.fly=null;snsWinNow(o);saveSoon();}}
{const f=npcPhys;npcPhys=function(o,dt){if(o.air&&o.air.wish&&!o.held){try{snsFlyStep(o,dt);}catch(e){softErr('wish flight',e);o.air=null;try{npcResume(o,1);}catch(x){}}return;}return f.apply(this,arguments);};}

/* ---------- the Grant button, on the wish itself in the village book ---------- */
(function(){const st=document.createElement('style');st.textContent='.ambL .ambG{position:relative;margin-left:8px;border:0;border-radius:11px;padding:3px 10px;font:800 11.5px Nunito,system-ui;background:linear-gradient(180deg,#ffe9a8,#f3c552);color:#5a4210;box-shadow:0 1px 3px rgba(90,60,0,.25);vertical-align:1px}.ambL .ambG::after{content:"";position:absolute;inset:-9px -8px}.ambL .ambG:active{transform:scale(.95)}';document.head.appendChild(st);})();
{const f=ambLine;ambLine=function(o){let h=f.apply(this,arguments);try{const a=o.spec.amb;if(h&&a&&SNS_GRANT[a.k]&&!a.g)h=h.replace('<span class="ambB">',`<button class="ambG" data-wish="${o.id}">✨ Grant</button><span class="ambB">`);}catch(e){}return h;};}
document.addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('.ambG[data-wish]');if(!b)return;e.stopPropagation();const o=OBJ.list.find(q=>String(q.id)===b.dataset.wish&&q.alive);if(!o)return;
 const k=o.spec.amb&&o.spec.amb.k;if(snsGrant(o)&&k!=='voice'){closeSheets();try{showPerson(o);if(k==='sky'&&o.air&&o.air.wish){controls.r=Math.max(controls.r,13);SNS.fol={o,t:RT,T:T};}}catch(x){}}},true);
/* a wish for the sky that you granted: the view rises with them, until you slide it away yourself */
function snsFollow(dt){const f=SNS.fol;if(!f)return;const o=f.o;if(!o.alive||controls.lastTouch>f.T+.6||(!o.air&&!f.w&&(f.end=f.end||RT)&&RT-f.end>1.2)||RT-f.t>(f.w?25:40)){SNS.fol=null;return;}
 const p=o.g.position,t=controls.target;if(CAM17.go&&RT-f.t<3)CAM17.go.set(p.x,p.y+1,p.z);else{const k=Math.min(1,dt*3.2);t.x+=(p.x-t.x)*k;t.z+=(p.z-t.z)*k;}}
{const f=freeTick;freeTick=function(dt){const fo=SNS.fol,y0=controls.target.y,r=f.apply(this,arguments);if(fo&&r){try{controls.target.y=y0+(fo.o.g.position.y+1-y0)*Math.min(1,dt*3.2);}catch(e){}}return r;};}   // (the free view otherwise keeps its eye on the ground)
{const f=updObjects;updObjects=function(dt){const r=f.apply(this,arguments);try{if(SNS.fol)snsFollow(dt);}catch(e){SNS.fol=null;}return r;};}

/* ---------- cribs: every baby has one. In a house it stands by the beds, at a tent or a cabin by the door under a little hood.
   The baby sleeps in it at night and for its naps, and sits on the blanket beside it the rest of the day ---------- */
const CRIB_COL=['#9cc7e8','#f2b3c6','#f3e2a0','#b6e0b0','#cdb7ea','#f6c9a0'];
function cribGeo(seed,hood,cloth){const k=bldKit(seed||7),W='#b98d5a',D='#8f6a42',o={s:5};
 for(const x of [-.21,.21])for(const z of [-.44,.44])k.box(.05,.5,.05,x,0,z,D,o);
 k.box(.42,.06,.88,0,.16,0,W,o);k.box(.38,.05,.84,0,.22,0,'#f1ece0',o);
 for(const x of [-.215,.215]){k.box(.035,.035,.9,x,.455,0,W,o);for(let i=0;i<7;i++)k.box(.022,.24,.022,x,.22,-.36+i*.12,W,o);}
 k.box(.46,.34,.035,0,.16,-.455,W,o);k.box(.46,.2,.035,0,.16,.455,W,o);
 k.box(.36,.022,.4,0,.27,.18,cloth,o);k.box(.22,.035,.12,0,.27,-.31,'#fbf8f0',o);
 if(hood){k.box(.52,.03,.26,0,.7,-.36,cloth,o);k.box(.52,.5,.03,0,.22,-.485,cloth,o);for(const x of [-.25,.25])k.box(.03,.44,.24,x,.27,-.36,cloth,o);}
 const b=k.bk.values().next().value,g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(b.pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(b.nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(b.col,3));g.computeBoundingSphere();return g;}
/* whose baby, under which roof, and so where the crib and the day blanket are (the family rules are those the homes already used) */
function cribPlan(b,P,cnt){const n=famParents(b),par=q=>q!==b&&!isBaby(q)&&!isKid(q)&&n.includes(q.spec.name)&&q.spec.home;let p=P.find(q=>par(q)&&n.includes(q.spec.partner))||P.find(par);   // two people of one name: the one whose partner is the other parent
 if(!p&&!n.length&&/^(son|daughter|child)$/i.test(b.spec.relationship||'')){const w=bnMomOf(b)||rtnSpouse();if(!w||!w.spec.home)return null;p=w;}
 if(!p&&b.spec.fam)p=P.find(q=>!isBaby(q)&&!isKid(q)&&q.spec.fam===b.spec.fam&&q.spec.home);
 if(!p&&!b.spec.visitor){let bd=1e12;for(const q of P){if(isBaby(q)||isKid(q)||!q.spec.home||q.spec.visitor)continue;const d=(q.spec.home.x-b.g.position.x)**2+(q.spec.home.z-b.g.position.z)**2;if(d<bd){bd=d;p=q;}}}if(!p)return null;
 const rec=homeRec(p),i=cnt.get(rec||p)||0;cnt.set(rec||p,i+1);
 if(rec){const Y=YD.L.find(y=>y.rec===rec);if(!Y)return null;return nurYard(Y,i);}
 const h=p.spec.home,B=bldHoused(p)&&BLD.byId.get(+p.spec.homeShared.slice(1));
 if(B&&B.stage>=5&&B.k==='home'){const H=NUR_IN[i%4],c=bldWorld(B,H[0],H[1]),Q=NUR_AT[i%4],d=bldWorld(B,Q[0],Q[1]);return {c,d,rot:Math.atan2(B.sin,B.cos)+H[2],dr:Math.atan2(B.sin,B.cos)+Q[2],hood:0,key:'b'+B.id+':'+i};}
 {const hs=p.spec.homeShared;if(!hs||(typeof hs==='string'&&!/^[bo]\d+$/.test(hs)))return null;}   // a tent that is not up yet: the crib comes with it
 const hr=Math.atan2(-h.x,-h.z),hc={x:h.x+(i?-.45:.45),z:h.z+.35},hs2=i?-.52:.52;return {c:hc,d:{x:hc.x+Math.cos(hr)*hs2,z:hc.z-Math.sin(hr)*hs2},rot:hr,hood:1,key:'h'+Math.round(h.x*5)+','+Math.round(h.z*5)+':'+i};}
/* asleep at night, and at nap time: every baby keeps its own hours, a little off the others' */
function cribSleepy(b){const r=routine(),hr=r.hr,o=((hashStr(String(b.spec.name||'')+'nap')%50)-25)/60;if(r.ph==='night'||hr>=19.3+o||hr<r.wake+.6+o)return true;return (hr>=9.6+o&&hr<10.5+o)||(hr>=12.9+o&&hr<14.7+o)||(hr>=16.6+o&&hr<17.1+o);}
function cribLabel(o){if(o.held||o.carried)return 'in somebody\'s arms';if(o.air)return 'up in the air';return nurWord(o);}
function cribDrop(id){const C=SNS.cribs.get(id);if(!C)return;SNS.cribs.delete(id);try{if(C.m.parent)C.m.parent.remove(C.m);C.m.geometry.dispose();}catch(e){}}
function cribMove(b,to,C,now){const c=b.g.position;if(!C.mv)c.y=gY(c.x,c.z);const far=Math.hypot(c.x-to.x,c.z-to.z);if(far<.04)return true;const seen=!now&&(homeSeen(c.x,c.z)||homeSeen(to.x,to.z));
 if(seen&&far>1.15)return false;                                         // a long way, in plain sight: when nobody looks
 if(seen&&running){C.mv={t:0,x0:c.x,z0:c.z,x1:to.x,z1:to.z};return true;}   // a short way: lifted over, as a mother would
 C.mv=null;c.x=to.x;c.z=to.z;c.y=gY(to.x,to.z);b._hx=null;b.target=null;return true;}
function cribSync(){const P=people(),cnt=new Map(),live=new Set();
 for(const b of P){if(!isBaby(b)||!b.alive)continue;const chair=bbKind(b.spec)!=='new',o=typeof b.spec.homeShared==='string'&&/^o\d+$/.test(b.spec.homeShared);if(o)continue;let pl=null;try{pl=cribPlan(b,P,cnt);}catch(e){softErr('crib plan',e);}if(!pl)continue;live.add(b.id);
  let C=SNS.cribs.get(b.id),fresh=false;if(C&&C.key!==pl.key&&!(b.held||b.air||b.carried)&&!(RT<(SNS.open||0))&&(homeSeen(C.m.position.x,C.m.position.z)||homeSeen(pl.c.x,pl.c.z)))continue;   // the family has moved: crib and child follow when nobody is looking, not before one's eyes
  if(C&&C.key!==pl.key){cribDrop(b.id);C=null;b.__crib=null;}
  if(!C){const cloth=CRIB_COL[hashStr(String(b.spec.name||'')+b.id)%CRIB_COL.length],m=new THREE.Mesh(nurGeo(b,pl,cloth,chair),bldMat('wall'));m.castShadow=true;m.receiveShadow=true;m.userData.crib=1;scene.add(m);C={m,key:pl.key,b,cloth,chair};SNS.cribs.set(b.id,C);fresh=RT<(SNS.open||0);}
  if(C.chair!==chair){C.chair=chair;const g=C.m.geometry;C.m.geometry=nurGeo(b,pl,C.cloth,chair);g.dispose();}       // two days old: the high chair comes out
  C.b=b;C.pl=pl;C.m.position.set(pl.c.x,gY(pl.c.x,pl.c.z),pl.c.z);C.m.rotation.y=pl.rot;
  if(b.held||b.air||b.carried||b.downT||b.__pair||b.__ev){b.__crib=null;C.mv=null;continue;}
  const sleepy=!chair||cribSleepy(b),at={x:pl.c.x+Math.sin(pl.rot)*CRIB_AT,z:pl.c.z+Math.cos(pl.rot)*CRIB_AT},c=b.g.position;
  if(b.__crib&&!C.mv&&Math.hypot(c.x-at.x,c.z-at.z)>.45)b.__crib=null;       // put somewhere else in the meantime: not in the crib any more
  const in0=!!b.__crib;
  if(b.__tod){if(sleepy)nurBack(b);continue;}                                // up on its feet just now: it comes back to its chair by itself
  if(sleepy){if(in0||cribMove(b,at,C,fresh))b.__crib={rot:pl.rot,x:at.x,z:at.z};}
  else if(cribMove(b,pl.d,C,fresh&&!in0))b.__crib=null;
  if(!!b.__crib!==in0)try{babyTick(b);}catch(e){}}
 for(const id of [...SNS.cribs.keys()])if(!live.has(id)){const C=SNS.cribs.get(id);if(C&&C.b)C.b.__crib=null;cribDrop(id);}}
const CRIB_AT=.2,CRIB_UP=.3;
/* the body's own turn would sit a baby up again every moment: in the crib it lies */
{const f=npcTick0;npcTick0=function(o,dt){const r=f.apply(this,arguments);if(o.__crib&&o.lifeAnim==='sit'&&nurNaps(o))o.lifeAnim='lie';return r;};}
{const f=homeBabies;homeBabies=function(){try{cribSync();}catch(e){softErr('cribs',e);try{f.apply(this,arguments);}catch(x){}}};}
{const f=babyTick;babyTick=function(o){const c=o.__crib;if(!c||o.held||o.air||o.carried){if(c)o.__crib=null;try{if(o.life&&SNS.cribs.has(o.id))o.life.label=cribLabel(o);}catch(e){}return f.apply(this,arguments);}const z=nurNaps(o);o.target=null;o.t=6;o.lifeAnim=z?'lie':'sit';try{playObj(o,o.lifeAnim);}catch(e){}o._yawT=c.rot;o.g.rotation.y=c.rot;try{if(o.life)o.life.label=z?'asleep in the crib':'awake in the crib';}catch(e){}};}
/* every frame, only for the babies there are: carried over to the crib in a little arc, and lying ON the mattress */
{const f=updObjects;updObjects=function(dt){f.apply(this,arguments);try{nurFrame(dt);}catch(e){softErr('nursery',e);}if(!SNS.cribs.size)return;try{for(const C of SNS.cribs.values()){const b=C.b;if(!b||!b.alive||!b.model)continue;const k=b.model.scale.y||1;
    if(C.mv){const m=C.mv;if(b.held||b.air||b.carried){C.mv=null;}else{m.t=Math.min(1,m.t+dt/.9);const e=m.t*m.t*(3-2*m.t),p=b.g.position;p.x=m.x0+(m.x1-m.x0)*e;p.z=m.z0+(m.z1-m.z0)*e;p.y=gY(p.x,p.z)+Math.sin(Math.PI*e)*.5;b.target=null;if(m.t>=1){C.mv=null;p.y=gY(p.x,p.z);}}}
    const up=b.held||b.air||b.carried?0:b.__crib?CRIB_UP:nurSits(b,C)?NUR_UP:nurBk(b)?NUR_BK:0;if(up||C.up){const cur=C.up||0,v=Math.abs(up-cur)<.01?up:cur+(up-cur)*Math.min(1,dt*5);C.up=v;b.model.position.y=.03*k+(b.__lieY||0)*.12*k+v;}}}catch(e){softErr('crib frame',e);}};}

/* two more wishes: a child's, and one the sea can grant */
function snsPeer(o){let b=null,bv=-99;for(const q of people()){if(q===o||isBaby(q)||!ambCan(q)||q.spec.visitor||snsMinor(q)!==snsMinor(o)||isKid(q)!==isKid(o))continue;const m=ambMut(o,q);if(m>bv){bv=m;b=q;}}return [b,bv];}
AMBK.pal={i:'🧸',ok:o=>ambCan(o)&&snsMinor(o)&&!isBaby(o)&&snsPeer(o)[0]&&snsPeer(o)[1]<30?3.2:0,init:()=>({}),want:()=>'a best friend',prog:o=>clamp((snsPeer(o)[1]+10)/40,0,1),won:o=>snsPeer(o)[1]>=30,lost:()=>null,
 plan:(o,a,act)=>Math.random()<.35?'social':null,aim:o=>snsPeer(o)[0],why:'looking for somebody to play with',say:['Do you want to be friends?','I know a good hiding place. Want to see?','Nobody ever picks me.'],
 win:o=>`${o.spec.name} has a best friend now: ${snsPeer(o)[0]?snsPeer(o)[0].spec.name:'somebody'}.`,cheer:['We are best friends. For ever!','I have a best friend!']};
AMBK.sail={i:'⛵',ok:o=>{try{return ambGrown(o)&&BCH.ok&&!bchCold()&&!lwIn(o)?.35+(rtnH(o,'sea')||0)*.9:0;}catch(e){return 0;}},init:()=>({}),want:()=>'to sail out on the sea, just once',prog:(o,a)=>a.g?1:.1,
 won:(o,a)=>{if(o.__sea){a.g=1;return false;}return !!a.g;},lost:(o,a)=>NOW()-(a.t||0)>SNS_FADE?'The boats went out without '+ambHim(o)+'.':null,plan:()=>null,why:'',say:['What is out there, past the point?','I have never once left the shore.','One day I will take a boat out.'],
 win:o=>`${o.spec.name} has been out on the open sea at last.`,cheer:['I sailed! I really sailed!','The whole sea, and me on it!']};
Object.assign(AMB_ACT,{pal:['social','stroll','play','kidplay']});
const SNS_DREAM=['doctor','teacher','builder','fisher','cook','guard','musician','smith','baker','actor','gardener','athlete'];
AMBK.dream={i:'🌟',ok:o=>ambCan(o)&&snsYoung(o)&&!isBaby(o)&&!o.spec.dream?2.4:0,init:o=>({r:SNS_DREAM[hashStr(String(o.spec.name||'')+'dream')%SNS_DREAM.length]}),want:(o,a)=>'to be '+snsA(snsRoleWord(a.r))+' when '+ambHe(o)+' grows up',
 prog:(o,a)=>a.g?1:clamp(snsAge(o)/16,.05,.9),won:(o,a)=>!!a.g,lost:(o,a)=>snsYoung(o)?null:'In the end '+ambHe(o)+' grew out of it.',plan:()=>null,why:'',say:['When I am big, you will see.','I practise every day. In secret.','I already know what I am going to be.'],
 win:(o,a)=>`You promised ${o.spec.name} that ${ambHe(o)} will be ${snsA(snsRoleWord(a.r))} one day. ${ambCap(ambHe(o))} will hold you to it.`,cheer:['It is promised!','When I am big. You will SEE!']};
AMBK.sea={i:'🐚',ok:o=>{try{return ambCan(o)&&snsMinor(o)&&!isBaby(o)&&BCH.ok&&!bchCold()?2:0;}catch(e){return 0;}},init:()=>({}),want:()=>'a day at the sea',prog:(o,a)=>a.g?1:.1,won:(o,a)=>{try{if(bchAt(o))a.g=1;}catch(e){}return !!a.g;},
 lost:(o,a)=>NOW()-(a.t||0)>SNS_FADE?'The summer went by.':null,plan:()=>null,why:'',say:['Can we go to the sea? Please?','I want to find the biggest shell.','Is the water cold? I do not care.'],win:o=>`${o.spec.name} got ${ambHis(o)} day at the sea.`,cheer:['The SEA!','Look how far it goes!']};
function snsA(w){return (/^[aeiou]/i.test(w)?'an ':'a ')+w;}
SNS_GRANT.dream=(o,a)=>{o.spec.dream=a.r;a.g=1;return true;};
SNS_GRANT.sea=o=>{let ok=false;try{ok=bchTell(o,'beach',[]);}catch(e){softErr('grant sea',e);}if(!ok)toast(o.spec.name+' cannot go to the sea just now.');return ok?'later':false;};
/* a promise kept: grown up, the child takes up the very trade */
function snsDreams(){for(const o of people()){const s=o.spec,r=s.dream;if(!r||snsYoung(o)||isKid(o)||isBaby(o))continue;if(s.role!=='villager'||lwIn(o)||o.held||o.air){if(s.role!=='villager'&&s.role!=='child')void(s.dream=undefined);continue;}
  void(s.dream=undefined);if(!snsWorkRole(r)||!hlFits(o,r))continue;s.role=r;s.ap=null;o.__jb=null;try{drama(s.name+' always said '+ambHe(o)+' would be '+snsA(snsRoleWord(r))+'. Today '+ambHe(o)+' started.',true,(ROLE_NAME[r]||NR_INFO[r]||['🌟'])[0]);}catch(e){}snsNote('dream',r);saveSoon();}}
SNS_GRANT.pal=o=>{const q=snsPeer(o)[0];if(!q)return false;const need=32-ambMut(o,q);if(need>0)bondAdd(o,q,Math.ceil(need));snsFace(o,q);snsFace(q,o);return true;};
SNS_GRANT.sail=o=>{let ok=false;try{ok=bchTell(o,'sail',[]);}catch(e){softErr('grant sail',e);}if(!ok)toast(o.spec.name+' cannot put to sea just now: wait for fair weather, and till '+ambHe(o)+' is free.');return ok?'later':false;};

/* the slow turn: once when a village opens, and now and then */
function snsSlow(){const P=people();if(!P.length)return;snsTrades();try{snsDreams();}catch(e){softErr('dream',e);}for(const o of P)if(snsYoung(o)){const s=o.spec;if(s.gf||s.gr){s.gf=null;s.gfl=0;s.gr=null;s.grl=0;}if(isBaby(o)&&s.amb)s.amb=null;}
 if(!SNS.first){SNS.first=1;try{snsSkyThin();}catch(e){softErr('sky wish',e);}}}
{const f=updObjects;updObjects=function(dt){const r=f.apply(this,arguments);if(RT>SNS.t&&running&&WORLDOK.ready){SNS.t=RT+9;try{snsSlow();}catch(e){softErr('sense',e);}}return r;};}

/* ---------- Job does not start a remark over the last words of a villager: he lets them finish, a few seconds at most.
   When you have just spoken to him he answers at once, as before ---------- */
const SNSQ={x:null,t:0,f:null,n:0};
function snsVoiceBusy(){try{if(SPK.cur&&SPK.cur.spec)return true;const w=spkWho();return !!(w&&w!=='job'&&w.spec);}catch(e){return false;}}
function snsSayTick(){const x=SNSQ.x;if(!x){clearInterval(SNSQ.t);SNSQ.t=0;return;}if(snsVoiceBusy()&&performance.now()<x.exp)return;SNSQ.x=null;clearInterval(SNSQ.t);SNSQ.t=0;try{SNSQ.f.call(null,x.t,x.opts);}catch(e){softErr('say later',e);}}
{const f=say;SNSQ.f=f;say=function(t,opts){try{if(t&&VOICE.on&&!(opts&&opts.silent)&&!(T-lastUser<12||RT-TALK.chatT<25)&&snsVoiceBusy()){SNSQ.x={t,opts,exp:performance.now()+4000};SNSQ.n++;if(!SNSQ.t)SNSQ.t=setInterval(snsSayTick,120);return;}   // one remark waits; a newer one takes its place
   if(SNSQ.x){SNSQ.x=null;}}catch(e){}return f.apply(this,arguments);};}

/* ================= friendships take far less room =================
   Every villager used to keep a number for every other villager, including a stored "nothing yet" for each newcomer,
   and the numbers of people long gone. With a few hundred people that was half of the whole save, and it grew with the square of the village.
   Now: whoever comes from here on is a stranger to everyone until something really happens between them, and "nothing yet" is not written down.
   The old hands keep every feeling they have for each other, exactly as it was. The dead are remembered by those who loved them. ================= */
const BND={ep:0,i:0,nT:0,names:null,graves:null,miss:new Map(),drop:0,soft:60,log:[]};
function bndEp(){if(BND.ep)return BND.ep;try{if(memLoaded&&mem){if(!mem.bnd13)mem.bnd13=NOW();BND.ep=mem.bnd13;}}catch(e){}return BND.ep;}
function bndNew(o){const s=o.spec;if(s.nw)return true;const ep=bndEp();return !!(ep&&o.created&&o.created>ep);}
bondOf=function(a,b){const s=a.spec;if(!s.bonds)s.bonds={};const k=b.spec.name||('#'+b.id),v=s.bonds[k];if(v!=null)return v;
 if(bndNew(a)||bndNew(b))return 0;                                                         // strangers: nothing, and nothing written down
 const h=hashStr([a.spec.name,b.spec.name].sort().join('|'));return s.bonds[k]=Math.round(((h%1000)/1000)*75-28);};   // the old hands, as ever
bondAdd=function(a,b,d){if(!(d===d))return;const k=b.spec.name||('#'+b.id),k2=a.spec.name||('#'+a.id),va=bondOf(a,b),vb=bondOf(b,a);a.spec.bonds[k]=clamp(va+d,-100,100);b.spec.bonds[k2]=clamp(vb+d,-100,100);};
function bndKeepers(o){const s=o.spec,K=new Set();try{if(s.partner)K.add(s.partner);if(s.widowOf)K.add(s.widowOf);if(s.ap&&s.ap.n)K.add(s.ap.n);if(s.amb&&s.amb.w)K.add(s.amb.w);for(const p of famParents(o))K.add(p);for(const r of (s.rivals||[]))if(typeof r==='string')K.add(r);}catch(e){}return K;}
function bndSlim(o){const B=o.spec.bonds;if(!B)return 0;const now=NOW(),N=BND.names,G=BND.graves,oNew=bndNew(o);let soft=null,n=0;
 for(const k in B){const v=B[k];if(typeof v!=='number'||v!==v){delete B[k];n++;continue;}
  const q=N.get(k);
  if(!q){if(BND.safe.has(k))continue;
   if(G.has(k)){if(v>=25||now-G.get(k)<10*864e5)continue;delete B[k];n++;continue;}              // the dead: those who loved them keep them
   const key=o.id+'|'+k,m=BND.miss.get(key);if(m==null){BND.miss.set(key,RT);continue;}if(RT-m<600)continue;   // nowhere to be found for ten minutes of play: gone for good
   BND.miss.delete(key);delete B[k];n++;continue;}
  if(BND.miss.size)BND.miss.delete(o.id+'|'+k);
  if(oNew||bndNew(q)){if(Math.abs(v)<.5){delete B[k];n++;continue;}(soft||(soft=[])).push(k);}
  const t=v*10;if(Math.abs(t-Math.round(t))>1e-6)B[k]=Math.floor(t+Math.random())/10;}            // one decimal is plenty (rounded fairly, so slow feelings still grow)
 if(soft&&soft.length>BND.soft){const K=bndKeepers(o);soft.sort((x,y)=>Math.abs(B[x])-Math.abs(B[y]));let over=soft.length-BND.soft;for(const k of soft){if(over<=0)break;if(K.has(k))continue;delete B[k];over--;n++;}}
 return n;}
function bndTidy(){if(!WORLDOK.ready||WORLDOK.loading||MX.fail||WX.fail||(WORLDOK.pending&&WORLDOK.pending.length)||!memLoaded||!bndEp())return;
 if(!BND.names||RT>BND.nT){BND.nT=RT+20;const N=new Map();for(const o of OBJ.list)if(o.alive&&o.person)N.set(o.spec.name||('#'+o.id),o);BND.names=N;
  const G=new Map();for(const g of graves())if(g&&g.name)G.set(g.name,Math.max(G.get(g.name)||0,g.t||0));BND.graves=G;
  const S0=new Set(['Job']);try{if(S.name)S0.add(S.name);const h=heirName();if(h)S0.add(h);}catch(e){}BND.safe=S0;
  if(BND.miss.size>4000){for(const [k,t] of BND.miss)if(RT-t>1800)BND.miss.delete(k);}}
 const P=OBJ.list.filter(o=>o.alive&&o.person);if(!P.length)return;let n=0;for(let i=0;i<Math.min(30,P.length);i++){const o=P[BND.i++%P.length];try{n+=bndSlim(o);}catch(e){softErr('bonds',e);}}
 if(n)BND.drop+=n;}
{const f=updObjects;let t=0;updObjects=function(dt){const r=f.apply(this,arguments);try{if(running&&RT>t){t=RT+2.5;bndTidy();}}catch(e){softErr('bond tidy',e);}return r;};}

/* ---------- room for a far bigger village ----------
   The cloud gives the whole game 100 MB. A villager's record is now small enough that thousands fit, and the copies adapt:
   the whole-day copies (three, as before) give way one by one only when a single copy of the village passes 11, 13 and 16 MB,
   so the live save and the village copies always have room. The villagers' own files are refreshed less often once there are many of them. */
function kpRoomDays(S){return S<11e6?3:S<13e6?2:S<16e6?1:0;}
kpDay=async function(){if(!KP.days){const q=await withTO(kpRef('days').get(),12000);if(!q)return;const d=q.exists?q.data():null;KP.days=d&&d.d&&typeof d.d==='object'?JSON.parse(JSON.stringify(d.d)):{};}
 const world=JSON.parse(JSON.stringify(worldLive()));let S=0;try{S=bytesOf(JSON.stringify(world));}catch(e){}const D=kpRoomDays(S);
 let L=['0','1','2'].map(k=>[k,KP.days[k]&&KP.days[k].at||0]).sort((a,b)=>a[1]-b[1]);
 const have=L.filter(x=>x[1]>0);
 while(have.length>D){const k=have.shift()[0],was=KP.days[k];delete KP.days[k];await svSet(kpRef('days'),{d:KP.days});   // no room for this many any more: the oldest gives its room back
  try{for(let i=0;i<(was&&was.n||0);i++)await svSet(kpRef('day'+k+'-'+i),{t:NOW(),i,n:0,h:'',gone:1});}catch(e){}svNote('day copy retired',k);}
 if(!D)return;
 const newest=have.length?have[have.length-1][1]:0;if(Date.now()-newest<20*36e5)return;
 const free=['0','1','2'].filter(k=>!KP.days[k]);const k=have.length<D&&free.length?free[0]:have[0][0];
 const b=JSON.parse(JSON.stringify(mem));b.world=world;for(const x of ['worldX','worldM','memX'])delete b[x];
 if(KP.days[k]){delete KP.days[k];await svSet(kpRef('days'),{d:KP.days});}
 const r=await kpPut('day'+k+'-',b,160);KP.days[k]={at:Date.now(),t:NOW(),n:r.n,h:r.h,born:mem.born||null,ppl:pplIn(b.world)};await svSet(kpRef('days'),{d:KP.days});svNote('day copy',k,r.n);};
{const f=mxPlan;mxPlan=function(spill,live,maxId){const d0=MX.dirty,r=f.apply(this,arguments);
  try{const st=MX.stored;if(!d0&&MX.dirty&&st&&st.parts>8&&!MX.fail){let same=st.ids.size===MX.ids.size;if(same)for(const id of MX.ids)if(!st.ids.has(id)){same=false;break;}
    if(same&&NOW()-MX.freshT<Math.min(1800e3,300e3+45e3*(st.parts-8)))MX.dirty=0;}}catch(e){}return r;};}
