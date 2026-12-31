/* ============================================================
   58 OUTINGS: the places in town are used. The land has grown and the houses with it, so nobody
   counts the steps any more before they set out; there is always a reason to look in at the
   electronics store, the bank, the gym or the bar; whoever has walked a long way stays longer;
   and when the game is opened, or the hour is changed, people are already where they would be.
   ============================================================ */
const OUT={t:0,h:null,open:1,r0:0,jT:0,nT:0,n:0,put:0,moved:0,on:{},last:new Map()};
try{Object.assign(BGO,{efix:{k:'elec',sp:'till',go:'taking a telephone to the electronics store',lab:'having a telephone mended',anim:'interact',dur:[14,24]},
  offw:{k:'office',sp:'sit',go:'going to the office with some papers',lab:'waiting to be called in at the office',anim:'sit',seat:.34,dur:[24,44]},
  fgoods:{k:'factory',sp:'browse',go:'going to the factory for something they ordered',lab:'waiting for an order at the factory',anim:'idle',dur:[14,26]}});
 Object.assign(PLC_BWHY,{efix:'it stopped ringing',offw:'there is a form for everything',fgoods:'it was promised for today'});}catch(e){}
/* a television or a computer is bought by the household: everybody's coins count */
function outPurse(o){const F=rtnFam(o).filter(q=>q!==o&&mdGrown(q)&&q.spec.age_stage!=='teen');return [o,...F];}
{const f=mdAfford;mdAfford=function(o,k){if(f.apply(this,arguments))return true;if(k==='p')return false;try{return outPurse(o).reduce((a,q)=>a+clsCoin(q),0)>=MD_G[k][2]+4;}catch(e){return false;}};}
{const f=mdBuy;mdBuy=function(o,k,B,quiet){try{const g=MD_G[k];if(g&&k!=='p'&&mdWant(o,k)>0&&clsCoin(o)<g[2]&&mdAfford(o,k)){let need=g[2]-clsCoin(o);for(const q of outPurse(o).slice(1).sort((a,b)=>clsCoin(b)-clsCoin(a))){if(need<=0)break;const x=Math.min(need,Math.max(0,clsCoin(q)-1));if(x<=0)continue;q.spec.coin=+(clsCoin(q)-x).toFixed(1);o.spec.coin=+(clsCoin(o)+x).toFixed(1);need-=x;}}}catch(e){softErr('outing purse',e);}return f.apply(this,arguments);};}

/* ---------- how many guests a place should have at this hour, and what for ---------- */
const OUT_W={
 elec:[[8,21],['elook',5,'efix',1.4],h=>h<16?3:6],bank:[[9,17],['save',3,'queue',1],()=>3],shop:[[8,20],['shop',1],h=>h<16?2:3],gym:[[7,21.5],['train',1],h=>h<9||h>16?6:3],
 lib:[[8.5,20],['read',2,'books',1],()=>3],office:[[8.5,17],['offw',1],()=>2],factory:[[8,17],['fgoods',1],()=>1],market:[[8,19],['buy',1],()=>7],tavern:[[11.5,24],['drink',1],h=>h<17?3:8],
 bar:[[17,19],['cocktail',2,'bartable',1],()=>5]};
function outGuest(w){return !!(OUT_WHY[w]||NL_GUEST.test(w));}
const OUT_WHY={};for(const k in OUT_W)for(const w of OUT_W[k][1])if(typeof w==='string')OUT_WHY[w]=k;for(const w of ['ebuy','phbuy'])OUT_WHY[w]='elec';
/* who has the time: whoever is idling about, and in the evening the ones without children at home */
function outFree(o,eve){if(!mdGrown(o)||!twFree(o)||!rtnFree(o)||o.forcePlan||(o.__rb==='family'&&rtnFam(o).length)||o.seated&&!eve||o.__wet||o.__sea||o.__box||NL_STAFF.test(o.spec.role||''))return false;const l=o.life,n=npcNeeds(o);if(l.stage==='go'||n.food<30||n.rest<22)return false;const t=OUT.last.get(o.id);if(t&&T-t<700)return false;
 if(mdLoose(o)&&mdSpare(o))return true;if(!eve||!/^(home|out|free)$/.test(rtnBlock(o))||!(l.stage==='idle'||/^(fam|home|visit|social|rest|alone|stroll|wander)$/.test(l.act||'')))return false;return !rtnFam(o).some(q=>isKid(q)||isBaby(q));}
function outPick(L,o){let t=0;for(let i=1;i<L.length;i+=2)t+=L[i];let r=Math.random()*t;for(let i=0;i<L.length;i+=2){r-=L[i+1];if(r<=0)return L[i]==='efix'&&!mdHas(o,'p')?'elook':L[i];}return L[0];}
function outSpot(B,why,o){if(o.spec.age_stage==='teen'&&/^(drink|cocktail|bartable)$/.test(why))return false;const sp=BGO[why]&&BGO[why].sp,S=sp&&B.K.spots&&B.K.spots[sp];return !!(S&&S.some((q,i)=>bldSpotFree(B,sp+i,o)));}
function outTick(){if(RT<OUT.t)return;OUT.t=RT+1.6;if(!running||S.dead||window.__NOAUTO||!BLD.ready)return;const r=routine(),h=r.hr,H=nlH();outJump(h);if((W.rain||0)>.5||(W.snow||0)>.55)return;
 const P=people(),N=P.length,cur={};let g=0,nl=0;for(const o of P){if(nlGrown(o))g++;const l=o.life;if(!l||l.act!=='bgo'||l.b==null)continue;const w=l.why;if(NL_GUEST.test(w))nl++;if(outGuest(w))cur[l.b]=(cur[l.b]||0)+1;}
 OUT.on=cur;if(g<14)return;const sc=clamp(g/150,.25,1.25),eve=h>=17&&h<23.5;let sent=0;
 for(const k in OUT_W){if(sent>1)break;if(calShut(k))continue;const q=OUT_W[k];if(h<q[0][0]||h>=q[0][1]-.25)continue;for(const B of bldDone(k)){if((cur[B.id]||0)>=Math.max(1,Math.round(q[2](h)*sc)))continue;
  let b=null,bs=1e9;for(let i=0;i<70;i++){const o=P[(Math.random()*N)|0];if(!outFree(o,eve))continue;const p=o.g.position,s=Math.hypot(p.x-B.x,p.z-B.z)+Math.random()*60;if(s<bs){bs=s;b=o;}}
  if(!b)continue;const why=outPick(q[1],b);if(!outSpot(B,why,b))continue;OUT.last.set(b.id,T);twSend(b,B,why,Rn(.3,1.6));sent++;OUT.n++;}}
 if(OUT.last.size>900)for(const [i,t] of OUT.last)if(T-t>700)OUT.last.delete(i);
 /* the night: whoever meant to go later goes now when the places are half empty */
 if(NL.any&&H>=18.8&&H<24.4){let cap=0;for(const k in NL.B)if(nlOpen(k)&&(k!=='club'||MD.pw))cap+=NL_CAP[k];const want=Math.round(Math.min(cap*(nlWe()?.8:.5),g*(nlWe()?.16:.09))*(H<20?.6:H<23.5?1:.6));
  if(nl<want&&RT>(OUT.nT||0)){OUT.nT=RT+4;const D=new Map();for(const o of P){const P1=nlGrown(o)&&nlPlan(o);if(!P1||!(P1.a>H+.1))continue;const F=rtnFam(o),key=F.length?rtnKey(o):'p'+o.id;(D.get(key)||D.set(key,[]).get(key)).push([o,P1]);}
   const L=[...D.values()];if(L.length)for(const [o,P1] of L[(Math.random()*L.length)|0]){const d=P1.a-H;P1.a=H;P1.b=Math.max(H+1,P1.b-d);const l=o.life;if(l&&l.stage==='do'&&/^(fam|home|visit|social|rest|alone)$/.test(l.act||''))l.until=Math.min(l.until,T+Rn(2,9));OUT.moved++;}}}}
{const f=updWorld;updWorld=function(){const r=f.apply(this,arguments);try{outTick();}catch(e){softErr('outing',e);}return r;};}

/* ---------- a long way there, a good while there ---------- */
const OUT_STAY=/^(work|bgo|visit|social|worship|garden|beach|alone)$/;
{const f=npcStart;npcStart=function(o){const r=f.apply(this,arguments);if(o&&o.life)o.life.gt=T;return r;};}
{const f=npcArrive;npcArrive=function(o){const l=o&&o.life,g=l&&l.stage==='go'?l.gt:0,a=l&&l.act,r=f.apply(this,arguments);if(g&&l.stage==='do'&&l.act===a){l.gt=0;if(OUT_STAY.test(a)&&l.why!=='play'&&!o.__ev){const w=Math.min(150,T-g);if(w>18&&l.until>T+3&&l.until-T<w*1.7)l.until=T+w*Rn(1.55,1.85);}}return r;};}

/* ---------- people are where they would be ---------- */
const OUT_AT=/^(work|bgo|fam|home|eathome|garden|rest|social|visit|worship|alone|gossip|chores|play)$/;
function outSettle(all){if(SELFTEST.on||(typeof INC==='object'&&INC.on))return 0;let n=0;const night=routine().ph==='night',q0=performance.now();
 for(const o of people()){if(performance.now()-q0>110)break;const l=o.life;if(!l||!o.alive||!o.person||isBaby(o)||o.held||o.air||o.carried||o.__ev||o.__pair||o.__story||o.hostile||o.riding||(o.downT>0)||(o.dying>0)||o.spec.visitor||o.spec.incarnate||lwIn(o)||nrSick(o)||o.__wet||o.__sea||o.talking||hrLvl(o))continue;
  if(l.stage==='do'&&(all||l.act==='sleep'))continue;                                  // what is under way goes on
  if(night&&!NL_STAFF.test(o.spec.role||'')){const P=nlGrown(o)&&nlPlan(o),H=nlH();if(!P||H<P.a||H>P.b-.2)continue;}
  const p=o.g.position;if(!all&&homeSeen(p.x,p.z))continue;
  try{if(!(l.stage==='go'&&OUT_AT.test(l.act||'')&&o.target&&!o.forcePlan&&all)){npcLeave(o);if(o.seated)o.seated=false;o.lpose=null;l.stage='idle';l.act=null;o.target=null;npcStart(o);}
   const t=o.target;if(l.stage!=='go'||!t||!OUT_AT.test(l.act||'')||(l.act==='bgo'&&l.why==='play'))continue;const x=t.x,z=t.z,B=bldAt(x,z,.05);
   if((B&&B.k==='tower'&&!(l.act==='fam'&&o.spec.homeShared==='b'+B.id&&hrUp(B,x,z)&&!hrLow(o)))||Math.hypot(x,z)>WR-2||plcWet(x,z,.3)||(!B&&solShut(x,z,.2))||(!all&&homeSeen(x,z)))continue;
   if(o.__rise)hrDown(o);p.x=x;p.z=z;p.y=gY(x,z);o.target=null;o.moving=false;o._hx=null;o.__nav=null;l.gt=0;npcArrive(o);if(l.stage==='do'&&l.until<T+400&&l.until>T+4)l.until=T+(l.until-T)*Rn(.3,1.5);n++;}catch(e){softErr('outing settle',e);}}
 OUT.put+=n;return n;}
{const f=jhAll;jhAll=function(){const r=f.apply(this,arguments);OUT.open=1;OUT.r0=0;return r;};}
/* the sun was pulled along, or put back: nobody is seen to be moved */
function outJump(h){if(!OUT.r0)OUT.r0=RT;let ok=true;try{ok=WORLDOK.ready&&!WORLDOK.loading;}catch(e){}if(OUT.open){OUT.h=h;if(!ok)return;OUT.open=0;outSettle(RT-OUT.r0<.4?1:0);return;}
 if(OUT.h!=null){let d=Math.abs(h-OUT.h);d=Math.min(d,24-d);if(d>.6)OUT.jT=RT+2.5;}OUT.h=h;if(OUT.jT&&RT>OUT.jT){OUT.jT=0;for(const o of people())if(o.life)o.life.gt=0;outSettle(0);}}
/* what Job sets out to do by himself is marked, so that it can wait when something matters more */
{const f=decide;decide=function(){const free=!KS.cur&&!KS.queue.length,r=f.apply(this,arguments);if(free)for(const a of KS.queue)a.aut=1;return r;};}
setTimeout(()=>{try{Object.assign(window.__JOB,{OUT,outTick,outSettle,outFree});}catch(e){}},0);
