/* ===================================================================================================
   42-place.js — the hand sets a building down, finished.
   The villagers go on building everything themselves, over real days. For a god who would rather not
   wait there is a switch in the list of what they build. With it on, a tap on anything gives a pale
   plate to put where the building should stand, and it stands there finished. A site that is already
   under way has "Finish it now" on its card.
   =================================================================================================== */
const QB={k:null,x:0,z:0,rot:0,ok:false,why:'',g:null,mat:null,d:null,first:0,now:0,n:0,log:[]};
Object.assign(STICKY_ARM,{bplace:1});
function qbOn(){return !!bldMem().inst;}
function qbNm(k){const n=BK[k].n.toLowerCase();return [n,(/^[aeiou]/.test(n)?'an ':'a ')+n];}
/* may it be set down at all */
function qbMay(k,c){const K=BK[k];if(!K)return 'There is no such building.';if(!K.multi&&(c.has[k]||0)>=mrHand(k,c))return 'They already have '+qbNm(k)[1]+'.';
 if(k==='home'&&!bldFounder('home',c))return 'Nobody here is without a home of their own.';return '';}
/* the same question a new building is asked, as the village asks it when room is short: tents in the way move aside, and a hillside will do where the ground before the door is level */
function qbClear(k,x,z,rot){const K=BK[k],kt=BLD.tentOk,kw=BLD.way,kh=BLD.hill;BLD.tentOk=true;BLD.way=null;BLD.hill=K&&K.hill?2.3:0;BLD.why='';let ok=false;try{ok=!!bldClear(k,x,z,rot);}catch(e){ok=false;}finally{BLD.tentOk=kt;BLD.way=kw;BLD.hill=kh;}return ok;}
/* the nearest ground to a point where it can stand, a few steps off at most */
function qbNear(k,x,z,rot,far,step){if(qbClear(k,x,z,rot))return [x,z];for(let r=step;r<=far+1e-6;r+=step)for(let i=0;i<8;i++){const a=i/8*TAU+r*.9,px=x+Math.sin(a)*r,pz=z+Math.cos(a)*r;if(qbClear(k,px,pz,rot))return [px,pz];}return null;}

/* ---------- the plate on the ground, and the bar ---------- */
function qbGhostOff(){const g=QB.g;QB.g=null;QB.mat=null;if(!g)return;try{scene.remove(g);g.traverse(m=>{if(m.geometry)m.geometry.dispose();});g.userData.mats.forEach(m=>m.dispose());}catch(e){}}
function qbGhostOn(K){qbGhostOff();const g=new THREE.Object3D(),mat=new THREE.MeshBasicMaterial({color:0x62d26f,transparent:true,opacity:.42,depthWrite:false,side:THREE.DoubleSide,toneMapped:false}),edge=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.8,depthWrite:false,toneMapped:false});
 const pl=new THREE.Mesh(new THREE.PlaneGeometry(K.w,K.d),mat);pl.rotation.x=-Math.PI/2;g.add(pl);const h=clamp(K.h||2.4,1.6,7),pg=new THREE.BoxGeometry(.14,h,.14);
 for(const [sx,sz] of [[-1,-1],[1,-1],[-1,1],[1,1]]){const p=new THREE.Mesh(pg,edge);p.position.set(sx*K.w/2,h/2,sz*K.d/2);g.add(p);}
 const dm=new THREE.Mesh(new THREE.BoxGeometry(Math.min(1.6,K.w*.3),.1,.7),edge);dm.position.set(K.doorX||0,.05,K.d/2+.55);g.add(dm);   // the side with the door
 g.userData.mats=[mat,edge];g.renderOrder=5;scene.add(g);QB.g=g;QB.mat=mat;}
function qbBar(){let b=document.getElementById('qbBar');if(b)return b;const st=document.createElement('style');
 st.textContent='#qbBar{position:fixed;left:50%;top:calc(env(safe-area-inset-top) + 70px);transform:translateX(-50%);z-index:30;display:none;align-items:center;gap:7px;max-width:94vw;padding:7px 8px 7px 13px;border-radius:22px;background:rgba(18,24,36,.88);color:#fff;font:800 12.5px Nunito,system-ui;box-shadow:0 8px 24px rgba(0,0,0,.3)}#qbBar.show{display:flex}#qbBar span{min-width:0;line-height:1.25}#qbBar button{flex:none;border:0;border-radius:999px;min-width:36px;height:34px;padding:0 12px;font:800 12.5px Nunito,system-ui;background:#fff;color:#1b2430}#qbBar #qbOk.no{opacity:.4}';
 document.head.appendChild(st);b=document.createElement('div');b.id='qbBar';b.innerHTML='<span id="qbT"></span><button id="qbR" aria-label="Turn it">↻</button><button id="qbOk">Set down</button><button id="qbX" aria-label="Not now">✕</button>';document.body.appendChild(b);
 const on=(id,fn)=>b.querySelector(id).addEventListener('click',e=>{e.stopPropagation();try{audioInit();}catch(_){}try{fn();}catch(err){softErr('place',err);}});
 on('#qbR',()=>{if(!QB.k)return;QB.rot=wrapA(QB.rot+Math.PI/4);qbAim(QB.x,QB.z);});on('#qbOk',qbDone);on('#qbX',()=>qbEnd());return b;}
function qbAim(x,z,snap){const k=QB.k;if(!k)return;const K=BK[k];let ok=qbClear(k,x,z,QB.rot);const why=BLD.why;if(!ok&&snap){const p=qbNear(k,x,z,QB.rot,9,1.5);if(p){x=p[0];z=p[1];ok=true;}}   // a tap beside good ground means the good ground
 QB.x=x;QB.z=z;QB.ok=ok;QB.why=ok?'':(MV_WHY[why]||'It cannot stand there.');
 if(QB.g){let y=0;try{y=K.drape?BLD.h0(x,z):bldFloorY(K,x,z,QB.rot).hi;}catch(e){}QB.g.position.set(x,y+.16,z);QB.g.rotation.y=QB.rot;QB.mat.color.setHex(QB.ok?0x62d26f:0xe2584f);}
 const b=qbBar();b.querySelector('#qbT').textContent=QB.first?'🏗️ Tap the ground where the '+K.n.toLowerCase()+' should stand':QB.ok?'It can stand here.':QB.why;b.querySelector('#qbOk').classList.toggle('no',!QB.ok);}
function qbEnd(){const had=!!QB.k;QB.k=null;QB.d=null;qbGhostOff();const b=document.getElementById('qbBar');if(b)b.classList.remove('show');if(had&&armed==='bplace')try{setArmed(null);}catch(e){}}

/* ---------- from the list: a plate for a new building, or the end of the work on one that is under way ---------- */
function qbStart(k){const K=BK[k];if(!K)return false;const c=bldCtx(),why=qbMay(k,c);if(why){bldTell(why);return false;}
 if(!K.multi&&(c.act[k]||0)>0){const B=bldActive().find(b=>b.k===k);if(B){if(qbFinish(B))bldTell('⚡ The '+qbNm(k)[0]+' stands finished.');return 'fin';}}
 qbEnd();try{mvEnd();}catch(e){}QB.k=k;QB.d=null;const t=controls.target;let rot=0;try{rot=Math.round(Math.atan2(camera.position.x-t.x,camera.position.z-t.z)/(Math.PI/4))*(Math.PI/4);}catch(e){}QB.rot=wrapA(rot)||0;
 // where the eye rests; if it cannot stand there, the nearest ground where it can; and if there is none in sight, the place the village itself would choose
 let x=t.x,z=t.z;const p=qbNear(k,x,z,QB.rot,44,4);if(p){x=p[0];z=p[1];}
 else{let at=null;try{at=bldFindSite(k);}catch(e){at=null;}if(at&&qbClear(k,at.x,at.z,at.rot)){x=at.x;z=at.z;QB.rot=at.rot;try{setFreecam(true);t.set(x,gY(x,z)+1,z);controls.r=Math.max(controls.r,Math.min(60,Math.max(K.w,K.d)*2.2));FREECAM.pv.set(0,0,0);}catch(e){}}}
 qbGhostOn(K);QB.first=1;qbAim(x,z);
 // the plate has to be in sight: the nearest free ground can lie a little way off, and a large plate can be wider than the view. Then look at it
 try{if(!qbSeen(K)){setFreecam(true);t.set(QB.x,gY(QB.x,QB.z)+1,QB.z);controls.r=Math.max(controls.r,Math.min(60,Math.hypot(K.w,K.d)*1.75));FREECAM.pv.set(0,0,0);}}catch(e){}
 qbBar().classList.add('show');try{setArmed('bplace');}catch(e){}return true;}
/* is the whole plate on the screen, clear of the bar at the bottom? */
function qbSeen(K){const W=innerWidth,H=innerHeight,c=Math.cos(QB.rot),s=Math.sin(QB.rot),v=qbSeen.v||(qbSeen.v=new THREE.Vector3());camera.updateMatrixWorld(true);
 for(const [a,b] of [[0,0],[-1,-1],[1,-1],[1,1],[-1,1]]){const lx=a*K.w/2,lz=b*K.d/2,x=QB.x+lx*c+lz*s,z=QB.z-lx*s+lz*c;v.set(x,gY(x,z),z).project(camera);
  const px=(v.x+1)/2*W,py=(1-v.y)/2*H;if(!(v.z<1)||px<0||px>W||py<40||py>H-120)return false;}
 return true;}
function qbDone(){const k=QB.k;if(!k||!QB.ok)return false;const why=qbMay(k,bldCtx());if(why){try{toast('🏗️ '+why);}catch(e){}qbEnd();return false;}
 if(!qbClear(k,QB.x,QB.z,QB.rot)){QB.first=0;qbAim(QB.x,QB.z);return false;}   // the ground may have changed while the plate lay there
 const x=QB.x,z=QB.z,rot=QB.rot;qbEnd();let B=null;try{B=qbBuild(k,x,z,rot);}catch(e){softErr('place',e);}return !!B;}
/* nobody is left standing in the new walls */
function qbOut(B,crew){if(B.K.open)return;try{for(const o of OBJ.list){if(!o.alive||!o.g||o.held||o.air||o.carried)continue;if(!o.person&&(!o.move||o.move==='none'))continue;const p=o.g.position;if(!bldInside(B,p.x,p.z,.35))continue;
   const w=mvOut(B,p.x,p.z);p.x=w.x;p.z=w.z;p.y=gY(w.x,w.z);o._hx=null;o.__nav=null;const l=o.person&&o.life;if(l&&l.stage==='do'&&!o.__ev&&!(crew&&l.act==='build'&&l.b===B.id))mvIdle(o);}
  if(!S.dead&&KS.mode==='normal'&&!KS.riding&&bldInside(B,KS.pos.x,KS.pos.z,.35)){const w=mvOut(B,KS.pos.x,KS.pos.z);KS.pos.x=w.x;KS.pos.z=w.z;}}catch(e){softErr('place out',e);}}
function qbBuild(k,x,z,rot){const K=BK[k],m=bldMem();if(!K)return null;let fn='';if(k==='home'){const f=bldFounder('home',bldCtx());if(!f)return null;fn=f.spec.name||'';}
 const B=bldBegin(k,fn,{at:{x:+x.toFixed(1),z:+z.toFixed(1),rot:+rot.toFixed(3)}});if(!B)return null;
 if(!K.multi&&m.ask.includes(k))m.ask=m.ask.filter(q=>q!==k);qbOut(B);
 try{sfx('thud',.8);const c=new THREE.Vector3(B.x,B.y,B.z);for(let i=0;i<26;i++)emit('puff',c.clone().add(new THREE.Vector3(Rn(-B.hw,B.hw),Rn(.1,1.2),Rn(-B.hd,B.hd))),new THREE.Vector3(Rn(-1.2,1.2),Rn(.4,1.5),Rn(-1.2,1.2)),1.2,.12,'#b8a888',0,.93);}catch(e){}
 QB.now=1;try{bldAdvance(B,B.need+1);}catch(e){softErr('place',e);}finally{QB.now=0;}
 QB.n++;QB.log.push([Math.round(T),k,B.id]);if(QB.log.length>40)QB.log.shift();BLD.log.push(['place',k,B.id]);
 try{if(!Array.isArray(m.qb))m.qb=[];m.qb.push(B.id);if(m.qb.length>4000)m.qb.splice(0,m.qb.length-4000);}catch(e){}
 saveSoon();return B;}
// its card says whose work it was
function qbMine(B){const q=bldMem().qb;return !!(B&&Array.isArray(q)&&q.includes(B.id));}
function qbFin(B){const q=bldMem().qf;return !!(B&&Array.isArray(q)&&q.includes(B.id));}   // the village began it, your hand finished it
{const _bi=bldInfo;bldInfo=function(B){const r=_bi.apply(this,arguments);try{if(r&&B&&B.stage>=5){if(qbMine(B))r.s='Set down by your hand';else if(qbFin(B))r.s='Begun by the village, finished by your hand';}}catch(e){}return r;};}
function qbFinish(B){if(!B||!BLD.byId.has(B.id)||B.stage>=5)return false;if(B.stage<3)qbOut(B,true);QB.now=2;try{bldAdvance(B,B.need+1);}catch(e){softErr('finish now',e);}finally{QB.now=0;}
 QB.n++;BLD.log.push(['finish',B.k,B.id]);try{const m=bldMem();if(B.stage>=5&&!qbMine(B)){if(!Array.isArray(m.qf))m.qf=[];m.qf.push(B.id);if(m.qf.length>4000)m.qf.splice(0,m.qf.length-4000);}}catch(e){}saveSoon();return B.stage>=5;}

/* ---------- what is said about it: the village did not build this, and nobody should say it did ---------- */
function qbSay(t){const w=QB.now;if(!w||typeof t!=='string'||!t)return t;
 if(w===1)return t.replace('The village finished the ','The god set down a finished ').replace(/^([^\w\s]\S* )?(.+?) finished (?:their|a) home and moved in/,(m,i,n)=>(i||'')+'The god set down a home for '+n+', and they moved in')
   .replace('The village built a ','The god gave the village a ').replace(/The villagers just finished building (.+?) after days of work\./,'The god just set down $1, whole and finished, out of nothing, in a moment.');
 return t.replace('The village finished the ','The god finished the ').replace(/^([^\w\s]\S* )?(.+?) finished (?:their|a) home and moved in/,(m,i,n)=>(i||'')+'The god finished the home of '+n+', and they moved in')
   .replace('The village built a ','The god finished a ').replace(/The villagers just finished building (.+?) after days of work\./,'The god just finished $1 for the villagers in a moment, with the work only begun.');}
{const _d=drama;drama=function(t){if(QB.now)arguments[0]=qbSay(t);return _d.apply(this,arguments);};}
{const _n=note;note=function(t){if(QB.now)arguments[0]=qbSay(t);return _n.apply(this,arguments);};}
{const _m=addMajor;addMajor=function(t){if(QB.now)arguments[0]=qbSay(t);return _m.apply(this,arguments);};}
{const _r=reactAI;reactAI=function(t){if(QB.now)arguments[0]=qbSay(t);return _r.apply(this,arguments);};}

/* ---------- a tap on the ground chooses the place; a drag still turns the camera, two fingers still zoom ---------- */
canvas.addEventListener('pointerdown',e=>{if(!QB.k)return;QB.d=ptrs.size>1?null:{id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now()};});
{const up=e=>{const d=QB.d;if(!QB.k){QB.d=null;return;}if(d&&d.id===e.pointerId){QB.d=null;if(e.type==='pointerup'&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<9&&performance.now()-d.t<700){const p=hitGround(e.clientX,e.clientY);if(p)try{QB.first=0;qbAim(p.x,p.z,true);}catch(err){softErr('place aim',err);}}}
  if(QB.k&&!armed)try{setArmed('bplace');}catch(_){}};   // a tap on the sky puts an armed hand away: this one stays until the bar says so
 canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);}
/* another power taken in hand ends it */
{const _sa=setArmed;setArmed=function(k){const r=_sa.apply(this,arguments);try{if(QB.k&&k&&k!=='bplace')qbEnd();}catch(e){}return r;};}

/* ---------- the switch in the list, and what the list says with it on ---------- */
function qbSheet(){const d=document.getElementById('bldPick');if(!d)return;const ip=d.querySelector('.ip'),g=d.querySelector('.g'),p=ip&&ip.querySelector('p');if(!ip||!g)return;let b=ip.querySelector('.qbs');
 if(!b){const st=document.createElement('style');st.textContent='#bldPick .qbs{display:flex;align-items:center;gap:7px;width:100%;margin:0 0 9px;padding:8px 11px;border-radius:12px;border:1px solid rgba(240,200,130,.3);background:rgba(255,255,255,.06);color:#fff;font:800 12.5px Nunito,system-ui;text-align:left}#bldPick .qbs b{font-size:16px;font-weight:400}#bldPick .qbs i{margin-left:auto;font-style:normal;font-size:11px;padding:3px 9px;border-radius:999px;background:rgba(255,255,255,.14)}#bldPick .qbs.on{border-color:#f0c86e;background:rgba(240,200,110,.24)}#bldPick .qbs.on i{background:#f0c86e;color:#2a2012}';document.head.appendChild(st);
  b=document.createElement('button');b.className='qbs';g.parentNode.insertBefore(b,g);if(p)p.dataset.t=p.textContent;
  // before the list's own answer to a tap: with the switch on, a tap sets down and asks for nothing
  d.addEventListener('click',e=>{const t=e.target&&e.target.closest&&e.target.closest('button');if(!t)return;
   if(t.classList.contains('qbs')){e.stopPropagation();try{audioInit();}catch(_){}const m=bldMem();m.inst=m.inst?0:1;saveSoon();BLD.msg='';bldSheet();return;}
   if(t.dataset.k&&qbOn()){e.stopPropagation();try{audioInit();}catch(_){}BLD.msg='';let r=false;try{r=qbStart(t.dataset.k);}catch(err){softErr('place',err);}if(r===true)d.classList.remove('open');else bldSheet();}},true);}
 const on=qbOn();b.classList.toggle('on',on);b.innerHTML='<b>⚡</b>Set it down myself, finished<i>'+(on?'ON':'OFF')+'</i>';
 if(p&&p.dataset.t)p.textContent=on?'Tap anything, then tap the ground where it should stand. It stands there finished at once, and nobody has to build it.':p.dataset.t;
 if(!on)return;const c=bldCtx();for(const q of g.querySelectorAll('button[data-k]')){const k=q.dataset.k,K=BK[k];if(!K)continue;const has=c.has[k]||0,act=c.act[k]||0,sm=q.querySelector('small');q.classList.remove('asked');
  if(!K.multi&&has>=mrHand(k,c)){q.classList.add('off');if(sm)sm.textContent='built';}else{q.classList.remove('off');if(sm)sm.textContent=!K.multi&&act?'⚡ finish it now':has?has+' built · ⚡':'⚡ set down';}}}
{const _bs=bldSheet;bldSheet=function(){_bs.apply(this,arguments);try{qbSheet();}catch(e){softErr('place list',e);}};}

/* ---------- "Finish it now" on the card of a building that is still going up ---------- */
{const _bc=bldCard;bldCard=function(B){_bc.apply(this,arguments);try{const d=document.getElementById('bldCard'),bb=d&&d.querySelector('.bless');if(!bb)return;let b=d.querySelector('.qbf');
  if(!b){b=document.createElement('button');b.className='qbf';b.style.cssText='width:100%;height:auto;min-height:42px;border:none;border-radius:12px;padding:10px;background:rgba(240,200,110,.28);color:#fff;font:800 14px Nunito,system-ui;margin-top:7px';bb.parentNode.insertBefore(b,bb.nextSibling);
   b.addEventListener('click',ev=>{ev.stopPropagation();const X=BLD.card;d.classList.remove('open');try{audioInit();}catch(_){}if(X&&BLD.byId.has(X.id))try{qbFinish(X);}catch(err){softErr('finish now',err);}});}
  b.textContent='⚡ Finish it now';b.style.display=B.stage>=5?'none':'block';}catch(e){}};}
/* ---------- a home that comes in the night, and one that goes ----------
   Whoever was asleep in the tent when the new home came gets up and goes to the new bed; whoever was asleep in a home that is torn down gets up and finds a place for the night. */
function qbUp(o){const l=o&&o.life;if(!l||l.act!=='sleep'||l.stage!=='do'||isBaby(o)||o.held||o.air||o.carried||o.__ev||o.__pair||o.__story)return false;o.lifeAnim=null;o.lifeOnce=false;o.__sy=0;mvIdle(o);return true;}
function qbToBed(B){let n=0;if(!B||B.stage<5)return n;for(const o of bldResidents(B)){const h=o.spec.home;if(!h||Math.hypot(o.g.position.x-h.x,o.g.position.z-h.z)<1.6)continue;if(qbUp(o))n++;}return n;}
{const _bf=bldFinish;bldFinish=function(B){const r=_bf.apply(this,arguments);try{qbToBed(B);}catch(e){softErr('to bed',e);}return r;};}
{const _bt=bldTear;bldTear=function(B){let R=[];try{R=B&&B.stage>=5?bldResidents(B):[];}catch(e){}const id=B&&B.id;const r=_bt.apply(this,arguments);try{for(const o of R)qbUp(o);if(id&&!BLD.byId.has(id))for(const q of [bldMem().qb,bldMem().qf]){if(!Array.isArray(q))continue;const i=q.indexOf(id);if(i>=0)q.splice(i,1);}}catch(e){softErr('torn down',e);}return r;};}
/* the plate goes away with the world it lay on */
{const _vt=vlLifeTick;vlLifeTick=function(dt){_vt.apply(this,arguments);try{if(QB.k&&!BK[QB.k])qbEnd();}catch(e){}};}

/* ---------- a walk to nowhere is no walk ----------
   A holiday's fairground has no width of its own, and the sum that places Job at its edge came out as "not a number":
   he was sent there, and stood frozen until the order ran out. The sum is mended where it is made; this is the net under it. */
{const _w=A.walk;A.walk=function(x,z){if(!isFinite(x+z)){try{softErr('walk','to nowhere');}catch(e){}arguments[0]=KS.pos.x;arguments[1]=KS.pos.z;}return _w.apply(this,arguments);};}
setTimeout(()=>{try{Object.assign(window.__JOB,{QB,qbOn,qbStart,qbAim,qbDone,qbEnd,qbBuild,qbFinish,qbClear,qbNear,qbMay,qbSheet,qbSay,qbToBed,qbUp,qbMine});}catch(e){}},0);
