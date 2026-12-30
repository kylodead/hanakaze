// HANAKAZE · la historia en escenarios grandes: zonas de combate dentro de la ciudad y tramos de carrera entre una y otra
import * as THREE from 'three';import {Ciudad,choque,MAPAS} from './gran.js';import {G as LUZ} from './toon.js';
const V=THREE.Vector3,$=s=>document.querySelector(s),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt)),lerp=(a,b,t)=>a+(b-a)*t;
const RAY=new THREE.Ray(),SG=new THREE.Line3(),BX=new THREE.Box3(),t1=new V(),t2=new V();
// c centro, y altura desde la que se busca el suelo, r radio o b medias medidas, h y f donde aparece Reena, ob obstáculos redondos
export const ARENAS={
 muelle:{c:[-54.4,-40.5],y:2.4,b:[5.7,15],h:[1,8],f:Math.PI},
 muelle_s:{c:[-53.6,53],y:2.4,b:[6.4,7.6],h:[0,4],f:Math.PI},
 plaza:{c:[0,0],y:12,yy:6.5,r:12.4,h:[-8.4,1.2],f:Math.PI/2,ob:[[0,0,5.1]]},
 plaza_e:{c:[19,3.5],y:8.4,b:[6.4,9.4],h:[-2,5],f:Math.PI},
 banos:{c:[3,57.6],y:8.4,b:[11,10],h:[-6,-3],f:Math.PI/2},
 terraza:{c:[50.6,12.5],y:15,b:[10.8,6.8],h:[-7,0],f:Math.PI/2},
 prado:{c:[48.5,-56],y:15,b:[8.3,15],h:[0,9],f:Math.PI},
 huerto:{c:[57.6,36.5],y:15,b:[9.8,6.9],h:[-5,2],f:Math.PI/2},
 aldea_v:{c:[-17.4,72],y:6,r:5,h:[0,1.5],f:Math.PI},
 abadia:{c:[-45,-4.6],y:13,b:[5.1,12.4],h:[0,9],f:Math.PI},
 llano:{c:[0,-55],y:9,r:15.2,h:[0,11],f:Math.PI},
 cielo:{c:[-3,4.6],y:66,r:4,h:[1,0],f:-Math.PI/2}};
const MURO=`varying vec2 u;varying vec3 w;uniform float t,ab;uniform vec3 h,c;uniform float lg;float h1(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
void main(){float d=length(w.xz-h.xz);float k=smoothstep(4.2,.6,d)*smoothstep(1.4,3.4,length(w-cameraPosition))*ab;if(k<.01)discard;float a=0.;for(int i=0;i<3;i++){float fi=float(i);vec2 p=vec2(u.x*lg*(1.4+fi*.5)-t*(1.8+fi*.9),u.y*(5.+fi*2.)+sin(t*.8+u.x*lg*.6+fi)*.5+t*.12*fi);vec2 g=floor(p),f=fract(p)-.5;float r=h1(g+fi*17.);if(r>.52)continue;float an=t*(1.+r*3.)+r*40.;f=mat2(cos(an),-sin(an),sin(an),cos(an))*(f+vec2(r-.26,h1(g*1.7)-.5)*.5);a+=smoothstep(.20,.12,length(f*vec2(1.,1.9)));}
float v=smoothstep(0.,.12,u.y)*smoothstep(1.,.35,u.y);float b=.10+.10*sin(u.y*30.-t*3.+u.x*lg);gl_FragColor=vec4(mix(c*.55,c*1.5,min(a,1.)),(min(a,1.)*.85+b*.55)*v*k);}`;
// deja el combate preparado en un punto de la ciudad
export async function pisa(g,k,seg=0){const A=typeof k==='string'?ARENAS[k]:k,B=(await choque(g.world.P.pl)).b,w=g.world;if(!w.P.gran)return;
  RAY.origin.set(A.c[0],A.y,A.c[1]);RAY.direction.set(0,-1,0);const q=A.yy===undefined?B.raycastFirst(RAY,THREE.DoubleSide):null,y=A.yy??(q?q.point.y:0);
  const h=g.hero,p0=seg?h.p.clone().add(w.org):null;if(seg&&h.yAbs!==undefined)p0.y=h.yAbs;w.marco(A.c[0],y,A.c[1]);w.are=A;w.arek=k;w.R=A.r||Math.hypot(...A.b);w.camR=1e3;w.lz_=0;
  const O=w.org;
  w.choca=(p,r)=>{for(let n=0;n<2;n++){SG.start.set(p.x+O.x,Math.max(0,p.y)+O.y+.42+r,p.z+O.z);SG.end.set(p.x+O.x,Math.max(0,p.y)+O.y+1.35,p.z+O.z);BX.makeEmpty();BX.expandByPoint(SG.start);BX.expandByPoint(SG.end);BX.min.addScalar(-r);BX.max.addScalar(r);let m=0;B.shapecast({intersectsBounds:q=>q.intersectsBox(BX),intersectsTriangle:t=>{const d=t.closestPointToSegment(SG,t1,t2);if(d<r){const v=t2.sub(t1),l=v.length()||1e-6,nx=v.x/l,nz=v.z/l,hl=Math.hypot(nx,nz);if(hl<.25)return;const e=(r-d)*Math.max(hl,.6)/hl,ex=nx*e,ez=nz*e;p.x+=ex;p.z+=ez;m+=Math.abs(ex)+Math.abs(ez);SG.start.x+=ex;SG.start.z+=ez;SG.end.x+=ex;SG.end.z+=ez;}}});if(m<1e-3)break;}for(const o of A.ob||[]){const dx=p.x-o[0],dz=p.z-o[1],l=Math.hypot(dx,dz)||1e-3,m=o[2]+r;if(l<m){p.x+=dx/l*(m-l);p.z+=dz/l*(m-l);}}};
  w.tapa=null;w.vista_=(o,x,y,z)=>{t1.set(x-o.x,y-o.y,z-o.z);const l=t1.length()||1;RAY.origin.set(o.x+O.x,o.y+O.y,o.z+O.z);RAY.direction.copy(t1.divideScalar(l));const q=B.raycastFirst(RAY,THREE.DoubleSide,0,l+.4);return q?Math.max(.16,(q.distance-.35)/l):1;};
  // nadie se queda atascado detrás de la fuente
  w.paso=dt=>{w.luces(h.p,dt);w.lejos(g.cam.position);w.so=(w.so||0)-dt;if(w.so<=0){w.so=.12;RAY.origin.set(h.p.x+O.x,h.p.y+O.y+1.2,h.p.z+O.z);RAY.direction.copy(w.sd);w.sk_=B.raycastFirst(RAY,THREE.DoubleSide,.2,120)?.30:1;}w.sv=damp(w.sv??1,w.sk_,6,dt);const s=w.sc;LUZ.sunCol.value.setRGB(s[0]*w.sv,s[1]*w.sv,s[2]*w.sv);
    for(const o of A.ob||[])for(const e of g.en){if(e.dead||e.gone||e.D||e.sp>0||!['idle','run','walk'].includes(e.st))continue;const dx=e.p.x-o[0],dz=e.p.z-o[1],l=Math.hypot(dx,dz);if(l>o[2]+1.5)continue;const a=Math.atan2(dx,dz),b=Math.atan2(h.p.x-o[0],h.p.z-o[1]),d=wrap(b-a);if(Math.abs(d)<.5)continue;const n=a+Math.sign(d)*2.5*dt/l;e.p.x=o[0]+Math.sin(n)*l;e.p.z=o[1]+Math.cos(n)*l;}
    if(w.muro){const m=w.muro.material.uniforms;m.t.value+=dt;m.h.value.copy(h.p);m.ab.value=damp(m.ab.value,g.state==='play'&&!g.pas?1:0,3,dt);w.muro.visible=m.ab.value>.02;}};
  if(w.muro){g.s.remove(w.muro);w.muro.geometry.dispose();w.muro.material.dispose();}
  {let ge,lg;if(A.b){const a=A.b[0]+.3,b=A.b[1]+.3,P=[],U=[],I=[],C=[[-a,-b],[a,-b],[a,b],[-a,b],[-a,-b]];let s=0;lg=4*(a+b);C.forEach(([x,z],i)=>{if(i)s+=Math.hypot(x-C[i-1][0],z-C[i-1][1]);P.push(x,0,z,x,3.2,z);U.push(s/lg,0,s/lg,1);if(i)I.push(i*2-2,i*2-1,i*2,i*2-1,i*2+1,i*2);});ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(P,3));ge.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));ge.setIndex(I);}else{ge=new THREE.CylinderGeometry(A.r+.3,A.r+.3,3.2,72,1,true);ge.translate(0,1.6,0);lg=6.283*A.r;}
    const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{t:{value:0},ab:{value:0},h:{value:new V()},lg:{value:lg},c:{value:new V(1.0,.50,.66)}},vertexShader:'varying vec2 u;varying vec3 w;void main(){u=uv;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:MURO});m.toneMapped=false;m.name='luz';w.muro=new THREE.Mesh(ge,m);w.muro.renderOrder=6;w.muro.frustumCulled=false;g.s.add(w.muro);}
  if(p0){h.p.set(p0.x-O.x,0,p0.z-O.z);w.lim(h.p,.5);w.choca(h.p,.34);}else{h.p.set(A.h[0],0,A.h[1]);h.f=A.f;h.a.root.rotation.y=A.f;g.yaw=A.f+Math.PI;}
  h.y=0;g.cp.set(h.p.x,1.2,h.p.z);g.ck=1;g._tk=null;}
// un tramo a la carrera por la ciudad: rastro de pétalos, saltos, corrientes y, si toca, alguien a quien alcanzar
export class Tramo extends Ciudad{
  constructor(g,o){super(g);this.o=o;this.i=0;}
  async entra(){const k=this.k=this.g.world.P.pl;this.M=MAPAS[k];this.z={n:this.M.n};this.c=await choque(k);this.gen=[];const D=this.g.G.cd||{};this.G={v:D.v||{},s:new Proxy({},{get:()=>1,ownKeys:()=>[]}),c:{}};if(this.o.presa)this.pa=await this.g.gente.trae(this.o.presa.id);}
  recuerda(){}
  pinta(){const e=$('#pas');if(!e)return;e.innerHTML='<b></b><span></span><em></em>';e.children[0].textContent=this.o.txt;this._on=null;}
  async sitios(){}
  monta(){const o=this.o;this.vt=[];this.ar=[];this.hu={};this.hoy={c:{}};this.dice={};this.viento();this.alas();this.mapa();
    this.ps=o.ruta.map(q=>{const p=new V(q[0],0,q[1]);p.y=q[2]!==undefined&&q[3]?q[2]:this.suelo(q[0],q[1],q[2]??1e3);return p;});
    this.fa=this.faro();this.or=[];
    // ascuas por el camino
    for(const[x,z,y]of o.asc||[]){const p=new V(x,this.suelo(x,z,y??1e3)+1,z),m=this.flor();m.scale.setScalar(.62);m.position.copy(p);this.g.s.add(m);this.lz.push(m);this.or.push({p,m,f:Math.random()*6});}
    if(o.presa){this.pr={L:o.presa.ruta.map(q=>new V(q[0],this.suelo(q[0],q[1],q[2]??1e3),q[1])),i:0,p:new V(),v:0,y:0,f:0,di:0};this.pr.p.copy(this.pr.L[0]);}}
  faro(){const g=new THREE.Group(),ma=(fs)=>{const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{t:LUZ.time},vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float t;'+fs});m.toneMapped=false;m.name='luz';return m;};
    const a=new THREE.Mesh(new THREE.CylinderGeometry(.9,1.15,16,28,1,true),ma('void main(){float y=u.y*.5+.5;float n=.6+.4*sin(u.x*30.+t*2.+y*8.);gl_FragColor=vec4(vec3(1.5,.62,.80)*pow(1.-y,2.2)*.40*n,1.);}'));a.position.y=8;g.add(a);const b=new THREE.Mesh(new THREE.PlaneGeometry(3.6,3.6),ma('void main(){float r=length(u);float a=atan(u.y,u.x)+t*.5;float p=.62+.20*abs(cos(a*2.5));float k=smoothstep(.05,.0,abs(r-p))+smoothstep(p,.0,r)*.22+smoothstep(.03,.0,abs(r-.93))*.7;gl_FragColor=vec4(vec3(1.6,.66,.84)*k,1.);}'));b.rotation.x=-Math.PI/2;b.position.y=.08;g.add(b);g.children.forEach(c=>{c.frustumCulled=false;c.renderOrder=6;});this.g.s.add(g);this.fg_=g;return g;}
  inicia(){const g=this.g,h=g.hero,o=this.o,w=g.world;const s=o.sale,A=w.are;let x,z,y,f;if(s){[x,z,y,f]=s;}else{x=h.p.x+w.org.x;z=h.p.z+w.org.z;y=w.org.y+2;f=h.f;}w.marco(0,0,0);w.are=null;w.paso=null;w.vista_=null;w.choca=()=>{};if(w.muro)w.muro.visible=false;
    super.inicia();document.body.classList.add('tramo');{const b=$('.ab[data-a=fij]');b&&b.setAttribute('aria-label','Ayuda: que te lleve el viento');}this.pon(x,z,y,f);this.seg=[x,z,h.p.y+1.2,f];$('#mpa')&&($('#mpa').style.display='');this.pon_i(0);if(this.pa){const a=this.pa;a.root.position.copy(this.pr.p);a.root.visible=true;a.rootK=0;a.play('run',{fade:0,force:true,speed:1.1});}}
  pon_i(i){this.i=i;const p=this.ps[i];this.fa.visible=!!p&&!this.pr;if(p)this.fa.position.copy(p);}
  dibuja(){super.dibuja();const q=this.pr?this.pr.p:this.ps[this.i];if(!q)return;const x=this.mc.getContext('2d'),S=264,z=2.6,p=this.g.hero.p;let a=(q.x-p.x)*z,b=(q.z-p.z)*z;const l=Math.hypot(a,b),M=S/2-16;if(l>M){a*=M/l;b*=M/l;}x.fillStyle='#ff9ab8';x.strokeStyle='#fff';x.lineWidth=3;x.beginPath();x.arc(S/2+a,S/2+b,9,0,7);x.fill();x.stroke();}
  // hacia dónde tira el rastro ahora
  meta(){return this.pr?this.pr.p:this.ps[this.i];}
  update(dt){super.update(dt);const g=this.g,h=g.hero,p=h.p,o=this.o;g.world.luces(p,dt);if(g.state!=='play'||this.acabado)return;
    if(this.pr)this.huye(dt);else{for(let i=this.ps.length-1;i>=this.i;i--){const q=this.ps[i],R=i===this.ps.length-1?(o.rf||2.2):4.6;if(Math.hypot(q.x-p.x,q.z-p.z)<R&&Math.abs(q.y-p.y)<(i===this.ps.length-1?2.4:5)){if(i===this.ps.length-1&&this.air)break;g.sfx.nota(i%5);g.sp.emit(q.clone().setY(q.y+1),34,{sp:4,up:2,c:[1.7,.8,1.],s:.05,life:.8,grav:-.3});if(o.dice&&o.dice[i])this.habla_(o.dice[i]);if(i===this.ps.length-1){this.llega();return;}this.pon_i(i+1);break;}}}
    // si te caes de lo alto, el viento te devuelve a la última roca
    if(o.cae&&this.i>0&&!this.oc&&p.y<this.ps[this.i-1].y-o.cae){this.aviso('El viento no te suelta');this.lleva(this.ps[this.i-1]);return;}
    // la tierra tiembla: algo enorme viene detrás
    if(o.tiembla){this.te=(this.te??1.5)-dt;if(this.te<=0){this.te=.95+Math.random()*.4;g.shake=.42;g.sfx.noise(.5,140,50,.9,.55);g.mando.vibra(.5,120);for(let k=0;k<2;k++){const a=Math.random()*6.283,r=3+Math.random()*7,x=p.x+Math.sin(a)*r+this.v.x*.6,z=p.z+Math.cos(a)*r+this.v.z*.6,y=this.suelo(x,z,p.y+9);g.rg.add('ring',new V(x,y+.08,z),{s:3.4,d:.6,c:'#ffb070',flat:true});g.sp.emit(new V(x,y+.1,z),36,{sp:4.5,up:6,c:[.85,.66,.48],s:.09,life:.9,grav:9});}}}
    const q=this.meta();if(!q)return;const d=q.distanceTo(p);if(this._pd!==this.perdida()){this._pd=this.perdida();document.body.classList.toggle('perd',this._pd);}if(this.bi!==this.i||d<(this.bd??1e9)-1){this.bd=this.bi!==this.i?d:Math.min(d,this.bd??1e9);this.bi=this.i;this.tb=0;}else this.tb=(this.tb||0)+dt;const n=(this.pr||this.ps.length<2?'':`${this.i+1} de ${this.ps.length}, a `)+Math.max(0,Math.round(d-1))+' m';if(this._on!==n){this._on=n;const s=$('#pas span');if(s)s.textContent=n;}this.marca_(q,d);
    // rastro: una hebra de pétalos que sale de ti hacia el sitio
    this.ra=(this.ra||0)-dt;if(this.ra<=0){this.ra=.055;const k=((this.t*.55)%1),l=Math.min(d,15);t1.set(q.x-p.x,q.y-p.y,q.z-p.z).multiplyScalar(l/Math.max(d,.1)*k);const y=p.y+1.1+t1.y+Math.sin(k*3.14)*.9;g.sp.emit(new V(p.x+t1.x+Math.sin(this.t*5)*.25,y,p.z+t1.z+Math.cos(this.t*5)*.25),2,{sp:.35,up:.2,c:[1.6,.72,.92],s:.045,life:.75,grav:-.12,r:.12});}
    for(const e of this.or){if(e.ido)continue;e.m.rotation.y=this.t*1.2+e.f;e.m.position.y=e.p.y+Math.sin(this.t*1.8+e.f)*.1;if(e.p.distanceTo(t1.set(p.x,p.y+1,p.z))<1.5){e.ido=1;e.m.visible=false;g.emx=g.emx||0;this.gana_(4);g.sfx.nota(2);g.sp.emit(e.p.clone(),24,{sp:3,up:1,c:[1.7,.9,.7],s:.045,life:.7});}}}
  // marca en pantalla: dónde está el sitio aunque quede a tu espalda o detrás de una casa
  marca_(q,d){const g=this.g;let e=this.mk;if(!e){e=this.mk=document.createElement('div');e.className='mk'+(this.pr?' pre':' tra');e.innerHTML='<i></i>';$('#nums').append(e);}const v=t2.set(q.x,q.y+(this.pr?2.15:1.9),q.z).project(g.cam);let x=v.x,y=v.y;const f=v.z>1||Math.abs(x)>.9||Math.abs(y)>.8;if(v.z>1){x=-x;y=-.7;}x=cl(x,-.9,.9);y=cl(y,-.70,.74);e.style.transform=`translate(${(x*.5+.5)*g.w}px,${(-y*.5+.5)*g.h}px)`;e.classList.toggle('lej',f);e.style.opacity=d<2?.3:1;}
  habla_(q){const g=this.g,[w,t,m]=q;g.say(w,t);g.voz.calla&&0;g.voz.di&&g.voz.on&&g.voz.di(w,t);}
  // la que huye: tejados, saltos y burlas; si te quedas atrás, te espera
  huye(dt){const g=this.g,h=g.hero,P=this.pr,a=this.pa,L=P.L,O=this.o.presa;const d=P.p.distanceTo(h.p);let q=L[P.i+1];if(P.i>=(O.fin??L.length-2)&&d<2.4&&!this.air||!q&&d<2.2){g.sfx.nota(4);this.llega();return;}
    if(!q){a.play('idle',{fade:.25});P.f=Math.atan2(h.p.x-P.p.x,h.p.z-P.p.z);}
    else{if(d<1.7&&!(P.bo>0)&&P.i>0){P.bo=1.7;P.to=(P.to||0)+1;g.sfx.nota(3);g.sfx.swing();g.sp.emit(t1.copy(P.p).setY(P.p.y+1).clone(),30,{sp:4,up:1,c:[.8,1.7,.9],s:.05,life:.7});this.gana_(6);const t=(O.toca||[])[P.to-1];if(t){P.di=5;this.habla_([O.quien,t]);}}P.bo=(P.bo||0)-dt;const v=P.bo>0?12.5:d>17?0:lerp(O.v||7.6,(O.v||7.6)*.62,cl((d-5)/12));P.v=damp(P.v,v,P.bo>0?9:4,dt);const b=L[P.i],sl=Math.hypot(q.x-b.x,q.z-b.z)||1,al=Math.abs(q.y-b.y)>.7;let l=Math.hypot(q.x-P.p.x,q.z-P.p.z);const s=Math.min(l,(al&&P.v<4.5&&l<sl-.2?4.5:P.v)*dt);if(l>.01){P.p.x+=(q.x-P.p.x)/l*s;P.p.z+=(q.z-P.p.z)/l*s;P.f=Math.atan2(q.x-b.x,q.z-b.z);}l=Math.hypot(q.x-P.p.x,q.z-P.p.z);const k=1-cl(l/sl);
      if(al){P.p.y=lerp(b.y,q.y,k)+Math.sin(k*3.1416)*Math.max(1.1,(q.y>b.y?.9:.5)*Math.abs(q.y-b.y)*.35+.8);a.play('x_aire',{fade:.12});}else{const y=this.suelo(P.p.x,P.p.z,P.p.y+1.4);P.p.y=Math.abs(y-P.p.y)<1.3?damp(P.p.y,y,18,dt):lerp(b.y,q.y,k);a.play(P.v>1.5?'run':'idle',{fade:.18,speed:P.v>1.5?P.v/6:1});}
      if(P.v<1.5&&!al)P.f=Math.atan2(h.p.x-P.p.x,h.p.z-P.p.z);if(l<.15)P.i++;
      if(Math.random()<.35&&P.v>2)g.sp.emit(t1.set(P.p.x,P.p.y+.9,P.p.z).clone(),1,{sp:.4,up:.2,c:[.7,1.5,.8],s:.04,life:.9,grav:-.1});}
    P.di-=dt;if(P.di<=0&&(d>16||P.i>(P.ud??-1)+1)&&O.voces){P.di=6.5;P.ud=P.i;P.n=((P.n??-1)+1);const t=O.voces[P.n];if(t)this.habla_([O.quien,t]);}
    a.root.position.copy(P.p);a.root.rotation.y+=wrap(P.f-a.root.rotation.y)*(1-Math.exp(-10*dt));}
  texto(o){return o.t==='pie'?'El viento te lleva hasta allí':super.texto(o);}
  llega(){this.acabado=1;if(this.mk)this.mk.style.opacity=0;const g=this.g,h=g.hero;g.sfx.cofre&&g.sfx.nota(3);this.v.set(0,0,0);h.st='idle';h.go('idle',{fade:.25});this.fa.visible=false;const f=this.o.res;setTimeout(()=>f&&f(),g.fast?1:420);}
  // si te pierdes, el viento te lleva: nadie se queda atascado
  perdida(){return !this.pr&&(this.tb||0)>18;}
  async lleva(a){const g=this.g,q=a||this.ps[this.i];if(!q||this.oc)return;this.oc=1;$('#fade').classList.add('on');await g.wait(420);if(!this.vivo)return;const p=g.hero.p,d=Math.hypot(q.x-p.x,q.z-p.z)||1;this.pon(q.x,q.z,q.y+1.6,Math.atan2(q.x-p.x,q.z-p.z));this.y=g.hero.p.y;this.tb=0;await g.wait(140);$('#fade').classList.remove('on');this.oc=0;}
  act(a){if(this.acabado)return;if(a==='fij'){if(this.perdida())this.lleva();return;}if(a==='fra'||a==='gua')return;if(a==='atk'||a==='pes'){if(this.air)this.salta();return;}super.act(a);}
  fin(){const g=this.g,h=g.hero,w=g.world;h.yAbs=undefined;const P=h.p.clone();super.fin();document.body.classList.remove('tramo','perd');h.p.copy(P);h.yAbs=P.y;if(this.mk){this.mk.remove();this.mk=null;}if(this.fg_){g.s.remove(this.fg_);this.fg_.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();}});}if(this.pa)this.pa.root.visible=false;g.pt_=0;}
}
