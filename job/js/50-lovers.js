/* ================= 50: lovers =================
   Being married is one thing; being in love with somebody else as well is another, and it happens. Somebody who is married, or who lives with somebody,
   can come to have a lover: it grows out of a real friendship, it is a secret at first, and the two meet by the water of an evening, or slip out of bed
   for it at night. Now and then somebody sees them. Sooner or later the one at home finds out, and then it ends, or the marriage ends, or there is a
   fight, or the one at home shrugs and says: be home for supper. Until then the marriage goes on as it was. */
const AF={t:0,try:0,gap:[30,60],cap:.15,E:null,n:0,test:0,log:[]};
function afMem(){return mem.af=mem.af&&typeof mem.af==='object'?mem.af:{};}

/* ---------- two people ---------- */
function afOf(o,M){try{const s=o.spec,n=s.lover;if(!n)return null;for(const q of (M?M.get(n)||[]:people()))if(q!==o&&q.spec.name===n&&q.spec.lover===s.name)return q;}catch(e){}return null;}
function afK(o){const v=o&&o.spec.lvr;return (v&&v.k)||0;}                                       // 0 a secret, 1 it has come out, 2 the one at home has made peace with it
function afSet(a,b,k,t){const now=NOW();a.spec.lover=b.spec.name;b.spec.lover=a.spec.name;a.spec.lvr={t:t||now,k:k||0};b.spec.lvr={t:t||now,k:k||0};AF.log.push(['on']);try{saveSoon();}catch(e){}}
function afEnd(a,b){for(const x of [a,b])if(x&&x.spec){void(x.spec.lover=undefined);void(x.spec.lvr=undefined);}AF.log.push(['off']);try{saveSoon();}catch(e){}}
function afKnown(a,b,k){for(const x of [a,b])if(x&&x.spec.lvr)x.spec.lvr.k=k;try{saveSoon();}catch(e){}}
/* Job's own husband or wife (not his lover: she may well be somebody else's wife) */
function afSpouse(o){const s=o&&o.spec;if(!s)return false;if(/^\s*(wife|husband|fianc)/i.test(s.relationship||''))return true;const L=s.love;return !!(L&&/^(engaged|married)$/.test(L.stage||''));}
/* the wife Job already has, if it is not this one */
function afJobWife(o){try{const w=rtnSpouse();return w&&w!==o&&w.alive&&/^(wife|husband)$/i.test(w.spec.relationship||'')?w:null;}catch(e){return null;}}
function afWord(o){const k=afK(o);return k>=2?'':k===1?' (it has come out)':' (a secret)';}

/* ---------- what is true of everybody ---------- */
function afSane(M){const m=afMem(),first=!m.v,now=NOW();let n=0,wait=0;try{if(WORLDOK.pending&&WORLDOK.pending.length)return;}catch(e){}
 for(const o of people()){const s=o.spec;if(s.sireBy&&!s.due)void(s.sireBy=undefined);if(o.__hold&&!o.__ev&&!o.held)o.__hold=null;   // lifted away in the middle of holding hands
  // Job's own wife who is also "with" a villager is married to Job. In a village that is older than this, the villager was her lover all along; later on, she has simply left him
  if(s.partner&&!s.lover&&afSpouse(o)){const q=wdOf(M,o);if(q){if(o.__ev||q.__ev)wait++;else{const tg=Math.max(s.together||0,q.spec.together||0)||now,v=wdB(o,q)+wdB(q,o);wdPart(o,q);if(!m.w&&!q.spec.lover&&v>=16)afSet(o,q,0,tg);}}}
  if(!s.lover){if(s.lvr)void(s.lvr=undefined);continue;}
  const q=afOf(o,M);if(!q){void(s.lover=undefined);void(s.lvr=undefined);continue;}                                 // the other one is gone
  if(o.id>q.id)continue;n++;if(o.__ev||q.__ev)continue;
  if(s.partner===q.spec.name&&q.spec.partner===s.name){afEnd(o,q);n--;continue;}                   // they are simply a couple now
  if(wdB(o,q)+wdB(q,o)<16){afEnd(o,q);n--;continue;}                                               // it burned out
  // nobody at home any more on either side: there is nothing left to hide, and they are together in the open
  if(!first&&!s.partner&&!q.spec.partner&&!afSpouse(o)&&!afSpouse(q)&&wdCan(o)&&wdCan(q)&&!wdKin(o,q)){const A=s.name,B=q.spec.name;afEnd(o,q);n--;s.partner=B;q.spec.partner=A;s.together=q.spec.together=now;
   try{drama(A+' and '+B+' do not have to hide it any more. They are together now.',true,'💞');}catch(e){}}}
 if(!m.w&&!wait){m.w=1;try{saveSoon();}catch(e){}}if(first){m.v=1;m.na=now+Rn(40,80)*6e4;try{saveSoon();}catch(e){}}AF.n=n;}

/* ---------- how it begins ---------- */
/* somebody who has somebody at home, and a friend who has become more than a friend */
function afFree(o){const s=o.spec;return wdGrown(o)&&!isElder(o)&&!lwIn(o)&&!s.lover&&!afSpouse(o)&&!wdJobs(o);}
function afNewTick(M){const m=afMem(),now=NOW();if(now<(m.na||0))return;let cp=0;const A=[];
 for(const o of people()){const s=o.spec;if(!s.partner)continue;const q=wdOf(M,o);if(!q)continue;if(o.id<q.id)cp++;
  if(!afFree(o)||s.eng||now-Math.max(s.together||0,s.wed||0)<4*864e5||wdB(o,q)>88)continue;A.push([o,q]);}  // not the newly-weds, and not the ones who only have eyes for each other
 if(AF.n>=Math.max(1,Math.round(cp*AF.cap))||!A.length){m.na=now+6*36e5;return;}let best=null,bs=0;
 for(const [a,p] of A.sort(()=>Math.random()-.5).slice(0,40)){const B=a.spec.bonds||{};for(const nm in B){if(!(B[nm]>=45))continue;for(const b of M.get(nm)||[]){
   if(b===a||b===p||b.spec.gender===a.spec.gender||!afFree(b)||wdKin(a,b)||wdKin(p,b))continue;const v=Math.min(B[nm],wdB(b,a));if(v<45)continue;
   const sc=v-wdB(a,p)*.5-(b.spec.partner?12:0)+Math.random()*20;if(sc>bs){bs=sc;best=[a,b];}}}}
 if(!best){m.na=now+4*36e5;return;}afSet(best[0],best[1],0);m.na=now+Rn(AF.gap[0],AF.gap[1])*36e5;m.nt=Math.min(m.nt||0,now+20*6e4);}

/* ---------- the evening by the water ---------- */
/* somebody can slip away from home, from a drink or from a dance; not from a sickbed, a lesson or a duty, and not in the last months before a child */
const AF_OUT=/^(home|call|read|shop|play|drink|film|concert|gig|elook|tvb|tvs|cocktail|bartable|dance|lounge|clubbar|revue|little)$/;
function afFit(o){const s=o.spec,l=o.life;return wdFit(o)&&(l.act!=='bgo'||AF_OUT.test(l.why||l.sub||String(l.sk||'').replace(/\d+$/,'')))&&!(s.due&&bnMonth(s)>=7);}
function afWitness(a,b,c){const pa=wdMate(a),pb=wdMate(b);let best=null,bd=60;for(const o of people()){if(o===a||o===b||o===pa||o===pb||!wldOk(o)||wldKin(o)||wdKin(o,a)||wdKin(o,b))continue;const d=lwDist(o,c.x,c.z);if(d<bd){bd=d;best=o;}}return best;}
function afGeo(E,a,b){const c=E.c,s=c.water?Math.atan2(POND.pos.x-c.x,POND.pos.z-c.z):0,L={x:c.x+Math.cos(s)*.31,z:c.z-Math.sin(s)*.31},R={x:c.x-Math.cos(s)*.31,z:c.z+Math.sin(s)*.31},look={x:c.x+Math.sin(s)*4,z:c.z+Math.cos(s)*4};
 return {s,L,R,look,hands(){for(const [o,q] of [[a,L],[b,R]]){o.g.position.x=q.x;o.g.position.z=q.z;evFace(o,look.x,look.z);o.lpose=null;}a.__hold=b;b.__hold=a;lpSet(a,'wldhr');lpSet(b,'wldhl');}};}
function* afCome(E,a,b,G){const {s,L,R,look}=G;yield* wldGo(E,[[a,L.x,L.z]],40);evFace(a,look.x,look.z);wldPose(a,'fold');yield 1.2;yield* wldGo(E,[[b,R.x+.5*Math.sin(s),R.z+.5*Math.cos(s)]],40);wldFace(a,b);wldFace(b,a);yield .6;}
WLDK.lovers={label:'two people by the water',w:0,gap:0,ph:/x/,hush:1,role:{a:'out for a walk',b:'out for a walk',w:'out for a walk'},extra:['w'],
 cast(E,o){const a=wdById(o.ia),b=wdById(o.ib),w=wdById(o.iw);if(!a||!b||afOf(a)!==b||!afFit(a)||!afFit(b))return false;const c=wldNook(true);if(!c)return false;E.c=c;E.r=w&&w!==a&&w!==b&&wldOk(w)?{a,b,w}:{a,b};
  const v=a.spec.lvr||{};E.d={k:v.k||0,n:v.n||0,s:wdAsleep(a)||wdAsleep(b)?1:0};wdUp(a);wdUp(b);return true;},
 *play(E,r){const {a,b,w}=r,c=E.c,k=E.d.k,n=E.d.n,p=wdMate(a),P=p?wldF(p):'',G=afGeo(E,a,b),night=routine().ph==='night';yield* afCome(E,a,b,G);if(!evNear(a,G.L.x,G.L.z,2.2)||!evNear(b,G.R.x,G.R.z,2.6))return;
  if(k>=2){yield* wldSay(E,b,wldP(['You are late. I kept your place by the reeds.','There you are. I had started talking to the frogs.','I half expected a note. "Kept in. Sorry."']),'',a);
   yield* wldSay(E,a,wldP(P?[P+' says supper is at dusk, and I am not to be late.',P+' sent a cake. I do not know what the cake means.','I was told to give you '+P+'\'s regards. I do not think I will ever get used to it.']:['Nobody minds any more. It is almost dull.','I walked here in the open. Nobody even looked up.']),'talk',b);}
  else if(k===1){yield* wldSay(E,b,wldP(['Everybody knows. We may as well stand in the light.','They watched me walk the whole way here.','You still came. After all of that.']),'',a);
   yield* wldSay(E,a,wldP(['Let them look.','At least nobody has to lie about ducks any more.','I am done hiding. I am not done being frightened.']),'talk',b);}
  else if(n>=2){yield* wldSay(E,b,wldP(['Same reeds, same hour. We are getting careless.','I have run out of reasons to be out. Tonight I said "air".','Every time I think: not again. And then my feet bring me here.']),'',a);
   yield* wldSay(E,a,wldP(P?['One of these evenings '+P+' is going to follow me.','Then let us be careless a little longer.',P+' asked why I hum on the way home. I did not know I hummed.']:['Then let us be careless a little longer.','Mine too. I have stopped arguing with them.']),'talk',b);}
  else{yield* wldSay(E,b,wldP(E.d.s?['You woke. I threw the smallest stone I could find.','I was not sure you would hear the shutter.']:['You came.','I counted to a hundred. Twice.','I took the long way. Nobody followed me.']),'',a);
   yield* wldSay(E,a,wldP(P?['I said I was fetching water. I did not bring the bucket.',P+' thinks I am at the well.','I nearly did not. I walked past my own door twice.']:['I nearly did not. I walked past my own door twice.','I told them I had lost a shoe. I have both shoes.']),'talk',b);}
  yield* wldGo(E,[[a,G.L.x,G.L.z],[b,G.R.x,G.R.z]],5);G.hands();yield 4.5;
  yield* wldSay(E,a,wldP(k>=1?['I am happy here. I have stopped saying sorry for it.','Listen. Frogs. And nobody whispering.','I like you better in the open. You stand up straighter.']:night?['The whole village is asleep. It feels like stealing.','This is the only quiet hour of my day.','I keep thinking somebody can hear my heart.']:['This is the only quiet hour of my day.','If anybody asks, we were never here.','I am happy here. That is the whole trouble.']),'wldhr');
  G.hands();yield 3;a.__hold=b.__hold=null;a.lpose=b.lpose=null;wldFace(a,b);wldFace(b,a);yield .7;yield wldPair(E,a,b,'kiss')+.2;wldDeed(E);
  if(w){const an=wldAn(c);yield* wldGo(E,[[w,c.x+Math.sin(an)*4.6,c.z+Math.cos(an)*4.6]],26);wldFace(w,a);wldPose(w,'wldhush');yield 1.6;
   yield* wldSay(E,w,wldP(['I did not see that. I did not see ANY of that.','Oh. Oh no. Oh, that is good.','That is not a duck.','I am going to tell exactly one person.']),'wldhush',a);wldFace(a,w);wldFace(b,w);yield .8;E.need=[];evGo(w,CAMP.pos.x+Rn(-3,3),CAMP.pos.z+Rn(2,4),true);yield* wldSay(E,b,wldP(['Did you hear something?','Was that a duck? Tell me that was a duck.']),'',w);}
  wldEnd(E);yield* wldSay(E,a,wldP(k>=1?['Walk me back. There is nothing left to hide.','Same time tomorrow. In front of everybody.']:['You go first. No. Then I go first. We cannot both go first.','Tomorrow?','Go round by the woodpile. I will go round by the sheep.']),'talk',b);yield .6;}};
function afMeetTick(){const m=afMem(),now=NOW();if(RT<AF.try||now<(m.nt||0)||!WLD.up||AF.E||!AF.n)return;AF.try=RT+50;const r=routine();if(!(r.ph==='evening'||(r.ph==='night'&&wdHour())))return;if(wdWhy()!=='')return;
 let best=null,bt=-1;for(const o of people()){const q=o.spec.lover?afOf(o):null;if(!q||o.id>q.id||!afFit(o)||!afFit(q))continue;const v=o.spec.lvr||{},t=now-(v.m||v.t||0);if(t>bt){bt=t;best=[o,q];}}
 if(!best)return;let [a,b]=best;if(!wdMate(a)&&wdMate(b)){const x=a;a=b;b=x;}const c=wldNook(true);if(!c)return;
 const w=afK(a)<1&&!afSpouse(a)&&!afSpouse(b)&&Math.random()<.3?afWitness(a,b,c):null;m.nt=now+12*6e4;
 let E=null;try{E=wldStart('lovers',{mini:1,ia:a.id,ib:b.id,iw:w?w.id:null});}catch(e){softErr('lovers meet',e);}if(E){AF.E=E;E.af={a,b,w:(E.r&&E.r.w)||null};}}
/* afterwards: closer than before; and if somebody saw, it is talked about, and the one at home will hear of it */
function afMet(E){const a=E.af.a,b=E.af.b,w=E.af.w,now=NOW(),m=afMem();if(!a.alive||!b.alive||afOf(a)!==b)return;m.nt=now+Rn(2,5)*36e5;wldAdd(a,b,5);for(const x of [a,b]){const v=x.spec.lvr;v.m=now;v.n=(v.n||0)+1;}
 const p=wdMate(a),A=lwNm(a),B=lwNm(b),v=a.spec.lvr;
 if(w&&w.alive&&afK(a)<1){for(const x of [a,b])x.spec.lvr.h=(x.spec.lvr.h||0)+1;try{wldTell('lovers',['🌙',lwNm(w)+' saw '+A+' and '+B+' by the water, holding hands.'+(p?' '+A+' is '+(a.spec.wed?'married to ':'with ')+lwNm(p)+'.':''),[A,B,lwNm(w)],{hush:1,k:'affair1'}],null);}catch(e){}}
 // the evening the one at home comes looking
 const wm=wldMem();if(p&&afK(a)<1&&!afSpouse(a)&&!afSpouse(b)&&!wm.aff&&!wm.q&&((v.h||0)>=1&&Math.random()<.6||(v.n||0)>=3&&Math.random()<.4)){wm.aff={a:A,b:B,p:lwNm(p),t:now};wm.q={k:'affair',at:now+Rn(9,22)*36e5,x:now+5*864e5};}
 try{saveSoon();}catch(e){}}

/* ---------- the evening it comes out ---------- */
/* the old evening by the water: the two who meet there are never family, and from then on they are lovers; the one at home can come looking by night as well, with the lantern */
{const D=WLDK.affair,cast=D.cast,play=D.play,end=D.end;D.ph=/evening|night/;
 D.cast=function(E,opt){const m=wldMem(),A=m.aff,two=!!(A&&!opt.fresh),night=routine().ph==='night';if(night&&(!two||!wdHour()))return false;
  // the three of them come away from what they were doing, or out of bed; if one of them cannot, it waits for another evening. What Job's own wife does stays between her and you
  if(two)try{const L=[A.a,A.b,A.p].map(n=>lwWho(n));if(L.some(o=>o&&afSpouse(o))){m.aff=null;return false;}
    if(L.every(o=>o&&(wldOk(o)||(afFit(o)&&!o.spec.due&&(wdAsleep(o)||o.life.act==='bgo'))))){for(const o of L)if(!wldOk(o)){wdUp(o);if(o.life.act==='bgo'){o.life.act=null;o.life.stage='idle';}}}else if(night)return false;}catch(e){}
  const r=cast.apply(this,arguments);if(!r)return r;const a=E.r.a,b=E.r.b,is2=!!(E.d&&E.d.two);if(night&&!is2)return false;
  if(!is2){if(wdKin(a,b)||(a.spec.lover&&afOf(a)!==b)||(b.spec.lover&&afOf(b)!==a)||afSpouse(a)||afSpouse(b))return false;}
  else if(!opt.out&&afOf(a)===b&&Math.random()<.3)E.out='open';return r;};
 D.play=function*(E,r){if(E.d&&E.d.two&&E.out==='open'){yield* afOpen(E,r);return;}yield* play.call(this,E,r);};
 D.end=function(C){const two=!!(C.d&&C.d.two),a=C.q('a'),b=C.q('b'),p=C.q('p')||lwWho(C.n.p),A=C.n.a,B=C.n.b,P=C.n.p;
  if(two&&C.o==='open'){wldMem().aff=null;if(a&&b&&afOf(a)===b)afKnown(a,b,2);wldAdd(p,a,-6);wldAdd(p,b,-12);wldAdd(a,p,10);
   return ['🕯️',P+' found '+A+' with '+B+' by the water, looked at the two of them for a while, and said only: be home for supper. It is no secret now.',[P,A,B],{k:'affair2'}];}
  const r=end.apply(this,arguments);try{
   if(!two){if(a&&b&&!a.spec.lover&&!b.spec.lover&&!wdKin(a,b))afSet(a,b,0);}
   else if(a&&b&&afOf(a)===b){if(C.o==='fight')afKnown(a,b,1);else afEnd(a,b);}}catch(e){softErr('lovers end',e);}return r;};}
/* the one at home had known for months */
function* afOpen(E,r){const {a,b,p}=r,c=E.c,G=afGeo(E,a,b),an=wldAn(c);yield* afCome(E,a,b,G);
 yield* wldGo(E,[[a,G.L.x,G.L.z],[b,G.R.x,G.R.z]],5);G.hands();yield 2.5;yield* wldSay(E,b,wldP(['Nobody knows. I am almost sure nobody knows.','One day we will do this at noon, like honest people.']),'wldhl');G.hands();p.lifeAnim=null;wldHop(p,c.x,c.z);
 yield* wldGo(E,[[p,c.x+Math.sin(an)*3.4,c.z+Math.cos(an)*3.4]],34);try{vlProp(p,'wldlantern');}catch(e){}wldFace(p,a);yield 1.8;wldDeed(E);
 yield* wldSay(E,p,wldP([wldF(a)+'.','So these are the ducks.']),'',a);a.__hold=b.__hold=null;wldPose(a,'wldhush');wldPose(b);wldFace(a,p);wldFace(b,p);
 yield* wldGo(E,[[a,G.L.x+Math.sin(an)*.9,G.L.z+Math.cos(an)*.9]],4);yield* wldSay(E,a,wldP(['It is not what it looks like.','I can explain. I cannot explain. Give me a moment.']),'no',p);
 yield* wldSay(E,p,wldP(['Do not explain. I have known since the harvest.','Sit down, both of you. I am not angry. I was angry in the autumn. It passed.']),'fold',a);yield 1;
 yield* wldSay(E,p,wldP(['Keep your ducks. But you eat at MY table, and you are home before the fire is out.','I will not be made a fool of, and I will not sleep in a cold bed either. Supper is at dusk. You both know where the door is.']),'point',a);
 yield* wldSay(E,b,wldP(['…Is that allowed?','I do not understand what is happening.']),'talk',p);yield* wldSay(E,p,'It is MY kitchen. I say what is allowed.','fold',b);wldEnd(E);
 yield* wldSay(E,a,wldP(['I do not deserve you.','…Yes. Supper. I will bring the bread.']),'bow',p);try{propOff(p);}catch(e){}yield 1.5;}

/* ---------- day to day ---------- */
/* lovers kiss after dark when the one at home is not about; once it is no secret, whenever they like */
{const f=tCouple;tCouple=function(a,b){try{if(a.spec.lover===b.spec.name&&b.spec.lover===a.spec.name){if(afK(a)>=2)return true;if(!/evening|night/.test(routine().ph))return false;
   for(const x of [a,b]){const q=wdMate(x),p=x.g.position;if(q&&lwDist(q,p.x,p.z)<28)return false;if(wdJobs(x)&&Math.hypot(KS.pos.x-p.x,KS.pos.z-p.z)<28)return false;}return true;}}catch(e){}return f.apply(this,arguments);};}
/* a child of hers may be the lover's, and only you know; that child is family to the lover and his */
{const f=f57Decide;f57Decide=function(o,q){const r=f.apply(this,arguments);try{const s=o.spec,l=s.lover?afOf(o):null;if(r&&l&&l.spec.gender==='male'&&Math.random()<.3)s.sireBy=l.spec.name;else void(s.sireBy=undefined);}catch(e){}return r;};}
{const f=f57Born;f57Born=function(o,q){const s=o&&o.spec,by=s&&s.sireBy;const r=f.apply(this,arguments);if(by)Promise.resolve(r).then(k=>{try{if(k&&k.spec){for(const b of k.__lot||[k])if(b.alive)b.spec.sire=by;void(s.sireBy=undefined);saveSoon();}}catch(e){}}).catch(()=>{});return r;};}
{const f=wdKin;wdKin=function(a,b){try{const s=a.spec,t=b.spec;if(s.sire&&(s.sire===t.name||s.sire===t.sire||famParents(b).includes(s.sire)))return true;if(t.sire&&(t.sire===s.name||famParents(a).includes(t.sire)))return true;}catch(e){}return f.apply(this,arguments);};}

/* ---------- Job's own ---------- */
/* Job takes up with somebody while he has a wife, or with somebody who has a husband: she is his lover, not a second wife; and nobody marries twice */
{const f=setStage;setStage=function(o,st){const r=f.apply(this,arguments);try{if(st==='together'&&o&&o.spec.relationship==='partner'&&(afJobWife(o)||wdMate(o)))o.spec.relationship='lover';}catch(e){}return r;};}
function afNoWed(o){try{return !!(afJobWife(o)||(o.spec.wed&&wdMate(o)));}catch(e){return false;}}
{const f=propose;propose=function(o){try{if(o&&afNoWed(o)&&romEligible(o)){npcSay(o,afJobWife(o)?pick(['You have a wife, Job.','Ask me again when you are free to ask.']):pick(['I am married, Job.','I already said yes to somebody.']),3);return false;}}catch(e){}return f.apply(this,arguments);};}
{const f=openRomance;openRomance=function(o){const r=f.apply(this,arguments);try{if(o&&afNoWed(o)){const b=document.querySelector('#romSheet button[data-r="propose"]');if(b)b.remove();}}catch(e){}return r;};}
{const f=lifeEvent;lifeEvent=function(i){try{if(i&&String(i.type)==='marriage'){const who=OBJ.list.find(o=>o.id===+i.with_id);if(who&&who.alive&&afNoWed(who)){if(!/^(wife|husband)$/i.test(who.spec.relationship||''))who.spec.relationship='lover';return f.call(this,Object.assign({},i,{type:'falling_in_love'}));}}}catch(e){}return f.apply(this,arguments);};}

/* ---------- when ---------- */
function afTick(){if(!running||startOpen||!WORLDOK.ready||WORLDOK.loading||S.dead||!people().length)return;const M=wdMap();afSane(M);if(window.__NOAUTO&&!AF.test)return;afNewTick(M);afMeetTick();}
{const f=evTick;evTick=function(dt){const r=f.apply(this,arguments);try{const E=AF.E;if(E&&E.over){AF.E=null;if(E.done&&!E.cut)afMet(E);}}catch(e){softErr('lovers met',e);}if(RT>AF.t){AF.t=RT+10;try{afTick();}catch(e){softErr('lovers',e);}}return r;};}

/* ---------- what it says on their pages, and what they know ---------- */
{const f=tiesOf;tiesOf=function(o){const out=f.apply(this,arguments);try{const s=o&&o.spec;if(s&&Array.isArray(out)){const q=s.lover?afOf(o):null;
   if(q){const i=out.findIndex(t=>typeof t==='string'&&(t.indexOf('💍')===0||t.indexOf('💞')===0)),x='💋 Lover: '+esc(q.spec.name)+afWord(o);if(i>=0)out.splice(i+1,0,x);else out.push(x);}
   if(s.sire)out.push('🤫 '+esc(s.sire)+' is the father (a secret)');}}catch(e){}return out;};}
{const f=inspectInfo;inspectInfo=function(x,y){const r=f.apply(this,arguments);try{const o=hitObj(x,y),s=o&&o.person&&o.alive&&o.spec;if(r&&r.l&&s&&!s.incarnate&&s.lover&&afOf(o)){const i=r.l.findIndex(t=>/^(With|Married to|Engaged to) /.test(t)),t='Lover: '+s.lover+afWord(o)+'.';if(i>=0)r.l.splice(i+1,0,t);else r.l.push(t);}}catch(e){}return r;};}
{const f=villageKnow;villageKnow=function(o){let r=f.apply(this,arguments);try{const q=o&&o.spec.lover?afOf(o):null;if(q&&typeof r==='string'){const p=wdMate(o),k=afK(o);r+=' You have a lover, '+q.spec.name+(k>=2?'; it is no secret any more'+(p?', and '+p.spec.name+' has made peace with it':''):k===1?'; it has come out':'; nobody is supposed to know'+(p?', '+p.spec.name+' least of all':''))+'.';}}catch(e){}return r;};}
/* others, and Job, only know of it once it is out */
{const f=cvWho;cvWho=function(o){let r=f.apply(this,arguments);try{const q=o&&o.spec&&o.spec.lover&&afK(o)>=1?afOf(o):null;if(q&&typeof r==='string')r+='; has a lover, '+q.spec.name+', as everybody knows';}catch(e){}return r;};}
{const f=awPerson;awPerson=function(o){let r=f.apply(this,arguments);try{const q=o&&o.spec.lover&&afK(o)>=1?afOf(o):null;if(q&&typeof r==='string'){const t='has a lover, '+q.spec.name;r=r?r.replace(/\]$/,'; '+t+']'):' ['+t+']';}}catch(e){}return r;};}
setTimeout(()=>{try{Object.assign(window.__JOB,{AF,afTick,afSane,afOf,afSet,afEnd,afKnown,afMet,afNewTick,afMeetTick,afMem});}catch(e){}},0);
