/* ---------- nothing moves on the page that cannot be seen ----------
   The picture of the world is drawn 30 times a second, but a moving sign on the page over it is drawn as often as the screen can (60 or 120 times), and the phone puts the whole screen
   together again each time. The three dots of a thought, the bars beside the name of who is speaking and the dot beside the line being said were only made see-through when they were done,
   and went on moving for as long as the game was open: from the first spoken word on, the phone never came to rest. */
(function(){const st=document.createElement('style');st.id='calmCss';st.textContent=`#think:not(.show) *,#tkTag:not(.show) *,#tkBox:not(.show) *,#tkBox:not(.show) *::after,#spkBadge:not(.show)::before,#cap:not(.show)::before,#cap:not(.show) *::before,.nb:not(.show):not(.spk) *::before,#uwFx:not(.on){animation:none!important}
html.mobile #pwPanel,html.mobile #incBar,html.mobile #sndHint,html.mobile #cap.thought,html.mobile #polCard{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}`;document.head.appendChild(st);})();

/* ---------- "is there a doorway here?" ----------
   Asked several times a frame for everybody who walks, and answered each time by going through every building of the village. Now the ground is ruled in 8 m squares, and each square
   knows the buildings whose front could reach into it. The squares are written afresh whenever a building comes, goes, moves or changes its size. */
const DRZ={g:new Map(),v:0,at:-1,n:-1};
function drzMake(){const G=DRZ.g;G.clear();DRZ.at=DRZ.v;DRZ.n=BLD.list.length;
 for(const B of BLD.list){const R=B.R+3;for(let i=Math.floor((B.x-R)/8);i<=Math.floor((B.x+R)/8);i++)for(let j=Math.floor((B.z-R)/8);j<=Math.floor((B.z+R)/8);j++){const k=(i+4096)*8192+j+4096;let a=G.get(k);if(!a)G.set(k,a=[]);a.push(B);}}}
{const _a=bldGridAdd,_d=bldGridDel;bldGridAdd=function(B){DRZ.v++;return _a(B);};bldGridDel=function(B){DRZ.v++;return _d(B);};}
drZone=function(x,z,wide){if(!BLD.list.length)return null;if(DRZ.at!==DRZ.v||DRZ.n!==BLD.list.length)drzMake();const A=DRZ.g.get((Math.floor(x/8)+4096)*8192+Math.floor(z/8)+4096);if(!A)return null;
 for(let i=0;i<A.length;i++){const B=A[i],K=B.K;if(Math.abs(B.x-x)>B.R+3||Math.abs(B.z-z)>B.R+3||K.open||bldBare(B))continue;const l=bldLocal(B,x,z),lx=l[0],lz=l[1];
  if(!(lz>B.hd-1.5&&lz<B.hd+2.6))continue;
  if(wide){if(Math.abs(lx)<B.hw+1.3)return B;}else if(K.nofront){if(Math.abs(lx)<B.hw+.2&&lz>B.hd-1.4&&lz<B.hd+2.4)return B;}else if(Math.abs(lx-(K.doorX||0))<(K.doorW||1.5)/2+.8)return B;}return null;};
