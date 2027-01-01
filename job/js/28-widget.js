/* ================= the widget on the phone's Home Screen =================
   Two things pass between the game and the widget "Job's Day".
   Out: a small file beside the save (widget/latest) with the front page of the village: the news that weighs most, what is on Job's mind, and one photograph of Job himself,
   taken in the world where he stands. A scheduled task copies it to the phone a few times a day. It holds nothing the save does not already hold.
   In: what the god texted Job from the widget, and what he answered. A widget cannot write to the save, so its links carry the last few texts behind the #
   of the address (#w-…). They are put into the same talk as everything else that was said (mem.log), each once, so he remembers them like any other words.
   The save always comes first: nothing is sent while the game is saving or has trouble saving, and nothing here can make a save fail. */
const WGT={W:240,H:120,shotT:-1e9,shot:null,act:'',sentT:-1e9,sig:'',busy:false,fresh:[],write:false,dirty:false,n:0,no:0,q:0,look:null,T:null,cam:null};
const WGT_NO=/\b(?:was hanged|gallows|suicide|self-harm|(?:killed|hanged|hung) (?:him|her|them)sel(?:f|ves)|(?:his|her|their) own li(?:fe|ves))\b/i;
const WGT_KIND=[[/has taken in the/,1,.3],[/loud argument/,2,.35],[/sworn rivals/,2,.8],[/visit after visit/,1,.5],[/gossiping about/,0,0],[/is now the village/,0,0],[/finished their home/,2,1.2],[/prayed, and the god answered/,1,.8],[/building went on/,1,.6],[/came into Job's life/,1,.5],[/by the hand of the god/,1,.2],[/^While you were away/,0,0]];
// the front page: what weighs most of the last days, five at the most of what is older than the last visit, and never ten of one kind
function wgtNews(){const now=NOW(),seen=new Set(),kind=new Map(),L=[];
 for(const b of awBig())if(now-b.t<5*864e5)L.push({t:b.t,i:b.i||'🗞️',x:String(b.x||''),w:AW_W[b.i]||1.2});
 for(const b of mem.news||[])L.push({t:b.t,i:b.icon||'🗞️',x:String(b.text||''),w:AW_W[b.icon]||1.1});
 for(const e of L){e.x=e.x.replace(/\s+/g,' ').trim();e.k=WGT_KIND.findIndex(k=>k[0].test(e.x));if(e.k>=0)e.w*=WGT_KIND[e.k][2];const h=(now-e.t)/36e5;e.w*=h<3?3:h<14?2.2:h<40?1:.45;if(/\bJob\b/.test(e.x))e.w*=1.35;}
 L.sort((a,b)=>b.w-a.w);const out=[];let old=0;
 for(const e of L){const k=e.x.toLowerCase().slice(0,48);e.x=wgtCut(e.x,96);if(e.x.length<12||seen.has(k)||WGT_NO.test(e.x))continue;if(e.k>=0){const n=kind.get(e.k)||0;if(n>=WGT_KIND[e.k][1])continue;kind.set(e.k,n+1);}if((now-e.t)>14*36e5&&++old>5)continue;seen.add(k);out.push(e);if(out.length>=14)break;}
 return out;}
// whole sentences only, as many as fit; '' if not even the first one does
function wgtCut(x,n){x=String(x||'').replace(/\s+/g,' ').replace(/\.\.$/,'.').trim();if(x.length<=n)return x;let o='';for(const m of x.match(/[^.!?…]+[.!?…]+["”’')]*\s*/g)||[]){if((o+m).trim().length>n)break;o+=m;}return o.trim();}
const wgtSec=t=>Math.round((t-SKEW)/1000);
const wgtDoing=()=>activity().replace(/ by the old oak| in the meadow/,'');
function wgtJob(){const m=mem.mind||{},said=(mem.log||[]).filter(x=>x.r==='knight'&&x.text&&!x.w).slice(-1)[0],s=(v,n)=>cutNice(String(v||'').replace(/\s+/g,' '),n);
 return {name:s(heirName(),24),dead:!!S.dead,mood:s(S.moodWord||(EMO[emotion().name]||[emotion().name])[0],18),doing:s(wgtDoing().replace(/^standing/,'taking a moment'),60),said:s(said&&said.text,150),mind:s(m.on,170),want:s(m.want,140),bond:s(m.last,140),ask:(Array.isArray(m.open)?m.open:[]).slice(0,3).map(x=>s(x,110)),near:people().filter(o=>o.life&&pdDist(o)<12).slice(0,3).map(o=>s(o.spec.name,30)),bars:['hunger','thirst','energy','social'].map(k=>Math.round(S.needs[k]||0))};}

/* the photograph: always of Job. A second, small camera takes it into a picture of its own: the screen, the player's view and the shadows are not touched.
   The same view is taken once more without him, and what differs is Job. If too little of his head can be seen (a wall, a tree, somebody in front of him), the picture is thrown away and another angle is tried. */
function wgtLook(){if(!CH.ready||!CH.bones.pelvis)return null;const h=headWorld().clone(),b=CH.bones.pelvis.getWorldPosition(new THREE.Vector3()),low=h.y-b.y<.34,full=!low&&WGT.n%3===2,s=WGT.n%2?-1:1,L=[],O=solidObstacles(),e=low?.75:.1,ce=Math.cos(e),want=low?2.5:full?3.1:2.7,B=BLD.list.filter(q=>q.stage>=2&&Math.hypot(q.x-h.x,q.z-h.z)<(q.R||6)+4);
 for(const d of [.45*s,-.45*s,.85*s,-.85*s,.1,1.3*s,-1.3*s,2*s,-2*s]){const az=KS.yaw+d,sx=Math.sin(az),sz=Math.cos(az);let R=want*ce;
  for(const q of B){const [ax,az2]=bldLocal(q,h.x,h.z),[bx,bz]=bldLocal(q,h.x+sx*R,h.z+sz*R),ex=bx-ax,ez=bz-az2;let k=1;for(const w of bldWalls(q)){const wx=w[2]-w[0],wz=w[3]-w[1],D=ex*wz-ez*wx;if(Math.abs(D)<1e-6)continue;const px=w[0]-ax,pz=w[1]-az2,t=(px*wz-pz*wx)/D,u=(px*ez-pz*ex)/D;if(t>0&&t<k&&u>-.03&&u<1.03)k=t;}if(k<1)R=Math.max(0,R*k-.22);}   // in a room he is taken from inside the room
  for(const q of O){if(q.r<.3||(q.o&&(q.o===KS.riding||(q.o._colH||2)<1.2)))continue;const x=q.x-h.x,z=q.z-h.z,al=x*sx+z*sz;if(al>.35&&al<R+q.r&&Math.hypot(x-sx*al,z-sz*al)<q.r+.1)R=Math.min(R,al-q.r-.2);}
  const r=R/ce;if(r>1.15)L.push({r,az,e,low,full:full&&r>1.8,k:Math.min(r,3.1)*.6-Math.abs(d)*.5});}
 L.sort((x,y)=>y.k-x.k);return L.slice(0,4).concat(L.slice(0,2).map(v=>({...v,any:true})));}   // the last two: something may stand in front, if there is no better place
/* people and animals that stand between the camera and him step aside for the moment of the picture. The rest that stands in front (a stall, a pillar, a big animal's stable) is measured: how much of the picture lies nearer than he does */
function wgtAside(h,cam){const L=[],cx=cam.position.x,cz=cam.position.z,dx=h.x-cx,dz=h.z-cz,D=Math.hypot(dx,dz)||1,ux=dx/D,uz=dz/D,wide=Math.tan(cam.fov*Math.PI/360)*2;
 for(const o of OBJ.list){if(!o.g||!o.g.visible||o===KS.riding||!(o.person||o.creature))continue;const x=o.g.position.x-cx,z=o.g.position.z-cz,al=x*ux+z*uz;if(al>D-.3||al<-2.5)continue;if(Math.abs(x*uz-z*ux)<Math.max(0,al)*wide+1.6){o.g.visible=false;L.push(o.g);}}
 return L;}
/* It is taken in small steps, a few pictures of the game apart, so that the game never stands still for it: how much stands in front of him; then the two views, both at the same moment; each is fetched when the graphics chip has long finished with it; then it is made smaller and packed.
   Every step leaves the world as it found it. */
const wgtCan=()=>!(DRM.on||CAVE.on||(SPACE.alt||0)>6||PIP.active||!CH.ready||!K.anchor.visible||!K.root.visible);
function wgtPlate(w,h,fine){const R=renderer,P={encoding:R.outputEncoding,generateMipmaps:false,minFilter:THREE.LinearFilter};return fine&&R.capabilities.isWebGL2&&THREE.WebGLMultisampleRenderTarget?new THREE.WebGLMultisampleRenderTarget(w,h,P):new THREE.WebGLRenderTarget(w,h,P);}
function wgtWith(v,f){const R=renderer,cam=WGT.cam,ic=[...VICO.list].filter(s=>s.visible),sk=sky.position.clone(),need=R.shadowMap.needsUpdate,was=R.getRenderTarget(),rv=K.root.visible;let away=[];
 try{for(const s of ic)s.visible=false;R.shadowMap.needsUpdate=false;   // no signs over their heads in a photograph
  const h=headWorld().clone(),b=CH.bones.pelvis.getWorldPosition(new THREE.Vector3()),hh=v.low?.82:v.full?.72:.52,t=h.clone(),c=Math.cos(v.e);
  if(v.low)t.lerp(b,.4);else{t.y-=v.full?.34:.22;const q=.3*hh;t.x+=Math.sin(KS.yaw)*q;t.z+=Math.cos(KS.yaw)*q;}   // a little room on the side he looks to
  cam.position.set(t.x+Math.sin(v.az)*c*v.r,t.y+Math.sin(v.e)*v.r,t.z+Math.cos(v.az)*c*v.r);const my=gY(cam.position.x,cam.position.z)+.3;if(cam.position.y<my)cam.position.y=my;
  cam.near=.1;cam.far=camera.far;cam.fov=clamp(2*Math.atan(hh/v.r)*180/Math.PI,16,70);cam.updateProjectionMatrix();cam.lookAt(t);cam.updateMatrixWorld();cam.matrixWorldInverse.copy(cam.matrixWorld).invert();sky.position.copy(cam.position);
  away=wgtAside(h,cam);return f(h,hh);
 }finally{K.root.visible=rv;for(const s of away)s.visible=true;for(const s of ic)s.visible=true;sky.position.copy(sk);R.shadowMap.needsUpdate=need;R.setRenderTarget(was);}}
function wgtFront(P,far){const R=renderer,bg=scene.background,cc=R.getClearColor(new THREE.Color()),ca=R.getClearAlpha(),cam=WGT.cam,sv=sky.visible;
 try{sky.visible=false;scene.background=null;R.setClearColor(0,0);cam.far=far;cam.updateProjectionMatrix();R.setRenderTarget(P);R.render(scene,cam);}finally{sky.visible=sv;scene.background=bg;R.setClearColor(cc,ca);cam.far=camera.far;cam.updateProjectionMatrix();}}
const WGT_FAR=[.1,11,20,31,45,64,95,130,165,205,260,1e4];
function* wgtSteps(v){if(!wgtCan())return false;const R=renderer,w1=WGT.W,h1=WGT.H,W2=w1*2,H2=h1*2,L=[];if(!WGT.cam)WGT.cam=new THREE.PerspectiveCamera(30,2,.1,camera.far);const cam=WGT.cam;
 try{const P=wgtPlate(W2>>2,H2>>2);L.push(P);wgtWith(v,h=>{K.root.visible=false;wgtFront(P,Math.max(.5,cam.position.distanceTo(h)-.55));});yield;
  {const w=P.width,A=new Uint8Array(w*P.height*4);R.readRenderTargetPixels(P,0,0,w,P.height,A);let n=0;const from=Math.floor(P.height*.15);for(let i=from*w*4+3;i<A.length;i+=4)if(A[i]>200)n++;const front=n/((P.height-from)*w);WGT.front=+front.toFixed(2);if(front>(v.any?.45:.1)){WGT.no++;return false;}}yield;
  /* much of what it is about to show has never been drawn in this visit; all of that at once would hold the game up, so it is brought over a stretch of land at a time */
  for(let i=1;i<WGT_FAR.length;i++){if(!wgtCan())return false;wgtWith(v,()=>{cam.near=WGT_FAR[i-1];cam.far=Math.min(camera.far,WGT_FAR[i]);cam.updateProjectionMatrix();R.setRenderTarget(P);R.render(scene,cam);});yield;}
  if(!wgtCan())return false;const T=wgtPlate(W2,H2,1),U=wgtPlate(W2,H2,1);L.push(T,U);let p,hh;wgtWith(v,(h,q)=>{hh=q;p=h.clone().project(cam);R.setRenderTarget(T);R.render(scene,cam);K.root.visible=false;R.setRenderTarget(U);R.render(scene,cam);});yield;
  const A=WGT.A||(WGT.A=new Uint8Array(W2*H2*4)),B=WGT.B||(WGT.B=new Uint8Array(W2*H2*4));R.readRenderTargetPixels(T,0,0,W2,H2,A);yield;R.readRenderTargetPixels(U,0,0,W2,H2,B);yield;
  const hx=(p.x+1)*w1,hy=(p.y+1)*h1,hr=.085/(2*hh)*H2;let all=0,hd=0,hn=0;
  for(let y=0,i=0;y<H2;y++)for(let x=0;x<W2;x++,i+=4){const on=Math.abs(A[i]-B[i])+Math.abs(A[i+1]-B[i+1])+Math.abs(A[i+2]-B[i+2])>18;if(on)all++;if((x-hx)*(x-hx)+(y-hy)*(y-hy)<hr*hr){hn++;if(on)hd++;}}
  WGT.see=[+(all/(W2*H2)).toFixed(3),hn?+(hd/hn).toFixed(2):0];if(all<W2*H2*.035||!hn||hd<hn*.6){WGT.no++;return false;}yield;
  const cv=document.createElement('canvas');cv.width=w1;cv.height=h1;const g=cv.getContext('2d',{willReadFrequently:true}),im=g.createImageData(w1,h1),D=im.data;let sum=0;
  for(let y=0,k=0;y<h1;y++)for(let x=0;x<w1;x++,k+=4){const a=((H2-1-y*2)*W2+x*2)*4,z=a-W2*4;for(let q=0;q<3;q++)D[k+q]=(A[a+q]+A[a+4+q]+A[z+q]+A[z+4+q]+2)>>2;D[k+3]=255;sum+=D[k]*.3+D[k+1]*.59+D[k+2]*.11;}
  const mean=sum/(D.length/4);if(mean<3)return false;
  if(mean<72){const k=clamp(Math.log(78/255)/Math.log(mean/255),.45,1),T=new Uint8ClampedArray(256);for(let i=0;i<256;i++)T[i]=255*Math.pow(i/255,k);for(let i=0;i<D.length;i+=4){D[i]=T[D[i]];D[i+1]=T[D[i+1]];D[i+2]=T[D[i+2]];}}   // after dark the shutter stays open a little longer
  g.putImageData(im,0,0);let u='';const Q=[.76,.68,.6,.52,.44,.36,.28,.2];for(let i=Math.max(0,(WGT.pk||0)-1);i<Q.length;i++){yield;u=cv.toDataURL('image/jpeg',Q[i]);WGT.pk=i;if(u.length<8700)break;}   // (begins where the last one fitted)
  if(!/^data:image\/jpeg;base64,/.test(u)||u.length>9400)return false;
  const doing=wgtDoing().replace(/^standing/,'taking a moment'),hr2=routine().hr,part=hr2<5?'in the small hours':hr2<11?'this morning':hr2<17?'this afternoon':hr2<21?'this evening':'tonight';WGT.n++;WGT.act=activity();
  WGT.shot={t:NOW(),cap:cutNice(heirName(),14)+', '+(doing.length<34?doing:part),w:w1,h:h1,y:clamp(Math.round((1-p.y)*h1/2),0,h1),jpg:u.slice(23),night:W.night>.5?1:0};return true;
 }finally{for(const t of L)t.dispose();}}
function wgtStep(it){return it.next();}
const wgtBad=e=>{softErr('wgtShoot',e);WGT.off=true;return false;};   // whatever is wrong with it, it is not tried over and over
// all steps at once
function wgtShoot(v){try{const it=wgtSteps(v);let r;do r=wgtStep(it);while(!r.done);return !!r.value;}catch(e){return wgtBad(e);}}
// one step at a time, with the game going on in between; then end(taken or not)
function wgtGo(v,end){const it=WGT.mk=wgtSteps(v),f=()=>{if(WGT.mk!==it)return;let r;try{if(document.hidden||startOpen||WGT.off){it.return();r={done:true};}else r=wgtStep(it);}catch(e){wgtBad(e);r={done:true};}if(r.done){WGT.mk=null;end(!!r.value);}else setTimeout(f,70);};setTimeout(f,0);}
const wgtPath=()=>SLOT===1?'widget/latest':'widget/slot'+SLOT;
const wgtSafe=()=>!!(DBH&&sharedRef&&memLoaded&&!window.__noSave&&!tryS().on&&WORLDOK.ready&&!WORLDOK.loading&&!WX.fail&&!MX.fail&&!SV.stop&&!SV.fails&&SV.wrote>0);   // only beside a save that works
async function wgtSend(){if(WGT.busy||!wgtSafe())return;WGT.busy=true;
 try{try{await saveChain;}catch(e){}if(!wgtSafe())return;
  const L=wgtNews(),sig=L.map(e=>e.t).join()+'|'+(WGT.shot?WGT.shot.t:0)+'|'+((mem.mind||{}).t||0)+'|'+(mem.log.length?mem.log[mem.log.length-1].t:0);if(sig===WGT.sig)return;
  const s=WGT.shot,d={v:1,at:new Date().toISOString().replace(/\.\d+Z$/,'Z'),job:wgtJob(),seen:((mem.wgt||{}).ids||[]).slice(-24),news:L.map(e=>({t:wgtSec(e.t),i:e.i,x:e.x}))};
  if(s)d.photo={t:wgtSec(s.t),cap:s.cap,w:s.w,h:s.h,y:s.y,jpg:s.jpg,night:s.night};else{const o=await withTO(DBH.doc(wgtPath()).get(),8000),p=o&&o.exists&&o.data().photo;if(p)d.photo=JSON.parse(JSON.stringify(p));}
  if(!wgtSafe())return;await withTO(DBH.doc(wgtPath()).set(d),30000);WGT.sig=sig;WGT.sentT=RT;}catch(e){WGT.sentT=RT+600;}finally{WGT.busy=false;}}
/* a new photograph a few times an hour (the phone fetches it once a day); the file goes out soon after the game was opened, then every quarter of an hour, and when the game is left */
function wgtEnd(ok){if(ok){WGT.shotT=RT;WGT.look=null;}else if(!WGT.look||!WGT.look.length){WGT.look=null;WGT.shotT=RT-(WGT.shot?1080:1440);WGT.act=activity();if(!WGT.shot)WGT.wait=RT+40;}}
function wgtTick(){if(!running||startOpen||document.hidden)return;if(WGT.dirty&&WORLDOK.ready&&!WORLDOK.loading){WGT.dirty=false;saveSoon();}if(tryS().on||WGT.off)return;
 const quiet=RT>14&&WORLDOK.ready&&!WORLDOK.loading&&!downInfo&&!ptrs.size&&!COOL.down&&!S.dead&&KS.mode==='normal'&&!KS.fight&&!playerChatting(),ago=RT-WGT.shotT;
 if(quiet&&!WGT.mk&&(!WGT.shot||ago>1500||(ago>720&&activity()!==WGT.act))){if(!WGT.look)WGT.look=wgtLook()||[];const v=WGT.look.shift();if(v)wgtGo(v,wgtEnd);else wgtEnd(false);}
 if(RT-WGT.sentT>900&&(WGT.shot||RT>75))wgtSend();}
setInterval(()=>{try{if(!(RT<WGT.wait))wgtTick();}catch(e){softErr('widget',e);}},2500);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&running&&!startOpen)try{wgtSend();}catch(e){}});

/* ---- texts from the widget. After #w- (or #wt-, which also opens the writing box) come up to six of them: when (seconds, base 36), Q-marks as signs.
   letters and digits stand for themselves, - is a space, #write alone only opens the writing box, Q + a letter is a sign: Qm his words begin, Qn the next text; U + a letter is a capital ---- */
const WGT_SIGN={a:"'",b:',',c:'.',d:'?',e:'!',f:'…',g:'-',h:'"',i:':',j:';',k:'(',l:')',o:'&',p:'’',q:'“',r:'”',s:'—',t:'/'};
function wgtRead(hash){if(hash==='#write')return {write:true,L:[]};const m=/^#w(t?)-([A-Za-z0-9-]{8,4000})$/.exec(String(hash||''));if(!m)return null;
 const un=s=>s.replace(/U([a-z])|Q([a-z])|-/g,(a,u,q)=>u?u.toUpperCase():q?(WGT_SIGN[q]||''):' ').replace(/[^\x20-\x7e…’“”—]/g,'').trim().slice(0,200),L=[];
 for(const p of m[2].split('Qn')){const k=p.indexOf('Qm'),w=/^([0-9a-z]{6})x/.exec(p);if(!w)continue;const q=un(k<0?p.slice(7):p.slice(7,k)),a=k<0?'':un(p.slice(k+2)),t=parseInt(w[1],36)*1000;if(q&&t>1.7e12&&t<Date.now()+6e5)L.push({id:w[1],t:Math.min(t,Date.now()),q,a});}
 return {write:!!m[1],L:L.slice(-6)};}
function wgtInbox(){const r=wgtRead(location.hash);if(!r)return 0;if(r.write)WGT.write=true;const I=mem.wgt=mem.wgt&&Array.isArray(mem.wgt.ids)?mem.wgt:{ids:[]},N=r.L.filter(x=>!I.ids.includes(x.id));if(!N.length)return 0;
 if(!Array.isArray(mem.log))mem.log=[];const cap=Math.max(300,mem.log.length);
 for(const x of N){const t=x.t+SKEW;I.ids.push(x.id);mem.log.push({r:'you',t,text:x.q,w:1});if(x.a)mem.log.push({r:'knight',t:t+900,text:x.a,w:1});
  if(t<=(mem.dig||0)){mem.talks=Array.isArray(mem.talks)?mem.talks:[];mem.talks.push({t,x:cutNice('From far away the voice said "'+x.q+'"'+(x.a?' and Job answered "'+x.a+'"':'')+'.',260)});if(mem.talks.length>16)mem.talks.splice(0,mem.talks.length-16);}   // older than the last talk that was written down: noted here, or it would be missed
  mem.stats.talks=(mem.stats.talks||0)+1;S.needs.social=Math.min(100,(S.needs.social||0)+4);}
 if(I.ids.length>80)I.ids.splice(0,I.ids.length-80);mem.log.sort((a,b)=>(a.t||0)-(b.t||0));if(mem.log.length>cap)mem.log.splice(0,mem.log.length-cap);   // the talk keeps all the room that it has in the save
 {const none=N.filter(x=>!x.a).length;mem.events.push({t:NOW(),text:'While the god was away he still spoke to Job from afar'+(N.length>1?', '+N.length+' times':'')+(none===N.length?'.':', and Job answered.')});}
 WGT.fresh=N;WGT.q+=N.length;WGT.dirty=true;return N.length;}   // saved with the first save after the village stands, never before
{const _im=initMemory;initMemory=async function(){const r=await _im.apply(this,arguments);try{wgtInbox();}catch(e){softErr('wgtInbox',e);}return r;};}
{const _bp=buildPrompt;buildPrompt=function(kind,p){let s=_bp(kind,p);try{if(kind==='greet'&&WGT.fresh.length&&!WGT.told){WGT.told=1;s+='\n\nWHILE THE GOD WAS AWAY he spoke to Job from afar, and Job answered. Job remembers every word:\n'+WGT.fresh.map(x=>'- the voice: "'+x.q+'"'+(x.a?' / Job: "'+x.a+'"':' (not answered yet: he answers it now)')).join('\n')+'\nIf it fits, he picks up from there in his greeting, without repeating it word for word.';}}catch(e){}return s;};}
function wgtCard(){const F=WGT.fresh,st='border-radius:16px;padding:12px 14px;margin:0 0 10px;background:rgba(127,170,255,.13);border:1px solid rgba(127,170,255,.35);text-align:left';let h='';
 if(WGT.write&&!S.dead)h+='<div style="'+st+'"><div style="font-weight:800;margin-bottom:8px">Write to '+esc(heirName())+'</div><form id="wgForm" style="display:flex;gap:8px;margin:0"><input id="wgIn" maxlength="400" autocomplete="off" enterkeyhint="send" aria-label="Your message to '+esc(heirName())+'" placeholder="Say something to him" style="flex:1;min-width:0;border:0;border-radius:12px;padding:11px 12px;font:600 16px Nunito,system-ui;background:rgba(255,255,255,.94);color:#1c2333"><button class="chip" style="background:var(--accent);color:#fff;border:0">Send</button></form></div>';
 if(F.length)h+='<div style="'+st+'"><div style="font-weight:800;margin-bottom:4px">He got your '+(F.length>1?'texts':'text')+'</div>'+F.slice(-3).map(x=>'<div style="font-size:14px;line-height:1.4;margin-top:5px"><b>You:</b> '+esc(x.q)+(x.a?'<br><b>'+esc(heirName())+':</b> '+esc(x.a):'')+'</div>').join('')+'</div>';
 return h;}
// said as soon as the village stands and the start screen is gone
function wgtSay(t){const t0=performance.now(),f=()=>{if(performance.now()-t0>9e4)return;if(!running||startOpen||!WORLDOK.ready||WORLDOK.loading){setTimeout(f,500);return;}sendMsg(t);};setTimeout(f,1400);}
function wgtDraw(){const b=$('#smBody');if(!b)return;let d=document.getElementById('wgCard');const h=wgtCard(),was=document.getElementById('wgIn'),v=was?was.value:'';if(!h){if(d)d.remove();return;}if(!d){d=document.createElement('div');d.id='wgCard';}d.innerHTML=h;b.prepend(d);
 const f=document.getElementById('wgForm');if(f){document.getElementById('wgIn').value=v;f.addEventListener('submit',e=>{e.preventDefault();const t=document.getElementById('wgIn').value.trim();if(!t)return;WGT.write=false;$('#smGo').click();wgtSay(t);});}}
{const _rs=renderStart;renderStart=function(){const r=_rs.apply(this,arguments);try{wgtDraw();}catch(e){softErr('wgtCard',e);}return r;};}
// the game was already open when a link of the widget was tapped
addEventListener('hashchange',()=>{try{if(!memLoaded)return;wgtInbox();if(startOpen)wgtDraw();else if(WGT.write){WGT.write=false;$('#msg').focus();}}catch(e){softErr('widget',e);}});
{const _br=bugReport;bugReport=function(){let s=_br();try{s+='\nWidget: '+WGT.n+' photos of Job, '+WGT.no+' thrown away'+(WGT.off?', STOPPED':'')+', last sent '+(WGT.sentT<-1e8?'never':WGT.sentT>RT?'refused':Math.round(RT-WGT.sentT)+' s ago')+', '+WGT.q+' texts taken in, #'+(location.hash?location.hash.length:0);}catch(e){}return s;};}
setTimeout(()=>{try{Object.assign(window.__JOB,{WGT,wgtNews,wgtJob,wgtLook,wgtShoot,wgtSend,wgtRead,wgtInbox});}catch(e){}},0);
