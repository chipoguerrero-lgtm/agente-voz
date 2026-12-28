// Rostro del agente: dibujo, gestos y presencia. Diseño original.
// Necesita en la página un <canvas id="c">.
const cv=document.getElementById('c'),x=cv.getContext('2d'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
// ew,eh ojos · lt,lb párpados 0-1 · la ángulo · by,ba ceja · mw,mc,mo boca · gx,gy mirada · as asimetría
const K=['ew','eh','lt','lb','la','by','ba','mw','mc','mo','gx','gy','as'];
const E={
neutral:['Neutral','En reposo, esperando que le hables.',[54,84,.13,0,0,0,0,50,20,0,0,0,0]],
escuchando:['Escuchando','El anillo responde a tu voz.',[60,106,0,0,0,-12,0,30,8,0,0,-4,0]],
pensando:['Pensando','Mueve los ojos despacio de un lado al otro.',[54,86,.12,0,0,-7,.06,28,4,0,0,-9,.3]],
hablando:['Hablando','La boca sigue el volumen del audio.',[54,84,.16,0,0,-3,0,48,16,16,0,0,0]],
alegre:['Alegre','Los ojos se cierran en arco al sonreír.',[60,88,.1,1,0,-13,.05,62,30,9,0,0,0]],
sorprendido:['Sorprendido','Ojos muy abiertos y boca redonda.',[68,122,0,0,0,-26,0,18,-4,26,0,-4,0]],
dudoso:['Dudoso','Una ceja arriba: no está seguro o pide aclarar.',[54,84,.24,0,.16,0,.14,36,-10,0,-10,0,1]],
dormido:['Dormido','Pantalla casi apagada para ahorrar batería.',[62,92,.93,0,0,10,0,24,8,0,0,14,0]]};
const HAIR={negro:['Negro','#0c0713'],morado:['Morado','#57208f'],ciruela:['Ciruela','#6b1a55'],castano:['Castaño','#5a3320'],cobrizo:['Cobrizo','#b5481f'],plata:['Plateado','#c3c4d4']};
// nombre, piel, sombra, labios, iris
const SKIN={lila:['Lila','#b9b6ff','#8f89ee','#c01f6b','#c01f6b'],menta:['Menta','#a9e8d6','#74c4b0','#c22a55','#c22a55'],clara:['Clara','#ffe0d1','#e8b29c','#c93a5b','#2f857b'],trigo:['Trigueña','#eab98c','#c68c5d','#b23a4b','#8a5a1e'],morena:['Morena','#b9794f','#925935','#8e2340','#8a4b14'],oscura:['Oscura','#7a4a31','#57311f','#b03a58','#b87420']};
// sien, pómulo, mandíbula, barbilla
const FACE={oval:['Ovalada',104,108,70,149],larga:['Alargada',99,103,74,161],corazon:['Corazón',111,113,64,151],suave:['Redonda sutil',109,119,90,141],cuadrada:['Cuadrada',106,111,98,143],diamante:['Diamante',98,116,72,154]};
// ancho, alto, lagrimal, extremo, párpado
const EYE={almendra:['Almendra',1,1,5,-5,0],redondos:['Redondos',.9,1.28,2,1,0],rasgados:['Rasgados',1.14,.74,7,-11,0],caidos:['Caídos',1,.98,-2,8,0],grandes:['Grandes',1.18,1.34,4,-4,0],entornados:['Entornados',1.06,1,3,-3,.34]};
const BG={violeta:['Fondo violeta','#1c0a38'],negro:['Fondo negro','#000000']},RING='#7f8bff',ROBE='#12807c',GOLD='#ffb42e';
const facePath=([,t,c,j,h])=>{const q=c-j,m=`C${-c*1.06} -5 ${-c} 45 ${-j} 92 C${-j+q*.7} 125 ${-j*.36} ${h} 0 ${h} C${j*.36} ${h} ${j-q*.7} 125 ${j} 92 C${c} 45 ${c*1.06} -5 ${t} -60`;return `M${-t} -60 ${m} Q90 -160 0 -164 Q-90 -160 ${-t} -60Z`};
const st={e:'neutral',h:'negro',k:'lila',f:'oval',o:'almendra',b:'violeta',s:'round',m:'tarde',v:'si',a:'si',r:'si',t:'holo',p:'propio'};
const LUZ={holo:['Holograma'],solida:['Sólida']};
const QUIEN={propio:['Principal'],alethia:['Alternativa']};
const PARTES={p:['Personaje',QUIEN],h:['Cabello',HAIR],k:['Piel',SKIN],f:['Rostro',FACE],o:['Ojos',EYE],t:['Proyección',LUZ]};
// La apariencia se guarda por duplicado (almacenamiento y cookie) y viaja en la dirección al agregar la app a inicio.
const PREFS=(()=>{const leer=[()=>JSON.parse(localStorage.agente),()=>JSON.parse(decodeURIComponent(document.cookie.match(/(?:^|; )agente=([^;]*)/)[1])),()=>JSON.parse(new URLSearchParams(location.search).get('a'))];
 for(const f of leer)try{const o=f();if(o&&typeof o==='object')return o}catch{}return{}})();
for(const k in PARTES)if(Object.hasOwn(PARTES[k][1],PREFS[k]))st[k]=PREFS[k];
function guardar(){
 for(const k in PARTES)PREFS[k]=st[k];const t=JSON.stringify(PREFS);let ok=false;
 try{localStorage.agente=t;ok=localStorage.agente===t}catch{}
 try{document.cookie='agente='+encodeURIComponent(t)+'; max-age=34560000; path='+location.pathname.replace(/[^/]*$/,'')+'; SameSite=Lax';ok=ok||document.cookie.includes('agente=')}catch{}
 try{history.replaceState(null,'','?a='+encodeURIComponent(t))}catch{}
 try{navigator.storage?.persist?.()}catch{}
 if(still)draw(0);return ok}
let cur=[...E.neutral[2]],px=0,py=0,blink=0,next=2,last=0,t0=0;const run=[];
function gesto(k){t0=last;st.e=k;if(still){cur=[...E[k][2]];draw(0)}}
// presencia: miradas y microgestos en reposo, inclinación al escuchar, habla con ritmo
const zero=()=>({gx:0,gy:0,by:0,mc:0,lt:0,ro:0});
let idl=zero(),goal=zero(),nextIdle=1.5,away=0,lean=0,talking=false,q=0,sp=null;
const now=()=>{if(st.m!=='auto')return st.m;const h=new Date().getHours();return h>=6&&h<12?'manana':h>=12&&h<19?'tarde':'noche'};
const MOODS=[{gx:-26,gy:-3},{gx:26,gy:-3},{gx:-15,gy:12,lt:.12},{gx:17,gy:-13,by:-5},{mc:13,by:-4,ro:.035},{ro:-.05,mc:5},{by:-9},{gx:20,ro:.04,mc:7}];
// un ruido cercano: voltea hacia un lado un momento
let ruido=null;const atiende=lado=>{if(st.e==='neutral')ruido={t:last,lado}};
function live(t,d){
 if(ruido&&(t-ruido.t>1.9||st.e!=='neutral'))ruido=null;
 if(ruido){goal={...zero(),gx:ruido.lado*30,by:-9,ro:ruido.lado*.05};away=1;nextIdle=ruido.t+1.9}
 else if(st.e==='neutral'&&st.v==='si'){if(t>nextIdle){away=!away;goal={...zero(),...(away?MOODS[Math.random()*MOODS.length|0]:{})};nextIdle=t+(away?1.3+Math.random()*1.4:1.6+Math.random()*2.6)}}
 else{goal=zero();away=0;nextIdle=t+1.5}
 const f=1-Math.exp(-d*6);for(const k in idl)idl[k]+=(goal[k]-idl[k])*f;
 lean+=((st.e==='escuchando'&&st.a==='si'?1:0)-lean)*(1-Math.exp(-d*4));
 const k=sp?(t-sp.t)/sp.d:2;talking=sp?k<1:st.e==='hablando'&&!run.length;
 q+=((sp&&sp.q&&st.r==='si'&&k>.5&&k<1.4?1:0)-q)*(1-Math.exp(-d*8))}
const mix=(a,b,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.substr(i,2),16)*(1-k)+parseInt(b.substr(i,2),16)*k).toString(16).padStart(2,'0')).join('');
// fleco de puntas finas y mechones
const TIP=[[-99,-52],[-88,-61],[-70,-67],[-47,-72],[-19,-76],[4,-77],[31,-75],[54,-70],[76,-65],[90,-60],[99,-52]];
const CAP='M148 330 L133 -50 Q136 -210 0 -210 Q-136 -210 -133 -50 L-148 330 L-92 330 C-110 190 -116 60 -101 -30 '+TIP.map(([a,b],i)=>i?`Q${(a+TIP[i-1][0])/2+4} ${(b+TIP[i-1][1])/2+1} ${a} ${b}`+(i<10&&i%2?` L${a+2.5} ${b-15}`:''):`L${a} ${b}`).join(' ')+' L101 -30 C116 60 110 190 92 330Z',CAPP=new Path2D(CAP);
const STR=[...TIP.map(([a,b],i)=>[`M${a+3} ${b-10} C${a*1.12} ${-130} ${a*.8} -180 ${a*.16} -206`,i%2?.13:.22]),...[106,114,122,130].flatMap((v,i)=>[-1,1].map(q=>[`M${q*(v-6)} -70 C${q*(v+3)} 40 ${q*(v+1)} 180 ${q*(v+6)} 330`,i%2?.13:.24]))];
function draw(t){
 const p={};K.forEach((k,i)=>p[k]=cur[i]);for(const k in idl)if(k in p)p[k]+=idl[k];const W=cv.width,H=cv.height,hair=HAIR[st.h][1],[,skin,shade,lips,iris]=SKIN[st.k],day=now(),bg=st.b==='negro'?'#000000':{manana:'#3a1c72',tarde:'#1c0a38',noche:'#120624'}[day],vida=st.v==='si'&&!still,ring=RING,robe=ROBE,ey=EYE[st.o],lite=st.h==='plata'||st.h==='cobrizo',e=st.e,ink='#1d0b33';
 x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.clearRect(0,0,W,H);x.globalCompositeOperation='source-over';
 const z=W/466*(st.s==='rect'?1.12:1),amp=Math.abs(Math.sin(t*7)*.6+Math.sin(t*11.3)*.4);
 const base=(k,dx,dy,ro=0)=>{x.setTransform(z*k,0,0,z*k,W/2+dx*z,H/2+dy*z);if(ro){x.translate(0,150);x.rotate(ro);x.translate(0,-150)}};
 const shape=(d,c)=>{x.fillStyle=c;x.fill(new Path2D(d))},line=(d,c,w)=>{x.strokeStyle=c;x.lineWidth=w;x.stroke(new Path2D(d))};
 x.lineCap=x.lineJoin='round';
 const sw=e==='pensando'&&!still?Math.sin(Math.sin((t-t0)*1.15)*1.5708)*32:0,gx=p.gx+sw+px*14*(e!=='pensando')*(1+lean*.6),gy=p.gy+py*9,rate=e==='dormido'||day==='noche'?.85:1.5,br=vida?Math.sin(t*rate):0,bob=br*2.5,near=1+lean*.07,ro=idl.ro+lean*(.045+(still?0:Math.sin(t*1.7)*.012));
 if(day==='noche')p.lt=Math.min(.95,p.lt+.1);if(q>0)p.by-=q*20;
 if(talking&&st.r==='si'&&!still)p.by-=5*Math.abs(Math.sin(t*2.1));
 base(.97*near*(1+br*.007),0,10-br*4);
 const lg=(y0,y1,...c)=>{const g=x.createLinearGradient(0,y0,0,y1);c.forEach((v,n)=>g.addColorStop(n/(c.length-1),v));return g},
  rg=(cx,cy,r0,r1,...c)=>{const g=x.createRadialGradient(cx,cy,r0,cx,cy,r1);c.forEach(([o,v])=>g.addColorStop(o,v));return g},
  glow=mix(skin,'#ffffff',.32),deep=mix(shade,ink,.3),hairD=mix(hair,'#05020c',.5),hairL=mix(hair,'#cdbaff',lite?.35:.16);
 // cabello de atrás, cuello y túnica
 shape('M-128 -60 Q-134 -200 0 -202 Q134 -200 128 -60 L146 330 L-146 330Z',hairD);
 const neck='M-33 80 C-32 140 -34 166 -48 182 Q-112 200 -172 250 L-190 330 L190 330 L172 250 Q112 200 48 182 C34 166 32 140 33 80Z';
 shape(neck,lg(120,250,mix(shade,deep,.45),skin,glow));x.save();x.clip(new Path2D(neck));
 x.fillStyle=lg(100,192,deep+'d0',shade+'90',shade+'00');x.beginPath();x.ellipse(4,126,58,60,0,0,7);x.fill();
 x.globalAlpha=.55;line('M-12 212 Q-44 200 -84 212',shade,4);line('M12 212 Q44 200 84 212',shade,4);x.globalAlpha=1;x.restore();
 shape('M-66 190 Q-30 222 0 262 Q30 222 66 190 Q122 206 176 254 L190 330 L-190 330 L-176 254 Q-122 206 -66 190Z',lg(190,320,mix(robe,'#ffffff',.14),robe,mix(robe,'#05020c',.35)));
 line('M-66 190 Q-30 222 0 262 Q30 222 66 190','#ffb42e',5);
 base(.97*near,gx*.18,8-bob+gy*.15,ro+q*.05);
 // cara: volumen suave, sombra del fleco
 const fp=new Path2D(facePath(FACE[st.f]));
 x.fillStyle=rg(-8,6,18,158,[0,glow],[.5,skin],[.78,mix(skin,shade,.45)],[1,shade]);x.fill(fp);
 x.save();x.clip(fp);x.fillStyle=lg(-92,-34,deep+'b0',shade+'60',shade+'00');x.fillRect(-140,-170,280,140);x.restore();
 const fx=gx*.22,fy=gy*.2;x.translate(fx,fy);
 // ojos
 for(const s of[-1,1]){
  x.save();x.translate(s*49,-3);x.scale(s,1);
  const w=Math.min(39,p.ew*.55*ey[1]),h=Math.min(56,p.eh*.46*ey[2]),cl=1-(1-p.lt)*(1-blink)*(1-ey[5]),lo=h*(.62*(1-p.lb)-.62*p.lb),up=Math.min(lo,-h*(1-cl)+h*.52*cl),ot=ey[4],nt=ey[3],cx=w*.08,uy=up*1.35,op=1-cl;
  const eye=new Path2D(`M${-w} ${nt} Q${cx} ${uy} ${w} ${ot} Q${w*.12} ${lo*1.15} ${-w} ${nt}Z`);
  if(p.lb<.85){x.save();x.clip(eye);x.fillStyle=lg(up*.7,lo*.6,'#c9bfe6','#fffafd','#f3eafa');x.fillRect(-60,-70,120,140);
  x.scale(s,1);const ix=gx*.4,iy=gy*.36-3,ir=Math.min(22,(15+p.eh*.045)*(.7+ey[2]*.3));
  x.fillStyle=rg(ix,iy+ir*.35,1,ir*1.3,[0,mix(iris,'#ffffff',.5)],[.5,iris],[1,mix(iris,ink,.65)]);x.beginPath();x.arc(ix,iy,ir,0,7);x.fill();
  x.strokeStyle=mix(iris,ink,.75);x.lineWidth=2;x.stroke();
  x.fillStyle=ink;x.beginPath();x.arc(ix,iy,ir*.46,0,7);x.fill();
  x.fillStyle='#fff';x.beginPath();x.arc(ix+ir*.34,iy-ir*.34,ir*.24,0,7);x.fill();x.globalAlpha=.65;x.beginPath();x.arc(ix-ir*.36,iy+ir*.42,ir*.13,0,7);x.fill();x.globalAlpha=1;
  x.scale(s,1);x.translate(0,5);x.strokeStyle='#1d0b3355';x.lineWidth=9;x.stroke(new Path2D(`M${-w} ${nt-5} Q${cx} ${uy} ${w} ${ot-5}`));x.restore()}
  // delineado que engrosa hacia afuera
  const tx=w+10,ty=ot-8+cl*13;
  shape(`M${-w-1} ${nt+1} Q${cx-2} ${uy-3} ${w*.72} ${(up*.42+ot*.5)-5+cl*2} Q${w} ${ot-3} ${tx} ${ty} Q${w+3} ${ot+3} ${w-1} ${ot+2} Q${cx} ${uy+4} ${-w-1} ${nt+1}Z`,ink);
  for(const[a,b,c]of[[.9,7,-10],[.74,5,-11]]){const qx=(1-a)**2*-w+2*a*(1-a)*cx+a*a*w,qy=(1-a)**2*nt+2*a*(1-a)*uy+a*a*ot;line(`M${qx} ${qy} Q${qx+b} ${qy+(c*.45)*(1-cl*1.7)} ${qx+b*1.9} ${qy+c*(1-cl*1.75)}`,ink,2.4)}
  x.globalAlpha=.5*op;line(`M${-w*.8} ${nt-10} Q${cx} ${uy*1.05-13} ${w*.95} ${ot-13}`,deep,2.6);
  x.globalAlpha=.4*(1-p.lb);line(`M${-w*.4} ${nt*.5+lo*.42} Q${w*.3} ${lo*.72} ${w} ${ot+1}`,deep,2.2);
  x.restore();x.globalAlpha=1}
 const brow=mix(hair,ink,.55);
 const brows=()=>{for(const s of[-1,1]){x.save();x.translate(s*50+fx,-50+fy+p.by*.7-(s>0?p.as*13:0));x.scale(s,1);x.rotate(p.ba);
  shape('M-26 1 C-12 -6 6 -11 18 -9 Q31 -6 39 5 Q28 -2 17 -4 C4 -5 -12 0 -24 6 Q-28 5 -26 1Z',brow);x.restore()}};
 // nariz
 x.globalAlpha=.16;line('M-10 -10 Q-7 12 -11 32',shade,9);line('M-10 0 Q-8 14 -11 30',shade,5);x.globalAlpha=1;
 x.fillStyle=rg(-1,36,1,13,[0,glow],[1,glow+'00']);x.beginPath();x.arc(-1,36,13,0,7);x.fill();
 x.globalAlpha=.75;line('M-11 45 Q-7 49 -3 47',deep,3);line('M11 45 Q7 49 3 47',deep,3);x.globalAlpha=1;
 // labios
 const talk=talking&&!still,mo=(talk?2+amp*18:p.mo*.62),w=Math.max(18,p.mw*.68*(talk?1-amp*.2:1)),c=p.mc,k=-c*.26,a=c*.36,b=a+mo*2,m=(a+k)/2,full=Math.min(1,w/30);
 x.translate(0,86);
 x.fillStyle=rg(0,m+mo+24,1,w*.8,[0,shade+'c0'],[1,shade+'00']);x.beginPath();x.ellipse(0,m+mo+25,w*.8,9,0,0,7);x.fill();
 const gap=`M${-w} ${k} Q0 ${a} ${w} ${k} Q0 ${b} ${-w} ${k}Z`;shape(gap,mix(lips,ink,.8));
 if(mo>7){x.save();x.clip(new Path2D(gap));x.fillStyle='#fff6fb';x.fillRect(-w*.6,a*.3-9+k*.3,w*1.2,13);x.restore()}
 shape(`M${-w} ${k} C${-w*.62} ${m-6*full} ${-w*.32} ${m-15*full} ${-w*.14} ${m-13*full} Q0 ${m-8*full} ${w*.14} ${m-13*full} C${w*.32} ${m-15*full} ${w*.62} ${m-6*full} ${w} ${k} Q0 ${a} ${-w} ${k}Z`,mix(lips,ink,.14));
 shape(`M${-w} ${k} Q0 ${b} ${w} ${k} C${w*.6} ${(b+k)/2+17*full} ${w*.25} ${(b+k)/2+19*full} 0 ${(b+k)/2+19*full} C${-w*.25} ${(b+k)/2+19*full} ${-w*.6} ${(b+k)/2+17*full} ${-w} ${k}Z`,lg((b+k)/2,(b+k)/2+19,lips,mix(lips,'#ffffff',.26),lips));
 if(mo<2)line(`M${-w} ${k} Q0 ${a} ${w} ${k}`,mix(lips,ink,.7),2);
 x.fillStyle='#ffffff66';x.beginPath();x.ellipse(-w*.12,(b+k)/2+9*full,w*.24,2.4,0,0,7);x.fill();
 x.translate(-fx,-fy-86);
 // cabello largo y lacio con fleco
 x.save();x.translate(0,4);x.globalAlpha=1;shape(CAP,lg(-210,330,hairL,hair,hair,hairD));x.clip(CAPP);
 for(const q of[26,19,12,6])shape(`M-122 -86 Q0 ${-196-q} 122 -86 Q0 ${-196+q} -122 -86Z`,lite?'#ffffff2c':'#d9ccff1c');
 for(const[d,o]of STR){x.globalAlpha=o;line(d,lite?'#3a1c10':'#d9ccff',1.8)}
 x.globalAlpha=1;x.restore();
 x.globalAlpha=.75;line('M-148 330 L-133 -50 Q-136 -206 0 -206 Q136 -206 133 -50 L148 330',st.t==='holo'?'#8dffd6':'#8a6fd0',2.4);x.globalAlpha=1;
 brows();
 base(1,0,0);
 x.globalCompositeOperation='source-atop';if(e==='dormido'){x.globalAlpha=.55;x.fillStyle=bg;x.fillRect(-300,-300,600,600)}
 if(day==='noche'){x.globalAlpha=.3;x.fillStyle=bg;x.fillRect(-300,-300,600,600)}
 if(day==='manana'){x.globalAlpha=.4;x.globalCompositeOperation='soft-light';x.fillStyle='#fff0c8';x.fillRect(-300,-300,600,600);x.globalCompositeOperation='source-over'}
 x.globalCompositeOperation='source-over';
 // anillo de estado
 const R=st.s==='rect'?172:220;x.fillStyle=x.strokeStyle=ring;
 if(e==='escuchando')for(let i=0;i<48;i++){const a=i/48*6.2832,l=4+17*Math.abs(Math.sin(t*4+i*.9)*Math.sin(t*2.3+i*.37));x.globalAlpha=.9;x.lineWidth=5;x.beginPath();x.moveTo(Math.cos(a)*R,Math.sin(a)*R);x.lineTo(Math.cos(a)*(R-l),Math.sin(a)*(R-l));x.stroke()}
 if(e==='pensando')for(let i=0;i<7;i++){const a=t*2.4-i*.16-1;x.globalAlpha=1-i*.13;x.beginPath();x.arc(Math.cos(a)*(R-6),Math.sin(a)*(R-6),9-i*.9,0,7);x.fill()}
 if(st.t==='holo')holograma(t);
}
// proyección: velo de luz, líneas de barrido que la dejan translúcida y un leve desajuste ocasional
function holograma(t){
 const W=cv.width,H=cv.height;x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;
 x.globalCompositeOperation='source-atop';const v=x.createLinearGradient(0,0,0,H);v.addColorStop(0,'#8dffd62e');v.addColorStop(.55,'#8dffd61c');v.addColorStop(1,'#8dffd68a');x.fillStyle=v;x.fillRect(0,0,W,H);
 const b=((t*.16)%1.4-.2)*H,f=x.createLinearGradient(0,b-70,0,b+70);f.addColorStop(0,'#d8fff200');f.addColorStop(.5,'#d8fff238');f.addColorStop(1,'#d8fff200');x.fillStyle=f;x.fillRect(0,b-70,W,140);
 x.globalCompositeOperation='destination-out';x.fillStyle='#0000004d';const d=still?0:(t*14)%9;for(let y=d-9;y<H;y+=9)x.fillRect(0,y,W,3);
 x.globalCompositeOperation='source-over';
 const c=t%11;if(!still&&c<.16){const y=H*(.2+.5*((Math.floor(t/11)*.37)%1)),h=H*.06;x.globalAlpha=.5;x.drawImage(cv,0,y,W,h,14,y,W,h)}
 x.globalAlpha=1}
function loop(ms){const t=ms/1000,d=Math.min(.05,t-last);last=t;const q=1-Math.exp(-d*11);
 E[st.e][2].forEach((v,i)=>cur[i]+=(v-cur[i])*q);
 if(t>next&&st.e!=='dormido'){const a=(t-next)/.3;blink=a<.3?a/.3:a<.5?1:a<1?1-(a-.5)/.5:0;if(a>=1)next=t+(Math.random()<.25?.12:1.6+Math.random()*2.6)}else blink=0;
 live(t,d);if(st.p==='propio'&&Avatar.lista)Avatar.pinta(t,d,{gesto:st.e,habla:talking,ojo:blink,holo:st.t==='holo',ruido});else draw(t);requestAnimationFrame(loop)}
cv.width=932;cv.height=1160;
if(still){draw(0);setInterval(()=>Avatar.pinta(0,.05,{gesto:st.e,habla:false,ojo:0,holo:st.t==='holo'}),500)}else requestAnimationFrame(loop);
