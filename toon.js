// HANAKAZE · sombreado anime (NPR): rampa de dos tonos, sombra de cara, anillo de pelo, metal estilizado, borde de luz y contorno
import * as THREE from 'three';
export const G={ // luz compartida por todos los materiales
  sunDir:{value:new THREE.Vector3(.4,.75,.55).normalize()},sunCol:{value:new THREE.Color(1.12,1.04,.96)},
  amb:{value:new THREE.Color(.62,.6,.78)},rimCol:{value:new THREE.Color(1.0,.72,.5)},time:{value:0},
  skyT:{value:new THREE.Color('#8fa6e8')},skyH:{value:new THREE.Color('#ffc9a0')},skyG:{value:new THREE.Color('#2a2440')},outline:{value:1},moja:{value:0},mira:{value:new THREE.Vector3(0,-999,0)},bra:{value:new THREE.Vector4(0,-99,0,0)},env:{value:null},envK:{value:0},fire:{value:Array.from({length:7},()=>new THREE.Vector4(0,-50,0,0))},fireK:{value:0}
};
const KIND={skin:0,face:1,hair:2,cloth:3,metal:4,eye:5,leather:6,ai:7,hairai:8,art:9,arthair:10,pbr:11,piel:12,ojo:13,boca:14,pelo:15,cara:16,melena:17,faz:18,ojos:19,ilus:20,acero:21};
const VERT=`
#include <common>
#include <skinning_pars_vertex>
#include <morphtarget_pars_vertex>
#include <shadowmap_pars_vertex>
#include <fog_pars_vertex>
uniform mat4 rest;uniform float zb;
#if KIND==18
uniform vec3 sunDir;
#endif
varying vec2 vUv;varying vec3 vN;varying vec3 vW;varying vec4 vC;varying vec3 vL;
#ifdef FIEL
varying vec3 vM;
#endif

#ifdef BES
varying vec3 vNr;
#endif
#if KIND==17
varying vec3 vT;
#endif
#ifdef USE_COLOR_ALPHA
#endif
void main(){
  vUv=uv;vC=vec4(1.0);
  #ifdef BES
  vNr=normal;
  #endif
  #if defined(USE_COLOR_ALPHA)
  vC=color;
  #endif
  #include <beginnormal_vertex>
  #include <morphinstance_vertex>
  #include <morphnormal_vertex>
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <defaultnormal_vertex>
  #include <begin_vertex>
  #include <morphtarget_vertex>
  #if KIND==15||KIND==16
  vL=(rest*vec4(position,1.)).xyz;
  #else
  vL=position;
  #endif
  #ifdef FIEL
  vM=(rest*vec4(position,1.)).xyz;
  #endif
  #include <skinning_vertex>
  #include <project_vertex>
  if(zb>0.){vec4 q=projectionMatrix*vec4(mvPosition.xyz*(1.-zb/max(-mvPosition.z,.2)),1.);gl_Position.z=q.z/q.w*gl_Position.w;}
  #include <worldpos_vertex>
  vec4 wp=modelMatrix*vec4(transformed,1.0);vW=wp.xyz;
  vN=normalize((vec4(transformedNormal,0.0)*viewMatrix).xyz);
  #if KIND==17
  {vec2 q=vC.ba*2.-1.;vec3 t=vec3(q,1.-abs(q.x)-abs(q.y));if(t.z<0.)t.xy=(1.-abs(t.yx))*vec2(t.x>=0.?1.:-1.,t.y>=0.?1.:-1.);
  #ifdef USE_SKINNING
  t=(skinMatrix*vec4(t,0.)).xyz;
  #endif
  vT=normalize(mat3(modelMatrix)*t);}
  #endif
  #if KIND==18
  worldPosition.xyz+=sunDir*.10;
  #endif
  #include <shadowmap_vertex>
  #include <fog_vertex>
}`;
const FRAG=`
#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
#include <fog_pars_fragment>
uniform sampler2D map;
#if KIND==7
uniform sampler2D mrm;
#endif
#if KIND==11||KIND==12||KIND==20||KIND==21
uniform sampler2D nmp;
#endif
#if KIND==13
uniform vec4 gaze;
#endif
uniform float fill,luz;uniform vec3 tint,shade,emis;uniform float emisK,flash,dissolve,roto,time,rimK,specK,opacity,alphaCut;uniform vec3 flashCol,disCol;uniform vec2 rY;
#ifdef BES
uniform vec3 tint2;uniform float uS,brK;
#endif
#if KIND==20
uniform vec3 tA,tB;uniform float tK;
#endif
#ifdef FIEL
uniform float her;uniform sampler2D hdt;
uniform vec4 arM;            // medias: tipo, altura, liga · patrón de la ropa interior
uniform vec3 mdA,mdB,riA,riB,taC;uniform float taT;
#endif
#ifdef IRC
uniform vec3 irC;uniform float irK;
#endif
uniform float moja,fo;
uniform vec3 sunDir,sunCol,amb,rimCol,skyT,skyH,skyG;uniform mat4 headInv,modelRot;uniform samplerCube env;uniform float envK,fireK;uniform vec4 fire[7];
varying vec2 vUv;varying vec3 vN;varying vec3 vW;varying vec4 vC;varying vec3 vL;
#ifdef FIEL
varying vec3 vM;
#endif

#ifdef BES
varying vec3 vNr;
#endif
#if KIND==17
varying vec3 vT;
#endif
// piel de adulta: la luz se cuela por el borde de la sombra
vec3 rostroC(vec3 base,vec3 N,float nd,float nh,float nv,float s0,vec3 lit,vec3 amb,vec3 rc){
  // piel de ilustración: zona de luz limpia, sombra corta y cálida que nunca se ensucia
  vec3 d=smoothstep(vec3(-.50,-.36,-.34),vec3(.34,.42,.44),vec3(nd))*mix(vec3(.50,.42,.42),vec3(1.),s0);float lm=dot(lit,vec3(.35,.45,.20)),am=dot(amb,vec3(.33));vec3 lt=mix(vec3(lm),lit,.42);vec3 am3=mix(vec3(am)*vec3(1.12,.98,.95),amb,.36);
  vec3 c=base*(lt*d*(.60+.10*clamp(nd,0.,1.))+am3*(.60+.12*N.y)+.02);c+=base*vec3(.075,.014,.004)*lm*d.r*(1.-d.g);
  c+=lt*(pow(nh,16.)*.040+pow(nh,70.)*.035)*d.g;c+=(am3*.55+rc*.12)*pow(1.-nv,3.2)*.55*base;return c;}
vec3 pielC(vec3 base,vec3 N,float nd,float nh,float nv,float s0,vec3 lit,vec3 amb,vec3 rc,float ao){vec3 d=smoothstep(vec3(-.55,-.34,-.30),vec3(.70,.76,.78),vec3(nd));d*=mix(vec3(.66,.52,.49),vec3(1.),s0);float lm=dot(lit,vec3(.35,.45,.20));vec3 lt=mix(vec3(lm),lit,.55);amb=mix(vec3(dot(amb,vec3(.33)))*vec3(1.10,.98,.94),amb,.45);vec3 c=base*(lt*d*.75+amb*(.50+.18*N.y)*ao+.015);c+=base*vec3(.085,.014,.0)*lm*(1.-d.g)*d.r;c+=lt*(pow(nh,14.)*.050+pow(nh,60.)*.045)*d.g;c+=(amb*.55+rc*.10)*pow(1.-nv,3.5)*.55*base;return c*mix(.62,1.,ao);}
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
#ifdef FIEL
mat2 r2(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float flor(vec2 p,float r,float n){float a=atan(p.y,p.x),l=length(p);float k=r*(.62+.38*abs(cos(a*n*.5)));float d=smoothstep(k,k*.90,l);d*=.55+.45*smoothstep(.0,.16,abs(sin(a*n*.5)));d*=smoothstep(r*.10,r*.17,l);return max(d,smoothstep(r*.13,r*.09,l));}
float cora(vec2 p){p.y-=.12;p.x=abs(p.x);float a=length(p-vec2(.25,.12))-.27;vec2 q=p-vec2(0.,-.42);float b=dot(q,normalize(vec2(.80,-.62)))-.0;return smoothstep(.03,-.03,min(a,max(b,p.y-.16)));}
float estr(vec2 p,float r){float a=atan(p.x,p.y);float k=cos(floor(.5+a*5./6.2832)*6.2832/5.-a)*length(p);float m=mod(a+.6283,1.2566)-.6283;float d=length(p)*cos(abs(m)-.6283)/cos(.6283);return smoothstep(r,r*.90,d*.62+k*.38);}
// dibujos de tela: 1 satén 2 encaje 3 rayas 4 lunares 5 corazones 6 cuadros 7 flores 8 leopardo 9 escamas 10 estrellas 11 cuero 12 oro 13 punto 14 degradado
vec4 tela(float t,vec3 q,vec3 A,vec3 B){vec2 p=vec2(atan(q.x,q.z+.02)*.115,q.y);float k=0.,gl=.12;vec2 c;
  if(t<1.5){gl=.75;}
  else if(t<2.5){p*=34.;c=fract(p)-.5;vec2 c2=fract(p+.5)-.5;k=max(flor(c,.46,5.),flor(c2,.30,6.));float m=smoothstep(.08,.03,abs(length(c)-.49));k=max(k,m*.8);gl=.06;}
  else if(t<3.5)k=smoothstep(.46,.54,abs(fract(p.y*52.)-.5)*2.);
  else if(t<4.5){p*=38.;p.x+=.5*step(1.,mod(p.y,2.));k=smoothstep(.27,.22,length(fract(p)-.5));}
  else if(t<5.5){p*=26.;p.x+=.5*step(1.,mod(p.y,2.));k=cora((fract(p)-.5)*1.5);}
  else if(t<6.5){vec2 f=abs(fract(p*22.)-.5)*2.;k=(step(.5,f.x)+step(.5,f.y))*.42;k=max(k,max(smoothstep(.10,.05,f.x),smoothstep(.10,.05,f.y))*.85);}
  else if(t<7.5){p*=20.;vec2 i=floor(p);vec2 o=vec2(h21(i),h21(i+7.3))-.5;k=flor(r2(h21(i+3.)*6.)*(fract(p)-.5-o*.3),.33,5.);}
  else if(t<8.5){p*=34.;vec2 i=floor(p);float m=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(float(x),float(y));vec2 o=vec2(h21(i+g),h21(i+g+4.7));m=min(m,length(g+o*.7+.15-fract(p)));}k=smoothstep(.40,.34,m)*smoothstep(.17,.24,m);k=max(k,smoothstep(.17,.24,m)*0.);}
  else if(t<9.5){p*=vec2(34.,30.);p.x+=.5*step(1.,mod(p.y,2.));vec2 f=fract(p)-vec2(.5,1.);k=smoothstep(.62,.98,length(f*vec2(1.25,1.)));gl=.7;}
  else if(t<10.5){p*=22.;vec2 i=floor(p);k=estr(r2(h21(i)*3.)*(fract(p)-.5),.26);}
  else if(t<11.5){k=vn(p*190.)*.35;gl=.85;}
  else if(t<12.5){k=vn(p*60.)*.2;gl=1.;}
  else if(t<13.5){vec2 f=fract(p*vec2(70.,60.));k=smoothstep(.2,.8,abs(f.x-.5)*2.*(.6+.4*sin(f.y*6.28+f.x*3.)))*.7;gl=.02;}
  else {k=smoothstep(-.12,.10,q.y-(q.y>1.05?1.24:.94));gl=.35;}
  return vec4(mix(A,B,clamp(k,0.,1.)),gl);}
// medias: devuelve color y cuánto tapan. 1 opacas 2 finas 3 rejilla 4 a rayas 5 encaje 6 plumeti 7 costura 8 rotas 9 escamas 10 noche
// sujetador cosido sobre el cuerpo: copas, escote en pico, banda y tirantes
vec2 suje(vec3 q){float x=abs(q.x),y=q.y,w=.0011;vec2 p=vec2(x-.0615,y-1.3045);float cup=(1.-length(p/vec2(.0605,.0585)))*.058,esc=(1.2855+(x-.012)*1.13-y)*.66,d=min(cup,esc);if(q.z<.0)d=-1.;
  float hi=1.2660+.050*smoothstep(.070,.135,x)*step(0.,q.z)+.018*smoothstep(.11,.03,x)*step(q.z,0.);float ban=min(hi-y,y-(1.2440));d=max(d,ban);
  float ti=.0062-abs(x-mix(.0700+(y-1.27)*.10,.0880-(y-1.37)*.06,smoothstep(-.035,.045,q.z)));if(y>(q.z>0.?1.352:1.262)&&x<.12)d=max(d,ti);return vec2(smoothstep(-w,w,d),d);}
vec4 media(float t,vec3 q,float top,float nv,vec3 A,vec3 B){if(q.y>top)return vec4(0.);float sx=sign(q.x),cx=mix(.088,.112,smoothstep(.1,.8,q.y));vec2 d=vec2(q.x-sx*cx,q.z);float an=atan(d.x*sx,d.y);vec2 p=vec2(an*.066,q.y);float fi=.40+.52*pow(1.-nv,1.3);vec4 o=vec4(A,1.);
  float ba=smoothstep(top-.052,top-.046,q.y);
  if(t<1.5){o.a=.97;}
  else if(t<2.5)o.a=fi;
  else if(t<3.5){vec2 r=vec2(p.x+p.y,p.x-p.y)*44.;vec2 f=abs(fract(r)-.5);o.a=max(smoothstep(.40,.46,max(f.x,f.y)),.10);}
  else if(t<4.5){o.rgb=mix(A,B,step(.5,fract(p.y*17.)));o.a=.97;}
  else if(t<5.5){o.a=fi;ba=smoothstep(top-.105,top-.095,q.y);vec2 c=fract(p*vec2(38.,34.))-.5;float k=max(flor(c,.47,5.),flor(fract(p*vec2(38.,34.)+.5)-.5,.26,6.));o.a=mix(o.a,.35+.65*k,ba);ba=0.;}
  else if(t<6.5){p*=30.;p.x+=.5*step(1.,mod(p.y,2.));o.a=max(fi*.75,smoothstep(.17,.13,length(fract(p)-.5)));}
  else if(t<7.5){float s=smoothstep(.055,.035,abs(abs(an)-3.1416));o.a=max(fi*.85,s);}
  else if(t<8.5){float n=vn(p*vec2(30.,16.)+sx*3.)*.65+vn(p*vec2(80.,30.))*.35;o.a=.97*smoothstep(.63,.57,n);o.rgb=mix(A,A*.35,smoothstep(.50,.58,n));}
  else if(t<9.5){p*=vec2(40.,34.);p.x+=.5*step(1.,mod(p.y,2.));float l=length((fract(p)-vec2(.5,1.))*vec2(1.25,1.));o.rgb=mix(A,B,smoothstep(.55,1.,l));o.a=.97;}
  else {vec2 i=floor(p*46.);float h=h21(i+sx*9.);o.rgb=mix(A,B,smoothstep(top,.05,q.y));o.rgb+=step(.90,h)*estr(fract(p*46.)-.5,.20)*vec3(1.2);o.a=.96;}
  o.rgb=mix(o.rgb,t<4.5&&t>3.5?A:A*.62,ba);o.a=max(o.a,ba*.98);return o;}
float curva(vec2 p,float a,float f){return abs(p.x-sin(p.y*f)*a);}
// tatuajes: 1 rosa en el muslo 2 enredadera en la cadera 3 estrellas 4 runas del vientre 5 alas en la espalda 6 llama 7 cinta en el muslo 8 constelación
float tatu(float t,vec3 q){float k=0.;
  if(t<1.5){if(q.x>0.&&q.z>-.02){vec2 p=vec2((q.x-.125)+(.10-q.z)*.55,q.y-.70);k=flor(p,.052,5.);k=max(k,flor(p,.030,5.)*.0);p-=vec2(-.012,-.085);k=max(k,smoothstep(.0035,.0018,curva(p,.012,40.))*step(abs(p.y),.055));k=max(k,flor(p-vec2(.022,.01),.017,2.));}}
  else if(t<2.5){vec2 p=vec2(atan(q.x,q.z)*.13,q.y);if(q.x<-.03&&p.y>.86&&p.y<1.20){vec2 w=p-vec2(-.205,1.02);k=smoothstep(.0035,.0018,curva(w,.016,34.));vec2 c=w;c.y=mod(w.y+.02,.046)-.023;float ii=floor((w.y+.02)/.046);c.x-=sin(w.y*34.)*.016+(mod(ii,2.)<1.?.014:-.014);k=max(k,flor(c,.013,3.));}}
  else if(t<3.5){vec2 p=vec2(q.x,q.y);if(q.z>0.&&q.y>.98&&q.y<1.42){for(int i=0;i<7;i++){float f=float(i);vec2 c=vec2(.075+.030*sin(f*2.1),1.015+.040*f+.01*sin(f*4.));k=max(k,estr(p-c,.006+.0045*fract(f*.618)));}}}
  else if(t<4.5){vec2 p=vec2(abs(q.x),q.y-.985);if(q.z>0.){float l=length(p*vec2(1.,1.15));k=smoothstep(.0028,.0014,abs(l-.040))*step(-.02,p.y)+smoothstep(.0028,.0014,curva(p.yx*vec2(1.,1.)-vec2(-.018,0.),.010,52.))*step(p.x,.075);k=max(k,cora(vec2(q.x,q.y-.990)*24.));k=max(k,flor(p-vec2(.082,-.012),.012,3.));}}
  else if(t<5.5){vec2 p=vec2(abs(q.x)-.018,q.y-1.30);if(q.z<-.02&&p.y>-.16&&p.y<.13){for(int i=0;i<6;i++){float f=float(i);vec2 c=r2(-.55-.20*f)*(p-vec2(.0,.045-.018*f));float L=.115-.012*f;float e=length((c-vec2(L*.5,0.))/vec2(L*.5,.0095));k=max(k,smoothstep(1.,.82,e)*(.35+.65*smoothstep(.35,.60,e)));}}}
  else if(t<6.5){vec2 p=vec2(q.x+.118,q.y-.74);if(q.x<0.&&q.z>-.04){p.x+=(.09-q.z)*.35;float h=(p.y+.09)/.19;float w=.034*(1.-h)*smoothstep(-.02,.22,h);float b=abs(p.x-sin(h*9.)*.010*h)-w;k=smoothstep(.0012,-.0012,b)*step(0.,h)*step(h,1.);float w2=w*.5;k*=smoothstep(-.001,.0012,abs(p.x-sin(h*9.+.6)*.006*h)-w2*.62+h*.012);}}
  else if(t<7.5){if(q.x<0.){float y=q.y-.735;k=smoothstep(.0022,.0010,abs(abs(y)-.013));float a=atan(q.x+.105,q.z)*.075;vec2 c=vec2(mod(a,.024)-.012,y);k=max(k,cora(c*62.));if(q.z>0.){vec2 l=vec2(q.x+.10,y+.030);k=max(k,smoothstep(.0022,.0010,abs(length(vec2(abs(l.x)-.014,l.y-.018))-.013)));}}}
  else {vec2 p=vec2(q.x-.03,q.y-1.05);if(q.z<-.02){vec2 a=vec2(-.06,-.02);for(int i=0;i<6;i++){float f=float(i);vec2 b=vec2(-.06+.030*(f+1.),.045*sin(f*2.4+.6));vec2 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);k=max(k,smoothstep(.0016,.0008,length(pa-ba*h))*.7);k=max(k,estr(p-b,.0085));a=b;}}}
  return clamp(k,0.,1.);}
#endif
vec3 envc(vec3 r){float y=r.y;vec3 c=mix(skyH,skyT,smoothstep(.02,.7,y));c=mix(c,skyG,smoothstep(.02,-.25,y));if(envK>0.)c=mix(c,textureLod(env,r,1.6).rgb*1.5+.10,.80*envK);return c;}
#ifdef TAPA
uniform vec3 mira;
#endif
void main(){
#ifdef TAPA
{vec3 a=mira-cameraPosition;float L_=length(a);a/=L_;vec3 r=vW-cameraPosition;float s=dot(r,a),q=length(r-a*s)*L_/max(s,.35);float k=(1.-smoothstep(.75,1.9,q))*step(0.,s)*step(s,L_-.45);if(k>0.&&fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5)<k*.93)discard;}
#endif
  vec4 tx=texture2D(map,vUv);float al=tx.a*opacity;if(al<alphaCut)discard;
  #ifdef BES
  vec3 bw=pow(abs(normalize(vNr)),vec3(5.));bw/=bw.x+bw.y+bw.z;vec2 qx=vL.zy*uS,qy=vL.xz*uS,qz=vL.xy*uS;tx=vec4(texture2D(map,qx).rgb*bw.x+texture2D(map,qy).rgb*bw.y+texture2D(map,qz).rgb*bw.z,1.);al=1.;
  vec3 base=tx.rgb*tx.rgb*2.1*mix(tint,tint2,clamp(vC.a+(vn(vL.xy*5.+vL.z*7.)-.5)*.35*step(.001,vC.a)*step(vC.a,.999),0.,1.))*(.86+.28*vn(vL.zy*3.1+vL.x*4.));vec3 N=normalize(vN);
  #else
  #if KIND==18 && defined(FIEL)
  vec3 pq=sqrt(tx.rgb);float pm=max(pq.r,max(pq.g,pq.b)),pn=min(pq.r,min(pq.g,pq.b)),ps=(pm-pn)/max(pm,.02),ph=(pq.g-pq.b)/max(pq.r-pq.b,.01);float esp=smoothstep(.09,.15,ps)*smoothstep(.68,.56,ph)*step(pq.b-.012,pq.g)*smoothstep(.40,.56,pm);
  vec3 base=tx.rgb*mix(vec3(1.),tint,esp);vec3 N=normalize(vN);
  #else
  vec3 base=tx.rgb*tint;vec3 N=normalize(vN);
  #ifdef IRC
  {float g=max(base.r,max(base.g,base.b));vec3 q=irC*irC*(g*2.1)+vec3(.55)*smoothstep(.45,.9,g);base=mix(base,q,irK*smoothstep(.02,.10,base.g-min(base.r,base.b)*.9));}
  #endif
  #endif
  #endif
  #ifdef DOUBLE
  if(!gl_FrontFacing)N=-N;
  #endif
  vec3 V=normalize(cameraPosition-vW);vec3 L=sunDir;vec3 H=normalize(L+V);
  float nl=dot(N,L),nv=clamp(dot(N,V),0.,1.);
  float sm=1.0;
  #ifdef USE_SHADOWMAP
  sm=getShadowMask();
  #endif
  float ao=vC.r;vec3 col;vec3 lit=sunCol,sh;float spec=0.;
  #ifdef FIEL
  vec3 amb=mix(vec3(dot(amb,vec3(.3,.5,.2)))*vec3(1.02,1.,.98),amb,.22);lit=mix(vec3(dot(lit,vec3(.35,.45,.20))),lit,.45);base=mix(vec3(dot(base,vec3(.30,.55,.15))),base,.80);
  #if KIND==18
  float gT=0.;
  if(taT>.5){float k=tatu(taT,vM)*esp;base=mix(base,base*.12+taC*.55,k*.86);}
  if(arM.w>.5){vec2 k=suje(vM);if(k.x>.01){vec4 e=tela(arM.w,vM,riA*riA,riB*riB);float bo=smoothstep(.0030,.0020,k.y)*step(.0004,k.y);e.rgb=mix(e.rgb,riA*riA*.62,bo*.85);e.rgb*=.80+.20*smoothstep(.0,.012,k.y);base=mix(base,e.rgb,k.x);gT=max(gT,k.x*.22*(.3+e.a));}else base*=1.-.30*smoothstep(-.0042,-.0004,k.y);}
  if(arM.x>.5){vec4 m=media(arM.x,vM,arM.y,nv,mdA*mdA,mdB*mdB);if(arM.z>.5){float sx=sign(vM.x);float li=smoothstep(.0085,.0070,abs(abs(vM.x)-(.118+(vM.y-arM.y)*.05)))*step(arM.y-.03,vM.y)*step(vM.y,.975)*step(.0,vM.z);m=mix(m,vec4(mdA*mdA*.7,1.),li);}m.a*=esp;base=mix(base,m.rgb,m.a);gT=m.a*(arM.x>1.5&&arM.x<8.5?.25:.12);}
  if(her>.01){vec3 nr=normalize(cross(dFdx(vL),dFdy(vL)));float sd=smoothstep(.55,.80,abs(nr.x));vec2 q1=vL.xy*1.9+vec2(sign(nr.z)*.23,.11),q2=vL.zy*1.9+vec2(sign(nr.x)*.31+.4,.52);vec3 h1=texture2D(hdt,q1).rgb,h2=texture2D(hdt,q2).rgb,b1=texture2D(hdt,q1,4.2).rgb,b2=texture2D(hdt,q2,4.2).rgb;float cr=smoothstep(1.50,1.56,vL.y);float hh=her*mix(1.,.62,cr);
    vec2 r=mix(vec2(h1.r*step(b1.b,hh),b1.r*step(b1.b,hh)),vec2(h2.r*step(b2.b,hh),b2.r*step(b2.b,hh)),sd);float su=mix(h1.g,h2.g,sd);float sk=smoothstep(.50,1.,mix(texture2D(hdt,q1*.8,3.).g,texture2D(hdt,q2*.8,3.).g,sd)*.75+su*.25)*hh*(1.-cr*.6);
    base*=mix(vec3(1.),vec3(.62,.50,.46),sk*.60);base=mix(base,base*vec3(1.02,.66,.60),clamp(r.y*3.2,0.,.75));base=mix(base,vec3(.115,.022,.020),clamp(r.x*1.15,0.,.90));}
  #endif
  #endif
  #if KIND==1
    // cara: normal de cabeza muy alisada, sombra de borde duro que solo depende del giro; el pelo proyecta sombra
    vec3 hn=N;hn.y*=.22;hn=normalize(hn);vec3 lf=normalize(vec3(L.x,L.y*.12,L.z));float f=dot(hn,lf);
    float k=smoothstep(-.09,.07,f+.30);float cs=smoothstep(.42,.52,sm);k=min(k,mix(.0,1.,cs));
    vec3 s1=base*vec3(.86,.62,.62);col=mix(s1*(amb*.78+.42),base*(lit*.86+amb*.15),k);
    float w=smoothstep(-.09,.0,f+.30)*smoothstep(.12,.0,f+.30)*cs;col+=base*vec3(.20,.02,.0)*w*.6;
  #elif KIND==5
    col=base*(lit*.80+amb*.38);
    #ifdef IRIS
    col=base*(lit*.86+amb*.42)+base*base*vec3(.9)*smoothstep(.35,.9,base.g);
    #endif
  #elif KIND==0
    float f=nl*.5+.5;f*=mix(.72,1.,ao);float k=smoothstep(.46,.54,f)*mix(.15,1.,smoothstep(.3,.7,sm));
    vec3 s1=base*shade;col=mix(s1*(amb*1.0+.16),base*(lit*.93+amb*.12),k);
    float w=smoothstep(.42,.5,f)*smoothstep(.62,.5,f);col+=base*vec3(.25,.04,.0)*w*.55*smoothstep(.3,.7,sm);
    spec=pow(max(dot(N,H),0.),38.)*.22*k;
  #elif KIND==2
    float f=nl*.5+.5;f*=mix(.6,1.,ao);float k=smoothstep(.44,.52,f)*mix(.25,1.,smoothstep(.3,.7,sm));float k2=smoothstep(.2,.3,f);
    vec3 s1=base*shade;vec3 s2=s1*shade*1.15;col=mix(mix(s2,s1,k2)*(amb+.2),base*(lit*.98+amb*.12),k);
    // anillo de luz del pelo
    vec3 T=normalize(vec3(0.,1.,0.)-N*N.y);float th=dot(T,H);float j=(vn(vec2(vUv.x*26.+vC.b*37.,1.3))-.5)*.16+(vn(vec2(vUv.x*70.+vC.b*11.,4.))-.5)*.07;
    float a=1.-smoothstep(.0,.085,abs(th-.02+j));a*=smoothstep(.1,.5,nv)*smoothstep(-.1,.35,nl);
    float b=1.-smoothstep(.0,.2,abs(th+.1+j*1.4));
    col+=(tint*.0+vec3(1.,.62,.36))*(a*.62+b*.1)*specK*mix(.35,1.,k);
  #elif KIND==8
    // pelo de IA: tres tonos, mechones y reflejos recortados
    vec3 hp=vL-vec3(0.,1.565,-.012);float ang=atan(hp.x,hp.z);float lu=dot(tx.rgb,vec3(.4,.45,.15))/.30;
    float st=vn(vec2(ang*9.,hp.y*3.))*.55+vn(vec2(ang*23.,hp.y*5.+4.))*.3+vn(vec2(ang*61.,2.))*.15;
    vec3 SN=normalize(mix(N,normalize((modelRot*vec4(normalize(hp*vec3(1.,.75,1.)),0.)).xyz),.45));float f=dot(SN,L)*.5+.5;
    vec3 c0=vec3(.30,.062,.040),c1=vec3(.66,.205,.075),c2=vec3(.93,.40,.135);float g=clamp(lu*.62+(st-.5)*.55+.02+smoothstep(.02,-.10,hp.y)*.14,0.,1.);base=mix(mix(c0,c1,smoothstep(.12,.46,g)),c2,smoothstep(.52,.95,g)*.75);
    float k=smoothstep(.45,.49,f+(st-.5)*.10)*mix(.12,1.,smoothstep(.35,.65,sm));vec3 s1=base*vec3(.56,.40,.56);col=mix(s1*(amb+.28),base*(lit*.98+amb*.14),k);
    // reflejo principal con borde duro en M
    float lt=normalize(hp).y;float w1=(vn(vec2(ang*7.+1.7,.5))-.5)*.34+(vn(vec2(ang*19.,1.5))-.5)*.16;float vsh=dot(normalize(vec3(V.x,0.,V.z)),normalize(vec3(SN.x,0.,SN.z)+1e-4));float band=smoothstep(.055,.045,abs(lt-.50-w1*.55-V.y*.12)-.035*vn(vec2(ang*11.,7.)));band*=smoothstep(.10,.35,vsh)*step(.36,vn(vec2(ang*13.,9.)));
    float b2=smoothstep(.022,.014,abs(lt-.36-w1*.45-V.y*.12))*smoothstep(.2,.5,vsh)*step(.52,vn(vec2(ang*17.,3.)));
    col=mix(col,vec3(1.18,.66,.34)*(lit*.8+amb*.25),clamp(band*.85+b2*.55,0.,1.)*mix(.45,1.,k));
  #elif KIND==9
    #ifdef FORRO
    if(!gl_FrontFacing)base*=vec3(.16,.15,.19);else base*=mix(vec3(1.),vec3(.20,.19,.25),smoothstep(.32,.48,dot(base,vec3(.3333))));
    #endif
    // lámina pintada: el dibujo manda; la luz lo gira a sombra de color y el acero refleja el cielo
    float mp=smoothstep(.55,.95,tx.a);al=1.;float me=vC.g*(1.-mp);float sk=smoothstep(.06,.18,base.r-base.b)*smoothstep(.42,.62,base.r)*(1.-me);float f=nl*.5+.5;f*=mix(.72,1.,ao);
    float k=smoothstep(.30,.66,f)*mix(.22,1.,smoothstep(.15,.85,sm));vec3 sc=mix(vec3(.62,.58,.80),vec3(.90,.60,.56),sk);
    col=mix(base*sc*(amb*.95+.30),base*(lit*.97+amb*.17),k);col+=base*vec3(.24,.05,.0)*smoothstep(.36,.45,f)*smoothstep(.58,.45,f)*sk*.6;
    // acero: se quita la luz pintada, se queda el grabado, y refleja el sitio de verdad
    if(me>.01){vec3 lo=texture2D(map,vUv,5.).rgb;float l0=dot(lo,vec3(.33)),l1=dot(tx.rgb,vec3(.33)),re=clamp(l1/max(l0,.02),.25,1.5);re=mix(1.,re,.80);float cla=smoothstep(.05,.35,l0);vec3 st=mix(vec3(.10,.095,.10),mix(vec3(.50,.50,.53),lo*1.5,.30),cla)*re;
    float wn=vn(vL.xy*46.+vL.z*23.)*.6+vn(vL.yz*130.)*.4;float ro=mix(.34,.24,cla)+wn*.10+(1.-re)*.25;ro=clamp(ro,.16,.75);float nh=max(dot(N,H),0.),a2=ro*ro;a2*=a2;float dd=nh*nh*(a2-1.)+1.,D=a2/(3.1416*dd*dd+1e-4);float ks=max(nl,0.)*mix(.12,1.,smoothstep(.2,.8,sm));vec3 R=reflect(-V,N);float Fv=pow(1.-nv,5.);
    vec3 ev=envK>0.?textureLod(env,R,ro*6.).rgb*1.5:envc(R);ev=mix(ev,envc(R),.22);vec3 mc=st*(amb*(.30+.25*N.y)+lit*ks*.40)+ev*(st*1.25+(1.-st)*Fv*.5)*mix(.45,1.,ao)+lit*D*ks*st*.55;col=mix(col,mc,me);}
    float hs=clamp(dot(N,H),0.,1.);spec=pow(hs,34.)*.05*k*(1.-me)*(1.-mp);
    if(mp>.01)col=mix(col,rostroC(base*mix(vec3(.80,.66,.64),vec3(1.),ao),N,nl,hs,nv,smoothstep(.0,1.,sm),lit,amb,rimCol),mp);
  #elif KIND==10
    vec3 hp=vL-vec3(0.,1.60,-.012);vec3 SN=normalize(mix(N,normalize((modelRot*vec4(normalize(hp*vec3(1.,.75,1.)),0.)).xyz),.55));float f=dot(SN,L)*.5+.5;f*=mix(.75,1.,ao);
    float k=smoothstep(.40,.48,f+(tx.r-.45)*.16)*mix(.2,1.,smoothstep(.35,.65,sm));col=mix(base*vec3(.66,.46,.58)*(amb+.30),base*(lit*1.02+amb*.17),k);
    {float skc=smoothstep(.42,.58,base.g/max(base.r,.01))*smoothstep(.30,.50,base.r)*smoothstep(.03,.12,base.r-base.b);float lm=dot(lit,vec3(.35,.45,.20)),la=dot(amb,vec3(.35,.45,.20));float ks=smoothstep(.44,.475,f)*mix(.15,1.,smoothstep(.42,.58,sm))*smoothstep(.02,.30,ao);vec3 cs_=mix(base*vec3(.93,.745,.735)*(mix(vec3(lm),lit,.2)*.34+mix(vec3(la),amb,.45)*.58),base*(mix(vec3(lm),lit,.35)*.80+mix(vec3(la),amb,.35)*.06),ks);cs_+=base*vec3(.10,.0,-.01)*smoothstep(.0,.5,ks)*smoothstep(1.,.5,ks);col=mix(col,cs_,skc);}
    float ang=atan(hp.x,hp.z);float lt=normalize(hp).y;float vsh=dot(normalize(vec3(V.x,0.,V.z)),normalize(vec3(SN.x,0.,SN.z)+1e-4));float w1=(vn(vec2(ang*7.+1.7,.5))-.5)*.30+(vn(vec2(ang*23.,1.5))-.5)*.14;
    float bnd=smoothstep(.085,.010,abs(lt-.46-w1*.42-V.y*.12))*smoothstep(.05,.45,vsh);col+=vec3(1.,.50,.22)*bnd*smoothstep(.16,.62,tx.r)*.34*mix(.35,1.,k);
  #elif KIND==7
    // malla de IA: textura pintada + mapa metal; piel y tela a dos tonos, acero estilizado
    vec3 mr=texture2D(mrm,vUv).rgb;float me=smoothstep(.35,.7,mr.b);float f=nl*.5+.5;f*=mix(.7,1.,ao);float sk=smoothstep(.03,.12,base.r-base.b)*smoothstep(.55,.75,base.r)*(1.-me);
    float k=smoothstep(.44,.54,f)*mix(.18,1.,smoothstep(.3,.7,sm));vec3 sc=mix(vec3(.60,.58,.78),vec3(.86,.60,.58),sk);
    base=mix(base,base*vec3(.94,.87,.84),sk);vec3 s1=base*sc;col=mix(s1*(amb*1.05+.2),base*(lit*mix(.98,.90,sk)+amb*.16),k);col+=base*vec3(.22,.05,.0)*smoothstep(.40,.48,f)*smoothstep(.60,.48,f)*sk*.6;
    vec3 R=reflect(-V,N);vec3 e=envc(R);float band=smoothstep(.2,.32,R.y)*smoothstep(.8,.45,R.y);vec3 mc=base*(mix(vec3(.5,.52,.72)*(amb+.25),lit*.86+amb*.16,k))*(.72+.62*e)+base*band*.35;col=mix(col,mc,me);
    float hs=clamp(dot(N,H),0.,1.);spec=(pow(hs,70.)*.5+pow(hs,12.)*.14)*k*me*specK+pow(hs,30.)*.10*k*(1.-me)*(1.-sk*.5);
  #elif KIND==11
    // placas y tela con relieve, reflejo del entorno y desgaste en los cantos
    #ifdef BES
    float me=0.,ed=vC.b;vec3 dp1=dFdx(vW),dp2=dFdy(vW);vec3 e1=cross(dp2,N),e2=cross(N,dp1);float qd=1.-smoothstep(4.,16.,length(cameraPosition-vW))*.7;vec3 nsum=vec3(0.);
    #define TRI(uvq,wq) if(wq>.02){vec2 du1=dFdx(uvq),du2=dFdy(uvq);vec3 Tn=e1*du1.x+e2*du2.x,Bn=e1*du1.y+e2*du2.y;float im=inversesqrt(max(max(dot(Tn,Tn),dot(Bn,Bn)),1e-12));vec2 nq=texture2D(nmp,uvq).rg*2.-1.;nsum+=(Tn*im*nq.x+Bn*im*nq.y)*wq;}
    TRI(qx,bw.x) TRI(qy,bw.y) TRI(qz,bw.z)
    N=normalize(N+nsum*1.25*qd);base*=1.+ed*.55;
    #else
    float me=vC.g,ed=vC.b;vec3 dp1=dFdx(vW),dp2=dFdy(vW);vec2 du1=dFdx(vUv),du2=dFdy(vUv);vec3 e1=cross(dp2,N),e2=cross(N,dp1);vec3 Tn=e1*du1.x+e2*du2.x,Bn=e1*du1.y+e2*du2.y;float im=inversesqrt(max(max(dot(Tn,Tn),dot(Bn,Bn)),1e-12));vec3 nq=texture2D(nmp,vUv).rgb*2.-1.;{float q=1.-smoothstep(3.,10.,length(cameraPosition-vW))*.8;N=normalize(Tn*im*nq.x*q+Bn*im*nq.y*q+N*max(nq.z,.35));}
    #endif
    nl=dot(N,L);nv=clamp(dot(N,V),0.,1.);
    float wn=vn(vL.xy*38.+vL.z*21.);base=mix(base,base*1.5+vec3(.13,.125,.12),ed*smoothstep(.30,.80,wn+ed*.2)*.75*me*(1.-.7*smoothstep(3.5,12.,length(cameraPosition-vW))));float ro=mix(.62,mix(.44,.26,ed),me)-(base.r-.3)*.12*me;float far=smoothstep(3.5,13.,length(cameraPosition-vW));ro=min(.8,ro+far*.24);float a2=ro*ro;a2*=a2;float nh=max(dot(N,H),0.);float dd=nh*nh*(a2-1.)+1.;float D=a2/(3.1416*dd*dd+1e-4);float Fv=pow(1.-nv,5.);
    float ks=max(nl,0.)*mix(.12,1.,smoothstep(.25,.75,sm));vec3 am=amb*(.42+.40*N.y+.2)*ao;vec3 di=base*mix(1.,.34,me);col=di*(am*1.05+lit*ks*1.15);vec3 f0=mix(vec3(.035),base*1.15,me);
    #ifdef BES
    vec3 fr0=f0+(1.-f0)*Fv*(1.-ro*.6);
    #else
    vec3 fr0=f0+(1.-f0)*Fv*(1.-ro*.6)*mix(.26,1.,me);
    #endif
    vec3 R=reflect(-V,N);vec3 ev=envK>0.?textureLod(env,R,ro*6.5).rgb*1.45:mix(skyH,skyT,smoothstep(-.1,.7,R.y));col+=ev*fr0*mix(.35,1.,ao)*ao*1.35;col+=lit*D*ks*fr0*.55;
  #elif KIND==12
    // piel: poros y labios en relieve, dispersión bajo la superficie, dos brillos y luz de relleno desde la cámara
    vec3 Ng=N;vec3 nq=texture2D(nmp,vUv).rgb;{vec3 dp1=dFdx(vW),dp2=dFdy(vW);vec2 du1=dFdx(vUv),du2=dFdy(vUv);vec3 e1=cross(dp2,N),e2=cross(N,dp1);vec3 Tn=e1*du1.x+e2*du2.x,Bn=e1*du1.y+e2*du2.y;float im=inversesqrt(max(max(dot(Tn,Tn),dot(Bn,Bn)),1e-12));float q=1.-smoothstep(.7,2.6,length(cameraPosition-vW));N=normalize(N+(Tn*im*(nq.x-.5)+Bn*im*(nq.y-.5))*1.5*q);}
    float a0=mix(.35,1.,ao),mo=vC.b;float ns=dot(Ng,L);vec3 wr=vec3(.46,.20,.13);vec3 df=clamp((mix(vec3(ns,nl,nl),vec3(nl),.4)+wr)/(1.+wr),0.,1.);df=mix(df,smoothstep(vec3(.16,.24,.26),vec3(.62,.66,.68),df),.62);
    float s0=smoothstep(.12,.88,sm);vec3 sv=vec3(pow(s0,.62),s0,pow(s0,1.08));vec3 aoc=vec3(pow(a0,.62),pow(a0,1.05),pow(a0,1.15));
    float up=N.y*.5+.5;vec3 am=amb*mix(vec3(.60,.50,.50),vec3(1.02),up)*.60+rimCol*.04;vec3 F0_=normalize(V+vec3(0.,.38,0.));float fl=clamp(dot(N,F0_)*.62+.38,0.,1.);am+=(lit*.09+.05)*fl*fl*fill;
    col=base*(lit*df*sv*.70*mix(vec3(1.),aoc,.55)+am*aoc);
    float gl=nq.b;float ro=mix(.62,.20,gl);float nh=max(dot(N,H),0.),vh=max(dot(V,H),0.);float a2=ro*ro;a2*=a2;float dd=nh*nh*(a2-1.)+1.;float D1=a2/(3.1416*dd*dd+1e-4);float r2=ro*.55;r2*=r2;r2*=r2;dd=nh*nh*(r2-1.)+1.;float D2=r2/(3.1416*dd*dd+1e-4);float F=.028+.972*pow(1.-vh,5.);float nlp=max(nl,0.);
    col+=lit*(mix(D1,D2,.28)*F*nlp*s0*1.05)*ao;{vec3 H2=normalize(F0_+V);float n2_=max(dot(N,H2),0.);float d3=n2_*n2_*(a2-1.)+1.;col+=(lit*.4+amb*.5)*a2/(3.1416*d3*d3+1e-4)*.030*fill*ao*(.5+gl);}
    vec3 R=reflect(-V,N);vec3 ev=envK>0.?textureLod(env,R,ro*7.).rgb:envc(R);col+=ev*(.028+.45*pow(1.-nv,5.)*(1.-ro))*ao*(.5+gl);
    col=mix(col,base*(lit*.18+amb*.30)*ao,mo*.8);
  #elif KIND==14
    // dientes, encía y lengua: húmedos y en penumbra
    {float f=clamp(dot(N,normalize(V+vec3(0.,.3,0.)))*.6+.4,0.,1.);float g_=ao;base=mix(base,base*vec3(1.,.72,.70),smoothstep(.55,.2,g_));{float l_=dot(lit*.55+amb*.45,vec3(.4,.45,.15));col=base*vec3(1.22,1.15,1.05)*l_*1.25*f*g_*g_;}float nh=max(dot(N,normalize(V+vec3(.1,.5,0.))),0.);col+=pow(nh,60.)*.22*g_;}
  #elif KIND==13
    // ojo: globo con iris hundido tras la córnea, sombra del párpado y brillos vivos
    {vec2 q=vUv*2.-1.;vec3 d=vec3(q,sqrt(max(0.,1.-dot(q,q))));float sd=vC.b>.5?1.:-1.;vec3 g_=normalize(vec3(gaze.x-sd*gaze.z+sd*.17,gaze.y,1.));vec3 ux=normalize(cross(vec3(0.,1.,0.),g_)),uy=cross(g_,ux);float RI=.42;vec2 p=vec2(dot(d,ux),dot(d,uy))/RI;float cz=dot(d,g_);
    vec3 vl=normalize((vec4(V,0.)*modelRot).xyz);vec3 ve=vec3(dot(vl,ux),dot(vl,uy),max(dot(vl,g_),.25));float r=length(p);float inside=1.-smoothstep(.90,1.02,r);vec2 pp=p-ve.xy/ve.z*.30*max(0.,1.-r*r)*vec2(1.);float pr=length(pp);
    vec3 ir=texture2D(map,clamp(vec2(pp.x,-pp.y)*.5*.97+.5,.002,.998)).rgb;
    vec3 Nw=N;float lt=clamp(dot(Nw,L)*.5+.62,0.,1.);float sh=smoothstep(.06,.40,d.y+.05*d.x*sd)*.70;float lat=smoothstep(.45,.80,abs(q.x));
    vec3 sc=mix(vec3(.96,.915,.905),vec3(.93,.70,.66),smoothstep(.40,.78,-q.x*sd)*.55+lat*.18);vec3 sl=(lit*.50*mix(.45,1.,smoothstep(.2,.8,sm))*lt+amb*.56+.05);col=sc*sl*(1.-sh)*(1.-lat*.35);
    float ring=smoothstep(1.16,.94,r)*(1.-inside);col*=1.-ring*.55;
    float ca=smoothstep(-.2,1.,dot(normalize(vec3(-pp,.6)),normalize((vec4(L,0.)*modelRot).xyz)))*.5;vec3 ic=ir*(lit*.62+amb*.55+.12)*(1.+ca*1.3*(1.-smoothstep(.3,.9,pr)*.3));ic*=1.-sh*.72;col=mix(col,ic,inside);
    vec2 h1=p-vec2(-.30,.40),h2=p-vec2(.34,-.42);float k1=smoothstep(.235,.17,length(h1*vec2(1.,1.12)))+smoothstep(.10,.06,length(p-vec2(.02,.60)));float k2=smoothstep(.13,.02,length(h2))*.40;col+=vec3(1.,.98,.95)*(k1*1.05+k2)*inside*mix(.55,1.,luz);
    vec3 cn=normalize(mix(Nw,Nw,1.));float nh=max(dot(cn,H),0.);col+=lit*pow(nh,420.)*2.2*smoothstep(.2,.8,sm);vec3 R=reflect(-V,cn);vec3 ev=envK>0.?textureLod(env,R,2.).rgb:envc(R);col+=ev*(.022+.5*pow(1.-nv,5.))*.8;}
  #elif KIND==18
    // rostro: piel suave y labios húmedos
    float nd=dot(N,L),s0=mix(smoothstep(.0,1.,sm),1.,vC.g),nh=max(dot(N,H),0.),lab=vC.b;col=rostroC(base,N,nd,nh,nv,s0,lit,amb,rimCol);col+=mix(vec3(dot(lit,vec3(.33))),lit,.5)*lab*(pow(nh,90.)*.40+pow(nh,22.)*.10)*mix(.3,1.,s0);
    #ifdef FIEL
    if(gT>.01){vec3 R=reflect(-V,N);vec3 ev=envK>0.?textureLod(env,R,3.).rgb:envc(R);col+=mix(vec3(1.),base*3.,step(.9,gT))*(lit*pow(nh,26.)*.42*max(s0,.2)+ev*.10+ev*pow(1.-nv,3.)*.35)*gT;}
    #endif
    if(moja>.01){float rg=vn(vec2(vL.x*95.+vL.z*60.,vL.y*9.+time*.55))*vn(vec2(vL.x*210.,vL.y*160.));float mj=moja*(.45+1.3*rg);col*=1.-.10*moja;col+=mix(vec3(dot(lit,vec3(.33))),lit,.5)*(pow(nh,150.)*1.3+pow(nh,34.)*.10)*mj+rimCol*pow(1.-nv,3.)*.22*moja;}
    if(fo>.01)col*=1.-fo*vec3(.34,.44,.40)*smoothstep(1.025,.965,vL.y)*smoothstep(.66,.80,vL.y);
    #ifndef FIEL
    if(!gl_FrontFacing){if(vC.a<.5)discard;col=vec3(.045,.012,.012);}
    #endif
  #elif KIND==19
    float nd=dot(N,L)*.5+.5,s0=smoothstep(.1,.9,sm);float lm=dot(lit,vec3(.35,.45,.20));vec3 lt=mix(vec3(lm),lit,.45);col=base*(lt*smoothstep(.15,.85,nd)*mix(.45,1.,s0)*.72+amb*.46+.02)*ao;
  #elif KIND==20
    // ropa pintada por artistas: el dibujo manda; dos tonos limpios, sombra de color, oro y cuero con su brillo
    #ifdef FIEL
    if(arM.w>.5){   // la prenda interior que ella ha elegido: tela propia, sin el dibujo ni el relieve del modelo
      vec4 e=tela(arM.w,vM,riA*riA,riB*riB);base=e.rgb;float gl=e.a,f=smoothstep(-.45,.75,nl),s0=smoothstep(.1,.85,sm),nh=max(dot(N,H),0.);float lm=dot(lit,vec3(.35,.45,.20));vec3 lt=mix(vec3(lm),lit,.55);
      col=base*(lt*f*mix(.45,1.,s0)*.86+amb*(.50+.16*N.y)+.02)*mix(.72,1.,ao);vec3 R=reflect(-V,N);vec3 ev=envK>0.?textureLod(env,R,3.4).rgb:envc(R);float me=step(.95,gl);
      col+=mix(vec3(1.),base*2.2+.1,me)*(lt*(pow(nh,24.)*.55+pow(nh,6.)*.10)*s0+ev*mix(.10,.85,me))*gl+(ev*.6+lt*.1)*pow(1.-nv,3.)*(.10+.35*gl)+base*pow(1.-nv,2.)*.25;
    }else{
    #endif
    {vec3 dp1=dFdx(vW),dp2=dFdy(vW);vec2 du1=dFdx(vUv),du2=dFdy(vUv);vec3 e1=cross(dp2,N),e2=cross(N,dp1);vec3 Tn=e1*du1.x+e2*du2.x,Bn=e1*du1.y+e2*du2.y;float im=inversesqrt(max(max(dot(Tn,Tn),dot(Bn,Bn)),1e-12));vec2 nq=texture2D(nmp,vUv).rg*2.-1.;float q=1.-smoothstep(3.,10.,length(cameraPosition-vW))*.8;N=normalize(N+(Tn*im*nq.x+Bn*im*nq.y)*q);}
    nl=dot(N,L);nv=clamp(dot(N,V),0.,1.);float f=nl*.5+.5;f*=mix(.62,1.,ao);float s0=smoothstep(.12,.85,sm);float k=smoothstep(.36,.60,f)*mix(.16,1.,s0);
    float lm=dot(lit,vec3(.35,.45,.20));vec3 lt=mix(vec3(lm),lit,.70);float mx=max(base.r,max(base.g,base.b)),mn=min(base.r,min(base.g,base.b)),sa=(mx-mn)/max(mx,.02);float oro=smoothstep(.45,.70,sa)*smoothstep(.16,.42,base.r)*step(base.b,base.g*.80)*smoothstep(.40,.62,base.g/max(base.r,.01));
    if(tK>.5){float l_=dot(base,vec3(.3,.59,.11));float co=smoothstep(.16,.36,sa)*(1.-oro);float ne=(1.-smoothstep(.16,.36,sa))*(1.-oro)*smoothstep(.22,.50,l_);base=mix(base,tA*clamp(l_/max(dot(tA,vec3(.3,.59,.11)),.02),.35,2.6)*mix(1.,clamp(dot(tA,vec3(.3,.59,.11))/max(l_,.02),.4,2.2),.62),co);base=mix(base,tB*clamp(l_*1.15,.3,1.15),ne*.8);}
    vec3 s1=base*mix(vec3(.70,.62,.84),vec3(.86,.62,.52),oro);col=mix(s1*(amb*.80+lt*.16+.03),base*(lt*.88+amb*.24),k);col+=base*vec3(.16,.05,.02)*lm*smoothstep(.0,.5,k)*smoothstep(1.,.5,k)*.6;
    float nh=max(dot(N,H),0.);col+=lt*(pow(nh,46.)*mix(.06,.95,oro)+pow(nh,12.)*mix(.035,.20,oro))*mix(vec3(1.),base*1.6+.1,oro)*s0*ao;vec3 R=reflect(-V,N);vec3 ev=envK>0.?textureLod(env,R,3.6).rgb*1.3:envc(R);col+=ev*(oro*base*.75+.05*pow(1.-nv,4.))*ao;
    if(vC.g>.05){float l_=dot(base,vec3(.33));vec3 mc=base*(amb*.42+lt*.10+k*lt*.52)+base*ev*1.05+lt*(pow(nh,90.)*.9+pow(nh,18.)*.22)*(.25+l_*1.6)*s0;col=mix(col,mc*mix(.6,1.,ao),vC.g);}
    if(moja>.01){float rg=vn(vec2(vL.x*80.+vL.z*50.,vL.y*8.+time*.5));col*=1.-.22*moja*(1.-vC.g);col+=lt*(pow(nh,70.)*.9+pow(nh,16.)*.12)*moja*(.4+rg);}
    #ifdef FIEL
    }
    #endif
  #elif KIND==21
    // acero de ilustración: pulido y limpio, cielo arriba, línea de horizonte oscura y canto encendido
    base=tint*mix(.93,1.05,tx.r);{vec3 dp1=dFdx(vW),dp2=dFdy(vW);vec2 du1=dFdx(vUv),du2=dFdy(vUv);vec3 e1=cross(dp2,N),e2=cross(N,dp1);vec3 Tn=e1*du1.x+e2*du2.x,Bn=e1*du1.y+e2*du2.y;float im=inversesqrt(max(max(dot(Tn,Tn),dot(Bn,Bn)),1e-12));vec2 nq=texture2D(nmp,vUv).rg*2.-1.;N=normalize(N+(Tn*im*nq.x+Bn*im*nq.y)*.10*(1.-smoothstep(2.,6.,length(cameraPosition-vW))));}
    nl=dot(N,L);nv=clamp(dot(N,V),0.,1.);vec3 R=reflect(-V,N);float s0=smoothstep(.15,.85,sm);float y=R.y;float lm=dot(lit,vec3(.35,.45,.20));vec3 lt=mix(vec3(lm),lit,.6);
    float ci=smoothstep(-.08,.22,y)*.50+smoothstep(.30,.80,y)*.50;float hz=1.-exp(-pow((y+.06)/.13,2.))*.62;vec3 ev=envK>0.?textureLod(env,R,4.2).rgb*1.25:envc(R);ev=mix(vec3(dot(ev,vec3(.33)))*vec3(1.03,1.,.97),ev,.24);
    vec3 st=base*1.18;float k=smoothstep(.02,.42,nl)*mix(.2,1.,s0);col=st*(mix(vec3(dot(amb,vec3(.33))),amb,.4)*.20+mix(.16,.92,ci)*hz*mix(ev,vec3(.80),.35)*mix(.62,1.,s0))+st*lt*k*.34;
    float nh=max(dot(N,H),0.);col+=lt*(pow(nh,150.)*1.5+pow(nh,22.)*.26)*mix(vec3(1.),base*1.5,.55)*s0;col+=st*lt*vC.b*.30*mix(.4,1.,k);col+=(amb*.5+rimCol*.25)*pow(1.-nv,4.)*.6;col*=mix(.50,1.,ao);
  #elif KIND==17
    // melena por hebras: luz envolvente, dos brillos a lo largo de la hebra y contraluz
    float aa=tx.a*smoothstep(.0,.07,vUv.y);vec3 T=normalize(vT);
    float lu=tx.r,tn=vC.g;vec3 c0=tint*mix(.58,1.32,lu)*mix(.72,1.30,tn);c0=mix(c0*vec3(.62,.50,.46),c0,smoothstep(.0,.30,vUv.y));c0=mix(c0,c0*vec3(1.22,1.12,1.02),smoothstep(.55,1.,vUv.y));c0*=mix(.45,1.,tx.b)*mix(.42,1.,ao);
    float nd=dot(N,L)*.5+.5,s0=smoothstep(.1,.9,sm);float w=smoothstep(.18,.92,nd)*mix(.34,1.,s0);float lm=dot(lit,vec3(.35,.45,.20));vec3 lt=mix(vec3(lm),lit,.6);col=c0*(lt*w*.92+amb*(.50+.22*N.y));
    float sf=(tx.g-.5)*.62;vec3 T1=normalize(T+N*(sf+.10)),T2=normalize(T+N*(sf-.16));float h1=dot(T1,H),h2=dot(T2,H);float s1=pow(sqrt(max(0.,1.-h1*h1)),150.)*smoothstep(-1.,0.,h1),s2=pow(sqrt(max(0.,1.-h2*h2)),34.)*smoothstep(-1.,0.,h2);float ma=smoothstep(.12,.70,nd)*mix(.25,1.,s0)*ao;
    col+=lt*(vec3(.17,.15,.13)*s1*mix(.1,1.7,lu)+c0*1.25*s2)*ma;vec3 am=normalize(V+vec3(0.,.55,0.));float h3=dot(T1,am);col+=amb*c0*pow(sqrt(max(0.,1.-h3*h3)),22.)*.9*ao;col+=lt*c0*pow(max(dot(-V,L),0.),3.)*(1.-abs(dot(N,V)))*.9*s0;col+=rimCol*c0*pow(1.-nv,3.)*.55*ao;
    al=clamp((aa-.40)/max(fwidth(aa),.0001)+.5,0.,1.);if(al<.02)discard;
  #elif KIND==16
    // cara anime: dos tonos limpios; la sombra depende del giro de la cabeza y el pelo proyecta con borde neto
    // sombra dibujada: el límite sigue frente, cuenca, pómulo y barbilla y avanza con el giro de la luz
    vec3 lh=normalize((vec4(L,0.)*modelRot).xyz);float th=atan(abs(lh.x),lh.z);float X=vL.x*100.*sign(lh.x),Y=(vL.y-1.548)*100.;float wy=Y>-3.?mix(7.3,8.3,smoothstep(-3.,3.,Y)):mix(7.3,2.6,smoothstep(-3.,-9.3,Y));float x1=-X/wy;
    float bu=.10*smoothstep(3.,7.,Y)-.16*exp(-pow((Y-.6)/1.5,2.))+.26*exp(-pow((Y+2.9)/1.7,2.))-.10*exp(-pow((Y+6.)/1.4,2.));float c_=1.22-th/1.5708*1.22;float d_=c_-(x1-bu*smoothstep(-.2,.35,x1));float fw=fwidth(d_)*.9+.012;float k=smoothstep(-fw,fw,d_);
    float cs=smoothstep(.40,.60,sm);k=min(k,mix(1.,cs,smoothstep(1.556,1.566,vL.y)));
    float lm=dot(lit,vec3(.35,.45,.20)),la=dot(amb,vec3(.35,.45,.20));vec3 lc=mix(vec3(lm),lit,.35)*.80+mix(vec3(la),amb,.35)*.06;vec3 sc=mix(vec3(lm),lit,.2)*.34+mix(vec3(la),amb,.45)*.58;
    vec3 s1=base*vec3(.93,.745,.735);col=mix(s1*sc,base*lc,k);float e_=smoothstep(.0,.5,k)*smoothstep(1.,.5,k);col+=base*vec3(.10,.0,-.01)*e_;
  #elif KIND==15
    // melena anime: tres tonos lisos, líneas finas entre mechones y banda de brillo recortada
    float u_=vUv.x,v_=vUv.y,rn=vC.b;vec3 hp=vL-vec3(0.,1.575,-.040);vec3 SN=N;float f=dot(SN,L)*.5+.5;f=f*mix(.80,1.,ao)+(rn-.5)*.20;
    float lm=dot(lit,vec3(.35,.45,.20)),la=dot(amb,vec3(.35,.45,.20));vec3 lc=mix(vec3(lm),lit,.5)*.94+amb*.14,sc=lit*.22+mix(vec3(la),amb,.6)*.80;
    float k=smoothstep(.43,.465,f);base*=mix(.90,1.08,rn);base=mix(base,base*vec3(.50,.36,.42),vC.g*.85);col=mix(base*vec3(.60,.42,.50)*sc,base*lc,k);
    float w_=fwidth(u_)*1.2+.012;float ln=1.-smoothstep(.055,.055+w_,min(u_,1.-u_));ln=max(ln,(1.-smoothstep(.016,.016+w_,abs(u_-.30-rn*.12)))*smoothstep(.25,.32,v_)*smoothstep(.92,.80,v_)*step(.35,rn)*.75);ln=max(ln,(1.-smoothstep(.014,.014+w_,abs(u_-.70+rn*.10)))*smoothstep(.45,.52,v_)*smoothstep(1.,.9,v_)*step(rn,.7)*.65);col=mix(col,col*vec3(.40,.26,.34),ln*(1.-vC.g));
    float el=asin(clamp(normalize(hp*vec3(1.,1.,1.)).y,-1.,1.));float vsh=dot(normalize(vec3(V.x,0.,V.z)),normalize(vec3(SN.x,0.,SN.z)+1e-4));float cen=.62+V.y*.22+(rn-.5)*.13;float q=el-cen;float cu=u_*2.-1.;float sp_=pow(1.-abs(cu-(rn-.5)*.9)*.62,3.);float lo=-.028-.125*sp_*step(.12,rn),hi=.045+.026*(1.-cu*cu);float aa=fwidth(el)*1.2+.004;
    float b_=smoothstep(lo-aa,lo,q)*smoothstep(hi+aa,hi,q)*smoothstep(.09,.13,min(u_,1.-u_))*smoothstep(.10,.30,vsh)*(1.-vC.g);col=mix(col,(base*1.05+vec3(.46,.24,.11))*mix(sc*1.10,lc,k),b_*.86);
  #elif KIND==4
    vec3 R=reflect(-V,N);float g=tx.g;float f=nl*.5+.5;f*=mix(.55,1.,ao);
    float k=smoothstep(.45,.53,f)*mix(.3,1.,smoothstep(.3,.7,sm));
    vec3 e=envc(R);float band=smoothstep(.25,.32,R.y)*smoothstep(.75,.5,R.y);
    vec3 b2=base*mix(vec3(.34,.36,.55)*(amb+.25),lit*.74+amb*.16,k);
    col=b2*(.62+.62*e*ao)+base*band*.30*ao;
    float hs=clamp(dot(N,H),0.,1.);spec=(pow(hs,90.)*.34+pow(hs,14.)*.16)*k+pow(1.-nv,3.)*.16*ao;spec*=specK;
  #else
    float f=nl*.5+.5;f*=mix(.6,1.,ao);float k=smoothstep(.45,.54,f)*mix(.2,1.,smoothstep(.3,.7,sm));
    vec3 s1=base*shade;col=mix(s1*(amb+.16),base*(lit*.95+amb*.14),k);
    #if KIND==6
    spec=pow(max(dot(N,H),0.),26.)*.35*k*specK;
    #else
    spec=pow(max(dot(N,H),0.),12.)*.07*k*specK;
    #endif
  #endif
  col+=lit*spec;
  // borde de luz (contraluz)
  float fr=pow(1.-nv,3.2);float side=smoothstep(-.25,.5,dot(N,normalize(vec3(-L.x,.35,-L.z)))*.7+.35);
  float rim=smoothstep(.22,.42,fr)*side*rimK;
  #if KIND==13||KIND==14
  rim*=0.;
  #endif
  #if KIND==10||KIND==15||KIND==16
  #if KIND==15
  rim*=1.-smoothstep(.2,.5,vC.g);
  #endif
  col+=rimCol*rim*base*1.5;
  #else
  #if KIND==11||KIND==20||KIND==21
  col+=rimCol*rim*(mix(.05,.35,vC.g*float(KIND==11))+.75*base)*1.25;
  #else
  col+=rimCol*rim*(.35+.65*base)*1.25;
  #endif
  #endif

  // luz de las llamas
  if(fireK>0.){vec3 fl=vec3(0.);for(int i=0;i<7;i++){vec3 q=fire[i].xyz-vW;float d2=dot(q,q);if(d2>70.)continue;float a=fire[i].w/(1.2+d2)*(.9+.1*sin(time*11.+float(i)*2.));float w=dot(N,q/sqrt(d2));fl+=vec3(1.,.45,.15)*a*(smoothstep(.0,.35,w)*.75+.25);}col+=(base*1.5+.02)*fl*fireK*1.6;}
  #ifdef BES
  col+=emis*vC.g*vC.g*brK*(.75+.25*sin(time*2.6+vL.z*2.2+vL.y));
  #else
  col+=emis*tx.rgb*emisK*vC.g;
  #endif
  col=mix(col,flashCol*(.25+dot(base,vec3(.33))*1.2),flash*(.35+.65*pow(clamp(fr*1.25,0.,1.),1.3)));
  if(dissolve>0.){float d=vn(vL.xy*26.)*.6+vn(vL.yz*61.)*.4;if(d<dissolve)discard;float e=smoothstep(dissolve+.09,dissolve,d);col=mix(col,(disCol.r+disCol.g+disCol.b>0.?disCol:flashCol*4.),e);}
  // tela rasgada: jirones que empiezan por abajo, sin brillo, con el canto deshilachado
  if(roto>0.){float h=clamp((vL.y-rY.x)/max(.001,rY.y-rY.x),0.,1.);float k1=atan(vL.x,vL.z)*4.6+vn(vec2(vL.y*9.,2.))*.35,id=floor(k1),tr=1.-abs(fract(k1)*2.-1.);float k2=k1*3.3+.4,t2=1.-abs(fract(k2)*2.-1.);float ct=roto*(.34+1.05*h21(vec2(id,3.7)))*(1.22-.80*tr)*(1.10-.28*t2)+(vn(vL.xy*60.)-.5)*.035;if(h<ct)discard;float ho=vn(vL.xy*vec2(26.,17.)+9.);if(h<roto*1.55&&ho>.86-.05*roto)discard;col*=mix(.42,1.,smoothstep(0.,.030,h-ct))*mix(.55,1.,smoothstep(.0,.05,(.86-.05*roto)-ho+step(roto*1.55,h)));}
  if(!(dot(col,col)>=0.))col=base*amb*.4;/*SANO*/
  gl_FragColor=vec4(col,al);
  #include <fog_fragment>
}`;
let _f;const FLN=()=>{if(!_f){_f=new THREE.DataTexture(new Uint8Array([128,128,255,255]),1,1);_f.needsUpdate=true;}return _f;};
let _b;const BLK=()=>{if(!_b){_b=new THREE.DataTexture(new Uint8Array([0,255,0,255]),1,1);_b.needsUpdate=true;}return _b;};
export function toon(o={}){
  const u=THREE.UniformsUtils.merge([THREE.UniformsLib.lights,THREE.UniformsLib.fog,{map:{value:null},tint:{value:new THREE.Color(o.tint||'#ffffff')},shade:{value:new THREE.Color(o.shade||'#b88aa0')},emis:{value:new THREE.Color(o.emis||'#000000')},emisK:{value:o.emisK??0},flash:{value:0},flashCol:{value:new THREE.Color(1,1,1)},dissolve:{value:0},roto:{value:0},disCol:{value:new THREE.Color(0,0,0)},rY:{value:new THREE.Vector2(0,1)},zb:{value:o.zb??0},rimK:{value:o.rim??1},specK:{value:o.spec??1},opacity:{value:o.opacity??1},alphaCut:{value:o.alphaCut??.35},fill:{value:1},luz:{value:1},gaze:{value:new THREE.Vector4(0,0,.05,0)},headInv:{value:new THREE.Matrix4()},modelRot:{value:new THREE.Matrix4()},rest:{value:new THREE.Matrix4()}}]);
  u.map.value=o.map||null;if(o.irc){u.irC={value:new THREE.Color(1,1,1)};u.irK={value:0};}if(o.bes){u.tint2={value:new THREE.Color(1,1,1)};u.uS={value:o.uS||1};u.brK={value:1};}if(o.kind==='ilus'){u.tA={value:new THREE.Color(1,1,1)};u.tB={value:new THREE.Color(1,1,1)};u.tK={value:0};}if(o.mr)u.mrm={value:o.mr};else if(o.kind==='ai')u.mrm={value:BLK()};if(o.kind==='pbr'||o.kind==='piel'||o.kind==='ilus'||o.kind==='acero')u.nmp={value:o.nm||FLN()};for(const k of['sunDir','sunCol','amb','rimCol','skyT','skyH','skyG','time','env','envK','fire','fireK','moja'])u[k]=G[k];if(o.tapa)u.mira=G.mira;if(!o.fiel)u.fo={value:0};if(o.fiel){u.arM={value:new THREE.Vector4(0,0,0,0)};for(const k of['mdA','mdB','riA','riB','taC'])u[k]={value:new THREE.Color(1,1,1)};u.taT={value:0};u.her={value:0};u.fo={value:0};u.hdt={value:o.hd||null};}
  const m=new THREE.ShaderMaterial({uniforms:u,vertexShader:VERT,fragmentShader:FRAG,lights:true,fog:o.fog!==false,transparent:!!o.transparent,depthWrite:o.depthWrite!==false,side:o.double?THREE.DoubleSide:THREE.FrontSide,alphaToCoverage:!!o.a2c,vertexColors:!!o.vc,defines:{KIND:KIND[o.kind||'cloth'],...(o.double?{DOUBLE:1}:{}),...(o.iris?{IRIS:1}:{}),...(o.forro?{FORRO:1}:{}),...(o.bes?{BES:1}:{}),...(o.fiel?{FIEL:1}:{}),...(o.irc?{IRC:1}:{}),...(o.tapa?{TAPA:1}:{})}});
  m.toneMapped=false;m.userData.kind=o.kind;return m;
}
export function outline(o={}){
  const u=THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{map:{value:null},col:{value:new THREE.Color(o.color||'#2a1420')},w:{value:o.width??1},dissolve:{value:0},zb:{value:o.zb??0},mixK:{value:o.mix??.35}}]);u.map.value=o.map||null;u.gl=G.outline;
  const m=new THREE.ShaderMaterial({uniforms:u,side:THREE.BackSide,vertexColors:!!o.vc,fog:o.fog!==false,vertexShader:`
#include <common>
#include <skinning_pars_vertex>
#include <morphtarget_pars_vertex>
#include <fog_pars_vertex>
uniform float w,gl,zb;varying vec2 vUv;varying vec3 vL;varying float vA;
void main(){vUv=uv;float cw=1.;
#if defined(USE_COLOR_ALPHA)
cw=color.a;
#endif
vA=cw;
#include <beginnormal_vertex>
#include <morphnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <defaultnormal_vertex>
#ifdef FLIP_SIDED
transformedNormal=-transformedNormal;
#endif
#include <begin_vertex>
#include <morphtarget_vertex>
vL=position;
#include <skinning_vertex>
#include <project_vertex>
float z=-mvPosition.z;float t=.00135*w*cw*gl*clamp(z,.6,9.)*projectionMatrix[1][1]*.0+w*cw*gl*.0009*(.55+.45*clamp(z,.4,8.));
mvPosition.xyz+=normalize(transformedNormal)*t;mvPosition.z-=.0006*cw;gl_Position=projectionMatrix*mvPosition;if(zb>0.){vec4 q=projectionMatrix*vec4(mvPosition.xyz*(1.-zb/max(-mvPosition.z,.2)),1.);gl_Position.z=q.z/q.w*gl_Position.w;}
#include <fog_vertex>
}`,fragmentShader:`
#include <common>
#include <fog_pars_fragment>
uniform sampler2D map;uniform vec3 col;uniform float dissolve,mixK;varying vec2 vUv;varying vec3 vL;varying float vA;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
void main(){if(vA<.08)discard;vec4 t=texture2D(map,vUv);if(t.a<.35)discard;if(dissolve>0.&&vn(vL.xy*26.)*.6+vn(vL.yz*61.)*.4<dissolve+.05)discard;gl_FragColor=vec4(mix(col,t.rgb*t.rgb*.32,mixK),1.);
#include <fog_fragment>
}`});m.toneMapped=false;return m;
}
