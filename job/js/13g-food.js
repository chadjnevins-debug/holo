/* ================= company 72: the village feeds itself =================
   Everybody eats from one larder, and somebody has to fill it. Gardeners grow grain and vegetables, fishers bring fish, foragers bring berries
   and roots, hens and goats give eggs and milk; bakers turn grain into bread and cooks turn the rest into meals. All of it runs on real time,
   whether anyone is watching or not, and all of it stops when the person who does it is sick, locked up, dead, or lying in the grass instead.
   Then the neighbours go hungry, say so, and remember whose fault it was. Nobody starves.
   mem.fd = { t, s:{g grain, v vegetables, f fish, d eggs and milk, b bread, m meals}  (one unit feeds one person for a day), fed 0..1,
              rows:{farm id:[[crop, growth] x6]}, log:[what happened], day } ================= */
const FD={t:0,slow:0,pp:0,crop:new Map(),rows:6,live:0,scT:120,ready:false};
const FD_CROP=[['🌾','wheat',1],['🌽','corn',1],['🥬','cabbages',0],['🥕','carrots',0],['🎃','pumpkins',0],['🍅','tomatoes',0]];
const FD_STORE={g:['🌾','Grain'],v:['🥕','Vegetables'],f:['🐟','Fish'],d:['🥚','Eggs and milk'],b:['🍞','Bread'],m:['🍲','Cooked meals']};
function fdMouths(P){let m=0;for(const o of P||people()){if(o.spec.visitor||o.spec.incarnate)continue;m+=isBaby(o)?.2:isKid(o)?.6:1;}return m;}
function fdMem(){let m=mem.fd;if(!m||typeof m!=='object'||!m.s){const M=Math.max(1,fdMouths());m=mem.fd={v:1,t:NOW(),s:{g:M*1.4,v:M*1.1,f:M*.5,d:0,b:M*.4,m:M*.4},fed:1,rows:{},log:[],day:vDay()};}if(!m.rows)m.rows={};if(!Array.isArray(m.log))m.log=[];return m;}
function fdSeason(){try{return SEAS.cur||seasonInfo().name;}catch(e){return 'summer';}}

/* ---------- who is really at work today ---------- */
const FD_ROLE={gardener:1,fisher:1,forager:1,cook:1,baker:1};
/* a day off nobody agreed to: rare for the hard-working, not rare for the lazy */
function fdShirk(o){const d=vDay();if(o._fdD===d)return o._fdS;o._fdD=d;o._fdS=false;if(!FD_ROLE[o.spec.role]||isKid(o)||(o.spec.scold||0)>NOW())return false;const w=vtr(o).work||0,p=w<-.5?.3:w<-.15?.13:w<.3?.045:.012;o._fdS=(hashStr((o.spec.name||'')+d+'shirk')%1000)/1000<p;return o._fdS;}
function fdOff(o){const now=NOW();if(lwIn(o))return 'jail';if(nrSick(o)||(o.spec.sickUntil||0)>now)return 'sick';if((o.spec.woundedUntil||0)>now)return 'hurt';if(fdShirk(o))return 'lazy';return '';}
function fdCrew(){const C={};for(const r in FD_ROLE)C[r]={n:0,p:0,off:[]};for(const o of people()){const r=o.spec.role,q=C[r];if(!q||o.spec.visitor||o.spec.incarnate||isKid(o)||isBaby(o))continue;q.n++;const off=fdOff(o);if(off){q.off.push([o,off]);continue;}q.p+=clamp(1+(vtr(o).work||0)*.25,.7,1.25)*(isElder(o)?.7:1);}return C;}
function fdCap(M){const barn=bldOne('barn')?1:0,ware=bldOne('ware')?1:0;return {g:M*(3+barn*3+ware*6),v:M*(2+barn*2+ware*3),f:M*(1.6+ware*1.5),d:M,b:M*1.3,m:M*1.3};}

/* what a pair of hands gets out of the ground: more fields, a barn, and pumps and tractors once there is electricity */
function fdLand(){const n=bldDone('farm').length;let k=n?1+.12*Math.min(4,n)+.05*clamp(n-4,0,12):.8;if(bldOne('barn'))k*=1.1;try{if(MD.pw)k*=1.25;}catch(e){}return k;}

/* ---------- some hours go by ---------- */
function fdStep(h,C,M,F){const s=F.s,k=h/24,se=fdSeason(),cap=fdCap(M),D=M*k;if(!(D>0))return;
 const grow=C.gardener.p*3.4*fdLand()*({spring:1.1,summer:1.2,autumn:1.45,winter:.72}[se]||1)*k,wild=(C.forager.p*2.3*({winter:.7,autumn:1.3}[se]||1)+M*.27*(se==='winter'?.7:1))*k;
 s.g+=grow*.52;s.v+=grow*.48+wild;s.f+=C.fisher.p*2.8*(se==='winter'?.95:1)*k;s.d+=(F.herd||0)*.4*k*(C.gardener.p+C.forager.p>0?1:.4);
 // the ovens
 const ov=(C.baker.p*(bldOne('bake')?16:9)+C.cook.p*(C.baker.n?.8:2.2))*k+M*(C.baker.n||C.cook.n?.06:.24)*k,br=Math.max(0,Math.min(s.g,ov,cap.b-s.b+D*.42));s.g-=br;s.b+=br;
 // the pots
 const raw=s.v+s.f+s.d,pot=C.cook.p*(bldOne('eat')||bldOne('tavern')?15:11)*k+M*(C.cook.n?.12:.42)*k,mk=Math.max(0,Math.min(raw,pot,cap.m-s.m+D*.6));if(raw>0)for(const q of ['v','f','d'])s[q]-=mk*s[q]/raw;s.m+=mk;
 // the table: bread and a hot meal; without them whatever there is, raw, which fills nobody
 let eb=Math.min(s.b,D*.42),em=Math.min(s.m,D-eb);if(eb+em<D)eb+=Math.min(s.b-eb,D-eb-em);s.b-=eb;s.m-=em;let short=D-eb-em,er=0;if(short>1e-6){for(const q of ['v','d','f']){const u=Math.min(s[q],short-er);s[q]-=u;er+=u;}}
 const fed=clamp((eb+em+er*.62)/D,0,1);F.fed+=(fed-F.fed)*Math.min(1,h/6);F.br=clamp(((F.br==null?1:F.br)*(1-Math.min(1,h/6)))+Math.min(1,eb/(D*.42))*Math.min(1,h/6),0,1);
 // nothing keeps for ever
 s.v*=Math.pow(.95,k);s.f*=Math.pow(.88,k);s.d*=Math.pow(.86,k);s.b*=Math.pow(.8,k);s.m*=Math.pow(.75,k);for(const q in cap)s[q]=clamp(+s[q]||0,0,cap[q]);}
function fdDays(F,M){F=F||fdMem();M=M||fdMouths();const s=F.s;return M>0?(s.g+s.v+s.f+s.d+s.b+s.m)/M:0;}

/* ---------- the rows on the farms: -1..0 bare earth, 0..1 growing, 1 ripe ---------- */
function fdNewCrop(id,i){const r=Math.random();return fdSeason()==='autumn'&&r<.3?4:r<.38?0:r<.52?1:r<.66?2:r<.8?3:r<.9?4:5;}
function fdRowsOf(B){const F=fdMem();let R=F.rows[B.id];if(!Array.isArray(R)||R.length!==FD.rows)R=F.rows[B.id]=Array.from({length:FD.rows},(q,i)=>[fdNewCrop(B.id,i),0]);return R;}
function fdRowRate(){const wet=(W.rain||0)>.35?1.35:1;return ({spring:1.1,summer:1.15,autumn:1,winter:.3}[fdSeason()]||1)*wet/30;}
function fdRowsStep(h,crew){for(const B of bldDone('farm')){const R=fdRowsOf(B),bl=(B.rec[7]||0)>NOW()?2:1,hands=crew.gardener.p>0;R.forEach((r,i)=>{if(r[1]<=0){r[1]-=h/4;if(r[1]<-1&&hands){r[0]=fdNewCrop(B.id,i);r[1]=.02;}return;}
   r[1]=Math.min(1.6,r[1]+fdRowRate()*bl*h*(.9+.2*((B.id*7+i*3)%5)/4)*((r[2]||0)>NOW()?1.4:1));if(r[1]>(h>1.5?1.02:1.35)&&hands){r[1]=0;r[2]=0;FD.reaped=(FD.reaped||0)+1;}r[1]=+r[1].toFixed(4);});}
 for(const id in fdMem().rows)if(!BLD.byId.has(+id))delete fdMem().rows[id];}
function fdRowSt(g){return g<=0?0:g<.12?1:g<.36?2:g<.72?3:g<1?4:g<1.32||true?5:6;}

/* ---------- things that happen, and who is to blame ---------- */
function fdLog(k,x,who,role,q){const F=fdMem();F.log.push({t:NOW(),k,x:String(x).slice(0,170),w:who||'',r:role||'',q:(q||[]).slice(0,8)});if(F.log.length>14)F.log.splice(0,F.log.length-14);}
const FD_SKIP={baker:['did not light the oven today. The neighbours had no bread.','slept until noon, and there was no bread.'],cook:['cooked nothing today and sat by the water instead.','let the pot go cold and said nothing to anyone.'],gardener:['left the rows dry today and lay in the grass.','never went near the field today.'],fisher:['went out to fish today and slept on the bank instead.','came back without a single fish and without a line in the water.'],forager:['came home with an empty basket and no good excuse.','went out to gather food today and did not gather any.']};
const FD_DO={baker:'bake',cook:'cook',gardener:'work the field',fisher:'fish',forager:'gather food'},FD_LACK={baker:'bread',cook:'a hot meal',gardener:'vegetables',fisher:'fish',forager:'berries'};
function fdNearHomes(o,n){const h=o.spec.home||o.g.position;return people().filter(q=>q!==o&&!q.spec.visitor&&!q.spec.incarnate&&!isBaby(q)&&q.spec.partner!==o.spec.name).map(q=>{const p=q.spec.home||q.g.position;return [q,Math.hypot(p.x-h.x,p.z-h.z)];}).sort((a,b)=>a[1]-b[1]).slice(0,n).map(q=>q[0]);}
/* once a day somebody's empty place is felt: a small village feels it everywhere, a big one next door */
function fdDaily(C,F,quiet){const L=[];for(const r in FD_ROLE)for(const [o,why] of C[r].off)L.push([o,why,r,(why==='lazy'?2.2:1)*(r==='baker'||r==='cook'?1.6:1)*(C[r].n<2?2:1)*Rn(.6,1.4)]);
 for(const r of ['baker','cook']){if(C[r].n)continue;const g=graves().filter(g=>g.name&&((g.spec&&g.spec.role)||g.role)===r).sort((a,b)=>(b.t||0)-(a.t||0))[0];if(g&&NOW()-(g.t||0)<6*864e5){fdLog('gone','Nobody has '+(r==='baker'?'baked bread':'kept the pot going')+' since '+g.name+' died.',g.name,r);return;}}
 if(!L.length){if(F.fed>.96&&Math.random()<.35){const G=people().filter(o=>FD_ROLE[o.spec.role]&&!isKid(o)&&!fdOff(o)&&(vtr(o).work||0)>.2);if(G.length){const o=pick(G),r=o.spec.role,Q=fdNearHomes(o,3);for(const q of Q)bondAdd(q,o,2);fdLog('thanks','Everyone has eaten well lately, and a good part of it is '+(o.spec.name||'one worker')+'\'s doing.',o.spec.name,r,Q.map(q=>q.spec.name));}}return;}
 L.sort((a,b)=>b[3]-a[3]);const [o,why,r]=L[0],nm=o.spec.name||'Someone',Q=fdNearHomes(o,people().length<14?6:7),names=Q.map(q=>q.spec.name);
 const text=why==='lazy'?nm+' the '+r+' '+pick(FD_SKIP[r]):'With '+nm+' the '+r+' '+({sick:'sick in bed',hurt:'hurt',jail:'locked up'})[why]+', the houses round about went without '+FD_LACK[r]+' today.';
 fdLog(why==='lazy'?'skip':'miss',text,nm,r,names);F.hit={n:names,till:NOW()+8*36e5,w:nm};
 if(why==='lazy'){for(const q of Q.slice(0,5))bondAdd(q,o,-Math.round(Rn(3,7)));o.spec.scold=NOW()+2.6*864e5;o._fdS=true;}
 for(const q of Q){const n=npcNeeds(q);n.food=Math.min(n.food,Rn(22,40));}
 if(!quiet)try{drama(text,why==='lazy'||people().length<14,why==='lazy'?'😒':'🥣');}catch(e){}else addEvent(text);}
function fdMood(F,M){const low=F.fed<.74,was=F.low||0;if(low&&!was){F.low=NOW();const C=fdCrew(),s=F.s;let why='';if(s.b<M*.06&&s.g<M*.2)why='There is hardly any grain left to bake with.';else if(!C.cook.p&&!C.baker.p)why='There is nobody at the oven or the pot.';else if(fdSeason()==='winter')why='Winter gives nothing back.';else if(!C.gardener.p)why='Nobody is working the field.';else why='There are more mouths than hands to feed them.';
  const x='The larder is nearly empty and people are going to bed hungry. '+why;fdLog('low',x);try{drama(x,true,'🥣');}catch(e){}}
 else if(was&&F.fed>.9){F.low=0;const x='There is enough to eat again. The larder is filling up.';fdLog('full',x);try{drama(x,true,'🍞');}catch(e){}}}

/* ---------- time ---------- */
function fdTick(){if(!running||RT<FD.t)return;FD.t=RT+4;if(!BLD.ready)return;const P=people();if(!P.length)return;const F=fdMem(),now=NOW(),M=fdMouths(P);let h=(now-(F.t||now))/36e5;FD.ready=true;if(!(h>0)){F.t=now;return;}if(h<.02)return;F.t=now;h=Math.min(h,24*12);const away=h>1.5;const C=fdCrew();
 for(let r=h;r>1e-6;){const k=Math.min(r,away?3:.5);fdStep(k,C,M,F);r-=k;}fdRowsStep(h,C);
 const C0=campState();if((C0.food||0)>16){F.s.v+=C0.food-16;C0.food=16;}if((C0.fish||0)>10){F.s.f+=C0.fish-10;C0.fish=10;}if(F.fed>.75){if((C0.food||0)<9&&F.s.v>M*.35){const u=Math.min(2,F.s.v);F.s.v-=u;C0.food=(C0.food||0)+u;}if((C0.meals||0)<2&&F.s.m>M*.3){F.s.m-=1;C0.meals=(C0.meals||0)+1;}}
 if(P.length>=4){const d=vDay();if(F.day!==d&&new Date(now).getHours()>=9){F.day=d;fdDaily(C,F,away);}fdMood(F,M);}
 if(RT>(FD.saveT||0)){FD.saveT=RT+240;saveSoon();}}
/* how full anybody can get on what there is */
function fdFull(o,F,now){let f=F.fed;if(F.hit&&now<F.hit.till&&F.hit.n.includes(o.spec.name))f-=.42;return f>=.93?100:clamp(30+(f-.35)/.58*70,26,100);}
function fdPeople(){if(!FD.ready||RT<FD.pp)return;FD.pp=RT+3;const F=mem.fd,now=NOW();if(!F||F.fed>=.93&&!(F.hit&&now<F.hit.till))return;for(const o of people()){if(o.spec.visitor||isBaby(o))continue;const n=npcNeeds(o),c=fdFull(o,F,now);if(n.food>c)n.food=Math.max(c,n.food-3);}}

/* ---------- the farm ---------- */
function fdRail(k,x1,y1,z1,x2,y2,z2,t,col,o){const dx=x2-x1,dz=z2-z1,L=Math.hypot(dx,dz),l3=Math.hypot(L,y2-y1);k.box(l3,t||.07,.05,(x1+x2)/2,(y1+y2)/2-(t||.07)/2,(z1+z2)/2,col||BC.plank,Object.assign({ry:Math.atan2(-dz,dx),rz:Math.atan2(y2-y1,L)},o||{}));}
/* a fence that follows the ground */
function fdFence(k,B,x1,z1,x2,z2,o){o=o||{};const L=Math.hypot(x2-x1,z2-z1),n=Math.max(1,Math.round(L/(o.step||1.5))),hh=o.h||.95,col=o.col||'#7d5c3c';let px,py,pz;for(let i=0;i<=n;i++){const x=x1+(x2-x1)*i/n,z=z1+(z2-z1)*i/n,y=bldGy(B,x,z);k.box(.11,hh+.35,.11,x,y-.3,z,col,{s:o.s||2,ry:.1*(i%3)});if(i)for(const f of o.rails||[.38,.78])fdRail(k,px,py+hh*f/.95+.04,pz,x,y+hh*f/.95+.04,z,.08,o.col2||'#8f6c48',{s:(o.s||2)+1});px=x;py=y;pz=z;}}
/* turned earth, laid over the ground as it lies */
function fdSoil(k,B,hw,hd,rows,col,o){const nx=12,nz=rows*4,P=[],w=hw*2,d=hd*2;const at=(i,j)=>{const x=-hw+w*i/nx,z=-hd+d*j/nz,e=(i===0||i===nx||j===0||j===nz);return [x,bldGy(B,x,z)+(e?-.12:.115+.065*Math.cos(j/4*TAU-Math.PI)),z];};for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const a=at(i,j),b=at(i,j+1),c=at(i+1,j+1),e=at(i+1,j);P.push(...a,...b,...c,...a,...c,...e);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeVertexNormals();k.geo(g,col,0,0,0,Object.assign({flat:1},o||{}));}
const FD_RZ=i=>-3.25+i*1.3;
BK.farm={n:'Farm',i:'🌾',w:12.4,d:9,need:12,open:1,noslab:1,drape:1,slope:3.4,multi:1,col:'#7a9a3a',far:1,
 work:['staking out the field for','breaking the ground for','digging the stones out of','turning the earth of','raking the beds of'],stg:['','the ground is broken.','the stones are out and the posts are in.','the earth is turned.','they are raking the beds.'],
 about:'Six rows of whatever the village needs next. It is sown, watered, cut and carried in by hand.',
 make(k,B){const hw=B.hw,hd=B.hd,g=(x,z)=>bldGy(B,x,z);fdSoil(k,B,hw-.35,hd-.35,FD.rows,'#5c4230',{s:1});
  for(const sx of [-1,1])for(const sz of [-1,1]){fdFence(k,B,sx*hw,sz*hd,sx*(hw-1.5),sz*hd,{s:3,h:.8});fdFence(k,B,sx*hw,sz*hd,sx*hw,sz*(hd-1.5),{s:3,h:.8});}
  // somebody to frighten the birds
  {const x=.2,z=-hd+.25,y=g(x,z);k.box(.09,1.75,.09,x,y,z,BC.post,{s:5});k.box(1.35,.07,.07,x,y+1.22,z,BC.post,{s:5});k.box(.42,.62,.24,x,y+.72,z,'#a8433a',{s:5});for(const s of [-1,1])k.box(.42,.17,.18,x+s*.38,y+1.16,z,'#a8433a',{s:5});k.sph(.17,x,y+1.6,z,'#d9c08a',{s:5,seg:7});k.cyl(.33,.33,.04,x,y+1.7,z,BC.hay,{s:5,seg:9});k.cone(.19,.26,x,y+1.73,z,BC.hay,{s:5,seg:8});for(const s of [-1,1])k.cone(.07,.16,x+s*.62,y+1.13,z,BC.hay,{s:5,seg:5,rz:s*-1.57});k.box(.44,.07,.26,x,y+.72,z,BC.dark,{s:5});}
  // water, tools, a barrow
  {const x=hw-.5,z=hd-.55,y=g(x,z);k.cyl(.34,.3,.72,x,y,z,BC.wood,{s:5,seg:10});k.cyl(.35,.35,.05,x,y+.5,z,BC.iron,{s:5,seg:10});k.cyl(.29,.29,.03,x,y+.63,z,'#5d93b4',{s:5,seg:10,flat:1});}
  {const x=-hw+.9,z=hd+.55,y=g(x,z);k.box(.8,.28,.55,x,y+.34,z,BC.plank,{s:5});k.box(.7,.05,.45,x,y+.6,z,'#7a5636',{s:5});k.cyl(.2,.2,.07,x+.55,y+.2-.035,z,BC.post,{s:5,seg:9,rx:Math.PI/2});for(const s of [-1,1]){fdRail(k,x-.3,y+.4,z+s*.24,x-1.0,y+.55,z+s*.3,.05,BC.post,{s:5});k.box(.05,.36,.05,x-.3,y,z+s*.22,BC.post,{s:5});}}
  {const x=-hw+.2,z=hd-1.7,y=g(x,z);for(let i=0;i<3;i++){k.box(.045,1.4,.045,x+.12,y,z-.3+i*.26,BC.wood,{s:5,rz:.14});k.box(i===1?.05:.06,i===1?.26:.1,i===1?.2:.26,x+.02,y+1.28,z-.3+i*.26,BC.iron,{s:5});}}
  {const x=-hw-.7,z=-hd+1.1,y=g(x,z);for(const [a,b,c] of [[0,0,0],[0,0,.75],[0,.42,.36]])k.box(.95,.42,.62,x+a,y+b,z+c,BC.hay,{s:5,ry:.06*(b?1:-1)});}},
 spots:(()=>{const S1={};for(let i=0;i<6;i++){const z=FD_RZ(i);S1['r'+i]=[-3.9,-1.2,1.5,4.1].map(x=>[x,+(z+.62).toFixed(2),x,+(z-.6).toFixed(2)]);}S1.work=S1.r5;return S1;})(),
 want:c=>{const n=(c.has.farm||0)+(c.act.farm||0),w=clamp(1+Math.floor((c.n-6)/24),1,4)+clamp(Math.floor((c.n-160)/75),0,10);return c.n>=3&&n<w&&!(c.act.farm>0)?3.6-(n?1.2:0):0;}};
BLD_KINDS.unshift('farm');BLD_FOUND.farm=['gardener','forager','cook','baker'];

/* what stands in the rows. One mesh for a whole farm, made again only when something in it has visibly grown */
/* a leaf: a flat pointed blade that starts at x,y,z, leans out along a and droops by d */
function fdLeaf(k,x,y,z,a,L,w,up,col,o){const c=Math.cos(a),s=-Math.sin(a),px=-s*w,pz=c*w,mx=x+c*L*.45,mz=z+s*L*.45,my=y+up*L*.75,ex=x+c*L,ez=z+s*L,ey=y+up*L*.4,P=[x,y,z,mx+px,my,mz+pz,ex,ey,ez,x,y,z,ex,ey,ez,mx-px,my,mz-pz,x,y,z,ex,ey,ez,mx+px,my,mz+pz,x,y,z,mx-px,my,mz-pz,ex,ey,ez],g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeVertexNormals();k.geo(g,col,0,0,0,o);}
function fdPlant(k,c,st,x,y,z,r){const o={s:0,u:9,c:'crop'},G=['#7fae4a','#6c9c42','#87b552'][r%3],sz=.86+((r*37)%29)/100,A=(i,n)=>i/n*TAU+r;
 if(st===1){for(let i=0;i<2;i++)k.cone(.035,.13*sz,x+Math.sin(A(i,2))*.05,y,z+Math.cos(A(i,2))*.05,'#9ccc5c',Object.assign({seg:4,rx:.35*(i?1:-1)},o));return;}
 const f=st===2?.42:st===3?.75:1,ripe=st>=5;
 if(c===0){const col=ripe?'#e2b84a':st===4?'#c3c05a':G;for(let i=0;i<4;i++){const a=A(i,4),dx=Math.sin(a)*.12,dz=Math.cos(a)*.17;k.cone(.05,.82*f*sz,x+dx,y,z+dz,col,Object.assign({seg:4,rx:Math.cos(a)*.13,rz:-Math.sin(a)*.13},o));if(st>=4)k.sph(.055,x+dx*1.7,y+.8*f*sz,z+dz*1.7,ripe?'#f0cd62':'#d0c868',Object.assign({seg:4},o));}}
 else if(c===1){k.cyl(.03,.045,1.45*f*sz,x,y,z,G,Object.assign({seg:5},o));for(let i=0;i<4;i++){const a=A(i,4)+i*.6;fdLeaf(k,x,y+(.22+i*.24)*f*sz,z,a,.55*f,.055,.62,i%2?G:'#8dba55',o);}if(st>=4){k.cyl(.055,.05,.26,x+.08,y+.78*sz,z,ripe?'#f2cf4c':'#a8c860',Object.assign({seg:6,rz:-.25},o));k.cone(.05,.22,x,y+1.42*f*sz,z,ripe?'#d9b65a':'#b9c070',Object.assign({seg:5},o));}}
 else if(c===2){const R=(ripe?.24:.2*f)*sz;k.sph(R,x,y+R*.75,z,ripe?'#a9d28a':'#93c274',Object.assign({seg:7},o));for(let i=0;i<5;i++){const a=A(i,5);fdLeaf(k,x+Math.cos(a)*R*.35,y+.02,z-Math.sin(a)*R*.35,a,R*2,R*.75,.55,i%2?G:'#79aa55',o);}}
 else if(c===3){for(let i=0;i<5;i++){const a=A(i,5);k.cone(.04,.42*f*sz,x+Math.sin(a)*.06,y,z+Math.cos(a)*.06,i%2?G:'#8fc25a',Object.assign({seg:4,rx:Math.cos(a)*.4,rz:-Math.sin(a)*.4},o));}if(st>=4)k.cyl(.075,.05,.1,x,y-.02,z,'#ec8a35',Object.assign({seg:6},o));}
 else if(c===4){for(let i=0;i<4;i++){const a=A(i,4);fdLeaf(k,x+Math.cos(a)*.05,y+.03,z-Math.sin(a)*.05,a,.5*f,.17*f,.42,i%2?G:'#6a9a48',o);}if(st>=4&&r%2===0){const R=(ripe?.25:.15)*sz;k.sph(R,x+.05,y+R*.72,z+.08,ripe?'#ef8b2c':'#b0b04a',Object.assign({seg:8},o));k.cyl(.02,.03,.1,x+.05,y+R*1.6,z+.08,'#5f7a38',Object.assign({seg:4},o));}}
 else{k.box(.03,1.0*Math.max(.6,f),.03,x,y,z,'#9a7a52',o);for(let i=0;i<4;i++){const a=A(i,4);k.sph(.15*f,x+Math.sin(a)*.1,y+(.24+i*.17)*f,z+Math.cos(a)*.1,i%2?G:'#5f9a44',Object.assign({seg:5},o));}if(st>=4)for(let i=0;i<4;i++){const a=A(i,4)+.7;k.sph(.055,x+Math.sin(a)*.2,y+(.26+i*.16)*f,z+Math.cos(a)*.2,ripe?'#e0402e':'#c8b04a',Object.assign({seg:5},o));}}}
function fdCropDrop(B){const c=FD.crop.get(B.id);if(!c)return;FD.crop.delete(B.id);if(c.m){if(c.m.parent)c.m.parent.remove(c.m);c.m.geometry.dispose();}}
function fdCropMake(B){const R=fdRowsOf(B),sig=R.map(r=>r[0]+':'+fdRowSt(r[1])).join(',');const old=FD.crop.get(B.id);if(old&&old.sig===sig&&old.g===B.g)return;fdCropDrop(B);const k=bldKit(B.seed+7),I={sig,g:B.g,m:null,at:{}};
 R.forEach((r,i)=>{const st=fdRowSt(r[1]);if(!st)return;const n=[24,20,15,24,12,13][r[0]],W0=B.hw*2-1.9;I.at[i]=[];for(let j=0;j<n;j++){const b=k.bk.values().next().value,s0=b?b.pos.length:0,x=-W0/2+(j+.5)*W0/n+(k.rnd()-.5)*.1,z=FD_RZ(i)+(k.rnd()-.5)*.08;fdPlant(k,r[0],st,x,bldGy(B,x,z)+.15,z,i*31+j);I.at[i].push([s0,k.bk.values().next().value.pos.length]);}});
 const b=k.bk.values().next().value;if(b&&b.pos.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(b.pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(b.nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(b.col,3));g.computeBoundingSphere();const m=new THREE.Mesh(g,bldMat('wall'));m.castShadow=false;m.receiveShadow=true;B.g.add(m);I.m=m;}
 FD.crop.set(B.id,I);}
/* cut one plant after another while somebody works along the row */
function fdCut(B,i,f){const I=FD.crop.get(B.id);if(!I||!I.m||!I.at[i])return;const L=I.at[i],a=I.m.geometry.attributes.position,to=Math.floor(L.length*f);let hit=false;for(let j=0;j<to;j++){const [s0,s1]=L[j];if(s1<0)continue;for(let q=s0+1;q<s1;q+=3)a.array[q]=-40;L[j]=[s0,-1];hit=true;}if(hit)a.needsUpdate=true;}
function fdSlow(){if(!FD.ready||RT<FD.slow)return;FD.slow=RT+5;const L=bldDone('farm');for(const B of L){if(!B.g)continue;const c=controls.target;if(Math.hypot(B.x-c.x,B.z-c.z)>120&&FD.crop.has(B.id))continue;fdCropMake(B);}for(const id of [...FD.crop.keys()])if(!BLD.byId.has(id))fdCropDrop({id});}

/* ---------- work in the field ---------- */
for(let i=0;i<6;i++){BGO['sow'+i]={k:'farm',sp:'r'+i,go:'going to the field to sow',lab:'sowing',anim:'work',dur:[18,28]};BGO['tend'+i]={k:'farm',sp:'r'+i,go:'carrying water to the field',lab:'watering the rows',anim:'work',dur:[18,30]};BGO['reap'+i]={k:'farm',sp:'r'+i,go:'going to the field to bring in the harvest',lab:'bringing in the harvest',anim:'work',dur:[22,32]};
 try{PLC_BWHY['sow'+i]='work to do';PLC_BWHY['tend'+i]='work to do';PLC_BWHY['reap'+i]='work to do';}catch(e){}}
BGO.flour={k:'barn',sp:'work',go:'fetching grain from the barn',lab:'weighing out grain at the barn',anim:'interact',dur:[7,12]};BGO.flour2={k:'ware',sp:'drop',go:'fetching flour from the warehouse',lab:'signing for a sack of flour',anim:'interact',dur:[7,12]};try{PLC_BWHY.flour=PLC_BWHY.flour2='work to do';}catch(e){}
function fdRow(w){const m=/^(sow|tend|reap)(\d)$/.exec(w||'');return m?[m[1],+m[2]]:null;}
/* the most useful row with room at it */
function fdPick(o,help){const p=o.g.position;let best=null,bs=-1;for(const B of bldDone('farm')){const d=Math.hypot(B.x-p.x,B.z-p.z);if(d>(help?45:110))continue;let at=0;for(const k in B.occ||{})if(B.occ[k]&&!bldSpotFree(B,k,o))at++;if(at>=(help?3:7))continue;const R=fdRowsOf(B);R.forEach((r,i)=>{const st=fdRowSt(r[1]),w=st>=5?'reap':st===0?'sow':'tend';if(help&&w!=='reap')return;if(!B.K.spots['r'+i].some((q,j)=>bldSpotFree(B,'r'+i+j,o)))return;let s=(w==='reap'?5:w==='sow'?4:(r[2]||0)>NOW()?.4:1.6)-d*.03-at*.35+Math.random()*2;if(s>bs){bs=s;best={B,why:w+i};}});}return best;}
const FD_LAZY=['dozing in the grass','watching the clouds','hiding from work','whittling a stick and doing nothing else'];
function fdChoose(o){const s=o.spec,r=s.role;if(s.visitor||s.incarnate||isBaby(o))return null;const ph=routine().ph,day=ph==='morning'||ph==='work'||ph==='afternoon';if(!day)return null;if((W.rain||0)>.6||(W.snow||0)>.6)return null;
 if(isKid(o)){if(Math.random()<.05){const q=fdPick(o,true);if(q){o.__bp={a:'bgo',b:q.B.id,why:q.why};return 'bgo';}}return null;}
 if(FD_ROLE[r]&&fdShirk(o)&&Math.random()<.75){o._why='lazy';o.__lz=pick(FD_LAZY);return pick(['alone','lean','alone']);}
 if(r==='gardener'&&Math.random()<.62){const q=fdPick(o);if(q){o._why=null;o.__bp={a:'bgo',b:q.B.id,why:q.why};return 'bgo';}}
 else if(r!=='gardener'&&!isElder(o)&&/^(forager|wanderer|villager|woodcutter)?$/.test(r||'')&&Math.random()<.09){const q=fdPick(o,true);if(q){o._why=null;o.__bp={a:'bgo',b:q.B.id,why:q.why};return 'bgo';}}
 if(r==='baker'&&Math.random()<.26){const w=bldOne('barn')?'flour':bldOne('ware')?'flour2':null;if(w){o._why=null;o.__bp={a:'bgo',b:bldOne(BGO[w].k).id,why:w};return 'bgo';}}
 return null;}
{const _vc=vChoose;vChoose=function(o){o.__lz=null;try{const a=fdChoose(o);if(a)return a;}catch(e){softErr('food choose',e);}return _vc(o);};}
{const _ns=npcStart;npcStart=function(o){const r=_ns.apply(this,arguments);try{const l=o&&o.life;if(l&&l.stage==='go'&&!o.__ev){if(o.__lz&&/^(alone|lean)$/.test(l.act||'')){l.label=o.__lz;l.lz=o.__lz;}else l.lz=null;
   if(o.spec.role==='gardener'&&(l.act==='work'||l.act==='fetch')&&!fdShirk(o)&&Math.random()<.7){const q=fdPick(o);if(q){const a=l.act;try{propOff(o);}catch(e){}npcLeave(o);if(o.seated)o.seated=false;if(!bldGoUse(o,q.B,q.why))l.act=a;}}}}catch(e){softErr('food start',e);}return r;};}
{const _na=npcArrive;npcArrive=function(o){const l=o&&o.life,lz=l&&l.lz;const r=_na.apply(this,arguments);try{if(l&&l.scold&&FD.sc&&FD.sc.q===o){l.stage='go';l.label='going to have a word with '+(l.with&&l.with.spec.name||'someone');FD.sc.x=1e9;fdChase();}if(lz&&l.stage==='do'){l.label=lz;l.lz=null;if(Math.random()<.6&&o.amap){o.lifeAnim='lie';o.lifeOnce=true;}l.until=T+Rn(26,46);}}catch(e){softErr('food arrive',e);}return r;};}
{const _ud=bldUseDo;bldUseDo=function(o,l,B){_ud(o,l,B);try{const q=fdRow(l.why);if(q){const R=fdRowsOf(B),c=FD_CROP[R[q[1]][0]];l.fd=T;l.fdT=T+1;const [w,i]=q,sn=(SNW.k||0)>.4;vAnim(o,w==='sow'?'plant':w==='tend'&&!sn?'water':'harvest','work');l.label=w==='sow'?'sowing':w==='tend'?(sn?'covering the '+c[1]+' against the frost':'watering the '+c[1]):'bringing in the '+c[1];if(w==='tend'&&!sn)vlProp(o,'can');else if(w==='sow')vlProp(o,'seeds');}
  else if(l.why==='flour'||l.why==='flour2'){}}catch(e){softErr('food do',e);}};}
{const _ut=bldUseTick;bldUseTick=function(o,l,B,dt){const q=fdRow(l.why);if(!q)return _ut(o,l,B,dt);if(T<(l.fdT||0))return;const [w,i]=q,p=o.g.position,f=o.g.rotation.y,near=camera.position.distanceToSquared(p)<900;l.fdT=T+(w==='tend'?.55:1.3);const at=new THREE.Vector3(p.x+Math.sin(f)*.55,p.y+.3,p.z+Math.cos(f)*.55);
  if(w==='reap'){const L=Math.max(6,l.until-l.fd);fdCut(B,i,clamp((T-l.fd)/L,0,1));if(near){sfxAt('swoosh',.12,p);emit('puff',at,new THREE.Vector3(Rn(-.6,.6),Rn(.5,1.1),Rn(-.6,.6)),.6,.045,'#e0c060',0,.92);}}
  else if(near&&w==='tend'&&!((SNW.k||0)>.4)){for(let j=0;j<3;j++)emit('drop',new THREE.Vector3(at.x,p.y+.75,at.z),new THREE.Vector3(Math.sin(f)*.6+Rn(-.35,.35),Rn(.1,.5),Math.cos(f)*.6+Rn(-.35,.35)),.5,.04,'#cfe9ff',0,.97);if(Math.random()<.18)sfxAt('splash',.08,p);}
  else if(near&&w==='sow')emit('puff',at,new THREE.Vector3(Rn(-.3,.3),Rn(.2,.6),Rn(-.3,.3)),.5,.035,'#8a6242',0,.92);};}
/* where a load belongs: the barn, the warehouse, the oven, the pot, or the nearest fire */
function fdStoreAt(o,kinds){const p=o.g.position,L=[];for(const k of kinds)for(const B of bldDone(k)){const d=bldDoor(B,.9);L.push([d.x,d.z,'the '+B.K.n.toLowerCase(),Math.hypot(d.x-p.x,d.z-p.z)]);}for(const h of plcMine(o).slice(0,2))L.push([h.x+Rn(-1,1)*1.3,h.z+1.5,h.camp?'the camp':'the neighbours',Math.hypot(h.x-p.x,h.z-p.z)+16]);L.sort((a,b)=>a[3]-b[3]);return L[0];}
{const _dn=bldUseDone;bldUseDone=function(o,l,B){const q=fdRow(l.why);try{if(q){const F=fdMem(),R=fdRowsOf(B),[w,i]=q,r=R[i],c=FD_CROP[r[0]],n=npcNeeds(o);n.rest=Math.max(0,n.rest-3);if(T-(l.fd||T)>9){
    if(w==='sow'&&r[1]<=0){r[0]=fdNewCrop(B.id,i);r[1]=.02;r[2]=NOW()+6*36e5;}else if(w==='tend'&&r[1]>0){r[2]=NOW()+9*36e5;r[1]=Math.min(1.3,r[1]+.012);}
    else if(w==='reap'&&r[1]>=1){r[1]=0;r[2]=0;F.s[c[2]?'g':'v']+=2.5;F.cut=(F.cut||0)+1;const to=fdStoreAt(o,c[2]?['barn','ware','bake']:['ware','barn','eat','market']);if(to)o.__fdH={k:c[2]?'sack':'crate',x:to[0],z:to[1],lab:'carrying the '+c[1]+' to '+to[2]};if(F.cut===1)try{drama('The first harvest is in. '+(o.spec.name||'Someone')+' cut the first row of '+c[1]+'.',true,c[0]);}catch(e){}else if(Math.random()<.3)evSay(o,pick(['That\'s this row done.','Look at that. Not bad at all.','Mind your backs, coming through.','Heavier than it looks.']),2.4);}
    fdCropMake(B);}else if(w==='reap')FD.crop.has(B.id)&&(FD.crop.get(B.id).sig='');}
   else if(l.why==='flour'||l.why==='flour2'){const b=bldOne('bake'),h=o.spec.home||CAMP.pos,d=b?bldDoor(b,.9):{x:h.x,z:h.z+1.2};o.__fdH={k:'sack',x:d.x,z:d.z,lab:b?'carrying a sack of flour to the bakery':'carrying a sack of flour home'};}
   else if(l.why==='bakes'&&Math.random()<.5)fdLoaves(o);}catch(e){softErr('food done',e);}return _dn(o,l,B);};}
/* fresh bread goes round while it is warm */
function fdLoaves(o){const M=['market','tavern','eat'].map(k=>bldOne(k)).filter(Boolean),far=B=>Math.hypot(B.x-o.g.position.x,B.z-o.g.position.z)>60;let to=null;const L=M.filter(B=>!far(B));if(L.length&&Math.random()<.5){const B=pick(L),d=bldDoor(B,.8);to=[d.x,d.z,'the '+B.K.n.toLowerCase()];}else{const h=pick(plcMine(o).slice(0,3));if(h)to=[h.x+Rn(-1,1),h.z+1.6,h.camp?'the camp':'the neighbours'];}if(to)o.__fdH={k:'loaves',x:to[0],z:to[1],lab:'taking fresh bread to '+to[2],bread:1};}
{const B=NR.baker;if(B){const d=B.done;B.done=function(o,l){const r=d&&d.apply(this,arguments);try{if(Math.random()<.55)fdLoaves(o);}catch(e){}return r;};}}
{const _nf=npcFinish;npcFinish=function(o){const l0=o&&o.life,hk=l0&&l0.act==='haul'?l0.haul:null,br=l0&&l0.br;const r=_nf.apply(this,arguments);try{const H=o&&o.__fdH;if(H){o.__fdH=null;if(o.alive&&o.life&&!o.held&&!o.air&&!o.__ev){npcHaul(o,H.k,new THREE.Vector3(H.x,0,H.z),H.lab);const l=o.life;l.to.x=H.x;l.to.z=H.z;l.br=H.bread||0;plcFace(o,H.x,H.z);vSetGo(o,H.x,H.z,H.lab);o.moveAnim=va(o,'carry')?'carry':null;}}
   else if(hk&&/^(sack|crate|loaves|eggs|pail|wool)$/.test(hk)){o.moveAnim=null;if(br)fdHand(o);}}catch(e){softErr('food carry',e);}return r;};}
function fdHand(o){let n=0;for(const q of people()){if(q===o||isBaby(q)||q.spec.visitor||Math.hypot(q.g.position.x-o.g.position.x,q.g.position.z-o.g.position.z)>9)continue;npcNeeds(q).food=Math.min(100,npcNeeds(q).food+18);if(n<2)bondAdd(q,o,1);if(++n>7)break;}if(n&&Math.random()<.5)evSay(o,pick(['Bread! Still warm.','One each. One. I can count.','Here, before it goes hard.']),2.4);}
Object.assign(HAUL_ICON,{sack:'🌾',crate:'🥕',loaves:'🥖',eggs:'🥚',pail:'🥛',wool:'🧶'});

/* what they carry */
{const _mp=makeProp;makeProp=function(kind){if(!/^(sack|crate|loaves|eggs|pail|wool|can|seeds)$/.test(kind))return _mp(kind);const g=new THREE.Group(),mt=(c,r)=>new THREE.MeshStandardMaterial({color:LC(c),roughness:r||.85,side:THREE.DoubleSide}),M=(geo,m,x,y,z,sx,sy,sz)=>{const q=new THREE.Mesh(geo,m);q.position.set(x,y,z);if(sx)q.scale.set(sx,sy,sz);q.castShadow=true;g.add(q);return q;};
  if(kind==='sack'){const m=mt('#cdb78c');M(new THREE.SphereGeometry(.2,9,7),m,0,-.02,.02,1,1.25,.85);M(new THREE.CylinderGeometry(.06,.1,.12,7),m,0,.25,.02);M(new THREE.TorusGeometry(.065,.012,4,10),mt('#7a5634'),0,.2,.02).rotation.x=Math.PI/2;}
  else if(kind==='wool'){const m=mt('#efe9dc');for(const [x,y,z] of [[0,0,0],[.1,.04,.05],[-.1,.03,.04],[.02,.1,-.03]])M(new THREE.SphereGeometry(.12,7,6),m,x,y,z);}
  else if(kind==='pail'||kind==='can'){const w=mt(kind==='can'?'#7d8a90':'#8a6844');M(new THREE.CylinderGeometry(.12,.1,.2,10,1,kind==='pail'),w,0,-.14,0);M(new THREE.TorusGeometry(.11,.007,4,14,Math.PI),mt('#b9bec4',.4),0,-.03,0);if(kind==='pail')M(new THREE.CircleGeometry(.112,10),mt('#fbf8ee'),0,-.07,0).rotation.x=-Math.PI/2;else{const s=M(new THREE.CylinderGeometry(.018,.03,.26,6),w,0,-.08,.2);s.rotation.x=.9;M(new THREE.CylinderGeometry(.045,.02,.04,7),w,0,.02,.31).rotation.x=.9;}}
  else{const b=mt(kind==='crate'?'#8a6844':'#a07a45');if(kind==='crate'){M(new THREE.BoxGeometry(.42,.2,.3),b,0,-.1,.08);['#ef8b2c','#7fb04a','#e0402e','#ef8b2c','#9ccc6a','#e6c050'].forEach((c,i)=>M(new THREE.SphereGeometry(.07,7,5),mt(c),-.13+(i%3)*.13,.02,.02+Math.floor(i/3)*.13));}
   else{M(new THREE.CylinderGeometry(.16,.12,.15,10,1,true),b,0,-.18,0);M(new THREE.CircleGeometry(.12,10),b,0,-.25,0).rotation.x=-Math.PI/2;M(new THREE.TorusGeometry(.15,.008,4,14,Math.PI),b,0,-.1,0);if(kind==='loaves')for(let i=0;i<4;i++){const l=M(new THREE.CylinderGeometry(.036,.03,.24,7),mt(i%2?'#c98f4a':'#d9a45c'),-.06+i*.04,-.06,-.02+(i%2)*.05);l.rotation.z=.25-.15*i;l.rotation.x=.2;}
    else if(kind==='eggs')for(let i=0;i<6;i++)M(new THREE.SphereGeometry(.032,6,5),mt(i%3?'#f4ead8':'#d9b48c'),-.06+(i%3)*.06,-.12,-.04+Math.floor(i/3)*.07,1,1.25,1);else for(let i=0;i<5;i++)M(new THREE.SphereGeometry(.03,5,4),mt('#c9a865'),Rn(-.07,.07),-.13,Rn(-.07,.07));}}
  return g;};}

/* ---------- a word with whoever let them down ---------- */
function fdScold(){if(!FD.ready||RT<FD.scT||!here())return;FD.scT=RT+45;const F=mem.fd,e=F&&F.log.slice().reverse().find(x=>x.k==='skip'&&!x.told&&NOW()-x.t<16*36e5);if(!e)return;const o=people().find(q=>q.spec.name===e.w);if(!o||!murFree(o)||o.life.act==='bgo'||o.life.act==='sleep'||o.life.act==='haul')return;
 const q=people().filter(q=>e.q.includes(q.spec.name)&&!isKid(q)&&murFree(q)&&tFree(q)&&Math.hypot(q.g.position.x-o.g.position.x,q.g.position.z-o.g.position.z)<45).sort((a,b)=>(vtr(b).temper||0)-(vtr(a).temper||0))[0];if(!q)return;e.told=1;const l=q.life;npcLeave(q);if(q.seated)q.seated=false;l.act='social';l.with=o;l.stage='go';l.scold=e;q._why=null;FD.sc={q,o,e,l,end:T+75,x:1e9,z:1e9};q.__sc=T+80;fdChase();}
{const _l=lwLoose;lwLoose=function(o){return !(o&&T<(o.__sc||0))&&_l(o);};}   // nobody wanders off to commit a crime in the middle of a telling-off
/* walk after them wherever they go; whoever sees it coming stands still for it */
function fdChase(){const S=FD.sc;if(!S)return;const {q,o,l,e}=S;if(!q.alive||!o.alive||q.life!==l||l.act!=='social'||l.scold!==e||T>S.end||q.held||o.held){FD.sc=null;if(q.alive&&q.life===l&&l.scold===e){l.scold=null;l.stage='idle';l.until=T+1;}return;}
 const p=o.g.position,d=Math.hypot(p.x-q.g.position.x,p.z-q.g.position.z);q.run=d>7;if(!CONV.on&&!CONV.plan&&RT>CONV.next-6&&npcHear(q))CONV.next=RT+6;if((d<9||T>S.end-65)&&o.life&&!o.seated&&murFree(o)&&/^(go|idle)$/.test(o.life.stage)){npcLeave(o);o.life.act='wander';o.life.stage='do';o.life.label='in for an earful';o.life.until=T+Math.max(24,d*1.2+16);o.moveAnim=null;o.target=null;}
 if(d<2.4){l.stage='do';o._yawT=Math.atan2(q.g.position.x-p.x,q.g.position.z-p.z);q._yawT=Math.atan2(p.x-q.g.position.x,p.z-q.g.position.z);q.target=null;q.run=false;FD.sc=null;q.__sc=o.__sc=T+26;fdScoldAt(q,l);return;}
 if(Math.hypot(S.x-p.x,S.z-p.z)>1.4){S.x=p.x;S.z=p.z;const k=1.3/Math.max(1.3,d);vSetGo(q,p.x+(q.g.position.x-p.x)*k,p.z+(q.g.position.z-p.z)*k,'going to have a word with '+(o.spec.name||'someone'));}}
function fdScoldAt(q,l){const e=l.scold,o=l.with;l.scold=null;if(!o||!o.alive||l.act!=='social')return;const p=o.g.position,d=Math.hypot(p.x-q.g.position.x,p.z-q.g.position.z);if(d>3.4)return;
 l.label='having a word with '+(o.spec.name||'someone');l.until=T+Rn(16,24);if(o.life&&!o.seated){o.life.until=Math.max(o.life.until||0,T+16);o._yawT=Math.atan2(q.g.position.x-p.x,q.g.position.z-p.z);}bondAdd(q,o,-6);try{vAnim(q,'point','talk');}catch(_){}
 try{const f=fdFacts().find(x=>x.k==='skip'&&x.names[0]===e.w);if(f&&!CONV.on&&cvReady()&&!VLF.ev&&!cvVoice()&&npcHear(q)&&qolInView(q)){if(CONV.plan)cvClear();cvPlan(q,o,f,null);}}catch(_){}}

/* ---------- what they say about it ---------- */
Object.assign(CV_TXT,{skip:[['No bread, no soup, nothing. Because {x} wanted a rest.','Again?','Again. My kids went to bed on raw turnip.','Somebody should say something. Not me. You.','Oh, I will.'],['Did you get anything to eat today?','Half an onion. {x} never turned up for work.','{x} was lying in the grass. I saw it with my own eyes.','Lying in the grass! While we go hungry!'],['I went by to see {x}. Asleep. In the middle of the day.','And our plates empty.','I counted to ten. I only got to six.']],
 skipyou:[['There you are. We had nothing to eat today, and that was your job.','I know. I know. I just couldn\'t face it.','We all can\'t face it. We do it anyway.','Tomorrow. First thing. I promise.','I\'ll be there at sunrise to see it.'],['So. How was the grass? Comfortable?','I had one day off. One.','Nine people went hungry on your one day off.','Nobody told me it was that bad.','I\'m telling you now.']],
 miss:[['With {x} out of it, there\'s nothing on the table.','Can\'t somebody else do it?','I tried. We don\'t talk about how it tasted.','Then we take {x} some broth and hope.'],['You don\'t notice {x} until {x} isn\'t there.','I noticed at breakfast.','I noticed at breakfast, dinner and supper.']],
 gone:[['Nobody\'s taken over from {x}.','It feels wrong to even ask.','It does. But I\'m hungry, and {x} would have laughed at us.','Then one of us learns. This week.']],
 low:[['I looked in the larder this morning.','And?','And I closed the door again.','We\'ll have to put more people on the field.'],['We\'re short. Everybody knows it and nobody says it.','I say it. We\'re short.','Then we eat less and work more until it turns.']],
 full:[['There was seconds tonight. Seconds!','I had thirds. Don\'t tell anyone.','I think everyone had thirds.']],
 thanks:[['Have you noticed how well we\'ve been eating?','That\'s {x}. Up before everyone.','Somebody ought to say thank you.','I did. {x} went red as a beet.']],
 fox:[['Something took one of the hens in the night.','Fox. I saw the feathers.','We need a better fence.','We need a braver dog.']],
 born:[['Have you been to see the little one in the pasture?','Twice. It fell over both times. It was perfect.','I\'m going after supper.']]});
function fdFacts(){const F=mem.fd,now=NOW();if(!F||!Array.isArray(F.log))return [];const W1={skip:[72,20],miss:[52,18],gone:[60,60],low:[66,14],full:[44,10],thanks:[42,16],fox:[56,16],born:[46,16]},L=[];for(const e of F.log){const w=W1[e.k];if(!w)continue;const h=(now-e.t)/36e5;if(h>72)continue;L.push({k:e.k,key:e.k+'|'+Math.round(e.t/6e4),w:w[0]*Math.pow(.5,h/w[1]),t:e.t,x:e.x,names:e.w?[e.w]:[],x1:e.w?murFirst(e.w):undefined,fw:e.w,fq:e.q});}return L;}
{const _cf=cvFacts;cvFacts=function(){const L=_cf();try{const bad=/^(🥣|😒)/;return L.filter(f=>!(f.k==='news'&&(mem.fd&&mem.fd.log||[]).some(e=>e.x===f.x))).concat(fdFacts());}catch(e){return L;}};}
{const _cs=cvScore;cvScore=function(f,a,b){if(f.fw){if(a.spec.name===f.fw)return -1;if(!cvJ(b)&&b.spec.name===f.fw&&f.k!=='skip')return -1;if(f.k==='skip'&&!cvJ(b)&&b.spec.name===f.fw)return _cs(Object.assign({},f,{x1:null,names:[]}),a,b)+22+(f.fq&&f.fq.includes(a.spec.name)?14:0);const w=_cs(f,a,b);return w<0?w:w+(f.fq&&f.fq.includes(a.spec.name)?16:0);}return _cs(f,a,b);};}
{const _cc=cvCompose;cvCompose=function(a,b,f){if(f&&f.k==='skip'&&!cvJ(b)&&b.spec.name===f.fw)f=Object.assign({},f,{k:'skipyou'});return _cc(a,b,f);};}
{const M={baker:['Up before the birds, asleep before the soup.','You can tell a village by its crust.','It\'s flour. It\'s always flour. It\'s in my ears.'],gardener:['The wheat\'s nearly there. Don\'t say it out loud.','Water it, talk to it, swear at it. In that order.','Something with very small teeth has been at the carrots.','One dry week and we all feel it.']};
 const _mm=murMind;murMind=function(o){const L=_mm(o);try{const r=o.spec.role;let F=M[r]&&(r!=='gardener'||bldOne('farm'))?murFresh(M[r]):null;if(F)L.push([2.4,F]);const f=mem.fd;if(f&&FD.ready&&!isKid(o)){if(f.fed<.74){F=murFresh(['I\'d give my left boot for a hot meal.','Turnip again. Raw turnip.','My belt has a new hole in it.']);if(F)L.push([4,F]);}else if((f.br==null?1:f.br)<.45){F=murFresh(['No bread again. What do they do all day?','A meal without bread is just a wet argument.']);if(F)L.push([2.6,F]);}}}catch(e){}return L;};}

/* ---------- Job knows, and so do you ---------- */
function fdLine(){const F=mem.fd;if(!F||!FD.ready||people().length<3)return '';const C=fdCrew(),d=fdDays(F),off=[];for(const r of ['baker','cook','gardener','fisher','forager'])for(const [o,w] of C[r].off)if(off.length<3)off.push((o.spec.name||'someone')+' the '+r+' ('+({lazy:'just not working today',sick:'sick',hurt:'hurt',jail:'locked up'})[w]+')');const farms=bldDone('farm'),ripe=farms.reduce((n,B)=>n+fdRowsOf(B).filter(r=>r[1]>=1).length,0),last=F.log[F.log.length-1];
 return ' The village larder: food for about '+(d<1?'less than a day':Math.round(d*10)/10+' days')+(F.fed<.74?'; PEOPLE ARE GOING HUNGRY':F.fed<.9?'; meals are getting thin':'; everyone eats')+((F.br==null?1:F.br)<.45?'; there is hardly any bread':'')+'.'+(farms.length?' '+farms.length+' farm'+(farms.length>1?'s':'')+(ripe?', '+ripe+' row'+(ripe>1?'s':'')+' ripe and waiting to be cut':'')+'.':'')+(off.length?' Not at work: '+off.join(', ')+'.':'')+(last&&NOW()-last.t<30*36e5?' Lately: '+last.x:'');}
{const _bp=buildPrompt;buildPrompt=function(kind,p){let s=_bp(kind,p);try{if(kind==='chat'||kind==='greet'||kind==='muse'||kind==='event'||kind==='thought')s+=fdLine();}catch(e){}return s;};}
{const _ts=townStats;townStats=function(){const r=_ts();try{if(mem.fd&&FD.ready){const s=mem.fd.s;r.food+=Math.round(s.g+s.v+s.f+s.d+s.b+s.m);}}catch(e){}return r;};}
{const _bi=bldInfo;bldInfo=function(B){const I=_bi(B);try{if(B.stage<5||!FD.ready)return I;const F=fdMem(),M=fdMouths();if(B.k==='farm'){const R=fdRowsOf(B),w=['bare earth','just up','small','growing well','nearly ripe','ripe'];I.l.splice(1,0,'In the rows: '+R.map(r=>FD_CROP[r[0]][1]+' ('+w[fdRowSt(r[1])]+')').join(', ')+'.');}
   else if(B.k==='bake'){const C=fdCrew();I.l.splice(1,0,C.baker.n?(C.baker.p?'The oven is lit. ':'The oven is cold today. ')+(F.s.b<M*.15?'The shelves are nearly bare.':'There is bread for '+Math.round(F.s.b)+'.'):'Nobody bakes here for a living yet; the cooks do what they can.');}
   else if(B.k==='barn'||B.k==='ware')I.l.splice(1,0,'The village has food put by for about '+(Math.round(fdDays(F,M)*10)/10)+' days.');}catch(e){}return I;};}
{const _vs=villageSheet;villageSheet=function(){const el=_vs.apply(this,arguments);try{const t=el.querySelector('.tabs');if(t&&!t.querySelector('[data-vt="food"]')){const b=document.createElement('button');b.className='tab';b.dataset.vt='food';b.textContent='Food';b.onclick=()=>{VB_TAB='food';renderVillage();};const p=t.querySelector('[data-vt="people"]');t.insertBefore(b,p?p.nextSibling:t.lastElementChild);}}catch(e){}return el;};}
function fdHTML(){const F=fdMem(),M=fdMouths(),C=fdCrew(),cap=fdCap(M),d=fdDays(F,M),s=F.s;let h='';if(M<1)return '<div class="empty">Nobody lives here yet, so nobody is hungry.</div>';
 h+=`<div class="vbLv"><div class="vbLvI">${F.fed<.74?'🥣':F.fed<.9?'🍲':'🍞'}</div><div><div class="vbLvN">${F.fed<.74?'People are hungry':F.fed<.9?'Meals are thin':'Everyone eats'}</div><div class="dim">Food put by for ${d<1?'less than a day':'about '+(Math.round(d*10)/10)+' days'}</div></div></div>${larHTML(C,M)}<div class="smSec">The larder</div>`;
 for(const k of ['g','v','f','d','b','m']){if(k==='d'&&s.d<.5)continue;h+=`<div class="vbReq${s[k]>cap[k]*.3?' ok':''}"><span>${FD_STORE[k][0]} ${FD_STORE[k][1]}</span><b><s style="width:${Math.round(clamp(s[k]/cap[k],0,1)*100)}%"></s></b><em>${Math.round(s[k])}</em></div>`;}
 h+='<div class="smSec">Who feeds them</div>';const nm={gardener:'Gardeners',fisher:'Fishers',forager:'Foragers',baker:'Bakers',cook:'Cooks'};for(const r in nm){const q=C[r],ic=(ROLE_NAME[r]||['🧑'])[0];if(!q.n){if(r==='baker'||r==='cook')h+=`<div class="vbTip">${ic} No ${r} yet.${r==='baker'?(bldOne('bake')?' Somebody will take it up soon.':' A bakery would help.'):''}</div>`;continue;}const off=q.off.slice(0,4).map(([o,w])=>esc(o.spec.name||'someone')+' '+({lazy:'is not working today',sick:'is sick',hurt:'is hurt',jail:'is locked up',strike:'is on strike'})[w]);h+=`<div class="vbTip">${ic} ${nm[r]}: ${q.n-q.off.length} of ${q.n} at work${off.length?'. '+off.join(', ')+(q.off.length>4?' and others':'')+'.':'.'}</div>`;}
 const farms=bldDone('farm');h+='<div class="smSec">The fields</div>';if(farms.length)farms.forEach((B,j)=>{const R=fdRowsOf(B),w=['🟫','🌱','🌱','🌿','🌿',''];h+=`<div class="vbTip">Farm ${farms.length>1?j+1:''} ${R.map(r=>{const st=fdRowSt(r[1]);return st>=5?FD_CROP[r[0]][0]:w[st];}).join(' ')}</div>`;});else h+=`<div class="vbTip">${bldActive().some(B=>B.k==='farm')?'The first field is being dug.':'No farm yet. They get by on the camp garden and what they find. They will dig a field when they can, or you can ask for one under Buildings.'}</div>`;
 try{if(typeof zooHTML==='function')h+=zooHTML();}catch(e){}
 const L=F.log.slice(-4).reverse();if(L.length)h+='<div class="smSec">Lately</div>'+L.map(e=>`<div class="vbTip">${esc(e.x)}</div>`).join('');return h;}
{const _rv=renderVillage;renderVillage=function(){_rv.apply(this,arguments);try{if(VB_TAB!=='food')return;const body=document.querySelector('#vbook #vbBody');if(body)body.innerHTML=fdHTML();}catch(e){softErr('food sheet',e);}};}

for(const [r,ic,t] of [['cook','🍲','keeps the pot going for everybody'],['gardener','🌱','works the fields and the garden'],['fisher','🎣','brings in the fish'],['forager','🧺','finds what grows wild']])if(!NR_INFO[r])NR_INFO[r]=[ic,t];
/* a big village needs more than one baker */
{const _wr=lwWantRoles;lwWantRoles=function(cnt,n){let L=[];try{L=_wr(cnt,n)||[];}catch(e){}try{const k=L.indexOf('baker'),w=clamp(Math.ceil(n/28),1,5),has=cnt.baker||0;if(n>=6&&has<w&&k<0&&(bldOne('bake')||n>=14))L.push('baker');else if(k>=0&&has>=w)L.splice(k,1);for(const [r,per] of [['cook',14],['gardener',9]])if(n>=5&&(cnt[r]||0)<Math.max(1,Math.floor(n/per/1.6))&&mem.fd&&mem.fd.fed<.86&&!L.includes(r))L.push(r);}catch(e){}return L;};}
{const _uw=updWorld;updWorld=function(dt){const r=_uw.apply(this,arguments);try{fdTick();fdPeople();fdSlow();fdScold();if(FD.sc&&RT>(FD.sc.t||0)){FD.sc.t=RT+.4;fdChase();}}catch(e){softErr('food',e);}return r;};}
setTimeout(()=>{try{Object.assign(window.__JOB,{FD,fdMem,fdCrew,fdStep,fdDays,fdRowsOf,fdRowsStep,fdCropMake,fdPick,fdDaily,fdFacts,fdLine,fdHTML,fdTick,fdScold,fdMouths,fdFull,fdCap,FD_CROP});}catch(e){}},0);
