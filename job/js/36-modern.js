/* ================= 36: modern life =================
   Telephones first, from the shop the village already has. Then a power plant, and with the power an electronics store that sells televisions
   and computers, and an office where the ones who work at a screen have a desk. People buy what they can afford with their own coins, carry it
   home and use it: a call to a friend across the village, the family in front of the television in the evening, a letter typed on the doorstep.
   Saved: mem.md (a few counters). On a person: spec.gd, the letters of what they own (p telephone, t television, c computer). ================= */
const MD={t:0,t0:0,sT:0,tvT:0,aT:0,pw:false,el:null,sh:null,tv:new Map(),tvK:new Set(),on:new Set(),ring:0,log:[],i:0,chT:0,cu:1,geo:{},seen:0};
/* thing: [icon, name, price] */
const MD_G={p:['📱','telephone',9],t:['📺','television',28],c:['💻','computer',40]};
function mdMem(){const m=mem.md=mem.md&&typeof mem.md==='object'?mem.md:{};if(!m.n||typeof m.n!=='object')m.n={};return m;}
const MD_JOB={p:'a telephone',t:'a television set',c:'a computer'};
function mdHas(o,k){if(o&&o===KS.obj){try{return OWN().items.some(x=>!x.lost&&x.name===MD_JOB[k]);}catch(e){return false;}}const g=o&&o.spec&&o.spec.gd;return typeof g==='string'&&g.indexOf(k)>=0;}
/* people are kept in the big people files, which are rewritten only every few minutes: ask for it now, so that a short visit keeps what was bought */
/* what people own is kept in the big people files. A large village has many of them, so ordinary shopping asks for a rewrite only now and then (the more files, the longer the wait);
   the first day, a wish and a homecoming ask at once. Leaving the game rewrites them anyway. */
function mdGap(){let n=1;try{n=(MX.stored&&MX.stored.parts)||1;}catch(e){}return Math.min(600e3,45e3+15e3*(n-1));}
function mdKeep(now){try{const t=NOW();if(MX.dirty){MD.kW=0;MD.kT=t;}else if(now||t-(MD.kT||0)>=mdGap()){MX.dirty=t;MD.kT=t;MD.kW=0;}else MD.kW=1;}catch(e){}try{if(now)svKeep();saveSoon();}catch(e){}}
function mdKeepDue(){if(!MD.kW)return;try{if(NOW()-(MD.kT||0)>=mdGap())mdKeep();}catch(e){}}
const mdNm=o=>(o&&o.spec&&o.spec.name)||'Someone';
const mdH=(o,k)=>(hashStr((o.spec.name||'x')+'md'+k)%1000)/1000;
function mdGrown(o){const s=o&&o.spec;return !!(s&&o.alive&&o.person&&o.move!=='swim'&&o!==KS.obj&&!isKid(o)&&!isBaby(o)&&!s.visitor&&!s.incarnate&&!s.storyTag&&s.role!=='baby'&&s.role!=='child');}
function mdDark(){const h=routine().hr;return h>=17||h<7;}

/* ---------- what they carry, and how they hold it ---------- */
{const _mp=makeProp;makeProp=function(kind){if(kind!=='phone')return _mp.apply(this,arguments);
  const g=new THREE.Group(),b=new THREE.Mesh(new THREE.BoxGeometry(.075,.014,.15),new THREE.MeshStandardMaterial({color:LC('#24262b'),roughness:.4,metalness:.3}));b.position.set(0,.03,.08);b.castShadow=true;g.add(b);
  const s=new THREE.Mesh(new THREE.PlaneGeometry(.062,.132),new THREE.MeshBasicMaterial({color:'#bfe0f5'}));s.rotation.x=-Math.PI/2;s.position.set(0,.0378,.08);g.add(s);return g;};}
/* looking down at it; held to the ear; both hands on the keys */
LP.phone=function(o,B,ax,v,el,w){lpArm(B,ax,'r',lpV(v,.35,-.85,.12),lpV(v,.72,.62,-.22),w);if(B.Head)rotWorld(B.Head,v.right,.3*w);};
LP.call=function(o,B,ax,v,el,w){lpArm(B,ax,'r',lpV(v,.3,-.55,.6),lpV(v,.1,.95,-.45),w);};
LP.type=function(o,B,ax,v,el,w){const s=Math.sin(el*9)*.04,c=Math.cos(el*7)*.04;lpArm(B,ax,'r',lpV(v,.4,-.8,.18),lpV(v,.95,-.14+s,-.1),w);lpArm(B,ax,'l',lpV(v,.4,-.8,-.18),lpV(v,.95,-.14+c,.1),w);if(B.Head)rotWorld(B.Head,v.right,.16*w);};

/* ---------- who wants what, what it costs, and where it is sold ---------- */
/* everything at the electronics store; until there is one, telephones at the shop */
function mdStore(k){return MD.el||(k==='p'?MD.sh:null);}
const MD_DESK=/^(programmer|engineer|scientist|author|reporter|teacher|professor|judge|merchant|shopkeeper|banker|doctor|librarian|director|photographer|technician|electrician)$/;
/* how much somebody wants a thing they do not have (0: not at all). A television is for the household; a telephone and a computer are one's own */
function mdWant(o,k){if(!mdGrown(o)||mdHas(o,k))return 0;const s=o.spec,teen=s.age_stage==='teen',el=isElder(o),h=mdH(o,k);
 if(k==='p')return el?(h<.6?.6:0):teen?1.6:1;
 if(!MD.pw||!MD.el)return 0;
 if(k==='t'){if(teen||!s.home)return 0;const key=rtnKey(o);if(!key||key[0]==='o'||MD.tvK.has(key))return 0;return h<.86?1:0;}
 if(k==='c')return MD_DESK.test(s.role||'')?1.2:(teen?h<.5:h<.22)?.7:0;return 0;}
function mdAfford(o,k){return clsCoin(o)>=MD_G[k][2]+2;}
function mdNext(o){for(const k of ['p','t','c'])if(mdWant(o,k)>0&&mdStore(k)&&mdAfford(o,k))return k;return null;}
function mdGive(o,k,paid){const s=o.spec;if(!MD_G[k]||mdHas(o,k))return false;s.gd=(typeof s.gd==='string'?s.gd:'')+k;const m=mdMem();m.n[k]=(m.n[k]||0)+1;if(k==='t'){const key=rtnKey(o);if(key)MD.tvK.add(key);}MD.tvT=0;
 MD.log.push([Math.round(RT),k,paid?1:0]);if(MD.log.length>60)MD.log.splice(0,20);return true;}
/* the first of each kind is news; after that the chronicle hears of it now and then, not every time */
function mdSaid(o,k){const m=mdMem(),nm=mdNm(o),n=m.n[k]||0,G=MD_G[k];
 if(n===1){drama(k==='p'?nm+' has bought a telephone: the first one in the village. Nobody else has one yet, so it has not rung.':k==='t'?nm+' has carried home the village\'s first television. Half the street came to look at it.':nm+' has bought the village\'s first computer, and is reading the instructions.',true,G[0]);return;}
 if(NOW()-(m.sT||0)<3*36e5)return;m.sT=NOW();
 drama(pick(k==='p'?[nm+' has bought a telephone and has already called three people to say so.',nm+' has a telephone now, and keeps looking at it.']:k==='t'?[nm+' has bought the family a television.','There is a television at '+nm+'\'s now. The neighbours have noticed.']
  :[nm+' has bought a computer and will not be seen for a week.',nm+' has a computer now, and opinions about it.']),false,G[0]);}
function mdBuy(o,k,B,quiet){if(!MD_G[k]||!(mdWant(o,k)>0)||!mdAfford(o,k))return false;const s=o.spec,pr=MD_G[k][2];s.coin=+Math.max(0,clsCoin(o)-pr).toFixed(1);if(!mdGive(o,k,1))return false;
 try{const r=B&&B.k==='elec'?'technician':'shopkeeper',q=people().find(x=>x.spec.role===r&&x!==o);if(q)q.spec.coin=+Math.min(999,clsCoin(q)+pr*.25).toFixed(1);}catch(e){}
 if(!quiet)try{mdSaid(o,k);}catch(e){}mdKeep();return true;}
/* what somebody owns counts towards their standing as the coins did that paid for it: nobody is poorer in the eyes of the village for a television */
{const _cs=clsScore;clsScore=function(o,by){let w=0;try{const g=o&&o.spec&&o.spec.gd;if(typeof g==='string')for(const k of g)if(MD_G[k])w+=MD_G[k][2];}catch(e){}if(!w)return _cs.apply(this,arguments);const s=o.spec,c=clsCoin(o);s.coin=c+w;try{return _cs.apply(this,arguments);}finally{s.coin=c;}};}

/* ---------- going to buy it ---------- */
try{Object.assign(BGO,{phbuy:{k:'shop',sp:'browse',go:'going to the shop for a telephone',lab:'buying a telephone at the shop',anim:'interact',dur:[9,14]},
  ebuy:{k:'elec',sp:'till',go:'going to the electronics store',lab:'at the counter of the electronics store',anim:'interact',dur:[10,16]},
  elook:{k:'elec',sp:'browse',go:'going to look in at the electronics store',lab:'looking at the televisions',anim:'idle',dur:[10,18]},
  desk:{k:'office',sp:'desk',go:'going to the office',lab:'writing a program at the office',anim:'sit',seat:.34,dur:[50,80]},
  deskw:{k:'office',sp:'desk',go:'going to the office to write',lab:'writing at a desk at the office',anim:'sit',seat:.34,dur:[44,70]},
  deskp:{k:'office',sp:'desk',go:'going to the office',lab:'drawing plans at the office',anim:'sit',seat:.34,dur:[40,64]},
  deskn:{k:'office',sp:'desk',go:'going to the office',lab:'putting the numbers into the computer at the office',anim:'sit',seat:.34,dur:[40,64]},
  tvb:{k:'home',sp:'tv',go:'going home',lab:'watching television',anim:'crouch',dur:[60,110]},
  tvs:{k:'home',sp:'sofa',go:'going home',lab:'watching television',anim:'sit',seat:.33,dur:[60,110]}});
 Object.assign(PLC_BWHY,{phbuy:'everybody will have one soon',ebuy:'has saved up for it',elook:'looking costs nothing',desk:'the program will not write itself',deskw:'a desk, and some quiet',deskp:'the plans have to be drawn somewhere',deskn:'the numbers have to add up',tvb:'the day is done',tvs:'the day is done'});}catch(e){}
const MD_LEIS=/^(wander|explore|stroll|social|visit|rest|alone|lean|gossip|stretch|listen|home|watch|fetch|errand)$/;
function mdLoose(q){const l=q&&q.life;if(!l||!q.alive||!mdGrown(q)||!rtnFree(q)||q.held||q.air||q.carried||q.talking||q.seated||q.forcePlan||q.__wet||q.__sea||q.__box||(q.downT>0)||(q.dying>0)||l.stage==='go')return false;return l.stage==='idle'||MD_LEIS.test(l.act||'wander');}
function mdSpare(q){const rb=q.__rb||rtnBlock(q);if(!/^(free|family|sunday|out|play|lunch)$/.test(rb)&&!(rb==='work'&&(!rtnTrade(q)||isElder(q))))return false;const n=npcNeeds(q);return n.food>=30&&n.rest>=22;}
function mdOpenNow(){const r=routine();return r.ph!=='night'&&r.hr>=8&&r.hr<20;}
/* now and then somebody with the coins for it and an hour to spare sets off for the shop */
function mdShopTick(){if(!mdOpenNow()||!(MD.sh||MD.el))return;const P=people(),n=P.length;let tries=Math.min(n,300);
 while(tries-->0){const q=P[(MD.i++)%n];if(!mdLoose(q)||!mdSpare(q))continue;const k=mdNext(q);if(!k)continue;const B=mdStore(k);if(!B||Math.hypot(B.x-q.g.position.x,B.z-q.g.position.z)>(LBIG?420:85))continue;
  const why=B.k==='elec'?'ebuy':'phbuy',sp=BGO[why].sp,L=B.K.spots&&B.K.spots[sp];if(!L||!L.some((s,i)=>bldSpotFree(B,sp+i,q)))return;twSend(q,B,why,Rn(.3,1.5));q.__mdk=k;return;}}
/* and somebody who cannot afford it yet goes to look */
{const _vc=vChoose;vChoose=function(o){try{if(MD.el&&mdGrown(o)&&mdOpenNow()&&Math.random()<.02&&!mdNext(o)&&(mdWant(o,'t')>0||mdWant(o,'c')>0||mdWant(o,'p')>0)){const B=MD.el,L=B.K.spots.browse;if(L&&L.some((s,i)=>bldSpotFree(B,'browse'+i,o))&&Math.hypot(B.x-o.g.position.x,B.z-o.g.position.z)<(LBIG?420:90)){o.__bp={a:'bgo',b:B.id,why:'elook'};o._why=null;return 'bgo';}}}catch(e){softErr('modern choose',e);}return _vc.apply(this,arguments);};}
const MD_CODE=['writing a program that counts the grain','teaching the computer to add up','hunting a mistake in the program','writing a program to keep the mail in order','making the computer draw a map of the village','arguing with the computer, and losing'];
{const _ud=bldUseDo;bldUseDo=function(o,l,B){const r=_ud.apply(this,arguments);try{const w=l.why;
   if(w==='phbuy'||w==='ebuy'){const p=o.__mdk,k=p&&mdWant(o,p)>0&&mdAfford(o,p)&&mdStore(p)===B?p:mdNext(o);o.__mdk=null;l.it=k&&mdStore(k)===B?k:null;l.label=l.it?'buying a '+MD_G[l.it][1]+(B.k==='elec'?' at the electronics store':' at the shop'):B.k==='elec'?'asking what everything costs':'looking at the telephones in the shop';}
   else if(w==='elook')l.label=pick(['looking at the televisions','trying every telephone in the store','watching all the televisions at once','asking what a computer is for','reading the price twice']);
   else if(w==='desk'||w==='deskw'||w==='deskp'||w==='deskn'){o.lifeAnim='sit';lpSet(o,'type');if(w==='desk'&&Math.random()<.6)l.label=pick(MD_CODE)+', at the office';}
   else if(w==='tvb'||w==='tvs'){if(l.fl){l.label=l.fl;l.fl=null;}MD.tvT=Math.min(MD.tvT,RT+.4);}}catch(e){softErr('modern do',e);}return r;};}
{const _dn=bldUseDone;bldUseDone=function(o,l,B){try{const w=l.why,n=npcNeeds(o);
   if(w==='phbuy'||w==='ebuy'){if(l.it&&mdBuy(o,l.it,B))mdAfter(o,l.it);}
   else if(w==='desk'){if(o.spec.role==='programmer')jbCoded(o);}else if(w==='deskw'){if(o.spec.role==='author')jbWrote(o);}
   else if(w==='tvb'||w==='tvs'){n.rest=Math.min(100,n.rest+10);n.social=Math.min(100,n.social+8);}else if(w==='elook')n.social=Math.min(100,n.social+4);}catch(e){softErr('modern done',e);}return _dn.apply(this,arguments);};}
/* straight out of the shop: a telephone is tried at once, a television or a computer is carried home */
function mdAfter(o,k){if(k==='p'){o.forcePlan='phone';o.__ph={k:'new'};}else{o.forcePlan='mdhome';o.__box=k;}}

/* the day the shop first has them, the ones with money to spare have one by the evening, and it is said once */
function mdFound(){const m=mdMem();if(m.v)return 0;const A=people().filter(mdGrown);if(A.length<12||!(MD.sh||MD.el))return 0;m.v=1;m.t=NOW();
 const C=A.filter(o=>mdWant(o,'p')>0&&mdAfford(o,'p')).sort((a,b)=>clsCoin(b)+mdH(b,'f')*30-clsCoin(a)-mdH(a,'f')*30),n=clamp(Math.round(A.length*.2),2,160);let got=0;
 for(const o of C.slice(0,n))if(mdBuy(o,'p',MD.el||MD.sh,true))got++;
 if(got)drama('The shop has begun to sell telephones. '+got+(got>1?' people':' person')+' bought one on the first day, and spent the afternoon calling across the square.',true,'📱');mdKeep(true);return got;}
/* while nobody was watching, the shop was open all the same */
function mdAway(){const m=mdMem(),now=NOW();if(!m.v||!m.t){m.t=now;return 0;}const h=Math.min(72,(now-m.t)/36e5);m.t=now;if(h<.5||!(MD.sh||MD.el))return 0;
 const A=people().filter(mdGrown);let n=Math.min(40,Math.floor(h*A.length*.012)),got=0;for(let i=0;i<A.length*2&&got<n;i++){const o=pick(A),k=mdNext(o);if(k&&mdBuy(o,k,mdStore(k),got>0))got++;}if(got)mdKeep(true);return got;}

/* ---------- the telephone in use ---------- */
const MD_USE=/^(wander|explore|stroll|rest|alone|lean|home|watch|errand|social|visit|gossip|own|stretch|listen)$/;
{const _np=npcPlan;npcPlan=function(o){const f=o&&o.forcePlan,a=_np.apply(this,arguments);if(f||!o||!o.person||window.__NOAUTO)return a;
  try{if(MD_USE.test(a)&&mdHas(o,'p')&&routine().ph!=='night'&&rtnFree(o)&&mdGrown(o)){const s=o.spec;if(Math.random()<(s.age_stage==='teen'?.28:isElder(o)?.05:.12)){rtnClear(o);return 'phone';}}}catch(e){softErr('modern plan',e);}return a;};}
{const _ns=npcStart;npcStart=function(o){const r=_ns.apply(this,arguments);try{const l=o&&o.life;if(l&&l.stage==='go'){if(l.act==='phone'){npcLeave(o);mdPhoneGo(o);}else if(l.act==='mdhome'){npcLeave(o);mdBoxGo(o);}}}
  catch(e){softErr('modern start',e);try{o.life.act='wander';}catch(q){}}return r;};}
{const _na=npcArrive;npcArrive=function(o){const l=o&&o.life,a=l&&l.act;if(a==='phone'||a==='mdhome'){try{if(a==='phone')mdPhoneDo(o);else mdBoxDo(o);}catch(e){softErr('modern act',e);l.stage='do';l.until=T+2;}return;}
  const r=_na.apply(this,arguments);try{if(a==='shelter'&&l.stage==='do'&&l.act==='shelter')mdIndoors(o);}catch(e){softErr('modern indoors',e);}return r;};}
/* kept in by the weather: the television, the telephone, the computer */
function mdIndoors(o){const l=o.life,key=rtnKey(o),p=o.g.position;if(!key||isBaby(o))return;const R=MD.pw&&MD.tv.get(key);
 if(R&&Math.hypot(R.x-p.x,R.z-p.z)<3.2&&Math.random()<.5){l.tvw=l.until;l.label='watching television, out of the weather';const h=key[0]==='h'&&o!==KS.obj?HOMES.get(+key.slice(1)):null;
  if(h){let i=0;for(const q of rtnOf(o))if(q!==o&&q.__tvs)i++;const s=mdSeatOf(h,i),dx=p.x-h.pos.x,dz=p.z-h.pos.z,a=Math.atan2(-h.pos.x,-h.pos.z),front=dx*Math.sin(a)+dz*Math.cos(a);if(Math.hypot(dx,dz)<1.05||(front>.9&&Math.hypot(dx,dz)<1.9&&Math.abs(dx*Math.cos(a)-dz*Math.sin(a))<.7))mdSeat(o,s.x,s.z);}
  const y=Math.atan2(R.x-p.x,R.z-p.z);if(o.seated){o.g.rotation.y=y;o._yawT=null;}else o._yawT=y;MD.tvT=Math.min(MD.tvT,RT+.4);return;}
 if(isKid(o))return;if(mdHas(o,'p')&&Math.random()<.22){vlProp(o,'phone');lpSet(o,'phone');l.label='on the telephone, out of the weather';}
 else if(MD.pw&&mdHas(o,'c')&&Math.random()<.25){vlProp(o,'laptop');lpSet(o,'hold');l.label='on the computer, out of the weather';}}
try{Object.assign(AMB_ACTWHY,{phone:'somebody might have called',mdhome:'it will not carry itself'});}catch(e){}
/* they stop where they stand, if there is room to stand there */
function mdPhoneGo(o){const l=o.life,p=o.g.position,X=o.__ph||{};o.__ph=null;l.pk=X.k||(Math.random()<.42?'call':Math.random()<.14?'snap':'look');l.cw=X.w||null;l.with=null;l.sub=null;l.haul=null;l.place=null;
 const s=plcSpot(o,p.x,p.z,.8,12)||[p.x,p.z];vSetGo(o,s[0],s[1],l.pk==='call'&&l.cw?'answering the telephone':l.pk==='new'?'unwrapping the new telephone':'taking out the telephone');}
function mdBeep(q){try{if(RT<MD.ring||!twSnd())return;const d=camera.position.distanceTo(q.g.position),g=clamp(1-(d-4)/16,0,1);if(g<.05)return;MD.ring=RT+18;const t=AU.ctx.currentTime+.05;for(let i=0;i<2;i++){tone(1318.5,'sine',t+i*.42,.006,.022*g,.16);tone(1568,'sine',t+i*.42+.14,.006,.022*g,.16);}}catch(e){}}
/* somebody to call: a friend, or the one they are married to, who has a telephone and a moment, and is not standing right there */
function mdRing(o){const p=o.g.position,Bn=o.spec.bonds||{},P=people(),n=P.length,st=Math.floor(Math.random()*n);let b=null,bs=0;
 for(let i=0;i<n&&i<420;i++){const q=P[(st+i)%n];if(q===o||!mdHas(q,'p')||!mdLoose(q))continue;if(Math.hypot(q.g.position.x-p.x,q.g.position.z-p.z)<14)continue;const v=(Bn[q.spec.name]||0)+(q.spec.name===o.spec.partner?40:0)+Math.random()*12;if(v>bs){bs=v;b=q;}}
 if(!b||bs<8)return null;const l=b.life;try{npcLeave(b);}catch(e){}b.forcePlan='phone';b.__ph={k:'call',w:o};l.stage='idle';l.act=null;l.wait=T+Rn(.4,1.2);b.target=null;rtnClear(b);try{bondAdd(o,b,1);}catch(e){}mdBeep(b);return b;}
function mdPhoneDo(o){const l=o.life,k=l.pk||'look',teen=o.spec.age_stage==='teen';l.stage='do';o.target=null;vlProp(o,'phone');o.lifeAnim='idle';
 if(k==='call'){let q=l.cw&&l.cw.alive&&l.cw.life&&l.cw.life.act==='phone'&&l.cw.life.pk==='call'?l.cw:null;const mine=!l.cw;if(mine)q=mdRing(o);l.cw=q;lpSet(o,'call');if(Math.random()<.6)vAnim(o,'talk','idle');
  l.label=q?'on the telephone with '+mdNm(q):pick(mine?['on the telephone','on the telephone, waiting for somebody to pick up','calling home','ordering something by telephone']:['on the telephone']);l.until=T+Rn(10,20);
  if(q&&!mine&&q.life.stage==='do')q.life.until=Math.max(q.life.until,T+8);}
 else if(k==='snap'){lpSet(o,'snap');l.label=pick(['taking a picture with the telephone','taking a picture of the sky','taking a picture of nothing in particular']);l.until=T+Rn(5,8);}
 else if(k==='new'){lpSet(o,'phone');l.label='trying every button on the new telephone';l.until=T+Rn(10,16);}
 else{lpSet(o,'phone');l.label=pick(teen?['looking at the telephone','typing very fast on the telephone','laughing at something on the telephone']:['looking something up on the telephone','reading the news on the telephone','typing a message, one finger at a time','checking the time on the telephone']);l.until=T+Rn(8,18);}}
/* the box goes home in both arms */
function mdBoxGo(o){const l=o.life,k=o.__box;if(!MD_G[k]||!o.spec.home){o.__box=null;l.act='wander';const h=nearHome(o,2,6);plcGo(o,h[0],h[1],'wandering',false);return;}
 const d=jbDoorOf(o);l.with=null;l.sub=null;l.haul=null;l.place=null;vSetGo(o,d.x,d.z,'carrying the new '+MD_G[k][1]+' home');o.moveAnim=va(o,'carry')?'carry':null;try{propOn(vlHand(o),'crate',o);}catch(e){}}
function mdBoxDo(o){const l=o.life,k=o.__box;o.__box=null;l.stage='do';o.target=null;o.moveAnim=null;try{propOff(o);}catch(e){}vAnim(o,'pick','idle');l.label=k==='t'?'setting up the television':'setting up the computer';l.until=T+Rn(5,8);MD.tvT=0;}

/* ---------- television: one set to a household, the whole village on one channel ---------- */
const MD_PROG=['the news','the weather','a film','cartoons','a quiz','the match','a programme about the sea','a programme about the stars'],MD_GLO=[0x3a6cb0,0x5fa0d8,0xe89a5a,0x9fd8f0,0x8a5aaa,0x4f9f5a,0x2a7ab0,0x4a5a9a];
/* one picture of what is on, drawn from plain shapes; it stands still until the next cut */
function mdDraw(){const x=MD.cx,k=MD.prog,s=MD.shot,F=(c,a,b,w,h)=>{x.fillStyle=c;x.fillRect(a,b,w,h);},C=(c,a,b,r)=>{x.fillStyle=c;x.beginPath();x.arc(a,b,r,0,7);x.fill();},man=(a,b,h,c)=>{C('#e8b890',a,b-h*.82,h*.17);F(c,a-h*.2,b-h*.62,h*.4,h*.62);};
 if(k===0){F('#27508a',0,0,64,40);F('#3a6cb0',0,0,64,12);F('#e8e4da',34+(s%2)*4,6,22,14);F(['#c85a4a','#5a9a5a','#d8b040'][s%3],36+(s%2)*4,8,18,10);man(18,34,22,'#2a2f3a');F('#8a6a44',2,30,40,10);F('#d83a3a',0,36,64,4);}
 else if(k===1){F('#5fa0d8',0,0,64,40);x.fillStyle='#6fae5a';x.beginPath();x.moveTo(10,8);x.lineTo(40,4);x.lineTo(54,18);x.lineTo(44,36);x.lineTo(16,34);x.lineTo(6,20);x.fill();C('#ffd84a',20+s%3*8,14,4);C('#f2f2f2',38,24-s%2*6,4);C('#f2f2f2',42,25-s%2*6,3.4);man(56,40,18,'#3a4a6a');}
 else if(k===2){const d=s%3;F(d?'#e89a5a':'#1c2a4a',0,0,64,26);C(d?'#ffe08a':'#e8e8f0',46-d*10,12,5);F(d?'#5a7a4a':'#26382a',0,26,64,14);x.fillStyle=d?'#4a6a8a':'#1a2436';x.beginPath();x.moveTo(0,26);x.lineTo(18,12);x.lineTo(34,26);x.fill();man(20+d*6,38,14,'#3a2a2a');man(30+d*6,38,13,'#8a3a4a');}
 else if(k===3){F(['#7fd0f0','#f0d07f','#b0e89a'][s%3],0,0,64,40);F('#5fb85a',0,30,64,10);C('#ffd84a',52,8,5);const a=20+(s%4)*7,b=24-(s%2)*6;C('#e8603a',a,b,8);C('#fff',a-3,b-2,2.4);C('#fff',a+3,b-2,2.4);C('#222',a-3,b-2,1);C('#222',a+3,b-2,1);F('#222',a-3,b+3,6,1.4);}
 else if(k===4){F('#4a2a6a',0,0,64,40);for(let i=0;i<4;i++)F(i===s%4?'#ffe070':['#d84a4a','#4a8ad8','#4ab86a','#d88a3a'][i],6+i*14,6,10,10);man(32,40,18,'#d8d0e8');F('#7a4a9a',22,32,20,8);}
 else if(k===5){F('#3f8f4a',0,0,64,40);x.strokeStyle='#e8f0e8';x.lineWidth=1;x.strokeRect(3,3,58,34);x.beginPath();x.moveTo(32,3);x.lineTo(32,37);x.stroke();x.beginPath();x.arc(32,20,6,0,7);x.stroke();for(let i=0;i<8;i++)C(i%2?'#e84a3a':'#3a5ae8',8+((i*23+s*9)%48),8+((i*13+s*5)%24),1.8);C('#fff',20+(s*11)%26,14+(s*7)%14,1.2);}
 else if(k===6){F('#1a5a8a',0,0,64,40);F('#2a7ab0',0,0,64,10);const a=14+(s%4)*9;x.fillStyle='#e8b04a';x.beginPath();x.ellipse(a,22,8,4,0,0,7);x.fill();x.beginPath();x.moveTo(a-7,22);x.lineTo(a-13,17);x.lineTo(a-13,27);x.fill();C('#222',a+4,21,.9);for(let i=0;i<4;i++)C('rgba(255,255,255,.5)',44+i*4,30-i*6-s%3*2,1.4);F('#3a8a5a',50,28,2,12);F('#3a8a5a',56,24,2,16);}
 else{F('#0c1024',0,0,64,40);for(let i=0;i<22;i++)F('#e8ecff',(i*37+s*3)%64,(i*23)%40,1,1);C('#c8a078',44,16,7);x.strokeStyle='#e8d8a8';x.lineWidth=1.4;x.beginPath();x.ellipse(44,16,12,3,-.4,0,7);x.stroke();const a=8+(s%5)*5;F('#d8dce4',a,26,8,3);F('#e85a3a',a-3,26.5,3,2);C('#8fd8ff',a+6,27.5,1.4);}
 MD.tx.needsUpdate=true;}
function mdScr(on){if(!MD.mOn){const c=document.createElement('canvas');c.width=64;c.height=40;MD.cx=c.getContext('2d');const t=MD.tx=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.minFilter=t.magFilter=THREE.LinearFilter;t.generateMipmaps=false;MD.prog=Math.floor(Math.random()*MD_PROG.length);MD.shot=0;mdDraw();
  MD.mOn=new THREE.MeshBasicMaterial({map:t,toneMapped:false});MD.mOff=new THREE.MeshBasicMaterial({color:0x0d0f13});MD.c2=new THREE.Color(MD_GLO[MD.prog]);}return on?MD.mOn:MD.mOff;}
/* a screen at work: lines of a program, standing still */
function mdCode(){if(MD.mCode)return MD.mCode;const c=document.createElement('canvas');c.width=48;c.height=30;const x=c.getContext('2d');x.fillStyle='#101826';x.fillRect(0,0,48,30);x.fillStyle='#22324a';x.fillRect(0,0,48,4);const col=['#7fd0a0','#e8d890','#8fb8f0','#e89a8a','#c8d0dc'];for(let i=0;i<8;i++){const a=3+(i*5)%9;x.fillStyle=col[i%5];x.fillRect(a,7+i*2.8,8+(i*7)%22,1.4);}
 const t=MD.txC=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.minFilter=t.magFilter=THREE.LinearFilter;t.generateMipmaps=false;return MD.mCode=new THREE.MeshBasicMaterial({map:t,toneMapped:false});}
function mdGlow(){if(MD.gM)return MD.gM;const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(.35,'rgba(255,255,255,.32)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);
 MD.gT=new THREE.CanvasTexture(c);MD.gM=new THREE.SpriteMaterial({map:MD.gT,color:0x9cc7e6,transparent:true,opacity:.34,depthWrite:false,blending:THREE.AdditiveBlending});return MD.gM;}
/* a cut every few seconds, another programme every minute or two; the light in the doorway goes over softly from one to the next */
function mdFrame(dt){if(!MD.mOn||(!MD.on.size&&!MD.scrN))return;if(RT>MD.chT){MD.chT=RT+Rn(3,6);MD.shot++;if(RT>(MD.pgT||0)){if(MD.pgT)MD.prog=(MD.prog+1+Math.floor(Math.random()*(MD_PROG.length-1)))%MD_PROG.length;MD.pgT=RT+Rn(150,280);}mdDraw();MD.c2.setHex(MD_GLO[MD.prog]);}
 if(MD.gM)MD.gM.color.lerp(MD.c2,Math.min(1,dt*1.5));}
function mdTvGeo(stand){if(MD.geo[stand])return MD.geo[stand];const k=bldKit(11),o={s:5},y=stand?.24:0;if(stand){k.box(.42,.22,.3,0,0,0,'#8a6a44',o);k.box(.46,.02,.34,0,.22,0,'#6b4a2e',o);}
 k.box(.46,.31,.1,0,y+.03,0,'#26282d',o);k.box(.2,.03,.16,0,y,0,'#3a3d42',o);for(const s of [-1,1])k.box(.012,.2,.012,s*.07,y+.33,-.02,'#8d939b',{s:5,rz:s*-.5});
 const b=k.bk.values().next().value,g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(b.pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(b.nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(b.col,3));g.computeBoundingSphere();MD.geo[stand]=g;
 if(!MD.geoS)MD.geoS=new THREE.PlaneGeometry(.39,.24);return g;}
/* where the set stands: against the back wall of a tent or a cabin, on the cupboard in a house */
function mdTvSpot(key){if(key[0]==='h'){const r=HOMES.get(+key.slice(1));if(!r)return null;const a=Math.atan2(-r.pos.x,-r.pos.z),big=r.lvl>=3,lx=big?.04:.2,lz=big?-.62:-.46,c=Math.cos(a),n=Math.sin(a);
   return {x:r.pos.x+lx*c+lz*n,z:r.pos.z-lx*n+lz*c,y:gY(r.pos.x,r.pos.z),rot:a,stand:1,dx:r.pos.x+1.02*n,dz:r.pos.z+1.02*c};}
 if(key[0]==='b'){const B=BLD.byId.get(+key.slice(1));if(!B||B.stage<5||B.k!=='home')return null;const w=bldWorld(B,-2.02,1.1);return {x:w.x,z:w.z,y:(B.y||gY(B.x,B.z))+.75,rot:B.rot+Math.PI/2,stand:0};}return null;}
function mdTvDrop(key){const R=MD.tv.get(key);if(!R)return;MD.tv.delete(key);try{if(R.G.parent)R.G.parent.remove(R.G);}catch(e){}}
function mdTvSync(){const P=people(),K=new Map(),W=new Set(),A=new Set();
 for(const o of P){const l=o.life;if(o.__box&&!(o.forcePlan==='mdhome'||(l&&l.act==='mdhome')))o.__box=null;
  if(l&&l.stage==='do'){if((l.act==='fam'&&l.fs&&l.fs.k==='tv')||(l.act==='shelter'&&l.tvw===l.until)){const k=rtnKey(o);if(k)W.add(k);}else if(l.act==='bgo'&&(l.why==='tvb'||l.why==='tvs'))W.add('b'+l.b);}
  if(!o.alive||!mdHas(o,'t'))continue;const key=rtnKey(o);if(!key||key[0]==='o')continue;A.add(key);if(o.__box!=='t'&&!K.has(key))K.set(key,o);}
 MD.tvK=A;MD.on=W;const cx=camera.position.x,cz=camera.position.z,dark=mdDark();
 for(const key of K.keys()){const s=mdTvSpot(key);let R=MD.tv.get(key);if(!s){if(R)mdTvDrop(key);continue;}const sig=Math.round(s.x*20)+','+Math.round(s.z*20)+','+s.stand;if(R&&R.sig!==sig){mdTvDrop(key);R=null;}
  if(!R){const G=new THREE.Mesh(mdTvGeo(s.stand),bldMat('wall'));G.castShadow=true;G.receiveShadow=true;const sc=new THREE.Mesh(MD.geoS,mdScr(0));sc.position.set(0,(s.stand?.24:0)+.185,.052);G.add(sc);let gl=null;   // one mesh with the screen on it: a group standing in the open would count as something to walk round
   if(s.stand){gl=new THREE.Sprite(mdGlow());gl.scale.set(1.5,1.3,1);gl.visible=false;scene.add(gl);gl.position.set(s.dx,s.y+.5,s.dz);G.userData.gl=gl;}
   G.position.set(s.x,s.y,s.z);G.rotation.y=s.rot;G.userData.tv=1;scene.add(G);R={G,sc,gl,sig,x:s.x,z:s.z};MD.tv.set(key,R);}
  const on=MD.pw&&W.has(key),near=Math.hypot(s.x-cx,s.z-cz)<70;R.G.visible=near;R.sc.material=mdScr(on);if(R.gl)R.gl.visible=near&&on&&dark;}
 for(const key of [...MD.tv.keys()])if(!K.has(key)){const R=MD.tv.get(key);if(R&&R.gl&&R.gl.parent)R.gl.parent.remove(R.gl);mdTvDrop(key);}}
{const _td=mdTvDrop;mdTvDrop=function(key){const R=MD.tv.get(key);try{if(R&&R.gl&&R.gl.parent)R.gl.parent.remove(R.gl);}catch(e){}return _td(key);};}
/* on the floor inside, where the walls leave alone whoever sits; up again the moment they turn to something else */
function mdSeat(o,x,z){const p=o.g.position;p.x=x;p.z=z;p.y=gY(x,z);o.target=null;o.seated=true;o.__tvs=1;}
/* getting up: out by the door, never through a wall */
function mdUp(o){if(!o||!o.__tvs)return;o.__tvs=0;o.seated=false;try{const h=homeRec(o),p=o.g.position;if(!h||o.held||o.air||o.carried)return;const dx=p.x-h.pos.x,dz=p.z-h.pos.z;if(Math.hypot(dx,dz)>1.3)return;
  const a=Math.atan2(-h.pos.x,-h.pos.z),c=Math.cos(a),n=Math.sin(a),lx=Math.max(-.5,Math.min(.5,dx*c-dz*n));p.x=h.pos.x+lx*c+1.5*n;p.z=h.pos.z-lx*n+1.5*c;p.y=gY(p.x,p.z);}catch(e){}}
{const _nl=npcLeave;npcLeave=function(o){mdUp(o);return _nl.apply(this,arguments);};}
{const _nf=npcFinish;npcFinish=function(o){mdUp(o);return _nf.apply(this,arguments);};}
function mdSeatOf(r,i){const s=MD_TVS[i%MD_TVS.length],k=r.lvl>=3?1:.74,a=Math.atan2(-r.pos.x,-r.pos.z),c=Math.cos(a),n=Math.sin(a);return {x:r.pos.x+s[0]*k*c+s[1]*k*n,z:r.pos.z-s[0]*k*n+s[1]*k*c};}
/* in the evening, a household that has one sits down in front of it */
const MD_TVS=[[-.6,.42],[0,.56],[.6,.42],[-.32,-.04],[.32,-.04]];
function mdTvSeat(S,o){S.at=S.at.filter(q=>q[0].alive&&q[0]!==o&&q[0].life&&q[0].life.fs===S);const used=new Set(S.at.map(q=>q[1]));let i=0;for(const j of isKid(o)?[3,4,1,0,2]:[1,0,2,3,4])if(!used.has(j)){i=j;break;}S.at.push([o,i]);return i;}
{const _rs=rtnScene;rtnScene=function(o,key,H){const S=_rs.apply(this,arguments);try{if(S&&S.t===T&&!S.md){S.md=1;if(MD.pw&&MD.tvK.has(key)&&/^(sit|quiet|chores|story|play)$/.test(S.k)){const h=routine().hr,d=new Date(NOW()).getDay(),eve=h>=17.3||h<1.5,we=(d===0||d===6)&&h>=13;
    if((eve||we)&&Math.random()<(eve?(/story|play/.test(S.k)?.3:.55):.22)){const kids=H.concat(o).some(isKid);S.k='tv';S.until=T+Rn(90,150);mdScr(1);S.lab=Math.random()<.4?'watching television':'watching '+MD_PROG[MD.prog||0]+(/^a (film|quiz)/.test(MD_PROG[MD.prog||0])?' on television':'');}}}}catch(e){softErr('tv scene',e);}return S;};}
{const _rw=rtnWhat;rtnWhat=function(S,o){if(S&&S.k==='tv')return S.lab||'watching television';return _rw.apply(this,arguments);};}
function mdTvGo(o,key,S,H){const l=o.life,R=MD.tv.get(key);if(!R)return false;const w=rtnWith(o,H.filter(q=>!lwIn(q)));
 if(key[0]==='b'){const B=BLD.byId.get(+key.slice(1));if(!B||B.stage<5||!B.K.spots||!B.K.spots.tv)return false;const kid=isKid(o);if(!bldGoUse(o,B,kid?'tvb':'tvs')&&!bldGoUse(o,B,kid?'tvs':'tvb'))return false;l.fs=null;l.fl=(S.lab||'watching television')+w;l.label='going home to watch television';return true;}
 const r=HOMES.get(+key.slice(1));if(!r)return false;const i=mdTvSeat(S,o),q=mdSeatOf(r,i),x=q.x,z=q.z;
 l.act='fam';l.stage='go';l.fs=S;l.fi=i;l.fl=(S.lab||'watching television')+w;l.tvs={x,z};plcFace(o,R.x,R.z);const far=Math.hypot(x-o.g.position.x,z-o.g.position.z)>6;plcGo(o,x,z,far?'going home to watch television':l.fl,false);return true;}
{const _fg=rtnFamGo;rtnFamGo=function(o){try{const key=rtnKey(o);if(key&&MD.pw&&MD.tvK.has(key)){const l=o.life,H=rtnFam(o),S=rtnScene(o,key,H);if(S&&S.k==='tv'){l.with=null;l.sub=null;l.haul=null;l.fs=null;l.tvs=null;if(o===KS.obj&&key[0]==='h'){_fg.apply(this,arguments);const R=MD.tv.get(key);if(R&&l.act==='fam')plcFace(o,R.x,R.z);return;}if(mdTvGo(o,key,S,H))return;S.k='sit';}}}catch(e){softErr('tv go',e);}return _fg.apply(this,arguments);};}
{const _fd=rtnFamDo;rtnFamDo=function(o){const r=_fd.apply(this,arguments);try{const l=o.life,S=l.fs,s=o.spec;if(!S)return r;
   if(S.k==='tv'){const q=l.tvs,p=o.g.position;const far=q?Math.hypot(q.x-p.x,q.z-p.z):0;if(far>1.7){l.fs=null;l.tvs=null;l.label='on the way home';o.lifeAnim='idle';l.until=T+Rn(1,3);return r;}if(q&&far<1)mdSeat(o,q.x,q.z);const f=l.fc;if(f){const y=Math.atan2(f.x-p.x,f.z-p.z);if(o.seated){o.g.rotation.y=y;o._yawT=null;}else o._yawT=y;}o.lifeAnim='crouch';l.until=Math.max(l.until,Math.min(S.until,T+100)+Rn(0,3));MD.tvT=Math.min(MD.tvT,RT+.4);}
   else if(MD.pw&&(S.k==='quiet'||S.k==='sit')&&mdHas(o,'c')&&Math.random()<.4){vlProp(o,'laptop');o.lifeAnim='crouch';lpSet(o,'hold');l.label=pick(s.age_stage==='teen'?['playing a game on the computer','on the computer at home']:['on the computer at home','writing a letter on the computer','doing the accounts on the computer','reading the news on the computer']);}
   else if((S.k==='quiet'||S.k==='sit'||S.k==='out')&&mdHas(o,'p')&&!isKid(o)&&Math.random()<(s.age_stage==='teen'?.4:.1)){vlProp(o,'phone');o.lifeAnim='idle';lpSet(o,'phone');l.label=pick(['on the telephone at home','reading something on the telephone','typing a message on the telephone']);}
  }catch(e){softErr('modern home',e);}return r;};}
/* a house has room on the rug in front of the cupboard */
try{BK.home.spots.tv=[[-.72,.42,-2,1.05],[-.72,1.08,-2,1.05],[-1.15,.75,-2,1.05],[-.65,1.62,-2,1.05]];BK.home.spots.sofa=[[-.12,.53,-2,.8],[-.12,.97,-2,1.2]];
 const _hm=BK.home.make;BK.home.make=function(k,B){_hm.apply(this,arguments);const I={s:5,c:'in'},c=bPick(B,['#6a7f96','#8a6f5a','#6f8a6a','#96706f'],'s'),d=bPick(B,['#4f6178','#6b5443','#546b50','#765554'],'s');
  k.box(.5,.3,.86,-.05,0,.75,c,I);k.box(.12,.6,.86,.17,0,.75,d,I);for(const z of [.275,1.225])k.box(.5,.42,.09,-.05,0,z,d,I);k.box(.36,.05,.8,-.11,.3,.75,BC.cream,{s:5,c:'in',flat:1});};}catch(e){}

/* ---------- the power plant ---------- */
BK.power={n:'Power plant',i:'⚡',w:11,d:7.4,h:3.6,need:60,far:1,hill:1,col:'#5a6a7a',doorX:-3.4,doorW:1.7,doorH:2.4,about:'Two stacks, a cooling tower and a turbine that hums all night. With it the village has electricity: televisions, computers, and light without a flame.',
 make(k,B){const wall='#b9b4a8',trim='#6a6f76',I={s:5,c:'in'},hw=B.hw,hd=B.hd,h=3.6;bShell(k,B,wall,{door:'#4a5560',trim});
  k.box(11.3,.2,7.7,0,h-.02,0,'#7d8288',{s:4});for(const s of [-1,1]){k.box(11.2,.34,.16,0,h+.18,s*(hd-.02),wall,{s:4});k.box(.16,.34,7.5,s*(hw-.02),h+.18,0,wall,{s:4});}
  for(const x of [-4.3,-3.0]){k.cyl(.3,.44,5.2,x,h+.1,-2.3,'#cfcabd',{s:4,seg:12});for(const y of [1.1,2.7,4.3])k.cyl(.462-(y+.55)*.027,.462-y*.027,.55,x,h+.1+y,-2.3,'#b5403a',{s:4,seg:12,flat:1});k.cyl(.34,.34,.1,x,h+5.3,-2.3,BC.dark,{s:4,seg:12});}
  k.cyl(1.5,2.1,2.7,2.9,h+.1,-.5,'#d6d2c8',{s:4,seg:18});k.cyl(1.68,1.5,1.5,2.9,h+2.8,-.5,'#d6d2c8',{s:4,seg:18});k.cyl(1.72,1.72,.1,2.9,h+4.3,-.5,'#9a958b',{s:4,seg:18});k.cyl(1.4,1.4,.06,2.9,h+4.22,-.5,BC.dark,{s:4,seg:18,flat:1});
  for(const x of [-.9,1.3,3.5])bWin(k,B,'f',x,1.55,1.1,1.45,{trim});for(const x of [-3.4,-.6,2.2])bWin(k,B,'b',x,1.6,1.2,1.3,{trim});for(const z of [-1.6,1.4]){bWin(k,B,'l',z,1.4,1.1,1.5,{trim});bWin(k,B,'r',z,1.4,1.1,1.5,{trim});}
  // the sign: a bolt on a yellow plate
  k.box(.86,.86,.06,-3.4,2.62,hd+.07,'#e8c040',{s:5,flat:1});k.box(.12,.34,.03,-3.33,3.06,hd+.11,BC.dark,{s:5,flat:1,rz:-.5});k.box(.3,.09,.03,-3.4,2.98,hd+.11,BC.dark,{s:5,flat:1});k.box(.12,.34,.03,-3.47,2.7,hd+.11,BC.dark,{s:5,flat:1,rz:-.5});
  // transformers against the wall, with their insulators
  for(const x of [1.1,2.4]){k.box(.95,1.15,.5,x,0,hd+.3,'#66776c',{s:5});for(const e of [-.28,0,.28]){k.cyl(.05,.07,.26,x+e,1.15,hd+.3,'#e8e2d2',{s:5,seg:7});k.sph(.05,x+e,1.45,hd+.3,BC.iron,{s:5,seg:6});}for(let i=0;i<5;i++)k.box(.8,.03,.03,x,.2+i*.18,hd+.57,BC.iron,{s:5});}
  bLantern(k,-2.2,2.2,hd+.1);
  // the turbines, the generator, the pipes
  for(const [x,c] of [[-1.9,'#4f6a5a'],[1.2,'#5a6a7a']]){k.cyl(.78,.78,2.3,x,.98-1.15,-1.7,c,{s:5,c:'in',seg:14,rz:Math.PI/2});k.cyl(.86,.86,.14,x-.8,.98-.07,-1.7,BC.iron,{s:5,c:'in',seg:14,rz:Math.PI/2});k.cyl(.86,.86,.14,x+.8,.98-.07,-1.7,BC.iron,{s:5,c:'in',seg:14,rz:Math.PI/2});
   k.box(2.5,.2,1.5,x,0,-1.7,BC.stone,I);k.cyl(.11,.11,1.75,x,1.7,-1.7,'#b5763a',{s:5,c:'in',seg:8});k.box(.5,.34,.04,x,.9,-.9,'#d8cdb8',{s:5,c:'in',flat:1});for(let i=0;i<3;i++)k.sph(.05,x-.14+i*.14,.98,-.87,['#d8442c','#e8c040','#5fb87a'][i],{s:5,c:'in',seg:5});}
  k.box(1.5,1.3,1.1,4.3,0,-2.5,'#6a5a4a',I);k.box(1.1,.4,.8,4.3,1.3,-2.5,BC.iron,I);k.cyl(.13,.13,5.6,-.35,3.1-2.8,-2.9,'#b5763a',{s:5,c:'in',seg:8,rz:Math.PI/2});
  // the desk with the dials, and the big switch
  k.box(2.4,.86,.6,2.8,0,2.75,'#5a6a7a',I);k.box(2.4,.5,.08,2.8,.86,2.98,'#3a3d42',I);for(let i=0;i<5;i++){k.cyl(.11,.11,.03,1.95+i*.42,1.12-.015,2.93,'#efe6d6',{s:5,c:'in',seg:10,rx:Math.PI/2,flat:1});k.box(.02,.09,.02,1.95+i*.42,1.1,2.91,'#b5403a',{s:5,c:'in',flat:1,rz:(i-2)*.4});}
  k.box(.5,.9,.14,.2,.45,hd-.2,'#3a3d42',I);k.box(.06,.46,.06,.2,.95,hd-.33,'#b5403a',{s:5,c:'in',rx:.5});for(const [x,z] of [[-4.6,2.6],[-4.6,1.9],[4.6,.9]])k.cyl(.26,.26,.7,x,0,z,'#b5403a',{s:5,c:'in',seg:9});},
 spots:{work:[[-1.9,-.45,-1.9,-2],[1.2,-.45,1.2,-2],[2.8,2.05,2.8,3.2],[.2,2.75,.2,3.6],[4.3,-1.4,4.3,-2.5]]}};

/* ---------- the electronics store ---------- */
BK.elec={n:'Electronics store',i:'📺',w:8,d:6,h:2.9,need:40,hill:1,col:'#3f6f9a',doorX:-2.4,doorW:1.5,doorH:2.2,about:'Telephones in a glass case, a wall of televisions all showing the same thing, and a computer nobody is allowed to touch.',
 make(k,B){const wall='#e4e0d6',trim='#35506b',I={s:5,c:'in'},hw=B.hw,hd=B.hd,h=2.9;bShell(k,B,wall,{door:'#35506b',trim});
  k.box(8.3,.18,6.3,0,h-.02,0,'#6f7a82',{s:4});for(const s of [-1,1]){k.box(8.2,.3,.16,0,h+.16,s*(hd-.02),wall,{s:4});k.box(.16,.3,6.1,s*(hw-.02),h+.16,0,wall,{s:4});}
  k.cyl(.03,.03,1.5,2.9,h+.1,-1.6,BC.iron,{s:4,seg:5});for(const y of [.8,1.1,1.4])k.box(.6-(y-.8)*.5,.025,.025,2.9,h+.1+y,-1.6,BC.iron,{s:4});k.cyl(.42,.1,.14,-2.6,h+.42,-1.4,'#d9dde2',{s:4,seg:12,rx:.7});k.cyl(.03,.03,.4,-2.6,h+.1,-1.5,BC.iron,{s:4,seg:5});
  bWin(k,B,'f',1.1,.85,4.2,1.6,{trim});bAwning(k,B,1.1,4.6,['#3f6f9a','#efe6d6'],{y:2.72});bSign(k,B,'#3f6f9a',{w:1.6});k.box(.34,.22,.03,-2.4,2.52,hd+.125,'#1c1f24',{s:5,flat:1});k.box(.26,.15,.02,-2.4,2.555,hd+.14,'#9cc7e6',{s:5,flat:1});
  bWin(k,B,'l',.4,1.3,1.2,1.0,{trim});bWin(k,B,'r',1.2,1.3,1.2,1.0,{trim});bLantern(k,-3.45,2.0,hd+.1);
  // the wall of televisions
  k.box(5.0,2.3,.2,-1.3,.25,-hd+.26,'#2f3338',I);for(let r=0;r<2;r++)for(let i=0;i<4;i++)k.box(1.05,.74,.12,-3.1+i*1.2,.55+r*1.0,-hd+.4,'#1c1f24',I);
  // the counter and the till
  k.box(2.5,1.0,.55,2.3,0,-1.05,'#35506b',I);k.box(2.6,.06,.68,2.3,1.0,-1.05,'#d9dde2',I);k.box(.4,.26,.34,3.0,1.06,-1.05,'#3a3d42',I);k.box(.3,.2,.03,3.0,1.32,-.93,'#9cc7e6',{s:5,c:'in',flat:1,rx:-.3});
  // the table of telephones and computers
  k.box(2.4,.74,1.0,-.2,0,.25,'#c9c2b2',I);k.box(2.5,.05,1.1,-.2,.74,.25,'#efe6d6',I);for(let i=0;i<5;i++)k.box(.09,.02,.17,-1.1+i*.2,.8,.5,'#1c1f24',{s:5,c:'in',flat:1,ry:.2});
  for(const x of [-.1,.6]){k.box(.36,.02,.26,x,.8,.1,'#8d939b',I);k.box(.36,.24,.02,x,.82,-.04,'#8d939b',{s:5,c:'in',rx:-.2});k.box(.3,.18,.01,x,.85,-.025,'#9cc7e6',{s:5,c:'in',flat:1,rx:-.2});}
  bShelf(k,-3.68,.7,2.2,1.9,Math.PI/2,['#d8442c','#e8c040','#3f6f9a','#efe6d6','#5fb87a','#2f3338']);for(const [x,z,y] of [[3.4,1.9,0],[3.4,2.45,0],[3.4,2.15,.42],[2.75,2.4,0]])k.box(.62,.42,.5,x,y,z,'#c9a571',I);},
 spots:{work:[[2.0,-1.85,2.0,0],[2.9,-1.85,2.9,0]],till:[[1.7,-.38,1.9,-1.5],[2.8,-.38,2.6,-1.5]],browse:[[-2.9,-1.75,-2.9,-3],[-1.5,-1.75,-1.5,-3],[0,-1.75,0,-3],[-.9,1.15,-.9,.2],[.5,1.15,.5,.2],[-2.95,.7,-4,.7]]}};

/* ---------- the office ---------- */
BK.office={n:'Office',i:'🏢',w:9,d:6.6,h:3,need:56,hill:1,col:'#5a7a8a',doorW:1.6,doorH:2.25,about:'Eight desks, eight screens and one water cooler. The ones who work with their heads come here to do it sitting down.',
 make(k,B){const wall='#dcd8cc',trim='#4a6474',I={s:5,c:'in'},hw=B.hw,hd=B.hd,h=3;bShell(k,B,wall,{door:'#4a6474',trim});
  k.box(9.3,.18,6.9,0,h-.02,0,'#6f7a82',{s:4});for(const s of [-1,1]){k.box(9.2,.3,.16,0,h+.16,s*(hd-.02),wall,{s:4});k.box(.16,.3,6.7,s*(hw-.02),h+.16,0,wall,{s:4});}k.box(1.3,.6,1.0,2.6,h+.1,-1.5,'#8d939b',{s:4});
  for(const x of [-2.9,2.9])bWin(k,B,'f',x,1.05,2.2,1.4,{trim});for(const x of [-3.2,0,3.2])bWin(k,B,'b',x,1.45,1.8,1.0,{trim});for(const z of [-1.6,1.3]){bWin(k,B,'l',z,1.2,1.5,1.2,{trim});bWin(k,B,'r',z,1.2,1.5,1.2,{trim});}
  bSign(k,B,'#5a7a8a',{w:1.7});bLantern(k,1.25,2.0,hd+.1);
  // two rows of desks, each with its screen and its stool
  for(const [z,sz] of [[-2.72,-2.0],[-.18,.55]])for(const x of z<-1?[-3.4,-1.7,1.7,3.4]:[-3.0,-1.3,1.3,3.0]){k.box(1.3,.05,.64,x,.7,z,'#c9a571',I);for(const e of [-.58,.58])k.box(.06,.7,.56,x+e,0,z,'#8d939b',I);k.box(.1,.16,.1,x,.75,z-.14,'#3a3d42',I);k.box(.56,.38,.05,x,.89,z-.14,'#1c1f24',I);k.box(.4,.02,.14,x,.755,z+.14,'#d9dde2',{s:5,c:'in',flat:1});bStool(k,x,sz);}
  // the meeting table, the water cooler, something green
  bTable(k,-3.25,2.05,.62,{col:'#a8875c'});bStool(k,-4.0,2.05);bStool(k,-2.5,2.05);bStool(k,-3.25,2.8);k.box(.34,.9,.34,3.95,0,2.7,'#efe6d6',I);k.cyl(.15,.15,.4,3.95,.9,2.7,'#7fb4d8',{s:5,c:'in',seg:10});
  for(const [x,z] of [[-.95,2.85],[4.05,-.9]]){k.cyl(.17,.13,.3,x,0,z,'#b5763a',{s:5,c:'in',seg:8});k.sph(.3,x,.62,z,'#4f8a4a',{s:5,c:'in',seg:7});k.sph(.2,x+.1,.9,z,'#5f9a58',{s:5,c:'in',seg:6});}
  bRug(k,0,1.9,1.5,2.2,'#5a7a8a');bShelf(k,0,-hd+.3,1.5,1.7,0,['#8a2f3a','#3f5f8a','#b58a3a','#4f7a4a','#efe6d6']);},
 spots:{desk:[[-3.4,-2.0,-3.4,-3],[-1.7,-2.0,-1.7,-3],[1.7,-2.0,1.7,-3],[3.4,-2.0,3.4,-3],[-3.0,.55,-3.0,-1],[-1.3,.55,-1.3,-1],[1.3,.55,1.3,-1],[3.0,.55,3.0,-1]],work:[[3.45,2.3,3.95,2.7]],sit:[[-4.0,2.05,-3.25,2.05],[-2.5,2.05,-3.25,2.05],[-3.25,2.8,-3.25,2.05]]}};
const MD_DESKS=[[-3.4,-2.72],[-1.7,-2.72],[1.7,-2.72],[3.4,-2.72],[-3.0,-.18],[-1.3,-.18],[1.3,-.18],[3.0,-.18]];

/* ---------- when the village wants them, and whose idea they are ---------- */
{const W={power:c=>c.n>=26?1.6+Math.min(1.6,c.n/60):0,elec:c=>c.n>=20&&(c.has.shop||c.n>40)?1.7+Math.min(1.5,c.n/70):0,office:c=>c.has.power&&c.n>=34?1.5+Math.min(1.5,c.n/70)+(c.roles.programmer?.4:0):0};
 for(const k in W){BK[k].want=W[k];if(!BLD_KINDS.includes(k))BLD_KINDS.push(k);}
 Object.assign(BLD_FOUND,{power:['engineer','smith','scientist','builder'],elec:['shopkeeper','merchant','programmer','engineer'],office:['programmer','engineer','judge','merchant','reporter']});}

/* the engineers do not wait to be asked: the power plant first, the store soon after. These two do not take a place from what the village
   or the player already has in hand */
{const _bc=bldCap;bldCap=function(c){let n=0;for(const B of BLD.list)if(B.stage<5&&(B.k==='power'||B.k==='elec'))n++;return _bc.apply(this,arguments)+n;};}
function mdProject(){const m=mdMem(),now=NOW();if((m.pp&&m.pe)||RT<(MD.pT||0))return;MD.pT=RT+90;const c=bldCtx(),got=k=>(c.has[k]||0)+(c.act[k]||0)>0||bldMem().ask.includes(k);
 const go=(k,f)=>{if(got(k)){m[f]=now;return;}if(bldStart(k,false)){m[f]=now;saveSoon();}else MD.pT=RT+600;};
 if(!m.pp){if(c.n>=26)go('power','pp');return;}if(c.n>=20&&now-m.pp>8*6e4)go('elec','pe');}

/* ---------- the parts that glow and move ---------- */
function mdQuads(L){const P=[],U=[];for(const [x,y,z,w,h] of L){const a=w/2,b=h/2;P.push(x-a,y-b,z,x+a,y-b,z,x+a,y+b,z,x-a,y-b,z,x+a,y+b,z,x-a,y+b,z);U.push(0,0,1,0,1,1,0,0,1,1,0,1);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.computeBoundingSphere();return g;}
Object.assign(TW_FXK,{
 power:B=>({extra:[],own:[],far:80,tick(F){if(RT<(F.sm||0))return;F.sm=RT+.5;const w=bldWorld(B,2.9+Rn(-.5,.5),-.5+Rn(-.5,.5));emit('puff',new THREE.Vector3(w.x,(B.y||0)+8.1,w.z),new THREE.Vector3(Rn(-.08,.3),Rn(.7,1.1),Rn(-.1,.1)),5,.55,'#eef1f3',.5,.987);
   if(Math.random()<.35){const a=Math.random()<.5,c=bldWorld(B,a?-4.3:-3.0,-2.3);emit('puff',new THREE.Vector3(c.x,(B.y||0)+9.1,c.z),new THREE.Vector3(Rn(-.05,.3),Rn(.7,1),Rn(-.08,.08)),3.6,.3,'#9a9896',.4,.985);}}}),
 elec:B=>{const L=[];for(let r=0;r<2;r++)for(let i=0;i<4;i++)L.push([-3.1+i*1.2,.92+r*1.0,-B.hd+.468,.93,.62]);const g=mdQuads(L),m=new THREE.Mesh(g,mdScr(0));B.g.add(m);MD.scrN=(MD.scrN||0)+1;
   return {own:[g],extra:[m],far:50,tick(F){const on=MD.pw;if(on!==F.on){F.on=on;m.material=mdScr(on);}}};},
 office:B=>{const S=[],g=new THREE.PlaneGeometry(.5,.32);for(const [x,z] of MD_DESKS){const m=new THREE.Mesh(g,mdScr(0));m.position.set(x,1.08,z-.112);B.g.add(m);S.push(m);}MD.scrN=(MD.scrN||0)+1;
   return {own:[g],extra:S,far:44,tick(F){if(RT<(F.t||0))return;F.t=RT+.6;for(let i=0;i<S.length;i++){const q=B.occ&&B.occ['desk'+i],on=MD.pw&&!!(q&&q.alive&&q.life&&q.life.act==='bgo'&&q.life.b===B.id&&q.life.stage==='do'&&q.life.sk==='desk'+i);S[i].material=on?mdCode():mdScr(0);}}};}});

/* ---------- two trades that come with the wires ---------- */
Object.assign(JB,{electrician:['🔌','Electrician','keeps the lights on and mends the wires','seeing to the wiring',26,70,4],technician:['🔧','Technician','sells and mends telephones, televisions and computers','minding the electronics store',20,0,2]});
for(const r of ['electrician','technician']){const q=JB[r];ROLE_NAME[r]=[q[0],q[1]];NR_INFO[r]=[q[0],q[2]];ROLE_LABEL[r]=q[3];ROLE_ICON[r]=q[0];}
try{Object.assign(CLS_WAGE,{electrician:6.2,technician:5.8});Object.assign(CLS_JOB,{electrician:11,technician:11});BLD_FOUND.power.push('electrician');BLD_FOUND.elec.push('technician');}catch(e){}
{const _jw=jbWant;jbWant=function(r,A,cnt){if(r==='electrician'&&!MD.pw)return 0;if(r==='technician'){if(!MD.el||A<JB.technician[4])return 0;return A>=90?2:1;}return _jw.apply(this,arguments);};}
{const _jf=jbFit;jbFit=function(r,o){let v=_jf.apply(this,arguments);try{if(r==='electrician'||r==='technician'){const t=vtr(o),el=isElder(o)?1:0;v+=r==='electrician'?(t.work||0)*1.1+(t.honest||0)*.3-el*2.5+(/^(smith|builder|engineer)$/.test(o.spec.role||'')?1.4:0):(t.social||0)*.6+(t.work||0)*.6-el+(/^(merchant|programmer)$/.test(o.spec.role||'')?1.2:0);}}catch(e){}return v;};}
/* a round of the doors where something runs on electricity */
function mdWireStops(o){const S=[],p=o.g.position,P=people().filter(q=>q!==o&&q.spec.home&&mdGrown(q)&&(mdHas(q,'t')||mdHas(q,'c'))&&Math.hypot(q.spec.home.x-p.x,q.spec.home.z-p.z)<70);
 for(let i=0;i<2&&P.length;i++){const q=P.splice(Math.floor(Math.random()*P.length),1)[0],d=jbDoorOf(q),nm=jbNm(q);S.push({x:d.x,z:d.z,fx:d.fx,fz:d.fz,anim:i?'interact':'crouch',go:'going to '+nm+'\'s to see to the wiring',lab:pick(['checking the wiring at ','mending a socket at ','putting up an aerial at '])+nm+'\'s',dur:[7,11]});}
 const d=rtnDoorOf(['elec','office','cinema','factory','hall','hosp','school'],o);if(d)S.push({x:d.x,z:d.z,fx:d.fx,fz:d.fz,anim:'interact',go:'going to look at the fuse box of '+d.n,lab:'changing a fuse at '+d.n,dur:[6,9]});return S;}
NR.electrician={go(o,l){l.ns='';vlProp(o,'hammer');if(Math.random()<.5&&twPlace(o,l,'power','going to the power plant')){l.ns='plant';return;}const S=mdWireStops(o);if(S.length){jbRoundGo(o,l,S,'going to see to the wiring');return;}
   if(twPlace(o,l,'power','going to the power plant'))l.ns='plant';else twIdle(o,l,'untangling wire at home');},
 arrive(o,l){if(l.ns==='round'){jbRoundArrive(o,l);return;}twStand(o,l,['interact','work','crouch'],l.ns==='home'?'untangling wire at home':pick(['watching the dials at the power plant','oiling the turbine','listening to the hum of the generator','throwing the big switch, and looking pleased']),34,56);},
 tick(o,l){jbRoundTick(o,l);},done(o,l){o.lpose=null;jbCount('wired');}};
NR.technician={go(o,l){l.ns='';if(!twPlace(o,l,'elec','going to open the electronics store'))twIdle(o,l,'mending a telephone at home');},
 arrive(o,l){twStand(o,l,['interact','work'],l.ns==='home'?'mending a telephone at home':pick(['behind the counter of the electronics store','mending a telephone','setting up the televisions','explaining what a computer is for']),40,64);l.cT=T+Rn(5,9);},
 tick(o,l){if(l.ns==='home'||T<l.cT)return;l.cT=T+Rn(7,12);const C=jbIn('elec');if(!C.length){vAnim(o,pick(['interact','work','fold']),'interact');return;}const q=pick(C);evFace(o,q.g.position.x,q.g.position.z);vAnim(o,'talk','interact');l.label='serving '+jbNm(q);},done(o,l){}};
/* the engineers look in on the turbines too, and the ones who work at a screen have a desk once there is an office */
{const g=NR.engineer.go;NR.engineer.go=function(o,l){if(MD.pw&&Math.random()<.3){l.ns='';vlProp(o,'scroll');if(twPlace(o,l,'power','going to see to the turbines at the power plant')){l.ns='fac';return;}}return g.apply(this,arguments);};}
try{JB_SEAT.programmer=[.85,'desk','code','codet'];JB_SEAT.author=[.6,'write','deskw','writet'];JB_SEAT.scientist=[.7,'exper','deskn'];JB_SEAT.engineer=[.25,'deskp'];}catch(e){}
Object.assign(JB_MIND,{electrician:['Everybody wants light. Nobody wants a pole in front of the house.','It is always the fuse. Except when it is not.','I told them not to touch it. They touched it.'],technician:['Have you tried turning it off and on again? No. Nobody ever has.','They drop it in the pond and then they ask if it is broken.','It does a hundred things. They use it to tell the time.']});
Object.assign(JB_DAY,{electrician:'keeps the lights on',technician:'minds the electronics store'});Object.assign(JB_AT,{power:['electrician'],elec:['technician']});
try{Object.assign(JBS,{electrician:{post:[o=>Math.random()<.5?rtnTo(o,rtnRole(o,/^(engineer|builder|smith)$/),'talking over the wiring with',{anim:'talk',dur:[8,12]}):null]},technician:{}});}catch(e){softErr('modern chains',e);}

/* ---------- what the menus and the people say about it ---------- */
{const _bi=bldInfo;bldInfo=function(B){const I=_bi.apply(this,arguments);try{if(B&&B.stage>=5&&I&&Array.isArray(I.l)){const n=mdMem().n;
   if(B.k==='elec'||(B.k==='shop'&&!MD.el)){const L=[];for(const k of ['p','t','c'])if(n[k])L.push(n[k]+' '+MD_G[k][1]+(n[k]>1?'s':''));if(L.length)I.l.push('Sold in the village so far: '+L.join(', ')+'.');if(B.k==='elec'&&!MD.pw)I.l.push('The televisions are dark: there is no power plant yet.');}
   else if(B.k==='power'){I.l.push('The village has electricity.'+(MD.tvK.size?' '+MD.tvK.size+' home'+(MD.tvK.size>1?'s have':' has')+' a television.':''));}
   else if(B.k==='office'){const k=twIn(B).filter(q=>/^desk/.test(q.life.why||'')).length;if(k)I.l.push(k+(k>1?' people are':' person is')+' at a desk just now.');}}}catch(e){}return I;};}
{const M=['It rang in the middle of supper. Twice.','I only use it to tell the time. That is what I say.','You press here, and somebody on the other side of the pond says hello.'],V=['We watched until the picture went to snow.','There is a man on the television who knows the weather. He was wrong.','The children know all the songs from it already.'];
 const _mm=murMind;murMind=function(o){const L=_mm(o);try{if(mdHas(o,'p')&&Math.random()<.5){const F=murFresh(M);if(F)L.push([1.6,F]);}if(MD.pw&&MD.tvK.size&&MD.tvK.has(rtnKey(o))&&Math.random()<.5){const F=murFresh(V);if(F)L.push([1.6,F]);}}catch(e){}return L;};}
{const _gt=gpTies;gpTies=function(o){const L=_gt.apply(this,arguments);try{const g=o&&o.spec&&o.spec.gd;if(typeof g==='string'&&g){const W=[];for(const k of ['p','t','c'])if(g.indexOf(k)>=0)W.push('a '+MD_G[k][1]);if(W.length)L.push(MD_G[g.indexOf('c')>=0?'c':g.indexOf('t')>=0?'t':'p'][0]+' Owns '+(W.length>2?W[0]+', '+W[1]+' and '+W[2]:W.join(' and ')));}}catch(e){}return L;};}
/* Job can have a telephone too, once there is somewhere that sells one */
function mdShopList(){try{const has=n=>SHOP.some(s=>s[0]===n);if((MD.sh||MD.el)&&!has('a telephone'))SHOP.push(['a telephone','📱',26,'useful']);if(MD.el&&MD.pw&&!has('a television set'))SHOP.push(['a television set','📺',70,'showy'],['a computer','💻',95,'useful']);}catch(e){}}

/* ---------- a wish the player can grant: the thing they cannot afford ---------- */
function mdLack(o){for(const k of ['p','t','c'])if(mdWant(o,k)>0&&mdStore(k)&&!mdAfford(o,k))return k;return null;}
try{AMBK.gadget={i:'📱',ok:o=>ambGrown(o)&&mdGrown(o)&&mdMem().v&&mdLack(o)?1.5:0,init:o=>{const x=mdLack(o);return x?{x}:null;},want:(o,a)=>a.x==='p'?'a telephone of '+ambHis(o)+' own':a.x==='t'?'a television for the family':'a computer of '+ambHis(o)+' own',
  prog:(o,a)=>mdHas(o,a.x)?1:clamp(clsCoin(o)/(MD_G[a.x][2]+2),.05,.95),won:(o,a)=>mdHas(o,a.x)||(a.x==='t'&&MD.tvK.has(rtnKey(o))),lost:(o,a)=>NOW()-(a.t||0)>SNS_FADE?ambCap(ambHe(o))+' stopped looking in at the shop window.':null,plan:()=>null,why:'',
  say:['Everybody has one but me.','I have been saving. It is slow.','I only want to see what all the fuss is about.'],win:(o,a)=>`${o.spec.name} has ${a.x==='p'?'a telephone':a.x==='t'?'a television':'a computer'} at last.`,cheer:['It works! It really works!','Mine. My very own.']};
 SNS_GRANT.gadget=(o,a)=>{if(!MD_G[a.x])return false;if(!mdHas(o,a.x))mdGive(o,a.x,0);mdKeep(true);return true;};}catch(e){}

/* ---------- the clock of all this ---------- */
function mdTick(){if(RT<MD.t)return;MD.t=RT+2;if(!MD.t0)MD.t0=RT;
 let pw=null,el=null,sh=null;for(const B of BLD.list){if(B.stage<5)continue;if(B.k==='power')pw=pw||B;else if(B.k==='elec')el=el||B;else if(B.k==='shop')sh=sh||B;}
 if(!!pw!==MD.pw){MD.pw=!!pw;MD.tvT=0;const m=mdMem();if(pw&&!m.pw&&RT-MD.t0>20&&running&&!window.__NOAUTO){m.pw=NOW();try{drama('The power plant is running. For the first time there is light in the village that nobody had to strike a match for.',true,'⚡');}catch(e){}saveSoon();}}
 MD.el=el;MD.sh=sh;
 if(RT>MD.tvT){MD.tvT=RT+3;try{mdTvSync();}catch(e){softErr('tv sync',e);}}
 if(!running||S.dead||window.__NOAUTO)return;if(RT-MD.t0<16)return;try{if(!WORLDOK.ready||WORLDOK.loading)return;}catch(e){}
 mdShopList();mdKeepDue();const m=mdMem();
 if(!m.v){mdFound();MD.seen=1;MD.sT=RT+Rn(40,80);return;}
 if(!MD.seen){MD.seen=1;try{mdAway();}catch(e){softErr('modern away',e);}MD.sT=RT+Rn(30,60);return;}
 if(RT>MD.aT){MD.aT=RT+60;m.t=NOW();}
 try{mdProject();}catch(e){softErr('modern project',e);}
 if(RT>MD.sT){MD.sT=RT+clamp(14400/Math.max(20,people().length),10,120)*Rn(.7,1.3);try{mdShopTick();}catch(e){softErr('modern shop',e);}}}
{const _vt=vlLifeTick;vlLifeTick=function(dt){_vt.apply(this,arguments);try{mdTick();}catch(e){softErr('modern',e);}};}
{const f=updObjects;updObjects=function(dt){const r=f.apply(this,arguments);try{mdFrame(dt);}catch(e){}return r;};}
