/* ================= at home in the towers =================
   A hundred people were at home up there of an evening, and not one of them could be seen: the windows were painted panes, and whoever looked in from close by found furniture nobody ever used,
   with the family crouched behind it at the foot of their beds. Now every floor has two living rooms and they live in them: at the table, on the sofa, on the rug, at the kitchen, at a window.
   And the windows are windows: a room behind each, its lamp, its curtains, and whoever is at home there, going about their evening. ================= */

/* ---------- places: t a bench at the table, s the sofa, r the rug before it, k the kitchen (or the books), c beside the table for a wheelchair, w a window ---------- */
const FLT={P:null,ok:[],who:new Map(),of:new Map(),t:0};
function fltPl(){if(FLT.P)return FLT.P;const P=[],q=Math.PI/2;
 for(const s of [-1,1]){
  for(const d of [0,-.6,.6])for(const e of [-1,1])P.push({k:'t',s,x:s*HR_T.x+d,z:HR_T.z+e*.62,y:e<0?0:Math.PI,h:.42});
  for(const d of [0,-.6,.6])P.push({k:'s',s,x:s*4.4+d,z:5.2,y:Math.PI,h:.36});
  for(const d of [0,-.62,.62])P.push({k:'r',s,x:s*4.1+d,z:4.42,y:0,h:0});
  P.push({k:'k',s,x:s*2.98,z:4.78,y:-s*q,h:0},{k:'c',s,x:s*5.5,z:HR_T.z,y:-s*q,h:0});
  for(const z of [4.05,1.35,-1.35,-4.05])P.push({k:'w',s,x:s*5.45,z,y:s*q,h:0});
  for(const x of [4.05,1.35])P.push({k:'w',s,x:s*x,z:-5.45,y:Math.PI,h:0});}
 return FLT.P=P;}
/* not every window can be stood at: before some there is a bed */
function fltOk(f,i){let a=FLT.ok[f];if(!a)a=FLT.ok[f]=fltPl().map(p=>{if(p.k!=='w')return 1;for(const q of hrFull(f))if(p.x>q.x0-.2&&p.x<q.x1+.2&&p.z>q.z0-.2&&p.z<q.z1+.2)return 0;return 1;});return a[i];}
function fltFree(o){const r=FLT.of.get(o);if(r){FLT.of.delete(o);if(FLT.who.get(r.key)===o)FLT.who.delete(r.key);}return r;}
/* taken: by somebody who is there, or on the way there */
function fltHeld(key,o){const q=FLT.who.get(key);if(!q||q===o)return false;const r=FLT.of.get(q);
 if(r&&r.key===key&&q.alive&&!q.held&&!q.air&&!q.carried){const p=q.g.position,t=q.target;if((p.x-r.x)**2+(p.z-r.z)**2<.4||t&&(t.x-r.x)**2+(t.z-r.z)**2<.1)return true;}
 if(r&&r.key===key)FLT.of.delete(q);FLT.who.delete(key);return false;}
function fltTake(o,B,f,i){fltFree(o);const p=fltPl()[i],w=bldWorld(B,p.x,p.z),r={key:B.id*1e4+f*100+i,b:B.id,f,p,x:w.x,z:w.z,y:p.y+B.rot,on:0,lab:null};FLT.who.set(r.key,o);FLT.of.set(o,r);return r;}
/* the best free place of these kinds (the first kind is liked best): on their own side of the floor, and close to whoever of the family sits there already */
function fltPick(o,B,f,s,kinds,at){const P=fltPl(),hl=o.__hl,chair=!!(hl&&hl.chair);let best=-1,bc=1e9;
 for(let j=0;j<kinds.length;j++)for(let i=0;i<P.length;i++){const p=P[i];if(p.k!==kinds[j]||!fltOk(f,i)||chair&&/[tsr]/.test(p.k))continue;
  const c=j*2.3+(p.s===s?0:7)+(at?Math.hypot(p.x-at[0],p.z-at[1])*.8:0)+Math.random()*.6;if(c>=bc||fltHeld(B.id*1e4+f*100+i,o))continue;
  const w=bldWorld(B,p.x,p.z);let hit=false;for(const q of HR.up){const u=q.__rise;if(q===o||!u||u.id!==B.id||u.f!==f||q.moving)continue;const e=q.g.position;if((e.x-w.x)**2+(e.z-w.z)**2<.11){hit=true;break;}}
  if(!hit){bc=c;best=i;}}
 return best;}
const fltSide=F=>F.s.cx<-1?-1:F.s.cx>1?1:F.h?1:-1;
/* where in the room, for what the family is doing (null: they stand by their beds, as those who sweep do) */
function fltScene(o,F,S,what){try{fltFree(o);const kid=isKid(o),chair=!!(o.__hl&&o.__hl.chair);let K=null;
  switch(S.k){case 'meal':K='tsr';break;case 'story':K=/^telling/.test(what)||!kid?'st':'rst';break;case 'play':K=kid?'rt':'ts';break;case 'sit':K=Math.random()<.6?'stw':'tsw';break;
   case 'chores':K=/washing/.test(what)?'kt':/mending/.test(what)?'st':kid?'tk':null;break;default:K=/reading/.test(what)?'swt':/drawing/.test(what)?'tr':/whittling/.test(what)?'wt':'wst';}
  if(!K)return null;if(chair)K='cw'+K;
  let n=0,x=0,z=0;for(const q of S.at){const r=q[0]!==o&&FLT.of.get(q[0]);if(r&&r.b===F.B.id&&r.f===F.s.f&&r.p.k!=='w'){n++;x+=r.p.x;z+=r.p.z;}}
  const s=n?Math.sign(x)||1:fltSide(F),i=fltPick(o,F.B,F.s.f,s,K,n?[x/n,z/n]:null);return i<0?null:fltTake(o,F.B,F.s.f,i);}catch(e){softErr('a place at home',e);return null;}}

/* ---------- the others at home up there: those who came home to rest, to eat, or out of the rain ---------- */
function fltKinds(t){return /window|watching the (rain|snow|clouds)/.test(t)?'w':/washing up|peeling|cooking|baking/.test(t)?'kt':/^(sitting|resting|reading|thinking|having|whittling|drawing|knitting|sewing|darning|mending|folding|shelling|counting|taking it easy|humming|saying)/.test(t)?(Math.random()<.5?'stw':'tsw'):null;}
function fltGo(o,F,K,lab,run){const chair=!!(o.__hl&&o.__hl.chair),i=fltPick(o,F.B,F.s.f,fltSide(F),chair?'cw'+K:K,null);if(i<0)return false;const r=fltTake(o,F.B,F.s.f,i);plcGo(o,r.x,r.z,lab,run);return true;}
{const f=plcHome;plcHome=function(o,act,lab,r0,r1){const F=HR.list.length&&o&&!isBaby(o)?hrFlatOf(o):null;if(!F)return f.apply(this,arguments);const t=GS_FLAT[lab]||lab;f.call(this,o,act,t,r0,r1);
  try{fltFree(o);const K=typeof t==='string'&&fltKinds(t);if(K)fltGo(o,F,K,t);}catch(e){softErr('home upstairs',e);}};}
{const f=plcDoor;plcDoor=function(o,act){const r=f.apply(this,arguments);try{const F=act==='eathome'&&HR.list.length&&!isBaby(o)?hrFlatOf(o):null;if(F){fltFree(o);fltGo(o,F,'tsr',o.life.label);}}catch(e){softErr('table upstairs',e);}return r;};}
{const f=npcStart;npcStart=function(o){const r=f.apply(this,arguments);try{const l=o&&o.life;if(l&&l.act==='shelter'&&l.stage==='go'&&HR.list.length&&!WZ.sh&&!isBaby(o)){const F=hrFlatOf(o);
   if(F){fltFree(o);if(fltGo(o,F,pick(['wst','stw','tsw']),'going home out of the '+(W.snow>.5?'snow':'rain'),!isElder(o))){const q=FLT.of.get(o),w=W.snow>.5?'snow':'rain';q.lab=q.p.k==='w'?'watching the '+w+' from the window':pick(['sitting at home, out of the '+w,'waiting at home for the '+w+' to stop']);}}}}catch(e){softErr('in from the rain upstairs',e);}return r;};}

/* ---------- there: down on the seat, or to the window ---------- */
function fltSettle(o){const r=FLT.of.get(o),l=o.life;if(!r)return;const st=o.__rise,p=o.g.position,B=BLD.byId.get(r.b);
 if(!l||l.stage!=='do'||!B||o.held||o.air||o.carried||o.__ev||o.__pair||o.__story||l.act==='sleep'||(p.x-r.x)**2+(p.z-r.z)**2>1.3||(st&&st.f?st.id!==r.b||st.f!==r.f:hrHomeF(o,B)!==r.f)){fltFree(o);return;}
 r.on=1;p.x=r.x;p.z=r.z;o.target=null;o.moving=false;o._hx=null;if(r.lab){l.label=r.lab;r.lab=null;}
 const t=l.label||'',k=r.p.k,near=()=>{for(const q of HR.up)if(q!==o&&q.__rise&&q.__rise.id===r.b&&q.__rise.f===r.f&&q.life&&q.life.act!=='sleep'&&!isBaby(q)&&(q.g.position.x-p.x)**2+(q.g.position.z-p.z)**2<4.5)return true;return false;};
 if(k==='t'||k==='s'){const chat=o.lifeAnim==='talk'||o.lifeAnim==='sitTalk';o.seated=true;o.__sy=r.p.h;o.g.rotation.y=r.y;o._yawT=null;o.lifeOnce=false;o.lifeAnim='sit';
  if(/breakfast|supper|eating/.test(t))poseEat(o);
  else if(/^telling/.test(t)){o.lpose=null;o.lifeAnim='sitTalk';}
  else if(/reading/.test(t)){vlProp(o,'book');lpSet(o,'hold');}
  else if(/washing/.test(t))lpSet(o,'bzrub');
  else if(/drawing|writing/.test(t))lpSet(o,'bzwrite');
  else if(/mending|darning|knitting|sewing|whittling|peeling|shelling|folding/.test(t))lpSet(o,'bzfine');
  else{o.lpose=null;if((chat||Math.random()<.45)&&near())o.lifeAnim='sitTalk';}}
 else if(k==='r'){o._yawT=r.y;if(!/^(dance|talk)$/.test(o.lifeAnim||''))o.lifeAnim='crouch';if(o.lifeAnim==='talk'&&!near())o.lifeAnim='crouch';}
 else{o._yawT=r.y;o.lifeOnce=false;if(k==='k'){o.lifeAnim='idle';if(/washing/.test(t))lpSet(o,'bzrub');else if(/peeling/.test(t))lpSet(o,'bzfine');else if(/cooking|baking/.test(t))lpSet(o,'bzstir');}
  else if(k==='c'){o.lifeAnim='idle';if(/breakfast|supper|eating/.test(t))lpSet(o,'eatb');}
  else{o.lifeAnim='idle';if(/reading/.test(t)){vlProp(o,'book');lpSet(o,'hold');}else if(o.lpose&&!/whittling/.test(t))o.lpose=null;if(/^(fam|home|alone)$/.test(l.act||'')&&/^(sitting|resting)/.test(t))l.label='looking out of the window';}}}
/* whoever was sent home by a plan that knows nothing of flats (or while the towers were still being put up, just after opening) has no place yet when they get there: they look for a seat now, instead of kneeling down by the
   lift. And nobody splits firewood up here */
function fltLate(o){const l=o.life;if(!l||l.stage!=='do'||o.seated||isBaby(o)||o.__ev||o.__pair||o.__story||o.carried||o.held||!/^(home|alone|rest|woodchop)$/.test(l.act||''))return;let t=l.label||'';
 if(l.act==='woodchop'||/^(chopping|splitting|stacking) /.test(t)){propOff(o);o.lpose=null;o.lifeAnim='idle';l.act='home';l.place=null;t=l.label='resting at home';}
 if(o.lpose)return;const K=/^at home$/.test(t)?'stw':fltKinds(t),u=o.__rise,B=K&&u&&u.f&&BLD.byId.get(u.id);if(!B)return;const H=hrFlatOf(o),F=H&&H.B===B&&H.s.f===u.f?H:{B,s:{f:u.f,cx:bldLocal(B,o.g.position.x,o.g.position.z)[0]},h:0};
 if(fltGo(o,F,K,t))l.stage='go';else if(/^(sitting|resting|at home)/.test(t))o.lifeAnim='crouch';}
{const f=npcArrive;npcArrive=function(o){const q=FLT.of.size?FLT.of.get(o):null,r=f.apply(this,arguments);if(q)try{fltSettle(o);}catch(e){softErr('settling upstairs',e);fltFree(o);}else if(HR.up.size&&HR.up.has(o))try{fltLate(o);}catch(e){softErr('a seat upstairs',e);}return r;};}
{const f=npcLeave;npcLeave=function(o){const r=FLT.of.size?FLT.of.get(o):null;if(r){fltFree(o);if(r.on&&o.seated){o.seated=false;o.__sy=0;}}return f.apply(this,arguments);};}
/* whoever was taken from their chair some other way does not go on sitting on the air, and the chair is free again */
function fltSecond(){for(const [o,r] of FLT.of){const l=o.life,p=o.g.position;if(!o.alive||!l||!o.g.parent){fltFree(o);continue;}if(r.on){if(o.held||o.air||o.carried||l.stage!=='do'||(p.x-r.x)**2+(p.z-r.z)**2>.5){fltFree(o);if(o.seated&&!o.__evSeat&&l.act!=='bgo'){o.seated=false;o.__sy=0;}}}
  else if(!o.target&&!o.moving&&l.stage!=='go')fltFree(o);}}

/* ================= the windows =================
   One mesh for the hundred and sixty windows of a tower, one drawing order. What is behind each is worked out where it is drawn: a room in perspective, a lamp under its ceiling, curtains, and up to two people.
   A small table of numbers says what is behind which window; it is written only when something there changes. ================= */
const FLW={tap:0,W:160,H:16,A:[-4.05,-1.35,1.35,4.05],col:new WeakMap(),c:new THREE.Color(),sph:new THREE.Sphere(new THREE.Vector3(),21),bad:0,
 wall:['#e8d9bd','#d9c3a5','#c9d3c4','#d6c8d2','#c7d2dc','#e6cfae','#dcd8cc','#cfb59a'],cloth:['#efe6d2','#b5694e','#6f8a5a','#5f7f9f','#d8b46a','#f4efe4','#a88aa0','#c9d6da']};
function flwSh(sh){
 sh.vertexShader='attribute vec4 win;attribute vec3 trm;attribute vec2 wno;varying vec4 vWin;varying vec3 vTrm;varying vec3 vRay;varying float vNo;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 vWin=win;vTrm=trm;vNo=wno.x;
 {vec3 cw=cameraPosition-modelMatrix[3].xyz,rd=position-vec3(dot(modelMatrix[0].xyz,cw),dot(modelMatrix[1].xyz,cw),dot(modelMatrix[2].xyz,cw));
 vRay=wno.y<.5?vec3(rd.xy,-rd.z):wno.y<1.5?rd:wno.y<2.5?vec3(-rd.z,rd.y,rd.x):vec3(-rd.z,rd.y,-rd.x);}`);
 sh.fragmentShader=`varying vec4 vWin;varying vec3 vTrm;varying vec3 vRay;varying float vNo;uniform sampler2D wDt;uniform float wTm;float wGl=1.;
float wSpan(float x,float a,float b,float f){return clamp((min(b,x+f*.5)-max(a,x-f*.5))/f,0.,1.);}
vec4 wTx(float n,float r){return texture2D(wDt,vec2((n+.5)/160.,(r+.5)/16.));}
float wIn(float d,float f){return clamp(.5-d/f,0.,1.);}                                       // how much of a pixel as wide as f lies inside an outline that is d away
float wEl(vec2 p,vec2 r){return (length(p/r)-1.)*min(r.x,r.y);}
void wOn(inout vec4 o,vec3 c,float k){o=mix(o,vec4(c,1.),k);}
void wMan(inout vec3 col,float n,float r,vec4 P,vec2 q0,vec2 sl,float f0,vec3 amb,vec3 lamp){
 vec4 S=wTx(n,r+1.),H=wTx(n,r+2.),T=wTx(n,r+3.),V=wTx(n,r+4.);
 float s=.4+H.w*1.4,dp=.3+P.w*1.5,an=T.w*6.2831853,fr=cos(an),tu=sin(an),kd=floor(S.w*15.+.5);
 vec2 q=q0+sl*dp;q.x-=P.x*3.-1.5+sin(wTm*.8+n*1.7+r)*.012;q.y-=P.y*2.4-1.3;
 float f=f0*(1.+dp*.06),hs=.45+.55*s,fb=f/s,fh=f/hs;vec2 b=q/s,h=q/hs;
 vec3 lit=amb*(.3+.62*exp(-dp*.5))+lamp*.62,sk=S.rgb*S.rgb*lit,ha=H.rgb*H.rgb*lit,to=T.rgb*T.rgb*lit,sv=V.rgb*V.rgb*lit;
 vec4 o=vec4(0.);float k;                                                                     // (laid on part by part; o.a: how much of the pixel is them)
 float lh=kd>1.5&&kd<2.5?wIn(max(abs(h.x)-.112,max(h.y-.02,-.27-h.y)),fh):0.;
 if(fr>=0.)wOn(o,ha*.8,lh);
 wOn(o,sk*.78,wIn(max(abs(h.x)-.047,max(h.y+.05,-.25-h.y)),fh));
 vec2 bd=vec2(abs(b.x)-.205,b.y+.155+2.*b.x*b.x);
 wOn(o,mix(to,sv,clamp((abs(b.x)-.122)/fb+.5,0.,1.))*(1.-8.5*b.x*b.x)*(1.+.25*clamp(b.y+.3,-.5,.2)),wIn(length(max(bd+.05,0.))+min(max(bd.x+.05,bd.y+.05),0.)-.05,fb));
 if(fr<0.)wOn(o,ha,lh);
 if(kd>2.5)wOn(o,ha*.9,wIn(length(h-vec2(-tu*.05,.145))-.052,fh));
 wOn(o,ha*(1.-14.*h.x*h.x),wIn(wEl(h-vec2(0.,.018),vec2(.116,.143)),fh));
 float fw=clamp(fr*.8+.45,0.,1.);if(fw>.02){vec2 e=h-vec2(tu*.055,-.018);wOn(o,sk*(1.03-10.*e.x*e.x),wIn(wEl(e,vec2(.09*fw+.004,.118)),fh)*wIn(h.y-.062+1.6*h.x*h.x,fh));
  if(fr>.3&&fh<.03){k=max(wIn(length(h-vec2(tu*.06+.036*fr,.008))-.0115,fh),wIn(length(h-vec2(tu*.06-.036*fr,.008))-.0115,fh));wOn(o,vec3(.02,.015,.012),k*(1.-smoothstep(.012,.03,fh)));}}
 float ho=floor(V.w*15.+.5);if(ho>.5){vec2 g=b-vec2(.02,-.36);wOn(o,(ho<1.5?vec3(.75,.7,.58):vec3(.8,.78,.74))*lit,ho<1.5?wIn(max(abs(g.x)-.105,abs(g.y)-.07),fb):wIn(max(abs(g.x)-.035,abs(g.y)-.045),fb));
  wOn(o,sk*.95,max(wIn(length(b-vec2(-.1,-.4))-.034,fb),wIn(length(b-vec2(.12,-.4))-.034,fb)));}
 col=col*(1.-o.a*P.z)+o.rgb*P.z;}
vec3 wRoom(vec3 amb,float f){
 float n=floor(vNo+.5);vec2 q=vWin.xy,s=clamp(vRay.xy/max(vRay.z,1e-3),-7.,7.);vec4 A=wTx(n,0.),W0=wTx(n,1.),C=wTx(n,2.);
 vec3 wl=W0.rgb*W0.rgb,cl=C.rgb*C.rgb;float L=A.x*1.25,cu=A.y,sd=A.z,kd=floor(W0.w*15.+.5);
 vec3 lamp=mix(vec3(1.,.74,.44),vec3(.42,.62,1.),A.w)*L;
 // the room: which of its surfaces the eye meets, softly from one to the next
 vec2 e=abs(s)+1e-4;float tx=(1.33-q.x*sign(s.x))/e.x,ty=((s.y>0.?1.08:1.64)-q.y*sign(s.y))/e.y,zd=kd==1.?4.4:2.8,t=min(zd,min(tx,ty)),so=f*2.5+.012;vec3 h=vec3(q+s*t,t);
 float ws=smoothstep(-so,so,min(zd,ty)-tx),wf=smoothstep(-so,so,min(zd,tx)-ty);
 vec3 bk=wl;float far=1.-smoothstep(.03,.09,f);
 if(kd==4.){vec2 g=h.xy-vec2((sd-.5)*1.1,.14);bk=mix(bk,vec3(.13,.08,.05),wIn(max(abs(g.x)-.3,abs(g.y)-.22),f));bk=mix(bk,mix(cl,vec3(.55,.6,.6),.35),wIn(max(abs(g.x)-.255,abs(g.y)-.175),f));}
 else if(kd==5.){float gx=h.x-(sd-.5)*1.2;vec3 bo=mix(vec3(.24,.13,.08),mix(cl,vec3(.3,.2,.12),.5+.5*sin(floor(gx*14.)*2.4+floor((h.y+1.6)/.42)*4.1)),.55*far*step(.09,fract((h.y+1.6)/.42)));bk=mix(bk,bo,wIn(max(abs(gx)-.5,h.y-.42),f));}
 vec3 col=mix(mix(bk,wl*.8,ws),s.y>0.?wl*1.08:vec3(.3,.2,.12),wf);
 vec3 dl=h-vec3(0.,.86,1.3);float li=1./(1.+.5*dot(dl,dl));
 col=col*(amb*(.13+.6*exp(-t*.62))+lamp*(.16+1.05*li));
 {vec2 g=q+s*1.3-vec2(0.,.9);col+=lamp*1.3*wIn(wEl(g,vec2(.15,.1)),f);}
 // the bay of plants over the hall: pots of all sizes, each with something green in it
 if(kd==1.){vec3 pl=amb*.68+lamp*.8;for(int i=0;i<4;i++){float j=float(i),u=fract(sd*7.3+j*.381),d=1.95-j*.38,ph=.3+.2*fract(u*3.7);vec2 g=q+s*d-vec2(-1.05+.7*mod(j*3.+floor(sd*4.),4.)+(u-.5)*.3,-1.64);
   float hi=u<.45?0.:u<.8?.62:.12;vec2 r=u<.45?vec2(.27,.27):u<.8?vec2(.25,.33):vec2(.36,.46),c=g-vec2(0.,ph+hi+r.y*.8);
   col=mix(col,vec3(.13,.08,.05)*pl,wIn(max(abs(g.x)-.018,abs(g.y-ph-hi*.5)-hi*.5-.05),f));
   col=mix(col,mix(vec3(.36,.15,.08),vec3(.42,.42,.4),step(.5,fract(u*5.3)))*pl*(1.-14.*g.x*g.x)*(1.+.22*step(ph-.06,g.y)),wIn(max(abs(g.x)-.115-.16*g.y,abs(g.y-ph*.5)-ph*.5),f));
   float an=atan(c.x,c.y),lf=u<.8?.07*sin(an*11.+u*30.)+.05*sin(an*7.-u*17.):.3*sin(an*8.+1.6);
   vec3 gc=mix(vec3(.045,.15,.05),vec3(.13,.27,.07),fract(j*.41+sd))*(1.+.5*c.y/r.y)*(1.+.2*far*sin(c.x*37.+c.y*13.+u*20.)*sin(c.y*31.-c.x*11.+u*11.));
   col=mix(col,gc*pl,wIn((length(c/r)/(1.+lf)-1.)*min(r.x,r.y),f));}}
 // who is there: whoever stands nearer to the glass in front
 vec4 P=wTx(n,3.),Q=wTx(n,8.);if(P.w>Q.w){if(P.z>.02)wMan(col,n,3.,P,q,s,f,amb,lamp);if(Q.z>.02)wMan(col,n,8.,Q,q,s,f,amb,lamp);}else{if(Q.z>.02)wMan(col,n,8.,Q,q,s,f,amb,lamp);if(P.z>.02)wMan(col,n,3.,P,q,s,f,amb,lamp);}
 // on the sill: a flower pot, or the cat
 if(kd==2.||kd==3.){vec2 g=q+s*.16-vec2(sd>.5?.42:-.44,-.75);vec3 lt=amb*.85+lamp*.45;
  if(kd==2.){col=mix(col,vec3(.42,.17,.09)*lt,wIn(max(abs(g.x)-.075-.12*(g.y-.07),abs(g.y-.07)-.07),f));col=mix(col,vec3(.07,.2,.06)*lt*(1.+2.*(g.y-.24)),wIn(wEl(g-vec2(0.,.25),vec2(.15,.13)),f));}
  else{float m=min(wEl(g-vec2(0.,.12),vec2(.1,.14)),length(g-vec2(.035,.28))-.068);m=min(m,max(abs(g.x-.005)-.02+(g.y-.33)*.4,abs(g.y-.34)-.035));m=min(m,max(abs(g.x-.068)-.02+(g.y-.33)*.4,abs(g.y-.34)-.035));m=min(m,wEl(g-vec2(-.1,.03),vec2(.1,.028)));col=mix(col,mix(vec3(.05,.045,.045),vec3(.5,.24,.08),step(.75,sd))*lt,wIn(m,f));}}
 // the curtains
 float x=q.x+s.x*.09,ed=.63*(1.-cu)-.03*cu,cv=kd==1.?0.:clamp((abs(x)-ed)/f+.5,0.,1.);
 if(cv>0.)col=mix(col,cl*(1.+.17*sin(x*41.+sd*6.)*(1.-smoothstep(.014,.05,f)))*(amb*.8+lamp*.34),cv);
 return col;}
`+sh.fragmentShader
  .replace('#include <color_fragment>','#include <color_fragment>\n vec2 wF=max(fwidth(vWin.xy),vec2(1e-4));if(vWin.z>0.){float gx=wSpan(vWin.x,-vWin.z,vWin.z,wF.x)-wSpan(vWin.x,-.022,.022,wF.x),gy=wSpan(vWin.y,-vWin.w,vWin.w,wF.y)-wSpan(vWin.y,-.022,.022,wF.y);wGl=clamp(gx,0.,1.)*clamp(gy,0.,1.);}')
  .replace('#include <tonemapping_fragment>',` vec3 wAl=max(diffuseColor.rgb*(1.-metalnessFactor),vec3(1e-3)),wTr=vTrm*(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse)/wAl;
 if(vRay.z>0.&&vWin.z>0.&&wGl>0.&&opacity>.3){float ct=clamp(vRay.z/max(length(vRay),1e-3),0.,1.);gl_FragColor.rgb=mix(wRoom((reflectedLight.indirectDiffuse*.9+reflectedLight.directDiffuse*.34)/wAl,max(wF.x,wF.y)),gl_FragColor.rgb,mix(1.,mix(.14,.8,pow(1.-ct,3.)),smoothstep(.3,.95,opacity)));}
#include <tonemapping_fragment>`)
  .replace('#include <encodings_fragment>','#include <encodings_fragment>\n if(wGl<1.){vec4 wG=gl_FragColor;gl_FragColor=vec4(wTr,wG.a);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n gl_FragColor=mix(gl_FragColor,wG,wGl);}');}

/* the glass of one tower, and its table */
function flwMat(B,m){const G=m.geometry,n=G.attributes.position.count;if(n!==FLW.W*36)return null;
 const a=new Float32Array(n*2);for(let i=0;i<n;i++){const w=Math.floor(i/36);a[i*2]=w;a[i*2+1]=Math.floor(w/4)%4;}G.setAttribute('wno',new THREE.BufferAttribute(a,2));      // (made in this order by hrMake: floor by floor, front, back, left, right, four to a side)
 if(B.__fw)try{B.__fw.t.dispose();}catch(e){}
 const d=new Uint8Array(FLW.W*FLW.H*4),t=new THREE.DataTexture(d,FLW.W,FLW.H,THREE.RGBAFormat);t.minFilter=t.magFilter=THREE.NearestFilter;t.generateMipmaps=false;t.needsUpdate=true;
 const U={wDt:{value:t},wTm:{value:0}},mat=B.glass.clone();mat.emissiveIntensity=0;mat.extensions={derivatives:true};mat.onBeforeCompile=function(sh){flwSh(sh);sh.uniforms.wDt=U.wDt;sh.uniforms.wTm=U.wTm;};mat.customProgramCacheKey=()=>'flats3';
 const N=FLW.W,F=B.__fw={d,t,U,sl:[],by:new Map(),L:new Float32Array(N),gL:new Float32Array(N),C:new Float32Array(N),gC:new Float32Array(N),hold:new Float32Array(N),sd:new Float32Array(N),kd:new Uint8Array(N),aw:[],zz:[],pT:0,lT:0,st:null,first:1,vis:false};
 for(let f=0;f<=HR.NF;f++){F.aw.push([]);F.zz.push([]);}
 for(let i=0;i<N*2;i++)F.sl.push({i,n:i>>1,r:i&1?8:3,o:null,f:0,sd:0,b:0,k:0,p:0,gp:0,x:0,gx:0,y:0,gy:0,d:.5,gd:.5,a:0,ga:0,h:-1,gh:0});
 for(let i=0;i<N;i++){const f=i>>4,s=(i>>2)&3,b=i&3,h=flwHash(B,i),lx=s<2?FLW.A[b]:s===2?-1:1,lz=s<2?(s?-1:1):FLW.A[b],room=flwHash(B,900+f*4+(lx>0?1:0)+(lz>0?2:0));F.sd[i]=h;
  F.kd[i]=s===0&&(b===1||b===2)?1:h<.09?2:h<.115?3:h<.42?4:h<.6?5:0;F.gC[i]=F.C[i]=F.kd[i]===1?0:.08+.3*((h*7)%1);
  F.rm=F.rm||[];F.rm[i]=room;}
 flwPaint(B);return mat;}
function flwHash(B,n){let h=((B.seed||7)^Math.imul(n+1,2654435761))>>>0;h=Math.imul(h^(h>>>15),2246822519)>>>0;return ((h^(h>>>13))>>>0)%4096/4096;}
/* one entry of the table */
function flwPut(F,n,r,a,b,c,e){const j=(r*FLW.W+n)*4,d=F.d;if(d[j]!==a||d[j+1]!==b||d[j+2]!==c||d[j+3]!==e){d[j]=a;d[j+1]=b;d[j+2]=c;d[j+3]=e;F.t.needsUpdate=true;}}
const flwB=v=>v<=0?0:v>=1?255:Math.round(v*255);
/* the walls and the curtains, in the colours of the chosen style */
function flwPaint(B){const F=B.__fw;F.st=STYLE;const ink=(n,r,hex,w)=>{const c=FLW.c.set(hex).convertSRGBToLinear(),q=mghCol(c.r,c.g,c.b);flwPut(F,n,r,flwB(Math.sqrt(q.r)),flwB(Math.sqrt(q.g)),flwB(Math.sqrt(q.b)),w);};
 for(let i=0;i<FLW.W;i++){const h=F.rm[i];ink(i,1,F.kd[i]===1?'#d9cfb6':FLW.wall[Math.floor(h*8)],F.kd[i]*17);ink(i,2,FLW.cloth[Math.floor(h*53)%8],0);}}
/* what somebody looks like from out there: skin, hair, what they have on */
function flwLook(o){const s=o.spec,sig=crwSig(s,o)+STYLE;let q=FLW.col.get(o);if(q&&q.sig===sig)return q;const fem=!!o.fem,D=lookDress(s,fem,false),st=lookStyle(s,fem,false),e=c=>{const k=mghCol(c.r,c.g,c.b);return [flwB(Math.sqrt(k.r)),flwB(Math.sqrt(k.g)),flwB(Math.sqrt(k.b))];};
 const sk=new THREE.Color().copy(LC(s.skin_tone||'#f0c3a0')),l=sk.r*.3+sk.g*.59+sk.b*.11;if(l<.12)sk.multiplyScalar(Math.pow(.12/Math.max(.02,l),.55));if(phOn(s))phTone(sk);
 const over=/^(work|trousers|skirt)$/.test(D.cut);q={sig,sk:e(sk),ha:st==='bald'?e(sk):e(new THREE.Color().copy(LC(o.hairColor||s.hair_color||'#5a3a22'))),to:e(D.pal[over?2:0]),sv:e(D.pal[1]),kd:st==='long'?2:st==='buns'?3:1};FLW.col.set(o,q);return q;}

/* ---------- who is behind which window ---------- */
function flwOff(F,s){if(s.o){const Q=F.by.get(s.o);if(Q){if(Q[s.sd]===s)Q[s.sd]=null;if(!Q.some(q=>q))F.by.delete(s.o);}}s.o=null;s.gp=0;}
function flwSlot(F,f,sd,b){const i=((f-1)*16+sd*4+b)*2,a=F.sl[i],c=F.sl[i+1];return !a.o&&a.p<.05?a:!c.o&&c.p<.05?c:null;}
function flwShow(F,o,f,sd,a,dw){const A=FLW.A;let Q=F.by.get(o),s=Q&&Q[sd];
 if(!(s&&s.o===o&&s.f===f&&Math.abs(a-A[s.b])<1.6)){let b=0;for(let i=1;i<4;i++)if(Math.abs(a-A[i])<Math.abs(a-A[b]))b=i;if(sd===0&&(b===1||b===2))b=a<0?0:3;                      // (over the hall there is nobody)
  const from=s&&s.o===o&&s.f===f?s:null;let t=flwSlot(F,f,sd,b);if(!t)for(const j of [b-1,b+1])if(!t&&j>=0&&j<4&&!(sd===0&&(j===1||j===2))&&Math.abs(a-A[j])<2.9)t=flwSlot(F,f,sd,j);if(!t)return;
  if(s)flwOff(F,s);t.o=o;t.f=f;t.sd=sd;t.b=t.n&3;t.p=0;t.h=-1;t.d=clamp(dw,.4,1.25);const rt=sd<2?1:-1;t.x=from?clamp((from.b-t.b)*rt*1.2,-1.2,1.2):9;Q=F.by.get(o);if(!Q)F.by.set(o,Q=[null,null,null,null]);Q[sd]=t;s=t;
  const c=flwLook(o),H=(o.size&&o.size.y)||1.75;t.H=H;flwPut(F,t.n,t.r+1,c.sk[0],c.sk[1],c.sk[2],c.kd*17);flwPut(F,t.n,t.r+2,c.ha[0],c.ha[1],c.ha[2],flwB((clamp(H/1.75,.45,1.75)-.4)/1.4));t.to=c.to;t.sv=c.sv;}
 s.k=1;s.gp=1;const u=sd<2?a-A[s.b]:A[s.b]-a,l=o.lifeAnim||'';s.gx=o.moving?clamp(u,-1.3,1.3):clamp(u,-.46,.46);if(s.x===9)s.x=s.gx;s.gd=clamp(dw,.4,1.25);
 const low=!o.moving&&(o.seated||l==='sit'||l==='sitTalk'),gr=!o.moving&&!low&&l==='crouch',hh=low?(o.__sy||.4)+.47*s.H:gr?.52*s.H:.915*s.H;s.gy=clamp(hh-1.67,-.52,.75);if(!s.p)s.y=s.gy;
 s.gh=/^(hold|bzwrite)$/.test(o.lpose||'')?1:/^(mug|eatb|bzstir)$/.test(o.lpose||'')?2:0;return s;}
/* a few times a second: everybody who is up there and awake goes to the window they are nearest to, on the sides that can be seen from here */
function flwPlan(B,F,far){const c=camera.position,dx=c.x-B.x,dz=c.z-B.z,cx=dx*B.cos-dz*B.sin,cz=dx*B.sin+dz*B.cos,vs=[cz>6.3,cz<-6.3,cx<-6.3,cx>6.3];
 for(let f=1;f<=HR.NF;f++){F.aw[f].length=0;F.zz[f].length=0;}for(const s of F.sl)s.k=0;
 for(const o of HR.up){const st=o.__rise;if(!st||st.id!==B.id||!st.f||!o.alive||o.dying>0||o.held||o.air||o.carried||!o.g.parent)continue;const p=o.g.position,ex=p.x-B.x,ez=p.z-B.z,lx=ex*B.cos-ez*B.sin,lz=ex*B.sin+ez*B.cos,l=o.life;
  if(isBaby(o)||o.lifeAnim==='lie'&&!o.moving||l&&l.act==='sleep'&&l.stage==='do'){F.zz[st.f].push(lx,lz);continue;}F.aw[st.f].push(lx,lz);if(o.__lf)continue;
  const D=[6-lz,6+lz,6+lx,6-lx];let b=-1;for(let i=0;i<4;i++)if(vs[i]&&(b<0||D[i]<D[b]))b=i;
  for(let i=0;i<4;i++)if(vs[i]&&(i===b||D[i]<2.7)){const s=flwShow(F,o,st.f,i,i<2?lx:lz,D[i]);if(s){const y=o.g.rotation.y-B.rot,fx=Math.sin(y),fz=Math.cos(y);s.ga=Math.atan2(i===0?fx:i===1?fx:-fz,i===0?fz:i===1?-fz:i===2?-fx:fx);}}}
 for(const s of F.sl)if(s.o&&!s.k)flwOff(F,s);
 for(let i=0;i<F.sl.length;i+=2){const a=F.sl[i],b=F.sl[i+1];if(a.o&&b.o&&Math.abs(a.gx-b.gx)<.42){const m=clamp((a.gx+b.gx)/2,-.3,.3),k=a.x<b.x||a.x===b.x&&a.o.id<b.o.id?1:-1;a.gx=m-.21*k;b.gx=m+.21*k;}}
 F.pT=RT+(far?.8:.24);}
/* the lamps and the curtains: a lamp burns where somebody is up; where they sleep the curtains are drawn, and here and there a night light is on */
function flwLamps(B,F){const dk=clamp(((W.night||0)-.28)/.3,0,1),A=FLW.A;
 for(let i=0;i<FLW.W;i++){const f=(i>>4)+1,s=(i>>2)&3,b=i&3,h=F.sd[i];if(F.kd[i]===1){F.gL[i]=dk*.62;continue;}
  const x=s<2?A[b]:s===2?-5:5,z=s<2?(s?-5:5):A[b],nr=(L,r)=>{for(let j=0;j<L.length;j+=2)if((L[j]-x)**2+(L[j+1]-z)**2<r*r)return true;return false;};
  if(F.sl[i*2].o||F.sl[i*2+1].o||nr(F.aw[f],3.1)){F.hold[i]=RT+16;F.gL[i]=dk*(.74+.24*h);F.gC[i]=F.sl[i*2].o||F.sl[i*2+1].o?.05+.1*h:dk>.5&&h>.8?.55:.08+.3*((h*7)%1);}
  else if(RT<F.hold[i]&&F.gL[i]>0)F.gL[i]=dk*(.74+.24*h);
  else{const zz=nr(F.zz[f],2.3);F.gL[i]=zz&&h<.34?dk*.13:0;F.gC[i]=zz&&dk>.3?.98:.08+.3*((h*7)%1);}}
 F.lT=RT+1;}
/* every frame, for the towers one can see: people move across the glass as they move through the room */
function flwFrame(dt){if(!HR.list.length||FLW.bad>5)return;const k=Math.min(1,dt*7),kp=dt*3.2,kl=Math.min(1,dt*6),kc=Math.min(1,dt*1.6);
 for(const B of HR.list){const F=B.__fw;if(!F)continue;const S=FLW.sph;S.center.set(B.x,B.y+18,B.z);const c=camera.position,d=Math.hypot(B.x-c.x,B.z-c.z),vis=B.g&&d<420&&_ofr.intersectsSphere(S)&&B.__shut!==0;
  if(!vis){if(F.vis&&B.__shut===0)for(const s of F.sl)if(s.o||s.p>0){flwOff(F,s);s.p=0;flwPut(F,s.n,s.r,0,0,0,0);}F.vis=false;continue;}          /* (opened: the people themselves are to be seen, not their likeness in the panes) */
  const snap=!F.vis;F.vis=true;F.U.wTm.value=T%1e3;if(F.st!==STYLE){flwPaint(B);for(const s of F.sl)if(s.o)flwOff(F,s);}
  if(RT>=F.pT||RT<F.pT-3||snap)flwPlan(B,F,d>150);if(RT>=F.lT||RT<F.lT-3||snap)flwLamps(B,F);
  for(let i=0;i<FLW.W;i++){const l=F.L[i],c0=F.C[i],gl=F.gL[i],gc=F.gC[i];if(l!==gl)F.L[i]=snap||Math.abs(gl-l)<.004?gl:l+(gl-l)*kl;if(c0!==gc)F.C[i]=snap||Math.abs(gc-c0)<.004?gc:c0+(gc-c0)*kc;if(l!==gl||c0!==gc||F.first)flwPut(F,i,0,flwB(F.L[i]),flwB(F.C[i]),flwB(F.sd[i]),0);}F.first=0;
  for(const s of F.sl){if(!s.o&&s.p<=0)continue;if(snap){s.p=s.gp;s.x=s.gx;s.y=s.gy;s.d=s.gd;s.a=s.ga;}
   else{s.p=s.gp>s.p?Math.min(s.gp,s.p+kp):Math.max(s.gp,s.p-kp);if(s.o){s.x+=(s.gx-s.x)*k;s.y+=(s.gy-s.y)*k;s.d+=(s.gd-s.d)*k;s.a+=wrapA(s.ga-s.a)*k;}}
   flwPut(F,s.n,s.r,flwB((s.x+1.5)/3),flwB((s.y+1.3)/2.4),flwB(s.p),flwB((s.d-.3)/1.5));
   if(s.to){const an=Math.round((((s.a/TAU)%1+1)%1)*255)&255;flwPut(F,s.n,s.r+3,s.to[0],s.to[1],s.to[2],an);flwPut(F,s.n,s.r+4,s.sv[0],s.sv[1],s.sv[2],s.gh*17);}}}}
{const f=hrFrame;hrFrame=function(dt){const r=f.apply(this,arguments);try{flwFrame(dt);}catch(e){if(++FLW.bad<3)softErr('tower windows',e);}return r;};}
{const f=hrSecond;hrSecond=function(){const r=f.apply(this,arguments);try{if(FLT.of.size)fltSecond();}catch(e){softErr('places upstairs',e);}return r;};}

/* ---------- a finger on a window: whoever stands there is meant. Nobody else behind a solid wall can be touched ---------- */
const flwHid=o=>!!o&&(o.__bhd?bhdHid(o):!!o.__rise&&hrAbove(o));
{const f=canLift;canLift=function(o){return !(FLW.tap&&flwHid(o))&&f.apply(this,arguments);};}          // (only the finger is meant: a storm does not ask who can be seen)
{const f=hitPerson;hitPerson=function(){FLW.tap=1;try{return f.apply(this,arguments);}finally{FLW.tap=0;}};}
function flwTap(){const O=ray.ray.origin,V=ray.ray.direction;let best=null,bt=1e9;for(const B of HR.list){const F=B.__fw;if(!F||!B.__shut||!F.vis)continue;const dx=O.x-B.x,dz=O.z-B.z,x=dx*B.cos-dz*B.sin,z=dx*B.sin+dz*B.cos,y=O.y-B.y,a=V.x*B.cos-V.z*B.sin,c=V.x*B.sin+V.z*B.cos,b=V.y;
  for(let s=0;s<4;s++){const n=s===0?c:s===1?-c:s===2?-a:a;if(n>-1e-3)continue;const t=s===0?(6-z)/c:s===1?(-6-z)/c:s===2?(-6-x)/a:(6-x)/a;if(!(t>0)||t>=bt||t>48)continue;const px=x+a*t,pz=z+c*t,py=y+b*t,u=s<2?px:pz;if(Math.abs(u)>6||py<0||py>HR.L0+HR.NF*HR.FH+2)continue;bt=t;best=null;
   const f=Math.floor((py-HR.L0)/HR.FH)+1;if(f<1||f>HR.NF)continue;const w=[0,1,2,3].find(i=>Math.abs(u-FLW.A[i])<.9);if(w===undefined||Math.abs(py-(HR.L0+(f-1)*HR.FH+1.7))>.95)continue;
   const i=((f-1)*16+s*4+w)*2,A=[F.sl[i],F.sl[i+1]].filter(q=>q.o&&q.gp),e=s<2?u-FLW.A[w]:FLW.A[w]-u;A.sort((p,q)=>Math.abs(p.x-e)-Math.abs(q.x-e));if(A.length)best=A[0].o;}}
 return best;}
{const f=hitObj;hitObj=function(x,y){if(!HR.up.size&&!BHD.S.size)return f.apply(this,arguments);setNDC(x,y);const h=ray.intersectObjects(OBJ.list.filter(o=>o.alive&&!flwHid(o)).map(o=>o.hit),false);if(h.length)return h[0].object.userData.obj;try{return hitKnight(x,y)?null:(setNDC(x,y),flwTap());}catch(e){return null;}};}
setTimeout(()=>{try{Object.assign(window.__JOB,{FLT,FLW,fltLate,fltPl,fltPick,fltTake,fltFree,fltSettle,flwPlan,flwLamps,flwFrame,flwTap,flwLook});}catch(e){}},0);
