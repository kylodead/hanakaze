// HANAKAZE · lo que rodea al golpe: estilo, rotura, enemigos en el aire, orbes, avisos, fijado, guía de técnicas y cámaras de jefe
import * as THREE from 'three';
const V=THREE.Vector3,$=s=>document.querySelector(s),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t,damp=(a,b,k,dt)=>lerp(a,b,1-Math.exp(-k*dt)),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),E=t=>t*t*(3-2*t);
export const TECLA={atk:['J','x'],pes:['U','y'],dodge:['K','a'],gua:['H','1'],skill:['L','b'],ult:['I','2'],fij:['Q','3'],fra:['G','↓'],al1:['1','←'],al2:['2','↑'],al3:['3','→'],hab:['J','a']};
// ---------- estilo
const LET=['','D','C','B','A','S','SS','SSS'],PAL=['','Decente','Certera','Brava','Ardiente','Salvaje','Sin sosiego','Candelar arde'],UMB=[0,60,190,350,540,740,940,1130];
export class Estilo{
  constructor(g){this.g=g;this.reset();}
  reset(){this.v=0;this.n=0;this.h=[];this.q=0;this.mx=0;this.tot=0;this.pinta(1);}
  da(n,p){const r=this.h.filter(x=>x===n).length;this.h.push(n);if(this.h.length>8)this.h.shift();p*=[1,.72,.5,.32,.2,.12][r]??.07;this.v=Math.min(1290,this.v+p);this.tot+=p;this.q=0;this.sube();}
  sube(){let n=0;while(n<7&&this.v>=UMB[n+1])n++;if(n!==this.n){const up=n>this.n;this.n=n;this.mx=Math.max(this.mx,n);this.pinta(1);if(up&&n>1){this.g.sfx.rango&&this.g.sfx.rango(n);if(n>=6)this.g.shake=Math.max(this.g.shake,.35);}}}
  herida(){this.v=Math.max(0,this.v-260);this.sube();}
  update(dt){if(!this.v)return;this.q+=dt;this.v=Math.max(0,this.v-dt*(this.q>1.4?26+this.n*13:7+this.n*3));this.sube();const a=UMB[this.n],b=this.n<7?UMB[this.n+1]:1290;const k=Math.round(cl((this.v-a)/(b-a))*100);if(k!==this.k){this.k=k;const e=$('#rango i');if(e)e.style.transform=`scaleX(${k/100})`;}}
  pinta(){const e=$('#rango');if(!e)return;e.className=this.n?'on r'+this.n:'';e.querySelector('b').textContent=LET[this.n];e.querySelector('span').textContent=PAL[this.n];if(this.n){void e.offsetWidth;e.classList.add('p');}}
  get letra(){return LET[this.mx]||'';}
}
// ---------- rotura y aire (para Jurados, jefes y bestias)
export function encaja(e,A={},big,h){const g=e.g;
  if(!(e.roto>0)&&!A.fin){e.rt=(e.rt||0)+(A.rot??(big?22:8))*(g.slow>0?1.25:1)*(1+(g.pod?g.pod.M.ro:0));e.rtT=3.5;if(e.rt>=e.rtM&&!(e.p.y>0)){romper(e);return true;}}
  if(e.roto>0&&!(e.p.y>0)&&(e.boss||!A.alza)){e.a.root.position.x+=(Math.random()-.5)*.04;return true;}
  if(e.boss||e.du)return false;const pes=e.tp==='b'||e.tp==='t';
  if(A.alza&&!pes){lanza(e,A.alza);return true;}
  if(e.p.y>0){e.jg=(e.jg||0)+1;e.vy=A.tumba?-15:Math.max(1.6,(A.air?3.1:4.4)-e.jg*.22);e.t=0;if(!e.D)e.a.play('x_vuela',{loop:false,fade:.05,force:true,from:.12,speed:.8});else e.a.play('hit',{loop:false,fade:.05,force:true});return true;}
  if(A.tumba||A.fuego||(A.alza&&pes)){if(pes){return false;}e.st='suelo';e.t=0;e.sd=1.0;e.p.y=0;if(!e.D)e.a.play('x_vuela',{loop:false,fade:.06,force:true,from:.1,speed:1.1});else e.a.play('hit',{loop:false,fade:.05,force:true,speed:.8});return true;}
  return false;}
export function lanza(e,v){e.vy=v;e.p.y=Math.max(e.p.y,.06);e.st='aire';e.t=0;e.jg=0;e.kb&&e.kb.multiplyScalar(.15);if(!e.D)e.a.play('x_vuela',{loop:false,fade:.06,force:true,from:.12,speed:.7});else e.a.play('hit',{loop:false,fade:.06,force:true,speed:.7});}
// los Huecos y los jefes también pierden chapa
const TRO=['jcapa','jmasca','jtela','jmascb','jencaje','jpaja','jcuero'];
function suelta(e){const g=e.g;if(!g.arm||e.D)return;const p=e.p.clone().setY(e.boss?1.6:1.25);g.arm.ch.echa(p,e.boss?16:9,{c:'#c8bca4',v:4.4,up:3.6,r:.25,vida:1.9,s:e.boss?1.5:1.1});g.arm.pe.echa(p,10,{c:e.cc||'#8ac8ff',v:2.6,up:2.6,r:.3,g:2.4,vida:2,fl:6});if(e.ms){e.ab=e.ab||[];const L=TRO.filter(k=>!e.ab.includes(k)).slice(0,2);for(const k of L){e.ab.push(k);for(const q of e.ms)if(q.m.userData.nm===k){q.m.uniforms.dissolve.value=1.2;if(q.ol)q.ol.uniforms.dissolve.value=1.2;}}}}
export function romper(e){const g=e.g;e.roto=e.boss?6.5:4.4;e.rt=0;e.st='roto';e.t=0;suelta(e);e.vy=0;e.a.rootK=0;e.a.play(e.D?'idle':'x_kao',{fade:.18,force:true,speed:e.D?.30:1});g.sfx.rotura&&g.sfx.rotura(e.boss);g.hitstop(e.boss?.22:.1);g.slow=Math.max(g.slow,e.boss?.9:.25);g.shake=Math.max(g.shake,e.boss?1.2:.5);const q=e.p.clone().setY(e.boss?1.8:1.3);g.rg.add('flash',q,{s:e.boss?2.6:1.3,d:.35,c:'#b08a40',cam:g.cam});g.rg.add('ring',e.p.clone().setY(.05),{s:e.boss?5:2.4,d:.5,c:'#8a6a30',flat:true});g.sp.emit(q,e.boss?90:36,{sp:e.boss?10:7,up:3,c:[3,2.4,1.2],life:.8});g.num.add(q.clone().setY(q.y+(e.boss?1.5:1.0)),'¡ROTO!','pr');g.est.da('rotura',60);g.guia&&g.guia.pide('remate');}
// devuelve true si el enemigo está en el aire, en el suelo o roto
export function suspendido(e,dt){const g=e.g,a=e.a;if(e.rtT>0){e.rtT-=dt;}else if(e.rt>0)e.rt=Math.max(0,e.rt-dt*(e.boss?14:22));if(e.roto>0)e.roto-=dt;
  if(e.st==='dead'&&e.p.y>0){e.vy=(e.vy||0)-24*dt;e.p.y=Math.max(0,e.p.y+e.vy*dt);return false;}
  if(e.st!=='aire'&&e.st!=='suelo'&&e.st!=='roto')return false;
  if(e.st==='aire'){e.vy-=(e.vy>0?17:12)*dt;e.p.y+=e.vy*dt;if(!e.D&&a.cur&&a.name==='x_vuela'&&a.cur.time>.30)a.cur.timeScale=0;if(e.p.y<=0){const f=e.vy<-9;e.p.y=0;e.vy=0;e.st='suelo';e.t=0;e.sd=f?1.25:.9;if(a.cur)a.cur.timeScale=1;g.rg.add('ring',e.p.clone().setY(.05),{s:f?2.6:1.6,d:.35,c:'#d8c4a8',flat:true});g.sp.emit(e.p.clone().setY(.1),f?26:10,{sp:3,up:1.6,c:[.7,.6,.5],life:.5});g.sfx.noise(.2,300,90,.7,.4,'lowpass');if(e.roto>0){e.st='roto';a.play(e.D?'idle':'x_kao',{fade:.2,force:true,speed:e.D?.30:1});}}}
  else if(e.st==='suelo'){if(!e.D&&e.t>.45&&!e.lv){e.lv=1;a.play('x_tumba',{loop:false,fade:.15,force:true,speed:1.7});}if(e.t>e.sd){e.lv=0;e.st='idle';e.cd=.5+Math.random()*.6;}}
  else{if(e.roto<=0){e.st='idle';e.cd=.7;if(e.boss){const o=e.p.clone().setY(.06);g.rg.add('ring',o,{s:5,d:.6,c:e.cc,flat:true});g.sfx.boom();const h=g.hero;if(Math.hypot(h.p.x-e.p.x,h.p.z-e.p.z)<3+(e.rad||0)&&h.inv<=0){h.kb=5;h.st==='guard'||(h.st='hit',h.t=0,h.go('dolor2',{loop:false,fade:.06,force:true}));}}}else if(Math.random()<.25)g.sp.emit(e.p.clone().setY(e.boss?2.2:1.7),1,{sp:.8,up:.6,c:[2.6,2.2,1.],life:.5,grav:-.5,r:.4});}
  if(e.kb){e.p.x+=e.kb.x*dt;e.p.z+=e.kb.z*dt;e.kb.multiplyScalar(Math.exp(-6*dt));}g.world.lim(e.p,.4);g.world.choca&&g.world.choca(e.p,.36);
  a.update(dt);barra(e);return true;}
export function barra(e){if(!e.bar)return;const g=e.g,q=e._bq=e._bq||new V();q.set(e.p.x,(e.D?e.D.al:2.12)+(e.p.y||0),e.p.z).project(g.cam);e.bar.style.transform=`translate(${(q.x*.5+.5)*g.w-32}px,${(-q.y*.5+.5)*g.h}px)`;e.bar.style.opacity=q.z<1&&e.sp<=0?1:0;e.bar.firstChild.style.transform=`scaleX(${cl(e.hp/e.max)})`;const u=e.bar.children[1];if(u)u.style.transform=`scaleX(${e.roto>0?1:cl((e.rt||0)/e.rtM)})`;e.bar.classList.toggle('ro',e.roto>0);}
// ---------- orbes: vida y ascuas que vuelan hacia Reena
export class Orbes{
  constructor(g,n=120){this.g=g;this.n=n;this.L=[];const G=new THREE.BufferGeometry();this.P=new Float32Array(n*3);this.C=new Float32Array(n*4);G.setAttribute('position',new THREE.BufferAttribute(this.P,3));G.setAttribute('c',new THREE.BufferAttribute(this.C,4));const m=this.m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{h:{value:900}},vertexShader:'attribute vec4 c;varying vec4 k;uniform float h;void main(){k=c;vec4 q=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*q;gl_PointSize=c.a*h/max(.2,-q.z);}',fragmentShader:'varying vec4 k;void main(){float r=length(gl_PointCoord-.5)*2.;float a=smoothstep(.42,.0,r)*2.6+pow(max(0.,1.-r),2.5)*1.1;gl_FragColor=vec4(mix(k.rgb,vec3(1.8),smoothstep(.3,.0,r))*a,1.);}'});m.toneMapped=false;this.o=new THREE.Points(G,m);this.o.frustumCulled=false;this.o.renderOrder=9;g.s.add(this.o);this.G=G;}
  suelta(p,n,t){for(let i=0;i<n&&this.L.length<this.n;i++){const a=Math.random()*6.283,s=1.5+Math.random()*2.6;this.L.push({p:p.clone().setY(Math.max(.5,p.y)),v:new V(Math.cos(a)*s,3+Math.random()*2.6,Math.sin(a)*s),t:0,k:t,w:.45+Math.random()*.35});}}
  // al morir un enemigo
  premio(e){const g=this.g,h=g.hero,q=e.p.clone().setY(1.1+(e.p.y||0)),k=1+g.est.n*.18;this.suelta(q,Math.round((e.boss?22:3+Math.random()*2)*k),'a');if(e.boss||h.hp<h.max*.75)this.suelta(q,e.boss?10:h.hp<h.max*.4?3:1,'v');}
  update(dt){const g=this.g,h=g.hero,tg=this._t=this._t||new V();tg.set(h.p.x,1.05+(h.y||0),h.p.z);this.m.uniforms.h.value=g.h*1.15;this.L=this.L.filter(o=>{o.t+=dt;if(o.t<o.w){o.v.y-=11*dt;o.p.addScaledVector(o.v,dt);if(o.p.y<.14){o.p.y=.14;o.v.y=Math.abs(o.v.y)*.45;o.v.x*=.7;o.v.z*=.7;}}else{const d=o.p.distanceTo(tg),s=Math.min(d/Math.max(dt,.001),(o.t-o.w)*26+3);o.p.addScaledVector(o.v.copy(tg).sub(o.p).normalize(),s*dt);if(d<.35){if(o.k==='a'){g.asc=(g.asc||0)+1;const e=$('#asc');if(e){e.textContent=g.asc;e.parentNode.classList.add('on');}}else{h.hp=Math.min(h.max,h.hp+h.max*.022*(1+g.pod.M.cu+g.pod.M.orb));}g.sfx.orbe&&g.sfx.orbe(o.k);return false;}}return true;});const P=this.P,C=this.C;for(let i=0;i<this.n;i++){const o=this.L[i];if(!o){C[i*4+3]=0;continue;}P[i*3]=o.p.x;P[i*3+1]=o.p.y;P[i*3+2]=o.p.z;const a=o.k==='a';C[i*4]=a?1.6:.35;C[i*4+1]=a?.62:1.5;C[i*4+2]=a?.18:.6;C[i*4+3]=.17;}this.G.attributes.position.needsUpdate=true;this.G.attributes.c.needsUpdate=true;this.o.visible=this.L.length>0;}
  clear(){this.L=[];}
}
// ---------- avisos fuera de cámara y marca del objetivo fijado
export class Avisos{
  constructor(g){this.g=g;this.e=[];for(let i=0;i<4;i++){const d=document.createElement('div');d.className='av';$('#nums').append(d);this.e.push(d);}this.m=document.createElement('div');this.m.className='fj';this.m.innerHTML='<i></i>';$('#nums').append(this.m);this.r=document.createElement('div');this.r.className='rm';$('#nums').append(this.r);this.v=new V();}
  update(){const g=this.g,v=this.v;let k=0;const on=g.state==='play'&&!g.pas&&!(g.pres>0)&&!g.finC;if(on)for(const e of g.en){if(k>=4)break;if(e.dead||e.gone||e.done||(e.st!=='atk'&&e.st!=='cast'))continue;v.set(e.p.x,1.2,e.p.z).project(g.cam);let x=v.x,y=v.y;const f=v.z>1;if(f){x=-x;y=-1;}if(!f&&Math.abs(x)<1&&Math.abs(y)<1.05)continue;const a=Math.atan2(y,x*g.w/g.h),d=this.e[k++];const X=Math.cos(a),Y=Math.sin(a),s=Math.min((g.w/2-46)/Math.max(.001,Math.abs(X)),(g.h/2-46)/Math.max(.001,Math.abs(Y)));d.style.transform=`translate(${g.w/2+X*s}px,${g.h/2-Y*s}px) rotate(${-a}rad)`;d.style.opacity=1;}
    for(;k<4;k++)this.e[k].style.opacity=0;const t=g.fijo;if(on&&t&&!t.dead&&!t.gone){v.set(t.p.x,(t.D?t.D.alt:1.15)+(t.p.y||0),t.p.z).project(g.cam);this.m.style.transform=`translate(${(v.x*.5+.5)*g.w}px,${(-v.y*.5+.5)*g.h}px)`;this.m.style.opacity=v.z<1?1:0;}else this.m.style.opacity=0;
    const q=on?g.rematable(g.hero.p):null;if(q){v.set(q.p.x,(q.boss?2.3:1.75),q.p.z).project(g.cam);const s=g.tecla('pes');if(this.s!==s){this.s=s;this.r.innerHTML='<kbd></kbd> Remate';this.r.firstChild.textContent=s;}this.r.style.transform=`translate(${(v.x*.5+.5)*g.w}px,${(-v.y*.5+.5)*g.h}px) translate(-50%,-100%)`;this.r.style.opacity=1;}else this.r.style.opacity=0;}
}
// ---------- guía: una técnica cada vez, se va cuando la haces
export const TEC={
 combo:['Encadena cuatro ligeros',['atk','atk','atk','atk'],'El cuarto golpe rompe la guardia.'],
 alza:['Lanza al enemigo por los aires',['pes'],'Un fuerte sin combo previo levanta a los enemigos ligeros.'],
 sigue:['Síguelo en el salto',['pes'],'Mantén el botón del lanzamiento, o ataca justo después, y Reena salta detrás. Hasta tres tajos en el aire.'],
 caida:['Remata la caída',['pes'],'En el aire, un fuerte te clava contra el suelo y tumba a todos los de alrededor.'],
 estocada:['Estocada',['atk','pes'],'Un ligero y un fuerte. Cruza la distancia y es lo que más rompe.'],
 torbellino:['Torbellino',['atk','atk','pes'],'Dos ligeros y un fuerte. Atrae a los que te rodean.'],
 brasero:['Brasero',['atk','atk','atk','pes'],'Tres ligeros y un fuerte. Lento, pero estalla.'],
 carga:['Ola de brasa',['pes'],'Mantén el fuerte hasta que la hoja brille y suelta. Golpea lejos.'],
 perfecta:['Esquiva perfecta',['dodge'],'Esquiva justo cuando el enemigo destella. El tiempo se frena.'],
 parada:['Parada',['gua'],'Levanta la guardia en el último instante. Devuelve los proyectiles y aturde.'],
 remate:['Remate',['pes'],'Cuando un enemigo se rompe, acércate y pulsa el fuerte.'],
 fijar:['Fija un objetivo',['fij'],'La cámara lo sigue. Vuelve a pulsar para soltarlo.'],
 choque:['Choque de espadas',['atk'],'Si tu tajo y el de un jefe llegan a la vez, las hojas se quedan trabadas. Pulsa cada vez que se cierre el aro.'],
 aliado:['Llama a tu gente',['al1'],'Tras una parada o una esquiva perfecta entran con más fuerza y vuelven antes.'],
 pieza:['La armadura cede antes que tú',[],'Cada pieza perdida te hace más ligera y te deja más expuesta. Un remate te cose una.'],
 frasco:['Bebe del frasco',['fra'],'Tienes tres por episodio.']};
// dibuja la secuencia de botones; si se repiten, los agrupa
export const teclas=(g,k)=>{const L=[];for(const x of k){const u=L[L.length-1];if(u&&u[0]===x)u[1]++;else L.push([x,1]);}const t=document.body.classList.contains('touch')&&!g.mando.act;return(t?L:k.map(x=>[x,1])).map(([x,n])=>{const s=document.createElement('kbd');s.textContent=g.tecla(x)+(n>1?' ×'+n:'');return s.outerHTML;}).join('<i>›</i>');};
const URG=new Set(['remate','pieza','frasco','aliado']);
export class Guia{
  constructor(g){this.g=g;this.q=[];this.e=$('#guia');}
  pide(...L){const h=this.g.G&&this.g.G.gu||{};for(const x of L)if(TEC[x]&&!h[x]){const i=this.q.indexOf(x);if(URG.has(x)){if(i>=0)this.q.splice(i,1);this.q.unshift(x);clearTimeout(this.tm);}else if(i<0)this.q.push(x);}this.ver();}
  ver(){const x=this.q[0],e=this.e;if(!e)return;if(!x){e.classList.remove('on');this.a=null;return;}if(this.a===x)return;this.a=x;const[t,k,d]=TEC[x];e.className='on';e.innerHTML='<b></b><div></div><p></p>';e.children[0].textContent=t;e.children[1].innerHTML=teclas(this.g,k);e.children[2].textContent=d;}
  hecho(x){if(!this.g.G)return;const h=this.g.G.gu=this.g.G.gu||{};if(!h[x]){h[x]=1;this.g.save();}const i=this.q.indexOf(x);if(i<0)return;this.q.splice(i,1);if(this.a===x){this.e.classList.add('ok');this.g.sfx.ui();clearTimeout(this.tm);this.tm=setTimeout(()=>{this.a=null;this.ver();},900);}}
  borra(){this.q=[];this.a=null;clearTimeout(this.tm);this.e&&this.e.classList.remove('on');}
}
// ---------- cámaras: presentación, remate y caída del jefe
export function camaraCombate(g,dt){const c=g.cam,h=g.hero.p,v=g._cv=g._cv||new V();const fov=f=>{if(Math.abs(c.fov-f)>.05){c.fov=f;c.updateProjectionMatrix();}};const pr=g.w<g.h?1.3:1;
  if(g.cho&&g.cho.on)return g.cho.camara(g.rdt||dt);
  if(g.pres>0&&g.preE){const e=g.preE,D=g.preD,t=1-g.pres/D;g.pres-=dt;const f=e.a.root.rotation.y+(e.f?0:Math.atan2(h.x-e.p.x,h.z-e.p.z)-e.a.root.rotation.y)*0,al=e.D?e.D.al:2.4,R=(e.rad||.7)+(e.D?2.6:1.35),k=E(cl(t*1.05));const H=e.a.head?e.a.head.getWorldPosition(v):v.copy(e.p).setY(al*.7);const a=f+lerp(.85,.22,k),d=lerp(R*1.45,R*1.05,k)*pr;c.position.set(H.x+Math.sin(a)*d,Math.max(.25,lerp(.35,H.y*.72,k)),H.z+Math.cos(a)*d);c.lookAt(H.x-Math.cos(a)*.25*(e.D?2:1),H.y-(e.D?.35:.28)*lerp(1.6,1,k),H.z+Math.sin(a)*.25*(e.D?2:1));(g._qf=g._qf||new V()).copy(H);fov(lerp(46,36,k));g.post.foc=c.position.distanceTo(H);g.post.focK=.7;g.cp.set(h.x,1.2,h.z);if(g.pres<=0){g.pres=0;g.post.focK=0;g.yaw=Math.atan2(h.x-e.p.x,h.z-e.p.z);fov(g.w<g.h?62:48);}return true;}
  if(g.finC){const F=g.finC,e=F.e;F.t+=g.rdt||dt;const t=cl(F.t/F.d),mx=(h.x+e.p.x)/2,mz=(h.z+e.p.z)/2,b=Math.atan2(h.x-e.p.x,h.z-e.p.z),R=(e.boss?3.2+(e.rad||.5)*1.5:2.7)*pr,a=b+F.sg*lerp(1.25,.45,E(t));const d=R*lerp(.92,1.22,t);c.position.set(mx+Math.sin(a)*d,lerp(.55,1.35,E(t)),mz+Math.cos(a)*d);c.lookAt(mx,e.boss?1.45:1.05,mz);(g._qf=g._qf||new V()).set(mx,1.1,mz);fov(lerp(40,50,t));g.post.foc=d;g.post.focK=.55;g.cp.set(h.x,1.2,h.z);if(t>=1){g.finC=null;g.post.focK=0;}return true;}
  if(g.mueC){const M=g.mueC,e=M.e;M.t+=g.rdt||dt;const t=cl(M.t/M.d),R=((e.rad||.6)*1.6+(e.D?4.2:2.6))*pr,a=M.a+t*.65;const H=e.a.head?e.a.head.getWorldPosition(v):v.copy(e.p).setY((e.D?e.D.al:1.8)*.6);const hy=M.y=M.y===undefined?H.y:M.y+(H.y-M.y)*Math.min(1,5*(g.rdt||dt)),mx=(e.p.x+H.x)/2,mz=(e.p.z+H.z)/2;c.position.set(mx+Math.sin(a)*R,Math.max(.45,hy*.62+.25*t),mz+Math.cos(a)*R);c.lookAt(mx,hy*.66,mz);(g._qf=g._qf||new V()).set(mx,Math.max(.8,hy*.66),mz);fov(44);g.post.foc=R;g.post.focK=.5;g.cp.set(h.x,1.2,h.z);if(t>=1||g.state==='talk'){g.mueC=null;g.post.focK=0;}return true;}
  return false;}

// un jefe no se deja encadenar para siempre: aguanta una tanda, suelta a Reena y contesta
export function harto(e){if(!e.boss||e.roto>0||e.g.pat)return false;e.cs=(e.cs||0)+1;if(e.cs<(e.fu?9:12)||e.st==='atk')return false;e.cs=0;const g=e.g,h=g.hero;e.poise=e.p0;e.kb=null;g.rg.add('ring',e.p.clone().setY(.05),{s:(e.rad||.7)*2.4+2.6,d:.45,c:e.cc,flat:true});g.rg.add('ring',e.p.clone().setY(1.1),{s:(e.rad||.7)*1.6+1.4,d:.3,c:'#fff0d8',cam:g.cam});g.sfx.noise(.35,420,120,.9,.7);g.shake=Math.max(g.shake,.7);e.emT=.24;h.cad=0;const D=e.p.distanceTo(h.p);e.st='idle';e.t=0;e.start(D+1.2);e.ira=1;return true;}
export function empuja(e,dt){if(!(e.emT>0))return;e.emT-=dt;const h=e.g.hero,x=h.p.x-e.p.x,z=h.p.z-e.p.z,l=Math.hypot(x,z)||1;if(l<(e.rad||.7)+3.2){h.p.x+=x/l*9*dt;h.p.z+=z/l*9*dt;}}
