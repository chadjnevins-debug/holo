/* ================= 53: sickness, and what the years do =================
   Everybody catches a cold now and then, and stays in with it for a day or two. Some, most of them old, get an illness that does not go away: a weak heart, bad lungs,
   bad joints, diabetes, cancer. It moves in stages over weeks; a doctor and a hospital can hold it where it is. Nobody dies of it out of the blue: it makes them likelier to be the
   one whose hard day comes (13i-lives.js), and then it is what they die of. How many die in a week stays as it was.
   And the years take things: hearing, sight, a steady walk, now and then the legs altogether. Which of them, and at what age, is settled for each person from the start
   (HL_P against a number made from the name), so it comes on as they grow old and is the same tomorrow. It shows: glasses, a stick, a white cane, a wheelchair, hands that talk.
   You can give any of it to anybody, or take it away, under Health.
   spec.dis={kind:{t: since when (0: always, or before anybody was counting), how}}; spec.cond={k,s: stage 1-3,t: when it is next looked at,d: when it was found}; spec.bug={k,t}; spec.hx=[what has been
   taken away and does not come back by itself]; spec.hc: looked at once; spec.hw: nothing more before then; mem.hl={t0,p,done}. Job's own is in 54-oldjob.js. ================= */
const HL={t:0,nt:0,L:null,i:0,dp:0,now:0,dirty:0,C:[],S:[],P:[],N:[],sets:{},up:[],bad:0,log:[],lift:.12,fwd:.12,far:[60,28,18,12],test:0,mx:[],ph:2.4,ct:0,gm:null,occ:{}};
const HL_D=864e5,HL_0={};
function hlMem(){return mem.hl=mem.hl&&typeof mem.hl==='object'?mem.hl:{};}
const hlHash=(s,k)=>hashStr((s.name||'?')+'|hl|'+k)%1000/1000;
const hlNm=o=>(o&&o.spec&&o.spec.name)||'Someone';
const hlHis=s=>s.gender==='female'?'her':'his',hlHe=s=>s.gender==='female'?'she':'he';
/* [picture, on their page, how it is told, a word or two for anybody who has to describe them] */
const HL_K={hoh:['👂','Hard of hearing','is getting hard of hearing','hard of hearing'],deaf:['🧏','Deaf','has gone deaf','deaf'],lowv:['👓','Wears glasses','has started wearing glasses',''],blind:['🕶️','Blind','has gone blind','blind'],
 cane:['🦯','Walks with a stick','walks with a stick now','walks with a stick'],chair:['🦽','Uses a wheelchair','uses a wheelchair now','uses a wheelchair'],tremor:['🤲','Hands that shake','has hands that shake now','shaky hands'],memory:['💭','Forgets things','has begun to forget things','forgetful']};
/* [name, "has ..." reads well, can it be what they die of] */
const HL_C={heart:['a weak heart','💔',1],lungs:['bad lungs','🫁',1],joints:['bad joints','🦴',0],sugar:['diabetes','🩸',1],cancer:['cancer','🎗️',1]};
const HL_B={cold:['🤧','has a cold','a cold'],flu:['🤒','has the flu','the flu'],tummy:['🤢','has an upset stomach','an upset stomach']};
const HL_ST=['early','worse than it was','serious'];
/* how many in a hundred have it at that age */
const HL_P={lowv:[[46,0],[55,.2],[62,.45],[75,.6]],hoh:[[58,0],[62,.12],[70,.3],[80,.5]],cane:[[50,0],[55,.05],[62,.18],[70,.35],[78,.55]],chair:[[58,0],[62,.03],[70,.08],[80,.18]],blind:[[60,0],[62,.02],[70,.07],[80,.14]],deaf:[[66,0],[75,.04],[85,.1]],tremor:[[60,0],[65,.06],[78,.14]],memory:[[62,0],[65,.04],[80,.22]]};
function hlAt(L,a){if(a<=L[0][0])return 0;for(let i=1;i<L.length;i++)if(a<L[i][0]){const p=L[i-1],q=L[i];return p[1]+(q[1]-p[1])*(a-p[0])/(q[0]-p[0]);}return L[L.length-1][1];}
const hlHas=(s,k)=>!!(s&&s.dis&&s.dis[k]);
/* at most three things at once, and never both deaf and blind */
function hlMay(s,k){const d=s.dis;if(!d)return true;if(d[k]||k==='hoh'&&d.deaf||k==='lowv'&&d.blind||k==='cane'&&d.chair||k==='deaf'&&d.blind||k==='blind'&&d.deaf)return false;
 const n=new Set(Object.keys(d).map(x=>x==='deaf'?'hoh':x==='blind'?'lowv':x==='chair'?'cane':x));n.add(k==='deaf'?'hoh':k==='blind'?'lowv':k==='chair'?'cane':k);return n.size<=3;}
function hlPut(s,k,t,how){if(!HL_K[k])return false;const d=s.dis||(s.dis={});if(k==='deaf')delete d.hoh;if(k==='blind')delete d.lowv;if(k==='chair')delete d.cane;if(k==='hoh')delete d.deaf;if(k==='lowv')delete d.blind;if(k==='cane')delete d.chair;d[k]=how&&how!=='age'?{t:t||0,how}:{t:t||0};return true;}
function hlOff(s,k){const d=s.dis;if(!d||!d[k])return false;delete d[k];if(!Object.keys(d).length)void(s.dis=undefined);const h=Array.isArray(s.hx)?s.hx:s.hx=[];for(const x of k==='deaf'?['deaf','hoh']:k==='blind'?['blind','lowv']:k==='chair'?['chair','cane']:[k])if(!h.includes(x))h.push(x);return true;}
const hlSick=s=>(s.sickUntil||0)>NOW();
function hlCare(){const now=RT;if(HL.cr&&now<HL.cr.t)return HL.cr.v;const v=!!bldOne('hosp')&&people().some(q=>q.spec.role==='doctor'&&!lwIn(q));HL.cr={t:now+20,v};return v;}
function hlWinter(){try{return String(SEAS.cur||seasonInfo().name)==='winter';}catch(e){return false;}}

/* ---------- what it means for how they stand, walk and work ---------- */
function hlSync(o){const s=o.spec,d=s.dis,c=s.cond;let h=null;if((d||c&&c.s>1)&&!isBaby(o)){const a=k=>!!(d&&d[k]);h={chair:a('chair'),cane:a('cane')&&!a('chair'),blind:a('blind'),lowv:a('lowv')&&!a('blind'),deaf:a('deaf'),hoh:a('hoh'),tremor:a('tremor'),memory:a('memory'),weak:!!(c&&c.s>1&&c.k!=='joints')};if(o.move==='swim'){h.chair=false;h.cane=false;}}     /* nobody wheels a chair or leans on a stick in the water */
 o.__hl=h;hlSpeed(o);if(o.__hlG&&!(h&&(h.lowv||h.blind)))hlGlass(o,0);if(o.__hlS&&!(h&&(h.cane||h.blind)))o.__hlS=null;if(!(h&&h.chair))hlPack(o,true);o.__hlN=d?Object.keys(d).length:0;}
/* a pack on the back does not go with a chair that has one */
function hlPack(o,on){if(o.spec.acc==='pack'&&o._acc)for(const g of o._acc)if(g&&g.visible!==on)g.visible=on;}
/* how fast: their own pace times this. (In a wheelchair the slow steps of the old no longer count.) */
function hlSpeed(o){if(!o.speed)return;const h=o.__hl,f=h?(h.chair?.92/(o.__ageE?.62:1):1)*(h.cane?.78:1)*(h.blind?.72:1)*(h.weak&&!h.chair?.85:1):1,was=o.__hlSp||1;if(Math.abs(f-was)<1e-4)return;o.speed*=f/was;if(o.__spd0)o.__spd0*=f/was;o.__hlSp=f;}
{const f=ageSpeed;ageSpeed=function(o){const a=o.__ageSpd,r=f.apply(this,arguments);if(!a&&o.__ageSpd){if(isElder(o))o.__ageE=1;if(o.__hl)hlSpeed(o);}return r;};}
{const f=npcGo;npcGo=function(o,x,z,run){const h=run&&o&&o.__hl;if(h&&(h.chair||h.cane||h.blind))run=false;return f.call(this,o,x,z,run);};}
const HL_NO={chair:/^(woodcutter|builder|fisher|guard|smith|forager|gardener|worker|firefighter|athlete|coach|courier|jailer|vet)$/,blind:/^(woodcutter|builder|fisher|guard|smith|forager|gardener|worker|firefighter|athlete|coach|courier|jailer|vet|doctor|nurse|engineer|cook|baker|photographer|painter|tailor|programmer|projectionist)$/,cane:/^(woodcutter|builder|guard|forager|worker|firefighter|athlete|smith|courier)$/};
const HL_YES={chair:['teacher','author','librarian','shopkeeper','programmer','tailor','merchant'],blind:['musician','author','teacher'],cane:['teacher','librarian','shopkeeper','tailor','merchant']};
function hlFits(o,r){const h=o&&o.__hl;if(r&&o&&o.person&&o.move==='swim')return false;return !h||!r||!(h.chair&&HL_NO.chair.test(r)||h.blind&&HL_NO.blind.test(r)||h.cane&&HL_NO.cane.test(r));}
/* a trade that can no longer be done is given up for one that can; the old mostly give up work */
function hlTrade(o,quiet){const s=o.spec,r=s.role;if(!r||r==='villager'||r==='child'||r==='baby'||s.incarnate||hlFits(o,r)||lwIn(o))return;const h=o.__hl,n=people().length;let to='villager';
 if(ageOf(o)>=62&&hlHash(s,'ret')<.6&&n>=20)s.ret=1;else{const L=(h.blind?HL_YES.blind:h.chair?HL_YES.chair:HL_YES.cane).filter(k=>hlFits(o,k)&&(JB[k]?n>=JB[k][4]:NR[k]));to=L[Math.floor(hlHash(s,'job')*L.length)]||'villager';}
 s.role=to;s.wk=0;if(s.ap)s.ap=null;o.__jb=null;try{const l=o.life;if(l&&(l.act==='work'||l.act==='job')&&!o.held&&!o.air){npcLeave(o);l.stage='idle';l.act=null;l.wait=T+Rn(1,4);}}catch(e){}
 if(!quiet){const w=(ROLE_NAME[r]||['',r])[1].toLowerCase(),q=(ROLE_NAME[to]||['',to])[1].toLowerCase();try{drama(to==='villager'?hlNm(o)+' has given up work as '+aAn(w)+'.':hlNm(o)+', who was '+aAn(w)+', works as '+aAn(q)+' now.',false,(ROLE_NAME[to]||['🧰'])[0]);}catch(e){}}HL.dirty=1;}

/* ---------- something comes, something goes ---------- */
/* what the body can no longer do stops there and then (in the water they first come out by themselves) */
function hlStop(o){try{const l=o.life,h=o.__hl,e=o.__wet;if(e&&h&&e.ph!=='out'&&['chair','blind','cane'].some(q=>h[q]&&HL_CANT[q].test(e.k))){wetLeave(e,WET.B[e.w],1);return;}
 if(l&&l.act&&h&&!o.held&&!o.air&&!o.__ev&&!o.__wet&&!o.__sea&&!o.__pair&&['chair','blind','cane'].some(q=>h[q]&&(HL_CANT[q].test(l.act)||l.act==='bgo'&&HL_CANTB[q].test(l.why||'')))){npcLeave(o);if(o.seated)o.seated=false;o.target=null;l.stage='idle';l.act=null;l.wait=T+Rn(1,3);}}catch(e){}}
function hlTell(o,k,how){return hlNm(o)+' '+HL_K[k][2]+(how&&how!=='age'&&how!=='god'?', '+how:'')+'.';}
function hlGive(o,k,how,t,quiet){const s=o.spec;if(!hlMay(s,k)&&how!=='god')return false;if(how==='god'&&Array.isArray(s.hx))s.hx=s.hx.filter(x=>x!==k);if(!hlPut(s,k,t,how))return false;hlSync(o);hlTrade(o,quiet);hlStop(o);if(o.curA&&(k==='chair'||k==='cane'||k==='blind'))o.curA=null;if(!quiet&&(k!=='lowv'||lvNear(o)))try{drama(hlTell(o,k,how),lvNear(o),HL_K[k][0]);}catch(e){}HL.log.push([Math.round(RT),k,how||'']);if(HL.log.length>60)HL.log.splice(0,20);HL.dirty=1;return true;}
function hlTake(o,k){if(!hlOff(o.spec,k))return false;hlSync(o);HL.dirty=1;return true;}
function hlBug(o,k,now,days,quiet){const s=o.spec;s.bug={k,t:now};s.sickUntil=Math.max(s.sickUntil||0,now+days*HL_D);HL.dirty=1;HL.occ.bug=(HL.occ.bug||0)+1;
 // the ones who live with them may well be next
 if(!quiet&&k!=='tummy'&&s.home)for(const q of people()){const z=q.spec;if(q===o||!z.home||z.visitor||z.ill||isBaby(q)||hlSick(z)||z.due||Math.hypot(z.home.x-s.home.x,z.home.z-s.home.z)>2||Math.random()>.25)continue;hlBug(q,k,now,days*Rn(.7,1.1),true);}}
function hlCond(o,k,st,now,quiet){const s=o.spec;s.cond={k,s:st||1,t:now+Rn(4,9)*HL_D,d:quiet?0:now};hlSync(o);if(!quiet)try{drama(hlNm(o)+' has '+HL_C[k][0]+(hlCare()?', and the doctor is keeping an eye on it.':'.'),lvNear(o),HL_C[k][1]);}catch(e){}HL.log.push([Math.round(RT),'cond:'+k,'']);HL.dirty=1;}
function hlCondPick(){const r=Math.random();return r<.3?'heart':r<.5?'lungs':r<.76?'joints':r<.9?'sugar':'cancer';}
function hlCondGo(o,now){const s=o.spec,c=s.cond;let n=0;while(c.t<=now&&n++<4){const t=c.t;c.t+=Rn(4,9)*HL_D;HL.dirty=1;
  if(hlCare()&&Math.random()<.5){c.care=1;if(c.k==='cancer'&&Math.random()<.22){void(s.cond=undefined);s.hok={t:now,k:'cancer'};hlSync(o);try{drama(hlNm(o)+' is over the cancer. The doctor said it twice, to be sure.',true,'🌤️');}catch(e){}return;}continue;}
  if(c.s>=3)continue;c.s++;c.care=0;hlSync(o);const q=now-t>12*36e5;
  if(c.k==='joints'){if(c.s===2)hlGive(o,'cane','from bad joints',t,q);else if(ageOf(o)>=60||Math.random()<.4)hlGive(o,'chair','from bad joints',t,q);}
  else if(c.k==='sugar'&&c.s===3){const r=Math.random();if(r<.3)hlGive(o,'blind','from the diabetes',t,q);else if(r<.75)hlGive(o,'lowv','from the diabetes',t,q);}}
 if(c.t<now)c.t=now+Rn(1,6)*HL_D;}
/* everything that ails them is gone. Glasses, a stick and the rest are another matter */
function hlWell(o){const s=o.spec,had=!!(s.bug||s.cond||hlSick(s)||(s.woundedUntil||0)>NOW());if(s.ill&&s.ill.k!=='acc')lvPull(o,'god');s.sickUntil=0;s.woundedUntil=0;void(s.bug=undefined);void(s.cond=undefined);hlSync(o);if(had)HL.dirty=1;return had;}
const HL_RX=[['blind',/\bblind\b(?! (?:to|date|faith|love|rage))/i],['deaf',/\bdeaf\b/i],['hoh',/\bhard of hearing\b/i],['chair',/\bwheel-?\s?chair\b|\bparaly[sz]ed\b|\bcan(?:not|'t|’t) walk\b/i],['cane',/\bwalking (?:stick|cane)\b|\bwalks with a (?:stick|cane|limp)\b|\b(?:has|with) a (?:limp|cane|bad leg)\b/i]];
function hlFromText(s){const t=[s.name,s.personality,s.description,s.appearance].filter(Boolean).join(' ');return t?HL_RX.filter(r=>r[1].test(t)).map(r=>r[0]).slice(0,2):[];}
/* the first time somebody is looked at. Those who were here before any of this keep the bodies they had, except the old, who were due for some of it all along */
function hlFirst(o,a,now){const s=o.spec,M=hlMem(),fresh=(s.nw||0)>=(M.t0||now)-36e5||(s.born||0)>=(M.t0||now)-36e5;for(const k of hlFromText(s))if(hlMay(s,k))hlPut(s,k,0,'');
 const near=lvNear(o),young=isBaby(o)||isKid(o);
 if(a>=46&&!(a<62&&near)){if(fresh||hlHash(s,'when')<.6)hlYears(o,a,0,true);else s.hw=now+(.15+hlHash(s,'wait')*3.6)*HL_D;}
 if(!s.cond&&a>=62&&hlHash(s,'cond')<(a>=70?.38:.15)){hlCond(o,hlCondPick(),1+Math.floor(hlHash(s,'st')*(a>=70?2.4:1.5)),now,true);if(s.cond.k==='joints'&&s.cond.s>1&&hlMay(s,'cane'))hlPut(s,'cane',0,'from bad joints');}
 if(fresh&&!s.dis&&a<62){const h=hlHash(s,'born');if(young&&h<.02||!young&&h<.03){const L=['hoh','deaf','chair','cane','blind'],k=L[Math.floor(hlHash(s,'what')*L.length)];hlPut(s,k,0,young?'from birth':'');}else if(h<(young?.07:.14)&&!near)hlPut(s,'lowv',0,'');}
 s.hc=1;hlSync(o);if(s.dis)hlTrade(o,true);HL.dirty=1;}
function hlYears(o,a,t,all){const s=o.spec;let n=0;for(const k in HL_P){if(hlHas(s,k)||Array.isArray(s.hx)&&s.hx.includes(k)||hlHash(s,k)>=hlAt(HL_P[k],a)||!hlMay(s,k))continue;if(all){hlPut(s,k,0,'');n++;}else return hlGive(o,k,'age',t);}if(n)hlSync(o);return n>0;}
const HL_MIS=[['cane','after a bad fall',3],['chair','after a bad fall',1.2],['hoh','after a fever',1.5],['deaf','after a fever',1],['blind','after a fever',.7],['blind','after an accident at work',.6],['cane','after an accident at work',1.6],['hoh','from the noise at work',1]];
/* one person, with dp milliseconds gone by since they were last looked at */
function hlOne(o,dp,now){const s=o.spec;if(!s||!o.alive||!o.person||o.hostile||s.visitor||s.incarnate||s.storyTag||o.dying>0)return;const a=ageOf(o);if(!s.hc){hlFirst(o,a,now);return;}if(isBaby(o))return;
 const d=dp/HL_D,near=lvNear(o),kid=isKid(o),auto=!window.__NOAUTO||HL.test,once=r=>Math.random()<1-Math.exp(-r);
 if(s.bug&&!hlSick(s)&&!s.ill){void(s.bug=undefined);HL.dirty=1;}
 if(!auto)return;
 if(a>=46&&!(a<62&&near)&&!((s.hw||0)>now)&&hlYears(o,a,now)){s.hw=now+Rn(1.2,3.5)*HL_D;}
 if(s.cond&&!s.ill)hlCondGo(o,now);
 if(!s.cond&&!kid&&a>=40&&!s.due&&!(near&&a<55)){if(once((a>=78?.035:a>=70?.02:a>=62?.01:.001)*d))hlCond(o,hlCondPick(),1,now,false);}
 // once in a long while something happens to somebody who is not old
 if(a>=4&&a<62&&!near&&!s.due&&!s.dis&&once(.00062*(kid?.35:1)*d)){let r=Math.random()*HL_MIS.reduce((x,m)=>x+m[2],0);for(const m of HL_MIS){r-=m[2];if(r>0)continue;if(!(kid&&/work/.test(m[1])))hlGive(o,m[0],m[1],now);break;}}
 if(!s.ill&&!hlSick(s)&&!s.bug){const f=Math.min(d,1.6);if(once(f/90*(hlWinter()?1.6:1)*(kid?1.4:a>=62?1.8:1)*(s.cond?1.3:1))){const r=Math.random(),k=r<.55?'cold':r<.83?'flu':'tummy',L=k==='cold'?Rn(1,2):k==='flu'?Rn(1.5,3):Rn(.6,1.2),went=Math.random()*Math.min(f,L*.9);hlBug(o,k,now-went*HL_D,L);}}}
/* everybody is looked at about once a minute, a few at a time; after an absence, with the whole of it at once */
function hlPass(){if(!running||RT<25||!WORLDOK.ready||WORLDOK.loading||S.dead)return;const now=NOW(),M=hlMem();
 if(!HL.L){if(RT<HL.nt)return;HL.L=people().slice();HL.i=0;if(!M.t0)M.t0=now;HL.dp=clamp(now-(M.p||now),0,14*HL_D);M.p=now;HL.now=now;}
 let n=0;while(HL.i<HL.L.length&&n++<10){const o=HL.L[HL.i++];try{hlOne(o,HL.dp,now);}catch(e){if(++HL.bad<4)softErr('health',e);}}
 if(HL.i>=HL.L.length){HL.L=null;HL.nt=RT+55;M.done=1;if(HL.dirty){HL.dirty=0;try{jbKeep();}catch(e){}}}}

/* ================= how it looks ================= */
/* one wheelchair, in the measure of a grown body: it stands where the person's feet would, and faces the way they face */
function hlGeos(){if(HL.geo)return HL.geo;const P=[],V=(x,y,z)=>new THREE.Vector3(x,y,z),add=(L,g,c,x,y,z,rx,ry,rz)=>{if(rx)g.rotateX(rx);if(ry)g.rotateY(ry);if(rz)g.rotateZ(rz);if(x||y||z)g.translate(x||0,y||0,z||0);L.push({g,c:LC(c)});},
  rod=(L,a,b,r,c,n)=>{const d=b.clone().sub(a),g=new THREE.CylinderGeometry(r,r,d.length(),n||6,1);g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize())));const m=a.clone().add(b).multiplyScalar(.5);g.translate(m.x,m.y,m.z);L.push({g,c:LC(c)});};
 const FR='#5c6570',CL='#2f4a6b',DK='#23262b',B=P;
 add(B,new THREE.BoxGeometry(.43,.05,.44),CL,0,.585,-.26);add(B,new THREE.BoxGeometry(.42,.42,.035),CL,0,.87,-.515,-.07);
 for(const s of [-1,1]){const x=.232*s;rod(B,V(x,.13,.03),V(x,.6,.02),.013,FR);rod(B,V(x,.565,-.5),V(x,.565,.03),.013,FR);rod(B,V(x,.31,-.48),V(x,1.1,-.535),.013,FR);rod(B,V(x,1.1,-.535),V(x,1.1,-.65),.016,DK);rod(B,V(x,.31,-.48),V(x,.2,.03),.011,FR);
  rod(B,V(x,.6,-.1),V(x,.79,-.1),.01,FR);add(B,new THREE.BoxGeometry(.05,.03,.32),DK,x*1.04,.805,-.27);rod(B,V(x,.575,.02),V(.2*s,.13,.2),.012,FR);add(B,new THREE.BoxGeometry(.175,.018,.22),DK,.185*s,.103,.235,-.12);
  add(B,new THREE.CylinderGeometry(.075,.075,.032,12),DK,x*1.04,.075,.03,0,0,Math.PI/2);}
 rod(B,V(-.232,.25,-.3),V(.232,.54,-.3),.009,FR);rod(B,V(.232,.25,-.3),V(-.232,.54,-.3),.009,FR);
 const W1=[];add(W1,new THREE.TorusGeometry(.288,.022,5,26),DK,0,0,0,0,Math.PI/2);add(W1,new THREE.TorusGeometry(.245,.009,4,22),'#c3c9cf',.04,0,0,0,Math.PI/2);add(W1,new THREE.CylinderGeometry(.03,.03,.05,8),FR,0,0,0,0,0,Math.PI/2);for(let i=0;i<5;i++)add(W1,new THREE.BoxGeometry(.006,.56,.006),'#aab1b8',0,0,0,i*Math.PI/5);
 // sticks: from the handle (0) down to the tip (-1)
 const ST=[];add(ST,new THREE.CylinderGeometry(.0125,.0095,.98,7),'#7a4f2c',0,-.5,0);add(ST,new THREE.CylinderGeometry(.0135,.0135,.02,7),DK,0,-.99,0);{const g=new THREE.TorusGeometry(.045,.0125,6,10,Math.PI);g.rotateY(Math.PI/2);g.scale(1,1.1,1);g.translate(0,0,-.045);ST.push({g,c:LC('#8a5c36')});}
 const WC=[];add(WC,new THREE.CylinderGeometry(.0085,.0085,.82,6),'#f4f4f1',0,-.45,0);add(WC,new THREE.CylinderGeometry(.0092,.0092,.12,6),'#c8372d',0,-.92,0);add(WC,new THREE.CylinderGeometry(.0125,.0125,.14,6),DK,0,.01,0);
 // glasses, about the middle of the eyes and a little in front of them
 const gl=dark=>{const G=[];for(const s of [-1,1]){add(G,new THREE.TorusGeometry(.0215,.0028,5,14),dark?'#17181b':'#3a2f28',.031*s,0,0);if(dark)add(G,new THREE.CircleGeometry(.021,14),'#101114',.031*s,0,.0005);rod(G,V(.052*s,.004,-.001),V(.068*s,.004,-.085),.0022,dark?'#17181b':'#3a2f28',4);}rod(G,V(-.01,.004,.001),V(.01,.004,.001),.0024,dark?'#17181b':'#3a2f28',4);return mergeGeos(G);};
 return HL.geo={chair:mergeGeos(P),wheel:mergeGeos(W1),cane:mergeGeos(ST),wcane:mergeGeos(WC),gl:gl(false),gd:gl(true)};}
function hlMat(){return HL.mat||(HL.mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:.08,side:THREE.FrontSide}));}
function hlSet(k,cap){const S0=HL.sets[k];if(S0&&S0.im.parent===scene&&S0.cap>=(cap||1))return S0;const n=Math.max(16,(S0?S0.cap:8)*2,cap||0),im=new THREE.InstancedMesh(hlGeos()[k],hlMat(),n);if(S0){scene.remove(S0.im);S0.im.dispose();}
 im.count=0;im.visible=false;im.frustumCulled=false;im.castShadow=k==='chair'||k==='wheel';im.receiveShadow=k==='chair';im.matrixAutoUpdate=false;im.userData.noGrass=1;im.raycast=function(){};im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(im);return HL.sets[k]={im,cap:n,n:0};}
function hlAdd(k,m){let S0=HL.sets[k];if(!S0||S0.im.parent!==scene)S0=hlSet(k);if(S0.n>=S0.cap){const old=S0.im.instanceMatrix.array.slice(0,S0.n*16),n=S0.n;S0=hlSet(k,S0.cap*2);S0.im.instanceMatrix.array.set(old);S0.n=n;}m.toArray(S0.im.instanceMatrix.array,S0.n*16);S0.n++;}

/* ---------- glasses sit on the head itself ---------- */
function hlGlass(o,k){let m=o.__hlG;if(!k){if(m){if(m.parent)m.parent.remove(m);o.__hlG=null;}return;}const h=o.model&&!o._crw&&vBones(o).b.Head;if(!h)return;if(m&&m.parent===h&&m.__k===k)return;if(m&&m.parent)m.parent.remove(m);const at=hlEyes(o.model,h,o.fem);if(!at){o.__hlG=null;return;}
 m=new THREE.Mesh(hlGeos()[k===2?'gd':'gl'],hlMat());m.__k=k;m.castShadow=false;m.userData.nosh=1;m.raycast=function(){};at.decompose(m.position,m.quaternion,m.scale);h.add(m);o.__hlG=m;}
/* where the eyes are, seen from the bone of the head: the face was modelled standing up straight, and the bone remembers how it stood then */
function hlEyes(root,h,fem){let sk=null,eye=null;root.traverse(m=>{if(!m.isSkinnedMesh||!m.skeleton)return;if(!sk&&m.skeleton.bones.includes(h))sk=m.skeleton;if(/^Eyes/i.test(m.name||'')&&m.geometry)eye=m.geometry;});if(!sk)return null;const inv=sk.boneInverses[sk.bones.indexOf(h)],p=new THREE.Vector3(0,fem?1.657:1.699,fem?.075:.081);
 if(eye){if(!eye.boundingBox)eye.computeBoundingBox();const b=eye.boundingBox;p.set((b.min.x+b.max.x)/2,(b.min.y+b.max.y)/2,b.max.z);}p.z+=.02;return new THREE.Matrix4().makeTranslation(p.x,p.y,p.z).premultiply(inv);}

/* ---------- in the chair (0), out of it and it stands beside them (1), in bed at home and it waits by the door (2), or it is not to be seen (3) ---------- */
function hlWhere(o){const l=o.life;if(!o.g.visible||o.__sea||o.__wet||o.carried||KS.riding===o||o.__bb&&o.__bb.st==='rest'||l&&l.act==='birth'&&l.stage!=='go')return 3;if(o.held||o.air)return 0;if(o.downT||o.dying>0||!o.alive)return 1;
 if(o.lifeAnim==='lie'&&!o.moving&&!o.talking)return l&&l.act==='sleep'&&o.spec.home&&Math.hypot(o.spec.home.x-o.g.position.x,o.spec.home.z-o.g.position.z)<2.2?2:1;if((o.seated||(o.__sy||0)>.02)&&!o.moving)return 1;return 0;}
function hlPark(o,w){const p=o.g.position,q=o.__hlP;if(q&&q.w===w&&(q.x0-p.x)**2+(q.z0-p.z)**2<.25)return q;const y=o.g.rotation.y,k=o.model.scale.y||1;const lie=o.lifeAnim==='lie'||o.downT||!o.alive,sx=(lie?1.02:.74)*k,fz=lie?.3:-.06;let x=p.x+Math.cos(y)*sx+Math.sin(y)*fz,z=p.z-Math.sin(y)*sx+Math.cos(y)*fz,yaw=y+.18;
 if(w===2)try{const d=jbDoorOf(o),nx=d.x-d.fx,nz=d.z-d.fz,n=Math.hypot(nx,nz)||1,b=bldAt(d.fx,d.fz,.4),w0=b?.98:1.5,at=(s,r)=>[d.x+nz/n*w0*s+nx/n*.95*(r||0),d.z-nx/n*w0*s+nz/n*.95*(r||0)];let s=!b||hlHash(o.spec,'side')<.5?1:-1;   // (by a tent: beyond the lamp; the fire is on the other side)
  if(solShut(...at(s),.3)&&!solShut(...at(-s),.3))s=-s;[x,z]=at(s);
  {const tk=(ax,az)=>{for(const q of HL.C){const P=q!==o&&q.__hlP;if(P&&P.w===2&&(P.x-ax)**2+(P.z-az)**2<.3)return true;}return false;};     // a door many share (a couple, a tower): the chairs stand in a row on both sides of it, then in a second row
   if(tk(x,z)){let ok=false;for(let r=0;r<3&&!ok;r++)for(let c=0;c<4&&!ok;c++)for(const sd of b?[s,-s]:[s]){const [ax,az]=at(sd*(1+.8*c),r);if(!tk(ax,az)&&!solShut(ax,az,.3)){x=ax;z=az;s=sd;ok=true;break;}}}}
  yaw=Math.atan2(nx,nz)+.35*s;}catch(e){}
 return o.__hlP={w,x0:p.x,z0:p.z,x,z,y:w===2?gY(x,z):p.y+((o.__rise&&o.__rise.w)||0),yaw};}
const hlM=new THREE.Matrix4(),hlM2=new THREE.Matrix4(),hlFlip=new THREE.Matrix4().makeRotationY(Math.PI),hlQ=new THREE.Quaternion(),hlV1=new THREE.Vector3(),hlV2=new THREE.Vector3(),hlV3=new THREE.Vector3(),hlUP=new THREE.Vector3(0,1,0),hlE=new THREE.Euler();
/* how far a body is lifted into its chair, for the stand-ins of the far crowd (33-crowd.js) */
function hlLift(o){const h=o.__hl;return !!(h&&h.chair&&hlWhere(o)===0);}
/* just before the picture is taken: chairs and sticks are put where their people are, and those people up into their chairs. Straight afterwards they are let down again,
   so that nothing else in the game ever sees them anywhere but on the ground */
function hlChair(m,a){hlAdd('chair',m);for(const s of [1,-1]){hlM2.makeRotationX(a);if(s<0)hlM2.multiply(hlFlip);hlM2.setPosition(.292*s,.31,-.34);hlM2.premultiply(m);hlAdd('wheel',hlM2);}}
function hlStick(h,t,yw,k,white){hlV3.copy(h).sub(t);const L=hlV3.length();if(!(L>.1))return;hlQ.setFromUnitVectors(hlUP,hlV3.divideScalar(L));hlM.makeRotationY(yw).premultiply(hlM2.makeRotationFromQuaternion(hlQ));hlM.scale(hlV3.set(k,L,k));hlM.setPosition(h);hlAdd(white?'wcane':'cane',hlM);}
function hlBefore(){const Z=HL.sets;for(const k in Z)Z[k].n=0;const U=HL.up;U.length=0;
 for(let i=0;i<HL.C.length;i++){const o=HL.C[i],h=o.__hl;if(!h||!h.chair||!o.g.parent||!o.model||!o.alive&&!(o.dying>0))continue;const w=hlWhere(o);if(w===3||w!==2&&(o.__bhd?bhdHid(o):!!o.__rise&&hrAbove(o)))continue;const k=o.model.scale.y*(o.g.scale.y||1),p=o.g.position,c=o._crw&&o._c;if(c&&!w&&!c.vis)continue;let x,y,z,q=hlQ;   // (a stand-in that is out of the picture has no place of its own yet, or an old one: no chair without its person)
  if(w){const P=hlPark(o,w);x=P.x;y=P.y;z=P.z;q.setFromAxisAngle(hlUP,P.yaw);}
  else{o.__hlP=null;x=c?c.sx:p.x;y=(c?c.sy:p.y)+((o.__rise&&o.__rise.w)||0);z=c?c.sz:p.z;if(c)q.setFromAxisAngle(hlUP,c.sr);else{hlE.set(o.g.rotation.x,o.g.rotation.y,o.g.rotation.z,o.g.rotation.order);q.setFromEuler(hlE);}hlV1.set(0,0,HL.fwd*k).applyQuaternion(q);x+=hlV1.x;y+=hlV1.y;z+=hlV1.z;
   if(!c){const m=o.model.position,H=o.pp&&o.pp.H;m.y+=HL.lift*k;m.z+=HL.fwd*k;if(H){H.position.y+=HL.lift*k;H.position.z+=HL.fwd*k;}U.push(o,HL.lift*k,HL.fwd*k,H);}}
  const f=Math.sin(o.g.rotation.y)*(x-(o.__hlX==null?x:o.__hlX))+Math.cos(o.g.rotation.y)*(z-(o.__hlZ==null?z:o.__hlZ));if(!w&&Math.abs(f)<1.5)o.__hlA=((o.__hlA||0)+f/(.31*k))%(TAU*60);o.__hlX=x;o.__hlZ=z;
  hlM.compose(hlV1.set(x,y,z),q,hlV2.set(k,k,k));hlChair(hlM,o.__hlA||0);}
 for(let i=0;i<HL.S.length;i++){const o=HL.S[i],s=o.__hlS;if(!s||o._crw||!o.alive||o._vis===false||!o.g.parent||!o.g.visible)continue;const yw=o.g.rotation.y,cs=Math.cos(yw),sn=Math.sin(yw),p=o.g.position,r=(o.__rise&&o.__rise.w)||0,A=(v,h)=>v.set(p.x+cs*h.x+sn*h.z,p.y+r+h.y,p.z-sn*h.x+cs*h.z);
  hlStick(A(hlV1,s.h),A(hlV2,s.t),yw,o.model.scale.y||1,s.w);}
 ojDraw();   // and Job's own
 for(const k in Z){const S0=Z[k],im=S0.im;im.count=S0.n;im.visible=S0.n>0;if(S0.n){const m=im.instanceMatrix;m.updateRange.offset=0;m.updateRange.count=S0.n*16;m.needsUpdate=true;}}}
function hlAfter(){const U=HL.up;for(let i=0;i<U.length;i+=4){const m=U[i].model.position;m.y-=U[i+1];m.z-=U[i+2];if(U[i+3]){U[i+3].position.y-=U[i+1];U[i+3].position.z-=U[i+2];}}U.length=0;ojDown();}
{const f=render;render=function(){const on=HL.bad<20&&!DRM.on&&(HL.C.length||HL.S.length||HL.live||OJ.f&&OJ.f.draw);if(!on)return f.apply(this,arguments);HL.live=HL.C.length+HL.S.length>0||!!(OJ.f&&OJ.f.draw);try{hlBefore();}catch(e){HL.bad++;softErr('health draw',e);}try{return f.apply(this,arguments);}finally{hlAfter();}};}

/* ---------- sitting is what the body does in a chair, whatever else was asked of it ---------- */
const HL_SIT={lie:'lie',death:'death',sit:'sit',sitTalk:'sitTalk',talk:'sitTalk',work:'sitTalk',interact:'sitTalk',nod:'sitTalk',no:'sitTalk',eat:'sitTalk'};
{const f=playObj;playObj=function(o,kind,once){const h=o&&o.__hl;if(h&&h.chair&&o.person&&o.mixer&&!(o.__sea&&o.__sea.sw)&&!o.__wet){kind=HL_SIT[kind]||'sit';if(kind!=='lie'&&kind!=='death')once=false;}else if(h&&(h.cane||h.blind)&&o.person&&(kind==='run'||kind==='dash'||kind==='sprint'))kind='walk';return f.call(this,o,kind,once);};}
/* the arms: on the wheels, on the stick, at the mouth, or talking */
const HL_CL=/^(Idle_Loop|Walk_Loop|Jog_Fwd_Loop|Idle_Talking_Loop|Idle_FoldArms_Loop|Idle_Lantern_Loop|Idle_No_Loop|Yes|Interact)$/;
function hlArms(o){const H=o.__hl||HL_0;if(!o.alive||!o.mixer||!o.model||o._crw||o.lpose||o.vpose||o.__pair||o.held||o.air||o.downT||o.carried||o.seated||(o.__sy||0)>.02||o.dying>0||o.lifeAnim==='lie'&&!o.moving){o.__hlS=null;return;}if(o._pf===0||o._vis===false)return;
 const V=vBones(o),B=V.b,ax=V.ax;if(!B.upperarm_l||!ax.upperarm_l||!B.hand_l){o.__hlS=null;return;}
 const cough=o.__hlC&&T-o.__hlC<1.3,push=H.chair&&o.moving,talk=T<(o.speakUntil||0)||/Talking/.test(o.curA||''),w0=o.life&&o.life.with,sign=!cough&&!push&&talk&&(H.deaf||w0&&w0.__hl&&w0.__hl.deaf),busy=!!(o.__bb||o.__babe||o.moveAnim),stick=(H.cane||H.blind&&!H.chair)&&!busy&&HL_CL.test(o.curA||''),shake=H.tremor&&!push&&(o._cd||0)<90;
 if(!(cough||push||sign||stick||shake)||busy&&!cough){o.__hlS=null;o.__hlW='';return;}const key=(push?'p':'')+(sign?'s':'')+(stick?'k':'')+(cough?'c':'');if(o.__hlW!==key){o.__hlW=key;o.__hlT=T;}const w=Math.min(1,(T-o.__hlT)*5+.15),v=vFrame(o);let hand=null;poseBegin(o);
 try{if(push){const s=Math.sin((o.__hlA||0)*1.5);for(const sd of ['l','r']){const m=sd==='r'?1:-1;lpArm(B,ax,sd,lpV(v,-.12+.42*s,-.95,.3*m),lpV(v,.12+.42*s,-.95,.16*m),w);}if(B.spine_02)rotWorld(B.spine_02,v.right,(.1+.07*s)*w);}
  if(sign){const t=T*1.15+o.id;lpArm(B,ax,'r',lpV(v,.4+.12*Math.sin(t*3.1),-.8,.28),lpV(v,.8,.42+.42*Math.sin(t*5.3),-.28+.34*Math.sin(t*4.1)),w);if(!stick)lpArm(B,ax,'l',lpV(v,.4+.12*Math.sin(t*2.7+1),-.8,-.28),lpV(v,.8,.38+.42*Math.sin(t*4.7+2),.28+.34*Math.sin(t*3.7+1)),w);}
  if(stick){const mv=o.moving,cy=mv&&o.act?o.act.time/(o.act.getClip().duration||1.33)*TAU+HL.ph:0,s=mv?Math.sin(cy):0;
   if(H.blind)lpArm(B,ax,'l',lpV(v,.42,-.85,-.1),lpV(v,.95,-.18,.18),w);else lpArm(B,ax,'l',lpV(v,.1+.15*s,-.97,-.22),lpV(v,.52+.2*s,-.82,-.06),w);hand=[mv,cy,s];}
  if(cough){const e=(T-o.__hlC)/1.3,a=Math.min(1,e*7)*Math.min(1,(1-e)*5),sd=stick||o.prop?(stick?'r':'l'):'r',m=sd==='r'?1:-1,j=Math.max(0,Math.sin(e*TAU*2.5))*(1-e);lpArm(B,ax,sd,lpV(v,.62,-.62,.12*m),lpV(v,.35,.86,-.42*m),a);if(B.spine_02)rotWorld(B.spine_02,v.right,(.1+.16*j)*a);if(B.Head)rotWorld(B.Head,v.right,.14*a);}
  if(shake&&B.lowerarm_r&&!sign){const a=Math.sin(T*27+o.id*3)*.035+Math.sin(T*19+o.id)*.02;rotWorld(B.lowerarm_r,v.fwd,a);if(B.lowerarm_l&&!stick)rotWorld(B.lowerarm_l,v.fwd,-a*.8);}
 }finally{poseEnd(o);}
 if(!hand){o.__hlS=null;return;}
 B.hand_l.getWorldPosition(hlV1);const g=o.g.position,yw=o.g.rotation.y,cs=Math.cos(yw),sn=Math.sin(yw),dx=hlV1.x-g.x,dz=hlV1.z-g.z,k=o.model.scale.y||1,r=(o.__rise&&o.__rise.w)||0,S0=o.__hlS||(o.__hlS={h:new THREE.Vector3(),t:new THREE.Vector3(),w:0});
 S0.w=H.blind?1:0;S0.h.set(cs*dx-sn*dz,hlV1.y-g.y-r-.03*k,sn*dx+cs*dz+.05*k);const [mv,cy,s]=hand;
 if(H.blind){if(mv)S0.t.set(Math.sin(cy*.5)*.42*k,.02,S0.h.z+.86*k);else S0.t.set(S0.h.x-.05*k,.012,S0.h.z+.2*k);}
 else S0.t.set(S0.h.x+.03*k,mv?Math.max(0,Math.cos(cy))*.055*k+.008:.008,S0.h.z+(mv?.05+.24*s:.06)*k);}
{const f=updObjects;updObjects=function(dt){for(let i=0;i<HL.N.length;i++)HL.N[i].run=false;   // nobody runs with a stick
 const r=f.apply(this,arguments);if(HL.P.length&&HL.bad<20)try{for(let i=0;i<HL.P.length;i++)hlArms(HL.P[i]);}catch(e){HL.bad++;softErr('health pose',e);}return r;};}
/* twice a second: who is near enough for any of it to be seen, and who is about to cough */
function hlSee(){if(RT<HL.t&&RT>HL.t-2)return;HL.t=RT+.5;const C=HL.C,S0=HL.S,P=HL.P,F=HL.far,c=camera.position;C.length=S0.length=P.length=HL.N.length=0;const now=NOW();let cg=null,cd=1e9;const L=people();
 for(let i=0;i<L.length;i++){const o=L[i],s=o.spec;if(s.dis){if(!o.__hl||o.__hlN!==Object.keys(s.dis).length)hlSync(o);}else if(!o.__hl!==!(s.cond&&s.cond.s>1&&!isBaby(o)))hlSync(o);const h=o.__hl,sick=(s.sickUntil||0)>now;if(!h&&!sick)continue;const p=o.g.position,dx=p.x-c.x,dz=p.z-c.z,dy=p.y-c.y,d=dx*dx+dy*dy+dz*dz;
  if(h){if(h.chair||h.cane||h.blind)HL.N.push(o);if(h.chair&&d<F[0]*F[0]){C.push(o);if(s.acc==='pack')hlPack(o,false);}if(o.mixer&&!o._crw){if((h.cane||h.blind&&!h.chair)&&d<F[1]*F[1]){S0.push(o);P.push(o);}else{o.__hlS=null;if((h.chair||h.tremor||h.deaf)&&d<F[2]*F[2])P.push(o);}if(h.lowv||h.blind&&hlHash(s,'dg')<.6){if(d<F[3]*F[3])hlGlass(o,h.blind?2:1);else if(o.__hlG&&d>F[3]*F[3]*1.6)hlGlass(o,0);}}}
  if(sick&&o.mixer&&!o._crw&&d<196){if(!P.includes(o))P.push(o);if(s.bug&&s.bug.k==='tummy'||o.talking||o.held||o.air||o.moving&&o.moveAnim||T<(o.speakUntil||0)||o.lifeAnim==='lie')continue;if(d<cd){cd=d;cg=o;}}}
 if(cg&&T>HL.ct&&!isBaby(cg)&&!S.dead&&running&&!startOpen){HL.ct=T+Rn(9,24);cg.__hlC=T;try{sfPlay(cg.spec.gender==='female'||isKid(cg)?'coughf':'cough',cg.g.position.x,cg.g.position.z,1);}catch(e){}}}
{const f=updWorld;updWorld=function(dt){const r=f.apply(this,arguments);try{hlSee();hlPass();}catch(e){if(++HL.bad<4)softErr('health',e);}return r;};}

/* ================= how they spend their days ================= */
const HL_ORD=/^(work|errand|chores|gossip|social|wander|explore|visit|dance|play|woodchop|firedance|fishing|storytime|argue|steal|bully|help|alone|beach|sail|dip|skate|worship|bgo|seat|build|job)$/;
const HL_CANT={chair:/^(dip|skate|sail|woodchop|firedance|build|dance|fishing|explore)$/,blind:/^(dip|skate|sail|woodchop|build|fishing|explore|steal)$/,cane:/^(skate|woodchop|firedance|build|sail)$/},HL_CANTB={chair:/^(train|dance|play|clubdance|swing|lift)$/,blind:/^(train|film|read|books|play|lift)$/,cane:/^(train|dance|play|clubdance|lift)$/};
function hlHeal(o){const H=bldOne('hosp');if(!H||!H.K.spots.bed||Math.hypot(H.x-o.g.position.x,H.z-o.g.position.z)>120||!H.K.spots.bed.some((q,i)=>bldSpotFree(H,'bed'+i,o)))return false;o._why=null;o.__bp={a:'bgo',b:H.id,why:'heal'};return true;}
{const f=npcPlan;npcPlan=function(o){const forced=!!(o&&o.forcePlan),a=f.apply(this,arguments);if(forced||!o||!o.person||!a)return a;try{const s=o.spec,h=o.__hl,why=a==='bgo'&&o.__bp&&o.__bp.why||'';if(!HL_ORD.test(a)||s.visitor||isBaby(o)||/^(heal|birth|checkup)$/.test(why))return a;
  if(s.bug&&hlSick(s)&&!s.ill){const r=Math.random();if(r<.22&&hlHeal(o))return 'bgo';o.__bp=null;o._why=null;return s.home?(r<.88?'home':'rest'):'rest';}
  if(s.cond&&s.cond.s>1&&!isKid(o)&&NOW()-(s.cond.v||0)>1.4*HL_D&&Math.random()<.12&&routine().ph!=='night'&&hlHeal(o)){s.cond.v=NOW();s.cond.t+=.8*HL_D;return 'bgo';}
  if(h)for(const k of ['chair','blind','cane'])if(h[k]&&(HL_CANT[k].test(a)||why&&HL_CANTB[k].test(why))){o.__bp=null;o._why=null;const r=Math.random();return r<.4?'gossip':r<.7?'errand':r<.85&&s.home?'home':'alone';}
 }catch(e){softErr('health plan',e);}return a;};}
{const f=spCanPlay;spCanPlay=function(o){const h=o&&o.__hl;if(h&&(h.chair||h.blind||h.cane))return false;return f.apply(this,arguments);};}
/* the village's calls ask the body too: to the pond and the ice, into the boats, to a building site, to the old games */
{const f=wetLoose;wetLoose=function(q,k){const h=q&&q.__hl;if(h&&(h.chair&&HL_CANT.chair.test(k)||h.blind&&HL_CANT.blind.test(k)||h.cane&&HL_CANT.cane.test(k)))return false;return f.apply(this,arguments);};}
{const f=bchFit;bchFit=function(q,asked){const h=q&&q.__hl;if(!asked&&h&&(h.chair||h.blind||h.cane))return false;return f.apply(this,arguments);};}
{const f=bldHand;bldHand=function(o){const h=o&&o.__hl;if(h&&(h.chair||h.blind||h.cane))return false;return f.apply(this,arguments);};}
for(const k of ['race','tag','spar','match','bout']){const K=EVK[k],w=K&&K.who;if(K)K.who=o=>!(o.__hl&&(o.__hl.chair||o.__hl.blind||o.__hl.cane))&&(!w||w(o));}
{const f=lpApply;lpApply=function(o){if(o.lpose==='kick'&&o.__hl&&o.__hl.chair)o.lpose=null;return f.apply(this,arguments);};}

/* ================= what is known, said and shown ================= */
function hlWords(o){const s=o.spec,L=[];if(s.dis)for(const k in s.dis)if(HL_K[k]&&HL_K[k][3])L.push(HL_K[k][3]);if(s.cond)L.push(HL_C[s.cond.k][0]);if(s.bug&&hlSick(s)&&!s.ill)L.push(HL_B[s.bug.k][2]);return L;}
{const f=vWord;vWord=function(o){const r=f.apply(this,arguments);try{if(Array.isArray(r)&&o&&o.spec&&(o.spec.dis||o.spec.cond||o.spec.bug)){const L=hlWords(o),at=isElder(o)||isKid(o)?1:0;r.splice(at,0,...L);}}catch(e){}return r;};}
function hlLines(s){const L=[];if(s.dis)for(const k in s.dis){const q=HL_K[k];if(q)L.push(q[0]+' '+q[1]+(s.dis[k].how&&s.dis[k].how!=='god'?', '+s.dis[k].how:''));}const c=s.cond;if(c&&HL_C[c.k])L.push(HL_C[c.k][1]+' '+HL_C[c.k][0].replace(/^a /,'A ').replace(/^./,x=>x.toUpperCase())+' · '+HL_ST[clamp(c.s,1,3)-1]+(c.care?', and the doctor is on it':''));if(s.bug&&hlSick(s)&&!s.ill)L.push(HL_B[s.bug.k][0]+' '+HL_B[s.bug.k][1].replace(/^./,x=>x.toUpperCase()));if(s.ret)L.push('🪑 Retired');return L;}
{const f=tiesOf;tiesOf=function(o){const out=f.apply(this,arguments);try{const L=hlLines(o.spec);if(L.length){const i=out.findIndex(t=>/^🧭/.test(t));if(i>=0){const W2=hlWords(o);if(W2.length){let t=out[i];for(const w of W2)t=t.replace(', '+esc(w),'').replace(esc(w)+', ','').replace(esc(w),'');if(/^🧭\s*$/.test(t))out.splice(i,1);else out[i]=t;}}out.unshift(...L.map(esc));}}catch(e){}return out;};}
{const f=inspectInfo;inspectInfo=function(x,y){const r=f.apply(this,arguments);try{const o=hitObj(x,y);if(r&&r.l&&o&&o.person&&o.alive&&!o.spec.incarnate){const L=hlLines(o.spec);if(L.length){if(o.spec.bug){const i=r.l.findIndex(t=>/Sick with a fever/.test(t));if(i>=0)r.l.splice(i,1);}r.l.splice(Math.min(1,r.l.length),0,L.slice(0,3).join(' · ')+'.');}}}catch(e){}return r;};}
{const f=cvWho;cvWho=function(o){let r=f.apply(this,arguments);try{if(!cvJ(o)&&o.spec.bug)r=r.replace(/; sick\b/,'');}catch(e){}return r;};}
/* what somebody knows of their own body, and talks out of */
const HL_ME={hoh:'You are hard of hearing: now and then you answer the question you thought you heard.',deaf:'You are deaf. You read lips, and you talk with your hands as well as your voice.',lowv:'You wear glasses.',blind:'You are blind. You know people by their voice and their step, and never say you saw something.',cane:'You walk with a stick.',chair:'You use a wheelchair and get about well enough.',tremor:'Your hands shake.',memory:'You forget things: a name, what was said a moment ago. Sometimes it frightens you.'};
function hlSelf(s){const L=[];if(s.dis)for(const k in s.dis)if(HL_ME[k])L.push(HL_ME[k]+(s.dis[k].how&&!/^(god|from birth)$/.test(s.dis[k].how)?' It came '+s.dis[k].how+'.':s.dis[k].how==='from birth'?' It was so from birth.':''));if(s.cond)L.push('You have '+HL_C[s.cond.k][0]+(s.cond.s>2?', and it is serious.':s.cond.s>1?', and it has been getting worse.':', and you do not make much of it.'));if(s.bug&&hlSick(s))L.push('Today you have '+HL_B[s.bug.k][2]+'.');return L.join(' ');}
{const f=villageKnow;villageKnow=function(o){let r=f.apply(this,arguments);try{const t=hlSelf(o.spec);if(t)r='- Your body: '+t+'\n'+r;}catch(e){}return r;};}
Object.assign(CV_TXT,{
 hl_chair:[['Have you seen {x} in the wheelchair?','Going downhill, yes. I had to jump.','Then all is well with {x}.'],['How is {x} getting on, with the wheelchair?','Better than I would. The step at the tavern is the worst of it.','I\'ll bring a plank.','Bring two.']],
 hl_blind:[['{x} knew me by my boots today.','From across the path?','Before I\'d opened my mouth.','I\'d better walk more kindly.'],['Does {x} see anything at all?','Light and dark, on a good day.','And on a bad one?','On a bad one you take an arm and don\'t make a fuss about it.']],
 hl_deaf:[['I\'m learning to talk with my hands, for {x}.','Show me something.','That one is \'bread\'. I think.','You just called me a goat.'],['Stand where {x} can see your face when you talk.','I was shouting.','Shouting does nothing. Your face does everything.']],
 hl_hoh:[['I told {x} it was raining, and I got a chair.','A chair?','I think I mumble.','We all mumble now, apparently.']],
 hl_cane:[['{x} has a stick now.','To walk with, or to point with?','Both. Mostly to point.'],['I offered {x} my arm on the hill.','And?','And I was told to mind my own knees.']],
 hl_lowv:[['{x} got glasses.','How does it suit?','The first thing I heard was that I look tired.','That is what glasses are for, I suppose.']],
 hl_tremor:[['I poured the tea for {x} today. The hands, you know.','Did it bother {x}?','Only when I noticed.','Then pour it, and look at the window.']],
 hl_memory:[['{x} asked me my name again.','What did you say?','I said it. As if it was the first time.','That\'s the way to do it.'],['{x} told me about the old days. Every bit of it, right down to the buttons.','And this morning?','This morning is gone.']],
 hl_cond:[['They say {x} has {w}.','Is it bad?','The doctor said \'we will see\'.','I never liked those three words.'],['Did {x} tell you? It\'s {w}.','I wondered. {x} stops to look at the view a lot lately.','There is no view there.','No.']],
 hl_ok:[['{x} is over the cancer!','All of it?','All of it. I cried on the doctor.','Good. Somebody had to.']],
 hl_gift:[['{x} woke up well again. Just like that.','Like what?','Like somebody up there had put it right in the night.','…I\'ll look up more often.']],
 hl_bug:[['Half the house is coughing at {x}\'s.','Then I\'ll wave from here.','They\'ll want soup.','I\'ll wave, and leave soup.'],['Don\'t come too close. I\'ve just been at {x}\'s, and it\'s the flu.','You could have shouted that from further away.']]});
function hlFacts(){const L=[],now=NOW(),add=(k,n,t,w,x,w1)=>L.push({k,key:k+'|'+n+Math.round(t/6e4),w:w*Math.pow(.5,(now-t)/(20*36e5)),t,x,names:[n],x1:murFirst(n),fw:n,w1,fq:[]});let bug=null,nb=0;
 for(const o of people()){const s=o.spec,n=s.name;if(!n)continue;if(s.dis)for(const k in s.dis){const t=s.dis[k].t;if(t&&now-t<3*HL_D&&HL_K[k])add('hl_'+k,n,t,46,hlTell(o,k,s.dis[k].how));}if(s.cond&&s.cond.d&&now-s.cond.d<3*HL_D)add('hl_cond',n,s.cond.d,44,n+' has '+HL_C[s.cond.k][0]+'.',HL_C[s.cond.k][0]);if(s.hok&&now-s.hok.t<2*HL_D)add(s.hok.k==='cancer'?'hl_ok':'hl_gift',n,s.hok.t,52,s.hok.k==='cancer'?n+' is over the cancer.':n+' is well again, overnight, and nobody can say how.');
  if(s.bug&&s.bug.k==='flu'&&hlSick(s)){nb++;if(!bug||lvNear(o))bug=o;}}
 if(bug&&nb>1)add('hl_bug',bug.spec.name,Math.min(now,bug.spec.bug.t),26,'There is flu about: '+bug.spec.name+' has it, and '+(nb-1)+' more.');return L.sort((a,b)=>b.w-a.w).slice(0,8);}
{const f=cvFacts;cvFacts=function(){const L=f.apply(this,arguments);try{return L.concat(hlFacts());}catch(e){return L;}};}
{const f=buildPrompt;buildPrompt=function(kind,p){let s=f.apply(this,arguments);try{if(kind==='chat'||kind==='greet'||kind==='muse'||kind==='event'||kind==='thought'){const N=[],now=NOW();for(const o of people()){const q=o.spec,nr=lvNear(o),L=[];if(q.dis)for(const k in q.dis)if(HL_K[k]&&HL_K[k][3]&&(nr||q.dis[k].t&&now-q.dis[k].t<3*HL_D))L.push(HL_K[k][3]);if(q.cond&&(nr||q.cond.d&&now-q.cond.d<3*HL_D))L.push('has '+HL_C[q.cond.k][0]);if(nr&&q.bug&&hlSick(q))L.push('has '+HL_B[q.bug.k][2]);if(L.length)N.push([nr?1:0,q.name+(nr?' (his '+q.relationship+')':'')+': '+L.join(', ')]);}
   if(N.length)s+=' Health in the village: '+N.sort((a,b)=>b[0]-a[0]).slice(0,5).map(x=>x[1]).join('; ')+'.';}}catch(e){}return s;};}
/* the search box in the village list also finds people by this */
const HL_FIND=[[/^(blind|cannot see|sight)/,s=>hlHas(s,'blind')],[/^(deaf|hearing|hard of h)/,s=>hlHas(s,'deaf')||hlHas(s,'hoh')],[/^(wheel ?-?ch|chair)/,s=>hlHas(s,'chair')],[/^(stick|cane|walking st)/,s=>hlHas(s,'cane')],[/^(glasses|spectacles)/,s=>hlHas(s,'lowv')],[/^(disab|handicap)/,s=>['blind','deaf','hoh','chair','cane','tremor','memory'].some(k=>hlHas(s,k))],
 [/^(sick|ill$|illness|cold$|flu$)/,(s,q)=>/^(cold|flu)$/.test(q)?!!(s.bug&&s.bug.k===q):hlSick(s)||!!s.ill||!!s.cond],[/^(heart|weak heart)/,s=>!!s.cond&&s.cond.k==='heart'],[/^lungs?$/,s=>!!s.cond&&s.cond.k==='lungs'],[/^(diabet)/,s=>!!s.cond&&s.cond.k==='sugar'],[/^cancer/,s=>!!s.cond&&s.cond.k==='cancer'],[/^(retired)/,s=>!!s.ret]];
function hlIs(o,q){if(!o||!o.spec||!q||q.length<3)return false;for(const [r,t] of HL_FIND)if(r.test(q))return !!t(o.spec,q);return false;}
function hlCard(c,q){if(!q||q.length<3||!HL_FIND.some(x=>x[0].test(q)))return false;const b=c.querySelector('[data-id]');if(!b)return false;const o=people().find(x=>String(x.id)===b.dataset.id);return hlIs(o,q);}

/* ================= in your hands ================= */
function hlSheet(o){const s=o.spec,nm=hlNm(o),L=hlLines(s).filter(t=>!/Retired/.test(t)),ill=!!(s.bug||s.cond||s.ill||hlSick(s)||(s.woundedUntil||0)>NOW()),on=k=>hlHas(s,k),opt=(k,i,t,d)=>[k,on(k)?'✅':i,t,on(k)?'Tap to take it away.':d],Q=[];
 if(ill)Q.push(['well','💚','Make '+(s.gender==='female'?'her':'him')+' well','Every illness gone, by the morning.']);
 Q.push([null,'','An illness']);if(!hlSick(s)&&!s.ill)Q.push(['flu','🤒','The flu','A few days in bed. It may go round the house.']);if(!s.cond&&!isKid(o))Q.push(['cond','💔','One that stays','A weak heart, bad lungs, diabetes… It gets worse with time.']);if(Q[Q.length-1][0]==null)Q.pop();
 Q.push([null,'','Hearing, sight and walking']);Q.push(opt('deaf','🧏','Deaf','Talks with '+hlHis(s)+' hands.'),opt('hoh','👂','Hard of hearing',''),opt('blind','🕶️','Blind','A white cane, and people by their voices.'),opt('lowv','👓','Glasses',''),opt('cane','🦯','A walking stick',''),opt('chair','🦽','A wheelchair',''));
 choiceSheet('🩺 '+esc(nm),L.length?esc(L.join(' · ')):'In good health.',Q,k=>hlDo(o,k));}
function hlDo(o,k){const s=o.spec,nm=hlNm(o),now=NOW();if(!o.alive)return;let t='';
 if(k==='well'){hlWell(o);s.hok={t:now,k:'gift'};t=nm+' is well again.';try{hearts(5,tHeadPos(o));}catch(e){}s.faith=clamp((s.faith||0)+12,-100,100);}
 else if(k==='flu'){hlBug(o,'flu',now,Rn(1.5,3));t=nm+' has the flu.';}
 else if(k==='cond'){hlCond(o,hlCondPick(),1,now,true);s.cond.d=now;t=nm+' has '+HL_C[s.cond.k][0]+'.';}
 else if(HL_K[k]){if(hlHas(s,k)){hlTake(o,k);t=k==='blind'?nm+' can see again.':k==='deaf'||k==='hoh'?nm+' can hear again.':k==='lowv'?nm+' sees well without glasses again.':nm+' walks without help again.';if(k!=='lowv'){s.hok={t:now,k:'gift'};s.faith=clamp((s.faith||0)+15,-100,100);try{hearts(5,tHeadPos(o));}catch(e){}}}
  else{hlGive(o,k,'god',now,true);t=hlTell(o,k,'god');}if(o.curA&&k==='chair')o.curA=null;}
 if(!t)return;try{addEvent(t);note((HL_K[k]?HL_K[k][0]:k==='well'?'💚':'🩺')+' '+t);}catch(e){}HL.dirty=0;HL.t=0;try{jbKeep();}catch(e){}}
/* whoever hires (the bar, the capitol, the ground, any building) asks nobody for work their body can't do, and leaves the retired in peace */
{const f=jbFit;jbFit=function(r,o){return hlFits(o,r)?f.apply(this,arguments):-99;};}
{const f=psFit;psFit=function(r,o){return hlFits(o,r)?f.apply(this,arguments):-99;};}
{const f=nlSpare;nlSpare=function(o){return o.spec.ret||o.move==='swim'?false:f.apply(this,arguments);};}
{const f=psCan;psCan=function(o){return o.spec.ret||o.move==='swim'?0:f.apply(this,arguments);};}
{const f=jbCanGive;jbCanGive=function(o){return o&&o.move==='swim'?false:f.apply(this,arguments);};}
{const f=openObjMenu;openObjMenu=function(o){const r=f.apply(this,arguments);try{if(o&&o.person&&o.alive&&menuEl&&!isBaby(o)&&!o.spec.visitor&&!o.spec.incarnate){const b=document.createElement('button');b.className='mi glass hlMenu';b.innerHTML='🩺<small>Health</small>';b.addEventListener('click',ev=>{ev.stopPropagation();try{sfx('ui');}catch(e){}try{closeMenu();}catch(e){}hlSheet(o);});menuEl.insertBefore(b,menuEl.lastChild);try{positionMenu();}catch(e){}}}catch(e){}return r;};}
{const f=miracle;miracle=function(k){if(k==='heal')try{for(const o of people())if(o.spec.bug||o.spec.cond||hlSick(o.spec))hlWell(o);}catch(e){softErr('health miracle',e);}return f.apply(this,arguments);};}
setTimeout(()=>{try{Object.assign(window.__JOB,{HL,HL_K,HL_C,HL_P,hlMem,hlGive,hlTake,hlCond,hlCondGo,hlBug,hlOne,hlFirst,hlYears,hlPass,hlSync,hlSee,hlWhere,hlPark,hlArms,hlFits,hlTrade,hlFacts,hlSelf,hlLines,hlIs,hlSheet,hlDo,hlWell,hlHas,hlFromText,hlGlass});}catch(e){}},0);
