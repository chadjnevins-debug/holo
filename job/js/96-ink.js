/* ================= what a photograph shows of clothes and skin =================
   What is printed on somebody's chest, the cloth of a checked or a flowered shirt and what is tattooed on an arm used to be told in a few words and drawn again from those: "a star", "plaid".
   Now that place is looked up in the picture itself. The light and the folds are taken out, what is left is sorted into a few flat colours and written down as a small drawing made of letters:
   a stencil that is cut once, never a piece of the photograph.
   Everything in ikCore is done with plain numbers: it runs in the helper beside the game, where the face is measured too. */
const IK={pic:new Map(),bad:'',ms:0};
function ikCore(){
const IK_LIN=(()=>{const a=new Float32Array(256);for(let i=0;i<256;i++){const v=i/255;a[i]=v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4);}return a;})();
/* colours as the eye tells them apart: L light, A red against green, B yellow against blue. A shadow makes all three smaller by the same share */
function ikLab(r,g,b){const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);return [.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s];}
function ikRgb(L,a,b){const l=(L+.3963377774*a+.2158037573*b)**3,m=(L-.1055613458*a-.0638541728*b)**3,s=(L-.0894841775*a-1.291485548*b)**3;return [4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s];}
const ikHexLab=h=>ikLab(IK_LIN[parseInt(h.slice(1,3),16)],IK_LIN[parseInt(h.slice(3,5),16)],IK_LIN[parseInt(h.slice(5,7),16)]),ikByte=v=>{v=v<0?0:v>1?1:v;return Math.round(255*(v<=.0031308?v*12.92:1.055*Math.pow(v,1/2.4)-.055));},ikHex=c=>'#'+c.map(v=>ikByte(v).toString(16).padStart(2,'0')).join('');
function ikLabs(I){const n=I.w*I.h,L=new Float32Array(n),A=new Float32Array(n),B=new Float32Array(n),D=I.d;for(let i=0,k=0;i<n;i++,k+=4){const q=ikLab(IK_LIN[D[k]],IK_LIN[D[k+1]],IK_LIN[D[k+2]]);L[i]=Math.max(.02,q[0]);A[i]=q[1];B[i]=q[2];}return {w:I.w,h:I.h,L,A,B};}
const ikMid=(a,f)=>{if(!a.length)return 0;const b=Float32Array.from(a).sort();return b[Math.min(b.length-1,Math.floor(b.length*(f==null?.5:f)))];};
/* spread softly over r points each way (three times a running mean) */
function ikSoft(a,w,h,r){r=Math.max(1,Math.round(r));let s=Float32Array.from(a),t=new Float32Array(w*h);const k=1/(2*r+1);for(let p=0;p<3;p++){
  for(let y=0;y<h;y++){const o=y*w;let m=0;for(let x=-r;x<=r;x++)m+=s[o+Math.min(w-1,Math.max(0,x))];for(let x=0;x<w;x++){t[o+x]=m*k;m+=s[o+Math.min(w-1,x+r+1)]-s[o+Math.max(0,x-r)];}}
  for(let x=0;x<w;x++){let m=0;for(let y=-r;y<=r;y++)m+=t[x+w*Math.min(h-1,Math.max(0,y))];for(let y=0;y<h;y++){s[x+y*w]=m*k;m+=t[x+w*Math.min(h-1,y+r+1)]-t[x+w*Math.max(0,y-r)];}}}
 return s;}
/* the camera (and the saving of the picture) draws every edge out over two or three points, and a fine line never reaches its own colour: every point near an edge goes to the side it is nearer to */
function ikCrisp(Q,times){const {w,h}=Q,n=w*h;for(let t=0;t<(times||2);t++){const {L,A,B}=Q,P=new Float32Array(n),R=new Float32Array(n),S=new Float32Array(n);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,x0=x?-1:0,x1=x<w-1?1:0,y0=y?-1:0,y1=y<h-1?1:0;let a=0,b=0,c=0,k=0;for(let v=y0;v<=y1;v++)for(let u=x0;u<=x1;u++){const j=i+v*w+u;a+=L[j];b+=A[j];c+=B[j];k++;}a/=k;b/=k;c/=k;
   let p=i,pd=-1,q=i,qd=-1;for(let v=y0;v<=y1;v++)for(let u=x0;u<=x1;u++){const j=i+v*w+u,d=(L[j]-a)**2+2.25*((A[j]-b)**2+(B[j]-c)**2);if(d>pd){pd=d;p=j;}}for(let v=y0;v<=y1;v++)for(let u=x0;u<=x1;u++){const j=i+v*w+u,d=(L[j]-L[p])**2+2.25*((A[j]-A[p])**2+(B[j]-B[p])**2);if(d>qd){qd=d;q=j;}}
   let o=i;if(qd>.0081){const d=j=>(L[j]-L[i])**2+2.25*((A[j]-A[i])**2+(B[j]-B[i])**2);o=d(p)<d(q)?p:q;}P[i]=L[o];R[i]=A[o];S[i]=B[o];}Q.L=P;Q.A=R;Q.B=S;}return Q;}
/* the plain ground something is printed or drawn on (cloth, skin): its colour, and how light or dark the folds and the lamp make it from place to place.
   rim: how wide the strip along the edge is where only the ground is to be expected; hint: the colour it should have, as it looks in the picture */
function ikGround(Q,rim,hint,see){const {w,h}=Q,n=w*h,R=[],L=Float32Array.from(Q.L),A=Float32Array.from(Q.A),B=Float32Array.from(Q.B);const rx=Math.max(1,w*rim),ry=Math.max(1,h*rim);for(let y=0;y<h;y++)for(let x=0;x<w;x++)if((x<rx||x>=w-rx||y<ry||y>=h-ry)&&(!see||see[y*w+x]))R.push(y*w+x);if(R.length<30)return null;
 const near=(c,i)=>{const s=.045+.018/Math.max(.1,c[0]),d=Math.hypot(A[i]/L[i]-c[1]/c[0],B[i]/L[i]-c[2]/c[0])/s,l=Math.log(L[i]/c[0]);return Math.exp(-d*d*.5)*(l>-.55&&l<.4?1:0);},mid=I=>[ikMid(I.map(i=>L[i])),ikMid(I.map(i=>A[i])),ikMid(I.map(i=>B[i]))];
 let c=hint?hint.slice():null;const part=c0=>{let m=0;for(const i of R)m+=near(c0,i);return m/R.length;};
 // (nobody told, or what was told is not to be found there: the largest group of colours along the edge)
 if(!c||part(c)<.18){let b=0;const S=R.filter((_,k)=>k%Math.max(1,Math.floor(R.length/60))===0);for(const i of S){const q=[L[i],A[i],B[i]],v=part(q);if(v>b){b=v;c=q;}}if(!c)return null;}
 for(let t=0;t<4;t++){const I=R.filter(i=>near(c,i)>.45);if(I.length<12)break;c=mid(I);}
 // the light: first only what changes slowly, then once more from what now looks like the ground and nothing else
 const m=Math.max(w,h),W=new Float32Array(n),V=new Float32Array(n),D=new Float32Array(n);let F=null,s=0;for(const rs of [[.14,.4],[.03,.07,.16,.4]]){s=0;for(let i=0;i<n;i++){let k=see&&!see[i]?0:near(c,i);if(F){const d=Math.abs(Math.log(L[i]/c[0]/F[i]));k*=d<.1?1:d<.2?1-(d-.1)*10:0;}W[i]=k*k;V[i]=W[i]*L[i]/c[0];s+=W[i];}if(s<n*.03){if(F)break;return null;}
  const E=new Float32Array(n),C=new Float32Array(n);for(const r of rs){const a=ikSoft(W,w,h,m*r/1.7),b=ikSoft(V,w,h,m*r/1.7);for(let i=0;i<n;i++){const k=(1-C[i])*Math.min(1,a[i]/.35);if(a[i]>1e-4&&k>0){E[i]+=k*b[i]/a[i];C[i]+=k;}}}for(let i=0;i<n;i++){const f=C[i]>.02?E[i]/C[i]:1;E[i]=f<.4?.4:f>1.7?1.7:f;}F=E;}
 for(let i=0;i<n;i++){const g=F[i];Q.L[i]=L[i]/g;Q.A[i]=A[i]/g;Q.B[i]=B[i]/g;D[i]=Math.hypot(Q.L[i]-c[0],1.5*(Q.A[i]-c[1]),1.5*(Q.B[i]-c[2]));}const I=R.filter(i=>near(c,i)>.5),no=ikMid(I.map(i=>D[i]),.7);
 return {c,D,t:Math.min(.17,Math.max(.05,no*2.6)),ok:s/n,no};}
/* the few colours a drawing is made of. ground: what counts as "nothing there" (null: everything belongs to the drawing). gives the colours and which of them (1, 2, ...; 0: nothing) every point has */
function ikSort(Q,G,K,z){z=z||1;const {w,h,L,A,B}=Q,n=w*h,t=G?G.t:0,df=(i,c)=>{const x=L[i]-c[0],y=A[i]-c[1],z=B[i]-c[2];return x*x+2.25*(y*y+z*z);},dc=(a,b)=>Math.hypot(a[0]-b[0],1.5*(a[1]-b[1]),1.5*(a[2]-b[2]));
 // points in the middle of an area tell its colour; on the line between two areas the camera mixes them
 const calm=[],all=[];for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;if(G&&G.D[i]<t*1.15)continue;all.push(i);const g=Math.abs(L[i-1]-L[i+1])+Math.abs(L[i-w]-L[i+w])+1.5*(Math.abs(A[i-1]-A[i+1])+Math.abs(A[i-w]-A[i+w])+Math.abs(B[i-1]-B[i+1])+Math.abs(B[i-w]-B[i+w]));if(g<.075)calm.push(i);}
 if(all.length<n*.004)return null;let S=calm.length>all.length*.2?calm:all;{const s=Math.max(1,Math.floor(S.length/3500));S=S.filter((_,k)=>k%s===0);}
 const col=i=>[L[i],A[i],B[i]],m0=[ikMid(S.map(i=>L[i])),ikMid(S.map(i=>A[i])),ikMid(S.map(i=>B[i]))];let C=[];{let b=0,bd=1e9;for(const i of S){const d=df(i,m0);if(d<bd){bd=d;b=i;}}C.push(col(b));}
 while(C.length<K){let b=-1,bd=0;const E=S.map(i=>{let m=1e9;for(const c of C)m=Math.min(m,df(i,c));return m;});/* (the farthest, but not a single odd point: one that has company) */const o=E.map((e,k)=>k).sort((p,q)=>E[q]-E[p]);for(const k of o.slice(0,24)){let f=0;for(let j=0;j<S.length;j+=3)if(df(S[j],col(S[k]))<.0036)f++;if(f>S.length/3*.006){b=S[k];bd=E[k];break;}}if(b<0||bd<.0081*z*z)break;C.push(col(b));}
 let N=[];for(let t=0;t<10;t++){const s=C.map(()=>[0,0,0,0]);for(const i of S){let b=0,bd=1e9;for(let k=0;k<C.length;k++){const d=df(i,C[k]);if(d<bd){bd=d;b=k;}}const q=s[b];q[0]+=L[i];q[1]+=A[i];q[2]+=B[i];q[3]++;}C=C.map((c,k)=>s[k][3]?[s[k][0]/s[k][3],s[k][1]/s[k][3],s[k][2]/s[k][3]]:c);N=s.map(q=>q[3]);}
 // what is nearly the same is the same; what hardly occurs is left out
 for(;;){let b=null,bd=.085*z;for(let i=0;i<C.length;i++)for(let j=i+1;j<C.length;j++){const d=dc(C[i],C[j]);if(d<bd){bd=d;b=[i,j];}}if(!b)break;const [i,j]=b,s=N[i]+N[j]||1;C[i]=C[i].map((v,k)=>(v*N[i]+C[j][k]*N[j])/s);N[i]=s;C.splice(j,1);N.splice(j,1);}
 {const s=N.reduce((a,b)=>a+b,0);for(let k=C.length-1;k>=0;k--)if(C.length>1&&N[k]<s*.012){C.splice(k,1);N.splice(k,1);}}
 const put=()=>{const X=new Uint8Array(n);for(let i=0;i<n;i++){if(G&&G.D[i]<t)continue;let b=0,bd=G?df(i,G.c)*1.1:1e9;for(let k=0;k<C.length;k++){const d=df(i,C[k]);if(d<bd){bd=d;b=k+1;}}X[i]=b;}return X;};let X=put();
 // a colour found only as a thin seam between two others is no colour of its own: it is the two of them, mixed
 for(let r=0;r<3&&C.length>1;r++){const deep=C.map(()=>0),num=C.map(()=>0);for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x,k=X[i];if(!k)continue;num[k-1]++;if(X[i-1]===k&&X[i+1]===k&&X[i-w]===k&&X[i+w]===k)deep[k-1]++;}
  const P=(G?[G.c]:[]).concat(C);let out=-1,low=.34;for(let k=0;k<C.length;k++){const f=deep[k]/Math.max(1,num[k]);if(f>=low)continue;const c=C[k];let mix=false;for(let i=0;i<P.length&&!mix;i++)for(let j=i+1;j<P.length;j++){if(P[i]===c||P[j]===c)continue;const a=P[i],b=P[j],v=[0,1,2].map(q=>(b[q]-a[q])*(q?1.5:1)),u=[0,1,2].map(q=>(c[q]-a[q])*(q?1.5:1)),vv=v[0]*v[0]+v[1]*v[1]+v[2]*v[2],s=(u[0]*v[0]+u[1]*v[1]+u[2]*v[2])/vv;if(s<.12||s>.88)continue;if(Math.hypot(u[0]-s*v[0],u[1]-s*v[1],u[2]-s*v[2])<.075){mix=true;break;}}if(mix){low=f;out=k;}}
  if(out<0)break;C.splice(out,1);X=put();}
 return {C,X,w,h};}
/* single points and frayed edges away: every point goes with its neighbours, and crumbs smaller than s points vanish */
function ikTidy(X,w,h,s,rounds){const n=w*h;for(let r=0;r<(rounds==null?2:rounds);r++){const Y=X.slice(),c=new Uint8Array(16);for(let y=0;y<h;y++)for(let x=0;x<w;x++){c.fill(0);let b=X[y*w+x],m=0;for(let v=-1;v<2;v++)for(let u=-1;u<2;u++){const a=x+u,d=y+v;if(a<0||d<0||a>=w||d>=h)continue;c[X[d*w+a]]+=u&&v?2:u||v?3:5;}for(let k=0;k<16;k++)if(c[k]>m){m=c[k];b=k;}Y[y*w+x]=b;}X=Y;}
 const M=new Uint8Array(n),st=[];for(let i=0;i<n;i++){if(M[i])continue;const k=X[i],I=[i];M[i]=1;st.push(i);const near=new Uint32Array(16);while(st.length){const q=st.pop(),x=q%w;for(const [d,ok] of [[-1,x>0],[1,x<w-1],[-w,q>=w],[w,q<n-w]]){if(!ok)continue;const p=q+d;if(X[p]!==k){near[X[p]]++;continue;}if(!M[p]){M[p]=1;I.push(p);st.push(p);}}}
  if(I.length<s){let b=k,m=0;for(let j=0;j<16;j++)if(near[j]>m){m=near[j];b=j;}for(const p of I)X[p]=b;}}
 return X;}
function ikRim(X,w,h){let a=w,b=h,c=-1,d=-1;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(X[y*w+x]){if(x<a)a=x;if(x>c)c=x;if(y<b)b=y;if(y>d)d=y;}return c<0?null:[a,b,c+1,d+1];}
/* the drawing on a coarser sheet of gw x gh: in every square the colour that fills most of it */
/* (thin: fine lines count for more than the empty ground between them) */
function ikGrid(X,w,box,gw,gh,thin){const [x0,y0,x1,y1]=box,o=new Uint8Array(gw*gh),c=new Float32Array(16);for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){c.fill(0);const a=x0+(x1-x0)*i/gw,b=x0+(x1-x0)*(i+1)/gw,d=y0+(y1-y0)*j/gh,e=y0+(y1-y0)*(j+1)/gh;for(let y=Math.floor(d);y<e;y++)for(let x=Math.floor(a);x<b;x++)c[X[y*w+x]]+=(Math.min(x+1,b)-Math.max(x,a))*(Math.min(y+1,e)-Math.max(y,d));if(thin)c[0]*=.7;let m=0,k=0;for(let q=0;q<16;q++)if(c[q]>m){m=c[q];k=q;}o[j*gw+i]=k;}return o;}
/* written down: two signs for the width, two for the height, then either "as in the line above" for so many points, or a colour (0 to 7) for so many */
const IK_S='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_',IK_V=(()=>{const a=new Uint8Array(128).fill(255);for(let i=0;i<64;i++)a[IK_S.charCodeAt(i)]=i;return a;})();
function ikPack(X,w,h){let t='B'+IK_S[w>>6]+IK_S[w&63]+IK_S[h>>6]+IK_S[h&63];const n=w*h,up=i=>i<w?0:X[i-w];for(let i=0;i<n;){let a=0;while(i+a<n&&a<32&&X[i+a]===up(i+a))a++;let r=1;while(i+r<n&&X[i+r]===X[i]&&r<4)r++;if(a>=r){t+=IK_S[a-1];i+=a;}else{t+=IK_S[32+X[i]*4+r-1];i+=r;}}return t;}
function ikOpen(t){if(typeof t!=='string'||t[0]!=='B'||t.length<6)return null;const v=i=>{const c=t.charCodeAt(i),q=c<128?IK_V[c]:255;return q>63?0:q;},w=v(1)*64+v(2),h=v(3)*64+v(4),n=w*h;if(!(w>0&&h>0&&n<=65536))return null;const X=new Uint8Array(n);let p=0;for(let i=5;i<t.length&&p<n;i++){const q=v(i);if(q<32)for(let k=0;k<=q&&p<n;k++,p++)X[p]=p<w?0:X[p-w];else{const c=(q-32)>>2;for(let k=(q-32)&3;k>=0&&p<n;k--)X[p++]=c;}}return {w,h,X};}
/* the points of a drawing that hang together, each group with its middle and its size */
function ikParts(X,w,h){const n=w*h,M=new Int32Array(n),P=[],st=[];for(let i=0;i<n;i++){if(M[i]||!X[i])continue;const q={id:P.length+1,n:0,x:0,y:0,e:0};P.push(q);M[i]=q.id;st.push(i);while(st.length){const p=st.pop(),x=p%w,y=(p-x)/w;q.n++;q.x+=x;q.y+=y;if(x<2||y<2||x>w-3||y>h-3)q.e++;for(let v=-1;v<2;v++)for(let u=-1;u<2;u++){const a=x+u,b=y+v;if(a<0||b<0||a>=w||b>=h)continue;const o=b*w+a;if(X[o]&&!M[o]){M[o]=q.id;st.push(o);}}}q.x/=q.n;q.y/=q.n;}return {M,P};}
/* colours of the picture as they are in daylight: k says what the light did to each of the three. White that came out white stays white */
function ikTrue(C,k){return C.map(c=>{const q=ikRgb(c[0],c[1],c[2]).map((v,i)=>Math.max(0,v)*k[i]),m=Math.max(q[0],q[1],q[2],1e-4),n=Math.min(q[0],q[1],q[2]);if(m>.55&&n/m>.82){const a=Math.min(.9,m*1.12);return ikHex([a,a*(.5+.5*q[1]/q[0]),a*(.5+.5*q[2]/q[0])]);}return ikHex(m>.95?q.map(v=>v*.95/m):q);});}
/* written down with as many squares as fit into a line of letters that is not too long */
function ikWrite(X,w,box,cells,most,thin){const a=(box[2]-box[0])/(box[3]-box[1]);let gw=Math.min(128,Math.sqrt(cells*a),box[2]-box[0]),gh=gw/a;if(gh>128){gh=128;gw=gh*a;}for(let t=0;t<9;t++){const W=Math.max(3,Math.round(gw)),H=Math.max(3,Math.round(gh)),Y=ikTidy(ikGrid(X,w,box,W,H,thin),W,H,thin?3:t>2?4:2,t>1&&!thin?1:0),s=ikPack(Y,W,H);if(s.length<=most)return {m:s,X:Y,w:W,h:H};gw*=.84;gh*=.84;if(gw<10||gh<6)return null;}return null;}
/* only the colours that are still there, the most frequent first */
function ikFew(r,C){const n=new Array(C.length+1).fill(0);for(const v of r.X)n[v]++;const o=C.map((c,i)=>i+1).filter(i=>n[i]).sort((a,b)=>n[b]-n[a]),m=new Uint8Array(C.length+1);o.forEach((v,i)=>m[v]=i+1);const Y=r.X.map(v=>m[v]);return {m:ikPack(Y,r.w,r.h),C:o.map(i=>C[i-1]),w:r.w,h:r.h,X:Y,n:o.map(i=>n[i])};}
/* what is printed or drawn on a plain ground. I: that part of the picture ({w,h,d}), in: the told box inside it (parts of its width and height), hint: the colour of the ground (L, A, B) if it is known, k: the light,
   o: {K colours at most, cells, most letters, skin: 1 on skin}. gives the stencil, its colours and where exactly it is */
function ikPrint(I,into,hint,k,o){o=o||{};const Q=ikCrisp(ikLabs(I)),{w,h}=Q,rim=Math.max(.03,Math.min(into[0],into[1],1-into[2],1-into[3])*.85),G=ikGround(Q,rim,hint);if(!G||G.ok<.06)return null;const S=ikSort(Q,G,o.K||7);if(!S)return null;
 let X=ikTidy(S.X,w,h,Math.max(3,w*h*.00025));
 // sleeves, hands, a jacket, the background: what lies mostly beside the told place, or runs out of the picture, is not part of it
 const bx=(into[2]-into[0])*.1,by=(into[3]-into[1])*.1,A=[(into[0]-bx)*w,(into[1]-by)*h,(into[2]+bx)*w,(into[3]+by)*h],{M,P}=ikParts(X,w,h),inn=new Float32Array(P.length+1);for(let i=0;i<X.length;i++)if(M[i]){const x=i%w,y=(i-x)/w;if(x>=A[0]&&x<A[2]&&y>=A[1]&&y<A[3])inn[M[i]]++;}
 const big=Math.max(0,...P.map(p=>inn[p.id]));if(!big)return null;for(const p of P)p.no=inn[p.id]<p.n*.55||p.e>p.n*.06+6&&inn[p.id]<p.n*.85||p.n<big*.0015;for(let i=0;i<X.length;i++)if(M[i]&&P[M[i]-1].no)X[i]=0;
 let box=ikRim(X,w,h);if(!box)return null;let n=0;for(const v of X)if(v)n++;const fill=n/((box[2]-box[0])*(box[3]-box[1]));if(n<w*h*.004||box[2]-box[0]<5||box[3]-box[1]<4)return null;
 const r=ikWrite(X,w,box,o.cells||4096,o.most||1800);if(!r)return null;const f=ikFew(r,S.C);if(!f.C.length)return null;
 return {m:f.m,k:ikTrue(f.C,k||[1,1,1]),C:f.C,box:[box[0]/w,box[1]/h,box[2]/w,box[3]/h],fill,w:f.w,h:f.h,c:G.c,t:G.t,X:f.X};}
/* slow changes of the light taken out of a cloth that is patterned all over (s: how slow, as a part of the picture) */
function ikEven(Q,s){const {w,h,L,A,B}=Q,F=ikSoft(L,w,h,Math.max(w,h)*s/1.7);let m=0;for(const v of L)m+=v;m/=L.length;for(let i=0;i<w*h;i++){const g=Math.max(.45,Math.min(1.9,F[i]/m));L[i]/=g;A[i]/=g;B[i]/=g;}return Q;}
/* the picture read in lines that lean by a: the middle colour of every line, one line each point */
function ikLines(Q,a,mean){const {w,h,L,A,B}=Q,s=Math.sin(a),c=Math.cos(a),n=Math.floor(Math.min(w,h)*.92),P=[];for(let t=0;t<n;t++){const l=[],p=[],q=[];const o=t-(n-1)/2;for(let v=-n/2+.5;v<n/2;v++){const x=Math.round(w/2+v*c-o*s-.5),y=Math.round(h/2+v*s+o*c-.5);if(x<0||y<0||x>=w||y>=h)continue;const i=y*w+x;l.push(L[i]);p.push(A[i]);q.push(B[i]);}const f=mean?z=>z.reduce((u,v)=>u+v,0)/Math.max(1,z.length):ikMid;P.push([f(l),f(p),f(q)]);}return P;}
/* the same along lines that are bent, as they are over a belly or a shoulder: read in short strips side by side, and every strip is pushed (and stretched a little) until it lies on the one before */
function ikBent(Q,a,mean){const {w,h,L,A,B}=Q,s=Math.sin(a),c=Math.cos(a),n=Math.floor(Math.min(w,h)*.92),S=Math.max(3,Math.min(13,2*Math.round(n/26)+1)),R=[];
 for(let k=0;k<S;k++){const P=new Float32Array(n*3),W=new Uint8Array(n),m=[0,0,0];let N=0;for(let t=0;t<n;t++){const o=t-(n-1)/2,l=[],p=[],q=[];for(let v=Math.ceil(-n/2+n*k/S)+.5;v<-n/2+n*(k+1)/S;v++){const x=Math.round(w/2+v*c-o*s-.5),y=Math.round(h/2+v*s+o*c-.5);if(x<0||y<0||x>=w||y>=h)continue;const i=y*w+x;l.push(L[i]);p.push(A[i]);q.push(B[i]);}if(l.length<3)continue;const f=mean?z=>z.reduce((u,v)=>u+v,0)/z.length:ikMid;P[t*3]=f(l);P[t*3+1]=f(p);P[t*3+2]=f(q);W[t]=1;N++;for(let j=0;j<3;j++)m[j]+=P[t*3+j];}
  for(let j=0;j<3;j++)m[j]/=Math.max(1,N);for(let t=0;t<n;t++)if(W[t])for(let j=0;j<3;j++)P[t*3+j]-=m[j];R.push({P,W,m,N,d:0,e:0});}
 // what strip r has where line t of the middle one is
 const at=(r,t,d,e,j)=>{const u=t+d+e*(t-n/2),i=Math.floor(u),f=u-i;if(i<0||i+1>=n||!r.W[i]||!r.W[i+1])return NaN;return r.P[i*3+j]*(1-f)+r.P[i*3+3+j]*f;},V=new Float32Array(n*3),Z=new Float32Array(n);
 const put=(r,g)=>{for(let t=0;t<n;t++){const v=at(r,t,r.d,r.e,0);if(v!==v)continue;V[t*3]+=g*v;V[t*3+1]+=g*at(r,t,r.d,r.e,1);V[t*3+2]+=g*at(r,t,r.d,r.e,2);Z[t]+=g;}};
 const like=(r,d,e)=>{let x=0,y=0,z=0,q=0;for(let t=0;t<n;t++){if(Z[t]<=0)continue;const v=at(r,t,d,e,0);if(v!==v)continue;q++;for(let j=0;j<3;j++){const u=(j?1.5:1)*V[t*3+j]/Z[t],o=(j?1.5:1)*(j?at(r,t,d,e,j):v);x+=u*o;y+=u*u;z+=o*o;}}return q<n*.45?-1:x/Math.sqrt(y*z+1e-9);};
 const seek=(r,d0,e0,m,st)=>{let b=-2;for(let e=-2;e<3;e++)for(let d=-m;d<=m;d+=st){const q=like(r,d0+d,e0+e*.016)-Math.abs(d)*.004-Math.abs(e)*.006;if(q>b){b=q;r.d=d0+d;r.e=e0+e*.016;}}const D=r.d;for(const d of [-.5*st,.5*st]){const q=like(r,D+d,r.e)-Math.abs(D+d-d0)*.004;if(q>b){b=q;r.d=D+d;}}r.q=b;};
 const M=S>>1,m=Math.max(2,Math.round(n/S*.34));put(R[M],1);for(let i=1;i<=M;i++)for(const g of [1,-1]){const r=R[M+g*i],p=R[M+g*(i-1)],b=i>1?R[M+g*(i-2)]:p;if(r.N<n*.5){r.d=p.d;r.e=p.e;r.q=-1;continue;}seek(r,p.d+(p.d-b.d)*.7,p.e,m,1);put(r,1);}
 for(const r of R)if(r.q!==-1&&r!==R[M]){put(r,-1);seek(r,r.d,r.e,2,.5);put(r,1);}
 const g=[0,1,2].map(j=>{let x=0,y=0;for(const r of R){x+=r.m[j]*r.N;y+=r.N;}return x/Math.max(1,y);}),O=[];/* (the middle one of the strips: buttons and pockets do not count) */for(let t=0;t<n;t++){const q=[[],[],[]];for(const r of R){const v=at(r,t,r.d,r.e,0);if(v===v){q[0].push(v);q[1].push(at(r,t,r.d,r.e,1));q[2].push(at(r,t,r.d,r.e,2));}}O.push(q.map((z,j)=>g[j]+(z.length?(z.sort((u,v)=>u-v),z.length&1?z[z.length>>1]:(z[z.length>>1]+z[(z.length>>1)-1])/2):0)));}return O;}
const ikVar=P=>{const m=[0,1,2].map(k=>P.reduce((s,p)=>s+p[k],0)/P.length);let v=0;for(const p of P)v+=(p[0]-m[0])**2+2.25*((p[1]-m[1])**2+(p[2]-m[2])**2);return v/P.length;};
/* after how many points does it start again? 0: never, or it cannot be told */
function ikAgain(P){const n=P.length,m=[0,1,2].map(k=>P.reduce((s,p)=>s+p[k],0)/n),D=P.map(p=>[p[0]-m[0],1.5*(p[1]-m[1]),1.5*(p[2]-m[2])]),R=[];for(let l=0;l<n*.62;l++){let s=0,a=0,b=0;for(let i=0;i+l<n;i++){for(let k=0;k<3;k++){s+=D[i][k]*D[i+l][k];a+=D[i][k]**2;b+=D[i+l][k]**2;}}R.push(s/(Math.sqrt(a*b)+1e-9));}
 let z=1;while(z<R.length&&R[z]>.1)z++;let best=0,bl=0;for(let l=z;l<R.length-1;l++)if(R[l]>=R[l-1]&&R[l]>=R[l+1]&&R[l]>best){best=R[l];bl=l;}if(best<.3||bl<3)return 0;for(let l=z;l<bl;l++)if(R[l]>=R[l-1]&&R[l]>=R[l+1]&&R[l]>best*.86){bl=l;best=R[l];break;}
 // (to a fraction of a point, or many repeats drift apart)
 const a=R[bl-1],b=R[bl],c=R[bl+1],d=a-2*b+c;return bl+(d<0?Math.max(-.5,Math.min(.5,(a-c)/(2*d))):0);}
/* one repeat, made out of all of them: N steps. (a large one is taken as it lies in the picture, cut where nothing changes: over a body the repeats are not all of one width) */
function ikFold(P,T,N){const s=[],n=P.length;let t0=0,t1=n;if(T>=20&&n>T*1.1){const e=Math.round(T),df=(a,b)=>Math.abs(a[0]-b[0])+1.5*(Math.abs(a[1]-b[1])+Math.abs(a[2]-b[2]));let b=1e9;for(let i=1;i+e<n-1;i++){const q=df(P[i],P[i+e])+df(P[i-1],P[i+1])+df(P[i+e-1],P[i+e+1])+.12*Math.abs(i-(n-e)/2)/n;if(q<b){b=q;t0=i;}}t1=t0+e;}for(let i=0;i<N;i++)s.push([[],[],[]]);P.forEach((p,i)=>{if(i<t0||i>=t1)return;const k=Math.floor(((i/T)%1)*N)%N;for(let j=0;j<3;j++)s[k][j].push(p[j]);});const R=s.map(q=>q[0].length?q.map(z=>ikMid(z)):null);for(let i=0;i<N;i++)if(!R[i]){let a=1;while(a<N&&!R[(i+a)%N])a++;R[i]=(R[(i+a)%N]||[.5,0,0]).slice();}return R;}
/* the colours of some lines sorted into a few. gives the colours and a sign for each line */
function ikFewLines(Ls,K){const n=Math.max(...Ls.map(l=>l.length)),w=n,h=Ls.length*5,Q={w,h,L:new Float32Array(w*h),A:new Float32Array(w*h),B:new Float32Array(w*h)};Ls.forEach((l,r)=>{for(let v=0;v<5;v++)for(let i=0;i<n;i++){const p=l[Math.min(l.length-1,i)],o=(r*5+v)*w+i;Q.L[o]=p[0]*.75;Q.A[o]=p[1]*1.35;Q.B[o]=p[2]*1.35;}});const S=ikSort(Q,null,K,.8);/* (light and shade change how bright a line is, hardly its hue) */if(!S)return null;S.C=S.C.map(c=>[c[0]/.75,c[1]/1.35,c[2]/1.35]);return {C:S.C,T:Ls.map((l,r)=>{let t='';for(let i=0;i<l.length;i++)t+=IK_S[26+Math.max(0,S.X[(r*5+2)*w+i]-1)];return t;})};}
/* stripes and checks: which way they run, after how many centimetres they begin again, and the colours one after another. px: metres a point, kind: 'stripes' | 'plaid' | 'check' */
function ikWeave(Q,px,kind){ikCrisp(Q,1);ikEven(Q,.3);const two=kind!=='stripes',deg=Math.PI/180;let ba=0,bv=-1;for(let a=two?-44:-90;a<(two?46:90);a+=two?4:5){const v=ikVar(ikLines(Q,a*deg,1))+(two?ikVar(ikLines(Q,(a+90)*deg,1)):0);if(v>bv){bv=v;ba=a;}}
 for(const s of [2,1]){for(const a of [ba-s,ba+s]){const v=ikVar(ikLines(Q,a*deg,1))+(two?ikVar(ikLines(Q,(a+90)*deg,1)):0);if(v>bv){bv=v;ba=a;}}}
 const tot=(()=>{const P=[];for(let i=0;i<Q.L.length;i+=3)P.push([Q.L[i],Q.A[i],Q.B[i]]);return ikVar(P);})(),part0=bv/Math.max(1e-6,tot);if(part0<.06||bv<.00012)return null;let part=0,sum=0;
 const mk=a=>{const P=ikBent(Q,a*deg,two);sum+=ikVar(P);if(!two)return P;const m=[0,1,2].map(k=>P.reduce((s,p)=>s+p[k],0)/P.length);/* (threads of both ways lie over each other: a line shows only half of its own colour) */return P.map(p=>[Math.max(.03,Math.min(1,2*p[0]-m[0])),2*p[1]-m[1],2*p[2]-m[2]]);};
 let Y=mk(ba),X=two?mk(ba+90):null;part=sum/Math.max(1e-6,tot);if(part<(two?.22:.2)||sum<.0004)return null;let T=ikAgain(Y),U=two?ikAgain(X):0;
 /* (nearly every checked cloth has the same bars both ways: where one way cannot be made out, the other tells it) */if(two){const y=ikVar(Y),x=ikVar(X);if(!T&&!U)return null;if(!U||x<y*.3){X=Y;U=T=T||U;}else if(!T||y<x*.3){Y=X;T=U;}else if(Math.abs(Math.log(T/U))<.3)T=U=(T+U)/2;}if(!T)return {a:ba,P:Y,part};
 const N=v=>Math.max(8,Math.min(48,Math.round(v*px/.0022),Math.round(v*1.2))),Ls=two?[ikFold(Y,T,N(T)),ikFold(X,U,N(U))]:[ikFold(Y,T,N(T))];
 // (lines that are bent in the picture run into each other and come out paler than they are: as light and as dark as the cloth really is)
 {const lo=Ls.map(l=>Math.min(...l.map(p=>p[0]))),hi=Ls.map(l=>Math.max(...l.map(p=>p[0]))),a=two?(lo[0]+lo[1])/2:lo[0],b=two?(hi[0]+hi[1])/2:hi[0],q=Math.max(1,Math.min(2.2,(ikMid(Q.L,.95)-ikMid(Q.L,.05))/Math.max(.02,b-a)));if(q>1.04){const A=Ls.flat(),m=[0,1,2].map(k=>A.reduce((s,p)=>s+p[k],0)/A.length);for(const l of Ls)for(const p of l)for(let k=0;k<3;k++)p[k]=k?m[k]+(p[k]-m[k])*q:Math.max(.03,Math.min(1,m[k]+(p[k]-m[k])*q));}}
 const f=ikFewLines(Ls,two?6:5);if(!f||f.C.length<2&&!two)return null;
 return {a:ba,C:f.C,y:f.T[0],x:two?f.T[1]:'',p:T*px,q:two?U*px:0,o:(Y.length-1)/2*px,part};}
/* flowers, camouflage, whatever covers a cloth without any order: a piece of it as large as a hand, sorted into a few colours */
function ikTile(Q,px,K){ikCrisp(Q);ikEven(Q,.45);const {w,h,L,A,B}=Q,m=Math.min(w,h),s=Math.max(8,Math.min(Math.round(m*.8),Math.round(.2/px))),o=Math.max(2,Math.min(m-s,Math.round(s*.3))),e=s+o,x0=(w-e)>>1,y0=(h-e)>>1,S=ikSort(Q,null,K||6);if(!S||S.C.length<2)return null;const X=ikTidy(S.X,w,h,Math.max(3,s*s*.0006),1);
 // it has to go on without a seam: the last lines beyond its edge lie over the first ones, cut along the way on which both are most alike
 const at=(i,j)=>(y0+j)*w+x0+i,far=(a,b)=>Math.abs(L[a]-L[b])+1.5*(Math.abs(A[a]-A[b])+Math.abs(B[a]-B[b]))+(X[a]===X[b]?0:.06),way=(n,cost)=>{const D=new Float32Array(n*o),T=new Int16Array(n*o);for(let r=0;r<n;r++)for(let c=0;c<o;c++){let b=0,k=c;if(r){b=1e9;for(let d=-1;d<2;d++){const q=c+d;if(q>=0&&q<o&&D[(r-1)*o+q]+(d?.004:0)<b){b=D[(r-1)*o+q]+(d?.004:0);k=q;}}}D[r*o+c]=b+cost(r,c);T[r*o+c]=k;}let c=0;for(let q=1;q<o;q++)if(D[(n-1)*o+q]<D[(n-1)*o+c])c=q;const W=new Int16Array(n);for(let r=n-1;r>=0;r--){W[r]=c;c=T[r*o+c];}return W;};
 const V=way(e,(r,c)=>far(at(c,r),at(c+s,r))),I=new Int32Array(s*e);for(let j=0;j<e;j++)for(let i=0;i<s;i++)I[j*s+i]=at(i<V[j]?i+s:i,j);const H=way(s,(r,c)=>far(I[c*s+r],I[(c+s)*s+r])),Y0=new Uint8Array(s*s);for(let j=0;j<s;j++)for(let i=0;i<s;i++)Y0[j*s+i]=X[I[(j<H[i]?j+s:j)*s+i]];
 const r=ikWrite(Y0,s,[0,0,s,s],3136,1900);if(!r)return null;const f=ikFew(r,S.C);if(f.C.length<2)return null;
 const Y=f.X.map(v=>v-1);return {m:ikPack(Y,f.w,f.h),C:f.C,s:s*px,n:f.n};}
/* how far apart two colours are, where light and shade count for little */
const ikFar=(l,a,b,q)=>{const f=Math.max(.5,Math.min(1.3,l/q[0]));return Math.hypot(.3*(l-q[0]),1.5*(a-q[1]*f),1.5*(b-q[2]*f));};
/* the few colours that make up most of these points */
function ikHues(Q,R,K){const {L,A,B}=Q,all=R.length,P=[],d=(i,q)=>Math.hypot(L[i]-q[0],1.5*(A[i]-q[1]),1.5*(B[i]-q[2]));for(let k=0;k<K&&R.length>all*.07&&R.length>5;k++){let b=0,q=null;for(let j=0;j<R.length;j+=Math.max(1,Math.floor(R.length/24))){const i=R[j],v=[L[i],A[i],B[i]];let m=0;for(let u=0;u<R.length;u+=7)if(d(R[u],v)<.07)m++;if(m>b){b=m;q=v;}}if(!q)break;const I=R.filter(i=>d(i,q)<.08);P.push([ikMid(I.map(i=>L[i])),ikMid(I.map(i=>A[i])),ikMid(I.map(i=>B[i]))]);R=R.filter(i=>d(i,q)>=.08);}return P;}
/* where the arm or the leg is that runs down through the middle of the picture, line by line: {c: its middle, r: half its width}. r: how wide it should be (half of it), c: the skin, not: colours that are known to be cloth. Its edge is where the picture turns from skin to what lies at the far left and right */
function ikLimb(Q,r,c,not){const {w,h,L,A,B}=Q,m=(w-1)/2,o={c:new Float32Array(h).fill(m),r:new Float32Array(h).fill(r)};if(!c||r<5)return o;const J=Math.max(1,Math.min(6,Math.floor(h/9))),E=[null,null];
 for(const s of [0,1]){const d=s?1:-1,R=[];for(let y=0;y<h;y++)for(let k=Math.round(r*1.4);k<=r*2;k++){const x=Math.round(m+d*k);if(x>=0&&x<w)R.push(y*w+x);}if(R.length<h*2)continue;const P=ikHues(Q,R,4).concat(not||[]).filter(q=>ikFar(q[0],q[1],q[2],c)>.045||Math.abs(Math.log(q[0]/c[0]))>.6);if(!P.length)continue;
  const e=[];for(let j=0;j<J;j++){const y0=Math.floor(h*j/J),y1=Math.floor(h*(j+1)/J),F=[],x0=Math.round(r*.3),x1=Math.round(Math.min(r*1.9,m));for(let k=x0;k<=x1;k++){const x=Math.round(m+d*k);let n=0;for(let y=y0;y<y1;y++){const i=y*w+x;let b=1e9;for(const q of P)b=Math.min(b,Math.hypot(.6*(L[i]-q[0]),1.5*(A[i]-q[1]),1.5*(B[i]-q[2])));if(b<ikFar(L[i],A[i],B[i],c))n++;}F.push(n/(y1-y0)-.5);}
   // (the place that parts them best)
   let sum=F.reduce((a,b)=>a+b,0),best=-1e9,at=-1;for(let k=0;k<F.length;k++){if(sum>best){best=sum;at=k;}sum-=2*F[k];}if(at>1&&at<F.length-2)e.push([(y0+y1)/2,x0+at-.5]);}
  if(e.length<Math.max(1,J*.4))continue;const sl=[];for(let i=0;i<e.length;i++)for(let j=i+1;j<e.length;j++)sl.push((e[j][1]-e[i][1])/(e[j][0]-e[i][0]));const k=sl.length>2?Math.max(-.3,Math.min(.3,ikMid(sl))):0,z=ikMid(e.map(p=>p[1]-k*p[0]));E[s]=y=>z+k*y;}
 if(!E[0]&&!E[1])return o;for(let y=0;y<h;y++){let a=E[0]?E[0](y):null,b=E[1]?E[1](y):null;if(a==null)a=2*r-b;if(b==null)b=2*r-a;const q=(a+b)/2;if(q<r*.5||q>r*1.7)continue;o.r[y]=q;o.c[y]=m+(b-a)/2;}return o;}
/* what of a piece of the picture does not belong to the skin but lies beside it and runs into it from there: the wall, a sleeve, a dress. l: the limb (or null), c: the skin, not: colours that are known to be cloth */
function ikBeside(Q,l,c,not){const {w,h,L,A,B}=Q,n=w*h,O=new Uint8Array(n);if(!c)return O;const apart=q=>ikFar(q[0],q[1],q[2],c)>.085,far=i=>{const x=i%w,y=(i-x)/w;return l?Math.abs(x-l.c[y])>l.r[y]*1.08:x<2||y<2||x>=w-2||y>=h-2;},R=[];if(l)for(let i=0;i<n;i++)if(far(i))R.push(i);const P=(R.length>n*.02?ikHues(Q,R,5):[]).concat(not||[]).filter(apart);
 if(!P.length)return O;const is=i=>{let m=1e9;for(const q of P)m=Math.min(m,Math.hypot(L[i]-q[0],1.5*(A[i]-q[1]),1.5*(B[i]-q[2])));return m<.1;},st=[];for(let i=0;i<n;i++)if(far(i)&&is(i)){O[i]=1;st.push(i);}
 const go=j=>{if(O[j])return;const x=j%w,y=(j-x)/w;if(l&&Math.abs(x-l.c[y])<l.r[y]*.55||!is(j))return;O[j]=1;st.push(j);};while(st.length){const i=st.pop(),x=i%w;if(x)go(i-1);if(x<w-1)go(i+1);if(i>=w)go(i-w);if(i<n-w)go(i+w);}
 // (and the seam between the two, where the camera mixes them)
 const Z=O.slice(),g=Math.max(1,Math.round((l?l.r[h>>1]:w*.3)*.05));for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(O[y*w+x])for(let v=-g;v<=g;v++)for(let u=-g;u<=g;u++){const X=x+u,Y=y+v;if(X>=0&&Y>=0&&X<w&&Y<h)Z[Y*w+X]=1;}return Z;}
/* thin dark lines: how much darker a point is than what lies close around it on both sides */
function ikThin(L,w,h,q){const go=(a,f,s1,n1,s2,n2)=>{const o=new Float32Array(a.length);for(let p=0;p<n2;p++)for(let i=0;i<n1;i++){let m=a[p*s2+i*s1];for(let k=-q;k<=q;k++){const j=i+k;if(j<0||j>=n1)continue;const v=a[p*s2+j*s1];if(f?v>m:v<m)m=v;}o[p*s2+i*s1]=m;}return o;};let a=go(go(L,1,1,w,w,h),1,w,h,1,w);a=go(go(a,0,1,w,w,h),0,w,h,1,w);const o=new Float32Array(L.length);for(let i=0;i<o.length;i++)o[i]=a[i]-L[i];return o;}
/* what is drawn on skin. I: that part of the picture, turned so that the arm or the leg runs straight down through its middle; r: half as many points as the limb is wide there (0: a flat place, the chest or the back);
   into: the told box inside it; hint: the colour of the skin in the picture; all: it covers everything there; o.not: colours that are cloth, o.ink: the colour the ink is said to have, o.line: fine lines are looked for. gives the stencil, and how much of every colour the ink lets through, and where: from which angle to which (or from which point to which), from which line to which */
function ikDrawn(I,r,into,hint,all,o){o=o||{};const raw=ikLabs(I),L0=Float32Array.from(raw.L),Q=ikCrisp(raw,1),{w,h}=Q,n=w*h,see=new Uint8Array(n),m0=(w-1)/2;
 // (the skin as it is here: an arm may be lighter than the face, and if nobody told what it looks like it is the largest group of colours in the middle)
 {for(let i=0;i<n;i++)if(!r||Math.abs(i%w-m0)<r*.7)see[i]=1;const g=ikGround({w,h,L:Q.L.slice(),A:Q.A.slice(),B:Q.B.slice()},.5,hint,see);if(g)hint=g.c;see.fill(0);}
 const l=r?ikLimb(Q,r,hint,o.not):null,no=ikBeside(Q,l,hint,o.not),side=i=>{const x=i%w,y=(i-x)/w;return (x-l.c[y])/l.r[y];};for(let i=0;i<n;i++)if((!l||Math.abs(side(i))<.94)&&!no[i])see[i]=1;
 const G=ikGround(Q,.5,hint,see);if(!G)return null;const g=ikRgb(...G.c).map(v=>Math.max(.004,v)),let0=c=>ikRgb(...c).map((v,i)=>Math.max(.02,Math.min(1,v/g[i])));
 // (skin in its own shade is no ink: a little darker and redder)
 const shade=c=>{const k=let0(c);return k[0]>.2&&k[1]<k[0]*.86&&k[2]<k[1]*.98&&k[1]>k[0]*.38&&k[2]>k[1]*.45;},told=o.ink?ikHexLab(o.ink):null,brown=told&&shade([told[0]*.95,told[1],told[2]]);
 for(let i=0;i<n;i++)if(!see[i]||Q.L[i]>G.c[0]&&Math.hypot(Q.A[i]-G.c[1],Q.B[i]-G.c[2])<.05||l&&!brown&&G.D[i]>0&&Math.abs(side(i))>.5&&shade([Q.L[i],Q.A[i],Q.B[i]]))G.D[i]=0;G.t=Math.max(.062,G.t);
 const S=ikSort(Q,G,5);let X=null,C=[];
 // (a narrow strip along the edge of the arm is its shade)
 const strips=(M,P)=>{const o=new Uint8Array(P.length+1);if(!l)return o;const a=P.map(()=>[9,-9,1e9,-1,0]);for(let i=0;i<n;i++)if(M[i]){const q=a[M[i]-1],u=side(i),y=(i-i%w)/w;if(u<q[0])q[0]=u;if(u>q[1])q[1]=u;if(y<q[2])q[2]=y;if(y>q[3])q[3]=y;q[4]+=Math.abs(u);}P.forEach((p,k)=>{const q=a[k],c=(q[1]-q[0])*r,d=q[3]-q[2]+1;if(q[4]/p.n>.6&&q[1]-q[0]<.62&&d>c*1.6&&d>r*.5)o[p.id]=1;});return o;};
 if(S){const m=new Uint8Array(S.C.length+1);S.C.forEach((c,i)=>{if(brown||S.C.length<2||!shade(c)){C.push(c);m[i+1]=C.length;}});X=S.X.map(v=>m[v]);X=ikTidy(X,w,h,Math.max(3,n*.0004),1);}
 // fine lines are paler in a small picture than they are: there the camera mixes them with the skin
 if(o.line){const q=Math.max(2,Math.round((r||Math.min(w,h)*.3)*.13)),T=ikThin(L0,w,h,q),E=[];for(let i=0;i<n;i+=3)if(see[i])E.push(T[i]);const t=Math.max(.026*Math.max(.5,G.c[0]/.7),ikMid(E,.4)*2.4),Y=new Uint8Array(n);let s=0;for(let i=0;i<n;i++)if(see[i]&&T[i]>t&&!(l&&Math.abs(side(i))>.82)){Y[i]=1;s++;}
  const {M,P}=ikParts(Y,w,h),e=strips(M,P);for(let i=0;i<n;i++)if(M[i]&&(e[M[i]]||P[M[i]-1].n<Math.max(4,n*.0006))){Y[i]=0;s--;}
  if(s>n*.006){const D=[];for(let i=0;i<n;i++)if(Y[i])D.push(i);D.sort((a,b)=>T[b]-T[a]);const F=D.slice(0,Math.max(8,D.length>>2));let c=[0,1,2].map(k=>ikMid(F.map(i=>k?k>1?Q.B[i]:Q.A[i]:Q.L[i])));if(told){const f=told[0]<c[0]?.65:0;c=c.map((v,k)=>v+(told[k]-v)*f);}
   if(!X)X=new Uint8Array(n);let b=-1,bd=.16;C.forEach((q,i)=>{const d=Math.hypot(.6*(q[0]-c[0]),1.5*(q[1]-c[1]),1.5*(q[2]-c[2]));if(d<bd){bd=d;b=i;}});if(b<0){C.push(c);b=C.length-1;}else if(c[0]<C[b][0])C[b]=c;for(let i=0;i<n;i++)if(Y[i]&&!X[i])X[i]=b+1;}}
 if(!X||!C.length)return null;
 // what hangs over from beside the told place (a sleeve, a watch, the background) does not belong to it
 const mx=(into[2]-into[0])*.16+.02,my=(into[3]-into[1])*.12+.02,A=[(into[0]-mx)*w,(into[1]-my)*h,(into[2]+mx)*w,(into[3]+my)*h];for(let i=0;i<n;i++){const x=i%w,y=(i-x)/w;if(y<A[1]-my*h*.3||y>=A[3]+my*h*.3||!l&&(x<A[0]-mx*w*.3||x>=A[2]+mx*w*.3))X[i]=0;}const {M,P}=ikParts(X,w,h),e=strips(M,P),inn=new Float32Array(P.length+1);for(let i=0;i<n;i++)if(M[i]){const x=i%w,y=(i-x)/w;if(x>=A[0]&&x<A[2]&&y>=A[1]&&y<A[3])inn[M[i]]++;}
 const big=Math.max(0,...P.map(p=>inn[p.id]));if(!big)return null;const rim=new Float32Array(P.length+1);if(l)for(let i=0;i<n;i++)if(M[i]&&Math.abs(side(i))>.8)rim[M[i]]++;
 // (nor does a strip all along the edge of an arm: there the colour of what is behind it runs into the skin)
 // (the colour of the cloth beside it, where it touches that cloth)
 if(o.not&&C.length>1){const W=[0,...C.map(c=>o.not.some(q=>Math.hypot(.6*(c[0]-q[0]),1.5*(c[1]-q[1]),1.5*(c[2]-q[2]))<.12)?1:0)];if(W.includes(1)&&W.slice(1).includes(0)){const st=[];for(let i=0;i<n;i++)if(W[X[i]]){const x=i%w,y=(i-x)/w;if(l&&Math.abs(side(i))>.75){st.push(i);continue;}for(let k=1;k<4;k++)if(x>=k&&no[i-k]||x+k<w&&no[i+k]||y>=k&&no[i-k*w]||y+k<h&&no[i+k*w]){st.push(i);break;}}
  while(st.length){const i=st.pop(),c=X[i],x=i%w;if(!W[c])continue;X[i]=0;if(x&&X[i-1]===c)st.push(i-1);if(x<w-1&&X[i+1]===c)st.push(i+1);if(i>=w&&X[i-w]===c)st.push(i-w);if(i<n-w&&X[i+w]===c)st.push(i+w);}}}
 for(const p of P)p.no=e[p.id]&&!all||inn[p.id]<p.n*.6||p.n<big*.004||l&&rim[p.id]>p.n*.7;for(let i=0;i<n;i++)if(M[i]&&P[M[i]-1].no)X[i]=0;
 // a limb is round: what lies towards its edge is seen narrower than it is. It is rolled out flat
 let Y=X,W=w;const a=1.22;if(l){W=Math.max(8,Math.min(200,Math.round(2*a*ikMid(l.r))));Y=new Uint8Array(W*h);for(let y=0;y<h;y++)for(let x=0;x<W;x++){const u=Math.round(l.c[y]+l.r[y]*Math.sin(-a+2*a*(x+.5)/W));if(u>=0&&u<w)Y[y*W+x]=X[y*w+u];}}
 const b=ikRim(Y,W,h);if(!b||b[2]-b[0]<4||b[3]-b[1]<4)return null;if(all&&l){b[0]=0;b[2]=W;}let q=0;for(const v of Y)if(v)q++;const fill=q/((b[2]-b[0])*(b[3]-b[1]));if(fill<.03||fill>.97||q<n*.004)return null;
 const thin=fill<.3,z=ikWrite(Y,W,b,thin?8000:3072,1300,thin);if(!z)return null;const f=ikFew(z,C);if(!f.C.length)return null;
 return {m:f.m,k:f.C.map(c=>ikHex(let0(c))),a:l?[-a+2*a*b[0]/W,-a+2*a*b[2]/W]:[b[0]-m0,b[2]-1-m0],y:[b[1]/h,b[3]/h],fill};}
/* one place looked up. o.k: what to look for there */
function ikRead(I,o){const c=o.hint?ikHexLab(o.hint):null,k=o.light||[1,1,1];
 if(o.k==='print'){const r=ikPrint(I,o.into,c,k,{K:o.n||7});return r&&{m:r.m,k:r.k,box:r.box,fill:r.fill,w:r.w,h:r.h,c:ikHex(ikRgb(...r.c))};}
 if(o.k==='drawn')return ikDrawn(I,o.r,o.into,c,o.all,{not:(o.not||[]).map(ikHexLab),ink:o.ink,line:o.line});
 if(o.k==='weave'){const r=ikWeave(ikLabs(I),o.px,o.p);if(r&&r.C)return {a:r.a,k:ikTrue(r.C,k),y:r.y,x:r.x,p:r.p,q:r.q,o:r.o,part:r.part};if(o.p==='stripes')return null;}
 const r=ikTile(ikLabs(I),o.px,6);return r&&{m:r.m,k:ikTrue(r.C,k),s:r.s};}
return {ikOpen,ikPack,ikHexLab,ikRgb,ikHex,ikRead};}
/* ---------- on the figure ----------
   the stencil drawn large with smooth edges: of the colours round every point the one that weighs most, and only on the line between two of them a little of both.
   col: for every number in it [r,g,b] from 0 to 255, or null where nothing is; u: how many points a square becomes; mir: 1 the last line goes on beyond the edge, 2 the sheet begins again there. Gives the points from the lowest line up, as the graphics chip wants them */
function ikPaint(O,col,u,mir){const {w,h,X}=O,W=w*u,H=h*u,D=new Uint8Array(W*H*4),at=(x,y)=>x<0||y<0||x>=w||y>=h?mir>1?X[(y+h)%h*w+(x+w)%w]:mir?X[(y<0?0:y>=h?h-1:y)*w+(x<0?0:x>=w?w-1:x)]:0:X[y*w+x],c=new Float32Array(16),B=t=>{t=Math.abs(t);return t<.5?.75-t*t:t<1.5?.5*(1.5-t)*(1.5-t):0;},K=[];for(let i=0;i<u;i++){const f=(i+.5)/u-.5;K.push([B(f+1),B(f),B(f-1)]);}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const N=[at(x-1,y-1),at(x,y-1),at(x+1,y-1),at(x-1,y),at(x,y),at(x+1,y),at(x-1,y+1),at(x,y+1),at(x+1,y+1)],one=N.every(v=>v===N[4]);
  for(let j=0;j<u;j++)for(let i=0;i<u;i++){const o=((H-1-(y*u+j))*W+x*u+i)*4;let a=N[4],b=a,s=1;if(!one){c.fill(0);for(let q=0;q<9;q++)c[N[q]]+=K[i][q%3]*K[j][(q/3)|0];let m=-1,n=-1;for(let q=0;q<16;q++){if(c[q]>m){n=m;b=a;m=c[q];a=q;}else if(c[q]>n){n=c[q];b=q;}}s=n>0?Math.min(1,.5+(m-n)*u*.42):1;}
   const p=col[a],r=col[b],al=(p?s:0)+(r?1-s:0);for(let k=0;k<3;k++)D[o+k]=Math.round((p?p[k]*s:0)+(r?r[k]*(1-s):0));D[o+3]=Math.round(al*255);}}
 return {W,H,D};}
function ikTex(W,H,D,wrap){const t=new THREE.DataTexture(D,W,H,THREE.RGBAFormat);t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.wrapS=t.wrapT=wrap||THREE.ClampToEdgeWrapping;t.needsUpdate=true;return t;}
const ikHex3=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),ikCols=k=>Array.isArray(k)?k.slice(0,8).map(c=>phHex(c,'#808080')):[];
/* is that a stencil that can be drawn? */
function ikIs(g){return !!(g&&typeof g==='object'&&typeof g.m==='string'&&g.m.length<4000&&Array.isArray(g.k)&&g.k.length&&ikC().ikOpen(g.m));}
let IKC=null;const ikC=()=>IKC||(IKC=ikCore());
/* what is printed on a chest. The same for everybody who wears the same thing */
function ikPrintTex(g){const key='print'+g.m+g.k;let t=IK.pic.get(key);if(t)return t;const O=ikC().ikOpen(g.m),u=Math.max(1,Math.min(4,Math.floor(256/Math.max(O.w,O.h)))),P=ikPaint(O,[null,...ikCols(g.k).map(ikHex3)],u);t=ikTex(P.W,P.H,P.D);t.userAsp=O.w/O.h;IK.pic.set(key,t);return t;}
/* the cloth itself: stripes and checks out of the colours of their threads, everything else out of a stencil whose right edge fits its left one, and its lower edge the upper. Dyed like all cloth here; what is kept is the root of it, so that dark colours do not turn to steps */
function ikClothTex(w){const k=JSON.stringify([w.k,w.m,w.x,w.y]);let t=IK.pic.get(k);if(t)return t;const C=ikCols(w.k).map(c=>{const q=wrDye(LC(c));return [q.r,q.g,q.b].map(v=>Math.round(255*Math.sqrt(clamp(v,0,1))));});
 if(w.m){const O=ikC().ikOpen(w.m),u=Math.max(1,Math.min(4,Math.floor(256/Math.max(O.w,O.h)))),P=ikPaint(O,C,u,2);t=ikTex(P.W,P.H,P.D,THREE.RepeatWrapping);}
 else{const n=s=>[...String(s||'')].map(c=>C[clamp(c.charCodeAt(0)-97,0,C.length-1)]),Y=n(w.y),X=w.x?n(w.x):null,u=Math.max(1,Math.round(128/Y.length)),H=Y.length*u,v=X?Math.max(1,Math.round(128/X.length)):1,W=X?X.length*v:4,D=new Uint8Array(W*H*4);for(let j=0;j<H;j++)for(let i=0;i<W;i++){const o=(j*W+i)*4,a=Y[Math.floor((H-1-j)/u)],b=X?X[Math.floor(i/v)]:a;for(let q=0;q<3;q++)D[o+q]=(a[q]+b[q])>>1;D[o+3]=255;}t=ikTex(W,H,D,THREE.RepeatWrapping);}
 IK.pic.set(k,t);return t;}
/* the middle colour of a cloth, for when it is seen from so far away that nothing else is left of it */
function ikMean(w){const C=ikCols(w.k).map(c=>{const q=LC(c);return [q.r,q.g,q.b].map(Math.sqrt);}),s=[0,0,0];let n=0;const add=(c,k)=>{if(!c)return;for(let i=0;i<3;i++)s[i]+=c[i]*k;n+=k;};if(w.m){const O=ikC().ikOpen(w.m);for(const v of O.X)add(C[Math.min(v,C.length-1)],1);}else for(const t of [w.y,w.x])for(const c of String(t||''))add(C[clamp(c.charCodeAt(0)-97,0,C.length-1)],1/Math.max(1,t.length));
 const c=new THREE.Color();c.setRGB(...s.map(v=>(v/Math.max(1e-6,n))**2));return '#'+c.convertLinearToSRGB().getHexString();}
/* a cloth out of the photograph that can be worn: the garment it belongs to (t top, j jacket, b bottom), its colours, and either the order of its threads (y from top to bottom, x from left to right, p and q: how long it takes until it begins again) or a stencil (m, s metres wide) */
function ikCloth(w){if(!w||typeof w!=='object'||!/^[tjb]$/.test(w.g)||!Array.isArray(w.k)||!w.k.length)return null;if(w.m)return ikIs(w)&&w.s>.02?w:null;return typeof w.y==='string'&&/^[a-h]{4,64}$/.test(w.y)&&(!w.x||/^[a-h]{4,64}$/.test(w.x))&&w.p>.002?w:null;}
/* ---------- a body of its own build ----------
   The village has one body for the men and one for the women, and "slim" or "heavy" only made the chest (and with it the head!) wider. Somebody out of a photograph has a belly, arms, legs, hips and a neck to go with what was seen,
   the clothes go with them, and the head stays as it was measured. x: slim (-1) to heavy (2), y: a belly (0 to 1); uBk: shoulder, hips and where the arms are on this body */
const BSH_V=`uniform vec4 uBsh,uBk;
vec3 bshD(vec3 p){float g=uBsh.x,b=uBsh.y,ax=abs(p.x),sx=p.x<0.?-1.:1.,y=p.y;
 float arm=smoothstep(uBk.x-.045,uBk.x+.05,ax)*smoothstep(1.15,1.25,y),up=smoothstep(uBk.y-.12,uBk.y+.03,y),tor=up*(1.-smoothstep(uBk.z-.02,uBk.z+.055,y))*(1.-arm),leg=1.-up;
 float w1=(y-uBk.y-.16)/.15,w2=(y-uBk.y-.01)/.10,w3=(y-uBk.y-.37)/.10,bl=exp(-w1*w1),hp=exp(-w2*w2),ch=exp(-w3*w3),fr=smoothstep(-.07,.075,p.z),sd=smoothstep(0.,.11,ax),po=max(g,0.);
 vec3 d=vec3(0.);
 d.x+=tor*sx*sd*(g*(.014+.016*bl*uBsh.w+.014*hp*uBsh.z)+b*.022*bl*uBsh.w+po*po*.004*bl);
 d.z+=tor*(fr*(b*.088*bl*(1.-.35*smoothstep(.05,.17,ax))+g*(.008+.012*bl+.010*ch))-(1.-fr)*(g*(.007+.007*hp)+b*.008*bl));
 d.y-=tor*fr*b*.012*smoothstep(.2,-1.,w1)*bl;
 {float t=clamp((ax-uBk.x)/.49,0.,1.),k=g*mix(.17,.03,smoothstep(.1,.95,t));d.yz+=arm*(p.yz-vec2(uBk.w,-.062))*k;}
 {float t=clamp((uBk.y-y)/.85,0.,1.),k=leg*g*mix(.15,.02,smoothstep(.05,.95,t)),x=ax-.108;d.x+=sx*k*x*(x<0.?smoothstep(.0,.07,ax)*.7:1.);d.z+=k*(p.z+.02);}
 d.xz+=(1.-arm)*smoothstep(uBk.z-.03,uBk.z+.02,y)*(1.-smoothstep(uBk.z+.03,uBk.z+.10,y))*(p.xz-vec2(0.,-.03))*min(1.,.07/max(.001,length(p.xz-vec2(0.,-.03))))*.12*g;
 return d;}
// (a skirt hangs from where the body is widest, straight down)
vec3 bshS(vec3 p){return bshD(vec3(p.x,max(p.y,uBk.y+.10),p.z))*(1.-.6*smoothstep(uBk.y+.06,uBk.y-.4,p.y));}
vec3 bshN(vec3 p,vec3 n){const float e=.006;float a=dot(bshD(p),n);return normalize(n-vec3(dot(bshD(p+vec3(e,0.,0.)),n)-a,dot(bshD(p+vec3(0.,e,0.)),n)-a,dot(bshD(p+vec3(0.,0.,e)),n)-a)/e);}
`;
/* what somebody's build is: [slim to heavy, belly], or null for those who were never asked. bshGo: only if there is anything to be seen of it */
const bshOf=spec=>{const k=spec&&spec.lk;if(!k||/baby/.test(spec.age_stage||''))return null;if(Array.isArray(k.bo))return k.bo.length>1?k.bo:null;const u=typeof k.fs==='string'?+spec.build||0:0;return u?[Math.round(u*10)/10,Math.round(clamp((u-.6)*.4,0,.5)*10)/10]:null;/* (a measured face without a build of its own: made before there was one) */},bshGo=spec=>{const b=bshOf(spec);return b&&(Math.abs(+b[0]||0)>.04||+b[1]>.04)?b:null;};
/* (hips and waist: a woman's hips are wide already, more goes round her waist) */
const BSH_H={m:1,f:.35},BSH_W={m:1,f:1.15};
const bshU=(b,s,kid)=>{const K=WR_K[s],k=kid?.7:1;return {uBsh:{value:new THREE.Vector4(clamp(+b[0]||0,-1.2,2)*k,clamp(+b[1]||0,0,1.2)*k,BSH_H[s],BSH_W[s])},uBk:{value:new THREE.Vector4(K.sx,K.hip,K.ny,K.ay)}};};
/* the same in plain script: how far a point of the resting body moves (for the figures far away) */
/* (sk: part of a skirt) */
function bshAt(x,y,z,bo,s,o,sk){const K=WR_K[s],S=phS;let f=1;if(sk){f=1-.6*S(K.hip+.06,K.hip-.4,y);y=Math.max(y,K.hip+.10);}const g=clamp(+bo[0]||0,-1.2,2),b=clamp(+bo[1]||0,0,1.2),ax=Math.abs(x),sx=x<0?-1:1,arm=S(K.sx-.045,K.sx+.05,ax)*S(1.15,1.25,y),up=S(K.hip-.12,K.hip+.03,y),tor=up*(1-S(K.ny-.02,K.ny+.055,y))*(1-arm),leg=1-up,w1=(y-K.hip-.16)/.15,w2=(y-K.hip-.01)/.10,w3=(y-K.hip-.37)/.10,bl=Math.exp(-w1*w1),hp=Math.exp(-w2*w2),ch=Math.exp(-w3*w3),fr=S(-.07,.075,z),sd=S(0,.11,ax),po=Math.max(g,0);let X=tor*sx*sd*(g*(.014+.016*bl*BSH_W[s]+.014*hp*BSH_H[s])+b*.022*bl*BSH_W[s]+po*po*.004*bl),Y=-tor*fr*b*.012*S(.2,-1,w1)*bl,Z=tor*(fr*(b*.088*bl*(1-.35*S(.05,.17,ax))+g*(.008+.012*bl+.010*ch))-(1-fr)*(g*(.007+.007*hp)+b*.008*bl));
 {const k=arm*g*lerp(.17,.03,S(.1,.95,clamp((ax-K.sx)/.49,0,1)));Y+=(y-K.ay)*k+arm*bshArm(bo);Z+=(z+.062)*k;}{const k=leg*g*lerp(.15,.02,S(.05,.95,clamp((K.hip-y)/.85,0,1))),q=ax-.108;X+=sx*k*q*(q<0?S(0,.07,ax)*.7:1);Z+=k*(z+.02);}{const k=(1-arm)*S(K.ny-.03,K.ny+.02,y)*(1-S(K.ny+.03,K.ny+.10,y))*.12*g*Math.min(1,.07/Math.max(.001,Math.hypot(x,z+.03)));X+=x*k;Z+=(z+.03)*k;}
 o[0]=X*f;o[1]=Y*f;o[2]=Z*f;return o;}
/* how much further out the shoulders of somebody broad stand, so that the arms hang beside the body and not in it */
const bshArm=b=>Math.max(0,+b[0]||0)*.015+Math.max(0,+b[1]||0)*.016;
/* into the drawing of skin, cloth and hair alike, so that nothing comes out through anything else, and into that of their shadow */
function bshPut(mesh,spec,s,sk){const b=bshGo(spec);if(!b||!mesh||!mesh.material||mesh.material.userData.bsh)return;const m=mesh.material,ob=m.onBeforeCompile,key=m.customProgramCacheKey?m.customProgramCacheKey():'',U=bshU(b,s,/child/.test(spec.age_stage||'')),at='#include <skinning_vertex>',how=sk?'(aL.x>8.5&&aL.x<9.5?bshS(position):bshD(position))':'bshD(position)',go=' transformed+='+how+';\n'+at;
 m.onBeforeCompile=function(sh,r){ob.call(this,sh,r);Object.assign(sh.uniforms,U);const put=(a,c)=>{if(sh.vertexShader.indexOf(a)<0)throw new Error('build: '+a+' is not there');sh.vertexShader=sh.vertexShader.split(a).join(c);};put('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n objectNormal='+(sk?'aL.x>8.5&&aL.x<9.5?bshN(vec3(position.x,max(position.y,uBk.y+.10),position.z),objectNormal):':'')+'bshN(position,objectNormal);');put(at,go);sh.vertexShader=BSH_V+sh.vertexShader;};
 m.customProgramCacheKey=()=>key+(sk?'bs':'b');m.userData.bsh=U;if(!mesh.castShadow)return;
 const d=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,skinning:true});d.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);sh.vertexShader=(sk?'attribute vec4 aL;\n':'')+BSH_V+sh.vertexShader.split(at).join(go);};d.customProgramCacheKey=()=>sk?'bshdeeps':'bshdeep';mesh.customDepthMaterial=d;}
/* ---------- drawn on the skin ----------
   every tattoo is a small sheet laid round an arm, a leg or the neck, or flat on the chest, the back, a cheek. Ink takes light away: what is kept is how much of every colour it lets through, so it looks right on any skin */
const IK_ON=['upper arm','forearm','hand','shoulder','chest','belly','back','neck','thigh','calf','face'],IK_TURN=['outside','inside','front','back'];
/* where that part of the body is: c its beginning, d which way it runs, l how long it is, r which way the middle of the sheet looks (out), q how thick it is at most (less than 0: flat) */
function ikWhere(t,s){const K=WR_K[s],x=t.s===1||t.s===-1?t.s:0,o=t.f||'outside',V=(a,b,c)=>new THREE.Vector3(a,b,c),arm=o==='inside'?V(0,-1,0):o==='front'?V(0,0,1):o==='back'?V(0,0,-1):V(0,1,0),z=o==='back'?V(0,0,-1):o==='outside'&&x?V(x,0,0):o==='inside'&&x?V(-x,0,0):V(0,0,1),sx=x||1;
 switch(t.a){case 'upper arm':return {c:V(sx*(K.sx+.01),K.ay,K.az),d:V(sx,0,0),l:K.ex-K.sx-.01,r:arm,q:.1};case 'forearm':return {c:V(sx*K.ex,K.ay,K.az),d:V(sx,0,0),l:K.wx-K.ex,r:arm,q:.09};case 'hand':return {c:V(sx*(K.wx+.005),K.ay,K.az),d:V(sx,0,0),l:.095,r:V(0,1,0),q:.09};
  case 'shoulder':return {c:V(sx*(K.sx-.07),K.ay,K.az),d:V(sx,0,0),l:.15,r:arm,q:.12};case 'thigh':return {c:V(sx*K.lx,K.hip-.05,-.02),d:V(0,-1,0),l:K.hip-.05-K.knee,r:z,q:.14};case 'calf':return {c:V(sx*K.lx,K.knee,-.03),d:V(0,-1,0),l:K.knee-K.ank,r:z,q:.12};
  case 'neck':return {c:V(0,K.ny+.085,K.nz),d:V(0,-1,0),l:.09,r:x?V(x*.8,0,o==='back'?-.6:.6):z,q:.085};case 'back':return {c:V(x*.07,K.ny-.02,0),d:V(0,-1,0),l:.42,r:V(0,0,-1),q:-1};case 'belly':return {c:V(x*.06,K.wst+.14,0),d:V(0,-1,0),l:.2,r:V(0,0,1),q:-1};
  case 'face':return {c:V(x*.04,K.ny+.225,0),d:V(0,-1,0),l:.2,r:V(0,0,1),q:-1};}
 return {c:V(x*.08,K.ny-.06,0),d:V(0,-1,0),l:.22,r:V(0,0,1),q:-1};}
const IK_CELL=128,IK_MOST=6;
/* one sheet on its place in the common picture (x0,y0: its corner, W,H: its size), white where there is no ink */
function ikSheet(D,AW,x0,y0,W,H,t){const put=(P,col)=>{};if(ikIs(t)){const O=ikC().ikOpen(t.m),C=[[255,255,255],...ikCols(t.k).map(c=>{const q=LC(c);return [q.r,q.g,q.b].map(v=>Math.round(255*Math.sqrt(clamp(v,0,1))));})],u=Math.max(1,Math.min(4,Math.ceil(W/O.w))),P=ikPaint(O,C,u,1);
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const o=((y0+j)*AW+x0+i)*4,a=(i+.5)/W*P.W-.5,b=(j+.5)/H*P.H-.5,i0=clamp(Math.floor(a),0,P.W-1),j0=clamp(Math.floor(b),0,P.H-1),i1=Math.min(P.W-1,i0+1),j1=Math.min(P.H-1,j0+1),f=clamp(a-i0,0,1),g=clamp(b-j0,0,1);for(let k=0;k<3;k++)D[o+k]=(P.D[(j0*P.W+i0)*4+k]*(1-f)+P.D[(j0*P.W+i1)*4+k]*f)*(1-g)+(P.D[(j1*P.W+i0)*4+k]*(1-f)+P.D[(j1*P.W+i1)*4+k]*f)*g;}return;}
 // no stencil: the letters, the few lines it was described with, or a pattern of the kind
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d',{willReadFrequently:true});x.fillStyle='#fff';x.fillRect(0,0,W,H);const c=LC(phHex(t.c,'#2c3a44')),lo=Math.max(c.r,c.g,c.b),I='rgb('+[c.r,c.g,c.b].map(v=>Math.round(255*Math.sqrt(clamp(.10+.75*v*(.35/Math.max(.35,lo)),0,1)))).join(',')+')';x.strokeStyle=x.fillStyle=I;x.lineCap=x.lineJoin='round';
 if(t.t){x.textAlign='center';x.textBaseline='middle';const turn=t.v?1:0,w=turn?H:W,h=turn?W:H;x.translate(W/2,H/2);if(turn)x.rotate(Math.PI/2);let z=h*.8;const F=q=>'italic 700 '+q+'px "Snell Roundhand","Apple Chancery","Brush Script MT","Segoe Script",cursive,serif';x.font=F(z);const m=x.measureText(t.t).width;z=Math.min(z,z*w*.92/Math.max(1,m));x.font=F(z);x.fillText(t.t,0,0);}
 else if(t.p){try{const k=Math.min(W,H)/100;x.translate((W-100*k)/2,(H-100*k)/2);x.scale(k,k);const p=new Path2D(t.p);x.lineWidth=t.i?2.5:4.6;if(t.i)x.fill(p,'evenodd');x.stroke(p);}catch(e){}}
 else ikPattern(x,W,H,t);
 const q=x.getImageData(0,0,W,H).data;for(let j=0;j<H;j++)for(let i=0;i<W;i++){const o=((y0+j)*AW+x0+i)*4,a=((H-1-j)*W+i)*4;for(let k=0;k<3;k++)D[o+k]=q[a+k];}}
/* a band, or an arm that is drawn on all round: leaves, flowers and shading, other ones for everybody */
function ikPattern(x,W,H,t){const R=seeded(hashStr(String(t.n||t.a||'ink')));if(t.b!=='sleeve'){const h=H;x.fillRect(0,h*.06,W,h*.09);x.fillRect(0,h*.85,W,h*.09);const n=8,k=Math.floor(R()*3);for(let i=0;i<n;i++){const a=i*W/n,b=W/n;x.beginPath();if(k===0){x.moveTo(a,h*.8);x.lineTo(a+b/2,h*.22);x.lineTo(a+b,h*.8);}else if(k===1){x.moveTo(a,h/2);x.quadraticCurveTo(a+b/2,h*.1,a+b,h/2);x.quadraticCurveTo(a+b/2,h*.9,a,h/2);}else{x.moveTo(a+b*.1,h*.25);x.lineTo(a+b*.55,h*.5);x.lineTo(a+b*.1,h*.75);x.lineTo(a+b*.45,h*.5);}x.closePath();x.fill();}return;}
 x.globalAlpha=.34;x.fillRect(0,0,W,H);x.globalAlpha=1;const P=[];for(let i=0;i<60&&P.length<9;i++){const a=R()*W,b=R()*H,r=W*(.12+.10*R());if(P.every(p=>Math.hypot(p[0]-a,p[1]-b)>(p[2]+r)*.92))P.push([a,b,r]);}
 for(const [a,b,r] of P){for(let k=0;k<5;k++){const q=R()*6.28,l=r*(1.25+.5*R());x.beginPath();x.moveTo(a+Math.cos(q)*r*.7,b+Math.sin(q)*r*.7);x.quadraticCurveTo(a+Math.cos(q+.5)*l,b+Math.sin(q+.5)*l,a+Math.cos(q)*l*1.25,b+Math.sin(q)*l*1.25);x.quadraticCurveTo(a+Math.cos(q-.5)*l,b+Math.sin(q-.5)*l,a+Math.cos(q)*r*.7,b+Math.sin(q)*r*.7);x.fill();}
  x.save();x.beginPath();x.arc(a,b,r*.98,0,6.3);x.clip();x.fillStyle='#fff';x.fillRect(a-r,b-r,2*r,2*r);x.restore();x.fillStyle=x.strokeStyle;x.lineWidth=Math.max(1.4,W*.017);const f=R()*6.28,n=5+Math.floor(R()*2);for(let k=4;k>0;k--){const s=r*k/4.2;x.beginPath();for(let i=0;i<=40;i++){const q=i/40*6.2832,d=s*(1+.14*Math.sin(n*q+f+k*1.3)),X=a+Math.cos(q)*d,Y=b+Math.sin(q)*d;i?x.lineTo(X,Y):x.moveTo(X,Y);}x.stroke();}x.beginPath();x.arc(a,b,r*.1,0,6.3);x.fill();}}
function ikInks(spec){const L=spec&&spec.lk&&spec.lk.tt;if(!Array.isArray(L)||!L.length||/baby|child/.test(spec.age_stage||''))return null;const R=L.filter(t=>t&&typeof t==='object'&&IK_ON.includes(t.a)).slice(0,IK_MOST);return R.length?R:null;}
/* all tattoos of one person: their common picture and where each lies */
function ikInk(spec,s){const L=ikInks(spec);if(!L)return null;const key='ink'+s+JSON.stringify(L);let e=IK.pic.get(key);if(e)return e;const C=IK_CELL,cols=L.length>1?2:1,rows=Math.ceil(L.length/cols),W=C*cols,H=C*rows,D=new Uint8Array(W*H*4).fill(255),m=4,A=[],B=[],R=[],U=[];
 L.forEach((t,i)=>{const x0=(i%cols)*C,y0=Math.floor(i/cols)*C;ikSheet(D,W,x0+m,y0+m,C-2*m,C-2*m,t);const P=ikWhere(t,s),y=Array.isArray(t.y)?t.y.map(v=>clamp(+v||0,-.15,1.15)):[.25,.75],a=Array.isArray(t.w)?t.w.map(Number):[-.8,.8],mid=(y[0]+y[1])/2,half=Math.max(.02,(y[1]-y[0])/2);const c=P.c.clone().addScaledVector(P.d,P.l*mid);let r=P.r.clone().normalize(),hw;const side=new THREE.Vector3().crossVectors(P.r,P.d).normalize();
  if(P.q>0){const am=(a[0]+a[1])/2;r=r.multiplyScalar(Math.cos(am)).addScaledVector(side,Math.sin(am));hw=t.b==='sleeve'||t.b==='band'?Math.PI:clamp((a[1]-a[0])/2,.08,Math.PI);}else{c.addScaledVector(side,(a[0]+a[1])/2);hw=clamp((a[1]-a[0])/2,.006,.2);}
  A.push(new THREE.Vector4(c.x,c.y,c.z,P.q));B.push(new THREE.Vector4(P.d.x,P.d.y,P.d.z,P.l*half));R.push(new THREE.Vector4(r.x,r.y,r.z,hw*(t.b==='sleeve'||t.b==='band'?-1:1)));U.push(new THREE.Vector4((x0+C/2)/W,(y0+C/2)/H,(C/2-m)/W,(C/2-m)/H));});
 while(A.length<IK_MOST){A.push(new THREE.Vector4());B.push(new THREE.Vector4(0,1,0,1));R.push(new THREE.Vector4(0,0,1,1));U.push(new THREE.Vector4());}
 e={t:ikTex(W,H,D),n:L.length,A,B,R,U,cell:(C-2*m),key};IK.pic.set(key,e);return e;}
const IK_F=`
 for(int i=0;i<6;i++){if(float(i)>uIkN-.5)break;vec3 kd=vBP-uIkA[i].xyz,kD=uIkB[i].xyz,kR=uIkR[i].xyz;float kv=dot(kd,kD);vec3 ke=kd-kD*kv;kv/=uIkB[i].w;float kx=dot(ke,cross(kR,kD)),kz=dot(ke,kR),hw=abs(uIkR[i].w),ku,on;
  if(uIkA[i].w>0.){ku=atan(kx,kz)/hw;on=step(length(ke),uIkA[i].w);}else{ku=kx/hw;on=step(0.,kz);}
  // (drawn on all round: the side that was not seen is the one that was, as in a mirror)
  if(uIkR[i].w<0.)ku=abs(mod(ku*2.+1.,4.)-2.)-1.;
  on*=step(abs(kv),1.)*step(abs(ku),1.);if(on<.5)continue;float px=max(length(dFdx(vBP)),length(dFdy(vBP)))/max(.0001,2.*uIkB[i].w)*uIkC;
  #if __VERSION__ >= 300
  vec3 ks=textureLod(uIk,uIkU[i].xy+vec2(ku,-kv)*uIkU[i].zw,log2(max(px,1.))).rgb;
  #else
  vec3 ks=texture2D(uIk,uIkU[i].xy+vec2(ku,-kv)*uIkU[i].zw).rgb;
  #endif
  diffuseColor.rgb*=mix(vec3(1.),ks*ks,.93);}`;
/* from far away: how much light the ink lets through at every point of their skin (0 to 255, three numbers a point), each place in a few squares. P0: the points of the resting body */
function ikShade(spec,s,P0){const e=ikInk(spec,s);if(!e)return null;const D=e.t.image&&e.t.image.data,AW=e.t.image&&e.t.image.width,AH=e.t.image&&e.t.image.height,Q=4,c=e.cell/Q,M=[];if(!D)return null;
 for(let i=0;i<e.n;i++){const u=e.U[i],x0=Math.round((u.x-u.z)*AW),y0=Math.round((u.y-u.w)*AH),g=[];for(let b=0;b<Q;b++)for(let a=0;a<Q;a++){const v=[0,0,0];let n=0;for(let y=Math.round(b*c);y<Math.round((b+1)*c);y+=3)for(let x=Math.round(a*c);x<Math.round((a+1)*c);x+=3){const o=((y0+y)*AW+x0+x)*4;for(let k=0;k<3;k++)v[k]+=D[o+k];n++;}g.push(v.map(q=>.07+.93*(q/Math.max(1,n)/255)**2));}M.push(g);}
 const o=new Uint8Array(P0.count*3).fill(255),p=new THREE.Vector3(),x=new THREE.Vector3(),r=new THREE.Vector3(),d=new THREE.Vector3();let any=0;
 for(let i=0;i<P0.count;i++)for(let j=0;j<e.n;j++){const A=e.A[j],B=e.B[j],R=e.R[j];p.fromBufferAttribute(P0,i);p.x-=A.x;p.y-=A.y;p.z-=A.z;d.set(B.x,B.y,B.z);let v=p.dot(d);p.addScaledVector(d,-v);v/=B.w;if(Math.abs(v)>1)continue;r.set(R.x,R.y,R.z);x.crossVectors(r,d);const a=p.dot(x),b=p.dot(r),w=Math.abs(R.w);let u;if(A.w>0){if(p.length()>A.w)continue;u=Math.atan2(a,b)/w;}else{if(b<0)continue;u=a/w;}if(R.w<0){const z=u*2+1;u=Math.abs(z-4*Math.floor(z/4)-2)-1;}if(Math.abs(u)>1)continue;
   const q=M[j][clamp(Math.floor((1-v)/2*Q),0,Q-1)*Q+clamp(Math.floor((u+1)/2*Q),0,Q-1)];for(let k=0;k<3;k++)o[i*3+k]=Math.round(o[i*3+k]*q[k]);any=1;}
 return any?o:null;}
/* the far-off skin of one head, once for everybody who has other tattoos on it */
function ikFarSkin(spec,s,skin){const L=ikInks(spec);if(!L)return skin;const M=skin.ink||(skin.ink=new Map()),k=JSON.stringify(L);let l=M.get(k);if(l===undefined){const tt=ikShade(spec,s,skin[0].attributes.aOP||skin[0].attributes.position);l=tt?{l:skin.slice(),tt}:null;M.set(k,l);}if(!l)return skin;for(const q in skin)if(q!=='ink')l.l[q]=skin[q];l.l.tt=l.tt;return l.l;}
/* one number for one set of tattoos (a changed look brings a new set) */
const IKN=new WeakMap();let ikNo=0;const ikSig=s=>{const L=s&&s.lk&&s.lk.tt;if(!L||typeof L!=='object')return '';let n=IKN.get(L);if(!n)IKN.set(L,n=++ikNo);return 'i'+n;};
/* onto the skin of this one (only people who have any carry it) */
function ikOn(m,spec,s){const e=ikInk(spec,s);if(!e)return null;const ob=m.onBeforeCompile,ok=m.customProgramCacheKey,U={uIk:{value:e.t},uIkN:{value:e.n},uIkC:{value:e.cell},uIkA:{value:e.A},uIkB:{value:e.B},uIkR:{value:e.R},uIkU:{value:e.U}};
 m.onBeforeCompile=function(sh,r){ob.call(this,sh,r);Object.assign(sh.uniforms,U);const a='#include <alphamap_fragment>';if(sh.fragmentShader.indexOf(a)<0)throw new Error('ink: no place');sh.fragmentShader='uniform sampler2D uIk;uniform float uIkN,uIkC;uniform vec4 uIkA[6],uIkB[6],uIkR[6],uIkU[6];\n'+sh.fragmentShader.replace(a,IK_F+'\n'+a);};
 const key=ok?ok.call(m):'';m.customProgramCacheKey=()=>key+'i';return e;}
/* ---------- looking it up in the photo ----------
   The question says where something is printed, woven or tattooed. That place is cut out of the sharpest picture there is, brought to one size, and read by the helper. How large it is in truth, and where on the body it lies, is known from the measured face. */
const ikBox=b=>{const q=phoBox(b);return q&&(q[2]-q[0])*(q[3]-q[1])<.98?q:null;},ikPt=p=>Array.isArray(p)&&p.length>1&&isFinite(+p[0])&&isFinite(+p[1])?[clamp(+p[0],-.3,1.3),clamp(+p[1],-.3,1.3)]:null;
const ikFrom=p=>p.big&&p.big.w>p.cv.width?p.big:{img:p.cv,w:p.cv.width,h:p.cv.height};
/* metres on the figure for the whole width and the whole height of the picture, and where the chin is in it */
function ikSize(q,j){const s=q.spec.gender==='female'?'f':'m',P=ikFrom(q.pic),M=q.M,G=q.G&&q.G[s],kid=/child|teen/.test(q.spec.age_stage||'')?1.12:1,y=s==='f'?1.542:1.581;
 if(M&&G&&M.at){const k=G.F.T.k*G.F.B.mpp,a=M.at;return {x:M.w/a[2]*k*kid,y:M.h/a[3]*k*kid,c:[a[0]+M.P[456]/M.w*a[2],a[1]+M.P[457]/M.h*a[3]],chin:y,s,yaw:(fcTurnOf(q)||{yaw:0}).yaw,sure:1};}
 const B=phoBox(j.face_box);if(!B)return null;const m=.265/((B[3]-B[1])*P.h)*kid;return {x:m*P.w,y:m*P.h,c:[(B[0]+B[2])/2,B[3]-(B[3]-B[1])*.02],chin:y,s,yaw:0,sure:0};}
/* a piece of the photo with pad round it, max points long at most. turn: how far it has to be turned so that it stands upright. gives its points, the place of the box in it, and how many parts of the whole picture one point is */
function ikPiece(pic,B,pad,max,turn){const P=ikFrom(pic),bw=(B[2]-B[0])*P.w,bh=(B[3]-B[1])*P.h,cx=(B[0]+B[2])/2*P.w,cy=(B[1]+B[3])/2*P.h,a=turn||0,ca=Math.abs(Math.cos(a)),sa=Math.abs(Math.sin(a));let w=(turn?bw*ca+bh*sa:bw)+2*pad[0],h=(turn?bw*sa+bh*ca:bh)+2*pad[1];
 let x0=cx-w/2,y0=cy-h/2;if(!turn){x0=Math.max(0,x0);y0=Math.max(0,y0);w=Math.min(P.w,cx+w/2)-x0;h=Math.min(P.h,cy+h/2)-y0;}if(!(w>6&&h>6))return null;const k=Math.min(1,max/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.max(4,Math.round(w*k));c.height=Math.max(4,Math.round(h*k));const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';
 if(!turn)x.drawImage(P.img,x0,y0,w,h,0,0,c.width,c.height);else{/* first a straight piece that is large enough, then that is turned */const r=Math.hypot(w,h)/2,u=Math.max(0,cx-r),v=Math.max(0,cy-r),W=Math.min(P.w,cx+r)-u,H=Math.min(P.h,cy+r)-v,e=Math.min(1,k*1.5),d=document.createElement('canvas');d.width=Math.max(2,Math.round(W*e));d.height=Math.max(2,Math.round(H*e));const y=d.getContext('2d');y.imageSmoothingQuality='high';y.drawImage(P.img,u,v,W,H,0,0,d.width,d.height);x.fillStyle='#808890';x.fillRect(0,0,c.width,c.height);x.translate(c.width/2,c.height/2);x.rotate(-a);x.scale(k/e,k/e);x.drawImage(d,(u-cx)*e,(v-cy)*e);}
 const I=x.getImageData(0,0,c.width,c.height);return {w:c.width,h:c.height,d:I.data,k,into:turn?[pad[0]/w,pad[1]/h,1-pad[0]/w,1-pad[1]/h]:[(B[0]*P.w-x0)/w,(B[1]*P.h-y0)/h,(B[2]*P.w-x0)/w,(B[3]*P.h-y0)/h],x0:x0/P.w,y0:y0/P.h,W:w/P.w,H:h/P.h};}
/* read in the helper, or here if there is none */
async function ikAsk(I,o){const t=performance.now();try{if(FCE.w)return await fcSend({t:'ink',w:I.w,h:I.h,b:I.d.buffer,o},[I.d.buffer],20000);await phoFrame();return ikC().ikRead({w:I.w,h:I.h,d:I.d},o);}catch(e){IK.bad=String(e&&e.message||e).slice(0,80);return null;}finally{IK.ms+=performance.now()-t;}}
const IK_WOVEN={stripes:'stripes',pinstripe:'stripes',plaid:'plaid',check:'check'},IK_SPREAD=/^(floral|camo|leopard|dots|tiedye)$/,ikLin=h=>{const c=LC(h);return [c.r,c.g,c.b];},ikLum=c=>c[0]*.3+c[1]*.59+c[2]*.11;
/* everything of that kind that the answer speaks of, onto q.spec. j: the answer, m: the colours at the told spots, on: does it still matter? */
async function phoInk(q,j,m,on){const p=q.pic,sp=q.spec,lk=sp&&sp.lk,wd=lk&&lk.wd,W=j.wear&&typeof j.wear==='object'?j.wear:{};if(!p||!lk||bbIs(sp))return 0;const Z=ikSize(q,j),P=ikFrom(p);let n=0;if(!Z)return 0;m=m||{};IK.ms=0;IK.bad='';
 // what the lamp did to the colours
 const k0=(()=>{if(q.C&&q.C.k)return q.C.k.map(v=>clamp(v,.55,2.6));const a=phHex(j.skin,null),b=m.skin;if(!a||!b)return [1,1,1];const A=ikLin(a),B=ikLin(b);/* (how bright it was there can be told from the skin; which colour the lamp had only roughly) */const l=ikLum(A)/Math.max(.004,ikLum(B));return A.map((v,i)=>clamp(l*Math.pow(v/Math.max(.004,B[i])/l,.4),.55,2.2));})();
 // (where the cloth beside it is known, that lies in the same light)
 const near=(raw,want)=>{if(!raw||!want)return k0;const a=ikLum(ikLin(raw).map((v,i)=>v*k0[i])),b=ikLum(ikLin(want));if(a<.05||b<.05)return k0;const f=clamp(b/a,.72,1.4);return k0.map(v=>v*f);};
 const done=(g,o)=>{wd.w=(wd.w||[]).filter(x=>x.g!==g);if(o)wd.w.push(Object.assign({g},o));};
 // the cloth itself
 if(wd)for(const [g,name,o] of [['t','top',wd],['j','jacket',wd.j],['b','bottom',wd.b]]){const T=W[name],kind=o&&o.p;if(!T||typeof T!=='object'||!kind||!(IK_WOVEN[kind]||IK_SPREAD.test(kind)))continue;const B=ikBox(T.cloth);if(!B)continue;
  // as much of it as a hand or two covers, out of the middle
  let w=(B[2]-B[0])*Z.x,h=(B[3]-B[1])*Z.y;const L=IK_WOVEN[kind]?.34:.24,cx=(B[0]+B[2])/2,cy=(B[1]+B[3])/2,e=.03;w=Math.min(w*(1-2*e),L);h=Math.min(h*(1-2*e),L);if(w<.035||h<.035)continue;const C=[cx-w/2/Z.x,cy-h/2/Z.y,cx+w/2/Z.x,cy+h/2/Z.y];if((C[2]-C[0])*P.w<36||(C[3]-C[1])*P.h<36)continue;
  const I=ikPiece(p,C,[0,0],240);if(!I)continue;const px=I.H*Z.y/I.h,want=phHex(name==='bottom'?sp.legs:name==='jacket'?o.c:sp.outfit_color,null),r=await ikAsk(I,{k:IK_WOVEN[kind]?'weave':'tile',p:IK_WOVEN[kind],px,light:k0});if(!on())return n;if(!r)continue;
  let c=null;if(r.y){const P0=r.p,a=r.a;if(!(P0>.006&&P0<.34)||r.x&&!(r.q>.006&&r.q<.34))continue;const al=r.x?Math.abs(a)<14?0:a:Math.abs(a)<16?0:Math.abs(a)>74?90:a;c={k:r.k,y:r.y,p:+P0.toFixed(4)};if(r.x){c.x=r.x;c.q=+r.q.toFixed(4);}if(al)c.a=Math.round(al);
    // a broad stripe lies where it lay
    if(!al&&g!=='b'&&P0>.05)c.h=+(Z.chin-((C[1]+C[3])/2-Z.c[1])*Z.y+r.o).toFixed(3);}
  else if(r.m)c={k:r.k,m:r.m,s:+r.s.toFixed(3)};if(!c)continue;
  // as light, all in all, as it was said to be
  // (its main colour, that is: whichever of them comes closest to the one that was named and is not just a thin line)
  if(want){const N=new Array(c.k.length).fill(0);let all=0;if(c.m){const O=ikC().ikOpen(c.m);for(const v of O.X){N[Math.min(v,N.length-1)]++;all++;}}else for(const s of [c.y,c.x||c.y])for(const q of s){N[clamp(q.charCodeAt(0)-97,0,N.length-1)]++;all++;}
   const H=ikC().ikHexLab,w=H(want);let u=-1,ud=1e9;c.k.forEach((h,i)=>{if(N[i]<all*.12)return;const q=H(h),d=Math.hypot(.4*(q[0]-w[0]),1.5*(q[1]-w[1]),1.5*(q[2]-w[2]));if(d<ud){ud=d;u=i;}});
   if(u>=0){const z=Math.sqrt(clamp((ikLum(ikLin(want))+.03)/(ikLum(ikLin(c.k[u]))+.03),.6,1.7));if(Math.abs(z-1)>.03)c.k=c.k.map(h=>{const v=ikLin(h),t=Math.min(z,.93/Math.max(.02,...v)),q0=new THREE.Color();q0.setRGB(...v.map(x=>clamp(x*t,0,1)));return '#'+q0.convertLinearToSRGB().getHexString();});}}
  if(!ikCloth(Object.assign({g},c)))continue;done(g,c);n++;q.own=0;}
 // what is printed on the chest
 {const T=W.top&&typeof W.top==='object'?W.top:null,B=T&&T.print&&typeof T.print==='object'&&ikBox(T.print.box);if(B&&wd){const bw=(B[2]-B[0])*P.w,bh=(B[3]-B[1])*P.h;if(Math.min(bw,bh)>=14&&Math.max(bw,bh)>=22){const pd=Math.max(4,Math.max(bw,bh)*.22),I=ikPiece(p,B,[pd,pd],256),mine=(wd.w||[]).some(x=>x.g==='t'),raw=!wd.p&&m.top||null,want=phHex(sp.outfit_color,null),r=I&&!mine&&await ikAsk(I,{k:'print',into:I.into,hint:raw,light:near(raw,want)});if(!on())return n;
   if(r&&r.fill>.02){const b=r.box,w=(b[2]-b[0])*I.W*Z.x,h=(b[3]-b[1])*I.H*Z.y,cx=I.x0+(b[0]+b[2])/2*I.W,cy=I.y0+(b[1]+b[3])/2*I.H,dx=(cx-Z.c[0])*Z.x/Math.max(.6,Math.cos(Z.yaw)),z=phOne(T.print_size,['small','medium','large'])||'medium',lim={small:[.035,.12],medium:[.10,.25],large:[.18,.31]}[z];
     // (the size that was said and the size that was measured have to agree roughly; else a hand or a bag was taken for it)
     if(w>lim[0]*.5&&w<lim[1]*1.9&&h<.55){const f=clamp(w,lim[0],lim[1])/w,W1=Math.min(w*f,.31,.36*w/h),H1=W1*h/w,y=clamp(Z.chin-(cy-Z.c[1])*Z.y,1.16,1.40),side=W1<.13&&Math.abs(dx)>.035;wd.g={m:r.m,k:r.k,w:+W1.toFixed(3),h:+H1.toFixed(3),y:+Math.min(y,1.43-H1/2).toFixed(3),x:side?+(Math.sign(dx)*clamp(Math.abs(dx),.05,.085)).toFixed(3):0};const t=wrTxt(T.print.text,12);if(t)wd.g.t=t;n++;}}}}}
 // what is drawn on the skin
 if(Array.isArray(lk.tt))for(let i=0;i<lk.tt.length;i++){const t=lk.tt[i],a=t.__j;if(!a)continue;const d=await ikFind(q,t,a,Z,P,m,on,k0);if(!on())return n;if(d)n++;}
 return n;}
/* one tattoo, where it is said to be. An arm or a leg is turned upright first */
async function ikFind(q,t,a,Z,P,m,on,k0){const B=ikBox(a.box);if(!B)return 0;const bw=(B[2]-B[0])*P.w,bh=(B[3]-B[1])*P.h;if(Math.max(bw,bh)<20||Math.min(bw,bh)<9)return 0;const limb=/^(upper arm|forearm|hand|shoulder|thigh|calf)$/.test(t.a),all=t.b==='sleeve'||t.b==='band',hint=m.skin||(h=>{if(!h||!k0)return null;const v=ikLin(h),c=new THREE.Color();c.setRGB(...v.map((x,i)=>clamp(x/k0[i],0,1)));return '#'+c.convertLinearToSRGB().getHexString();})(phHex(q.spec.skin_tone,null)),more={not:[m.top,m.jacket,m.bottom].filter(Boolean),ink:phHex(t.c,null),line:!/solid/.test(t.b||'')},X=P.w/Z.x,Y=P.h/Z.y,mpp=(X+Y)/2;
 if(!limb){const neck=t.a==='neck',pd=Math.max(5,Math.max(bw,bh)*.3),I=ikPiece(q.pic,B,[pd,pd],224);if(!I)return 0;const r=await ikAsk(I,Object.assign({k:'drawn',r:0,into:I.into,hint,all:0},more));if(!r||!on())return 0;const Q=ikWhere(t,Z.s),x0=(I.x0+(r.a[0]+(I.w-1)/2)/I.w*I.W-Z.c[0])*Z.x,x1=(I.x0+(r.a[1]+(I.w-1)/2+1)/I.w*I.W-Z.c[0])*Z.x,y0=Z.chin-(I.y0+r.y[0]*I.H-Z.c[1])*Z.y,y1=Z.chin-(I.y0+r.y[1]*I.H-Z.c[1])*Z.y,back=t.a==='back'?-1:1;
  if(neck){const R=.06,s=v=>Math.asin(clamp(v/R,-.95,.95));t.s=0;t.f='front';t.w=[s(x0),s(x1)];}else{const w=Math.min(.34,x1-x0),c=clamp((x0+x1)/2,-.16,.16)*back;t.s=0;t.w=[c-w/2,c+w/2];}const F=ikWhere(t,Z.s);t.y=[clamp((F.c.y-y0)/F.l,-.15,1),clamp((F.c.y-y1)/F.l,0,1.15)];t.m=r.m;t.k=r.k;return t.y[1]-t.y[0]>.02;}
 // the limb: from where to where it goes in the picture
 const f=ikPt(a.from),g=ikPt(a.to),F=ikWhere(t,Z.s);let ang=0,len=0,mid=[(B[0]+B[2])/2*P.w,(B[1]+B[3])/2*P.h],s0=null,C=B;if(f&&g){const dx=(g[0]-f[0])*P.w,dy=(g[1]-f[1])*P.h;len=Math.hypot(dx,dy);if(len>mpp*F.l*.3){ang=Math.atan2(-dx,dy);s0=((mid[0]-f[0]*P.w)*dx+(mid[1]-f[1]*P.h)*dy)/(len*len);
   // (half way towards the line between them, if that is close by; the skin itself tells the rest)
   const px=f[0]*P.w+s0*dx,py=f[1]*P.h+s0*dy;if(Math.hypot(px-mid[0],py-mid[1])<mpp*.05)mid=[(px+mid[0])/2,(py+mid[1])/2];}}
 const R={'upper arm':.049,forearm:.038,hand:.04,shoulder:.058,thigh:.082,calf:.052}[t.a]*mpp,hh=(Math.abs(Math.sin(ang))*bw+Math.abs(Math.cos(ang))*bh)/2,half=R*1.9;if(R<7)return 0;C=[(mid[0]-half)/P.w,(mid[1]-hh)/P.h,(mid[0]+half)/P.w,(mid[1]+hh)/P.h];
 // (a box that is turned: its own size is meant, not that of the straight one round it)
 const I=ikPiece(q.pic,[(mid[0]-.5)/P.w,(mid[1]-.5)/P.h,(mid[0]+.5)/P.w,(mid[1]+.5)/P.h],[half,hh*1.25+6],236,ang||1e-9);if(!I)return 0;const ih=hh/(hh*1.25+6)/2;const r=await ikAsk(I,Object.assign({k:'drawn',r:R*I.k,into:[.14,.5-ih,.86,.5+ih],hint,all},more));if(!r||!on())return 0;
 // along the limb: by its two ends, or else by what is usual for the place
 const L=len>mpp*F.l*.3?len:F.l*mpp,c=s0==null?.5:clamp(s0,.06,.94),H=(hh*1.25+6)*2;t.y=r.y.map(v=>clamp(c+(v-.5)*H/L,-.1,1.1));t.w=all?[-Math.PI,Math.PI]:r.a;t.m=r.m;t.k=r.k;if(t.y[1]-t.y[0]<.03)return 0;return 1;}
/* ---------- in words ---------- */
/* what the question asks for when there is a picture (b), and when there is none */
const IK_ASK=b=>`"tattoos": [] or up to 6 drawings that are tattooed on skin that can be seen, each {"at": "forearm"|"upper arm"|"hand"|"shoulder"|"chest"|"belly"|"back"|"neck"|"thigh"|"calf"|"face", "side": "left"|"right" (theirs, not the picture's)|"middle", "view": "outside"|"inside"|"front"|"back" (which side of it), "kind": "lines"|"solid"|"text"|"band" (all round)|"sleeve" (the whole part covered), "what": a few words, "color": "#hex" of the ink, "text": only if it is a short word${b?', "box": [left, top, right, bottom] of it in the first picture, "from": [x, y] and "to": [x, y] where that part of the arm or leg begins and ends there (shoulder to elbow, elbow to wrist, hip to knee, knee to ankle)':''}, "path": what it looks like as SVG path data, a few simple lines within 0 to 100${b?' (only if it is too small or too blurred in the picture to be copied)':''}}`;
const IK_PATH=/^[MmLlHhVvCcSsQqTtAaZz0-9eE ,.+-]{8,900}$/;
/* only what is allowed. old: those there were before (n: their number stays what it was) */
function ikWords(L,old){if(!Array.isArray(L))return old||null;const R=[];for(const t of L.slice(0,12)){if(!t||typeof t!=='object')continue;const n=+t.n;if(old&&Number.isInteger(n)&&old[n-1]&&!('at' in t)){R.push(old[n-1]);continue;}let a=String(t.at||'').toLowerCase().trim();a={arm:'forearm','lower arm':'forearm',bicep:'upper arm',biceps:'upper arm',wrist:'forearm',finger:'hand',fingers:'hand',leg:'calf','lower leg':'calf',shin:'calf','upper leg':'thigh',stomach:'belly',throat:'neck',cheek:'face',forehead:'face',torso:'chest'}[a]||a;if(!IK_ON.includes(a))continue;
  const sd=/left/i.test(t.side||'')?1:/right/i.test(t.side||'')?-1:0,f=phOne(t.view,IK_TURN)||(/^(chest|belly|neck|face)$/.test(a)?'front':a==='back'?'back':'outside'),b=phOne(t.kind,['lines','solid','text','band','sleeve'])||'lines',c=phHex(t.color,null),o={a,f,n:wrTxt(t.what,40)||'a drawing'};if(sd)o.s=sd;if(b!=='lines')o.b=b;if(c)o.c=c;const x=wrTxt(t.text,14);if(b==='text'||x){if(x)o.t=x;if(/arm|calf|thigh/.test(a))o.v=1;}if(typeof t.path==='string'&&IK_PATH.test(t.path.trim()))o.p=t.path.trim();if(b==='solid')o.i=1;
  // where it goes when nobody can say it more exactly
  const i=R.filter(q=>q.a===a&&q.s===o.s&&q.f===f).length,limb=/arm|hand|shoulder|thigh|calf/.test(a);o.y=b==='sleeve'?[-.04,1.02]:b==='band'?[.42+.2*i,.58+.2*i]:limb?[.22+.3*i,.70+.3*i].map(v=>Math.min(v,1)):a==='back'?[.06,.55]:a==='face'?[.45,.62]:[.15,.75];o.w=b==='sleeve'||b==='band'?[-3.1416,3.1416]:limb?[-.75,.75]:a==='neck'?[-.5,.5]:a==='back'?[-.11,.11]:a==='face'?[-.014,.014]:[-.05,.05];
  // (not to be kept: only for looking it up)
  if(t.box)Object.defineProperty(o,'__j',{value:t,enumerable:false,configurable:true});R.push(o);if(R.length>=IK_MOST)break;}
 return R.length?R:null;}
const ikTell=L=>L.map((t,i)=>({n:i+1,at:t.a,side:t.s===1?'left':t.s===-1?'right':'middle',view:t.f,kind:t.b||'lines',what:t.n}));
/* the box of a part of the picture back to the whole of it. V: that part */
function ikWhole(j,V){if(!V)return j;const X=v=>V[0]+(+v)*(V[2]-V[0]),Y=v=>V[1]+(+v)*(V[3]-V[1]),b=(o,k)=>{if(o&&Array.isArray(o[k])&&o[k].length>1)o[k]=o[k].map((v,i)=>i&1?Y(v):X(v));};b(j,'face_box');if(j.spots&&typeof j.spots==='object')for(const k in j.spots)b(j.spots,k);const W=j.wear;if(W&&typeof W==='object'){for(const k of ['top','jacket','bottom'])b(W[k]&&typeof W[k]==='object'?W[k]:null,'cloth');b(W.top&&W.top.print&&typeof W.top.print==='object'?W.top.print:null,'box');}if(Array.isArray(j.tattoos))for(const t of j.tattoos)if(t&&typeof t==='object')for(const k of ['box','from','to'])b(t,k);return j;}
/* the part of the picture that is worth sending: somebody small in a large picture is cut out, or nothing can be made out on them. F: the measured face */
function ikPart(pic,F){if(!F)return null;const w=pic.cv.width,h=pic.cv.height,fh=(F[3]-F[1])*h,cx=(F[0]+F[2])/2*w,x0=Math.max(0,cx-fh*4.6),x1=Math.min(w,cx+fh*4.6),y0=Math.max(0,F[1]*h-fh*1.5),y1=Math.min(h,F[3]*h+fh*9);return (x1-x0)*(y1-y0)<w*h*.72?[x0/w,y0/h,x1/w,y1/h]:null;}
function ikPartCv(pic,V,max){const P=ikFrom(pic),w=(V[2]-V[0])*P.w,h=(V[3]-V[1])*P.h,k=Math.min(1,max/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));const x=c.getContext('2d');x.imageSmoothingQuality='high';x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(P.img,V[0]*P.w,V[1]*P.h,w,h,0,0,c.width,c.height);return c;}
/* which of the pictures made here somebody needs */
function ikKeys(s,add){const w=wrOf(s),x=/^f/i.test(s.gender||'')?'f':'m';if(w&&Array.isArray(w.w))for(const c of w.w)if(ikCloth(c))add(JSON.stringify([c.k,c.m,c.x,c.y]));if(w&&w.g&&w.g.m)add('print'+w.g.m+w.g.k);const L=ikInks(s);if(L)add('ink'+x+JSON.stringify(L));}
function ikTidyUp(need){for(const [k,e] of IK.pic)if(!need.has(k)){IK.pic.delete(k);const t=e.isTexture?e:e.t;if(t&&t.dispose)t.dispose();}}
setTimeout(()=>{try{Object.assign(window.__JOB,{IK,ikC,ikPrintTex,ikClothTex,ikInk,ikInks,ikWords,ikTell,ikWhole,ikPart,phoInk,bshOf,ikWhere});}catch(e){}},0);
