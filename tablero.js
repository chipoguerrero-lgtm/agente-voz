// Tablero de fondo: diseño original. Todo lo que muestra es información real de la app.
{
const c=document.createElement('canvas'),g=c.getContext('2d'),quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
c.id='tablero';c.setAttribute('aria-hidden','true');document.body.prepend(c);
const F='#04102b',L='#8fc2ff',B='#dcecff',V='#63e6a0',A='#ffb673',fuente='ui-monospace,Menlo,monospace';
let W=0,H=0,D=1,T=0,base=null,cara=null,fuerza=0,antes=0,tipo='',pad={x:0,y:0},ctl=[],toque=null;
const GLIFO={filosofia:'Φ',sinodal:'¿?',clase:'Aa',ideas:'✦'};
const letra=(p,t,x,y,s=10,col=B,al='left',a=1)=>{p.globalAlpha=a;p.fillStyle=col;p.font=`600 ${s}px ${fuente}`;p.textAlign=al;p.fillText(t,x,y);p.globalAlpha=1};
const linea=(p,pts,col=L,a=.5,w=1)=>{p.globalAlpha=a;p.strokeStyle=col;p.lineWidth=w;p.beginPath();pts.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.stroke();p.globalAlpha=1};
const caja=(p,x,y,w,h,a=.45,f=.5)=>{p.globalAlpha=f;p.fillStyle='#0a2350';p.fillRect(x,y,w,h);p.globalAlpha=a;p.strokeStyle=L;p.lineWidth=1;p.strokeRect(x+.5,y+.5,w,h);p.globalAlpha=1;
 for(const[u,v,i,j]of[[x,y,1,1],[x+w,y,-1,1],[x,y+h,1,-1],[x+w,y+h,-1,-1]])linea(p,[[u+7*i,v],[u,v],[u,v+7*j]],B,Math.min(1,a+.35),2)};
// lugares del tablero, calculados sobre la posición del rostro
const nodos=()=>{const y=cara.y+cara.h*.36,r=[];if(y<T+140)return r;for(let i=0;i<5;i++)for(const s of[0,1])r.push({s,x:s?W-26:26,y:y+i*17});return r};
function fijo(){
 base=document.createElement('canvas');base.width=c.width;base.height=c.height;const p=base.getContext('2d');p.scale(D,D);
 const f=p.createRadialGradient(W/2,cara.y+cara.h*.45,20,W/2,cara.y+cara.h*.45,H*.62);f.addColorStop(0,'#15488c');f.addColorStop(.45,'#0a2658');f.addColorStop(1,F);p.fillStyle=f;p.fillRect(0,0,W,H);
 for(let x=W/2%26;x<W;x+=26)linea(p,[[x,0],[x,H]],'#6fd0ff',.13);for(let y=T%26;y<H;y+=26)linea(p,[[0,y],[W,y]],'#6fd0ff',.13);
 for(let y=T+58,i=0;y<H-30;y+=8,i++){const w=i%5?4:9;linea(p,[[3,y],[3+w,y]],B,i%5?.35:.7,1.5);linea(p,[[W-3,y],[W-3-w,y]],B,i%5?.35:.7,1.5)}
 // ventanas superpuestas detrás del personaje
 const y=Math.max(cara.y,T+52),h=cara.h-(y-cara.y);caja(p,W*.1,y+h*.05,W*.56,h*.5,.22,.3);caja(p,W*.36,y+h*.13,W*.55,h*.52,.22,.3);caja(p,W*.17,y-2,W*.66,h*.72,.5,.35);
 for(let i=0;i<34;i++){const x=W*.17+8+i*(W*.66-16)/33;linea(p,[[x,y+5],[x,y+(i%6?8:12)]],B,.55)}
 // circuitos entre los nodos y el centro
 for(const n of nodos()){const d=n.s?-1:1,q=cara.y+h*.3+(n.y-cara.y-h*.36)*.55,x=n.x+d*11;linea(p,[[x,n.y],[x+d*20,n.y],[x+d*34,q],[W/2-d*40,q]],L,.35)}
 if(st.t==='holo')proyector(p);
 // conductos del emisor a cada modo
 for(const m of ctl.filter(m=>m.k==='modo'))linea(p,ruta(m),L,.4);
 // paneles de onda
 const oy=cara.y+cara.h*.66,oh=Math.min(74,cara.h*.19);for(const s of[0,1]){const x=s?W*.7:W*.03;caja(p,x,oy,W*.27,oh,.6,.65);for(let i=1;i<9;i++)linea(p,[[x+i*W*.27/9,oy],[x+i*W*.27/9,oy+oh]],V,.16);for(let i=1;i<5;i++)linea(p,[[x,oy+i*oh/5],[x+W*.27,oy+i*oh/5]],V,.16)}
 const s=p.createLinearGradient(0,H*.56,0,H);s.addColorStop(0,F+'00');s.addColorStop(.3,F+'c8');s.addColorStop(1,F);p.fillStyle=s;p.fillRect(0,H*.56,W,H)}
// emisor en el piso y cono de luz que sostiene la proyección
function proyector(p){
 const x=W/2,y=pad.y,a=Math.min(W*.4,cara.h*.42),n=W*.15,arriba=cara.y+cara.h*.1;
 const l=p.createLinearGradient(0,y,0,arriba);l.addColorStop(0,'#8dffd66e');l.addColorStop(.35,'#8dffd62b');l.addColorStop(1,'#8dffd600');p.fillStyle=l;p.beginPath();p.moveTo(x-n,y);p.lineTo(x-a,arriba);p.lineTo(x+a,arriba);p.lineTo(x+n,y);p.fill()}
const ruta=m=>{const y=pad.y+62,s=Math.sign(m.cx-pad.x),u=pad.x+s*W*.2;return Math.abs(m.cx-u)<W*.12?[[u,pad.y+10],[u,m.cy-6],[m.cx+s*(m.r+6),m.cy]]:[[u,pad.y+10],[u+s*8,y-20],[m.cx-s*14,y-20],[m.cx,m.cy-m.r-8]]};
// el emisor de la proyección es también el control para hablar
function emisor(t){
 const x=pad.x,y=pad.y,n=W*.16,oye=!!rec,col=oye?V:'#8dffd6',v=.85+.15*Math.sin(t*2),k0=1+fuerza*.22;
 const b=g.createRadialGradient(0,0,2,0,0,n*1.7);b.addColorStop(0,(oye?'#63e6a0':'#8dffd6')+'88');b.addColorStop(1,'#8dffd600');g.save();g.translate(x,y);g.scale(1,.24);g.globalAlpha=v;g.fillStyle=b;g.beginPath();g.arc(0,0,n*1.7,0,7);g.fill();g.restore();
 for(let i=0;i<4;i++){const r=n*(1+i*.36*k0);g.globalAlpha=[1,.65,.42,.24][i]*(.85+.15*Math.sin(t*2-i));g.strokeStyle=col;g.lineWidth=i?1.5:3.5;g.beginPath();g.ellipse(x,y,r,r*.2,0,0,7);g.stroke()}
 // marcas que giran sobre el anillo
 for(let i=0;i<16;i++){const a=i/16*6.2832+t*(oye?.9:.25),r=n*1.54;g.globalAlpha=.35+.5*(Math.sin(a)+1)/2;g.fillStyle=col;g.fillRect(x+Math.cos(a)*r-2,y+Math.sin(a)*r*.2-1,4,2)}
 g.globalAlpha=.6;g.fillStyle='#d8fff2';g.beginPath();g.ellipse(x,y,n*.8,n*.13,0,0,7);g.fill();
 // onda que invita a tocar
 if(!talking&&!pide){const k=(t*.45)%1;g.globalAlpha=(1-k)*.6;g.strokeStyle=col;g.lineWidth=2;g.beginPath();g.ellipse(x,y,n*(1+k*1.3),n*(1+k*1.3)*.2,0,0,7);g.stroke()}
 if(st.t==='holo')for(let i=0;i<14;i++){const k=(t*.1+i*.071)%1,u=Math.sin(i*12.9)*(n+k*W*.2);g.globalAlpha=(1-k)*.8;g.fillStyle='#b9ffe6';g.fillRect(x+u,y-k*cara.h*.55,2,2)}g.globalAlpha=1;
 // corchetes de la etiqueta
 const m=ctl.find(m=>m.k==='hablar');if(m){const a=m.ancho/2+16,h=m.y+m.h-13;for(const s of[-1,1])linea(g,[[x+s*a-s*7,h-11],[x+s*a,h-11],[x+s*a,h+9],[x+s*a-s*7,h+9]],col,.9,1.5)}}
// esfera de modo: mismo lenguaje que «quedan hoy» y «respuesta»
function esfera(m,t){
 const on=m.el.getAttribute('aria-pressed')==='true',{cx:x,cy:y,r}=m,col=on?V:L;
 if(on){const q=ruta(m);linea(g,q,V,.85,1.5);let largo=0;const tr=q.slice(1).map((b,i)=>{const a=q[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);largo+=l;return[a,b,l]});for(let i=0;i<2;i++){let u=((t*.5+i*.5)%1)*largo;for(const[a,b,l]of tr){if(u<=l){const k=u/(l||1);g.fillStyle='#d8fff2';g.fillRect(a[0]+(b[0]-a[0])*k-2,a[1]+(b[1]-a[1])*k-2,4,4);break}u-=l}}}
 g.globalAlpha=.8;g.fillStyle=on?'#0d3b4d':'#071a40';g.beginPath();g.arc(x,y,r,0,7);g.fill();g.globalAlpha=1;
 for(let i=0;i<24;i++){const a=i/24*6.2832,k=i%6?r+2:r-1;linea(g,[[x+Math.cos(a)*k,y+Math.sin(a)*k],[x+Math.cos(a)*(r+5),y+Math.sin(a)*(r+5)]],col,on?.9:.5)}
 g.lineWidth=4;g.strokeStyle=col;g.globalAlpha=on?1:.22;g.beginPath();g.arc(x,y,r-4,0,7);g.stroke();
 g.lineWidth=1.5;g.strokeStyle=B;g.globalAlpha=on?.9:.4;const w=on?t*1.4:t*.3;g.beginPath();g.arc(x,y,r-9,w,w+1.3);g.stroke();g.globalAlpha=1;
 letra(g,GLIFO[m.el.dataset.modo],x,y+5,14,on?'#d8fff2':L,'center')}
// controles del cajón, separador y lectura
function marco(m,t){
 const{x,y,w,h}=m;
 if(m.k==='mas'){const a=m.ancho/2+14,c=y+h/2;for(const s of[-1,1]){linea(g,[[x+w/2+s*a,c],[x+w/2+s*w*.42,c],[x+w/2+s*w*.46,c-7]],L,.55);g.fillStyle=L;g.fillRect(x+w/2+s*a-2,c-2,4,4)}return}
 if(m.k==='texto'){caja(g,x,y,w,h,.3,.45);const u=(t*.12%1)*(w-40);linea(g,[[x+u,y],[x+u+40,y]],V,.9,2);return}
 if(m.k==='campo'){linea(g,[[x+4,y+h-6],[x+w-6,y+h-6]],document.activeElement===m.el?V:L,.8,1.5);for(let i=0;i<=20;i++)linea(g,[[x+4+i*(w-10)/20,y+h-6],[x+4+i*(w-10)/20,y+h-(i%5?9:13)]],L,.5);return}
 // tecla: celda como los nodos de mensajes, con su conector
 caja(g,x,y+4,w,h-8,.4,.55);g.fillStyle=V;g.globalAlpha=.55+.4*Math.sin(t*2+x);g.fillRect(x+7,y+h/2-3,3,6);g.globalAlpha=1}
const instrumentos=()=>{
 const rect=(el,k)=>{if(!el||!el.getClientRects().length)return null;const r=el.getBoundingClientRect(),d=document.createRange();d.selectNodeContents(el);return{el,k,x:r.left,y:r.top,w:r.width,h:r.height,ancho:d.getBoundingClientRect().width}};
 ctl=[rect($('hablar'),'hablar'),rect($('mas'),'mas'),rect($('txt'),'texto'),rect($('escribe'),'campo'),...[...$('modos').children].map(e=>rect(e,'modo')),...[...document.querySelectorAll('#cajon button')].map(e=>rect(e,'tecla'))].filter(Boolean);
 for(const m of ctl)if(m.k==='modo'){m.r=Math.min(23,W*.058);m.cx=m.x+m.w/2;m.cy=m.y+m.r+10}
 pad={x:W/2,y:ctl[0].y+36}};
addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(b&&!b.closest('dialog'))toque={el:b,t:performance.now()}});
function pulso(){if(!toque)return;const k=(performance.now()-toque.t)/450,m=ctl.find(m=>m.el===toque.el||(m.k==='modo'&&m.el.dataset.modo===toque.el.dataset.modo));if(k>1||!m){toque=null;return}
 g.globalAlpha=(1-k)*.9;g.strokeStyle='#d8fff2';g.lineWidth=2.5;g.beginPath();if(m.k==='hablar')g.ellipse(pad.x,pad.y,W*(.16+k*.4),W*(.16+k*.4)*.2,0,0,7);else if(m.k==='modo')g.arc(m.cx,m.cy,m.r+k*20,0,7);else g.rect(m.x-k*4,m.y+4-k*4,m.w+k*8,m.h-8+k*8);g.stroke();g.globalAlpha=1}
function medir(){
 W=innerWidth;H=innerHeight;D=Math.min(2,devicePixelRatio||1);T=parseFloat(getComputedStyle(document.body).paddingTop)||0;
 const r=cv.getBoundingClientRect(),e=Math.min(r.width/cv.width,r.height/cv.height),h=cv.height*e;cara={y:r.top+(r.height-h),h};instrumentos();
 tipo=st.t;c.width=W*D;c.height=H*D;fijo();if(quieto)pintar(0)}
function reloj(x,y,r,parte,num,nota,col,t){
 g.globalAlpha=.75;g.fillStyle='#071a40';g.beginPath();g.arc(x,y,r,0,7);g.fill();g.globalAlpha=1;
 for(let i=0;i<24;i++){const a=i/24*6.2832,k=i%6?r+2:r-1;linea(g,[[x+Math.cos(a)*k,y+Math.sin(a)*k],[x+Math.cos(a)*(r+5),y+Math.sin(a)*(r+5)]],L,.6)}
 g.lineWidth=5;g.strokeStyle=L;g.globalAlpha=.22;g.beginPath();g.arc(x,y,r-5,0,7);g.stroke();g.globalAlpha=1;g.strokeStyle=col;g.beginPath();g.arc(x,y,r-5,-1.5708,-1.5708+6.2832*parte);g.stroke();
 g.lineWidth=1.5;g.strokeStyle=B;g.globalAlpha=.7;g.beginPath();g.arc(x,y,r-11,t*.5,t*.5+1.3);g.stroke();g.globalAlpha=1;
 letra(g,num,x,y+4,12,B,'center');letra(g,nota,x,y+r+18,10,L,'center',.95)}
function pintar(t){
 g.setTransform(1,0,0,1,0,0);g.drawImage(base,0,0);g.setTransform(D,0,0,D,0,0);
 const e=st.e,oye=e==='escuchando',piensa=!!pide,habla=talking,ya=new Date();
 // encabezado: hora, estado y modo
 const y=T+14;letra(g,ya.toLocaleTimeString('es-MX',{hour:'2-digit',minute:'2-digit',hour12:false}),16,y+2,13);
 letra(g,ya.toLocaleDateString('es-MX',{weekday:'short',day:'numeric',month:'short'}).replace(/[.,]/g,'').toUpperCase(),16,y+17,10,L);
 letra(g,'MODO',W-16,y+2,10,L,'right');letra(g,MODOS[modo][0].toUpperCase(),W-16,y+17,12,B,'right');
 const est=oye?['ESCUCHANDO',V]:piensa?['PENSANDO',A]:habla?['HABLANDO',V]:Oido.abierto?['ATENTA',V]:['LISTA',L];letra(g,est[0],W/2,y+10,12,est[1],'center');
 for(let i=0;i<20;i++){const on=piensa?(i-Math.floor(t*14))%20===0||(i-Math.floor(t*14))%20===-1:oye||habla?Math.abs(i-9.5)<fuerza*10:false;g.globalAlpha=on?1:.28;g.fillStyle=on?est[1]:L;g.fillRect(W/2-60+i*6,y+18,4,3)}g.globalAlpha=1;
 // esferas: mensajes que quedan hoy y tiempo de la última respuesta
 const r=Math.min(27,W*.068),ry=T+78;reloj(16+r+4,ry,r,dato.quedan===null?0:dato.quedan/80,dato.quedan===null?'–':String(dato.quedan),'quedan hoy',dato.quedan!==null&&dato.quedan<=10?A:V,t);
 reloj(W-20-r,ry,r,dato.seg===null?0:Math.min(1,dato.seg/10),dato.seg===null?'–':dato.seg.toFixed(1)+'s','respuesta',A,-t);
 // nodos: se encienden con cada mensaje de la conversación
 nodos().forEach((n,i)=>{const on=i<Math.min(10,charla.length),u=piensa&&Math.floor(t*8)%10===i;g.globalAlpha=on||u?1:.4;g.fillStyle=u?A:on?(i%2?V:B):'#2a5a9c';g.fillRect(n.x-9,n.y-4,18,8);g.globalAlpha=.6;g.strokeStyle=L;g.lineWidth=1;g.strokeRect(n.x-11.5,n.y-6.5,23,13);g.globalAlpha=1});
 emisor(t);for(const m of ctl)m.k==='modo'?esfera(m,t):m.k!=='hablar'&&marco(m,t);pulso();
 // ondas: planas en reposo, vivas al escuchar y al hablar
 const oy=cara.y+cara.h*.66,oh=Math.min(74,cara.h*.19);for(const s of[0,1]){const x=s?W*.7:W*.03,w=W*.27,m=oy+oh/2,pul=((t*.22+s*.5)%1.3)*w;
  for(const q of[1,-1]){const pts=[];for(let i=0;i<=w;i+=2){const campana=Math.exp(-(((i-pul)/9)**2))*.5,ruido=fuerza*Math.abs(Math.sin(i*.31+t*9)*Math.sin(i*.13-t*5));pts.push([x+i,m-q*Math.min(.92,campana*(1-fuerza*.6)+ruido)*oh/2])}linea(g,pts,V,.95,1.5)}}}
function ciclo(ms){requestAnimationFrame(ciclo);if(ms-antes<45||document.hidden)return;const t=ms/1000;antes=ms;if(tipo!==st.t)medir();
 const m=st.e==='escuchando'?.55+.35*Math.abs(Math.sin(t*3.1)):talking?.35+.6*Math.abs(Math.sin(t*7)*.6+Math.sin(t*11.3)*.4):Oido.nivel;fuerza+=(m-fuerza)*.35;pintar(t)}
{let q=0;const m=()=>{cancelAnimationFrame(q);q=requestAnimationFrame(medir)},o=new ResizeObserver(m);for(const e of[cv,$('txt'),$('hablar'),$('cajon'),$('filaoir')])o.observe(e);new MutationObserver(m).observe($('modos'),{childList:true});for(const i of['hablar','mas'])new MutationObserver(m).observe($(i),{childList:true})}addEventListener('resize',medir);medir();if(quieto)setInterval(()=>pintar(0),1000);else requestAnimationFrame(ciclo);
}
