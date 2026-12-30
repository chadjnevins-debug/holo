/* ================= nobody snaps =================
   The village works in steps: somebody who has arrived is put on the chair, or turned to the table, from one picture to the next. Whoever is near enough to be seen is shown
   on the way there instead, for a moment: where they were in the last picture, gliding into where they are now. Only the picture knows of it: for everything else they are there already. */
const EZ={f:0,t:0,on:[],bad:0,n:0};
function ezOn(){const L=EZ.on;L.length=0;const dt=RT-EZ.t;EZ.t=RT;const f=++EZ.f;if(!(dt>0&&dt<.25)||(WATCH.speed||1)>1){EZ.f++;return 0;}
 const N=crwNow(),c=camera.position,yl=clamp(.35+12*dt,.6,1.6);
 for(let i=0;i<N.length;i++){const o=N[i];if(!o.person||o._crw||!o.model||!o.alive||!o.g.visible)continue;const g=o.g,p=g.position,cx=p.x-c.x,cz=p.z-c.z;if(cx*cx+cz*cz>1400)continue;
  const a=g.rotation.y;let h=o.__ez;if(!h){o.__ez={x:p.x,y:p.y,z:p.z,a,f,t:-9,D:0,dx:0,dy:0,dz:0,da:0,ax:0,ay:0,az:0};continue;}
  if(h.f===f-1&&!(o.held||o.air||o.carried||o.downT>0||o.dying>0||KS.riding===o||o.__sea)){const mx=p.x-h.x,my=p.y-h.y,mz=p.z-h.z,m2=mx*mx+mz*mz,da=wrapA(a-h.a),lim=Math.max(.13,(o.curSpeed||1.2)*(o._slow?Math.max(dt,.14):dt)*2+.05);
   const mv=(m2>lim*lim||my>.22||my<-.22)&&m2<3.6&&my<1.4&&my>-1.4,tn=da>yl||da<-yl;
   if(mv||tn){const k=ezK(h);h.dx*=k;h.dy*=k;h.dz*=k;h.da*=k;if(mv){h.dx-=mx;h.dy-=my;h.dz-=mz;}if(tn)h.da=wrapA(h.da-da);h.t=RT-dt;h.D=clamp(.2+.22*Math.sqrt(m2)+.11*Math.abs(h.da),.25,.65);EZ.n++;}}
  else h.t=-9;
  h.x=p.x;h.y=p.y;h.z=p.z;h.a=a;h.f=f;
  if(RT-h.t<h.D){const k=ezK(h);h.ax=h.dx*k;h.ay=h.dy*k;h.az=h.dz*k;p.x+=h.ax;p.y+=h.ay;p.z+=h.az;g.rotation.y=a+h.da*k;L.push(o);}}
 return L.length;}
function ezK(h){const u=(RT-h.t)/(h.D||1);if(!(u>=0&&u<1))return 0;return 1-u*u*(3-2*u);}
function ezOff(){const L=EZ.on;for(let i=0;i<L.length;i++){const o=L[i],h=o.__ez,p=o.g.position;p.x=h.x;p.y=h.y;p.z=h.z;o.g.rotation.y=h.a;}L.length=0;}
{const f=render;render=function(){if(EZ.bad>9||DRM.on)return f.apply(this,arguments);try{ezOn();}catch(e){EZ.bad++;softErr('ease',e);}try{return f.apply(this,arguments);}finally{ezOff();}};}
setTimeout(()=>{try{Object.assign(window.__JOB,{EZ,ezOn,ezOff});}catch(e){}},0);
