/* ================= the capital: people whose whole work is politics, a senate that votes, and a house for the President =================
   The village already chose a leader, held rallies and votes, and built a capitol. Here that becomes a government:
   - once a capitol stands, the one in office is called the President (plT, in the election code);
   - senators, aides, lobbyists and bodyguards are trades of their own, and their days are spent at the capitol;
   - the senate sits at the long table, hears one motion, votes on it out loud, and the President signs it or refuses.
     A motion about one of the four policies changes that policy, but only where the President promised nothing at the election;
   - the President's House: the household of whoever holds the office lives there, and goes home again when the office passes on.
   Saved, all in mem.pol: laws (the last votes), rs (who lives in the house and where they came from), sen (when the senate first sat). ================= */
const PX={sit:null,t:0,t0:0,hT:0,rT:0,seat:[],log:[]};
const PX_STAFF=/^(senator|aide|lobbyist|bodyguard)$/,PX_HOUSE='President\'s House',PX_JOB='*job';
const PX_NUM=['no','one','two','three','four','five','six','seven','eight','nine'];
function pxNum(n){return PX_NUM[n]||String(n);}
function pxCap(s){return String(s).replace(/^./,c=>c.toUpperCase());}
/* the senators, in the order of their seats (whoever holds the office does not sit as one) */
function pxSenators(){let h=null;try{h=plMem().head;}catch(e){}return people().filter(o=>o.spec.role==='senator'&&o.spec.name!==h&&nlGrown(o)).sort((a,b)=>String(a.spec.name).localeCompare(String(b.spec.name)));}
function pxHouse(){try{return bldOne('residence');}catch(e){return null;}}

/* ---------- the trades ---------- */
Object.assign(JB,{senator:['🏛️','Senator','sits in the senate at the capitol and votes on the laws','reading a bill',30,0,6],
 aide:['📎','Aide','works for the one in office: carries the papers, keeps the diary, and says who may come in','sorting papers',30,0,2],
 lobbyist:['💼','Lobbyist','waits on the capitol steps for a senator with a minute to spare','waiting for a senator',60,0,2],
 bodyguard:['🕶️','Bodyguard','keeps watch at the capitol and at the '+PX_HOUSE,'keeping watch',40,0,2]});
for(const r of ['senator','aide','lobbyist','bodyguard']){const q=JB[r];ROLE_NAME[r]=[q[0],q[1]];NR_INFO[r]=[q[0],q[2]];ROLE_LABEL[r]=q[3];ROLE_ICON[r]=q[0];}
try{Object.assign(CLS_WAGE,{senator:7.2,aide:5.6,lobbyist:6.8,bodyguard:5});Object.assign(CLS_JOB,{senator:16,aide:10,lobbyist:11,bodyguard:8});}catch(e){}
/* how many of each: none without a capitol, and the ones around the President only while somebody holds the office */
{const _jw=jbWant;jbWant=function(r,A,cnt){if(!PX_STAFF.test(r))return _jw.apply(this,arguments);if(A<JB[r][4]||!civCap())return 0;if(r==='senator')return clamp(Math.round(A/40)+2,3,6);
  let head=null;try{head=plMem().head;}catch(e){}if(!head)return 0;if(r==='aide')return A>=140?2:1;if(r==='lobbyist')return A>=160?2:1;return (pxHouse()?1:0)+(A>=120?1:0);};}
{const _jf=jbFit;jbFit=function(r,o){let v=_jf.apply(this,arguments);try{if(PX_STAFF.test(r)){const t=vtr(o),el=isElder(o)?1:0,ro=o.spec.role||'';
   if(r==='senator')v+=(t.social||0)*.8+(t.honest||0)*.3+el*1.2+(/^(judge|teacher|advocate|merchant|crier|doctor)$/.test(ro)?1.3:0);
   else if(r==='aide')v+=(t.work||0)*.9+(t.kind||0)*.3-el*2+(/^(clerk|librarian|courier|reporter)$/.test(ro)?1.2:0);
   else if(r==='lobbyist')v+=(t.social||0)*1.1-(t.honest||0)*.6-el*.5+(/^(merchant|shopkeeper|advocate)$/.test(ro)?1.3:0);
   else v+=(t.work||0)*.5+(t.temper||0)*.3-(t.social||0)*.3-el*4+(/^(guard|athlete|bouncer|smith|woodcutter)$/.test(ro)?1.4:0);}}catch(e){}return v;};}
Object.assign(JB_MIND,{senator:['I voted for it. I am almost sure I read it.','Nobody thanks you for the laws that work.','The chairs in the senate are harder than the work. Not by much.'],
 aide:['"Not today." I say it forty times a day.','I carry the papers. I also carry the blame.','One day I will have an aide of my own.'],
 lobbyist:['I only want a minute of their time. Every day.','A senator who walks fast has something to hide.','I am not selling anything. I am explaining it, firmly.'],
 bodyguard:['I watch the door. The door has never done anything.','Nothing happened today. That is the job.','I know every face in this village. Some of them twice.']});
/* the capitol finds its people: quietly, one at a time, and never more than it needs */
function pxHire(){let ok=true;try{ok=WORLDOK.ready&&!WORLDOK.loading;}catch(e){}if(!ok||!civCap())return null;const A=jbWorking().length;if(A<8)return null;const cnt={};for(const o of people())if(o.spec.role)cnt[o.spec.role]=(cnt[o.spec.role]||0)+1;
 let r=null;for(const k of ['senator','aide','bodyguard','lobbyist'])if((cnt[k]||0)<jbWant(k,A,cnt)){r=k;break;}if(!r)return null;let head=null;try{head=plMem().head;}catch(e){}
 let b=null,bs=-1e9;for(const o of people()){if(!nlGrown(o)||o.spec.name===head||!jbCanGive(o,cnt,A))continue;const f=jbFit(r,o);if(f>bs){bs=f;b=o;}}
 if(!b||bs<-2.2){b=null;bs=-1e9;for(const o of people()){if(!nlGrown(o)||o.spec.name===head||!nlSpare(o,cnt,A))continue;const f=jbFit(r,o);if(f>bs){bs=f;b=o;}}}if(!b||bs<-2.2)return null;
 const s=b.spec,was=s.role;s.role=r;s.wk=0;b.__jb=null;try{if(b.life&&(b.life.act==='work'||b.life.act==='job')&&!b.held&&!b.air){npcLeave(b);b.life.stage='idle';b.life.act=null;b.life.wait=T+Rn(1,4);}}catch(e){}
 PX.log.push([Math.round(T),'hire',r,was]);if(PX.log.length>60)PX.log.shift();jbKeep();return [b,r,was];}
/* the day the senate is first full enough to sit goes into the chronicle, once */
function pxFirst(){const m=plMem();if(m.sen)return;const n=pxSenators().length;if(n<3)return;m.sen=NOW();try{drama('The village has a senate now: '+pxNum(n)+' senators have taken their seats at the capitol.',true,'🏛️');}catch(e){}saveSoon();}

/* ---------- their days ---------- */
/* places inside the capitol that were not places before: the seats along the long table, turned to the table (its head is kept for whoever chairs a sitting), and where an aide stands by the big desk */
try{Object.assign(BK.capitol.spots,{bench:[[-1.2,-1.25,-1.2,-.2],[0,-1.25,0,-.2],[1.2,-1.25,1.2,-.2],[-1.2,.85,-1.2,-.2],[0,.85,0,-.2],[1.2,.85,1.2,-.2]],aide:[[-1.75,-3.1,0,-3],[1.75,-2.05,0,-2.9]]});}catch(e){}
Object.assign(BGO,{senate:{k:'capitol',sp:'bench',go:'going to the senate',lab:'sitting in the senate',anim:'sit',seat:.34,dur:[46,72]},aide:{k:'capitol',sp:'aide',go:'going to the capitol',lab:'sorting papers at the capitol',anim:'work',dur:[30,50]}});
try{Object.assign(PLC_BWHY,{senate:'there is a bill to read before the vote',aide:'the papers have to be in order by noon'});}catch(e){}
const PX_SEN_IN=['reading a bill','writing an amendment in the margin','counting who will vote which way','reading the same clause for the third time','making notes for a speech'],
 PX_SEN_OUT=['talking with people on the capitol steps','shaking hands on the capitol steps','listening to a complaint, and nodding','explaining a vote to somebody who did not ask'],
 PX_AIDE_IN=['sorting the papers for the big desk','keeping the diary of the day','copying out a letter','putting petitions in order of who shouted loudest'],
 PX_DESK=['signing papers at the capitol','reading the reports of the day','writing a speech','going through the petitions','answering letters at the big desk'],
 PX_LOB=['waiting on the capitol steps for a senator','explaining something, firmly, on the capitol steps','counting the senators as they go in','holding a folder nobody asked to see'];
function pxFree(B,sp,o){const L=B.K.spots[sp];if(!L)return 0;let n=0;for(let i=0;i<L.length;i++)if(bldSpotFree(B,sp+i,o))n++;return n;}
/* the working day of the one in office is at the big desk; senators sit in the senate, aides stand by with the papers */
{const _np=npcPlan;npcPlan=function(o){const forced=o&&o.forcePlan,a=_np.apply(this,arguments);try{if((a!=='work'&&a!=='job')||forced||!o||!o.spec)return a;const m=mem.pol,r=o.spec.role;
   if(m&&m.head&&!m.job&&o.spec.name===m.head){const B=civCap();if(B&&Math.random()<.82&&bldSpotFree(B,'desk0',o)){o.__jb=null;o.__bp={a:'bgo',b:B.id,why:'reeve'};return 'bgo';}return a;}      // the office comes before the trade they had
   if(a==='work'&&(r==='senator'||r==='aide')){const B=civCap(),sen=r==='senator';if(sen&&PX.sit&&!PX.sit.over)return a;if(B&&Math.random()<(sen?.62:.66)&&pxFree(B,sen?'bench':'aide',o)){o.__bp={a:'bgo',b:B.id,why:sen?'senate':'aide'};return 'bgo';}}}catch(e){softErr('politics plan',e);}return a;};}
{const _ud=bldUseDo;bldUseDo=function(o,l,B){const r=_ud.apply(this,arguments);try{const w=l.why;
   if(w==='senate'){vlProp(o,'scroll');l.label=pick(PX_SEN_IN);}else if(w==='aide'){vlProp(o,'scroll');l.label=pick(PX_AIDE_IN);}else if(w==='reeve')l.label=pick(PX_DESK);}catch(e){softErr('politics desk',e);}return r;};}
/* out of doors: a free place on the open ground before the steps, or a post beside a door */
function pxStep(o,l,golab){const q=civForecourt();if(!q)return false;const k=plcSpot(o,q.x+Rn(-2.2,2.2),q.z+Rn(-2,2),.9,18);if(!k)return false;l.place={x:k[0],z:k[1],face:{x:q.B.x,z:q.B.z}};l.ns='steps';vSetGo(o,k[0],k[1],golab);return true;}
function pxPost(o,l,B,side,golab){const lx=(B.K.doorX||0)+side*(B.k==='capitol'?2.3:2.35),lz=B.hd+(B.k==='capitol'?2.3:1.95),w=bldWorld(B,lx,lz),f=bldWorld(B,lx,lz+7);
 if(plcNear(w.x,w.z,.6,o)||plcSolid(w.x,w.z,.22)||plcWet(w.x,w.z,.3))return false;l.place={x:w.x,z:w.z,face:{x:f.x,z:f.z}};vSetGo(o,w.x,w.z,golab);return true;}
NR.senator={go(o,l){l.ns='';if(Math.random()<.6&&pxStep(o,l,'going to the capitol'))return;twIdle(o,l,'reading the bills at home');},
 arrive(o,l){twStand(o,l,['talk','idle','fold'],l.ns==='home'?'reading the bills at home':pick(PX_SEN_OUT),24,40);},tick(){},done(o,l){o.lpose=null;}};
NR.aide={go(o,l){l.ns='';if(Math.random()<.55&&pxStep(o,l,'running an errand to the capitol'))return;twIdle(o,l,'resting at home');},
 arrive(o,l){twStand(o,l,['interact','idle','fold'],l.ns==='home'?'resting at home':pick(['waiting on the capitol steps with a message','looking for a senator who is hiding','carrying papers across to the capitol']),20,34);},tick(){},done(o,l){o.lpose=null;}};
NR.lobbyist={go(o,l){l.ns='';if(Math.random()<.78&&pxStep(o,l,'going to the capitol steps'))return;twIdle(o,l,'writing letters to senators at home');},
 arrive(o,l){twStand(o,l,['talk','idle','fold'],l.ns==='home'?'writing letters to senators at home':pick(PX_LOB),28,46);},tick(){},done(o,l){o.lpose=null;}};
NR.bodyguard={go(o,l){l.ns='';const L=[],R=pxHouse(),C=civCap();if(R)L.push([R,'house']);if(C)L.push([C,'cap']);if(L.length>1&&Math.random()<.5)L.reverse();
  for(const [B,ns] of L)for(const sd of (Math.random()<.5?[-1,1]:[1,-1]))if(pxPost(o,l,B,sd,ns==='house'?'going on watch at the '+PX_HOUSE:'going on watch at the capitol')){l.ns=ns;return;}
  twIdle(o,l,'resting between watches');},
 arrive(o,l){twStand(o,l,['fold','idle'],l.ns==='house'?'standing guard at the '+PX_HOUSE:l.ns==='cap'?'standing guard at the capitol door':'resting between watches',34,58);},tick(){},done(o,l){o.lpose=null;}};

/* ---------- the senate sits ---------- */
/* everyday bills: what is moved, what the mover says for it, what is said against it */
const PX_MOTION=[['a day of rest after every market day','One day. One day when nobody hammers anything.','And who feeds the animals on that day? The day itself?'],
 ['new lamps along the main path','People fall in that ditch every week. Lamps.','Lamps cost oil. Oil costs money. I have seen the books.'],
 ['a statue of the first settlers','They slept in the grass so that we could sleep in beds. Put them in stone.','Stone? We have people who need shoes.'],
 ['a fixed price for bread','Nobody should have to count coins for a loaf.','Tell the baker that. I will hold your coat.'],
 ['a feast every year on the day the village was founded','A village needs one day to be glad it exists.','We have feasts. We have nothing but feasts.'],
 ['a rule that the senate may not meet before breakfast','Nobody ever passed a good law hungry.','For once I have nothing against it. I will find something.'],
 ['a tax on very loud roosters','It is five in the morning and I am awake. Every day.','The rooster cannot pay. I asked.'],
 ['naming the bridge after the oldest person alive','Let them see their name on something while they can.','And when somebody older turns up? We repaint?'],
 ['a raise for the senators','The work is hard. The chairs are harder.','I would like it noted that I blushed.'],
 ['schoolbooks for every child, paid from the stores','A child with a book is a village with a future.','And a child with a hammer is a village with a roof.'],
 ['a ban on politics at the supper table','My family has not finished a meal in peace since the election.','Then what would we talk about? The soup?'],
 ['a night watch on the grain stores','Grain does not walk off by itself.','Mine did. I blame the mice.'],
 ['a bench outside every door for the old people','They built this place. They can at least sit down in it.','Then nobody will ever get past my mother without a conversation.'],
 ['a fine for leaving carts in the middle of the path','I walked into one last night. It was my own. The principle stands.','You want a law because you cannot see in the dark.']];
function pxMotion(E){const m=plMem(),S=E.sen,job=E.job,free=PKEYS.filter(k=>!(m.prom&&m.prom[k]));let pol=null,ti,say,pro,con;
 if(free.length&&Math.random()<.45){const k=pick(free),cur=m.pl[k]||0;let d=cur>=1?-1:cur<=-1?1:0;if(!d){let s=0;for(const o of S)s+=plPref(o,k);d=s>=0?1:-1;}pol={k,d,v:cur+d};}
 if(pol){const A=PAREA[pol.k],v=pol.v;ti=v?A.s[v][0]+' ('+A.n.toLowerCase()+')':'Back to how it was ('+A.n.toLowerCase()+')';say=v?A.s[v][1]:'the old way back, in '+A.n.toLowerCase();
  pro=v?pick(PL_PITCH[pol.k][v]):'It has gone far enough. Put it back the way it was.';con=v?pick(PL_PITCH[pol.k][-v]):'It was working. Leave it alone.';}
 else{const used=(m.laws||[]).map(w=>w.ti),L=PX_MOTION.filter(x=>!used.includes(pxCap(x[0]))),x=pick(L.length?L:PX_MOTION);ti=pxCap(x[0]);say=x[0];pro=x[1];con=x[2];}
 /* whoever wants it most moves it, whoever wants it least speaks against it, and the rest follow what they want and whom they like */
 const want=o=>pol?plPref(o,pol.k)*pol.d*1.5+(plHash(o.spec.name,ti+m.n)-.5)*.8:(plHash(o.spec.name,ti+m.n)-.4)*2.2;
 const R=S.map(o=>[o,want(o)]).sort((a,b)=>b[1]-a[1]),mover=R[0][0],opp=R[R.length-1][0];
 const like=o=>{try{return clamp(bondOf(o,mover)/60,-.5,.5);}catch(e){return 0;}};
 const V=R.map(([o,s])=>[o,o===mover?true:o===opp&&R.length>2?false:s+like(o)>0]),y=V.filter(v=>v[1]).length,n=V.length-y,ok=y>n;
 let veto=false;if(ok){if(job){const jp=plJobPlatform();veto=!!(pol&&pol.v&&jp[pol.k]&&jp[pol.k]!==pol.v);}else{const hh=plWho(m.head);veto=pol?!!hh&&plPref(hh,pol.k)*pol.d<-.3:plHash(m.head,ti+'veto'+m.n)<.12;}}
 E.mo={ti,pol,y,n,ok,veto};const c=E.h,Q=[[c,pick(['The senate is sitting.','Order. The senate is sitting.','Take your seats. We have work to do.']),2.8],[mover,'I put this to the senate: '+say+'.',4.2],[mover,pro,3.6]];
 if(opp!==mover)Q.push([opp,con,3.6]);Q.push([c,pick(['We vote.','Enough. We vote.','You have heard both. We vote.']),2]);
 for(const [o,a] of V)Q.push([o,a?pick(['Aye.','Aye.','For.','Yes.']):pick(['No.','No.','Against.','Nay.']),1.3]);
 const tl=pxCap(pxNum(y))+' to '+pxNum(n)+'. ';Q.push([c,!ok?tl+pick(['It does not pass.','It fails. Next time, perhaps.']):job?tl+'It passes. It goes to the big desk.':veto?tl+'It passes. But I will not put my name to it.':tl+pick(['It passes, and I will sign it.','It passes. I will sign it today.']),4]);
 E.q=Q;E.qi=0;}
function pxSit(o,E){o.target=null;o.g.position.x=o.__evS.x;o.g.position.z=o.__evS.z;o.g.rotation.y=Math.atan2(E.c.x-o.__evS.x,E.c.z-o.__evS.z);o._yawT=null;o.lifeAnim='sit';o.seated=true;o.__evSeat=1;o.__sy=.34;if(!o.__pxS){o.__pxS=1;PX.seat.push(o);}}
function pxStand(o){if(!o||!o.__pxS)return;o.__pxS=0;o.__evSeat=0;if(o.seated)o.seated=false;o.__sy=0;if(o.lifeAnim==='sit'||o.lifeAnim==='sitTalk')o.lifeAnim=null;}
/* with two senators or more, a council meeting is a sitting of the senate */
{const K=EVK.council,st=K.start,tk=K.tick,fn=K.finish;
 K.start=function(E,c,opts){let S=[];try{S=pxSenators().filter(civCan);}catch(e){}if(S.length<2)return st.call(K,E,c,opts);
  const B=civCap(),m=plMem();if(!B||!m.head)return false;let h=null;if(!m.job){h=plWho(m.head);if(!h||!civCan(h))return false;}
  const ctr=bldWorld(B,0,-.2),eta=o=>{const p=o.g.position;return Math.hypot(p.x-ctr.x,p.z-ctr.z)/Math.max(.6,strollV(o));};
  /* only those who can be at the table in about a minute are called; when that is too few of them, the sitting is put off for a little while */
  S=S.filter(o=>eta(o)<62).sort((a,b)=>eta(a)-eta(b));if(S.length<2||(h&&eta(h)>=70)){try{CIV.cmT=RT-CIV.gap+150;}catch(e){}return false;}
  S=S.slice(0,h?6:7);E.px=1;E.B=B;E.job=!h;E.h=h||S[0];E.sen=S;E.c={x:ctr.x,z:ctr.z};const L=B.K.spots.seat,P=h?[h,...S]:S;      // when the god's own man holds the office, one of the senators takes the chair
  for(const o of pxSenators()){const l=o.life;if(P.includes(o)||!l||l.act!=='bgo'||l.why!=='senate'||o.held||o.air)continue;try{npcLeave(o);if(o.seated)o.seated=false;l.stage='idle';l.act=null;l.wait=T+1;o.target=null;}catch(e){}}      // a senator who was reading at the table and is not part of this sitting leaves the seat to it
  PX.sit=E;P.forEach((o,i)=>{const w=bldWorld(B,L[i][0],L[i][1]);evOwn(E,o,o===E.h?'chairing the senate':'sitting in the senate');o.__evS=w;evGo(o,w.x,w.z);});
  let far=0;for(const o of E.parts)far=Math.max(far,eta(o));E.gT=clamp(far*1.5+14,30,95);E.inn=new Set();return true;};
 K.tick=function(E,dt){if(!E.px)return tk.call(K,E,dt);const h=E.h,m=plMem();if(!h.alive||!civCap()||!m.head||(!E.job&&m.head!==h.spec.name)){evEnd(E,true);return;}
  for(const o of E.parts){if(E.inn.has(o)||!o.alive||!evNear(o,o.__evS.x,o.__evS.z,.9))continue;E.inn.add(o);pxSit(o,E);}                                   // whoever is late keeps walking and sits down when they arrive
  if(E.phase==='gather'){if(!(E.inn.size===E.parts.length||(T-E.t>E.gT&&E.inn.has(h))||T-E.t>E.gT+15))return;
   /* the motion is put to the ones who came; with fewer than two of them, or an empty chair, there is no sitting today */
   const S2=E.sen.filter(o=>o.alive&&E.inn.has(o));if(E.job&&!E.inn.has(E.h)&&S2.length)E.h=S2[0];if(S2.length<2||!E.inn.has(E.h)){evEnd(E,true);return;}
   E.sen=S2;pxMotion(E);E.phase='talk';E.t=T;E.t0=T;E.nx=T+1.2;return;}                        // the talking gets its own time: a long walk to the capitol does not cut the vote short
  if(E.phase==='talk'&&T>=E.nx){if(E.sp&&E.sp.__pxS&&E.sp.lifeAnim==='sitTalk')E.sp.lifeAnim='sit';const q=E.q[E.qi++];if(!q){E.phase='end';E.said=1;E.t=T;return;}const o=q[0],in_=!!(o&&o.alive&&E.parts.includes(o)&&E.inn.has(o));
   if(in_){evSay(o,q[1],q[2]);o.lifeAnim='sitTalk';E.sp=o;}E.nx=T+(in_?q[2]+.6:.1);return;}
  if(E.phase==='end'&&T-E.t>1.6)evEnd(E);};
 K.finish=function(E){if(!E.px)return fn.call(K,E);const m=plMem(),q=E.mo;if(!q||!E.said)return;m.laws=Array.isArray(m.laws)?m.laws:[];m.laws.push({t:NOW(),ti:q.ti,y:q.y,n:q.n,ok:q.ok?1:0,veto:q.veto?1:0});if(m.laws.length>8)m.laws.splice(0,m.laws.length-8);
  if(q.ok&&!q.veto){if(q.pol){m.pl[q.pol.k]=q.pol.v;try{plApply();}catch(e){}}else m.ap=clamp(m.ap+1.5,4,95);}else if(q.veto)m.ap=clamp(m.ap-1.5,4,95);
  try{addNews('🏛️','The senate voted on "'+q.ti+'": '+pxNum(q.y)+' for, '+pxNum(q.n)+' against. '+(q.ok?(q.veto?(E.job?'It went against what '+plJobName()+' had promised, and was not signed.':m.head+' refused to sign it.'):'It is law now.'):'It did not pass.'));}catch(e){}
  try{for(const o of E.parts)if(o!==E.h&&o.alive&&E.h.alive)bondAdd(o,E.h,1);}catch(e){}CIV.log.push(['senate',E.parts.length,q.ok?1:0,q.veto?1:0]);saveSoon();};}
/* however a sitting ends, everybody gets up from their seat */
{const _ee=evEnd;evEnd=function(E,cancel){try{if(E&&E.px&&!E.over)for(const o of E.parts)pxStand(o);if(E&&PX.sit===E)PX.sit=null;}catch(e){}return _ee.apply(this,arguments);};}
{const _cc=civCouncil;civCouncil=function(){try{const S=pxSenators();if(S.length>=2)return S.slice(0,6);}catch(e){}return _cc.apply(this,arguments);};}

/* ---------- the President's House ---------- */
BK.residence={n:PX_HOUSE,i:'🏡',w:9,d:7,h:3,need:58,hill:1,col:'#e8e4da',doorW:1.6,doorH:2.25,about:'Whoever holds the office lives here with the family, for as long as the village keeps them in it. A white house with a porch, a flag on the roof and a guard by the door.',
 make(k,B){const wall='#f4f1ea',st='#fbf9f4',roof='#59646e',trim='#d8d2c4',hw=B.hw,hd=B.hd,h=3,I={s:5,c:'in'};
  bShell(k,B,wall,{door:'#2f4a3a',trim});bRoof(k,B,roof,1.5,{wall});bChimney(k,-3.1,-1.2,h+.5,1.6,trim);bChimney(k,3.1,-1.2,h+.5,1.6,trim);
  twPorch(k,B,[-3.4,-1.3,1.3,3.4],h,st,{dep:1.5});k.gable(4.4,.9,1.5,0,h+.16,hd+.75,st,{s:4});k.box(.9,.32,.05,0,h+.36,hd+1.52,BC.gold,{s:5,flat:1});
  for(const x of [-2.9,2.9])bWin(k,B,'f',x,1.2,.95,1.35,{box:1});for(const z of [-1.7,1.4]){bWin(k,B,'l',z,1.2,.9,1.3);bWin(k,B,'r',z,1.2,.9,1.3);}for(const x of [-2.6,2.6])bWin(k,B,'b',x,1.3,.9,1.1);
  bLantern(k,-1.2,2.45,hd+.1);bLantern(k,1.2,2.45,hd+.1);
  k.cyl(.035,.045,1.7,0,h+1.0,hd+.75,st,{s:5,seg:5});k.box(.8,.46,.03,.43,h+2.2,hd+.75,'#3f5f8a',{s:5,flat:1});k.box(.8,.11,.035,.43,h+2.4,hd+.75,BC.gold,{s:5,flat:1});      // the flag, over the porch
  bBed(k,-3.3,-2.2,'#3f5f8a',{w:1.5});for(const [x,c] of [[1.9,'#8a5a4a'],[2.85,'#5d7a5a'],[3.8,'#7a6a3a']])bBed(k,x,-2.4,c,{w:.75,len:1.5});bHearth(k,-.3,-hd+.42);
  bTable(k,-2.3,1.3,.62);for(const [x,z] of [[-3.15,1.3],[-1.45,1.3],[-2.3,2.15],[-2.3,.45]])bStool(k,x,z);
  k.box(1.5,.76,.7,3.3,0,1.45,'#5a4030',I);k.box(1.62,.06,.8,3.3,.76,1.45,BC.plank,I);k.box(.4,.04,.3,3.0,.83,1.45,BC.cream,I);bStool(k,3.3,.7);                                // the desk the work comes home to
  bShelf(k,hw-.34,-.25,1.2,1.9,Math.PI/2,['#8a2f3a','#3f5f8a','#b58a3a','#6a4a2a','#e8dfcf']);bRug(k,.6,.9,2.4,1.8,'#7a2f3a');k.box(.7,.7,.42,-4.0,0,.1,BC.post,I);},
 spots:{bed:[[-3.6,-1.4],[-3.0,-1.4],[1.9,-1.8],[2.85,-1.8],[3.8,-1.8]],sit:[[-3.15,1.3,-2.3,1.3],[-1.45,1.3,-2.3,1.3],[-2.3,2.15,-2.3,1.3],[-2.3,.45,-2.3,1.3]],work:[[3.3,.72,3.3,1.45]]}};
/* it is built as near the capitol as there is room: ring by ring outwards from it, the door turned towards it */
function pxSite(){const C=BLD.list.find(b=>b.k==='capitol'),K=BK.residence;if(!C)return null;const E8=Math.PI/8,lim=(LBIG?Math.min(WR,vilR()+48):WR)-3-Math.hypot(K.w,K.d)/2;let best=null,bs=-1e9;const kw=BLD.way,kt=BLD.tentOk,kh=BLD.hill;BLD.way=bldWayList();BLD.tentOk=false;BLD.hill=0;      // level ground only, and nobody's tent is moved for it; failing that, the usual search
 try{for(let r=17;r<=77&&!best;r+=4){const n=Math.round(r*1.1),a0=(hashStr('res'+C.id)%628)/100;for(let i=0;i<n;i++){const a=a0+i/n*TAU,x=+(C.x+Math.sin(a)*r).toFixed(1),z=+(C.z+Math.cos(a)*r).toFixed(1);if(Math.hypot(x,z)>lim)continue;
    const face=Math.atan2(C.x-x,C.z-z);for(const dr of [0,2*E8,-2*E8,4*E8,-4*E8]){const rot=Math.round((face+dr)/E8)*E8;if(!bldClear('residence',x,z,rot))continue;const f=bldFloorY(K,x,z,rot),s=-(f.hi-f.lo)*4-Math.abs(dr)*.8;if(s>bs){bs=s;best={x,z,rot:+rot.toFixed(3)};}break;}}}}
 catch(e){best=null;}finally{BLD.way=kw;BLD.tentOk=kt;BLD.hill=kh;}return best;}
{const _fs=bldFindSite;bldFindSite=function(kind){if(kind==='residence'){let at=null;try{at=pxSite();}catch(e){at=null;}if(at)return at;}return _fs.apply(this,arguments);};}
Object.assign(BK.residence,{want:c=>{try{const m=plMem();return c.has.capitol&&m.head&&c.n>=24?1.9+Math.min(1.4,c.n/80):0;}catch(e){return 0;}}});
if(!BLD_KINDS.includes('residence'))BLD_KINDS.push('residence');BLD_FOUND.residence=['senator','aide','clerk','judge','builder'];

/* who lives there. mem.pol.rs = {n: whose house it is now, b: the building, t: since when, was: {name: [x,z,the home they shared before] or 0}} */
function pxWho(){const m=plMem();return m.head?(m.job?PX_JOB:m.head):null;}
function pxRsName(rs){return rs.n===PX_JOB?plJobName():rs.n;}
/* a home whose family lives at the President's House for now is kept for them */
function pxKept(id){const rs=mem.pol&&mem.pol.rs;if(!rs||!rs.was)return false;const t='b'+id;for(const k in rs.was){const w=rs.was[k];if(w&&w[2]===t)return true;}return false;}
function pxSettled(o){return !!(o&&o.alive&&o.spec.home&&!lwIn(o)&&!o.held&&!o.air&&!o.carried&&!o.__ev&&!o.__story&&!(o.dying>0)&&!o.spec.visitor);}
/* the household that moves with them: the partner, and the children who live with them */
function pxKin(P,job){const out=[P],nm=[P.spec.name],q=P.spec.partner?people().find(o=>o!==P&&o.spec.name===P.spec.partner&&o.spec.partner===P.spec.name&&!isKid(o)&&pxSettled(o)):null;if(q){out.push(q);nm.push(q.spec.name);}
 const k0=rtnKey(P);
 for(const o of people()){if(out.length>=8)break;const s=o.spec,young=isKid(o);if(out.includes(o)||isBaby(o)||!(young||s.age_stage==='teen')||s.visitor||lwIn(o)||o.held||o.air)continue;
  if(nm.includes(s.homeShared)||(k0&&s.home&&rtnKey(o)===k0)||(young&&famParents(o).some(n=>nm.includes(n)))||(job&&young&&/^(son|daughter|child)$/i.test(s.relationship||'')))out.push(o);}
 return out;}
/* each one of the household who does not live there yet gets a bed: the grown ones the big bed, the children the small ones */
function pxBeds(R,fam,was){const beds=R.K.spots.bed,tag='b'+R.id,In=bldResidents(R);let ai=In.filter(o=>!isKid(o)&&o.spec.age_stage!=='teen').length,ki=In.length-ai,n=0;
 for(const o of fam){const s=o.spec;if(s.homeShared===tag)continue;const kid=isKid(o)||s.age_stage==='teen',b=kid?beds[2+Math.min(2,ki++)]:beds[Math.min(1,ai++)],w=bldWorld(R,b[0],b[1]);
  if(!(s.name in was))was[s.name]=s.home?[s.home.x,s.home.z,typeof s.homeShared==='string'?s.homeShared:0]:0;
  s.home={x:+w.x.toFixed(2),z:+w.z.toFixed(2)};s.homeShared=tag;s.homeV=2;o.__sy=0;o.__hrT=0;try{dropHome(o.id);}catch(e){}n++;}
 if(n){RTN.hT=0;RTN.jT=0;COL.t=-1;}return n;}
function pxMoveIn(R,P,D){const m=plMem(),was={},fam=pxKin(P,D===PX_JOB);pxBeds(R,fam,was);
 m.rs={n:D,b:R.id,t:NOW(),was};
 try{drama((D===PX_JOB?plJobName()+' and the family have':P.spec.name+(fam.length>1?' and the family have':' has'))+' moved into the '+PX_HOUSE+'.',true,'🏡');}catch(e){}
 PX.log.push([Math.round(T),'in',fam.length]);jbKeep();return fam;}
function pxMoveOut(R){const m=plMem(),rs=m.rs,was=(rs&&rs.was)||{};let n=0;
 for(const o of bldResidents(R)){const s=o.spec,w=was[s.name];let ok=false;
  if(w&&typeof w[2]==='string'){if(/^b\d+$/.test(w[2])){const B=BLD.byId.get(+w[2].slice(1));ok=!!(B&&B.stage>=5&&B.k==='home');}else if(/^o\d+$/.test(w[2]))ok=true;
   if(ok){s.home={x:w[0],z:w[1]};s.homeShared=w[2];s.homeV=2;if(w[2][0]==='o'){let ob=null;try{ob=ownHomeObj(o);}catch(e){}if(!ob)ok=false;}}}
  if(!ok){void(s.home=undefined);s.homeShared=false;s.homeV=0;}o.__sy=0;o.__hrT=0;n++;}                                    // no house of their own to go back to: a place is found for them as for anybody
 m.rs=null;RTN.hT=0;RTN.jT=0;COL.t=-1;PX.log.push([Math.round(T),'out',n]);jbKeep();return n;}
function pxHouseTick(){const m=plMem(),R=pxHouse();let rs=m.rs||null;
 if(!R){if(rs){m.rs=null;saveSoon();}return;}                                                      // the house is gone: whoever lived in it was put out with it, as from any building
 if(rs&&rs.b!==R.id)m.rs=rs=null;
 const D=pxWho();if(!D)return;                                                                     // the office is empty: whoever lives there stays until somebody holds it
 if(rs&&rs.n!==D){pxMoveOut(R);return;}                                                            // the old household out first; the new one comes at the next look
 if(rs){PX.fT=(PX.fT||0)+1;if(PX.fT%3)return;const P=D===PX_JOB?rtnSpouse():plWho(D);if(P&&P.spec.homeShared==='b'+R.id&&pxBeds(R,pxKin(P,D===PX_JOB).filter(o=>o===P||pxSettled(o)),rs.was))jbKeep();     // whoever of the household was away or busy on the day follows; so does a child, or somebody married since
  else if(P&&D===PX_JOB&&!Object.keys(rs.was).length&&P.spec.homeShared!=='b'+R.id&&pxSettled(P)){pxBeds(R,pxKin(P,true),rs.was);jbKeep();}return;}
 if(D===PX_JOB){const w=rtnSpouse();if(w){if(pxSettled(w))pxMoveIn(R,w,D);}else{m.rs={n:D,b:R.id,t:NOW(),was:{}};RTN.jT=0;try{drama(plJobName()+' has moved into the '+PX_HOUSE+'.',true,'🏡');}catch(e){}saveSoon();}return;}
 const P=plWho(D);if(P&&pxSettled(P))pxMoveIn(R,P,D);}
{const _mi=bldMoveIn;bldMoveIn=function(B){try{if(B&&B.k==='home'&&pxKept(B.id))return [];}catch(e){}return _mi.apply(this,arguments);};}
/* when the house itself goes (torn down, or lost), its household goes back to the home that was kept for it */
{const _ev=bldEvict;bldEvict=function(B){try{const rs=mem.pol&&mem.pol.rs;if(B&&B.k==='residence'&&rs&&rs.b===B.id)pxMoveOut(B);}catch(e){softErr('politics house',e);}return _ev.apply(this,arguments);};}
/* when the god's own man holds the office and has no wife or husband to follow, the house is his home all the same */
{const _jh=rtnJobHome;rtnJobHome=function(){const r=_jh.apply(this,arguments);try{const m=mem.pol;if(m&&m.job&&m.head&&m.rs&&m.rs.n===PX_JOB&&(!r||!r.w)){const R=pxHouse();if(R&&!(r&&r.k==='b'&&r.B===R))return RTN.jobAt={k:'b',B:R,w:null,x:R.x,z:R.z};}}catch(e){}return r;};}
/* a baby of the house has its crib between the big bed and the hearth, or between the hearth and the small beds */
{const _cp=cribPlan;cribPlan=function(b,P,cnt){const r=_cp.apply(this,arguments);try{const R=r&&String(r.key)[0]==='h'?pxHouse():null;if(R){const q=bldLocal(R,r.c.x,r.c.z);
    if(Math.abs(q[0])<R.hw+.6&&Math.abs(q[1])<R.hd+.6){const i=(+String(r.key).split(':').pop()||0)%2,c=bldWorld(R,i?1.0:-1.6,-2.55),d=bldWorld(R,i?.38:-.98,-2.45);return {c,d,rot:Math.atan2(R.sin,R.cos),hood:0,key:'b'+R.id+':'+i};}}}catch(e){}return r;};}

/* ---------- what the player reads ---------- */
{const _bi=bldInfo;bldInfo=function(B){const I=_bi.apply(this,arguments);try{if(!B||B.stage<5||!I||!Array.isArray(I.l))return I;const m=plMem();
   if(B.k==='residence'){const r=bldResidents(B).filter(o=>!isBaby(o)).map(o=>o.spec.name),job=m.rs&&m.rs.n===PX_JOB;
    I.l.splice(1,0,job?'Lives here: '+plJobName()+(r.length?', with '+r.join(', '):'')+'.':r.length?'Lives here: '+r.join(', ')+'.':m.head?'Whoever holds the office has not moved in yet.':'Empty: nobody holds the office.');}
   else if(B.k==='capitol'){const S=pxSenators(),w=(m.laws||[]).slice(-1)[0];if(S.length)I.l.splice(1,0,'The senate: '+pxNum(S.length)+' senators.'+(w?' Last vote: '+w.ti+', '+pxNum(w.y)+' to '+pxNum(w.n)+(w.ok?(w.veto?', passed but not signed.':', passed.'):', failed.'):''));}
   else if(B.k==='home'&&m.rs&&pxKept(B.id)){const t='Kept for '+pxRsName(m.rs)+'\'s family while they live at the '+PX_HOUSE+'.',i=I.l.indexOf('Nobody has moved in yet.');if(i>=0)I.l[i]=t;else I.l.push(t);}}catch(e){softErr('politics card',e);}return I;};}
{const _rv=renderVillage;renderVillage=function(){_rv.apply(this,arguments);try{if(VB_TAB!=='pol'||!civCap())return;const body=document.querySelector('#vbook #vbBody');if(!body)return;const m=plMem(),S=pxSenators(),R=pxHouse();let h='';
   const names=r=>people().filter(o=>o.spec.role===r).map(o=>o.spec.name);
   h+='<div class="smSec">The senate</div>'+(S.length?`<div class="plC"><div class="dim">${pxCap(pxNum(S.length))} senator${S.length>1?'s sit':' sits'} at the capitol: ${esc(S.map(o=>o.spec.name).join(', '))}</div></div>`:'<div class="vbTip">No senators yet. The capitol will find its people as the village grows.</div>');
   const L=(Array.isArray(m.laws)?m.laws:[]).slice(-5).reverse();if(L.length)h+=L.map(w=>`<div class="plP"><span>${w.ok?(w.veto?'✋':'📜'):'❌'}</span><div><b>${esc(w.ti)}</b><div class="dim">${w.y} for, ${w.n} against · ${w.ok?(w.veto?'passed, but not signed':'passed and signed'):'failed'} · ${esc(dur(NOW()-w.t))} ago</div></div></div>`).join('');
   const st=[['aide','📎 Aides'],['bodyguard','🕶️ Bodyguards'],['lobbyist','💼 Lobbyists']].map(([r,t])=>[t,names(r)]).filter(x=>x[1].length);
   if(st.length)h+='<div class="smSec">Around the '+esc(plT())+'</div>'+st.map(x=>`<div class="dim" style="padding:3px 0">${x[0]}: ${esc(x[1].join(', '))}</div>`).join('');
   if(R){const r=bldResidents(R).filter(o=>!isBaby(o)).map(o=>o.spec.name),job=m.rs&&m.rs.n===PX_JOB;h+='<div class="smSec">The '+esc(PX_HOUSE)+'</div><div class="dim" style="padding:3px 0">'+(job?'Lives there: '+esc(plJobName()+(r.length?', with '+r.join(', '):'')):r.length?'Lives there: '+esc(r.join(', ')):'Nobody lives there yet.')+'</div>';}
   body.insertAdjacentHTML('beforeend',h);}catch(e){softErr('politics menu',e);}};}
/* Job hears of the last vote for a few days */
{const _pb=plBrief;plBrief=function(){let s=_pb.apply(this,arguments);try{const m=mem.pol,w=m&&Array.isArray(m.laws)&&m.laws[m.laws.length-1];if(s&&w&&NOW()-w.t<3*864e5)s+=' The senate last voted on "'+w.ti+'": it '+(w.ok?(w.veto?'passed but was not signed':'passed and is law'):'failed')+'.';}catch(e){}return s;};}

/* ---------- once a second ---------- */
function pxTick(){if(RT<PX.t)return;PX.t=RT+1;
 for(let i=PX.seat.length-1;i>=0;i--){const o=PX.seat[i];if(!o.alive||!o.__ev||!o.__ev.px||o.__ev.over){pxStand(o);PX.seat.splice(i,1);}}if(PX.sit&&PX.sit.over)PX.sit=null;
 if(!running||S.dead||window.__NOAUTO)return;if(!PX.t0)PX.t0=RT;if(RT-PX.t0<16)return;let ok=true;try{ok=WORLDOK.ready&&!WORLDOK.loading;}catch(e){}if(!ok)return;
 if(RT>PX.rT){PX.rT=RT+5;try{pxHouseTick();}catch(e){softErr('politics house',e);}}
 if(!PX.hT)PX.hT=T+20;else if(T>PX.hT){PX.hT=T+Rn(14,24);try{pxHire();pxFirst();}catch(e){softErr('politics hire',e);}}}
/* an election that was decided while the game was closed: the old household is out and the new one in before anybody is seen, not a minute later in front of the player */
function pxOpens(){if(S.dead||window.__NOAUTO||SELFTEST.on||(typeof INC==='object'&&INC.on))return 0;const rs=mem.pol&&mem.pol.rs,D=pxWho();if(!rs||!D||rs.n===D||!pxHouse())return 0;pxHouseTick();pxHouseTick();return 1;}
{const _vt=vlLifeTick;vlLifeTick=function(dt){_vt.apply(this,arguments);try{pxTick();}catch(e){softErr('politics',e);}};}
setTimeout(()=>{try{Object.assign(window.__JOB,{PX,pxSenators,pxHire,pxHouse,pxHouseTick,pxMoveIn,pxMoveOut,pxKin,pxKept,pxWho,pxMotion,pxTick,plT:()=>plT()});}catch(e){}},0);
