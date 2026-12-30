/* ---------- brought back ----------
   Tap a grave, and the one who lies there can be brought back: as who they were, with their looks, their age on the day they died, their family and what others mean to them.
   Until now only the miracle could do it, only for whoever had died last, and it left them without a home beside a husband or wife who had been told nothing. */
const RSR={t:-1e9,busy:0,n:0};
const rsOk=gv=>!!(gv&&gv.name&&gv.spec&&typeof gv.spec==='object'&&graves().includes(gv));
{const f=lookAssign;lookAssign=function(o,spec){const c=spec&&spec.rose&&spec.outfit_color,r=f.apply(this,arguments);if(c)spec.outfit_color=c;return r;};}   // (in the clothes they are known by, also when somebody else wears that colour by now)
/* who they were on the day they died: what killed them is gone, and the years they lay there do not count */
function rsSpec(gv){const s=JSON.parse(JSON.stringify(gv.spec)),now=NOW(),gone=Math.max(0,now-(gv.t||now));s.category='person';s.name=gv.name;
 for(const k of ['life','slim','home','homeV','homeShared','homePin','ill','gy','cond','bug','due','sickUntil','woundedUntil','mis','eng','storyTag','visitor','carried','dk','dkw','ap'])delete s[k];
 if(s.law)delete s.law.in;for(const k of ['born','gb','ageT'])if(typeof s[k]==='number')s[k]=Math.min(now,s[k]+gone);   // (they are as old as they were)
 s.spared=now+60*864e5;s.risen=now;s.rose={t:now,d:gv.t||now,how:gv.by==='the god'?'god':String(gv.how||'').slice(0,60)};return s;}
/* a living person has their name (a grandchild who was named after them): the older one is told apart, and those who meant them mean them still */
function rsName(s,gv){const low=String(s.name).trim().toLowerCase(),P=people(),q=P.find(o=>String(o.spec.name||'').trim().toLowerCase()===low);if(!q&&low!==String(heirName()||'').trim().toLowerCase())return s.name;
 const old=s.name,T=x=>P.some(o=>String(o.spec.name||'').trim().toLowerCase()===x.toLowerCase());let nn=s.fam&&!old.includes(s.fam)?old+' '+s.fam:old+' Senior';for(let i=2;T(nn)&&i<9;i++)nn=old+' Senior '+i;
 for(const o of P){const x=o.spec;if(o===q)continue;if(x.widow&&x.widow.n===old)x.widow.n=nn;if(x.partner===old&&!(q&&q.spec.partner===x.name))x.partner=nn;
  if((x.mother===old||x.father===old)&&(x.born||0)<=(gv.t||0)+864e5){if(x.mother===old&&s.gender==='female')x.mother=nn;if(x.father===old&&s.gender!=='female')x.father=nn;}}
 s.name=nn;return nn;}
/* the husband or wife who is still there. Whoever has found somebody new since stays with them */
function rsMate(s){const p=s.partner,P=people();let q=P.find(o=>o.spec.partner===s.name&&(!p||o.spec.name===p))||P.find(o=>!o.spec.partner&&o.spec.widow&&o.spec.widow.n===s.name);
 if(q&&String(q.spec.name).toLowerCase()!==String(heirName()).toLowerCase()&&!isKid(q)){const x=q.spec;s.partner=x.name;x.partner=s.name;if(s.together)x.together=x.together||s.together;else s.together=x.together||NOW();if(s.wed&&!x.wed)x.wed=JSON.parse(JSON.stringify(s.wed));delete x.widow;delete x.mis;return {q,k:'back'};}
 if(p&&String(p).toLowerCase()===String(heirName()).toLowerCase())return null;const r=p&&P.find(o=>o.spec.name===p);if(p){s.partner=null;s.together=null;void(s.wed=undefined);}return r&&r.spec.partner?{q:r,k:'other'}:null;}
/* where they go tonight: home to the one they were with, a child to its mother or father, everybody else gets a place of their own as a newcomer does */
function rsHome(o,M){try{if(M&&M.k==='back'&&M.q.alive&&M.q.spec.home){homeJoin(o,M.q);return 'mate';}if(isKid(o)||isBaby(o))for(const n of famParents(o)){const p=people().find(q=>q!==o&&q.spec.name===n&&q.spec.home&&!lwIn(q));if(p){homeJoin(o,p);return 'parent';}}
  if(!o.spec.home){o.spec.homeShared=false;o.spec.homeV=0;}}catch(e){softErr('risen home',e);}return '';}
const RS_SAY={god:['You killed me. And now you bring me back?','Why did you do it? Why did you do any of it?','I am not angry. I should be. I am just… so glad to see grass.'],old:['I was so tired. I am not tired any more.','Is it morning? I feel… twenty years lighter.','I had made my peace with it. Now I have to make breakfast again.'],
 kid:['Where did everybody go?','I had the longest dream.','I want to go home now.'],any:['…It was so quiet there.','I can still hear it. The quiet.','How long was I gone?','The sun. Oh, look at the sun.','I heard someone call my name.']};
function rsRaise(gv,o0){if(!rsOk(gv)||RSR.busy)return Promise.resolve(null);RSR.busy=1;const now=NOW(),x=gv.x,z=gv.z,put=x!=null&&isFinite(x)&&isFinite(z);let s,M=null;
 try{s=rsSpec(gv);rsName(s,gv);M=rsMate(s);const rel=String(s.relationship||'');if(/^(wife|husband|partner|lover|fianc)/i.test(rel)&&people().some(q=>q.spec.relationship&&/^(wife|husband)/i.test(q.spec.relationship)))s.relationship='first '+rel.replace(/^first /i,'');}catch(e){softErr('risen',e);RSR.busy=0;return Promise.resolve(null);}
 // they come up beside the mound, on the walk, and not among the crosses
 let p=null;const baby=s.age_stage==='baby',par=baby?people().find(q=>famParents({spec:s}).includes(q.spec.name)&&!lwIn(q)):null;
 if(par)p={x:par.g.position.x+.7,z:par.g.position.z+.3};else if(put){let F=null;try{F=fnFrame(gv);}catch(e){}p=F&&isFinite(F.fx)?{x:x+F.fx*1.3,z:z+F.fz*1.3}:{x,z:z+1.3};}else p={x:CAMP.pos.x+4,z:CAMP.pos.z+4};
 const y=put?gY(x,z):0,big=RT-RSR.t>600;
 return spawnObject(s,new THREE.Vector3(p.x,0,p.z),{silent:true,landed:true}).then(o=>{RSR.busy=0;if(!o)return null;RSR.n++;RSR.t=RT;o.__fnR=1;   // (the reunion is started here, once they are on their feet)
  if(!o.life)try{npcInit(o);}catch(e){}
  // only now is the grave empty: had it gone wrong, they would still lie there
  const G=graves(),i=G.indexOf(gv);if(i>=0)G.splice(i,1);for(const g of [...EVID])if(g.userData&&g.userData.ev&&g.userData.ev.gv===gv){scene.remove(g);EVID.delete(g);}try{cemDress();}catch(e){}try{SOL.t=0;}catch(e){}
  try{const L=mem.people||[],m=L.find(q=>q.name===gv.name&&!OBJ.list.some(b=>b.id===q.id&&b.alive));if(m){m.id=o.id;m.name=s.name;}}catch(e){}
  const how=rsHome(o,M),nm=s.name,near=put&&here();
  try{if(put){sfx('thunder',.45);sfx('magic',1);for(let k=0;k<40;k++)emit('glow',new THREE.Vector3(x+Rn(-.45,.45),y+.1,z+Rn(-.7,.7)),new THREE.Vector3(Rn(-.25,.25),Rn(.5,2.6),Rn(-.25,.25)),Rn(1.2,2.6),Rn(.05,.11),'#ffe9a8',0,.985);for(let k=0;k<3;k++)emit('glow',new THREE.Vector3(x+Rn(-.2,.2),y+.45,z+Rn(-.2,.2)),new THREE.Vector3(0,Rn(.15,.4),0),Rn(.7,1.2),Rn(.4,.6),'#ffe2a0',.3,.96);for(let k=0;k<18;k++)emit('puff',new THREE.Vector3(x+Rn(-.4,.4),y+.1,z+Rn(-.7,.7)),new THREE.Vector3(Rn(-1.3,1.3),Rn(.6,1.9),Rn(-1.3,1.3)),1.1,.13,'#6b5238',0,.92);}}catch(e){}
  if(!baby&&!par)try{o.g.rotation.y=Math.atan2(p.x-(put?x:p.x-1),p.z-(put?z:p.z));if(near){npcUnsettle(o);o.curA=null;playObj(o,'lie',true);if(o.act)try{o.act.stopFading();o.act.setEffectiveWeight(1);o.act.time=Math.max(0,o.act.getClip().duration-.03);o.mixer.update(0);}catch(e){}   // (they lie there already: nobody drops down first)
   o.downT=T+1.6;o.upT=0;o.g.rotation.order='XYZ';o.__rsT=T+11;rsRun(o,M);}}catch(e){}
  const L=gv.by==='the god'?RS_SAY.god:isKid(o)?RS_SAY.kid:(gv.years||0)>=62?RS_SAY.old:RS_SAY.any;if(!baby)setTimeout(()=>{try{if(o.alive)npcSay(o,pick(Math.random()<.3?RS_SAY.any:L),4,true);}catch(e){}},4200);
  const kin=M&&M.k==='back'?M.q.spec.name+' has '+(s.gender==='female'?'her':s.gender==='male'?'him':'them')+' back.':M&&M.k==='other'?M.q.spec.name+' has been with '+M.q.spec.partner+' since.':'';
  try{addMajor('The god raised '+nm+' from the dead.');addNews('✨','A miracle: '+nm+' rose from the grave.'+(kin?' '+kin:''));addEvent('The god brought '+nm+' back from the dead, '+ago(now-(gv.t||now)).replace(/ ago$/,'')+' after '+(s.gender==='female'?'she':s.gender==='male'?'he':'they')+' died. '+(kin||'Nobody knows what to say to them yet.'));}catch(e){}
  if(M)try{if(M.k==='back'){bondAdd(M.q,o,12);bondAdd(o,M.q,8);}else bondAdd(o,M.q,-15);}catch(e){}
  // the whole village takes it in the first time; five in a row are one miracle, not five
  try{if(big){miracleAftermath('raise',new THREE.Vector3(p.x,0,p.z));setTimeout(()=>reactAI('The god just raised '+nm+' from the dead in front of everyone. They got up beside their own grave. React: this changes everything he thought about death and the god.',.4,true),3500);}else{mem.miracles=(mem.miracles||0)+1;stat('miracles');godShift(2,2);}}catch(e){}
  COL.t=-1;try{renderer.shadowMap.needsUpdate=true;}catch(e){}saveSoon();return {o,how,mate:M&&M.k};}).catch(e=>{RSR.busy=0;softErr('risen',e);return null;});}

/* the ones who loved them come running, from wherever they are; they stay and take it in for a moment */
function rsRun(o,M,n){setTimeout(()=>{try{if(!o.alive||!here())return;
  // a day's work is dropped where it lies for this
  const d={name:o.spec.name,spec:o.spec};fnMourners(d,people().filter(q=>q!==o&&q.life&&q.life.act==='work'&&!q.held&&!q.air&&!q.__ev&&!lwIn(q))).filter(q=>fnScore(q,d)>=50).slice(0,4).forEach(q=>{npcLeave(q);if(q.seated)q.seated=false;q.life.stage='idle';q.life.act=null;q.life.wait=T+2;});
  const E=evStart('reunion',{who:o});if(E){o.__rsT=T+58;if(o.life&&!o.__ev&&!o.downT&&!o.held&&!o.air){npcLeave(o);if(o.seated)o.seated=false;o.target=null;o.life.stage='idle';o.life.act=null;o.life.wait=o.__rsT;}}else if((n||0)<9)rsRun(o,M,(n||0)+1);}catch(e){softErr('reunion',e);}},n?2500:3200);}
/* whoever has just got up stands and looks round, and waits for those who are running to them */
{const f=npcResume;npcResume=function(o){const r=f.apply(this,arguments);if(o&&o.__rsT>T&&o.life){o.life.stage='idle';o.life.act=null;o.life.wait=o.__rsT;}return r;};}
{const K=EVK.reunion,f=K.tick,e=K.finish;K.tick=function(E){const w=E.w,r=f.apply(this,arguments);try{if(!E.over&&w&&w.alive&&!w.held&&!w.air&&!w.downT){let q=null,d=1e9;for(const o of E.parts){const x=Math.hypot(o.g.position.x-w.g.position.x,o.g.position.z-w.g.position.z);if(x<d){d=x;q=o;}}
   if(q&&d<16){w.target=null;evFace(w,q.g.position.x,q.g.position.z);}}}catch(x){}return r;};
 K.finish=function(E){const r=e&&e.apply(this,arguments);try{const w=E.w;if(w){w.__rsT=0;if(w.life&&w.life.stage==='idle'&&w.life.wait>T+3){w.life.wait=T+Rn(1,2);w.forcePlan='eat';const q=E.parts.find(o=>o.__fnA&&o.life);if(q)q.forcePlan='eat';}}}catch(x){}return r;};}   // (and then something to eat, together)
/* ---------- on the card of a grave, asked twice so that nobody is woken by a slip of the thumb ---------- */
function rsBtn(gv){const c=document.getElementById('fateCard'),old=document.getElementById('rsUp');if(old)old.remove();if(!c||!rsOk(gv))return;const b=document.createElement('button'),n=murFirst(gv.name);b.id='rsUp';b.className='chip glass';b.style.cssText='margin:8px 0 0 6px;pointer-events:auto;font-size:14px;padding:8px 14px;background:rgba(255,240,205,.16);color:#fbf1da;border:1px solid rgba(255,235,190,.3)';b.textContent='✨ Bring '+n+' back';let on=0;
 b.addEventListener('click',e=>{e.stopPropagation();if(!on){on=1;b.textContent='✨ Yes, bring '+n+' back to life';b.style.background='#a9791f';clearTimeout(FATE.t);FATE.t=setTimeout(()=>c.classList.remove('show'),15000);return;}b.remove();c.classList.remove('show');clearTimeout(FATE.t);try{userAct();}catch(_){}try{audioInit();}catch(_){}rsRaise(gv);});c.appendChild(b);clearTimeout(FATE.t);FATE.t=setTimeout(()=>c.classList.remove('show'),16000);}
{const f=fnCard;fnCard=function(gv){const r=f.apply(this,arguments);try{rsBtn(gv);}catch(e){softErr('grave card',e);}return r;};}
{const f=showCard;showCard=function(){try{const b=document.getElementById('rsUp');if(b)b.remove();}catch(e){}return f.apply(this,arguments);};}
/* ---------- the miracle lets one choose who ---------- */
const rsLine=g=>[g.rel&&!/^(stranger|newcomer|neighbor)$/i.test(g.rel)?esc(String(g.rel).slice(0,30)):'',typeof g.years==='number'?(g.years<1?'a baby':'aged '+g.years):'',g.by==='the god'?'struck down by you':g.how?esc(String(g.how).slice(0,40)):'',g.t?ago(NOW()-g.t):''].filter(Boolean).join(' · ');
{const f=miracle;miracle=function(k){if(k!=='raise')return f.apply(this,arguments);const G=graves().filter(rsOk).slice().reverse();if(!G.length)return;if(G.length===1){rsRaise(G[0]);return;}
  choiceSheet('✨ Raise the dead','Who comes back?',G.slice(0,60).map((g,i)=>['g'+i,'🪦',esc(g.name),rsLine(g)]),c=>{const g=G[+String(c).slice(1)];if(g)rsRaise(g);});};}
{const f=choiceSheet;choiceSheet=function(title,sub,opts){try{const o=opts&&opts.find(q=>q&&q[0]==='raise');if(o){const n=graves().filter(rsOk).length;o[3]=n>1?'Choose who comes back. '+n+' lie in the graveyard.':'Bring back '+esc(graves().filter(rsOk)[0].name)+'.';}}catch(e){}return f.apply(this,arguments);};}
/* ---------- and in the book, under the names of the gone ---------- */
{const f=renderVillage;renderVillage=function(){const r=f.apply(this,arguments);try{if(VB_TAB!=='gone')return r;const body=document.querySelector('#vbook #vbBody');if(!body)return r;body.querySelectorAll('[data-rs]').forEach(b=>{const gv=graves().slice().reverse()[+b.dataset.rs];let on=0;
   b.addEventListener('click',e=>{e.stopPropagation();if(!rsOk(gv))return;if(!on){on=1;b.textContent='✨ Yes, bring them back to life';return;}b.disabled=true;rsRaise(gv).then(q=>{if(q)try{renderVillage();}catch(_){}});});});}catch(e){softErr('book of the gone',e);}return r;};}
/* ---------- they and the others know it for a while ---------- */
function rsFacts(){const L=[],now=NOW();for(const o of people()){const r=o.spec.rose,n=o.spec.name;if(!r||now-r.t>5*864e5||!n)continue;L.push({k:'risen',key:'risen|'+n+Math.round(r.t/6e4),w:70*Math.pow(.5,(now-r.t)/(20*36e5)),t:r.t,x:n+' was dead and buried, and the god brought them back to life.',names:[n],x1:murFirst(n),fw:n,fq:[]});}return L.sort((a,b)=>b.t-a.t).slice(0,3);}
try{Object.assign(CV_TXT,{risen:[['{x} is back. {x}! I threw earth on that coffin.','I know. I was standing next to you.','What do you even say to someone?','I said good morning. It seemed safest.'],['Have you talked to {x} since?','A little. {x} remembers a quiet.','Just a quiet?','Just that. And then somebody calling.'],['If the sky can give {x} back…','Do not start.','I am only saying. There are others up there.','I know who is up there. Do not start.']]});}catch(e){}
{const f=cvFacts;cvFacts=function(){const L=f.apply(this,arguments);try{return L.concat(rsFacts());}catch(e){return L;}};}
{const f=inspectInfo;inspectInfo=function(x,y){const r=f.apply(this,arguments);try{const o=hitObj(x,y);if(r&&r.l&&o&&o.person&&o.alive&&o.spec.rose&&NOW()-o.spec.rose.t<30*864e5)r.l.push('✨ Brought back from the dead '+ago(NOW()-o.spec.rose.t)+'.');}catch(e){}return r;};}
/* ---------- what a grave keeps of someone, when very many lie there: enough to bring them back as themselves ----------
   (Of all but the latest a grave kept only the name and the looks. Whoever was brought back from one had no family and no memories, and somebody who wore a costume had none.) */
gySlim=function(s){const o={};for(const k in s)if(!/^(slim|life|heard|pivots|amb|ambD|ambR|ambt|dkw|jobFeels|home|homeV|homeShared|homePin|homeXp|hx|bonds)$/.test(k))o[k]=s[k];const B=s.bonds;if(B&&typeof B==='object'){const K=Object.keys(B).filter(k=>Math.abs(B[k])>=20).sort((a,b)=>Math.abs(B[b])-Math.abs(B[a])).slice(0,12);if(K.length){o.bonds={};for(const k of K)o.bonds[k]=B[k];}}o.slim=1;return o;};
setTimeout(()=>{try{Object.assign(window.__JOB,{RSR,rsRaise,rsSpec,rsMate,rsHome,rsName,rsBtn,rsFacts,gySlim:s=>gySlim(s)});}catch(e){}},0);
