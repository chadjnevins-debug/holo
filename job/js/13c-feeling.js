/* ================= 13c: how he says it =================
   His voice used to read every sentence much the same way: a little slower when sad, a little faster when angry.
   Now each sentence has a way of being said. His own mind can mark it ("[teasing]", "[quiet]", "[sigh]"); where it does not, the words and his mood decide.
   The mark is never spoken or shown. It changes how high he speaks, how much the melody moves, the pace, the breath in it, the loudness and the pause after it.
   Villagers get a gentler version of the same, from what they are saying. The voice itself (who he sounds like) stays exactly as it was. */
/* the sound work itself: takes one spoken sentence and bends its pitch, melody, pace and breath. Runs in a small worker of its own, so the picture never waits for it. */
function fvDsp(){
 const med=a=>{const b=Array.from(a).sort((x,y)=>x-y);return b.length?b[b.length>>1]:0;};
 // the melody: how high the voice is, every hundredth of a second (0 = no tone)
 function tune(x,sr){const D=Math.max(1,Math.round(sr/5500)),n=Math.floor(x.length/D),fs=sr/D,y=new Float32Array(n);for(let i=0;i<n;i++){let s=0;for(let j=0;j<D;j++)s+=x[i*D+j];y[i]=s/D;}
  const lo=Math.max(4,Math.floor(fs/420)),hi=Math.ceil(fs/62),W=Math.round(fs*.034),hop=fs*.01,N=Math.max(0,Math.floor((n-W-hi)/hop)),f=new Float32Array(N+1);let top=0;for(let i=0;i<n;i++){const a=Math.abs(y[i]);if(a>top)top=a;}
  const V=new Float32Array(hi+2);for(let q=0;q<N;q++){const s=Math.floor(q*hop);let e=0;for(let i=0;i<W;i++)e+=y[s+i]*y[s+i];if(e/W<top*top*.0009)continue;let el=0;for(let i=0;i<W;i++)el+=y[s+lo-1+i]*y[s+lo-1+i];let bv=0,bl=0;
   for(let l=lo;l<=hi;l++){el+=y[s+l+W-1]*y[s+l+W-1]-y[s+l-1]*y[s+l-1];let c=0;for(let i=0;i<W;i++)c+=y[s+i]*y[s+l+i];const v=c/Math.sqrt(e*Math.max(el,1e-9));V[l]=v;const w=v-.12*l/hi;if(w>bv){bv=w;bl=l;}}
   if(!bl||V[bl]<.5)continue;let d=0;if(bl>lo&&bl<hi){const a=V[bl-1],b=V[bl],c=V[bl+1],m=a-2*b+c;if(m<0)d=Math.max(-.5,Math.min(.5,.5*(a-c)/m));}f[q]=fs/(bl+d);}
  const v0=f.filter(a=>a>0),M=med(v0);if(M)for(let q=0;q<N;q++){if(f[q]>M*1.75)f[q]/=2;else if(f[q]&&f[q]<M*.56)f[q]*=2;}
  const g=f.slice();for(let q=2;q<N-2;q++){if(!f[q])continue;const w=[f[q-2],f[q-1],f[q],f[q+1],f[q+2]].filter(a=>a>0);if(w.length<3&&!(f[q-1]||f[q+1])){g[q]=0;continue;}g[q]=med(w);}
  return {f:g,M,at:(i)=>{const q=Math.round((i/D-W/2)/hop);return q<0||q>=N?0:g[q];}};}
 // one mark for every beat of the vocal cords
 function marks(x,sr,T){const L=[],n=x.length,U=Math.round(sr*.008);let mx=0,mn=0;for(let i=0;i<n;i++){if(x[i]>mx)mx=x[i];if(x[i]<mn)mn=x[i];}const sg=mx>=-mn?1:-1;let i=0,was=false;
  const peak=(a,b)=>{let k=a,v=-1e9;for(let j=Math.max(0,a|0);j<=b&&j<n;j++){const q=x[j]*sg;if(q>v){v=q;k=j;}}return k;};
  while(i<n){const f=T.at(i);if(!f){L.push([Math.round(i),U,0]);i+=U;was=false;continue;}const P=sr/f;if(!was){const k=peak(i,i+P);L.push([k,P,1]);i=k+P;was=true;}else{const k=peak(i-P*.18,i+P*.18);const p=L[L.length-1];L.push([k,Math.max(sr/420,Math.min(sr/60,k-p[0]||P)),1]);i=k+P;}}
  return L;}
 // the same words breathed instead of voiced
 function breath(x,sr){const n=x.length,W=Math.round(sr*.026)&~1,H=W>>1,O=Math.min(26,Math.round(sr/1000)+2),y=new Float32Array(n),h=new Float32Array(W);for(let i=0;i<W;i++)h[i]=.5-.5*Math.cos(2*Math.PI*i/W);const r=new Float64Array(O+1),a=new Float64Array(O+1),b=new Float64Array(O+1),m=new Float64Array(O),fr=new Float32Array(W);
  for(let s=-H;s<n;s+=H){let e0=0;for(let i=0;i<W;i++){const j=s+i,v=j>=0&&j<n?x[j]-(j>0?.6*x[j-1]:0):0;fr[i]=v*h[i];e0+=fr[i]*fr[i];}if(e0<1e-6)continue;for(let k=0;k<=O;k++){let c=0;for(let i=k;i<W;i++)c+=fr[i]*fr[i-k];r[k]=c;}r[0]=r[0]*1.0005+1e-9;
   a.fill(0);a[0]=1;let e=r[0];for(let i=1;i<=O;i++){let k=r[i];for(let j=1;j<i;j++)k+=a[j]*r[i-j];k=-k/e;b.set(a);for(let j=1;j<i;j++)a[j]=b[j]+k*b[i-j];a[i]=k;e*=1-k*k;if(e<=0){e=1e-9;break;}}
   const g=Math.sqrt(e/W*2.6);m.fill(0);for(let i=0;i<W;i++){let v=(Math.random()+Math.random()+Math.random()-1.5)*2*g;for(let j=0;j<O;j++)v-=a[j+1]*m[j];if(!(v<9&&v>-9))v=0;for(let j=O-1;j>0;j--)m[j]=m[j-1];m[0]=v;const q=s+i;if(q>=0&&q<n)y[q]+=v*h[i];}}
  return y;}
 // small sounds a body makes: a breath in, a sigh, a sniff, a gasp
 function noise(kind,sr){const S={breath:[.34,.05,[[620,300],[1750,420],[2900,700]],t=>Math.pow(Math.sin(Math.PI*Math.min(1,t*1.02)),1.6),1],sigh:[.85,.085,[[760,260],[1350,340],[2500,600]],t=>t<.16?t/.16:Math.pow(1-(t-.16)/.84,1.5),-1],sniff:[.36,.05,[[2300,900],[3900,1200]],t=>{const u=t<.45?t/.45:t>.55?(t-.55)/.45:0;return Math.pow(Math.sin(Math.PI*u),2);},1],gasp:[.26,.09,[[900,300],[1900,420],[3000,700]],t=>t<.75?Math.pow(t/.75,1.3):1-(t-.75)/.25,1]}[kind];if(!S)return null;
  const n=Math.round(S[0]*sr),y=new Float32Array(n),R=S[2].map(()=>[0,0]);let pk=1e-6;for(let i=0;i<n;i++){const t=i/n,w=Math.random()*2-1;let v=0;for(let k=0;k<S[2].length;k++){const F=S[2][k][0]*(1+S[4]*.16*(t-.5)),q=Math.exp(-Math.PI*S[2][k][1]/sr),z=R[k],o=w*(1-q)+2*q*Math.cos(2*Math.PI*F/sr)*z[0]-q*q*z[1];z[1]=z[0];z[0]=o;v+=o/(k+1);}y[i]=v*S[3](t);const a=Math.abs(y[i]);if(a>pk)pk=a;}
  for(let i=0;i<n;i++)y[i]*=S[1]/pk*1.6;return y;}
 return function(x,sr,o){const n=x.length;if(n<sr*.12)return x;let pk=1e-5;for(let i=0;i<n;i++){const a=Math.abs(x[i]);if(a>pk)pk=a;}
  const p=o.p||0,k=o.k==null?1:o.k,v=o.v||1,end=o.end||0,tr=o.tr||0;let y=x;
  if(p||k!==1||v!==1||end||tr){const T=tune(x,sr),L=marks(x,sr,T);if(T.M){const M=Math.log2(T.M);let last=n;for(let i=L.length-1;i>=0;i--)if(L[i][2]){last=L[i][0];break;}const tail=sr*.38,N=Math.ceil(n*v)+sr*.05|0,out=new Float32Array(N),ws=new Float32Array(N);let t=0,j=0,ph=Math.random()*6,sk=0,pj=-1;
    while(t<N){const ti=t/v;while(j+1<L.length&&Math.abs(L[j+1][0]-ti)<=Math.abs(L[j][0]-ti))j++;let m=L[j],P=m[1],Q=P;if(!m)break;
     if(m[2]){const f=T.at(m[0])||sr/P;let u=M+(Math.log2(f)-M)*k+p/12;if(end&&ti>last-tail)u+=end/12*Math.min(1,(ti-(last-tail))/tail);if(tr)u+=tr*Math.sin(ph+t/sr*2*Math.PI*5.6)*(.7+.3*Math.sin(t/sr*9.1));u=Math.max(M-.9,Math.min(M+1.1,u));Q=sr/Math.pow(2,u);}
     else if(j===pj&&L.length>3){const q=L[Math.max(0,Math.min(L.length-1,j+((sk++)%2?1:-1)))];if(!q[2])m=q;}   // hiss that is held longer is never the same piece twice
     pj=j;const H=Math.round(P),c=Math.round(t),a0=Math.round(m[0]);for(let i=-H;i<=H;i++){const s=a0+i,d=c+i;if(s<0||s>=n||d<0||d>=N)continue;const w=.5+.5*Math.cos(Math.PI*i/H);out[d]+=x[s]*w;ws[d]+=w;}t+=Q;}
    for(let i=0;i<N;i++)out[i]/=Math.max(.55,ws[i]);y=out;}}
  if(o.br||o.wh){const w=breath(y,sr),b=o.wh?1:o.br;let ey=0,ew=0;for(let i=0;i<y.length;i++){ey+=y[i]*y[i];ew+=w[i]*w[i];}const g=Math.sqrt(ey/Math.max(ew,1e-9))*(o.wh?.9:.42),z=new Float32Array(y.length);for(let i=0;i<z.length;i++)z[i]=y[i]*(o.wh?.03:1-.18*b)+w[i]*g*b;y=z;}
  if(o.sh){const z=new Float32Array(y.length);let q=0;for(let i=0;i<z.length;i++){const e=y[i]-.88*q;q=y[i];z[i]=Math.tanh((y[i]/pk*.9+e/pk*1.15*o.sh)*(1+.9*o.sh))*pk;}y=z;}
  if(tr){const z=y===x?y.slice():y;for(let i=0;i<z.length;i++)z[i]*=1-Math.min(.5,tr*5)*(.5+.5*Math.sin(i/sr*2*Math.PI*5.1));y=z;}
  let p2=1e-5;for(let i=0;i<y.length;i++){const a=Math.abs(y[i]);if(a>p2)p2=a;}const s=o.snd?noise(o.snd,sr):null,gap=s?Math.round(sr*(o.snd==='sigh'?.16:.07)):0,A=(s?s.length:0)+gap,B=Math.round((o.tail||0)*sr),R=new Float32Array(A+y.length+B);if(s)R.set(s);
  const f=Math.round(sr*.006);for(let i=0;i<y.length;i++)R[A+i]=y[i]/p2*(i<f?i/f:i>y.length-f?(y.length-i)/f:1);return R;};}

/* p: higher or lower, in half tones. k: how much the melody moves. v: how long the words take. g: loudness. n: how lively the voice is. br: breath. tr: tremble. end: up or down at the end. sh: a raised voice. tail: silence after. emo: the mood that shows on him */
const FVK={
 warm:{p:-.3,k:1.05,v:1.05,g:.95,br:.12,tail:.05},tender:{p:-.8,k:.9,v:1.1,g:.85,br:.34,tail:.16,emo:'loving'},quiet:{p:-.6,k:.82,v:1.06,g:.74,br:.36,tail:.14},whisper:{wh:1,v:1.05,g:.62,tail:.1},
 happy:{p:1.1,k:1.28,v:.96,g:1.03,n:.7,emo:'happy'},excited:{p:2.1,k:1.42,v:.89,g:1.1,n:.72,emo:'excited'},laughing:{p:1.7,k:1.4,v:.94,g:1.05,n:.74,br:.12,emo:'amused'},teasing:{p:.6,k:1.32,v:1.02,g:.98,end:.8},dry:{p:-.7,k:.62,v:1.03,g:.95,end:-.7,tail:.1},proud:{p:.2,k:1.18,v:1.04,g:1.06,emo:'proud'},hopeful:{p:.7,k:1.15,v:1.01,g:.98,br:.08},
 curious:{p:.8,k:1.25,v:1,g:.98,end:1},surprised:{p:2.4,k:1.35,v:.94,g:1.05,snd:'gasp',emo:'surprised'},awed:{p:.4,k:1.12,v:1.13,g:.85,br:.3,tail:.15,emo:'awe'},relieved:{p:-.4,k:1,v:1.08,g:.92,br:.18,snd:'sigh'},
 awkward:{p:.5,k:.95,v:1,g:.9,tail:.18,emo:'embarrassed'},nervous:{p:1.1,k:.95,v:.92,g:.9,tr:.012,br:.1},scared:{p:1.9,k:1.05,v:.89,g:.93,tr:.022,br:.2,n:.74,emo:'scared'},worried:{p:.4,k:.92,v:1.02,g:.92,br:.1},
 sad:{p:-1.2,k:.62,v:1.13,g:.84,br:.2,end:-1,tail:.22,emo:'sad'},crying:{p:.3,k:.78,v:1.13,g:.82,tr:.034,br:.3,tail:.25,snd:'sniff',emo:'grieving'},hurt:{p:-.5,k:.75,v:1.07,g:.86,br:.16,end:-.6,tail:.16,emo:'hurt'},guilty:{p:-.8,k:.7,v:1.09,g:.8,br:.18,tail:.2},longing:{p:-.7,k:.85,v:1.12,g:.84,br:.3,tail:.18},
 tired:{p:-1.1,k:.68,v:1.14,g:.84,br:.14,end:-.8,tail:.15},flat:{p:-.5,k:.4,v:1.05,g:.88},serious:{p:-.7,k:.85,v:1.07,g:1,tail:.12},thoughtful:{p:-.4,k:.92,v:1.09,g:.92,tail:.2},
 annoyed:{p:.2,k:1.12,v:.97,g:1.05,end:-.8},angry:{p:.8,k:1.24,v:.93,g:1.16,n:.72,sh:.22,emo:'angry'},shouting:{p:2.7,k:1.2,v:.96,g:1.3,n:.74,sh:.6},disgusted:{p:-.3,k:1.15,v:1.05,g:1.02,end:-1}};
const FVS={sigh:'sigh',breath:'breath',sniff:'sniff',gasp:'gasp'};
// any word he uses for it, brought back to one of the above
const FVW=[[/whisper|under (?:his|my) breath/,'whisper'],[/cry|chok|tear|sob|weep|break(?:ing|s)/,'crying'],[/shout|yell|scream|roar|loud/,'shouting'],[/laugh|chuckl|giggl|snort|amus|grin/,'laughing'],[/teas|playful|mischie|smirk|cheeky|fond/,'teasing'],[/dry|deadpan|sarcas|wry|droll|iron/,'dry'],[/furious|ang(?:ry|er)|rag(?:e|ing)|mad|bitter|fierce|defian/,'angry'],[/annoy|irritat|frustrat|grump|impatien|exasperat|short/,'annoyed'],[/disgust|contempt/,'disgusted'],[/terrif|scared|afraid|fright|panic/,'scared'],[/nervous|anxious|uneasy|shak/,'nervous'],[/worr|concern/,'worried'],[/excit|thrill|eager|delight/,'excited'],[/happ|cheer|joy|bright|pleas/,'happy'],[/tender|loving|affection|intima/,'tender'],[/warm|gentl|kind|grate|touch/,'warm'],[/soft|quiet|hush|low|small/,'quiet'],[/sad|grie|mourn|heartbro|sorrow|despair/,'sad'],[/hurt|wound|betray/,'hurt'],[/guilt|asham|regret|sorry/,'guilty'],[/long|wist|nostalg|miss|yearn|desir/,'longing'],[/tired|weary|sleep|exhaust|yawn/,'tired'],[/flat|numb|bored|blank|indiffer/,'flat'],[/awe|wonder|amaz|marvel/,'awed'],[/surpris|startl|shock/,'surprised'],[/reliev/,'relieved'],[/embarr|awkward|shy|blush|fluster|sheep/,'awkward'],[/curio|intrig|puzzl|confus/,'curious'],[/hope/,'hopeful'],[/proud|smug|boast/,'proud'],[/serious|firm|grave|solemn|earnest|blunt|steady/,'serious'],[/thought|pensive|paus|slow|hesit|reflect|musing/,'thoughtful']];
const FV={on:true,next:null,hold:null,holdN:0,cur:null,map:new Map(),w:null,id:0,wait:new Map(),bad:0,ms:0,n:0,last:'',fx:0};
function fvTag(a){const t=String(a||'').toLowerCase().trim(),o={};if(!t||t.length>40)return null;for(const s in FVS)if(t.includes(s)||(s==='breath'&&/inhale|exhale/.test(t)))o.snd=FVS[s];for(const k in FVK)if(t===k||t.split(/[^a-z]+/).includes(k)){o.k=k;break;}if(!o.k)for(const [r,k] of FVW)if(r.test(t)){o.k=k;break;}return o.k||o.snd?o:null;}
/* the marks are taken out before anything is spoken, shown or remembered */
const FV_BR=/\[([a-z][a-z ,'’\/-]{1,38})\]/gi,FV_AST=/\*\s*((?:(?:softly|quietly|gently|heavily|deeply|nervously)\s+)?(?:sighs?|laughs?|chuckles?|sniffs?|gasps?|whispers?|exhales?|inhales?|snorts?|grins?|yawns?)(?:\s+(?:softly|quietly|gently|heavily|deeply|nervously))?)\s*\*/gi;
function fvStrip(t,keep){return String(t||'').replace(FV_BR,(m,a)=>{const d=fvTag(a);if(d||a.trim().split(/\s+/).length<3){if(d&&keep)keep.push(d);return ' ';}return m;}).replace(FV_AST,(m,a)=>{const d=fvTag(a);if(d&&keep)keep.push(d);return ' ';});}
{const _vs=voiceSplit;voiceSplit=function(t){const k=[],s=fvStrip(t,k);if(k.length)FV.next=k;return _vs(s);};
 const _st=splitThoughts;splitThoughts=function(t){return _st(fvStrip(t));};}
/* no mark: his mood and the words themselves */
const FV_EM=[[/grie|despair|heartbro|crying/,'sad'],[/sad|lonely/,'sad'],[/hurt|betrayed/,'hurt'],[/guilty|ashamed|regret/,'guilty'],[/indiffer|numb|bored/,'flat'],[/hateful|contempt|disgust|resent|bitter/,'annoyed'],[/defiant|determined/,'serious'],[/desire|longing|aroused|nostalg/,'longing'],[/tender|loving|touched/,'tender'],[/anxious|overwhelm|nervous|suspic|jealous/,'worried'],[/sleepy|tired/,'tired'],[/scared|afraid|panic/,'scared'],[/angry|furious/,'angry'],[/annoyed|frustrat/,'annoyed'],[/excited|joyful|thrilled/,'happy'],[/happy|grateful/,'warm'],[/amused|playful|smug/,'teasing'],[/proud/,'proud'],[/hopeful|relief|relieved/,'hopeful'],[/curious|confused/,'curious'],[/awe/,'awed'],[/peaceful|content/,'warm'],[/embarrass/,'awkward'],[/surpris/,'curious']];
function fvGuess(s,em){const t=String(s),l=t.toLowerCase();let k=null,w=.75;
 if(/^(?:ha+(?:ha)*|heh)\b/i.test(t)){k='laughing';w=.9;}
 else if((t.match(/\b[A-Z]{3,}\b/g)||[]).length>1||/!{2,}/.test(t)){k='shouting';w=.7;}
 else if(/\b(?:i'?m (?:so |really )?sorry|forgive me|my fault|i shouldn'?t have)\b/.test(l)){k='guilty';w=.9;}
 else if(/\b(?:i miss (?:him|her|them|you)|he'?s gone|she'?s gone|they'?re gone|buried|her grave|his grave)\b/.test(l)){k='sad';w=.85;}
 else if(/\b(?:i love (?:you|her|him))\b/.test(l)){k='tender';w=.9;}
 else if(/^(?:thank you|thanks)\b/.test(l)){k='warm';w=.9;}
 else if(/\b(?:watch out|run!|look out|get back|help!)/.test(l)){k='shouting';w=.9;}
 if(!k&&em){for(const [r,q] of FV_EM)if(r.test(em.name)){k=q;break;}w=em.i>=3?1:em.i===2?.72:.38;}
 if(k&&/!["”']?$/.test(t)&&/^(?:sad|flat|tired|warm|tender)$/.test(k)&&(!em||em.i<3)){k='happy';w*=.6;}
 return k?{k,w}:null;}
// one way of saying one sentence, ready to use
function fvMake(k,w,s,snd){const b=FVK[k]||{},o={k,p:(b.p||0)*w,m:1+((b.k==null?1:b.k)-1)*w,v:1+((b.v||1)-1)*w,g:1+((b.g||1)-1)*w,n:b.n&&w>.5?b.n:null,br:(b.br||0)*w,tr:(b.tr||0)*w,end:(b.end||0)*w,sh:(b.sh||0)*w,wh:b.wh&&w>.6?1:0,tail:(b.tail||0)*w,snd:snd||null};const t=String(s||'');
 if(!o.wh){if(/\?["”']?$/.test(t)&&!/^(?:who|what|where|when|why|how|which)\b/i.test(t)&&o.end<.9)o.end=Math.max(o.end,.9);else if(/(?:…|\.\.\.)["”']?$/.test(t)){o.end-=.4;o.tail+=.22;}}
 o.p+=(Math.random()-.5)*.3;o.m*=.97+Math.random()*.08;o.v*=.985+Math.random()*.03;return o;}   // nobody says two sentences exactly alike
function fvFor(sent,tags,first){let k=null,snd=null;for(const t of tags||[]){if(t.k)k=t.k;if(t.snd)snd=t.snd;}
 if(k){FV.hold=k;FV.holdN=0;}else if(FV.hold&&++FV.holdN<3)k=FV.hold;else FV.hold=null;let w=k?(FV.holdN?.7:1):0;let em=null;try{em=emotion();}catch(e){}
 if(!k){const q=fvGuess(sent,em);if(q){k=q.k;w=q.w;}}const b=FVK[k]||{};if(!snd&&b.snd&&w>=.95&&!FV.holdN&&(b.snd!=='gasp'||/^(?:oh|what|whoa|wait|no)\b/i.test(sent)))snd=b.snd;
 if(!snd&&first&&sent.length>70&&!b.wh)snd='breath';const o=fvMake(k,w,sent,snd);o.tag=!!(tags&&tags.length);return o;}
/* the worker that does the sums */
function fvWorker(){if(FV.w||FV.bad>2)return FV.w;try{const u=URL.createObjectURL(new Blob(['const D=('+fvDsp.toString()+')();onmessage=e=>{const d=e.data;let r=null;try{r=D(d.x,d.sr,d.o);}catch(_){}postMessage({id:d.id,r},r?[r.buffer]:[]);};'],{type:'text/javascript'}));const w=new Worker(u);w.onmessage=e=>{const q=FV.wait.get(e.data.id);if(q){FV.wait.delete(e.data.id);q(e.data.r);}};w.onerror=()=>{FV.bad=9;try{w.terminate();}catch(_){}FV.w=null;for(const q of FV.wait.values())q(null);FV.wait.clear();};FV.w=w;setTimeout(()=>URL.revokeObjectURL(u),4000);}catch(e){FV.bad=9;}return FV.w;}
function fvRun(pcm,sr,o){const w=fvWorker();if(!w)return Promise.resolve(pcm);return new Promise(res=>{const id=++FV.id,t0=performance.now();const end=r=>{clearTimeout(tm);FV.wait.delete(id);if(r&&r.length){FV.bad=0;FV.n++;FV.ms=performance.now()-t0;res(r);}else{FV.bad++;res(pcm);}};const tm=setTimeout(()=>end(null),2600);FV.wait.set(id,end);w.postMessage({id,x:pcm,sr,o:{p:o.p,k:o.m,v:o.nat?1:o.v,br:o.br,tr:o.tr,end:o.end,sh:o.sh,wh:o.wh,tail:o.tail,snd:o.snd}});});}
const fvKey=t=>speakable(String(t||'')).toLowerCase();
function fvPut(sent,o){FV.map.set(fvKey(sent),o);if(FV.map.size>40)FV.map.delete(FV.map.keys().next().value);}
function fvGet(sent){const k=fvKey(sent),o=FV.map.get(k);if(o)FV.map.delete(k);return o||null;}
{const _syn=jvSynth;jvSynth=function(text,len,noise,noiseW,V,sid){const o=FV.on?fvGet(text):null;if(!o)return _syn(text,len,noise,noiseW,V,sid);o.nat=1;const v=V||JV;   // the pace comes from the voice itself: that sounds best
  return _syn(text,(len||1)*o.v,o.n||noise,noiseW,V,sid).then(pcm=>pcm&&pcm.length?fvRun(pcm,(v.meta&&v.meta.sample_rate)||22050,o):pcm);};}
{const _sty=jvStyle;jvStyle=function(obj){if(obj||!FV.on)return _sty(obj);const o=FV.cur;return {len:1,noise:.64,gain:o?o.g:1};};}
/* a reply, sentence by sentence */
{const _ss=speechStream;speechStream=function(){const st=_ss.apply(this,arguments),push=st.push;let n=0;FV.hold=null;FV.holdN=0;st.push=function(sent){const tags=FV.next;FV.next=null;const s=speakable(sent);if(!FV.on||!s)return push(sent);const o=fvFor(s,tags,!n++);FV.cur=o;FV.last=o.k||'';fvPut(s,o);if(o.tag)fvShow(o.k);try{return push(sent);}finally{FV.cur=null;}};return st;};}
/* a line said in one go: his, or a villager's */
{const _js=jvSpeak;jvSpeak=async function(text,obj){if(FV.on&&text&&!(obj&&obj.narrator))try{const parts=jvSplit(text);if(!obj){const tags=FV.next;FV.next=null;FV.hold=null;let g=null;parts.forEach((s,i)=>{const o=fvFor(s,i?null:tags,i===0);g=g||o;fvPut(s,o);});FV.cur=g;}
   else if(obj.spec&&!fvOdd(obj))parts.forEach((s,i)=>{const q=fvGuess(s,fvMood(obj));if(q||/\?$/.test(s)){const o=fvMake(q&&q.k,(q?q.w:0)*.8,s,null);if(!q||q.k!=='shouting'||/!/.test(s))fvPut(s,o);}});}catch(e){softErr('voice feeling',e);}
  const p=_js.apply(this,arguments);if(!obj)FV.cur=null;return p;};}
function fvOdd(o){try{return !!(typeof voxFxKind==='function'&&voxFxKind(o));}catch(e){return false;}}
function fvMood(o){try{const L=o.life||{},s=o.spec,m=String(s.mood||L.mood||'').toLowerCase();if(m&&EMO[m])return {name:m,i:2};if(s.sickUntil&&NOW()<s.sickUntil)return {name:'sleepy',i:2};if(s.grief&&NOW()<s.grief)return {name:'grieving',i:2};}catch(e){}return null;}
/* it shows on him as well as in his voice */
function fvShow(k){const e=FVK[k]&&FVK[k].emo;if(!e||!EMO[e])return;try{const c=emotion();if(c.name===e||(c.i>=3&&FV.shown!==c.name))return;setEmotion(e,2,75);FV.shown=e;}catch(_){}}
// where the Claude app reads for him, only the pace can follow
function fvRate(t){const o=FV.map.get(fvKey(t));if(!o)return 1;FV.map.delete(fvKey(t));return clamp(1/o.v,.8,1.2);}
/* what his mind is told about it */
function fvRule(){return `\n- HOW HE SAYS IT: put the way he says it in square brackets in front of a sentence whenever it changes, and always in front of the first one: ${Object.keys(FVK).map(k=>'['+k+']').join(' ')}. Pick the one a person would really use; most talk is ordinary, and feeling often comes out sideways (dry when he's hurt, quiet when he means it most). Where a body would, [sigh], [breath], [sniff] or [gasp] can go in front too. The brackets are never spoken, they only shape his voice.`;}
{const _bp=buildPrompt;buildPrompt=function(kind,p){let s=_bp(kind,p);try{if(FV.on&&(kind==='chat'||kind==='greet'||kind==='muse'||(kind==='event'&&present())))s+=fvRule();}catch(e){}return s;};}
setTimeout(()=>{try{Object.assign(window.__JOB,{FV,fvTag,fvStrip,fvFor,fvGuess,fvMake,fvRun});}catch(e){}},0);
