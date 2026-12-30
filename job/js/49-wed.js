/* ================= 49: getting married =================
   Until now "married" was only a word: two strangers were wed by a line of news, and nothing was different afterwards. Now a couple that has been together a
   while gets engaged (one of them asks, where you can see it), a day is set, and on that day the bell rings and it is held in the church: the guests in the
   pews, the one who marries them at the altar, the bride up the aisle, and now and then somebody who has a reason. From then on they are married: it says so
   on their pages, they do not split up over a bad week, and it takes a real falling-out to end it. With no church it is held under a flower arch in the open.
   A wedding waits for you: it is held when you are there to see it, by day or by candle-light, and only goes ahead without you after a week. */
const WD={t:0,try:0,court:3,gap:20,max:3,late:7,rest:2,E:null,keep:null,mute:0,cr:null,test:0,log:[]};
function wdMem(){return mem.wd=mem.wd&&typeof mem.wd==='object'?mem.wd:{};}

/* ---------- two people ---------- */
function wdMap(){const M=new Map();for(const o of people()){const n=o.spec.name;if(!n)continue;const L=M.get(n);if(L)L.push(o);else M.set(n,[o]);}return M;}
function wdOf(M,o){const s=o.spec,L=s.partner&&M.get(s.partner);if(L)for(const q of L)if(q!==o&&q.spec.partner===s.name)return q;return null;}
function wdMate(o){try{const s=o.spec,n=s.partner;if(!n)return null;for(const q of people())if(q!==o&&q.spec.name===n&&q.spec.partner===s.name)return q;}catch(e){}return null;}
function wdById(id){if(id==null)return null;for(const o of OBJ.list)if(o.id===id)return o.alive&&o.person?o:null;return null;}
function wdPairOf(A,B){if(!A||!B)return null;for(const o of people())if(o.spec.name===A&&o.spec.partner===B){const q=wdMate(o);if(q)return [o,q];}return null;}
function wdB(x,y){const b=x.spec.bonds;return (b&&b[y.spec.name])||0;}                       // what x feels for y, without writing anything down
/* family: parent and child, brothers and sisters, one family name, or both of Job's blood */
function wdKin(a,b){try{const s=a.spec,t=b.spec,pa=famParents(a),pb=famParents(b);if(pa.includes(t.name)||pb.includes(s.name))return true;for(const n of pa)if(pb.includes(n))return true;if(s.fam&&t.fam&&s.fam===t.fam)return true;
  const rx=/^\s*(mother|father|son|daughter|sister|brother)\b/i,old=/^(mother|father)$/i,ja=rx.exec(s.relationship||''),jb=rx.exec(t.relationship||'');if(ja&&jb&&!(old.test(ja[1])&&old.test(jb[1])))return true;}catch(e){}return false;}
/* free to find somebody among the villagers: grown, and not Job's own love */
function wdGrown(o){const s=o&&o.spec;return !!(o&&o.alive&&o.person&&s&&s.name&&(s.age_stage==='adult'||s.age_stage==='elder')&&!s.visitor&&!s.incarnate&&!s.storyTag&&!o.hostile&&o.move!=='swim'&&!(o.dying>0));}
function wdJobs(o){const s=o&&o.spec;if(!s)return false;if(/^\s*(wife|husband|partner|lover|fianc|girlfriend|boyfriend|mistress|sweetheart)/i.test(s.relationship||''))return true;const L=s.love;return !!(L&&/^(courting|together|lovers|engaged|married)$/.test(L.stage||''));}        // Job's own: his wife, his lover, the one he is courting
function wdCan(o){try{const s=o&&o.spec;return !!(s&&wdGrown(o)&&!lwIn(o)&&!wdJobs(o));}catch(e){return false;}}
function wdPart(a,b){const A=a&&a.spec.name,B=b&&b.spec.name;for(const [x,n] of [[a,B],[b,A]]){const s=x&&x.spec;if(!s||(n&&s.partner!==n))continue;s.partner=null;s.together=null;void(s.wed=undefined);void(s.eng=undefined);}}
function wdMarry(a,b){if(!a||!b||wdMate(a)!==b)return false;const s=a.spec,t=b.spec,now=NOW();if(!s.together)s.together=now;if(!t.together)t.together=now;void(s.eng=undefined);delete t.eng;s.wed=t.wed=now;const m=wdMem();m.lw=now;m.n=(m.n||0)+1;WD.log.push(['wed']);try{saveSoon();}catch(e){}return true;}
function wdWhen(at){const d=new Date(at),n=new Date(NOW()),k=Math.round((new Date(d.getFullYear(),d.getMonth(),d.getDate())-new Date(n.getFullYear(),n.getMonth(),n.getDate()))/864e5);return k<=0?'today':k===1?'tomorrow':'on '+['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][d.getDay()];}
function wdEngage(a,b,live,at,quiet){const now=NOW(),m=wdMem(),e={t:now,at:at||now+Rn(1.3,2.8)*864e5};a.spec.eng=e;b.spec.eng={t:e.t,at:e.at};m.ne=now+WD.gap*36e5;wldAdd(a,b,8);WD.log.push(['eng',live?1:0]);
 if(!quiet)try{const A=lwNm(a),B=lwNm(b),x=A+' asked '+B+' to marry '+gpHim(a)+', and '+B+' said yes. The wedding is '+wdWhen(e.at)+'.';drama(x,true,'💍');wldTell('propose',['💍',x,[A,B],{k:'engaged',hush:1}],null);}catch(e){}try{saveSoon();}catch(e){}}
/* the two in a story who announce it at the end are the two who are then engaged */
function wdAnnounce(A,B){try{const a=lwWho(A),b=lwWho(B);if(!a||!b||a===b||a.spec.partner||b.spec.partner||!wdCan(a)||!wdCan(b)||wdKin(a,b))return false;a.spec.partner=B;b.spec.partner=A;a.spec.together=b.spec.together=NOW();wdEngage(a,b,0,NOW()+Rn(3,8)*36e5,1);return true;}catch(e){return false;}}

/* ---------- what is true of everybody, looked over every few seconds ---------- */
function wdSane(M){const m=wdMem(),now=NOW(),first=!m.v;let K=null,ch=0,seed=null,ss=0;try{if(WORLDOK.pending&&WORLDOK.pending.length)return;}catch(e){}        // not while somebody is still on the way in
 if(first){K=new Set();for(const o of people()){const p=famParents(o);if(p.length===2){K.add(p[0]+'|'+p[1]);K.add(p[1]+'|'+p[0]);}}}
 for(const o of people()){const s=o.spec;if(!s.partner&&!s.wed&&!s.eng)continue;const q=wdOf(M,o),t=q&&q.spec;if(!q&&s.partner&&!M.has(s.partner))continue;       // the other one has died: that is seen to elsewhere, in its own time
  // a village that is older than this: the couples with a child, the old ones and those who have been together a good while are married already
  if(first&&q&&o.id<q.id&&!s.wed&&!t.wed&&!wdJobs(o)&&!wdJobs(q)){const tg=Math.max(s.together||0,t.together||0)||now-864e5;if(K.has(s.name+'|'+t.name)||now-tg>=10*864e5||isElder(o)||isElder(q)){s.wed=t.wed=tg;ch++;}
   else if(now-tg>=WD.court*864e5&&wdCan(o)&&wdCan(q)&&!wdKin(o,q)){const v=wdB(o,q)+wdB(q,o);if(v>ss){ss=v;seed=[o,q];}}}
  if(s.wed&&!(t&&t.wed&&s.wed>=(s.together||0)-6e4)){void(s.wed=undefined);ch++;}
  if(s.eng&&!(t&&t.eng&&!s.wed&&!t.wed)){void(s.eng=undefined);ch++;}
  // married people do not part over a bad week, but they can come to hate each other
  if(!first&&q&&o.id<q.id&&s.wed&&t.wed&&!o.__ev&&!q.__ev&&wdB(o,q)+wdB(q,o)<-24){const A=s.name,B=t.name;wdPart(o,q);ch++;try{drama(A+' and '+B+' have divorced.',true,'💔');}catch(e){}}}
 if(first){m.v=1;ch++;if(seed&&!(window.__NOAUTO&&!WD.test)){let [a,b]=seed;if(a.spec.gender==='female'&&b.spec.gender!=='female'){const x=a;a=b;b=x;}wdEngage(a,b,0,now+Rn(16,24)*6e4);}}   // and one couple has just become engaged, so that there is a wedding to go to
 if(ch)try{saveSoon();}catch(e){}}

/* ---------- who asks whom, and when ---------- */
function wdEngTick(M){const m=wdMem(),now=NOW();if(now<(m.ne||0))return;let n=0;const C=[];
 for(const o of people()){const s=o.spec;if(s.eng){n++;continue;}if(!s.partner||s.wed)continue;const q=wdOf(M,o);if(!q||o.id>q.id||q.spec.wed||q.spec.eng)continue;if(!wdCan(o)||!wdCan(q)||wdKin(o,q))continue;
  const tg=Math.max(s.together||0,q.spec.together||0);if(!tg||now-tg<WD.court*864e5)continue;const v=(wdB(o,q)+wdB(q,o))/2;if(v<30)continue;C.push([o,q,v+(now-tg)/864e5*3]);}
 if(n>=WD.max*2||!C.length){m.ne=now+30*6e4;return;}C.sort((x,y)=>y[2]-x[2]);let a=C[0][0],b=C[0][1];if(a.spec.gender==='female'&&b.spec.gender!=='female'&&Math.random()<.7){const x=a;a=b;b=x;}
 let w='off';try{w=wdWhy();}catch(e){}const live=wdHour();                                          // out loud by day and in the evening; nobody is shaken awake for it in the small hours
 if(WLD.up&&w===''&&live&&wdAsk(a)&&wdAsk(b)){m.ne=now+20*6e4;WD.ask=0;try{if(wldStart('propose',{mini:1,ia:a.id,ib:b.id}))return;}catch(e){softErr('wed ask',e);}}
 else if(w!=='away'&&w!=='off'&&w!=='loading'&&live&&(WD.ask=(WD.ask||0)+1)<=10){m.ne=now+3*6e4;return;}            // something else is going on, or one of them is busy: in a few minutes, where you can see it
 WD.ask=0;wdEngage(a,b,0);}
WLDK.propose={label:'a question',w:0,gap:0,ph:/x/,hush:1,role:{a:'has something to ask',b:'out for a walk'},
 cast(E,o){const a=wdById(o.ia),b=wdById(o.ib);if(!a||!b||wdMate(a)!==b||a.spec.eng||a.spec.wed||!wdAsk(a)||!wdAsk(b))return false;const c=wldNook(false);if(!c)return false;E.c=c;E.r={a,b};E.d={n:wdAsleep(b)?1:0};wdUp(a);wdUp(b);return true;},
 *play(E,r){const {a,b}=r,c=E.c;if(E.d.n&&lwDist(a,b.g.position.x,b.g.position.z)<9){wldFace(a,b);yield* wldSay(E,a,wldP(['Wake up. No, nothing is wrong. Come outside a moment.','Are you awake? You are now. Come and look at the stars with me.']),'talk',b);}yield* wldGo(E,[[a,c.x-.5,c.z],[b,c.x+.5,c.z]],44);if(!evNear(a,c.x-.5,c.z,1.4)||!evNear(b,c.x+.5,c.z,1.4))return;wldFace(a,b);wldFace(b,a);yield .8;
  yield* wldSay(E,a,wldP(['I have been carrying this about for a week. Do not laugh.','Stand still a moment. I practised this on the goat.','I had a speech. It is gone. I only have the question.']),'talk',b);
  wldPose(a,'crouch');yield .9;wldCrowd(E,5,3.4);yield* wldSay(E,a,wldP(['Will you marry me?',wldF(b)+'. Marry me.','Will you marry me? You may think about it. Not for long.']),'crouch',b);wldPose(a,'crouch');yield 1.3;
  yield* wldSay(E,b,wldP(['Yes. Yes! Get up, you are kneeling in something.','I thought you would never ask. Yes.','…Yes. Obviously yes. Was that the goat speech?']),'cheer',a);if(wdMate(a)===b&&!a.spec.eng&&!a.spec.wed)wdEngage(a,b,1);
  wldPose(a,null);wldFace(a,b);yield .4;yield wldPair(E,a,b,'kiss')+.2;wldAll(E,'clap',2.6);try{sfxAt('clap',.5,a.g.position);}catch(e){}yield* wldSay(E,a,wldP([wldF(b)+' said YES!','Did everybody hear that? YES!']),'cheer');yield 1.2;}};
Object.assign(CV_TXT,{engaged:[['{fact}','At last. I had money on the spring.','You had money on it?','Everybody had money on it.'],['Have you heard about {x1}?','Down on one knee, in front of people.','And the answer?','Yes. Loudly. I heard it from my kitchen.']]});

/* ---------- the day itself ---------- */
function wdAsleep(o){return !!(o.life&&o.life.act==='sleep');}
function wdFit(o){try{const l=o&&o.life,s=o&&o.spec,now=NOW();if(!l||!s||!o.alive||o.move==='none'||lwIn(o)||o.held||o.air||o.carried||o.__sea||o.__wet||o.downT>0||o.dying>0||o.__ev||o.__pair||o.__story||o.talking||o===KS.convo||o.forcePlan||o.__bb||s.ill||s.sickUntil>now||s.woundedUntil>now)return false;
  if(s.due&&s.due-now<3*36e5)return false;if(o.__rise&&l.act==='sleep')return false;if(/^(sail|nap|jail|crime|crimeflee|arrest|birth|birthwait|steal|romance|own|ownclaim|whim|event|lesson|cpl|touch|carried|alone|mourn)$/.test(l.act||''))return false;return o.g.visible!==false||wldInn(o)||bnAbed(o);}catch(e){return false;}}
function wdAsk(o){return wdFit(o)&&o.life.act!=='bgo';}                                             // can be asked something, even if it means being woken for it
/* out of bed, out of the house */
function wdUp(o){try{bnUp(o);}catch(e){}try{wldOut(o);}catch(e){}try{npcLeave(o);}catch(e){}if(o.seated)o.seated=false;o.lifeAnim=null;o.lifeOnce=false;o.lpose=null;if(o.__bi){o.__bi=0;}o.g.visible=true;if(o.life&&o.life.act==='sleep'){o.life.act=null;o.life.stage='idle';}}
function wdHost(a,b,c){let best=null,bs=-1e9;const pa=famParents(a),pb=famParents(b);for(const o of people()){if(o===a||o===b||!wdGrown(o)||!wdFit(o))continue;const s=o.spec,r=s.role||'';
  const v=(r==='pastor'?300:0)+(isElder(o)?40:0)+(r==='judge'?25:/^(teacher|mayor|professor|president)$/.test(r)?14:0)+villagerFaith(o)*.3-lwDist(o,c.x,c.z)*.4-(wdAsleep(o)&&r!=='pastor'?70:0)-(pa.includes(s.name)||pb.includes(s.name)?60:0)+Math.random()*10;if(v>bs){bs=v;best=o;}}return best;}
function wdObjector(E,a,b,h){const c=E.c,L=people().filter(o=>o!==a&&o!==b&&o!==h&&lwAdult(o)&&wdFit(o)&&!wdAsleep(o)&&lwDist(o,c.x,c.z)<90);if(!L.length)return null;
 if(E.out==='love'){let best=null,bs=34;for(const o of L){if(o.spec.partner||!wdCan(o))continue;for(const k of ['a','b']){const x=k==='a'?a:b;if(o.spec.gender===x.spec.gender||wdKin(o,x))continue;const v=wdB(o,x);if(v>bs){bs=v;best=[o,k];}}}
  if(!best)return null;E.d.x=best[1];const x=best[1]==='a'?a:b,y=x===a?b:a;E.d.go=(wdB(x,best[0])>wdB(x,y)+5||Math.random()<.1)?1:0;return best[0];}
 E.d.x=Math.random()<.5?'a':'b';return L.sort((p,q)=>lwDist(p,c.x,c.z)-lwDist(q,c.x,c.z)).slice(0,12).sort(()=>Math.random()-.5)[0];}
/* family first, then friends, then whoever lives near and likes a wedding */
function wdGuests(E,n){const {a,b,h,o}=E.r,c=E.c,A=a.spec.name,B=b.spec.name,pa=famParents(a),pb=famParents(b),L=[],X=[];
 for(const x of people()){if(x===a||x===b||x===h||x===o||isBaby(x)||x.__bb||x.spec.visitor||x.spec.incarnate||x.move==='none')continue;const s=x.spec,px=famParents(x),fam=pa.includes(s.name)||pb.includes(s.name)||px.includes(A)||px.includes(B)||px.some(q=>pa.includes(q)||pb.includes(q)),bd=Math.max(wdB(x,a),wdB(x,b)),sl=wdAsleep(x);
  if(isKid(x)&&!fam)continue;if(sl){if(!(x.g.visible!==false||bnAbed(x))||x.__rise||x.held||x.air||x.carried||x.__ev||x.__pair||x.__story||lwIn(x)||x.spec.ill||nrSick(x))continue;}else if(!twFree(x)||x.forcePlan)continue;
  const near=sl&&!(fam||bd>=30),v=(fam?120:0)+bd*1.2+(isKid(x)?0:villagerFaith(x)*.15)+(isElder(x)?8:0)-lwDist(x,c.x,c.z)*(fam?.15:.5)-(sl?25:0);if(near){if(lwDist(x,c.x,c.z)<70)X.push([x,v]);}else if(v>-25)L.push([x,v]);}
 const by=(p,q)=>q[1]-p[1];L.sort(by);if(L.length<10)for(const q of X.sort(by)){if(L.length>=10)break;L.push(q);}                    // in the middle of the night a few of the neighbours are got out of bed as well
 return L.slice(0,n).map(q=>q[0]);}
BGO.wedguest={k:'church',sp:'pew',go:'going to the wedding',lab:'at the wedding',anim:'sit',seat:.36,dur:[250,280]};try{PLC_BWHY.wedguest='would not miss it';}catch(e){}
const wdGuest=(g,B)=>{const l=g.life;return !!(l&&l.act==='bgo'&&l.b===B.id&&l.why==='wedguest');};
/* the church is kept for the wedding while it lasts: whoever was in there praying finishes, and nobody else comes in for anything else */
{const f=bldGoUse;bldGoUse=function(o,B,why){const E=WD.E;if(E&&!E.over&&E.B&&E.B===B&&why!=='wedguest')return false;return f.apply(this,arguments);};}
function wdClear(B){for(const g of people()){const l=g.life;if(l&&l.act==='bgo'&&l.b===B.id&&l.why!=='wedguest'&&!g.__ev)l.until=Math.min(l.until||0,T+Rn(.5,3));}}
/* a kiss is for the two of a couple, or for two people who are both free: never for family, and not for somebody who is with somebody else */
{const f=tCouple;tCouple=function(a,b){try{const s=a.spec,t=b.spec;if(!(s.partner===t.name&&t.partner===s.name)&&(s.partner||t.partner||wdKin(a,b)||wdJobs(a)||wdJobs(b)))return false;}catch(e){}return f.apply(this,arguments);};}
/* nobody in the pews wanders off for a chat or a hug in the middle of it */
{const f=tFree;tFree=function(o){const l=o&&o.life;if(l&&l.act==='bgo'&&l.why==='wedguest')return false;return f.apply(this,arguments);};}
{const f=cvFree;cvFree=function(p){const l=p&&p.life;if(l&&l.act==='bgo'&&l.why==='wedguest')return false;return f.apply(this,arguments);};}
/* a guest who gets there when it is all over looks in at the door, and goes again */
{const f=bldUseDo;bldUseDo=function(o,l,B){const r=f.apply(this,arguments);try{const E=WD.E;if(l&&l.why==='wedguest'&&!(E&&!E.over&&E.B===B))l.until=Math.min(l.until,T+Rn(2,6));}catch(e){}return r;};}
function wdIn(B){return people().filter(g=>wdGuest(g,B)&&g.life.stage==='do');}
function wdPews(B,pose,sec){const L=wdIn(B);for(const g of L){lpSet(g,pose);g.__lpEnd=0;}setTimeout(()=>{for(const g of L)if(g.alive&&g.lpose===pose)g.lpose=null;},((sec||2)+.6)*1000);}
function wdHold(B){try{const S1=TWN.sh.church;if(S1&&S1.st==='idle')S1.next=Math.max(S1.next,T+300);}catch(e){}}                            // no service starts in the middle of it
function wdOff(E,B){for(const g of people()){if(wdGuest(g,B))g.life.until=Math.min(g.life.until,T+Rn(2,10));else if(g.forcePlan==='bgo'&&g.__bp&&g.__bp.why==='wedguest'){g.forcePlan=null;g.__bp=null;}}}
function wdPetals(c,r,y){for(let i=0;i<26;i++)emit('puff',new THREE.Vector3(c.x+Rn(-r,r),y+Rn(2.0,3.1),c.z+Rn(-r,r)),new THREE.Vector3(Rn(-.3,.3),Rn(-.5,-.2),Rn(-.3,.3)),Rn(2,3.4),.055,pick(['#f4b8cc','#ffffff','#f7d98a']),0,.99);}
/* flowers by the altar, a white bow on every pew, and candles down the aisle when it is dark */
function wdDress(E,B,dark){const flame=new THREE.MeshBasicMaterial({color:0xffb040}),g=new THREE.Group(),fl=['#e88fb0','#f7f0e2','#f2b632','#c8506e'].map(c=>wldMat(c)),leaf=wldMat('#5f8a3c'),bow=wldMat('#f7f0e2'),A=(geo,m,x,y,z)=>{const s=new THREE.Mesh(geo,m);s.position.set(x,y,z);g.add(s);return s;};
 for(const sx of [-1,1]){A(new THREE.CylinderGeometry(.1,.075,.22,8),wldMat('#b5653a'),sx*1.3,.11,-2.36);A(new THREE.SphereGeometry(.1,7,5),leaf,sx*1.3,.3,-2.36);for(let i=0;i<7;i++){const a=i*.9;A(new THREE.SphereGeometry(.065,7,5),fl[i%4],sx*1.3+Math.sin(a)*.11,.37+(i%2)*.07,-2.36+Math.cos(a)*.11);}
  for(let r=0;r<5;r++)A(new THREE.SphereGeometry(.075,7,5),bow,sx*.8,.74,3.3-r*1.12);
  if(dark)for(let i=0;i<5;i++){const z=3.86-i*1.12;A(new THREE.CylinderGeometry(.022,.028,.55,6),bow,sx*.58,.275,z);A(new THREE.SphereGeometry(.05,6,5),flame,sx*.58,.61,z).scale.y=1.5;}}
 g.position.set(B.x,B.y,B.z);g.rotation.y=B.rot;E.meshes.push(vlMesh(g));}
function wdSeen(E){try{const t=controls.target;return here()&&Math.hypot(t.x-E.c.x,t.z-E.c.z)<45&&!wldHid(E.c.x,E.c.z);}catch(e){return false;}}
function wdEnd(E){WD.mute=(wdSeen(E)||(E.bell&&E.out==='fine'))?1:0;try{wldEnd(E);}finally{WD.mute=0;}}                              // you watched it, or you were told the bell was ringing and nothing went wrong: nothing more needs saying
{const f=note;note=function(t){if(WD.mute)return;return f.apply(this,arguments);};}
/* what is said, in the church or under the arch */
function* wdRite(E,r,P){const {a,b,h,o}=r,A=wldF(a),B=wldF(b),x=E.d.x==='b'?b:a,y=x===a?b:a;wldFace(h,P.mid);wldFace(a,b);wldFace(b,a);if(o)wldFace(o,h);yield 1.2;
 yield* wldSay(E,h,wldP(P.hello),'cast');yield* wldSay(E,h,'If anybody knows a reason why '+A+' and '+B+' should not be married, say it now.','talk');yield 1.6;
 if(o&&o.__ev===E&&/hat|debt|love/.test(E.out)){wldDeed(E);yield* wldSay(E,o,wldP(['I DO!','WAIT!','Me! I have a reason!']),'cheer',h);wldFace(a,o);wldFace(b,o);P.hush(2.2);yield* wldGo(E,[[o,P.objAt.x,P.objAt.z]],9);P.look();
  if(E.out==='hat'){yield* wldSay(E,o,wldP(['It is the hat. '+wldF(y)+', that is MY hat.','I was told there would be soup. There is no soup.','You are standing on my foot of land. The land. This bit. It is mine.']),'point',y);yield 1.2;yield* wldSay(E,h,'Is that ALL?','fold',o);yield* wldSay(E,o,'…It is a very good reason.','fold',h);}
  else if(E.out==='debt'){yield* wldSay(E,o,wldF(y)+' owes me eleven coins. Since the winter. ELEVEN.','point',y);wldFace(x,y);yield* wldSay(E,x,'Is that true?','fold',y);yield* wldSay(E,y,wldP(['I was going to tell you. After the wedding. Or never.','It was for the ring. And the hat.']),'talk',x);yield 1.4;yield* wldSay(E,x,'Then WE owe you eleven coins. Now sit down.','point',o);P.cheer(2.2);yield 2;}
  else{yield* wldSay(E,o,wldP([wldF(x)+'. I have loved you since you hit me with that bucket.','I should have said it years ago. I am saying it now. Badly. In front of everyone.']),'talk',x);P.hush(2.4);wldFace(y,x);yield 2.4;
   if(E.d.go){yield* wldSay(E,x,'…You IDIOT. Why did you not say so?','talk',o);propOff(b);yield* wldGo(E,[wldBy(x,o,.6)],5);yield wldPair(E,x,o,'kiss')+.2;wdEnd(E);x.lifeAnim=o.lifeAnim=null;evGo(x,P.away.x,P.away.z,true);evGo(o,P.away.x+.7,P.away.z+.5,true);wldPose(y,'crouch');yield* wldSay(E,h,'I… will need a different piece of paper.','no',y);yield* wldSay(E,h,'Somebody give '+wldF(y)+' some cake. A LOT of cake.','talk');yield 1;return 'off';}
   yield* wldSay(E,x,wldP(['That is the nicest thing anybody ever said to me. And the worst time.','Oh, you dear fool. No. Go and stand over there.']),'no',o);yield 1;wldPose(o,'bow');yield .8;wldFace(x,y);yield* wldSay(E,y,'Do you still…?','talk',x);yield* wldSay(E,x,'Hurry up, before somebody else has a reason.','talk',h);}
  if(o.__ev===E){o.lifeAnim=null;evGo(o,P.objBack.x,P.objBack.z);}wldFace(a,b);wldFace(b,a);}
 wldDeed(E);yield* wldSay(E,h,A+', will you have '+B+', in good harvests and in bad ones?','talk',a);
 if(E.out==='no'){yield 2;yield* wldSay(E,a,wldP(['…No.','I… no. No! Oh, that feels WONDERFUL. No!']),'no',b);P.hush(2.2);yield* wldSay(E,b,wldP(['Oh, thank goodness.','What do you mean, NO? There is CAKE!']),'talk',a);wdEnd(E);propOff(b);a.lifeAnim=null;evGo(a,P.away.x,P.away.z,true);yield 1;yield* wldSay(E,h,'Well. The cake is still a cake.','cast');yield 1.5;return 'no';}
 yield* wldSay(E,a,wldP(['I will.','I will. I have practised.','Yes. I will. Was that loud enough?']),'talk',b);yield* wldSay(E,h,'And '+B+', will you have '+A+'?','talk',b);yield* wldSay(E,b,wldP(['I will.','Yes. Before somebody thinks of a reason.','I will. Obviously I will.']),'talk',a);
 yield* wldSay(E,h,wldP(['Then I say you are married, and may the roof not leak.','Married! Done! You may kiss, quickly, I can smell the soup.','Then that is that. You are married. Somebody ring something.']),'cheer');propOff(b);wdEnd(E);
 yield* wldGo(E,[[a,P.ka.x,P.ka.z],[b,P.kb.x,P.kb.z]],3);wldFace(a,b);wldFace(b,a);yield .3;yield wldPair(E,a,b,'kiss');P.cheer(3.5);wdPetals(P.pet,P.pr,P.py);try{sfxAt('clap',.6,a.g.position);}catch(e){}yield 1.5;return 'wed';}
function* wdDance(E,a,b){a.lifeAnim=b.lifeAnim='dance';for(const x of evSpectators(E))if(Math.random()<.5){x.lpose=null;x.lifeAnim='dance';}yield 7;for(const x of E.spect)if(x.lifeAnim==='dance')x.lifeAnim='idle';if(a.__ev===E)a.forcePlan='home';if(b.__ev===E)b.forcePlan='home';}
function wdChurch(a){let best=null,bd=1e9;for(const B of bldDone('church')){if(!(B.K&&B.K.spots&&B.K.spots.pew))continue;const d=lwDist(a,B.x,B.z);if(d<bd){bd=d;best=B;}}return best;}
/* in the church: the bell, the pews fill, the bride comes up the aisle, and afterwards everybody is outside the door */
function* wdInChurch(E,r){const {a,b,h,o}=r,B=E.B,bx=B.x,bz=B.z,there=()=>BLD.byId.get(B.id)===B&&B.stage>=5&&Math.abs(B.x-bx)+Math.abs(B.z-bz)<.01,L=(x,z)=>bldWorld(B,x,z),pH=L(0,-3.08),pA=L(-.42,-2.02),pB=L(.42,-2.02),mid=L(0,-2.02),dW=bldDoor(B,2.4),bk=L(-1.25,4.3),dark=(W.night||0)>.4;
 wdDress(E,B,dark);try{twBell(B,5);}catch(e){}wdHold(B);wdClear(B);const G=wdGuests(E,dark?16:26);E.gn=G.length;G.forEach((g,i)=>{wdUp(g);wldHop(g,B.x,B.z);twSend(g,B,'wedguest',.4+i*.3+Math.random()*.6);});
 if(here())try{note('💒 The bell is ringing: '+lwNm(a)+' and '+lwNm(b)+' are getting married.');E.bell=1;}catch(e){}
 E.t0=T;yield* wldGo(E,[[h,pH.x,pH.z],[a,pA.x,pA.z],[b,dW.x,dW.z]].concat(o?[[o,bk.x,bk.z]]:[]),170);E.t0=T;
 if(!there()||!evNear(a,pA.x,pA.z,1.3)||!evNear(b,dW.x,dW.z,2.4)||h.__ev!==E||!evNear(h,pH.x,pH.z,1.6)){wdOff(E,B);return;}            // somebody could not get there, or the church is not where it was: another day
 wldFace(h,mid);wldFace(a,dW);if(o)wldFace(o,mid);wdHold(B);yield [()=>{E.t0=T;if(T>(E.jt||0)){E.jt=T+2;wdJob(E,1);}return wdIn(B).length>=Math.min(E.gn,26)*.75;},40];E.t0=T;wdJob(E,1);
 try{vlProp(b,'wldflowers');}catch(e){}try{sfxAt('chime',.5,b.g.position);}catch(e){}yield* wldGo(E,[[b,pB.x,pB.z]],34);E.t0=T;if(!there()||!evNear(b,pB.x,pB.z,1.3)){propOff(b);wdOff(E,B);return;}wldPose(b,'hold');wdHold(B);
 const res=yield* wdRite(E,r,{mid,hello:['Friends. Neighbours. People who came for the cake. Welcome.','We are here because these two finally asked. It took them long enough.','Sit down, all of you. Good. I have always wanted to say that and be obeyed.'],objAt:L(0,-.45),objBack:bk,away:bldDoor(B,13),ka:L(-.24,-2.02),kb:L(.24,-2.02),pet:mid,pr:1.1,py:B.y,
  hush:s=>wdPews(B,'wldhush',s),cheer:s=>wdPews(B,'clap',s),look:()=>{}});E.t0=T;
 if(res!=='wed'||!there()){wdOff(E,B);yield 1.5;return;}
 const D=bldDoor(B,3.8),an=Math.atan2(D.x-B.x,D.z-B.z),sx=Math.cos(an)*.36,sz=-Math.sin(an)*.36,S0=[];for(let i=0;i<12;i++){const t=(i/11-.5)*3.6,rr=3+(i%2)*.8,x=D.x+Math.sin(an+t)*rr,z=D.z+Math.cos(an+t)*rr;if(!bldAt(x,z,.4)&&!plcWet(x,z,.3))S0.push({x,z});}
 const In=wdIn(B).sort((p,q)=>bldLocal(B,q.g.position.x,q.g.position.z)[1]-bldLocal(B,p.g.position.x,p.g.position.z)[1]);let k=0;for(const g of In){if(k<S0.length){const s=S0[k++];evWatch(E,g,s.x,s.z,'at the wedding');}else g.life.until=T+Rn(3,12);}wdOff(E,B);
 yield 1.2;yield* wldGo(E,[[a,D.x-sx,D.z-sz],[b,D.x+sx,D.z+sz]],40);E.t0=T;wldFace(a,b);wldFace(b,a);wldAll(E,'cheer',3.5);wdJobCheer(E,D);wdPetals(D,1.5,gY(D.x,D.z));try{sfxAt('clap',.6,a.g.position);hearts(8,tHeadPos(a).lerp(tHeadPos(b),.5));}catch(e){}yield 1.4;yield* wdDance(E,a,b);}
/* with no church: under a flower arch in the open, as it always was */
function* wdInField(E,r){const {a,b,h,o}=r,F=E.F,A2=fAt(F,-2.6,0),g=new THREE.Group(),wood=wldMat('#8a6238'),dir=Math.atan2(F.ax.x,F.ax.z);for(const x of [-1.1,1.1])wldBox(g,wood,.09,2.3,.09,x,1.15,0);wldBox(g,wood,2.5,.09,.09,0,2.3,0);const fl=['#e88fb0','#f7f0e2','#f2b632','#c8506e'].map(c=>wldMat(c));
 for(let i=0;i<26;i++){const k=i/25,x=k<.25?-1.1:k>.75?1.1:-1.1+(k-.25)*4.4,y=k<.25?.5+k*7.2:k>.75?2.3-(k-.75)*7.2:2.3+Math.sin((k-.25)*TAU)*.13,s=new THREE.Mesh(new THREE.SphereGeometry(.085+(i%3)*.02,7,5),fl[i%4]);s.position.set(x+Rn(-.05,.05),y,Rn(-.07,.07));g.add(s);}wldMesh(E,g,A2.x,A2.z,dir);
 const pa=fAt(F,-1.55,-.42),pb=fAt(F,-1.55,.42),ph=fAt(F,-2.75,0),st=fAt(F,3.4,0),ob=fAt(F,2.6,-2.2);evCrowd(E,evRows(F,12,.4),12);if(here())try{note('💒 '+lwNm(a)+' and '+lwNm(b)+' are getting married.');E.bell=1;}catch(e){}
 E.t0=T;yield* wldGo(E,[[h,ph.x,ph.z],[a,pa.x,pa.z],[b,st.x,st.z]].concat(o?[[o,ob.x,ob.z]]:[]),120);E.t0=T;if(!evNear(a,pa.x,pa.z,1.3)||!evNear(b,st.x,st.z,2.4)||h.__ev!==E||!evNear(h,ph.x,ph.z,1.6))return;
 try{vlProp(b,'wldflowers');}catch(e){}yield* wldGo(E,[[b,pb.x,pb.z]],24);E.t0=T;if(!evNear(b,pb.x,pb.z,1.3)){propOff(b);return;}wldPose(b,'hold');const pet=fAt(F,-1.5,0);
 const res=yield* wdRite(E,r,{mid:F.c,hello:['Friends. Neighbours. People who came for the cake. Welcome.','We are here because these two finally asked. It took them long enough.','Sit down. There is nothing to sit on. Stand, then.'],objAt:fAt(F,-.2,-.2),objBack:ob,away:fAt(F,14,-3),ka:fAt(F,-1.55,-.24),kb:fAt(F,-1.55,.24),pet,pr:1.6,py:gY(pet.x,pet.z),
  hush:s=>wldAll(E,'wldhush',s),cheer:s=>wldAll(E,'cheer',s),look:()=>{for(const x of evSpectators(E)){x.lpose=null;wldFace(x,F.c);}}});E.t0=T;if(res==='wed')yield* wdDance(E,a,b);}
WLDK.wedding={label:'a wedding',w:0,gap:0,ph:/./,ic:'💒',role:{a:'getting married',b:'getting married',h:'marrying two people',o:'at the wedding'},extra:['o'],
 cast(E,opt){let a=wdById(opt.ia),b=wdById(opt.ib);if(!a||!b){const P=wdPairOf(opt.a,opt.b);if(!P)return false;a=P[0];b=P[1];}if(wdMate(a)!==b||a.spec.wed||!wdFit(a)||!wdFit(b))return false;if(a.spec.gender==='female'&&b.spec.gender!=='female'){const x=a;a=b;b=x;}
  const B=wdChurch(a);if(B){try{const S1=TWN.sh.church;if(S1&&S1.st!=='idle')return false;}catch(e){}E.B=B;E.c={x:B.x,z:B.z};}else{if(routine().ph==='night')return false;const F=wldField(8,6);if(!F)return false;E.F=F;E.c=F.c;}
  const h=wdHost(a,b,E.c);if(!h)return false;const q=Math.random();E.out=opt.out||(q<.72?'fine':q<.82?'hat':q<.89?'debt':q<.96?'love':'no');E.d={go:0,x:'a',ch:E.B?1:0};E.r={a,b,h};
  if(/hat|debt|love/.test(E.out)){const o=wdObjector(E,a,b,h);if(o)E.r.o=o;else E.out='fine';}if(opt.go!=null)E.d.go=opt.go?1:0;for(const k in E.r)wdUp(E.r[k]);return true;},
 *play(E,r){if(E.B)yield* wdInChurch(E,r);else yield* wdInField(E,r);},
 end(C){const A=C.n.a,B=C.n.b,O=C.n.o,P=wdPairOf(A,B);if(!P)return null;const a=P[0],b=P[1],o=C.q('o'),x=C.d.x==='b'?b:a,y=x===a?b:a,X=lwNm(x),Y=lwNm(y),wh=C.d.ch?' in the church':'';
  if(C.o==='no'){wdPart(a,b);wldAdd(a,b,-35);gpDark(b,14,'loss',A);return ['💐',A+' was asked "will you?" in front of everybody'+wh+', thought about it, and said no to '+B+'.',[A,B],{k:'wedding2'}];}
  if(C.o==='love'&&C.d.go){wdPart(a,b);if(o&&!o.spec.partner){x.spec.partner=lwNm(o);o.spec.partner=X;x.spec.together=o.spec.together=NOW();wldAdd(x,o,25);}wldAdd(y,o,-70);wldAdd(y,x,-60);gpDark(y,18,'loss',X);return ['💐',O+' stopped the wedding of '+A+' and '+B+', and '+X+' ran off with '+O+'.',[X,O,Y],{k:'wedding2'}];}
  if(!wdMarry(a,b))return null;wldAdd(a,b,25);
  if(C.o==='love'){if(o){gpDark(o,12,'loss',X);wldAdd(o,y,-20);}return ['💒',A+' and '+B+' are married, although '+O+' stood up in the middle and told '+X+' everything.',[A,B,O],{k:'wedding3'}];}
  if(C.o==='debt'){if(o)o.spec.coin=(o.spec.coin||0)+11;y.spec.coin=Math.max(0,(y.spec.coin||0)-11);wldAdd(y,o,-12);return ['💒',A+' and '+B+' are married. '+O+' objected, over eleven coins, and was paid.',[A,B,O],{k:'wedding3'}];}
  if(C.o==='hat'){wldAdd(y,o,-8);return ['💒',A+' and '+B+' are married. '+O+' objected, for a reason nobody thought was good enough.',[A,B,O],{k:'wedding3'}];}
  return ['💒',A+' and '+B+' were married'+wh+'. Nobody objected. People danced.',[A,B],{k:'wedding3'}];}};
/* the old line of news married the first two strangers it found: it finds nobody now */
weddingPair=function(){return null;};
{const f=storyBeat;storyBeat=function(th,live){const k=th&&th.k,st=th&&th.stage,D=th&&th.d||{};const b=f.apply(this,arguments);try{if(b&&k==='secret'&&st===3&&b.head==='An announcement'){const h=HAP();if(h.pend&&h.pend.k==='wedding')h.pend=null;wdAnnounce(D.a,D.b);}}catch(e){softErr('wed story',e);}return b;};}
/* Job goes and stands by the church door */
function wdJob(E,again){try{if(E.jobCame||S.dead||KS.mode!=='normal'||KS.sleeping||DRM.on||(INC.on&&INC.talk==='job'))return;const B=E.B,D=bldDoor(B,7.5),an=Math.atan2(D.x-B.x,D.z-B.z),x=D.x+Math.cos(an)*3.4,z=D.z-Math.sin(an)*3.4,d=Math.hypot(KS.pos.x-x,KS.pos.z-z),own=[E.r.a,E.r.b].some(o=>/^\s*(mother|father|son|daughter|sister|brother)\b/i.test(o.spec.relationship||''));
  if(d>(own?160:60))return;if(!again&&present())think('💒',pick(['The bell. Somebody is getting married.','A wedding. I should go.']));
  if(!KS.queue.length&&!KS.cur&&!AI.busy&&!playerChatting()&&d>3&&KS.base!=='sit'&&!KS.convo&&vlOpen(x,z,.4)&&!bldAt(x,z,.5)){Q(...toStand(),A.walk(x,z,.3),A.fn(()=>{try{facePoint(new THREE.Vector3(D.x,0,D.z));wdJobWait(E);}catch(e){}}));E.jobCame=true;}}catch(e){}}
/* and waits there for them to come out, a few seconds at a time, so that he is free the moment you speak to him or he thinks of something else to do */
function wdJobWait(E){try{if(WD.E!==E||E.over||E.jc||S.dead||KS.mode!=='normal'||KS.queue.length||KS.convo||AI.busy||playerChatting())return;const f=A.fn(()=>wdJobWait(E));f.wd=1;Q(A.wait(3),f);}catch(e){}}
function wdJobCheer(E,D){try{E.jc=1;if(E.jobCame&&!S.dead&&KS.mode==='normal'&&!KS.sleeping&&!KS.convo&&!AI.busy&&!playerChatting()&&Math.hypot(KS.pos.x-D.x,KS.pos.z-D.z)<13&&KS.queue.every(a=>a.wd)){facePoint(new THREE.Vector3(D.x,0,D.z));doAct('cheer');}}catch(e){}}
{const f=jobNotice;jobNotice=function(E){if(E&&E.wk==='wedding'&&E.B)return wdJob(E);return f.apply(this,arguments);};}

/* ---------- when ---------- */
/* what holds up the village's wild days holds this up too, except a long story that is still going on somewhere: a wedding does not wait for the beast to be caught */
function wdWhy(){const w=wldWhy();if(w!=='story')return w;try{const s=STORY(),l=s.log[s.log.length-1];if(l&&NOW()-l.t<4*6e4)return w;}catch(e){}if(OBJ.list.some(o=>o.alive&&o.hostile))return 'danger';if(LAW.fire&&LAW.fire.until>T)return 'fire';return '';}
function wdHour(){const r=routine();return r.hr>=r.wake+.6||r.hr<1;}                              // from a little after the village is up until one at night
function wdDue(M){const now=NOW();let best=null;for(const o of people()){const e=o.spec.eng;if(!e||now<e.at)continue;const q=wdOf(M,o);if(!q||o.id>q.id||!q.spec.eng)continue;if(lwIn(o)||lwIn(q)){e.at=q.spec.eng.at=now+6*36e5;continue;}const ok=wdFit(o)&&wdFit(q)?0:1;if(!best||ok<best[3]||(ok===best[3]&&e.at<best[2]))best=[o,q,e.at,ok];}return best;}
function wdStart(a,b,opt){const m=wldMem(),nx=m.next,lp=m.lp,nn=m.n;const E=wldStart('wedding',Object.assign({ia:a.id,ib:b.id,a:lwNm(a),b:lwNm(b)},opt||{}));if(!E)return null;
 WD.E=E;WD.keep={next:Math.max(nx||0,NOW()+2*36e5),lp:Math.max(lp||0,m.pl-WLD.play+25),n:nn};wdMem().k=WD.keep;wdKeep();return E;}
function wdKeep(){const k=WD.keep,m=wldMem();if(!k)return;m.next=k.next;m.lp=k.lp;if(isFinite(k.n))m.n=k.n;if(m.redo==='wedding')m.redo=null;}       // a wedding does not use up the village's wild day
/* it is over, however it ended: nobody is left sitting in the pews */
function wdOver(){const E=WD.E;if(!E||!E.over)return;WD.E=null;try{if(E.B)wdOff(E,E.B);}catch(e){}wdKeep();WD.keep=null;delete wdMem().k;WD.try=RT+(E.done&&!E.cut?60:420);}
function wdQuiet(a,b){if(!wdMarry(a,b))return;wldAdd(a,b,20);const A=lwNm(a),B=lwNm(b),x=A+' and '+B+' got married while you were away. They say it was a good one.';try{drama(x,true,'💒');qolAdd(NOW(),'💒',x);wldTell('wedding',['💒',x,[A,B],{k:'wedding3',hush:1}],null);}catch(e){}}
function wdTick(){if(!running||startOpen||!WORLDOK.ready||WORLDOK.loading||S.dead||!people().length)return;const M=wdMap();wdSane(M);wdCrushes();
 if(WD.E){if(!WD.E.over)return;wdOver();}else{const m=wdMem();if(m.k&&WLD.up){WD.keep=m.k;wdKeep();WD.keep=null;delete m.k;}}                // the game was closed in the middle of one
 if(window.__NOAUTO&&!WD.test)return;const now=NOW(),m=wdMem(),due=wdDue(M);
 if(due){const a=due[0],b=due[1];if(now>due[2]+WD.late*864e5){wdQuiet(a,b);return;}
  if(RT>WD.try&&WLD.up&&now-(m.lw||0)>WD.rest*36e5&&wdHour()){WD.try=RT+40;try{if(wdWhy()==='')wdStart(a,b);}catch(e){softErr('wed start',e);}if(WD.E)return;}}
 wdEngTick(M);}
{const f=evTick;evTick=function(dt){const r=f.apply(this,arguments);if(WD.E&&WD.E.over)try{wdOver();}catch(e){softErr('wed over',e);}if(RT>WD.t){WD.t=RT+10;try{wdTick();}catch(e){softErr('wed',e);}}return r;};}

/* ---------- what it says on their pages, and what they know ---------- */
{const f=tiesOf;tiesOf=function(o){const out=f.apply(this,arguments);try{const s=o&&o.spec,k='💞 with ';if(s&&s.partner&&(s.wed||s.eng)&&Array.isArray(out)){const i=out.findIndex(t=>typeof t==='string'&&t.indexOf(k)===0);if(i>=0){const n=out[i].slice(k.length);out[i]=s.wed?'💍 Married to '+n:'💍 Engaged to '+n+' (the wedding is '+wdWhen(s.eng.at)+')';}}}catch(e){}return out;};}
{const f=inspectInfo;inspectInfo=function(x,y){const r=f.apply(this,arguments);try{const o=hitObj(x,y),s=o&&o.person&&o.alive&&o.spec;if(r&&r.l&&s&&!s.incarnate){
   if(s.partner&&(s.wed||s.eng)){const i=r.l.indexOf('With '+s.partner+'.');if(i>=0&&wdMate(o))r.l[i]=(s.wed?'Married to ':'Engaged to ')+s.partner+'.';}
   if(typeof r.s==='string'&&s.relationship&&famParents(o).length){const k=r.s.indexOf('\'s '+s.relationship);if(k>=0){const st=r.s.lastIndexOf(' · ',k);r.s=r.s.slice(0,st<0?0:st+3)+snsRel(o);}}}}catch(e){}return r;};}
function wdWord(o){const s=o&&o.spec,q=s&&(s.wed||s.eng)?wdMate(o):null;return q?[q.spec.name,s.wed?'married to ':'engaged to ']:null;}
{const f=villageKnow;villageKnow=function(o){let r=f.apply(this,arguments);try{const w=wdWord(o);if(w&&typeof r==='string')r=r.replace('Your partner: '+w[0]+'.',o.spec.wed?'You are married to '+w[0]+'.':'You are engaged to '+w[0]+'; the wedding is '+wdWhen(o.spec.eng.at)+'.');}catch(e){}return r;};}
{const f=cvWho;cvWho=function(o){let r=f.apply(this,arguments);try{const w=wdWord(o);if(w&&typeof r==='string')r=r.replace('partner of '+w[0],w[1]+w[0]);}catch(e){}return r;};}
{const f=awPerson;awPerson=function(o){let r=f.apply(this,arguments);try{const w=wdWord(o);if(w&&typeof r==='string')r=r.replace(' [with '+w[0],' ['+w[1]+w[0]);}catch(e){}return r;};}

/* ---------- Job's eye ---------- */
/* Job "could not stop looking at" a third of the women in a big village, and every one of them was left out when couples formed. He has an eye on three at most. */
function wdCrushes(){const c=WD.cr;if(c&&RT-c.t<3)return c.n;let n=0;const L=[];for(const o of people()){const v=o.spec.love;if(v&&v.stage==='crush'){n++;L.push(o);}}
 if(n>3){L.sort((p,q)=>(q.spec.love.j||0)-(p.spec.love.j||0));for(const o of L.slice(3)){o.spec.love.stage='none';o.spec.love.since=0;}n=3;try{saveSoon();}catch(e){}}WD.cr={t:RT,n};return n;}
{const f=setStage;setStage=function(o,st){if(st==='crush')try{if(wdCrushes()>=3)return;WD.cr=null;}catch(e){}return f.apply(this,arguments);};}
setTimeout(()=>{try{Object.assign(window.__JOB,{WD,wdTick,wdSane,wdMap,wdEngage,wdStart,wdKin,wdCan,wdMate,wdDue});}catch(e){}},0);
