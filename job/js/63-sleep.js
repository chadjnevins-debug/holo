/* ================= sleep =================
   People used to sleep the way they fall down dead: flat on the ground, arms flung out, hat and boots on, on top of the covers; in a tent half of them stuck out
   through the cloth, and the second child of a house lay in the air beside the small bed.
   Now everybody has a place of their own to sleep in - a side of the big bed, the small bed, a mat on the floor - lies down in it properly, on the back or curled up
   on one side, breathes, wears no hat, and has a blanket over them. A tent is as large as the family in it, and a baby's crib stands inside, not out in the yard. */
const SLP={on:true,ok:0,bad:0,t:0,tI:0,tF:0,rr:0,S:new Map(),fk:new Map(),fkT:-1,hs:new Map(),im:null,mv:[],n:0,sg:0,lg:new Set(),dg:0,pu:0,up:[],gs:new Map(),ob:new WeakMap(),ft:new WeakMap(),J:{on:0,t0:-9,ps:-9,up:-9,pose:'back',pl:null,plT:0,down:-9,w:null,wT:-1,sp:null}};
const SLP_P={back:{p:[.0028,.5462,.0886],q:{pelvis:[.0495,0,0,.9988],spine_01:[-.0647,0,0,.9979],spine_02:[.03,.0001,.0002,.9995],spine_03:[.1069,.0003,.0002,.9943],neck_01:[-.0365,-.0003,-.0002,.9993],Head:[-.0068,.157,-.007,.9875],clavicle_l:[-.6268,-.2972,-.4339,.5748],upperarm_l:[-.1079,.5307,-.7493,.3749],lowerarm_l:[.2341,-.0489,.1599,-.9684],hand_l:[0,0,0,1],thigh_l:[.9996,.0212,-.0037,.0185],calf_l:[.0025,-.189,.0005,.982],foot_l:[-.2561,.0635,-.0166,.9644],clavicle_r:[-.6356,.3105,.3296,.6253],upperarm_r:[.1669,.5288,-.7694,-.3044],lowerarm_r:[-.1759,.0552,.0984,.9733],hand_r:[0,0,0,1],thigh_r:[.9942,-.0343,.0064,.1015],calf_r:[.1592,.2973,-.0504,.9401],foot_r:[-.3651,-.248,-.028,.8969]},b:{spine_03:[.1208,.0003,.0003,.9927],neck_01:[-.0504,-.0003,-.0002,.9987]}},left:{p:[.0028,.5992,.1836],q:{pelvis:[.0396,.6011,-.0298,.7977],spine_01:[-.0066,.0342,-.0201,.9992],spine_02:[.0886,.0001,-.0166,.9959],spine_03:[.1651,-.002,-.0164,.9861],neck_01:[-.1004,-.0017,-.0218,.9947],Head:[.1109,.0183,.0059,.9936],clavicle_l:[-.6268,-.2972,-.4339,.5748],upperarm_l:[.2885,.1416,-.7935,.5168],lowerarm_l:[.7967,-.0673,.1311,.5861],hand_l:[.0756,-.035,-.0429,.9956],thigh_l:[.8494,.1753,-.0388,.4962],calf_l:[.7496,-.0438,.0603,.6577],foot_l:[-.2561,.0635,-.0166,.9644],clavicle_r:[-.6356,.3105,.3296,.6253],upperarm_r:[-.0047,-.0597,.9637,.2603],lowerarm_r:[.2113,.2114,.3003,.9058],hand_r:[-.014,.3305,-.0426,.9427],thigh_r:[.7548,.1235,.0349,.6433],calf_r:[.744,.1601,.4129,.5004],foot_r:[-.3651,-.248,-.028,.8969]},b:{spine_03:[.1533,-.0019,-.0138,.9881],neck_01:[-.0885,-.0015,-.0244,.9958]}},right:{p:[.0028,.5992,.1836],q:{pelvis:[.0396,-.6011,.0298,.7977],spine_01:[-.0066,-.0342,.0201,.9992],spine_02:[.0886,.0001,.0171,.9959],spine_03:[.165,.0026,.017,.9861],neck_01:[-.1004,.0012,.0214,.9947],Head:[.1104,.0173,.0299,.9933],clavicle_l:[-.6268,-.2972,-.4339,.5748],upperarm_l:[.0826,.0891,-.9418,.3134],lowerarm_l:[.2636,-.0983,-.2789,.9182],hand_l:[.0756,-.035,-.0429,.9956],thigh_l:[.8052,-.1264,-.0184,.5791],calf_l:[.6988,-.0602,-.3624,.6137],foot_l:[-.2561,.0635,-.0166,.9644],clavicle_r:[-.6356,.3105,.3296,.6253],upperarm_r:[.1606,-.1452,.8547,.4718],lowerarm_r:[.8156,.1315,-.0121,.5633],hand_r:[-.014,.3305,-.0426,.9427],thigh_r:[.8043,-.1794,.03,.5656],calf_r:[.849,.1481,-.0021,.5071],foot_r:[-.3651,-.248,-.028,.8969]},b:{spine_03:[.1533,.0025,.0144,.9881],neck_01:[-.0886,.001,.024,.9958]}},rest:{p:[.0028,.5462,.0736],q:{neck_01:[-.1234,-.0002,-.0002,.9924]},b:{}}};
function slpErr(w,e){SLP.bad++;try{softErr('sleep '+w,e);}catch(_){}if(SLP.bad>8){SLP.on=false;try{for(const s of [...SLP.lg])slpUntuck(s);}catch(_){}}}
/* ---------- the ways to lie: made once, out of the moment before somebody gets up ---------- */
function slpClips(){if(SLP.ok)return SLP.ok>0;const C=CH.clips,L=C&&C.LayToIdle;if(!L)return false;SLP.ok=-1;try{
  const Q=THREE.QuaternionKeyframeTrack,V=THREE.VectorKeyframeTrack,at=t=>{const i=t.name.lastIndexOf('.');return [t.name.slice(0,i),t.name.slice(i+1)];},first=t=>Array.from(t.values.slice(0,t.getValueSize()));
  for(const k in SLP_P){const P=SLP_P[k],D=k==='back'||k==='rest'?4.6:4.1;C['Sleep_'+k]=new THREE.AnimationClip('Sleep_'+k,D,L.tracks.map(t=>{const [n,w]=at(t);if(w==='position')return new V(t.name,[0],n==='pelvis'?P.p:first(t));if(w!=='quaternion')return new V(t.name,[0],first(t));
    const q=P.q[n]||first(t),b=P.b[n];return b?new Q(t.name,[0,D*.42,D],[...q,...b,...q]):new Q(t.name,[0],q);}));}
  // and lying down: getting up, the other way round, ending where the sleepers lie
  const D=L.duration,to=SLP_P.rest.p;C.Lie_down=new THREE.AnimationClip('Lie_down',D,L.tracks.map(t=>{const [n,w]=at(t),z=t.getValueSize(),N=t.times.length,tm=[],v=[];
    for(let i=N-1;i>=0;i--){tm.push(D-t.times[i]);const f=(D-t.times[i])/D;for(let j=0;j<z;j++)v.push(t.values[i*z+j]+(n==='pelvis'&&w==='position'?(to[j]-t.values[j])*f:0));}
    return w==='quaternion'?new Q(t.name,tm,v):new V(t.name,tm,v);}));
  CRW_AMAP.lie='Sleep_rest';SLP.ok=1;}catch(e){slpErr('poses',e);}return SLP.ok>0;}
{const f=crwPoser;crwPoser=function(s){if(!CRW.pose[s])slpClips();return f.apply(this,arguments);};}
/* lying down of their own will: not struck down, not held, not a baby, not a mother at the birth */
function slpLies(o){return SLP.on&&SLP.ok>0&&!!(o.person&&o.human&&o.alive&&o.lifeAnim==='lie')&&!o.moving&&!o.bb&&!o.__bb&&!o.held&&!o.air&&!o.carried&&!(o.downT>0)&&!(o.dying>0)&&!(o.__hl&&o.__hl.chair);}
function slpAsleep(o){const l=o.life;return !!(l&&l.stage==='do'&&(l.act==='sleep'||l.act==='nap')&&slpLies(o)&&!o.__pair&&!o.__story&&!o.__ev&&!o.seated&&!isBaby(o));}
const SLP_W=['back','left','back','right','left','right'];
function slpPose(o){const s=SLP.S.get(o.id);if(!s||s.o!==o)return 'rest';return s.pl?s.pl.pose:W.night>=.4?SLP_W[(o.id>>>0)%6]:'rest';}
function slpAct(o,n,loop,fade){const c=CH.clips[n];if(!c)return;if(!fade)o.mixer.stopAllAction();const a=o.mixer.clipAction(c);a.reset();a.enabled=true;a.timeScale=1;a.setEffectiveWeight(1);a.setLoop(loop?THREE.LoopRepeat:THREE.LoopOnce,Infinity);a.clampWhenFinished=!loop;if(loop)a.time=((o.id||0)*.37)%c.duration;a.play();if(fade&&o.act&&o.act!==a)o.act.crossFadeTo(a,fade,false);o.act=a;o.curA=n;}
function slpPlay(o){const want='Sleep_'+slpPose(o),cur=o.curA;if(cur===want)return;if(cur==='Lie_down'&&T<o.__lyT&&T>o.__lyT-3)return;const p=o.g.position,seen=CRW.wk!==o&&running&&RT>=(SNS.open||0)&&o._vis!==false&&homeSeen(p.x,p.z);
 if(!seen)slpAct(o,want,true,0);else if(cur==='Lie_down'||cur==='Death01'||/^Sleep_/.test(cur||''))slpAct(o,want,true,.9);else{slpAct(o,'Lie_down',false,.3);o.__lyT=T+1.45;}}
{const f=playObj;playObj=function(o,kind,once){if(kind==='lie'&&o&&o.mixer&&(SLP.ok>0||slpClips())&&slpLies(o))try{return slpPlay(o);}catch(e){slpErr('pose',e);}if(SLP.lg.size&&o)try{const s=SLP.S.get(o.id);if(s&&s.o===o&&SLP.lg.has(s))slpUntuck(s);}catch(e){}return f.apply(this,arguments);};}

/* ---------- whose place is where ---------- */
const slpK=o=>o.model&&o.model.scale.y||1;
const slpWide=o=>{const k=slpK(o);return (isKid(o)?.36:o.spec.age_stage==='teen'?.5:.58)*(k>1.1?k:1);};   // (a big one takes more room, and a wider blanket)
/* where the feet go so that the head comes to lie at (lx,lz), the head towards the back wall */
/* somebody with a body of their own making has another shape than everybody else: how far the head reaches from where they lie (worked out from the drawn body, to the centimetre), how long they are, how high a blanket must go */
const slpHd=(o,pose)=>{const k=slpK(o),P=o.pp;return P&&o.size?(pose==='back'?.55:.6)*k+Math.max(.2,o.size.y-P.hip):1.35*k;};
const slpTall=o=>o.pp&&!o.pp.quad?Math.max(slpK(o),(slpHd(o,'left')+.18*slpK(o))/1.62):slpK(o);
function slpFit(o){const P=o.pp;let F=SLP.ft.get(P);if(F)return F;F={x:.25,z:.16};SLP.ft.set(P,F);const v=new THREE.Vector3(),k=slpK(o),sc=P.root.scale.y,up=P.root.position.y;let x=0,z=0;
 for(const m of P.root.children){const a=m.isMesh&&m.geometry&&m.geometry.attributes.position;if(!a)continue;m.updateMatrix();const st=Math.max(1,Math.floor(a.count/600));for(let i=0;i<a.count;i+=st){v.fromBufferAttribute(a,i).applyMatrix4(m.matrix).multiplyScalar(sc);const y=v.y+up;if(y<-.45*k||y>.26*k)continue;x=Math.max(x,Math.abs(v.x));z=Math.max(z,v.z);}}
 F.x=x/k;F.z=z/k;return F;}
function slpAt(lx,lz,k,pose){return pose==='left'?[lx-.13*k,lz+1.21*k]:pose==='right'?[lx+.13*k,lz+1.21*k]:[lx,lz+1.2*k];}
/* the beds of each kind of house: x z width length, what covers them, and whether it is only a mat on the floor. The side of the head is the back wall */
function slpBeds(B){if(B.__slB&&B.__slB.st===B.stage)return B.__slB;let L=[];
 if(B.k==='home'){const c=bPick(B,['#8a5a4a','#5d6b7a','#7a6a3a','#6a4a6a'],'b');L=[[-1.55,-.9,1.3,1.9,c,0],[-.15,-1.1,.75,1.5,'#7a8a5a',0],[-.6,.8,.46,1.36,'#6b7f8f',1],[-1.1,.8,.46,1.36,'#8f6b5a',1],[-1.58,.8,.42,1.36,'#7f8f6b',1]];}
 else if(B.k==='residence')L=[[-3.3,-2.2,1.5,1.9,'#3f5f8a',0],[1.9,-2.4,.75,1.5,'#8a5a4a',0],[2.85,-2.4,.75,1.5,'#5d7a5a',0],[3.8,-2.4,.75,1.5,'#7a6a3a',0]];
 else if(B.k==='orphan'){OR_Z.forEach((z,r)=>OR_X.forEach((x,i)=>L.push([x,z,.76,1.45,OR_CLOTH[(i*2+r*3)%6],0])));L.push([4.55,-.45,1,1.9,'#7a8fa6',0]);}
 L=L.map(q=>({x:q[0],z:q[1],w:q[2],l:q[3],col:q[4],mat:q[5]}));L.st=B.stage;return B.__slB=L;}
const HR_CL=['#8a2f3a','#3f5f8a','#4f7a4a','#b58a3a','#6a4a7a','#3f7a7a'];
/* one household (a house, or one flat of a tower): the grown ones first, each as near as can be to the bed that was given to them; who shares a bed lies side by side */
function slpShare(B,R,beds,job){const P=R.map(o=>({o,l:bldLocal(B,o.spec.home.x,o.spec.home.z),w:slpWide(o),g:isKid(o)?1:0})).sort((a,b)=>a.g-b.g||a.o.id-b.o.id),out=new Map();
 const D=beds.map(b=>({b,L:[],w:0}));if(job){const l=bldLocal(B,job.x,job.z),i=P.findIndex(p=>p.o===job.w);P.splice(i<0?0:i+1,0,{o:null,l,w:.58,g:0});}
 for(const p of P){let best=null,bs=1e9;for(const d of D){const b=d.b,over=d.w+p.w-(b.w+.13);if(over>0)continue;const c=Math.hypot(p.l[0]-b.x,(p.l[1]-(b.z+b.l*.4))*.8)+(b.mat?2:0)+(!p.g&&b.w<1&&!b.mat?1.2:0)+(p.g&&b.w>1?.9:0)+(p.g&&!b.mat&&b.w<1&&d.L.some(q=>!q.g)?1.5:0);if(c<bs){bs=c;best=d;}}
  if(!best)for(const d of D){const c=(d.w+p.w)/d.b.w;if(c<bs){bs=c;best=d;}}if(!best)continue;best.L.push(p);best.w+=p.w;}
 for(const d of D){if(!d.L.length)continue;const b=d.b,W=Math.max(d.w,.01),f=Math.min(1.12,Math.min(b.w*.94,W*1.12)/W);d.L.sort((a,c)=>a.l[0]-c.l[0]);let x=b.x-W*f/2;
  for(const p of d.L){const lx=x+p.w*f/2;x+=p.w*f;if(!p.o){const pose=b.l<1.82||b.mat?'right':'back',q=slpAt(lx,b.z-b.l/2+(b.mat?.2:.27),1,pose),w=bldWorld(B,q[0],q[1]);out.job={x:w.x,z:w.z,rot:B.rot,y:b.mat?.04:.45,pose,col:b.col,mat:b.mat?{lx:b.x,lz:b.z,w:b.w,l:b.l}:null,bed:b.mat?null:b,w:p.w*f,B};continue;}const k=slpK(p.o),tight=b.l<1.62*k+.2||b.mat;let pose=SLP_W[(p.o.id>>>0)%6];if(tight&&pose==='back')pose=(p.o.id>>>1)%2?'left':'right';
   const hz=b.z-b.l/2+(b.mat?.2:.27),q=slpAt(lx,hz,k,pose);if(p.o.pp)q[1]=b.z-b.l/2+(b.mat?.05:.1)+slpHd(p.o,pose);const w=bldWorld(B,q[0],q[1]),e1=b.z+b.l/2,ex=b.mat||!(k>1.1)?0:Math.min(q[1]+.2*k-e1,B.k==='tower'?1.9:B.hd-.12-e1);   // (too long for the bed: a piece is pulled out at its foot)
   out.set(p.o.id,{x:w.x,z:w.z,rot:B.rot,y:b.mat?.04:.45,pose,col:b.col,mat:b.mat?{lx:b.x,lz:b.z,w:b.w,l:b.l}:null,bed:b.mat?null:b,w:p.w*f,B,ex:ex>.1?ex:0,ez:e1,lx});}}
 return out;}
function slpJobIn(B){try{if(S.dead)return null;const H=rtnJobHome(),w=H&&H.w;if(!H||H.k!=='b'||H.B!==B||!w||!w.alive||!w.spec.home)return null;return {x:w.spec.home.x,z:w.spec.home.z,w};}catch(e){return null;}}
function slpHouse(B){let H=SLP.hs.get(B.id);if(H&&RT<H.t&&H.t<RT+9)return H.m;const R=bldResidents(B).filter(o=>o.alive&&o.spec.home&&!isBaby(o)&&!o.spec.visitor);let m=new Map();const job=B.k==='home'||B.k==='residence'?slpJobIn(B):null;
 if(B.k==='tower'){const F=new Map();for(const o of R){const l=bldLocal(B,o.spec.home.x,o.spec.home.z),s=hrSegAt(l[0],l[1]);if(!s)continue;const L=F.get(s);if(L)L.push(o);else F.set(s,[o]);}
  for(const [s,L] of F){const c=HR_CL[s.i%6];for(const [id,p] of slpShare(B,L,[-.78,.78].map(d=>({x:s.cx+d,z:s.z-.75,w:1.4,l:1.75,col:c,mat:0})),null)){p.y=.4;m.set(id,p);}}}
 else if(slpBeds(B).length)m=slpShare(B,R,slpBeds(B),job);
 SLP.hs.set(B.id,{m,t:RT+2.4+(B.id%5)*.1});return m;}
/* everybody of every tent and cabin, looked up once for a whole round */
function slpFolk(rec){const P=pplAll();if(RT>=SLP.fkT||SLP.fkT>RT+13||SLP.fkN!==P.length||SLP.fkH!==HOMES.size){SLP.fkT=RT+8;SLP.fkN=P.length;SLP.fkH=HOMES.size;SLP.fkV=(SLP.fkV||0)+1;SLP.fk.clear();for(const o of P){if(!o.alive||isBaby(o))continue;const r=homeRec(o);if(!r)continue;const L=SLP.fk.get(r);if(L)L.push(o);else SLP.fk.set(r,[o]);}for(const r of HOMES.values())r.__slL=null;}return SLP.fk.get(rec)||[];}
/* the little ones of a tent */
/* who lives with whom is looked up once for all the tents that go up in the same moment (two thousand of them, when a very large village comes back from a month away) */
function slpKin(){const A=pplAll();let K=SLP.kin;if(K&&K.n===A.length&&RT<K.t&&K.t<RT+9)return K;K=SLP.kin={n:A.length,t:RT+6,sh:new Map(),ba:[]};
 for(const q of A){const s=q.spec;if(!q.alive||!s)continue;if(isBaby(q)){if(!(typeof s.homeShared==='string'&&/^[bo]\d+$/.test(s.homeShared)))K.ba.push({h:s.homeShared,f:famParents(q)});}else if(s.homeShared&&s.home){const L=K.sh.get(s.homeShared);if(L)L.push(q);else K.sh.set(s.homeShared,[q]);}}
 return K;}
function slpTiny(o){const n=o.spec.name,q=o.spec.partner;let c=0;if(!n)return 0;for(const b of slpKin().ba)if(b.h===n||q&&b.h===q||b.f.includes(n)||q&&b.f.includes(q))c++;return c;}
/* the planks and the seven posts under a tent on a slope: one shape each, made once, the same for every such tent (they used to be made anew, eight pieces to a tent) */
function slpGeo(k){const C=SLP.geo||(SLP.geo={});if(C[k])return C[k];let g;
 if(k==='deck'){g=new THREE.CylinderGeometry(1.07,1.07,1,7);g.rotateY(Math.PI/7);g.translate(0,-.5,0);}
 else{const P=[],N=[],U=[];for(let i=0;i<7;i++){const a=Math.PI/7+i*TAU/7,b=new THREE.BoxGeometry(.1,1,.1).toNonIndexed();b.translate(Math.sin(a)*.97,-.5,Math.cos(a)*.97);for(const v of b.attributes.position.array)P.push(v);for(const v of b.attributes.normal.array)N.push(v);for(const v of b.attributes.uv.array)U.push(v);}
  g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));}
 return C[k]=g;}
/* how large a tent has to be */
function slpSize(o){try{if(!SLP.on)return 1;const h=o.spec.home;let n=1,K=slpTall(o);for(const q of slpKin().sh.get(o.spec.name)||[])if(q!==o&&Math.abs(q.spec.home.x-h.x)<2.6&&Math.abs(q.spec.home.z-h.z)<2.6){n++;K=Math.max(K,slpTall(q));}if(slpJobAt(o))n++;const m=slpTiny(o),f=m>1?1.4:m?1.3:n>=5?1.3:n>=3?1.16:1,w=Math.max(K*1.08,m>1?1.45:m?1.36:n>=5?1.45:n>=3?1.32:n===2?1.18:1);return w>f+.02?Math.max(f,slpBig(o,w)):f;}catch(e){return 1;}}
/* somebody three metres tall slept with the head through one side of the tent and the feet through the other: their tent is as large as they are, as far as the neighbours leave room */
// (and a grown man of ordinary height was as long as the tent is wide: the top of his head came out through the cloth)
function slpBig(o,w){let f=Math.min(2.5,Math.ceil(w*20-.01)/20);const h=o.spec.home;for(const r of HOMES.values())if(r.owner!==o){const d=Math.hypot(r.pos.x-h.x,r.pos.z-h.z);if(d<6)f=Math.min(f,Math.floor((d-.2-1.07*(r.f||1))/1.07*20)/20);}
 for(const B of BLD.list)if(Math.hypot(B.x-h.x,B.z-h.z)<(B.R||4)+3){const l=bldLocal(B,h.x,h.z),d=Math.hypot(Math.max(0,Math.abs(l[0])-B.hw),Math.max(0,Math.abs(l[1])-B.hd));f=Math.min(f,Math.floor((d-.2)/1.07*20)/20);}return Math.max(1,f);}
{const f=npcDoor;npcDoor=function(o){const p=f.apply(this,arguments);try{const h=o.spec.home,r=h&&!o.spec.homeShared&&HOMES.get(o.id),F=r&&r.f||1;if(F>1.45){const k=(1.07*F+.4)/1.45;return {x:h.x+(p.x-h.x)*k,z:h.z+(p.z-h.z)*k};}}catch(e){}return p;};}   // (and one stands before it, not in it)
/* in a tent: side by side, their heads to the back; the crib at the end of the row */
function slpTent(rec){const F=slpFolk(rec);if(rec.__slL)return rec.__slL;const f=rec.f||1,hut=rec.lvl>=3,R=(hut?.82:.8)*f,m=rec.fl?0:Math.min(2,rec.__cr||0),ow=rec.owner,pn=ow&&ow.spec.partner,L=F.slice().sort((a,b)=>(a===ow?0:a.spec.name===pn?1:isKid(a)?3:2)-(b===ow?0:b.spec.name===pn?1:isKid(b)?3:2)||a.id-b.id),out=new Map();
 {const jw=ow&&slpJobAt(ow)?SLP.J.w:null;if(jw){const i=L.indexOf(jw);L.splice(i<0?L.length:i+1,0,null);}}const W=L.map(o=>o&&isKid(o)?.38:.52*(o&&slpK(o)>1.1?slpK(o):1));
 let tot=m*.6;for(const w of W)tot+=w;const g=Math.min(1,2*R/Math.max(tot,.1)),a=Math.atan2(-rec.pos.x,-rec.pos.z),c=Math.cos(a),n=Math.sin(a),wd=(x,z)=>({x:rec.pos.x+x*c+z*n,z:rec.pos.z-x*n+z*c});let x=-tot*g/2;
 L.forEach((o,i)=>{const w=W[i]*g,k=o?slpK(o):1,mid=x+w/2;x+=w;const pose='left',q=slpAt(mid,-.6*k,k,pose),hd=o&&o.pp?slpHd(o,pose):0;if(hd)q[1]=(hd-.18*k)/2-.03;const p=wd(q[0],q[1]),pl={x:p.x,z:p.z,rot:a,y:rec.fl?Math.max(.03,rec.g.position.y+.035-gY(p.x,p.z)):.03,w,pose,col:SLP_CL[o?(hashStr(o.spec.name||'')+o.id)%SLP_CL.length:1],mat:{lx:mid,lz:-.02,w:Math.min(.5*Math.max(1,k),w*.96),l:hd?Math.min(hd+.3*k,1.9*R):Math.min(1.5*Math.max(1,k),1.52*k)},rec};if(o)out.set(o.id,pl);else out.job=pl;});
 out.crib=[];for(let i=0;i<m;i++){const w=.6*g,p=wd(x+w/2,0);x+=w;out.crib.push({x:p.x,z:p.z});}out.rot=a;return rec.__slL=out;}
const SLP_CL=['#8a5a4a','#5d6b7a','#7a6a3a','#6a4a6a','#5a7a5a','#8f6b45','#4f6f86'];
function slpPlace(o){try{const l=o.life;if(l&&/beside/.test(l.label||''))return null;const r=homeRec(o);if(r)return slpTent(r).get(o.id)||null;if(bldHoused(o)){const B=BLD.byId.get(+o.spec.homeShared.slice(1));if(B&&B.stage>=5)return slpHouse(B).get(o.id)||null;}}catch(e){slpErr('place',e);}return null;}
/* how far somebody is from where they sleep (their own place, or the spot their home was given) */
function slpFar(o){const p=o.g.position,h=o.spec.home;let d=Math.hypot(p.x-h.x,p.z-h.z);if(d>1.2){const q=slpPlace(o);if(q)d=Math.min(d,Math.hypot(p.x-q.x,p.z-q.z));}return d;}
{const f=homeSlot;homeSlot=function(o,rec){if(SLP.on)try{const q=slpTent(rec).get(o.id);if(q)return {x:q.x,z:q.z,rot:q.rot};}catch(e){slpErr('slot',e);}return f.apply(this,arguments);};}
/* the crib of a tent stands in it (a third one still outside, under its hood); the high chair stays in the yard, for the day */
{const f=nurYard;nurYard=function(Y,i){const r=f.apply(this,arguments);if(SLP.on&&i<2&&!(Y.rec.fl>0))try{const L=slpTent(Y.rec),c=L.crib[i];if(c){const g=((Y.rec.f||1)-1)*.55,dx=r.d.x-Y.x,dz=r.d.z-Y.z,k=1+g/(Math.hypot(dx,dz)||1);r.d={x:Y.x+dx*k,z:Y.z+dz*k};return {c,d:r.d,rot:L.rot,dr:r.dr,hood:0,in:1,key:r.key+'i'};}}catch(e){slpErr('crib',e);}return r;};}
{const f=cribSync;cribSync=function(){const r=f.apply(this,arguments);try{for(const C of SNS.cribs.values()){const b=C.b,q=b&&b.__crib;if(q&&C.pl&&C.pl.in&&!C.mv&&!b.held&&!b.air&&!b.carried){const p=b.g.position;if(Math.abs(p.x-q.x)+Math.abs(p.z-q.z)>.01&&Math.hypot(p.x-q.x,p.z-q.z)<.5){p.x=q.x;p.z=q.z;}}}}catch(e){slpErr('crib place',e);}return r;};}

/* ---------- to bed, and up again ---------- */
function slpHat(o,on){const L=o._acc;if(!L)return;for(const m of L)if(m&&m.visible===on)m.visible=!on;}
/* nobody goes to bed in a cape: on somebody lying on their side it stood up behind them through the blanket like a sail. It hangs from the shoulders again the moment they are up */
function slpCape(o,off){try{const L=lookOf(o),c=L&&L.ms&&L.ms[3],u=c&&c.userData;if(!u||!u.lod)return;if(off){if(u.lod0)return;const g=lookCloth(L.s,L.cut,0);if(!g||g===u.lod)return;u.lod0=u.lod;u.lod=g;}else{if(!u.lod0)return;u.lod=u.lod0;u.lod0=null;}const x=u.lod[L.l]||u.lod[0];if(x&&c.geometry!==x)c.geometry=x;}catch(e){slpErr('cape',e);}}
function slpGo(s){const o=s.o,q=s.pl,p=o.g.position;if(!q)return;const d=Math.hypot(p.x-q.x,p.z-q.z);o.target=null;o._yawT=null;
 if(d<.02&&Math.abs(wrapA(o.g.rotation.y-q.rot))<.02&&Math.abs((o.__sy||0)-q.y)<.01){s.in=1;return;}
 const seen=running&&RT>=(SNS.open||0)&&homeSeen(p.x,p.z);
 if(seen&&d<3&&RT-s.t0<4){s.mv={t:0,x:p.x,z:p.z,r:o.g.rotation.y,y:o.__sy||0};if(!SLP.mv.includes(s))SLP.mv.push(s);}else{p.x=q.x;p.z=q.z;p.y=gY(q.x,q.z);o.g.rotation.y=q.rot;o.__sy=q.y;s.in=1;}}
function slpMove(dt){for(let i=SLP.mv.length-1;i>=0;i--){const s=SLP.mv[i],o=s.o,m=s.mv,q=s.pl;if(!m||!q||SLP.S.get(o.id)!==s||!slpAsleep(o)){SLP.mv.splice(i,1);s.mv=null;continue;}m.t=Math.min(1,m.t+dt/1.1);const e=m.t*m.t*(3-2*m.t),p=o.g.position;p.x=m.x+(q.x-m.x)*e;p.z=m.z+(q.z-m.z)*e;p.y=gY(p.x,p.z);o.g.rotation.y=m.r+wrapA(q.rot-m.r)*e;o.__sy=q.y?Math.max(.012,m.y+(q.y-m.y)*e):0;o._yawT=null;if(m.t>=1){s.mv=null;s.in=1;SLP.mv.splice(i,1);}}}
/* everybody is gone over in turn, a part of the village on each frame, once round in a third of a second. (It used to be the whole village in one go three times a second, and with a
   large village asleep that one go took as long as a whole step.) Whoever is up is looked at fully every third time round, a sleeper who lies settled in their place every fifth */
/* a sleeper whom something stood up without waking them (their sleep goes on, nothing else has hold of them) lies down again, and is not left standing asleep by the bed till morning */
function slpBack(o){const l=o.life;if(!l||l.act!=='sleep'||l.stage!=='do'||o.lifeAnim||!o.alive||!o.model||o.held||o.air||o.carried||o.moving||o.target||o.talking||o.__ev||o.__pair||o.__story||o.dying>0||o.downT>0||isBaby(o))return false;
 o.lifeAnim='lie';o.lifeOnce=true;return true;}
{const f=crwPose;crwPose=function(o){f(o);const s=SLP.S.get(o.id);if(s&&s.o===o&&s.in)try{if(o._acc){s.hat=o._acc;slpHat(o,true);}slpCape(o,slpPose(o)!=='rest');SLP.tI=0;}catch(e){slpErr('body back',e);}};}   // (no hat and glasses on a sleeper for the blink of an eye, and the blanket at once)
function slpDrop(id,s){SLP.S.delete(id);s.o._zz=0;slpUntuck(s);if(s.hat&&s.o._acc===s.hat)slpHat(s.o,false);slpCape(s.o,false);}
function slpRound(dt){const L=pplAll(),n=L.length,now=RT;let i=SLP.ri||0;if(i>=n)i=0;if(!i){const g=++SLP.sg;for(const [id,s] of SLP.S)if(s.g<g-2){if(slpBack(s.o)){s.g=g;continue;}slpDrop(id,s);}}
 const sg=SLP.sg,end=Math.min(n,i+Math.max(30,Math.ceil(n*Math.min(dt>0?dt:.033,.1)/.3)));SLP.ri=end>=n?0:end;
 for(;i<end;i++){const o=L[i];if(o.lifeAnim!=='lie'){if((i+sg)%3)continue;if(o.__dkT&&!slpDkOk(o)){o.__dkT=0;if(o.__sy===o.__dkY)o.__sy=0;o.__dkY=0;}if(o.spec.homeShared)try{slpOffBed(o);}catch(e){slpErr('off the bed',e);}continue;}let s=SLP.S.get(o.id);if(s&&s.o===o&&s.in&&s.pl&&(i+sg)%5){s.g=sg;continue;}if(!slpAsleep(o))continue;if(!s||s.o!==o)SLP.S.set(o.id,s={o,pl:null,t0:now,in:0,mv:null,hat:null});s.g=sg;
  const q=slpPlace(o);if(q){if(!s.pl||Math.abs(s.pl.x-q.x)+Math.abs(s.pl.z-q.z)>.03||s.pl.y!==q.y){const was=!!s.pl;if(was)q.pose=q.pose||s.pl.pose;s.pl=q;if(!was)s.t0=now;s.in=0;if(!s.mv)slpGo(s);}else{s.pl=q;if(!s.mv)slpGo(s);}}else s.pl=null;
  if(q&&q.rec&&q.rec.fl){o.__dkT=1;if(SLP.gs.get(o)!==q.rec)slpGuest(o,q.rec);}if(o._acc&&s.hat!==o._acc){s.hat=o._acc;slpHat(o,true);}slpCape(o,slpPose(o)!=='rest');
  o._zz=s.in&&s.pl&&T-(o.__lyT||-9)>3&&/^Sleep_/.test(o.curA||'')?1:0;}}   // settled and only breathing: the animation ticks over a few times a second (04-world.js)

/* ---------- blankets, mats and pillows: only for the homes that are open to the eye, each kind in one piece ---------- */
/* the shape under the blanket, along the body: [z, middle, half the width, height]. A strip as wide as the place in the bed, so that two who share one share the blanket */
/* (measured on sleepers in every cut of clothes: over the hips and the back it lies two fingers above the widest skirt. It used to be drawn by eye, and on everybody who lay on their side
   the back half of the hips stood out through it) */
const SLP_TOP={back:[[.3,0,.1,.04],[.2,0,.15,.22],[.08,0,.16,.235],[-.15,0,.155,.19],[-.38,0,.2,.24],[-.5,0,.31,.31],[-.6,0,.32,.37],[-.75,0,.33,.33],[-.9,0,.33,.33]],
 left:[[.12,.12,.12,.04],[.02,.13,.16,.2],[-.12,.15,.2,.27],[-.3,.19,.235,.345],[-.44,.08,.28,.42],[-.54,-.01,.31,.49],[-.64,-.01,.31,.5],[-.78,.01,.29,.44],[-.92,.03,.29,.42]]};
/* where it begins, across the body: on somebody lying on their side it reaches further back around the hips and the back (there it lies over the edge of the neighbour's) */
const slpEdge=(kind,z)=>kind==='back'?-.3:-.17-.19*(1-smooth(-.5,-.3,z));
const slpLerp=(L,z,j)=>{for(let i=1;i<L.length;i++)if(z>=L[i][0]||i===L.length-1){const a=L[i-1],b=L[i],t=clamp((a[0]-z)/(a[0]-b[0]),0,1);return a[j]+(b[j]-a[j])*t;}return L[0][j];};
function slpCover(kind){const Q=SLP_TOP[kind==='right'?'left':kind],s=kind==='right'?-1:1,mid=kind==='back'?0:.13,NX=18,NZ=20,z0=Q[0][0],z1=Q[Q.length-1][0],P=[],C=[],I=[];
 for(let j=0;j<=NZ;j++){const v=j/NZ,z=z0+(z1-z0)*v,c=slpLerp(Q,z,1),w=slpLerp(Q,z,2),H=slpLerp(Q,z,3),fold=j>=NZ-1;
  const xa=slpEdge(kind,z);for(let i=0;i<=NX;i++){const x=xa+(mid+.3-xa)*i/NX,d=Math.abs(x-c)/w,b=d<.62?1-.16*d*d:Math.max(0,.9385*(1-smooth(.62,1.32,d))),y=.04+(H-.04)*b+(.007*Math.sin(x*23+z*11)+.006*Math.sin(z*19-x*9))*Math.min(1,b*2)+(fold?.016:0);
   P.push(x*s,y,z);const q=(fold?1.32:1)*(.9+.1*b);C.push(q,q,q);}}
 for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+1,c=a+NX+1,d=c+1;if(s>0)I.push(a,b,c,b,d,c);else I.push(a,c,b,b,c,d);}
 // its edges hang down to the bed
 const rim=[];for(let j=0;j<=NZ;j++)rim.push(j*(NX+1));for(let i=1;i<=NX;i++)rim.push(NZ*(NX+1)+i);for(let j=NZ-1;j>=0;j--)rim.push(j*(NX+1)+NX);for(let i=NX-1;i>0;i--)rim.push(i);const n0=P.length/3;for(const r of rim){P.push(P[r*3],-.01,P[r*3+2]);C.push(.85,.85,.85);}
 for(let i=0;i<rim.length;i++){const k=(i+1)%rim.length,a=rim[i],b=rim[k],c=n0+i,d=n0+k;if(s>0)I.push(a,b,c,b,d,c);else I.push(a,c,b,b,c,d);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g;}
/* a blanket somebody has folded back in the morning; a mat; a pillow with a dent in it */
function slpPillow(){const g=new THREE.SphereGeometry(1,14,8),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),q=v=>Math.sign(v)*Math.pow(Math.abs(v),.55);p.setXYZ(i,q(x)*.2,y*.05-(y>0?.018*Math.exp(-(x*x+z*z)*5):0),q(z)*.13);}g.computeVertexNormals();const n=p.count,c=new Float32Array(n*3).fill(1);g.setAttribute('color',new THREE.BufferAttribute(c,3));return g;}
function slpMatG(){const g=new THREE.BoxGeometry(1,.045,1,1,1,1);g.translate(0,.0225,0);const n=g.attributes.position.count;g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(n*3).fill(1),3));return g;}
function slpIm(k,cap){const o=SLP.im[k],im=new THREE.InstancedMesh(o?o.geometry:k==='mat'?slpMatG():k==='pil'?slpPillow():slpCover(k),SLP.im.m,cap);im.instanceColor=new THREE.BufferAttribute(new Float32Array(cap*3),3);im.count=0;im.visible=false;im.frustumCulled=false;im.castShadow=false;im.receiveShadow=true;im.matrixAutoUpdate=false;im.raycast=function(){};im.name='bedding';im.userData.noGrass=1;im.userData.keep=1;im.userData.soft=1;
 if(o){im.instanceMatrix.array.set(o.instanceMatrix.array);im.instanceColor.array.set(o.instanceColor.array);im.count=o.count;scene.remove(o);o.dispose();}scene.add(im);im.__cap=cap;return SLP.im[k]=im;}
const _slM=new THREE.Matrix4(),_slQ=new THREE.Quaternion(),_slP=new THREE.Vector3(),_slS=new THREE.Vector3(),_slY=new THREE.Vector3(0,1,0);
function slpAdd(k,x,y,z,rot,sx,sy,sz,col){let im=SLP.im[k]||slpIm(k,32);if(im.count>=im.__cap){if(im.__cap>=512)return;im=slpIm(k,im.__cap*2);}const i=im.count++,c=LC(col),F=.58;_slQ.setFromAxisAngle(_slY,rot);_slM.compose(_slP.set(x,y,z),_slQ,_slS.set(sx,sy,sz)).toArray(im.instanceMatrix.array,i*16);const a=im.instanceColor.array;a[i*3]=c.r*F;a[i*3+1]=c.g*F;a[i*3+2]=c.b*F;}   // (the same cloth as on the beds, bldKit)
function slpOpen(q){if(q.rec){const u=q.rec.g&&q.rec.g.userData;return !!u&&u.cutA!=null&&u.cutA<.97;}if(q.B)return q.B.k==='tower'?!!q.B.__cw:q.B.cutA!=null&&q.B.cutA<.97;return true;}
/* the blanket is pulled up from the feet (e: 0 only just lain down ... 1 up to the chest). It used to rise out of the bed through whoever lay there */
function slpPull(ps,x,y,z,h,sx,k,col,e,off,up){const f=.37+.63*smooth(0,.62,e),d=.3*k*(1-f),sn=Math.sin(h),cs=Math.cos(h);slpAdd(ps,x+off*cs+d*sn,y,z-off*sn+d*cs,h,sx,k*(up||1)*(.3+.7*smooth(0,.62,e)),k*f,col);}
const slpLegF=e=>1-.95*smooth(.16,.6,e);   // (drawn in while it passes over them: a skirt or a boot stood through it for a moment otherwise)
/* the blanket has the shape of their legs; the legs themselves are drawn up small beneath it once it is over them, so that no boot and no hem ever comes through.
   Only where a blanket is drawn, and never a moment longer: whoever gets up, is lifted out of bed or is looked at from afar has their legs as they are */
function slpTuck(s,root,f){if(s.thM!==root||!s.th){slpUntuck(s);s.thM=root;s.th=[];const add=b=>{if(b&&b.isBone)s.th.push([b,b.scale.clone()]);};if(s===SLP.J){add(CH.bones.thigh_l);add(CH.bones.thigh_r);}else root.traverse(b=>{if(b.isBone&&(b.name==='thigh_l'||b.name==='thigh_r'))add(b);});}
 for(const [b,v] of s.th){const x=v.x*f;if(Math.abs(b.scale.x-x)>.003)b.scale.set(x,v.y*f,v.z*f);}s.dg=SLP.dg;if(f<.999)SLP.lg.add(s);else SLP.lg.delete(s);}
function slpUntuck(s){if(s.th)for(const [b,v] of s.th)b.scale.copy(v);SLP.lg.delete(s);}
function slpDraw(){if(!SLP.im){SLP.im={m:new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.96,metalness:0})};SLP.im.m.name='Bedding';}
 for(const k of ['back','left','right','mat','pil'])if(SLP.im[k])SLP.im[k].count=0;SLP.dg++;SLP.pu=0;const tg=controls.target,near=(x,z)=>{const dx=x-tg.x,dz=z-tg.z;return dx*dx+dz*dz<34*34;},off=CAVE.on||DRM.on||!SLP.on,bd=new Set();
 if(!off){for(const s of SLP.S.values()){const o=s.o,q=s.pl,p=o.g.position;if(o.pp&&o.pp.quad||!s.in&&!s.mv||!near(p.x,p.z)||o.g.visible===false)continue;if(q?!slpOpen(q):W.night<.4)continue;const k=slpK(o),y=o.model.position.y+p.y-.03*k,ps=slpPose(o),h=o.g.rotation.y,cs=Math.cos(h),sn=Math.sin(h);if(q&&q.B&&hrAbove(o))continue;
   if(!q){const hd=o.pp?slpHd(o,ps):0,lz=hd?(.24*k-hd)/2:-.62*k;slpAdd('mat',p.x+lz*sn,gY(p.x,p.z),p.z+lz*cs,h,.6*k,1,hd?hd+.3*k:1.72*k,'#8a7a62');}
   const e=ps==='rest'||!/^Sleep_/.test(o.curA||'')||!slpLies(o)?0:clamp(T-(o.__lyT||-9)-.55,0,1);s.e0=e<=0;if(e<=0)continue;if(e<1)SLP.pu=1;if(q&&q.ex){const l=q.ex*smooth(0,.6,e),w=bldWorld(q.B,q.lx,q.ez+l/2-.02),y0=y-q.y;slpAdd('mat',w.x,y0,w.z,q.rot,q.w*.96,(q.y-.14)/.045,l,'#7a5636');slpAdd('mat',w.x,y0+q.y-.14,w.z,q.rot,q.w*.9,2.4,l,'#f2efe8');}
   let sx=q?q.w/.6:k,up=1;if(o.pp){const F=slpFit(o),hy=o.pp.H.position.y-(o.__rise&&o.__rise.w||0)-(o.__sy||0);up=Math.max(1,(clamp(hy/k,.05,.24)+(ps==='back'?F.z:F.x))/(ps==='back'?.31:.45)+.06);if(up>1.95)continue;if(ps==='back')sx=Math.max(sx,Math.min(1.5*k,F.x/.27*k));}const off=ps==='back'?0:(ps==='right'?-.13:.13)*(k-sx);
   slpPull(ps,p.x,y,p.z,h,sx,k,q?q.col:SLP_CL[(o.id>>>0)%SLP_CL.length],e,off,up);if(!o.pp)slpTuck(s,o.model,slpLegF(e));
   if(q&&q.bed&&!bd.has(q.bed)){bd.add(q.bed);const b=q.bed,B=q.B,z1=b.z-b.l*.12+.01,z0=b.z-b.l/2+.27+.29*k,w=bldWorld(B,b.x,(z0+z1)/2);if(z1-z0>.02)slpAdd('mat',w.x,y-.02,w.z,B.rot,b.w-.06,1,z1-z0,q.col);}}
  // the mats and pillows on the floors, there by day as by night
  for(const r of HOMES.values()){const u=r.g&&r.g.userData;if(!u||u.cutA==null||u.cutA>=.97||!near(r.pos.x,r.pos.z))continue;const L=slpTent(r),a=L.rot,c=Math.cos(a),n=Math.sin(a);for(const [id,q] of L)slpFloor(q,r.pos.x,r.pos.z,c,n,a,r.g.position.y,id);if(L.job)slpFloor(L.job,r.pos.x,r.pos.z,c,n,a,r.g.position.y,'job');}
  for(const B of BLD.list){if(B.k!=='home'||B.cutA==null||B.cutA>=.97||B.stage<5||!near(B.x,B.z))continue;const M=slpHouse(B);for(const [id,q] of M)if(q.mat)slpFloor(q,B.x,B.z,B.cos,B.sin,B.rot,B.y+.03,id);if(M.job&&M.job.mat)slpFloor(M.job,B.x,B.z,B.cos,B.sin,B.rot,B.y+.03,'job');}
  slpJobDraw(near,bd);}
 for(const s of [...SLP.lg])if(s.dg!==SLP.dg)slpUntuck(s);   // (no blanket drawn over them any more: they have their legs)
 for(const k of ['back','left','right','mat','pil']){const im=SLP.im[k];if(!im)continue;im.visible=im.count>0;if(im.count){im.instanceMatrix.needsUpdate=true;im.instanceColor.needsUpdate=true;}}}
function slpFloor(q,x0,z0,c,n,a,y,id){const m=q.mat,w=(x,z)=>[x0+x*c+z*n,z0-x*n+z*c],p=w(m.lx,m.lz),h=w(m.lx,m.lz-m.l/2+.15);slpAdd('mat',p[0],y,p[1],a,m.w,1,m.l,'#b9a27c');slpAdd('pil',h[0],y+.07,h[1],a,Math.min(1,m.w/.44),1,.95,'#ece4d4');
 const s=id==='job'?(SLP.J.on?SLP.J:null):SLP.S.get(id);if(!s||!s.in&&!s.mv&&!s.on||s.e0){const f=w(m.lx,m.lz+m.l*.3);slpAdd('mat',f[0],y+.045,f[1],a,m.w*.94,.9,m.l*.3,q.col);}}     // nobody in it: the blanket lies folded at the foot end

/* ---------- Job sleeps as people do ----------
   He used to drop to the ground like a felled tree, and lie there flat with his arms flung out and his boots on, on top of the covers, beside a wife who slept properly; in a tent
   on a slope he lay under its floor. Now he lies down, takes his own side of the bed (his own place in the row of a tent, which is built large enough for him too),
   sleeps on his back or his side under a blanket, and gets up the way people get up. Awake on his back in the grass he is as he always was. */
function slpJobWife(){const J=SLP.J;if(RT<J.wT&&J.wT<RT+9)return J.w;J.wT=RT+2;J.w=null;try{if(!S.dead)J.w=rtnSpouse();}catch(e){}return J.w;}
function slpJobAt(o){try{const w=slpJobWife();if(!w||!o||!o.spec||!o.spec.home)return false;if(w===o)return true;const h=w.spec.home;return !!h&&w.spec.homeShared===o.spec.name&&Math.abs(h.x-o.spec.home.x)<2.6&&Math.abs(h.z-o.spec.home.z)<2.6;}catch(e){return false;}}
function slpJobPl(){try{const H=rtnJobHome();let q=null;if(!H)return null;if(H.k==='h'&&H.h&&H.h.owner&&HOMES.get(H.h.owner.id)===H.h)q=slpTent(H.h).job;else if(H.k==='b'&&H.B&&H.B.stage>=5&&(H.B.k==='home'||H.B.k==='residence'))q=slpHouse(H.B).job;
  return q&&Math.hypot(q.x-KS.pos.x,q.z-KS.pos.z)<1.9?q:null;}catch(e){slpErr('his place',e);return null;}}
{const f=rtnJobBed;rtnJobBed=function(H){const b=f.apply(this,arguments);try{if(SLP.on&&H&&H.k==='h'&&H.h){const q=slpTent(H.h).job;if(q)return {x:q.x,z:q.z,yaw:q.rot,hop:1};}
   if(SLP.on&&H&&H.k==='b'&&H.B&&H.B.stage>=5){const q=slpHouse(H.B).job;if(q)return {x:q.x,z:q.z,yaw:q.rot,hop:0};}}catch(e){}return b;};}
function slpJobLies(){return KS.base==='lie'&&KS.sleeping&&KS.mode==='normal'&&!KS.riding&&!KS.swimming&&!S.dead&&!KS.walking;}
function slpJobWant(){return SLP.ok>0&&slpJobLies()&&!CAVE.on&&!DRM.on&&!SPACE.on;}
/* (where he lies and how is known before he is shown lying there: he used to be shown on his back for one frame first, and so snapped into his sleep) */
function slpJobStart(){const J=SLP.J;J.on=1;J.t0=T;J.plT=RT+1.5;J.pl=slpJobPl();J.pose=J.pl?J.pl.pose:'back';}
function slpJob(dt){const J=SLP.J,want=slpJobWant();
 if(want&&!J.on)slpJobStart();else if(!want&&J.on){J.on=0;J.pl=null;slpUntuck(J);}
 if(J.on){if(RT>=J.plT||J.plT>RT+9){J.plT=RT+1.5;J.pl=slpJobPl();J.pose=J.pl?J.pl.pose:'back';}   // (the bed may be given away, the tent built anew: he is asked again and again)
  const q=J.pl;if(q&&!KS.slide){const k=Math.min(1,dt*2.5);KS.pos.x+=(q.x-KS.pos.x)*k;KS.pos.z+=(q.z-KS.pos.z)*k;KS.yawT=q.rot;if(q.B){if(q.bed){if(!JH.bed)JH.bed={x:q.x,z:q.z,q:bldLocal(q.B,q.x,q.z),B:q.B};}else{JH.bed=null;JH.bsT=RT+3;KS.bedY=0;}K.root.position.y=Math.max(q.bed?K.root.position.y:0,(q.y-.005)*clamp((T-J.t0)/.8,0,1));}}}
 // the floor of his own tent on a slope: up the step and in, like everybody who lives there
 if(KS.mode==='normal'&&!KS.riding){const H=rtnJobHome(),r=H&&H.k==='h'?H.h:null;if(r&&r.fl&&r.g){const f=r.f||1,dx=KS.pos.x-r.pos.x,dz=KS.pos.z-r.pos.z,d2=dx*dx+dz*dz;if(d2<1.37*f*f){const y=Math.max(0,r.g.position.y+(KS.base==='lie'?.035:0)-gY(KS.pos.x,KS.pos.z))*(1-smooth(.9*f,1.17*f,Math.sqrt(d2)));if(y>.01)K.root.position.y=Math.max(K.root.position.y,y);}}}}
function slpJobDraw(near,bd){const J=SLP.J;if(!J.on||!near(KS.pos.x,KS.pos.z))return;const q=J.pl,e=J.ps>=J.t0?clamp(T-J.ps-.55,0,1):0;J.e0=e<=0;if(e>0?e<1:T<J.t0+4)SLP.pu=1;if(q&&!slpOpen(q))return;
 const p=KS.pos,h=KS.yaw,cs=Math.cos(h),sn=Math.sin(h),y=K.anchor.position.y+K.root.position.y-.005,ps=J.pose,sx=q?q.w/.6:1,off=ps==='back'?0:(ps==='right'?-.13:.13)*(1-sx);
 if(!q)slpAdd('mat',p.x-.62*sn,K.anchor.position.y,p.z-.62*cs,h,.6,1,1.72,'#8a7a62');
 if(e>0){slpPull(ps,p.x,y,p.z,h,sx,1,q?q.col:'#5d6b7a',e,off);slpTuck(J,CH.root,slpLegF(e));}
 if(e>0&&q&&q.bed&&!bd.has(q.bed)){bd.add(q.bed);const b=q.bed,B=q.B,z1=b.z-b.l*.12+.01,z0=b.z-b.l/2+.56,w=bldWorld(B,b.x,(z0+z1)/2);if(z1-z0>.02)slpAdd('mat',w.x,y-.02,w.z,B.rot,b.w-.06,1,z1-z0,q.col);}}
/* which way of moving he is shown in: lying down, asleep, and (when he only lies awake again) the old way */
{const f=desiredAnim;desiredAnim=function(){const s=f.apply(this,arguments);try{if(s&&s.key==='lie'&&SLP.on&&SLP.ok>0){const J=SLP.J;
   if(J.on||slpJobWant()){if(!J.on)slpJobStart();const a=AN.cur,L=CH.clips.Lie_down;if(AN.key==='lie_down'&&a&&L&&!a.paused&&a.time<L.duration-.12&&T<J.down+2)return J.dn||(J.dn={n:'Lie_down',once:true,key:'lie_down',fade:.3});   // he lies down to the end first
    const n='Sleep_'+J.pose;if(CH.clips[n]){const inst=KS.lieInstant;if(inst)KS.lieInstant=false;if(!(J.ps>=J.t0))J.ps=inst?T-9:T;if(inst||!J.sp||J.sp.n!==n||J.sp.fade!==.9)J.sp={n,key:'slp_'+J.pose,fade:inst?0:.9};return J.sp;}}
   else if(T<J.down&&CH.clips.Lie_down)return J.dn||(J.dn={n:'Lie_down',once:true,key:'lie_down',fade:.3});
   else if(AN.key==='lie_down'||/^slp_/.test(AN.key||''))return {n:'Death01',once:true,ts:.85,key:'lie',fade:.6,from:.995};}}catch(e){}return s;};}
/* going to bed he lies down (he does not fall down); out of his sleep he gets up as people do */
{const f=startAction;startAction=function(a){let was=null,sl=false;try{was=KS.base;sl=!!SLP.J.on||/^slp_|^lie_down$/.test(AN.key||'');
   // out of his sleep he gets up first, whatever he does next (he used to go from lying in his bed straight to sitting at the table)
   if(SLP.on&&SLP.ok>0&&a&&a.t==='base'&&was==='lie'&&sl&&a.v!=='lie'&&a.v!=='stand'&&CH.clips.LayToIdle&&!a.__up){KS.queue.unshift(Object.assign({},a,{__up:1,el:0}));a.v='stand';a.dur=0;}}catch(e){}const r=f.apply(this,arguments);
  try{if(SLP.on&&SLP.ok>0&&a&&a.t==='base'&&was!==a.v){
    if(a.v==='lie'){const nx=KS.queue[0];if(nx&&nx.t==='fn'&&/sleeping\s*=\s*(true|!0)/.test(String(nx.f))&&CH.clips.Lie_down){SLP.J.down=T+3.2;a.dur=Math.max(a.dur||0,Math.min(2.8,CH.clips.Lie_down.duration+.1));}}
    else if(was==='lie'&&sl&&a.v==='stand'&&CH.clips.LayToIdle){const D=CH.clips.LayToIdle.duration/1.05;lockAnim('LayToIdle',D,{once:true,ts:1.05,fade:.25});a.dur=D;SLP.J.up=T+D*.55;slpUntuck(SLP.J);}}}catch(e){slpErr('his bed',e);}return r;};}

{const f=updObjects;updObjects=function(dt){const r=f.apply(this,arguments);if(SLP.on)try{if(!SLP.ok)slpClips();slpJob(dt);slpRound(dt);if(SLP.mv.length)slpMove(dt);if(SLP.up.length)slpRise(dt);if(RT>=SLP.tI||SLP.tI>RT+5){SLP.tI=RT+(SLP.mv.length||SLP.pu?.03:.14);slpDraw();if(HR.list.length)slpCribs();}
   if(RT>=SLP.tF||SLP.tF>RT+9){SLP.tF=RT+.5;slpTents();}slpDeck();}catch(e){slpErr('round',e);}return r;};}
/* whoever is in their own tent stands on its floor: up the step and in, down the step and out. (Those lying in their place are held there by the sleep itself) */
/* (with two thousand tents this used to go over every tent and everybody in it on every frame. Now a tent with nobody near it, or with only settled sleepers in it, is looked at
   every eighth frame: nobody covers the last step and a half to their door faster than that) */
function slpDeck(){let any=false,D=SLP.dk;slpFolk(null);if(!D||D.v!==SLP.fkV){const A=[],was=new Map();if(D)for(let k=0,j=0;k<D.L.length;k+=2,j++)was.set(D.L[k],D.st[j]);for(const r of HOMES.values()){if(!r.fl)continue;const L=slpFolk(r);if(L.length)A.push(r,L);}
  const st=new Uint8Array(A.length>>1);for(let k=0,j=0;k<A.length;k+=2,j++){const w=was.get(A[k]);st[j]=w===undefined?1:w;}D=SLP.dk={v:SLP.fkV,L:A,st,f:D?D.f:0};}   // (a quiet tent stays a quiet tent when the list is made anew)
 const A=D.L,st=D.st,fr=D.f=(D.f+1)&7;for(let k=0,j=0;k<A.length;k+=2,j++){const s0=st[j];if(s0!==1&&((j+fr)&7)){if(s0)any=true;continue;}
  const r=A[k],L=A[k+1],f=r.f||1,R2=1.17*f,R22=R2*R2,N2=(R2+1.6)*(R2+1.6),rx=r.pos.x,rz=r.pos.z;let pf=0,ly=0;
  for(let i=0;i<L.length;i++){const o=L[i],p=o.g.position,dx=p.x-rx,dz=p.z-rz,d2=dx*dx+dz*dz;let up=0;
   if(d2<R22&&o.alive&&!o.held&&!o.air&&!o.carried&&!(o.downT>0)){const s=SLP.S.get(o.id);if(s&&s.o===o&&s.pl&&o.lifeAnim==='lie'){if(s.in)ly=1;else pf=1;continue;}up=Math.max(0,r.g.position.y-gY(p.x,p.z))*(1-smooth(.9*f,R2,Math.sqrt(d2)));pf=1;}else if(d2<N2)pf=1;
   if(up>.012){o.__sy=o.__dkY=up;o.__dkT=1;}else if(o.__dkT){o.__dkT=0;if(o.__sy===o.__dkY)o.__sy=0;o.__dkY=0;}}
  if(st[j]=pf?1:ly?2:0)any=true;}
 if(SLP.gs.size)for(const [o,r] of SLP.gs){const p=o.g.position,dx=p.x-r.pos.x,dz=p.z-r.pos.z,f=r.f||1,R2=1.17*f;let up=0;
   if(r.fl&&r.g.parent&&o.alive&&dx*dx+dz*dz<R2*R2&&!o.held&&!o.air&&!o.carried&&!(o.downT>0)){const s=SLP.S.get(o.id);if(s&&s.o===o&&s.pl&&o.lifeAnim==='lie'){any=true;continue;}up=Math.max(0,r.g.position.y-gY(p.x,p.z))*(1-smooth(.9*f,R2,Math.hypot(dx,dz)));}
   if(up>.012){o.__sy=o.__dkY=up;o.__dkT=1;any=true;}else{SLP.gs.delete(o);if(o.__dkT){o.__dkT=0;if(o.__sy===o.__dkY)o.__sy=0;o.__dkY=0;}}}
 if(any)BLD.syOn=true;}
/* somebody who sleeps in a tent that is not their own (a guest, a lover) is on its floor like the people of the tent */
function slpGuest(o,r){if(r&&r.fl&&!slpFolk(r).includes(o))SLP.gs.set(o,r);}
/* the mark "is on a raised floor" belongs only to somebody who is: getting up from a bed, a guest in a tent, or in their own tent */
function slpDkOk(o){if(SLP.gs.has(o))return true;for(const u of SLP.up)if(u.o===o)return true;const r=homeRec(o);if(!r||!r.fl)return false;const f=r.f||1,p=o.g.position;return (p.x-r.pos.x)**2+(p.z-r.pos.z)**2<1.37*f*f;}
/* ---------- waking ---------- */
/* whoever wakes in a bed sits up in it and steps down beside it; whoever wakes in a tent gets up where they lay, on its floor, and leaves by its door.
   (They used to drop into the mattress and rise through it; and in a tent they were thrown out through its wall the moment they woke, and got up on the grass) */
/* a spot on the floor of a house where somebody can stand: inside the walls, beside the beds, not in the furniture */
function slpClear(B,lx,lz){if(Math.abs(lx)>B.hw-.28||Math.abs(lz)>B.hd-.28)return null;for(const c of slpBeds(B))if(!c.mat&&Math.abs(lx-c.x)<c.w/2+.17&&Math.abs(lz-c.z)<c.l/2+.17)return null;
 const p=bldWorld(B,lx,lz);if(solShut(p.x,p.z,.2))return null;const t={x:p.x,y:0,z:p.z};try{bldPush(t,.25);}catch(e){}return Math.hypot(t.x-p.x,t.z-p.z)>.06?null:{x:p.x,z:p.z};}
function slpFree(B,lx,lz){for(let r=.2;r<2.9;r+=.2)for(let i=0;i<10;i++){const a=i*.6283+r*2.1,q=slpClear(B,lx+Math.sin(a)*r,lz+Math.cos(a)*r);if(q)return q;}return null;}
/* nobody stands in a bed. Whoever is sent to a spot inside one (to rest at home, to do a chore: such spots are picked around the bed that is theirs) goes to the floor beside it instead,
   and whoever is put down in one steps out of it. (Of those standing about in their house, one in eleven stood in a mattress) */
function slpOffBed(o){if(o.seated||o.held||o.air||o.carried||o.__rise||!bldHoused(o))return;const B=BLD.byId.get(+o.spec.homeShared.slice(1));if(!B||B.stage<5||B.k==='tower'||!(B.hw>0))return;
 const l=o.life;if(l&&(l.act==='sleep'||l.act==='nap'))return;const beds=slpBeds(B);if(!beds.length)return;
 const at=(x,z)=>{const a=bldLocal(B,x,z);if(Math.abs(a[0])>B.hw||Math.abs(a[1])>B.hd)return null;for(const c of beds)if(!c.mat&&Math.abs(a[0]-c.x)<c.w/2-.05&&Math.abs(a[1]-c.z)<c.l/2-.05)return a;return null;};
 const w=SLP.ob.get(o);if(w>RT&&w<RT+9)return;const t=o.target;if(t){const a=t.isVector3?at(t.x,t.z):null;if(!a)return;const q=slpFree(B,a[0],a[1]);if(q)o.target=new THREE.Vector3(q.x,t.y||0,q.z);else SLP.ob.set(o,RT+3);return;}
 if(o.moving)return;const p=o.g.position,a=at(p.x,p.z);if(!a)return;for(const u of SLP.up)if(u.o===o)return;const q=slpFree(B,a[0],a[1]);if(q)SLP.up.push({o,t:.72,x:p.x,z:p.z,y:0,to:q});else SLP.ob.set(o,RT+3);}
function slpSide(B,b,ax,az,o){const beds=slpBeds(B),lying=[];let mate=false;
 for(const [id,pl] of slpHouse(B)){const s=SLP.S.get(id);if(!s||s.o===o||!s.in||s.o.lifeAnim!=='lie')continue;lying.push(pl);if(pl.bed===b)mate=true;}
 // not onto somebody who is still asleep (a child on a mat at the foot of the bed), nor where somebody else is just stepping down
 const busy=p=>lying.some(q=>{const dx=p.x-q.x,dz=p.z-q.z,sn=Math.sin(q.rot),cs=Math.cos(q.rot),al=dx*sn+dz*cs;return al>-1.6&&al<.25&&Math.abs(dx*cs-dz*sn)<.33;})||SLP.up.some(u=>u.to&&Math.hypot(u.to.x-p.x,u.to.z-p.z)<.3);
 const ok=(lx,lz)=>slpClear(B,lx,lz);
 // their own side of the bed (a narrow gap will do); its foot; the far side only when nobody lies in the way
 const sx=ax>=b.x?1:-1,fz=b.z+b.l/2+.36,C=[[b.x+sx*(b.w/2+.34),az],[b.x+sx*(b.w/2+.2),az],[ax,fz]];if(!mate)C.push([b.x-sx*(b.w/2+.34),az],[b.x-sx*(b.w/2+.2),az]);
 let last=null;for(const [lx,lz] of C){const p=ok(lx,lz);if(!p)continue;if(!busy(p))return p;if(lz===fz)last=p;}return last;}
function slpWake(o,s){const q=s.pl;if(!q)return;
 if(q.rec){o.__slIn=q.rec;SLP.dk=null;if(q.rec.fl&&q.y>.04){o.__sy=o.__dkY=q.y;o.__dkT=1;BLD.syOn=true;slpGuest(o,q.rec);}return;}
 const B=q.B,b=q.bed;if(!B||!b||B.k==='tower'||!(q.y>.1)||!(B.hw>0))return;const p=o.g.position,a=bldLocal(B,p.x,p.z);
 o.__sy=q.y;o.__dkT=1;BLD.syOn=true;SLP.up.push({o,t:0,x:p.x,z:p.z,y:q.y,to:slpSide(B,b,a[0],a[1],o)});}
function slpRise(dt){for(let i=SLP.up.length-1;i>=0;i--){const u=SLP.up[i],o=u.o,p=o.g.position,l=o.life,end=()=>{SLP.up.splice(i,1);o.__dkT=0;if(!(o.seated&&/^sit/.test(o.lifeAnim||'')))o.__sy=0;};   // (somebody who has already sat down at the table keeps the height of the seat)
  if(!o.alive||o.held||o.air||o.carried||o.downT>0||o.lifeAnim==='lie'||o.seated){end();continue;}
  if(o.target||o.moving){if(u.to&&u.t<1.3){p.x=u.to.x;p.z=u.to.z;p.y=gY(p.x,p.z);}end();continue;}   // (called away at once: off the bed, not through it)
  u.t+=dt;if(l&&l.stage==='idle'&&u.t<1.45)l.wait=Math.max(l.wait||0,T+1.5-u.t);
  if(u.to){const e=smooth(.72,1.32,u.t);p.x=u.x+(u.to.x-u.x)*e;p.z=u.z+(u.to.z-u.z)*e;p.y=gY(p.x,p.z);}
  o.__sy=Math.max(.001,u.y*(1-smooth(.86,1.36,u.t)));BLD.syOn=true;if(u.t>=1.4)end();}}
{const f=npcLeave;npcLeave=function(o){let s=null;try{if(SLP.on&&o&&o.lifeAnim==='lie'){const e=SLP.S.get(o.id);if(e&&e.o===o&&e.in&&e.pl)s=e;}}catch(e){}const r=f.apply(this,arguments);if(s)try{slpWake(o,s);if(SLP.S.get(o.id)===s)slpDrop(o.id,s);}catch(e){slpErr('wake',e);}return r;};}
{const f=pushOut;pushOut=function(p,rad,skip,tx,tz){if(skip&&skip.__slIn)try{const o=skip,r=o.__slIn;if(!SLP.on||o.held||o.air||o.carried||homeRec(o)!==r&&SLP.gs.get(o)!==r||!r.g.parent)o.__slIn=null;else{const k=r.f||1,dx=p.x-r.pos.x,dz=p.z-r.pos.z;if(dx*dx+dz*dz>1.56*k*k)o.__slIn=null;else{tx=r.pos.x;tz=r.pos.z;}}}catch(e){}return f.call(this,p,rad,skip,tx,tz);};}
/* a family that has grown gets a larger tent, when nobody is looking */
function slpTents(){const L=[...HOMES.entries()];for(let i=0;i<4&&L.length;i++){const [id,r]=L[SLP.rr++%L.length],o=r.owner;if(!o||!o.spec||!o.spec.home||o.spec.wzd||r.f==null)continue;const m=slpTiny(o),f=slpSize(o);if(Math.abs(f-r.f)<.02&&(r.__cr||0)===m)continue;if(Math.abs(f-r.f)<.02){r.__cr=m;r.__slL=null;continue;}
  if(homeSeen(r.pos.x,r.pos.z)&&RT>(SNS.open||0)&&!(r.__sz>0&&RT>r.__sz)){if(!r.__sz)r.__sz=RT+240;continue;}if(OH.home===r)continue;dropHome(id);}}
/* anything that lies on a house's floor lies in its own place, however the rest of the village moves */
{const f=enterGame;enterGame=function(){try{for(const s of [...SLP.lg])slpUntuck(s);}catch(e){}SLP.up.length=0;SLP.gs.clear();SLP.kin=null;SLP.dk=null;SLP.S.clear();SLP.mv.length=0;SLP.hs.clear();SLP.fkT=-1;SLP.ri=0;SLP.t=SLP.tI=SLP.tF=0;return f.apply(this,arguments);};}
/* the little sleeping sign is for seeing it from afar: close by one sees that they sleep, and the sign was in front of their faces */
{const f=vIconTick;vIconTick=function(o){const r=f(o);try{const sp=o._ico;if(sp&&sp.visible&&o.lifeAnim==='lie'&&SLP.S.has(o.id)){const d=camera.position.distanceTo(sp.position),h=o.size?Math.min(o.size.y,2.2):1.8;sp.position.y-=h-.75;const a=clamp((d-8.5)/3.5,0,1);if(a<=0)sp.visible=false;else sp.material.opacity*=a;}}catch(e){}return r;};}
/* the cribs of the floors above the one that is looked at */
function slpCribs(){for(const C of SNS.cribs.values()){const t=C.pl&&C.pl.rise;if(!t||!C.m)continue;const v=!hrAbove(null,t);if(C.m.visible!==v)C.m.visible=v;}}
