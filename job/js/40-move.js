/* ===================================================================================================
   40-move.js — the hand picks a building up and sets it down somewhere else.
   A "Move it" button on a building's card. A pale plate shows where it would stand: a tap on the ground
   chooses the place, and the small bar at the top turns it, sets it down, or leaves it where it was.
   Whoever is inside goes with it, whoever lives there keeps their bed, tents in the way are moved
   as they are for a new building, and nobody is left standing in a wall.
   =================================================================================================== */
const MV={B:null,x:0,z:0,rot:0,ok:false,why:'',g:null,mat:null,d:null,t:0,n:0,log:[]};
Object.assign(STICKY_ARM,{bmove:1});
const MV_WHY={edge:'That is off the edge of the land.',water:'Too close to the water.',camp:'That is the camp\'s own ground.',town:'Something of the village stands there.',tent:'A tent stands there.',grave:'There are graves there.',object:'Something stands there.',scenery:'A tree, a rock or a bush is in the way.',building:'Too close to another building.',slope:'The ground is too steep there.',fore:'The capitol needs open ground before its doors.'};

/* ---------- may it be moved just now, and may it stand there ---------- */
function mvBusy(B){
 try{for(const E of [VLF.ev,...VLF.games])if(E&&!E.over&&(E.B===B||(E.c&&bldInside(B,E.c.x,E.c.z,2))))return 'They are in the middle of something there.';}catch(e){}
 try{if((SPT.M||SPT.call)&&SPT.B===B)return 'Not while a match is on.';}catch(e){}
 try{for(const o of people())if(o.__ev&&!o.__ev.over&&bldInside(B,o.g.position.x,o.g.position.z,.5))return 'They are in the middle of something there.';}catch(e){}
 try{const F=FAM57.busy;if(F&&F.d&&bldInside(B,F.d.x,F.d.z,3))return 'A baby is being born in there.';}catch(e){}
 return '';}
/* the same question a new building is asked, with the building itself out of the way and tents allowed to move */
function mvClear(B,x,z,rot){const i=BLD.list.indexOf(B);if(i<0)return false;const kt=BLD.tentOk,kw=BLD.way;BLD.list.splice(i,1);bldGridDel(B);BLD.tentOk=true;BLD.way=null;BLD.why='';let ok=false;
 try{ok=!!bldClear(B.k,x,z,rot);}catch(e){ok=false;}finally{BLD.list.splice(i,0,B);bldGridAdd(B);BLD.tentOk=kt;BLD.way=kw;}return ok;}

/* ---------- the move itself ---------- */
function mvIn(O,x,z,m){const dx=x-O.x,dz=z-O.z,lx=dx*O.cos-dz*O.sin,lz=dx*O.sin+dz*O.cos;return Math.abs(lx)<O.hw+m&&Math.abs(lz)<O.hd+m?[lx,lz]:null;}
function mvPt(O,B,p,m){if(!p||!isFinite(p.x+p.z))return false;const l=mvIn(O,p.x,p.z,m);if(!l)return false;const w=bldWorld(B,l[0],l[1]);p.x=w.x;p.z=w.z;return true;}
function mvIdle(o){const l=o.life;if(!l)return;try{npcLeave(o);}catch(e){}if(o.seated)o.seated=false;l.stage='idle';l.act=null;l.wait=T+1;o.target=null;o.__nav=null;}
/* just outside the nearest wall */
function mvOut(B,x,z){const [lx,lz]=bldLocal(B,x,z),ex=B.hw+1-Math.abs(lx),ez=B.hd+1-Math.abs(lz);let nx=lx,nz=lz;if(ex<ez)nx=(lx<0?-1:1)*(B.hw+1);else nz=(lz<0?-1:1)*(B.hd+1);return bldWorld(B,nx,nz);}
function mvApply(B,x,z,rot){if(!B||!BLD.byId.has(B.id)||!B.g)return false;
 const O={x:B.x,z:B.z,cos:B.cos,sin:B.sin,hw:B.hw,hd:B.hd,rot:B.rot},P=people(),tag='b'+B.id,seen=new Set(),ride=[];
 for(const o of OBJ.list){if(!o.alive||!o.g||o.held||o.air||o.carried)continue;const p=o.g.position,l=mvIn(O,p.x,p.z,.05);if(l){ride.push([o,l,p.y-heightAt(p.x,p.z)]);seen.add(p);}}
 const jl=!S.dead&&KS.mode==='normal'&&!KS.riding?mvIn(O,KS.pos.x,KS.pos.z,.05):null,rid=new Set(ride.map(r=>r[0]));
 // whoever was on the way to it, or had a place at it, starts the day's next thing afresh
 for(const o of P){if(rid.has(o)||o.__ev)continue;const l=o.life;if(!l)continue;const mine=((l.act==='build'||l.act==='bgo')&&l.b===B.id)||(l.bw===B.id&&((l.place&&mvIn(O,l.place.x,l.place.z,1.5))||(Array.isArray(l.rs)&&l.rs.some(s=>s&&mvIn(O,s.x,s.z,1.6))))),aims=!o.__story&&!o.__pair&&o.target&&isFinite(o.target.x+o.target.z)&&mvIn(O,o.target.x,o.target.z,.6);if(mine||aims)mvIdle(o);}
 // the record, the measures and the drawing
 const pOld=new THREE.Vector3(B.x,B.y,B.z);bldDispose(B);bldGridDel(B);
 B.rec[2]=B.x=+x.toFixed(1);B.rec[3]=B.z=+z.toFixed(1);B.rec[4]=B.rot=+rot.toFixed(3);B.cos=Math.cos(B.rot);B.sin=Math.sin(B.rot);
 const K=B.K,f=bldFloorY(K,B.x,B.z,B.rot);B.y=f.hi+.06;B.dip=Math.max(.4,f.hi-f.lo+.5);if(K.drape){B.y=BLD.h0(B.x,B.z);B.dip=.4;}
 B.walls=null;B.__fc=null;B.__sw=null;B.__spOk=null;
 const k=bldKit(B.seed);try{bldBase(k,B);K.make(k,B);}catch(e){softErr('bld move '+B.k,e);}
 B.g=bldMeshes(B,k);B.g.position.set(B.x,B.y,B.z);B.g.rotation.y=B.rot;B.g.userData.noGrass=true;scene.add(B.g);bldShow(B);bldGridAdd(B);
 try{if(B.k==='farm')fdCropMake(B);}catch(e){}
 try{const Z=[],n=Math.max(1,Math.round(K.w/3));for(let i=0;i<n;i++){const w=bldWorld(B,(i+.5)/n*K.w-B.hw,0);Z.push([new THREE.Vector3(w.x,0,w.z),B.hd+.9]);}clearGrass(Z);}catch(e){}
 const dr=B.rot-O.rot;
 // the beds of those who live there, and of a household that will come back to it
 for(const o of P){const s=o.spec,h=s&&s.home;if(!h||h.isVector3||seen.has(h))continue;if(s.homeShared===tag||mvIn(O,h.x,h.z,.3)){seen.add(h);if(mvPt(O,B,h,2)){h.x=+h.x.toFixed(2);h.z=+h.z.toFixed(2);}o.__hrT=0;}}
 try{const rs=mem.pol&&mem.pol.rs;if(rs&&rs.was)for(const n in rs.was){const w=rs.was[n];if(w&&w[2]===tag){const q={x:w[0],z:w[1]};if(mvPt(O,B,q,2)){w[0]=+q.x.toFixed(2);w[1]=+q.z.toFixed(2);}}}}catch(e){}
 // everybody and everything inside rides along, and keeps doing what it was doing
 const fix=v=>{if(!v||typeof v!=='object'||seen.has(v)||typeof v.x!=='number'||typeof v.z!=='number')return;seen.add(v);mvPt(O,B,v,1.6);};
 for(const [o,l,dy] of ride){const p=o.g.position,w=bldWorld(B,l[0],l[1]);p.x=w.x;p.z=w.z;p.y=heightAt(w.x,w.z)+dy;o._hx=null;o.__nav=null;o.g.rotation.y+=dr;if(typeof o._yawT==='number')o._yawT+=dr;
  fix(o.target);const lf=o.life;if(lf)for(const key in lf){const v=lf[key];if(v&&typeof v==='object'&&!v.isVector3){fix(v);if(v.face)fix(v.face);if(Array.isArray(v))for(const s of v)if(s&&typeof s==='object'&&!s.g){fix(s);if(s.face)fix(s.face);}}}}   // (the stops of a round are a list)
 if(jl){const w=bldWorld(B,jl[0],jl[1]);KS.pos.x=w.x;KS.pos.z=w.z;KS.yaw+=dr;if(typeof KS.yawT==='number')KS.yawT+=dr;}
 try{for(const q of [KS.cur,...KS.queue])if(q&&q.t==='walk')mvPt(O,B,q,.6);}catch(e){}   // and where he was walking to, if that was in the house
 // nobody is left standing inside the walls at the new place
 if(!K.open){for(const o of OBJ.list){if(!o.alive||!o.g||rid.has(o)||o.held||o.air||o.carried)continue;if(!o.person&&(!o.move||o.move==='none'))continue;const p=o.g.position;if(!bldInside(B,p.x,p.z,.35))continue;
   const w=mvOut(B,p.x,p.z);p.x=w.x;p.z=w.z;p.y=gY(w.x,w.z);o._hx=null;o.__nav=null;if(o.person&&o.life&&o.life.stage==='do'&&!o.__ev)mvIdle(o);}
  if(!jl&&!S.dead&&KS.mode==='normal'&&!KS.riding&&bldInside(B,KS.pos.x,KS.pos.z,.35)){const w=mvOut(B,KS.pos.x,KS.pos.z);KS.pos.x=w.x;KS.pos.z=w.z;}}
 // tents that stood where it now stands move aside, as they do for a new building
 try{const mv=bldShiftTents(B);if(mv.length)addNews('⛺',mv.join(' and ')+' moved '+(mv.length>1?'their tents':'the tent')+' to make room for the '+K.n.toLowerCase()+'.');}catch(e){}
 try{RTN.hT=0;RTN.jT=0;}catch(e){}try{SOL.t=0;}catch(e){}try{homeBabies();}catch(e){}COL.t=-1;try{renderer.shadowMap.needsUpdate=true;}catch(e){}
 try{sfx('thud',.8);for(const c of [pOld,new THREE.Vector3(B.x,B.y,B.z)])for(let i=0;i<22;i++)emit('puff',c.clone().add(new THREE.Vector3(Rn(-B.hw,B.hw),Rn(.1,1.2),Rn(-B.hd,B.hd))),new THREE.Vector3(Rn(-1.2,1.2),Rn(.4,1.5),Rn(-1.2,1.2)),1.2,.12,'#b8a888',0,.93);}catch(e){}
 try{drama('The god picked up '+bldName(B)+' and set it down in another place.',true,'🏗️');}catch(e){}
 MV.n++;MV.log.push([Math.round(T),B.k,B.id,ride.length]);if(MV.log.length>40)MV.log.shift();BLD.log.push(['move',B.k,B.id]);saveSoon();return true;}

/* ---------- the plate on the ground, and the bar ----------
   The plate is an Object3D and not a Group: a Group that stands still in the scene is taken for something solid. */
function mvGhostOff(){const g=MV.g;MV.g=null;MV.mat=null;if(!g)return;try{scene.remove(g);g.traverse(m=>{if(m.geometry)m.geometry.dispose();});g.userData.mats.forEach(m=>m.dispose());}catch(e){}}
function mvGhostOn(B){mvGhostOff();const K=B.K,g=new THREE.Object3D(),mat=new THREE.MeshBasicMaterial({color:0x62d26f,transparent:true,opacity:.42,depthWrite:false,side:THREE.DoubleSide,toneMapped:false}),edge=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.8,depthWrite:false,toneMapped:false});
 const pl=new THREE.Mesh(new THREE.PlaneGeometry(K.w,K.d),mat);pl.rotation.x=-Math.PI/2;g.add(pl);const h=clamp(K.h||2.4,1.6,7),pg=new THREE.BoxGeometry(.14,h,.14);
 for(const [sx,sz] of [[-1,-1],[1,-1],[-1,1],[1,1]]){const p=new THREE.Mesh(pg,edge);p.position.set(sx*K.w/2,h/2,sz*K.d/2);g.add(p);}
 const dg=new THREE.BoxGeometry(Math.min(1.6,K.w*.3),.1,.7),dm=new THREE.Mesh(dg,edge);dm.position.set(K.doorX||0,.05,K.d/2+.55);g.add(dm);   // the side with the door
 g.userData.mats=[mat,edge];g.renderOrder=5;scene.add(g);MV.g=g;MV.mat=mat;}
function mvBar(){let b=document.getElementById('mvBar');if(b)return b;const st=document.createElement('style');
 st.textContent='#mvBar{position:fixed;left:50%;top:calc(env(safe-area-inset-top) + 70px);transform:translateX(-50%);z-index:30;display:none;align-items:center;gap:7px;max-width:94vw;padding:7px 8px 7px 13px;border-radius:22px;background:rgba(18,24,36,.88);color:#fff;font:800 12.5px Nunito,system-ui;box-shadow:0 8px 24px rgba(0,0,0,.3)}#mvBar.show{display:flex}#mvBar span{min-width:0;line-height:1.25}#mvBar button{flex:none;border:0;border-radius:999px;min-width:36px;height:34px;padding:0 12px;font:800 12.5px Nunito,system-ui;background:#fff;color:#1b2430}#mvBar #mvOk.no{opacity:.4}';
 document.head.appendChild(st);b=document.createElement('div');b.id='mvBar';b.innerHTML='<span id="mvT"></span><button id="mvR" aria-label="Turn it">↻</button><button id="mvOk">Set down</button><button id="mvX" aria-label="Leave it where it was">✕</button>';document.body.appendChild(b);
 const on=(id,fn)=>b.querySelector(id).addEventListener('click',e=>{e.stopPropagation();try{audioInit();}catch(_){}try{fn();}catch(err){softErr('move',err);}});
 on('#mvR',()=>{if(!MV.B)return;MV.rot=wrapA(MV.rot+Math.PI/4);mvAim(MV.x,MV.z);});on('#mvOk',mvDone);on('#mvX',()=>mvEnd());return b;}
function mvSame(){const B=MV.B;return !!B&&Math.abs(MV.x-B.x)<.06&&Math.abs(MV.z-B.z)<.06&&Math.abs(wrapA(MV.rot-B.rot))<.01;}
function mvAim(x,z){const B=MV.B;if(!B)return;MV.x=x;MV.z=z;const same=mvSame();MV.ok=same||mvClear(B,x,z,MV.rot);MV.why=MV.ok?'':(MV_WHY[BLD.why]||'It cannot stand there.');
 if(MV.g){let y=0;try{y=B.K.drape?BLD.h0(x,z):bldFloorY(B.K,x,z,MV.rot).hi;}catch(e){}MV.g.position.set(x,y+.16,z);MV.g.rotation.y=MV.rot;MV.mat.color.setHex(MV.ok?0x62d26f:0xe2584f);}
 const b=mvBar();b.querySelector('#mvT').textContent=same?'🏗️ Tap the ground where it should stand':MV.ok?'It can stand here.':MV.why;b.querySelector('#mvOk').classList.toggle('no',!MV.ok||same);}
function mvStart(B){if(!B||!BLD.byId.has(B.id))return false;const why=mvBusy(B);if(why){try{toast('🏗️ '+why);}catch(e){}return false;}
 mvEnd(true);MV.B=B;MV.rot=B.rot;MV.d=null;mvGhostOn(B);mvAim(B.x,B.z);mvBar().classList.add('show');try{setArmed('bmove');}catch(e){}return true;}
function mvEnd(){const had=!!MV.B;MV.B=null;MV.d=null;mvGhostOff();const b=document.getElementById('mvBar');if(b)b.classList.remove('show');if(had&&armed==='bmove')try{setArmed(null);}catch(e){}}
function mvDone(){const B=MV.B;if(!B)return false;if(!BLD.byId.has(B.id)){mvEnd();return false;}if(mvSame()){mvEnd();return false;}if(!MV.ok)return false;
 const why=mvBusy(B);if(why){try{toast('🏗️ '+why);}catch(e){}return false;}if(!mvClear(B,MV.x,MV.z,MV.rot)){mvAim(MV.x,MV.z);return false;}   // the ground may have changed while the plate lay there
 const x=MV.x,z=MV.z,rot=MV.rot;mvEnd();let ok=false;try{ok=mvApply(B,x,z,rot);}catch(e){softErr('move',e);}return ok;}

/* a tap on the ground chooses the place; a drag still turns the camera, two fingers still zoom */
canvas.addEventListener('pointerdown',e=>{if(!MV.B)return;MV.d=ptrs.size>1?null:{id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now()};});
{const up=e=>{const d=MV.d;if(!MV.B){MV.d=null;return;}if(d&&d.id===e.pointerId){MV.d=null;if(e.type==='pointerup'&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<9&&performance.now()-d.t<700){const p=hitGround(e.clientX,e.clientY);if(p)try{mvAim(p.x,p.z);}catch(err){softErr('move aim',err);}}}
  if(MV.B&&!armed)try{setArmed('bmove');}catch(_){}};   // a tap on the sky puts an armed hand away: this one stays until the bar says so
 canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);}
/* another power taken in hand ends it */
{const _sa=setArmed;setArmed=function(k){const r=_sa.apply(this,arguments);try{if(MV.B&&k&&k!=='bmove')mvEnd();}catch(e){}return r;};}
/* the building went while the plate lay there */
{const _vt=vlLifeTick;vlLifeTick=function(dt){_vt.apply(this,arguments);try{if(MV.B&&RT>MV.t){MV.t=RT+1;if(!BLD.byId.has(MV.B.id)||S.dead)mvEnd();}}catch(e){}};}

/* ---------- the button on a building's card ---------- */
{const _bc=bldCard;bldCard=function(B){_bc.apply(this,arguments);try{const d=document.getElementById('bldCard'),tb=d&&d.querySelector('.tear');if(!tb)return;let b=d.querySelector('.mvb');
  if(!b){b=document.createElement('button');b.className='mvb';b.style.cssText='width:100%;height:auto;min-height:42px;border:none;border-radius:12px;padding:10px;background:rgba(255,255,255,.1);color:#fff;font:800 14px Nunito,system-ui;margin-top:7px';tb.parentNode.insertBefore(b,tb);
   b.addEventListener('click',ev=>{ev.stopPropagation();const X=BLD.card;d.classList.remove('open');try{audioInit();}catch(_){}if(X&&BLD.byId.has(X.id))try{mvStart(X);}catch(err){softErr('move',err);}});}
  b.textContent='🏗️ Move it';}catch(e){}};}
setTimeout(()=>{try{Object.assign(window.__JOB,{MV,mvStart,mvAim,mvDone,mvEnd,mvApply,mvClear,mvBusy});}catch(e){}},0);
