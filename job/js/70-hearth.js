/* ============================================================
   70 AT HOME: a home is lived in by day as well as by night. Everybody spends some stretches of
   the day at home, a household mostly the same ones, so there is somebody about the houses, in
   front of the tents and on the floors of the towers at any hour. Whoever keeps a place in town
   stays at it, and trades lose little of their day.
   ============================================================ */
const HRT={m:new Map(),n:0,off:false,len:1.7,t:0,sch:1};
/* out of a hundred: how likely this one is to be at home in a stretch of this part of the day */
function hrtP(o,b){const s=o.spec;if(isKid(o))return b==='play'?46:0;
 switch(b){case 'work':return s.wb||RTN_DUTY.test(s.role||'')||NL_STAFF.test(s.role||'')?0:rtnTrade(o)&&!s.ret?22:isElder(o)?58:46;case 'free':return s.wb?20:46;case 'family':return 24;case 'sunday':return 28;}
 return 0;}
function hrtIn(o,b){const p=hrtP(o,b);if(!p||!o.spec.home)return false;const r=routine(),k=rtnKey(o)||o.spec.name||o.id,q=Math.floor((r.hr+(hashStr(k+'hearth')%17)/10)/HRT.len),c=q*200+p*2;
 let v=HRT.m.get(o.id);if(v===undefined||(v&~1)!==c){v=c+(hashStr(k+'|'+r.key+'|'+q)%100<p?1:0);if(HRT.m.size>6000)HRT.m.clear();HRT.m.set(o.id,v);HRT.n++;}
 return !!(v&1);}
/* fewer desks than children: they go to school in turns, and nobody walks there to find it full */
function hrtDesk(o){if(RT>=HRT.t||HRT.t>RT+9){HRT.t=RT+8;let d=0,k=0;for(const B of bldDone('school'))d+=((B.K.spots&&B.K.spots.desk)||[]).length;for(const q of people())if(isKid(q)&&!isBaby(q))k++;HRT.sch=d?d*1.2/Math.max(1,k):1;}
 if(HRT.sch>=1)return true;const r=routine();return (hashStr((o.spec.name||'')+o.id+'|desk|'+r.key+'|'+Math.floor((r.hr-8.7)/1.5))%1000)/1000<HRT.sch;}
{const f=rtnBlock;rtnBlock=function(o){let b=f.apply(this,arguments);if(HRT.off||b==='home'||b==='night')return b;try{if(b==='school'&&!hrtDesk(o))b='play';if(hrtIn(o,b))return 'home';}catch(e){}return b;};}
/* somebody hungry does not sit at home and starve */
{const f=rtnPlan;rtnPlan=function(o,a){const eat=a==='eat'&&npcNeeds(o).food<38,r=f.apply(this,arguments);return eat&&o.__rb==='home'?a:r;};}
setTimeout(()=>{try{Object.assign(window.__JOB,{HRT,hrtIn,hrtP,rtnBlock});}catch(e){}},0);
