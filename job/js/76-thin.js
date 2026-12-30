/* ================= fewer orders to the drawing chip =================
   A thousand things on the screen took eleven thousand orders a frame, and on a phone every single one is carried over to another program before it reaches the chip: that, more than
   the people's lives, is what kept the phone busy (31 thousandths of a second out of 33). About half of the orders only repeated what the chip had been told already: "from now on
   texture slot 4" with nothing following, the same wrap and filter settings for the same picture, the same places of the same points for every copy of a thing. Those are kept back.
   What is drawn is exactly the same. Only what is certain is kept back: anything not known for sure is passed on, and after the phone has taken the chip away everything counts as unknown. */
const GLT={on:false,ep:1,set:null};
try{if(!window.__noThin)(function(){
 const gl=renderer.getContext();if(!gl||!renderer.capabilities.isWebGL2||typeof gl.bindVertexArray!=='function')return;
 const AB=gl.ARRAY_BUFFER,EB=gl.ELEMENT_ARRAY_BUFFER,T2=gl.TEXTURE_2D,F={},N=()=>({e:GLT.ep,el:undefined,a:[]});
 let uW=-1,uC=-1,aW,aC,def=N(),va=null,tB=[],px=new Map();             // W = asked for, C = what the chip is on; -1, undefined and null = not known
 const own=(k,f)=>{const g=gl[k];if(typeof g!=='function')return false;F[k]=g.bind(gl);gl[k]=f;return true;};
 const fU=()=>{if(uW!==uC){F.activeTexture(uW);uC=uW;}},fA=()=>{if(aW!==aC){F.bindBuffer(AB,aW);aC=aW;}};
 own('activeTexture',u=>{uW=u;if(!GLT.on)fU();});
 own('bindTexture',(t,x)=>{fU();F.bindTexture(t,x);if(t===T2)tB[uC]=x;});
 own('deleteTexture',x=>{F.deleteTexture(x);for(const k in tB)if(tB[k]===x)tB[k]=null;});
 for(const k of ['texImage2D','texSubImage2D','texStorage2D','texImage3D','texSubImage3D','texStorage3D','compressedTexImage2D','compressedTexSubImage2D','compressedTexImage3D','compressedTexSubImage3D','copyTexImage2D','copyTexSubImage2D','copyTexSubImage3D','generateMipmap','texParameterf','getTexParameter','getParameter'])
  if(typeof gl[k]==='function'){const f=gl[k];gl[k]=function(){fU();fA();return f.apply(gl,arguments);};}
 own('texParameteri',(t,p,v)=>{const i=p-10240,x=t===T2&&i>=0&&i<4?tB[uW]:null;if(x&&GLT.on){let c=x.__tp;if(!c||c.e!==GLT.ep)c=x.__tp={e:GLT.ep,v:[0,0,0,0]};if(c.v[i]===v)return;c.v[i]=v;}fU();F.texParameteri(t,p,v);});
 own('pixelStorei',(p,v)=>{v=+v;if(GLT.on){if(px.get(p)===v)return;px.set(p,v);}F.pixelStorei(p,v);});
 own('bindBuffer',(t,b)=>{if(t===AB){aW=b;if(!GLT.on)fA();return;}if(t===EB&&va&&GLT.on){if(b&&va.el===b)return;va.el=b;}F.bindBuffer(t,b);});
 for(const k of ['bufferData','bufferSubData','getBufferParameter','getBufferSubData','copyBufferSubData','vertexAttribIPointer'])
  if(typeof gl[k]==='function'){const f=gl[k];gl[k]=function(a){fA();if(k==='vertexAttribIPointer'&&va)va.a[a]=null;return f.apply(gl,arguments);};}
 own('deleteBuffer',b=>{fA();F.deleteBuffer(b);if(aC===b)aC=aW=null;if(va){va.a.length=0;va.el=undefined;}});
 own('bindVertexArray',v=>{F.bindVertexArray(v);if(!v){if(def.e!==GLT.ep)def=N();va=def;}else{let s=v.__vs;if(!s||s.e!==GLT.ep)s=v.__vs=N();va=s;}});
 own('deleteVertexArray',v=>{F.deleteVertexArray(v);if(v&&va===v.__vs)va=null;});
 own('vertexAttribPointer',(i,s,t,n,d,o)=>{if(!va||!GLT.on||aW===undefined){fA();if(va)va.a[i]=null;F.vertexAttribPointer(i,s,t,n,d,o);return;}
  const r=va.a[i];if(r){if(r.b===aW&&r.s===s&&r.t===t&&r.n===n&&r.d===d&&r.o===o)return;r.b=aW;r.s=s;r.t=t;r.n=n;r.d=d;r.o=o;}else va.a[i]={b:aW,s,t,n,d,o};fA();F.vertexAttribPointer(i,s,t,n,d,o);});
 const same=(l,v)=>{let c=l.__uv;const n=v.length;if(c&&c.e===GLT.ep&&c.v.length===n){const a=c.v;let i=0;while(i<n&&a[i]===v[i])i++;if(i===n)return true;for(;i<n;i++)a[i]=v[i];return false;}l.__uv={e:GLT.ep,v:Array.from(v)};return false;};
 own('uniform1iv',(l,v)=>{if(l&&GLT.on&&v.length<65&&same(l,v))return;F.uniform1iv(l,v);});
 own('uniform3fv',(l,v)=>{if(l&&GLT.on&&v.length<65&&same(l,v))return;F.uniform3fv(l,v);});
 own('uniformMatrix4fv',(l,t,v)=>{if(l&&GLT.on&&v.length>16&&v.length<129&&same(l,v))return;F.uniformMatrix4fv(l,t,v);});
 GLT.set=on=>{fU();fA();GLT.on=!!on;GLT.ep++;va=null;tB=[];px=new Map();uW=uC=-1;aW=aC=undefined;};
 canvas.addEventListener('webglcontextlost',()=>{GLT.set(false);});canvas.addEventListener('webglcontextrestored',()=>{setTimeout(()=>GLT.set(true),3000);});
 GLT.set(true);
 })();}catch(e){softErr('thin',e);}
