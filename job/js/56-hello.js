/* ================= somebody new says something =================
   When the visitor makes one person, that person says a first thing out loud as they arrive, in their own words: the line is asked for
   together with the person, so nothing waits on it. Not for a crowd made at once, not for a baby, not for anyone the world or Job brings.
   They wait for a quiet moment (nobody is talked over), and Job keeps his own remark until they have had their say. */
const HI={o:null,who:null,line:'',t0:0,until:0,end:0,after:null,log:[]};
function hiLine(o,t){const s=o.spec,n=String(s.name||'').split(' ')[0];t=String(t||'').replace(/<[^>]*>|\*[^*]*\*|\([^)]*\)|\[[^\]]*\]/g,' ').replace(/[<>*_#`]/g,' ').replace(/\s+/g,' ').replace(/ ([,.!?;:])/g,'$1').trim();
 if(t.length>120)t=t.slice(0,120).replace(/\s+\S*$/,'')+'…';
 if(t.length<2)t=isKid(o)?pick(n?['Hi! I am '+n+'.','Hello! I am '+n+'. Is this where I live now?']:['Hi!','Hello! Is this where I live now?'])
   :pick(n?['Hello. I am '+n+'.','I am '+n+'. So this is the place.','Hello, everyone. '+n+' is the name.']:['Hello. So this is the place.','Well. Here I am.']);
 return t;}
function hiSay(o,t){if(!o||!o.alive||!o.person||o.hostile||isBaby(o)||o.spec.visitor||S.dead)return false;hiAfter();
 HI.o=HI.who=o;HI.line=hiLine(o,t);HI.t0=RT;HI.until=RT+12;HI.end=0;return true;}
function hiAfter(){const f=HI.after;HI.after=null;if(f)try{f();}catch(e){softErr('hello',e);}}
function hiTick(){const o=HI.o;if(!o){if(HI.after&&RT>=HI.end)hiAfter();return;}if(!o.alive||S.dead){HI.o=null;HI.end=0;return;}if(RT-HI.t0<.8||!running)return;
 const quiet=T>(KS.speakingUntil||0)+.25&&RT>NBvoice&&!o.held&&!o.air;if(!quiet&&RT<HI.until)return;
 const line=HI.line,dur=Math.max(2.6,line.length/11.5+.9);HI.o=null;
 try{if(!o.held&&!o.air&&!o.moving)evFace(o,camera.position.x,camera.position.z);}catch(e){}
 const v0=NBvoice;npcSayYou(o,line,dur,true);
 if(VOICE.on&&NBvoice===v0&&quiet&&!document.hidden&&(WATCH.speed||1)===1){NBvoice=RT+dur;try{speakLine(line,true,o);}catch(e){}}        // heard wherever the visitor is looking from
 HI.log.push([Math.round(RT),'said',line.length]);if(HI.log.length>40)HI.log.splice(0,20);HI.end=RT+dur-(AI.fn?1.2:-.2);}        // his answer takes a moment to come, so it is asked for a little before they finish
setInterval(()=>{try{hiTick();}catch(e){HI.o=null;softErr('hello',e);}},250);
{const f=createThing;createThing=async function(desc,by,at){const many=!!(MANY.next&&desc===MANY.next.key);const o=await f.apply(this,arguments);
  try{if(!many&&o&&o.spec&&o.alive){const t=o.spec.hello;delete o.spec.hello;if(o.person&&(by===undefined||by==='visitor'))hiSay(o,t);}}catch(e){softErr('hello',e);}return o;};}
/* Job's word about the newcomer comes after theirs */
{const f=reactToCreation;reactToCreation=function(o){try{if(o&&o===HI.who&&(HI.o===o||RT<HI.end)){HI.after=()=>f.call(this,o);return;}}catch(e){}return f.apply(this,arguments);};}
setTimeout(()=>{try{Object.assign(window.__JOB,{HI,hiSay,hiLine});}catch(e){}},0);
