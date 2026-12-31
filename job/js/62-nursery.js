/* ================= 62: babies have somewhere to sit, and children grow =================
   At home every baby has its crib and, from the third day on, a small high chair beside it (at the table, where there is one): it sleeps in the
   one and spends its waking hours in the other, never on the bare ground. A baby that is anywhere else (set down by the hand, at somebody's house,
   on the way) lies in a basket. From the middle of its first week it is up on its feet now and then, in front of the house, in good weather.
   Everybody who was born grows a little every day, and becomes a child, a teenager and a grown person while the village runs, not only when it
   is opened again. A child that came to the village by itself, or was made, has no birthday: it is given one that fits its age (spec.gb), and grows
   like the others. Saved: that, and spec.step, the day of the first steps. ================= */
const NUR={t:0,at:0,gt:20,L:[],bk:[],geo:new Map(),chair:new Map(),log:[],err:0};
const NUR_UP=.345,NUR_BK=.075;                                   // how high a baby sits in the high chair, and in the basket
const NUR_IN=[[.6,-1.02,0],[2.13,-.44,0],[-1.35,1.72,Math.PI/2],[1.8,1.73,-Math.PI/2]];                                 // the cribs of a house: beside the hearth, at the wall, and under the front windows
const NUR_AT=[[1.3,1.26,Math.PI],[1.3,-.2,0],[1.96,1.06,-2.25],[.6,1.12,2.27]];   // the chairs round the table of a house: across, along, which way they look
const NUR_DAY=864e5;
/* ---------- how big somebody is for their age ---------- */
function grwK(s){const a=s.age_stage||(s.role==='baby'?'baby':'adult');if(a!=='baby'&&a!=='child'&&a!=='teen')return 1;const bo=s.born||s.gb,d=bo?(NOW()-bo)/NUR_DAY:-1;
 if(a==='baby')return d<0?.38:.31+.14*clamp(d/7,0,1);
 if(a==='child')return d<0?.6:.52+.28*clamp((d-7)/14,0,1);
 return d<0?.88:.82+.15*clamp((d-21)/24,0,1);}
/* a birthday for one who has none: from the age they are now, so nobody jumps; the days between are spread by who they are */
function nurBirth(o){const s=o.spec,a=s.age_stage,y=ageOf(o),h=(hashStr((s.name||'')+'|day|'+(o.id||0))%1000)/1000;
 const d=a==='baby'?clamp((y+h)/3*7,.3,5.5):a==='child'?7+clamp((y-3+h)/10,0,.97)*14:21+clamp((y-13+h)/5,0,.97)*24;s.gb=Math.round(NOW()-d*NUR_DAY);}
function grwO(o,s){try{const a=s.age_stage;if((a==='baby'||a==='child'||a==='teen')&&!s.born&&!s.gb&&!s.visitor&&!s.incarnate&&o&&o.spec===s&&mem.born)nurBirth(o);}catch(e){}return grwK(s);}
/* ---------- in the yard ---------- */
const NUR_YD=[[1.45,.84],[-1.5,-.9],[2.6,2.02],[-2.6,-2.02]];   // round the tent: where the crib is, where the chair is
function nurYard(Y,i){const q=NUR_YD[i%4],s=i%2?-1:1,r=1.64,at=a=>ydW(Y,Math.sin(a)*r,Math.cos(a)*r);return {c:at(q[0]),d:at(q[1]),rot:Y.rot+q[0]-s*Math.PI/2,dr:Y.rot+(i>1?q[1]:0),hood:1,key:'y'+Y.id+':'+i};}
/* the family sits round the front of the house, and leaves the crib and the chair their room; when that is taken they sit just outside the gate */
const NUR_ARC=[[-.56,1.64],[.42,1.7],[-1.12,1.64],[1.12,1.64],[-.3,2.85],[.3,2.85],[-1.68,1.64],[1.68,1.64],[-2.2,1.64],[2.2,1.64],[0,3.3],[-.55,3.2],[.55,3.2]];
function nurSpot(Y,i){let N=null;for(const C of SNS.cribs.values())if(C.pl&&C.key[0]==='y'&&Math.hypot(C.pl.c.x-Y.x,C.pl.c.z-Y.z)<2.6)(N=N||[]).push(C);if(!N)return null;
 const L=[];for(const [a,r] of NUR_ARC){const p=ydW(Y,Math.sin(a)*r,Math.cos(a)*r);let ok=true;for(const C of N){const c=C.pl.c,d=C.pl.d,l=nurLoc(C.pl.rot,p.x-c.x,p.z-c.z);if((C.chair&&Math.hypot(p.x-d.x,p.z-d.z)<.45)||(Math.abs(l[0])<.5&&Math.abs(l[1])<.72)){ok=false;break;}}
  if(ok&&r>2&&(solShut(p.x,p.z,.25)||plcWet(p.x,p.z,.3)||bldAt(p.x,p.z,.4)))ok=false;if(ok)L.push(p);}return L.length?L[i%L.length]:null;}
const nurLoc=(rot,dx,dz)=>{const c=Math.cos(rot),s=Math.sin(rot);return [dx*c-dz*s,dx*s+dz*c];};
/* ---------- the shapes ---------- */
function nurPack(k){let n=0;const B=[...k.bk.values()];for(const b of B)n+=b.pos.length;const P=new Float32Array(n),N=new Float32Array(n),C=new Float32Array(n);let i=0;for(const b of B){P.set(b.pos,i);N.set(b.nor,i);C.set(b.col,i);i+=b.pos.length;}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('color',new THREE.BufferAttribute(C,3));g.computeBoundingSphere();return g;}
/* the high chair: four splayed legs, a seat, a back, a bar for the feet and a tray; it looks along +z */
function nurChair(cloth){let g=NUR.chair.get(cloth);if(g)return g;const k=bldKit(91),W='#b98d5a',D='#8f6a42',o={s:5};
 for(const x of [-1,1])for(const z of [-1,1])k.cyl(.015,.02,.33,x*.15,0,z*.13,D,{s:5,seg:6,rz:x*.13,rx:-z*.13});
 k.box(.3,.022,.022,0,.13,.155,D,o);k.box(.022,.022,.3,-.158,.17,0,D,o);k.box(.022,.022,.3,.158,.17,0,D,o);
 k.box(.31,.028,.28,0,.31,0,W,o);k.box(.25,.012,.22,0,.337,0,cloth,o);
 for(const x of [-.135,.135])k.box(.028,.32,.028,x,.33,-.135,D,{s:5,rx:-.08});k.box(.3,.1,.02,0,.55,-.152,W,{s:5,rx:-.08});k.box(.25,.17,.016,0,.36,-.139,cloth,{s:5,rx:-.08});
 for(const x of [-.155,.155]){k.box(.022,.022,.29,x,.47,.01,W,o);k.cyl(.011,.011,.14,x,.335,.115,D,{s:5,seg:5});}
 k.box(.36,.018,.17,0,.482,.185,W,o);k.box(.36,.02,.014,0,.496,.264,D,o);for(const x of [-.173,.173])k.box(.014,.02,.17,x,.496,.185,D,o);
 k.cyl(.032,.024,.034,.09,.5,.19,'#f4ede0',{s:5,seg:8});k.box(.05,.012,.05,-.08,.5,.19,'#e0a45c',{s:5,ry:.4});                                   // a cup, and something to chew on
 g=nurPack(k);NUR.chair.set(cloth,g);return g;}
/* the crib, and from the third day on the chair beside it, in one piece: nothing more to draw than the crib alone */
function nurGeo(b,pl,cloth,chair){const a=cribGeo(hashStr(String(b.spec.name||''))+3,pl.hood,cloth);if(!chair||!pl.d)return a;
 const h=nurChair(cloth).clone(),l=nurLoc(pl.rot,pl.d.x-pl.c.x,pl.d.z-pl.c.z);let dy=0;if(!pl.rise)dy=clamp(gY(pl.d.x,pl.d.z)-gY(pl.c.x,pl.c.z),-.3,.3);h.rotateY((pl.dr==null?pl.rot:pl.dr)-pl.rot);h.translate(l[0],dy,l[1]);
 const g=new THREE.BufferGeometry();for(const n of ['position','normal','color']){const p=a.attributes[n].array,q=h.attributes[n].array,r=new Float32Array(p.length+q.length);r.set(p);r.set(q,p.length);g.setAttribute(n,new THREE.BufferAttribute(r,3));}
 a.dispose();h.dispose();g.computeBoundingSphere();return g;}
/* the basket: woven, oval, a soft lining and a blanket over the foot end */
function nurBasket(cloth){let g=NUR.geo.get(cloth);if(g)return g;const k=bldKit(57),A='#c89a5c',B='#a97c42',o={s:5},L=1.42;
 const wall=(r1,r0,h,y,col,inn)=>{const c=new THREE.CylinderGeometry(r1,r0,h,18,1,true);c.scale(inn?-1:1,1,L);c.deleteAttribute('normal');k.geo(c,col,0,y+h/2,0,o);};
 const ring=(r,t,y,col)=>{const c=new THREE.TorusGeometry(r,t,5,20);c.rotateX(Math.PI/2);c.scale(1,1,L);c.computeVertexNormals();k.geo(c,col,0,y,0,o);};
 wall(.222,.19,.055,0,B);wall(.244,.222,.055,.055,A);wall(.258,.244,.05,.11,B);wall(.25,.2,.12,.045,'#f3ecdd',1);
 ring(.223,.012,.055,A);ring(.246,.012,.11,B);ring(.257,.018,.165,A);
 {const c=new THREE.CylinderGeometry(.212,.2,.05,18);c.scale(1,1,L);k.geo(c,'#f6f0e4',0,.045,0,o);}
 {const c=new THREE.CylinderGeometry(.262,.225,.15,18,1,true,-Math.PI*.29,Math.PI*.58);c.scale(1.02,1,L*1.02);k.geo(c,cloth,0,.108,0,o);}                          // the blanket, folded over the foot end
 for(const s of [-1,1]){const c=new THREE.TorusGeometry(.055,.011,5,9,Math.PI);c.rotateY(Math.PI/2);c.translate(s*.262,0,0);k.geo(c,B,0,.165,0,o);}
 g=nurPack(k);NUR.geo.set(cloth,g);return g;}
/* ---------- where a baby is just now ---------- */
const nurFree=b=>!!b&&b.alive&&!b.held&&!b.air&&!b.carried;
const nurNaps=b=>cribSleepy(b);
function nurInCrib(b,pl){return {x:pl.c.x+Math.sin(pl.rot)*CRIB_AT,z:pl.c.z+Math.cos(pl.rot)*CRIB_AT};}
function nurSits(b,C){const p=b.g.position,d=C&&C.pl&&C.pl.d;return !!d&&!!C.chair&&!b.__crib&&!b.__tod&&!C.mv&&nurFree(b)&&Math.abs(p.x-d.x)<.12&&Math.abs(p.z-d.z)<.12;}
const nurBk=b=>!!b.__nb;
function nurWord(o){if(!nurFree(o))return o.air?'up in the air':'in somebody\'s arms';const z=nurNaps(o);if(o.__crib)return z?'asleep in the crib':'awake in the crib';if(o.__tod)return 'toddling about';const C=SNS.cribs.get(o.id);
 if(C&&nurSits(o,C))return 'in the high chair';return o.__nb?(z?'asleep in a basket':'sitting in a basket'):'around';}
function nurHead(o,age){const k=bbKind(o.spec),a=ageOf(o),y=a<1?'not yet one':a===1?'one year old':'two years old';return k==='new'?'👶 Newborn':k==='tod'?'👶 Toddler · '+y+' · learning to walk':'👶 Baby · '+y+' · sits up by now';}
/* ---------- a few times a second ---------- */
function nurTick(){const P=people(),cx=camera.position.x,cz=camera.position.z,W0=[];NUR.L.length=0;
 for(const b of P){if(!isBaby(b)||!b.alive||!b.g)continue;NUR.L.push(b);const C=SNS.cribs.get(b.id);if(b.move!=='none'&&b.move!=='fly'&&b.move!=='swim'){b.move='none';b.target=null;}     // it goes nowhere by itself, and nobody can shove it off its chair
  const odd=!nurFree(b)||b.__crib||b.__tod||b.__bx||b.__ev||b.__pair||b.__sea||b.__wet||b.downT>0||b.dying>0||(b.life&&b.life.act==='carried')||(C&&(C.mv||nurSits(b,C)));
  if(odd){b.__nb=0;}else{const p=b.g.position,d=(p.x-cx)**2+(p.z-cz)**2;b.__nb=1;if(d<3600&&b.model)W0.push([d,b]);}
  if(b.life&&!b.carried&&!b.held&&!b.air)b.life.label=nurWord(b);
  if(C&&!b.__tod&&!odd0(b)&&bbKind(b.spec)==='tod'&&RT>(b.__todT||(b.__todT=RT+Rn(6,50)))&&nurSits(b,C)){b.__todT=RT+Rn(12,24);if(nurMay(b,C))nurUpFeet(b,C);}}
 W0.sort((a,b)=>a[0]-b[0]);const live=new Set(W0.slice(0,10).map(x=>x[1]));
 for(const q of NUR.bk)if(q.b&&!live.has(q.b)){q.b=null;q.m.visible=false;}
 for(const b of live){let q=NUR.bk.find(q=>q.b===b);if(!q){q=NUR.bk.find(q=>!q.b);const cloth=CRIB_COL[hashStr(String(b.spec.name||'')+b.id)%CRIB_COL.length],g=nurBasket(cloth);
   if(!q){const m=new THREE.Mesh(g,bldMat('wall'));m.castShadow=true;m.receiveShadow=true;m.userData.crib=1;scene.add(m);q={m,b:null};NUR.bk.push(q);}q.m.geometry=g;q.b=b;q.m.visible=true;}
  nurLay(q);}}
const odd0=b=>!nurFree(b)||!!b.__crib||!!b.__ev||!!b.__pair;
function nurLay(q){const b=q.b,p=b.g.position,st=b.__rise,w=st&&st.w?st.w:0,k=(b.__gk||.38)/.4;q.m.position.set(p.x,p.y+w,p.z);q.m.rotation.y=b.g.rotation.y;q.m.scale.setScalar(clamp(k,.86,1.1));}
/* every frame, for the few there are */
function nurFrame(dt){if(NUR.err>5)return;try{if(RT>=NUR.t||RT<NUR.t-5){NUR.t=RT+.3;nurTick();}
  for(const q of NUR.bk)if(q.b)nurLay(q);
  for(const b of NUR.L){if(b.__tod)nurWalk(b,dt);if(SNS.cribs.has(b.id)||!b.model)continue;                        // (whoever has a crib is lifted there, in 32-sense.js)
   const up=b.__nb&&nurFree(b)?NUR_BK:0;if(up||b.__nv){const c=b.__nv||0,v=Math.abs(up-c)<.005?up:c+(up-c)*Math.min(1,dt*6),k=b.model.scale.y||1;b.__nv=v;b.model.position.y=.03*k+(b.__lieY||0)*.12*k+v;}}
  if(RT>=NUR.at||RT<NUR.at-30){NUR.at=RT+4;nurGrow();}
 }catch(e){NUR.err++;softErr('nursery',e);}}
/* what it does with its body: in the chair it sits and looks out over the tray, in the basket it sleeps at night and at nap time */
{const f=babyTick;babyTick=function(o){if(o.__tod&&nurFree(o))return;if(o.__nb&&!o.__crib&&nurFree(o)&&nurNaps(o)){o.target=null;o.t=6;o.lifeAnim='lie';try{playObj(o,'lie');}catch(e){}return;}
  const r=f.apply(this,arguments);if(o.__crib||!nurFree(o))return r;const C=SNS.cribs.get(o.id);if(C&&nurSits(o,C)){const y=C.pl.dr==null?C.pl.rot:C.pl.dr;o._yawT=y;o.g.rotation.y=y;}return r;};}
/* ---------- on its feet: down from the chair, a few unsteady steps in front of the house, a sit-down, and back again ---------- */
function nurDry(){return (W.rain||0)<.15&&(W.snow||0)<.25&&routine().ph!=='night';}
function nurMay(b,C){if(!/^[yh]/.test(C.key)||!here()||!nurDry()||nurNaps(b)||b.spec.ill||b.__cry)return false;const p=b.g.position;if(camera.position.distanceTo(p)>34)return false;return NUR.L.filter(q=>q.__tod).length<3;}
function nurOK(x,z,b){try{if(solShut(x,z,.2)||plcWet(x,z,.5)||bldAt(x,z,.4)||Math.hypot(x,z)>WR-3)return false;for(const c of colNear(solidObstacles(),x,z))if(!c.f&&c.o!==b&&(c.x-x)**2+(c.z-z)**2<(c.r+.2)**2)return false;return true;}catch(e){return false;}}
function nurUpFeet(b,C){const d=C.pl.d,dr=C.pl.dr==null?C.pl.rot:C.pl.dr,F={x:d.x+Math.sin(dr)*.42,z:d.z+Math.cos(dr)*.42},s=Math.sin(dr),c=Math.cos(dr),mid=C.key[0]==='y'?YD.L.find(y=>C.key.startsWith('y'+y.id+':')):null,L=[];
 const o0=mid?ydW(mid,0,2.75):{x:F.x+s*.6,z:F.z+c*.6};if(!nurOK(F.x,F.z,b))return false;let q=F;
 for(let i=0;i<14&&L.length<4;i++){const a=Math.random()*TAU,r=Math.sqrt(Math.random())*.95,x=o0.x+Math.sin(a)*r,z=o0.z+Math.cos(a)*r;if(!nurOK(x,z,b)||!nurOK((x+q.x)/2,(z+q.z)/2,b)||Math.hypot(x-q.x,z-q.z)<.35)continue;L.push({x,z});q=L[L.length-1];}
 if(L.length<2||!nurOK((F.x+q.x)/2,(F.z+q.z)/2,b))return false;
 b.__tod={F,d,P:L.concat([F]),i:0,ph:'down',t:0,x0:d.x,z0:d.z,q:RT+75};NUR.log.push('steps');if(NUR.log.length>40)NUR.log.shift();
 if(!b.spec.step){b.spec.step=NOW();const nm=b.spec.name||'The baby';try{addEvent(nm+' took a few first steps today, in front of the house, and sat down again.');qolAdd(NOW(),'👣',nm+' took a few first steps.');saveWorldSoon();}catch(e){}}return true;}
function nurBack(b){const D=b.__tod;if(D&&D.ph!=='up'&&D.ph!=='down'&&D.i<D.P.length-1){D.i=D.P.length-1;D.ph='go';}}
function nurWalk(b,dt){const D=b.__tod,g=b.g,p=g.position;if(!nurFree(b)||b.__ev||b.__pair||!b.model||b.dying>0){b.__tod=null;b.__todT=RT+Rn(60,140);return;}
 b.target=null;const play=k=>{b.lifeAnim=k==='sit'?'sit':null;try{playObj(b,k);}catch(e){}};
 if(D.ph==='down'||D.ph==='up'){const up=D.ph==='up',a=up?D.F:D.d,z=up?D.d:D.F;D.t=Math.min(1,D.t+dt/.8);const e=D.t*D.t*(3-2*D.t);p.x=a.x+(z.x-a.x)*e;p.z=a.z+(z.z-a.z)*e;p.y=gY(p.x,p.z)+Math.sin(Math.PI*e)*.22;play(D.t<.5===up?'stand':up?'sit':'stand');
  if(D.t>=1){p.y=gY(p.x,p.z);if(up){b.__tod=null;b.__todT=RT+Rn(50,150);p.x=D.d.x;p.z=D.d.z;}else{D.ph='go';D.t=0;}}return;}
 if((!nurDry()||nurNaps(b)||RT>D.q)&&D.i<D.P.length-1)nurBack(b);
 if(D.ph==='rest'){play(D.sit?'sit':'stand');if((D.t-=dt)<=0)D.ph='go';return;}
 const q=D.P[D.i],dx=q.x-p.x,dz=q.z-p.z,h=Math.hypot(dx,dz);if(h<.05){if(++D.i>=D.P.length){D.ph='up';D.t=0;return;}D.ph='rest';D.sit=Math.random()<.35;D.t=D.sit?Rn(2.5,5):Rn(.7,2);return;}
 const y=Math.atan2(dx,dz),t=wrapA(y-g.rotation.y);g.rotation.y+=clamp(t,-3.2*dt,3.2*dt);b._yawT=g.rotation.y;const v=Math.min(h,(Math.abs(t)>1?.1:.36)*dt);p.x+=dx/h*v;p.z+=dz/h*v;p.y=gY(p.x,p.z);play('toddle');}
/* ---------- solid: outside, people walk round the crib, the chair and the basket ---------- */
{const f=solidObstacles;solidObstacles=function(){if(RT<COL.t&&COL.qt===COL.t&&!OWNS.carry.size)return COL.ql;const fresh=RT>=COL.t,L=f.apply(this,arguments);if(fresh)try{for(const C of SNS.cribs.values()){const q=C.pl;if(!q||!/^[yh]/.test(C.key))continue;const s=Math.sin(q.rot)*.24,c=Math.cos(q.rot)*.24;
    L.push({x:q.c.x+s,z:q.c.z+c,r:.23,s:1,o:C.b},{x:q.c.x-s,z:q.c.z-c,r:.23,s:1,o:C.b});if(C.chair)L.push({x:q.d.x,z:q.d.z,r:.2,s:1,o:C.b});}
   for(const q of NUR.bk)if(q.b&&q.m.visible){const p=q.m.position;if(!bldAt(p.x,p.z,0))L.push({x:p.x,z:p.z,r:.26,s:1,o:q.b});}}catch(e){}if(fresh&&!OWNS.carry.size){COL.ql=L;COL.qt=COL.t;}return L;};}   // (this is the last who has something to add: until the list is made anew nobody needs to be asked again)
/* ---------- growing ---------- */
const NUR_ST=['baby','child','teen','adult'];
function nurDue(s){const bo=s.born||s.gb;if(!bo||s.visitor)return 0;const d=(NOW()-bo)/NUR_DAY,i=d<7?0:d<21?1:d<45?2:3;return i>Math.max(0,NUR_ST.indexOf(s.age_stage||'adult'))?i:0;}
function nurGrow(){if(!running||S.dead)return;try{if(!WORLDOK.ready||WORLDOK.loading)return;}catch(e){}if(RT<NUR.gt)return;let one=0;
 for(const o of people()){const s=o.spec,a=s.age_stage;if((a!=='baby'&&a!=='child'&&a!=='teen')||!o.alive||!o.model||s.incarnate||s.visitor)continue;if(!s.born&&!s.gb)nurBirth(o);
  if(!one&&nurDue(s)&&nurFit(o)){one=1;nurUp(o);continue;}                     // one at a time
  const k=grwK(s),k0=o.__gk;if(!k0||Math.abs(k-k0)<.004||k<k0&&k0-k<.02)continue;nurScale(o,k/k0);o.__gk=k;}}
function nurScale(o,r){const m=o.model;if(!m||!(r>.2&&r<5))return;m.scale.multiplyScalar(r);if(o._crw)m.position.y*=r;if(o.size)o.size.y*=r;if(o.hit){o.hit.scale.y*=r;o.hit.position.y*=r;}}
function nurFit(o){const l=o.life;if(o.held||o.air||o.carried||o.__ev||o.__pair||o.__bb||o.__bx||o.__story||o.talking||o.downT>0||o.dying>0||o.__sea||o.__wet||o.__tod||o.seated||TALKTO.o===o||INC.o===o||(l&&/^(carried|birth|birthwait|crime|crimeflee|arrest|jail|help)$/.test(l.act||'')))return false;
 if(l&&l.stage==='do'&&(l.act==='sleep'||l.act==='nap')&&o.lifeAnim==='lie')return false;      // not in their sleep: they would be stood up in bed and left standing there, asleep, till morning
 if(o.__grT==null)o.__grT=RT;return !homeSeen(o.g.position.x,o.g.position.z)||RT-o.__grT>240;}       // best when nobody is looking; but not put off for ever
function nurUp(o){const s=o.spec,was=s.age_stage||'baby',h0=o.__gk||1;if(!lvGrowUp(s))return false;const st=s.age_stage,nm=s.name||'Somebody';o.__grT=null;o.__crib=null;o.__tod=null;o.__nb=0;o.__cry=0;o.__doze=0;o.lifeAnim=null;o.lifeOnce=false;o.target=null;
 if(was==='baby'){o.move=s.movement||'walk';cribDrop(o.id);const p=o.g.position;p.y=gY(p.x,p.z);o._hx=null;}
 try{nurBody(o);}catch(e){softErr('growing up',e);}
 if(o.hit&&o.size){const y=Math.max(o.size.y,.5);o.hit.geometry.dispose();o.hit.geometry=new THREE.BoxGeometry(Math.max(o.size.x,.5),y,Math.max(o.size.z,.5));o.hit.scale.set(1,1,1);o.hit.position.y=y/2;}
 try{if(o.life&&was==='baby'){o.life.act=null;o.life.stage='idle';o.life.wait=T+Rn(1,4);o.life.label='';}npcInit(o);}catch(e){softErr('growing up',e);}
 try{const q=(mem.people||[]).find(q=>q.id===o.id);if(q)q.age=st;}catch(e){}
 const t=was==='baby'?nm+' is not a baby any more: up, dressed, and asking questions.':st==='teen'?nm+' has shot up. Not a child any more, not grown yet either.':nm+' has grown up.';
 try{addEvent(t);if(s.born||nurKin(o))qolAdd(NOW(),st==='child'?'🌱':st==='teen'?'🌿':'🌳',t);}catch(e){}NUR.log.push(was+'>'+st);try{HF.t=Math.min(HF.t,RT+1);pplDirty();saveWorldSoon();}catch(e){}return true;}
const nurKin=o=>/\b(son|daughter|child|baby|brother|sister|niece|nephew)\b/i.test(o.spec.relationship||'')&&!/ and .+'s /.test(o.spec.relationship||'');       // Job's own
/* the body of the new age in the place of the old one */
function nurBody(o){const m=o.model,y=o.g.rotation.y;if(o._crw){o._crwNo=0;if(crwWake(o))return true;}else if(crwDrop(o)){if(o._crw&&crwWake(o))return true;}
 if(o._crw&&o.model){const k=grwK(o.spec);o.model.scale.setScalar(k*(/^(adult|teen)$/.test(o.spec.age_stage||'adult')?(+o.spec.height||1):1));o.model.position.y=.03*k;o.__gk=k;o.ageStage=o.spec.age_stage;if(o.size)o.size.y=1.8*k*(+o.spec.height||1);return true;}     // a stand-in far away: only the size
 if(m&&m===o.model){try{if(o.prop&&o.prop.parent)o.prop.parent.remove(o.prop);o.prop=null;if(o.mixer){o.mixer.stopAllAction();o.mixer.uncacheRoot(m);}}catch(e){}if(m.parent)m.parent.remove(m);o.model=null;o.mixer=null;o.curA=null;o.act=null;o.handR=null;o.__head=undefined;o.__vb=null;o.__pb=null;o._acc=null;
  buildPersonModel(o,o.spec);if(!o.model){o.g.add(m);o.model=m;return false;}o.g.rotation.y=y;playObj(o,'idle');}return true;}
{const f=removeObj;removeObj=function(o){if(o&&o.__nb){const q=NUR.bk.find(q=>q.b===o);if(q){q.b=null;q.m.visible=false;}}return f.apply(this,arguments);};}
setTimeout(()=>{try{Object.assign(window.__JOB,{NUR,grwK,nurUp,nurDue,nurGrow,nurTick,nurWord,nurSits,nurHead,nurSpot,nurYard,nurChair,nurBasket,nurBirth});}catch(e){}},0);
