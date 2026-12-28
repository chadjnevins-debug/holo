/* ============================================================
   59 MORE OF A KIND: one school is enough for a hamlet. As the village grows it wants a second
   school, another restaurant, another shop, and builds them as slowly as it builds everything.
   Everybody goes to the one that suits them: near by, and not already full.
   ============================================================ */
/* kind: counted by grown-ups (n) or by children (k), one for every so many, and never more than */
const MR_PER={school:['k',24,5],play:['k',40,4],eat:['n',80,5],shop:['n',100,4],bake:['n',130,3],tavern:['n',110,4],gym:['n',130,3],lib:['n',150,3]};
const MR={o:null,t:0,load:new Map()};
function mrNeed(k,c){const q=MR_PER[k];return q?clamp(Math.ceil((q[0]==='k'?c.kids.length:c.n)/q[1]),1,q[2]):1;}
/* by hand there may be more than the village would think of */
function mrHand(k,c){return MR_PER[k]?Math.max(9,mrNeed(k,c)):1;}
{const f=bldCan;bldCan=function(kind,c){if(f.apply(this,arguments))return true;return !!MR_PER[kind]&&(c.has[kind]||0)+(c.act[kind]||0)<mrNeed(kind,c);};}
for(const k in MR_PER){const K=BK[k],w=K&&K.want;if(!w)continue;K.want=function(c){const v=w.apply(this,arguments),h=(c.has[k]||0)+(c.act[k]||0);return h?Math.min(2.2,v*.5):v;};}
/* the one that suits somebody: for a child near home, for the others near where they are; a full one counts as farther away */
function mrOf(kind,o){const L=bldDone(kind);if(L.length<2)return L[0]||null;if(RT>MR.t){MR.t=RT+3;MR.load.clear();for(const q of people()){const l=q.life;if(l&&l.act==='bgo'&&l.b!=null)MR.load.set(l.b,(MR.load.get(l.b)||0)+1);}}
 const p=isKid(o)&&o.spec.home?o.spec.home:o.g.position;let b=null,bs=1e9;for(const B of L){const s=Math.hypot(B.x-p.x,B.z-p.z)+Math.min(260,(MR.load.get(B.id)||0)*9);if(s<bs){bs=s;b=B;}}return b;}
{const f=bldOne;bldOne=function(kind){const o=MR.o;if(o&&MR_PER[kind]){const P=PS.own;if(P&&P.k===kind&&P.stage>=5)return P;const B=mrOf(kind,o);if(B)return B;}return f.apply(this,arguments);};}
{const w=f=>function(o){const was=MR.o;MR.o=o&&o.g&&o.spec?o:null;try{return f.apply(this,arguments);}finally{MR.o=was;}};npcPlan=w(npcPlan);npcStart=w(npcStart);vChoose=w(vChoose);}
