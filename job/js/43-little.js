/* ================= 43: the little world =================
   When the village has electricity, an office and a college, the ones who work at a screen want one thing more: a world of their own making.
   The simulation lab is a room of humming cabinets round a table, and on the table, under an open dome, lies an island a few steps across
   with little people on it who do not know they have been switched on. They are not villagers and nobody can talk to them: they are a few
   numbers and some specks that walk about. Their days pass while the game is played (and a few while it is not); what happens to them is told
   on the lab's card, and the big moments are told in the village, where people talk about them. In time the little ones build a little
   world of their own.
   Saved: mem.lil {v,t0,dT,day,n,huts,age,aD,deep,nd,god,pk,fire,tmp,boat,wD,lr, ev:[[day,text] x8]}. ================= */
const LIL={acc:0,dayS:90,rt:0,B:null,fx:null,init:false,quiet:0,thr:null,mim:0,mimT:0,pkT:0,goneT:0,K:.6};
/* the table: its middle in the room, how high it stands, the island on it and what is on the island (all in metres from the middle) */
const LILG={cx:0,cz:-.2,H:.8,top:.86,R:1.78,pond:[-.72,.42,.36],hill:[.92,-.78,.5,.2],fire:[.06,.12],tmp:[.98,.6],dome:[-1.22,-.42],fld:[-.55,-1.02]};
const LIL_HUT=[[.5,.45],[-.2,.62],[.55,-.2],[-.35,-.35],[.15,-.62],[-.75,-.1],[1.05,.05],[.3,.98],[-.3,1.15],[-1.2,.25],[.85,1.1],[-.85,1.0],[1.35,-.2],[.1,1.4],[-1.05,-.95],[.45,-1.3]];
const LIL_CAB=[-3.7,-2.75,-1.8,-.85,.1,1.05],LIL_DESK=[[-4.42,-1.5,-1],[-4.42,.6,-1],[4.42,-1.6,1]];
function lilMem(){const m=mem.lil=mem.lil&&typeof mem.lil==='object'?mem.lil:{v:1};if(!Array.isArray(m.ev))m.ev=[];for(const k of ['day','n','huts','age','deep','pk'])if(!(m[k]>=0))m[k]=0;return m;}
function lilOn(){const m=mem.lil;return !!(m&&m.t0);}
function lilNum(n){return ['no','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'][n]||String(n);}
function lilHill(u,v){const h=LILG.hill,d=Math.hypot(u-h[0],v-h[1])/h[2];return d<1?h[3]*Math.sqrt(1-d*d):0;}
/* is there room for a tree here: not on a hut's place, the pond, the field, the temple or the dome */
function lilClear(u,v,r){for(const h of LIL_HUT)if(Math.hypot(u-h[0],v-h[1])<r+.12)return false;if(Math.hypot(u-LILG.pond[0],v-LILG.pond[1])<LILG.pond[2]+r)return false;
 if(Math.abs(u-LILG.fld[0])<.3+r&&Math.abs(v-LILG.fld[1])<.2+r)return false;for(const q of [LILG.tmp,LILG.dome,LILG.fire])if(Math.hypot(u-q[0],v-q[1])<r+.2)return false;return true;}
/* the little ones have names, though nobody up here can pronounce them properly */
const LIL_SY=['i','bo','ka','lu','mi','no','pe','ra','su','ti','wa','ze','do','eb','fa','go'];
function lilName(i){const m=mem.lil||{},h=hashStr('lw'+(m.t0||1)+'|'+i)>>>0;let s=LIL_SY[h%16]+LIL_SY[(h>>>4)%16];if((h>>>9)%3===0)s+=LIL_SY[(h>>>12)%16];return s.charAt(0).toUpperCase()+s.slice(1);}
function lilPickI(){const m=mem.lil||{};return Math.floor(Math.random()*Math.max(1,Math.min(60,m.n||1)));}

/* ---------- the building ---------- */
BK.sim={n:'Simulation lab',i:'🔮',w:10,d:9,h:3.2,need:120,hill:1,col:'#4a5a7a',doorX:3.5,doorW:1.6,doorH:2.3,
 about:'A room of humming cabinets round a table, and on the table an island a few steps across. The people on it are very small, and do not know they have been switched on.',
 make(k,B){const wall='#d9d6cf',trim='#3d4f6b',I={s:5,c:'in'},F={s:5,c:'in',flat:1},hw=B.hw,hd=B.hd,h=3.2,cx=LILG.cx,cz=LILG.cz,H=LILG.H,T0=LILG.top,ox=2.5,z0=cz-ox,z1=cz+ox,rf='#6f7a82',br='#b58a3a';
  bShell(k,B,wall,{door:'#3d4f6b',trim});
  // the roof is open over the table; a curb round the opening, and over it the frame of a dome
  for(const s of [-1,1])k.box(hw+.15-ox,.2,2*hd+.3,s*(ox+hw+.15)/2,h-.02,0,rf,{s:4});k.box(2*ox,.2,z0+hd+.15,0,h-.02,(z0-hd-.15)/2,rf,{s:4});k.box(2*ox,.2,hd+.15-z1,0,h-.02,(z1+hd+.15)/2,rf,{s:4});
  for(const s of [-1,1]){k.box(2*hw+.2,.3,.16,0,h+.16,s*(hd-.02),wall,{s:4});k.box(.16,.3,2*hd+.1,s*(hw-.02),h+.16,0,wall,{s:4});k.box(2*ox+.28,.34,.14,0,h+.16,s>0?z1+.07:z0-.07,'#8d939b',{s:4});k.box(.14,.34,2*ox,s*(ox+.07),h+.16,cz,'#8d939b',{s:4});}
  k.geo(new THREE.TorusGeometry(ox,.06,5,24).rotateX(Math.PI/2),br,cx,h+.52,cz,{s:4});for(let i=0;i<4;i++){const g=new THREE.TorusGeometry(ox,.045,5,16,Math.PI);g.scale(1,.6,1);k.geo(g,br,cx,h+.52,cz,{s:4,ry:i*Math.PI/4});}k.sph(.12,cx,h+.56+ox*.6,cz,'#d8a83a',{s:4});
  // what stands on the roof: something that keeps the cabinets cool, an aerial, a dish
  k.box(1.2,.55,.9,-3.8,h+.1,-2.7,'#8d939b',{s:4});k.cyl(.03,.03,1.8,-4.2,h+.1,3.2,BC.iron,{s:4,seg:5});for(const y of [1.0,1.35,1.7])k.box(.7-(y-1)*.5,.025,.025,-4.2,h+.1+y,3.2,BC.iron,{s:4});
  k.cyl(.42,.1,.14,3.9,h+.45,-3.2,'#d9dde2',{s:4,seg:12,rx:.7});k.cyl(.03,.03,.4,3.9,h+.1,-3.3,BC.iron,{s:4,seg:5});
  bWin(k,B,'f',-1.4,1.0,3.6,1.5,{trim});for(const z of [-2.3,1.9]){bWin(k,B,'l',z,1.35,1.4,1.2,{trim});bWin(k,B,'r',z,1.35,1.4,1.2,{trim});}bSign(k,B,'#4a5a7a',{w:1.7});bLantern(k,2.35,2.05,hd+.1);
  k.cyl(.36,.36,.05,-1.4,2.62,hd+.07,'#4f8fb8',{s:5,seg:16,rx:Math.PI/2,flat:1});k.cyl(.2,.2,.05,-1.46,2.66,hd+.1,'#7fae62',{s:5,seg:9,rx:Math.PI/2,flat:1});k.cyl(.07,.07,.05,-1.22,2.5,hd+.1,'#7fae62',{s:5,seg:7,rx:Math.PI/2,flat:1});
  // the table: stone, a brass rim, a sea, sand, and the island
  k.cyl(2.15,2.2,H-.02,cx,0,cz,'#8d8a84',{s:5,c:'in',seg:28});k.cyl(2.1,2.1,.02,cx,H-.02,cz,'#4f8fb8',{s:5,c:'in',seg:28,flat:1});k.geo(new THREE.TorusGeometry(2.13,.05,6,28).rotateX(Math.PI/2),br,cx,H,cz,I);
  k.cyl(1.9,1.98,.03,cx,H,cz,'#e2d3a4',{s:5,c:'in',seg:28,flat:1});k.cyl(LILG.R,LILG.R+.07,.06,cx,H,cz,'#7fae62',{s:5,c:'in',seg:28});
  k.cyl(LILG.pond[2],LILG.pond[2],.012,cx+LILG.pond[0],T0-.004,cz+LILG.pond[1],'#5aa2cc',{s:5,c:'in',seg:14,flat:1});
  k.geo(new THREE.SphereGeometry(LILG.hill[2],12,6,0,Math.PI*2,0,Math.PI/2).scale(1,LILG.hill[3]/LILG.hill[2],1),'#6f9c58',cx+LILG.hill[0],T0,cz+LILG.hill[1],I);
  for(let j=0;j<5;j++)k.box(.5,.008,.05,cx+LILG.fld[0],T0,cz+LILG.fld[1]-.12+j*.06,j%2?'#c9b458':'#8a6f44',F);
  for(let i=0;i<16;i++){const a=i*.41+.25,r=1.42+(i%3)*.1,u=Math.sin(a)*r,v=Math.cos(a)*r;if(!lilClear(u,v,.1))continue;k.cyl(.012,.016,.07,cx+u,T0,cz+v,'#6b4a2e',{s:5,c:'in',seg:5});k.cone(.065+.01*(i%2),.17,cx+u,T0+.06,cz+v,i%4?'#4f8a4a':'#3f7a48',{s:5,c:'in',seg:6});}
  // the cabinets along the back wall, and the cable that feeds the table
  for(const x of LIL_CAB){k.box(.85,2.05,.6,x,0,-hd+.55,'#2f3338',I);k.box(.7,.56,.03,x,1.22,-hd+.86,'#15181c',F);for(let j=0;j<3;j++)k.box(.6,.03,.02,x,.35+j*.22,-hd+.86,'#4a4f57',F);}
  k.box(.16,.05,1.3,cx,0,-3.0,BC.iron,I);
  // three desks against the walls to work the world from, each with its screen (the way round the table stays free)
  for(const [x,z,s] of LIL_DESK){k.box(.6,.95,1.3,x,0,z,'#5a6a7a',I);k.box(.66,.05,1.36,x,.95,z,'#d9dde2',I);k.box(.06,.42,.66,x+s*.2,1.0,z,'#1c1f24',I);k.box(.2,.02,.42,x-s*.12,1.0,z,'#c9ccd2',F);}
  // a board nobody has wiped, a mat at the door, something green, the water
  k.box(.04,1.0,1.8,hw-.21,1.15,1.6,'#f2efe8',F);for(let j=0;j<4;j++)k.box(.02,.03,.5+k.rnd()*.8,hw-.24,1.4+j*.18,1.6+(k.rnd()-.5)*.5,j%2?'#3f6f9a':'#b5403a',F);
  bRug(k,3.5,3.5,1.3,1.3,'#4a5a7a');k.cyl(.17,.13,.3,-4.4,0,3.85,'#b5763a',{s:5,c:'in',seg:8});k.sph(.3,-4.4,.62,3.85,'#4f8a4a',{s:5,c:'in',seg:7});k.sph(.2,-4.3,.9,3.85,'#5f9a58',{s:5,c:'in',seg:6});
  k.box(.34,.9,.34,4.5,0,2.9,'#efe6d6',I);k.cyl(.15,.15,.4,4.5,.9,2.9,'#7fb4d8',{s:5,c:'in',seg:10});},
 spots:{work:[[-3.65,-1.5,-4.4,-1.5],[-3.65,.6,-4.4,.6],[3.65,-1.6,4.4,-1.6],[2.72,-.2,0,-.2],[-1.3,-3.1,-1.3,-4.2]],
  watch:[[-2.21,1.35,0,-.2],[-1.27,2.18,0,-.2],[0,2.5,0,-.2],[1.27,2.18,0,-.2],[2.21,1.35,0,-.2],[2.21,-1.75,0,-.2],[0,-2.9,0,-.2],[-1.74,-2.27,0,-.2]]}};

/* the table stands in the middle of the room, and the straight way from the door to most places in it leads across it: whoever walks in the lab goes round */
function lilRound(B,px,pz,gx,gz){const [lx,lz]=bldLocal(B,px,pz);if(Math.abs(lx)>B.hw||Math.abs(lz)>B.hd)return null;const [ux,uz]=bldLocal(B,gx,gz),cx=LILG.cx,cz=LILG.cz,R=2.5,RR=2.68;
 const sx=ux-lx,sz=uz-lz,L2=sx*sx+sz*sz;if(L2<.01)return null;const t=((cx-lx)*sx+(cz-lz)*sz)/L2;if(t<=0||t>=1)return null;if(Math.hypot(lx+sx*t-cx,lz+sz*t-cz)>=R)return null;
 const a=Math.atan2(lx-cx,lz-cz),b=Math.atan2(ux-cx,uz-cz);let d=b-a;while(d>Math.PI)d-=TAU;while(d<-Math.PI)d+=TAU;const dp=Math.hypot(lx-cx,lz-cz),al=Math.max(.5,dp>RR?Math.acos(RR/dp):0),q=a+(d<0?-1:1)*Math.min(al,Math.max(.12,Math.abs(d)));
 return bldWorld(B,cx+Math.sin(q)*RR,cz+Math.cos(q)*RR);}
{const _bw=bldWay;bldWay=function(px,pz,tx,tz,o){const w=_bw.apply(this,arguments),B=LIL.B;if(B&&B.stage>=5&&(px-B.x)*(px-B.x)+(pz-B.z)*(pz-B.z)<64)try{const r=lilRound(B,px,pz,w?w.x:tx,w?w.z:tz);if(r)return r;}catch(e){}return w;};}
/* ...and for everything else that finds a way or keeps bodies apart, the table is something round that stands there */
{const _so=solidObstacles;solidObstacles=function(){const fresh=RT>=COL.t,L=_so.apply(this,arguments);if(fresh){const B=LIL.B;if(B&&B.stage>=5&&BLD.list.indexOf(B)>=0){const w=bldWorld(B,LILG.cx,LILG.cz);L.push({x:w.x,z:w.z,r:2.3,s:1});}}return L;};}

/* ---------- when the village is ready for it, and whose idea it is ---------- */
function lilReady(c){return !!(c.has.power&&c.has.office&&(c.has.college||(c.has.school&&c.n>=80))&&((c.roles.programmer||0)+(c.roles.scientist||0)+(c.roles.engineer||0))>=2&&c.n>=50);}
BK.sim.want=c=>lilReady(c)?2.2+Math.min(1.4,c.n/120):0;if(!BLD_KINDS.includes('sim'))BLD_KINDS.push('sim');BLD_FOUND.sim=['programmer','scientist','engineer','professor'];
{const _ask=bldAsk;bldAsk=function(kind){if(kind==='sim'&&!lilReady(bldCtx())){bldTell('🔮 Nobody here could build that yet. It wants a power plant, an office, a college, and a couple of people who work at a screen.');return false;}return _ask.apply(this,arguments);};}
{const _sh=bldSheet;bldSheet=function(){const r=_sh.apply(this,arguments);try{const b=document.querySelector('#bldPick .g button[data-k="sim"]');if(b&&!bldMem().inst&&!BLD.list.some(B=>B.k==='sim')&&!lilReady(bldCtx())){b.classList.add('off');const s=b.querySelector('small');if(s)s.textContent='needs power, an office, a college';}}catch(e){}return r;};}
try{CV_DRAMA.push([/little (world|ones?)|simulation lab/i,'news',46]);}catch(e){}

/* ---------- who the little ones look up to ---------- */
function lilGod(){const m=lilMem();let o=m.god?people().find(q=>q.alive&&q.spec.name===m.god):null;if(o)return o;const B=LIL.B||bldOne('sim');
 const P=people().filter(q=>q.alive&&q.person&&q!==KS.obj&&!isKid(q)&&!isBaby(q)&&!q.spec.visitor&&!q.spec.incarnate&&q.spec.name);if(!P.length)return null;
 const rank=q=>(({programmer:5,scientist:4,engineer:3,professor:2,teacher:1})[q.spec.role]||0)+(B&&B.founder===q.spec.name?9:0);P.sort((a,b)=>rank(b)-rank(a)||(a.spec.name<b.spec.name?-1:1));
 const old=m.god;m.god=P[0].spec.name;if(old&&old!==m.god&&m.age>LIL_WOR)lilSay(old+', whom the little ones looked up to, is gone. They have not been told. '+m.god+' reads their letters now.',1);return P[0];}

/* ---------- what happens down there ---------- */
/* how far a thing is told: 0 on the lab's card only, 1 the village talks about it as well, 2 it is in the news too */
function lilSay(t,lvl){const m=lilMem();m.ev.push([m.day,String(t).slice(0,230)]);if(m.ev.length>8)m.ev.splice(0,m.ev.length-8);if(lvl&&!LIL.quiet)try{drama(t,lvl>1,'🔮');}catch(e){}try{saveSoon();}catch(e){}}
/* the ages of the little world, in their order: the day it may come, how many little people it takes, what is said, what it changes */
const LIL_AGE=[
 {d:3,t:g=>'The little ones have fire. '+g+' says they found it by themselves. The setting had been left on.',f:m=>{m.fire=1;}},
 {d:6,t:g=>'The first hut stands in the little world. It fell down twice. Nobody up here helped, on purpose.',f:m=>{m.huts=Math.max(m.huts,1);}},
 {d:9,t:g=>'The little ones have a name for the sky. They call it the Lid.'},
 {d:13,n:11,big:1,t:g=>'The little ones have noticed the faces above the Lid. The one they see most is '+g+'. They have started leaving crumbs out.'},
 {d:17,t:g=>'There is a temple in the little world now, the size of a thimble. It is to '+g+', who is trying not to enjoy it.',f:m=>{m.tmp=1;}},
 {d:21,t:g=>'A little prophet says the world is only arithmetic. The other little ones have asked him to stop.'},
 {d:25,n:16,t:g=>'A little boat reached the edge of the little world today and bumped into it. The sailors are not talking about it.',f:m=>{m.boat=1;}},
 {d:29,t:g=>'The little ones held a census. They counted themselves, and then one more whom nobody can account for.'},
 {d:33,big:1,t:g=>'The little ones have a new question: who made the ones who made us? '+g+' has not answered.'},
 {d:38,n:22,t:g=>'The little ones are building something with a dome on it. '+g+' has stopped smiling at the screen.'},
 {d:44,n:24,big:1,t:g=>'The little ones have switched on a little world of their own, with six littler people in it. Nobody in the lab laughs as loudly as before.',f:m=>{m.deep=Math.max(m.deep,2);m.nd=m.day+34;}}];
const LIL_WOR=3;                                                                            // from the age after this one they have somebody to look up to
/* an ordinary day: a is one little one, b another, g the one above the Lid, v somebody of the village */
const LIL_DAILY=[
 (m,g,a,b)=>a+' was born in the little world. Nobody has told '+a+' about the Lid yet.',
 (m,g,a,b)=>'A crumb fell on the little world. There was a feast, and after it a holiday to remember the feast.',
 (m,g,a,b)=>a+' and '+b+' are not speaking. It is about a pebble.',
 (m,g,a,b)=>'The little ones tried to count the stars. There are eleven. They are the lights on the cabinets.',
 (m,g,a,b)=>a+' climbed the hill to be nearer the Lid, and came down saying it is further than it looks.',
 (m,g,a,b)=>'A little one drew a map of the whole world. It is round and it has an edge, and that is correct.',
 (m,g,a,b)=>'Somebody up here sneezed. In the little world it is being called the Great Wind.',
 (m,g,a,b)=>'The little ones held an election. '+a+' won. Nothing changed, and they were pleased with that.',
 (m,g,a,b)=>b+' says the pond is deeper than the world is thick. '+b+' is right, and it worries the engineers.',
 (m,g,a,b)=>'The little ones have a game with a ball now. The ball is a poppy seed.',
 (m,g,a,b)=>'A little one asked what is under the table. The others changed the subject.',
 (m,g,a,b)=>a+' has written the first little book. It is about '+a+'.',
 (m,g,a,b)=>'It was night in the little world for an hour at noon. Somebody had leaned on the switch.',
 (m,g,a,b)=>'Old '+b+' has died in the little world. They buried '+b+' under the smallest tree.',
 (m,g,a,b,v)=>v?'A little one was named '+v+' today, after a face seen above the Lid.':a+' has a new hat. It is the first hat.',
 (m,g,a,b)=>m.age>LIL_WOR?'The little ones have a word for '+g+' now. It also means "weather".':a+' has taught a beetle to carry things. The beetle is bigger than the hut.',
 (m,g,a,b)=>m.age>LIL_WOR?a+' asked '+g+' for a longer summer. '+g+' was at lunch.':'Two little ones walked all the way round the world before supper.',
 (m,g,a,b)=>m.deep>1?'The littler ones have found fire. The little ones say they found it by themselves.':a+' and '+b+' are to be married, under the tallest tree, which is a sprig of parsley.'];
function lilDay(){const m=lilMem();lilGod();const g=m.god||'the one at the screen';m.day++;m.dT=NOW();
 const cap=Math.min(64,12+m.age*4+m.deep*5);if(m.n<cap&&Math.random()<.55)m.n++;if(m.age>=2&&m.huts<16&&m.huts<Math.ceil(m.n/3.2)&&Math.random()<.45)m.huts++;
 const A=LIL_AGE[m.age];
 if(A){if(m.day>=A.d&&m.n>=(A.n||0)&&m.day-(m.aD||0)>=3){m.age++;m.aD=m.day;if(A.f)A.f(m);lilSay(A.t(g),A.big?2:1);return;}}
 else if(m.nd&&m.day>=m.nd){m.deep=Math.min(99,m.deep+1);m.nd=m.day+30+Math.min(40,m.deep*4);const d=m.deep;
  lilSay(d===3?'The littler ones have made a littlest world. That is three deep. The cabinets in the lab are getting warm.':d===4?'There is a fourth little world inside the third. '+g+' has put a cloth over the table and gone home early.'
   :'Somebody counted again: the little worlds go '+lilNum(d)+' deep now. The power plant hums a slightly different note.',d<=4||d%5===0?2:0);return;}
 // the weather comes in through the open roof
 const sn=(W.snow||0)>.3,wet=(W.rain||0)>.4;if((sn||wet)&&m.day-(m.wD==null?-99:m.wD)>=8&&Math.random()<.6){m.wD=m.day;lilSay(sn?'Snow came in through the open roof. The little ones have invented the hat.':'It is raining through the open roof, so it is raining in the little world. The little ones have decided it is their fault.');return;}
 if(Math.random()<.5){const lr=Array.isArray(m.lr)?m.lr:(m.lr=[]);let i=Math.floor(Math.random()*LIL_DAILY.length);for(let j=0;j<LIL_DAILY.length&&lr.includes(i);j++)i=(i+1)%LIL_DAILY.length;lr.push(i);if(lr.length>9)lr.shift();const ia=lilPickI();let ib=lilPickI();if(ib===ia)ib=(ia+1)%Math.max(2,m.n);
  let v='';try{const P=people().filter(q=>q.alive&&q.person&&q.spec.name&&!q.spec.visitor);if(P.length)v=String(pick(P).spec.name).split(' ')[0];}catch(e){}
  if(i===13){if(m.n>6)m.n--;else i=0;}else if(i===0&&m.n<cap)m.n++;lilSay(LIL_DAILY[i](m,g,lilName(ia),lilName(ib),v));}}

/* ---------- the hand from above the Lid: yours, and now and then one from the village ---------- */
function lilFx(k,i){LIL.fx={k,i:i==null?lilPickI():i,t:RT,fresh:1};}
function lilPoke(){if(!lilOn()||RT<LIL.pkT)return false;const m=lilMem();LIL.pkT=RT+2.5;m.pk=(m.pk||0)+1;const g=m.god||'the keepers',i=lilPickI(),a=lilName(i);let k,t;
 if(m.pk===1){k='awe';t='A hand bigger than the sky came down into the little world today. It was not '+g+'\'s. The little ones are rewriting everything.';}
 else{k=pick(['flick','crumb','shake','lift']);
  t=k==='flick'?'A finger from above the Lid moved '+a+' to the other side of the pond. '+a+' has been asked to describe it eleven times.'
   :k==='crumb'?'Something enormous and delicious fell out of the sky. The little ones ate for three days and named a month after it.'
   :k==='shake'?'The whole little world shook. The little ones think they did something to deserve it, and are arguing about what.'
   :a+' was lifted up through the Lid, looked at, and put back. '+a+' will not say what was up there, only that it had a face.';
  if(m.pk===5)t+=' They have two religions now.';}
 lilSay(t,m.pk===1?2:0);lilFx(k,i);return true;}
/* what is done to the village from above, somebody in the lab tries on the little ones */
function lilMimic(B){const m=lilMem();if(m.n<3)return false;const L=people().filter(o=>o.alive&&o.person&&o.life&&o!==KS.obj&&!isKid(o)&&!isBaby(o)&&!o.held&&!o.air&&bldAt(o.g.position.x,o.g.position.z,0)===B);if(!L.length)return false;
 const o=pick(L),i=lilPickI(),a=lilName(i);lilSay(o.spec.name+' picked '+a+' up between finger and thumb and set them down across the pond, the way the sky does with us. '+a+' is fine and has told everyone.',1);lilFx('flick',i);return true;}

/* ---------- once a second ---------- */
function lilSecond(){const B=bldOne('sim');LIL.B=B;
 if(!B){if(lilOn()&&!BLD.list.some(b=>b.k==='sim')){if(!LIL.goneT)LIL.goneT=RT+8;else if(RT>LIL.goneT){LIL.goneT=0;LIL.init=false;LIL.fx=null;delete mem.lil;try{drama('The simulation lab is gone, and the little world with it. Nobody thought to ask the little ones.',true,'🔮');}catch(e){}try{saveSoon();}catch(e){}}}else LIL.goneT=0;return;}
 LIL.goneT=0;const m=lilMem(),now=NOW();
 if(!m.t0){m.t0=now;m.dT=now;m.day=0;m.n=7;m.huts=0;m.age=0;m.deep=1;m.pk=0;m.ev=[];LIL.init=true;LIL.acc=0;lilGod();lilSay('The machines in the simulation lab are humming. On the table lies an island, and on it seven little people who do not know they have been switched on.',2);}
 if(!LIL.init){LIL.init=true;const d=Math.min(24,Math.floor(Math.max(0,now-(m.dT||now))/9e5));if(d>0){LIL.quiet=1;try{for(let i=0;i<d;i++)lilDay();}finally{LIL.quiet=0;}if(d>=3)lilSay('Nobody stood at the table for a while. The little world went on for '+lilNum(d)+' days by itself, and did not notice.');}m.dT=now;}
 if(!running)return;const dt=Math.min(3,Math.max(0,RT-(LIL.rt||RT)));LIL.rt=RT;LIL.acc+=dt;if(LIL.acc>=LIL.dayS){LIL.acc=0;lilDay();}
 const st=mem.stats||{},k=(st.throws||0)+(st.villagerThrows||0);if(LIL.thr==null)LIL.thr=k;else if(k>LIL.thr){LIL.thr=k;if(RT>LIL.mimT&&m.day>=2&&Math.random()<.5){LIL.mimT=RT+300;LIL.mim=RT+Rn(10,25);}}
 if(LIL.mim&&RT>=LIL.mim){LIL.mim=0;lilMimic(B);}}
{const _bs=bldSecond;bldSecond=function(){const r=_bs.apply(this,arguments);try{if(BLD.ready)lilSecond();}catch(e){softErr('little world',e);}return r;};}

/* Job knows what stands on that table, so that he can talk about it when it comes up */
function lilBrief(){if(!lilOn()||!LIL.B)return '';const m=lilMem();let s='In the simulation lab the villagers keep a little world on a table: an island with '+m.n+' tiny simulated people who do not know they are simulated (day '+m.day+' for them'+(m.deep>1?'; they have since switched on '+(m.deep===2?'a little world':lilNum(m.deep-1)+' little worlds, one inside the other,')+' of their own':'')+').';
 if(m.age>LIL_WOR&&m.god)s+=' The little ones look up to '+m.god+' as their maker.';const e=m.ev[m.ev.length-1];if(e)s+=' Latest from down there: '+e[1];return s+' (He finds it funny and a little unsettling, given who watches over him. He mentions it only when it fits.)';}
{const _sp=soulPrompt;soulPrompt=function(){let s=_sp.apply(this,arguments);try{const b=lilBrief();if(b)s+='\n- '+b;}catch(e){}return s;};}

/* ---------- people of the village at the table ---------- */
const LIL_WATCH=['watching the little world','counting the little ones','waving at the little ones, who cannot see it','watching a little one mend a roof','holding very still over the little world','looking for the smallest one'];
const LIL_WORK=[['mending the weather of the little world','reading the letters of the little ones (there are four thousand)','teaching the little ones to count past eleven','turning the little sun down a notch','writing the little ones a longer summer','looking for the one the census could not account for'],
 ['leaning over the little world','moving a little hill a little to the left','putting a crumb where the little ones will find it'],['listening to the cabinets hum','blowing the dust out of a cabinet','holding a hand against a warm cabinet']];
function lilWorkLab(l){const i=l.wi|0;return pick(LIL_WORK[i<3?0:i===3?1:2]);}
Object.assign(BGO,{little:{k:'sim',sp:'watch',go:'going to look at the little world',lab:'watching the little world',anim:'idle',dur:[18,34]}});
try{Object.assign(PLC_BWHY,{little:'wants to see what the little ones are up to'});}catch(e){}
{const _ud=bldUseDo;bldUseDo=function(o,l,B){const r=_ud.apply(this,arguments);try{if(l&&l.why==='little')l.label=pick(LIL_WATCH);}catch(e){}return r;};}
{const _vc=vChoose;vChoose=function(o){try{const B=LIL.B;if(B&&B.stage>=5&&lilOn()&&!calShut('sim')){const s=o.spec;if(!s.visitor&&!s.incarnate&&!isBaby(o)&&o!==KS.obj){const ph=routine().ph;if(ph!=='night'){
    let p=isKid(o)?.07:s.age_stage==='teen'?.07:/^(programmer|scientist|engineer|professor|teacher|author|priest)$/.test(s.role||'')?.06:.03;if(ph==='evening')p*=.6;
    if(Math.random()<p&&Math.hypot(B.x-o.g.position.x,B.z-o.g.position.z)<110&&B.K.spots.watch.some((q,i)=>bldSpotFree(B,'watch'+i,o))){o._why=null;o.__bp={a:'bgo',b:B.id,why:'little'};return 'bgo';}}}}}catch(e){softErr('little choose',e);}return _vc(o);};}
/* the ones who work at a screen spend part of their day at it */
for(const [r,p] of [['programmer',.4],['scientist',.3],['engineer',.16]]){const N=NR[r];if(!N)continue;const g0=N.go,a0=N.arrive,t0=N.tick,d0=N.done;
 N.go=function(o,l){try{if(LIL.B&&lilOn()&&Math.random()<p){l.ns='';try{vlProp(o,null);}catch(e){}if(twPlace(o,l,'sim','going to the simulation lab')){l.ns='lw';return;}}}catch(e){}return g0.apply(this,arguments);};
 N.arrive=function(o,l){if(l.ns==='lw'){twStand(o,l,['interact','work','idle'],lilWorkLab(l),30,52);l.cT=T+Rn(8,14);return;}return a0.apply(this,arguments);};
 N.tick=function(o,l){if(l.ns==='lw'){if(T>=(l.cT||0)){l.cT=T+Rn(9,15);l.label=lilWorkLab(l);}return;}return t0?t0.apply(this,arguments):undefined;};
 N.done=function(o,l){if(l.ns==='lw'){o.lpose=null;return;}return d0?d0.apply(this,arguments):undefined;};}

/* ---------- the card: how the little world is doing, a closer look, and a finger of your own ---------- */
{const _bi=bldInfo;bldInfo=function(B){const I=_bi.apply(this,arguments);try{if(B&&B.k==='sim'&&B.stage>=5&&I&&I.l&&lilOn()){const m=lilMem(),L=[I.l[0]];
   L.push('Day '+m.day+' in the little world: '+m.n+' little people'+(m.huts?', '+m.huts+(m.huts===1?' hut':' huts'):'')+(m.deep>1?', and '+(m.deep===2?'one world':lilNum(m.deep-1)+' worlds')+' inside it':'')+'.');
   if(m.age>LIL_WOR&&m.god)L.push('They look up to '+m.god+'.');for(const e of m.ev.slice(-3).reverse())L.push('Day '+e[0]+': '+e[1]);for(const x of I.l.slice(1))L.push(x);I.l=L;}}catch(e){}return I;};}
function lilLook(B){try{const w=bldWorld(B,LILG.cx,LILG.cz+.6);CAM17.go=new THREE.Vector3(w.x,(B.y||0)+LILG.top+.15,w.z);CAM17.goT=0;FREECAM.pv.set(0,0,0);controls.r=Math.min(controls.r,5.2);}catch(e){softErr('little look',e);}}
{const _bc=bldCard;bldCard=function(B){_bc.apply(this,arguments);try{if(!B||B.k!=='sim'||B.stage<5||!lilOn())return;const d=document.getElementById('bldCard'),bl=d&&d.querySelector('.bl');if(!bl)return;
   const row=document.createElement('div');row.style.cssText='display:flex;gap:7px;margin:2px 0 4px';const mk=(txt,fn)=>{const b=document.createElement('button');b.textContent=txt;b.style.cssText='flex:1;min-height:42px;border:none;border-radius:12px;padding:10px 6px;background:rgba(110,150,210,.34);color:#fff;font:800 14px Nunito,system-ui';
    b.onclick=ev=>{ev.stopPropagation();try{audioInit();}catch(_){}try{fn();}catch(err){softErr('little card',err);}try{const x=d.querySelector('.x');if(x)x.click();else d.classList.remove('open');}catch(_){}};row.appendChild(b);};
   mk('🔍 Look in',()=>lilLook(B));mk('👆 Poke it',()=>{lilPoke();lilLook(B);});bl.appendChild(row);}catch(e){}};}

/* ---------- what moves on the table ---------- */
function lilGeo(parts){const P=[],N=[],C=[],c=new THREE.Color();for(const [g0,col] of parts){const g=g0.index?g0.toNonIndexed():g0;if(!g.attributes.normal)g.computeVertexNormals();const p=g.attributes.position.array,n=g.attributes.normal.array;c.set(col).convertSRGBToLinear().multiplyScalar(LIL.K);
  for(let i=0;i<p.length;i+=3){P.push(p[i],p[i+1],p[i+2]);N.push(n[i],n[i+1],n[i+2]);C.push(c.r,c.g,c.b);}g.dispose();if(g!==g0)g0.dispose();}
 const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(P,3));o.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));o.setAttribute('color',new THREE.Float32BufferAttribute(C,3));o.computeBoundingSphere();return o;}
const LIL_SHIRT=['#c8553d','#3f6f9a','#5f8f58','#d8a83a','#8a5a9a','#e8dfcf','#b5763a','#4f8a8a','#c9798a'],LIL_SKIN=['#f1c9a5','#d9a47a','#a8734a','#7a4f30','#e8b48a'];
function lilLights(x,t){x.fillStyle='#0c0e12';x.fillRect(0,0,32,16);const C=['#5fd08a','#e8c040','#e0503a','#6ab0f0'];for(let r=0;r<3;r++)for(let i=0;i<7;i++){const h=hashStr('l'+r+'|'+i+'|'+t)%9;if(h<3)continue;x.fillStyle=C[h%4];x.fillRect(2+i*4.2,2+r*4.6,2.2,2.2);}}
TW_FXK.sim=B=>{const own=[],extra=[],G=new THREE.Group(),gb=(w,h,d,x,y,z)=>new THREE.BoxGeometry(w,h,d).translate(x,y,z),soft=q=>{q.userData.soft=true;q.frustumCulled=false;return q;},col=new THREE.Color(),D=new THREE.Object3D(),NP=60;
 G.position.set(LILG.cx,LILG.top,LILG.cz);B.g.add(G);extra.push(G);
 const mv=new THREE.MeshStandardMaterial({roughness:.9,vertexColors:true}),mh=new THREE.MeshStandardMaterial({roughness:.85}),mf=new THREE.MeshBasicMaterial({color:LC('#ff6a14')}),mvi=new THREE.MeshStandardMaterial({roughness:.9,vertexColors:true});own.push(mv,mh,mf,mvi);          // (one material for what is drawn many times over with a colour each, one for single things: the two must not be mixed)
 // the little people: legs and a shirt (the shirt takes each one's colour), and a head
 const gB=lilGeo([[gb(.05,.055,.032,0,.0275,0),'#6a5a4a'],[gb(.062,.07,.04,0,.09,0),'#ffffff']]),gH=new THREE.SphereGeometry(.027,7,5).translate(0,.152,0);own.push(gB,gH);
 const iB=soft(new THREE.InstancedMesh(gB,mvi,NP)),iH=soft(new THREE.InstancedMesh(gH,mh,NP));
 for(let i=0;i<NP;i++){const h=hashStr('lwp'+i)>>>0;iB.setColorAt(i,col.set(LIL_SHIRT[h%LIL_SHIRT.length]).convertSRGBToLinear().multiplyScalar(1.5));iH.setColorAt(i,col.set(LIL_SKIN[(h>>>5)%LIL_SKIN.length]).convertSRGBToLinear().multiplyScalar(LIL.K));}iB.count=iH.count=0;G.add(iB,iH);
 // their huts, their fire, the temple, the boat, and the little world they make for themselves
 const gHut=lilGeo([[gb(.2,.12,.17,0,.06,0),'#d8c8a8'],[new THREE.ConeGeometry(.17,.11,4).rotateY(Math.PI/4).translate(0,.175,0),'#9a5a3a'],[gb(.045,.075,.012,0,.0375,.086),'#4a3a2a']]);own.push(gHut);
 const gWn=new THREE.BoxGeometry(.036,.036,.01).translate(.058,.075,.088),mw=new THREE.MeshBasicMaterial({color:LC('#ffd68a')});own.push(gWn,mw);const iWin=soft(new THREE.InstancedMesh(gWn,mw,LIL_HUT.length));       // a lit window in each hut, after dark
 const iHut=soft(new THREE.InstancedMesh(gHut,mvi,LIL_HUT.length));for(let i=0;i<LIL_HUT.length;i++){const h=LIL_HUT[i],t=1-(i%4)*.06;iHut.setColorAt(i,col.setRGB(1,t,t*t));D.position.set(h[0],lilHill(h[0],h[1]),h[1]);D.rotation.set(0,Math.atan2(LILG.fire[0]-h[0],LILG.fire[1]-h[1]),0);D.scale.setScalar(.9+(i%3)*.08);D.updateMatrix();iHut.setMatrixAt(i,D.matrix);iWin.setMatrixAt(i,D.matrix);}iHut.count=0;iWin.count=0;G.add(iHut,iWin);
 const gF=new THREE.ConeGeometry(.04,.12,5).translate(0,.06,0);own.push(gF);const fire=soft(new THREE.Mesh(gF,mf));fire.position.set(LILG.fire[0],0,LILG.fire[1]);fire.visible=false;G.add(fire);
 const P4=[];for(const sx of [-1,1])for(const sz of [-1,1])P4.push([gb(.025,.15,.025,sx*.075,.105,sz*.075),'#e8e2d2']);
 const gT=lilGeo([[gb(.22,.03,.22,0,.015,0),'#cfc8b8'],[gb(.24,.03,.24,0,.195,0),'#cfc8b8'],[new THREE.ConeGeometry(.16,.07,4).rotateY(Math.PI/4).translate(0,.245,0),'#b9b2a2'],[gb(.035,.1,.03,0,.08,0),'#d8a83a']].concat(P4));own.push(gT);
 const tmp=soft(new THREE.Mesh(gT,mv));tmp.position.set(LILG.tmp[0],lilHill(LILG.tmp[0],LILG.tmp[1]),LILG.tmp[1]);tmp.rotation.y=-.6;tmp.visible=false;G.add(tmp);
 const gBt=lilGeo([[gb(.12,.03,.05,0,.015,0),'#8a5a3a'],[gb(.007,.1,.007,0,.07,0),'#5a4030'],[gb(.06,.065,.004,.032,.085,0),'#efe6d6']]);own.push(gBt);const boat=soft(new THREE.Mesh(gBt,mv));boat.visible=false;G.add(boat);
 const ribs=[];for(let i=0;i<2;i++){const g=new THREE.TorusGeometry(.15,.007,4,8,Math.PI);g.scale(1,.6,1);g.rotateY(i*Math.PI/2).translate(0,.014,0);ribs.push([g,'#b58a3a']);}
 const gD=lilGeo([[new THREE.CylinderGeometry(.15,.16,.02,12).translate(0,.01,0),'#8d8a84'],[new THREE.CylinderGeometry(.125,.125,.012,12).translate(0,.022,0),'#7fae62'],[new THREE.TorusGeometry(.15,.009,4,12).rotateX(Math.PI/2).translate(0,.02,0),'#b58a3a']].concat(ribs));own.push(gD);
 const dome=soft(new THREE.Mesh(gD,mv));dome.position.set(LILG.dome[0],0,LILG.dome[1]);dome.visible=false;G.add(dome);const d2=soft(new THREE.Mesh(gD,mv));d2.scale.setScalar(.3);d2.position.set(.04,.028,.03);d2.visible=false;dome.add(d2);const d3=soft(new THREE.Mesh(gD,mv));d3.scale.setScalar(.3);d3.position.set(.04,.028,.03);d3.visible=false;d2.add(d3);
 const sp=[];for(let i=0;i<6;i++){const a=i*1.05;sp.push([gb(.012,.03,.012,Math.sin(a)*.07,.043,Math.cos(a)*.07),LIL_SHIRT[i]]);}const gS=lilGeo(sp);own.push(gS);const specks=soft(new THREE.Mesh(gS,mv));dome.add(specks);
 const gC=new THREE.SphereGeometry(.055,7,5),mc=new THREE.MeshStandardMaterial({roughness:.9,color:LC('#d9b070').multiplyScalar(LIL.K)});own.push(gC,mc);const crumb=soft(new THREE.Mesh(gC,mc));crumb.visible=false;G.add(crumb);
 // the screens on the three desks, and the lights on the cabinets
 const gSc=new THREE.PlaneGeometry(.6,.36);own.push(gSc);const scr=[];for(const [x,z,s] of LIL_DESK){const q=soft(new THREE.Mesh(gSc,mdScr(0)));q.position.set(x+s*.166,1.21,z);q.rotation.y=-s*Math.PI/2;B.g.add(q);extra.push(q);scr.push(q);}
 const cv=document.createElement('canvas');cv.width=32;cv.height=16;const cx2=cv.getContext('2d'),tx=new THREE.CanvasTexture(cv);tx.encoding=THREE.sRGBEncoding;tx.minFilter=tx.magFilter=THREE.NearestFilter;tx.generateMipmaps=false;lilLights(cx2,0);
 const gL=mdQuads(LIL_CAB.map(x=>[x,1.5,-B.hd+.88,.66,.5])),ml=new THREE.MeshBasicMaterial({map:tx});own.push(gL,ml,tx);const lights=soft(new THREE.Mesh(gL,ml));B.g.add(lights);extra.push(lights);
 const A=[],mk=i=>{const a=Rn(0,TAU),r=Math.sqrt(Math.random())*1.4;return {u:Math.sin(a)*r,v:Math.cos(a)*r,tu:0,tv:0,w:0,wt:1,sp:Rn(.1,.2),hd:Rn(0,TAU),ph:Rn(0,9),mv:0,mt:0,slp:0,bow:0,home:i};};
 let lt=0,st=0,nh=-1,nw=-1,md=0;
 const aim=(a,i,m)=>{const hn=Math.min(LIL_HUT.length,m.huts|0),f=LILG.fire;let u,v,wt=Rn(1,4.5);a.slp=0;a.bow=0;
  if(md===2){if(m.fire&&i%9===0){const q=Rn(0,TAU);u=f[0]+Math.sin(q)*.16;v=f[1]+Math.cos(q)*.16;wt=Rn(6,12);}else if(hn){const h=LIL_HUT[a.home%hn];u=h[0]+(f[0]-h[0])*.16;v=h[1]+(f[1]-h[1])*.16;a.slp=1;wt=Rn(20,40);}else{const q=Rn(0,TAU),d=Rn(.14,.3);u=f[0]+Math.sin(q)*d;v=f[1]+Math.cos(q)*d;a.slp=2;wt=Rn(20,40);}}
  else{const r=Math.random();
   if(md===1&&m.fire&&r<.7){const q=Rn(0,TAU),d=Rn(.16,.36);u=f[0]+Math.sin(q)*d;v=f[1]+Math.cos(q)*d;wt=Rn(4,10);}
   else if(r<.14){const q=Rn(0,TAU),d=LILG.pond[2]+.07;u=LILG.pond[0]+Math.sin(q)*d;v=LILG.pond[1]+Math.cos(q)*d;}
   else if(r<.26){u=LILG.fld[0]+Rn(-.25,.25);v=LILG.fld[1]+Rn(-.13,.13);wt=Rn(3,7);}
   else if(r<.36&&m.tmp){u=LILG.tmp[0]-.24+Rn(-.05,.05);v=LILG.tmp[1]-.12+Rn(-.14,.14);wt=Rn(3,6);a.bow=1;}
   else if(r<.44&&m.deep>1){const q=Rn(0,TAU);u=LILG.dome[0]+Math.sin(q)*.26;v=LILG.dome[1]+Math.cos(q)*.26;wt=Rn(3,7);}
   else if(r<.54&&hn){const h=LIL_HUT[Math.floor(Math.random()*hn)];u=h[0]+(f[0]-h[0])*.18+Rn(-.05,.05);v=h[1]+(f[1]-h[1])*.18+Rn(-.05,.05);}
   else{const q=Rn(0,TAU),d=Math.sqrt(Math.random())*1.55;u=Math.sin(q)*d;v=Math.cos(q)*d;}}
  const d=Math.hypot(u,v);if(d>1.62){u*=1.62/d;v*=1.62/d;}a.tu=u;a.tv=v;a.wt=wt;a.mv=1;a.mt=RT+30;};
 return {extra,own,far:70,tick(F,dt){const m=mem.lil;if(!m||!m.t0)return;dt=Math.min(.1,dt>0?dt:.016);
   const want=Math.max(0,Math.min(NP,m.n|0));while(A.length<want)A.push(mk(A.length));if(A.length>want)A.length=want;iB.count=iH.count=want;
   const hn=Math.min(LIL_HUT.length,m.huts|0);if(hn!==nh){nh=hn;iHut.count=hn;iHut.instanceMatrix.needsUpdate=true;}
   const hr=routine().hr,nmd=hr>=22||hr<6?2:hr>=18?1:0;if(nmd!==md){md=nmd;for(const a of A){a.w=Math.min(a.w,RT+Rn(0,6));}}
   const wn=md?hn:0;if(wn!==nw){nw=wn;iWin.count=wn;iWin.visible=wn>0;}
   fire.visible=!!m.fire;if(m.fire)fire.scale.setScalar((md?1.35:.9)+Math.sin(RT*13)*.14+Math.sin(RT*7.3)*.1);tmp.visible=!!m.tmp;
   boat.visible=!!m.boat;if(m.boat){const a=RT*.045;boat.position.set(Math.sin(a)*2.04,-.058+Math.sin(RT*1.7)*.003,Math.cos(a)*2.04);boat.rotation.y=a+Math.PI/2;}
   dome.visible=m.deep>1;d2.visible=m.deep>2;d3.visible=m.deep>3;if(m.deep>1)specks.rotation.y=RT*.5;
   // the hand from above
   let X=LIL.fx,one=-1,all=0,jx=0,jz=0;if(X){const e=RT-X.t;if(X.i>=want)X.i=want-1;
    if(X.fresh){X.fresh=0;X.t=RT;const a=A[X.i];if(X.k==='flick'&&a){X.fu=a.u;X.fv=a.v;const q=Rn(0,TAU),d=Rn(.5,1.2);let u=Math.sin(q)*d,v=Math.cos(q)*d;if(Math.hypot(u-LILG.pond[0],v-LILG.pond[1])<LILG.pond[2]+.1){u=-u;v=-v;}X.tu=u;X.tv=v;}
     else if(X.k==='crumb'){const q=Rn(0,TAU),d=Rn(.2,.9);X.u=Math.sin(q)*d+.2;X.v=Math.cos(q)*d-.1;for(const b of A){const z=Rn(0,TAU),r=Rn(.09,.2);b.tu=X.u+Math.sin(z)*r;b.tv=X.v+Math.cos(z)*r;b.mv=1;b.mt=RT+30;b.wt=Rn(5,9);b.slp=0;b.bow=0;}}}
    else if(X.k==='flick'){one=X.i;const a=A[one];if(!a||e>1){if(a){a.u=X.tu;a.v=X.tv;a.mv=0;a.w=RT+4;a.slp=0;}LIL.fx=X=null;one=-1;}}
    else if(X.k==='lift'){one=X.i;if(!A[one]||e>3.6){if(A[one])A[one].w=RT+3;LIL.fx=X=null;one=-1;}}
    else if(X.k==='crumb'){if(e>14){LIL.fx=X=null;}}
    else if(X.k==='shake'){if(e>2.2)LIL.fx=X=null;else{const k=.014*(1-e/2.2);jx=Math.sin(RT*61)*k;jz=Math.cos(RT*53)*k;all=1;}}
    else if(X.k==='awe'){if(e>5)LIL.fx=X=null;else all=2;}else LIL.fx=X=null;}
   G.position.set(LILG.cx+jx,LILG.top,LILG.cz+jz);
   crumb.visible=!!(X&&X.k==='crumb');if(crumb.visible){const e=RT-X.t,f=Math.min(1,e/.45);crumb.position.set(X.u,(1-f*f)*1.3+.03,X.v);crumb.scale.setScalar(Math.max(.05,1-Math.max(0,e-1.5)/12.5));}
   for(let i=0;i<want;i++){const a=A[i];let y=0,s=1,sy=1,ry=a.hd;
    if(i===one&&X){const e=RT-X.t;if(X.k==='flick'){const t=Math.min(1,e);a.u=X.fu+(X.tu-X.fu)*t;a.v=X.fv+(X.tv-X.fv)*t;y=Math.sin(Math.PI*t)*.55;ry=a.hd+t*14;}else{y=e<1?e*1.1:e<2.6?1.1:Math.max(0,(3.6-e)*1.1);ry=a.hd+e*1.5;}}
    else if(all===2){y=Math.abs(Math.sin(RT*7+i))*.02;}
    else if(a.mv){const du=a.tu-a.u,dv=a.tv-a.v,d=Math.hypot(du,dv),stp=a.sp*dt*(md===2||(X&&X.k==='crumb')?1.6:1);
     if(d<=stp+.004||RT>a.mt){a.u=a.tu;a.v=a.tv;a.mv=0;a.w=RT+a.wt;}
     else{let nu=a.u+du/d*stp,nv=a.v+dv/d*stp;const pu=nu-LILG.pond[0],pv=nv-LILG.pond[1],pd=Math.hypot(pu,pv),pr=LILG.pond[2]+.035;if(pd<pr){const k=pr/(pd||.001),sg=(pu*dv-pv*du)<0?-1:1;nu=LILG.pond[0]+pu*k-pv/(pd||.001)*stp*.8*sg;nv=LILG.pond[1]+pv*k+pu/(pd||.001)*stp*.8*sg;}
      a.u=nu;a.v=nv;a.hd=Math.atan2(du,dv);a.ph+=dt*15;y=Math.abs(Math.sin(a.ph))*.009;}}
    else if(RT>=a.w)aim(a,i,m);
    else if(a.slp===1)s=sy=.0001;else if(a.slp===2){sy=.45;}else if(a.bow)sy=.8+Math.sin(RT*2+i)*.14;
    if(all===1)y+=Math.abs(Math.sin(RT*19+i*1.7))*.03;
    D.position.set(a.u,lilHill(a.u,a.v)+y,a.v);D.rotation.set(0,ry,0);D.scale.set(s,sy,s);D.updateMatrix();iB.setMatrixAt(i,D.matrix);iH.setMatrixAt(i,D.matrix);}
   iB.instanceMatrix.needsUpdate=true;iH.instanceMatrix.needsUpdate=true;
   if(RT>=lt){lt=RT+.45;lilLights(cx2,Math.floor(RT/.45));tx.needsUpdate=true;}
   if(RT>=st){st=RT+.7;const W3=B.K.spots.work;for(let i=0;i<scr.length;i++){const w=bldWorld(B,W3[i][0],W3[i][1]);let on=false;for(const o of people()){const p=o.g.position;if(Math.abs(p.x-w.x)<.8&&Math.abs(p.z-w.z)<.8&&o.alive&&!o.moving){on=true;break;}}if(on!==scr[i].userData.on){scr[i].userData.on=on;scr[i].material=on?mdCode():mdScr(0);}}}}};};

setTimeout(()=>{try{Object.assign(window.__JOB,{LIL,LILG,LIL_AGE,LIL_DAILY,lilBrief,lilMem,lilOn,lilDay,lilSay,lilPoke,lilMimic,lilFx,lilLook,lilGod,lilName,lilReady,lilSecond});}catch(e){}},0);
