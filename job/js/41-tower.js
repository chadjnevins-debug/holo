/* ================= the village grows upward =================
   Once a thousand people live here the village may build towers: a lobby on the ground, ten floors of flats above it, and a lift.
   A tower goes up as slowly as everything else does, one floor of steel at a time with the walls climbing after it.

   The land of this game has one height for every spot, and that stays so: everybody in a tower still stands on the tower's own
   ground. What changes is only where they are DRAWN. The middle of the front, behind the door and before the lift, is the hall on
   the ground. All the rest belongs to the flats: whoever is there is drawn on a floor. The hall's walls have no door. The lift is
   the one way through them, in at the front and out at the back, and the one place where anybody changes floors, so nobody is ever
   seen walking through a wall or a ceiling, and every rule about walking, meeting and sleeping goes on as it always has.
   Upstairs the place over the hall is a bay full of plants, and on either side of it, by the front windows, is a living room.

   A flat is half a row of four beds; rows are shared out over the floors so that two rows of one floor never lie close. */
const HR={pop:1000,NF:10,FH:3,L0:3.9,ZL:2.6,LW:2.2,SW:.95,sd:1.5,list:[],up:new Set(),none:[],bedF:null,segs:null,t5:0,mvT:0,look:null,eye:null,pin:null,spot:null,sink:0,ys:[],tall:2.6,lfN:[]};
const HR_FZ=HR.ZL+.6,HR_LZ=HR.ZL-HR.sd-.6;                       // where the lift is boarded in the lobby, and where it lets out upstairs
function hrSegs(){if(HR.segs)return HR.segs;const S=[],add=(cx,z)=>{const i=S.length;S.push({i,f:1+(i*3)%HR.NF,cx,z,c:[-1.17,-.39,.39,1.17].map(d=>[cx+d,z])});};
 for(let r=0;r<7;r++)for(const cx of [-3.9,0,3.9])add(cx,-4.1+r*.62);for(const z of [1.15,1.78])for(const cx of [-3.9,3.9])add(cx,z);return HR.segs=S;}
function hrSegAt(lx,lz){let b=null,bd=1e9;for(const s of hrSegs()){const d=Math.abs(lz-s.z)*2+Math.max(0,Math.abs(lx-s.cx)-1.5);if(d<bd){bd=d;b=s;}}return b;}
function hrFy(f){return HR.L0+(f-1)*HR.FH+.03;}
// a body of its own making lives and walks on a floor like anybody; only one too tall to stand under a ceiling keeps to the ground floor
function hrLow(o){return !!o.pp&&!(o.size&&o.size.y<=HR.tall);}
function hrAt(x,z){const B=bldAt(x,z,0);return B&&B.k==='tower'&&B.stage>=5?B:null;}
function hrFl(lx,lz){return lz<HR.ZL||lx>HR.LW||lx<-HR.LW;}      // not in the hall: the flats' part of the ground
function hrUp(B,x,z){const dx=x-B.x,dz=z-B.z,lx=dx*B.cos-dz*B.sin,lz=dx*B.sin+dz*B.cos;return Math.abs(lx)<B.hw&&lz>-B.hd&&lz<B.hd&&hrFl(lx,lz);}
function hrPop(){let n=0;for(const o of people())if(!o.spec.visitor&&!o.spec.incarnate)n++;return n;}
function hrOpen(){return !!bldMem().hrOn||hrPop()>=HR.pop;}

/* ---------- what it looks like ---------- */
/* the front of a floor. In the middle, over the hall, a bay of plants that nobody walks in. On either side of it a living room: a long table with two benches, a sofa under the window,
   a rug before it, and in the corner a kitchen or a shelf of books. All of it low, so that whoever is there can be seen from every side */
const HR_T={x:4.15,z:3.35,w:1.9,d:.78};
function hrRooms(k,f,y,I,IF){const c=['#a8503f','#3f6a8a','#5a7f4a','#c08a3a','#7a5a8a','#3f8080'],wood=['#8a6a44','#7a5636','#a08055'][f%3],ST='#6f7378';
 k.box(4.3,.24,2.95,0,y,4.24,'#a08055',I);k.box(4.1,.05,2.75,0,y+.23,4.24,'#5d8a45',IF);k.box(.9,.02,2.75,-.1+((f*3)%4)*.25,y+.275,4.24,'#d8c9a4',IF);
 for(let i=0;i<8;i++){const x=-1.75+i*.5,z=3.5+((i*7+f*3)%5)*.42,h=.16+((i*5+f)%4)*.07,g=['#4f8a4a','#5f9a50','#3f7a48','#74a552'][(i+f)%4];if(i%3===1)k.cone(.26,h*2,x,y+.26,z,g,{...I,seg:6});else k.sph(.2+h*.3,x,y+.27+h*.5,z,g,{...I,seg:6});}
 {const x=f%2?.5:-.5;k.cyl(.17,.13,.3,x,y+.27,3.05,'#b5763a',{...I,seg:7});k.cyl(.035,.05,1,x,y+.55,3.05,'#6b4a2e',{...I,seg:5});k.sph(.4,x,y+1.75,3.05,'#4a8447',{...I,seg:7});}      // (the one tall plant stands before the lift, where it hides nobody)
 for(let i=0;i<5;i++)k.box(.1,.1,.1,-1.5+i*.72,y+.3,5.35-(i%2)*.3,c[(i+f)%6],{...I,ry:i});
 for(const s of [-1,1]){const T=HR_T,a=c[(f+(s>0?0:3))%6],b=c[(f*2+(s>0?1:4))%6],tx=s*T.x;
  k.box(T.w,.06,T.d,tx,y+.68,T.z,wood,I);for(const e of [-1,1]){k.box(.09,.68,T.d-.2,tx+e*(T.w/2-.18),y,T.z,wood,I);k.box(T.w-.1,.07,.3,tx,y+.35,T.z+e*.62,wood,I);for(const g of [-1,1])k.box(.08,.35,.24,tx+g*(T.w/2-.25),y,T.z+e*.62,wood,I);}
  k.box(.62,.012,.42,tx,y+.74,T.z,'#f2efe8',IF);k.cyl(.17,.1,.1,tx,y+.75,T.z,b,{...I,seg:8});for(const g of [-1,1])k.cyl(.045,.04,.09,tx+g*.62,y+.74,T.z+g*.18,'#f2efe8',{...I,seg:6});
  k.box(2.1,.36,.72,s*4.4,y,5.32,a,I);k.box(2.1,.32,.14,s*4.4,y+.36,5.6,a,I);for(const e of [-1,1])k.box(.14,.52,.72,s*4.4+e*1.02,y,5.32,a,I);k.box(.4,.3,.12,s*4.4-s*.72,y+.38,5.46,b,I);
  k.box(2.1,.02,.74,s*4.05,y+.002,4.5,b,IF);k.box(1.8,.022,.5,s*4.05,y+.003,4.5,'#efe6d6',IF);
  k.cyl(.17,.13,.3,s*5.45,y,2.25,'#b5763a',{...I,seg:7});k.sph(.27,s*5.45,y+.54,2.25,'#4f8a4a',{...I,seg:6});
  if((f+(s>0?0:1))%2){k.box(.46,.86,1.35,s*2.47,y,4.98,'#e6e0d2',I);k.box(.5,.05,1.4,s*2.47,y+.86,4.98,ST,I);k.cyl(.13,.12,.16,s*2.47,y+.91,4.66,'#5a5f66',{...I,seg:8});k.box(.3,.02,.42,s*2.47,y+.905,5.3,'#3a3d42',IF);k.cyl(.1,.09,.12,s*2.47,y+.91,5.34,b,{...I,seg:8});}
  else{k.box(.3,1.15,1.35,s*2.4,y,4.98,'#6b4a2e',I);for(let r=0;r<3;r++)for(let i=0;i<6;i++)k.box(.05,.2+((i*3+r+f)%3)*.035,.15+((i+r)%3)*.02,s*2.56,y+.1+r*.36,4.44+i*.215,c[(i*2+r*3+f)%6],I);}}}
function hrMake(k,B){const NF=HR.NF,FH=HR.FH,L0=HR.L0,ZL=HR.ZL,hw=B.hw,hd=B.hd,W=B.K.w,D=B.K.d,fin=B.stage>=5,top=L0+NF*FH,T=.22;B.boards=1;
 // a step is a third of a stage. A finished tower is made in few pieces: its shell, its windows, and one piece for every storey
 const q=n=>fin?5:Math.floor(n/3)+(n%3)/3,SF=j=>q(3+j),SC=j=>q(Math.min(15,6+2*Math.floor(j/2)+(j>=NF?1:0)));
 const UL=j=>+(9.01+j*.01).toFixed(2),IN=(j,flat)=>fin?{s:5,c:'in',u:UL(j),flat}:{s:SF(j),c:'in',flat};
 const pal=bPick(B,[['#cdbb9c','#efe6d6','#8a7a62'],['#b5694e','#e6d9c4','#7a4434'],['#9aabb4','#e8eef0','#5f7480'],['#d6d0c2','#b9a27a','#8d8676'],['#a88f78','#efe2c8','#6f5a48']],'rise'),wall=pal[0],trim=pal[1],dark=pal[2],CON='#9c978c';
 const win=(side,a,y,w,h,s,g,R)=>{const rx=R||hw,rz=R||hd;let x,z,ry;if(side==='f'){x=a;z=rz+.012;ry=0;}else if(side==='b'){x=a;z=-rz-.012;ry=0;}else if(side==='l'){x=-rx-.012;z=a;ry=Math.PI/2;}else{x=rx+.012;z=a;ry=Math.PI/2;}
  k.box(w+.16,h+.16,.09,x,y-.08,z,trim,{s,ry,c:'glass',win:[w/2,h/2],u:fin&&g?+(9+g/10).toFixed(1):9});};
 // ---- the frame: columns, the lift shaft and a slab, a storey at a time. A floor belongs to the storey that stands on it
 const cols=[[-1,-1],[1,-1],[1,1],[-1,1],[-1,0],[1,0],[0,-1],[-.39,1],[.39,1]].map(c=>[c[0]*(hw-.42),c[1]*(hd-.42)]),colC=fin?'#a9a498':'#a5553f';
 for(let j=0;j<=NF;j++){const y=j?L0+(j-1)*FH:0,h=j?FH:L0,I=IN(j,1);
  for(const c of cols)k.box(.34,h-.24,.34,c[0],y,c[1],colC,fin?{s:5}:I);                                   // (finished, they go with the walls: whoever looks in from near by is not to have a post before the nose)
  if(j===NF)k.box(W-.5,.24,D-.5,0,y+h-.24,0,'#8f8a80',{s:SF(j)});else k.box(W-.5,.24,D-.5,0,y+h-.24,0,CON,fin?IN(j+1,1):I);
  if(j||!fin)k.box(HR.SW*2,h-.24,HR.sd,0,y,ZL-HR.sd/2,fin?'#d9cfb8':'#8a857b',I);
  if(j&&fin){const J=IN(j,1),c=['#a8503f','#3f6a8a','#5a7f4a','#c08a3a','#7a5a8a','#3f8080'][j%6],z=ZL-HR.sd/2;for(const sx of [-1,1]){k.box(.03,.5,.7,sx*(HR.SW+.012),y+1.35,z,'#6b4a2e',J);k.box(.03,.4,.6,sx*(HR.SW+.02),y+1.4,z,c,J);}k.box(1.3,.62,.03,0,y+1.3,ZL+.012,'#6b4a2e',J);k.box(1.2,.52,.03,0,y+1.35,ZL+.02,c,J);k.box(HR.SW*2+.06,.16,HR.sd+.06,0,y,z,dark,J);}}      // (upstairs it is the wall of the room: light, with a picture on each side)
 // ---- the lobby's walls
 {const s=SC(0),S={s},h=L0,dw=B.K.doorW/2,dh=B.K.doorH;
  k.box(W,h,T,0,0,-(hd-T/2),wall,S);for(const sx of [-1,1])k.box(T,h,D-T*2,sx*(hw-T/2),0,0,wall,S);
  for(const sx of [-1,1])k.box(hw-dw,h,T,sx*(hw+dw)/2,0,hd-T/2,wall,S);k.box(dw*2,h-dh,T,0,dh,hd-T/2,wall,S);
  k.box(W+.14,.6,.08,0,0,-(hd+.03),dark,S);for(const sx of [-1,1]){k.box(.08,.6,D+.14,sx*(hw+.03),0,0,dark,S);k.box(hw-dw-.2,.6,.08,sx*(hw+dw+.2)/2,0,hd+.03,dark,S);}
  k.box(W+.48,.3,.28,0,h-.3,hd+.1,trim,S);k.box(W+.48,.3,.28,0,h-.3,-(hd+.1),trim,S);for(const sx of [-1,1])k.box(.28,.3,D+.48,sx*(hw+.1),h-.3,0,trim,S);
  for(const sx of [-1,1])k.box(.16,dh,.3,sx*(dw+.08),0,hd-.05,dark,S);k.box(dw*2+.5,.18,.34,0,dh,hd-.05,dark,S);k.box(dw*2+1.4,.12,1.3,0,dh+.24,hd+.62,dark,{s:q(15)});
  k.box(dw*2+.8,.07,.6,0,-.06,hd+.34,BC.stone,{s:1});
  for(const sx of [-1,1]){win('f',sx*3.55,.75,3,2.25,s,0);win(sx<0?'l':'r',4.3,.75,2.4,2.25,s,0);}}
 // ---- the floors above: a wall, a band and four windows a side
 const bays=[-4.05,-1.35,1.35,4.05];
 for(let j=1;j<=NF;j++){const y=L0+(j-1)*FH,s=SC(j),S={s};
  k.box(W,FH,T,0,y,-(hd-T/2),wall,S);k.box(W,FH,T,0,y,hd-T/2,wall,S);for(const sx of [-1,1])k.box(T,FH,D-T*2,sx*(hw-T/2),y,0,wall,S);
  k.box(W+.4,.26,.24,0,y+FH-.26,hd+.08,trim,S);k.box(W+.4,.26,.24,0,y+FH-.26,-(hd+.08),trim,S);for(const sx of [-1,1])k.box(.24,.26,D+.4,sx*(hw+.08),y+FH-.26,0,trim,S);   // (deep enough for a clean shadow under it: one of a few centimetres came out as a saw blade)
  for(const sx of [-1,1])for(const sz of [-1,1])k.box(.64,FH,.64,sx*(hw-.24),y,sz*(hd-.24),dark,S);
  for(const a of [-2.7,0,2.7]){for(const sz of [-1,1])k.box(.24,FH-.26,.16,a,y,sz*(hd+.05),dark,S);for(const sx of [-1,1])k.box(.16,FH-.26,.24,sx*(hw+.05),y,a,dark,S);}
  for(const sd of ['f','b','l','r'])bays.forEach(a=>win(sd,a,y+.95,1.5,1.5,s,1));}   // (in this order: hrWinNo)
 // ---- the top: a parapet, two set-backs, a roof and a mast with a lamp
 {const s=q(15),S={s},y=top;
  k.box(W+.1,.9,.26,0,y,hd-.1,trim,S);k.box(W+.1,.9,.26,0,y,-(hd-.1),trim,S);for(const sx of [-1,1])k.box(.26,.9,D-.3,sx*(hw-.1),y,0,trim,S);
  k.box(8,2.8,8,0,y,0,wall,S);k.box(8.3,.3,8.3,0,y+2.8,0,trim,S);for(const sd of ['f','b','l','r'])for(const a of [-2.4,0,2.4])win(sd,a,y+.8,1.2,1.4,s,0,4);
  k.box(4.6,2.2,4.6,0,y+3.1,0,wall,S);k.box(4.9,.26,4.9,0,y+5.3,0,trim,S);k.pyr(3.6,2.4,3.6,0,y+5.56,0,dark,S);
  k.cyl(.06,.11,4.4,0,y+7.7,0,'#6f7378',{s,seg:6});k.box(.34,.34,.34,0,y+12.1,0,'#ffd08a',{s,c:'glass'});}
 bSign(k,B,B.K.col,{w:2});for(const sx of [-1,1])bLantern(k,sx*1.75,2.55,hd+.1);
 // ---- while it is going up: a crane that grows with it
 if(!fin){const Y='#e0b030',cx=hw-1.3,cz=-hd+1.3;for(const [a,b,H] of [[3,7,16],[7,11,28],[11,15,40]]){const o={s:q(a),u:q(b),flat:1};
   k.box(.6,H,.6,cx,0,cz,Y,o);k.box(10.5,.45,.5,cx-3.2,H,cz,Y,o);k.box(1.2,.9,1,cx+1.5,H-.3,cz,'#6f7378',o);k.box(.8,.8,.8,cx-.6,H-.85,cz+.55,'#e8e2d0',o);k.box(.05,5,.05,cx-6.5,H-5,cz,'#3a3d42',o);k.box(.4,.4,.4,cx-6.5,H-5.4,cz,'#3a3d42',o);}return;}
 // ---- lived in. On the ground, behind the lift wall, are the plant rooms: closed
 const G=IN(0),GF=IN(0,1);
 const LW=HR.LW,fd=hd-.25-ZL,fz=(hd-.25+ZL)/2;k.box(W-.5,L0-.26,ZL+hd-.3,0,0,(ZL-hd+.3)/2,'#7f7a70',G);k.box(LW*2,L0-.24,.16,0,0,ZL+.08,'#d9d0bd',G);
 for(const sx of [-1,1]){k.box(hw-.25-LW-.12,L0-.26,fd,sx*(hw-.25+LW+.12)/2,0,fz,'#7f7a70',G);k.box(.12,L0-.24,fd,sx*(LW+.06),0,fz,'#d9d0bd',G);}
 for(const sx of [-1,1])k.box(.52,2.15,.05,sx*.28,0,ZL+.19,'#c9a24a',GF);k.box(1.4,.14,.08,0,2.15,ZL+.2,dark,GF);k.box(.06,.75,1.7,-LW+.03,1.05,4.3,'#8d939b',GF);k.box(.02,.7,1.6,-LW+.07,1.075,4.3,'#6f757d',GF);
 k.box(.42,.42,1.7,LW-.22,0,4.35,'#6b4a2e',G);k.box(.46,.05,1.8,LW-.22,.42,4.35,'#8a6a44',G);
 for(const p of [[1.88,3.02],[-1.88,3.02]]){k.cyl(.2,.15,.36,p[0],0,p[1],'#b5763a',{...G,seg:8});k.sph(.34,p[0],.72,p[1],'#4f8a4a',{...G,seg:7});}
 k.box(2.2,.02,2.4,0,.005,4.4,dark,GF);
 for(let f=1;f<=NF;f++){const y=L0+(f-1)*FH,I=IN(f),IF=IN(f,1);k.box(W-.5,.03,D-.5,0,y,0,'#b7a183',IF);
  for(const sx of [-1,1])k.box(.5,2.1,.05,sx*.27,y+.03,ZL-HR.sd-.03,'#c9a24a',IF);hrRooms(k,f,y+.03,I,IF);}
 for(const s of hrSegs()){const y=hrFy(s.f),I=IN(s.f),IF=IN(s.f,1),cl=['#8a2f3a','#3f5f8a','#4f7a4a','#b58a3a','#6a4a7a','#3f7a7a'][s.i%6];
  for(const dx of [-.78,.78]){const x=s.cx+dx,z=s.z-.75;k.box(1.4,.26,1.75,x,y,z,'#6b4a2e',I);k.box(1.32,.12,1.65,x,y+.26,z,'#f2efe8',I);k.box(1.34,.05,1,x,y+.38,z+.3,cl,IF);k.box(1.1,.08,.3,x,y+.38,z-.62,'#e6e0d2',IF);k.box(1.4,.6,.08,x,y+.2,z-.88,'#6b4a2e',I);}
  if(s.z<0&&!(s.cx===0&&s.z>-.8))k.box(2.2,.02,.7,s.cx,y+.004,s.z+.7,cl,IF);}}
BK.tower={n:'Tower',i:'🏙️',w:12,d:12,h:3.9,need:200,multi:1,slope:.9,col:'#6f7f8f',floor:'#b9b2a4',doorW:3.2,doorH:2.6,
 about:'Ten floors of flats over a lobby, and a lift to reach them. A hundred people can live here on the ground of two houses.',
 stg:['','the foundation is in.','the steel is going up.','the walls are climbing after the steel.','the top floors are being closed in.'],make:hrMake,spots:{},
 want:c=>{if(c.act.tower||!hrOpen())return 0;const fam=new Set();for(const o of c.tents){const p=o.spec.partner;fam.add(p&&p<(o.spec.name||'')?p:(o.spec.name||o.id));}if(fam.size<8)return 0;
  for(const B of HR.list)if(hrRoom(B)>=6)return 0;return c.has.tower?4.2:6;}};
if(!BLD_KINDS.includes('tower'))BLD_KINDS.push('tower');BLD_FOUND.tower=['engineer','builder','mayor','judge','merchant'];

/* the flats' windows are glass one can see through, with whoever is at home behind them (79-flats.js); the storeys do not throw a second shadow inside the shell */
function hrParts(B){const gl=[];if(B.stage>=5&&B.glass)for(const m of B.parts){const U=m.userData;if(U.cls==='in'&&U.u>9.005)m.castShadow=false;if(U.cls!=='glass')continue;const g=Math.round((U.u-9)*10);if(g<1)continue;
   const old=m.material,mat=flwMat(B,m);if(!mat)continue;m.material=mat;U.own=1;gl.push({g,mat});if(old&&old!==B.glass&&old!==mat)old.dispose();}
 B.rise={gl};B.__shut=0;}
function hrRemesh(B){bldDispose(B);const k=bldKit(B.seed);try{bldBase(k,B);B.K.make(k,B);}catch(e){softErr('tower make',e);}B.g=bldMeshes(B,k);B.g.position.set(B.x,B.y,B.z);B.g.rotation.y=B.rot;B.g.userData.noGrass=true;scene.add(B.g);bldShow(B);hrParts(B);}
function hrList(){HR.list=BLD.list.filter(B=>B.k==='tower'&&B.stage>=5);for(const B of HR.list)if(!B.rise)hrParts(B);return HR.list;}
{const _bm=bldMake;bldMake=function(rec){const B=_bm.apply(this,arguments);try{if(B&&B.k==='tower'){hrParts(B);hrList();}}catch(e){softErr('tower made',e);}return B;};}
{const _ma=mvApply;mvApply=function(B){const r=_ma.apply(this,arguments);try{if(r&&B&&B.k==='tower'){hrParts(B);hrList();}}catch(e){softErr('tower moved',e);}return r;};}
{const _bd=bldDrop;bldDrop=function(B){const r=_bd.apply(this,arguments);try{if(B&&B.k==='tower')hrList();}catch(e){}return r;};}

/* ---------- the hall's walls, and the way through them ---------- */
function hrHomeF(o,B){const s=o.spec,h=s&&s.home;if(h&&s.homeShared==='b'+B.id){const l=bldLocal(B,h.x,h.z);if(l[1]<HR.ZL&&l[1]>-B.hd&&Math.abs(l[0])<B.hw)return hrSegAt(l[0],l[1]).f;}return 0;}
function hrBabyF(o,B){try{const C=SNS.cribs.get(o.id);if(C&&C.pl&&C.pl.rise&&C.pl.rise.id===B.id)return C.pl.rise.f;}catch(e){}return 0;}
/* which floor somebody is bound for: their own, if they live here; else the one the place they are going to is on */
function hrWith(o){const l=o.life,w=l&&(l.act==='social'||l.act==='visit')&&l.with;return w&&w!==o&&w.g&&w.spec?w:null;}
function hrWantT(o,B,x,z){const w=hrWith(o),t=w&&w.__rise;if(t&&t.id===B.id&&t.f&&(w.g.position.x-x)**2+(w.g.position.z-z)**2<9)return t.f;      // whoever they are going to see
 const f=hrHomeF(o,B);if(f)return f;if(w&&w.spec.home&&(w.spec.home.x-x)**2+(w.spec.home.z-z)**2<4){const wf=hrHomeF(w,B);if(wf)return wf;}                // a call at somebody's flat
 let bf=0,bd=1.7;for(const q of HR.up){const u=q.__rise;if(q===o||!u||u.id!==B.id||!u.f)continue;const d=(q.g.position.x-x)**2+(q.g.position.z-z)**2;if(d<bd){bd=d;bf=u.f;}}if(bf)return bf;
 const l=bldLocal(B,x,z);return hrSegAt(l[0],l[1]).f;}
function hrLvl(o){const t=o&&o!=='job'&&o.__rise;return t&&t.f?t.id*100+t.f:0;}
{const _bw=bldWalls;bldWalls=function(B){if(B.walls)return B.walls;const W=_bw.apply(this,arguments);if(B.k==='tower'&&B.stage>=5&&!W.rise){const z=HR.ZL,w=HR.LW,a=HR.SW,b=z-HR.sd;W.push([-w,z,w,z],[-w,z,-w,B.hd],[w,z,w,B.hd],[-a,b,-a,z],[a,b,a,z],[-a,b,a,b]);W.rise=1;}return W;};}
{const _way=bldWay;bldWay=function(px,pz,tx,tz,o){if(HR.list.length)try{const Bp=hrAt(px,pz),Bt=hrAt(tx,tz);if(Bp||Bt){const pU=!!Bp&&hrUp(Bp,px,pz),tU=!!Bt&&hrUp(Bt,tx,tz);
    if(pU){const st=o&&o.__rise,f=st&&st.id===Bp.id?st.f:0;if(Bt===Bp&&tU&&(!f||f===hrWantT(o,Bp,tx,tz)))return f?hrRound(Bp,f,px,pz,tx,tz,o):null;
     const w=bldWorld(Bp,0,HR_LZ);return (f&&hrRound(Bp,f,px,pz,w.x,w.z,o))||w;}                                                                    // upstairs: across the floor, round the beds; to another floor, or out, by the lift
    if(tU){const f=hrFp(Bt,o);if(Bp===Bt)return f;return _way.call(this,px,pz,f.x,f.z,o)||f;}}}catch(e){}                                      // going up: in by the door, to the lift
  return _way.apply(this,arguments);};}
/* nobody walks across a bed: the way over a floor leads round the beds of that floor; into a bed, and out of it, by its foot */
function hrBeds(f){let M=HR.bedF;if(!M){M=HR.bedF=[];for(const s of hrSegs())(M[s.f]||(M[s.f]=[])).push({x0:s.cx-1.48,x1:s.cx+1.48,z0:s.z-1.67,z1:s.z+.125});}return M[f]||HR.none;}
function hrHit(r,m,ax,az,bx,bz){const dx=bx-ax,dz=bz-az,x0=r.x0-m,x1=r.x1+m,z0=r.z0-m,z1=r.z1+m;let t0=0,t1=1;
 if(Math.abs(dx)<1e-9){if(ax<=x0||ax>=x1)return -1;}else{let a=(x0-ax)/dx,b=(x1-ax)/dx;if(a>b){const c=a;a=b;b=c;}if(a>t0)t0=a;if(b<t1)t1=b;if(t0>=t1)return -1;}
 if(Math.abs(dz)<1e-9){if(az<=z0||az>=z1)return -1;}else{let a=(z0-az)/dz,b=(z1-az)/dz;if(a>b){const c=a;a=b;b=c;}if(a>t0)t0=a;if(b<t1)t1=b;if(t0>=t1)return -1;}
 return t0;}
function hrRects(f){const M=HR.rcF||(HR.rcF=[]);let R=M[f];if(!R){const T=HR_T,SH=HR.shaft||(HR.shaft=[{x0:-HR.SW-.25,x1:HR.SW+.25,z0:HR.ZL-HR.sd-.25,z1:HR.ZL},{x0:-HR.LW-.1,x1:HR.LW+.1,z0:HR.ZL-.1,z1:6}].concat([-1,1].map(s=>({x0:s*T.x-T.w/2,x1:s*T.x+T.w/2,z0:T.z-T.d/2,z1:T.z+T.d/2}))));R=M[f]=hrBeds(f).concat(SH);}return R;}   // what stands in the way on a floor: its beds, the lift's shaft, the bay of plants and the two tables
function hrIn(x,z,m){m=m||.3;return Math.abs(x)<=6-m&&z>=-6+m&&z<=5.9-m&&!(Math.abs(x)<HR.LW+m-.01&&z>HR.ZL-m+.01);}     // free to walk on, as far as the walls go
function hrNodes(B,f){const M=HR.ndF||(HR.ndF=[]);let N=M[f];if(!N){N=M[f]=[];const R=hrRects(f),K=.3;   // the corners one can walk round
  for(const r of R)for(const x of [r.x0-K,r.x1+K])for(const z of [r.z0-K,r.z1+K]){if(!hrIn(x,z))continue;let ok=true;for(const q of R)if(x>q.x0-.1&&x<q.x1+.1&&z>q.z0-.1&&z<q.z1+.1){ok=false;break;}if(ok)N.push([x,z]);}}return N;}
function hrVis(B,f){const M=HR.vsF||(HR.vsF=[]);let V=M[f];if(!V){const N=hrNodes(B,f),R=hrRects(f),n=N.length;V=M[f]=new Uint8Array(n*n);for(let i=0;i<n;i++)for(let j=0;j<i;j++)if(hrFreeWay(R,N[i][0],N[i][1],N[j][0],N[j][1]))V[i*n+j]=V[j*n+i]=1;}return V;}   // which corner can be seen from which: worked out once for every floor
function hrFreeWay(R,x0,z0,x1,z1){for(const r of R){if((x0>r.x0&&x0<r.x1&&z0>r.z0&&z0<r.z1)||(x1>r.x0&&x1<r.x1&&z1>r.z0&&z1<r.z1))continue;   // (whoever is in it leaves it as they can)
  const near=(x0>r.x0-.1&&x0<r.x1+.1&&z0>r.z0-.1&&z0<r.z1+.1)||(x1>r.x0-.1&&x1<r.x1+.1&&z1>r.z0-.1&&z1<r.z1+.1);if(hrHit(r,near?-.01:.1,x0,z0,x1,z1)>=0)return false;}return true;}   // right beside one: only what leads across it counts
function hrBedOut(B,f,r,x,z){const e=B.hw-.3,R=hrRects(f),C=[[r.x1+.15,z],[r.x0-.15,z],[x,r.z1+.35]];let b=null,bd=1e9;if(z<r.z0+.3&&r.z0-.15>-B.hd+.3)C.push([x,r.z0-.15]);                // out of a bed onto free floor, the short way
 for(const c of C){if(Math.abs(c[0])>e||!hrIn(c[0],c[1]))continue;let ok=true;for(const q of R)if(q!==r&&c[0]>q.x0-.05&&c[0]<q.x1+.05&&c[1]>q.z0-.05&&c[1]<q.z1+.05){ok=false;break;}if(!ok)continue;
  const d=(Math.abs(c[0]-x)+Math.abs(c[1]-z))*(c===C[2]?.6:1);if(d<bd){bd=d;b=c;}}return b||C[2];}                    // (the foot is the way out of it, unless a side is clearly nearer)
function hrRound(B,f,px,pz,tx,tz,o){const L=hrBeds(f),P=bldLocal(B,px,pz),Q=bldLocal(B,tx,tz),ax=P[0],az=P[1],M=.3;let bx=Q[0],bz=Q[1],rp=null,rt=null,aim=false;
 for(const r of L){if(ax>r.x0&&ax<r.x1&&az>r.z0&&az<r.z1)rp=r;if(bx>r.x0&&bx<r.x1&&bz>r.z0&&bz<r.z1)rt=r;}
 if(rp){if(rt===rp&&Math.abs(ax-bx)<.45)return null;if(o)o.__cm=null;                                            // in a bed: a step along it is theirs to take;
  const c=hrBedOut(B,f,rp,ax,az);return bldWorld(B,c[0],c[1]);}                                                      // everyone else leaves it at once, over its nearest side or its foot
 if(rt){if(Math.abs(ax-bx)<.2&&az>rt.z1-.01&&az<rt.z1+M+.15)return null;bz=rt.z1+M;aim=true;}                   // into a bed by its foot: before it first
 const R=hrRects(f);if(hrFreeWay(R,ax,az,bx,bz))return aim?bldWorld(B,bx,bz):null;
 const key=B.id*100+f,C=o&&o.__hp;                                                                               // (the corner they are making for is kept for a moment)
 if(C&&RT<C.t&&C.k===key&&Math.abs(C.bx-bx)<.05&&Math.abs(C.bz-bz)<.05&&(C.x-ax)**2+(C.z-az)**2>.03&&hrFreeWay(R,ax,az,C.x,C.z))return bldWorld(B,C.x,C.z);
 const N=hrNodes(B,f),VS=hrVis(B,f),n=N.length,D=HR.dj||(HR.dj={d:[],p:[],u:[]}),d=D.d,pv=D.p,u=D.u;                           // the shortest way from corner to corner
 for(let i=0;i<=n;i++){d[i]=1e9;pv[i]=-1;u[i]=0;}
 for(let i=0;i<n;i++)if(hrFreeWay(R,ax,az,N[i][0],N[i][1]))d[i]=Math.hypot(N[i][0]-ax,N[i][1]-az);
 for(;;){let k=-1,kd=1e8;for(let i=0;i<=n;i++)if(!u[i]&&d[i]<kd){kd=d[i];k=i;}if(k<0||k===n)break;u[k]=1;const X=N[k][0],Z=N[k][1];
  for(let j=0;j<=n;j++){if(u[j])continue;const jx=j<n?N[j][0]:bx,jz=j<n?N[j][1]:bz,nd=kd+Math.hypot(jx-X,jz-Z);if(nd<d[j]&&(j<n?VS[k*n+j]:hrFreeWay(R,X,Z,jx,jz))){d[j]=nd;pv[j]=k;}}}
 if(d[n]<1e8){let k=n;while(pv[k]>=0)k=pv[k];if(k<n){if(o){const H=o.__hp||(o.__hp={});H.t=RT+.35;H.k=key;H.bx=bx;H.bz=bz;H.x=N[k][0];H.z=N[k][1];}return bldWorld(B,N[k][0],N[k][1]);}}
 return aim?bldWorld(B,bx,bz):null;}
/* a step aside round somebody (and the one a walker who makes no headway is given) never leads into a bed or through the lift upstairs: the other side is tried, else it is dropped and the way round is taken up again */
{const _nw=npcWalk;npcWalk=function(o,p,d,dist,dt){const st=o.__rise,N=o.__nav;if(st&&st.f&&N&&N.wp&&N.wp!==N.__ok)try{const B=BLD.byId.get(st.id);if(B){const R=hrRects(st.f),a=bldLocal(B,p.x,p.z),
     ok=(x,z)=>{const c=bldLocal(B,x,z);if(!hrIn(c[0],c[1]))return false;for(const q of R)if(c[0]>q.x0-.15&&c[0]<q.x1+.15&&c[1]>q.z0-.15&&c[1]<q.z1+.15)return false;return hrFreeWay(R,a[0],a[1],c[0],c[1]);};
    if(ok(N.wp.x,N.wp.z))N.__ok=N.wp;else{const mx=2*p.x-N.wp.x,mz=2*p.z-N.wp.z;if(ok(mx,mz))N.__ok=N.wp={x:mx,z:mz};else{N.wp=null;N.t=T;N.x=p.x;N.z=p.z;}}}}catch(e){}
  return _nw.apply(this,arguments);};}
/* the way that is looked for when somebody is stuck leads round the beds of their floor too (out of the one they stand in, and into the one they are bound for, it may lead) */
{const _ps=pthShut;pthShut=function(x,z,m,S,G,self){const st=self&&self.__rise;if(st&&st.f)try{const B=BLD.byId.get(st.id);if(B){const l=bldLocal(B,x,z);if(hrFl(l[0],l[1]))for(const r of hrBeds(st.f)){if(!(l[0]>r.x0-.05&&l[0]<r.x1+.05&&l[1]>r.z0-.05&&l[1]<r.z1+.05))continue;
     const s=bldLocal(B,S.x,S.z),g=bldLocal(B,G.x,G.z),mine=q=>q[0]>r.x0&&q[0]<r.x1&&q[1]>r.z0&&q[1]<r.z1&&Math.abs(q[0]-l[0])<.45&&l[1]>q[1]-.35;if(!mine(s)&&!mine(g))return true;break;}}}catch(e){}return _ps.apply(this,arguments);};}   // (their own strip of it, from their spot to its foot)
/* where nobody is to stand about: also on the benches, the sofas, the kitchen */
function hrFull(f){const M=HR.flF||(HR.flF=[]);let R=M[f];if(!R){R=M[f]=hrRects(f).slice();for(const s of [-1,1])for(const q of [[3.1,5.2,2.35,4.3],[3.3,5.6,4.85,6],[2.1,2.85,4.1,6]])R.push({x0:Math.min(s*q[0],s*q[1]),x1:Math.max(s*q[0],s*q[1]),z0:q[2],z1:q[3]});}return R;}
/* "somewhere near home", for whoever lives in a flat: a free spot on their own floor, not in anybody's bed, not through a wall */
{const _nh=nearHome;nearHome=function(o,r0,r1){if(HR.list.length)try{const s=o&&o.spec,h=s&&s.home,id=h&&typeof s.homeShared==='string'&&s.homeShared[0]==='b'?+s.homeShared.slice(1):0,B=id?BLD.byId.get(id):null,f=B&&B.k==='tower'&&B.stage>=5?hrHomeF(o,B):0;
   if(f){const L=hrFull(f),hl=bldLocal(B,h.x,h.z);for(let t=0;t<16;t++){const a=Math.random()*TAU,r=Rn(r0,r1),x=hl[0]+Math.sin(a)*r,z=hl[1]+Math.cos(a)*r;if(!hrIn(x,z,.55))continue;
      let ok=true;for(const q of L)if(x>q.x0-.3&&x<q.x1+.3&&z>q.z0-.3&&z<q.z1+.3){ok=false;break;}if(ok){const w=bldWorld(B,x,z);return [w.x,w.z];}}
    const w=bldWorld(B,hl[0],Math.min(HR.ZL-.6,hl[1]+.7));return [w.x,w.z];}}catch(e){}return _nh.apply(this,arguments);};}
/* he does not ride the lift: sent to somebody upstairs, he waits in the lobby */
{const _jw=bldJobWay;bldJobWay=function(){try{const c=KS.cur;if(HR.list.length&&c&&c.t==='walk'){const own=c.__ox!=null&&c.__wx!=null&&c.x===c.__wx&&c.z===c.__wz,tx=own?c.__ox:c.x,tz=own?c.__oz:c.z,B=hrAt(tx,tz);
    if(B&&hrUp(B,tx,tz)){const w=bldWorld(B,0,HR_FZ+.7);c.x=c.__ox=c.__wx=w.x;c.z=c.__oz=c.__wz=w.z;}}}catch(e){}return _jw.apply(this,arguments);};}
/* the path that is looked for when somebody is stuck knows the lift too: it leads to it, not to the nearest spot of the wall */
{const _gp=gridPath;gridPath=function(o,sx,sz,tx,tz,rad){if(HR.list.length)try{const Bs=hrAt(sx,sz),Bt=hrAt(tx,tz),sU=!!Bs&&hrUp(Bs,sx,sz),tU=!!Bt&&hrUp(Bt,tx,tz);
    if(sU&&!(tU&&Bt===Bs)){const w=bldWorld(Bs,0,HR_LZ);return _gp.call(this,o,sx,sz,w.x,w.z,rad);}
    if(sU&&tU&&o&&o.__rise&&o.__rise.f&&o.__rise.id===Bs.id&&hrWantT(o,Bs,tx,tz)!==o.__rise.f){const w=bldWorld(Bs,0,HR_LZ);return _gp.call(this,o,sx,sz,w.x,w.z,rad);}   // to another floor: by the lift as well
    if(tU&&!sU){const w=hrFp(Bt,o);return _gp.call(this,o,sx,sz,w.x,w.z,rad);}}catch(e){}return _gp.apply(this,arguments);};}

/* ---------- drawn on a floor ---------- */
function hrSet(o,st,y){const m=o.model;if(!m)return;const cur=m.position.y;m.position.y=(st.v!=null&&Math.abs(cur-st.v)<1e-5?cur-st.w:cur)+y;if(st.w!==y&&o.pp&&o.pp.H)o.pp.H.position.y+=y-st.w;st.w=y;st.v=m.position.y;if(o.hit){if(st.hb==null)st.hb=o.hit.position.y;o.hit.position.y=st.hb+y;}}
function hrDown(o){const st=o.__rise;if(!st)return;const m=o.model;if(m&&st.v!=null&&Math.abs(m.position.y-st.v)<1e-5)m.position.y-=st.w;if(st.w&&o.pp&&o.pp.H)o.pp.H.position.y-=st.w;if(o.hit&&st.hb!=null)o.hit.position.y=st.hb;o.__rise=null;HR.up.delete(o);}
function hrNew(o,B){if(o.__rise)hrDown(o);HR.up.add(o);return o.__rise={id:B.id,f:0,w:0,v:null,hb:null,hT:0};}
function hrFp(B,o){return bldWorld(B,(((o&&o.id||0)*37)%7-3)*.42,HR_FZ+.9);}
function hrRide(o,B,lz,wide){const p=o.g.position,w=wide?bldWorld(B,Rn(-1.4,1.4),lz+Rn(.2,1.5)):bldWorld(B,Rn(-.3,.3),lz+Rn(-.12,.12));p.x=w.x;p.z=w.z;p.y=heightAt(w.x,w.z);o._hx=null;o.__cm=null;if(o.__nav)o.__nav.wp=null;}
/* the ride, for whoever can be seen: up to the lift's doors, in, the time it takes, and out on the other side of the shaft on their own floor; the same way down. In on the one side, out on the other, one after the other.
   Far from anybody's eyes nobody waits for a lift (hrRide) */
const HR_IZ=HR.ZL-HR.sd/2;
function hrEye(B){if((WATCH.speed||1)>1||document.hidden||B.__lv===-2)return false;const c=camera.position,dx=B.x-c.x,dz=B.z-c.z;if(dx*dx+dz*dz>4900)return false;const e=camera.matrixWorldInverse.elements;return -(e[2]*B.x+e[6]*(B.y+2)+e[10]*B.z+e[14])>-B.R;}
function hrGo(o,B,dir,f){if(!hrEye(B)||o.hostile)return false;const n=dir==='down'?1:0,Q=B.__lq||(B.__lq=[0,0]),w=Math.max(T,Q[n]);if(w-T>5)return false;Q[n]=w+.6;const st=o.__rise,x=n?-.29:.29,a=[x,HR_FZ],i=[x,HR_IZ],u=[x,HR_LZ],e=[-.5-(o.id%4)*.4,HR_FZ+.75];
 const c=dir==='up'?0:st&&st.f||f,l=bldLocal(B,o.g.position.x,o.g.position.z);o.__lf={id:B.id,cur:c,to:f,w,x:l[0],z:l[1],P:dir==='up'?[a,i,u]:dir==='down'?[u,i,a,e]:[u,i,u],k:0,r:0};return true;}
function hrLift(o,dt){const L=o.__lf,B=BLD.byId.get(L.id),p=o.g.position;if(!B||!B.g||o.dying>0||o.carried||o.seated){o.__lf=null;return false;}
 const stand=()=>{o.moving=false;o.curSpeed=0;o._v=0;playObj(o,'idle');};if(T<L.w){stand();return true;}
 if(T>L.w+14){const q=L.P[L.P.length-1],w=bldWorld(B,q[0],q[1]);p.x=w.x;p.z=w.z;p.y=gY(p.x,p.z);o._hx=null;L.cur=L.to;o.__lf=null;return true;}
 if(L.r){stand();if(T<L.r)return true;L.r=0;L.cur=L.to;}
 const q=L.P[L.k],dx=q[0]-L.x,dz=q[1]-L.z,d=Math.hypot(dx,dz),v=clamp(strollV(o),.9,1.7),s=Math.min(d,v*dt);
 if(d>1e-4){const w=bldWorld(B,L.x+=dx/d*s,L.z+=dz/d*s),y=Math.atan2(w.x-p.x,w.z-p.z);if(s>1e-4)o.g.rotation.y+=wrapA(y-o.g.rotation.y)*Math.min(1,dt*7);p.x=w.x;p.z=w.z;p.y=gY(p.x,p.z);}
 o._bt=T;o._hx=null;o.moving=true;o.curSpeed=o._v=v;playObj(o,'walk');if(o.act&&o.curA==='Walk_Loop')o.act.timeScale=clamp(v/.9/(o.model?o.model.scale.x:1),.5,1.7);
 if(d-s<.05){if(L.k===1){L.r=T+.5+.12*Math.abs(L.to-L.cur);}if(++L.k>=L.P.length){o.__lf=null;o.__cm=null;o._tg=null;if(o.__nav){o.__nav.wp=null;o.__nav.t=T;o.__nav.x=p.x;o.__nav.z=p.z;}}}
 return true;}
/* its doors stand open while somebody goes in or out: a lit cabin, in the hall and on the floor it has come to */
function hrDoors(){for(const B of HR.list){let lo=0,hi=0;if(HR.lfN&&HR.lfN.length)for(const o of HR.lfN){const L=o.__lf;if(!L||L.id!==B.id||T<L.w)continue;const l=bldLocal(B,o.g.position.x,o.g.position.z)[1];if(!L.cur&&Math.abs(l-HR.ZL)<1.15)lo=1;else if(L.cur&&Math.abs(l-(HR.ZL-HR.sd))<1.15)hi=L.cur;}
  if(lo)B.__lt=T+.35;else if(B.__lt>T)lo=1;if(hi){B.__ht=T+.35;B.__hf=hi;}else if(B.__ht>T)hi=B.__hf;
  if((lo||hi)&&!B.__ld)B.__ld=[0,1].map(()=>{if(!HR.dg){const g=new THREE.BufferGeometry(),pos=[],col=[],w=new THREE.Color(),R=(x0,x1,y0,y1,z,a,b)=>{const c=[[x0,y0,b],[x1,y0,b],[x1,y1,a],[x0,y0,b],[x1,y1,a],[x0,y1,a]];for(const q of c){pos.push(q[0],q[1],z);w.set(q[2]).convertSRGBToLinear();col.push(w.r,w.g,w.b);}};
     R(-.5,.5,.03,2.12,0,'#c9b184','#7d6544');R(-.56,-.44,.03,2.14,.006,'#c9a24a','#c9a24a');R(.44,.56,.03,2.14,.006,'#c9a24a','#c9a24a');R(-.34,.34,1.98,2.04,.006,'#fff3d2','#fff3d2');g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));HR.dg=g;HR.dm=new THREE.MeshBasicMaterial({vertexColors:true});}
    const m=new THREE.Mesh(HR.dg,HR.dm);m.visible=false;scene.add(m);return m;});
  const D=B.__ld;if(!D)continue;const dim=.28+.72*clamp(1-(W.night||0)*.5,0,1);HR.dm.color.setScalar(dim);
  if(D[0].visible=!!lo){const w=bldWorld(B,0,HR.ZL+.222);D[0].position.set(w.x,B.y,w.z);D[0].rotation.y=B.rot;}
  if(D[1].visible=!!hi&&!B.__shut&&!(B.__lv>=0&&hi>B.__lv)&&B.__lv!==-2){const w=bldWorld(B,0,HR.ZL-HR.sd-.062);D[1].position.set(w.x,B.y+hrFy(hi)-.03,w.z);D[1].rotation.y=B.rot+Math.PI;}}}
function hrOne(o){const p=o.g.position,L=HR.list;let B=null,lx=0,lz=0;
 for(let i=0;i<L.length;i++){const A=L[i],dx=p.x-A.x,dz=p.z-A.z;if(dx*dx+dz*dz>A.R*A.R)continue;lx=dx*A.cos-dz*A.sin;lz=dx*A.sin+dz*A.cos;if(Math.abs(lx)<A.hw&&Math.abs(lz)<A.hd){B=A;break;}}
 let st=o.__rise;if(!B||o.held){if(st)hrDown(o);if(o.__riseIn)o.__riseIn=null;if(o.__lf)o.__lf=null;return;}
 if(o.__lf){if(o.air||o.carried||o.seated||o.__lf.id!==B.id)o.__lf=null;else{const F=o.__lf.cur,w=bldWorld(B,o.__lf.x,o.__lf.z);p.x=w.x;p.z=w.z;HR.lfN.push(o);           // (nobody is pushed out of the way that leads into it)
   if(!F){if(st)hrDown(o);}else{if(!st||st.id!==B.id)st=hrNew(o,B);st.f=F;hrSet(o,st,hrFy(F));}return;}}
 let up=hrFl(lx,lz);
 if(hrLow(o)){if(st)hrDown(o);if(o.__riseIn)o.__riseIn=null;                      // too tall for a floor: it keeps to the ground floor
  if(up&&!o.air&&!o.carried)hrRide(o,B,HR_FZ,1);else if(!up&&!o.air&&o.target&&hrUp(B,o.target.x,o.target.z)){o.target=null;const l=o.life;if(l&&l.until>T+1.5)l.until=T+1.5;}return;}
 if(o.air){                                                          // let go of over a floor: that is the floor they land on
  if(!up){if(st)hrDown(o);return;}
  let fi=o.__riseIn;const alt=p.y-B.y;if(!fi||fi.id!==B.id)fi=o.__riseIn={id:B.id,f:alt>=HR.L0?clamp(Math.floor((alt-HR.L0)/HR.FH)+1,1,HR.NF):0};
  if(!fi.f||alt>=hrFy(fi.f)){if(st)hrDown(o);return;}
  if(!st||st.id!==B.id)st=hrNew(o,B);st.f=fi.f;p.y=B.y+.02;hrSet(o,st,hrFy(fi.f)-.02);return;}
 if(o.__riseIn)o.__riseIn=null;
 const t=o.target,baby=isBaby(o);let f=0;
 if(t&&!o.carried&&!baby){const tu=hrUp(B,t.x,t.z),dF=lx*lx+(lz-HR_FZ)*(lz-HR_FZ),dL=lx*lx+(lz-HR_LZ)*(lz-HR_LZ);
  if(!up&&tu){if(dF<.3||lz<B.hd-1){f=hrWantT(o,B,t.x,t.z);if(hrGo(o,B,'up',f))return;hrRide(o,B,HR_LZ);up=true;}}   // the lift, up: whoever stands before its doors
  else if(up&&!tu){if(dL<.8){if(st&&st.f&&hrGo(o,B,'down',0))return;hrRide(o,B,HR_FZ,1);up=false;}}                                 // and down
  else if(up&&st&&st.f&&dL<.8){const w=hrWantT(o,B,t.x,t.z);if(w!==st.f){if(hrGo(o,B,'floor',w))return;f=w;}}}             // and from one floor to another
 if(!up){if(st)hrDown(o);return;}
 if(o.carried){if(st)hrDown(o);return;}                                                        // in his arms, and he stands downstairs
 if(!st||st.id!==B.id)st=hrNew(o,B);
 if(baby){const c=hrBabyF(o,B);if(c)f=c;}
 else if(!f&&st.f&&RT>st.hT){st.hT=RT+1;const hf=hrHomeF(o,B);if(hf&&hf!==st.f){const h=o.spec.home,w=hrWith(o);if((p.x-h.x)**2+(p.z-h.z)**2<1.3&&!(w&&w.__rise&&w.__rise.id===B.id&&w.__rise.f===st.f))f=hf;}}   // by their own bed after all: on their own floor
 if(f)st.f=f;else if(!st.f)st.f=hrHomeF(o,B)||hrBabyF(o,B)||hrSegAt(lx,lz).f;
 hrSet(o,st,hrFy(st.f));}
function hrCribs(){try{if(SNS.cribs.size)for(const C of SNS.cribs.values()){const t=C.pl&&C.pl.rise;if(!t)continue;const B=BLD.byId.get(t.id);if(B&&C.m){C.m.position.y=B.y+hrFy(t.f);C.m.visible=!hrAbove(null,t);}}}catch(e){}}
function hrFrame(dt){if(!HR.list.length){if(HR.up.size)for(const o of [...HR.up])hrDown(o);return;}
 HR.lfN.length=0;const N=crwNow();for(let i=0;i<N.length;i++){const o=N[i];if(o.person&&o.model&&(o.alive||o.dying>0))hrOne(o);}hrDoors();
 hrCribs();}                                                         // (a baby's crib stands where its family lives)
{const _ca=crwAfter;crwAfter=function(dt){try{hrFrame(dt);}catch(e){if(!HR.bad){HR.bad=1;softErr('tower frame',e);}}return _ca.apply(this,arguments);};}
/* picked up from a floor: the hand takes them from where they are seen */
{const _h=startNpcHold0;startNpcHold0=function(o){try{const st=o&&o.__rise;if(st){const w=st.w;hrDown(o);o.g.position.y+=w;}}catch(e){}return _h.apply(this,arguments);};}
/* a crib in a flat stands at the foot of the bed */
{const _cp=cribPlan;cribPlan=function(b,P,cnt){const r=_cp.apply(this,arguments);try{if(r&&HR.list.length&&typeof r.key==='string'&&r.key[0]==='h'){const i=+r.key.slice(r.key.lastIndexOf(':')+1)||0,hx=r.c.x-(i?-.45:.45),hz=r.c.z-.35,B=hrAt(hx,hz);
   if(B&&hrUp(B,hx,hz)){const l=bldLocal(B,hx,hz),s=hrSegAt(l[0],l[1]),fr=s.z<0&&!(s.cx===0&&s.z>-.8),z=s.z+(fr?.62:-2.24),xm=B.hw-(Math.abs(z)<1?1.5:.7),x=clamp(l[0],-xm,xm)+(l[0]>0?-.62:.62)*(i%4),c=bldWorld(B,x,z),d=bldWorld(B,x,z+(fr?.86:-.86));      // side by side, and each chair at the foot of its crib or behind its head
    return {c,d,rot:Math.atan2(B.sin,B.cos),dr:Math.atan2(B.sin,B.cos)+(fr?0:Math.PI),hood:0,key:'t'+B.id+':'+s.i+':'+Math.round(l[0]*4)+':'+i,rise:{id:B.id,f:s.f}};}}}catch(e){}return r;};}
{const _cs=cribSync;cribSync=function(){const r=_cs.apply(this,arguments);if(HR.list.length)hrCribs();return r;};}

/* ---------- seen where they are: the marks over a head, the ring at the feet, and the finger that reaches for them ---------- */
function hrSeen(o,fn,self,args){const st=o&&o!=='job'&&o.__rise;if(!st||!st.w)return fn.apply(self,args);const p=o.g.position,y=p.y;p.y=y+st.w;try{return fn.apply(self,args);}finally{p.y=y;}}
function hrSeenAll(fn,self,args){if(!HR.up.size)return fn.apply(self,args);const Y=HR.ys;let n=0;for(const o of HR.up){const st=o.__rise;Y[n++]=o.g.position.y;if(st&&st.w)o.g.position.y+=st.w;}try{return fn.apply(self,args);}finally{n=0;for(const o of HR.up)o.g.position.y=Y[n++];}}
{const f=spkHead;spkHead=function(o){return hrSeen(o,f,this,arguments);};}
{const f=tkTagTick;tkTagTick=function(who){return hrSeen(who,f,this,arguments);};}
{const f=tkRingTick;tkRingTick=function(who){return hrSeen(who,f,this,arguments);};}
{const f=vIconTick;vIconTick=function(o){const st=o&&o.__rise;if(!st||!st.w)return f.apply(this,arguments);if(hrAbove(o)){if(o._ico)o._ico.visible=false;return;}return hrSeen(o,f,this,arguments);};}   // on their own floor, and gone when they are not to be seen
{const f=updNB;updNB=function(){return NB.length?hrSeenAll(f,this,arguments):f.apply(this,arguments);};}
{const f=hitPerson;hitPerson=function(x,y){if(!HR.up.size||canLift(hitObj(x,y)))return f.apply(this,arguments);return hrSeenAll(f,this,arguments);};}
/* shown somebody who is upstairs: the view goes up to their floor, and stays there until it is slid off the tower */
{const f=showPerson;showPerson=function(o){const r=f.apply(this,arguments);HR.eye=HR.pin=null;HR.sink=0;HR.spot={x:controls.target.x,z:controls.target.z};try{const st=o&&o.__rise;HR.look=st&&st.w?{o,id:st.id}:null;if(HR.look){controls.target.y+=st.w;const B=BLD.byId.get(st.id),t=controls.target;if(B)for(const d of [0,.45,-.45,.9,-.9,1.35,-1.35,1.8,-1.8,2.4,-2.4,Math.PI])if(hrSees(B,t.x,t.z,controls.az+d)){controls.az+=d;controls.azV=0;break;}}}catch(e){HR.look=null;}return r;};}
/* is the way free from the camera to a spot upstairs? (the lift's shaft stood in front of every third person that was looked for) */
function hrSees(B,x,z,az){const c=Math.cos(controls.el)*controls.r,a=bldLocal(B,x,z),b=bldLocal(B,x+Math.sin(az)*c,z+Math.cos(az)*c),x0=HR.SW+.35,z0=HR.ZL-HR.sd-.35,z1=HR.ZL+.35;for(let i=1;i<=16;i++){const k=i/16,lx=a[0]+(b[0]-a[0])*k,lz=a[1]+(b[1]-a[1])*k;if(Math.abs(lx)<x0&&lz>z0&&lz<z1)return false;}return true;}
{const f=freeTick;freeTick=function(dt){const lk=HR.look,y0=controls.target.y,r=f.apply(this,arguments);if(lk)try{const st=lk.o.__rise,B=st&&BLD.byId.get(st.id),t=controls.target;
   if(!r||!st||!B||st.id!==lk.id||!lk.o.alive||CAM17.go||Math.hypot(t.x-B.x,t.z-B.z)>B.R+2)HR.look=null;else{const ty=B.y+1+st.w;t.y=y0+(ty-y0)*Math.min(1,dt*4);}}catch(e){HR.look=null;}return r;};}

/* ---------- who lives there ---------- */
function hrTaken(B){const S=hrSegs(),U=S.map(()=>[0,0,0,0]);for(const o of bldResidents(B)){const h=o.spec.home;if(!h)continue;const l=bldLocal(B,h.x,h.z),s=hrSegAt(l[0],l[1]);let bj=0,bd=1e9;for(let j=0;j<4;j++){const d=Math.abs(l[0]-s.c[j][0]);if(d<bd){bd=d;bj=j;}}U[s.i][bj]++;}return U;}
function hrRoom(B){let n=0;for(const u of hrTaken(B)){if(!u[0]&&!u[1])n+=2;if(!u[2]&&!u[3])n+=2;}return n;}
function hrSp(){if(HR.spT!==RT){HR.spT=RT;try{HR.sp=rtnSpouse();}catch(e){HR.sp=null;}}return HR.sp;}
function hrMay(o){const s=o.spec;if(!o.alive||o.dying>0||hrLow(o)||s.visitor||s.incarnate||(s.homePin||0)>NOW()-864e5)return false;try{if(jhKin(o)||hrSp()===o)return false;}catch(e){}return true;}
function hrPut(o,B,s,j){const c=j<4?s.c[j]:[s.cx+(j===5?-.78:j===6?.78:0),s.z+.02],w=bldWorld(B,c[0],c[1]);o.spec.home={x:+w.x.toFixed(2),z:+w.z.toFixed(2)};o.spec.homeShared='b'+B.id;o.spec.homeV=2;o.__sy=0;B.__flT=0;RTN.hT=0;try{dropHome(o.id);}catch(e){}
 try{const l=o.life;if(l&&l.act==='sleep'&&l.stage==='do'&&!isBaby(o)&&!o.held&&!o.air&&!o.carried&&!o.__ev&&!o.__pair&&!o.__story){o.lifeAnim=null;o.lifeOnce=false;mvIdle(o);}}catch(e){}}
/* households without a house: a couple or one alone takes half a row, a family a whole one */
function hrFams(c){const T=c.tents.filter(hrMay),by=new Map(T.map(o=>[o.spec.name,o])),seen=new Set(),F=[],teen=o=>o.spec.age_stage==='teen',N=pplNames();
 for(const o of T){if(seen.has(o)||teen(o))continue;seen.add(o);const fam=[o],pn=o.spec.partner,p=pn&&by.get(pn);
  if(pn&&!p){const q=N.get(pn);if(q&&q!==o&&q.alive&&!q.spec.visitor&&q.spec.partner===o.spec.name)continue;}        // their other half cannot come along: they stay together
  if(p&&p!==o&&!seen.has(p)&&!teen(p)){fam.push(p);seen.add(p);}F.push(fam);}
 const of=n=>F.find(f=>f.some(q=>q.spec.name===n));
 for(const k of [...T.filter(teen),...c.kids]){if(seen.has(k)||bldHoused(k)||!hrMay(k))continue;const f=typeof k.spec.homeShared==='string'&&of(k.spec.homeShared);if(f){f.push(k);seen.add(k);}}
 return F.filter(f=>f.length<=5);}
function hrKids(B,c,U){let n=0;const R=new Map(bldResidents(B).map(o=>[o.spec.name,o]));if(!R.size)return 0;const S=hrSegs();
 for(const k of [...c.kids,...c.tents.filter(o=>o.spec.age_stage==='teen')]){if(bldHoused(k)||!hrMay(k))continue;let p=typeof k.spec.homeShared==='string'&&R.get(k.spec.homeShared);if(!p)try{for(const nm of famParents(k))if(R.has(nm)){p=R.get(nm);break;}}catch(e){}if(!p||!p.spec.home)continue;
  const pb=hrBed(p,B);if(!pb)continue;const s=pb.s,u=U[s.i],a=pb.h*2,o2=(1-pb.h)*2;let j=-1;
  if(!u[a])j=a;else if(!u[a+1])j=a+1;else if(!u[o2]&&!u[o2+1])j=o2;                       // in their own half; or the other half, if nobody lives there
  else{const M=hrFlats(B),kp=M.get(p),fam=[];let oth=0;for(const [q,kq] of M){if(kq===kp)fam.push(q);else{const b=hrBed(q,B);if(b&&b.s===s)oth++;}}
   if(!oth)j=!u[o2]?o2:!u[o2+1]?o2+1:4;                                                    // the whole row is theirs already
   else{const t=fam.length<5&&S.find(x=>U[x.i].every(v=>!v));                              // a family that has outgrown half a row takes a whole one, if one stands empty
    if(t){const young=q=>isKid(q)||isBaby(q)?1:0;fam.sort((x,y)=>young(x)-young(y));fam.forEach((q,i)=>hrPut(q,B,t,i));hrPut(k,B,t,fam.length);const U2=hrTaken(B);for(let i=0;i<U.length;i++)U[i]=U2[i];R.set(k.spec.name,k);n++;continue;}
    const mid=s.cx+(pb.h?.78:-.78);if(fam.some(q=>{const b=hrBed(q,B);return b&&b.s===s&&Math.abs(b.lx-mid)<.2;}))continue;   // one child is there already
    j=5+pb.h;}}                                                                            // else between mother and father
  hrPut(k,B,s,j);if(j<4)u[j]++;R.set(k.spec.name,k);n++;}return n;}
/* a couple shares a flat: whoever of the two lives alone in theirs moves in with the other, and so does a husband or wife who still has a tent */
function hrAlone(o){const hs=o.spec.homeShared,B=typeof hs==='string'&&hs[0]==='b'&&BLD.byId.get(+hs.slice(1));if(!B||B.k!=='tower'||B.stage<5)return null;const b=hrBed(o,B);if(!b)return null;
 for(const q of bldResidents(B)){if(q===o)continue;const c=hrBed(q,B);if(c&&c.s===b.s&&c.h===b.h)return null;}return B;}
function hrPairs(B,U){let n=0;const N=pplNames();
 for(const h of bldResidents(B)){const pn=h.spec.partner;if(!pn||isKid(h)||isBaby(h))continue;const q=wdMate(h);if(!q||q===h||!q.alive||q.spec.partner!==h.spec.name||isKid(q)||isBaby(q)||!hrMay(q)||q.held||q.air||q.carried||q.__ev||q.__pair)continue;
  const hb=hrBed(h,B);if(!hb)continue;let Bq=null;
  if(bldHoused(q)){const qb=q.spec.homeShared==='b'+B.id?hrBed(q,B):null;if(qb&&qb.s===hb.s&&qb.h===hb.h)continue;if(h.id>q.id)continue;Bq=hrAlone(q);if(!Bq)continue;}   // together already; or the other one is the host; or they have a house, or a family in their flat
  const u=U[hb.s.i],a=hb.h*2,j=!u[a]?a:!u[a+1]?a+1:-1;if(j<0)continue;
  hrPut(q,B,hb.s,j);if(Bq)Bq.__flT=0;const U2=hrTaken(B);for(let i=0;i<U.length;i++)U[i]=U2[i];n++;}
 return n;}
/* his own wife, and his own children, live where he lives: not up here, where he never comes */
function hrKin(L){let n=0;const sp=hrSp();for(const B of L)for(const o of bldResidents(B)){let k=hrLow(o);try{k=k||o===sp||(jhKin(o)&&(isKid(o)||isBaby(o)||(o.spec.age_stage==='teen'&&!o.spec.partner)));}catch(e){}if(!k)continue;
  const up=hrUp(B,o.g.position.x,o.g.position.z);void(o.spec.home=undefined);o.spec.homeShared=false;o.spec.homeV=0;o.__sy=0;o.__hrT=0;B.__flT=0;RTN.hT=0;n++;
  try{const l=o.life;if(up&&l&&l.stage==='do'&&!o.held&&!o.air&&!o.carried&&!o.__ev&&!o.__pair&&!o.__story){o.lifeAnim=null;o.lifeOnce=false;mvIdle(o);}}catch(e){}}
 if(n)saveSoon();return n;}
{const f=rtnJobKin;rtnJobKin=function(){try{if(HR.list.length&&running&&RT>=RTN.kT){const w=hrSp();if(w&&hrFlatKey(w)){RTN.kT=RT+31;return;}}}catch(e){}return f.apply(this,arguments);};}
function hrMoveIn(B,max){const c=bldCtx(),U=hrTaken(B),S=hrSegs(),F=hrFams(c),out={fam:0,n:0,who:[]};const kn=hrKids(B,c,U);if(!F.length){if(kn){COL.t=-1;try{homeBabies();}catch(e){}saveSoon();}return out;}
 const half=(s,h)=>!U[s.i][h*2]&&!U[s.i][h*2+1],whole=s=>U[s.i].every(v=>!v);
 F.sort((a,b)=>(b.some(o=>o.spec.name===B.founder)?9:0)-(a.some(o=>o.spec.name===B.founder)?9:0)||b.length-a.length);
 for(const fam of F){if(max&&out.fam>=max)break;let s=null,h=0;
  if(fam.length>2){s=S.find(whole);if(!s)continue;fam.forEach((o,i)=>{hrPut(o,B,s,i);if(i<4)U[s.i][i]++;});}
  else{s=S.find(x=>!whole(x)&&(half(x,0)||half(x,1)))||S.find(x=>half(x,0)||half(x,1));if(!s)break;h=half(s,0)?0:1;fam.forEach((o,i)=>{hrPut(o,B,s,h*2+i);U[s.i][h*2+i]++;});}
  out.fam++;out.n+=fam.length;out.who.push(fam[0].spec.name);}
 if(out.fam||kn){COL.t=-1;try{homeBabies();}catch(e){}saveSoon();}return out;}
/* the day it is finished: whoever was standing on the ground the flats now stand over steps out, the drawing is made afresh in few pieces, and the first households move in */
function hrOut(B,o){const p=o.g.position,w=bldWorld(B,Rn(-2.5,2.5),B.hd+1.2+Rn(0,1.6));p.x=w.x;p.z=w.z;p.y=gY(w.x,w.z);o._hx=null;o.__nav=null;o.__cm=null;o.target=null;}
function hrClear(B){for(const o of OBJ.list){if(!o.alive||!o.g||o.held||o.air||o.carried||o.oheld||o.oair)continue;const p=o.g.position;if(!bldInside(B,p.x,p.z,0)||!hrUp(B,p.x,p.z))continue;hrOut(B,o);}}
{const _bf=bldFinish;bldFinish=function(B){if(!B||B.k!=='tower')return _bf.apply(this,arguments);try{hrRemesh(B);}catch(e){softErr('tower remesh',e);}const r=_bf.apply(this,arguments);
  try{hrList();hrClear(B);const n=hrMoveIn(B);if(n.fam){const t=n.n+' people of '+n.fam+' households moved into the tower. Their tents came down.';drama(t,true,'🏙️');if(!B.__quiet&&here())note('🏙️ '+t);else addEvent('While you were away '+t.replace(/^./,x=>x.toLowerCase()));}}catch(e){softErr('tower moves in',e);}return r;};}

/* ---------- a flat is a household ----------
   Everybody in a tower has the tower for a home, and so the game took a whole tower for one family: a hundred people had their
   family hour together, in front of its one door. A flat is half a row of beds, or the whole row for a family. Husband and wife
   are one household wherever their beds stand, and children belong to their mother's and father's. The hour at home is spent
   upstairs, on the floor by their own beds. */
function hrBed(o,B){const h=o.spec.home;if(!h||o.spec.homeShared!=='b'+B.id)return null;const l=bldLocal(B,h.x,h.z);if(!(l[1]<HR.ZL&&l[1]>-B.hd&&Math.abs(l[0])<B.hw))return null;const s=hrSegAt(l[0],l[1]);return {s,h:l[0]<s.cx-.01?0:1,lx:l[0]};}
function hrFlats(B){if(B.__fl&&RT<B.__flT&&RT>B.__flT-11)return B.__fl;const M=new Map(),bed=new Map(),by=new Map(),ad=new Map(),young=o=>isKid(o)||isBaby(o)||(o.spec.age_stage==='teen'&&!o.spec.partner),key=b=>'f'+B.id+'.'+b.s.i+'.'+b.h;
 for(const o of bldResidents(B)){const b=hrBed(o,B);if(!b)continue;bed.set(o,b);if(o.spec.name)by.set(o.spec.name,o);}
 for(const [o,b] of bed){if(young(o))continue;let a=o;const p=o.spec.partner&&by.get(o.spec.partner);if(p&&p!==o&&!young(p)&&p.id<o.id)a=p;const k=key(bed.get(a));M.set(o,k);const sk=b.s.i*2+b.h;if(!ad.has(sk))ad.set(sk,k);}
 for(const [o,b] of bed){if(!young(o))continue;let k=null;try{for(const n of famParents(o)){const p=by.get(n);if(p&&M.has(p)){k=M.get(p);break;}}}catch(e){}M.set(o,k||ad.get(b.s.i*2+b.h)||ad.get(b.s.i*2+1-b.h)||key(b));}
 B.__fl=M;B.__flT=RT+10;return M;}
function hrFlatKey(o){const s=o&&o.spec,hs=s&&s.homeShared;if(typeof hs!=='string'||hs[0]!=='b'||!s.home)return null;const B=BLD.byId.get(+hs.slice(1));if(!B||B.k!=='tower'||B.stage<5)return null;
 let k=hrFlats(B).get(o);if(k===undefined&&RT>(B.__flN||0)){B.__flN=RT+1;B.__flT=0;k=hrFlats(B).get(o);}return k||null;}
function hrFlatOf(o){const k=hrFlatKey(o);if(!k)return null;const a=k.split('.'),B=BLD.byId.get(+a[0].slice(1)),s=hrSegs()[+a[1]];return B&&s?{B,s,h:+a[2],key:k}:null;}
/* where a household gathers: at the foot of its beds; where the lift or the front wall leaves no room there, behind the beds or beside them */
function hrFlatSpot(F,L){const s=F.s,B=F.B;let lo=1e9,hi=-1e9;for(const q of L){const b=hrBed(q,B);if(b&&b.s===s){lo=Math.min(lo,b.lx);hi=Math.max(hi,b.lx);}}
 const whole=lo<s.cx-.1&&hi>s.cx+.1,hx=whole?s.cx:s.cx+(F.h?.78:-.78);
 if(s.z>0)return [s.cx+(s.cx<0?2.1:-2.1),s.z-(whole?.8:F.h?.3:1.3)];
 if(s.cx===0&&s.z>-.8)return [hx,s.z-3];return [hx,s.z+1.5];}
function hrOffBeds(f,x,z){for(const q of hrBeds(f))if(x>q.x0-.2&&x<q.x1+.2&&z>q.z0-.2&&z<q.z1+.2){const a=q.z0-.25,b=q.z1+.25;return [x,z-a<b-z&&a>-5.6?a:b];}return [x,z];}   // a spot to stand on is not in a bed: before its head or its foot, then
{const _rk=rtnKey;rtnKey=function(o){if(HR.list.length){const k=hrFlatKey(o);if(k)return k;}return _rk.apply(this,arguments);};}
{const _fg=rtnFamGo;rtnFamGo=function(o){try{const F=HR.list.length&&!isBaby(o)&&hrFlatOf(o);if(F){const l=o.life,H=rtnFam(o),S=rtnScene(o,F.key,H);if(S&&S.k!=='out'){if(S.k==='tv')S.k='sit';
     l.with=null;l.sub=null;l.haul=null;l.fs=null;l.tvs=null;const i=rtnTake(S,o,0),n=Math.max(3,H.length+1),a=i/n*TAU,c=hrFlatSpot(F,H.concat(o)),r=n>3?.6:.44,q=hrOffBeds(F.s.f,c[0]+Math.sin(a)*r,c[1]+Math.cos(a)*r),f=bldWorld(F.B,c[0],c[1]),wt=rtnWith(o,H.filter(q=>!lwIn(q))),what=rtnWhat(S,o),
      w=fltScene(o,F,S,what)||bldWorld(F.B,q[0],q[1]);                 // (a chair, the sofa, the rug, a window; with everything taken, at the foot of their beds)
     l.act='fam';l.stage='go';l.fs=S;l.fi=i;l.fl=what+wt;plcFace(o,f.x,f.z);const far=Math.hypot(w.x-o.g.position.x,w.z-o.g.position.z)>6;
     plcGo(o,w.x,w.z,far?(S.k==='meal'?'going home to eat':'going home')+(H.length&&!isKid(o)?' to the family':''):l.fl,false);return;}}}catch(e){softErr('flat hour',e);}return _fg.apply(this,arguments);};}
/* a flat has no doorstep, no dirt and no firewood */
const HR_SAY=[['playing in front of the house','playing at home'],['sitting in front of the house','sitting at home'],['sweeping the doorstep','sweeping the floor at home'],['stacking firewood at home','tidying up at home'],['whittling on the doorstep','whittling by the window'],['drawing in the dirt at home','drawing at home']];
{const _rw=rtnWhat;rtnWhat=function(S,o){let t=_rw.apply(this,arguments);try{if(HR.list.length&&typeof t==='string'&&o&&hrFlatKey(o))for(const q of HR_SAY)if(t===q[0]){t=q[1];break;}}catch(e){}return t;};}
/* nobody strikes up a talk with somebody who stands a floor above or below them */
{const _pl=cvPlan;cvPlan=function(a,b,f,r,bed){try{if(bed&&HR.up.size&&hrLvl(a)!==hrLvl(b)){CONV.next=RT+8;return;}}catch(e){}return _pl.apply(this,arguments);};}
/* two who are to talk and stand on different floors: the one who goes over takes the lift first. Nothing is said through a ceiling */
function hrMeetAt(a,b){const P=cvP(b),A=cvP(a),Bb=!cvJ(b)&&b.__rise&&BLD.byId.get(b.__rise.id),Ba=a.__rise&&BLD.byId.get(a.__rise.id);let dx=0,dz=0;
 if(Bb){const c=bldWorld(Bb,0,(HR.ZL-Bb.hd)/2);dx=c.x-P.x;dz=c.z-P.z;}else if(Ba){dx=P.x-Ba.x;dz=P.z-Ba.z;}else{dx=A.x-P.x;dz=A.z-P.z;}
 const n=Math.hypot(dx,dz);if(n<.2){dx=1;dz=0;}else{dx/=n;dz/=n;}return [P.x+dx*1.15,P.z+dz*1.15];}
{const _pt=cvPlanTick;cvPlanTick=function(){const p=CONV.plan;
  try{if(p&&!p.bed&&HR.up.size&&!cvJ(p.a)&&hrLvl(p.a)!==hrLvl(p.b)&&cvReady()&&cvFreeNow(p.a)&&cvFreeNow(p.b)){
    if(!p.__hr)p.__hr=RT;if(RT-p.__hr>32||(hrLow(p.a)&&hrLvl(p.b))){CONV.log.push([Math.round(RT),'apart','floor']);cvClear();CONV.next=RT+(hrLow(p.a)?3:8);return;}
    p.met=false;p.go=true;p.t=Math.max(p.t,RT-12);const a=p.a,l=a.life,w=cvJ(p.b)?null:p.b;
    if(w){const q=w.life;if(q&&q.stage==='do')q.until=Math.max(q.until||0,T+3);else if(q&&q.stage==='go'&&cvDist(a,w)<16){w.target=null;q.stage='do';q.act='social';w.moving=false;q.label='waiting for '+cvName(a);q.until=T+8;w.lifeAnim='idle';}}
    const sa=a.__rise,sb=w&&w.__rise,Bt=sa&&sb&&sa.id===sb.id&&sa.f&&sb.f?BLD.byId.get(sa.id):null,la=Bt?bldLocal(Bt,a.g.position.x,a.g.position.z):null,door=!!la&&la[0]*la[0]+(la[1]-HR_LZ)*(la[1]-HR_LZ)<.8;
    if(door)sa.f=sb.f;                                                                                           // at the lift's door: up or down they go
    if(door||!(l.act==='social'&&l.stage==='go'&&(a.target||a.moving))){const m=hrMeetAt(a,p.b),by=!door&&la&&(a.g.position.x-m[0])**2+(a.g.position.z-m[1])**2<2.3,g=by?bldWorld(Bt,0,HR_LZ):null;   // (by the spot, on the wrong floor: to the lift first)
     npcLeave(a);if(a.seated)a.seated=false;l.act='social';l.with=w;l.stage='go';l.label='going over to '+cvName(p.b);l.until=T+30;npcGo(a,g?g.x:m[0],g?g.z:m[1]);}
    else if(l.with!==w)l.with=w;
    return;}}catch(e){}
  return _pt.apply(this,arguments);};}
/* nobody is pushed aside by somebody who stands on another floor */
{const _sep=npcSeparate;npcSeparate=function(o){const st=o&&o.__rise;if(!st||!st.f)return _sep.apply(this,arguments);if(o.__pair||o.carried)return;const p=o.g.position;
  for(const q of nearPeople(p.x,p.z)){if(q===o||!q.alive||!q.person||q.held||q.air||q.seated||q.dying>0)continue;const t=q.__rise;if(!t||t.f!==st.f||t.id!==st.id)continue;const qp=q.g.position,dx=p.x-qp.x,dz=p.z-qp.z,d=Math.hypot(dx,dz);if(d<.55&&d>1e-4){const k=(.55-d)/d*.35;p.x+=dx*k;p.z+=dz*k;}}};}

/* ---------- once a second ---------- */
function hrTop(B){if(B.stage>=5)return HR.L0+HR.NF*HR.FH+12;const n=Math.round((B.how||0)*3);return n<7?17:n<11?29:41;}
function hrSecond(){const L=hrList(),ph=routine().ph;
 // a thousand people: said once
 if(RT>HR.t5){HR.t5=RT+5;const m=bldMem();if(!m.hrOn&&running&&hrPop()>=HR.pop){m.hrOn=1;saveSoon();const t='A thousand people live here now. There is talk in the village of building upward.';try{drama(t,true,'🏙️');addMajor('The village grew to a thousand people.');}catch(e){}if(here())try{note('🏙️ '+t);}catch(e){}
   try{reactAI('The village has just grown to a thousand people. It is a town now, bigger than anything he ever imagined, and the builders are talking about towers. How does he feel about it?',2,true);}catch(e){}}}
 // whoever is drawn upstairs and is not there any more comes down
 for(const o of [...HR.up]){const st=o.__rise,B=st&&BLD.byId.get(st.id);if(!st||!B||B.stage<5||!o.g.parent||o.held||!hrUp(B,o.g.position.x,o.g.position.z))hrDown(o);}
 for(const B of L){
  // an animal or a thing that got in behind the lift wall is put out at the door; one that wants to go up waits in the lobby
  for(const o of OBJ.list){if(o.person||!o.alive||!o.g||o.held||o.air||o.carried||o.oheld||o.oair)continue;const p=o.g.position;if((p.x-B.x)**2+(p.z-B.z)**2>B.R*B.R||!bldInside(B,p.x,p.z,0))continue;if(hrUp(B,p.x,p.z))hrOut(B,o);else if(o.target&&hrUp(B,o.target.x,o.target.z))o.target=null;}}
 // and so is he
 try{if(L.length&&KS.mode==='normal'&&!KS.riding&&!S.dead){const B=hrAt(KS.pos.x,KS.pos.z);if(B&&hrUp(B,KS.pos.x,KS.pos.z)){const w=bldWorld(B,0,HR_FZ+.7);KS.pos.x=w.x;KS.pos.z=w.z;}}}catch(e){}
 // empty flats fill up, a few households at a time
 if(L.length&&RT>HR.mvT&&ph!=='night'){HR.mvT=RT+20;
  try{let ch=hrKin(L),c=null;for(const B of L){if(!bldResidents(B).length)continue;c=c||bldCtx();const U=hrTaken(B);ch+=hrPairs(B,U);ch+=hrKids(B,c,U);}if(ch){COL.t=-1;try{homeBabies();}catch(e){}saveSoon();}}catch(e){softErr('tower families',e);}
  for(const B of L){if(hrRoom(B)<2)continue;const n=hrMoveIn(B,3);if(n.fam){if(here())try{drama(n.who.slice(0,3).join(', ')+(n.fam>1?' and their households':'')+' moved into the tower.',true,'🏙️');}catch(e){}break;}}}}
{const _bs=bldSecond;bldSecond=function(){const r=_bs.apply(this,arguments);try{if(BLD.ready)hrSecond();}catch(e){softErr('tower tick',e);}return r;};}

/* ---------- the camera: looked at from outside, into from near by, and from close up into one storey, with those above it lifted off ---------- */
function hrAlpha(m,v,cast){const x=m.material;if(v<.99){if(!x.transparent){x.transparent=true;x.needsUpdate=true;}x.opacity=v;x.depthWrite=v>.6;m.castShadow=cast&&v>.6;}else if(x.transparent){x.transparent=false;x.opacity=1;x.depthWrite=true;x.needsUpdate=true;m.castShadow=cast;}}
/* sh: how solid the shell is. lev: -1 every storey, -2 none, else the storeys up to that one */
function hrCutOne(B,sh,lev){const fin=B.stage>=5;let shut=sh===1&&fin;
 for(const m of B.parts){const U=m.userData,c=U.cls;let w,cast;if(c==='in'){if(fin)continue;w=lev===-2?.14:1;cast=true;}else{if(U.s<2)continue;w=sh;cast=c!=='glass';}
  const cur=U.a==null?1:U.a;if(cur===w)continue;const nx=cur+(w-cur)*.45,v=Math.abs(nx-w)<.03?w:nx;U.a=v;if(v!==w&&c!=='in')shut=false;if(!U.own&&c!=='glass'){m.material=m.material.clone();U.own=1;}hrAlpha(m,v,cast);if(fin&&m.visible!==v>.01)m.visible=v>.01;}
 if(fin)hrShut(B,shut?1:0,lev);}
/* once its walls are solid again nothing of the floors behind them is drawn, and nobody up there either: their furniture and every body in it were drawn for nobody. Who is at home is seen at the windows.
   The hall on the ground, which one can look into by the door, stays. Storeys above the one looked at are not there either, and where a tower is glass it is empty glass */
function hrShut(B,on,lev){B.__shut=on;for(const m of B.parts){const U=m.userData;if(U.cls!=='in'||!(U.u>9.005)||B.stage<5)continue;const f=Math.round((U.u-9)*100)-1,v=lev!==-2&&!(on&&f>0)&&!(lev>=0&&f>lev);if(m.visible!==v)m.visible=v;}}
/* where a line of sight enters and leaves a tower (p: how much wider than its walls it counts) */
function hrBox(B,O,V,p){const dx=O.x-B.x,dz=O.z-B.z,o=[dx*B.cos-dz*B.sin,O.y-B.y,dx*B.sin+dz*B.cos],v=[V.x*B.cos-V.z*B.sin,V.y,V.x*B.sin+V.z*B.cos],lo=[-B.hw-p,0,-B.hd-p],hi=[B.hw+p,HR.L0+HR.NF*HR.FH+3+p,B.hd+p];let a=-1e9,b=1e9;
 for(let i=0;i<3;i++){if(Math.abs(v[i])<1e-6){if(o[i]<lo[i]||o[i]>hi[i])return null;continue;}let s=(lo[i]-o[i])/v[i],e=(hi[i]-o[i])/v[i];if(s>e){const q=s;s=e;e=q;}if(s>a)a=s;if(e<b)b=e;}
 return a<=b&&b>0?[a,b]:null;}
/* how far a point is from a tower's walls and roof */
function hrDist(B,p){const dx=p.x-B.x,dz=p.z-B.z;return Math.hypot(Math.max(Math.abs(dx*B.cos-dz*B.sin)-B.hw,0),Math.max(Math.abs(dx*B.sin+dz*B.cos)-B.hd,0),Math.max(p.y-B.y-HR.L0-HR.NF*HR.FH-3,0));}
/* the storey whose people stand at this height */
function hrLevAt(B,y){const h=y-B.y;return h<2.95?0:clamp(Math.round((h-HR.L0-1.03)/HR.FH)+1,1,HR.NF);}
/* the storey one looks down into from this height (half a step up or down does not change it back and forth) */
function hrUnder(B,y){const g=(y-B.y-2.2-hrFy(1))/HR.FH+1,v=B.__lv;return v>=1&&Math.abs(g-v-.5)<.62?v:clamp(Math.floor(g),1,HR.NF);}
/* is the view on somebody, or at a spot it was brought to? Then whatever stands before them turns to glass */
function hrOnWho(t){if(SNS.fol||CAM17.go||QB.k||CARRY.on)return true;const p=KS.pos;if((t.x-p.x)**2+(t.z-p.z)**2<9)return true;const s=HR.spot;if(s){if((t.x-s.x)**2+(t.z-s.z)**2<16)return true;HR.spot=null;}return !!HR.look;}
/* From afar a tower is a house like any other, with its people behind the windows. From near its walls open, and every storey shows who is at home; closer still the storeys above the one looked at are lifted off like the lid
   of a dolls' house. It turns to glass only when it stands before somebody, or before another tower one is looking into. (It used to do so for whoever aimed at it as well: what the view is tied to is a spot on the ground,
   and behind a tower there is always some ground. A hundred people were at home, and whoever came closer saw a pane of glass and then the sea) */
const HR_CUT={open:28,near:12,d:new THREE.Vector3(),e:new THREE.Vector3()};
function hrCut(){const cam=camera.position,tg=controls.target,off=CAVE.on||DRM.on,lk=HR.look,ls=lk&&lk.o.__rise,E=HR.eye,who=hrOnWho(tg),d=HR_CUT.d.copy(tg).sub(cam),D=d.length()||1;d.divideScalar(D);
 let hb=null,hq=null,hn=1e9;if(!off)for(const B of BLD.list){if(B.k!=='tower'||!B.g||B.stage<5||bldInside(B,cam.x,cam.z,.6)&&cam.y<B.y+hrTop(B))continue;const q=hrBox(B,cam,d,B.__cw?.8:0);if(q&&q[0]>0&&q[0]<hn){hn=q[0];hq=q;hb=B;}}            // the tower in the middle of the picture
 for(const B of BLD.list){if(B.k!=='tower'||!B.g||B.stage<2)continue;let sh=1,lev=-1;
  if(!off){const hy=B.__cw?1.15:1,l=bldLocal(B,tg.x,tg.z),tin=Math.abs(l[0])<B.hw&&Math.abs(l[1])<B.hd,at=E&&E.id===B.id||ls&&ls.id===B.id||Math.hypot(tg.x-B.x,tg.z-B.z)<(B.hw+1.4)*hy,inn=bldInside(B,cam.x,cam.z,.6)&&cam.y<B.y+hrTop(B);
   let q=null;const way=!tin&&(who||E&&E.id!==B.id)&&!(E&&E.id===B.id)&&(q=hrBox(B,cam,d,B.__lv===-2?1.6:1))&&q[0]<D;
   if(way){sh=.14;lev=-2;}
   else if(inn&&!at){if(cam.y-B.y<HR.L0+.8||B.stage<5){sh=.14;lev=-2;}else{sh=0;lev=hrUnder(B,cam.y);}}      // (on the way through it, over the land: the storey under the eye stays, with whoever is at home there)
   else if(B.stage<5){if(at&&D<30*hy)sh=.14;}
   else if(at||hb===B){const w=hrDist(B,cam),el=Math.asin(clamp(-d.y,-1,1));if(w<HR_CUT.open*hy){sh=.14;
      if(w<(HR_CUT.near+15*smooth(.55,.95,el))*(B.__lv>=0?1.25:1)){sh=0;if(ls&&ls.id===B.id&&ls.f)lev=ls.f;else if(E&&E.id===B.id)lev=E.f;else{const y=tin?tg.y:hb===B?cam.y+d.y*(hn+Math.min(2.5,(hq[1]-hq[0])/2)):B.y+1;lev=hrLevAt(B,y);if(B.__lv>=0&&Math.abs(y-B.y-1-(B.__lv?hrFy(B.__lv):0))<(B.__lv?1.75:2.3))lev=B.__lv;if(!tin&&cam.y-B.y>HR.L0+.8)lev=Math.max(lev,hrUnder(B,cam.y));}}}}}                                                     // (half a step over the edge of a storey does not change it back and forth)
  B.__cw=sh<1;B.__lv=lev;hrCutOne(B,sh,lev);}}
/* somebody (or something) on a storey that is see-through just now is not left hanging in the air */
function hrAbove(o,t){t=t||o.__rise;if(!t||!t.f)return false;const B=BLD.byId.get(t.id),v=B&&B.__lv!=null?B.__lv:-1;return v===-2||v>=0&&t.f>v||!!(B&&B.__shut);}
{const _bc=bldCut;bldCut=function(){const due=RT>=BLD.cutT,H=[];for(const B of BLD.list)if(B.k==='tower'&&B.g){H.push(B,B.g);B.g=null;}try{_bc.apply(this,arguments);}finally{for(let i=0;i<H.length;i+=2)H[i].g=H[i+1];}
  if(due&&H.length)try{hrCut();}catch(e){if(!HR.badC){HR.badC=1;softErr('tower cut',e);}}};}

/* ---------- what the card and the list say ---------- */
{const _bi=bldInfo;bldInfo=function(B){const I=_bi.apply(this,arguments);try{if(B.k==='tower'){if(B.stage>=5){const R=bldResidents(B),U=hrTaken(B);let fl=0,up=0;for(const u of U){if(u[0]||u[1])fl++;if(u[2]||u[3])fl++;}for(const o of R)if(hrUp(B,o.g.position.x,o.g.position.z))up++;
     I.l=I.l.filter(t=>!/^Inside now:/.test(t));I.l.splice(1,0,R.length?R.length+' people live here, in '+fl+' flat'+(fl===1?'':'s')+'. '+(up?up+(up===1?' is':' are')+' upstairs now.':'Nobody is upstairs just now.'):'Nobody has moved in yet.');const free=hrRoom(B)/2;if(free>=1)I.l.push(free===1?'One flat is still empty.':free+' flats are still empty.');}
    else{const n=Math.round((B.how||0)*3)-3;I.l.push(n<0?'The ground is still being dug.':n===0?'The steel of the lobby is up.':'The steel is up to floor '+Math.min(HR.NF,n)+' of '+HR.NF+'.');}}}catch(e){}return I;};}
{const _ask=bldAsk;bldAsk=function(kind){if(kind==='tower'&&!hrOpen()){bldTell('🏙️ A tower needs a village of a thousand. '+hrPop()+' people live here now.');return false;}return _ask.apply(this,arguments);};}
{const _sh=bldSheet;bldSheet=function(){const r=_sh.apply(this,arguments);try{const b=document.querySelector('#bldPick .g button[data-k="tower"]');if(b&&!hrOpen()){b.classList.add('off');const s=b.querySelector('small');if(s)s.textContent='at 1,000 people';}}catch(e){}return r;};}
setTimeout(()=>{try{Object.assign(window.__JOB,{HR,hrSegs,hrSegAt,hrAt,hrUp,hrPop,hrOpen,hrList,hrMoveIn,hrTaken,hrRoom,hrFams,hrRemesh,hrHomeF,hrFy,hrCut,hrFlats,hrFlatKey,hrFlatOf,hrFlatSpot,hrBed,hrKids,hrPairs,hrKin,hrMay,hrPut,hrAlone,hrMeetAt,hrLvl,hrBeds,hrRound,hrHit,HR_CUT,hrBox,hrDist,hrLevAt,hrUnder,hrOnWho});}catch(e){}},0);
