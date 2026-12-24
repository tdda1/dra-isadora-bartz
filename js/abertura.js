/* Abertura: o dragão se desenha em volta dela, o olho acende por último, e a rolagem entra no jaleco. */
(function(){
'use strict';
const VS=`#version 300 es
in vec2 q;void main(){gl_Position=vec4(q,0.,1.);}`;
const FS=`#version 300 es
precision highp float;out vec4 o;
uniform sampler2D L,M,T,P;uniform vec2 R;uniform float D,S,Z,prog,t,vivo,foto,olho,pisca;uniform vec2 off,cz,par;uniform vec4 X;
/* X: x0, largura, altura da arte. A foto NÃO passa por aqui: ela é uma imagem comum, por baixo, sempre na nitidez cheia.
   Este desenho é opaco em volta dela e transparente onde ela está (P é só o contorno dela). */
vec2 uv(vec2 a){return vec2((a.x-X.x)/X.y,a.y/X.z);}
float dentro(vec2 u){return step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.);}
float pilha(sampler2D s,vec2 u,float i,float n){return texture(s,vec2(u.x,(clamp(u.y,.001,.999)+i)/n)).r*dentro(u);}
float traco(vec2 u,float i){return texture(L,vec2(u.x,(clamp(u.y,.001,.999)+i)/2.),-.75).r*dentro(u);}
float pilhaL(sampler2D s,vec2 u,float i,float n,float l){return textureLod(s,vec2(u.x,(clamp(u.y,.002,.998)+i)/n),l).r*dentro(u);}
vec3 ouro(vec2 a,vec2 f,float alc){float d=clamp(length(a-f)/alc,0.,1.);float b=.5+.5*sin((a.x*.9+a.y*.55)/34.-t*.7);return mix(vec3(.98,.886,.659),vec3(.769,.573,.243),clamp(d*.75+.25*(1.-b),0.,1.));}
vec2 onda(vec2 a,float f){return vec2(sin(a.y*.031+a.x*.013-t*1.5),cos(a.x*.033-a.y*.011-t*1.2))*f;}
void main(){
 vec2 css=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/D;vec2 a=(css-off)/S;a=cz+(a-cz)/Z;
 float d=clamp(length((a-vec2(215.,300.))/vec2(1.,1.35))/330.,0.,1.);
 vec3 c=mix(vec3(.118,.275,.235),vec3(.035,.106,.094),d);
 vec2 ad=a+par*6.;vec2 u0=uv(ad);
 float kt=pilha(T,u0,0.,2.),kf=pilha(T,u0,1.,2.);
 float am=vivo*2.0*(1.-.5*smoothstep(230.,150.,a.x)*smoothstep(270.,230.,a.y)*smoothstep(90.,130.,a.y)),af=vivo*2.0*(1.-smoothstep(300.,330.,a.x)*smoothstep(540.,470.,a.y));
 vec2 at=ad+onda(ad,am),ff=ad+onda(ad,af);
 /* piscar: fecha e abre no eixo do olho do dragão */
 vec2 e0=vec2(114.6,166.4);float ca=cos(.24),sa=sin(.24);vec2 e=at-e0;vec2 r=vec2(ca*e.x+sa*e.y,-sa*e.x+ca*e.y);
 float reg=1.-smoothstep(.82,1.,length(r/vec2(19.,9.)));float fecho=max(1.-olho,pisca)*reg;
 vec2 r2=vec2(r.x,(r.y-1.5)/max(1.-.93*fecho,.07)+1.5);vec2 at2=e0+vec2(ca*r2.x-sa*r2.y,sa*r2.x+ca*r2.y);
 vec2 ut=uv(at2),uf=uv(ff);
 float rt=1.-smoothstep(prog,prog+.022,kt),rf=1.-smoothstep(prog,prog+.022,kf);
 float mt=pilha(M,uv(at),0.,3.)*rt,lt=min(traco(ut,0.)*1.08,1.)*rt;
 c*=mix(1.,.62,mt);
 float penaT=exp(-pow((prog-kt)/.016,2.))*step(prog,1.02),penaF=exp(-pow((prog-kf)/.016,2.))*step(prog,1.02);
 float gl=pilhaL(L,ut,0.,2.,4.)*rt;
 c=mix(c,ouro(a,vec2(120.,150.),420.)+penaT*.35,min(lt*(1.+penaT),1.));
 c+=gl*vec3(.27,.20,.086)*(.5+penaT*3.);
 /* olho aceso: um respiro de luz */
 c+=exp(-dot(e,e)/160.)*vec3(.9,.62,.22)*.55*olho*exp(-3.*max(0.,vivo*4.-1.))*step(vivo,.999);
 vec2 up=vec2((a.x+8.)/432.,(a.y-214.)/576.);float m=texture(P,up).r*dentro(up)*smoothstep(789.,735.,a.y);
 float so=pilhaL(M,uv(ff+vec2(2.7,-8.7)),1.,3.,4.5)*rf;
 vec3 q=c*(1.-m);float al=1.-m*(1.-.5*so);
 float mf=pilha(M,uf,1.,3.)*rf*.97,lf=min(min(traco(uf,1.)*1.08,1.)*rf*(1.+penaF),1.);
 float junta=smoothstep(330.,372.,a.x)*smoothstep(585.,515.,a.y)*step(470.,a.y);
 q=mix(q,mix(c*.62,vec3(.067,.176,.153),max(m,1.-junta)),mf);al=mix(al,1.,mf);
 q=mix(q,mix(ouro(a,vec2(200.,560.),380.),ouro(a,vec2(120.,150.),420.),junta)+penaF*.35,lf);al=mix(al,1.,lf);
 q+=pilhaL(L,uf,1.,2.,4.)*rf*vec3(.27,.20,.086)*penaF*3.;
 q=q*foto+(1.-foto)*vec3(.043,.137,.122);al=mix(1.,al,foto);
 q+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/190.*al;
 o=vec4(clamp(q,0.,1.),al);}`;
function img(src){return new Promise((ok,no)=>{const i=new Image();i.decoding='async';i.onload=()=>(i.decode?i.decode().catch(()=>{}):Promise.resolve()).then(()=>ok(i));i.onerror=no;i.src=src})}
window.Abertura=async function(cv,op){
 const largo=innerWidth/innerHeight>.72,n=largo?'pc':'cel',X=largo?[-110,610,844]:[-12,414,844],A=op.assets||{};
 const u=f=>A[f]||('assets/'+f);
 const g=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,powerPreference:'high-performance'});if(!g)throw new Error('sem webgl2');g.clearColor(.043,.137,.122,1);g.clear(g.COLOR_BUFFER_BIT);
 const [iL,iM,iT,iP]=await Promise.all([img(u(`traco-${n}.webp`)),img(u(`massa-${n}.webp`)),img(u(`tempo-${n}.webp`)),img(u('isadora-contorno.webp'))]);const foto=op.foto;if(foto&&foto.decode)await foto.decode().catch(()=>{});
 const sh=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))throw new Error(g.getShaderInfoLog(x));return x};
 const p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,VS));g.attachShader(p,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(p);g.useProgram(p);
 g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const q=g.getAttribLocation(p,'q');g.enableVertexAttribArray(q);g.vertexAttribPointer(q,2,g.FLOAT,false,0,0);
 const U={};['L','M','T','P','R','D','S','Z','prog','t','vivo','foto','olho','pisca','off','cz','par','X'].forEach(k=>U[k]=g.getUniformLocation(p,k));
 [[iL,'L',1],[iM,'M',1],[iT,'T',1],[iP,'P',1]].forEach(([i,k,gr],j)=>{g.activeTexture(g.TEXTURE0+j);g.bindTexture(g.TEXTURE_2D,g.createTexture());g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!gr);g.pixelStorei(g.UNPACK_ALIGNMENT,1);
  gr?g.texImage2D(g.TEXTURE_2D,0,g.R8,g.RED,g.UNSIGNED_BYTE,i):g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,i);
  g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,k==='T'?g.LINEAR:g.LINEAR_MIPMAP_LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);g.uniform1i(U[k],j)});
 g.uniform4f(U.X,X[0],X[1],X[2],0);
 const E={prog:0,vivo:0,foto:0,olho:0,pisca:0,zoom:0,px:0,py:0,t:0};let W,H,D,S,ox,oy,zf=-1,teto=3;const base=op.base||16.7,limite=Math.max(base,16.7)*1.6/1000;
 function mede(){W=cv.clientWidth;H=cv.clientHeight;D=Math.min(devicePixelRatio||1,teto);cv.width=Math.round(W*D);cv.height=Math.round(H*D);
  if(largo){S=H/745;ox=W*.665-195*S;oy=4}else{S=Math.max(W/390,Math.min(H/844,W/372));ox=(W-390*S)/2;oy=H<700?-22*S:0}
  g.viewport(0,0,cv.width,cv.height);
  /* a foto fica presa ao mesmo desenho: mesmo lugar, mesmo tamanho, mesmo ponto de aproximação */
  if(foto)foto.style.cssText=`left:${(ox-8*S).toFixed(2)}px;top:${(oy+214*S).toFixed(2)}px;width:${(432*S).toFixed(2)}px;height:${(576*S).toFixed(2)}px;transform-origin:${(283*S).toFixed(2)}px ${(316*S).toFixed(2)}px`;zf=-1}
 function pinta(){g.uniform2f(U.R,cv.width,cv.height);g.uniform1f(U.D,D);g.uniform1f(U.S,S);g.uniform2f(U.off,ox,oy);g.uniform2f(U.cz,275,530);const z=Math.exp(E.zoom*Math.log(15));if(foto&&z!==zf){foto.style.transform=z>1.0005?`scale(${z.toFixed(4)})`:'none';zf=z}
  g.uniform1f(U.Z,z);g.uniform1f(U.prog,E.prog*1.05-.03);g.uniform1f(U.vivo,E.vivo);g.uniform1f(U.foto,E.foto);g.uniform1f(U.olho,E.olho);g.uniform1f(U.pisca,E.pisca);g.uniform1f(U.t,E.t);g.uniform2f(U.par,E.px,E.py);g.drawArrays(g.TRIANGLES,0,3)}
 let ult=0,lento=0,qd=0,meio=0;
 function quadro(agora,calma){if(calma&&(meio^=1))return;const dt=Math.min(.05,(agora-ult)/1000||.016);ult=agora;E.t+=dt;pinta();
  if(calma){qd=0;return}
  if(++qd>20){lento+=dt>limite?1:-.5;lento=Math.max(0,lento);if(lento>24&&Math.min(teto,devicePixelRatio)>2){teto=Math.max(2,Math.min(teto,devicePixelRatio)-.5);lento=0;qd=0;mede()}}}
 mede();return{E,mede,pinta,quadro,get D(){return D}};
};
})();
