/* ================= people, drawn better and lighter =================
   A person used to be eight or nine separate pieces, with a whole hidden body under the clothes. Now it is four: skin, eyes, hair and clothes, all on one set of bones.
   The skin nobody can see is left out, people further away use simpler shapes, and what that saves is spent on real clothes: dresses, tunics, robes and capes in their own colours,
   soft shade where things sit close together, eyes that blink, mouths that move and faces that show a mood.
   people.json holds the lists of what to draw at each distance (made from the same models). Without it everyone is drawn the old way. */
const LOOK={on:true,F:null,P:{},geo:new Map(),t:0,sway:{value:0},T:{value:0},near:4.6,mid:15,n:0};
try{if(localStorage.getItem('job.looks')==='0')LOOK.on=false;}catch(e){}
{const _la=loadAssets;loadAssets=async function(onP){const p=LOOK.on?fetch('people.json?v=2').then(r=>r.ok?r.json():null).then(j=>{if(j&&j.p)LOOK.F=j.p;}).catch(()=>{}):null;await _la(onP);if(p)try{await withTO(p,15000);}catch(e){}};}
function lookB64(s,T){const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return T===Uint8Array?u:new T(u.buffer);}
// the pieces of one body, all moved into the body's own resting pose so they can share its bones
function lookParts(s){if(LOOK.P[s])return LOOK.P[s];const F=LOOK.F,out={},A=s==='f'?[ASSETS.female,ASSETS.fclothes]:[ASSETS.body,ASSETS.clothes];const got=[];
 const take=(g,fn)=>{if(!g)return;g.scene.updateMatrixWorld(true);g.scene.traverse(m=>{if(m.isSkinnedMesh){const k=fn(m,m.material.name||'');if(k)got.push([s+'_'+k,m]);}});};
 take(A[0],(m,n)=>/Superhero/.test(n)?'superhero':/Eyes/.test(n)?'eyes':'eyebrows');
 take(A[1],(m,n)=>{const q=/(Arms|Body|Feet|Legs)/.exec(m.name+' '+((m.parent&&m.parent.name)||''));return q?q[1].toLowerCase()+(/Regular/.test(n)?'skin':''):null;});
 take(ASSETS.hair,()=>'hairlong');take(ASSETS.buns,()=>'hairbuns');
 const base=got.find(x=>x[0]===s+'_superhero');if(!base)return null;const ref=base[1].skeleton.boneInverses.map(m=>m.clone().multiply(base[1].bindMatrix));
 for(const [k,m] of got){const f=F[k],g=m.geometry,P=g.attributes.position;if(!f||f.n!==P.count)throw new Error('looks: '+k+' does not match ('+P.count+')');
  const n=P.count,pos=new Float32Array(n*3),nor=new Float32Array(n*3),N=g.attributes.normal,SI=g.attributes.skinIndex,SW=g.attributes.skinWeight,U=g.attributes.uv,uv=new Float32Array(n*2),si=new Uint8Array(n*4),sw=new Float32Array(n*4);
  let same=true;const M=m.skeleton.boneInverses.map((b,i)=>{const x=new THREE.Matrix4().copy(ref[i]).invert().multiply(b).multiply(m.bindMatrix),e=x.elements;for(let j=0;j<16;j++)if(Math.abs(e[j]-(j%5?0:1))>1e-5)same=false;return e;});
  const gI=(a,i,j)=>j===0?a.getX(i):j===1?a.getY(i):j===2?a.getZ(i):a.getW(i);
  for(let i=0;i<n;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),a=N.getX(i),b=N.getY(i),c=N.getZ(i);let X=0,Y=0,Z=0,A1=0,B1=0,C1=0,ws=0;
   for(let j=0;j<4;j++){const w=gI(SW,i,j);si[i*4+j]=gI(SI,i,j);sw[i*4+j]=w;ws+=w;}
   for(let j=0;j<4;j++){const w=sw[i*4+j]=sw[i*4+j]/(ws||1);if(!w)continue;if(same)continue;const e=M[si[i*4+j]];X+=w*(e[0]*x+e[4]*y+e[8]*z+e[12]);Y+=w*(e[1]*x+e[5]*y+e[9]*z+e[13]);Z+=w*(e[2]*x+e[6]*y+e[10]*z+e[14]);A1+=w*(e[0]*a+e[4]*b+e[8]*c);B1+=w*(e[1]*a+e[5]*b+e[9]*c);C1+=w*(e[2]*a+e[6]*b+e[10]*c);}
   if(same){X=x;Y=y;Z=z;A1=a;B1=b;C1=c;}const l=Math.hypot(A1,B1,C1)||1;pos[i*3]=X;pos[i*3+1]=Y;pos[i*3+2]=Z;nor[i*3]=A1/l;nor[i*3+1]=B1/l;nor[i*3+2]=C1/l;uv[i*2]=U.getX(i);uv[i*2+1]=U.getY(i);}
  const idx=f.L[0]?lookB64(f.L[0],Uint16Array):g.index.array;
  out[k.slice(2)]={n,pos,nor,uv,si,sw,ao:lookB64(f.a,Uint8Array),z:f.z?lookB64(f.z,Uint8Array):null,L:[idx].concat(f.L.slice(1).map(x=>lookB64(x,Uint16Array))),S:f.S?f.S.map(x=>x?lookB64(x,Uint16Array):null):null,B:f.B?f.B.map(x=>lookB64(x,Uint16Array)):null,m};}
 if(s==='m'&&out.superhero){const p=out.superhero.pos;for(let i=0;i<out.superhero.n;i++){const y=p[i*3+1],z=p[i*3+2];if(y>1.4&&y<1.55&&z<-.04){const x=p[i*3],dz=z+.05,r=Math.hypot(x,dz)||1,k=Math.min(1,(1.55-y)/.025)*Math.min(1,(-.04-z)/.03),t=Math.max(0,r-.014*k)/r;p[i*3]=x*t;p[i*3+2]=-.05+dz*t;}}}   // the nape of a man's neck stood a few millimetres outside his collar, and its ragged lower edge showed on a light shirt: tucked under
 out.bones=base[1].skeleton.bones.map(b=>b.name);
 // a face turns with the head alone. A few hundredths of it hung on the neck: with every nod the lids slid a millimetre over the eyes, and an eyeball could show below its lower lid
 {const q=out.superhero,H=out.bones.indexOf('Head');if(q&&H>=0)for(let i=0;i<q.n;i++){let h=-1,o=0;for(let k=0;k<4;k++){const w=q.sw[i*4+k];if(!w)continue;if(q.si[i*4+k]===H)h=k;else o+=w;}if(h<0||!o||o>=.16)continue;const t=smooth(.06,.16,o);for(let k=0;k<4;k++)q.sw[i*4+k]=k===h?1-o*t:q.sw[i*4+k]*t;}}
 return LOOK.P[s]=out;}
// how light or dark each kind of cloth is in the picture it is painted with, so any colour comes out as chosen
const LK_REF={m:{1:.2,2:.16,3:.1,4:.2,5:.17,6:.68,8:.5},f:{1:.56,2:.25,3:.115,4:.2,5:.14,6:.68,8:.125}};
function lookJoin(s,keys,extra,short){const P=lookParts(s),R=LK_REF[s];let nv=0;const maps=[],src=keys.map(k=>P[k]).filter(Boolean);
 for(const p of src){const mp=new Int32Array(p.n).fill(-1);let I=p.L[0];if(short&&p.short)I=p.short;for(let i=0;i<I.length;i++)if(mp[I[i]]<0)mp[I[i]]=nv++;maps.push(mp);}
 const ex=extra||[];const vb=nv;for(const e of ex)nv+=e.n;
 const pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),uv=new Float32Array(nv*2),si=new Uint8Array(nv*4),sw=new Float32Array(nv*4),al=new Uint8Array(nv*4);
 src.forEach((p,q)=>{const mp=maps[q];for(let i=0;i<p.n;i++){const j=mp[i];if(j<0)continue;for(let k=0;k<3;k++){pos[j*3+k]=p.pos[i*3+k];nor[j*3+k]=p.nor[i*3+k];}uv[j*2]=p.uv[i*2];uv[j*2+1]=p.uv[i*2+1];for(let k=0;k<4;k++){si[j*4+k]=p.si[i*4+k];sw[j*4+k]=p.sw[i*4+k];}
  const z=p.z?p.z[i]:0;al[j*4]=p.brow?1:z;al[j*4+1]=p.ao[i];al[j*4+3]=Math.round((R[z]||.5)*255);}});
 let o=vb;for(const e of ex){pos.set(e.pos,o*3);nor.set(e.nor,o*3);uv.set(e.uv,o*2);si.set(e.si,o*4);sw.set(e.sw,o*4);al.set(e.al,o*4);e.at=o;o+=e.n;}
 const A={position:new THREE.BufferAttribute(pos,3),normal:new THREE.BufferAttribute(nor,3),uv:new THREE.BufferAttribute(uv,2),skinIndex:new THREE.BufferAttribute(si,4),skinWeight:new THREE.BufferAttribute(sw,4),aL:new THREE.BufferAttribute(al,4)};
 const lods=[],far=src.every(p=>p.L.length>4)?[]:null;for(let l=0;l<(far?5:3);l++){const T=[];src.forEach((p,q)=>{const mp=maps[q],I=(short&&p.short)?(l?p.shortL[l]:p.short):p.L[l],hid=p===P.superhero;for(let i=0;i<I.length;i+=3){if(hid){const Y=(p.pos[I[i]*3+1]+p.pos[I[i+1]*3+1]+p.pos[I[i+2]*3+1])/3,X=Math.abs(p.pos[I[i]*3]+p.pos[I[i+1]*3]+p.pos[I[i+2]*3])/3;if(s==='f'?Y<1.452:Y<1.505&&X>.036)continue;}const a=mp[I[i]],b=mp[I[i+1]],c=mp[I[i+2]];if(a>=0&&b>=0&&c>=0)T.push(a,b,c);}});for(const e of ex)for(const i of e.L[Math.min(l,e.L.length-1)])T.push(i+e.at);if(l>2){far.push(new Uint16Array(T));continue;}
  const g=new THREE.BufferGeometry();for(const k in A)g.setAttribute(k,A[k]);g.setIndex(new THREE.BufferAttribute(nv>65535?new Uint32Array(T):new Uint16Array(T),1));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.9,0),2);g.userData.bigBS=1;lods.push(g);}
 if(far)lods.far=far;return lods;}
const lkS=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
// a skirt, tunic or robe: rings of cloth around the hips that hang from both legs. prof: [height, to the side, to the front, to the back]
function lookSkirt(s,prof,o){o=o||{};const P=lookParts(s),bi=n=>P.bones.indexOf(n),B={p:bi('pelvis'),tl:bi('thigh_l'),tr:bi('thigh_r'),cl:bi('calf_l'),cr:bi('calf_r'),s1:bi('spine_01')};const zc=-.03,SEG=[40,20,12],rows=prof.length,folds=o.folds||9,R={L:[[],[],[],[]]};
 const pos=[],uv=[],si=[],sw=[],al=[],ids=[];let n=0;const y0=prof[0][0],y1=prof[rows-1][0];
 const seg=SEG[0];for(const inner of [0,1]){for(let r=0;r<rows;r++)for(let k=0;k<=seg;k++){const a=k/seg*TAU,sa=Math.sin(a),ca=Math.cos(a),[y,rx,rf,rb]=prof[r];const t=(y0-y)/(y0-y1);const rz=ca>0?rf:rb;
   const pl=1+(o.pleat==null?.075:o.pleat)*t*Math.cos(folds*a+Math.sin(a*3)*.8);const off=inner?-.006:0;pos.push((rx*pl+off)*sa,y-(o.wave||0)*t*t*(.5+.5*Math.cos(folds*a)),zc+(rz*pl+off)*ca);
   uv.push(.17+.24*(.5+.5*Math.sin(a*1.5)),.43+.19*t);
   const f=lkS(-.55,.55,sa),h=lkS(.99,.74,y),c=lkS(.63,.40,y)*.86;/* below the knee it hangs from the shin: of somebody who sits down it falls over the knees instead of standing out like an umbrella */const w=[1-h,h*(1-c)*f,h*(1-c)*(1-f),h*c*f,h*c*(1-f)];
   // four bones at most: at the front and the back below the knee the shin that matters less is left out
   let q=[[B.p,w[0]],[B.tl,w[1]],[B.tr,w[2]],[B.cl,w[3]],[B.cr,w[4]]].sort((x,z)=>z[1]-x[1]).slice(0,4),ws=q.reduce((x,z)=>x+z[1],0);for(const [b,v] of q){si.push(b);sw.push(v/ws);}
   al.push(9,inner?95:Math.round(255*(.8+.2*Math.min(1,t*3+.2))*(1-.18*t*(.5-.5*Math.cos(folds*a+Math.sin(a*3)*.8)))),Math.round(t*255),Math.round(.54*255));n++;}
 }
 const id=(inn,r,k)=>(inn?rows*(seg+1):0)+r*(seg+1)+k;
 for(let l=0;l<4;l++){const st=l===0?1:l===1?2:Math.round(seg/10),rs=l>1?2:1;const I=R.L[l];for(const inn of (l===3?[0]:[0,1])){let r=0;while(r<rows-1){const r2=Math.min(rows-1,r+rs);for(let k=0;k<seg;k+=st){const a=id(inn,r,k),b=id(inn,r,k+st),c=id(inn,r2,k),d=id(inn,r2,k+st);if(inn)I.push(a,b,c,b,d,c);else I.push(a,c,b,b,c,d);}r=r2;}}}
 return lookPiece(R,n,pos,uv,si,sw,al,(rows)*(seg+1),seg);}
function lookPiece(R,n,pos,uv,si,sw,al,half,seg){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(R.L[0].slice());g.computeVertexNormals();const N=g.attributes.normal;
 if(seg)for(let r=0;r*(seg+1)<n;r++){const a=r*(seg+1),b=a+seg;const x=N.getX(a)+N.getX(b),y=N.getY(a)+N.getY(b),z=N.getZ(a)+N.getZ(b),l=Math.hypot(x,y,z)||1;N.setXYZ(a,x/l,y/l,z/l);N.setXYZ(b,x/l,y/l,z/l);}
 return {n,pos:Float32Array.from(pos),nor:Float32Array.from(N.array),uv:Float32Array.from(uv),si:Uint8Array.from(si),sw:Float32Array.from(sw),al:Uint8Array.from(al),L:R.L};}
// a cape: hangs from the shoulders down the back
function lookCape(s,y1){const P=lookParts(s),bi=n=>P.bones.indexOf(n),b3=bi('spine_03'),b1=bi('spine_01'),bp=bi('pelvis'),bn=bi('neck_01');const f=s==='f',top=f?1.475:1.525,W=f?.165:.215,rows=9,seg=16,R={L:[[],[],[],[]]},pos=[],uv=[],si=[],sw=[],al=[];let n=0;
 for(const inner of [0,1])for(let r=0;r<rows;r++)for(let k=0;k<=seg;k++){const t=r/(rows-1),y=top+(y1-top)*t,a=Math.PI*(.56+.88*k/seg),sa=Math.sin(a),ca=Math.cos(a);const sh=lkS(0,.16,t);
   const rx=(f?.07:.085)+(W-(f?.07:.085))*sh+.075*t,rz=.095+.045*sh+(.13)*t;const pl=1+.07*t*Math.cos(k/seg*TAU*3.5);const off=inner?-.007:0;
   pos.push(-(rx*pl+off)*sa,y+(sh<1?(1-sh)*.0:0),-.045+(rz*pl+off)*ca);uv.push(.17+.24*k/seg,.43+.19*t);
   const lo=lkS(.25,.75,t);si.push(b3,b1,bp,bn);const wn=(1-sh)*.35;sw.push((1-lo)*(1-wn),lo*.45,lo*.55,(1-lo)*wn);al.push(10,inner?90:Math.round(255*(.78+.22*sh)*(1-.16*t*(.5-.5*Math.cos(k/seg*TAU*3.5)))),Math.round(t*255),Math.round(.54*255));n++;}
 const id=(inn,r,k)=>(inn?rows*(seg+1):0)+r*(seg+1)+k;
 for(let l=0;l<4;l++){const st=l?2:1,rs=l===1?1:l?2:1,I=R.L[l];for(const inn of (l===3?[0]:[0,1]))for(let r=0;r<rows-1;r+=rs)for(let k=0;k<seg;k+=st){const r2=Math.min(rows-1,r+rs),a=id(inn,r,k),b=id(inn,r,k+st),c=id(inn,r2,k),d=id(inn,r2,k+st);if(inn)I.push(a,c,b,b,c,d);else I.push(a,b,c,b,d,c);}}
 const q=lookPiece(R,n,pos,uv,si,sw,al,0,0);return q;}
const LK_CUT={ // what each kind of dress is made of: pieces of the garment, then cloth added to it
 f:{dress:[['arms','body','feet'],[[1.125,.128,.146,.08],[1.06,.178,.162,.135],[.97,.212,.176,.172],[.82,.238,.196,.198],[.6,.268,.224,.236],[.48,.283,.238,.253],[.36,.298,.252,.27],[.11,.326,.284,.304]]],
    skirt:[['arms','body','feet'],[[1.125,.128,.146,.08],[1.06,.178,.162,.135],[.97,.214,.178,.174],[.84,.244,.2,.204],[.68,.276,.232,.246],[.585,.291,.248,.265],[.5,.306,.264,.284]]],
    trousers:[['arms','body','legs','feet'],null],
    robe:[['arms','body','feet'],[[1.2,.118,.15,.07],[1.06,.178,.166,.137],[.95,.212,.178,.176],[.78,.232,.192,.196],[.63,.245,.204,.211],[.5,.258,.216,.226],[.3,.272,.233,.247],[.09,.286,.25,.268]]]},
 m:{work:[['arms','armsskin','body','legs','feet'],null],
    tunic:[['arms','armsskin','body','legs','feet'],[[1.085,.166,.164,.118],[1.02,.2,.164,.158],[.94,.222,.172,.186],[.82,.238,.186,.2],[.66,.26,.208,.224]]],
    robe:[['arms','armsskin','body','feet'],[[1.085,.166,.164,.118],[1.02,.204,.168,.164],[.92,.222,.178,.188],[.74,.234,.19,.2],[.58,.24,.198,.208],[.44,.246,.206,.216],[.3,.252,.213,.225],[.13,.258,.222,.234]]]}};
function lookCloth(s,cut,cape){const k=s+'|'+cut+'|'+(cape||0);let g=LOOK.geo.get(k);if(g)return g;const C=LK_CUT[s][cut]||LK_CUT[s][s==='f'?'dress':'work'];const ex=[];if(C[1])ex.push(lookSkirt(s,C[1],cut==='robe'?{pleat:.05,folds:8}:cut==='tunic'?{pleat:.05,folds:7}:{}));if(cape)ex.push(lookCape(s,cape));
 g=lookJoin(s,C[0].filter(x=>x!=='armsskin'),ex);LOOK.geo.set(k,g);return g;}
function lookSkinGeo(s){const k=s+'|skin';let g=LOOK.geo.get(k);if(!g){g=lookJoin(s,s==='m'?['superhero','armsskin']:['superhero']);LOOK.geo.set(k,g);}return g;}
function lookEyeGeo(s){const k=s+'|eyes';let g=LOOK.geo.get(k);if(!g){g=lookJoin(s,['eyes']);LOOK.geo.set(k,g);}return g;}
// hair and eyebrows together. "short" is the long hair with everything below the ears cut away
function lookHairGeo(s,style){const k=s+'|hair|'+style;let g=LOOK.geo.get(k);if(g)return g;const P=lookParts(s);if(P.eyebrows)P.eyebrows.brow=1;const h=style==='bald'||style==='buzz'?null:style==='buns'?'hairbuns':'hairlong';
 if(style==='short'&&!P.hairlong.short){const q=P.hairlong,Y=s==='f'?1.6:1.648;const cut=I=>{const o=[];for(let i=0;i<I.length;i+=3){let lo=9;for(let j=0;j<3;j++)lo=Math.min(lo,q.pos[I[i+j]*3+1]);if(lo>Y)o.push(I[i],I[i+1],I[i+2]);}return o;};q.short=cut(q.L[0]);q.shortL=[q.short].concat(q.S?q.S.slice(1):[cut(q.L[1]),cut(q.L[2])]);}
 g=lookJoin(s,h?['eyebrows',h]:['eyebrows'],null,style==='short');LOOK.geo.set(k,g);return g;}
/* ---- the finishes ---- */
const LK_HEAD='attribute vec4 aL;\nvarying float vAO;\n';
function lookFace(s){const P=lookParts(s),e=P.eyes,b=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(let i=0;i<e.L[0].length;i++){const j=e.L[0][i]*3;if(e.pos[j]<=0)continue;for(let k=0;k<3;k++){b[k]=Math.min(b[k],e.pos[j+k]);b[k+3]=Math.max(b[k+3],e.pos[j+k]);}}
 return {eye:new THREE.Vector4((b[0]+b[3])/2,(b[1]+b[4])/2,b[5]-(b[3]-b[0])/2,(b[3]-b[0])/2),lip:s==='f'?new THREE.Vector4(1.5775,.09,.021,1):new THREE.Vector4(1.6155,.091,.023,1)};}
// where a beard grows: jaw, chin and upper lip, not the mouth
const LK_BEARD=`uniform float uGoat;uniform vec4 uBuzz;
// hair cut down to the scalp: how much of it there is at a place on the head (thinner towards the neck and round the ears)
float lkBuzz(vec3 p){float ax=abs(p.x),H=p.z>.02?mix(1.7,1.765,smoothstep(.02,.075,p.z)):mix(1.635,1.7,smoothstep(-.05,.02,p.z));
 float k=smoothstep(H,H+mix(.05,.007,smoothstep(.03,.075,p.z)),p.y);k*=1.-smoothstep(.078,.084,ax)*(1.-smoothstep(1.712,1.728,p.y));return k;}
float lkBeard(vec3 p){float ax=abs(p.x),r=p.y-uLip.x,b=max(0.,.07-p.z);float jaw=-.037+b*.36,top=.003+max(0.,.055-p.z)*.85;
 float k=smoothstep(jaw-.014,jaw+.003,r)*(1.-smoothstep(top-.004,top+.008,r));k=max(k,(1.-smoothstep(.026,.035,ax))*smoothstep(.006,.0085,r)*(1.-smoothstep(.016,.021,r))*step(.06,p.z));
 k*=1.-(1.-smoothstep(.02,.027,ax))*smoothstep(-.0125,-.009,r)*(1.-smoothstep(.006,.0085,r))*step(.06,p.z);return k*smoothstep(-.014,.004,p.z)*mix(1.,max(.14,1.-smoothstep(.03,.046,ax)),uGoat);}   // uGoat: only round the mouth and on the chin, a shadow elsewhere
`;
const LK_FACE_V=`
  if(uBeard.w>.02)transformed+=normal*lkBeard(position)*(.0012+uBeard.w*.0085);
  if(uBuzz.w>.5)transformed+=normal*lkBuzz(position)*.006;
 vAO=aL.y/255.;vBP=position;
 { vec3 fp=vec3(abs(position.x),position.yz);
   vec3 d=fp-uEye.xyz;float r=length(d);float k=1.-smoothstep(uEye.w*1.08,uEye.w*1.75,r);
   if(k>0.&&uBlink>0.){float up=smoothstep(-uEye.w*.35,uEye.w*.2,d.y);float an=uBlink*k*mix(-.22,.86,up);float c=cos(an),s=sin(an);vec3 q=vec3(d.x,d.y*c-d.z*s*sign(1.),d.z*c+d.y*s);
     q*=max(1.,(uEye.w*1.05)/max(length(q),1e-4)*step(.0,q.z));transformed.y=uEye.y+q.y;transformed.z=uEye.z+q.z;}
   float jw=smoothstep(uLip.x+.001,uLip.x-.012,position.y)*smoothstep(uLip.x-.075,uLip.x-.04,position.y)*smoothstep(.0,.05,position.z)*(1.-smoothstep(.03,.062,fp.x));transformed.y-=uJaw*.0105*jw;transformed.z-=uJaw*.002*jw;
   float cr=exp(-pow((fp.x-uLip.z)/.011,2.)-pow((position.y-uLip.x)/.012,2.))*step(.03,position.z);transformed.y+=uSmile*.0052*cr;transformed.x+=sign(position.x)*max(uSmile,0.)*.0022*cr;transformed.z-=max(uSmile,0.)*.001*cr;
   float ck=exp(-pow((fp.x-.034)/.017,2.)-pow((position.y-uLip.x-.028)/.016,2.))*step(.03,position.z);transformed.z+=max(uSmile,0.)*.0028*ck;transformed.y+=max(uSmile,0.)*.0018*ck;
 }`;
const LK_FACE_F=`
 { float ao=vAO;diffuseColor.rgb*=mix(vec3(.62,.5,.46),vec3(1.),smoothstep(0.,.85,ao));
   if(uBeard.w>.02){float bk=lkBeard(vBP),st=fract(sin(dot(floor(vec2(vBP.x*900.+vBP.y*160.,vBP.y*230.)),vec2(12.9898,78.233)))*43758.5453);diffuseColor.rgb=mix(diffuseColor.rgb,uBeard.rgb*(.72+.5*st),clamp(bk*(.42+uBeard.w*.7)*(1.-.25*st*(1.-uBeard.w)),0.,.96));}
    if(uJaw>.02){vec2 m=vec2(vBP.x/(uLip.z*.82),(vBP.y-uLip.x+.0005)/.0042);float o=(1.-smoothstep(.55,1.,length(m)))*step(.04,vBP.z)*smoothstep(.02,.3,uJaw);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.055,.012,.012),o*.92);}
    if(uTat>.5){float ax=abs(vBP.x),m=smoothstep(.475,.495,ax)*(1.-smoothstep(.655,.685,ax));if(m>0.){float an=atan(vBP.y-1.45,vBP.z+.078),f=sin(ax*74.+2.5*sin(an*3.+ax*19.))+.7*sin(an*6.-ax*41.);float ink=max(1.-smoothstep(.04,.3,abs(f)),.85*smoothstep(.95,1.25,f));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.035,.05,.065),m*ink*.8);}}   // drawings in ink on the forearms: lines, and a few filled shapes
    if(uBuzz.w>.5){float bz=lkBuzz(vBP);if(bz>0.){float st=fract(sin(dot(floor(vec2(vBP.x*820.+vBP.z*410.,vBP.y*640.+vBP.z*230.)),vec2(12.9898,78.233)))*43758.5453);diffuseColor.rgb=mix(diffuseColor.rgb,uBuzz.rgb*(.6+.5*st),bz*(.9+.08*st));}}
 }`;
// the original shapes carry tangents and vertex colours, the new ones do not: unasked, both would turn every pixel black
function lkClone(src){const m=src.clone();m.vertexColors=false;if(m.vertexTangents){m.vertexTangents=false;if(m.normalScale)m.normalScale.y=-m.normalScale.y;}return m;}
function lookSkinMat(src,s,color,U){const m=lkClone(src);m.name='MI_Superhero_Look';m.skinning=true;m.roughness=.7;m.metalness=0;m.envMapIntensity=.7;if(color){m.color=LC(color);const l=m.color.r*.3+m.color.g*.59+m.color.b*.11;if(l<.12)m.color.multiplyScalar(Math.pow(.12/Math.max(.02,l),.55));}
 m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);sh.vertexShader='attribute vec4 aL;\nvarying float vAO;varying vec3 vBP;uniform vec4 uEye,uLip;uniform float uBlink,uJaw,uSmile;uniform vec4 uBeard;\n'+LK_BEARD+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>'+LK_FACE_V);
  sh.fragmentShader='varying float vAO;varying vec3 vBP;uniform vec4 uLip,uBeard;uniform float uJaw,uTat;\n'+LK_BEARD+sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>'+LK_FACE_F).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n if(uBuzz.w>.5)roughnessFactor=mix(roughnessFactor,1.,lkBuzz(vBP));');};
 m.customProgramCacheKey=()=>'lkskin4';return m;}
// eyes: the white, the iris with its dark rim, the pupil and a glint; they can look about a little
function lookEyeMat(color,U){const m=new THREE.MeshStandardMaterial({skinning:true,roughness:.12,metalness:0,color:0xffffff});m.name='MI_Eyes_Look';m.envMapIntensity=.8;const ic={value:LC(color||'#5a4030')};U.uIris=ic;
 m.onBeforeCompile=sh=>{sh.uniforms.uEye=U.uEye;sh.uniforms.uGaze=U.uGaze;sh.uniforms.uIris=ic;sh.vertexShader='varying vec3 vEp;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vEp=position;');
  sh.fragmentShader='varying vec3 vEp;uniform vec4 uEye;uniform vec2 uGaze;uniform vec3 uIris;\n'+sh.fragmentShader.replace('#include <map_fragment>',`
  { vec3 d=(vec3(abs(vEp.x),vEp.yz)-uEye.xyz)/uEye.w;float sx=sign(vEp.x);vec2 q=vec2(d.x*sx,d.y)-uGaze;float a=length(q);vec3 c=vec3(.78,.74,.7)*(1.-.3*smoothstep(.45,1.,abs(d.x)));
    float ir=1.-smoothstep(.52,.57,a);vec3 ii=uIris*(1.1+1.1*smoothstep(.35,-.45,q.y))+.02;ii*=1.-.72*smoothstep(.38,.54,a);ii*=1.-.97*(1.-smoothstep(.2,.25,a));c=mix(c,ii,ir);c*=1.-.62*smoothstep(.12,.62,d.y);
    diffuseColor.rgb*=c;float gl=1.-smoothstep(.07,.12,length(q-vec2(-.17,.2)));totalEmissiveRadiance+=vec3(.55)*gl; }`);};
 m.customProgramCacheKey=()=>'lkeye1';return m;}
function lookHairMat(src,color,brow,U){const m=lkClone(src);m.name='MI_Hair_Look';m.skinning=true;m.color=LC(color);m.roughness=.58;m.metalness=0;const ub=U.uBrowK={value:brow};
 m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);sh.uniforms.uBrowK=ub;sh.vertexShader='attribute vec4 aL;\nvarying float vAO;varying float vBr;uniform vec2 uBrow;uniform float uBrowK;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 vAO=aL.y/255.;vBr=1.;if(aL.x>.5){vAO=1.;vBr=uBrowK;float ix=1.-smoothstep(.008,.05,abs(position.x));transformed.y+=uBrow.x*.0055+uBrow.y*(ix-.35)*.0075;}`);
  sh.fragmentShader='varying float vAO;varying float vBr;\n'+sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb*=vBr*mix(.42,1.08,smoothstep(0.,.9,vAO));');};
 m.customProgramCacheKey=()=>'lkhair1';return m;}
function lookClothMat(src,pal,trim,fem){const m=lkClone(src);m.name='MI_Peasant_Look';m.skinning=true;m.color=new THREE.Color(1,1,1);const up={value:pal},ut={value:trim};m.userData.pal=pal;m.userData.trim=trim;
 m.onBeforeCompile=sh=>{sh.uniforms.uPal=up;sh.uniforms.uTrim=ut;sh.uniforms.uLi={value:fem?new THREE.Vector2(.36,.45):new THREE.Vector2(.2,.27)};sh.uniforms.uLT=LOOK.T;sh.vertexShader='attribute vec4 aL;\nvarying vec4 vL;varying vec3 vC,vCP;uniform vec3 uPal[11];uniform float uLT;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 vCP=position;
 {int zi=int(aL.x+.5);vC=uPal[zi];vL=vec4(aL.x,aL.yzw/255.);if(aL.x>8.5){float ph=uLT*1.9+position.x*7.+modelMatrix[3][0]*1.7;transformed.z+=sin(ph)*.011*vL.z*vL.z;transformed.x+=sin(ph*.73+1.)*.008*vL.z*vL.z;}}`);
  /* long skirts: keep their own folds from throwing saw-teeth of shadow on themselves */sh.vertexShader=sh.vertexShader.replace('#include <shadowmap_vertex>',()=>THREE.ShaderChunk.shadowmap_vertex.replace(/directionalLightShadows\[ i \]\.shadowNormalBias/g,'(directionalLightShadows[ i ].shadowNormalBias+(aL.x>8.5?.06:0.))'));sh.uniforms.uApr=m.userData.apr=m.userData.apr||{value:new THREE.Vector4(1,1,1,0)};sh.fragmentShader='varying vec4 vL;varying vec3 vC,vCP;uniform vec4 uApr;uniform vec3 uPal[11];uniform vec3 uTrim;uniform vec2 uLi;\n'+sh.fragmentShader.replace('#include <map_fragment>',`
 { vec4 tx=mapTexelToLinear(texture2D(map,vUv));float lu=sqrt(max(dot(tx.rgb,vec3(.3,.59,.11)),0.));vec3 c=vC;float ref=vL.w;
   if(vL.x>1.5&&vL.x<2.5){float li=smoothstep(uLi.x,uLi.y,lu);c=mix(c,uPal[7],li);ref=mix(ref,.54,li);}
   if(vL.x>8.5){float h=vL.z;c=mix(c,uTrim,smoothstep(.9,.905,h)*(1.-smoothstep(.965,.97,h)));}
   if(uApr.w>.5&&vCP.z>0.&&(vL.x<.5||(vL.x>1.5&&vL.x<2.5)||(vL.x>4.5&&vL.x<5.5)||(vL.x>8.5&&vL.x<9.5))){float ax=abs(vCP.x),y=vCP.y,wd=y<1.04?.13+(1.04-y)*.2:.095;float in1=(1.-smoothstep(wd-.003,wd+.003,ax))*(1.-smoothstep(1.265,1.271,y))*smoothstep(.555,.561,y);float hem=max(smoothstep(wd-.02,wd-.017,ax),max(smoothstep(1.245,1.248,y),1.-smoothstep(.575,.578,y)));float pk=(1.-smoothstep(.052,.055,ax))*step(.80,y)*step(y,.905);
     c=mix(c,uApr.rgb*(1.-.16*hem)*(1.-.1*pk),in1);ref=mix(ref,max(lu,.2),in1*.75);if(y>1.03&&y<1.055&&vCP.z>-.2)c=uApr.rgb*.8;}
   float dt=clamp(lu/ref,.42,1.7);c*=mix(1.,dt,vL.x>7.5&&vL.x<8.5?.4:.72);c*=mix(vec3(.4,.38,.42),vec3(1.),smoothstep(0.,.9,vL.y));diffuseColor.rgb*=c; }`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=vL.x>5.5&&vL.x<6.5?.35:vL.x>3.5&&vL.x<5.5?.62:.88;').replace('#include <metalnessmap_fragment>','float metalnessFactor=vL.x>5.5&&vL.x<6.5?.85:0.;');};
 m.customProgramCacheKey=()=>'lkcloth4';return m;}
// the clothes in the chosen art style (their colours live in the cloth itself, out of reach of the usual recolouring)
function lookPaint(m){const u=m.userData,P=m.material.userData.pal,t=m.material.userData.trim;if(!P||!u.pal0)return;const f=(a,b)=>{const c=typeof mghCol==='function'?mghCol(b.r,b.g,b.b):b;a.setRGB(c.r,c.g,c.b);};for(let i=0;i<P.length;i++)f(P[i],u.pal0[i]);f(t,u.trim0);u.st=typeof STYLE==='undefined'?'':STYLE;}
/* ---- who wears what ---- */
const _lkh={h:0,s:0,l:0};
function lkTone(hex,l0,l1,s1){const c=new THREE.Color(hex||'#8a6a4a');c.getHSL(_lkh);c.setHSL(_lkh.h,Math.min(s1==null?.62:s1,_lkh.s*1.05),Math.min(l1==null?.7:l1,Math.max(l0==null?.36:l0,_lkh.l)));return c.convertSRGBToLinear();}
const LK_TROU=['#6b5a48','#55606e','#5f6650','#7a6a56','#4e4a58','#74573c'],LK_BOOT=['#6a4326','#4e3524','#7d5a38','#3f3430'],LK_LINEN=['#efe6d2','#e6dac0','#f4efe4','#dfe3dc'];
function lookDress(spec,fem,job){const h=hashStr((spec.name||'')+'|dress|'+(spec.created||'')),age=spec.age_stage||'adult',role=String(spec.role||'')+' '+String(spec.job||'');const P=a=>a[(h>>>3)%a.length];
 const jers=!job&&spec.wear==='jersey',plain=jers||!job&&spec.wear==='plain',main=job?lkTone('#4a3026',.1,.5):lkTone(spec.outfit_color,plain?.05:.36,.66),acc=job?lkTone('#c79a4a',.4,.6):lkTone(spec.accC||spec.eye_color||'#c9822e',.42,.68),linen=job?lkTone('#d3c8a6',0,1,1).multiplyScalar(.6):lkTone(LK_LINEN[(h>>>7)%4],0,1,1).multiplyScalar(.6);
 const tr=lkTone(job?'#3b2822':spec.legs||P(LK_TROU),job||spec.legs?.1:.3,.6),bt=lkTone(job?'#64452a':LK_BOOT[(h>>>5)%4],.22,.5),le=lkTone(['#8a5a32','#6b452a','#5a3f30'][(h>>>9)%3],.26,.5),gold=lkTone('#d9b45a',.5,.7,1),hand=LC(spec.skin_tone||'#f0c3a0').multiply(LC('#cf9a74'));
 let cut,cape=0,sleeve=linen,vest=main,skirt=main;const r=(h%100)/100,lead=/leader|mayor|king|queen|elder|chief|priest|prophet/i.test(role)||spec.elder;
 if(fem){cut=age==='child'?(r<.75?'dress':'trousers'):lead?'robe':/guard|soldier|hunter|smith|builder|woodcutter|athlete|firefighter|engineer|courier/i.test(role)?'trousers':r<.55?'dress':r<.85?'skirt':'trousers';
  if(cut==='robe'){sleeve=main;}else if(r<.3){sleeve=main;}else if(r>.62&&cut!=='trousers'){skirt=lkTone(spec.outfit_color,.44,.72,.5);vest=lkTone(spec.accC||'#6b4a2a',.3,.5);}}
 else{cut=job?'work':lead||/doctor|healer|teacher|scholar|librarian|judge|nurse|scientist/i.test(role)?'robe':/merchant|musician|actor|baker|cook|trader|guard|soldier|director|shopkeeper|tailor|painter|photographer|reporter|programmer|author/i.test(role)?'tunic':r<.5?'tunic':'work';if(age==='child')cut=r<.6?'tunic':'work';
  sleeve=job?main:cut==='work'?(r>.75?main:linen):r<.7?main:linen;if(cut!=='work')vest=r<.35?acc:main;if(cut==='tunic'&&r>.35)vest=main;}
 if(!job&&(lead||/guard|soldier|captain|merchant|traveler|traveller/i.test(role))&&age!=='child')cape=.55;
 if(spec.visitor&&!cape)cape=.6;
 if(spec.acc==='apron'&&!job){if(cut==='trousers')cut='skirt';else if(cut==='work')cut='tunic';}
 // standing shows a little: the great families wear a cape, the poorest wear what is left of last year's colours
 if(!job&&age!=='child'){if(spec.cls===3)cape=cape||.5;else if(spec.cls===0){for(const c of new Set([main,acc,vest,skirt])){const g=(c.r+c.g+c.b)/3;c.lerp(new THREE.Color(g,g*.97,g*.9),.42);}cape=0;}}
 let shirt=linen;const lite=c=>c.clone().multiplyScalar(1.12);
  if(!fem&&!job){if(cut==='work'){if(r<.55){shirt=lite(main);vest=acc;sleeve=r<.3?shirt:linen;}else{vest=main;sleeve=linen;}}else{shirt=lite(main);if(sleeve!==linen)sleeve=shirt;vest=acc;}}
  if(plain){shirt=sleeve=vest=skirt=main;cape=0;}   // one plain colour from neck to hem, as dark as it likes
   return {cut,cape,pal:[main,sleeve,vest,tr,bt,le,gold,shirt,hand,skirt,acc],trim:plain&&!jers?main:acc};}
// which of the four kinds of hair someone has
function lookStyle(spec,fem,job){const st0=String(spec.hair_style||'long');return /buzz/i.test(st0)&&!job&&!fem?'buzz':/bald/i.test(st0)?'bald':/bun|up|tied|pony/i.test(st0)&&fem?'buns':(!fem&&!job&&/long/i.test(st0)&&hashStr((spec.name||'')+'hr')%100<55)||/short|bob|crop/i.test(st0)||(!fem&&/bun|up|tied|pony/i.test(st0))?'short':'long';}
// puts the better body on. false: nothing was changed
function lookBody(scn,bones,spec,fem,o){if(!LOOK.on||!LOOK.F)return false;o=o||{};const s=fem?'f':'m';const P=lookParts(s);if(!P)return false;
 let body=null,eyes=null;const old=[];scn.traverse(m=>{if(!m.isSkinnedMesh)return;const n=m.material.name||'';if(/Superhero/.test(n))body=m;else if(/Eyes/.test(n))eyes=m;else old.push(m);});if(!body||!eyes)return false;
 const style=lookStyle(spec,fem,o.job);
 const D=lookDress(spec,fem,o.job);const gS=lookSkinGeo(s,D.cut),gE=lookEyeGeo(s),gH=lookHairGeo(s,style),gC=lookCloth(s,D.cut,D.cape),fc=P.face||(P.face=lookFace(s));
 const U={uEye:{value:fc.eye},uLip:{value:fc.lip},uBlink:{value:0},uJaw:{value:0},uSmile:{value:0},uBrow:{value:new THREE.Vector2()},uGaze:{value:new THREE.Vector2()},uBeard:{value:new THREE.Vector4(0,0,0,0)},uGoat:{value:0},uTat:{value:0},uBuzz:{value:new THREE.Vector4(0,0,0,0)}};if(style==='buzz'){const c=LC(o.hairColor||spec.hair_color||'#5a3a22').multiplyScalar(.8);U.uBuzz.value.set(c.r,c.g,c.b,1);}if(!fem&&spec.beard>0&&(spec.age_stage||'adult')==='adult'){const c=LC(spec.hair_color||'#5a3a22').multiplyScalar(.7);U.uBeard.value.set(c.r,c.g,c.b,Math.min(1,+spec.beard||0));if(spec.beard_style==='goatee')U.uGoat.value=1;}if(spec.tattoo&&(spec.age_stage||'adult')==='adult')U.uTat.value=1;
 const sk=body.skeleton,parent=body.parent,bm=body.bindMatrix;for(const m of old)if(m.parent)m.parent.remove(m);
 const mk=(g,mat,nm)=>{const m=new THREE.SkinnedMesh(g[0],mat);m.name=nm;m.userData.lod=g;m.frustumCulled=false;m.castShadow=true;m.receiveShadow=true;parent.add(m);m.bind(sk,bm);return m;};
 const srcHair=(P[style==='buns'?'hairbuns':'hairlong']||P.eyebrows).m.material;
 body.material=lookSkinMat(body.material,s,o.job&&o.plain?null:spec.skin_tone||'#f0c3a0',U);body.geometry=gS[0];body.userData.lod=gS;
 eyes.material=lookEyeMat(spec.eye_color,U);eyes.geometry=gE[0];eyes.userData.lod=gE;eyes.userData.nosh=1;
 for(const m of [body,eyes]){m.frustumCulled=false;m.castShadow=m===body;m.receiveShadow=true;}
 const hair=mk(gH,lookHairMat(srcHair,o.hairColor||spec.hair_color||'#5a3a22',o.browK||(fem?1:.8),U),'Hair'),cloth=mk(gC,lookClothMat(P.body.m.material,D.pal,D.trim,fem),'Clothes');if(!o.job){hair.userData.nosh=1;hair.castShadow=false;}cloth.userData.pal0=D.pal.map(c=>c.clone());cloth.userData.trim0=D.trim.clone();if(spec.acc==='apron'&&!o.job){const c=LC('#ece4d2').multiplyScalar(.82),a=cloth.material.userData.apr||(cloth.material.userData.apr={value:new THREE.Vector4()});a.value.set(c.r,c.g,c.b,1);}lookPaint(cloth);
 scn.userData.look={s,U,ms:[body,eyes,hair,cloth],l:0,bd:0,cut:D.cut,bk:Math.random()*4,b:0,jaw:0,sm:0,bx:0,by:0};LOOK.n++;return {body,eyes,hair,cloth};}
/* ---- every so often: which version of each person to draw; every frame for the few who are close: their faces ---- */
function lookLod(L,d2,busy){const n=LOOK.near*(L.l===0?1.12:1),m=LOOK.mid*(L.l<=1?1.1:1),l=d2<n*n?0:d2<m*m?1:2;if(l===L.l)return;L.l=l;for(const x of L.ms){const g=x.userData.lod[l];if(x.geometry!==g)x.geometry=g;}L.ms[1].visible=l<2;}
const LK_MOOD={happy:[.8,.35,0],joyful:[1,.6,0],excited:[.9,.8,0],proud:[.5,.3,0],loving:[.7,.25,.15],tender:[.55,.2,.2],grateful:[.6,.3,.1],amused:[.7,.5,0],content:[.4,.4,0],calm:[.14,.45,.12],hopeful:[.4,.4,.2],curious:[.15,.7,0],surprised:[.1,1.2,.2],sad:[-.6,.1,.9],lonely:[-.5,.1,.8],grieving:[-.9,.2,1.1],hurt:[-.6,0,.9],guilty:[-.45,.1,.8],ashamed:[-.5,0,.8],scared:[-.45,1,.9],anxious:[-.3,.6,.8],worried:[-.35,.4,.8],angry:[-.55,-.7,-1],furious:[-.8,-.9,-1.2],annoyed:[-.35,-.4,-.7],frustrated:[-.4,-.4,-.7],jealous:[-.3,-.3,-.6],hateful:[-.7,-.8,-1],disgusted:[-.6,-.5,-.6],bored:[-.15,.1,0],sleepy:[0,-.3,.2],smug:[.45,.2,-.3],defiant:[-.2,-.3,-.7]};
function lookFaceTick(L,dt,talk,mood,asleep){const U=L.U;L.bk-=dt;let b=0;if(asleep)b=1;else{if(L.bk<0){if(L.bk<-.17){L.bk=Rn(1.6,5.5);if(Math.random()<.18)L.bk=.12;}else b=Math.sin(Math.min(1,-L.bk/.17)*Math.PI);}}
 L.b+=(b-L.b)*(asleep?Math.min(1,dt*4):1);U.uBlink.value=L.b;let j=0;if(talk){const t=T*1;j=Math.max(0,.5+.5*Math.sin(t*13.1)+.35*Math.sin(t*7.3+1)-.25*Math.sin(t*3.1))*.75;}L.jaw+=(j-L.jaw)*Math.min(1,dt*18);U.uJaw.value=L.jaw<.01?0:Math.min(1.1,L.jaw);
 const M=LK_MOOD[mood]||LK_MOOD.calm,k=Math.min(1,dt*3);L.sm+=(M[0]-L.sm)*k;L.bx+=(M[1]-L.bx)*k;L.by+=(M[2]-L.by)*k;U.uSmile.value=L.sm;U.uBrow.value.set(L.bx,L.by);}
/* ---- in the game: who is near gets the fine shapes and a living face, everyone else the simple ones ---- */
const LKT={L:[],t:0,st:'',job:null};
function lookOf(o){const m=o.model;return m&&m.userData.look||null;}
const LK_WORD=[[/joy|delight|elat|thrill/,'joyful'],[/happ|glad|cheer|bless/,'happy'],[/excit|eager/,'excited'],[/proud/,'proud'],[/lov|adorn|devot/,'loving'],[/griev|mourn|heartbr/,'grieving'],[/sad|down|cry|weep|melanch/,'sad'],[/lonel/,'lonely'],[/furi|rage/,'furious'],[/angr|mad\b/,'angry'],[/annoy|irrit|grump/,'annoyed'],[/scare|afraid|terrif|fear/,'scared'],[/worr|anxi|nerv|uneas/,'worried'],[/surpris|shock|amaz|awe/,'surprised'],[/curio|wonder/,'curious'],[/sleep|tired|weary|exhaus/,'sleepy'],[/hope/,'hopeful'],[/peace|calm|seren/,'calm']],LK_MEM=new Map();
function lookMood(w){w=String(w||'').toLowerCase();if(!w)return 'calm';if(LK_MOOD[w])return w;let r=LK_MEM.get(w);if(r)return r;r='calm';for(const [q,n] of LK_WORD)if(q.test(w)){r=n;break;}if(LK_MEM.size>200)LK_MEM.clear();LK_MEM.set(w,r);return r;}
const LK_ACT={argue:'angry',crime:'anxious',steal:'anxious',arrest:'scared',social:'happy',meet:'happy',visit:'happy',storytime:'curious',lesson:'curious',listen:'curious',watch:'curious',firedance:'joyful',event:'happy',worship:'hopeful',birth:'scared',birthwait:'anxious',cpl:'loving',fishing:'content',work:'calm',build:'calm'};
function lookNpcMood(o){if(o.hostile)return 'angry';if(o.held||o.air||o.flash>0)return 'scared';const v=String(o.vpose||'');if(/cry|weep|mourn|grief/.test(v))return 'grieving';if(/hug|soothe|dance|toss|throw|catch/.test(v))return 'happy';const s=o.spec||{};if(s.sickUntil&&s.sickUntil>NOW())return 'hurt';return LK_ACT[o.life&&o.life.act]||(o.talking?'happy':'calm');}
// four times a second, with the crowd's own ranking: shapes by distance, and which few have a face worth moving
{const _tr=throngRank;throngRank=function(){_tr();if(!LOOK.n)return;const L=LKT.L;L.length=0;let n=0;for(const o of THRONG.list){const k=lookOf(o);if(!k)continue;if(o._vis===false&&k.l>0)continue;lookLod(k,o._cd/zoomK());if(o._cd<90&&n<(MOBILE?6:12)&&o._vis!==false&&!(o.pp&&o.pp.H)){L.push(o);n++;}}
  const J=LKT.job;if(J&&K.root){const d=camera.position.distanceToSquared(K.anchor.position);J.d2=d;lookLod(J,d/zoomK()*.6);}
  if(LKT.st!==STYLE){LKT.st=STYLE;for(const o of THRONG.list){const k=lookOf(o);if(k)lookPaint(k.ms[3]);}if(J)lookPaint(J.ms[3]);}};}
function zoomK(){const f=camera.fov||50;return Math.max(.25,Math.min(3,(50/f)*(50/f)));}
{const _uo=updObjects;updObjects=function(dt){const r=_uo.apply(this,arguments);if(LOOK.n){try{lookTick(dt);}catch(e){if(!LKT.bad){LKT.bad=1;softErr('faces',e);}}}return r;};}
function lookTick(dt){LOOK.T.value=T;const who=typeof tkWho==='function'?tkWho():null;
 for(const o of LKT.L){const k=lookOf(o);if(!k||!o.alive)continue;const asleep=!!(o.life&&(o.life.act==='sleep'||o.life.act==='nap'&&o.life.stage==='do'&&o.lifeAnim==='lie'))||o.dying>0;if(!(asleep&&k.b>.99))lookFaceTick(k,dt,who===o,lookNpcMood(o),asleep);}
 const J=LKT.job;if(J&&J.d2<110&&!ARMOR.on||J&&J.d2<110&&!CH.hairMeshes.some(h=>!h.visible)){lookFaceTick(J,dt,who==='job',lookMood((emotion()||{}).name),!!KS.sleeping||!!mem.dead);}}
// a hat of six pieces is drawn as one
let LK_ACC=null;function lookAcc(o){if(!o._acc)return;for(let q=0;q<o._acc.length;q++){const g=o._acc[q];if(!g||!g.parent||g.isMesh||g.userData.one)continue;const ms=[];g.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(g.matrixWorld).invert(),M=new THREE.Matrix4(),N=new THREE.Matrix3(),v=new THREE.Vector3();g.traverse(m=>{if(m.isMesh)ms.push(m);});if(ms.length<2)continue;
  const P=[],Q=[],C=[],I=[];let b=0,dbl=false;for(const m of ms){const a=m.geometry.attributes.position,n=m.geometry.attributes.normal,ix=m.geometry.index,c=m.material.color;if(m.material.side===THREE.DoubleSide)dbl=true;M.multiplyMatrices(inv,m.matrixWorld);N.getNormalMatrix(M);for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(M);P.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(N).normalize();Q.push(v.x,v.y,v.z);C.push(c.r,c.g,c.b);}if(ix)for(let i=0;i<ix.count;i++)I.push(ix.getX(i)+b);else for(let i=0;i<a.count;i++)I.push(i+b);b+=a.count;}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(Q,3));G.setAttribute('color',new THREE.Float32BufferAttribute(C,3));G.setIndex(I);
  if(!LK_ACC)LK_ACC=[THREE.FrontSide,THREE.DoubleSide].map(s=>new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.88,side:s}));const one=new THREE.Mesh(G,LK_ACC[dbl?1:0]);one.position.copy(g.position);one.quaternion.copy(g.quaternion);one.scale.copy(g.scale);one.castShadow=g.castShadow!==false;one.userData.one=1;const par=g.parent;par.remove(g);par.add(one);for(const m of ms){m.geometry.dispose();m.material.dispose();}o._acc[q]=one;}}
{const _b=buildAcc;buildAcc=function(o,scn,spec){if(LOOK.on&&LOOK.F&&spec.acc==='apron'&&scn.userData.look)return;const r=_b.apply(this,arguments);if(LOOK.on&&LOOK.F)try{if(/^(cap|beanie)$/.test(spec.acc||'')&&o._acc)for(const g of o._acc)if(g&&!g.userData.big){g.userData.big=1;g.scale.multiplyScalar(1.12);}lookAcc(o);}catch(e){softErr('hats',e);}return r;};}
// his beard grows on his own chin now, and greys with him
{const _ab=applyBody;applyBody=function(force){const t=BODY.t;const r=_ab.apply(this,arguments);if(LKT.job&&(force||BODY.t!==t))try{const b=lifeInit().body,u=LKT.job.U.uBeard.value,show=!ARMOR.on&&!(mem.hero&&mem.hero.fem)&&b.beard>.07;if(!show)u.w=0;else{const gk=clamp((jobAge()-38)/34,0,.85),c=LC((mem.hero&&mem.hero.hair)||BROW_COL).multiplyScalar(b.beard<.3?.7:.85).lerp(LC('#bdbab3'),gk);u.set(c.r,c.g,c.b,Math.min(1,b.beard));}}catch(e){}return r;};}
{const e=document.getElementById('lookSel');if(e){let v='1';try{if(localStorage.getItem('job.looks')==='0')v='0';}catch(_){}e.value=v;e.addEventListener('change',()=>{try{localStorage.setItem('job.looks',e.value);}catch(_){}toast('🧵 Changing everyone…');try{saveNow();}catch(_){}setTimeout(()=>location.reload(),700);});}}
setTimeout(()=>{try{Object.assign(window.__JOB,{LOOK,LKT});}catch(e){}},0);
