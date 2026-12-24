(function(){
'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],R=document.documentElement,calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
const palco=$('.palco'),cv=$('.palco canvas'),nome=$('.nome'),corpo=$('.corpo'),AS=window.ASSETS||{};
const lim=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),liso=(a,b,x)=>{x=lim((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k,esp=ms=>new Promise(r=>setTimeout(r,ms));
try{const t=localStorage.getItem('tema');if(t)R.dataset.tema=t}catch(e){}
gsap.registerPlugin(ScrollTrigger);ScrollTrigger.config({ignoreMobileResize:true});
let lenis=null;if(!calmo&&window.Lenis){lenis=new Lenis({lerp:.13,smoothWheel:true});lenis.on('scroll',ScrollTrigger.update);gsap.ticker.lagSmoothing(0)}
const css=n=>getComputedStyle(R).getPropertyValue(n).trim(),largo=()=>innerWidth>820;
/* ---------- palavras que a pérola acende ---------- */
function parte(el){const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),T=[];while(w.nextNode())T.push(w.currentNode);T.forEach(n=>{const f=document.createDocumentFragment();n.data.split(/(\s+)/).forEach(t=>{if(!t)return;if(/^\s+$/.test(t))f.append(' ');else{const s=document.createElement('span');s.className='p';s.textContent=t;f.append(s)}});n.replaceWith(f)})}
$$('[data-luz],.falas p').forEach(parte);
const falas=$$('.falas p').map(p=>({p,w:[...p.querySelectorAll('.p')],v:-1}));
/* ---------- o bordado que desce a página ---------- */
const topo=()=>corpo.getBoundingClientRect(),ret=e=>{const r=e.getBoundingClientRect(),t=topo();return{x:r.left-t.left,y:r.top-t.top,w:r.width,h:r.height}};
const bord=Bordado($('.corpo>.bordado'),{traco:.62,sinal:1,cauda:1.05,mapa(){
 const W=corpo.clientWidth,H=corpo.scrollHeight,f=ret($('.quadro')),n=ret($('.noite')),L=largo(),r=L?36:24,F=(a,b)=>[f.x+f.w*a,f.y+f.h*b],meio=W/2,ext=L?Math.min(W/2-70,560):W/2-20;
 const P=[F(-.246,.53),F(-.04,.28),F(.25,.134),F(.573,.108),F(.86,.23),F(1.012,.497),F(1.05,.86)];let yAnt=f.y+f.h*.86,lado=1;
 if(L){P.pop();P.push(F(1.075,.72),F(1.10,1.0),[f.x+f.w+190,f.y+f.h+112]);yAnt=f.y+f.h+40}
 [...corpo.children].forEach((s,i)=>{const b=ret(s);
  if(s.classList.contains('corredor')){P.push([W+90,b.y-24],[W+130,b.y+b.h*.5],[W+90,b.y+b.h+30]);yAnt=b.y+b.h-20;lado=1;return}
  if(s.classList.contains('perto')){const x=meio+lado*ext,yi=Math.max(b.y+60,yAnt+110);P.push([x,yi]);for(let y=yi+200;y<b.y+b.h-innerHeight*.42-130;y+=260)P.push([x-lado*(L?30:12),y],[x+lado*4,y+130]);yAnt=b.y+b.h-innerHeight*.40;return}
  if('cruza'in s.dataset){P.push([meio+lado*ext,b.y+(L?150:112)]);yAnt=b.y+(L?190:148);lado=-lado;return}
  if(!s.dataset.lado)return;if(L&&s.classList.contains('ela'))return;
  const d=s.dataset.lado==='d'?1:-1,a=L?34:13,prim=s.classList.contains('ela');
  const y0=Math.max(b.y-(s.previousElementSibling&&s.previousElementSibling.matches('[data-cruza]')?(L?230:140):prim?0:-70),yAnt+(L?170:108)),y1=b.y+b.h+(L?10:14),m=Math.max(2,Math.round((y1-y0)/(L?230:125)));
  if(y1>y0)for(let k=0;k<=m;k++)P.push([meio+d*ext-d*(k%2?a:-a*.35),y0+(y1-y0)*k/m]);yAnt=y1;lado=d});
 const q=L?1.5:1,yb=n.y+(L?30:24),sg=lado;
 P.push([meio+sg*(ext-10),yb+34*q],[meio+sg*ext*.62,yb+118*q],[meio+sg*ext*.12,yb+146*q],[meio-sg*ext*.36,yb+116*q],[meio-sg*ext*.52,yb+70*q],[meio-sg*ext*.38,yb+38*q]);
 const nn=$('.ninho2'),co=ret(nn.parentElement);nn.style.left=(meio-sg*ext*.13-co.x)+'px';nn.style.top=(yb+(L?96:80)-co.y)+'px';
 const quadro=c=>c.roundRect(f.x,f.y,f.w,f.h,20);
 return{W,H,r,pontos:P,raio:(s,T)=>{const u=T-s,z=L?900:560;return u>z?r*(.86+.14*Math.min(1,s/300)):r*(.12+.88*Math.pow(u/z,.8))},zonas:[
  {y0:f.y,y1:f.y+f.h,corta:quadro,cor:css('--fio-escuro'),massa:'rgba(6,22,19,.42)'},
  {y0:-1e3,y1:n.y,corta:c=>{c.rect(-50,-50,W+100,n.y+50);quadro(c)},regra:'evenodd',cor:css('--fio')},
  {y0:n.y,y1:1e6,corta:c=>c.rect(-50,n.y,W+100,H),cor:css('--fio-escuro')}]}}});
/* ---------- o mesmo dragão, atrás dos quadros do corredor ---------- */
const trilho=$('.trilho'),corredor=$('.corredor');
const bord2=Bordado($('.trilho .bordado'),{traco:.62,sinal:-1,cauda:1,mapa(){const W=trilho.scrollWidth,H=trilho.clientHeight,L=largo(),r=L?34:24,y=H*.52,a=H*(L?.13:.15),P=[[-90,y+a*.6]];const m=Math.round(W/(L?330:230));for(let k=0;k<=m;k++){const x=W*k/m;P.push([x,x<(L?430:310)?y+a*(x<60?1.1:1.7):y+(k%2?a:-a)])}P.push([W+120,y]);
 return{W,H,r,pontos:P,raio:()=>r,zonas:[{y0:-1e3,y1:1e6,corta:c=>c.rect(-50,-50,W+100,H+100),cor:css('--fio')}]}}});
/* ---------- medidas guardadas (nada de ler o layout a cada quadro) ---------- */
let M={},luz=[],cheios=[],capas=[];const perto=$('.perto'),mundo=$('.mundo'),luxo=$('.luxo'),nunca=$('.nunca'),n1=$('.dizer .ninho'),n2=$('.ninho2');
const doc=e=>{const r=e.getBoundingClientRect();return{y:r.top+scrollY,x:r.left,w:r.width,h:r.height}};
function mede(){
 const H=innerHeight,W=innerWidth,c=doc(corpo),p=doc(perto),k=doc(corredor),l=doc(luxo),a=doc($('.cena')),z=n2.getBoundingClientRect(),v=nunca.style.transform;nunca.style.transform='';
 M={H,W,c,p,k,l,a,fim:document.documentElement.scrollHeight-H,n2:{x:z.left+z.width/2,y:z.top+scrollY+z.height/2},nunca:doc(nunca),f:doc($('.quadro')).y+doc($('.quadro')).h-c.y};nunca.style.transform=v;
 luz=$$('[data-luz] .p:not(.on)').map(e=>{const r=e.getBoundingClientRect();return{e,y:r.top+scrollY+r.height*.4+r.left/W*22}});
 $$('.ass:not(.on),.noite .risco:not(.on)').forEach(e=>luz.push({e,y:doc(e).y+26}));luz.sort((a,b)=>a.y-b.y);
 capas=$$('.capa').map(e=>({e:e.firstElementChild,...doc(e)}));
 cheios=$$('.cheio li').map(e=>({e,...doc(e),f:-1}));
 M.viagem=trilho.scrollWidth-W;
 /* a frase acompanha a curva do dorso */
 const y0=l.y-c.y,L=largo(),faz=(d,s)=>{const P=bord.margem(y0+(L?60:50),y0+l.h-(L?150:110),(x,y,tx,ty,r)=>{if(Math.abs(tx)<.72)return[-99,0];let nx=-ty,ny=tx;if(ny>0){nx=-nx;ny=-ny}return[x+nx*d(r)-l.x,y+ny*d(r)-y0]}).filter(q=>q[0]>8&&q[0]<W-8);P.sort((a,b)=>a[0]-b[0]);const Q=P.filter((_,i)=>i%6===0);$(s).setAttribute('d','M'+Q.map(q=>q[0].toFixed(1)+' '+q[1].toFixed(1)).join('L'))};
 if(bord.L){faz(r=>r*2.15+6,'#c1');faz(r=>-(r*1.15+(L?52:32)),'#c2')}
}
/* ---------- abertura ---------- */
let ab=null,visivel=true,pronto=false;
async function entra(){
 const dts=[];let tq=performance.now();(function mede1(t){dts.push(t-tq);tq=t;if(!ab&&dts.length<240)requestAnimationFrame(mede1)})(tq);   /* ritmo real da tela: 120, 60 ou 30 (economia de energia) */
 try{await Promise.race([document.fonts.load('58px Ass','Isadora Bartz'),esp(1500)])}catch(e){}
 const r0=nome.getBoundingClientRect();gsap.set(nome,{y:innerHeight*.44-(r0.top+r0.height/2),x:largo()?innerWidth/2-(r0.left+nome.offsetWidth/2):0,scale:largo()?1.25:1.08,transformOrigin:'50% 50%'});
 R.classList.add('escreve');
 await esp(180);const ord=dts.slice(2).sort((a,b)=>a-b),carga=Abertura(cv,{assets:AS,foto:$('.ela-foto'),base:ord[ord.length>>1]||16.7}).then(a=>ab=a).catch(()=>{R.classList.add('sem-gl')});
 await Promise.all([carga,esp(calmo?0:1250)]);
 R.classList.add('pronta');bord.prepara();if(!calmo)bord2.prepara();mede();
 if(!ab||calmo){gsap.set(nome,{clearProps:'transform'});R.classList.add('aberta');if(ab){Object.assign(ab.E,{prog:1,foto:1,olho:1});ab.pinta();addEventListener('resize',()=>{ab.mede();ab.pinta()})}if(calmo)bord.tudo();return liga()}
 const E=ab.E;
 gsap.to(nome,{x:0,y:0,scale:1,duration:1.15,ease:'power3.inOut',onComplete:()=>gsap.set(nome,{clearProps:'transform'})});
 gsap.to(E,{foto:1,duration:1.1,delay:.25,ease:'power2.out'});
 gsap.delayedCall(.75,()=>R.classList.add('aberta'));
 gsap.to(E,{prog:1,duration:3.3,delay:.55,ease:'power1.inOut'});gsap.to(E,{olho:1,duration:.42,delay:3.75,ease:'power2.out'});gsap.to(E,{vivo:1,duration:1.6,delay:3.6,ease:'sine.inOut'});
 const pisca=()=>{gsap.timeline({onComplete:()=>gsap.delayedCall(3.5+Math.random()*4,pisca)}).to(E,{pisca:1,duration:.11,ease:'power2.in'}).to(E,{pisca:0,duration:.2,ease:'power2.out'})};gsap.delayedCall(6.4,pisca);
 liga()}
/* ---------- pérola: onde ela deve estar agora ---------- */
const pe=$('.perola'),fogo=$('.perola .fogo'),fios=$('.perola .fios'),iris=$('.olho img'),bicho=$('.bicho');
const B={x:0,y:0,e:.6,gira:0,inc:0,ini:false};let estado='';
function alvo(y){
 const{H,W,c,p,k,l}=M,linha=H*.80,a=corpo.contains(pe);let t={x:W-54,y:H-84,e:1,rot:0,noite:0,cola:0};
 const s=(y-M.a.y)/Math.max(1,H);
 if(s<.5){const r=n1.getBoundingClientRect(),q=liso(.015,.12,s);t={x:mix(r.left+r.width/2,W-54,q),y:mix(r.top+r.height/2,H-84,q),e:1,rot:0,noite:0,cola:s<.012?1:0};return t}
 const yc=y+linha-c.y;                       /* altura no corpo da página */
 if(yc>0){const q=bord.ponto(yc),d=liso(M.f-40,M.f+60,yc);t={x:mix(W-54,lim(q[0],46,W-46),d),y:linha,e:1,rot:d>.5?1:0,noite:0,cola:0}}
 const emL=y+linha;if(emL>l.y+20&&emL<l.y+l.h-30)t.rot=0;
 /* perto: a pérola abre e a página entra nela */
 const pt=p.y-y,pb=p.y+p.h-y,q=(y-p.y)/(p.h-H);
 if(pt<H*.95&&pb>H*.62){const L=largo(),u=Math.min(W/390,H/800),mx=L?W*.575:W*.80,my=L?H*.70:H*.5-46*u,dq=liso(.06,.13,q)*(1-liso(.86,.92,q));
  if(q<=.5){const kx=liso(H*.95,H*.34,pt);t.x=mix(t.x,W/2,kx);if(pt<H*.3)t.y=Math.max(pt,0)+H*.5;t.cola=pt<H*.3&&dq<=0?2:0;if(pt<H*.3)t.rot=0}else{const m=liso(H*.62,H*.98,pb);t.x=mix(t.x,W/2,m);t.y=mix(t.y,H*.5,m)}
  if(dq>0){t.x=mix(W/2,mx,dq);t.y=mix(H*.5,my,dq);t.rot=dq>.6?1:0;t.noite=1}else if(pt<H*.3&&pb>H)t.rot=0}
 /* corredor */
 const kt=k.y-y,kb=k.y+k.h-y;if(kt<H*.8&&kb>H*.8){const m=liso(H*.8,H*.3,kt)*liso(H*.8,H*1.05,kb);t.x=mix(t.x,W-(largo()?90:58),m);t.y=mix(linha,H-92,m)}
 /* final: a cauda segura a pérola */
 const ny=M.n2.y-y;if(ny<linha+140){const m=liso(linha+140,linha-10,ny);t.x=mix(t.x,M.n2.x,m);t.y=mix(t.y,Math.min(ny,H-60),m);t.rot=t.rot*(m<.5);t.noite=1;t.cola=m>=1?1:0}
 return t}
function perola(y,dt){
 const t=alvo(y);if(!B.ini){B.x=t.x;B.y=t.y;B.ini=true}
 const ax=B.x,k=t.cola===2?1-Math.exp(-dt*26):t.cola&&Math.hypot(t.x-B.x,t.y-B.y)<5?1:1-Math.exp(-dt*(t.cola?16:9));B.x+=(t.x-B.x)*k;B.y+=(t.y-B.y)*k;B.gira+=(B.x-ax)/26+(y-(B.y0??y))/110;B.y0=y;
 const vx=(B.x-ax)/Math.max(dt,.008);B.inc+=(lim(-vx*.05,-26,26)-B.inc)*.12;
 pe.style.transform=`translate3d(${B.x.toFixed(1)}px,${B.y.toFixed(1)}px,0)`;fios.style.transform=`rotate(${B.gira.toFixed(3)}rad)`;fogo.style.transform=`rotate(${B.inc.toFixed(1)}deg)`;
 const es=(t.rot?'v':'')+(t.noite?'n':'');if(es!==estado){estado=es;pe.classList.toggle('viaja',!!t.rot);pe.classList.toggle('escura',!!t.noite)}}
/* ---------- dentro da pérola ---------- */
let rAnt=-1,pisq=0;
function dentro(y){
 const{H,W,p}=M,q=(y-p.y)/(p.h-H);if(q<-.5||q>1.02){if(rAnt!==0){mundo.style.setProperty('--r','0px');mundo.style.visibility='hidden';rAnt=0}return}
 const D=Math.hypot(W,H)/2+40,pt=p.y-y,r=pt>=H*.3||q>=1?0:q<.5?(pt>0?liso(H*.3,0,pt)*H*.40:mix(H*.40,D,liso(0,.075,q))):(1-liso(.88,1,q))*D;
 if(Math.abs(r-rAnt)>.5){mundo.style.visibility=r>1?'visible':'hidden';mundo.style.setProperty('--r',r>=D-1?D*1.2+'px':r.toFixed(0)+'px');rAnt=r}
 if(r<=1)return;
 bicho.style.transform=`translate3d(${mix(-14,14,q).toFixed(1)}px,${mix(10,-12,q).toFixed(1)}px,0) scale(${mix(1.10,1,liso(0,.3,q)).toFixed(4)})`;
 const g=[lim((B.x-W*.38)/W,-.5,.5)*(largo()?-1:1),lim((B.y-H*.3)/H,-.5,.5)];iris.style.transform=`translate(${(g[0]*16).toFixed(1)}%,${(g[1]*12+(pisq?0:0)).toFixed(1)}%) scaleY(${1-.92*pisq})`;
 falas.forEach((f,i)=>{const a=.13+i*.255,b=a+.245,v=(q-a)/(b-a),vis=v>-.02&&v<(i===2?1.25:1.04);if(!vis){if(f.v!==0){f.p.style.visibility='hidden';f.v=0}return}f.p.style.visibility='visible';f.v=1;const some=1-liso(.86,1.02,i===2?v-.18:v);f.p.style.opacity=some.toFixed(3);f.p.style.transform=`translate3d(0,${mix(26,0,liso(0,.35,v))-22*(1-some)}px,0)`;const n=f.w.length;f.w.forEach((w,j)=>w.style.opacity=(.1+.9*liso(j/n*.55,j/n*.55+.14,v)).toFixed(3))})}
/* ---------- corredor ---------- */
let xAnt=0;const qds=$$('.qd'),vel={g:0};
function anda(y){const{H,k}=M,q=lim((y-k.y)/(k.h-H));const x=-M.viagem*q;if(Math.abs(x-xAnt)>.2){trilho.style.transform=`translate3d(${x.toFixed(1)}px,0,0)`;xAnt=x}const e=(y+H-k.y)/H;if(e>.25)bord2.miraK(lim((-x+M.W*.86*lim((e-.25)/.75))/trilho.scrollWidth*1.02))}
function liga(){
 if(pronto)return;pronto=true;
 corredor.style.height=calmo?'':(innerHeight+(trilho.scrollWidth-innerWidth)*.92)+'px';bord.prepara();mede();
 if(calmo){bord.tudo();const r=n2.getBoundingClientRect(),c=document.body.getBoundingClientRect();n1.style.cssText='';const m=n1.getBoundingClientRect();pe.style.transform=`translate(${m.left+29}px,${m.top+scrollY+29}px)`;$$('.cheio li').forEach(e=>e.style.setProperty('--f',1));$$('.risco').forEach(e=>e.classList.add('on'));return}
 ScrollTrigger.create({trigger:'.cena',start:'top top',end:()=>'+='+(innerHeight*1.05),onUpdate(s){const p=s.progress;if(ab)ab.E.zoom=gsap.parseEase('power1.in')(Math.min(1,p/.72));
   palco.style.setProperty('--some',(1-Math.min(1,p/.14)).toFixed(3));palco.style.setProperty('--pano',lim(R.dataset.tema==='escuro'?(p-.28)/.34:(p-.44)/.40).toFixed(3));$('.dizer').style.pointerEvents=p>.1?'none':''}});
 ScrollTrigger.create({trigger:'.cena',start:'top bottom',end:'bottom top',onToggle:s=>visivel=s.isActive});
 let Wl=innerWidth,Hl=innerHeight,ts;const refaz=()=>{clearTimeout(ts);ts=setTimeout(()=>{const Hn=corpo.scrollHeight,mudou=Hn!==corpo._h||innerWidth!==Wl;if(!mudou&&innerHeight===Hl)return;if(innerWidth!==Wl||Math.abs(innerHeight-Hl)>140)corredor.style.height=(innerHeight+(trilho.scrollWidth-innerWidth)*.92)+'px';if(mudou){bord.refaz();if(innerWidth!==Wl)bord2.refaz()}corpo._h=corpo.scrollHeight;Wl=innerWidth;Hl=innerHeight;mede();ScrollTrigger.refresh()},180)};
 corpo._h=corpo.scrollHeight;new ResizeObserver(refaz).observe(corpo);addEventListener('resize',()=>{if(ab)ab.mede();refaz()});
 (function pisc(){gsap.delayedCall(3+Math.random()*3,()=>{gsap.to({v:0},{v:1,duration:.12,yoyo:true,repeat:1,onUpdate(){pisq=this.targets()[0].v},onComplete:pisc})})})();
 let z0=-1,ya=scrollY,bal=0;
 gsap.ticker.add((t,dt)=>{const d=Math.min(.05,dt/1000);if(lenis)lenis.raf(t*1000);const y=scrollY;
  if(ab){if(visivel&&!document.hidden)ab.quadro(performance.now(),ab.E.vivo>=1&&ab.E.zoom===z0&&!ab.E.pisca);z0=ab.E.zoom}
  const front=y+M.H*.80,yc=front-M.c.y;if(yc>0)bord.mira(yc);bord.passo(d);
  for(let n=0;n<2&&luz.length&&luz[0].y<front;n++)luz.shift().e.classList.add('on');if(luz.length&&luz[0].y<front-M.H*.35)while(luz.length&&luz[0].y<front-M.H*.35)luz.shift().e.classList.add('on');
  cheios.forEach(c=>{const f=lim((front-c.y+10)/(c.h+46));if(f!==c.f){c.f=f;c.e.style.setProperty('--f',f.toFixed(3))}});
  capas.forEach(c=>{const k=(c.y+c.h/2-y)/M.H;if(k>-.3&&k<1.3)c.e.style.setProperty('--p',((k-.5)*-7).toFixed(2)+'%')});   /* a imagem desliza dentro do quadro */
  if(front>M.nunca.y-200&&y<M.nunca.y+200)nunca.style.transform=`scale(${mix(.5,1,liso(M.nunca.y-20,M.nunca.y+M.H*.34,front)).toFixed(4)})`;
  if(front>M.k.y-M.H*.2&&y<M.k.y+M.k.h){anda(y);bord2.passo(d)}
  dentro(y);perola(y,d);
  /* os quadros pendem um pouco com o movimento */
  const v=(y-ya)/Math.max(d,.008);ya=y;bal+=(lim(v*.0011,-2.6,2.6)-bal)*.08;if(Math.abs(bal-vel.g)>.02){vel.g=bal;qds.forEach((q,i)=>q.style.setProperty('--g',(bal*(i%2?-1:1)).toFixed(2)+'deg'))}});
 if(matchMedia('(hover:hover)').matches)addEventListener('pointermove',e=>{if(ab)gsap.to(ab.E,{px:(e.clientX/innerWidth-.5),py:(e.clientY/innerHeight-.5),duration:1.2,overwrite:'auto'})},{passive:true});
}
$('.tema').addEventListener('click',()=>{const n=R.dataset.tema==='escuro'?'claro':'escuro';R.dataset.tema=n;try{localStorage.setItem('tema',n)}catch(e){}requestAnimationFrame(()=>{bord.refaz();if(calmo)bord.tudo();else bord2.refaz()})});
entra();
window.__p={get ab(){return ab},bord,bord2,lenis,M:()=>M,B};
})();
