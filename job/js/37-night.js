/* ================= NIGHT LIFE: a bar, a night club and a cabaret =================
   Three places that open when the rest of the village goes to bed, the people who work in them, and the ones who go out.
   Who goes out on which night is worked out from the names and the date, so nothing of it needs saving and it holds across a reload.
   Children and the half-grown never go; somebody always stays home with the little ones.
   Saved: mem.nl (a few counters). On a person: only the coin they spend. ================= */
const NL={t:0,t0:0,rT:0,rI:0,sc:1,any:false,B:{},on:false,dj:false,hasDj:false,hT:0,jT:0,out:new Map(),oK:'',sh:{st:'idle',next:0,t:0,end:0},dT:0,bT:0,ms:-1,mK:'',tiles:null,log:[]};
function nlMem(){const m=mem.nl=mem.nl&&typeof mem.nl==='object'?mem.nl:{};if(!m.n||typeof m.n!=='object')m.n={};return m;}
/* the night belongs to the day it began on: until six in the morning it is still "last night" */
function nlH(){const h=routine().hr;return h<6?h+24:h;}
function nlDay(){return new Date(NOW()-6*36e5);}
function nlKey(){return nlDay().toDateString();}
function nlEve(){const d=nlDay();return d.getMonth()===11&&d.getDate()===31;}
function nlWe(){const d=nlDay().getDay();return d===5||d===6||nlEve();}
/* opens, closes on an ordinary night, closes on Friday and Saturday (25 is one in the morning) */
const NL_OPEN={bar:[17,25,26],club:[20,24.5,26],cabaret:[19.5,24,25]};
function nlClose(k){const q=NL_OPEN[k];return q[nlWe()?2:1];}
function nlOpen(k,early){const q=NL_OPEN[k],h=nlH();return !!q&&h>=q[0]-(early||0)&&h<nlClose(k);}
const NL_STAFF=/^(bartender|dj|dancer|bouncer)$/,NL_CAP={bar:9,club:21,cabaret:14};   // places for guests in each
function nlGrown(o){return mdGrown(o)&&o.spec.age_stage!=='teen';}
const nlHh=(s,k)=>(hashStr(String(s)+nlKey()+k)%1000)/1000;
const nlNm=o=>(o&&o.spec&&o.spec.name)||'Someone';

/* ---------- the bar ---------- */
const NL_BOT=['#7fd0c0','#e8c040','#d85a6a','#8fb0e8','#efe6d6','#5fb87a','#c86ad0','#d8962c'];
function nlStool(k,x,z,col){const I={s:5,c:'in'};k.cyl(.035,.05,.6,x,0,z,BC.iron,{s:5,c:'in',seg:6});k.cyl(.19,.17,.07,x,.6,z,col,{s:5,c:'in',seg:10});k.cyl(.15,.15,.02,x,.22,z,BC.iron,{s:5,c:'in',seg:8});}
function nlTable(k,x,z,top){k.cyl(.04,.06,.7,x,0,z,BC.iron,{s:5,c:'in',seg:6});k.cyl(.44,.44,.05,x,.7,z,top,{s:5,c:'in',seg:12});k.cyl(.2,.24,.03,x,0,z,BC.iron,{s:5,c:'in',seg:8});}
function nlChair(k,x,z,col,bx,bz){const I={s:5,c:'in'};k.box(.36,.06,.36,x,.34,z,col,I);for(const [a,b] of [[-.15,-.15],[.15,-.15],[-.15,.15],[.15,.15]])k.box(.04,.34,.04,x+a,0,z+b,BC.post,I);k.box(bx?.05:.36,.42,bx?.36:.05,x+(bx||0),.4,z+(bz||0),col,I);}
/* tubes and bulbs that keep their colour in the dark, lit while the place is open: [x, y, z, width, height, colour, turn] */
function nlGlow(B,L){const P=[],C=[];for(const [x,y,z,w,h,col,rz] of L){const a=w/2,b=h/2,cs=Math.cos(rz||0),sn=Math.sin(rz||0),c=LC(col);for(const [u,v] of [[-a,-b],[a,-b],[a,b],[-a,-b],[a,b],[-a,b]]){P.push(x+u*cs-v*sn,y+u*sn+v*cs,z);C.push(c.r,c.g,c.b);}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.computeBoundingSphere();
 const mt=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false}),m=new THREE.Mesh(g,mt);B.g.add(m);return {own:[g,mt],extra:[m],far:75,k:-1,tick(F){const see=B.cutA==null||B.cutA>.6;if(m.visible!==see)m.visible=see;if(RT<(F.gT||0))return;F.gT=RT+1;const k=nlOpen(B.k,.25)&&(B.k!=='club'||MD.pw)?.62+.38*(W.night||0):.3;if(Math.abs(k-F.k)>.012){F.k=k;mt.color.setScalar(k);}}};}
const NL_SIGN={
 bar:B=>{const x=-2.5,y=2.44,z=B.hd+.1,p='#ff6fae',c='#7fe0ff',q=1.32;return [[x-.17*q,y+.5*q,z,.52*q,.08,p,-.72],[x+.17*q,y+.5*q,z,.52*q,.08,p,.72],[x,y+.7*q,z,.76*q,.08,p],[x,y+.2*q,z,.08,.3*q,c],[x,y+.08*q,z,.38*q,.08,c],[x+.21*q,y+.8*q,z,.13,.13,'#ff4a4a',.785]];},
 club:B=>{const z=B.hd+.1,L=[[0,.5,B.hd+.02,9.6,.08,'#8a6fd0'],[0,3.2,B.hd+.02,9.6,.08,'#8a6fd0']];for(let i=0;i<4;i++){const x=-.6+i*1.35,c=['#ff6fae','#7fe0ff','#ffd24a','#9dff8a'][i];L.push([x,2.84,z,.56,.07,c],[x-.245,2.6,z,.07,.55,c],[x+.245,2.6,z,.07,.55,c],[x,2.36,z,.56,.07,c]);}return L;},
 cabaret:B=>{const z=B.hd+.13,L=[];for(let i=0;i<12;i++)L.push([-1.05+i*.39,3.2,z,.1,.1,'#ffd88a',.785],[-1.05+i*.39,2.2,z,.1,.1,'#ffd88a',.785]);for(const yy of [2.45,2.7,2.95])L.push([-1.2,yy,z,.1,.1,'#ffd88a',.785],[3.4,yy,z,.1,.1,'#ffd88a',.785]);return L;}};
BK.bar={n:'Bar',i:'🍸',w:7.6,d:5.8,h:2.8,need:36,hill:1,col:'#7a3b4a',doorX:-2.5,doorW:1.4,doorH:2.2,about:'A long counter, a row of bottles nobody can pronounce, and stools that are higher than they look. Opens when the working day is over and closes when the last one has gone home.',
 make(k,B){const wall='#3b2f3f',trim='#c9a35a',I={s:5,c:'in'},hw=B.hw,hd=B.hd,h=2.8;bShell(k,B,wall,{door:'#5a2333',trim});
  k.box(7.9,.18,6.1,0,h-.02,0,'#2a222d',{s:4});for(const s of [-1,1]){k.box(7.8,.28,.16,0,h+.16,s*(hd-.02),wall,{s:4});k.box(.16,.28,5.9,s*(hw-.02),h+.16,0,wall,{s:4});}
  bWin(k,B,'f',1.3,.95,3.4,1.25,{trim});bAwning(k,B,1.3,3.8,['#7a3b4a','#efe6d6'],{y:2.6});bWin(k,B,'l',.3,1.3,1.1,.9,{trim});bWin(k,B,'r',.3,1.3,1.1,.9,{trim});bLantern(k,-3.45,2.0,hd+.1);
  // the sign: a glass with a cherry, in tubes of light
  k.box(1.5,1.24,.06,-2.5,2.4,hd+.04,'#1b161d',{s:5});
  // the counter, the brass rail and the bottles behind it
  k.box(4.9,1.02,.55,.75,0,-1.25,'#4a2c22',I);k.box(5.05,.07,.72,.75,1.02,-1.25,'#2b1a14',I);k.box(4.9,.04,.04,.75,.2,-.93,trim,I);
  bShelf(k,.75,-hd+.3,4.6,2.0,0,NL_BOT);k.box(4.7,.05,.1,.75,2.08,-hd+.36,trim,I);
  for(let i=0;i<5;i++)nlStool(k,-1.25+i*1.0,-.62,'#7a2b3a');
  for(const [x,z] of [[-2.35,1.25],[2.55,1.35]]){nlTable(k,x,z,'#2b1a14');nlChair(k,x-.72,z,'#7a2b3a',-.17,0);nlChair(k,x+.72,z,'#7a2b3a',.17,0);k.cyl(.035,.035,.1,x+.1,.75,z-.08,'#ffd08a',{s:5,c:'in',seg:6,flat:1});}
  k.box(.5,.5,.42,3.35,1.09,-1.25,'#3a3d42',I);for(let i=0;i<4;i++)k.cyl(.035,.03,.13,-1.0+i*.5,1.09,-1.36,NL_BOT[(i*3)%8],{s:5,c:'in',seg:6});},
 spots:{work:[[.1,-1.92,.1,0],[1.5,-1.92,1.5,0]],stool:[[-1.25,-.62,-1.25,-2],[-.25,-.62,-.25,-2],[.75,-.62,.75,-2],[1.75,-.62,1.75,-2],[2.75,-.62,2.75,-2]],table:[[-3.07,1.25,-2.35,1.25],[-1.63,1.25,-2.35,1.25],[1.83,1.35,2.55,1.35],[3.27,1.35,2.55,1.35]]}};

/* ---------- the night club ---------- */
const NL_FLOOR=[.7,.35,4.2];   // the dance floor: centre x, centre z, side
BK.club={n:'Night club',i:'🪩',w:10.4,d:8.4,h:3.5,need:60,hill:1,col:'#3a2f5a',doorX:-3.7,doorW:1.5,doorH:2.3,about:'A floor that lights up, a booth for the one who chooses the music, and somebody at the door who has never once smiled. It only wakes up after dark.',
 make(k,B){const wall='#2b2440',trim='#8a6fd0',I={s:5,c:'in'},hw=B.hw,hd=B.hd,h=3.5;bShell(k,B,wall,{door:'#1b1630',trim});
  k.box(10.7,.2,8.7,0,h-.02,0,'#1f1a30',{s:4});for(const s of [-1,1]){k.box(10.6,.3,.16,0,h+.17,s*(hd-.02),wall,{s:4});k.box(.16,.3,8.5,s*(hw-.02),h+.17,0,wall,{s:4});}
  // the front: no windows, a strip of light, and the name in tubes
  k.box(5.6,.9,.06,1.43,2.15,hd+.04,'#16122a',{s:5});
  // the floor (the lights are laid over it), the booth, the loudspeakers and the mirror ball
  {const [fx,fz,fs]=NL_FLOOR;k.box(fs+.3,.05,fs+.3,fx,0,fz,'#15121f',I);}
  k.box(3.0,.3,1.5,.7,0,-3.35,'#1f1a30',I);k.box(2.3,.78,.5,.7,.3,-2.9,'#16122a',I);k.box(2.4,.05,.6,.7,1.08,-2.9,'#3a3d42',I);for(const x of [.15,1.25])k.cyl(.2,.2,.03,x,1.13,-2.9,'#101014',{s:5,c:'in',seg:12});k.box(.34,.1,.3,.7,1.13,-2.9,'#8a6fd0',I);
  for(const x of [-1.6,3.0]){k.box(.85,1.7,.7,x,0,-3.6,'#141218',I);k.cyl(.26,.26,.04,x,1.05,-3.24,'#3a3d42',{s:5,c:'in',seg:10,rx:Math.PI/2});k.cyl(.14,.14,.04,x,.42,-3.24,'#3a3d42',{s:5,c:'in',seg:8,rx:Math.PI/2});}
  k.cyl(.012,.012,.5,.7,2.98,.35,BC.iron,{s:5,c:'in',seg:4});k.sph(.3,.7,2.7,.35,'#cfd6dc',{s:5,c:'in',seg:8});
  // a bar along one wall, and sofas along the other
  k.box(.5,1.02,3.2,4.35,0,.6,'#1f1a30',I);k.box(.66,.06,3.35,4.35,1.02,.6,'#8a6fd0',I);for(let i=0;i<3;i++)nlStool(k,3.62,-.3+i*.9,'#5a3aa0');bShelf(k,hw-.27,.6,2.6,1.9,-Math.PI/2,NL_BOT);
  for(const z of [-.9,1.6]){k.box(.62,.32,1.7,-4.55,0,z,'#5a3aa0',I);k.box(.16,.72,1.7,-4.9,0,z,'#4a2f88',I);for(const e of [-.9,.9])k.box(.62,.5,.12,-4.55,0,z+e,'#4a2f88',I);}k.box(.5,.36,.9,-3.75,0,.35,'#16122a',I);},
 spots:{work:[[1.4,-1.3,.7,.35],[-.3,1.6,.7,.35]],dj:[[.7,-3.4,.7,1]],bwork:[[4.82,.6,3,.6]],gate:[[-2.45,4.74,-2.45,9]],
  floor:[[-.9,-1.2,.7,-3],[.2,-1.3,.7,-3],[1.3,-1.2,.7,-3],[2.3,-1.3,.7,-3],[-.6,-.25,.7,.35],[.7,-.45,.7,-3],[2.0,-.25,.7,.35],[-1.0,.7,.7,.35],[.1,.55,1.5,.9],[1.4,.6,.2,.9],[2.4,.75,.7,.35],[-.5,1.7,.7,.35],[.8,1.75,.7,-3],[2.0,1.7,.7,.35]],
  stool:[[3.62,-.3,4.6,-.3],[3.62,.6,4.6,.6],[3.62,1.5,4.6,1.5]],sofa:[[-4.5,-1.3,0,-1.3],[-4.5,-.5,0,-.5],[-4.5,1.2,0,1.2],[-4.5,2.0,0,2.0]]}};

/* ---------- the cabaret ---------- */
BK.cabaret={n:'Cabaret',i:'💃',w:10,d:7.8,h:3.4,need:56,hill:1,col:'#8a2233',doorX:-3.5,doorW:1.5,doorH:2.3,about:'A small stage, a red curtain and a row of lamps along the edge. Feathers, high kicks and a great deal of winking; everybody keeps their clothes on and nobody under age gets past the door.',
 make(k,B){const wall='#6a1f2e',trim='#e0b85a',I={s:5,c:'in'},hw=B.hw,hd=B.hd,h=3.4;bShell(k,B,wall,{door:'#3a0f18',trim});
  k.box(10.3,.2,8.1,0,h-.02,0,'#3a0f18',{s:4});for(const s of [-1,1]){k.box(10.2,.3,.16,0,h+.17,s*(hd-.02),wall,{s:4});k.box(.16,.3,7.9,s*(hw-.02),h+.17,0,wall,{s:4});}
  // the front: a board with lamps all round it, and two posters
  k.box(4.6,1.1,.08,1.1,2.15,hd+.06,'#f3e6c8',{s:5});k.box(4.3,.84,.03,1.1,2.28,hd+.11,'#8a2233',{s:5});for(const x of [-.3,.6,1.5,2.4]){k.box(.22,.5,.02,x,2.44,hd+.13,'#f3e6c8',{s:5,flat:1});}
  for(const x of [-1.6,4.1]){k.box(.8,1.2,.04,x,.9,hd+.04,trim,{s:5});k.box(.68,1.08,.02,x,.96,hd+.07,'#f3e6c8',{s:5});k.box(.3,.6,.01,x,1.1,hd+.085,'#8a2233',{s:5,flat:1});}bLantern(k,-4.45,2.1,hd+.1);
  // the stage, the curtain and the lamps along its edge
  k.box(6.6,.5,2.3,0,0,-2.65,'#5a3a26',I);k.box(6.7,.06,2.4,0,.5,-2.65,'#3d2716',I);k.box(6.8,2.6,.08,0,.5,-hd+.14,'#8a1a2a',I);for(let i=0;i<9;i++)k.box(.1,2.6,.06,-3.2+i*.8,.5,-hd+.2,'#6a1220',I);
  for(const s of [-1,1]){k.box(.7,2.6,.5,s*3.45,.5,-2.9,'#8a1a2a',I);k.box(.9,.5,.6,s*3.45,2.9,-2.9,'#6a1220',I);}k.box(7.6,.4,.5,0,3.0,-1.6,'#8a1a2a',I);k.box(7.6,.07,.52,0,2.96,-1.6,trim,I);
  for(let i=0;i<8;i++){k.box(.16,.1,.14,-2.8+i*.8,.56,-1.62,'#2b1a14',I);k.sph(.055,-2.8+i*.8,.63,-1.66,'#ffe2a0',{s:5,c:'in',seg:5,flat:1});}
  // tables for two, all facing the same way
  for(const [x,z] of [[-2.9,.2],[-.95,.4],[.95,.4],[2.9,.2],[-1.95,2.1],[0,2.3],[1.95,2.1]]){nlTable(k,x,z,'#f3e6c8');nlChair(k,x-.5,z+.62,'#8a2233',0,.17);nlChair(k,x+.5,z+.62,'#8a2233',0,.17);k.cyl(.03,.03,.09,x,.75,z,'#ffd08a',{s:5,c:'in',seg:6,flat:1});}
  k.box(.5,1.0,1.8,4.55,0,2.6,'#3a0f18',I);k.box(.64,.06,1.9,4.55,1.0,2.6,trim,I);},
 spots:{work:[[-1.6,-.9,-1.6,-3],[0,-.9,0,-3],[1.6,-.9,1.6,-3]],perf:[[-2.1,-2.5,-2.1,4],[-.7,-2.5,-.7,4],[.7,-2.5,.7,4],[2.1,-2.5,2.1,4]],
  seats:[[-3.4,.82,-2.9,-3],[-2.4,.82,-2.4,-3],[-1.45,1.02,-1.2,-3],[-.45,1.02,-.45,-3],[.45,1.02,.45,-3],[1.45,1.02,1.2,-3],[2.4,.82,2.4,-3],[3.4,.82,2.9,-3],[-2.45,2.72,-2,-3],[-1.45,2.72,-1.2,-3],[-.5,2.92,-.5,-3],[.5,2.92,.5,-3],[1.45,2.72,1.2,-3],[2.45,2.72,2,-3]]}};

/* ---------- when the village wants them, and whose idea they are ---------- */
{const W={bar:c=>c.n>=22?1.5+Math.min(1.4,c.n/70)+(c.has.tavern?.2:0):0,club:c=>c.has.power&&c.n>=36?1.5+Math.min(1.6,c.n/60):0,cabaret:c=>c.n>=44&&(c.has.stage||c.has.hall||c.has.cinema)?1.4+Math.min(1.4,c.n/80):0};
 for(const k in W){BK[k].want=W[k];if(!BLD_KINDS.includes(k))BLD_KINDS.push(k);}
 Object.assign(BLD_FOUND,{bar:['innkeeper','bartender','cook','merchant'],club:['dj','musician','director','programmer'],cabaret:['dancer','actor','director','musician','tailor']});}

/* ---------- reasons to go there ---------- */
Object.assign(BGO,{
 cocktail:{k:'bar',sp:'stool',go:'going to the bar',lab:'having a drink at the bar',anim:'sit',seat:.6,dur:[60,105]},bartable:{k:'bar',sp:'table',go:'going to the bar',lab:'sitting over a drink at the bar',anim:'sit',seat:.34,dur:[70,120]},
 barkeep:{k:'bar',sp:'work',go:'going to open the bar',lab:'behind the bar',anim:'interact',dur:[90,150]},
 dance:{k:'club',sp:'floor',go:'going dancing',lab:'dancing at the night club',anim:'dance',dur:[55,100]},lounge:{k:'club',sp:'sofa',go:'going to the night club',lab:'catching their breath on a sofa at the club',anim:'sit',seat:.3,dur:[35,60]},
 clubbar:{k:'club',sp:'stool',go:'going to the night club',lab:'having a drink at the club',anim:'sit',seat:.6,dur:[40,70]},clubkeep:{k:'club',sp:'bwork',go:'going to open the bar at the club',lab:'behind the bar at the club',anim:'interact',dur:[90,150]},
 djset:{k:'club',sp:'dj',go:'going to the night club with a crate of records',lab:'choosing the music at the night club',anim:'idle',dur:[100,160]},doorman:{k:'club',sp:'gate',go:'going to stand at the door of the club',lab:'minding the door of the night club',anim:'fold',dur:[90,150]},
 revue:{k:'cabaret',sp:'seats',go:'going to the cabaret',lab:'at a table in the cabaret',anim:'sit',seat:.34,dur:[80,130]},onstage:{k:'cabaret',sp:'perf',go:'going to the cabaret to dance',lab:'waiting behind the curtain',anim:'idle',dur:[100,160]}});
Object.assign(PLC_BWHY,{cocktail:'it has been a long week',bartable:'somebody is buying',barkeep:'the bar opens at five',dance:'the music is good tonight',lounge:'their feet hurt',clubbar:'dancing makes thirsty',clubkeep:'the club is open',djset:'somebody has to choose the music',doorman:'somebody has to mind the door',revue:'for the show',onstage:'they dance tonight'});
const NL_DRINK=/^(cocktail|bartable|clubbar)$/,NL_GUEST=/^(cocktail|bartable|dance|lounge|clubbar|revue)$/,NL_JOB={barkeep:1,clubkeep:1,djset:1,doorman:1,onstage:1};
const NL_GLASS=['a glass of something pink','something with an olive in it','a tall glass with a paper umbrella','a small glass of something strong','the same again','a glass of wine','whatever the bartender recommends','something blue'];

/* ---------- a glass in the hand, and the ways to move ---------- */
{const _mp=makeProp;makeProp=function(kind){if(kind==='fan'){const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:LC('#f3a0c0'),roughness:.8,side:THREE.DoubleSide}),m2=new THREE.MeshStandardMaterial({color:LC('#fff1f6'),roughness:.8,side:THREE.DoubleSide});
   for(let i=0;i<5;i++){const f=new THREE.Mesh(new THREE.PlaneGeometry(.075,.3),i%2?m2:m),h=new THREE.Group();f.position.y=.17;h.rotation.z=(i-2)*.36;h.position.set(0,.03,.06);h.add(f);g.add(h);}return g;}
  if(kind!=='glass')return _mp.apply(this,arguments);
  const g=new THREE.Group(),c=new THREE.Mesh(new THREE.CylinderGeometry(.03,.022,.085,8),new THREE.MeshStandardMaterial({color:LC(pick(['#f0b0c8','#e8d49a','#a8d8e8','#f3e9d2'])),roughness:.25}));c.position.set(0,.075,.07);c.castShadow=true;g.add(c);
  const s=new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,.05,5),new THREE.MeshStandardMaterial({color:LC('#e9eef2'),roughness:.3}));s.position.set(0,.02,.07);g.add(s);return g;};}
Object.assign(LP,{
 /* held in front of the chest; now and then it goes up for a sip */
 glass:function(o,B,ax,v,el,w){const c=(el+(o.id%7))%9,s=c<1.6?Math.sin(c/1.6*Math.PI):0;lpArm(B,ax,'r',lpV(v,.4,-.75+s*.2,.2),lpV(v,.75-s*.45,.45+s*.5,-.2-s*.1),w);if(B.Head&&s>0)rotWorld(B.Head,v.right,-.14*s*w);},
 /* one arm up and pumping, the other close; the head goes with the beat */
 groove:function(o,B,ax,v,el,w){const s=Math.sin(T*6.2+(o.id%5)),c=Math.cos(T*3.1+(o.id%5));lpArm(B,ax,'r',lpV(v,.15,.75+s*.12,.5),lpV(v,.1,1,.1+c*.2),w);lpArm(B,ax,'l',lpV(v,.45,-.6,-.4),lpV(v,.7,.5+s*.15,.1),w);if(B.Head)rotWorld(B.Head,v.right,.1*s*w);},
 /* one hand to the ear, the other on the record */
 dj:function(o,B,ax,v,el,w){const s=Math.sin(T*6.2),c=Math.sin(T*3.1)*.06;lpArm(B,ax,'l',lpV(v,.3,-.55,-.6),lpV(v,.1,.95,.45),w);lpArm(B,ax,'r',lpV(v,.4,-.8,.2),lpV(v,.95,-.2+c,-.1+c),w);if(B.Head)rotWorld(B.Head,v.right,.11*s*w);},
 /* both hands by the shoulder, up and down */
 shake:function(o,B,ax,v,el,w){const s=Math.sin(el*17)*.09;lpArm(B,ax,'r',lpV(v,.4,-.3,.5),lpV(v,.25,.9+s,-.35),w);lpArm(B,ax,'l',lpV(v,.55,-.45,-.2),lpV(v,.3,.85+s,.45),w);},
 /* the high kick, left and right, every dancer on the same beat; hands on the hips */
 cancan:function(o,B,ax,v,el,w){const ph=(T*1.25)%2,k=Math.pow(Math.max(0,Math.sin((ph%1)*Math.PI)),1.5),L=ph<1?k:0,R=ph<1?0:k;
  if(B.thigh_l)rotWorld(B.thigh_l,v.right,-1.3*L*w);if(B.thigh_r)rotWorld(B.thigh_r,v.right,-1.3*R*w);if(B.calf_l&&L>0)rotWorld(B.calf_l,v.right,.25*L*w);if(B.calf_r&&R>0)rotWorld(B.calf_r,v.right,.25*R*w);
  if(B.spine_02)rotWorld(B.spine_02,v.right,-.1*k*w);lpArm(B,ax,'r',lpV(v,-.1,-.55,.8),lpV(v,.35,-.5,-.75),w);lpArm(B,ax,'l',lpV(v,-.1,-.55,-.8),lpV(v,.35,-.5,.75),w);},
 /* a little too much: the way home is wider than it was */
 tipsy:function(o,B,ax,v,el,w){const s=Math.sin(el*2.1);for(const n of ['spine_01','spine_02'])if(B[n])rotWorld(B[n],v.fwd,.07*s*w);if(B.Head)rotWorld(B.Head,v.fwd,-.08*s*w);}});

/* ---------- four trades of the night ---------- */
Object.assign(JB,{bartender:['🍸','Bartender','mixes the drinks and hears everybody\'s troubles','wiping down the counter',12,0,2],dj:['🎧','Disc jockey','chooses the music at the night club','sorting records',14,0,1],
 dancer:['💃','Dancer','dances in the show at the cabaret','practising the steps',16,45,4],bouncer:['🚪','Doorkeeper','minds the door of the night club','standing with folded arms',20,0,1]});
for(const r of ['bartender','dj','dancer','bouncer']){const q=JB[r];ROLE_NAME[r]=[q[0],q[1]];NR_INFO[r]=[q[0],q[2]];ROLE_LABEL[r]=q[3];ROLE_ICON[r]=q[0];}
try{Object.assign(CLS_WAGE,{bartender:5.2,dj:5.6,dancer:5.4,bouncer:4.8});Object.assign(CLS_JOB,{bartender:9,dj:10,dancer:9,bouncer:8});}catch(e){}
{const _jw=jbWant;jbWant=function(r,A,cnt){if(!NL_STAFF.test(r))return _jw.apply(this,arguments);if(A<JB[r][4])return 0;const bar=bldOne('bar'),club=bldOne('club'),cab=bldOne('cabaret');
  if(r==='bartender')return (bar?1:0)+(club&&(A>=70||!bar)?1:0);if(r==='dj'||r==='bouncer')return club?1:0;return cab?clamp(Math.ceil(A/45),2,4):0;};}
{const _jf=jbFit;jbFit=function(r,o){let v=_jf.apply(this,arguments);try{if(NL_STAFF.test(r)){const t=vtr(o),el=isElder(o)?1:0,ro=o.spec.role||'';
   if(r==='bartender')v+=(t.social||0)*.8+(t.kind||0)*.5-el*1.5+(/^(innkeeper|cook|merchant)$/.test(ro)?1.2:0);
   else if(r==='dj')v+=(t.social||0)*.7-el*3+(ro==='musician'?1.6:0)+(vlInstr(o)?.5:0);
   else if(r==='dancer')v+=(t.social||0)*.7-el*4+(/^(actor|athlete|musician)$/.test(ro)?1.3:0);
   else v+=(t.work||0)*.5-(t.social||0)*.3-el*3+(/^(guard|athlete|smith|woodcutter)$/.test(ro)?1.4:0);
   const F=rtnFam(o);if(F.some(q=>isKid(q)||isBaby(q)))v-=F.some(nlGrown)?2.5:9;}}catch(e){}return v;};}
/* by day they see to the place, or sleep it off at home */
function nlDayJob(kind,golab,home,labs,anims){return {go(o,l){l.ns='';if(Math.random()<.55&&twPlace(o,l,kind,golab))return;twIdle(o,l,home);},arrive(o,l){twStand(o,l,anims,l.ns==='home'?home:pick(labs),30,52);},tick(){},done(o,l){o.lpose=null;}};}
NR.bartender=nlDayJob('bar','going to see to the bar','stretching after a long night',['polishing the glasses','counting the bottles','wiping down the counter','writing the names of new drinks on a slate'],['interact','work','fold']);
NR.dj=nlDayJob('club','going to the night club','sorting records at home',['sweeping the dance floor','trying the loudspeakers, quietly','picking the records for tonight'],['interact','work']);
NR.bouncer=nlDayJob('club','going to the night club','resting before the night',['checking the locks of the night club','carrying crates into the night club','looking the place over'],['interact','fold']);
NR.dancer=nlDayJob('cabaret','going to the cabaret to practise','mending a costume at home',['practising the steps','stretching before the rehearsal','counting the beat out loud','going over the new number'],['dance','interact','idle']);
Object.assign(JB_MIND,{bartender:['They tell me everything. I wish they would not.','The second glass is the honest one.','Nobody ever asks the bartender how the bartender is.'],dj:['One more song, they say. It is never one.','I play what they want. Then I play what they need.','My ears ring in the morning. It was worth it.'],
 dancer:['My feet know the number. The rest of me is still learning it.','Smile, kick, turn. Smile, kick, turn.','They clap for the kick. The hard part is the landing.'],bouncer:['I have said no forty times tonight.','Nobody remembers the nights when nothing happened. I do.','Not tonight, friend. Home is that way.']});

/* ---------- who goes out tonight ---------- */
/* from when until when; null for the ones who stay in. Couples go together; with children in the house only one goes, and with a baby nobody does */
function nlPlan(o){const s=o.spec,key=NL.oK||nlKey(),c=NL.out.get(o.id);if(c&&c.k===key)return c.p&&!NL_STAFF.test(s.role||'')&&!lwIn(o)?c.p:null;
 if(!nlGrown(o)){NL.out.set(o.id,{k:key,p:null});return null;}if(NL_STAFF.test(s.role||'')||lwIn(o))return null;
 let P=null;try{const F=rtnFam(o),G=F.filter(nlGrown),d=nlDay().getDay(),fk=F.length?rtnKey(o):(s.name||''),el=isElder(o);
  const p=((nlEve()?.65:[.26,.22,.22,.26,.32,.5,.55][d])*(G.length?.9:1.25)*(el?.4:1)+(vtr(o).social||0)*.05)*NL.sc;
  let go=!F.some(isBaby)&&nlHh(fk,'night')<p;
  if(go&&F.some(isKid)){const me=nlHh(s.name||'','who');go=G.length>0&&G.every(q=>nlHh(q.spec.name||'','who')<me)&&nlHh(fk,'kids')<.5;}
  if(go){const hi=Math.max(nlClose('club'),nlClose('bar'))-.2,a=18.8+nlHh(fk,'from')*(el?1.6:hi-1.2-18.8);P={a,b:Math.min(hi,a+(el?.7:1.1)+nlHh(fk,'till')*(el?.6:1.3)),f:nlHh(s.name||'','taste')};}}catch(e){}
 NL.out.set(o.id,{k:key,p:P});return P;}
/* is anything open (or about to be) between now and the end of their evening */
function nlAny(P){for(const k in NL_OPEN)if(NL.B[k]&&P.a<nlClose(k)-.3&&(k!=='club'||MD.pw))return true;return false;}
function nlSpot(B,why,o){const sp=BGO[why].sp,S=B.K.spots[sp];return !!(S&&S.some((q,i)=>bldSpotFree(B,sp+i,o)));}
/* where to next: the floor, a stool or the show */
function nlVenue(o,P){const h=nlH(),p=o.g.position,L=[],rich=clsCoin(o)>=3,late=h>=21.5;
 const add=(k,why,w)=>{if(!(w>0)||!nlOpen(k)||h>nlClose(k)-.25)return;const B=NL.B[k];if(!B||Math.hypot(B.x-p.x,B.z-p.z)>(LBIG?420:150)||(k==='club'&&!MD.pw)||!nlSpot(B,why,o))return;L.push([B,why,w]);};
 if(NL.on)add('club','dance',(late?5:2.4)*(.6+P.f));add('club','lounge',o.__nlD>1?1.4:.3);if(rich)add('club','clubbar',.9);
 if(rich)add('bar','cocktail',(late?1.5:3.2)*(1.5-P.f));add('bar','bartable',rich?1.2:.3);add('cabaret','revue',NL.sh.st==='run'?1.5:h<23.6?2.6:1);
 if(!L.length)return null;let t=0;for(const q of L)t+=q[2];let r=Math.random()*t;for(const q of L){r-=q[2];if(r<=0)return q;}return L[0];}
/* the ones who work there: half an hour before the doors open, until they close */
function nlShift(o){const r=o.spec.role,t=(k,why)=>{const B=NL.B[k];return B&&nlOpen(k,.5)&&(k!=='club'||MD.pw)&&nlSpot(B,why,o)?[B,why]:null;};
 if(r==='bartender')return t('bar','barkeep')||t('club','clubkeep');if(r==='dj')return t('club','djset');if(r==='bouncer')return t('club','doorman');if(r==='dancer')return t('cabaret','onstage');return null;}
/* what a night out, or a night's work, never pushes aside */
const NL_KEEP=/^(eat|eathome|lunch|meal|jail|shelter|flee|hide|heal|strike|build|job|school)$/,NL_KEEPG=/^(worship|wash|phone)$/,NL_KEEPB=/^(dine|bread|heal|pray|mass|home)$/;
{const _np=npcPlan;npcPlan=function(o){const f=o&&o.forcePlan,a=_np.apply(this,arguments);if(f||!NL.any||!o||!o.person||window.__NOAUTO)return a;
  try{const h=nlH();if(h<16.5||NL_KEEP.test(a)||o.__ev||o.__pair||o.__story||nrSick(o)||(a==='bgo'&&o.__bp&&NL_KEEPB.test(o.__bp.why||'')))return a;const s=o.spec,n=npcNeeds(o);if(n.food<18||(a==='nap'&&n.rest<24))return a;
   if(NL_STAFF.test(s.role||'')){const j=nlShift(o);if(!j)return a;rtnClear(o);o.__bp={a:'bgo',b:j[0].id,why:j[1]};return 'bgo';}
   if(NL_KEEPG.test(a)||(a==='work'&&routine().ph!=='night'))return a;const P=nlPlan(o);if(!P||h>P.b)return a;
   if(((W.rain||0)>.55||(W.snow||0)>.6)&&!(o.__nlT&&T-o.__nlT<400))return a;                  // nobody sets out in a downpour; the ones already out stay out
   if(h<P.a){if(a==='sleep'&&P.a-h<4.5&&nlAny(P)){rtnClear(o);return 'fam';}return a;}           // not yet: they stay up at home instead of going to bed
   const v=nlVenue(o,P);if(!v)return a;rtnClear(o);o.__bp={a:'bgo',b:v[0].id,why:v[1]};return 'bgo';}catch(e){softErr('night plan',e);}return a;};}

/* ---------- arriving and leaving ---------- */
function nlPose(o,k){lpSet(o,k);o.__nlP=1;}
const NL_POSE=/^(glass|groove|cheer|cancan|dj|shake|bow|tipsy)$/;
/* the money that crosses the counter is shared by whoever is working there just now */
function nlPay(k,why,c){const W1=nlIn(k,why);for(const q of W1)try{q.spec.coin=+(clsCoin(q)+c/W1.length).toFixed(1);}catch(e){}}
{const _ud=bldUseDo;bldUseDo=function(o,l,B){const r=_ud.apply(this,arguments);try{const w=l.why;if(NL_GUEST.test(w)||NL_JOB[w]){o.__nlT=T;const s=o.spec,m=nlMem(),key=nlKey();if(o.__nlK!==key){o.__nlK=key;o.__nlD=0;o.__nlN=0;o.__nlDT=0;o.__nlB=0;o.__nlPaid='';}
   if(NL_DRINK.test(w)){if(!(o.__nlDT&&T-o.__nlDT<1100)&&clsCoin(o)>=1){s.coin=+Math.max(0,clsCoin(o)-1).toFixed(1);o.__nlD++;o.__nlDT=T;o.__nlG=pick(NL_GLASS);m.n.drinks=(m.n.drinks||0)+1;nlPay(B.k,B.k==='bar'?'barkeep':'clubkeep',.6);}
    if(o.__nlDT&&T-o.__nlDT<1500){vlProp(o,'glass');nlPose(o,'glass');l.label=(w==='clubbar'?'at the bar of the club with ':w==='bartable'?'at a table in the bar with ':'on a stool at the bar with ')+o.__nlG;}
    else l.label=w==='clubbar'?'catching their breath at the bar of the club':'keeping the others company at the bar';}
   else if(w==='dance'){o.__nlN++;if(o.__nlPaid.indexOf('c')<0){o.__nlPaid+='c';if(clsCoin(o)>=1){s.coin=+(clsCoin(o)-1).toFixed(1);nlPay('club','djset',.4);nlPay('club','doorman',.3);}m.n.danced=(m.n.danced||0)+1;}const v=(o.id+o.__nlN)%4;if(v===0)nlPose(o,'groove');else if(v===1&&Math.random()<.5)nlPose(o,'cheer');else o.lpose=null;
    l.label=pick(['dancing at the night club','dancing as if nobody were looking','on the dance floor','dancing with their eyes shut','showing off a new step']);}
   else if(w==='lounge'){if(o.__nlD>0&&Math.random()<.6){vlProp(o,'glass');nlPose(o,'glass');}}
   else if(w==='revue'){if(o.__nlPaid.indexOf('r')<0){o.__nlPaid+='r';if(clsCoin(o)>=2){s.coin=+(clsCoin(o)-2).toFixed(1);nlPay('cabaret','onstage',1.6);}m.n.seen=(m.n.seen||0)+1;}if(NL.sh.st==='run')l.label='watching the show at the cabaret';}
   else if(w==='onstage'){o.__sy=.56;vlProp(o,'fan');if(NL.sh.st==='run'){nlPose(o,'cancan');l.label='dancing the can-can';}}
   else if(w==='djset'){o.__sy=.3;nlPose(o,'dj');}
   else if(w==='barkeep'||w==='clubkeep'){l.cT=T+Rn(4,8);}}}catch(e){softErr('night do',e);}return r;};}
{const _dn=bldUseDone;bldUseDone=function(o,l,B){try{const w=l.why;if(NL_GUEST.test(w)||NL_JOB[w]){const n=npcNeeds(o);if(o.lpose&&/^(glass|groove|cheer|cancan|dj|shake|bow|clap)$/.test(o.lpose))o.lpose=null;if(o.prop&&(NL_GUEST.test(w)||w==='onstage'))propOff(o);
   if(NL_GUEST.test(w)){n.social=Math.min(100,n.social+(w==='dance'?16:11));if(w==='dance')n.rest=Math.max(0,n.rest-3);
    if(o.__nlD>=4)o.__nlTip=T+140;}}}catch(e){softErr('night done',e);}return _dn.apply(this,arguments);};}

/* ---------- the show at the cabaret: one number, then a rest ---------- */
function nlIn(k,why){const B=NL.B[k];return B?people().filter(q=>q.life&&q.life.act==='bgo'&&q.life.b===B.id&&q.life.stage==='do'&&(!why||q.life.why===why)):[];}
function nlShow(){const S=NL.sh,B=NL.B.cabaret;if(!B||!nlOpen('cabaret')){if(S.st==='run')nlShowEnd(B,true);return;}
 const P=nlIn('cabaret','onstage'),A=nlIn('cabaret','revue');
 if(S.st==='idle'){if(T<S.next||!P.length||A.length<2)return;S.st='run';S.t=T;S.end=T+Rn(70,90);S.n=A.length;S.names=P.map(nlNm);NL.log.push([Math.round(T),'show',P.length,A.length]);if(NL.log.length>50)NL.log.shift();}
 if(S.st==='run'){for(const o of P){if(o.lpose!=='cancan'){nlPose(o,'cancan');o.lifeAnim='idle';}o.life.label='dancing the can-can';o.life.until=Math.max(o.life.until,S.end+8);}
  for(const o of A){o.life.label='watching the show at the cabaret';o.life.until=Math.max(o.life.until,S.end+5);}S.n=Math.max(S.n,A.length);
  if(!P.length||T>S.end)nlShowEnd(B,!P.length);}}
function nlShowEnd(B,off){const S=NL.sh;S.st='idle';S.next=T+Rn(240,420);S.bow=T+3.4;if(!B)return;const P=nlIn('cabaret','onstage'),A=nlIn('cabaret','revue');
 for(const o of P){o.lpose=null;o.lifeAnim='idle';nlPose(o,'bow');o.life.label='taking a bow';}
 if(off)return;for(const o of A){nlPose(o,'clap');o.__lpEnd=T+3.5+Math.random();}try{sfxAt('clap',.7,new THREE.Vector3(B.x,(B.y||0)+1,B.z));}catch(e){}
 const m=nlMem();m.n.shows=(m.n.shows||0)+1;const key=nlKey();if(m.sk!==key&&S.n>=4&&S.names&&S.names.length){m.sk=key;try{drama(S.names.slice(0,3).join(', ').replace(/, ([^,]*)$/,' and $1')+' danced the can-can at the cabaret for '+S.n+' people.');}catch(e){}}}

/* the ones who were already in bed when their evening began (or when the game was opened): up they get, a few at a time */
function nlRouse(){const h=nlH();if(h<16.5||(W.rain||0)>.55||(W.snow||0)>.6)return;let n=0,i=0;const P=people(),N=P.length,first=RT-NL.t0<30,max=first?60:2,m=first?N:Math.min(N,500);if(!N)return;   // a big village is gone through a part at a time
 for(;i<m;i++){const o=P[(NL.rI+i)%N],l=o.life;if(!l||l.act!=='sleep'||l.stage!=='do'||(o.__nlW||0)>T||o.held||o.air||o.carried||o.__ev||o.__pair||o.__story)continue;
  let go=false;if(NL_STAFF.test(o.spec.role||''))go=nlGrown(o)&&!!nlShift(o);else{const q=nlPlan(o);go=!!(q&&h>=q.a&&h<q.b-.25&&nlVenue(o,q));}if(!go)continue;
  o.__nlW=T+600;if(nrSick(o)||lwIn(o)||npcNeeds(o).food<18)continue;
  npcLeave(o);if(o.clips&&o.clips.LayToIdle){o.lifeAnim='getup';o.lifeOnce=true;}else o.lifeAnim='idle';l.stage='idle';l.wait=T+Rn(1.5,6);if(++n>=max){i++;break;}}
 NL.rI=(NL.rI+i)%N;}
/* a place with nobody to run it finds somebody: quietly, one at a time, and never more than it needs */
/* when nobody is left over for the night trades, they may take one more from the big old trades than the day trades may, and the travellers who stayed */
function nlSpare(o,cnt,A){const s=o.spec,r=s.role;if(!r||JB[r]||lwIn(o)||o.__ev||(o.dying>0)||!o.life||o.move==='none'||s.incarnate||s.visitor||s.storyTag||o.held||o.air||o.__story)return false;try{if(snsYoung(o))return false;}catch(e){}
 const c=cnt[r]||0;if(r==='wanderer')return true;if(r==='woodcutter'||r==='builder'||JB_FOOD.test(r))return c>Math.ceil(jbFloor(r,A)*.6);return /^(athlete|actor|musician|smith|guard)$/.test(r)&&c>2;}
function nlHire(){let ok=true;try{ok=WORLDOK.ready&&!WORLDOK.loading;}catch(e){}if(!ok)return null;const A=jbWorking().length;if(A<8)return null;const cnt={};for(const o of people())if(o.spec.role)cnt[o.spec.role]=(cnt[o.spec.role]||0)+1;
 let r=null;for(const k of ['bartender','dj','dancer','bouncer'])if((cnt[k]||0)<jbWant(k,A,cnt)){r=k;break;}if(!r)return null;
 let b=null,bs=-1e9;for(const o of people()){if(!nlGrown(o)||!jbCanGive(o,cnt,A))continue;const f=jbFit(r,o);if(f>bs){bs=f;b=o;}}
 if(!b||bs<-2.2){b=null;bs=-1e9;for(const o of people()){if(!nlGrown(o)||!nlSpare(o,cnt,A))continue;const f=jbFit(r,o);if(f>bs){bs=f;b=o;}}}if(!b||bs<-2.2)return null;
 const s=b.spec,was=s.role;s.role=r;s.wk=0;b.__jb=null;try{if(b.life&&(b.life.act==='work'||b.life.act==='job')&&!b.held&&!b.air){npcLeave(b);b.life.stage='idle';b.life.act=null;b.life.wait=T+Rn(1,4);}}catch(e){}
 NL.log.push([Math.round(T),'hire',r,was]);if(NL.log.length>50)NL.log.shift();jbKeep();return [b,r,was];}

/* ---------- once a second ---------- */
function nlTick(){if(RT<NL.t)return;NL.t=RT+1;let any=false;const V={};for(const B of BLD.list)if(B.stage>=5&&NL_OPEN[B.k]&&!V[B.k]){V[B.k]=B;any=true;}NL.B=V;NL.any=any;if(!any){NL.on=false;return;}
 NL.dj=nlIn('club','djset').length>0;if(RT>NL.jT){NL.jT=RT+9;NL.hasDj=people().some(o=>o.spec.role==='dj'&&o.alive&&!lwIn(o)&&!nrSick(o));
  let g=0,cap=0;for(const o of people())if(nlGrown(o))g++;for(const k in V)if(k!=='club'||MD.pw)cap+=NL_CAP[k];const sc=clamp(cap*3.2/Math.max(1,g*.3),.05,1);if(Math.abs(sc-NL.sc)>.15*NL.sc){NL.sc=sc;NL.out.clear();}}NL.on=nlClubOn();
 const key=nlKey();if(NL.oK!==key){NL.oK=key;NL.out.clear();}
 if(!running||S.dead||window.__NOAUTO)return;const m=nlMem(),h=nlH();
 if(!NL.t0)NL.t0=RT;if(RT>NL.rT){NL.rT=RT+(RT-NL.t0<30?3:1);try{nlRouse();}catch(e){softErr('night rouse',e);}}
 if(!NL.hT)NL.hT=T+18;else if(T>NL.hT){NL.hT=T+Rn(14,24);try{nlHire();}catch(e){softErr('night hire',e);}}
 /* the first night of each place is news; after that the chronicle hears of a night now and then */
 for(const k of ['bar','club','cabaret'])if(!m[k]&&bldOne(k)&&nlOpen(k)&&nlIn(k).filter(o=>NL_GUEST.test(o.life.why)).length>=2){m[k]=NOW();try{drama(k==='bar'?'The bar opened its doors. By the second round, everybody had an opinion about what should be on the shelf.':k==='club'?'The night club opened. The floor lit up, the music started, and half the village found out it could dance. The other half found out it could not, and danced anyway.':'The curtain went up at the cabaret for the first time. There were feathers. There was a high kick. Nobody looked at the clock.',true,k==='bar'?'🍸':k==='club'?'🪩':'💃');}catch(e){}saveSoon();}
 try{nlShow();}catch(e){softErr('night show',e);}
 if(NL.sh.bow&&T>NL.sh.bow){NL.sh.bow=0;for(const o of nlIn('cabaret','onstage'))if(o.lpose==='bow'){o.lpose=null;o.life.label='catching their breath behind the curtain';}}
 /* closing time: whoever is still inside finishes up and goes */
 for(const k in NL_OPEN){const B=bldOne(k);if(!B||nlOpen(k,.5))continue;for(const o of nlIn(k))if(NL_GUEST.test(o.life.why)||NL_JOB[o.life.why])o.life.until=Math.min(o.life.until,T+Rn(2,14));}
 /* the ones who work there stay at their post until then, unless they are hungry or unwell */
 for(const k in NL_OPEN){if(!V[k]||!nlOpen(k)||(k==='club'&&!MD.pw))continue;for(const o of nlIn(k)){const l=o.life;if(NL_JOB[l.why]&&l.until-T<5&&!nrSick(o)&&npcNeeds(o).food>=18)l.until=T+Rn(60,120);}}
 if(T>NL.bT){NL.bT=T+Rn(5,9);
  /* behind the bar: pour, shake, listen */
  for(const k of ['bar','club']){const W1=nlIn(k,k==='bar'?'barkeep':'clubkeep'),C=nlIn(k).filter(o=>NL_DRINK.test(o.life.why));for(const o of W1){const q=C.length?pick(C):null;if(q&&Math.random()<.7){evFace(o,q.g.position.x,q.g.position.z);if(Math.random()<.35){o.lifeAnim='idle';nlPose(o,'shake');o.__lpEnd=T+3;o.life.label='shaking something for '+nlNm(q);}else{o.lpose=null;vAnim(o,pick(['talk','interact','nod']),'interact');o.life.label=pick(['pouring one for ','listening to ','serving '])+nlNm(q);}}else{o.lpose=null;vAnim(o,pick(['interact','fold','work']),'interact');o.life.label=pick(['polishing a glass','wiping down the counter','lining up the bottles']);}}}
  /* on the floor: the ones who dance near each other get to know each other */
  const D=nlIn('club','dance');if(D.length>=2&&Math.random()<.5){const a=pick(D),b=D.filter(q=>q!==a).sort((x,y)=>Math.hypot(x.g.position.x-a.g.position.x,x.g.position.z-a.g.position.z)-Math.hypot(y.g.position.x-a.g.position.x,y.g.position.z-a.g.position.z))[0];try{if(b&&(a.__nlB||0)<4){a.__nlB=(a.__nlB||0)+1;bondAdd(a,b,1);}}catch(e){}}
  /* the door: nobody small gets in; the doorkeeper turns to look at whoever comes */
  for(const o of nlIn('club','doorman')){o.lifeAnim='fold';}
  if(NL.sh.st!=='run'&&!NL.sh.bow)for(const o of nlIn('cabaret','onstage')){if(o.lpose)continue;if(Math.random()<.35){o.lifeAnim='dance';o.life.label='going over the steps once more';}else{o.lifeAnim='idle';o.life.label=pick(['waiting behind the curtain','straightening a feather','counting the beat under their breath']);}}}
 /* the way home after a few too many */
 if(T>NL.dT){NL.dT=T+2;for(const o of people()){if(o.__nlP&&o.lpose!=='tipsy'){const l=o.life;if(!o.lpose)o.__nlP=0;else if(o.held||o.air||!(l&&l.act==='bgo'&&l.stage==='do'&&(NL_GUEST.test(l.why)||NL_JOB[l.why]))){if(NL_POSE.test(o.lpose))o.lpose=null;o.__nlP=0;}}
   if(!o.__nlTip)continue;const l=o.life;if(T>o.__nlTip||!l||l.act==='bgo'||o.held||o.air||o.carried){if(o.lpose==='tipsy')o.lpose=null;o.__nlTip=0;continue;}
   if(l.stage==='go'&&o.target&&!o.seated&&(l.act==='sleep'||l.act==='home'||l.act==='fam')){if(o.lpose!=='tipsy'&&!o.lpose)nlPose(o,'tipsy');if(o.lpose==='tipsy')l.label='walking home, not in a straight line';}else if(o.lpose==='tipsy'){o.lpose=null;o.__nlTip=0;}}}}
{const _vt=vlLifeTick;vlLifeTick=function(dt){_vt.apply(this,arguments);try{nlTick();}catch(e){softErr('night',e);}};}

/* ---------- the floor that lights up ---------- */
const NL_COL=[[255,95,170],[110,215,255],[255,205,70],[150,255,130],[190,130,255],[255,140,80]];
function nlTiles(){if(NL.tiles)return NL.tiles;const c=document.createElement('canvas');c.width=6;c.height=6;const x=c.getContext('2d'),t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.minFilter=t.magFilter=THREE.NearestFilter;t.generateMipmaps=false;
 const cur=[],to=[];for(let i=0;i<36;i++){cur.push([26,22,40]);to.push([26,22,40]);}NL.tiles={c,x,t,cur,to,nT:0,on:null,mat:new THREE.MeshBasicMaterial({map:t,toneMapped:false})};nlTilesDraw(0,false);return NL.tiles;}
/* the colours drift from one to the next; nothing flashes */
function nlTilesDraw(dt,on){const Q=NL.tiles,k=Math.min(1,dt*1.7);if(on&&RT>Q.nT){Q.nT=RT+2.03;for(let i=0;i<36;i++)if(Math.random()<.4)Q.to[i]=Math.random()<.22?[38,32,58]:NL_COL[Math.floor(Math.random()*6)];}else if(!on&&Q.on!==false)for(let i=0;i<36;i++)Q.to[i]=(i+Math.floor(i/6))%2?[30,26,46]:[40,34,60];
 Q.on=on;let ch=dt===0;for(let i=0;i<36;i++){const a=Q.cur[i],b=Q.to[i];for(let j=0;j<3;j++){const d=b[j]-a[j];if(Math.abs(d)>.5){a[j]+=d*k;ch=true;}}}if(!ch)return;
 for(let i=0;i<36;i++){const a=Q.cur[i];Q.x.fillStyle='rgb('+Math.round(a[0])+','+Math.round(a[1])+','+Math.round(a[2])+')';Q.x.fillRect(i%6,Math.floor(i/6),1,1);}Q.t.needsUpdate=true;}
/* music and lights: when the one who chooses the records is in the booth; a village without one lets the machine play */
function nlClubOn(){return !!(MD.pw&&NL.B.club&&nlOpen('club')&&(NL.dj||!NL.hasDj||nlH()>NL_OPEN.club[0]+.75));}
/* the sun that rises behind the dancers: rays from the middle of the stage floor, gold at the heart and red at the rim */
function nlBurst(B){const P=[],C=[],z=-B.hd+.24,y0=.58,n=12,c0=LC('#ffe6a8'),c1=LC('#ff9a4a'),c2=LC('#c8324a');for(let i=0;i<n;i++){const a0=Math.PI*i/n,a1=Math.PI*(i+1)/n,c=i%2?c1:c2,r=3.3,ry=2.25;
   P.push(0,y0,z,Math.cos(a0)*r,y0+Math.sin(a0)*ry,z,Math.cos(a1)*r,y0+Math.sin(a1)*ry,z);C.push(c0.r,c0.g,c0.b,c.r,c.g,c.b,c.r,c.g,c.b);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.computeBoundingSphere();
 const mt=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false,side:THREE.DoubleSide}),m=new THREE.Mesh(g,mt);mt.color.setScalar(.2);B.g.add(m);return {g,mt,m,k:.2};}
Object.assign(TW_FXK,{bar:B=>nlGlow(B,NL_SIGN.bar(B)),
 cabaret:B=>{const F=nlGlow(B,NL_SIGN.cabaret(B)),sign=F.tick,Q=nlBurst(B);F.own.push(Q.g,Q.mt);F.extra.push(Q.m);
  F.tick=function(F,dt){sign(F,dt);const to=NL.sh.st==='run'?.82:nlOpen('cabaret',.25)?.3:.16,d=to-Q.k;if(Math.abs(d)>.004){Q.k+=d*Math.min(1,(dt||.016)*1.6);Q.mt.color.setScalar(Q.k);}};return F;},
 club:B=>{const F=nlGlow(B,NL_SIGN.club(B)),sign=F.tick,Q=nlTiles(),g=new THREE.PlaneGeometry(NL_FLOOR[2],NL_FLOOR[2]),m=new THREE.Mesh(g,Q.mat);m.rotation.x=-Math.PI/2;m.position.set(NL_FLOOR[0],.062,NL_FLOOR[1]);B.g.add(m);
  F.own.push(g);F.extra.push(m);F.tick=function(F,dt){sign(F,dt);nlTilesDraw(dt||.016,!!NL.on);};return F;}});

/* ---------- the music, only for whoever stands close enough to hear it ---------- */
const nlF=m=>440*Math.pow(2,(m-69)/12);
/* the galop, in eighths (0 = hold) */
const NL_CAN=[72,72,74,77,76,74,79,79,79,81,76,77,74,74,74,77,76,74,72,84,83,81,79,77,76,74,72,72,74,77,76,74,79,79,79,81,76,77,74,74,74,77,76,74,72,79,74,76,72,0,72,0];
const NL_BASS=[48,48,51,51,53,53,46,46];
function nlMusic(){if(!NL.any||!twSnd()||AU.music===false)return;const c=AU.ctx,now=c.currentTime;let kind='',v=0;
 if(NL.on&&NL.B.club){const q=twVol(NL.B.club,34);if(q>v){v=q;kind='club';}}
 if(NL.sh.st==='run'&&NL.B.cabaret){const q=twVol(NL.B.cabaret,28);if(q>v){v=q;kind='can';}}
 if(!kind||v<.03){NL.ms=-1;return;}try{if(cvVoice())v*=.3;}catch(e){}
 const st=kind==='club'?60/118/4:60/152/2;let i=Math.max(NL.mK===kind?NL.ms:-1,Math.floor(now/st));NL.mK=kind;
 for(;i*st<now+.14;i++){const t=i*st;if(t<now+.01)continue;
  if(kind==='club'){const s=i%16,bar=Math.floor(i/16);if(s%4===0){tone(110,'sine',t,.002,.1*v,.09);tone(165,'triangle',t,.002,.04*v,.05);}if(s%4===2)tone(6400,'square',t,.001,.005*v,.03);
   if([0,3,6,10,12,14].includes(s))tone(nlF(NL_BASS[bar%8]+(s===10?7:s===14?12:0)),'sawtooth',t,.004,.028*v,.15);if((s===4||s===12)&&bar%2){const r=NL_BASS[bar%8]+12;for(const d of [0,3,7])tone(nlF(r+d),'triangle',t,.006,.016*v,.22);}}
  else{const n=NL_CAN[i%NL_CAN.length],e=i%4;if(n)tone(nlF(n),'square',t,.004,.016*v,.16);if(e===0)tone(nlF(i%16<8?48:43),'triangle',t,.004,.05*v,.2);else if(e===2)for(const d of (i%16<8?[60,64,67]:[59,62,67]))tone(nlF(d),'triangle',t,.004,.015*v,.12);}}
 NL.ms=i;}
{const f=updObjects;updObjects=function(dt){const r=f.apply(this,arguments);try{nlMusic();}catch(e){}return r;};}

/* ---------- what tapping the building says ---------- */
{const _bi=bldInfo;bldInfo=function(B){const I=_bi.apply(this,arguments);try{if(B&&B.stage>=5&&NL_OPEN[B.k]&&I&&Array.isArray(I.l)){const q=NL_OPEN[B.k],hh=x=>{const a=((x%24)+24)%24,h=Math.floor(a),m=Math.round((a-h)*60);return (h%12||12)+(m?':'+('0'+m).slice(-2):'')+(h<12?' in the morning':h<18?' in the afternoon':' in the evening');};
   const n=nlIn(B.k).filter(o=>NL_GUEST.test(o.life.why)).length;I.l.push(nlOpen(B.k)?'Open now, until '+hh(nlClose(B.k))+'. '+(n?n+' inside.':'Nobody in yet.'):'Opens at '+hh(q[0])+'.');
   if(B.k==='club'&&!MD.pw)I.l.push('No power plant, no music: the club stays dark.');const m=nlMem().n;if(B.k==='cabaret'&&m.shows)I.l.push(m.shows+' show'+(m.shows>1?'s':'')+' so far.');if(B.k==='bar'&&m.drinks)I.l.push(m.drinks+' drink'+(m.drinks>1?'s':'')+' poured in the village so far.');}}catch(e){}return I;};}
