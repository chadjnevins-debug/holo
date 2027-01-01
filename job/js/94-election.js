/* ============================================================
   94 THE ELECTION, OUT IN THE VILLAGE
   Who stands and who wins is settled in 12-systems.js (59: politics). Here is what can be seen of it:
   1. boards with posters in up to five places, from the day the vote is called until it is over;
   2. those who stand go about with two helpers who carry their signs, and shake hands; Job's helpers wait by the boards;
   3. speeches from a desk with flags, and Job gives his own when he is running;
   4. on the day, from nine to five: a table, a ballot box, a queue, and a board that says how many have voted;
   5. in the evening the count, paper by paper, on that same board, and it stays there until the next day;
   6. at the next daylight whoever won is sworn in, and is handed the chain by the one before.
   Nothing of this is saved beyond what 59 keeps in mem.pol: it is put up afresh whenever the game is opened.
   ============================================================ */
const ELC={t:0,st:0,key:'',pkey:'',pf:-99,tr:0,F:null,walls:[],old:[],plc:null,wn:0,rs:0,jw:0,jc:null,due:'',dt:0,sol:[],P:[],E:null,voted:new Set(),vt:0,r0:0,in:0,rallyT:0,said:[],log:[],jv:0,see:0};
/* of several lines the one that has not been said for longest */
const elcP=L=>{const k=Math.random()*L.length|0;let b=L[k],bi=1e9;for(let i=0;i<L.length;i++){const t=L[(i+k)%L.length],q=ELC.said.lastIndexOf(t);if(q<bi){bi=q;b=t;}}ELC.said.push(b);if(ELC.said.length>90)ELC.said.shift();return b;};
const elcF=o=>(o.spec.name||'someone').split(' ')[0];
const elcD=(o,x,z)=>Math.hypot(o.g.position.x-x,o.g.position.z-z);
function elcOk(){try{return WORLDOK.ready&&!WORLDOK.loading&&BLD.ready&&!SELFTEST.on;}catch(e){return false;}}
/* speeches, queues and handshakes are for the day and the evening, and for dry weather */
function elcOut(){try{return here()&&!S.dead&&!window.__NOAUTO&&!vlBad()&&!(WZ&&WZ.sh)&&!DRM.on&&!FATE.stop;}catch(e){return false;}}

/* how tall somebody is, and how badly they suit a part that asks for hands and for a face above the edge of a table (in steps of walking, to be weighed against the way there) */
const elcTall=o=>o.size?o.size.y:1.7,elcUnfit=o=>(ppHas(o.spec)?16:0)+(h=>h<1.4||h>2.1?45:0)(elcTall(o));
/* nothing is put up or taken away before the viewer's eyes: only where they are not looking, before they have seen anything at all, or while a page lies over the picture */
const elcBlind=()=>!running||!ELC.r0||RT-ELC.r0<1.5||!!document.querySelector('.sheetWrap.open');

/* ---------- 1. what is printed ----------
   one picture for everything: on top a poster each, below it the same as a sign to carry; the fourth place belongs to the village itself ("the village votes", "vote here") */
const ELC_SLG={work:{'-1':'Shorter days','1':'Full stores'},law:{'-1':'Mercy','1':'Iron law'},faith:{'-1':'The village first','1':'Honour the god'},grow:{'-1':'Room to breathe','1':'Build and grow'}};
/* a poster says what sets this one apart from the others: no two of them the same */
function elcSlgs(C){const used=new Set(),n=(c,k)=>C.filter(q=>q.pl[k]===c.pl[k]).length,u=(c,k)=>used.has(k+c.pl[k])?1:0;return C.map(c=>{const k=PKEYS.filter(k=>c.pl[k]).sort((a,b)=>u(c,a)-u(c,b)||n(c,a)-n(c,b))[0];if(k)used.add(k+c.pl[k]);return k||'';});}
const elcSlg=(c,k)=>k?ELC_SLG[k][c.pl[k]]:'For all of us';
function elcFit(x,t,w,px,min){for(;px>min;px-=2){x.font='900 '+px+'px Nunito,system-ui,sans-serif';if(x.measureText(t).width<=w)break;}x.font='900 '+px+'px Nunito,system-ui,sans-serif';return px;}
const elcLines=n=>{const w=String(n).toUpperCase().split(' ');if(w.length<2||w.join(' ').length<9)return [w.join(' ')];let b=1,bd=1e9;for(let i=1;i<w.length;i++){const d=Math.abs(w.slice(0,i).join(' ').length-w.slice(i).join(' ').length);if(d<bd){bd=d;b=i;}}return [w.slice(0,b).join(' '),w.slice(b).join(' ')];};
function elcTone(h,k){const c=new THREE.Color(h||'#888888');c.r=clamp(c.r*k,0,1);c.g=clamp(c.g*k,0,1);c.b=clamp(c.b*k,0,1);return '#'+c.getHexString();}
/* head and shoulders in three flat colours, like a lino print: skin, hair, beard and clothes are theirs */
function elcFace(x,cx,cy,r,s){const E=(a,b,w,h,c)=>{x.fillStyle=c;x.beginPath();x.ellipse(a,b,w,h,0,0,7);x.fill();};
 const sk=s.skin,hr=s.hair,cl=s.cloth,dk=elcTone(sk,.82),st=s.st;
 if(st==='long'||st==='buns'){E(cx,cy+r*.12,r*1.06,r*1.2,hr);if(st==='long'){x.fillStyle=hr;x.fillRect(cx-r*1.04,cy+r*.1,r*2.08,r*1.35);}else E(cx,cy-r*1.22,r*.42,r*.4,hr);}
 x.fillStyle=cl;x.beginPath();x.moveTo(cx-r*1.75,cy+r*2.5);x.quadraticCurveTo(cx-r*1.7,cy+r*1.45,cx-r*.5,cy+r*1.25);x.lineTo(cx+r*.5,cy+r*1.25);x.quadraticCurveTo(cx+r*1.7,cy+r*1.45,cx+r*1.75,cy+r*2.5);x.fill();
 x.fillStyle=elcTone(cl,.78);x.beginPath();x.moveTo(cx,cy+r*2.5);x.lineTo(cx,cy+r*1.25);x.lineTo(cx+r*.5,cy+r*1.25);x.quadraticCurveTo(cx+r*1.7,cy+r*1.45,cx+r*1.75,cy+r*2.5);x.fill();
 x.fillStyle=dk;x.fillRect(cx-r*.34,cy+r*.7,r*.68,r*.72);E(cx,cy+r*1.4,r*.36,r*.2,dk);E(cx-r*.86,cy+r*.1,r*.15,r*.22,dk);E(cx+r*.86,cy+r*.1,r*.15,r*.22,dk);
 E(cx,cy,r*.84,r*1.03,sk);x.save();x.beginPath();x.ellipse(cx,cy,r*.84,r*1.03,0,0,7);x.clip();x.fillStyle=dk;x.beginPath();x.ellipse(cx+r*.95,cy+r*.15,r*.5,r*1.2,0,0,7);x.fill();
 if(s.beard>.2){x.fillStyle=elcTone(hr,.9);x.beginPath();x.moveTo(cx-r*.9,cy+r*.12);x.quadraticCurveTo(cx-r*.6,cy+r*.5,cx,cy+r*.34);x.quadraticCurveTo(cx+r*.6,cy+r*.5,cx+r*.9,cy+r*.12);x.lineTo(cx+r*.9,cy+r*1.2);x.lineTo(cx-r*.9,cy+r*1.2);x.fill();}
 if(st!=='bald'){x.fillStyle=st==='buzz'?elcTone(hr,1.15):hr;x.beginPath();x.moveTo(cx-r,cy-r*.12);x.quadraticCurveTo(cx-r*.55,cy-r*.62,cx-r*.1,cy-r*.52);x.quadraticCurveTo(cx+r*.5,cy-r*.5,cx+r,cy-r*.05);x.lineTo(cx+r,cy-r*1.3);x.lineTo(cx-r,cy-r*1.3);x.fill();}x.restore();
 if(st!=='bald'&&st!=='buzz'){x.fillStyle=hr;x.beginPath();x.ellipse(cx,cy-r*.52,r*.94,r*.66,0,Math.PI,7);x.fill();}
 const ey='#2b2320';for(const q of [-1,1]){E(cx+q*r*.32,cy+r*.02,r*.16,r*.1,'#fbf7ee');E(cx+q*r*.32,cy+r*.03,r*.08,r*.09,ey);x.strokeStyle=elcTone(hr,.7);x.lineWidth=r*.09;x.lineCap='round';x.beginPath();x.moveTo(cx+q*r*.17,cy-r*.17);x.lineTo(cx+q*r*.48,cy-r*.2);x.stroke();}
 x.strokeStyle=elcTone(sk,.66);x.lineWidth=r*.07;x.beginPath();x.moveTo(cx+r*.02,cy+r*.08);x.lineTo(cx+r*.1,cy+r*.32);x.lineTo(cx-r*.04,cy+r*.33);x.stroke();x.strokeStyle=s.fem?'#a8433c':elcTone(sk,.5);x.lineWidth=r*.09;x.beginPath();x.arc(cx,cy+r*.36,r*.3,.35,Math.PI-.35);x.stroke();}
/* somebody whose body is a shape of its own (a made-up creature) has no such face: their strongest promise stands there instead */
function elcMark(x,cx,cy,r,k){k=k||'grow';x.font=Math.round(r*2.3)+'px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(PAREA[k].i,cx,cy+r*.5);x.textBaseline='alphabetic';}
function elcLook(c){if(c.job){const h=mem.hero||{};return {skin:h.skin||'#d9a884',hair:h.hair||HAIR_COL,cloth:'#8d97a3',st:'long',beard:h.fem?0:1,fem:!!h.fem};}
 const o=plCand(c),s=o&&o.spec;if(!s||ppHas(s))return null;const f=s.gender==='female';let st='long';try{st=lookStyle(s,f,false);}catch(e){}return {skin:s.skin_tone||'#c99a76',hair:s.hair_color||'#4a3426',cloth:s.outfit_color||'#6a7a8a',st,beard:f?0:+s.beard||0,fem:f};}
function elcPaint(camp,when){let c=ELC.cv;if(!c){c=ELC.cv=document.createElement('canvas');c.width=1024;c.height=512;}const x=c.getContext('2d');x.save();x.textAlign='center';x.textBaseline='alphabetic';x.fillStyle='#efe6d0';x.fillRect(0,0,1024,512);
 const paper=(X,Y,w,h)=>{x.fillStyle='#f4ecd8';x.fillRect(X,Y,w,h);};
 const SL=elcSlgs(camp.c.slice(0,3));camp.c.slice(0,3).forEach((q,i)=>{const X=i*256,col=PL_COL[i%4],L=elcLook(q);paper(X,0,256,352);x.save();x.beginPath();x.rect(X+8,8,240,336);x.clip();
  x.fillStyle=elcTone(col,1.5);x.globalAlpha=.34;x.fillRect(X+8,8,240,220);x.globalAlpha=1;x.fillStyle=col;x.globalAlpha=.55;x.beginPath();x.arc(X+128,116,92,0,7);x.fill();x.globalAlpha=1;
  if(L)elcFace(x,X+128,108,50,L);else elcMark(x,X+128,92,54,SL[i]);
  x.fillStyle=col;x.fillRect(X+8,222,240,122);x.fillStyle='#fffaf0';const N=elcLines(q.n);if(N.length<2){elcFit(x,N[0],218,62,18);x.fillText(N[0],X+128,286);}else{const p=Math.min(elcFit(x,N[0],218,46,16),elcFit(x,N[1],218,46,16));x.font='900 '+p+'px Nunito,system-ui,sans-serif';x.fillText(N[0],X+128,262);x.fillText(N[1],X+128,262+p*.95);}
  {const s=elcSlg(q,SL[i]);elcFit(x,s,218,25,14);x.fillText(s,X+128,332);}x.restore();
  // the same, to carry
  x.fillStyle=col;x.fillRect(X,352,256,160);x.strokeStyle='#fffaf0';x.lineWidth=5;x.strokeRect(X+9,361,238,142);x.fillStyle='#fffaf0';const f=String(q.n).split(' ')[0].toUpperCase();elcFit(x,'VOTE',200,40,20);x.fillText('VOTE',X+128,406);elcFit(x,f,216,78,22);x.fillText(f,X+128,478);});
 {const X=768,d='#27465f';paper(X,0,256,352);x.fillStyle=d;x.fillRect(X+8,8,240,336);x.fillStyle='#f4ecd8';elcFit(x,'THE VILLAGE',214,40,18);x.fillText('THE VILLAGE',X+128,66);elcFit(x,'VOTES',214,74,20);x.fillText('VOTES',X+128,134);
  // a box, and a paper going in
  x.fillStyle='#d9b27a';x.fillRect(X+68,196,120,76);x.fillStyle='#b98d55';x.fillRect(X+68,196,120,14);x.fillStyle='#3a2a1c';x.fillRect(X+98,200,60,6);x.save();x.translate(X+128,178);x.rotate(-.12);x.fillStyle='#fffaf0';x.fillRect(-22,-24,44,46);x.strokeStyle='#45975a';x.lineWidth=6;x.beginPath();x.moveTo(-11,-2);x.lineTo(-2,8);x.lineTo(13,-12);x.stroke();x.restore();
  x.fillStyle='#f4ecd8';elcFit(x,when,218,30,15);x.fillText(when,X+128,322);
  x.fillStyle=d;x.fillRect(X,352,256,160);x.strokeStyle='#f4ecd8';x.lineWidth=5;x.strokeRect(X+9,361,238,142);x.fillStyle='#f4ecd8';elcFit(x,'VOTE',200,70,20);x.fillText('VOTE',X+128,426);elcFit(x,'HERE',200,70,20);x.fillText('HERE',X+128,490);}
 x.restore();if(!ELC.tex){const t=ELC.tex=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy()||1);}ELC.tex.needsUpdate=true;
 if(!ELC.mat)ELC.mat=new THREE.MeshStandardMaterial({map:ELC.tex,roughness:.92,metalness:0});}

/* ---------- what it hangs on ---------- */
/* everything of wood is one piece in the paint the houses have, so none of it is a new way of drawing */
function elcGeo(seed,fn){const k=bldKit(seed);fn(k,{s:5,c:'in'},(o)=>Object.assign({s:5,c:'in',flat:1},o));const g=new THREE.BufferGeometry(),P=[],N=[],C=[];for(const b of k.bk.values()){for(const v of b.pos)P.push(v);for(const v of b.nor)N.push(v);for(const v of b.col)C.push(v);}
 g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.computeBoundingSphere();return g;}
/* printed faces: [x, y, z, width, height, turned round (0/1), tilt, cell, 0 = poster / 1 = sign] */
function elcFaces(L){const P=[],N=[],U=[],I=[];for(const [x,y,z,w,h,back,tilt,cell,sign] of L){const s=back?-1:1,c=Math.cos(tilt||0),n=Math.sin(tilt||0),b=P.length/3,u0=(cell*256+2)/1024,u1=(cell*256+254)/1024,v0=sign?2/512:162/512,v1=sign?158/512:510/512;
  for(const [a,q] of [[-1,-1],[1,-1],[1,1],[-1,1]]){const X=a*w/2,Y=q*h/2;P.push(x+s*(X*c-Y*n),y+X*n+Y*c,z);N.push(0,0,s);U.push(a<0?u0:u1,q<0?v0:v1);}I.push(b,b+1,b+2,b,b+2,b+3);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeBoundingSphere();return g;}
function elcPut(wood,face,x,z,ry,mat){const g=new THREE.Group(),a=new THREE.Mesh(wood,bldMat('wall'));a.castShadow=a.receiveShadow=true;g.add(a);if(face){const b=new THREE.Mesh(face,mat||ELC.mat);b.receiveShadow=true;g.add(b);}g.position.set(x,gY(x,z),z);g.rotation.y=ry;g.userData.__trChk=1;scene.add(g);return g;}
function elcGone(g,keep){if(!g)return;if(g.parent)g.parent.remove(g);if(!keep)g.traverse(q=>{if(q.geometry)q.geometry.dispose();});}
/* a board for n posters, printed on both sides, with a strip of coloured flags along the top and one that can be seen from afar */
function elcWall(n){const w=n*.72+.1,h=w/2;return {w,wood:elcGeo(7,(k,I,F)=>{for(const s of [-1,1]){k.box(.09,2.75,.09,s*h,-.4,0,BC.post,I);k.box(.15,.06,.15,s*h,2.34,0,BC.wood,I);}k.box(w,1.06,.05,0,.9,0,BC.plank,I);k.box(w+.12,.06,.1,0,.86,0,BC.wood,I);k.box(w+.12,.06,.1,0,1.94,0,BC.wood,I);
   k.box(w,.012,.012,0,2.24,0,'#e9dfc6',F());const m=n*3;for(let i=0;i<m;i++)k.geo(new THREE.CylinderGeometry(.085,.085,.014,3),i%4===3?'#f4ecd8':PL_COL[i%4%3],-h+(i+.5)*w/m,2.17,0,F({rx:-Math.PI/2}));
   k.box(.045,1.35,.045,h,2.36,0,'#e9dfc6',F());['#c9503f','#f4ecd8','#3b82c4'].forEach((c,i)=>k.box(.52,.1,.014,h+.27,3.34+i*.1,0,c,F()));}),
  face:elcFaces([0,1].flatMap(b=>Array.from({length:n},(_,i)=>[(i-(n-1)/2)*.72*(b?-1:1),1.42+(i%2?.012:-.01),(b?-1:1)*.032,.66,.905,b,((i*7+b*3)%5-2)*.008,i===n-1?3:i,0])))};}
/* where the boards stand: by the capitol, by the fire, and by the doors most people go in at; never before a door, never two close together. Worked out the same way every time, so they stand where they stood */
function elcSpots(w,max){const L=[],ok=(x,z,ry)=>{if(L.some(q=>Math.hypot(q.x-x,q.z-z)<26))return false;const cx=Math.cos(ry)*w/2,cz=-Math.sin(ry)*w/2;let lo=1e9,hi=-1e9;for(const k of [-1,-.35,.35,1]){const X=x+cx*k,Z=z+cz*k;if(!vlOpen(X,Z,.75)||bldAt(X,Z,.7)||plcWet(X,Z,.5)||solShut(X,Z,.3))return false;const y=gY(X,Z);lo=Math.min(lo,y);hi=Math.max(hi,y);}if(hi-lo>.45)return false;for(const s of [-1,1]){const X=x+Math.sin(ry)*s*1.1,Z=z+Math.cos(ry)*s*1.1;if(!vlOpen(X,Z,.4)||bldAt(X,Z,.4))return false;}return true;};
 const by=B=>{if(!B)return;const dx=B.hw+.9+w/2;for(const [lx,lz] of [[-dx,B.hd+1],[dx,B.hd+1],[-dx,B.hd-1.2],[dx,B.hd-1.2],[-dx,B.hd+3],[dx,B.hd+3],[-B.hw+.6,B.hd+5.4],[B.hw-.6,B.hd+5.4],[-dx-2,B.hd+2],[dx+2,B.hd+2]]){const p=bldWorld(B,lx,lz);if(ok(p.x,p.z,B.rot)){L.push({x:p.x,z:p.z,ry:B.rot,b:B.k});return;}}};
 by(civCap());try{const H=rtnJobHome();if(H&&H.k==='b')by(H.B);else if(H)hut:for(const r of [5,6.5,8,10])for(let i=0;i<12;i++){const a=i*TAU/12+.2,x=H.x+Math.sin(a)*r,z=H.z+Math.cos(a)*r;if(ok(x,z,a)){L.push({x,z,ry:a,b:'hut'});break hut;}}}catch(e){}if(L.length<max)fire:for(const r of [7.5,9,10.5,12,14,16.5])for(let i=0;i<16;i++){const a=i*TAU/16+.3,x=CAMP.pos.x+Math.sin(a)*r,z=CAMP.pos.z+Math.cos(a)*r,ry=a+Math.PI;if(ok(x,z,ry)){L.push({x,z,ry,b:'fire'});break fire;}}
 for(const k of ['market','eat','tower','school','shop','church','tavern','stadium','hosp','college','elec','bar','farm','lib']){if(L.length>=max)break;for(const B of bldDone(k)){if(L.length>=max)break;by(B);}}return L.slice(0,max);}
function elcWalls(camp){const q=elcBlind();for(const w of ELC.walls)if(w.g)ELC.old.push(w);ELC.walls.length=0;if(!camp){elcUp(q);elcSolid();return;}const t0=performance.now(),d=new Date(plMem().next),when=d.toLocaleDateString('en-US',{weekday:'long'})+', 9 to 5';elcPaint(camp,when);elcSolid(1);const n=Math.min(3,camp.c.length)+1,W=elcWall(n),V=plVoters().length,L=elcSpots(W.w,V<14?2:V<50?3:5);
 for(const s of L)ELC.walls.push(Object.assign(s,{g:null,f:W,w:W.w}));elcUp(q);elcSolid();ELC.log.push(['walls',ELC.walls.length,Math.round(performance.now()-t0)]);}
function elcUp(q){let n=0;for(let i=ELC.old.length-1;i>=0;i--){const w=ELC.old[i];if(q||wldHid(w.x,w.z)){ELC.old.splice(i,1);elcGone(w.g,ELC.old.some(o=>o.f===w.f));n++;}}for(const w of ELC.walls)if(!w.g&&(q||wldHid(w.x,w.z))){w.g=elcPut(w.f.wood,w.f.face,w.x,w.z,w.ry);n++;}if(n)elcSolid();}
/* they are solid: nobody walks through a board, a table or the legs of it */
/* when the game is opened, one of the boards stands where the eye falls on it: the nearest is put there, to one side of Job and facing you (only now, while nobody has looked yet) */
function elcShow(){const L=ELC.walls.filter(w=>w.g);if(!L.length)return;const c=elcCam(),y=elcEye(),W=L[0].w,seen=(x,z)=>elcSide(c,x,z)<.8&&elcSight(c,x,z);if(L.some(w=>Math.hypot(w.x-y.x,w.z-y.z)<14&&seen(w.x,w.z)&&Math.abs(Math.cos(Math.atan2(c.x-w.x,c.z-w.z)-w.ry))>.45))return;
 let b=null,bs=1e9;const va=elcAim();for(let i=0;i<54;i++){const R=5.5+(i%6)*1.3,a=va+(i%2?1:-1)*(.16+(i/6|0)*.055),x=y.x+Math.sin(a)*R,z=y.z+Math.cos(a)*R,d=Math.hypot(x-c.x,z-c.z),s=elcSide(c,x,z)+W*.5/d/Math.atan(Math.tan(camera.fov*Math.PI/360)*camera.aspect),v=Math.max(0,s-1)*4+Math.abs(R-8)*.12+(i/6|0)*.05;if(v>=bs||s>1.35)continue;
  const ry=Math.atan2(c.x-x,c.z-z),cx=Math.cos(ry),cz=-Math.sin(ry);let ok=true,lo=1e9,hi=-1e9;for(const k of [-.5,-.25,0,.25,.5]){const X=x+cx*k*W,Z=z+cz*k*W;if(!elcBare(X,Z,.45)||bldAt(X,Z,.5)||L.some(w=>Math.hypot(w.x-X,w.z-Z)<2)){ok=false;break;}const g=gY(X,Z);lo=Math.min(lo,g);hi=Math.max(hi,g);}if(!ok||hi-lo>.5||!elcSight(c,x,z))continue;bs=v;b={x,z,ry};}
 if(!b)return;const w=L.sort((p,q)=>Math.hypot(p.x-y.x,p.z-y.z)-Math.hypot(q.x-y.x,q.z-y.z))[0];elcGone(w.g,true);w.x=b.x;w.z=b.z;w.ry=b.ry;w.b='eye';w.g=elcPut(w.f.wood,w.f.face,w.x,w.z,w.ry);elcSolid();try{clearGrass([[new THREE.Vector3(b.x,0,b.z),W*.5]]);}catch(e){}ELC.log.push(['show',Math.round(Math.hypot(b.x-y.x,b.z-y.z))]);}
function elcSolid(bare){const S1=[];for(const w of bare?ELC.walls:ELC.walls.concat(ELC.old)){if(!w.g)continue;const c=Math.cos(w.ry),s=Math.sin(w.ry);for(let i=-2;i<=2;i++){const q=i*w.w/4.3;S1.push({x:w.x+c*q,z:w.z-s*q,r:.3,s:1});}}
 const Q=ELC.plc;if(Q){const at=(la,al,r)=>{const p=fAt(Q.F,al,la);S1.push({x:p.x,z:p.z,r,s:1});};if(Q.tab)for(const q of [-.55,0,.55])at(q,1,.36);if(Q.sign)at(-1.35,1.2,.15);if(Q.brd)for(const q of [-1.24,1.24])at(q,-.35,.15);}
 ELC.sol=S1;COL.t=0;}
{const f=solidObstacles;solidObstacles=function(){const fresh=RT>=COL.t,L=f.apply(this,arguments);if(fresh&&ELC.sol.length)for(const c of ELC.sol)L.push(c);return L;};}

/* ---------- where they vote ----------
   before the steps of the capitol if the eye is anywhere near it; otherwise on open ground where the viewer is looking; failing that, by the capitol or not far from the fire. It stays where it is as long as anything stands there.
   lat = to the right of somebody looking out from it, al = away from it. All of it stands close together, so that a narrow screen has it in one picture: the board high up at the back, the clerk, the table, and the queue coming in from the right */
const ELC_PTS=[[-.5,-2.4],[-.5,-1],[-.5,.6],[-.5,2.2],[1,-1.8],[1,0],[1,1.6],[2.2,-1],[2.2,2.4],[3.2,.4],[3.8,3.2],[4.3,-1.8],[4.3,1],[5.6,-1.6],[5.6,1.8]];
const elcFits=F=>ELC_PTS.every(([al,la])=>{const p=fAt(F,al,la);return elcBare(p.x,p.z,.4);});
const elcKey=()=>{const B=civCap();return B?B.id+'|'+B.x.toFixed(1)+'|'+B.z.toFixed(1):'-';};
function elcPlace(){const B=civCap(),k=elcKey(),y=elcEye();if(ELC.pkey===k&&ELC.F&&(ELC.plc||RT-ELC.pf<60)){ELC.pf=RT;if(ELC.F.far&&ELC.tr<14){ELC.tr++;const N=elcOpen(ELC_PTS,6);if(N)elcMow(ELC.F=N);}return ELC.F;}
 ELC.pkey=k;ELC.pf=RT;ELC.tr=0;ELC.ey=y;let cap=null;if(B){for(const lx of [3.8,-3.8,0,7,-7]){const F=elcLay(bldWorld(B,lx,B.hd+3.3),B.rot,B.id);if(!cap)cap=F;if(elcFits(F)){cap=F;break;}}if(Math.hypot(cap.c.x-y.x,cap.c.z-y.z)<48)return ELC.F=cap;}
 const N=elcOpen(ELC_PTS,6);if(N)return elcMow(ELC.F=N);if(cap){cap.far=1;return ELC.F=cap;}ELC.F=null;
 for(const r of [9,11,13,15.5,18,21,25])for(let i=0;i<20;i++){const a=i*TAU/20,F=elcLay({x:CAMP.pos.x+Math.sin(a)*r,z:CAMP.pos.z+Math.cos(a)*r},a+Math.PI);if(elcFits(F))return elcMow(ELC.F=F);}
 return null;}
/* the same when it is the viewer who comes to it, because the game is opened in the middle of it: level ground anywhere near the spot, with room in front to stand back and look, and the light on the faces */
function elcSite(y){const B=civCap(),t0=performance.now(),s=sun.position.clone().sub(sun.target.position).setY(0).normalize(),free=elcMap(y,44),front=[[7,-1.2],[7,1.2],[8.6,-1.4],[8.6,1.4],[10.2,-1.2],[10.2,1.2]];let best=null,bs=1e9;
 const bad=F=>{let lo=1e9,hi=-1e9;for(const [al,la] of ELC_PTS){const p=fAt(F,al,la),g=gY(p.x,p.z);lo=Math.min(lo,g);hi=Math.max(hi,g);}if(hi-lo>1)return 1e9;let v=(hi-lo)*.9+(1-s.x*F.ax.x-s.z*F.ax.z)*.3;for(const [al,la] of front){const p=fAt(F,al,la);if(!free(p.x,p.z))v+=bldAt(p.x,p.z,.6)?1:.4;}return v;};
 if(B&&Math.hypot(B.x-y.x,B.z-y.z)<70)for(const lx of [3.8,-3.8,0,7,-7]){const F=elcLay(bldWorld(B,lx,B.hd+3.3),B.rot,B.id);if(!elcFits(F))continue;const v=bad(F);if(v<bs){bs=v;best=F;}}if(best)return best;
 for(let j=0;j<11;j++){const R=j*2.6,n=j?12:1;if(R*.05>=bs||performance.now()-t0>45)break;for(let i=0;i<n;i++){const a=(i+(j%2)*.5)*TAU/n,x=y.x+Math.sin(a)*R,z=y.z+Math.cos(a)*R;if(!free(x,z))continue;
   for(let q=0;q<12;q++){const th=q*TAU/12,sx=Math.sin(th),cz=Math.cos(th);let ok=true;for(const p of ELC_PTS)if(!free(x+sx*p[0]+cz*p[1],z+cz*p[0]-sx*p[1])){ok=false;break;}if(!ok)continue;const F=elcLay({x,z},th),v=bad(F)+R*.05;if(v<bs){bs=v;best=F;}}}}
 return best?elcMow(best):null;}
/* whoever stands or sits just where it is going to be makes room for it */
function elcRoom(F,now){for(const o of people()){const p=o.g.position,dx=p.x-F.c.x,dz=p.z-F.c.z,al=dx*F.ax.x+dz*F.ax.z,la=dx*F.lat.x+dz*F.lat.z;if(al<-2.2||al>3.2||Math.abs(la)>2.9||!twFree(o)||o.__rise||o===TALKTO.o||o===KS.convo||o===NH.o)continue;
  const s=la<0?-1:1,q=[[al,3.9],[al+1.5,4.3],[al-1,4.3],[al,5.4]].map(([a,b])=>fAt(F,a,b*s)).find(q=>elcBare(q.x,q.z,.3));if(!q)continue;npcLeave(o);if(o.seated)o.seated=false;const l=o.life;l.stage='idle';l.act=null;l.wait=T+Rn(4,9);if(now)elcAt(o,q.x,q.z,F.c.x,F.c.z);else npcGo(o,q.x,q.z);}}
/* no grass through the tablecloth */
function elcMow(F){try{clearGrass([[1,-.5,.8],[1,.5,.8],[-.35,-1.2,.45],[-.35,1.2,.45],[1.2,-1.35,.4]].map(([al,la,r])=>{const p=fAt(F,al,la);return [new THREE.Vector3(p.x,0,p.z),r];}));}catch(e){}return F;}
function elcTable(F){const wood=elcGeo(11,(k,I,O)=>{const red='#8f3038',cr='#f4ecd8';k.box(1.6,.05,.74,0,.76,1,cr,O());k.box(1.52,.78,.66,0,-.02,1,red,O());k.box(1.54,.12,.02,0,.62,1.335,cr,O());k.box(1.54,.12,.02,0,.62,.665,cr,O());
   k.box(.4,.34,.32,.53,.81,1,'#b98d55',I);k.box(.44,.04,.36,.53,1.15,1,'#8a6238',I);k.box(.2,.012,.03,.53,1.19,1,'#1d1610',O());k.box(.2,.2,.012,.53,.88,1.165,cr,O());k.box(.05,.1,.014,.5,.92,1.17,'#45975a',O({rz:.75}));k.box(.05,.17,.014,.565,.9,1.17,'#45975a',O({rz:-.55}));
   k.box(.24,.05,.3,-.5,.81,1,'#fffaf0',O());k.box(.05,.012,.2,-.28,.812,.95,'#3a2a1c',O({ry:.4}));k.cyl(.035,.03,.08,-.12,.81,.86,'#33475a',O({seg:8}));
   k.box(.06,2,.06,-1.35,-.3,1.2,BC.post,I);k.box(.78,.5,.03,-1.35,1.3,1.2,BC.wood,I);}),face=elcFaces([[-1.35,1.55,1.22,.74,.46,0,0,3,1],[-1.35,1.55,1.18,.74,.46,1,0,3,1]]);return elcPut(wood,face,F.c.x,F.c.z,F.ry);}
/* the big board, above everybody's heads: its picture is drawn anew with every paper that is read out */
function elcBoard(F){const wood=elcGeo(13,(k,I,O)=>{for(const s of [-1,1]){k.box(.11,3.85,.11,s*1.24,-.4,-.35,BC.post,I);k.box(.07,.07,.5,s*1.24,1.72,-.35,BC.wood,I);}k.box(2.44,1.28,.05,0,1.94,-.35,BC.plank,I);k.box(2.6,.07,.12,0,1.88,-.35,BC.wood,I);k.box(2.6,.07,.12,0,3.2,-.35,BC.wood,I);k.box(2.84,.05,.5,0,3.45,-.35,'#7a4638',O({rx:.12}));});
 if(!ELC.bc){const c=ELC.bc=document.createElement('canvas');c.width=512;c.height=256;const t=ELC.bt=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy()||1);ELC.bm=new THREE.MeshStandardMaterial({map:t,roughness:.95,metalness:0});}
 const g=new THREE.BufferGeometry(),P=[],N=[],U=[];for(const s of [1,-1])for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){P.push(s*a*1.18,2.58+b*.6,-.35+s*.034);N.push(0,0,s);U.push((a+1)/2,(b+1)/2);}   // the same on both sides
 g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.computeBoundingSphere();return elcPut(wood,g,F.c.x,F.c.z,F.ry,ELC.bm);}
/* R = [[name, votes, colour], ...], top = the heading, foot = the line below */
function elcChalk(top,R,foot,tot){if(!ELC.bc)return;const k=JSON.stringify([top,R,foot]);if(ELC.bk===k)return;ELC.bk=k;const x=ELC.bc.getContext('2d');x.save();x.fillStyle='#20302b';x.fillRect(0,0,512,256);x.fillStyle='#2b3f38';x.fillRect(8,8,496,240);x.textBaseline='alphabetic';x.textAlign='left';x.fillStyle='#f4ecd8';elcFit(x,top,476,36,16);x.fillText(top,20,48);
 if(R.length){const h=R.length>2?50:62;R.forEach(([n,v,c],i)=>{const y=62+i*h;x.fillStyle=c;x.fillRect(20,y+6,10,h-14);x.fillStyle='#f4ecd8';elcFit(x,n,350,27,14);x.fillText(n,42,y+29);x.textAlign='right';x.font='900 32px Nunito,system-ui,sans-serif';x.fillText(String(v),494,y+31);x.textAlign='left';x.fillStyle='rgba(255,255,255,.14)';x.fillRect(42,y+36,452,9);x.fillStyle=c;x.fillRect(42,y+36,452*clamp(v/Math.max(1,tot),0,1),9);});}
 if(foot){x.fillStyle='#cfe0d6';if(R.length){elcFit(x,foot,476,24,13);x.fillText(foot,20,238);}else{x.textAlign='center';elcFit(x,foot,470,86,20);x.fillText(foot,256,150);}}x.restore();ELC.bt.needsUpdate=true;}
/* what stands at the polling place now: the table and the sign while there is something to put in the box, the board from the morning of the vote until a day after it */
function elcSetPlace(tab,brd,q){const F=(tab||brd)?elcPlace():null,Q=ELC.plc;if(Q&&(Q.F!==F||Q.tab!==!!tab||Q.brd!==!!brd)){elcGone(Q.gt);elcGone(Q.gb);ELC.plc=null;ELC.bk='';elcSolid();}if(!F||ELC.plc)return;if(!q&&!wldHid(F.c.x,F.c.z)&&++ELC.wn<75)return;ELC.wn=0;elcRoom(F,q);
 if(tab&&!ELC.mat&&plMem().camp)elcPaint(plMem().camp,'');ELC.plc={F,tab:!!tab,brd:!!brd,sign:!!tab,gt:tab?elcTable(F):null,gb:brd?elcBoard(F):null};elcSolid();}
/* how many have been by until now: most in the morning, at noon and before the doors close */
function elcShare(){const m=plMem(),q=clamp((NOW()-(m.next-POL.open))/POL.open,0,1);return .04+.9*(q+.045*Math.sin(q*Math.PI*6));}
/* (camp.vc is the highest number anybody has read on the board: whoever is seen voting adds one, and the clock catches up with it) */
const elcCast=n=>{const c=plMem().camp;return Math.min(n,Math.max(Math.round(n*elcShare()),c.vc||0));};
const elcOne=()=>{const c=plMem().camp,n=plVoters().length;c.vc=Math.min(n,elcCast(n)+1);};
function elcBoardNow(){const m=plMem(),ph=plPhase();if(!ELC.plc||!ELC.plc.brd||(VLF.ev&&VLF.ev.k==='vote'))return;
 if(ph==='polls'){const n=plVoters().length,v=elcCast(n);elcChalk('Votes cast so far',[],v+' of '+n);}
 else if(ph==='count')elcChalk('The '+plT()+' of the village',m.camp.c.map((c,i)=>[c.n,0,PL_COL[i%4]]),'The count begins shortly',1);
 else{const h=m.hist[m.hist.length-1];if(h&&h.v)elcChalk(h.w+' is '+plT(),h.v.map((v,i)=>[v[0],v[1],PL_COL[(v[2]==null?i:v[2])%4]]),'',h.v.reduce((a,v)=>a+v[1],0));}}
/* the whole of it follows from the state of the race: looked at once a second */
function elcSet(){const m=mem.pol,ph=plPhase(),camp=m&&m.camp,q=elcBlind(),k=camp?camp.t0+'|'+camp.c.map(c=>c.n+(c.id||'')).join()+'|'+new Date(m.next).getDate()+'|'+(civCap()?1:0):'';if(k!==ELC.key){ELC.key=k;elcWalls(camp);if(camp&&ELC.vt!==camp.t0){ELC.vt=camp.t0;ELC.voted.clear();ELC.vn=0;}}else if(ELC.old.length||ELC.walls.some(w=>!w.g))elcUp(q);
 const h=m&&m.hist[m.hist.length-1],after=!camp&&h&&h.v&&NOW()-h.t<22*36e5,vt=ph==='polls'||ph==='count',Q=ELC.plc,stay=!!Q&&(!!VLF.ev&&VLF.ev.F===Q.F||!q&&!wldHid(Q.F.c.x,Q.F.c.z));elcSetPlace(vt||stay&&Q.tab,vt||after||stay&&Q.brd,q);elcBoardNow();}

/* ---------- what they hold, and how ---------- */
const elcSignG={};
function elcSign(i){const g=new THREE.Group();if(!elcSignG.w)elcSignG.w=elcGeo(17,(k,I,O)=>{k.cyl(.024,.024,1.4,0,-.5,0,'#a9824a',O({seg:6}));k.box(.7,.45,.022,0,.86,0,'#e9dfc6',O());});const f=elcSignG[i]||(elcSignG[i]=elcFaces([[0,1.085,.0145,.68,.43,0,0,i,1],[0,1.085,-.0145,.68,.43,1,0,i,1]]));const a=new THREE.Mesh(elcSignG.w,bldMat('wall')),b=new THREE.Mesh(f,ELC.mat);a.castShadow=true;g.add(a,b);g.userData.keep=1;return g;}
INSTR.push('elsign','elsignup');
/* hands that really get hold of something: from the shoulder to the point (x,y,z), the elbow hanging down and a little outwards. false: this body has no such arm */
const ELC_V=Array.from({length:8},()=>new THREE.Vector3());
function elcReach(B,ax,v,sd,x,y,z,w,k){const u=B['upperarm_'+sd],l=B['lowerarm_'+sd],h=B['hand_'+sd],au=ax['upperarm_'+sd],al=ax['lowerarm_'+sd];if(!u||!l||!h||!au||!al)return false;const [s,e,q,D,P,c1,c2]=ELC_V;
 u.getWorldPosition(s);l.getWorldPosition(e);h.getWorldPosition(q);const a=s.distanceTo(e),b=e.distanceTo(q)+.085*k;D.set(x-s.x,y-s.y,z-s.z);const d=clamp(D.length(),Math.abs(a-b)+.02,a+b-.004);D.normalize();
 const m=(a*a-b*b+d*d)/(2*d),r=Math.sqrt(Math.max(0,a*a-m*m));P.copy(v.up).multiplyScalar(-1).addScaledVector(v.side,sd==='r'?.35:-.35).addScaledVector(v.fwd,-.2);P.addScaledVector(D,-P.dot(D)).normalize();
 c1.copy(D).multiplyScalar(m).addScaledVector(P,r);c2.copy(D).multiplyScalar(d).sub(c1);aimBone(u,au,c1.normalize(),w);aimBone(l,al,c2.normalize(),w);return true;}
/* the pole of a sign stands f in front of the chest, u up and s to the right, leaning a little (qx forward, qz sideways); the hands hold it at the heights hi and lo */
function elcPole(o,B,ax,v,w,f,u,s,hi,lo,qx,qz){const b=B.spine_03;if(!b)return false;const k=(o.model&&o.model.scale.y)||1,p=ELC_V[7];b.getWorldPosition(p);const ox=p.x+(v.fwd.x*f+v.side.x*s)*k,oy=p.y+u*k,oz=p.z+(v.fwd.z*f+v.side.z*s)*k,at=(sd,h)=>elcReach(B,ax,v,sd,ox+(v.fwd.x*qx-v.right.x*qz)*h*k,oy+h*k,oz+(v.fwd.z*qx-v.right.z*qz)*h*k,w,k);
 const r=at('r',hi);if(lo!=null)at('l',lo);lpPlace(o,B,v,f,u,s,0,qx,qz);return r;}
const elcGrip=(a,b,ka,kb)=>{const k=ka/(ka+kb),x=a.x+(b.x-a.x)*k,z=a.z+(b.z-a.z)*k;return {x,y:gY(x,z)+1.03*(ka+kb)/2,z};};
Object.assign(NEWG,{elhand:(B,el,w,v)=>{const G=ELC.hg;if(G)elcReach(B,CH.axis,v,'r',G.x,G.y+Math.sin(T*9)*.035,G.z,w,1);}});
Object.assign(LP,{
 elsign(o,B,ax,v,el,w){const s=Math.sin(el*1.6+(o.id%7))*.025;if(elcPole(o,B,ax,v,w,.34,-.06,.1,.02,o.moving?null:-.17,.04,s))return;lpArm(B,ax,'r',lpV(v,.45,-.85,.2),lpV(v,.62,.72,-.1),w);if(!o.moving)lpArm(B,ax,'l',lpV(v,.5,-.8,-.12),lpV(v,.7,.3,.62),w*.95);lpPlace(o,B,v,.36,-.06,.14,0,.04,s);},
 elsignup(o,B,ax,v,el,w){const s=Math.sin(el*7+(o.id%7));if(elcPole(o,B,ax,v,w,.31,.34+s*.07,.11,.05,-.15,0,s*.05))return;lpArm(B,ax,'r',lpV(v,.4,.45+s*.12,.3),lpV(v,.3,1,-.05),w);lpArm(B,ax,'l',lpV(v,.15,.85,-.45),lpV(v,.1,1,-.1+s*.15),w*.8);lpPlace(o,B,v,.3,.4+s*.07,.17,0,0,s*.07);},
 elshake(o,B,ax,v,el,w){const G=o.__elG;if(G&&elcReach(B,ax,v,'r',G.x,G.y+Math.sin(T*9)*.035,G.z,w,(o.model&&o.model.scale.y)||1))return;const s=Math.sin(el*9)*.09;lpArm(B,ax,'r',lpV(v,.62,-.72,.06),lpV(v,.98,.12+s,-.2),w);},
 elwave(o,B,ax,v,el,w){const s=Math.sin(el*7);lpArm(B,ax,'r',lpV(v,.2,.35,.8),lpV(v,.15,1,.15+s*.35),w);},
 eldrop(o,B,ax,v,el,w){const k=el<.9?0:Math.min(1,(el-.9)*2);lpArm(B,ax,'r',lpV(v,.6,-.55+k*.05,.12),lpV(v,1,.28-k*.5,-.12),w);if(B.Head)rotWorld(B.Head,v.right,.2*w);},
 eloath(o,B,ax,v,el,w){lpArm(B,ax,'r',lpV(v,.15,-.35,.9),lpV(v,.22,1,.05),w);lpArm(B,ax,'l',lpV(v,.62,-.7,-.05),lpV(v,1,.02,.16),w);},
 elbook(o,B,ax,v,el,w){lpArm(B,ax,'r',lpV(v,.5,-.8,.2),lpV(v,.9,.3,-.42),w);lpArm(B,ax,'l',lpV(v,.5,-.8,-.2),lpV(v,.9,.3,.42),w);if(B.Head)rotWorld(B.Head,v.right,.1*w);},
 elgive(o,B,ax,v,el,w){lpArm(B,ax,'r',lpV(v,.7,-.2,.16),lpV(v,.9,.42,-.1),w);lpArm(B,ax,'l',lpV(v,.7,-.2,-.16),lpV(v,.9,.42,.1),w);}});
{const f=makeProp;makeProp=function(k){if(!/^el(paper|chain|bible)$/.test(String(k)))return f.apply(this,arguments);const g=new THREE.Group(),M=(geo,c,r,m,x,y,z)=>{const s=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:LC(c),roughness:r,metalness:m}));s.position.set(x,y,z);s.castShadow=true;g.add(s);return s;};
  if(k==='elpaper')M(new THREE.BoxGeometry(.1,.008,.15),'#fffaf0',.9,0,0,.02,.1);
  else if(k==='elchain'){const t=M(new THREE.TorusGeometry(.13,.014,5,20),'#e0b040',.35,.8,0,-.1,.05);t.scale.y=1.25;M(new THREE.CylinderGeometry(.045,.045,.014,12),'#e8c060',.3,.8,0,-.28,.06).rotation.x=Math.PI/2;}
  else{M(new THREE.BoxGeometry(.24,.05,.32),'#5a2f2a',.7,0,0,.03,.12);M(new THREE.BoxGeometry(.22,.055,.3),'#f2ead6',.9,0,.004,.031,.12);}return g;};}
/* a sign in hand, as the lute is held */
function elcCarry(o,i,up){try{if(!ELC.mat)return;if(!o.rprop||o.rprop.userData.el!==i){if(o.rprop)vlDispose(o.rprop);const m=elcSign(i);m.userData.el=i;m.userData.owner=o;m.visible=false;o.rprop=vlMesh(m);}lpSet(o,up?'elsignup':'elsign');}catch(e){softErr('election sign',e);}}

/* ---------- who takes part ----------
   they are held the way people in a match are (o.__ev), by a group of their own that is not one of the two games or the one great event */
function elcGroup(k,label){return {k:'elc',kind:k,label,parts:[],spect:[],meshes:[],t0:T,t:T,over:false,c:{x:0,z:0}};}
function elcHeld(E,o){return !!(o&&o.alive&&o.__ev===E&&o.life&&!o.held&&!o.air&&!o.carried&&!(o.dying>0));}
function elcKeep(E){let n=0;E.parts=E.parts.filter(o=>{if(elcHeld(E,o)){n++;return true;}if(o.__ev===E)evRelease(o);return false;});return n;}
function elcLet(E,o){if(!E)return;if(o){if(o.__ev===E)evRelease(o);E.parts=E.parts.filter(q=>q!==o);return;}E.over=true;for(const q of E.parts.slice())if(q.__ev===E)evRelease(q);E.parts.length=0;}
/* somebody who has nothing better to do, is out of doors and on the ground */
function elcFree(o){return plVoter(o)&&evFree(o)&&twFree(o)&&!o.__rise&&!o.forcePlan&&!o.__wet&&!o.__sea&&!(o.spec.dis&&/blind|deaf/.test(JSON.stringify(o.spec.dis)))&&o!==TALKTO.o&&o!==KS.convo&&o!==NH.o;}
/* helpers, clerks and voters may be called away from what they are doing, as long as nobody is waiting for it */
function elcCall(o){return plVoter(o)&&twFree(o)&&!o.__ev&&!o.__rise&&o!==TALKTO.o&&o!==KS.convo&&o!==NH.o&&o.life.act!=='sleep'&&!/^(doctor|nurse|guard|police|judge|president)$/.test(o.spec.role||'')&&!(o.life.act==='bgo'&&/^(wedguest|hosp|birth)/.test(o.life.why||''))&&!(o.spec.due&&o.spec.due-NOW()<8*36e5);}
function elcNear(L,x,z,n,hands){return L.map(o=>[o,elcD(o,x,z)+(hands?elcUnfit(o):0)]).sort((a,b)=>a[1]-b[1]).slice(0,n).map(q=>q[0]);}
/* put somebody somewhere at once: only when nobody sees them go or come, or in the very first moment */
function elcAt(o,x,z,fx,fz){const p=o.g.position;try{if(o.__rise)hrDown(o);}catch(e){}p.x=x;p.z=z;p.y=gY(x,z);o.target=null;o.moving=false;o._hx=null;o.__nav=null;o.__path=null;if(fx!=null){evFace(o,fx,fz);o.g.rotation.y=o._yawT;}}
function elcBring(o,x,z,now){const p=o.g.position;if(elcD(o,x,z)<2)return;if(now||(wldHid(p.x,p.z)&&wldHid(x,z)&&elcD(o,x,z)>12))elcAt(o,x,z);else{if(elcD(o,x,z)>24)wldHop(o,x,z);evGo(o,x,z);}}
/* the place the eye rests on */
function elcEye(){const t=controls.target;return {x:t.x,z:t.z};}
/* walkers come to rest half a step short of where they are sent. Where it matters they are sent that much further; true once they stand there */
function elcTo(o,x,z,run){const p=o.g.position,dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);if(d<.17||(d<.62&&!o.target&&!o.moving)){o.target=null;return true;}const k=(.22+(o.radius||.3)*.5)/(d||1);evGo(o,x+dx*k,z+dz*k,run);return false;}
/* no house between the two (the one the eye is in does not count) */
function elcClear(ax,az,bx,bz){const n=Math.ceil(Math.hypot(bx-ax,bz-az)/1.3),H=bldAt(ax,az,.4);for(let i=1;i<n;i++){const B=bldAt(ax+(bx-ax)*i/n,az+(bz-az)*i/n,.2);if(B&&B!==H)return false;}return true;}
const elcBare=(x,z,r)=>vlOpen(x,z,r+.05)&&!plcSolid(x,z,r)&&!plcWet(x,z,.5);
/* where the camera is, worked out from the way it is turned: in the moment of going in it has not got there yet */
const elcCam=()=>{const t=controls.target,c=Math.cos(controls.el)*controls.r;return {x:t.x+Math.sin(controls.az)*c,y:t.y+Math.sin(controls.el)*controls.r,z:t.z+Math.cos(controls.az)*c};},elcAim=()=>controls.az+Math.PI;
/* how far to the side of the picture a spot lies (0 = in the middle, 1 = at its edge) */
const elcSide=(c,x,z)=>Math.abs(wrapA(Math.atan2(x-c.x,z-c.z)-elcAim()))/Math.atan(Math.tan(camera.fov*Math.PI/360)*camera.aspect);
/* would somebody standing there be seen? No house, no tent, no stall and no cart in between */
function elcSight(c,x,z){const y=elcEye(),y1=gY(x,z)+1.15,dx=x-c.x,dz=z-c.z,l2=dx*dx+dz*dz||1;for(const o of solidObstacles()){if(o.r<.5)continue;const k=((o.x-c.x)*dx+(o.z-c.z)*dz)/l2;if(k<.1||k>.95)continue;const ex=c.x+dx*k-o.x,ez=c.z+dz*k-o.z;if(ex*ex+ez*ez>o.r*o.r*.8)continue;if(c.y+(y1-c.y)*k<gY(o.x,o.z)+(o.o?o.o._colH||1.5:o.h||(o.r>.85?2.3:1.3)))return false;}return elcClear(y.x,y.z,x,z);}
const elcLay=(c,a,b)=>{const ax={x:Math.sin(a),z:Math.cos(a)};return {c,ax,lat:{x:ax.z,z:-ax.x},ry:a,bld:b||0};};
/* what is free round about, looked up half a metre by half a metre and remembered for as long as one search takes */
function elcMap(y,R){const L=[],M=new Map(),put=(x,z,r)=>{if(Math.hypot(x-y.x,z-y.z)<R+r)L.push(x,z,(r+.6)*(r+.6));};for(const c of solidObstacles())put(c.x,c.z,c.r);for(const h of HOMES.values())put(h.pos.x,h.pos.z,.95);put(CAMP.garden.x,CAMP.garden.z,2.1);put(CAMP.pos.x,CAMP.pos.z,2.8);put(POND.pos.x,POND.pos.z,(POND.rEff||POND.r)+.4);const n=L.length;
 return (x,z)=>{const a=Math.round(x*2),b=Math.round(z*2),k=a*8192+b;let v=M.get(k);if(v===undefined){x=a/2;z=b/2;v=Math.hypot(x,z)<WR-2;for(let i=0;v&&i<n;i+=3)if((x-L[i])*(x-L[i])+(z-L[i+1])*(z-L[i+1])<L[i+2])v=false;if(v&&(bldAt(x,z,.6)||plcWet(x,z,.5)||solShut(x,z,.5)))v=false;M.set(k,v);}return v;};}
/* open ground for a gathering where the viewer can see it: some way behind the spot the eye rests on, its front turned towards them. P = the points [along, across] that have to be free, len = how far it reaches towards the viewer */
function elcOpen(P,len){const y=elcEye(),c=elcCam(),va=elcAim(),t0=performance.now(),free=elcMap(y,len+20);let best=null,bs=1e9;
 for(let q=0;q<21;q++){const w=Math.ceil(q/2);if(w*.16>=bs||performance.now()-t0>30)break;const a=va+(q%2?1:-1)*w*.14;
  for(let j=0;j<12;j++){const R=len+1+j*1.3,x=y.x+Math.sin(a)*R,z=y.z+Math.cos(a)*R,s0=w*.16+Math.abs(j-2)*.3+Math.max(0,elcSide(c,x,z)-.5)*3;if(s0>=bs||!free(x,z))continue;const face=Math.atan2(c.x-x,c.z-z);
   for(const tn of [.25,-.25,.6,-.6]){const th=face+(q%2?tn:-tn),sx=Math.sin(th),cz=Math.cos(th);let ok=true;for(const p of P)if(!free(x+sx*p[0]+cz*p[1],z+cz*p[0]-sx*p[1])){ok=false;break;}if(!ok)continue;
    const F=elcLay({x,z},th);let lo=1e9,hi=-1e9,s=s0;for(const [al,la] of P){const p=fAt(F,al,la),g=gY(p.x,p.z);lo=Math.min(lo,g);hi=Math.max(hi,g);}if(hi-lo>1)continue;
    for(const la of [-1.5,0,1.5]){const p=fAt(F,1,la);if(!elcSight(c,p.x,p.z))s+=la?.8:1.4;}if(s>=bs)continue;best=F;bs=s;if(s<s0+.1)break;}}}
 return best;}
/* a spot for two or three people in front of the viewer, to the right (1) or to the left (-1) */
function elcFront(r,side){const y=elcEye(),c=elcCam(),va=elcAim();let b=null,bs=1e9;for(let i=0;i<40;i++){const R=r+(i%5)*1.1,k=.1+(i/5|0)*.16,a=va+(i%2?1:-1)*side*(i%2?k:k*.7),x=y.x+Math.sin(a)*R,z=y.z+Math.cos(a)*R,s=(i/5|0)*.2+(i%5)*.12+Math.max(0,elcSide(c,x,z)-.75)*3;if(s>=bs||!elcBare(x,z,.55))continue;const v=s+(elcSight(c,x,z)?0:1.6);if(v<bs){bs=v;b={x,z,ry:Math.atan2(c.x-x,c.z-z)};}}
 if(b)return b;const g=elcGround(y.x,y.z,r,side>0?0:1);if(g)g.ry=va+Math.PI;return g;}
/* places to stand and watch from, and none of them in a tent, a tree or a wall; the nearest to the front first. The way that is left open between them runs from what there is to see to where it is seen from */
const elcSeats=(F,n,a0)=>{const L=[],th=wrapA(controls.az-F.ry),k=Math.abs(th)<.75?Math.tan(th):0;for(let r=0;r<4;r++)for(let q=0;q<6;q++){const c=q>>1,al=a0+r*1.15,p=fAt(F,al,(k?.35+(al-1.4)*k:0)+(q%2?1:-1)*(1.15+r*.12+c*1.12+(r%2?.3:0)));if(elcBare(p.x,p.z,.3))L.push([r+c*.8+(c>1?1.6:0),p]);}return L.sort((a,b)=>a[0]-b[0]).slice(0,n).map(q=>q[1]);};
/* those who come to watch: whoever is about. Giants look on from elsewhere, or nobody would see anything but their back; of the others, the taller the further back */
function elcCrowd(E,F,not,n,a0,lab,now){const L=elcNear(people().filter(o=>elcCall(o)&&!not.has(o)&&elcTall(o)<2.25),F.c.x,F.c.z,n+5).slice(0,n).sort((a,b)=>elcTall(a)-elcTall(b)),P=elcSeats(F,L.length,a0).sort((a,b)=>(a.x-b.x)*F.ax.x+(a.z-b.z)*F.ax.z);P.forEach((s,i)=>{const o=L[i];evWatch(E,o,s.x+Rn(-.15,.15),s.z+Rn(-.15,.15),lab);elcBring(o,s.x,s.z,now);});return P.length;}
/* somebody on an errand whose way leads right through the middle of it stops and looks on, as anybody would (once a second; the errand waits) */
function elcPass(E,F,a0,lab){if(T<(E.pn||0))return;E.pn=T+.8;if(E.spect.length>17)return;const M=fAt(F,2.2,.35);let S=null;
 for(const o of pplNow()){if(!o.target||o.__ev||!o.alive||o.g.visible===false)continue;const p=o.g.position,dx=p.x-M.x,dz=p.z-M.z,d=dx*dx+dz*dz;if(d>90||d<3)continue;const ux=o.target.x-p.x,uz=o.target.z-p.z,l=ux*ux+uz*uz;if(l<1)continue;const q=clamp(-(dx*ux+dz*uz)/l,0,1);if(Math.hypot(dx+ux*q,dz+uz*q)>1.9)continue;
  if(!elcCall(o)||evKept(o)||elcTall(o)>=2.25)continue;if(!S)S=elcSeats(F,24,a0);const s=S.find(s=>!E.spect.some(w=>w.life&&w.life.ev===E&&Math.hypot((w.__evS||w.target||w.g.position).x-s.x,(w.__evS||w.target||w.g.position).z-s.z)<.7));if(!s)return;S=S.filter(w=>w!==s);npcLeave(o);evWatch(E,o,s.x,s.z,lab);if(E.spect.length>17)return;}}
function elcSay(o,t,sec,force){try{if(o&&o.alive&&npcHear(o)>0)npcSay(o,t,sec||Math.max(2.4,t.length/11.5+.9),!!force);}catch(e){}}

/* ---------- 2. going about for votes ---------- */
const ELC_HI=["Good to see you. I'm {n}, and I'd like your vote.","You know me. Everybody knows me. Vote for me anyway.","I won't promise you the moon. I asked. It isn't for sale.","Before you say no: what would have to change for you to say yes?","Vote for somebody who has shaken your hand. Like this.","I've been round forty doors today. Yours is the first that didn't squeak.","What do you need? Not the village. You.","Somebody has to do it. Better somebody who wants to.","I've got a plan, a pen, and very sore feet.","Three things. I forget two of them, but the first one's good."];
const ELC_ASK={work:{'-1':"Shorter days, and a proper meal at the end of them. That's all I ask.",'1':"We work a little longer, and nobody counts beans in winter."},law:{'-1':"Nobody gets locked up on gossip. Not while I'm there.",'1':"If somebody steals your hens, I want them found the same day."},faith:{'-1':"Less kneeling, more mending. That's the plan.",'1':"I think we should look up a little more often. Don't you?"},grow:{'-1':"No more hammering before breakfast. I mean it.",'1':"More roofs, more neighbours, more soup. What's not to like?"}};
const ELC_YES=["You have my vote. You had it at the handshake.","I was going to vote for you anyway, but this is nice.","Yes. And my neighbour too, once I've had a word.","Done. Now go and see the others.","You came and asked. Nobody else did."];
const ELC_MAY=["I'll think about it. I think slowly.","Ask me again on the day.","Hm. What does the other one say?","Good handshake. I'll remember the handshake.","Maybe. It depends who talks longest."];
const ELC_NO=["I'm voting for {x}. But well done for asking.","No. But you can have a biscuit.","{x} got here before you. Yesterday.","I'd rather vote for the goat. No offence. It's a good goat."];
const ELC_OUT=["Nobody about? Then wave at the windows.","Somebody will come. Smile.","Signs up, everybody. Higher. There."];
/* of those who go about, one at a time does so where the eye is */
const elcView=p=>{const W=ELC.P.filter(q=>q.o);return !!W.length&&W[ELC.in%W.length]===p;};
function elcParties(camp,now){const y=elcEye(),V=plVoters().length,nh=V<12?0:V<40?1:2,C=camp.c.slice(0,3),all=people().filter(elcCall),taken=new Set(camp.c.map(plCand).filter(Boolean));let free=elcNear(all.filter(o=>!taken.has(o)&&!plIsHead(o)&&!isElder(o)),y.x,y.z,70);const W=camp.c.map(plCand),poll=new Map(free.map(o=>[o,plLean(o,camp,W).n])),k0=ELC.P.length?0:Math.random()*C.length|0;
 for(let j=0;j<C.length;j++){const i=(j+k0)%C.length,c=C[i];if(ELC.P.some(p=>p.c===c))continue;const o=plCand(c);if(!c.job&&!(o&&elcCall(o)))continue;const view=!c.job&&!ELC.P.some(p=>p.o);if(view)ELC.in=0;
  const at=elcHome(c.job?'stand':view?'view':'',i,y),E=elcGroup('party','out for votes'),p={c,i,E,o:c.job?null:o,H:[],st:'go',t:T,q:null,n:0,at,next:T+1+j*1.5,mv:T+12};
  const own=free.filter(q=>poll.get(q)===c.n),n=c.job?Math.max(1,nh):nh,H=elcNear(own.length>=n?own:free,at.x,at.z,n,1);free=free.filter(q=>!H.includes(q));if(c.job&&!H.length)continue;
  if(p.o)evOwn(E,p.o,'out meeting the voters');for(const h of H){evOwn(E,h,'helping '+(c.job?plJobName():elcF(o))+' win votes');p.H.push(h);}
  ELC.P.push(p);if(c.job){p.st='stand';elcStand(p,now);}
  else{elcBring(p.o,at.x,at.z,now);p.H.forEach((h,k)=>{const s=elcTail(p.o,at,k);elcBring(h,s.x,s.z,now);});}ELC.log.push(['party',i,p.H.length]);}}
function elcStand(p,now){p.H.forEach((h,k)=>{const s=elcBeside(p.at,k);elcBring(h,s.x,s.z,now);h.__evS=s;if(now){evFace(h,s.fx,s.fz);h.g.rotation.y=h._yawT;}});}
/* where each of them begins: Job's helpers ('stand') by the nearest board or in front of the viewer, the one of the moment ('view') in front of the viewer too, the others by a board of their own */
function elcHome(how,i,y){const W=ELC.walls.filter(w=>w.g).sort((a,b)=>Math.hypot(a.x-y.x,a.z-y.z)-Math.hypot(b.x-y.x,b.z-y.z)),by=s=>({x:s.x+Math.sin(s.ry)*1.7,z:s.z+Math.cos(s.ry)*1.7,ry:s.ry,w:s}),n=W[0];
 if(how==='stand'&&n&&Math.hypot(n.x-y.x,n.z-y.z)<20&&elcClear(y.x,y.z,n.x,n.z)&&(!running||elcSide(elcCam(),n.x,n.z)<.95))return by(n);if(how){const g=how==='view'?elcFront(7.5,1):elcFront(9.5,-1);if(g)return g;}
 const s=W[(i+1)%Math.max(1,W.length)];return s?by(s):elcGround(y.x,y.z,9,i*2)||{x:CAMP.pos.x+6,z:CAMP.pos.z+i*2,ry:0};}
function elcGround(x,z,r,k){for(let i=0;i<18;i++){const a=(i+(k||0)*3)*2.39996,R=r+i*.35,X=x+Math.sin(a)*R,Z=z+Math.cos(a)*R;if(vlOpen(X,Z,.6)&&!bldAt(X,Z,.7)&&!plcWet(X,Z,.5)&&!solShut(X,Z,.3))return {x:X,z:Z,ry:0};}return null;}
function elcBeside(at,k){const s=at.w,ry=at.ry||0;if(s&&s.w){const q=(k?1:-1)*(s.w/2+.5),f=.55;return {x:s.x+Math.cos(ry)*q+Math.sin(ry)*f,z:s.z-Math.sin(ry)*q+Math.cos(ry)*f,fx:s.x+Math.cos(ry)*q+Math.sin(ry)*9,fz:s.z-Math.sin(ry)*q+Math.cos(ry)*9};}const q=(k?1:-1)*.8,X=at.x+Math.cos(ry)*q,Z=at.z-Math.sin(ry)*q;return {x:X,z:Z,fx:X+Math.sin(ry)*9,fz:Z+Math.cos(ry)*9};}
/* the two helpers walk a little behind, one on each side */
function elcTail(o,at,k){const p=o.g.position,dx=at.x-p.x,dz=at.z-p.z,d=Math.hypot(dx,dz),y=d>1?Math.atan2(dx,dz):o.g.rotation.y,s=k?1:-1;return {x:p.x-Math.sin(y)*1.25+Math.cos(y)*s*.85,z:p.z-Math.cos(y)*1.25-Math.sin(y)*s*.85};}
/* the next one to talk to: whoever is out of doors and on their feet, at leisure or at work, near to where the eye is (or, for the others, near to them) */
const elcGreet=q=>elcCall(q)&&!q.seated&&q.move!=='none'&&q.life.act!=='bgo'&&!(q.spec.sickUntil>NOW());
function elcWho(p){const y=elcEye(),o=p.o,a=o.g.position,view=elcView(p),cm=view?elcCam():null,cx=view?y.x:a.x,cz=view?y.z:a.z,ks=(o.model&&o.model.scale.y)||1;let b=null,bs=1e9;for(const q of people()){const z=q.g.position,d=Math.hypot(z.x-cx,z.z-cz);if(d>32||q===o||ELC.met&&ELC.met.has(q.id)||!elcGreet(q)||q.moving&&q.run||bldAt(z.x,z.z,.2))continue;const k=(q.model&&q.model.scale.y)||1;if(k/ks>1.35||k/ks<.72)continue;
  const v=d*.6+Math.hypot(z.x-a.x,z.z-a.z)*.7+(q.moving?4:0)+(q.life.act==='work'?3:0)+(Math.hypot(z.x-CAMP.pos.x,z.z-CAMP.pos.z)<5?9:0)+(cm?clamp(elcSide(cm,z.x,z.z)-.8,0,1.6)*9+(Math.hypot(z.x-cm.x,z.z-cm.z)<3.2?9:0):0)+Math.random()*4;if(v<bs){bs=v;b=q;}}return b;}
function elcTurn(){ELC.in++;}
/* near enough to shake hands: the last step is measured, because people otherwise stop a good bit before the place they were sent to. Whoever can't get quite so near stays where they are after a moment */
function elcClose(p,o,b,d,gap){const e=d-gap;if(e>.36){p.ct=0;return false;}if(e<=.05||p.ct&&(T-p.ct>1.1||T-p.ct>.25&&!o.target)){p.ct=0;return true;}if(!p.ct){p.ct=T;const a=o.g.position,k=(e+.3+(o.radius||.3)*.5)/d;o.target=new THREE.Vector3(a.x+(b.x-a.x)*k,0,a.z+(b.z-a.z)*k);o.run=false;}return false;}
const elcK=o=>(o.model&&o.model.scale.y)||1,elcArm=(ka,kb,ra,rb)=>Math.max(.4*(ka+kb),ra+rb+.03);
function elcParty(p){const E=p.E,o=p.o;elcKeep(E);p.H=p.H.filter(h=>elcHeld(E,h));const camp=plMem().camp;if(!camp||!camp.c.includes(p.c)||(o?!elcHeld(E,o):!p.H.length)||T-E.t0>600){elcPartyEnd(p);return;}
 const busy=q=>q&&(q===TALKTO.o||q===KS.convo),lead=o||p.H[0];
 for(const h of p.H)if(!h.rprop)elcCarry(h,p.i,false);
 if(p.st==='stand'){if(T>p.mv){p.mv=T+12;const y=elcEye();if(elcD(lead,y.x,y.z)>46){p.at=elcHome('stand',p.i,y);elcStand(p);}}
  p.H.forEach((h,k)=>{const s=h.__evS;if(!s)return;if(busy(h)){h.target=null;return;}if(!elcTo(h,s.x,s.z,elcD(h,s.x,s.z)>14))return;evFace(h,s.fx,s.fz);if(T>(h.__elT||0)){h.__elT=T+Rn(4,11);const up=Math.random()<.6;elcCarry(h,p.i,up);if(up&&T>(ELC.ht||0)&&qolInView(h)&&Math.random()<.5){ELC.ht=T+Rn(22,40);const n=plJobName(),H=HE('He','She');elcSay(h,elcP(['Vote for '+n+'! '+H+' talks to the sky and it talks back!','Here since the very beginning! Vote '+n+'!','Who else gets up at six to chop your wood?',H+"'s seen worse than us. Vote "+n+'!',n+' knows everybody by name! Most days!','Lost everything once, and still says good morning! '+n+'!','Ask '+n+' for help and '+HE('he','she')+' comes! Ask for a joke and '+HE('he','she')+' tries!','No big words! No big hat! '+n+'!']),0,true);}}});return;}
 if(busy(p.q)){if(p.q.__ev===E)elcLet(E,p.q);p.q=null;if(p.st==='meet'){o.lpose=null;o.lifeAnim=null;p.st='go';}p.next=T+1;}   // somebody else (or the player) is talking to them: on to the next
 if(busy(o)){for(const q of [o,...p.H])q.target=null;p.t=T;return;}
 if(p.st==='job'||p.st==='jmeet'){elcToJob(p);return;}
 const near=(q,k)=>{const s=elcTail(o,p.to||p.q&&p.q.g.position||o.g.position,k);if(elcD(q,s.x,s.z)>1.1)evGo(q,s.x,s.z,elcD(q,s.x,s.z)>6);else if(!o.target){q.target=null;if(p.q)evFace(q,p.q.g.position.x,p.q.g.position.z);}};
 if(p.st==='meet'){const q=p.q;if(p.said!==3&&(!q||q.__ev!==E)){p.q=null;p.st='go';p.next=T+1;return;}const el=T-p.t;p.H.forEach(near);
  if(!p.said&&el>.5){p.said=1;const k=PKEYS.filter(k=>p.c.pl[k]),t=Math.random()<.5&&k.length?(w=>ELC_ASK[w][p.c.pl[w]])(pick(k)):elcP(ELC_HI).replace('{n}',elcF(o));elcSay(o,t,0,true);p.g=1;p.len=Math.max(2.6,t.length/11.5+1.1);}
  if(p.said===1&&el>p.len+.9){p.said=2;const l=plLean(q,camp),gap=l.sc[l.n]-l.sc[p.c.n],t=gap<.05?elcP(ELC_YES):gap<1.3?elcP(ELC_MAY):elcP(ELC_NO).replace('{x}',String(l.n).split(' ')[0]);p.ok=gap<1.3;elcSay(q,t,0,true);plGain(p.c,q,gap<1.3?.45:.12);o.lifeAnim=null;evGesture(q,gap<.05?'yes':gap<1.3?'talk':'no');p.len2=p.len+Math.max(2.4,t.length/11.5+1.1)+.9;}
  if(p.said===2&&el>p.len2){p.said=3;if(p.ok)p.H.forEach(h=>elcCarry(h,p.i,true));lpSet(o,'elwave');p.t3=T;elcLet(E,q);}
  if(el<2.6&&el>.1){if(o.lpose!=='elshake'){o.__elG=q.__elG=elcGrip(o.g.position,q.g.position,elcK(o),elcK(q));lpSet(o,'elshake');lpSet(q,'elshake');}}else if(el>=2.6&&el<2.9){if(o.lpose==='elshake')o.lpose=null;if(q.lpose==='elshake')q.lpose=null;if(p.g===1&&p.said===1){p.g=2;vAnim(o,'talk');}}
  if(p.said===3&&T-p.t3>1.5){o.lpose=null;o.lifeAnim=null;p.H.forEach(h=>elcCarry(h,p.i,false));p.q=null;p.st='go';p.n++;p.next=T+Rn(.6,2);if(elcView(p)&&p.n%4===0)elcTurn();}return;}
 if(!p.q){p.H.forEach(near);if(T<p.next||elcAskJob(p))return;const q=elcWho(p);if(!q){/* nobody about: they stand where they can be seen, and wave */
   p.next=T+1.2;const y=elcEye(),view=elcView(p);if(view&&T>p.mv){p.mv=T+12;if(Math.hypot(p.at.x-y.x,p.at.z-y.z)>34)p.at=elcHome('view',p.i,y);}if(elcD(o,p.at.x,p.at.z)>1){p.to=p.at;elcGoFar(p,p.at.x,p.at.z);}
   else{p.to=null;o.target=null;evFace(o,p.at.x+Math.sin(p.at.ry)*9,p.at.z+Math.cos(p.at.ry)*9);if(T>(p.wv||0)){p.wv=T+Rn(5,9);lpSet(o,'elwave');p.H.forEach(h=>elcCarry(h,p.i,true));if(qolInView(o)&&Math.random()<.3)elcSay(o,elcP(ELC_OUT),0,true);}else if(T>p.wv-3.5&&o.lpose==='elwave'){o.lpose=null;p.H.forEach(h=>elcCarry(h,p.i,false));}}return;}
   if(o.lpose==='elwave')o.lpose=null;p.q=q;p.t=T;p.lim=T+10+elcD(o,q.g.position.x,q.g.position.z)*1.1;(ELC.met||(ELC.met=new Set())).add(q.id);if(ELC.met.size>160)ELC.met.clear();}
 const q=p.q,a=o.g.position,b=q.g.position,d=Math.hypot(a.x-b.x,a.z-b.z),gap=elcArm(elcK(o),elcK(q),o.radius||.3,q.radius||.3);
 if(q.__ev!==E&&!elcGreet(q)||T>p.lim){if(q.__ev===E)elcLet(E,q);p.q=null;p.next=T+.6;return;}
 if(d<6.5&&q.__ev!==E){evOwn(E,q,'talking to '+elcF(o));q.target=null;p.lim=Math.max(p.lim,T+12);}if(q.__ev===E)evFace(q,a.x,a.z);
 if(elcClose(p,o,b,d,gap)){o.target=null;evFace(o,b.x,b.z);p.st='meet';p.t=T;p.said=0;p.to=null;return;}if(p.ct){p.H.forEach(near);return;}
 const ux=(a.x-b.x)/d,uz=(a.z-b.z)/d;p.to={x:b.x+ux*gap,z:b.z+uz*gap};elcGoFar(p,p.to.x,p.to.z);p.H.forEach(near);}
/* a long way off and out of sight: they have been on their way for a while already */
function elcGoFar(p,x,z){const o=p.o;if(elcD(o,x,z)>24&&wldHid(o.g.position.x,o.g.position.z)){const a=o.g.position,x0=a.x,z0=a.z;wldHop(o,x,z);if(Math.hypot(a.x-x0,a.z-z0)>5)p.H.forEach((h,k)=>{const s=elcTail(o,{x,z},k);if(wldHid(h.g.position.x,h.g.position.z)&&wldHid(s.x,s.z))elcAt(h,s.x,s.z);});}elcTo(o,x,z,elcD(o,x,z)>16);}
/* ---- a hand for Job ----
   The first one a candidate walks up to is Job: that is where the eye is, and half the village asks him what he thinks. One of them each time you come, and a different one the next time */
const ELC_JASK=["You talk to everybody, and everybody listens. Can I count on you?","One vote, that's all. Yours would be worth ten.","What would you change first, if it were you?","People say you don't take sides. I'm here to spoil that.","I've got a programme. It's two sentences long. Want to hear it?","I need somebody who tells me when I'm wrong. And your vote."],
 ELC_JOLD=["You've sat in that chair. What should I know before I do?","You had the job. Was it the hours, or the people?","No hard feelings about last time. I'd still like your vote."],
 ELC_JRIV=["May the better one win. I mean that. I also mean me.","No hard feelings, whoever it is?","I read your poster. Good poster. Mine has a better face on it.","Whoever wins buys the other one supper. Deal?","I'm told I should be worried about you. Should I?"],
 ELC_JAGN=["Me again. Have you thought about it?","I said I'd come back. Here I am.","Still undecided? I've got all day. I've got until five on voting day."],
 ELC_JANS=["I'll think about it. I think better after breakfast.","Good handshake. I've voted for worse reasons.","Ask me again when you've mended something.","You came and asked. That's more than most."],
 ELC_JANR=["May the better one win. I'm not saying who that is.","Deal. Bring your own spoon.","You've got nerve. I like that. I'm still going to beat you."];
function elcAskJob(p){const camp=plMem().camp;if(ELC.gj||!camp||!elcView(p)||!elcJobCan()||playerChatting()||KS.convo||KS.base!=='stand'||KS.seat||elcJobIn()||NOW()-(camp.gt||0)<12e5||bldAt(KS.pos.x,KS.pos.z,.3)||elcD(p.o,KS.pos.x,KS.pos.z)>26||KS.queue.some(a=>!a.aut&&a.t!=='wait'&&a.t!=='gesture'&&a.t!=='fn'&&a.t!=='base'))return false;
 const L=camp.gj||(camp.gj=[]),n=i=>L.filter(k=>k===i).length,o=ELC.P.filter(q=>q.o);if(o.some(q=>n(q.i)<n(p.i))&&n(p.i)>0)return false;ELC.gj=1;p.st='job';p.t=T;p.lim=T+12+elcD(p.o,KS.pos.x,KS.pos.z)*1.2;p.jh=0;return true;}
function elcToJob(p){const o=p.o,a=o.g.position,J=KS.pos,d=Math.hypot(a.x-J.x,a.z-J.z)||1,ks=elcK(o),gap=elcArm(1,ks,.3,o.radius||.3),camp=plMem().camp,end=()=>{if(p.lk&&KS.lookAt===p.lk)KS.lookAt=null;p.lk=null;if(o.lpose==='elshake'||o.lpose==='elwave')o.lpose=null;o.lifeAnim=null;p.H.forEach(h=>elcCarry(h,p.i,false));p.st='go';p.to=null;p.next=T+1.2;if(ELC.jw>T)ELC.jw=0;if(p.jh&&!playerChatting()&&KS.cur&&KS.cur.t==='wait'){KS.cur=null;KS.queue.length=0;}p.jh=0;};
 const tail=()=>p.H.forEach((q,k)=>{const s=elcTail(o,J,k);if(elcD(q,s.x,s.z)>1.1)evGo(q,s.x,s.z,elcD(q,s.x,s.z)>6);else if(!q.target)evFace(q,J.x,J.z);});
 if(!elcJobCan()||KS.convo||playerChatting()||T>p.lim){end();return;}
 if(p.st==='job'){if(d<7&&!p.jh){p.jh=1;elcHush();clearQ();ELC.jw=T+30;Q(...toStand(),A.fn(()=>facePoint(new THREE.Vector3(a.x,0,a.z))),A.wait(30));}
  if(elcClose(p,o,J,d,gap)){o.target=null;evFace(o,J.x,J.z);p.lk=KS.lookAt=new THREE.Vector3(a.x,a.y+1.52*ks,a.z);try{facePoint(new THREE.Vector3(a.x,0,a.z));}catch(e){}p.st='jmeet';p.t=T;p.lim=T+45;p.said=0;elcQuiet();return;}
  if(p.ct){tail();return;}p.to={x:J.x+(a.x-J.x)/d*gap,z:J.z+(a.z-J.z)/d*gap};elcTo(o,p.to.x,p.to.z,d>11);tail();return;}
 tail();evFace(o,J.x,J.z);if(!KS.walking)KS.yawT=Math.atan2(a.x-J.x,a.z-J.z);const el=T-p.t;
 if(!p.said){if(el<.5||elcWaits(el,8)||el<4.5&&RT<NBvoice)return;const L=camp.gj,riv=camp.c.some(q=>q.job),old=plMem().hist.some(h=>h&&h.w===plJobName()),t=elcP(L.includes(p.i)?ELC_JAGN:riv?ELC_JRIV:old&&Math.random()<.6?ELC_JOLD:ELC_JASK);p.line=t;p.riv=riv;p.said=1;p.t1=T;p.len=Math.max(2.6,t.length/11.5+1.1);camp.gt=NOW();if(!L.includes(p.i))try{addEvent(elcF(o)+' came up to '+plJobName()+', shook '+HE('his','her')+' hand and asked for '+HE('his','her')+(riv?' word that there will be no hard feelings.':' vote.'));}catch(e){}L.push(p.i);if(L.length>12)L.splice(0,6);
  ELC.hg=o.__elG=elcGrip(a,J,ks,1);lpSet(o,'elshake');elcJobG('elhand',2.4);elcSay(o,t,0,true);return;}
 if(p.said===1){if(T-p.t1>2.3&&o.lpose==='elshake'){o.lpose=null;vAnim(o,'talk');}if(T-p.t1<p.len+.3)return;p.said=2;p.t2=T;o.lifeAnim=null;let k=false;
  if(elcJobUp()&&chatterOK())try{k=reactAI((o.spec.name||'Somebody')+', who is standing for '+plT()+(p.riv?' against '+HE('him','her'):'')+', has just walked up to '+HE('him','her')+', shaken '+HE('his','her')+' hand and said: "'+p.line+'" '+HE('He','She')+' answers in one short sentence.',.1,true);}catch(e){}
  if(!k&&elcJobUp())try{say(elcP(p.riv?ELC_JANR:ELC_JANS));}catch(e){}return;}
 if(p.said===2){if(T-p.t2<2.2||elcWaits(T-p.t2,10))return;p.said=3;p.t3=T;lpSet(o,'elwave');p.H.forEach(h=>elcCarry(h,p.i,true));return;}
 if(T-p.t3>1.6){p.n++;end();}}
/* two others who are in the middle of a chat leave off when something is said that is meant for everybody, or for Job; none begins meanwhile */
function elcQuiet(){try{if(CONV.on)cvStop('election');CONV.jobQ=null;}catch(e){}}
const elcMeet=()=>ELC.jw>T&&ELC.P.some(p=>p.st==='jmeet');
{const f=cvVoice;cvVoice=function(){return elcMeet()||f.apply(this,arguments);};}
function elcPartyEnd(p){elcLet(p.E);ELC.P=ELC.P.filter(q=>q!==p);ELC.again=T+25;}

/* ---------- 3. a speech ---------- */
const ELC_ROW=["Hear, hear!","That's what I said! Last week!","Louder at the back!","I can see {n} from here!","Finally somebody says it."],ELC_BOO=["And who pays for that?","Says you.","That's what the last one said.","Hm."];
function elcDesk(F,i){const g=new THREE.Group(),col=PL_COL[i%4],wood=elcGeo(19+i,(k,I,O)=>{k.box(1.5,.24,1.1,0,-.1,-.15,BC.plank,I);k.box(.66,.95,.34,0,.14,.52,BC.wood,I);k.box(.76,.05,.46,0,1.09,.5,col,O({rx:-.18}));for(const s of [-1,1]){k.box(.06,2.9,.06,s*1.25,-.3,-.55,BC.post,I);k.box(.5,.34,.014,s*1.25+.27,2.2,-.55,s<0?col:'#f4ecd8',O());}}),face=elcFaces([[0,.66,.694,.6,.38,0,0,i,1]]);
 const a=new THREE.Mesh(wood,bldMat('wall')),b=new THREE.Mesh(face,ELC.mat);a.castShadow=a.receiveShadow=true;g.add(a,b);const p=fAt(F,-1.5,0);g.position.set(p.x,gY(p.x,p.z),p.z);g.rotation.y=Math.atan2(F.ax.x,F.ax.z);g.userData.owner=null;return g;}
/* open ground for it: before the capitol if the eye is anywhere near there, otherwise where the viewer is looking */
const ELC_RAL=[[-2.1,-1.7],[-2.1,0],[-2.1,1.7],[-1.4,-2.2],[-1.4,2.2],[0,0],[1.2,-2],[1.2,0],[1.2,2],[3.4,-2],[3.4,0],[3.4,2]];
function elcField(){const y=elcEye(),B=civCap();if(B&&Math.hypot(B.x-y.x,B.z-y.z)<40){const F=elcLay(bldWorld(B,0,B.hd+5.4),B.rot,B.id);if(ELC_RAL.every(([al,la])=>{const p=fAt(F,al,la);return elcBare(p.x,p.z,.4);}))return F;}
 const F=elcOpen(ELC_RAL,4.2)||vlField(6,5,y)||vlField(5,4,y);if(F&&!F.bld)try{const p=fAt(F,-1.2,0);clearGrass([[new THREE.Vector3(p.x,0,p.z),1.3]]);}catch(e){}return F;}
/* can he be there at all? And can he speak just now? (In the first seconds he is still thinking of a greeting: that must not keep him away) */
const elcJobCan=()=>!S.dead&&KS.mode==='normal'&&!KS.sleeping&&!KS.riding&&!KS.swimming&&!DRM.on&&!KS.carry&&!(INC.on&&INC.talk==='job'),elcJobUp=()=>elcJobCan()&&!playerChatting()&&!AI.busy&&!KS.convo;
/* he was about to have a word with somebody: that has to wait */
function elcHush(){try{const c=CONV.on,p=CONV.plan;if(p&&(p.a==='job'||p.b==='job'))cvClear();if(c&&(c.a==='job'||c.b==='job'))cvStop('gone');}catch(e){}}
/* what his hands do while he speaks: through his own row of things to do, with a wait behind it, so that nothing else comes into his head meanwhile */
function elcJobG(v,d){try{if(KS.cur&&KS.cur.t!=='wait'&&KS.cur.t!=='gesture')return;KS.queue.length=0;KS.cur=null;KS.gesture=null;Q(A.g(v,d),A.wait(25));}catch(e){}}
function elcJobTo(E,s,f,sec,hold){E.jq=1;E.js=s;try{elcHush();clearQ();Q(...toStand(),A.walk(s.x,s.z,.3),A.fn(()=>{facePoint(new THREE.Vector3(f.x,0,f.z));if(E.k==='oath'&&!E.fc)KS.lookAt=new THREE.Vector3(f.x,gY(f.x,f.z)+1.5,f.z);}),hold?A.g('hold',sec):A.wait(sec||60));}catch(e){}}
const elcJobIdle=()=>elcJobCan()&&!playerChatting()&&!KS.convo&&!KS.cur&&!KS.queue.some(a=>!a.aut);
/* or busy only with something that came into his own head: for his own speech he leaves that */
const elcJobOwn=()=>elcJobCan()&&!playerChatting()&&!KS.convo&&(!KS.cur||!!KS.cur.aut)&&!KS.queue.some(a=>!a.aut);
EVK.rally={label:'a speech before the vote',big:1,min:2,icon:'📣',announce:E=>E.cand.n+' is speaking to the village.',
 start(E,c,opts){const camp=plMem().camp,cd=opts.c,job=cd&&cd.job,o=job?null:plCand(cd);if(!camp||!cd||!ELC.mat||(!job&&!(o&&(evFree(o)||opts.take))))return false;const F=elcField();if(!F)return false;const i=camp.c.indexOf(cd);E.F=F;E.c=F.c;E.cand=cd;E.o=o;E.i=i;E.job=job?1:0;
  const V=c.filter(q=>q!==o&&!plRuns(q)),H=elcNear(V,F.c.x,F.c.z,40,1).filter(q=>plLean(q,camp).n===cd.n&&!isElder(q)).slice(0,2);if(V.length<4||!H.length)return false;
  E.desk=elcDesk(F,i);E.meshes.push(vlMesh(E.desk));const at=fAt(F,-1.62,0);E.at=at;if(o){evOwn(E,o,'speaking to the village');o.__evS=at;elcBring(o,at.x,at.z);}
  H.forEach((h,k)=>{evOwn(E,h,'holding up a sign for '+(job?plJobName():elcF(o)));h.__evS=fAt(F,-1.7,k?2.05:-2.05);elcBring(h,h.__evS.x,h.__evS.z);elcCarry(h,i,false);});E.H=H;
  elcRoom(F,false);elcCrowd(E,F,new Set([...H,...camp.c.map(plCand)]),11,1.5,'listening to '+(job?plJobName():elcF(o)),false);
  if(job)elcJobTo(E,at,fAt(F,4,0));
  const ks=PKEYS.filter(k=>cd.pl[k]).slice(0,3);E.q=[elcP(['Friends. Neighbours. Hear me out.','Thank you for coming. I see a lot of faces. Most of them awake.',"I'll be short. That's my first promise."])].concat(ks.map(k=>pick(PL_PITCH[k][cd.pl[k]])),[elcP(['On '+new Date(plMem().next).toLocaleDateString('en-US',{weekday:'long'})+', from nine to five. Put your paper in the box.','Vote '+(job?plJobName():elcF(o))+'. You know where I live.'])]);E.qi=0;ELC.log.push(['rally',i]);return true;},
 tick(E,dt){const camp=plMem().camp,o=E.o,F=E.F;if(!camp||!camp.c.includes(E.cand)||(o&&!elcHeld(E,o))||vlBad()){evEnd(E,true);return;}const at=E.at,jb=E.job,there=jb?Math.hypot(KS.pos.x-at.x,KS.pos.z-at.z)<.9:E.phase!=='gather'||elcTo(o,at.x,at.z,elcD(o,at.x,at.z)>10);
  for(const h of E.H)if(elcHeld(E,h)){if(elcTo(h,h.__evS.x,h.__evS.z,elcD(h,h.__evS.x,h.__evS.z)>10)){const f=fAt(F,5,0);evFace(h,f.x,f.z);}if(!h.rprop)elcCarry(h,E.i,false);}
  if(E.phase==='gather'){if(jb&&!elcJobUp()){evEnd(E,true);return;}if(there&&T-E.t>4||T-E.t>34){if(!there){evEnd(E,true);return;}E.phase='speak';E.t=T;E.nx=T+1;if(o){o.target=null;elcAt(o,at.x,at.z);const f=fAt(F,4,0);evFace(o,f.x,f.z);}}return;}
  if(o){const f=fAt(F,4,0);evFace(o,f.x,f.z);if(o.model)o.model.position.y=(.03*(o.model.scale.y||1))+.14;o.__sy59=1;}
  if(E.phase==='speak'){if(T<E.nx)return;if(E.rs){E.rs=0;const P=E.spect.filter(q=>evSpectators(E).includes(q)),who=P[Math.random()*P.length|0];let up=0;for(const q of P){const l=plLean(q,camp),gap=l.sc[l.n]-l.sc[E.cand.n];if(gap<1.1&&Math.random()<.65){lpSet(q,Math.random()<.5?'cheer':'clap');q.__lpEnd=T+2;up++;}}for(const h of E.H)elcCarry(h,E.i,true);if(up>2)try{sfxAt('clap',.35,new THREE.Vector3(E.c.x,1,E.c.z));}catch(e){}
     if(who&&Math.random()<.55){const l=plLean(who,camp),gap=l.sc[l.n]-l.sc[E.cand.n];elcSay(who,gap<1.1?elcP(ELC_ROW).replace('{n}',jb?plJobName():elcF(o)):elcP(ELC_BOO),2.2,true);}E.nx=T+2.3;return;}
    for(const h of E.H)elcCarry(h,E.i,false);const line=E.q[E.qi++];if(!line){E.phase='end';E.t=T;return;}const d=Math.max(2.6,line.length/11.5+1.1);if(jb){if(!elcJobUp()){evEnd(E,true);return;}try{say(line);}catch(e){}elcJobG('speech',d);}else{evSay(o,line,d);lpSet(o,null);evGesture(o,E.qi%3===0?'point':E.qi%3===1?'talk':'cast');}E.nx=T+d;E.rs=E.qi>1?1:0;return;}
  if(E.phase==='end'&&T-E.t>1.6)evEnd(E);},
 finish(E){const camp=plMem().camp;if(!camp)return;let n=0;for(const q of E.spect)if(q.alive&&plVoter(q)){const l=plLean(q,camp),gap=l.sc[l.n]-l.sc[E.cand.n];plGain(E.cand,q,gap<1.6?.6:.15);n++;}POL.log.push(['rally',E.cand.n,n]);try{evCheer(E,2.2);}catch(e){}saveSoon();}};
{const f=evRelease;evRelease=function(o){try{if(o&&o.__sy59){o.__sy59=0;if(o.model)o.model.position.y=.03*(o.model.scale.y||1);}}catch(e){}return f.apply(this,arguments);};}

{const f=jobNotice;jobNotice=function(E){if(E&&E.jq)return;return f.apply(this,arguments);};}

/* ---------- 4. the day of the vote ---------- */
const ELC_BOX=["There. That was less frightening than I thought.","Is it secret? Good. Then I voted for somebody tall.","I folded it twice. Nobody must know.","Do I get a biscuit?","There. Now it's their problem.","My grandmother never got to do this."],ELC_CLK=["One paper each. One.","Fold it. In the box. Thank you.","Next, please.","Name? Yes, I know your name. I have to ask.","No talking in the queue. Well. Some talking in the queue."];
const elcQ=(F,i)=>fAt(F,1.28+i*.86,1.2+i*.58+(i%2?.1:-.04)),ELC_CK=[.36,-.12],ELC_BX=[1,.53];
function elcClerk(F,now){let b=null,bs=1e9;const C=new Set(plMem().camp.c.map(plCand)),p=fAt(F,...ELC_CK);for(const o of people()){if(C.has(o)||!elcCall(o)||plIsHead(o))continue;const r=o.spec.role||'',v=elcD(o,p.x,p.z)-(/^(clerk|crier|aide)$/.test(r)?60:/^(teacher|senator|librarian)$/.test(r)?25:0)-(isElder(o)?10:0)+elcUnfit(o);if(v<bs){bs=v;b=o;}}return b;}
function elcPolls(now){const Q=ELC.plc;if(!Q||!Q.tab)return;let G=ELC.E;const F=Q.F,camp=plMem().camp;if(!G){G=ELC.E=elcGroup('polls','voting');G.q=[];G.next=T+(now?2.5:1);G.c=F.c;const k=elcClerk(F,now);if(k){evOwn(G,k,'looking after the ballot box');G.ck=k;const p=fAt(F,...ELC_CK);elcBring(k,p.x,p.z,now);}
  if(now)for(let i=0;i<4;i++)elcVoter(G,F,i,true);}
 elcKeep(G);G.q=G.q.filter(o=>elcHeld(G,o));if(G.ck&&!elcHeld(G,G.ck))G.ck=null;if(!G.ck&&T>(G.kt||0)){G.kt=T+12;const k=elcClerk(F);if(k){evOwn(G,k,'looking after the ballot box');G.ck=k;}}
 if(G.ck){const p=fAt(F,...ELC_CK),f=fAt(F,4,.9);if(elcD(G.ck,p.x,p.z)>24)elcBring(G.ck,p.x,p.z);else if(elcTo(G.ck,p.x,p.z))evFace(G.ck,f.x,f.z);}
 if(G.q.length<5&&T>G.next){const a=ELC.vn;G.next=T+(a<14?Rn(2.5,6):a<40?Rn(7,16):Rn(18,40));elcVoter(G,F,G.q.length,false);}   // the longer one stands and watches, the more of them have been already
 G.q.forEach((o,i)=>{const s=elcQ(F,i),f=i?elcQ(F,i-1):fAt(F,...ELC_BX);if(o===TALKTO.o||o===KS.convo){o.target=null;return;}if(o.__elv)return;if(!elcTo(o,s.x,s.z,elcD(o,s.x,s.z)>16)){if(T-(o.__elT||T)>45&&i)elcLet(G,o);return;}o.__elT=T;evFace(o,f.x,f.z);if(i)return;
  o.__elv=T;lpSet(o,'eldrop');vlProp(o,'elpaper');});
 const o=G.q[0];if(o&&o.__elv){const el=T-o.__elv;if(el>1.5&&o.prop)propOff(o);if(el>.3&&!G.sp){G.sp=1;if(G.ck&&Math.random()<.4)elcSay(G.ck,elcP(ELC_CLK),0,true);}
  if(el>2.1){o.__elv=0;o.lpose=null;G.sp=0;ELC.voted.add(o.id);ELC.vn++;elcOne();ELC.log.push(['voted',o.id]);if(ELC.vn%2&&Math.random()<.55)elcSay(o,elcP(ELC_BOX),0,true);G.q.shift();elcLet(G,o);const e=fAt(F,3.2+Rn(0,1.5),-3.6);try{o.life.wait=T+30;npcGo(o,e.x,e.z);}catch(x){}elcBoardNow();}}}
/* who is next: whoever lives or happens to be nearby comes on foot; the ones from far off have been walking for a while */
function elcVoter(G,F,i,now){const L=people().filter(o=>elcCall(o)&&!ELC.voted.has(o.id)&&!plRuns(o));if(!L.length)return;const c=elcNear(L,F.c.x,F.c.z,24),o=pick(c);if(!o)return;evOwn(G,o,'voting');o.__elv=0;o.__elT=T;G.q.push(o);const s=elcQ(F,Math.max(i,G.q.length-1));elcBring(o,s.x,s.z,now);if(now){const f=i?elcQ(F,i-1):fAt(F,...ELC_BX);evFace(o,f.x,f.z);o.g.rotation.y=o._yawT;}}
/* Job votes as well, once, when he is near and has nothing else to do */
function elcJobVotes(){const camp=plMem().camp,G=ELC.E;if(!camp||camp.jv||!G||!ELC.plc||T<ELC.jv||!elcJobIdle())return;ELC.jv=T+30;const F=ELC.plc.F,d=Math.hypot(KS.pos.x-F.c.x,KS.pos.z-F.c.z);if(d>70)return;const s=fAt(F,1.85,.3),b=fAt(F,...ELC_BX);ELC.jw=T+8+d;try{elcHush();clearQ();Q(...toStand(),A.walk(s.x,s.z,.35),A.fn(()=>facePoint(new THREE.Vector3(b.x,0,b.z))),A.wait(.7),A.g('point',1.6),A.fn(()=>{if(Math.hypot(KS.pos.x-s.x,KS.pos.z-s.z)>1.3||camp.jv)return;camp.jv=1;ELC.jw=0;ELC.vn++;elcOne();try{addEvent(plJobName()+' put '+HE('his','her')+' paper in the ballot box.');}catch(e){}if(chatterOK())reactAI('He has just put his paper in the ballot box at the village election. One short sentence.',.3,true);elcBoardNow();saveSoon();}),A.wait(1.5));}catch(e){}}

/* ---------- 5. the count ---------- */
/* those on the ballot who can be there, and where they wait for it: one beside the other, to the right of the table */
const elcMates=camp=>camp.c.filter(c=>!c.job).map(c=>[c,plCand(c)]).filter(q=>q[1]&&(elcCall(q[1])||evFree(q[1])||q[1].__ev&&q[1].__ev.k==='elc')),elcWait=(F,n)=>fAt(F,1.5+n*.2,1.65+n*.95);
EVK.vote={label:'the count of the votes',big:1,min:2,icon:'🗳️',announce:E=>'They are counting the votes for '+plT()+'.',
 start(E,c,opts){const m=plMem(),camp=m.camp,Q=ELC.plc;if(!camp||!Q||!Q.brd)return false;const F=Q.F,now=opts.now;E.F=F;E.c=F.c;const C=new Set(camp.c.map(plCand).filter(Boolean)),k=(ELC.E&&ELC.E.ck&&elcHeld(ELC.E,ELC.E.ck))?ELC.E.ck:elcClerk(F);if(ELC.E){const g=ELC.E;ELC.E=null;elcLet(g);}if(!k)return false;
  E.ck=k;evOwn(E,k,'counting the votes');k.__evS=fAt(F,...ELC_CK);k.__evF=fAt(F,8,0);elcBring(k,k.__evS.x,k.__evS.z,now);crwNeed(k,120);E.C=elcMates(camp);E.C.forEach(([cd,o],n)=>{if(o.__ev)evRelease(o);evOwn(E,o,'waiting for the result');o.__evS=elcWait(F,n);o.__evF=fAt(F,8,0);elcBring(o,o.__evS.x,o.__evS.z,now);});
  if(camp.c.some(q=>q.job)&&elcJobCan()&&Math.hypot(KS.pos.x-F.c.x,KS.pos.z-F.c.z)<90){E.jb=1;elcJobTo(E,elcWait(F,E.C.length),fAt(F,8,0),100);}
  elcCrowd(E,F,new Set([...C,k]),13,4,'watching the count',now);
  const P=plPoll(camp);E.tally=P.tally;E.ln=new Map(P.who.map(w=>[w[0],w[1]]));const ch=P.who.map(w=>w[1]).sort(()=>Math.random()-.5),N=Math.min(26,ch.length);E.seq=[];for(let i=1;i<=N;i++){const t={};for(const q of camp.c)t[q.n]=0;const e=Math.round(ch.length*i/N);for(let j=0;j<e;j++)t[ch[j]]++;E.seq.push(t);}E.i=0;E.say=[Math.floor(N*.3),Math.floor(N*.65)];return true;},
 tick(E,dt){const camp=plMem().camp,F=E.F;if(!camp&&E.phase!=='won'){evEnd(E,true);return;}elcPass(E,F,4,'watching the count');E.t0=Math.max(E.t0,T-60);const tot=Math.max(1,plVoters().length),rows=t=>(camp||E.camp).c.map((c,i)=>[c.n,t[c.n]||0,PL_COL[i%4]]);
  for(const o of E.parts)if(o.__evS&&!o.__evGo&&elcTo(o,o.__evS.x,o.__evS.z,elcD(o,o.__evS.x,o.__evS.z)>12))evFace(o,o.__evF.x,o.__evF.z);
  if(E.phase==='gather'){if((T-E.t>5&&evNear(E.ck,E.ck.__evS.x,E.ck.__evS.z,.6)&&!elcWaits(T-E.t,18))||T-E.t>26){E.phase='count';E.t=T;E.nx=T+2.6;evSay(E.ck,elcP(['The box is open. Nobody breathe.',"Right. Let's see what you've all done.",'Quiet, please. I lose count easily.']),2.6);lpSet(E.ck,'hold');vlProp(E.ck,'elpaper');}return;}
  if(E.phase==='count'){if(T<E.nx)return;const t=E.seq[E.i++];if(!t){E.phase='still';E.t=T;evSay(E.ck,"That's the last one.",2);propOff(E.ck);E.ck.lpose=null;return;}elcChalk('The '+plT()+' of the village',rows(t),'',tot);
    const ld=Object.entries(t).sort((a,b)=>b[1]-a[1]),top=ld[0]&&ld[0][0];if(E.top&&top!==E.top&&E.i>3)for(const q of evSpectators(E))if(E.ln.get(q)===top){lpSet(q,Math.random()<.5?'cheer':'clap');q.__lpEnd=T+1.6;}E.top=top;
    E.nx=T+.85;if(E.say.includes(E.i-1)){const a=ld[0],b=ld[1];evSay(E.ck,a[1]===(b?b[1]:0)?a[1]+" each! I don't believe it.":a[0].split(' ')[0]+', '+a[1]+'.'+(b?' '+b[0].split(' ')[0]+', '+b[1]+'.':''),2.8);E.nx=T+2.9;}return;}
  if(E.phase==='still'){if(T-E.t<2.6)return;E.camp=camp;const w=plResult(E.tally,true);E.w=w;E.phase='won';E.t=T;const wc=E.camp.c.find(c=>c.n===w),o=wc&&!wc.job?plCand(wc):null;E.wo=o&&E.parts.includes(o)?o:null;evSay(E.ck,w+'! '+(E.tally[w]||0)+' votes. '+w+' is your '+plT()+'.',3.4);elcChalk(w+' is '+plT(),E.camp.c.map((c,i)=>[c.n,E.tally[c.n]||0,PL_COL[i%4]]).sort((a,b)=>b[1]-a[1]),'',tot);evCheer(E,3.5);const p=E.wo?E.wo.g.position:E.jb&&wc&&wc.job?KS.pos:E.ck.g.position;wdPetals({x:p.x,z:p.z},1.5,p.y);if(E.wo){lpSet(E.wo,'cheer');}for(const [c,q] of E.C)if(q!==E.wo&&E.parts.includes(q))lpSet(q,'clap');if(E.jb&&elcJobCan())elcJobG(wc&&wc.job?'cheer':'clap',2.6);return;}
  if(E.phase==='won'){const o=E.wo,el=T-E.t,los=E.C.map(x=>x[1]).filter(q=>q!==o&&E.parts.includes(q));if(o&&!E.s1&&el>3.8){E.s1=1;o.lpose=null;evSay(o,elcP(["Thank you. I'll try to deserve it. Most days.","I'm going to need a bigger desk.","I won? I won! I mean: thank you, all of you.","If you voted for somebody else: I saw nothing. It was secret."]),3.6);evGesture(o,'cast');}
   if(o&&los[0]&&!E.s2&&el>7.4){const a=los[0];a.lpose=null;if(elcD(a,o.g.position.x,o.g.position.z)>elcArm(elcK(a),elcK(o),a.radius||.3,o.radius||.3)+.04){a.__evGo=1;evGo(a,o.g.position.x,o.g.position.z);}else{E.s2=T;a.target=null;evFace(a,o.g.position.x,o.g.position.z);a.__evF=a.__evS=null;o.__evF={x:a.g.position.x,z:a.g.position.z};a.__elG=o.__elG=elcGrip(a.g.position,o.g.position,elcK(a),elcK(o));lpSet(a,'elshake');lpSet(o,'elshake');evSay(a,elcP(["Well done. I still think I'm right.","Congratulations. Don't touch my fence.","Good race. I'll be back."]),2.6);}}
   if(el>(E.s2?0:14)&&(!E.s2||T-E.s2>3.4))evEnd(E);}},
 finish(E){ELC.log.push(['count',E.i]);for(const o of E.parts)o.__evGo=0;}};

/* ---------- 6. sworn in ---------- */
/* places: with the book, being sworn in, with the chain */
const ELC_BY=[1.2,-.62],ELC_IN=[1.2,.62],ELC_HAND=[1.75,1.55];
/* while Job is speaking, or thinking of what to say, the others let him finish (but not for ever) */
const elcWaits=(el,max)=>el<max&&(T<(KS.speakingUntil||0)+.2||AI.busy&&AI.kind!=='bg');
/* by day and in the evening, for three days after the vote */
const elcOathOn=()=>{const m=plMem(),h=routine().hr,d=m.sw?NOW()-m.sw.t:0;return !!m.sw&&!!m.head&&h>=8.5&&h<20.5&&d>6*6e4&&d<3.2*864e5;};
EVK.oath={label:'the swearing-in',big:1,min:1,icon:'🏛️',announce:E=>(E.sm?'The ':'The new ')+plT()+' is being sworn in'+(E.sm?' again':'')+'.',
 start(E,c,opts){const m=plMem(),F=elcPlace(),sw=m.sw;if(!F||!sw||!m.head)return false;const h=m.job?null:plHead();if(!m.job&&!(h&&(elcCall(h)||evFree(h)||h.__ev&&h.__ev.k==='elc')))return false;if(m.job&&(!elcJobCan()||Math.hypot(KS.pos.x-F.c.x,KS.pos.z-F.c.z)>110))return false;const now=opts.now;E.F=F;E.c=F.c;E.h=h;E.job=m.job?1:0;E.sm=sw.s?1:0;
  let j=null,bs=1e9;for(const o of people()){if(o===h||!plVoter(o)||!twFree(o)||o.__ev||o.life.act==='sleep'||sw.f&&o.id===sw.f.id)continue;const r=o.spec.role||'',v=elcD(o,F.c.x,F.c.z)*.5-(r==='judge'?90:r==='pastor'?50:0)-(isElder(o)?30:0)+elcUnfit(o)*2;if(v<bs){bs=v;j=o;}}if(!j)return false;elcRoom(F,now);
  E.j=j;evOwn(E,j,'swearing in the '+plT());j.__evS=fAt(F,...ELC_BY);elcBring(j,j.__evS.x,j.__evS.z,now);vlProp(j,'elbible');lpSet(j,'elbook');crwNeed(j,150);
  E.hp=fAt(F,...ELC_IN);if(h){if(h.__ev)evRelease(h);evOwn(E,h,'being sworn in');h.__evS=E.hp;elcBring(h,E.hp.x,E.hp.z,now);crwNeed(h,150);}
  const f=sw.f,p=f&&!f.job?plById(f.id):null;if(p&&p!==j&&p!==h&&elcCall(p)){E.p=p;evOwn(E,p,'handing over the chain');p.__evS=fAt(F,...ELC_HAND);elcBring(p,p.__evS.x,p.__evS.z,now);vlProp(p,'elchain');crwNeed(p,150);}
  E.pj=!!(f&&f.job&&!m.job);if((E.pj||m.job)&&elcJobCan()&&Math.hypot(KS.pos.x-F.c.x,KS.pos.z-F.c.z)<110){elcJobTo(E,m.job?E.hp:fAt(F,...ELC_HAND),m.job?j.__evS:E.hp,110,E.pj);}else if(E.pj)E.pj=false;E.gj=!E.sm&&!E.p&&!E.pj?1:0;   // (nobody left to hand the chain on: the one with the book does it)
  E.meshes.push(vlMesh(elcFlags(F)));elcCrowd(E,F,new Set([h,j,E.p]),12,4,'at the swearing-in',now);ELC.log.push(['oath',E.pj?1:0]);return true;},
 tick(E,dt){const m=plMem(),F=E.F,h=E.h,j=E.j,p=E.p,jb=E.job;if(!m.head||(h&&!elcHeld(E,h))||!elcHeld(E,j)||(jb&&!elcJobCan()&&E.phase==='gather')||vlBad()){evEnd(E,true);return;}elcPass(E,F,4,'at the swearing-in');E.t0=Math.max(E.t0,T-90);elcHang(E.pj&&!E.chain);const out=fAt(F,9,0),hx=jb?KS.pos:h.g.position,jx=j.g.position;
  for(const o of [j,h,p])if(o&&elcHeld(E,o)&&o.__evS&&elcTo(o,o.__evS.x,o.__evS.z,elcD(o,o.__evS.x,o.__evS.z)>12)){const q=o===j?hx:o===h?(E.fc||jx):hx;evFace(o,q.x,q.z);}
  const at=(o,s)=>!o||evNear(o,s.x,s.z,.5),jt=s=>Math.hypot(KS.pos.x-s.x,KS.pos.z-s.z)<.8,nm=m.head.split(' ')[0];
  if(E.sm&&!E.chain&&!E.cx&&T-E.t>.5&&(jb||h.model&&!h._crw)){E.cx=1;elcChainOn(E);}   // (chosen again: the chain is round that neck already)
  if(E.phase==='gather'){if(at(j,j.__evS)&&(jb?jt(E.hp):at(h,E.hp))&&T-E.t>5&&!elcWaits(T-E.t,24)||T-E.t>45){if(!(jb?jt(E.hp):at(h,E.hp))){evEnd(E,true);return;}E.phase='oath';E.t=T;E.i=0;E.nx=T+1;const him=jb?'him':plHim(h);
    E.q=[[j,elcP(E.sm?['Quiet, please. You all know how this goes by now.','The same '+plT()+' as before. We do it properly all the same.']:['Quiet, please. All of you. Yes, you as well.','We have a new '+plT()+". Let's do it properly, for once."])],[j,nm+', put your hand on the book and say it after me.','oath'],[j,'I will look after this village.'],['h','I will look after this village.'],[j,"Also when it rains, and also when nobody's looking."],['h',elcP(["Also when it rains. And… also when nobody's looking.",'Also when it rains. Do I have to? Yes. Also then.'])],[j,"Then it's done. "+nm+(E.sm?' is still your ':' is your ')+plT()+'.','done'],...(E.sm?[]:[[E.gj?j:'p',elcP(["Here. It's heavier than it looks.",'Take it. It itches a bit at the neck.','Look after them. They bite, but only when hungry.']),'chain']]),['h',elcP(["Thank you. Now, who's been waiting longest? Come and see me first.",'Right. To work, then. After the cake.',"I've no speech. I've got a list. We start at the top."])]];}return;}
  if(E.phase==='oath'){if(T<E.nx||elcWaits(T-E.nx,11))return;const q=E.q[E.i++],mine=q&&(q[0]==='h'?jb:q[0]==='p'&&!p&&E.pj);if(mine&&(!elcJobUp()||!jt(E.js))&&(E.jw=(E.jw||0)+1)<14){E.i--;E.nx=T+1;return;}E.jw=0;if(!q){E.phase='end';E.t=T;evCheer(E,3);return;}const who=q[0]==='h'?h:q[0]==='p'?p:q[0],line=q[1],ev=q[2];if(ev==='oath'&&h)lpSet(h,'eloath');
    if(ev==='done'){evCheer(E,3.2);if(h)h.lpose=null;E.fc=out;if(jb){KS.yawT=Math.atan2(out.x-KS.pos.x,out.z-KS.pos.z);KS.lookAt=null;}wdPetals({x:hx.x,z:hx.z},1.6,hx.y);propOff(j);j.lpose=null;if(E.gj)vlProp(j,'elchain');else lpSet(j,'clap');}
    if(ev==='chain'){elcChainOn(E);if(j.lpose==='clap')j.lpose=null;if(p||E.gj)lpSet(p||j,'elgive');}
    if(!line){E.nx=T+.3;return;}const d=Math.max(2.4,line.length/11.5+1.1);if(q[0]==='h'&&jb||q[0]==='p'&&!p){if(elcJobUp())try{say(line);}catch(e){}elcJobG(q[0]==='p'?'hold':E.fc?'speech':'bless',q[0]==='p'?2.6:d);}else if(who&&who.alive){evSay(who,line,d);if(ev!=='oath'&&ev!=='chain'&&who!==h||E.i>7&&who===h)evGesture(who,who===j?'talk':'cast');}E.nx=T+d+.35;return;}
  if(E.phase==='end'&&T-E.t>3.2)evEnd(E);},
 finish(E){const m=plMem();m.sw=null;elcHang(false);elcChain(E);saveSoon();}};
/* until he hands it on, the chain hangs from Job's hand */
function elcHang(on){let g=ELC.jc;if(!on){if(g){if(g.parent)g.parent.remove(g);ELC.jc=null;}return;}const H=CH.ready&&CH.bones.hand_r;if(!H)return;if(!g){g=ELC.jc=makeProp('elchain');g.scale.setScalar(1/(H.getWorldScale(new THREE.Vector3()).x||1));H.add(g);}
 const q=H.getWorldQuaternion(new THREE.Quaternion()).invert(),y=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),KS.yaw);g.position.copy(new THREE.Vector3(Math.sin(KS.yaw)*.06,.02,Math.cos(KS.yaw)*.06).applyQuaternion(q).multiplyScalar(g.scale.x));g.quaternion.copy(q.multiply(y));}
/* two tall banners behind them, so that it can be seen from some way off that this is an occasion */
function elcFlags(F){const g=new THREE.Group(),a=new THREE.Mesh(elcGeo(23,(k,I,O)=>{for(const [x,c] of [[-2.5,'#8f3038'],[1.86,'#27465f']]){k.box(.07,3.9,.07,x,-.4,-.3,BC.post,I);k.box(.13,.09,.13,x,3.5,-.3,'#e0b040',O());k.box(.72,.05,.05,x+.3,3.32,-.3,BC.post,I);k.box(.58,1.5,.016,x+.34,1.82,-.3,c,O());k.box(.58,.09,.018,x+.34,1.9,-.3,'#f4ecd8',O());k.box(.2,.2,.02,x+.34,2.5,-.3,'#f4ecd8',O({rz:Math.PI/4}));}}),bldMat('wall'));a.castShadow=a.receiveShadow=true;g.add(a);g.position.set(F.c.x,gY(F.c.x,F.c.z),F.c.z);g.rotation.y=F.ry;return g;}
/* The chain goes round the neck of whoever is sworn in, and stays there until the people go home. It lies on them: round the back of the neck, over the shoulders and down onto the chest,
   on top of whatever they wear, so the shape of the one who wears it is looked up once (w: the root of the neck; x to the side, y up and z to the front, in the measure of a grown person) */
const ELC_ARM=/arm|hand|thumb|index|middle|ring|pinky|finger/i;
function elcLie(M,ms,w,f,k){const C=8,R=10,G=new Float32Array(C*R).fill(-9),v=new THREE.Vector3(),hard=[];let nape=9,top=-9;
 for(const m of ms){if(!m.isSkinnedMesh){let p=m.parent,arm=false;for(;p&&p!==M;p=p.parent)if(p.isBone&&ELC_ARM.test(p.name)){arm=true;break;}if(!arm)hard.push(m);continue;}
  const P=m.geometry.attributes.position,I=m.geometry.attributes.skinIndex,W=m.geometry.attributes.skinWeight,ok=m.skeleton.bones.map(b=>/^(spine|neck|clav)/i.test(b.name));
  for(let i=0;i<P.count;i++){let b=I.getX(i),g=W.getX(i),y1=W.getY(i);if(y1>g){g=y1;b=I.getY(i);}if(!ok[b])continue;m.boneTransform(i,v).applyMatrix4(m.matrixWorld);const X=(v.x-w.x)/k,y=(v.y-w.y)/k,Z=(v.z-w.z)/k;if(y>.08||y<-.36)continue;const x=Math.abs(X*f.right.x+Z*f.right.z),z=X*f.fwd.x+Z*f.fwd.z;if(x>.19)continue;
   if(x<.045&&y>-.02&&y<.05&&z<nape)nape=z;if(x>.07&&x<.115&&Math.abs(z)<.06&&y>top)top=y;if(z>-.02&&y<=.04){const q=Math.min(C-1,x/.025|0)+C*Math.min(R-1,(.04-y)/.04|0);if(z>G[q])G[q]=z;}}}
 const rc=hard.length?new THREE.Raycaster():null,ray=(x,y)=>{if(!rc)return -9;const o=w.clone().addScaledVector(f.right,x*k).addScaledVector(f.fwd,.8*k);o.y+=y*k;rc.set(o,f.fwd.clone().negate());rc.far=.95*k;const h=rc.intersectObjects(hard,false)[0];return h?.8-h.distance/k:-9;};
 const at=(x,y)=>{const c=Math.min(C-1,x/.025|0),r=clamp((.04-y)/.04|0,0,R-1);let z=Math.max(ray(x,y),G[c+C*r]);if(z<-1)for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const a=c+i,b=r+j;if(a>=0&&a<C&&b>=0&&b<R)z=Math.max(z,G[a+C*b]-.01);}return z>-.02&&z<.4?z:.1;};
 const b=clamp(nape<9?nape:-.065,-.13,-.04)-.01,s=clamp(top>-9?top:0,-.06,.06)+.012,F=[[.088,-.05],[.08,-.1],[.062,-.145],[.035,-.185],[0,-.212]].map(p=>[...p,at(...p)+.01]);for(let i=1;i<5;i++)F[i][2]=Math.max(F[i][2],F[i-1][2]-.03);for(let i=3;i>=0;i--)F[i][2]=Math.max(F[i][2],F[i+1][2]-.05);
 const half=[[.05,.012+(s-.012)*.6,b*.55],[.088,s,.005],...F.slice(0,4)];
 return {c:new THREE.CatmullRomCurve3([[0,.012,b],...half,F[4],...half.slice().reverse().map(p=>[-p[0],p[1],p[2]])].map(p=>new THREE.Vector3(...p)),true,'catmullrom',.5),m:[0,-.246,Math.max(F[4][2]-.012,at(0,-.246)+.006)]};}
function elcChainOn(E){const h=E.h,j=!h&&E.job;if(E.p||E.gj)propOff(E.p||E.j);elcHang(false);if(E.chain||!h&&!j)return;try{const M=h?h.model:CH.root,B=h?vBones(h).b:CH.bones,N=B&&(B.neck_01||B.spine_03),b=B&&(B.spine_03||N);if(!M||!N)return;const a=h?h.g.rotation.y:KS.yaw,k=h?h.model.scale.y||1:1,f={fwd:new THREE.Vector3(Math.sin(a),0,Math.cos(a)),right:new THREE.Vector3(Math.cos(a),0,-Math.sin(a))},L=h&&lookOf(h),ms=[];
  M.updateMatrixWorld(true);M.traverse(m=>{if(!m.isMesh||!m.visible||m.isInstancedMesh||m.material&&m.material.transparent)return;if(L&&L.ms&&m.isSkinnedMesh&&m!==L.ms[0]&&m!==L.ms[3])return;if(!h&&CH.hairMeshes.includes(m))return;ms.push(m);});
  const w=N.getWorldPosition(new THREE.Vector3()),q=elcLie(M,ms,w,f,k),g=makeProp('elchain'),[T0,D]=g.children,s=b.getWorldScale(new THREE.Vector3());T0.geometry=new THREE.TubeGeometry(q.c,60,.0105,6,true);T0.position.set(0,0,0);T0.scale.set(1,1,1);D.position.set(...q.m);
  b.add(g);g.position.copy(b.worldToLocal(w));g.quaternion.copy(b.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),a)));g.scale.setScalar(k/(s.x||1));E.chain=g;}catch(e){softErr('election chain',e);}}
function elcChain(E){try{if(E.chain&&E.chain.parent)E.chain.parent.remove(E.chain);E.chain=null;}catch(e){}try{const m=plMem(),it=OWN().items.find(x=>!x.lost&&/chain of office/.test(x.name));if(m.job&&!it)ownAdd('a chain of office','📿','trophy','treasured','the village',100,false);else if(!m.job&&it){it.lost=NOW();it.lostHow='handed on to '+m.head;addEvent(plJobName()+' handed the chain of office to '+m.head+'.');}}catch(e){softErr('election chain',e);}}
{const f=evEnd;evEnd=function(E,c){if(E&&!E.over&&E.chain)try{E.chain.parent&&E.chain.parent.remove(E.chain);E.chain=null;}catch(e){}if(E&&!E.over&&E.jq){try{KS.lookAt=null;elcHang(false);if(elcJobCan()&&!playerChatting())clearQ();}catch(e){}}return f.apply(this,arguments);};}

/* ---------- the game is opened in the middle of it ----------
   Whoever has a part in it is there already, and so is Job: at the count when his own name is on the board, at the swearing-in when the chain is his to take or to hand on, and before the ballot box as long as he has not voted */
function elcDue(){const m=mem.pol;if(!m||!elcOk()||S.dead||vlBad()||WZ.sh||DRM.on||FATE.stop||WATCH.on||window.__NOAUTO||VLF.ev||FST.E)return '';const ph=plPhase(),c=m.camp;if(ph==='count')return c.c.some(q=>q.job)?'vote':'';if(ph==='polls')return c.jv?'':'polls';return !ph&&m.sw&&(m.job||m.sw.f&&m.sw.f.job)&&elcOathOn()?'oath':'';}
function elcArrive(){const k=ELC.due=elcDue();if(!k||KS.mode!=='normal'||KS.riding||KS.base==='lie')return;const F=elcSite({x:KS.pos.x,z:KS.pos.z});if(!F)return;const m=plMem();
 const [s,f]=k==='vote'?[elcWait(F,elcMates(m.camp).length),fAt(F,9,0)]:k==='polls'?[fAt(F,3.5,-.2),fAt(F,...ELC_BX)]:m.job?[fAt(F,...ELC_IN),fAt(F,...ELC_BY)]:[fAt(F,...ELC_HAND),fAt(F,...ELC_IN)];
 elcHush();clearQ();KS.base='stand';KS.sleeping=false;KS.pos.set(s.x,0,s.z);KS.yaw=KS.yawT=Math.atan2(f.x-s.x,f.z-s.z);KS.nextAuto=Math.max(KS.nextAuto||0,T+9);ELC.F=F;ELC.pkey=elcKey();ELC.pf=RT;ELC.tr=0;ELC.ey={x:s.x,z:s.z};JH.see={F,t:RT};ELC.dt=RT;ELC.log.push(['arrive',k]);}
{const f=jhPlace;jhPlace=function(){const r=f.apply(this,arguments);try{elcArrive();}catch(e){softErr('election opens',e);}return r;};}
/* he knows what he is standing there for, and nobody draws him aside for a chat meanwhile */
{const f=activity;activity=function(){try{const m=mem.pol,E=VLF.ev,k=E&&E.jq?E.k:ELC.dt&&RT-ELC.dt<4?ELC.due:ELC.jw>T?(plPhase()==='camp'?'hand':'polls'):'';if(k&&m&&KS.mode==='normal'&&!S.dead&&!KS.sleeping){if(k==='vote')return 'waiting beside the ballot box while the votes are counted';if(k==='oath')return m.job?'being sworn in as '+plT():'at the swearing-in of the new '+plT()+', with the chain of office';if(k==='rally')return 'giving a speech before the vote';if(k==='polls')return 'on '+HE('his','her')+' way to the ballot box';if(k==='hand'){const p=ELC.P.find(p=>p.st==='jmeet'||p.st==='job');if(p&&p.o)return 'shaking hands with '+plNm(p.o)+', who is standing for '+plT();}}}catch(e){}return f.apply(this,arguments);};}
const elcJobIn=()=>!!(VLF.ev&&VLF.ev.jq)||ELC.jw>T;
{const f=cvJobFree;cvJobFree=function(){if(elcJobIn())return false;return f.apply(this,arguments);};}
/* his question for the evening can wait until the votes are counted */
{const f=eveTick;eveTick=function(){if(elcJobIn())return;return f.apply(this,arguments);};}
/* those who came to listen listen: nobody starts a chat, or thinks aloud, while somebody is being sworn in, is speaking, or the votes are read out */
const elcHushed=o=>{const E=VLF.ev;return !!(E&&o&&/^(oath|vote|rally)$/.test(E.k)&&(o.__ev===E||evKept(o)&&o.life.ev===E));};
{const f=cvFree;cvFree=function(p){if(p!=='job'&&elcHushed(p))return false;return f.apply(this,arguments);};}
{const f=npcSay;npcSay=function(o,t,d,force){if(!force&&elcHushed(o))return;return f.apply(this,arguments);};}

/* ---------- 7. and they talk about it ----------
   whom somebody means to vote for is a subject like any other for the conversations of 13b: it comes up when two of them have nothing weightier to talk about */
{const f=cvOwn;cvOwn=function(o){const L=f.apply(this,arguments);try{const m=mem.pol,c=m&&m.camp;if(c&&plVoter(o)&&!plRuns(o)){const l=plLean(o,c),d=new Date(m.next).toLocaleDateString('en-US',{weekday:'long'}),q=c.c.filter(x=>x.n!==l.n).sort((a,b)=>l.sc[b.n]-l.sc[a.n])[0],pr=x=>x.n+(plPromise(x.pl).length?' ('+plPromise(x.pl).join(', ')+')':'');
   if(l.n)L.push({k:'vote',key:'vote|'+c.t0+'|'+o.spec.name,w:plPhase()==='polls'?60:52,t:NOW(),x:(plPhase()==='polls'?'Today':'On '+d)+' the village votes for its '+plT()+'. Standing: '+c.c.map(pr).join('; ')+'. '+o.spec.name+' means to vote for '+l.n+'.',names:[o.spec.name],own:o.spec.name,x1:murFirst(l.n),s:q?q.n:null});}}catch(e){}return L;};}
CV_TXT.vote=[["Have you made up your mind yet?","About supper?","About the vote. I'm for {x1}.","I was for {s}. Then {s} talked for an hour.","That's not a reason.","It was a very long hour."],["I'm voting for {x1}. There, I said it.","Nobody asked you.","You were going to.","I was going to ask whether that pan's mine.","…It is your pan. Vote for {x1} and I'll bring it back."],["{x1} shook my hand this week. Firm.","{s} shook mine. Also firm.","Then it comes down to what they said.","I was looking at the hand. I didn't listen."],["If {s} wins, I'm moving to the forest.","You said that last time.","And I looked at the forest. It's damp.","Then vote for {x1} and stay dry.","That's exactly what I'm going to do."],["Who are you putting on your paper?","It's secret. That's the point of the box.","I'll tell you mine. {x1}.","Then you've told me, and I've told you nothing. I like this game."],["{x1} says it'll all be better after the vote.","They all say that. It's on the posters.","But {x1} said it to my face.","Then you've a face to complain to afterwards. That's worth a vote."],["My whole house is voting for {x1}.","Your whole house is you and a goat.","The goat listened. That's more than some.","Then tell the goat I'm still thinking."],["You can't really want {s}.","I like the posters.","The posters!","Somebody took trouble over those. I respect trouble."]];

/* ---------- "see it" on the page of the village: the eye goes there, because the player asked for it ---------- */
const elcBest=(p,a,r)=>wrapA(flkFrom(p,a,controls.el,r,[.2,-.2,.45,-.45,.75,-.75]));
function elcSee(){const ph=plPhase(),y=elcEye();let p=null,r=11,fo=null;if(VLF.ev&&/^(rally|vote|oath)$/.test(VLF.ev.k)){const F=VLF.ev.F;p=F?fAt(F,VLF.ev.k==='rally'?0:1.4,VLF.ev.k==='rally'?0:.35):VLF.ev.c;if(F){r=10;controls.azV=0;controls.az=elcBest(p,Math.atan2(F.ax.x,F.ax.z),r);}}else if(ph==='polls'||ph==='count'){const F=elcPlace();if(F){p=fAt(F,1.6,.3);r=9.5;controls.azV=0;controls.az=elcBest(p,F.ry,r);}}
 else{const q=ELC.P.filter(q=>q.o&&q.o.alive).sort((a,b)=>elcD(a.o,y.x,y.z)-elcD(b.o,y.x,y.z))[0];if(q){fo=q.o;p=fo.g.position;r=8;ELC.in=q.i;controls.azV=0;controls.az=wrapA(flkFrom(p,fo.g.rotation.y+.35,controls.el,r,[0,-.7,.5,-1.2,1.1,-1.8,1.7,-2.4,2.4,3.1]));}else if(ELC.walls.some(w=>w.g)){const w=ELC.walls.filter(w=>w.g).sort((a,b)=>Math.hypot(a.x-y.x,a.z-y.z)-Math.hypot(b.x-y.x,b.z-y.z))[0];p=w;r=7;controls.azV=0;controls.az=elcBest(p,w.ry,r);}}
 if(!p){toast('Nothing to see of it just now.');return;}setFreecam(true);CAM17.go=new THREE.Vector3(p.x,gY(p.x,p.z)+1,p.z);CAM17.goT=0;FREECAM.pv.set(0,0,0);controls.r=Math.abs(controls.r-r)>2.5||controls.r>r?r:controls.r;SNS.fol=fo?{o:fo,t:RT,T,w:1}:null;}

/* ---------- the clock of it ---------- */
function elcStop(){for(const p of ELC.P.slice())elcLet(p.E);ELC.P.length=0;if(ELC.E){elcLet(ELC.E);ELC.E=null;}}
function elcTick(){if(RT<ELC.t&&ELC.t<RT+2)return;ELC.t=RT+.1;if(!elcOk()){if(ELC.P.length||ELC.E)elcStop();return;}const m=mem.pol;if(!m)return;if(running&&!ELC.r0&&!JH.placed&&!S.dead&&RT-(ELC.rs||(ELC.rs=RT))<4.6)return;const first=running&&!ELC.r0;   // (first Job is put where he belongs, and the eye with him)
 if(JH.see&&RT-JH.see.t>2)JH.see=null;
 if(first){try{plTidy(1);}catch(e){softErr('pol tidy',e);}ELC.sd=0;ELC.r0=RT;ELC.in=Math.random()*3|0;ELC.rallyT=RT+Rn(24,40);ELC.again=0;ELC.st=0;const y=elcEye();if(ELC.F&&!(ELC.ey&&Math.hypot(y.x-ELC.ey.x,y.z-ELC.ey.z)<8)){ELC.F=null;ELC.pkey='';}}   // (behind the start menu the eye was in the middle of the village)
 if(RT>=ELC.st||ELC.st>RT+2){ELC.st=RT+1;if(!S.dead)elcSet();}if(!running)return;if(first&&plPhase()==='camp'&&!S.dead&&!WATCH.on){ELC.gj=ELC.sp=0;try{elcShow();}catch(e){softErr('election board',e);}}
 if(!elcOut()){if(ELC.P.length||ELC.E)elcStop();return;}const ph=plPhase(),camp=m.camp,ev=VLF.ev,busy=ev&&/^(vote|oath)$/.test(ev.k);
 if((ph==='camp'||ph==='polls')&&!busy){if(T>(ELC.again||0)&&ELC.P.length<Math.min(3,camp.c.length)&&(first||RT>(ELC.pt||0))){ELC.pt=RT+6;elcParties(camp,first);}for(const p of ELC.P.slice())try{elcParty(p);}catch(e){softErr('election round',e);elcPartyEnd(p);}}
 else if(ELC.P.length)for(const p of ELC.P.slice())elcPartyEnd(p);
 if(ph==='polls'&&!busy){elcPolls(first);elcJobVotes();}else if(ELC.E&&!busy&&ph!=='count'){elcLet(ELC.E);ELC.E=null;}
 if(ph==='camp'&&!ELC.sd&&RT-ELC.r0<90&&routine().hr>=8.5)LAW.trialT=Math.max(LAW.trialT||0,T+3);   // (the court waits until somebody has made a speech: it is a day and a half, and then it is over)
 if(ev||FST.E)return;
 if(ph==='count'&&T>(ELC.ct||0)){ELC.ct=T+20;if(evStart('vote',{now:RT-ELC.r0<1.5})){elcQuiet();return;}}
 if(m.sw&&m.head&&ph===''){if(NOW()-m.sw.t>3.2*864e5)m.sw=null;else if(T>(ELC.ot||0)&&elcOathOn()){ELC.ot=T+30;if(evStart('oath',{now:RT-ELC.r0<1.5})){elcQuiet();return;}}}
 if(ph==='camp'&&RT>ELC.rallyT&&routine().hr>=8.5){const C=camp.c.slice(0,3),J=ELC.sp?null:C.find(c=>c.job),nr=Math.hypot(KS.pos.x-elcEye().x,KS.pos.z-elcEye().z)<60;if(J&&nr&&elcJobCan()&&!elcJobOwn()&&RT<ELC.rallyT+35)return;   // (his own speech comes first: as soon as he has finished what he is doing)
  ELC.rallyT=RT+Rn(150,230);if(J&&nr){ELC.rn=C.indexOf(J)+C.length-1;ELC.sp=1;}for(let i=0;i<C.length;i++){const c=C[(ELC.rn=(ELC.rn==null?(Math.random()*3|0):ELC.rn)+1)%C.length];if(c.job&&!(elcJobOwn()&&nr))continue;const p=ELC.P.find(q=>q.c===c);if(p)elcPartyEnd(p);if(evStart('rally',{c})){ELC.sd=1;elcQuiet();return;}}ELC.rallyT=RT+25;}}
{const f=updWorld;updWorld=function(){const r=f.apply(this,arguments);try{elcTick();}catch(e){softErr('election',e);ELC.t=RT+3;}return r;};}
/* whoever is taken up by the hand, or asked something, is let go of; they come back to it by themselves */
setTimeout(()=>{try{Object.assign(window.__JOB,{ELC,elcTick,elcPlace,elcSpots,elcSet,elcSee,elcStop,elcParties,elcPolls,elcShare,elcSite,elcArrive,elcDue});}catch(e){}},0);
