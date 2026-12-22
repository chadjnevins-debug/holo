/* ================= company 76: fate is something you watch =================
   When you command fortune or trouble, the people it concerns walk to each other and do it: hand it over, say it, take it, fall ill, pack up and
   go. What changes, changes at that moment and not before. The camera stays where you left it; "Show me" on the card takes you there.
   A scene is a list of beats {o, d, to, say, fx}; whatever could not be shown still happens at the end. ================= */
const FSC={E:null,q:[]};
const FSC_D=['talk','give','take','hug','shove','hit','fall','faint','kneel','cheer','cry','point','work','run_away','leave','dance','search'];
const FSC_JOB={talk:'point',give:'highfive',take:'hold',hug:'hug',shove:'shake',hit:'practice',fall:'cry',faint:'cry',kneel:'pray',cheer:'cheer',cry:'cry',point:'point',work:'practice',run_away:'lookaround',leave:'lookaround',dance:'dance',search:'ponder'};
const fscPerson=id=>id==='job'?'job':OBJ.list.find(x=>x.alive&&x.person&&x.id===+id)||null;
function fscPos(q){return q==='job'?{x:KS.pos.x,z:KS.pos.z}:q&&q.g?{x:q.g.position.x,z:q.g.position.z}:null;}
/* the beats: what was written for the scene, plus a beat for anybody whose part in it was forgotten */
function fscPlan(scene,fx,kind){const B=[];for(const b of (Array.isArray(scene)?scene:[]).slice(0,6)){if(!b||typeof b!=='object')continue;const o=fscPerson(b.who);if(!o||(o!=='job'&&(isBaby(o)||o.spec.incarnate)))continue;let to=b.to==null||b.to===''?null:/^(fire|home|away)$/.test(b.to)?b.to:fscPerson(b.to);if(to===o)to=null;const d=FSC_D.includes(b.do)?b.do:'talk';B.push({o,d,to,say:o!=='job'&&typeof b.says==='string'?b.says.trim().slice(0,120):'',fx:[]});}
 const inv=x=>B.filter(b=>b.o===x),last=x=>{for(let i=B.length-1;i>=0;i--)if(B[i].o===x||B[i].to===x)return B[i];return null;},j=fx.job&&typeof fx.job==='object'?fx.job:null,gift=j&&(+j.coins>0||(j.gain_item&&j.gain_item.name));
 for(const p of (Array.isArray(fx.people)?fx.people:[]).slice(0,6)){const o=p&&fscPerson(p.id);if(!o||o==='job')continue;const own=inv(o),say=typeof p.says==='string'?p.says.trim().slice(0,120):'',q=Object.assign({},p);delete q.says;const tj=+p.toward_job||0;
  let b=p.leaves===true?own.find(b=>b.d==='leave'):p.dies===true||+p.sick_days>0?own.find(b=>/fall|faint/.test(b.d)):last(o);
  if(!b){b=p.leaves===true?{o,d:'leave',to:'away',say,fx:[]}:p.dies===true?{o,d:'fall',to:null,say:'',fx:[]}:+p.sick_days>0?{o,d:'faint',to:null,say,fx:[]}:p.cure===true?{o,d:'cheer',to:null,say,fx:[]}:{o,d:tj<0?'point':gift&&!B.some(b=>b.d==='give'&&b.to==='job')?'give':'talk',to:'job',say,fx:[]};B.push(b);}
  else if(say&&!own.some(b=>b.say)){(own[0]||b).say=own.length?say:b.say;}
  b.fx.push({people:[q]});}
 for(const p of (Array.isArray(fx.bonds)?fx.bonds:[]).slice(0,4)){const a=p&&fscPerson(p.a),c=p&&fscPerson(p.b);if(!a||!c||a===c||a==='job'||c==='job')continue;let b=B.slice().reverse().find(b=>(b.o===a&&b.to===c)||(b.o===c&&b.to===a));if(!b){b={o:a,d:+p.change>0?'hug':'shove',to:c,say:'',fx:[]};if(B.length<7)B.push(b);}b.fx.push({bonds:[p]});}
 if(j){let b=last('job');if(!b&&gift){b={o:'job',d:'search',to:null,say:'',fx:[]};B.push(b);}if(b)b.fx.push({job:j});}
 // whoever dies or leaves does it last
 B.sort((a,b)=>(a.d==='leave'||a.d==='fall'?1:0)-(b.d==='leave'||b.d==='fall'?1:0));return B.slice(0,8);}
function fscCan(){return running&&!S.dead&&here()&&!DRM.on&&!CAVE.on&&!((SPACE.alt||0)>6)&&!startOpen;}
/* plays it and gives back the list of what changed */
function fscPlay(P){const fx=P.fx||{};return new Promise(done=>{const parts=[];const E={k:'fate',label:'what fate sent',over:false,parts:[],ch:[],P,i:-1,st:'next',t:T,done,left:[],narr:false,t0:T};
  try{if(fx.weather)E.ch.push(...fateApply({weather:fx.weather},P.desc,P.kind));}catch(e){}
  let B=[];try{B=fscPlan(P.scene,fx,P.kind);}catch(e){softErr('fate plan',e);}E.B=B;const used=new Set();for(const b of B)for(const f of b.fx){if(f.people)used.add('p'+f.people[0].id);if(f.bonds)used.add(f.bonds[0]);if(f.job)used.add('job');}
  E.end={people:(Array.isArray(fx.people)?fx.people:[]).filter(p=>p&&!used.has('p'+p.id)),bonds:(Array.isArray(fx.bonds)?fx.bonds:[]).filter(b=>!used.has(b)),job:used.has('job')?null:fx.job,camp:fx.camp,remove_ids:fx.remove_ids};
  E.left=B.reduce((L,b)=>L.concat(b.fx),[]).concat([E.end]);mem.fateRun={t:NOW(),desc:P.desc,kind:P.kind,left:E.left};
  if(!B.length||!fscCan()){fscFinish(E);return;}
  Promise.resolve(FATE.narrating).then(()=>{E.narr=true;},()=>{E.narr=true;});if(FSC.E){FSC.q.push(E);return;}fscBegin(E);});}
function fscBegin(E){FSC.E=E;E.t0=E.t=T;E.i=-1;E.st='next';for(const b of E.B)if(b.o!=='job'&&fscOk(b.o)&&!E.parts.includes(b.o)){evOwn(E,b.o,'answering something nobody else heard');}}
function fscOk(o){return o==='job'?!S.dead&&KS.mode==='normal':!!(o&&o.alive&&!o.held&&!o.air&&!o.carried&&!(o.dying>0)&&o.life&&(!o.__ev||o.__ev===FSC.E||!EVK[o.__ev.k]||true));}
function fscGive(E,b){const L=b.fx;b.fx=[];for(const f of L){try{E.ch.push(...fateApply(f,E.P.desc,E.P.kind));}catch(e){softErr('fate beat',e);}const i=E.left.indexOf(f);if(i>=0)E.left.splice(i,1);}if(mem.fateRun)mem.fateRun.left=E.left;}
function fscFinish(E){if(E.over)return;for(const b of E.B||[])fscGive(E,b);try{const f=E.end;E.end={};if(f)E.ch.push(...fateApply(f,E.P.desc,E.P.kind));}catch(e){softErr('fate end',e);}mem.fateRun=null;E.over=true;for(const o of E.parts.slice())evRelease(o);if(FSC.E===E)FSC.E=null;try{E.done(E.ch);}catch(e){}saveSoon();if(FSC.q.length&&!FSC.E)fscBegin(FSC.q.shift());}
/* where to stand to do it */
function fscSpot(b,i){const p=fscPos(b.o);let c=b.to==='fire'?{x:CAMP.pos.x,z:CAMP.pos.z}:b.to==='home'&&b.o!=='job'?homeAnchor(b.o):b.to==='away'||b.d==='leave'||b.d==='run_away'?null:b.to?fscPos(b.to):null;
 if(!c){if(b.d==='leave'||b.d==='run_away'||b.to==='away'){if(!b.aw){const k=b.to&&b.to!=='away'?fscPos(b.to):{x:0,z:0},a=Math.atan2(p.x-k.x,p.z-k.z);let best=null;for(let t=0;t<12&&!best;t++){const q={x:p.x+Math.sin(a+Rn(-.5,.5)*(1+t*.3))*17,z:p.z+Math.cos(a+Rn(-.5,.5)*(1+t*.3))*17};if(vlOpen(q.x,q.z,.4))best=q;}b.aw=best||{x:p.x,z:p.z};}return Object.assign({r:.8},b.aw);}
  if(b.d==='search'&&b.o==='job'){if(!b.aw){for(let t=0;t<14&&!b.aw;t++){const a=Math.random()*TAU,d=Rn(2.2,4),q={x:p.x+Math.sin(a)*d,z:p.z+Math.cos(a)*d};if(vlOpen(q.x,q.z,.4))b.aw=q;}b.aw=b.aw||p;}return Object.assign({r:.6},b.aw);}return Object.assign({r:9},p);}
 const r=b.to==='fire'?2.6:b.d==='hug'?.62:1.05,a=Math.atan2(p.x-c.x,p.z-c.z)+(i||0)*.75;return {x:c.x+Math.sin(a)*(r+(i?1.4:0)),z:c.z+Math.cos(a)*(r+(i?1.4:0)),r:r+.55,c};}
const FSC_LAB={give:'bringing something to ',take:'going to take something from ',hug:'going to hug ',shove:'having it out with ',hit:'having it out with ',point:'telling off ',talk:'going to tell '};
function fscTick(dt){const E=FSC.E;if(!E||E.over)return;if(!fscCan()||T-E.t0>95){fscFinish(E);return;}E.parts=E.parts.filter(o=>{if(o.alive&&!o.held&&!o.air&&!o.carried&&o.__ev===E&&!(o.dying>0))return true;if(o.__ev===E&&o.alive)evRelease(o);return false;});
 if(!E.narr&&T-E.t0>15)E.narr=true;
 if(E.st==='next'){if(T<E.t)return;E.i++;const b=E.B[E.i];if(!b){fscFinish(E);return;}if(!fscOk(b.o)||(b.o!=='job'&&!E.parts.includes(b.o)&&(b.o.__ev||b.o.__pair||b.o.__story))){fscGive(E,b);E.t=T+.2;return;}
  if(b.o!=='job'&&!E.parts.includes(b.o))evOwn(E,b.o,'');E.st='go';E.t=T;E.goT=0;if(b.o!=='job'&&b.o.life)b.o.life.label=b.d==='leave'?'leaving':FSC_LAB[b.d]&&b.to&&(b.to==='job'||b.to.spec)?FSC_LAB[b.d]+(b.to==='job'?heirName():murFirst(b.to.spec.name||'someone')):'caught up in something';
  // somebody from the far side of the valley sets out before you called, so to speak
  if(b.o!=='job'){const s=fscSpot(b),p=b.o.g.position,d=Math.hypot(s.x-p.x,s.z-p.z);if(d>24&&!qolInView(b.o)&&s.c){for(let t=0;t<16;t++){const a=Math.atan2(p.x-s.x,p.z-s.z)+Rn(-.25,.25)*(t+1),x=s.x+Math.sin(a)*16,z=s.z+Math.cos(a)*16;if(!vlOpen(x,z,.5)||(typeof bldAt==='function'&&bldAt(x,z,.6)))continue;const y=gY(x,z);const v=(QOL.v||(QOL.v=new THREE.Vector3())).set(x,y+1.4,z).project(camera);if(v.z<1&&Math.abs(v.x)<1.1&&Math.abs(v.y)<1.1&&Math.hypot(camera.position.x-x,camera.position.z-z)<45)continue;p.set(x,y,z);break;}}}
  return;}
 const b=E.B[E.i];if(!b){fscFinish(E);return;}if(!fscOk(b.o)||(b.o!=='job'&&b.o.__ev!==E)){fscGive(E,b);E.st='next';E.t=T+.3;return;}
 // those who come later are already on their way
 for(let i=E.i+1,k=1;i<E.B.length&&k<4;i++){const n=E.B[i];if(n.o==='job'||n.o===b.o||n.o===b.to||n.o.__ev!==E||n.d==='leave'||n.d==='run_away'||n.o.seated)continue;if(E.B.slice(E.i,i).some(q=>q.o===n.o))continue;const s=fscSpot(n,k);k++;if(s.c&&Math.hypot(n.o.g.position.x-s.x,n.o.g.position.z-s.z)>1.4)evGo(n.o,s.x,s.z);else if(!n.o.target&&s.c)evFace(n.o,s.c.x,s.c.z);}
 const tp=b.to&&b.to!=='fire'&&b.to!=='home'&&b.to!=='away'?fscPos(b.to):null,op=fscPos(b.o),near=tp?Math.hypot(tp.x-op.x,tp.z-op.z):0;
 if(E.st==='go'){const s=fscSpot(b),d=Math.hypot(op.x-s.x,op.z-s.z);
  if(tp&&near<8&&!b.held){b.held=1;if(b.to==='job'){if(KS.mode==='normal'&&!KS.sleeping&&!playerChatting()&&!KS.carry){const f=b.o;clearQ();Q(...toStand(),A.fn(()=>{if(f.g)facePoint(f.g.position.clone());}),A.wait(5.5));}}else if(fscOk(b.to)&&(!b.to.__ev||b.to.__ev===E)){evOwn(E,b.to,'with '+(b.o==='job'?heirName():murFirst(b.o.spec.name||'someone')));}}
  if(b.to&&b.to.g&&b.to.__ev===E&&!b.to.target)evFace(b.to,op.x,op.z);
  if(b.o==='job'){if(!E.goT){E.goT=1;if(KS.mode==='normal'&&!KS.sleeping&&!KS.carry){clearQ();Q(...toStand(),A.walk(s.x,s.z,.25,d>9));}}if(d<s.r||T-E.t>16||(T-E.t>2&&!KS.queue.length&&!KS.cur)){if(!E.narr)return;fscAct(E,b);}return;}
  const run=d>9||b.d==='run_away';if(d>.35&&(s.r<8))evGo(b.o,s.x,s.z,run);
  const lv=b.d==='leave'||b.d==='run_away';if(lv){if(!b.said){if(!E.narr){b.o.target=null;E.t=T;return;}b.said=1;const L=b.say?clamp(b.say.length*.075+1.1,2.2,8):0;if(b.say)evSay(b.o,b.say,L);b.say='';b.w0=T+L*.6;}if(T<b.w0){b.o.target=null;evFace(b.o,KS.pos.x,KS.pos.z);return;}if(!(d<.6&&(b.d!=='leave'||!qolInView(b.o)))&&T-b.w0<(b.d==='leave'?18:9)){if(d<.6&&b.d==='leave'){b.aw=null;}return;}fscAct(E,b);return;}
  if(s.r>8||d<.45||(tp&&near<(b.d==='hug'?.95:1.5))||T-E.t>20){if(!E.narr){b.o.target=null;if(tp)evFace(b.o,tp.x,tp.z);return;}fscAct(E,b);}
  return;}
 if(E.st==='act'){if(T>E.key&&!b.given){b.given=1;fscKey(E,b);}if(T>E.until){if(b.o!=='job'&&b.o.alive&&b.o.__ev===E){try{propOff(b.o);}catch(e){}b.o.lpose=null;b.o.lifeAnim='idle';}if(b.to&&b.to.g&&b.to.__ev===E){b.to.lpose=null;b.to.lifeAnim='idle';}
   if(b.o!=='job'&&!E.B.slice(E.i+1).some(q=>q.o===b.o||q.to===b.o)&&b.o.__ev===E&&b.o.alive){E.parts=E.parts.filter(q=>q!==b.o);evRelease(b.o);}E.st='next';E.t=T+.5;}}}
/* the doing of it */
function fscAct(E,b){E.st='act';const L=b.say?clamp(b.say.length*.075+1.1,2.2,8):0;const o=b.o,tp=b.to&&b.to!=='away'?(b.to==='fire'?CAMP.pos:b.to==='home'?null:fscPos(b.to)):null;E.key=T+(b.say?Math.min(L*.7,3.4):1.1);E.until=T+Math.max(2.8,L+.7);
 if(o==='job'){if(KS.mode==='normal'&&!KS.sleeping){clearQ();Q(...toStand(),A.fn(()=>{if(tp)facePoint(new THREE.Vector3(tp.x,0,tp.z));}),A.g(FSC_JOB[b.d]||'point'));}return;}
 o.target=null;o.run=false;if(tp)evFace(o,tp.x,tp.z);const h=npcHear(o);
 if(b.d==='give'){vlProp(o,(E.P.fx&&E.P.fx.job&&+E.P.fx.job.coins>0&&!E.P.fx.job.gain_item)?'bag':'crate');o.lifeAnim='interact';}
 else if(b.d==='take'||b.d==='search')o.lifeAnim='interact';else if(b.d==='hug'){o.lifeAnim='interact';}else if(b.d==='shove')vAnim(o,'push','interact');else if(b.d==='hit')vAnim(o,Math.random()<.5?'jab':'hook','attack');
 else if(b.d==='kneel'||b.d==='cry')o.lifeAnim='crouch';else if(b.d==='cheer'){o.lifeAnim='idle';lpSet(o,'cheer');}else if(b.d==='point'){o.lifeAnim='idle';lpSet(o,'point');}else if(b.d==='work')o.lifeAnim='work';else if(b.d==='dance')o.lifeAnim='dance';else if(b.d==='faint'||b.d==='fall'){vAnim(o,'sway','idle');}else if(b.d==='leave'||b.d==='run_away'){E.key=T+.1;E.until=T+.6;}else o.lifeAnim='talk';
 if(b.say)evSay(o,b.say,L);}
/* the moment it happens */
function fscKey(E,b){const o=b.o,t=b.to,p=o==='job'?KS.pos:o.g.position;fscGive(E,b);const jr=g=>{if(KS.mode==='normal'&&!KS.sleeping&&!playerChatting()){clearQ();Q(...toStand(),A.fn(()=>{if(o.g)facePoint(o.g.position.clone());}),A.g(g));}};
 if(b.d==='give'&&o!=='job'){try{propOff(o);}catch(e){}for(let i=0;i<10;i++)emit('spark',new THREE.Vector3(p.x+Rn(-.3,.3),p.y+1.1,p.z+Rn(-.3,.3)),new THREE.Vector3(Rn(-.6,.6),Rn(.5,1.3),Rn(-.6,.6)),.8,.05,'#ffd76a',0,.95);if(t==='job')jr('nod');}
 else if(b.d==='hug'){try{hearts(5,new THREE.Vector3(p.x,p.y+1.8,p.z));}catch(e){}if(t==='job')jr('hug');}
 else if(b.d==='shove'||b.d==='hit'){sfxAt('thud',.4,new THREE.Vector3(p.x,p.y+1,p.z));if(t==='job')jr('shake');else if(t&&t.g&&t.__ev===E){vAnim(t,'hitHead','hit');const q=t.g.position,a=Math.atan2(q.x-p.x,q.z-p.z),x=q.x+Math.sin(a)*.7,z=q.z+Math.cos(a)*.7;if(vlOpen(x,z,.3)){t.target=new THREE.Vector3(x,0,z);}}}
 else if((b.d==='faint'||b.d==='fall')&&o!=='job'&&o.alive&&!(o.dying>0)){o.curA=null;try{playObj(o,'lie',true);}catch(e){}o.downT=T+9;o.upT=0;sfxAt('thud',.35,p);}
 else if(b.d==='take'&&t==='job')jr('shrug');else if(b.d==='point'&&t==='job')jr('shrug');else if(b.d==='search'&&o==='job'){for(let i=0;i<14;i++)emit('spark',new THREE.Vector3(p.x+Rn(-.4,.4),p.y+.4,p.z+Rn(-.4,.4)),new THREE.Vector3(Rn(-.5,.5),Rn(.6,1.6),Rn(-.5,.5)),1,.05,'#ffd76a',0,.95);}}
{const _uw=updWorld;updWorld=function(dt){const r=_uw.apply(this,arguments);if(FSC.E)try{fscTick(dt);}catch(e){softErr('fate scene',e);try{fscFinish(FSC.E);}catch(e2){FSC.E=null;}}
  else if(mem.fateRun&&!FSC.E&&RT>30&&!FSC.q.length&&NOW()-(mem.fateRun.t||0)>12e4){const f=mem.fateRun;mem.fateRun=null;try{for(const q of (f.left||[]))fateApply(q,f.desc,f.kind);}catch(e){}}return r;};}
/* the card: a way to go and look, only if you ask */
function fscSeeBtn(){const c=document.getElementById('fateCard');if(!c)return;let b=document.getElementById('fcSee');if(!b){b=document.createElement('button');b.id='fcSee';b.type='button';b.textContent='👀 Show me';b.style.cssText='display:block;margin:12px auto 0;border:0;border-radius:999px;padding:9px 18px;min-height:38px;font:800 14px Nunito,system-ui;background:rgba(232,194,122,.22);color:inherit';b.onclick=e=>{e.stopPropagation();const E=FSC.E,q=E&&(E.B[Math.max(0,E.i)]||E.B[0]);c.classList.remove('show');if(!q)return;try{if(q.o==='job'||(q.to==='job'))findJob();else showPerson(q.o);}catch(e){}};const t=c.querySelector('.fcTap');c.insertBefore(b,t||null);}b.style.display=FSC.E?'block':'none';}
setTimeout(()=>{try{Object.assign(window.__JOB,{FSC,fscPlan,fscPlay});}catch(e){}},0);
