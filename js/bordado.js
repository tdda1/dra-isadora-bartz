/* O mesmo dragão, bordado na página: escama por escama, no ritmo da rolagem. Uma escama feita não se desfaz. */
(function(){
'use strict';
const {sin,cos,PI,min,max,hypot,floor,ceil,pow,abs}=Math,BAR=118*PI/180;
function curva(P){const o=[],Q=[[2*P[0][0]-P[1][0],2*P[0][1]-P[1][1]],...P,[2*P.at(-1)[0]-P.at(-2)[0],2*P.at(-1)[1]-P.at(-2)[1]]];
 for(let i=1;i<Q.length-2;i++){const [a,b,c,d]=[Q[i-1],Q[i],Q[i+1],Q[i+2]],D=(m,n)=>max(Math.sqrt(hypot(n[0]-m[0],n[1]-m[1])),1e-3),t1=D(a,b),t2=t1+D(b,c),t3=t2+D(c,d),n=ceil(hypot(c[0]-b[0],c[1]-b[1])/3)+2;
  const L=(p,q,x,y,t)=>[(y-t)/(y-x)*p[0]+(t-x)/(y-x)*q[0],(y-t)/(y-x)*p[1]+(t-x)/(y-x)*q[1]];
  for(let j=0;j<n;j++){const t=t1+(t2-t1)*j/n,A=L(a,b,0,t1,t),B=L(b,c,t1,t2,t),C=L(c,d,t2,t3,t),E=L(A,B,0,t2,t),F=L(B,C,t1,t3,t);o.push(L(E,F,t1,t2,t))}}
 o.push(P.at(-1));return o}
window.Bordado=function(caixa,op){
 let tiles=[],esp=null,k=0,alvo=0,W=0,H=0,D=1,zonas=[],linha=0,cor={};
 const TH=900;
 function espinha(P,raio){const Q=curva(P);const K=[0];for(let i=1;i<Q.length;i++)K.push(K[i-1]+hypot(Q[i][0]-Q[i-1][0],Q[i][1]-Q[i-1][1]));const L=K.at(-1),n=ceil(L/2)+1,X=new Float32Array(n),Y=X.slice(),TX=X.slice(),TY=X.slice(),R=X.slice();
  for(let i=0,j=0;i<n;i++){const s=min(L,i*2);while(j<K.length-2&&K[j+1]<s)j++;const f=(s-K[j])/max(K[j+1]-K[j],1e-6);X[i]=Q[j][0]+(Q[j+1][0]-Q[j][0])*f;Y[i]=Q[j][1]+(Q[j+1][1]-Q[j][1])*f;R[i]=raio(s,L)}
  for(let i=0;i<n;i++){let x=0,y=0;for(let m=-7;m<=7;m++){const a=max(0,min(n-2,i+m));x+=X[a+1]-X[a];y+=Y[a+1]-Y[a]}const h=hypot(x,y)||1;TX[i]=x/h;TY[i]=y/h}
  return{L,n,X,Y,TX,TY,R}}
 const em=(A,s)=>{const f=max(0,min(esp.n-1.001,s/2)),i=floor(f),u=f-i;return A[i]*(1-u)+A[i+1]*u};
 /* ponto na pele do corpo: s ao longo, th em volta, F = lado do dorso */
 function pele(s,th,F){const a=th+F,r=em(esp.R,s),x=em(esp.X,s),y=em(esp.Y,s),tx=em(esp.TX,s),ty=em(esp.TY,s),sa=sin(a),ca=cos(a);return[x-ty*r*sa-tx*r*.3*ca,y+tx*r*sa-ty*r*.3*ca,ca,sa,-ty,tx]}
 function fio(c,P,w,a,ini,fim){const n=P.length;if(n<2)return;c.globalAlpha=a;const e=[],d=[];for(let i=0;i<n;i++){const p=P[max(0,i-1)],q=P[min(n-1,i+1)],h=hypot(q[0]-p[0],q[1]-p[1])||1,t=i/(n-1);let f=1;if(ini)f=min(f,sin(min(1,t/ini)*PI/2));if(fim)f=min(f,sin(min(1,(1-t)/fim)*PI/2));f=w/2*(.14+.86*f);e.push(P[i][0]-(q[1]-p[1])/h*f,P[i][1]+(q[0]-p[0])/h*f);d.push(P[i][0]+(q[1]-p[1])/h*f,P[i][1]-(q[0]-p[0])/h*f)}
  c.beginPath();c.moveTo(e[0],e[1]);for(let i=2;i<e.length;i+=2)c.lineTo(e[i],e[i+1]);for(let i=d.length-2;i>=0;i-=2)c.lineTo(d[i],d[i+1]);c.closePath();c.fill()}
 function mecha(c,A,B,cv,larg,w,a,fios,s2){const dx=B[0]-A[0],dy=B[1]-A[1],L=hypot(dx,dy),nx=-dy/L,ny=dx/L,N=18,ex=[];for(let i=0;i<=N;i++){const t=i/N,o=L*(cv*sin(t*PI)+(s2||0)*sin(t*2*PI));ex.push([A[0]+dx*t+nx*o,A[1]+dy*t+ny*o])}
  const lado=u=>ex.map((p,i)=>{const q=ex[max(0,i-1)],r=ex[min(N,i+1)],h=hypot(r[0]-q[0],r[1]-q[1])||1,t=i/N,f=pow(t+.1,.42)*pow(1-t,1.15)/.62*larg/2*u;return[p[0]-(r[1]-q[1])/h*f,p[1]+(r[0]-q[0])/h*f]});
  const e=lado(1),d=lado(-1);c.globalAlpha=1;c.globalCompositeOperation='destination-out';c.beginPath();e.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));for(let i=N;i>=0;i--)c.lineTo(d[i][0],d[i][1]);c.fill();c.globalCompositeOperation='source-over';
  fio(c,e,w,a,.2,.5);fio(c,d,w*.85,a,.2,.5);for(let j=0;j<fios;j++)fio(c,lado((j+1)/(fios+1)*2-1).slice(1+j%2,15-(j*2)%5),w*.55,a*.75,.3,.6)}
 function trecho(c,k0,k1){
  const w=op.traco*(W>820?1.12:1),filas=8,dth=2*BAR/(filas*2),F=1.15*op.sinal,rm=esp.Rm,lx=-.5,ly=-.86;
  /* escamas */
  for(;linha*1<1e9;){const r=em(esp.R,esp.kk),passo=esp.ds*(.45+.55*r/rm)/2;if(esp.kk>=k1)break;const s=esp.kk;
   for(let j=-filas;j<=filas;j++){if(((j+linha)%2+2)%2)continue;const t0=j*dth;if(abs(t0)>BAR-dth*.4)continue;const p0=pele(s,t0,F);if(p0[2]<-.05)continue;const g=(p0[4]*p0[3]*lx+p0[5]*p0[3]*ly)*.75+.25*p0[2],a=max(.24,min(1,.92-.75*g))*min(1,max(0,p0[2]*3+.25));
    const P=[];for(let i=-5;i<=5;i++){const v=i/5,q=pele(max(0,s+passo*1.75*(1-pow(abs(v),2.3))),t0+v*dth,F);if(q[2]>0)P.push(q)}
    if(P.length>3)fio(c,P,w*(.55+.35*(1-max(g,0))),a,.25,.25);
    if(g<.25&&r>9)fio(c,[pele(s+passo*.2,t0,F),pele(s+passo*.75,t0,F),pele(s+passo*1.35,t0,F)],w*.4,a*.7,.3,.5)}
   esp.kk+=passo;linha++}
  /* placas da barriga */
  for(;esp.kb<k1;){const s=esp.kb,r=em(esp.R,s),P=[],Q=[];for(let i=0;i<=20;i++){const th=BAR+(2*PI-2*BAR)*i/20,q=pele(s+sin(PI*i/20)*r*.1,th,F);if(q[2]>-.02){P.push(q);Q.push(pele(s-r*.09,th,F))}}
   if(P.length>3){fio(c,P,w*.7,.85,.15,.3);fio(c,Q,w*.4,.5,.2,.5)}esp.kb+=max(r*.36,2.4)}
  /* contornos e divisa da barriga */
  const n=max(2,ceil((k1-k0)/3)),faixa=f=>{const P=[];for(let i=0;i<=n;i++)P.push(f(k0-1+(k1-k0+1)*i/n));return P};
  for(const sg of[1,-1])fio(c,faixa(s=>{const r=em(esp.R,s)*sg;return[em(esp.X,s)-em(esp.TY,s)*r,em(esp.Y,s)+em(esp.TX,s)*r]}),w*1.2,1,0,0);
  for(const t of[BAR,2*PI-BAR]){const P=faixa(s=>pele(s,t,F));if(P[0][2]>0&&P.at(-1)[2]>0)fio(c,P,w*.8,.9,0,0)}
  /* crista */
  for(;esp.kc<k1;){const s=esp.kc,r=em(esp.R,s),q=pele(s,0,F),m=r*(.62+.16*sin(s*.21)),sg=q[3]>=0?1:-1;mecha(c,[q[0],q[1]],[q[0]+em(esp.TX,s)*m*1.25+q[4]*sg*m*.95,q[1]+em(esp.TY,s)*m*1.25+q[5]*sg*m*.95],-.2*sg,r*.34,w*.8,.95,1,0);esp.kc+=r*.52}
  if(k1>=esp.L-1&&!esp.fim){esp.fim=1;const x=em(esp.X,esp.L),y=em(esp.Y,esp.L),an=Math.atan2(em(esp.TY,esp.L),em(esp.TX,esp.L)),e=op.cauda*(W>820?1.5:1)*(1);
   for(const[a,L,cv,l,s2]of[[60,20,.2,6,.05],[-64,24,.16,6,.05],[40,32,.2,7.5,.06],[-44,38,.16,8,.06],[20,46,.2,9,.07],[-24,52,.17,9.5,.07],[-2,66,.18,11,.08]]){const q=an+a*PI/180;mecha(c,[x-cos(an)*3,y-sin(an)*3],[x+cos(q)*L*e,y+sin(q)*L*e],-cv*op.sinal*-1,l*e,w,1,3,s2*op.sinal)}}
 }
 function avanca(k1){
  const k0=k;if(k1<=k0+.5)return;let y0=1e9,y1=-1e9;for(let s=k0-10;s<=k1+10;s+=4){const y=em(esp.Y,s);y0=min(y0,y);y1=max(y1,y)}const fim=k1>=esp.L-1?80*(W>820?1.5:1):0,mg=esp.Rm*2.2+fim;
  /* guarda o ponto de partida, porque um trecho pode cair em duas folhas ou em duas cores */
  const g=[esp.kk,esp.kb,esp.kc,linha,esp.fim];let h=g;
  for(const t of tiles){if(t.y>y1+mg||t.y+TH<y0-mg)continue;for(const z of zonas){if(z.y1<y0-mg||z.y0>y1+mg)continue;[esp.kk,esp.kb,esp.kc,linha,esp.fim]=g;const c=t.c;c.save();c.setTransform(D,0,0,D,0,-t.y*D);c.beginPath();z.corta(c);c.clip(z.regra||'nonzero');
    if(z.massa){c.globalAlpha=1;c.fillStyle=z.massa;const P=[],Q=[];for(let s=k0-1.5;s<=k1+.5;s+=2){const r=em(esp.R,s),x=em(esp.X,s),y=em(esp.Y,s),tx=em(esp.TX,s),ty=em(esp.TY,s);P.push([x-ty*r,y+tx*r]);Q.push([x+ty*r,y-tx*r])}c.globalCompositeOperation='destination-over';c.beginPath();P.concat(Q.reverse()).forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.fill();c.globalCompositeOperation='source-over'}
    c.fillStyle=z.cor;trecho(c,k0,k1);h=[esp.kk,esp.kb,esp.kc,linha,esp.fim];c.restore()}}
  if(h===g){/* fora da tela de desenho: só anda */[esp.kk,esp.kb,esp.kc]=[max(esp.kk,k1),max(esp.kb,k1),max(esp.kc,k1)]}else[esp.kk,esp.kb,esp.kc,linha,esp.fim]=h;
  k=k1}
 function prepara(){
  const m=op.mapa();W=m.W;H=m.H;D=min(devicePixelRatio||1,W>820?2:2.5);zonas=m.zonas;const Rm=m.r;esp=espinha(m.pontos,m.raio);esp.Rm=Rm;esp.ds=7.2*Rm/25;
  esp.kk=esp.kb=esp.kc=0;esp.fim=0;linha=0;k=0;
  const n=ceil(H/TH);while(tiles.length>n)tiles.pop().el.remove();while(tiles.length<n){const el=document.createElement('canvas');caixa.append(el);tiles.push({el,c:el.getContext('2d')})}
  tiles.forEach((t,i)=>{t.y=i*TH;const h=min(TH,H-t.y);t.el.width=Math.round(W*D);t.el.height=Math.round(h*D);t.el.style.cssText=`position:absolute;left:0;top:${t.y}px;width:${W}px;height:${h}px`});
  /* k em função de y (o ponto mais baixo já alcançado) */
  esp.desce=new Float32Array(esp.n);let mx=-1e9;for(let i=0;i<esp.n;i++){mx=max(mx,esp.Y[i]);esp.desce[i]=mx}}
 function ate(y){let a=0,b=esp.n-1;while(a<b){const m=(a+b+1)>>1;esp.desce[m]<=y?a=m:b=m-1}return min(esp.L,a>=esp.n-2?esp.L:a*2)}
 /* ponto da espinha na altura y (px do corpo) */
 function ponto(y){const s=ate(y);return[em(esp.X,s),em(esp.Y,s),s]}
 function margem(y0,y1,f){const P=[];for(let i=0;i<esp.n;i++)if(esp.Y[i]>=y0&&esp.Y[i]<=y1)P.push(f(esp.X[i],esp.Y[i],esp.TX[i],esp.TY[i],esp.R[i]));return P}
 return{prepara,ponto,margem,miraK(f){alvo=max(alvo,min(esp.L,esp.L*f))},mira(y){alvo=max(alvo,ate(y))},passo(dt){if(!esp||k>=alvo)return;const v=max(420,(alvo-k)*3.2);avanca(min(alvo,k+min(v*dt,70)))},tudo(){while(k<esp.L-.6)avanca(min(esp.L,k+60));alvo=esp.L},refaz(){const a=max(alvo,k);prepara();alvo=0;while(k<a-.6)avanca(min(a,k+60));alvo=a},get k(){return k},get L(){return esp&&esp.L}}
};
})();
