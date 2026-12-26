/* ================= 47: things to look at =================
   1. a sausage cart and a drinks stand outside the stadium;  2. a desk and a luggage cart at the door of the tower;
   3. a ticket stand in the movie theater and the auditorium;  4. what the new trades carry in their hands.
   1 to 3 are part of their building: they move with it, are gone with it, and are built from the same few boxes and the same paint, so they cost no extra drawing.
   What stands outside is solid like everything else that is built (29-solid looks at it by itself). ================= */

/* ---------- things that belong to a building ---------- */
function moAdd(kind,fn){const K=BK[kind];if(!K)return;const f=K.make;K.make=function(k,B){const r=f.apply(this,arguments);try{fn(k,B,{s:5,c:'in'});}catch(e){softErr('models '+kind,e);}return r;};}
const moO=(I,o)=>Object.assign({},I,o);
/* a wheel standing up, its axle along x (or along z) */
function moWheel(k,r,x,y,z,I,alongZ){const t=alongZ?{rx:Math.PI/2}:{rz:Math.PI/2};k.cyl(r,r,.07,x,y-.035,z,'#4a3524',moO(I,Object.assign({seg:12},t)));k.cyl(r*.7,r*.7,.09,x,y-.045,z,'#8a6844',moO(I,Object.assign({seg:12},t)));k.cyl(r*.2,r*.2,.13,x,y-.065,z,BC.iron,moO(I,Object.assign({seg:7},t)));}
/* a cloth roof on two poles, in broad panels; the front edge hangs a little */
function moCloth(k,x,y,z,w,d,cols,I){const n=4,q=w/n;for(let i=0;i<n;i++){const c=cols[i%2],X=x-w/2+(i+.5)*q;k.box(q,.05,d,X,y,z,c,moO(I,{rx:.16,flat:1}));k.box(q,.17,.05,X,y-.2,z+d/2-.02,c,moO(I,{flat:1}));}}

/* ---------- 1. outside the stadium: the cart with the grill, and the drinks ---------- */
/* is the ground there level enough to put something down? the height of it (the middle; what stands there goes a little way into the slope), or null */
function moGround(B,x,z,w,d){let lo=1e9,hi=-1e9;for(const a of [-1,1])for(const b of [-1,1]){const p=bldWorld(B,x+a*w/2,z+b*d/2),y=BLD.h0(p.x,p.z)-B.y;lo=Math.min(lo,y);hi=Math.max(hi,y);}return hi-lo>.6||hi>.4||lo<-1.8?null:(lo+hi)/2;}
moAdd('stadium',(k,B,I)=>{const z=B.hd+1.98;let x=3.25,y=moGround(B,x,z,1.7,.8);
 if(y!=null){const red='#b5403a',cr='#f3e6c8',st='#8d9297';
  k.box(1.5,.42,.62,x,y+.4,z,red,I);k.box(1.6,.07,.74,x,y+.82,z,cr,I);k.box(1.5,.1,.03,x,y+.56,z+.32,cr,I);for(const s of [-1,1])moWheel(k,.27,x+s*.42,y+.27,z+.36,I,1);k.box(.07,.72,.07,x-.62,y-.3,z-.24,BC.post,I);k.box(.07,.72,.07,x+.62,y-.3,z-.24,BC.post,I);
  // the grill, the coals, what is on it
  k.box(.74,.14,.5,x-.3,y+.89,z,'#3a3d42',I);k.box(.64,.03,.4,x-.3,y+1.02,z,'#d8622c',moO(I,{flat:1}));for(let i=0;i<4;i++)k.cyl(.042,.042,.32,x-.54+i*.16,y+.93,z+(i%2?.02:-.03),i%2?'#8a4526':'#a8582f',moO(I,{seg:7,rx:Math.PI/2}));
  // rolls in a box, mustard and the red one
  k.box(.42,.12,.34,x+.36,y+.89,z-.08,BC.wood,I);for(let i=0;i<3;i++)k.sph(.09,x+.24+i*.12,y+1.03,z-.08,i%2?'#d9a45c':'#c98f4a',moO(I,{seg:7}));k.cyl(.045,.055,.17,x+.42,y+.89,z+.23,'#e0b030',moO(I,{seg:7}));k.cyl(.045,.055,.17,x+.56,y+.89,z+.23,'#a8302a',moO(I,{seg:7}));
  for(const s of [-1,1])k.box(.055,1.32,.055,x+s*.74,y+.85,z-.26,BC.post,I);moCloth(k,x,y+2.14,z+.04,1.72,1.0,[red,cr],I);
  // a big sausage on the roof, so that it can be found from the far side of the village
  k.cyl(.11,.11,.62,x,y+2.15,z+.04,'#a8582f',moO(I,{seg:8,rz:Math.PI/2}));for(const s of [-1,1])k.sph(.11,x+s*.31,y+2.46,z+.04,'#a8582f',moO(I,{seg:8}));}
 x=-3.25;y=moGround(B,x,z,1.6,.8);
 if(y!=null){const bl='#3f6f8a',cr='#f3e6c8';
  k.box(1.5,1.08,.5,x,y-.3,z,BC.plank,I);k.box(1.62,.07,.64,x,y+.78,z,BC.wood,I);k.box(1.1,.4,.03,x,y+.2,z+.26,bl,I);
  k.cyl(.2,.2,.56,x-.4,y+.77,z-.02,BC.wood,moO(I,{seg:10,rx:Math.PI/2}));for(const s of [-1,1])k.cyl(.21,.21,.05,x-.4,y+1.025,z-.02+s*.17,BC.iron,moO(I,{seg:10,rx:Math.PI/2}));k.box(.4,.07,.3,x-.4,y+.85,z-.02,BC.post,I);k.box(.05,.05,.14,x-.4,y+.95,z+.32,'#d8a83a',I);
  for(let i=0;i<3;i++)k.cyl(.065,.055,.15,x+.12+i*.19,y+.85,z+(i%2?.12:-.02),i===1?'#b5533c':cr,moO(I,{seg:8}));for(const s of [-1,1])k.box(.055,1.4,.055,x+s*.72,y+.8,z-.24,BC.post,I);moCloth(k,x,y+2.14,z+.04,1.72,1.0,[bl,cr],I);}});
/* nothing is planted where they stand: the bushes that are put down by chance keep away from there */
{const _dp=diskPointR;diskPointR=function(){let p=null;for(let i=0;i<6;i++){p=_dp.apply(this,arguments);let ok=true;for(const B of BLD.list){if(B.k!=='stadium'&&B.k!=='tower')continue;const dx=p[0]-B.x,dz=p[1]-B.z;if(dx*dx+dz*dz>260)continue;const lx=dx*B.cos-dz*B.sin,lz=dx*B.sin+dz*B.cos;if(Math.abs(lx)<4.8&&lz>B.hd&&lz<B.hd+3.2){ok=false;break;}}if(ok)break;}return p;};}

/* ---------- 2. at the door of the tower: the doorman's desk, and the cart for the luggage ---------- */
moAdd('tower',(k,B,I)=>{const z=B.hd+1.72;let x=2.6,y=moGround(B,x,z,.7,.5);
 if(y!=null){const w='#5a3a28',g='#d8a83a';k.box(.62,.29,.46,x,y-.2,z,'#3d2a1e',I);k.box(.5,.92,.34,x,y+.09,z,w,I);k.box(.34,.5,.03,x,y+.3,z+.175,'#7a5236',I);k.box(.7,.06,.54,x,y+1.03,z,w,moO(I,{rx:-.2}));k.box(.42,.035,.32,x-.06,y+1.085,z,'#f2ead6',moO(I,{rx:-.2,flat:1}));
  k.cyl(.065,.075,.05,x+.26,y+1.1,z+.1,g,moO(I,{seg:9}));k.sph(.055,x+.26,y+1.16,z+.1,g,moO(I,{seg:8}));
  k.cyl(.11,.09,.5,x+.5,y,z-.02,'#3f5f5a',moO(I,{seg:9}));k.cyl(.022,.022,.85,x+.47,y+.06,z,'#2f2b30',moO(I,{seg:5,rz:.1}));k.cyl(.022,.022,.8,x+.53,y+.06,z-.04,'#7a2f3a',moO(I,{seg:5,rz:-.12}));}
 x=-2.75;y=moGround(B,x,z,1,.6);
 if(y!=null){const g='#c79a3a';k.box(1.0,.07,.56,x,y+.19,z,'#7a2f3a',I);for(const a of [-1,1])for(const b of [-1,1])k.sph(.08,x+a*.4,y+.09,z+b*.2,'#2f2b30',moO(I,{seg:7}));for(const s of [-1,1]){k.box(.05,1.15,.05,x+s*.46,y+.24,z,g,I);}k.box(.97,.05,.05,x,y+1.37,z,g,I);
  k.box(.52,.36,.24,x-.1,y+.26,z-.08,'#7a4a2e',I);k.box(.55,.05,.26,x-.1,y+.42,z-.08,'#d8b878',I);k.box(.4,.24,.3,x-.06,y+.62,z-.06,'#3f6a6a',I);k.box(.14,.05,.05,x-.06,y+.86,z-.06,'#2f2b30',I);k.cyl(.15,.15,.18,x+.3,y+.26,z+.06,'#e0cfa8',moO(I,{seg:10}));}});

/* ---------- 3. where the tickets are torn ---------- */
function moTickets(k,x,z,wood,I){const g='#d8a83a';k.box(.44,.07,.38,x,.0,z,'#3a2a2e',I);k.box(.34,.86,.28,x,.07,z,wood,I);k.box(.5,.06,.42,x,.93,z,g,I);k.box(.2,.2,.18,x-.1,.99,z,'#2f2b30',I);k.cyl(.085,.085,.07,x+.12,.99,z+.02,'#d85a4a',moO(I,{seg:10}));k.box(.26,.34,.03,x,.36,z-.15,'#f3e6c8',moO(I,{flat:1}));}
moAdd('cinema',(k,B,I)=>moTickets(k,2.05,B.hd-.5,'#93384a',I));
moAdd('hall',(k,B,I)=>moTickets(k,2.75,B.hd-.42,'#3f6a6a',I));

/* ---------- 4. in the hand ----------
   one shape each, made once and shared by everybody who carries one (the old tray was five) */
const MO_G={},MO_P={
 plates(k,I){k.cyl(.19,.17,.025,0,.03,.15,BC.wood,moO(I,{seg:12}));k.cyl(.085,.055,.025,-.07,.055,.1,'#efe8da',moO(I,{seg:10}));k.sph(.05,-.07,.085,.1,'#b5653a',moO(I,{seg:7}));k.cyl(.085,.055,.025,.06,.055,.22,'#efe8da',moO(I,{seg:10}));k.sph(.05,.06,.085,.22,'#7f9a48',moO(I,{seg:7}));k.cyl(.035,.03,.1,.09,.055,.08,'#b5533c',moO(I,{seg:7}));},
 sausages(k,I){k.box(.3,.02,.42,0,.03,.14,'#b5403a',I);for(const s of [-1,1])k.box(.02,.05,.42,s*.15,.03,.14,'#f3e6c8',I);for(let i=0;i<3;i++){const z=.01+i*.13;k.sph(.055,-.04,.085,z,'#d9a45c',moO(I,{seg:7}));k.sph(.055,.04,.085,z,'#d9a45c',moO(I,{seg:7}));k.cyl(.028,.028,.2,0,.02,z,'#9a4d2a',moO(I,{seg:7,rz:Math.PI/2}));}},
 clipboard(k,I){k.box(.24,.02,.32,0,.03,.12,BC.wood,I);k.box(.2,.012,.26,0,.048,.1,'#f2ead6',moO(I,{flat:1}));k.box(.1,.03,.04,0,.05,.255,'#8d9297',I);},
 ledger(k,I){k.box(.21,.05,.29,0,.02,.1,'#f2ead6',I);k.box(.23,.014,.31,0,.07,.1,'#2f5a52',I);k.box(.23,.014,.31,0,.006,.1,'#2f5a52',I);k.box(.02,.078,.31,-.11,.006,.1,'#26483f',I);k.box(.1,.006,.08,.0,.084,.12,'#d8a83a',moO(I,{flat:1}));}};
function moGeo(kind){if(MO_G[kind])return MO_G[kind];const k=bldKit(hashStr(kind));MO_P[kind](k,{s:5,c:'in'});const b=k.bk.values().next().value,g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(b.pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(b.nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(b.col,3));g.computeBoundingSphere();return MO_G[kind]=g;}
{const _mp=makeProp;makeProp=function(kind){if(!MO_P[kind])return _mp.apply(this,arguments);const g=new THREE.Group(),m=new THREE.Mesh(moGeo(kind),bldMat('wall'));m.castShadow=true;g.add(m);return g;};}
for(const [r,p] of [['waiter','plates'],['vendor','sausages'],['foreman','clipboard'],['accountant','ledger']])if(PS_JOB[r])PS_JOB[r].jp=p;
