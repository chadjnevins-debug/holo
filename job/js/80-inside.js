/* ================= behind closed walls =================
   Whoever is inside a closed house was drawn all the same, behind walls nobody can look through, and so were the tables and beds round them. On a phone that is work for nothing, and heat.
   Now somebody indoors is drawn when they can be seen: through the open door, or because the walls have faded (one looks at the house, or it stands in the way). The same goes for sleepers in a closed tent. ================= */
const BHD={km:{},lx:0,lz:0,on:true,K:/^(home|eat|shop|hosp|school|bake|barn|lib|court|capitol|tavern|church|bank|gym|college|cinema|hall|ware|factory|power|elec|office|bar|club|cabaret|residence|orphan|smith|tower)$/,S:new Map(),f:0,i:0,far:200,bad:0};
/* the eye, as the house sees it */
function bhdEye(B){if(B.__cf!==BHD.f){B.__cf=BHD.f;const c=camera.position,dx=c.x-B.x,dz=c.z-B.z;B.__cx=dx*B.cos-dz*B.sin;B.__cz=dx*B.sin+dz*B.cos;B.__cy=c.y-B.y;}return B;}
/* can a spot in the house be seen through its door? (with a step to spare on every side) */
function bhdDoor(B,lx,lz){bhdEye(B);const K=B.K,hd=B.hd,cx=B.__cx,cz=B.__cz;if(Math.abs(cx)<B.hw+.4&&Math.abs(cz)<hd+.4)return true;if(cz<=hd||(cx-lx)**2+(cz-lz)**2>BHD.far*BHD.far)return false;
 const t=clamp((hd-lz)/(cz-lz),0,1),nf=!!K.nofront;return Math.abs(lx+(cx-lx)*t-(nf?0:K.doorX||0))<(nf?B.hw:(K.doorW||1.5)/2)+.65&&B.__cy*t<(nf?K.h||2.5:K.doorH||2.02)+.3;}
/* are the walls shut? (they fade in a few steps; from the first one on everybody is there) */
function bhdHid(o){const B=o.__bhd;if(!B||!BHD.on)return false;if(B.K)return B.stage>=5&&!B.__cw&&!(B.cutA!=null&&B.cutA<1);const u=B.g&&B.g.userData;return !!u&&!(u.cutA!=null&&u.cutA<1);}
function bhdIn(A,p){const dx=p.x-A.x,dz=p.z-A.z,x=dx*A.cos-dz*A.sin,z=dx*A.sin+dz*A.cos;BHD.lx=x;BHD.lz=z;return Math.abs(x)<A.hw-.06&&z>-A.hd+.06&&z<A.hd-.1;}
function bhdKind(k){let v=BHD.km[k];if(v===undefined)v=BHD.km[k]=BHD.K.test(k);return v;}
const bhdLow=a=>a==='lie'||a==='sit'||a==='sitTalk'||a==='crouch';
function bhdOne(o){const p=o.g.position,B0=BHD.S.get(o);let B=null;
 if(o.alive&&!o.held&&!o.air&&!o.carried&&!(o.__rise&&o.__rise.f)){
  if(B0&&B0.stage>=5&&BLD.byId.get(B0.id)===B0&&bhdIn(B0,p))B=B0;else{const a=bldNear(p.x,p.z);if(a)for(let i=0;i<a.length;i++)if(a[i].stage>=5&&bhdKind(a[i].k)&&bhdIn(a[i],p)){B=a[i];break;}}}
 if(B){if(B!==B0)BHD.S.set(o,B);const h=bhdDoor(B,BHD.lx,BHD.lz)?null:B;if(o.__bhd!==h)o.__bhd=h;return;}
 if(B0)BHD.S.delete(o);let h=null;
 if(!o.moving&&bhdLow(o.lifeAnim)&&!o.held&&!o.air&&!o.carried&&o.spec.home){const r=homeRec(o);if(r&&r.g&&r.pos&&!(r.owner&&r.owner.spec&&r.owner.spec.wzd)){const F=r.f||1,q=o.lifeAnim==='lie'?.62*F:.42*F;if((p.x-r.pos.x)**2+(p.z-r.pos.z)**2<q*q)h=r;}}
 if(o.__bhd!==h&&(h||o.__bhd))o.__bhd=h;}
/* every picture: those indoors; of all the others a few at a time, for whoever has just come in */
function bhdTick(){BHD.f++;for(const o of BHD.S.keys()){if(!o.alive||!o.g||!o.g.parent){BHD.S.delete(o);o.__bhd=null;}else bhdOne(o);}
 const P=pplAll(),n=P.length;for(let j=Math.ceil(n/12);j>0;j--){BHD.i=BHD.i+1<n?BHD.i+1:0;const o=P[BHD.i];if(o&&o.g&&o.spec&&!BHD.S.has(o))bhdOne(o);}}
{const f=updObjects;updObjects=function(){try{bhdTick();}catch(e){if(++BHD.bad<3)softErr('behind walls',e);}return f.apply(this,arguments);};}
/* and the rooms: tables, beds and shelves of a house whose door looks the other way, or that is far off. A cot goes with the room it stands in */
function bhdRooms(){for(const B of BLD.list){if(!B.g||!B.parts||!BHD.K.test(B.k))continue;let see=true;
  if(BHD.on&&B.stage>=5&&!B.__cw&&!(B.cutA!=null&&B.cutA<1)){bhdEye(B);see=B.__cz>B.hd-.4&&B.__cx*B.__cx+B.__cz*B.__cz<BHD.far*BHD.far||Math.abs(B.__cx)<B.hw+.4&&Math.abs(B.__cz)<B.hd+.4;}
  if(see===!B.__inH)continue;B.__inH=!see;const tw=B.k==='tower',at=B.how==null?9:B.how;for(const m of B.parts){const U=m.userData;if(U.cls!=='in'||tw&&U.u>9.015)continue;const v=see&&at>=U.s-1e-6&&at<U.u;if(m.visible!==v)m.visible=v;}}
 if(SNS.cribs.size)for(const C of SNS.cribs.values()){if(!C.m||C.pl&&C.pl.rise)continue;const p=C.m.position,B=bldAt(p.x,p.z,0),v=!(B&&B.__inH);if(C.m.visible!==v)C.m.visible=v;}}
{const f=bldCut;bldCut=function(){const t=BLD.cutT,r=f.apply(this,arguments);if(BLD.cutT!==t)try{bhdRooms();}catch(e){if(++BHD.bad<3)softErr('closed rooms',e);}return r;};}
{const f=bldShow;bldShow=function(B){if(B)B.__inH=undefined;return f.apply(this,arguments);};}
/* nor is the little sign over their head */
{const f=vIconTick;vIconTick=function(o){if(o&&o.__bhd&&bhdHid(o)){if(o._ico)o._ico.visible=false;return;}return f.apply(this,arguments);};}
setTimeout(()=>{try{Object.assign(window.__JOB,{BHD,bhdHid,bhdDoor,bhdOne,bhdTick,bhdRooms});}catch(e){}},0);
