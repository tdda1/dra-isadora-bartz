/* A cena em uma frase: uma linha de fogo só, sem soltar o traço, desenha a cabeça do dragão,
   pousa na orelha dela e risca a mandíbula até o queixo. Tudo sai de um número só, p de 0 a 1, por isso a volta é igual à ida.
   A linha tem três trechos: 0 a 1 é o dragão, 1 a 2 é a descida, 2 a 3 é a mandíbula. */
(function(){
  var raiz=document.documentElement, palco=document.querySelector('.palco'), cena=document.querySelector('.cena');
  var cFogo=palco.querySelector('.fogo'), cEla=palco.querySelector('.ela'), noite=palco.querySelector('.noite');
  var gF=cFogo.getContext('2d'), gE=cEla.getContext('2d');
  var linhas=[].slice.call(palco.querySelectorAll('.nome,.frase span,.oficio'));
  var N=27, QW=640, QH=1056, cega=/[?&]cega/.test(location.search);
  if(cega){ raiz.classList.add('cega'); document.title='Cena'; cEla.setAttribute('aria-label','Cena'); }
  var parado=matchMedia('(prefers-reduced-motion: reduce)').matches||/[?&]parado/.test(location.search);
  var p=parado?1:0, alvo=p;

  function lim(v){ return v<0?0:v>1?1:v; }
  function passo(a,b,v){ v=lim((v-a)/(b-a)); return v*v*(3-2*v); }
  function reta(a,b,v){ return lim((v-a)/(b-a)); }
  function mix(a,b,k){ return a+(b-a)*k; }

  /* quadros do reel, já abertos na memória para nenhum abrir no meio da rolagem */
  var prontos=new Array(N), pedidos=new Array(N);
  function abre(src){ return fetch(src).then(function(r){ if(!r.ok) throw 0; return r.blob(); }).then(function(b){ return createImageBitmap(b); })
    .catch(function(){ return new Promise(function(ok,nao){ var m=new Image(); m.onload=function(){ ok(m); }; m.onerror=nao; m.src=src; }); }); }
  function carrega(i){ return pedidos[i]||(pedidos[i]=abre('assets/q/'+(i+1)+'.webp').then(function(m){ prontos[i]=m; if(L&&Math.abs(qual(p)-i)<9) pinta(); },function(){})); }
  function qual(p){ return Math.round((N-1)*(.62*reta(.03,.46,p)+.38*reta(.44,.84,p))); }
  function perto(i){ for(var d=0;d<N;d++){ if(prontos[i-d]) return i-d; if(prontos[i+d]) return i+d; } return -1; }

  /* o dragão vira pontos igualmente espaçados, cada um com a sua espessura de pincel */
  var FORMAS=[];
  var DR=(function(){
    var D=window.DRAGAO, a=D[0], b=[a.slice()], i, j, soma=0, ini=0, meio=0;
    for(i=1;i<D.length;i++){ var s=D[i], n=Math.max(6,Math.round((Math.abs(s[4]-a[0])+Math.abs(s[5]-a[1]))/5));
      for(j=1;j<=n;j++){ var t=j/n,r=1-t; b.push([r*r*r*a[0]+3*r*r*t*s[0]+3*r*t*t*s[2]+t*t*t*s[4], r*r*r*a[1]+3*r*r*t*s[1]+3*r*t*t*s[3]+t*t*t*s[5]]); }
      var de0=b.length-1-n; for(ini=soma,j=de0+1;j<b.length;j++) soma+=Math.hypot(b[j][0]-b[j-1][0],b[j][1]-b[j-1][1]);
      /* o dente fecha com o passo de antes; o olho, com o de depois */
      if(s[6]==='dente') FORMAS.push([meio,soma,0]); if(s[6]==='olho') FORMAS.push([ini,soma,1]); meio=ini;
      a=[s[4],s[5]]; }
    var pt=espaca(b,4), quina=[];
    function rumo(k){ return Math.atan2(pt[k+1][1]-pt[k][1],pt[k+1][0]-pt[k][0]); }
    for(i=2;i<pt.length-3;i++){ var d=rumo(i+1)-rumo(i-1); d=Math.abs(Math.atan2(Math.sin(d),Math.cos(d))); if(d>.85) quina.push(i); }
    return pt.map(function(q,k){ var m=1e9; quina.forEach(function(c){ m=Math.min(m,Math.abs(c-k)); });
      var f=rumo(Math.min(k,pt.length-2)), c=lim(m/20); c=c*c*(3-2*c);
      return [q[0],q[1],(2.6+9.4*c)*(.62+.62*Math.abs(Math.sin(f-2.25)))]; }).map(function(q,k,v){ var s=0,n=0; for(var j=-4;j<=4;j++) if(v[k+j]){ s+=v[k+j][2]; n++; } return [q[0],q[1],s/n]; });
  })();
  function espaca(b,passo){ var o=[b[0]], sobra=0; for(var i=1;i<b.length;i++){ var dx=b[i][0]-b[i-1][0],dy=b[i][1]-b[i-1][1],m=Math.hypot(dx,dy),d=passo-sobra; while(d<=m){ o.push([b[i-1][0]+dx*d/m,b[i-1][1]+dy*d/m]); d+=passo; } sobra=m-(d-passo); } return o; }

  /* medidas */
  var L=0,H=0,dpr=1,M={},brilho=[4,8,16].map(function(){ return document.createElement('canvas'); }),gB=brilho.map(function(c){ return c.getContext('2d'); }),desce=[];
  function camera(p){ var a=passo(0,.40,p), b=M.largo?passo(.80,.95,p):passo(.68,.92,p), h=mix(mix(M.h0,M.h1,a),M.h2,b), w=h*QW/QH; return {e:h/QH,x:L-w+Math.max(0,w-L)*.22,y:Math.max(H-h,H*.035-h*.055),w:w,h:h}; }
  function mede(){ L=palco.clientWidth; H=palco.clientHeight; dpr=Math.min(devicePixelRatio||1,2,Math.max(1,Math.sqrt(1.7e6/(L*H)))); /* tela grande não paga por ponto que o olho não vê */
    [cFogo,cEla].forEach(function(c){ c.width=Math.round(L*dpr); c.height=Math.round(H*dpr); });
    brilho.forEach(function(c,k){ var d=4<<k; c.width=Math.ceil(L/d); c.height=Math.ceil(H/d); });
    var largo=M.largo=L/H>.9;
    if(largo){ M.h0=H*1.02; M.h1=H*.94; M.h2=H*1.42; } else { M.h0=Math.min(H*.90,L*2.05); M.h1=Math.min(H*.715,L*1.66,Math.max(H*.70,(H-4-.681*L)/.945)); /* folga entre o dragão e o cabelo */ M.h2=Math.min(H*.96,L*2.15); }
    var topo=H-M.h1*.945, s;
    if(largo){ var beira=L-M.h1*QW/QH*.80; s=Math.min((beira-10)/900,H*.50/708); M.s=s; M.dx=beira-890*s; M.dy=H*.02; }
    else { s=Math.min(L*.985/940,(topo+M.h1*.05)/708); M.s=s; M.dx=(L-940*s)/2-6*s; M.dy=Math.max(4,(topo-640*s)*.7); }
    M.dragao=DR.map(function(q){ return [M.dx+q[0]*s,M.dy+q[1]*s,Math.max(.8,q[2]*s*.58)]; });
    /* uma espessura só: a média do traço do dragão vale também para a descida e a mandíbula */
    M.esp=0; M.dragao.forEach(function(q){ M.esp+=q[2]; }); M.esp/=M.dragao.length;
    M.base=0; M.dragao.forEach(function(q){ if(q[1]>M.base) M.base=q[1]; }); M.base=Math.min(1,(M.base+70)/H);
    /* a linha já aparece na primeira tela, com a ponta em brasa pouco abaixo do alto */
    var n=M.dragao.length, k=0; while(k<n&&M.dragao[k][1]<Math.min(74,H*.09)) k++; M.u0=k/n;
    desce=linhas.map(function(l){ return l.offsetHeight; });
    pinta(); }

  /* a linha inteira na tela, no quadro e na câmera de agora */
  function BRINCO(o){ return [o[13][0]+25,o[13][1]-4]; }
  function linha(cam,i){
    /* do brinco ao queixo: o contorno medido, de trás para a frente, sem subir pelo outro lado */
    var o=window.CONTORNO[i], c=[BRINCO(o),[o[13][0]+9,o[13][1]+16]].concat(o.slice(8,13).reverse(),[[mix(o[8][0],o[7][0],.45),mix(o[8][1],o[7][1],.30)]]).map(function(q){ return [cam.x+q[0]*cam.e,cam.y+q[1]*cam.e]; }), j=[], k, t;
    for(k=0;k<c.length-1;k++){ var a0=c[k-1]||c[k],a=c[k],b=c[k+1],d=c[k+2]||b; for(var n=0;n<10;n++){ t=n/10; var q=t*t,r=q*t;
      j.push([0,1].map(function(e){ return .5*(2*a[e]+(b[e]-a0[e])*t+(2*a0[e]-5*a[e]+4*b[e]-d[e])*q+(3*a[e]-a0[e]-3*b[e]+d[e])*r); })); } }
    j.push(c[c.length-1]); j=espaca(j,2);
    var nj=j.length;
    j=j.map(function(q,k){ var f=k/(nj-1); return [q[0],q[1],M.esp*(.62+.60*Math.pow(Math.sin(Math.PI*Math.min(1,f*.94+.03)),.8))]; });
    /* a descida: da crista à orelha. Na tela larga passa por trás da cabeça e volta pela frente, já depois do cabelo */
    var A=M.dragao[M.dragao.length-1], B=j[0], e=cam.e, g=[], V=[cam.x+e*(o[13][0]+122),B[1]-e*84], cs=M.largo?
      [[A,[A[0]+(V[0]-A[0])*.40,A[1]-e*70],[V[0]-e*70,V[1]-e*84],V],[V,[V[0]+e*40,V[1]+e*52],[B[0]+e*92,B[1]+e*2],B]]:
      [[A,[L*1.10,A[1]-e*120],[Math.min(L*1.02,B[0]+e*190),B[1]-e*120],B]];
    cs.forEach(function(w){ for(k=0;k<=40;k++){ t=k/40; var z=1-t; g.push([0,1].map(function(n){ return z*z*z*w[0][n]+3*z*z*t*w[1][n]+3*z*t*t*w[2][n]+t*t*t*w[3][n]; })); } });
    g=espaca(g,2); var ng=g.length; g=g.map(function(q,k){ return [q[0],q[1],mix(A[2],B[2],k/ng)*(1+.45*Math.sin(Math.PI*k/ng))]; });
    g.volta=0; if(M.largo) while(g.volta<ng-1&&g[g.volta][0]<V[0]-1) g.volta++;
    return [M.dragao,g,j];
  }
  /* chama: a beira do traço treme com a rolagem, nunca sozinha */
  function treme(k,p){ return Math.sin(k*.31-p*61)*.5+Math.sin(k*.117+p*43)*.32+Math.sin(k*.73-p*97)*.18; }

  /* pinta um trecho da linha, de i a f, com largura e calor próprios */
  function fita(g,pt,i,f,larg,cor){ if(f-i<1) return; var e=[],d=[],k;
    for(k=i;k<=f;k++){ var a=pt[k>0?k-1:0],b=pt[k<pt.length-1?k+1:k],dx=b[0]-a[0],dy=b[1]-a[1],m=Math.hypot(dx,dy)||1,w=larg(k),q=pt[k]; dx/=m; dy/=m;
      e.push(q[0]-dy*w,q[1]+dx*w); d.push(q[0]+dy*w,q[1]-dx*w); }
    g.beginPath(); g.moveTo(e[0],e[1]); for(k=2;k<e.length;k+=2) g.lineTo(e[k],e[k+1]); for(k=d.length-2;k>=0;k-=2) g.lineTo(d[k],d[k+1]); g.closePath(); g.fillStyle=cor; g.fill(); }
  function rgb(a,b,k,al){ return 'rgba('+Math.round(mix(a[0],b[0],k))+','+Math.round(mix(a[1],b[1],k))+','+Math.round(mix(a[2],b[2],k))+','+al.toFixed(3)+')'; }
  var FUNDO=[214,58,14],CHAMA=[255,128,30],OURO=[255,186,84],CLARO=[255,240,206];

  function clarao(g,pt,de,ate){ var n=pt.length-1; fita(g,pt,Math.floor(de*n),Math.ceil(ate*n),function(k){ return pt[k][2]*2+4; },'rgb(255,92,20)'); }
  function desenha(a,b){ var g=gB[a],c=brilho[a]; g.setTransform(1,0,0,1,0,0); g.globalCompositeOperation='copy'; g.imageSmoothingQuality='high'; g.drawImage(brilho[b],0,0,c.width,c.height); g.globalCompositeOperation='source-over'; }
  function trecho(g,pt,de,ate,base,frio,p){
    /* de e ate: 0 a 1 dentro do trecho. base: quantos pontos ficam entre o fim deste trecho e a ponta da linha */
    var n=pt.length-1, i=Math.floor(de*n), f=Math.ceil(ate*n), B=14, k;
    if(f<=i) return;
    var rabo=de>0?46:0;
    function larg(m,t){ return function(k){ var w=pt[k][2]*m*(1+t*treme(k,p)), fim=(f-k)+base; if(fim<16) w*=.30+.70*Math.sqrt(fim/16); if(rabo) w*=lim((k-i)/rabo); return w; }; }
    /* o miolo já assentado sai de uma vez; só a ponta quente e o rabo que se apaga vão em pedaços */
    var m0=rabo?Math.min(f,i+98):i, m1=Math.max(m0,Math.min(f,Math.floor(f+base-196))), cortes=[], a;
    for(k=i;k<m0;k+=B) cortes.push(k); if(m1>m0) cortes.push(m0); for(k=m1;k<f;k+=B) cortes.push(k); cortes.push(f);
    for(var v=0;v<2;v++) for(a=0;a<cortes.length-1;a++){ k=cortes[a]; var ate2=Math.min(f,cortes[a+1]+1), perto=k===m0&&m1>m0?0:1-lim(((f-k)+base)/190), cinza=rabo?1-lim((k-i)/92):0;
      if(v) fita(g,pt,k,ate2,larg(.58,.34),rgb(OURO,CLARO,Math.max(perto,frio,.12),1-cinza*.85));
      else fita(g,pt,k,ate2,larg(1.12,.30),rgb(rgbMix(CHAMA,FUNDO,cinza),OURO,Math.max(perto*.5,frio*.8),1)); }
  }
  /* o mesmo clarão do dragão, em camadas, para a linha que passa na frente dela */
  function halo(g,pt,i,f){ g.globalCompositeOperation='lighter'; [[15,.05],[10,.07],[6.5,.10],[3.6,.16]].forEach(function(q){ fita(g,pt,i,f,function(k){ return (pt[k][2]*.6+M.esp*.4+q[0]*Math.min(1,M.s*2.4))*(i?lim((k-i)/60):1); },'rgba(255,84,16,'+q[1]+')'); }); g.globalCompositeOperation='source-over'; }
  /* dentes claros e olho aceso: enchem quando a linha fecha a forma e se apagam quando o rabo chega */
  function formas(g,pt,ponta,rabo){ FORMAS.forEach(function(q){ var i=Math.round(q[0]/4), f=Math.min(pt.length-1,Math.round(q[1]/4)), al=lim((ponta-f)/26)*(1-lim((rabo-i+30)/30)), k; if(al<=0) return;
      g.beginPath(); g.moveTo(pt[i][0],pt[i][1]); for(k=i+1;k<=f;k++) g.lineTo(pt[k][0],pt[k][1]); g.closePath(); g.globalAlpha=al;
      var s=M.s, x=M.dx+404*s, y=M.dy+236*s, y0=pt[i][1], y1=y0, c; for(k=i;k<=f;k++) if(Math.abs(pt[k][1]-y0)>Math.abs(y1-y0)) y1=pt[k][1];
      if(q[2]){ c=g.createRadialGradient(x,y,0,x,y,96*s); c.addColorStop(0,'#fff0b0'); c.addColorStop(.35,'#ffc24a'); c.addColorStop(1,'#e8560f'); }
      else { c=g.createLinearGradient(0,y0,0,y1); c.addColorStop(0,'#ff9a4c'); c.addColorStop(.45,'#ffdcaa'); c.addColorStop(1,'#fff6e2'); }
      g.fillStyle=c; g.fill();
      if(q[2]){ g.beginPath(); g.moveTo(x+5*s,y-34*s); g.quadraticCurveTo(x+13*s,y,x-5*s,y+34*s); g.quadraticCurveTo(x-13*s,y,x+5*s,y-34*s); g.fillStyle='#260608'; g.fill(); }
      g.globalAlpha=1; }); }
  function rgbMix(a,b,k){ return [mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k)]; }
  function brasa(g,c,R,f){ if(f<=0) return; var s=g.createRadialGradient(c[0],c[1],0,c[0],c[1],R); s.addColorStop(0,'rgba(255,250,226,'+f+')'); s.addColorStop(.10,'rgba(255,214,122,'+.86*f+')'); s.addColorStop(.30,'rgba(255,128,34,'+.34*f+')'); s.addColorStop(1,'rgba(255,70,10,0)');
    g.globalCompositeOperation='lighter'; g.fillStyle=s; g.fillRect(c[0]-R,c[1]-R,2*R,2*R); g.globalCompositeOperation='source-over'; }
  /* poucas fagulhas, soltas pela ponta por onde ela passou */
  function fagulhas(g,v,u,p){ for(var k=0;k<26;k++){ var nasce=.10+k*.107, idade=(u-nasce)/.30; if(idade<=0||idade>=1) continue;
      var t=Math.min(2,Math.floor(nasce)), pt=v[t], q=pt[Math.floor((nasce-t)*(pt.length-1))], r=Math.sin(k*12.9898)*43758.5453; r-=Math.floor(r); var r2=(r*7.3)%1;
      g.fillStyle='rgba(255,'+Math.round(210-110*idade)+','+Math.round(130-100*idade)+','+(.95*(1-idade)).toFixed(3)+')'; g.beginPath();
      g.arc(q[0]+(r-.5)*70*idade,q[1]-(24+60*r2)*idade+34*idade*idade,(.7+1.3*r2)*(1-.5*idade),0,7); g.fill(); } }

  function pinta(){
    if(!L) return;
    var bruma=passo(.02,.26,p), i=qual(p), im=perto(i), cam=camera(p), v=linha(cam,im<0?i:im);
    var u=p<.5?mix(M.u0,1,Math.pow(reta(.015,.49,p),.92)):1+reta(.555,.64,p)+passo(.63,.82,p), t=reta(.56,.77,p)+reta(.76,.83,p);
    if(t>0) t=t<1?Math.pow(t,1.15):t;
    noite.style.opacity=(.34+.62*bruma).toFixed(3);
    var tr=Math.min(2,Math.floor(u)), pto=v[tr], c=pto[Math.min(pto.length-1,Math.round((u-tr)*(pto.length-1)))], calor=1-passo(.83,.93,p);

    /* atrás dela: o clarão e o dragão */
    gF.setTransform(1,0,0,1,0,0); gF.clearRect(0,0,cFogo.width,cFogo.height);
    var b0=brilho[0]; gB[0].setTransform(1,0,0,1,0,0); gB[0].clearRect(0,0,b0.width,b0.height); gB[0].setTransform(.25,0,0,.25,0,0);
    gF.setTransform(dpr,0,0,dpr,0,0);
    var nd=v[1].length;
    if(t<1){ var vivo=Math.min(1,u); clarao(gB[0],v[0],t,vivo);
      /* desce e sobe de tamanho, em dobro: o clarão sai macio e custa pouco */
      desenha(1,0); desenha(2,1); desenha(1,2); desenha(0,1);
      gF.imageSmoothingQuality='high'; gF.globalCompositeOperation='lighter'; gF.globalAlpha=.9; gF.drawImage(b0,0,0,b0.width,b0.height*M.base,0,0,L,H*M.base); gF.globalAlpha=1; gF.globalCompositeOperation='source-over';
      trecho(gF,v[0],t,vivo,u>1?(u-1)*nd:0,0,p); }
    if(t<1) formas(gF,v[0],Math.min(1,u)*(v[0].length-1),t*(v[0].length-1));
    fagulhas(gF,v,u,p);
    if(u<1) brasa(gF,c,Math.max(30,M.s*110),1);

    /* ela */
    var m=im<0?null:prontos[im], g=gE;
    g.setTransform(1,0,0,1,0,0); g.globalCompositeOperation='source-over'; g.clearRect(0,0,cEla.width,cEla.height); g.setTransform(dpr,0,0,dpr,0,0);
    if(m){ var X=Math.max(0,cam.x-1), Y=Math.max(0,cam.y-1), W=L-X, A=H-Y; g.imageSmoothingQuality='medium'; g.drawImage(m,cam.x,cam.y,cam.w,cam.h);
      /* a noite: a cor do dia cede, e o que ilumina o rosto é a ponta da linha */
      g.globalCompositeOperation='source-atop'; var veu=bruma*(1-.72*passo(.84,.95,p));
      if(veu>0){ g.fillStyle='rgba(46,8,12,'+(.27*veu).toFixed(3)+')'; g.fillRect(X,Y,W,A); }
      var R=cam.h*.55, luz=.32*bruma*(.25+.75*calor), s; if(luz>.004){ s=g.createRadialGradient(c[0],c[1],0,c[0],c[1],R);
        s.addColorStop(0,'rgba(255,164,84,'+luz.toFixed(3)+')'); s.addColorStop(.35,'rgba(255,128,60,'+(luz*.42).toFixed(3)+')'); s.addColorStop(1,'rgba(255,100,40,0)'); g.fillStyle=s;
        var x0=Math.max(X,c[0]-R), y0=Math.max(Y,c[1]-R); g.fillRect(x0,y0,Math.min(L,c[0]+R)-x0,Math.min(H,c[1]+R)-y0); }
      /* onde o vídeo acaba, à esquerda, ela se desfaz no escuro */
      if(cam.x>-4){ g.globalCompositeOperation='destination-out'; s=g.createLinearGradient(cam.x,0,cam.x+cam.w*.13,0); s.addColorStop(0,'rgba(0,0,0,1)'); s.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=s; g.fillRect(cam.x-2,cam.y+cam.h*.5,cam.w*.13+2,cam.h*.5); }
      g.globalCompositeOperation='source-over'; }

    /* na frente dela: a descida e a mandíbula */
    if(u>1){
      if(t<2){ var fr=v[1], de=Math.max(0,t-1), ate=Math.min(1,u-1), ba=u>2?(u-2)*v[2].length:0, V=fr.volta;
        if(V){ halo(gF,fr,Math.floor(de*(fr.length-1)),Math.ceil(ate*(fr.length-1))); trecho(gF,fr,de,ate,ba,0,p); g.save(); g.beginPath(); g.rect(fr[V][0],0,L,H); g.rect(0,fr[V][1]+cam.e*44,L,H); g.clip(); }
        halo(g,fr,Math.floor(de*(fr.length-1)),Math.ceil(ate*(fr.length-1))); trecho(g,fr,de,ate,ba,0,p); if(V) g.restore(); }
      if(u>2){ var nj=v[2].length-1, fj=Math.ceil((u-2)*nj); halo(g,v[2],0,fj); 
        trecho(g,v[2],0,u-2,0,0,p); }
      /* enquanto passa por trás da cabeça, a ponta também fica atrás */
      var atras=u<2&&v[1].volta&&(u-1)*(nd-1)<v[1].volta; brasa(atras?gF:g,c,Math.max(30,cam.e*62),.95*calor);
      /* a linha pousa na orelha, e o brinco dourado dela responde nessa hora */
      var bri=passo(.615,.65,p)*(1-.62*passo(.67,.80,p)); if(bri>0){ var o=BRINCO(window.CONTORNO[im<0?i:im]).map(function(q,k){ return (k?cam.y:cam.x)+cam.e*q; }), r=cam.e*(26+8*bri); g.globalCompositeOperation='lighter';
        g.fillStyle='rgba(255,226,160,'+(.85*bri).toFixed(3)+')'; for(var a=0;a<2;a++){ g.beginPath(); var h=a?r:r*.10,l=a?r*.10:r; g.moveTo(o[0]-l,o[1]); g.quadraticCurveTo(o[0],o[1],o[0],o[1]-h); g.quadraticCurveTo(o[0],o[1],o[0]+l,o[1]); g.quadraticCurveTo(o[0],o[1],o[0],o[1]+h); g.quadraticCurveTo(o[0],o[1],o[0]-l,o[1]); g.fill(); }
        brasa(g,o,r*1.1,.5*bri); }
      g.globalCompositeOperation='source-over';
    }

    /* cada linha da frase empurra a de cima */
    var e=[1,1,passo(.15,.25,p),passo(.40,.49,p),passo(.83,.91,p)], baixo=0;
    for(var k=4;k>=0;k--){ linhas[k].style.transform='translate3d(0,'+(baixo+(1-e[k])*10).toFixed(1)+'px,0)'; linhas[k].style.opacity=k>1?lim((e[k]-.76)/.16).toFixed(3):1; baixo+=(1-e[k])*desce[k]; }
  }

  mede(); carrega(parado?N-1:0);
  addEventListener('resize',function(){ if(palco.clientWidth!==L||Math.abs(palco.clientHeight-H)>1) mede(); });
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(function(){ desce=linhas.map(function(l){ return l.offsetHeight; }); pinta(); });
  if(parado) return;

  /* a rolagem leva p com uma folga curta; parada, a página não gasta nada */
  raiz.classList.add('anima'); mede();
  var roda=0, ant=0;
  function onde(){ var r=cena.getBoundingClientRect(), d=r.height-H; return d>0?lim(-r.top/d):0; }
  function anda(t){ var dt=ant?Math.min(50,t-ant):16; ant=t; p+=(alvo-p)*(1-Math.exp(-dt/85)); if(Math.abs(alvo-p)<.0004) p=alvo; pinta(); if(p!==alvo) roda=requestAnimationFrame(anda); else { roda=0; ant=0; } }
  function rola(){ alvo=Math.round(onde()*4000)/4000; if(!roda&&alvo!==p) roda=requestAnimationFrame(anda); }
  addEventListener('scroll',rola,{passive:true}); rola();
  /* o resto dos quadros vem depois do primeiro, espalhado: a cena já anda com poucos */
  function resto(){ var ordem=[]; [8,4,2,1].forEach(function(s){ for(var i=0;i<N;i+=s) if(ordem.indexOf(i)<0) ordem.push(i); }); var k=0; function mais(){ if(k<ordem.length) carrega(ordem[k++]).then(mais); } mais(); mais(); mais(); }
  carrega(0).then(resto);
})();
