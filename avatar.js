// Segundo personaje: una imagen que la persona carga desde su iPhone. Se guarda solo en ese teléfono.
const Avatar=(()=>{
const c2=document.getElementById('c2'),quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
let gl=null,u={},lista=false,tex=null;
const VS='attribute vec2 pos;varying vec2 p;void main(){p=vec2(pos.x*.5+.5,.5-pos.y*.5)*vec2(932.,1160.);gl_Position=vec4(pos,0.,1.);}';
const FS=`precision highp float;varying vec2 p;uniform sampler2D T;uniform float t,a,b,sube,boca,ojo,giro,cerca,holo;
// la imagen trae cuatro paneles: cabello, su silueta, rostro y su silueta
vec4 capa(vec2 q,float f){vec2 v=(q-vec2(150.,30.))/vec2(700.,940.);if(v.x<.003||v.x>.997||v.y<.003||v.y>.997)return vec4(0.);
 vec2 k=vec2(v.x*.5,(v.y+f)*.5);float m=texture2D(T,k+vec2(.5,0.)).r;return vec4(texture2D(T,k).rgb*m,m);}
vec4 parpado(vec4 c,vec2 q,vec2 o,vec2 r){vec2 e=(q-o)/r;if(abs(e.x)>=1.||ojo<.02)return c;float s=sqrt(1.-e.x*e.x),y0=-s,y1=mix(-s,s*.95,ojo);if(e.y<y0||e.y>y1)return c;
 vec3 piel=mix(vec3(.85,.735,.64),vec3(.915,.81,.72),smoothstep(-1.,.6,e.y));float l=(1.-smoothstep(.05,.13,y1-e.y));return vec4(mix(piel,vec3(.16,.10,.08),l)*c.a,c.a);}
void main(){vec2 q=(p-vec2(466.,700.))/(.98*cerca);float s=sin(-giro),k=cos(giro);q=vec2(q.x*k-q.y*s,q.x*s+q.y*k)+vec2(500.,655.+sube);
 // cabello: raíz fija y puntas sueltas, sin cambiar el largo
 float y=clamp((q.y-30.)/940.,0.,1.),w=pow(smoothstep(.2,1.,y),1.4),lado=.62+.38*min(1.,abs(q.x-500.)/300.);
 float d=(a*w+(b-a)*w*w*1.3)*lado*64.+sin(t*1.3+q.y*.007+q.x*.005)*2.4*w;vec4 h=capa(vec2(q.x-d,q.y+d*d*.0014*w),0.);
 // boca: solo baja el labio inferior al hablar
 vec2 r=q;float x=(q.x-482.)/99.,z=574.+(q.x-482.)*.107+26.*(1.-x*x),g=0.;if(abs(x)<1.&&q.y>z&&boca>.01){float o=boca*34.*pow(1.-x*x,.8);r.y=q.y-o*exp(-max(0.,q.y-z-o)/62.);if(q.y-o<z){g=1.;r.y=z;}}
 vec4 c=capa(r,1.);if(g>.5)c.rgb=mix(vec3(.20,.05,.06),vec3(.55,.20,.20),smoothstep(z+14.,z+34.,q.y))*c.a;
 c=parpado(c,q,vec2(382.,399.),vec2(64.,49.));c=parpado(c,q,vec2(621.,424.),vec2(68.,49.));
 vec4 o=c+h*(1.-c.a);
 if(holo>.5){float br=mod(t*170.,1600.)-220.;o.rgb+=o.a*vec3(.55,.95,.84)*.09*exp(-pow((p.y-br)/70.,2.));o.rgb=mix(o.rgb,o.a*vec3(.55,1.,.84),.02+.13*smoothstep(760.,1100.,p.y));o*=mod(p.y-t*14.,9.)<3.?.72:1.;}
 gl_FragColor=o;}`;
function prepara(){
 gl=c2.getContext('webgl',{alpha:true,premultipliedAlpha:true});if(!gl)return false;
 const sh=(k,s)=>{const o=gl.createShader(k);gl.shaderSource(o,s);gl.compileShader(o);return o},pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){gl=null;return false}
 gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const l=gl.getAttribLocation(pr,'pos');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
 for(const n of['t','a','b','sube','boca','ojo','giro','cerca','holo'])u[n]=gl.getUniformLocation(pr,n);return true}
c2.addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null;tex=null});c2.addEventListener('webglcontextrestored',()=>{if(img)textura(img)});
let img=null;
function textura(m){if(!gl&&!prepara())throw Error('gl');if(tex)gl.deleteTexture(tex);tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,m);for(const[k,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v)}
// almacén en el teléfono
const base=()=>new Promise((ok,mal)=>{const r=indexedDB.open('alethia',1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onsuccess=()=>ok(r.result);r.onerror=()=>mal(r.error)});
const pon=async v=>{const d=await base();return new Promise((ok,mal)=>{const t=d.transaction('f','readwrite');t.objectStore('f').put(v,'avatar');t.oncomplete=ok;t.onerror=()=>mal(t.error)})};
const dame=async()=>{const d=await base();return new Promise((ok,mal)=>{const r=d.transaction('f').objectStore('f').get('avatar');r.onsuccess=()=>ok(r.result);r.onerror=()=>mal(r.error)})};
const abre=blob=>new Promise((ok,mal)=>{const m=new Image(),s=URL.createObjectURL(blob);m.onload=()=>{URL.revokeObjectURL(s);ok(m)};m.onerror=()=>{URL.revokeObjectURL(s);mal(Error('imagen'))};m.src=s});
function sirve(m){if(Math.abs(m.naturalWidth/m.naturalHeight-1400/1880)>.01||m.naturalWidth<600)return false;
 const k=document.createElement('canvas');k.width=140;k.height=188;const g=k.getContext('2d');g.drawImage(m,0,0,140,188);const v=(x,y)=>g.getImageData(x,y,1,1).data[0];return v(72,2)<40&&v(105,20)>200&&v(105,140)>200&&v(72,184)<40}
async function usa(blob){const m=await abre(blob);if(!sirve(m))throw Error('formato');textura(m);img=m;lista=true}
const guarda=async b=>{try{await pon({tipo:b.type,datos:await b.arrayBuffer()});navigator.storage?.persist?.()}catch{}};
async function carga(f){const b=new Blob([await f.arrayBuffer()],{type:f.type||'image/png'});await usa(b);await guarda(b)}
// avatar incluido en la app, cifrado: solo se abre con el código de su dueño
const limpio=c=>c.toLowerCase().replace(/[^a-z0-9]/g,'');
async function abreCodigo(c){
 const k=limpio(c);if(k.length!==16)throw Error('codigo');let r;try{r=await fetch('avatar.bin?v=1')}catch{throw Error('red')}if(!r.ok)throw Error('red');const d=await r.arrayBuffer();
 const m=await crypto.subtle.importKey('raw',new TextEncoder().encode(k),'PBKDF2',false,['deriveKey']),q=await crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:d.slice(0,16),iterations:200000},m,{name:'AES-GCM',length:256},false,['decrypt']);
 let p;try{p=await crypto.subtle.decrypt({name:'AES-GCM',iv:d.slice(16,28)},q,d.slice(28))}catch{throw Error('codigo')}
 const b=new Blob([p],{type:'image/jpeg'});await usa(b);await guarda(b);try{localStorage.codigoAvatar=k}catch{}}
const recupera=async()=>{try{const v=await dame();if(v){await usa(new Blob([v.datos],{type:v.tipo}));return true}}catch{}
 try{if(localStorage.codigoAvatar){await abreCodigo(localStorage.codigoAvatar);return true}}catch{}return false};
// péndulo del cabello
let meta=0,golpe=0,A=0,vA=0,B=0,vB=0,G=0,Z=1,ab=0,lx=0,llega=false,activo=false;
function pinta(t,d,e){
 if(!lista||!gl||!tex)return;const tg={escuchando:.045,pensando:Math.sin(t*1.15)*.05,dudoso:-.055,alegre:.02}[e.gesto]||0,f=1-Math.exp(-d*4);G+=(tg-G)*f;Z+=((e.gesto==='escuchando'?1.05:1)-Z)*f;
 const m=Math.max(-1,Math.min(1,meta))-G*1.2+golpe;golpe*=Math.exp(-d*7);for(let i=0;i<4;i++){const h=d/4;vA+=((m-A)*55-vA*5.2)*h;A+=vA*h;vB+=((A-B)*38-vB*3.6)*h;B+=vB*h}A=Math.max(-1.3,Math.min(1.3,A));B=Math.max(-1.5,Math.min(1.5,B));
 const am=e.habla&&!quieto?.15+Math.abs(Math.sin(t*7)*.6+Math.sin(t*11.3)*.4):0;ab+=(am-ab)*(1-Math.exp(-d*22));
 gl.viewport(0,0,c2.width,c2.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);const q=quieto?0:t;
 for(const[k,v]of Object.entries({t:q,a:A,b:B,sube:quieto?0:Math.sin(t*1.2)*4,boca:ab,ojo:e.ojo,giro:G,cerca:Z,holo:e.holo?1:0}))gl.uniform1f(u[k],v);gl.drawArrays(gl.TRIANGLES,0,3)}
// acelerómetro
const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),sg=ios?1:-1;
function mueve(e){const g=e.accelerationIncludingGravity;if(!g||g.x===null)return;llega=true;meta=Math.max(-45,Math.min(45,Math.atan2(g.x*sg,Math.hypot(g.y||0,g.z||0))*57.3))/38;const s=(e.acceleration&&e.acceleration.x||0)*sg;golpe=Math.max(-.7,Math.min(.7,golpe-(s-lx)*.03));lx=s}
async function sensor(on){removeEventListener('devicemotion',mueve);activo=false;meta=0;if(!on)return'apagado';
 const D=window.DeviceMotionEvent;if(!D)return'no-hay';try{if(D.requestPermission&&await D.requestPermission()!=='granted')return'sin-permiso'}catch{return'sin-permiso'}
 llega=false;addEventListener('devicemotion',mueve);await new Promise(r=>setTimeout(r,1300));if(!llega){removeEventListener('devicemotion',mueve);return'no-hay'}activo=true;return'activo'}
return{carga,abreCodigo,recupera,pinta,sensor,get lista(){return lista},get activo(){return activo},prueba:g=>{meta=g/38}}})();
