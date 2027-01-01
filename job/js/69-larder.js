/* ---------- enough hands in the fields ----------
   A village that grew kept giving its people the newer trades, and the night places, the teams and the capitol took gardeners away besides. Nobody was ever put back on the land:
   a dozen gardeners were left for nearly four hundred mouths. Now the village counts what comes in against what is eaten, and somebody takes up the hoe, the rod or the ladle in time. */
const LAR={t:0,at:-1e9,p:null,short:0,test:0};
const LAR_RAW=/^(gardener|fisher|forager)$/,LAR_ALL=/^(gardener|fisher|forager|baker|cook)$/;
/* how many of a trade stay in it, when the fields call. Whoever heals, teaches, builds, guards or judges is not asked */
const LAR_KEEP={wanderer:0,athlete:8,worker:4,waiter:4,dancer:3,painter:2,photographer:2,author:2,programmer:2,scientist:2,tailor:2,reporter:2,director:1,musician:2,actor:2,courier:2,merchant:1,lobbyist:1,doorman:2,caretaker:2,usher:2,porter:2,secretary:2,accountant:2,vendor:2};
/* the teams keep their players, two in three at the least; and when people really go hungry every trade gives one more */
function larKeep(r){let k=LAR_KEEP[r];if(r==='athlete')try{k=Math.max(k,Math.ceil(spMem().tm.length*SP_SQ*.67));}catch(e){}return fdMem().fed<.66?Math.max(Math.min(k,1),k-(r==='athlete'?4:1)):k;}
/* how much more than is eaten should come in: a good deal while there is little put by, hardly more once there is food for a week */
function larGoal(M){return clamp(1.42-fdDays(null,M)*.055,1.08,1.42);}
/* what one good pair of hands brings in a day, over the whole year */
function larPlan(){if(LAR.p&&RT-LAR.at<12&&RT>=LAR.at)return LAR.p;LAR.at=RT;const M=fdMouths(),c={gardener:0,fisher:0,forager:0,baker:0,cook:0},n={gardener:0,fisher:0,forager:0,baker:0,cook:0};
 for(const o of people()){const s=o.spec,r=s.role;if(!(r in c)||s.visitor||s.incarnate||s.ret||isKid(o)||isBaby(o))continue;n[r]++;if(lwIn(o))continue;c[r]+=clamp(1+(vtr(o).work||0)*.25,.7,1.25)*(isElder(o)?.7:1)*.93;}
 const G=FD_HAND*fdLand()*1.12,raw=c.gardener*G+c.fisher*2.75+c.forager*2.3+M*.25+(fdMem().herd||0)*.35,goal=larGoal(M),need=M*Math.max(1.05,goal-.12),
  ov=c.baker*(bldOne('bake')?16:9)+M*(n.baker?.06:M<20?.42:n.cook?.06:.24),pot=c.cook*(bldOne('eat')||bldOne('tavern')?15:11)+M*(n.cook?.12:.42);
 let role=null,miss=0;if(raw<need){miss=Math.ceil((need-raw)/G);role=n.fisher<Math.ceil(M/34)?'fisher':n.forager<Math.ceil(M/30)?'forager':'gardener';}else if(ov<M*.46){role='baker';miss=Math.ceil((M*.46-ov)/16);}else if(pot<M*.64){role='cook';miss=Math.ceil((M*.64-pot)/15);}
 LAR.short=people().length>=12?miss:0;return LAR.p={M,raw,need,goal,role,miss,n};}
/* 0: not to be asked */
function larCan(o,cnt){const s=o.spec,r=s.role;if(!r||LAR_ALL.test(r)||s.wb||s.ret||lwIn(o)||o.__ev||(o.dying>0)||!o.life||o.move==='none'||o.move==='swim'||o===KS.obj||s.incarnate||s.visitor||s.storyTag||o.held||o.air||o.__story||isKid(o)||isBaby(o)||s.age_stage==='teen'||s.dream)return 0;
 try{if(snsYoung(o)||heirName()===s.name)return 0;}catch(e){}if(s.nw&&NOW()-s.nw<864e5)return 0;
 if(r==='villager')return s.ap?(LAR_ALL.test(s.ap.r)?3.4:2.4):3;if(!(r in LAR_KEEP))return 0;const k=(cnt[r]||0)-larKeep(r);return k<=0?0:r==='wanderer'?2.8:Math.min(2,.6+k*.12);}
/* one more takes it up: people without a trade first, then where the most are of a kind */
function larHire(){LAR.at=-1e9;const P=larPlan(),r=P.role;if(!r)return null;const cnt={};for(const o of people())if(o.spec.role)cnt[o.spec.role]=(cnt[o.spec.role]||0)+1;let b=null,bs=-1e9;
 for(const o of people()){const k=larCan(o,cnt);if(!k||!hlFits(o,r))continue;let w=0;try{w=vtr(o).work||0;}catch(e){}const f=k*1.6+w*1.1+(o.spec.ap&&o.spec.ap.r===r?1.5:0)-(isElder(o)?1.6:0)+vlRand(hashStr((o.spec.name||'')+r),7)*.7;if(f>bs){bs=f;b=o;}}
 if(!b)return null;const s=b.spec,was=s.role;s.role=r;s.wk=0;if(s.ap)s.ap=null;b.__jb=null;try{const l=b.life;if((l.act==='work'||l.act==='job')&&!b.held&&!b.air){npcLeave(b);l.stage='idle';l.act=null;l.wait=T+Rn(1,4);}}catch(e){}LAR.at=-1e9;return [b,r,was];}
function larTick(){if(RT<LAR.t)return;LAR.t=RT+15;if(!FD.ready||!BLD.ready||startOpen||window.__NOAUTO&&!LAR.test)return;try{if(!WORLDOK.ready||WORLDOK.loading)return;}catch(e){}
 const n=people().length;if(n<12){LAR.short=0;return;}const P=larPlan();if(!P.role)return;const F=fdMem(),got={};let k=0;
 // a village that has gone hungry sees to it at once; after that they go one by one
 for(const m=P.miss>=6?60:Math.max(1,Math.ceil(n/500));k<m;k++){const x=larHire();if(!x)break;got[x[1]]=(got[x[1]]||0)+1;if(m<4)try{drama((x[0].spec.name||'Someone')+(x[2]==='villager'?'':', who was '+aAn(x[2])+',')+' has gone to work as '+aAn(x[1])+': there were more mouths than hands.',false,(ROLE_NAME[x[1]]||['🌾'])[0]);}catch(e){}}
 LAR.t=RT+(k?40:90);if(!k)return;
 if(k>=6&&NOW()-(F.hv||0)>20*36e5){F.hv=NOW();const W={gardener:'in the fields',fisher:'at the water',forager:'in the woods',baker:'at the ovens',cook:'at the pots'},L=Object.keys(got).sort((a,b)=>got[b]-got[a]).map(r=>W[r]),t=(fdState()<2?'There was not enough to eat, so ':'To keep the store full ')+k+' people have gone to work '+(L.length>1?L.slice(0,-1).join(', ')+' and '+L[L.length-1]:L[0])+'.';fdLog('hands',t);try{drama(t,true,'🌾');}catch(e){}}
 jbKeep();}
/* while there is too little to eat nobody is taken off the land, and people without a trade are left for it */
const larHold=o=>{const r=o.spec.role;if(!LAR.short&&!LAR_ALL.test(r))return false;return LAR_ALL.test(r)?LAR.short>0||larTight(r):LAR.short>0&&(r==='villager'||r==='wanderer')&&people().length>=40;};
function larTight(r){try{const P=larPlan();return LAR_RAW.test(r)?P.raw<P.goal*P.M:false;}catch(e){return false;}}
{const f=jbCanGive;jbCanGive=function(o){return f.apply(this,arguments)&&!larHold(o);};}
{const f=nlSpare;nlSpare=function(o){return f.apply(this,arguments)&&!larHold(o);};}
{const f=psCan;psCan=function(o){return larHold(o)?0:f.apply(this,arguments);};}
{const f=snsLack;snsLack=function(){return LAR.short&&LAR.p&&LAR.p.role||f.apply(this,arguments);};}
{const f=updWorld;updWorld=function(dt){const r=f.apply(this,arguments);try{larTick();}catch(e){softErr('larder hands',e);}return r;};}
/* the page about food says how it stands: what comes in on a day like this, what is eaten, and what is missing */
function larIn(C,M){const se=fdSeason(),win=se==='winter';return C.gardener.p*FD_HAND*fdLand()*(FD_GROW[se]||1)+C.forager.p*2.3*({winter:.7,autumn:1.3}[se]||1)+M*.27*(win?.7:1)+C.fisher.p*2.8*(win?.95:1)+(fdMem().herd||0)*.4;}
function larHTML(C,M){try{if(people().length<12)return '';const P=larPlan(),i=Math.round(larIn(C,M)),W={gardener:'gardeners',fisher:'fishers',forager:'foragers',baker:'bakers',cook:'cooks'};return '<div class="vbTip">'+(i<M?'⚠️':'✅')+' In a day, food for '+i+' comes in and food for '+Math.round(M)+' is eaten.'+(P.role&&P.miss>2?(i<M?' More '+W[P.role]+' are needed.':' A few more '+W[P.role]+' would fill the store for the winter.')+' People without a trade take it up by themselves.':'')+'</div>';}catch(e){return '';}}
/* food from the sky feeds the village, however many it has become: days = how long it lasts */
function fdGift(days){try{const F=fdMem(),M=Math.max(1,fdMouths()),s=F.s,cap=fdCap(M),A={g:.45,v:.3,f:.05,b:.1,m:.1};for(const k in A)s[k]=Math.min(Math.max(cap[k],s[k]||0),(s[k]||0)+M*days*A[k]);if(days>=2)for(const B of bldDone('farm'))for(const r of fdRowsOf(B))r[1]=Math.max(1,r[1]);
  F.fed=Math.max(F.fed||0,.97);F.br=Math.max(F.br||0,.9);F.hit=null;for(const o of people())if(!isBaby(o)){const n=npcNeeds(o);n.food=Math.max(n.food,Rn(82,98));}FD.pp=0;saveSoon();}catch(e){softErr('food gift',e);}}
setTimeout(()=>{try{Object.assign(window.__JOB,{LAR,larPlan,larHire,larTick,larCan,fdGift});}catch(e){}},0);
