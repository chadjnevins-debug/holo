/* ================= what the player's own hand has settled, and animals that behave ================= */
/* ---------- snowfall: once the player has turned it off it stays off, for good, until they turn it on again. What lies on the ground stays ---------- */
const SNH={wish:-1,held:0};
function snowHand(w){if(w==='snow'){SNH.wish=RT+3;if(mem.noSnow){mem.noSnow=0;saveSoon();}return;}
 if(mem.noSnow||!(W.weather==='snow'||(W.snow||0)>.1||SEAS.cur==='winter'))return;mem.noSnow=1;saveSoon();toast('❄️ Snow stays off until you turn it on again.');}
{const f=setWeather;setWeather=function(w){if(w==='snow'&&mem.noSnow&&!SELFTEST.on){if(!(SNH.wish>RT)){SNH.held++;return;}mem.noSnow=0;}return f.apply(this,arguments);};}
/* a wish for snow, in the player's own words, turns it on too */
{const f=fate;fate=function(kind,desc){const d=String(desc||'');if(/\b(snow|blizzard|flurr)/i.test(d))SNH.wish=RT+90;if(/\b(rain|storm|thunder|snow|blizzard|flurr|fog|mist|flood)/i.test(d))WXE.tap=RT+90;return f.apply(this,arguments);};}
/* ---------- how long the weather lasts. What the player picks stays (for a long while: 40 minutes); what comes by itself, or because somebody wished for it, passes again after a few minutes.
   Picked rain used to stop after a minute in summer, and a storm, a fog or a flood that came by itself never ended ---------- */
const WXE={tap:-1,end:0,LEN:{rain:[240,480],storm:[150,300],fog:[200,400],flood:[150,270],snow:[240,480]},HAND:24e5};
{const f=setWeather;setWeather=function(w){const r=f.apply(this,arguments);if(W.weather===w&&!SELFTEST.on){const h=w!=='clear'&&WXE.tap>RT,L=WXE.LEN[w];if(h)mem.wxh=NOW();else if(!WXE.keep&&mem.wxh)mem.wxh=0;WXE.end=L?RT+Rn(L[0],L[1]):0;}return r;};}
function wxPass(){const w=W.weather;if(w==='clear'||SELFTEST.on||WZ.ev||!(RT>WXE.end))return;if(mem.wxh&&Math.abs(NOW()-mem.wxh)<WXE.HAND)return;setWeather('clear');}

/* ---------- animals that belong to somebody ----------
   They keep near their people without being glued to them: they come along at a walk, to a free place beside them, by a way that is open; they wait
   outside a door; where there is no way, or they get nowhere, they give it up and rest. Fish stay in the water, the herd in its pasture, wild ones are nobody's shadow. */
function beastFree(o,x,z){const b=bdySize(o),r=Math.min(1.3,b.r+b.h*.7)+.12;return Math.hypot(x,z)<WR-2.5&&(o.move==='fly'||(!plcWet(x,z,r)&&!plcSolid(x,z,r)));}
function beastSpot(o,cx,cz,r0,r1){for(let i=0;i<10;i++){const a=Math.random()*TAU,r=Rn(r0,r1),x=cx+Math.sin(a)*r,z=cz+Math.cos(a)*r;if(beastFree(o,x,z))return {x,z};}return null;}
function beastPace(o,v){o.run=false;o.__pace=clamp(v/Math.max(.2,o.speed||1),.25,1.8);}
function beastGo(o,s,v){const p=o.g.position;o.__via=null;o.target=new THREE.Vector3(s.x,0,s.z);beastPace(o,v);const N=o.__pet||(o.__pet={n:0,rest:0,idle:0});N.gt=T;N.gx=p.x;N.gz=p.z;N.way=o.move==='fly'?0:beastBlocked(o,p,o.target)?1:0;}
function beastBlocked(o,p,t){const l=Math.hypot(t.x-p.x,t.z-p.z),n=Math.min(11,l),ux=(t.x-p.x)/(l||1),uz=(t.z-p.z)/(l||1),m=Math.max(.24,Math.min(.8,(o.radius||.3)*.7));for(let s=.5;s<n;s+=.4)if(pthShut(p.x+ux*s,p.z+uz*s,m,p,t,o))return true;return false;}
/* on its way: finds the way round, sees whether it gets anywhere. False: it has given up */
function beastOn(o){const N=o.__pet,p=o.g.position,t=o.target;if(!N||!t)return true;if(N.way){const r=pthFor(o,t.x,t.z);if(r<0){beastStop(o,Rn(7,15));return false;}if(r>0)N.way=0;}
 if(T-N.gt>2.6){const d=Math.hypot(p.x-N.gx,p.z-N.gz);N.gt=T;N.gx=p.x;N.gz=p.z;if(d<.45){N.n++;beastStop(o,N.n>1?Rn(14,28):Rn(4,8));return false;}N.n=0;}return true;}
function beastStop(o,sec){o.target=null;o.__via=null;o.moving=false;o.run=false;const N=o.__pet||(o.__pet={n:0,rest:0,idle:0});N.rest=T+sec;o.t=Math.max(o.t,sec);}
function petGo(o,q){const N=o.__pet||(o.__pet={n:0,rest:0,idle:0}),p=o.g.position,b=bdySize(o),R=o.move==='fly'?.4:b.r+b.h;o.t=8;let c=null;
 if(q==='job'){if(KS.mode==='normal'&&!KS.sleeping&&!KS.riding)c=KS.pos;}else if(q&&q.alive&&q.g.visible!==false&&!q.held&&!q.air&&!q.__sea&&!q.carried&&!(q.life&&q.life.act==='sleep'))c=q.g.position;
 let cx=c?c.x:0,cz=c?c.z:0;if(c){const B=bldAt(cx,cz,.2);if(B&&!B.K.open&&!bldBare(B)){const w=bldWorld(B,B.K.doorX||0,B.hd+2.2+R);cx=w.x;cz=w.z;}}
 const d=c?Math.hypot(p.x-cx,p.z-cz):1e9;
 if(o.target){if(!beastOn(o))return;if(!(N.fol&&c&&d>4.5+R&&T-N.ft>2.2&&Math.hypot(o.target.x-cx,o.target.z-cz)>5+R))return;}else if(T<N.rest)return;
 if(c&&d<70&&d>4.2+R){// come along: to the side of them that is nearest
  const a0=Math.atan2(p.x-cx,p.z-cz),k=1.5+R;for(const e of [0,.5,-.5,1,-1,1.7,-1.7,2.5]){const x=cx+Math.sin(a0+e)*k,z=cz+Math.cos(a0+e)*k;if(!beastFree(o,x,z))continue;N.fol=1;N.ft=T;beastGo(o,{x,z},d>14?2.7:d>7?1.9:1.35);return;}
  beastStop(o,Rn(3,6));return;}
 N.fol=0;if(o.target||T<N.idle)return;N.idle=T+Rn(6,17);const h=q&&q!=='job'?homeAnchor(q):null;
 if(!c&&h&&Math.hypot(p.x-h.x,p.z-h.z)>9){const s=beastSpot(o,h.x,h.z,2+R,5+R);if(s)beastGo(o,s,1.4);return;}
 if(Math.random()<.5)return;const s=beastSpot(o,c&&d<9?cx:p.x,c&&d<9?cz:p.z,1.4+R,3.6+R);if(s)beastGo(o,s,1.1);}
/* a mount or a made animal that somebody owns waits near its place */
function mountGo(o,q){if(o.target){beastOn(o);return;}const N=o.__pet||(o.__pet={n:0,rest:0,idle:0});if(T<N.rest||T<N.idle)return;N.idle=T+Rn(12,30);const h=q&&q!=='job'?ownPark(o,q):null;if(!h)return;const p=o.g.position,far=Math.hypot(p.x-h.x,p.z-h.z)>5;if(!far&&Math.random()<.5)return;const s=beastSpot(o,h.x,h.z,0,2.4);if(s)beastGo(o,s,far?1.8:1.1);}
/* animals that belong to nobody keep to the part of the land where they are, and stand about a good deal */
function beastIdle(o,p,dJob){const s=o.spec;if((o.flk&&bldOne('pen'))||(o.wildZ&&o.wildZ!=='duck')){o.target=null;o.run=false;o.t=1;return true;}   // the pasture and the woods look after their own (13h-animals.js)
 if(s.category!=='creature'||o.hostile||o.flk||o.wildZ||o.move==='swim'||(s.temperament==='shy'&&dJob<4))return false;const N=o.__pet||(o.__pet={n:0,rest:0,idle:0});if(!N.h)N.h={x:p.x,z:p.z};
 if(T<N.rest||Math.random()<.45){o.target=null;o.t=Rn(5,13);return true;}const j=s.temperament==='friendly'&&dJob<18&&KS.mode==='normal'&&Math.random()<.25,far=Math.hypot(p.x-N.h.x,p.z-N.h.z)>14,b=bdySize(o),R=b.r+b.h;
 const q=j?beastSpot(o,KS.pos.x,KS.pos.z,1.4+R,3+R):far?beastSpot(o,N.h.x,N.h.z,0,6):beastSpot(o,p.x,p.z,2,8);if(q)beastGo(o,q,o.move==='fly'?2.4:1.25);o.t=Rn(9,16);return true;}
function beastTick(){if(RT<(SNH.bt||0))return;SNH.bt=RT+.25;for(const o of critList())if(o.target&&!o.hostile&&!o.flk&&!o.wildZ&&!(o.spec.own&&o.spec.own!=='*')&&o.spec.category==='creature')beastOn(o);}
{const _uw=updWorld;updWorld=function(dt){const r=_uw.apply(this,arguments);try{beastTick();}catch(e){softErr('beasts',e);}return r;};}

/* ================= Job comes home =================
   Every time the game was opened he stood on the same spot in the middle of the village, whatever the hour, and lay down right there if it was night. Once he had slept enough he got
   up in the middle of the night and wandered. And the question he asks at sunset held him where he sat for up to three hours when nobody answered, so he never went home in the evening.
   Now: when the game opens he is where he would be at that hour (at night asleep in his bed, beside his wife; in the evening at his own door; otherwise where he was last),
   he sleeps until morning, and when he comes home those who are his come too: they turn to him, and his wife has something to say. Some nights he spends at his lover's. */
const JH={placed:0,t0:0,sT:0,lT:0,lv:null,cT:0};
function jhKin(o){return /^(son|daughter|child|wife|husband)$/i.test(o.spec.relationship||'');}
function jhFamily(H){const w=H&&H.w;if(w&&!jhKin(w))return w.alive?[w]:[];return people().filter(o=>o===w||jhKin(o));}
function jhFree(o){const l=o.life;return !!(l&&o.alive&&!evKept(o)&&!o.held&&!o.air&&!o.carried&&!o.__ev&&!o.__pair&&!o.__story&&!o.talking&&!o.hostile&&!(o.downT>0)&&!(o.dying>0)&&!isBaby(o)&&!/^(sleep|event|jail|arrest|birth|birthwait|crime|steal|flee|sail|romance|cpl|storytime|argue)$/.test(l.act||'')&&!(RTN_DUTY.test(o.spec.role||'')&&l.act==='work'));}
/* those who are his and are free come home when he does */
function jhCall(H){if(!H||RT<JH.cT)return 0;JH.cT=RT+20;let n=0;for(const o of jhFamily(H)){const p=o.g.position,l=o.life;if(!jhFree(o)||l.act==='fam'||(l.act==='bgo'&&l.why==='home')||Math.hypot(p.x-H.x,p.z-H.z)<6)continue;if(o!==H.w&&rtnKey(o)!==rtnKey(H.w||o))continue;
  npcLeave(o);if(o.seated)o.seated=false;o.forcePlan='fam';l.stage='idle';l.act=null;l.wait=T+Rn(.3,2.5);n++;}return n;}
function jhGreet(H,why){const F=jhFamily(H).filter(o=>o.life&&o.life.act!=='sleep'&&Math.hypot(o.g.position.x-KS.pos.x,o.g.position.z-KS.pos.z)<9);if(!F.length){JH.cT=0;jhCall(H);return;}
 for(const o of F){const p=o.g.position;if(!o.seated&&!o.moving)o._yawT=Math.atan2(KS.pos.x-p.x,KS.pos.z-p.z);}
 const w=H&&H.w;if(w&&F.includes(w)&&!isKid(w)){try{const nm=w.spec.name,h=routine().hr,day=new Date(NOW()).toDateString();
   if(!cvOffer(w,'job'))cvOffer(w,'job',{k:'home',key:'home|'+nm+'|'+day+'|'+why,w:58,t:NOW(),x:heirName()+' has just come home to '+nm+(why==='meal'?' to eat':h>16.5?' at the end of the day':'')+'. '+nm+' asks how it really went and tells what happened at home and in the village today. Plain, warm, about real things.',names:[nm],own:nm});}catch(e){softErr('home talk',e);}}}
{const _jf=rtnJobFam;rtnJobFam=function(why){const q0=KS.queue.length,r=_jf.apply(this,arguments);if(r)try{const H=rtnJobHome();jhCall(H);if(why==='meal')JH.meal=new Date(NOW()).toDateString()+jhMealOf(routine().hr);const i=KS.queue.findIndex((a,j)=>j>=q0&&a.t==='base'&&a.fam);
   if(i>0){const g=[A.fn(()=>jhGreet(H,why)),A.wait(1.5)];for(const a of g)a.home=1;KS.queue.splice(Math.max(0,i-1),0,...g);}}catch(e){softErr('Job home',e);}return r;};}
/* somebody he loves who is not his wife or her husband, and has a home of their own: every third night is theirs */
function jhHomeOf(w){if(!w||!w.spec.home)return null;const k=rtnKey(w);if(k&&k[0]==='h'){const h=homeRec(w);return h?{k:'h',h,w,x:h.pos.x,z:h.pos.z}:null;}if(k&&k[0]==='b'){const B=BLD.byId.get(+k.slice(1));return B&&B.stage>=5?{k:'b',B,w,x:B.x,z:B.z}:null;}
 if(k&&k[0]==='o'){const ob=ownHomeObj(w);return ob?{k:'o',ob,w,x:ob.g.position.x,z:ob.g.position.z}:null;}return null;}
function jhLover(){const w=rtnSpouse();return people().find(o=>o!==w&&o.spec.home&&!isKid(o)&&!isBaby(o)&&/lover|mistress|girlfriend|boyfriend|sweetheart/i.test(o.spec.relationship||''))||null;}
function jhLoverNight(){const d=new Date(NOW()),h=routine().hr,n=Math.floor((d.getTime()-d.getTimezoneOffset()*6e4-9*36e5)/864e5);return n%3===0&&(h>=19.5||h<8);}
{const _jh=rtnJobHome;rtnJobHome=function(){const r=_jh.apply(this,arguments);try{if(jhLoverNight()){if(RT>=JH.lT){JH.lT=RT+7;JH.lv=jhHomeOf(jhLover());}if(JH.lv)return JH.lv;}}catch(e){}return r;};}
/* the double bed belongs to him and his wife; the small bed and two mats by the fire are for whoever else lives there */
const JH_MAT=[[-.75,.78],[-.02,.78]];
function jhDouble(H){if(!H||H.k!=='b'||H.B.k!=='home'||!H.w||H.w!==rtnSpouse()||!H.w.spec.home)return null;const L=H.B.K.spots.bed,W=L.map(q=>bldWorld(H.B,q[0],q[1])),w=H.w,R=bldResidents(H.B).filter(o=>o!==w&&o.spec.home&&!isBaby(o)),near=(o,p,r)=>Math.hypot(o.spec.home.x-p.x,o.spec.home.z-p.z)<r;
 if(R.length>3||R.some(o=>!jhKin(o)&&o.spec.partner&&R.some(q=>q.spec.name===o.spec.partner)))return null;
 const put=(o,p)=>{if(near(o,p,.06))return;o.spec.home.x=+p.x.toFixed(2);o.spec.home.z=+p.z.toFixed(2);o.__sy=0;},m=near(w,W[1],.3)?1:0;
 const P=[W[2],...JH_MAT.map(q=>bldWorld(H.B,q[0],q[1]))],free=P.map(p=>!R.some(o=>near(o,p,.3)));put(w,W[m]);
 for(const o of R.sort((a,b)=>(isKid(a)?1:0)-(isKid(b)?1:0)||a.id-b.id)){if(P.some(p=>near(o,p,.3)))continue;const i=free.indexOf(true);if(i<0)return null;free[i]=false;put(o,P[i]);}
 return W[1-m];}
/* how high somebody lies at home: on a bed, or on a mat on the floor */
function jhLieY(o,B){return o.spec.home&&B.k==='home'&&!B.K.spots.bed.some(q=>{const p=bldWorld(B,q[0],q[1]);return Math.hypot(p.x-o.spec.home.x,p.z-o.spec.home.z)<.5;})?.05:isKid(o)?.3:.4;}
/* in a house he takes the free bed nearest to the one he came home to, not the one furthest from everybody */
{const _jb=rtnJobBed;rtnJobBed=function(H){try{const dd=jhDouble(H);if(dd)return {x:dd.x,z:dd.z,yaw:H.B.rot,hop:0};if(H&&H.k==='b'&&H.w){const L=H.B.K.spots&&H.B.K.spots.bed;if(L&&L.length){const R=bldResidents(H.B),hw=H.w.spec.home,wp=H.w.life&&H.w.life.act==='sleep'?H.w.g.position:hw||H.w.g.position;let b=null,bs=1e9;
    for(const q of L){const p=bldWorld(H.B,q[0],q[1]);let free=9;for(const o of R){free=Math.min(free,Math.hypot(o.g.position.x-p.x,o.g.position.z-p.z));if(o.spec.home)free=Math.min(free,Math.hypot(o.spec.home.x-p.x,o.spec.home.z-p.z)+.2);}if(free<.55)continue;const d=Math.hypot(wp.x-p.x,wp.z-p.z);if(d<bs){bs=d;b=p;}}
    if(b)return {x:b.x,z:b.z,yaw:H.B.rot,hop:0};}}}catch(e){}return _jb.apply(this,arguments);};}
function jhPlace(){if(KS.mode!=='normal'||S.dead||KS.riding||DRM.on||(typeof INC==='object'&&INC.on)||SELFTEST.on)return;RTN.jT=0;JH.lT=0;const H=rtnJobHome(),b=rtnJobBlock(),ok=(x,z)=>Math.hypot(x,z)<WR-2&&!plcWet(x,z,.3);
 if(H&&b==='night'){const d=rtnJobDoor(H),bed=rtnJobBed(H)||d;if(!ok(bed.x,bed.z))return;clearQ();KS.pos.set(bed.x,0,bed.z);if(bed.yaw!=null)KS.yaw=KS.yawT=bed.yaw;try{if(ARMOR.on)armorOff();}catch(e){}KS.base='lie';KS.sleeping=true;RTN.jin=bed.hop?{x:d.x,z:d.z,bx:bed.x,bz:bed.z,in:1}:null;KS.nextAuto=T+30;rtnLog('job opens','bed');}
 else if(H&&H.w&&(b==='home'||b==='meal'||b==='family')){const d=rtnJobDoor(H);if(!ok(d.x,d.z))return;clearQ();KS.base='stand';KS.sleeping=false;KS.pos.set(d.x,0,d.z);KS.yaw=KS.yawT=Math.atan2(H.x-d.x,H.z-d.z);RTN.jF=0;KS.nextAuto=Math.min(KS.nextAuto||0,T+4);rtnLog('job opens','door');}
 else{const j=mem.jp;if(!JH.own&&Array.isArray(j)&&NOW()-j[2]<8*36e5&&ok(j[0],j[1])&&!bldAt(j[0],j[1],.2)&&!solShut(j[0],j[1],.3)){KS.pos.set(j[0],0,j[1]);rtnLog('job opens','last');}}}
/* and so are the others: whoever would be in bed at this hour is in bed, not fifty metres away on the way there; in the evening and at midday his own family is at home */
function jhAll(){RTN.kT=0;try{SNS.open=RT+3;}catch(e){}const r0=running;try{for(const o of people())o.__hrT=0;running=true;rtnJobKin();}catch(e){}finally{running=r0;}const b=rtnJobBlock(),H=rtnJobHome();try{jhDouble(H);}catch(e){}if(typeof INC==='object'&&INC.on||SELFTEST.on||VLF.ev)return 0;let n=0;const ok=o=>{const l=o.life;return !!(l&&o.alive&&o.person&&!isBaby(o)&&!o.held&&!o.air&&!o.carried&&!o.__ev&&!o.__pair&&!o.__story&&!o.hostile&&!(o.downT>0)&&!(o.dying>0)&&!o.spec.visitor&&!o.spec.incarnate&&o.spec.home&&!lwIn(o));};
 const put=(o,x,z,y)=>{const p=o.g.position;p.x=x;p.z=z;p.y=gY(x,z);o.target=null;o.moving=false;o._hx=null;o.__nav=null;if(y!=null){o.g.rotation.y=y;o._yawT=null;}};
 for(const o of people())o.__hrT=0;const mine=H&&H.w&&(b==='home'||b==='meal'||b==='family'),F=mine?jhFamily(H):[];
 if(routine().ph==='night')for(const o of people()){if(!ok(o)||F.includes(o))continue;const l=o.life;if(l.act==='sleep'&&l.stage==='do'&&o.lifeAnim==='lie')continue;try{if(o.seated)o.seated=false;o.forcePlan=null;npcStart(o);if(l.act!=='sleep'||l.stage!=='go')continue;
   const h=homeRec(o);if(h)homeBed(o,h);else if(bldHoused(o)){const B=BLD.byId.get(+o.spec.homeShared.slice(1));if(!B||B.stage<5)continue;put(o,o.spec.home.x,o.spec.home.z,B.rot);}else if(ownHomeObj(o))put(o,o.spec.home.x,o.spec.home.z);else continue;npcArrive(o);if(!h&&l.stage==='do'&&bldHoused(o))o.__sy=jhLieY(o,BLD.byId.get(+o.spec.homeShared.slice(1)));n++;}catch(e){softErr('opens',e);}}
 if(mine){const d=rtnJobDoor(H);let i=0;for(const o of F){if(!ok(o)||!jhFree(o)||(o!==H.w&&rtnKey(o)!==rtnKey(H.w))||Math.hypot(o.g.position.x-H.x,o.g.position.z-H.z)<8)continue;try{let q=null;if(H.k==='b')q=[bldWorld(H.B,.2,1.1),bldWorld(H.B,-.7,.9),bldWorld(H.B,.4,-.1)][i%3];else{const a=Math.atan2(d.x-H.x,d.z-H.z)+(i%2?-1:1)*(.5+(i>>1)*.4),r=Math.hypot(d.x-H.x,d.z-H.z)+.2;q={x:H.x+Math.sin(a)*r,z:H.z+Math.cos(a)*r};if(solShut(q.x,q.z,.25)||plcWet(q.x,q.z,.3))continue;}
    i++;npcLeave(o);if(o.seated)o.seated=false;put(o,q.x,q.z);const l=o.life;l.act='home';l.stage='do';l.label='at home';o.lifeAnim='idle';l.until=T+Rn(20,45);o._yawT=Math.atan2(d.x-q.x,d.z-q.z);n++;}catch(e){softErr('opens',e);}}}
 HF.t=0;try{homeBabies();}catch(e){softErr('opens',e);}return n;}
/* he lies on the bed, not in it: he sits down over the edge and gets up beside it */
function jhBedOf(x,z,r){const B=bldAt(x,z,0),L=B&&B.stage>=5&&B.K.spots&&B.K.spots.bed;if(!L)return null;let b=null,bs=r||.6;for(const q of L){const p=bldWorld(B,q[0],q[1]),d=Math.hypot(p.x-x,p.z-z);if(d<bs){bs=d;b={x:p.x,z:p.z,q,B};}}return b;}
function jhSide(b){const B=b.B;for(const [dx,dz] of [[.95,.3],[-.95,.3],[.95,.9],[-.95,.9],[0,1.45],[1.4,.4],[-1.4,.4]]){const lx=b.q[0]+dx,lz=b.q[1]+dz;if(Math.abs(lx)>B.hw-.3||Math.abs(lz)>B.hd-.3)continue;if(B.K.spots.bed.some(q=>Math.abs(q[0]-lx)<.6&&Math.abs(q[1]-lz)<1.1))continue;const p=bldWorld(B,lx,lz);if(solShut(p.x,p.z,.2))continue;return p;}return null;}
function jhBed(dt){const lie=KS.base==='lie'&&KS.mode==='normal'&&!KS.riding;if(lie){if(!JH.bed||Math.hypot(JH.bed.x-KS.pos.x,JH.bed.z-KS.pos.z)>1.7)JH.bed=jhBedOf(KS.pos.x,KS.pos.z);
  if(!JH.bed&&!KS.slide&&RT>=(JH.bsT||0)){JH.bsT=RT+1.5;const b=jhBedOf(KS.pos.x,KS.pos.z,1.4),H=b&&rtnJobHome();if(b&&H&&H.k==='b'&&H.B===b.B&&!people().some(o=>Math.hypot(o.g.position.x-b.x,o.g.position.z-b.z)<.45)){KS.slide={from:KS.pos.clone(),to:new THREE.Vector3(b.x,0,b.z),t:0,ok:1};KS.yaw=KS.yawT=b.B.rot;JH.bed=b;}}KS.bedY=JH.bed?Math.min(.42,(KS.bedY||0)+dt*.6):0;}
 else if(KS.bedY&&JH.bed&&KS.mode==='normal'&&SLP.J.up>T&&SLP.J.up<T+4){}   // (he is sitting up in it: off it when he is on his feet)
 else if(KS.bedY){const b=JH.bed;if(b&&KS.mode==='normal'){JH.bed=null;const p=jhSide(b);if(p&&Math.hypot(b.x-KS.pos.x,b.z-KS.pos.z)<1){KS.slide={from:KS.pos.clone(),to:new THREE.Vector3(p.x,0,p.z),t:-.5,ok:1};}}KS.bedY=KS.mode==='normal'?Math.max(0,KS.bedY-dt*.45):0;}else JH.bed=null;}
/* indoors is not "in the meadow", and in winter there are no flowers to lie in */
/* he knows where he is going: whatever set him walking is remembered for as long as those steps last, for his own words, the line under his name and the widget */
const AIM={career:'on his way to work',chop:'off to chop firewood',fish:'going fishing',garden:'on his way to the garden',eatcamp:'going to eat by the fire',fireside:'going to sit by the fire',sharpen:'going to sharpen his sword',cook:'going to cook something',warm:'going to warm up by the fire',wash:'going to wash',relight:'going to light the fire again',shrine:'going to the shrine',firewood:'gathering firewood',explore:'exploring the edge of the forest',prep:'hauling wood and stone',wander:'taking a walk',visit:'going to visit a neighbor',court:'going to see someone he likes',date:'going to see someone he loves',pursue:'going to work on something of his own',ruins:'going to the old ruins',skate:'out skating on the ice',swim:'going for a swim',longwalk:'on a long walk',flowers:'looking for flowers',pond:'walking to the pond',run:'out for a run',forage:'looking for berries',pet:'going to see an animal',ride:'going for a ride',talkp:'going to talk to someone',pace:'pacing up and down',bench:'going to sit down for a bit',mope:'going to sit alone for a bit',seat:'going to sit down for a bit',practice:'going to practice with his sword',beach:'going to the beach',sail:'going down to the boats',r_offer:'bringing flowers to the stone',bed:'going home to bed',home:'going home to his family',walk_to_oak:'walking to the old oak',walk_to_pond:'walking to the pond',walk_to_meadow:'walking out to the meadow',run_around:'out for a run',pick_flowers:'looking for flowers',sit_on_bench:'going to sit down for a bit',practice_sword:'going to practice with his sword'};
function jobAim(k){const q=KS.queue,l=q[q.length-1];if(AIM[k]&&l){KS.aim=k;KS.aimL=l;}}
function jobAimNow(){const l=KS.aimL;return l&&(KS.cur===l||KS.queue.includes(l))?AIM[KS.aim]:'';}
{const _b=rtnToBed;rtnToBed=function(){const r=_b.apply(this,arguments);if(r)jobAim('bed');return r;};}
{const _f=rtnJobFam;rtnJobFam=function(){const r=_f.apply(this,arguments);if(r)jobAim('home');return r;};}
{const _d=doAct;doAct=function(n){const l=KS.queue[KS.queue.length-1],r=_d.apply(this,arguments);try{if(KS.queue[KS.queue.length-1]!==l)jobAim(n==='sleep'&&KS.aim==='bed'?'bed':n);}catch(e){}return r;};}
{const _ac=activity;activity=function(){let s=_ac.apply(this,arguments);try{if(s==='walking around'){const w=jobAimNow();if(w)s=typeof HE==='function'?w.replace(/\bhis\b/g,HE('his','her')).replace(/\bhe\b/g,HE('he','she')):w;}
   if(KS.mode==='normal'&&/in the (meadow|flowers|grass)/.test(s)){const B=bldAt(KS.pos.x,KS.pos.z,0);if(B&&B.stage>=5){const H=rtnJobHome(),mine=H&&H.k==='b'&&H.B===B;s=s.replace('in the flowers','').replace('in the grass','').replace('in the meadow',mine?(H.w===rtnSpouse()?'at home':'at '+H.w.spec.name+'\'s house'):'in the '+String(B.K.n||'house').toLowerCase()).replace(', watching the sky','').replace('lying back','lying down').replace('on the bench','at the table').replace(/ {2,}/g,' ');}
   else if(KS.base!=='lie'){const H=rtnJobHome();if(H&&H.w===rtnSpouse()&&H.w&&Math.hypot(KS.pos.x-H.x,KS.pos.z-H.z)<5)s=s.replace('in the meadow','outside his home');}
   if(KS.mode==='normal'&&/ in the meadow/.test(s)){const p=KS.pos,B=bldAt(p.x,p.z,3),P=POND.pos;                    // out of doors too there is mostly something to name
    if(KS.loc==='camp')s=s.replace('on the bench','on a log');s=s.replace(' in the meadow',Math.hypot(p.x-CAMP.pos.x,p.z-CAMP.pos.z)<6?' by the camp fire':Math.hypot(p.x-P.x,p.z-P.z)<(POND.rEff||POND.r)+3.5?' by the pond':B&&B.stage>=5&&B.k!=='home'&&B.K&&B.K.n?' outside the '+B.K.n.toLowerCase():' in the meadow');}
   if(typeof SNW==='object'&&SNW.k>.4)s=s.replace('in the flowers','in the snow').replace('kneeling in the grass','kneeling in the snow');}}catch(e){}return s;};}
/* the first picture shows him: the view begins where he is, once, when the game opens (from then on it moves only as before) */
function jhLook(){const p=focusPoint()||new THREE.Vector3(KS.pos.x,gY(KS.pos.x,KS.pos.z)+1,KS.pos.z);controls.target.copy(p);controls.rE=null;controls.azV=controls.elV=0;CAM17.go=null;FREECAM.pv.set(0,0,0);if(KS.sleeping){controls.el=Math.max(controls.el,.72);controls.r=Math.max(controls.r,7.6);}BLD.cutT=0;}
{const _eg=enterGame;enterGame=function(){try{JH.placed=0;JH.t0=0;JH.own=Math.hypot(KS.pos.x-.4,KS.pos.z-.6)>2;RTN.jT=0;JH.lT=0;try{if(pxOpens())RTN.jT=0;}catch(e){softErr('opens',e);}if(!S.dead&&BLD.list.length+HOMES.size&&rtnJobHome()){JH.placed=1;const q0=performance.now();try{jhAll();}catch(e){softErr('opens',e);}jhPlace();if(KS.base==='lie'){JH.bed=jhBedOf(KS.pos.x,KS.pos.z);KS.bedY=JH.bed?.42:0;}JH.ms=Math.round(performance.now()-q0);jhLook();}}catch(e){softErr('Job opens',e);}return _eg.apply(this,arguments);};}
{const _uw=updWorld;updWorld=function(dt){const r=_uw.apply(this,arguments);try{jhBed(dt);if(startOpen||!running){JH.t0=0;}
   else if(!JH.placed){if(!JH.t0)JH.t0=RT;if(RT-JH.t0>.5){RTN.jT=0;if(rtnJobHome()||RT-JH.t0>4){JH.placed=1;const x=KS.pos.x,z=KS.pos.z;jhPlace();if(Math.hypot(KS.pos.x-x,KS.pos.z-z)>3&&Math.hypot(controls.target.x-x,controls.target.z-z)<3)jhLook();}}}
   else if(RT>=JH.sT){JH.sT=RT+5;if(KS.mode==='normal'&&!KS.riding&&!KS.swimming)mem.jp=[+KS.pos.x.toFixed(1),+KS.pos.z.toFixed(1),NOW()];}}catch(e){if(!JH.bad){JH.bad=1;softErr('Job home',e);}}return r;};}

/* ---- an evening at home is an evening: supper, sitting with her, the children, a story; not one minute on his knees and off again ---- */
function jhNear(H,r){return jhFamily(H).filter(o=>o.alive&&o.life&&o.life.act!=='sleep'&&!isBaby(o)&&!o.held&&!o.air&&Math.hypot(o.g.position.x-KS.pos.x,o.g.position.z-KS.pos.z)<(r||10));}
function jhBeside(o,d){const p=o.g.position;let x=KS.pos.x-p.x,z=KS.pos.z-p.z;const n=Math.hypot(x,z)||1;x=p.x+x/n*d;z=p.z+z/n*d;try{if(solShut(x,z,.24)||plcWet(x,z,.3))return null;}catch(e){}return {x,z};}
/* they turn to him and stay for it; whoever sits on a chair stays on the chair */
function jhTurn(L,anim,sec){for(const o of L){const l=o.life,p=o.g.position;if(!l||o.talking||o.held||o.air)continue;if(l.stage==='do')l.until=Math.max(l.until||0,T+sec);if(l.act!=='fam'||l.stage!=='do'||o.seated)continue;o._yawT=Math.atan2(KS.pos.x-p.x,KS.pos.z-p.z);const a=typeof anim==='function'?anim(o):anim;if(a)o.lifeAnim=a;}}
function jhFace(o){return A.fn(()=>{try{if(o&&o.alive){if(jsdOn()){if(!jsdSees(o)){KS.lookAt=null;return;}}else facePoint(o.g.position);KS.lookAt=o.g.position.clone().add(new THREE.Vector3(0,1.25*(o.model?o.model.scale.y:1),0));}}catch(e){}});}
function jhGood(L){const n=S.needs;n.comfort=Math.min(100,n.comfort+6);if(L.some(o=>o.alive)){n.social=Math.min(100,n.social+12);n.fun=Math.min(100,(n.fun||0)+5);for(const o of L)try{jfeelAdd(o,.5);if(o.alive&&o.life)npcNeeds(o).social=Math.min(100,npcNeeds(o).social+10);}catch(e){}}KS.lookAt=null;}
const jhMealOf=h=>h<10?'b':h<15?'m':'s';
function jhScene(H,b,F,home){F=F||jhNear(H,10);const kids=F.filter(isKid),w=H.w&&F.includes(H.w)?H.w:F.find(o=>!isKid(o))||null,h=routine().hr,day=new Date(NOW()).toDateString(),q0=KS.queue.length;
 if(!F.length){JH.cT=0;jhCall(H);JH.alone=(JH.alone||0)+1;if(JH.alone>1&&!((W.rain||0)>.5)&&jhVisit(H))return true;if(JH.alone>4){JH.alone=0;JH.outT=T+Rn(50,110);return false;}Q(A.g('lookaround'),A.wait(Rn(7,12)));rtnMine(q0);KS.nextAuto=T+6;return true;}
 JH.alone=0;const L=[],m=jhMealOf(h);if(home){if(JH.meal!==day+m&&(h<10||(h>=11.5&&h<13.6)||(h>=17.2&&h<20.6)))L.push(['meal',6]);if(kids.length&&h>=18)L.push(['story',JH.story===day?.5:2.2]);if(w)L.push(['sit',2.2]);L.push(['rest',.7]);}else if(w)L.push(['talk',2]);if(kids.length&&h<20.6)L.push(['play',2.4]);if(!L.length)L.push(['talk',1]);
 const P=L.filter(q=>q[0]!==JH.last||L.length<2);let r=Math.random()*P.reduce((a,q)=>a+q[1],0),k=P[0][0];for(const q of P){r-=q[1];if(r<=0){k=q[0];break;}}JH.last=k;
 const to=(o,d)=>{if(!o||Math.hypot(o.g.position.x-KS.pos.x,o.g.position.z-KS.pos.z)<d+.9)return;const p=jhBeside(o,d);if(p)Q(...toStand(),A.walk(p.x,p.z,.2));};
 if(k==='meal'){jsdSit(H,home,w||F[0],1.05,to);Q(A.fn(()=>jsdTable(H,home,F)),A.wait(3),jhFace(w||F[0]),A.fn(()=>jhTurn(F,'crouch',44)),A.g('eat'),A.wait(Rn(4,7)),A.g('eat'),A.wait(Rn(6,10)),A.fn(()=>{JH.meal=day+m;const n=S.needs;n.hunger=Math.min(100,n.hunger+24);jhGood(F);}));}
 else if(k==='play'){const c=kids.slice().sort((p,q)=>Math.hypot(p.g.position.x-KS.pos.x,p.g.position.z-KS.pos.z)-Math.hypot(q.g.position.x-KS.pos.x,q.g.position.z-KS.pos.z))[0];to(c,1.15);
  Q(...toStand(),jhFace(c),A.fn(()=>jhTurn(kids,'dance',22)),A.g(pick(['highfive','wave','cheer'])),A.wait(1.2),A.g(pick(['dance','cheer','laugh'])),A.wait(Rn(2,4)),A.g(pick(['highfive','laugh','point'])),A.wait(Rn(3,6)),A.fn(()=>jhGood(kids)));}
 else if(k==='story'){const c=kids[0];to(c,1.5);Q(jhFace(c),A.base('sit'),A.fn(()=>jhTurn(F,'crouch',40)),A.wait(2.5),A.g('point'),A.wait(Rn(4,6)),A.g('ponder'),A.wait(Rn(3,5)),A.g('shrug'),A.wait(Rn(4,6)),A.g('laugh'),A.wait(Rn(5,8)),A.fn(()=>{jhGood(F);if(JH.story!==day){JH.story=day;try{addEvent(heirName()+' told '+kids.slice(0,3).map(o=>o.spec.name).join(' and ')+' a story before bed.');}catch(e){}}}));}
 else if(k==='sit'){jsdSit(H,home,w,1,to);Q(A.fn(()=>jsdTable(H,home,[w])),A.wait(3),jhFace(w),A.fn(()=>{jhTurn([w],null,64);try{if(!isKid(w))cvOffer(w,'job');}catch(e){}}),A.wait(Rn(12,20)),A.g(pick(['nod','laugh','shrug'])),jhFace(w),A.wait(Rn(12,20)),A.g(pick(['nod','ponder','laugh'])),A.wait(Rn(10,18)),A.fn(()=>jhGood([w])));}
 else if(k==='talk'){const o=w||F[0];to(o,1.1);Q(...toStand(),jhFace(o),A.fn(()=>{jhTurn([o],null,16);try{if(!isKid(o))cvOffer(o,'job');}catch(e){}}),A.g(pick(['wave','nod','laugh'])),A.wait(Rn(5,8)),A.g(pick(['point','shrug','nod','laugh'])),A.wait(Rn(5,9)),A.fn(()=>jhGood([o])));}
 else{jsdSit(H,home,null,0,to);Q(A.wait(Rn(8,14)),A.g(pick(['ponder','lookaround'])),A.wait(Rn(10,18)),A.fn(()=>jhGood(F)));}   // (he used to go down on his knees for it: with only his wife at home he was up and down, chair and knees, the whole evening)
 rtnMine(q0);KS.nextAuto=T+6;rtnLog('job home',k);return true;}
/* nobody has come home: he goes to where she is, or one of the children, and stands with them a while */
function jhVisit(H,gap){if(T<(JH.vT||0))return false;const L=jhFamily(H).filter(o=>o.alive&&o.life&&o.life.act!=='sleep'&&!isBaby(o)&&!o.held&&!o.air&&!o.carried&&!o.hostile&&!o.__ev&&o.g.visible!==false&&!/^(jail|arrest|event|birth|birthwait|crime|steal|flee|sail|romance|cpl)$/.test(o.life.act||'')).map(o=>[Math.hypot(o.g.position.x-KS.pos.x,o.g.position.z-KS.pos.z)-(o===H.w?25:0),o]).filter(q=>q[0]<95).sort((p,q)=>p[0]-q[0]);
 for(const [d,o] of L){const p=jhBeside(o,1.15);if(!p)continue;const q0=KS.queue.length,nr=()=>o.alive&&Math.hypot(o.g.position.x-KS.pos.x,o.g.position.z-KS.pos.z)<4;JH.vT=T+(gap||Rn(150,260));
  Q(...toStand(),A.walk(p.x,p.z,.25),A.fn(()=>{if(!nr())return;try{facePoint(o.g.position);KS.lookAt=o.g.position.clone().add(new THREE.Vector3(0,1.25*(o.model?o.model.scale.y:1),0));const l=o.life;if(l&&l.stage==='do'&&!o.seated&&!o.talking){o._yawT=Math.atan2(KS.pos.x-o.g.position.x,KS.pos.z-o.g.position.z);l.until=Math.max(l.until||0,T+12);}if(!isKid(o))cvOffer(o,'job');}catch(e){}}),A.g(isKid(o)?'highfive':'wave'),A.wait(Rn(8,13)),A.fn(()=>{if(nr())jhGood([o]);else KS.lookAt=null;}));rtnMine(q0);KS.nextAuto=T+6;rtnLog('job home','visit');return true;}
 return false;}
/* a Saturday afternoon out with them, when that is where they are */
function jhOuting(H){for(const o of jhFamily(H)){const s=o.life&&o.life.act==='fam'&&o.life.fs;if(s&&s.k==='out'&&T<s.until-12)return s;}return null;}
function jhCan(){return KS.mode==='normal'&&!KS.cur&&!KS.queue.length&&!KS.riding&&!KS.swimming&&!KS.fight&&!KS.convo&&!KS.sleeping&&!KS.carry&&!KS.inCave&&!DRM.on&&!CAVE.on&&!SPACE.on&&(SPACE.alt||0)<2&&!eveHold()&&!playerChatting()&&!(typeof INC==='object'&&INC.on)&&!OBJ.list.some(o=>o.hostile&&o.alive);}
function jhAt(H){return H.k==='b'?Math.max(9,(H.B.hw||3)+(H.B.hd||3)+3):9;}
function jhEvening(){if(T<KS.nextAuto||T-lastUser<=14||(window.__NOAUTO&&!RTN.test)||!jhCan())return false;const b=rtnJobBlock();if(b!=='home'&&b!=='family'&&b!=='meal')return false;const H=rtnJobHome();if(!H||!jhFamily(H).length)return false;if(b==='meal'&&(Math.hypot(H.x-KS.pos.x,H.z-KS.pos.z)>jhAt(H)||!jhNear(H,10).length))return false;   // (the noon hour, once he is there, is theirs too: he used to stand about in the room after eating)
 if(rtnUp()&&!rtnNearHome(H))return false;   // you have just spoken to him somewhere else: he is not fetched home in the middle of it
 const c=CONV.on||CONV.plan;if(c&&(c.a==='job'||c.b==='job')){KS.nextAuto=T+3;return true;}                        // somebody is talking with him, or on the way to
 if(T<(JH.outT||0))return false;const n=S.needs,rain=(W.rain||0)>.5;if(n.hunger<20||n.energy<14||lifeInit().body.sick>60||(rain&&H.k!=='b'))return false;
 if(RTN.jin&&!KS.sleeping&&KS.base!=='lie'){const j=RTN.jin;RTN.jin=null;if(Math.hypot(KS.pos.x-j.bx,KS.pos.z-j.bz)<1){KS.pos.x=j.x;KS.pos.z=j.z;}}
 const out0=b==='family'&&!rain?jhOuting(H):null,oK=out0?Math.round(out0.x)+':'+Math.round(out0.z):'',out=out0&&!(JH.oK===oK&&T<(JH.oT||0))?out0:null;if(out){const d=Math.hypot(out.x-KS.pos.x,out.z-KS.pos.z);if(d<130&&d>3.2){JH.oK=oK;JH.oT=(out.until||T)+30;const a=Math.atan2(KS.pos.x-out.x,KS.pos.z-out.z),x=out.x+Math.sin(a)*1.5,z=out.z+Math.cos(a)*1.5,q0=KS.queue.length;
   Q(...toStand(),A.walk(x,z,.3),A.fn(()=>facePoint(new THREE.Vector3(out.x,0,out.z))),A.base('sit'),A.wait(Rn(24,40)),A.fn(()=>jhGood(jhNear(H,6))));rtnMine(q0);KS.nextAuto=T+6;rtnLog('job home','out');return true;}}
 const d=Math.hypot(H.x-KS.pos.x,H.z-KS.pos.z),home=d<=jhAt(H),F=jhNear(H,10);
 if(Math.random()<(b==='family'?.05:.03)){JH.outT=T+Rn(60,130);rtnLog('job home','off');return false;}                 // now and then something else comes first
 if(F.length&&(home||b==='family'||(JH.away||0)<2)){JH.away=home?0:(JH.away||0)+1;return jhScene(H,b,F,home);}                      // they are here: he is with them, at home or wherever he met them
 JH.away=0;const in1=jhFamily(H).some(o=>o.alive&&o.life&&o.life.act!=='sleep'&&Math.hypot(o.g.position.x-H.x,o.g.position.z-H.z)<12);
 if(b==='family'&&!home&&!in1){const F2=jhNear(H,30);if(F2.length)return jhScene(H,b,F2,false);}                        // a family afternoon out: they have only drifted a little way off, so he goes over to them, not home to an empty house
 if(!in1&&!rain&&jhVisit(H,b==='family'?Rn(70,120):Rn(150,260)))return true;                                             // nobody is at home: he goes to where they are
 if(!home)return rtnJobFam(b);return jhScene(H,b,F,true);}
/* rain: under his own roof, if he has one within reach */
function jhShelter(){if(!jhCan()||(window.__NOAUTO&&!RTN.test))return false;const H=rtnJobHome();if(!H||H.k!=='b')return false;const d=Math.hypot(H.x-KS.pos.x,H.z-KS.pos.z);if(d>FARHOME)return false;if(d>jhAt(H))return rtnJobFam('home');return jhScene(H,'home',jhNear(H,10),true);}
/* while he sits and waits for the answer to his evening question he stays where he asked it (he used to get up and walk to a far seat to wait there) */
{const _d=decide;decide=function(){try{if(eveHold()&&KS.mode==='normal'&&KS.base==='sit'&&!KS.cur&&!KS.queue.length&&!KS.riding&&!KS.fight&&S.needs.hunger>12&&!OBJ.list.some(o=>o.hostile&&o.alive)){if(T>=KS.nextAuto){KS.nextAuto=T+6;if(!JH.eq||JH.eq!==S.eveQ){JH.eq=S.eveQ;const H=rtnJobHome();if(H&&Math.hypot(H.x-KS.pos.x,H.z-KS.pos.z)<12){JH.cT=0;jhCall(H);}}}return;}
   if(jhEvening())return;}catch(e){if(!JH.bad2){JH.bad2=1;softErr('Job evening',e);}}return _d.apply(this,arguments);};}
/* by day one of his children sometimes sees him and runs over, wherever he is */
function jhKidTick(){const K=JH.kid;if(K){const o=K.o,l=o.life,p=o.g.position,d=Math.hypot(p.x-KS.pos.x,p.z-KS.pos.z);if(!o.alive||!l||l.act!=='social'||o.held||o.air||KS.sleeping||KS.mode!=='normal'||RT-K.t>(K.st?12:24)){JH.kid=null;return;}
   if(!K.st){if(d<1.7||(d<2.5&&!o.moving)){K.st=1;K.t=RT;o.target=null;o.run=false;l.stage='do';l.until=T+Rn(6,9);l.label='with '+heirName();o.lifeAnim=pick(['dance','talk','dance']);o._yawT=Math.atan2(KS.pos.x-p.x,KS.pos.z-p.z);
      if(!KS.cur&&!KS.queue.length&&!KS.convo&&!CONV.on&&KS.base==='stand'&&T-lastUser>8){const q0=KS.queue.length;Q(jhFace(o),A.g(pick(['wave','highfive','laugh','cheer'])),A.wait(Rn(2,4)),A.fn(()=>jhGood([o])));rtnMine(q0);}}
    else if(RT>=K.aT){K.aT=RT+1;const n=d||1;npcGo(o,KS.pos.x+(p.x-KS.pos.x)/n*1.15,KS.pos.z+(p.z-KS.pos.z)/n*1.15,d>6);l.stage='go';}}return;}
 if(RT<(JH.kT||0))return;JH.kT=RT+Rn(9,15);if(RT<(JH.kNext||0)||KS.mode!=='normal'||KS.sleeping||KS.riding||KS.swimming||KS.convo||KS.fight||S.dead||routine().ph==='night'||(typeof INC==='object'&&INC.on)||(SPACE.alt||0)>2||DRM.on)return;
 const C=people().filter(o=>isKid(o)&&/^(son|daughter|child)$/i.test(o.spec.relationship||'')&&jhFree(o)&&!/^(school|job|bgo|worship)$/.test(o.life.act||'')&&!o.seated).map(o=>[Math.hypot(o.g.position.x-KS.pos.x,o.g.position.z-KS.pos.z),o]).filter(q=>q[0]>3&&q[0]<24).sort((p,q)=>p[0]-q[0])[0];if(!C)return;
 const o=C[1],l=o.life;npcLeave(o);l.act='social';l.with=null;l.stage='go';l.label='running to '+heirName();l.until=T+26;JH.kid={o,t:RT,st:0,aT:0};JH.kNext=RT+Rn(170,320);}
{const _uw=updWorld;updWorld=function(dt){const r=_uw.apply(this,arguments);try{if(running&&!startOpen)jhKidTick();}catch(e){JH.kid=null;if(!JH.bad3){JH.bad3=1;softErr('Job kid',e);}}return r;};}
setTimeout(()=>{try{Object.assign(window.__JOB,{SNH,snowHand,petGo,beastFree,beastSpot,ownGiveSheet,wzSheet,JH,jhPlace,jhCall,jhLover,jhLoverNight,jhEvening,jhFamily,jhNear});}catch(e){}},0);
