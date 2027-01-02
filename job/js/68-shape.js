/* ---------- everybody carries their things in the same order ----------
   A person of this game carries up to some 250 notes: where they are heading, what they hold, when they last looked round... Each was written down the first time it was needed, so everybody
   ended up with an order of their own, and a phone that wants to read "is this one asleep?" had to search each person's pockets from scratch: measured on the same kind of engine an iPhone
   has, reading took more than ten times as long as it takes when all are alike. Now everybody is born with all their pockets, empty, in one order: the phone looks once, and knows where it is
   for everybody. An empty pocket reads the same as none at all, so nobody behaves any differently. */
function Being(){this.id=this.spec=this.alive=this.hp=this.maxhp=this.g=this.state=this.t=this.target=this.claimed=this.by=this.created=this.mood=this.person=this.creature=this.hostile=this.move=
 this.speed=this.model=this.size=this.mixer=this.clips=this.amap=this.seat=this.seatH=this.groups=this.radius=this.hit=this.life=this.held=this.air=this.carried=this.dying=
 this.oheld=this.oair=this.downT=this.talking=this.moving=this.seated=this.lifeAnim=this.__gk=this.human=this.ageStage=this.fem=this.curA=this.act=this.handR=this._slow=this._vis=
 this._ld=this._li=this.__hrT=this._yawT=this.__ix=this.__px=this.__lp=this._acc=this.__rl39=this.__hr=this._hx=this.run=this.__bed=this.lpose=this.moveAnim=this.__instr=this.__pk=
 this.lifeOnce=this.__gps=this.__gpl=this.forcePlan=this.__ageSpd=this.__bs=this.__bd=this.__go=this.__pz=this._hz=this._ht=this._hy=this.__sy=this.__nav=this.__cpl=this.__amb=
 this._spdV=this.__bp=this.__syOn=this.__vb=this.__pb=this.__hbT=this.__head=this._crw=this._c=this._zz=this.__rb=this._qt=this.curSpeed=this._tg=this._bd=this._bt=this._qx=
 this._qz=this._v=this.__wd=this.__gT=this.__gx=this.__gz=this.__yv=this.__yi=this.__yT=this.__yx=this.__yz=this.__cm=this.__yt=this.__bw=this._why=this.__slA=this.__slX=this.__slZ=
 this.__slT=this.__rise=this.__lz=this.__bn=this.__own=this._fc=this._far=this._cm=this._mt=this._on=this._pf=this._bw=this._ph=this._cd=this._mw=this._fl=this._bk=this._rk=
 this._tr=this.__drG=this.pp=this.__dkT=this.speakUntil=this._fdD=this._fdS=this.__path=this._crwW=this.__iw=this.__dkY=this.__lpT=this.__wz=this.__flip=this._ico=this.__wait=
 this.__slIn=this.__hl=this.__hlN=this.__ageE=this.__hp=this.__vy=this.__vyT=this.__lieY=this.__viaDoor=this.__hlS=this._wash=this.__hlSp=this.__jb=this.__rp=this.__rpT=this.prop=
 this.__nb=this.__crib=this.__nv=this.__bnL=this.__spG=this.__ownU=this.__spQ=this.__habD=this.bb=this._gT=this.__ph=this.__spP=this.__nlW=this._cv=this._crow=this._cs=this._sx=
 this._sz=this.__sink=this.__sea=this.upT=this.__drop=this.__rfT=this.__rfI=this._opT=this.__nlT=this.__nlK=this.__nlD=this.__nlN=this.__nlDT=this.__nlB=this.__nlPaid=this.__hlW=
 this.__hlT=this.__sfT=this.rprop=this.__cplT=this.__psc=this.__psh=this.__prs=this.__wet=this.__xt=this.__sgp=this.__sgB=this.__fdH=this.__hlG=this.__wyT=this.__wyO=this.__todT=
 this.__tvs=this.__doorT=this.__spd0=this.__nk=this.__nlP=this._lookUntil=this.__story=this.__sp=this.__lvl=this.__grT=this.__tod=this.__cry=this.__doze=this._crwNo=this.__tries=
 this.__tryT=this.__spT=this.__hcl=this.__nlG=this.__vs=this.__svT=this.__sv0=this.__spW=this.__gpc=this.__sit60=this.__wetT=this.__hlP=this.__hlX=this.__hlZ=this.wmesh=this.__wyG=
 this.__spD=this.__lpEnd=this.__lost=this.__alb=this.__bad=this.__bb=this.__bhd=this.__bi=this.__bib=this.__bnA=this.__bnC=this.__bnF=this.__bnK=this.__bnO=this.__bnR=this.__bnT=
 this.__bnV=this.__box=this.__bt=this.__bx=this.__bxA=this.__c17=this.__call=this.__cr=this.__elG=this.__elT=this.__elv=this.__ev=this.__evA=this.__evD=this.__evF=this.__evGo=this.__evHold=this.__evI=this.__evL=this.__evS=this.__evSeat=
 this.__evT=this.__ez=this.__f57in=this.__f57p=this.__fire=this.__flT=this.__fnA=this.__fnR=this.__fst=this.__gr=this.__gsA=this.__gsL=this.__gsT=this.__gsV=this.__h=this.__hb=
 this.__heir=this.__hlA=this.__hold=this.__home=this.__hyB=this.__in=this.__jn=this.__joining=this.__jq=this.__jwT=this.__leg=this.__lf=this.__lmb=this.__lot=this.__lwFear=this.__lwScare=
 this.__lyT=this.__mdk=this.__mk=this.__mo=this.__nlTip=this.__noH=this.__on=this.__ownMiss=this.__ownTry=this.__ox=this.__oz=this.__pace=this.__pair=this.__pet=this.__poseT=
 this.__pt=this.__pxS=this.__q=this.__rec=this.__rf=this.__riseIn=this.__rsT=this.__sailed=this.__sc=this.__slL=this.__slx=this.__slz=this.__sol=this.__soothed=this.__spNo=
 this.__spWv=this.__srv=this.__stay=this.__stl=this.__sy59=this.__sz=this.__tgt=this.__tk=this.__tp=this.__trip=this.__u=this.__uv=this.__via=this.__vk=this.__wfl=this.__wk=
 this.__wn=this.__wo=this.__wp=this.__wr=this.__wx=this.__wyK=this.__wyS=this.__wzB=this.__wzF=this.__wzP=this.__wzR=this.__ygT=this.__zy=this._bv=this._cl=this._crwNeed=this._cvBad=
 this._d=this._fcHit=this._fcP=this._fcS=this._fcT=this._glow=this._gone=this._h=this._nm48=this._oy=this._su=this._tries=this._w=this.b=this.bonds=this.c2=this.cache=this.effort=
 this.flash=this.flk=this.fst=this.ft=this.h=this.hairColor=this.i=this.images=this.j=this.l=this.modelTier=this.n=this.old=this.onText=this.penB=this.s=this.seaWild=this.sitY=
 this.tail=this.tools=this.vpose=this.vy=this.w=this.x=this._colH=this._colR=this._colT=this._leaving=this.wildZ=undefined;}
function LifeNow(){this.act=this.until=this.stage=this.label=this.gt=this.fc=this.blk=this.priv=this.sw0=this.seat=this.amb=this.lz=this.js=this.haul=this.sub=this.wait=this.with=this.spot=this.b=
 this.why=this.sk=this.fs=this.fl=this.hn=this.fi=this.tvs=this.place=this.pl=this.hops=this.ns=this.bw=this.chT=this.jd=this.jl=this.jn=this.jk=this.n=this.thing=this.n2=this.leg=
 this.wi=this.rs=this.ri=this.rT=this.lead=this.ft=this.jp=this.pk=this.cw=this.cas=this.miss=this.jt=this.hT=this.ham=this.b0=this.tr=this.tick=this.tg=this.gT=this.ch=this.tag=
 this.to=this.lap=this.ambG=this.wb=this.cf=this.cu=this.br=this.hg=this.li=this.laps=this.cT=this.ltT=this.fd=this.fdT=this.bk=this.via=this.wp=this.ex=this.exT=this.t1=this.pT=
 this.ct=this.lvl=this.gpok=this.pose=this.fxT=this.det=this.side=this.cid=this.tk=this.met=this.bs=this.runT=this.sold=this.babyDue=this.parentId=this.pendingBirth=this.spouse=
 this.__uv=this.aside=this.bn=this.boat=this.bt=this.castShadow=this.cn=this.cr=this.el=this.ev=this.eyeT=this.gc=this.gift=this.gpl=this.hs=this.hsR=this.it=this.k=this.kids=
 this.nm=this.pE=this.piano=this.pj=this.qT=this.read=this.receiveShadow=this.scold=this.stand=this.tn=this.tries=this.tvw=this.vy=this.wh=this.what=this.zT=this.zq=undefined;}
function newBeing(o){const b=new Being();for(const k in o)b[k]=o[k];for(const n of KIN.kinds[0].late)b[n]=undefined;return b;}
function lifeBlank(){const l=new LifeNow();l.act=null;l.until=0;l.stage='idle';l.label='';for(const n of KIN.kinds[1].late)l[n]=undefined;return l;}
/* who somebody is, as it comes out of the save: the same, in one order */
function WhoIs(){this.name=this.category=this.role=this.age_stage=this.gender=this.relationship=this.visitor=this.edible=this.visitorHold=this.elder=this.age=this.fam=this.homeShared=this.home=
 this.build=this.eye_color=this.hair_color=this.hair_style=this.height=this.jrep=this.love=this.nd=this.outfit_color=this.relV=this.skin_tone=this.bonds=this.faith=this.jlove=
 this.tr=this.homeV=this.ageSeen=this.hc=this.awe=this.personality=this.worshipJob=this.acc=this.accC=this.ageT=this.ageY0=this.amb=this.movement=this.desc=this.sickUntil=this.woundedUntil=
 this.coin=this.homeXp=this.ageChecked=this.cls=this.clt=this.clb=this.beard=this.gd=this.homeLvl=this.nw=this.description=this.drink=this.hp=this.speed=this.temperament=this.nutrition=
 this.servings=this.ambR=this.holdable=this.rideable=this.sittable=this.sleepable=this.treasure=this.ambD=this.clm=this.parts=this.pivots=this.ppLook=this.rivals=this.gb=this.fit=
 this.use=this.use_line=this.gf=this.gfl=this.wk=this.wb=this.gr=this.grl=this.ap=this.title=this.school=this.fame=this.partner=this.together=this.wins=this.use_pose=this.dk=
 this.caught=this.dis=this.heard=this.elderHair=this.wed=this.dkw=this.jobFeels=this.learn=this.hw=this.sect=this.robbed=this.gx=this.born=this.law=this.scale=this.orT=this.due=
 this.calm=this.risen=this.gy=this.toldJob=this.kidT=this.homePin=this.bug=this.cond=this.jbt=this.scold=this.storyTag=this.dueBy=this.seat=this.jwhy=this.pfeel=this.dkTalk=
 this.whd=this.widow=this.pull=this.spared=this.wat=this.water=this.eng=this.belongs_to=this.lover=this.lvr=this.own=this.ownT=this.ownTemp=this.model=this.ill=this.apprentice=
 this.mom=this.many=this.companion=this.role0=this.ret=this.useLine=this.usedT=this.beard_style=this.buff=this.figure=this.gid=this.hab=this.hok=this.hx=this.legs=this.say=this.tattoo=
 this.way=this.wear=this.doused=this.dream=this.gift=this.hello=this.hurt=this.incarnate=this.ownFor=this.pbond=this.sire=this.sky=this.step=this.twin=this.wantsAns=this.wldTmp=
 this.wzd=this.lk=this.dueJob=this.sireBy=this.mis=undefined;}
/* and should the game ever hang something on somebody that is not on these lists, everybody gets that pocket too, in the order the new ones were met: a dozen people a second are looked at */
const KIN={i:0,t:0,n:0,kinds:[{get:o=>o,n:Object.keys(new Being()).length,has:null,late:[]},{get:o=>o.life,n:Object.keys(new LifeNow()).length,has:null,late:[]}]};
function kinLook(){const P=pplAll();if(!P.length)return;for(let q=0;q<12;q++){if(++KIN.i>=P.length)KIN.i=0;const o=P[KIN.i];for(const k of KIN.kinds){const x=k.get(o);if(!x||(k===KIN.kinds[0]?!(x instanceof Being):!(x instanceof LifeNow)))continue;const L=Object.keys(x);if(L.length<=k.n+k.late.length&&k.late.every(n=>n in x))continue;
  if(!k.has)k.has=new Set(Object.keys(k===KIN.kinds[0]?new Being():new LifeNow()));for(const n of L)if(!k.has.has(n)&&!k.late.includes(n)){k.late.push(n);KIN.n++;}
  for(const p of P){const y=k.get(p);if(y)for(const n of k.late)if(!(n in y))y[n]=undefined;}}}}
setInterval(()=>{try{if(running&&!document.hidden)kinLook();}catch(e){}},1000);
setTimeout(()=>{try{Object.assign(window.__JOB,{KIN,kinLook});}catch(e){}},0);
function sameOrder(s){if(!s||typeof s!=='object'||s.category!=='person')return s;const w=new WhoIs();for(const k in s)w[k]=s[k];return w;}
