// HANAKAZE · retratos vivos: los dibujos de David respiran, miran, parpadean y hablan
// Un solo lienzo encima del 3D. Cada retrato es una malla que se dobla (giro de cabeza, pelo, respiración)
// y un sombreador que mueve párpados, iris, cejas y boca sobre el propio dibujo.
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x);};
const VS=`#version 300 es
in vec2 p;in vec4 q;in vec2 r;uniform vec4 uC,uG,uH;uniform vec3 uA;uniform vec4 uN;uniform vec2 uR;out vec2 v;out float vh;
// p: posición 0..1 del dibujo · q: cabeza, volumen, mecha, pecho · r: fase de la mecha, cuerpo
void main(){v=p;vh=q.x;vec2 a=p*uN.xy;                       // en puntos del dibujo
 vec2 d=vec2(uA.x,uA.y)*q.y*uN.z;                            // guiñada y cabeceo: lo cercano se mueve más
 a+=d*q.x;vec2 n=uH.xy;float t=uA.z*q.x;vec2 e=a-n;a=n+vec2(e.x*cos(t)-e.y*sin(t),e.x*sin(t)+e.y*cos(t));
 a+=vec2(uG.x,uG.y)*q.z*uN.z+vec2(sin(uG.w*1.25+r.x),.35*cos(uG.w*1.6+r.x*1.7))*q.z*.022*uN.z;
 a.y-=uG.z*q.w*uN.z;a.x+=(p.x-.5)*uG.z*q.w*.5*uN.z;a.y-=uG.z*.35*r.y*uN.z;
 a.x+=sin(uG.w*.55)*.010*uN.z*(1.-p.y)*(1.-p.y);
 vec2 s=(a-uC.xy)*uC.z;s.x*=uC.w;gl_Position=vec4((s/uR*2.-1.)*vec2(1,-1),0,1);}`;
const FS=`#version 300 es
precision highp float;precision highp int;in vec2 v;in float vh;out vec4 o;uniform sampler2D T;uniform vec4 uN;
uniform vec4 uF;uniform float E[34],M[9];uniform vec4 uP,uQ,uK,uB,uL,uM;uniform vec4 uT;uniform vec4 uRim;uniform vec2 uRd;uniform vec3 uCol[3],uPa[2];uniform float uAl;uniform vec2 uLd;
float SS(float a,float b,float x){float t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}
float po(int k,float t,bool m){float a[5];for(int i=0;i<5;i++)a[i]=m?M[k+i]:E[k+i];return a[0]+t*(a[1]+t*(a[2]+t*(a[3]+t*a[4])));}
mat2 rt(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
// un ojo: k es donde empiezan sus números. z: párpado, w: párpado inferior, g: mirada
vec2 ojo(vec2 f,int k,float b,float lo,vec2 g,inout vec2 alt,inout float mx,float px,inout float pa){float xc=E[k],w=E[k+1],t=(f.x-xc)/w,at=abs(t);if(at>1.9)return f;
 float tt=clamp(t,-1.12,1.12),yu=po(k+2,tt,false),yl=po(k+7,tt,false);yl=max(yl,yu);float Tk=E[k+12],H=E[k+13],e=SS((t*(k==0?-1.:1.)>0.)?1.9:1.45,1.02,at);
 float s=max(0.,(yl-yu)*b+b*E[k+14])*e,yn=yu+s,top=yu-Tk-H;
 vec2 r=f;
 if(f.y<yn){float c;if(f.y>yn-Tk)c=f.y-s;else if(f.y>top){c=top+(f.y-top)*H/(H+s);pa=max(pa,SS(.12,.55,b)*SS(top+H*.15,top+H*.95,f.y)*SS(1.30,1.,at));}else c=f.y;r.y=c;
  if(f.y>yn-px&&at<1.05){alt=vec2(f.x,f.y);mx=(f.y-yn+px)/px*SS(1.05,.95,at);}}
 else if(at<1.&&f.y<yl){float q=(f.y-yu)/max(yl-yu,1e-4),c=(1.-t*t);float wq=SS(0.,.28,q)*SS(1.,.80,q);vec2 m=vec2(g.x*SS(0.,.55,c),0.);float tn=clamp((f.x-m.x-xc)/w,-1.,1.);float y0=po(k+2,tn,false),y1=po(k+7,tn,false);r=vec2(f.x-m.x,mix(y0,y1,q)-g.y*wq*SS(0.,.4,c));}
 // la mejilla sube al sonreír
 float yL=yl-lo*(yl-yu)*e;if(lo>.001&&f.y>=yn&&f.y>yL-.004){float y=f.y;float D=.42;if(y>yL&&y<yl+D){float u=(y-yL)/(yl+D-yL);r=vec2(f.x,yl+u*D);}}
 return r;}
void main(){vec2 P=v*uN.xy;vec2 f=rt(-uF.w)*(P-uF.xy)/uF.z;float px=fwidth(f.y)*1.6;vec2 g0=f;
 float rub=0.;
 // cejas
 for(int i=0;i<2;i++){float sg=i==0?-1.:1.;vec2 c=vec2(i==0?uB.x:uB.z,i==0?uB.y:uB.w);vec2 d=f-c;float w=exp(-(d.x*d.x)/(2.*.17*.17)-(d.y*d.y)/(2.*.085*.085));f.y-=w*(uK.x+uK.y*clamp(d.x*sg/.22,-1.2,1.2)*-1.);}
 // boca
 float mc=M[0],mw=M[1],lb=M[7],ch=M[8],A=uM.x,Sm=uM.y,An=uM.z,Up=uM.w;
 vec4 boca=vec4(0);
 {vec2 d=vec2((f.x-mc)/mw,f.y-po(2,clamp((f.x-mc)/mw,-1.,1.),true));float g=exp(-d.x*d.x*.42)*exp(-d.y*d.y/(2.*.13*.13));
  f.x=mc+(f.x-mc)*mix(1.,1./(1.+An),g);float t=clamp((f.x-mc)/mw,-1.6,1.6);f.y+=Sm*(t*t-.28)*exp(-d.y*d.y/(2.*.10*.10))*SS(1.75,.9,abs(t));}
 float t=(f.x-mc)/mw,tm=clamp(t,-1.,1.),ym=po(2,tm,true);
 float ar=pow(max(0.,1.-t*t),.62),h=A*ar,up=Up*A*ar,jw=A*.42*exp(-t*t*.35);
 vec2 fo=f;float yb=ym+h;
 if(f.y>ym-up-.001){
  if(f.y<yb&&abs(t)<1.){float hh=max(h+up,1e-4),q=(f.y-(ym-up))/hh;vec3 in0=uCol[0]*mix(.55,1.05,q);
   float tq=SS(.050,.105,hh);float dl=.40-.16*t*t;float di=SS(dl+.05,dl-.02,q)*SS(.92,.70,abs(t))*tq*uP.w;in0=mix(in0,uCol[2]*mix(.80,1.,SS(0.,.35,q)),di);
   vec2 lg=vec2(t*.95,(q-1.08)/.52);float le=SS(1.,.72,length(lg));in0=mix(in0,uCol[1]*(1.-.25*(1.-q)),le*(1.-di)*SS(.05,.12,hh));
   float bo=min(f.y-(ym-up),yb-f.y);float ln=SS(.016,.006,bo);in0=mix(in0,uCol[0]*.42,ln);
   boca=vec4(in0,SS(0.,px,bo)*SS(.0,.012,hh));f.y=f.y-(ym-up)<hh*.5?ym-.004:ym+.004;}
  else if(f.y>=yb){float y=f.y-ym;float k=1.-SS(lb,ch+.12,y);float s=mix(jw,h,1.-SS(lb*.55,lb+.10,y-h));s=max(0.,s)*(1.-SS(ch*.92,ch+.30,y));f.y-=s;}
 }else{float y=ym-f.y;f.y+=up*(1.-SS(0.,.10,y));}
 // ojos
 vec2 alt=f;float mx=0.,pa=0.,pb=0.;vec2 f1=ojo(f,0,uP.x,uP.z,uQ.xy,alt,mx,px,pa);if(E[0]!=E[17]){f1=ojo(f1,17,uP.y,uP.z,uQ.xy,alt,mx,px,pb);}
 vec2 uv=(rt(uF.w)*(f1*uF.z)+uF.xy)/uN.xy,ua=(rt(uF.w)*(alt*uF.z)+uF.xy)/uN.xy;vec2 dx=dFdx(v),dy=dFdy(v);
 vec4 c=textureGrad(T,uv,dx,dy);if(mx>0.){vec4 c2=textureGrad(T,ua,dx,dy);c=mix(c,c2,mx);}c.rgb=mix(c.rgb,uPa[0]*c.a,pa);c.rgb=mix(c.rgb,uPa[1]*c.a,pb);
 c.rgb=mix(c.rgb,boca.rgb*c.a,boca.a*step(.5,c.a));
 // rubor
 for(int i=0;i<2;i++){float k=i==0?0.:17.;vec2 d=(g0-vec2(E[int(k)],.36))/vec2(.30,.17);c.rgb*=mix(vec3(1),vec3(1.,.80,.78),uK.z*exp(-dot(d,d)*1.6));}
 // luz de contorno y ambiente de la escena
 float a1=textureGrad(T,uv+uRd,dx,dy).a,a2=textureGrad(T,uv+uRd*2.2,dx,dy).a;float r=c.a*(1.-.6*a1-.4*a2);vec3 q=c.rgb/max(c.a,1e-3);
 q*=mix(vec3(1),uT.rgb,uT.a);float l=dot(q,vec3(.3,.6,.1));q*=mix(vec3(1),uL.rgb,uL.a);q+=uRim.rgb*uRim.a*r*(.35+.65*l);
 q=mix(q,q*.55,SS(.80,1.,v.y)*.55);
 c.a*=1.-SS(.90,1.,v.y);if(uLd.x>0.)c.a*=SS(0.,uLd.x,v.x);if(uLd.y>0.)c.a*=1.-SS(1.-uLd.y,1.,v.x);o=vec4(q*c.a,c.a)*uAl;}`;
export const EXPR={ // ceja sube, ceja se inclina, párpado, mejilla, sonrisa, ancho, rubor, ladeo, boca de base
 neutral:[0,0,.04,0,.012,0,0,0,0],suave:[.012,0,.10,.10,.050,.04,.18,.03,0],joy:[.034,-.010,.10,.34,.085,.12,.35,.04,.030],fun:[.026,.016,.16,.22,.080,.10,.12,-.05,0],risa:[.040,-.006,.72,.42,.095,.14,.35,.05,.085],
 angry:[-.036,.052,.20,.10,-.040,-.04,0,-.015,0],firme:[-.020,.030,.12,0,-.016,-.02,0,0,0],sad:[.016,-.050,.24,0,-.050,-.08,0,.05,0],duda:[.024,-.022,.08,0,-.024,-.10,0,.07,0],surprised:[.066,0,-.02,0,-.006,-.10,.05,0,.055],grito:[-.030,.058,.10,.12,-.02,.04,.1,0,.14],dolor:[-.020,-.050,.62,.24,-.040,.05,.1,.03,.04]};
const VIS={a:[.150,.02],e:[.095,.12],i:[.060,.16],o:[.125,-.24],u:[.070,-.34],m:[0,0],s:[.036,.10],l:[.060,.03],r:[.060,.04],j:[.055,-.04],_:[0,0]},L2V={a:'a',á:'a',e:'e',é:'e',i:'i',í:'i',y:'i',o:'o',ó:'o',u:'u',ú:'u',ü:'u',w:'u',m:'m',b:'m',p:'m',f:'m',v:'m',s:'s',z:'s',c:'s',t:'s',d:'l',n:'l',l:'l',ñ:'l',r:'r',j:'j',g:'j',q:'j',k:'j',x:'s'};
export function visemas(t,dur){const s=[];let p=null;for(const c of t.toLowerCase()){if(/[.,;:!?…]/.test(c)){s.push(['_',c===','?.16:.30]);p=null;continue;}const v=c===' '?null:L2V[c];if(!v)continue;if(v===p){s[s.length-1][1]+=.03;continue;}s.push([v,'aeiou'.includes(v)?.110:.055]);p=v;}if(dur){const q=s.reduce((a,b)=>a+b[1],0)||1,k=(dur-.12)/q;for(const e of s)e[1]*=k;s.unshift(['_',.06]);}return s;}
class Muelle{constructor(k=60,c=7){this.x=0;this.v=0;this.k=k;this.c=c;}paso(o,dt){this.v+=((o-this.x)*this.k-this.v*this.c)*dt;this.x+=this.v*dt;return this.x;}}
export class Retrato{
  constructor(n,D){this.n=n;this.D=D;this.x=0;this.y=0;this.s=1;this.al=0;this.fl=1;this.osc=0;this.e=EXPR.neutral.slice();this.obj=EXPR.neutral;this.k=1;this.bt=1+Math.random()*2;this.ti=Math.random()*20;this.yaw=0;this.pit=0;this.rol=0;this.gx=this.gy=0;this.sx=this.sy=0;this.st=0;this.A=0;this.An=0;this.ma=new Muelle(38,4.6);this.mb=new Muelle(46,5);this.gol=0;this.mir=[0,0];this.niv=null;this.px=0;this.pr=0;this.nod=0;this.pose={x:0,y:0,s:1,al:0,osc:0};this.vel=8;}
  gesto(m,k=1){const o=EXPR[m]||EXPR.neutral;if(o!==this.obj){this.gol=m==='surprised'||m==='grito'?1:m==='joy'||m==='risa'?.6:.35;this.nt=m;}this.obj=o;this.k=.35+.65*k;}
  habla(t,dur,niv){this.niv=niv||null;if(!t){this.vi=null;return;}this.vi=visemas(t,dur);this.i=0;this.tt=0;}
  update(dt){dt=cl(dt,0,.05);this.ti+=dt;const T=this.ti,f=(k)=>1-Math.exp(-k*dt);for(let i=0;i<9;i++)this.e[i]+=((this.obj[i]*(i===2?1:this.k))-this.e[i])*f(9);
    let a=this.e[8],an=this.e[5],hab=0;if(this.vi){this.tt+=dt;while(this.vi&&this.i<this.vi.length&&this.tt>this.vi[this.i][1]){this.tt-=this.vi[this.i][1];this.i++;}if(this.i>=this.vi.length)this.vi=null;else{const m=VIS[this.vi[this.i][0]],nv=this.niv?.35+.95*this.niv():1;hab=nv;a=a*.35+m[0]*nv;an=an*.5+m[1];}}
    this.A+=(a-this.A)*f(this.vi?24:12);this.An+=(an-this.An)*f(16);
    // parpadeo
    this.bt-=dt;let b=0;if(this.bt<=0){const t=-this.bt;b=t<.07?t/.07:t<.11?1:1-(t-.11)/.15;if(t>.26){b=0;this.bt=Math.random()<.16?.10:1.8+Math.random()*3.6;}}b=ss(0,1,cl(b));this.b=Math.max(b,cl(this.e[2]),this.cerrar||0);this.ot=b;
    // mirada con saltos pequeños
    this.st-=dt;if(this.st<=0){this.st=.6+Math.random()*2;const f=Math.random()<.2?1:.35;this.sx=(Math.random()-.5)*.05*f;this.sy=(Math.random()-.5)*.022*f;}this.gx+=(this.mir[0]*.075+this.sx-this.gx)*f(26);this.gy+=(this.mir[1]*.030+this.sy-this.gy)*f(26);
    // cabeza: respira, acompaña la voz y reacciona
    this.gol*=Math.exp(-3.2*dt);const g=Math.sin(this.gol*Math.PI)*this.gol;const h=hab?Math.sin(T*5.1)*.35+Math.sin(T*3.3+1)*.65:0;this.nod+=(h*hab-this.nod)*f(5);
    const y=Math.sin(T*.47)*.55+Math.sin(T*.29+2)*.45,ob=[y*.045+this.mir[0]*.06+Math.sin(T*2.1)*.02*(hab?1:0),Math.sin(T*.61+1)*.018+this.mir[1]*.04+this.nod*.030-g*.05,Math.sin(T*.37)*.012+this.e[7]+this.nod*.010*Math.sin(T*.9)];
    this.yaw+=(ob[0]-this.yaw)*f(4.5);this.pit+=(ob[1]-this.pit)*f(5.5);this.rol+=(ob[2]-this.rol)*f(3.6);
    const P=this.pose,kv=f(this.vel);this.x+=(P.x-this.x)*kv;this.y+=(P.y-this.y)*kv;this.s+=(P.s-this.s)*kv;this.al+=(P.al-this.al)*f(this.vel*1.2);this.osc+=(P.osc-this.osc)*f(6);
    // el pelo llega tarde
    const hx=this.yaw*.9+this.rol*.9+this.x*.0009,hy=this.pit*.7;if(!this.ini){this.ini=1;this.ma.x=hx;this.mb.x=hy;}this.ha=cl(this.ma.paso(hx,dt)-hx,-.22,.22);this.hb=cl(this.mb.paso(hy,dt)-hy,-.16,.16);
    this.re=(Math.sin(T*1.45)*.5+.5);}
}
export class Vivos{
  constructor(cv,D,ruta){this.cv=cv;this.D=D;this.ruta=ruta||(f=>f);this.l=new Map();this.tx=new Map();this.on=false;this.amb={t:[1,1,1,0],rim:[1,.9,.75,.5],rd:[-.006,-.004]};const g=this.g=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:true,powerPreference:'low-power'});if(!g)return;this.ini();cv.addEventListener('webglcontextlost',e=>{e.preventDefault();this.roto=1;});cv.addEventListener('webglcontextrestored',()=>{this.roto=0;this.tx.clear();this.ini();for(const n of this.l.keys())this.trae(n);});}
  ini(){const g=this.g,sh=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(x));return x;};const p=this.p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,VS));g.attachShader(p,sh(g.FRAGMENT_SHADER,FS));g.bindAttribLocation(p,0,'p');g.bindAttribLocation(p,1,'q');g.bindAttribLocation(p,2,'r');g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))console.error(g.getProgramInfoLog(p));this.u={};const n=g.getProgramParameter(p,g.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=g.getActiveUniform(p,i).name;this.u[a.replace('[0]','')]=g.getUniformLocation(p,a);}g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.disable(g.DEPTH_TEST);}
  // malla con los pesos de cabeza, volumen, mechas y pecho
  malla(d){const X=44,Y=58,V=[],I=[];const[cx,cy,rx,ry]=d.head,[nx,ny]=d.neck,L=d.F[2];for(let j=0;j<=Y;j++)for(let i=0;i<=X;i++){const u=i/X,v=j/Y,x=u*d.w,y=v*d.h,dx=(x-cx)/rx,dy=(y-cy)/ry,r=Math.hypot(dx,dy);let hw=ss(1.42,.98,r)*(y>ny?ss(ny+L*(d.nk||.75),ny-L*.1,y):1);const z=Math.sqrt(Math.max(0,1-Math.min(1,r*r)))*.85+.15;let m=0;for(const[a,b,c,k]of d.tips)m=Math.max(m,k*ss(1,0,Math.hypot(x-a,y-b)/c));const p=d.pecho,q=p?ss(1,0,Math.hypot((x-p[0])/p[2],(y-p[1])/p[3])):0;V.push(u,v,hw,z,m,q,x/L*1.7+y/L*1.1,ss(1,.55,v));}
    for(let j=0;j<Y;j++)for(let i=0;i<X;i++){const a=j*(X+1)+i;I.push(a,a+1,a+X+1,a+1,a+X+2,a+X+1);}const g=this.g,o=g.createVertexArray();g.bindVertexArray(o);const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array(V),g.STATIC_DRAW);[[2,0],[4,8],[2,24]].forEach(([n,f],k)=>{g.enableVertexAttribArray(k);g.vertexAttribPointer(k,n,g.FLOAT,false,32,f);});const e=g.createBuffer();g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,e);g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint16Array(I),g.STATIC_DRAW);g.bindVertexArray(null);return{o,n:I.length};}
  trae(n){let t=this.tx.get(n);if(t)return t.pr;const d=this.D[n];if(!d||!this.g)return Promise.resolve(null);t={};t.pr=(async()=>{const im=new Image;im.decoding='async';im.src=this.ruta('v_'+n+'.webp');await im.decode();const g=this.g,x=g.createTexture();g.bindTexture(g.TEXTURE_2D,x);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,im);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);const an=g.getExtension('EXT_texture_filter_anisotropic');an&&g.texParameterf(g.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,4);t.t=x;t.m=this.malla(d);t.u=performance.now();this.poda();return t;})();this.tx.set(n,t);return t.pr;}
  // en el móvil no caben todos a la vez: se sueltan los que llevan más tiempo sin salir
  poda(){const L=[...this.tx].filter(([n,t])=>t.t&&!this.l.has(n)).sort((a,b)=>a[1].u-b[1].u);let q=[...this.tx.values()].filter(t=>t.t).length;while(q>7&&L.length){const[n,t]=L.shift();this.g.deleteTexture(t.t);this.g.deleteVertexArray(t.m.o);this.tx.delete(n);q--;}}
  pon(n){let r=this.l.get(n);{const t=this.tx.get(n);if(t)t.u=performance.now();}if(!r&&this.D[n]){r=new Retrato(n,this.D[n]);this.l.set(n,r);this.trae(n);}return r;}
  quita(n){this.l.delete(n);}
  limpia(){this.l.clear();this.dibuja(0);}
  mide(){const w=innerWidth,h=innerHeight,k=Math.min(devicePixelRatio||1,w*h>9e5?1.6:2.4);if(this.w!==w||this.h!==h||this.k!==k){this.w=w;this.h=h;this.k=k;this.cv.width=Math.round(w*k);this.cv.height=Math.round(h*k);}}
  // x,y: dónde cae la cara en pantalla (0..1) · s: distancia entre ojos en px de pantalla
  dibuja(dt){const g=this.g;if(!g||this.roto)return;const hay=[...this.l.values()].some(r=>r.al>.004||r.pose.al>0);if(!hay&&!this.suc)return;this.mide();this.suc=hay;g.viewport(0,0,this.cv.width,this.cv.height);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);if(!hay)return;g.useProgram(this.p);const u=this.u,A=this.amb;
    for(const r of[...this.l.values()].sort((a,b)=>(a.z||0)-(b.z||0))){r.update(dt);const t=this.tx.get(r.n);if(!t||!t.t||r.al<.004)continue;const d=r.D,L=d.F[2];g.bindVertexArray(t.m.o);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,t.t);g.uniform1i(u.T,0);
      g.uniform4f(u.uN,d.w,d.h,L,0);const s=r.s/L;g.uniform4f(u.uC,d.F[0]-(r.x/s)*r.fl-0,d.F[1]-r.y/s,s,r.fl);g.uniform2f(u.uR,this.w,this.h);
      g.uniform3f(u.uA,r.yaw*r.fl*(d.gi||1),r.pit,r.rol*r.fl);g.uniform4f(u.uG,r.ha*1.1*r.fl,r.hb*.9,.016*r.re,r.ti);g.uniform4f(u.uH,d.neck[0],d.neck[1],0,0);
      g.uniform4f(u.uF,d.F[0],d.F[1],L,d.F[3]);g.uniform1fv(u.E,d.E);g.uniform1fv(u.M,d.M);{const b=r.b*(d.pa??1);g.uniform4f(u.uP,b,b,r.e[3]*(d.mj??.5),d.di??1);};g.uniform4f(u.uQ,r.gx*r.fl*(d.gz??1),r.gy*(d.gz??1),0,0);g.uniform4f(u.uK,-r.e[0]*(d.cj??1),-r.e[1]*(d.cj??1),r.e[6],0);g.uniform4f(u.uB,...d.B);g.uniform4f(u.uM,Math.max(0,r.A)*(d.ab||1),r.e[4]*(d.so??1),r.An,d.la??.14);
      g.uniform3fv(u.uCol,d.C);g.uniform3fv(u.uPa,d.P);g.uniform4f(u.uT,...A.t);g.uniform4f(u.uL,.36,.38,.56,r.osc);g.uniform4f(u.uRim,A.rim[0],A.rim[1],A.rim[2],A.rim[3]*(1-r.osc*.6));g.uniform2f(u.uRd,A.rd[0]*r.fl*L/d.w*4,A.rd[1]*L/d.h*4);
      g.uniform2f(u.uLd,d.ld[0],d.ld[1]);g.uniform1f(u.uAl,Math.min(1,r.al));g.drawElements(g.TRIANGLES,t.m.n,g.UNSIGNED_SHORT,0);}
    g.bindVertexArray(null);}
}
