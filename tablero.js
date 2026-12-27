// Tablero de fondo: diseño original. Todo lo que muestra es información real de la app.
{
const c=document.createElement('canvas'),g=c.getContext('2d'),quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
c.id='tablero';c.setAttribute('aria-hidden','true');document.body.prepend(c);
const F='#04102b',L='#8fc2ff',B='#dcecff',V='#63e6a0',A='#ffb673',fuente='ui-monospace,Menlo,monospace';
let W=0,H=0,D=1,T=0,base=null,cara=null,fuerza=0,antes=0,tipo='';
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
 // paneles de onda
 const oy=cara.y+cara.h*.66,oh=Math.min(74,cara.h*.19);for(const s of[0,1]){const x=s?W*.7:W*.03;caja(p,x,oy,W*.27,oh,.6,.65);for(let i=1;i<9;i++)linea(p,[[x+i*W*.27/9,oy],[x+i*W*.27/9,oy+oh]],V,.16);for(let i=1;i<5;i++)linea(p,[[x,oy+i*oh/5],[x+W*.27,oy+i*oh/5]],V,.16)}
 const s=p.createLinearGradient(0,H*.56,0,H);s.addColorStop(0,F+'00');s.addColorStop(.3,F+'c8');s.addColorStop(1,F);p.fillStyle=s;p.fillRect(0,H*.56,W,H)}
// emisor en el piso y cono de luz que sostiene la proyección
function proyector(p){
 const x=W/2,y=cara.y+cara.h*.985,a=Math.min(W*.4,cara.h*.42),n=W*.15,arriba=cara.y+cara.h*.1;
 const l=p.createLinearGradient(0,y,0,arriba);l.addColorStop(0,'#8dffd66e');l.addColorStop(.35,'#8dffd62b');l.addColorStop(1,'#8dffd600');p.fillStyle=l;p.beginPath();p.moveTo(x-n,y);p.lineTo(x-a,arriba);p.lineTo(x+a,arriba);p.lineTo(x+n,y);p.fill()}
function emisor(t){
 const x=W/2,y=cara.y+cara.h*.985,n=W*.15;for(let i=0;i<4;i++){g.globalAlpha=[.95,.6,.38,.2][i]*(.85+.15*Math.sin(t*2-i));g.strokeStyle='#8dffd6';g.lineWidth=i?1.5:3;g.beginPath();g.ellipse(x,y,n*(1+i*.42),n*(1+i*.42)*.17,0,0,7);g.stroke()}
 g.globalAlpha=.55;g.fillStyle='#d8fff2';g.beginPath();g.ellipse(x,y,n*.8,n*.1,0,0,7);g.fill();
 for(let i=0;i<14;i++){const k=(t*.1+i*.071)%1,u=Math.sin(i*12.9)*(n+k*W*.2);g.globalAlpha=(1-k)*.8;g.fillStyle='#b9ffe6';g.fillRect(x+u,y-k*cara.h*.55,2,2)}g.globalAlpha=1}
function medir(){
 W=innerWidth;H=innerHeight;D=Math.min(2,devicePixelRatio||1);T=parseFloat(getComputedStyle(document.body).paddingTop)||0;
 const r=cv.getBoundingClientRect(),e=Math.min(r.width/cv.width,r.height/cv.height),h=cv.height*e;cara={y:r.top+(r.height-h)/2,h};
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
 const est=oye?['ESCUCHANDO',V]:piensa?['PENSANDO',A]:habla?['HABLANDO',V]:['LISTA',L];letra(g,est[0],W/2,y+10,12,est[1],'center');
 for(let i=0;i<20;i++){const on=piensa?(i-Math.floor(t*14))%20===0||(i-Math.floor(t*14))%20===-1:oye||habla?Math.abs(i-9.5)<fuerza*10:false;g.globalAlpha=on?1:.28;g.fillStyle=on?est[1]:L;g.fillRect(W/2-60+i*6,y+18,4,3)}g.globalAlpha=1;
 // esferas: mensajes que quedan hoy y tiempo de la última respuesta
 const r=Math.min(27,W*.068),ry=T+78;reloj(16+r+4,ry,r,dato.quedan===null?0:dato.quedan/80,dato.quedan===null?'–':String(dato.quedan),'quedan hoy',dato.quedan!==null&&dato.quedan<=10?A:V,t);
 reloj(W-20-r,ry,r,dato.seg===null?0:Math.min(1,dato.seg/10),dato.seg===null?'–':dato.seg.toFixed(1)+'s','respuesta',A,-t);
 // nodos: se encienden con cada mensaje de la conversación
 nodos().forEach((n,i)=>{const on=i<Math.min(10,charla.length),u=piensa&&Math.floor(t*8)%10===i;g.globalAlpha=on||u?1:.4;g.fillStyle=u?A:on?(i%2?V:B):'#2a5a9c';g.fillRect(n.x-9,n.y-4,18,8);g.globalAlpha=.6;g.strokeStyle=L;g.lineWidth=1;g.strokeRect(n.x-11.5,n.y-6.5,23,13);g.globalAlpha=1});
 if(st.t==='holo')emisor(t);
 // ondas: planas en reposo, vivas al escuchar y al hablar
 const oy=cara.y+cara.h*.66,oh=Math.min(74,cara.h*.19);for(const s of[0,1]){const x=s?W*.7:W*.03,w=W*.27,m=oy+oh/2,pul=((t*.22+s*.5)%1.3)*w;
  for(const q of[1,-1]){const pts=[];for(let i=0;i<=w;i+=2){const campana=Math.exp(-(((i-pul)/9)**2))*.5,ruido=fuerza*Math.abs(Math.sin(i*.31+t*9)*Math.sin(i*.13-t*5));pts.push([x+i,m-q*Math.min(.92,campana*(1-fuerza*.6)+ruido)*oh/2])}linea(g,pts,V,.95,1.5)}}}
function ciclo(ms){requestAnimationFrame(ciclo);if(ms-antes<45||document.hidden)return;const t=ms/1000;antes=ms;if(tipo!==st.t)medir();
 const m=st.e==='escuchando'?.55+.35*Math.abs(Math.sin(t*3.1)):talking?.35+.6*Math.abs(Math.sin(t*7)*.6+Math.sin(t*11.3)*.4):0;fuerza+=(m-fuerza)*.35;pintar(t)}
new ResizeObserver(medir).observe(cv);addEventListener('resize',medir);medir();if(quieto)setInterval(()=>pintar(0),1000);else requestAnimationFrame(ciclo);
}
