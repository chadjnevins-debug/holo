/* ================= talking out loud =================
   What people say is heard, not read: no text boxes over the world any more. Whoever is speaking carries a small name tag with moving sound bars and stands in a soft ring of light;
   if they are off the screen, the tag waits at the edge and points to them. The words are there for whoever wants them: the 💬 button on the left opens a small box at the side
   with everything that is said (and what Job thinks, and what you said). It stays the way you leave it.
   Never a lost word: when a line cannot be heard (voice switched off, still loading, or it failed) the side box shows just that line for a moment, by itself. */
const TK={open:false,box:null,list:null,btn:null,tag:null,ring:null,L:[],exp:[],peekT:0,who:null,whoT:-9,quiet:null,placeT:0,hue:new Map(),n:0};
try{TK.open=localStorage.getItem('job.subs')==='1';}catch(e){}
(function(){const st=document.createElement('style');st.textContent=`
#cap,.nb,#spkBadge,#godText{display:none!important}
#tkBtn{position:fixed;left:calc(env(safe-area-inset-left,0px) + 6px);top:50%;transform:translateY(-50%);z-index:5;width:28px;height:28px;border-radius:50%;border:0;padding:0;font-size:13px;display:grid;place-items:center;opacity:.8;transition:opacity .3s}
#tkBtn:before{content:'';position:absolute;inset:-9px -10px -9px -8px}   /* small to look at, still easy to hit */
#tkBtn.off,body.immersive:not(.peek) #tkBtn,html.watch #tkBtn{opacity:0;pointer-events:none}
#tkBox{position:fixed;left:calc(env(safe-area-inset-left,0px) + 10px);bottom:140px;z-index:6;width:min(250px,60vw);max-height:32vh;border-radius:16px;background:rgba(14,20,30,.62);color:#f3f6fa;box-shadow:0 4px 16px rgba(0,10,30,.22);opacity:0;pointer-events:none;transform:translateX(-14px);transition:opacity .25s,transform .25s;display:flex;flex-direction:column;overflow:hidden}
#tkBox.show{opacity:1;pointer-events:auto;transform:none}
#tkBox.peek #tkX{display:none}
#tkList{overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;touch-action:pan-y;padding:9px 12px 10px;font:600 13px/1.38 Nunito,system-ui,sans-serif;min-height:0}
#tkBox:not(.peek) #tkList{padding-right:34px}
#tkList .tl{margin-top:6px;overflow-wrap:anywhere}#tkList .tl:first-child{margin-top:0}
#tkList .tl b{font-weight:900;margin-right:5px}#tkList .tl.th{font-style:italic;opacity:.72}#tkList .tl.you{color:#cfe6ff}
#tkList .tl.on b:after{content:'';display:inline-block;width:7px;height:7px;margin-left:5px;border-radius:50%;background:#ffd479;animation:tkDot .7s ease-in-out infinite alternate}@keyframes tkDot{to{opacity:.25}}
#tkBox.peek .tl:not(.new){display:none}
#tkList .none{opacity:.6;font-style:italic}
#tkX{position:absolute;right:2px;top:1px;width:34px;height:34px;border:0;background:none;color:#fff;font:800 14px system-ui;opacity:.75;padding:0;z-index:1}
#tkTag{position:fixed;left:0;top:0;z-index:5;pointer-events:none;display:flex;align-items:center;gap:6px;padding:4px 10px 4px 8px;border-radius:999px;background:rgba(14,20,30,.72);color:#fff;font:900 13px/1.2 Nunito,system-ui,sans-serif;white-space:nowrap;box-shadow:0 2px 10px rgba(0,10,30,.28);opacity:0;transition:opacity .18s;will-change:transform}
#tkTag.show{opacity:1}
#tkTag i{display:flex;align-items:center;gap:2px;height:14px}#tkTag i u{display:block;width:3px;height:14px;border-radius:2px;background:currentColor;transform-origin:50% 50%;animation:tkBar .52s ease-in-out infinite alternate}
#tkTag i u:nth-child(2){animation-duration:.38s;animation-delay:-.2s}#tkTag i u:nth-child(3){animation-duration:.61s;animation-delay:-.35s}@keyframes tkBar{from{transform:scaleY(.25)}to{transform:scaleY(1)}}
#tkTag.quiet i u{animation:none;transform:scaleY(.3)}
#tkTag em{display:none;font-style:normal;font-size:15px;line-height:1}#tkTag.away em{display:block}
body.tkOn #hint{visibility:hidden}#tkBox.idle{opacity:.5}
body:has(#guide.open) #tkBox,body:has(#guide.open) #tkBtn,body:has(#guide.open) #tkTag{visibility:hidden}
#tkList{-webkit-mask-image:linear-gradient(180deg,transparent 0,#000 12px);mask-image:linear-gradient(180deg,transparent 0,#000 12px)}
html.big #tkTag{font-size:15px}html.big #tkList{font-size:15px}html.big #tkBox{width:320px}`;document.head.appendChild(st);})();
function tkColor(who){if(who==='Job'||who===heirName())return '#ffd479';if(who==='You')return '#9fd0ff';let c=TK.hue.get(who);if(!c){let h=hashStr(who+'|v')%360;if(h>28&&h<58)h+=70;c='hsl('+h+',78%,76%)';TK.hue.set(who,c);}return c;}
/* ---- the box at the side ---- */
function tkBuild(){if(TK.box)return;const b=TK.btn=document.createElement('button');b.id='tkBtn';b.className='glass';b.textContent='💬';b.setAttribute('aria-label','Show subtitles');b.onclick=()=>{try{audioInit();}catch(e){}tkOpen(true);};document.body.appendChild(b);
 const x=TK.box=document.createElement('div');x.id='tkBox';x.innerHTML='<button id="tkX" aria-label="Hide subtitles">✕</button><div id="tkList"></div>';document.body.appendChild(x);TK.list=x.querySelector('#tkList');x.querySelector('#tkX').onclick=e=>{e.stopPropagation();tkOpen(false);};
 x.addEventListener('click',()=>{if(x.classList.contains('peek'))tkOpen(true);});for(const ev of ['pointerdown','touchstart','wheel'])x.addEventListener(ev,e=>{e.stopPropagation();TK.openT=RT;},{passive:true});   // touching it keeps it bright
 tkSync();tkPlace();}
function tkSync(){if(!TK.box)return;const peek=!TK.open&&RT<TK.peekT;TK.box.classList.toggle('show',TK.open||peek);if(TK.open)TK.box.classList.remove('peek');else if(peek)TK.box.classList.add('peek');TK.btn.classList.toggle('off',TK.open||peek);document.body.classList.toggle('tkOn',TK.open||peek);const t=$('#tSubs');if(t)t.classList.toggle('on',TK.open);}
function tkOpen(v){TK.open=!!v;TK.peekT=0;TK.openT=RT;try{localStorage.setItem('job.subs',v?'1':'0');}catch(e){}tkBuild();if(v&&!TK.L.length&&!TK.list.children.length)TK.list.innerHTML='<div class="none">What people say will appear here.</div>';tkSync();tkPlace();if(v)TK.list.scrollTop=1e6;}
// between the buttons at the top left and whatever stands lowest on the left (the text box, or the "Speaking to" bar)
function tkPlace(){const x=TK.box;if(!x||!(TK.open||RT<TK.peekT))return;try{const r=e=>{if(!e)return null;const q=e.getBoundingClientRect();return q.width>4&&q.height>4&&getComputedStyle(e).visibility!=='hidden'&&+getComputedStyle(e).opacity>.1?q:null;};const me=x.getBoundingClientRect(),hit=q=>q&&q.left<me.right+4&&q.right>me.left-4;
  let bot=innerHeight-12,top=12;const H=innerHeight;for(const e of [$('#form'),TALKTO.o?TALKTO.chip:null,$('#watchBar')]){const q=r(e);if(hit(q)&&q.top>H*.45)bot=Math.min(bot,q.top-8);}
  for(const e of [document.getElementById('card'),$('#stats'),FREECAM.btn,document.getElementById('camBar')]){const q=r(e);if(hit(q)&&q.bottom<H*.75)top=Math.max(top,q.bottom+8);}
  const b=Math.round(H-bot)+'px',mh=Math.max(64,Math.min(H*(H>innerWidth?.25:.36),bot-top))|0;if(x.style.bottom!==b)x.style.bottom=b;if(x.style.maxHeight!==mh+'px'){x.style.maxHeight=mh+'px';TK.list.scrollTop=1e6;}}catch(e){}}
function tkAdd(who,text,k){text=String(text||'').replace(/\s+/g,' ').trim();if(!text)return null;who=who||heirName();k=k||'say';const last=TK.L[TK.L.length-1],now=RT;
 if(k==='you'&&last&&last.k==='you'&&last.text===text&&now-last.t<4)return last;
 if(last&&last.who===who&&last.k===k&&k!=='you'&&now-last.end<2.6&&last.text.length+text.length<260){if(last.text.endsWith(text))return last;last.text+=' '+text;last.end=now+text.length/14;if(last.el)last.el.lastChild.textContent=last.text;tkEnd();return last;}
 const l={who,text,k,t:now,end:now+text.length/14,el:null};TK.L.push(l);TK.n++;if(TK.L.length>60){const o=TK.L.shift();if(o.el)o.el.remove();}
 if(!TK.box)tkBuild();const none=TK.list.querySelector('.none');if(none)none.remove();const d=l.el=document.createElement('div');d.className='tl'+(k==='think'?' th':k==='you'?' you':'');const b=document.createElement('b');b.textContent=who.split(' ')[0];b.style.color=tkColor(who);d.appendChild(b);d.appendChild(document.createTextNode(text));
 const at=TK.list.scrollHeight-TK.list.scrollTop-TK.list.clientHeight<60;TK.list.appendChild(d);if(at||!TK.open)TK.list.scrollTop=1e6;return l;}
function tkEnd(){const s=TK.list;if(s&&s.scrollHeight-s.scrollTop-s.clientHeight<60)s.scrollTop=1e6;}
/* ---- can this be heard? if not, its words are shown for a moment ---- */
function tkCan(){try{if(!VOICE.on)return false;if(VOICE.tts||VOICE.mode==='device')return true;return JV.state==='ready'&&!!AU.ctx&&AU.ctx.state==='running';}catch(e){return false;}}
function tkPeek(l,obj){if(!l||document.hidden)return;const d=Math.max(3.2,l.text.length/12+1.4);TK.quiet={who:obj||'job',until:RT+Math.min(d,7)};if(TK.open)return;if(l.el){for(const q of TK.L)if(q.el&&q!==l&&RT>=TK.peekT)q.el.classList.remove('new');l.el.classList.add('new');}TK.peekT=Math.max(TK.peekT,RT+d);tkSync();tkPlace();TK.list.scrollTop=1e6;}
function tkExpect(obj,l){if(!l||(WATCH.speed||1)!==1)return;if(!tkCan()){tkPeek(l,obj);return;}if(TK.exp.some(e=>e.l===l))return;TK.exp.push({obj:obj||'job',l,t:RT});if(TK.exp.length>8)TK.exp.shift();}
/* ---- everything that is said or thought passes through here ---- */
function tkCap(who,c,th){c=String(c||'').replace(/^💭\s*/,'');if(!c)return;const l=tkAdd(who||heirName(),c,th?'think':'say');if(!th&&!who)tkExpect('job',l);}
{const _cn=capNext;capNext=function(){const c0=CAP.q[0],th=!!(CAP.thought||vcIsT(c0));const r=_cn.apply(this,arguments);try{if(CAP.on&&c0)tkCap(CAP.who,c0,th);}catch(e){}return r;};}
{const _vt=vcTake;vcTake=function(e){const r=_vt.apply(this,arguments);try{tkCap(e.who,e.c,false);}catch(_){}return r;};}
{const _ns=npcSay;npcSay=function(o,text,dur,force){const b0=o&&spkBubble(o),u0=b0?b0.until:-1;const r=_ns.apply(this,arguments);try{const b=o&&spkBubble(o);if(b&&b.until!==u0&&RT<b.until&&!b.el.classList.contains('mini')){const h=b.el.firstChild,t=b.el.textContent.slice(h&&h.tagName==='B'?h.textContent.length:0);const l=tkAdd(o.spec.name||'Someone',t,'say');if(qolReal(o))tkExpect(o,l);}}catch(e){}return r;};}
{const _gs=godSpeaks;godSpeaks=function(text){try{tkAdd('You',text,'you');}catch(e){}return _gs.apply(this,arguments);};}
{const _vh=villagerHear;villagerHear=function(o,text){try{tkAdd('You',text,'you');}catch(e){}return _vh.apply(this,arguments);};}
$('#form').addEventListener('submit',()=>{try{const v=$('#msg').value.trim();if(v&&running)tkAdd('You',v,'you');}catch(e){}},true);
{const t=$('#tSubs');if(t)t.addEventListener('click',()=>tkOpen(!TK.open));}
delete ACT_ICON.social;   // the big speech sign over people who chat: the name tag says it better
nbClear=function(){};   // no bubbles on the screen, nothing to keep apart
/* ---- who is speaking: the tag, the ring ---- */
function tkWho(){let w=null;try{w=spkWho();if(!w&&VOICE.on&&T<(KS.speakingUntil||0)+.4){if(VOICE.tts){if(apvJobBusy())w='job';}else if(VOICE.mode==='device'&&VOICE.speaking)w='job';}}catch(e){}return w;}
const _tkV=new THREE.Vector3(),_tkC=new THREE.Vector3();
function tkFeet(o){return o==='job'?KS.pos:o.g.position;}
function tkTagTick(who,quiet){let el=TK.tag;if(!who){if(el&&el.classList.contains('show')){el.classList.remove('show');}return;}
 if(!el){el=TK.tag=document.createElement('div');el.id='tkTag';el.innerHTML='<em>➤</em><i><u></u><u></u><u></u></i><span></span>';document.body.appendChild(el);}
 const nm=who==='job'?heirName():String((who.spec&&who.spec.name)||'Someone').split(' ')[0];if(TK.tagN!==nm){TK.tagN=nm;el.lastChild.textContent=nm;el.querySelector('i').style.color=tkColor(who==='job'?nm:who.spec.name||nm);TK.tagW=0;}
 if(!TK.tagW)TK.tagW=[el.offsetWidth||80,el.offsetHeight||24];if(TK.tagQ!==quiet){TK.tagQ=quiet;el.classList.toggle('quiet',quiet);}
 if(who==='job')_tkV.copy(jobHeadAnchor());else _tkV.copy(who.g.position).setY(who.g.position.y+(who.size?Math.min(who.size.y,2.4):1.8)+.24);
 _tkC.copy(_tkV).applyMatrix4(camera.matrixWorldInverse);const behind=_tkC.z>-.05;const p=_tkV.project(camera);const W=innerWidth,H=innerHeight,w=TK.tagW[0]/2,h=TK.tagW[1];let x=(p.x*.5+.5)*W,y=(-p.y*.5+.5)*H;
 const L=w+8,R=W-w-(H>W?64:70),U=(H>W?116:66)+h,D=H-(H>W?96:78);const out=behind||x<-4||x>W+4||y<-4||y>H+30;
 if(out){let dx=behind?-p.x:p.x,dy=behind?-p.y:p.y;const q=Math.max(Math.abs(dx),Math.abs(dy))||1;dx/=q;dy/=q;x=(dx*.5+.5)*W;y=(-dy*.5+.5)*H;const a=Math.atan2(-dy*H,dx*W);el.firstChild.style.transform='rotate('+a.toFixed(2)+'rad)';}
 if(TK.tagO!==out){TK.tagO=out;el.classList.toggle('away',out);TK.tagW=[el.offsetWidth||80,el.offsetHeight||24];}
 x=clamp(x,L,Math.max(L,R));y=clamp(y,U,Math.max(U,D));
 if(TK.btn&&!TK.btn.classList.contains('off')&&x-w<40&&Math.abs(y-h/2-H/2)<30)x=Math.max(x,42+w);
 if(TK.box&&TK.box.classList.contains('show')){const b=TK.boxR;if(b&&x-w<b.right+6&&y>b.top-4&&y-h<b.bottom+4)y=Math.max(U,b.top-8);}
 // it glides from one place to the next, and jumps when somebody else begins
 if(TK.tagWho!==who||!el.classList.contains('show')){TK.tagWho=who;TK.tx=x;TK.ty=y;}else{TK.tx+=(x-TK.tx)*.45;TK.ty+=(y-TK.ty)*.45;}
 el.style.transform='translate('+TK.tx.toFixed(1)+'px,'+TK.ty.toFixed(1)+'px) translate(-50%,-100%)';if(!el.classList.contains('show'))el.classList.add('show');}
function tkRingTick(who){let m=TK.ring;const on=!!who&&!(SPACE.alt>4)&&!(CAVE.on||DRM.on);if(!m){if(!on)return;const g=new THREE.RingGeometry(.4,.62,44,1);const a=[],q=g.attributes.position;for(let i=0;i<q.count;i++)a.push(Math.hypot(q.getX(i),q.getY(i))<.5?0:1);
   const mt=new THREE.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending,uniforms:{c:{value:new THREE.Color('#ffc85a')},k:{value:0}},vertexShader:'varying float r;void main(){r=length(position.xy);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 c;uniform float k;varying float r;void main(){float a=smoothstep(.4,.52,r)*(1.-smoothstep(.54,.62,r));gl_FragColor=vec4(c*a*k,1.);}'});
   m=TK.ring=new THREE.Mesh(g,mt);m.rotation.x=-Math.PI/2;m.renderOrder=3;m.frustumCulled=false;m.userData.keep=1;scene.add(m);}
 const k=m.material.uniforms.k,want=on?.55+.25*Math.sin(RT*7):0;k.value+=(want-k.value)*.2;m.visible=k.value>.02;if(on){const f=tkFeet(who);let x=f.x,z=f.z,s=1+.06*Math.sin(RT*7+1);if(who==='job'){const h=headWorld(),d=Math.hypot(h.x-x,h.z-z);if(d>.5&&d<2.4){x=(x+h.x)/2;z=(z+h.z)/2;s*=1+d*.45;}}m.position.set(x,f.y+.05,z);m.scale.setScalar(s);}}   // (round all of him when he is lying down)
function tkTick(){const now=RT;let who=tkWho();if(who&&who!=='job'&&(!who.alive||!who.g))who=null;
 if(who){TK.who=who;TK.whoT=now;TK.quiet=null;if(!TK.open&&TK.peekT>now+1.5)TK.peekT=now+1.5;if(TK.exp.length)TK.exp=TK.exp.filter(e=>e.obj!==who);if(who!=='job')who.speakUntil=Math.max(who.speakUntil||0,T+.35);}
 else if(TK.who&&now-TK.whoT<.55)who=TK.who;else TK.who=null;                                   // a breath between two sentences
 let quiet=false;if(!who&&TK.quiet){if(now<TK.quiet.until&&(TK.quiet.who==='job'||TK.quiet.who.alive)){who=TK.quiet.who;quiet=true;}else TK.quiet=null;}
 for(let i=TK.exp.length-1;i>=0;i--){const e=TK.exp[i];if(now-e.t<(VOICE.tts?9:5.5))continue;TK.exp.splice(i,1);if(!TK.who&&now-e.l.t<20)tkPeek(e.l,e.obj);}
 if(who!==TK.shown){TK.shown=who;TK.lit=0;}
 if(!running||startOpen)who=null;tkTagTick(who,quiet);tkRingTick(quiet?null:who);
 if(now>TK.placeT||now<TK.placeT-2){TK.placeT=now+.3;if(TK.box){if(!TK.open&&TK.box.classList.contains('peek')&&now>=TK.peekT){TK.box.classList.remove('show');TK.btn.classList.remove('off');document.body.classList.remove('tkOn');setTimeout(()=>{if(!TK.open&&RT>=TK.peekT){TK.box.classList.remove('peek');for(const q of TK.L)if(q.el)q.el.classList.remove('new');}},260);}
   if(TK.box.classList.contains('show')){tkPlace();TK.boxR=TK.box.getBoundingClientRect();const n=who&&!quiet?(who==='job'?heirName():who.spec.name):null;let l=null;if(n)for(let i=TK.L.length-1;i>=0&&i>TK.L.length-6;i--)if(TK.L[i].who===n&&TK.L[i].k==='say'){l=TK.L[i];break;}const idle=TK.open&&!who&&now-(TK.L.length?TK.L[TK.L.length-1].end:TK.openT||0)>10&&now-(TK.openT||0)>10;if(TK.idle!==idle){TK.idle=idle;TK.box.classList.toggle('idle',idle);}if(TK.litL!==l){if(TK.litL&&TK.litL.el)TK.litL.el.classList.remove('on');if(l&&l.el)l.el.classList.add('on');TK.litL=l;}}}
   else if(running)tkBuild();}}
{const _st=spkTick;spkTick=function(){const r=_st.apply(this,arguments);try{tkTick();}catch(e){if(!TK.bad){TK.bad=1;softErr('talk',e);}}return r;};}
/* ---- and you can hear where they stand: a villager to the left of your view speaks from the left ---- */
{const _va=voxApply;voxApply=function(obj,c){const r=_va.apply(this,arguments);try{if(obj&&obj.g&&!obj.narrator&&c.createStereoPanner&&JV.node){_tkC.copy(obj.g.position).applyMatrix4(camera.matrixWorldInverse);const p=clamp(_tkC.x/Math.max(1.5,_tkC.length())*1.1,-.7,.7);
  if(Math.abs(p)>.06){const n=c.createStereoPanner();n.pan.value=p;n.connect(r.out||JV.node);r.out=n;TK.pan=p;}}}catch(e){}return r;};}
setTimeout(()=>{try{Object.assign(window.__JOB,{TK,tkOpen,tkAdd,tkPeek});}catch(e){}},0);
