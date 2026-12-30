// HANAKAZE · conversaciones: el dibujo de cada personaje, vivo, delante del escenario
import * as THREE from 'three';
import {Vivos} from './vivo.js';
import {VD} from './vivo_d.js';
const V=THREE.Vector3,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt)),$=s=>document.querySelector(s);
// quién es quién: dibujo, presentación, color, modelo 3D del paseo, gesto de base · es: tamaño · y: altura de los ojos
export const QUIEN={'Reena':{r:1,v:'reena',c:'#ff9a6a'},'La Otra':{v:'otra',ap:'La que se quedó',c:'#a8c0ff',i:'idle',g:'neutral'},'Nima':{v:'kess',ap:'Ladrona de cartas',c:'#8fd06a',n:'kess',i:'idle',g:'fun'},'Alba':{v:'ilyra',ap:'Hermana de la Lámpara',c:'#f0c86a',n:'ilyra',i:'g_oye',g:'suave'},'Tadeo':{v:'yunt',es:.90,dx:.085,ap:'Capitán jubilado y jardinero',c:'#d8574a',n:'yunt',i:'g_brazos',g:'firme'},'Celia':{v:'edra',ap:'Cartógrafa del Jardín',c:'#d88a9a',n:'edra',i:'g_oye',g:'neutral'},'Tule':{v:'ssilka',es:1.02,y:.42,ap:'Armera. Tres corazones',c:'#4fd0c0',n:'ssilka',i:'g_calma',g:'neutral'},'Dalia':{v:'amara',ap:'Dueña de los Baños',c:'#c07ae8',n:'amara',i:'idle',g:'suave'},'Pía':{v:'lina',ap:'Cantante sin público',c:'#ff9a4a',n:'lina',i:'g_a',g:'joy'},'Jara':{v:'brisa',es:.94,y:.475,ap:'Capitana de «La Deuda»',c:'#6ab0ff',n:'brisa',i:'idle',g:'fun'},'Rita':{v:'orla',es:1.22,y:.46,ap:'Faroles y motores',c:'#e0a050',n:'orla',i:'g_oye',g:'duda'},'Sena':{v:'galvia',ap:'Mercenaria. Cobra el doble',c:'#8aa0ff',n:'galvia',i:'g_calma',g:'fun'},'Maren':{v:'voz',es:.98,ap:'La Jardinera',c:'#46e6a4',n:'voz',i:'g_calma',g:'neutral',esp:1},'La Flor Negra':{v:'eclipse',es:1.04,ap:'Lo que nadie dijo',c:'#b06aff',n:'voz',i:'g_calma',g:'firme',esp:1},'Kaela':{v:'veshra',es:1.14,y:.45,ap:'General de los Fieles',c:'#5ab4ff',n:'veshra',i:'idle',g:'firme'},'El Podador':{v:'harg',es:1.16,y:.43,ap:'Manos de tijera',c:'#ff5a5a',g:'firme'},'Hueco':{v:'jurado',es:1.24,y:.44,ap:'Una promesa sin nadie dentro',c:'#6ab0ff',g:'firme'}};
// luz de cada sitio sobre los dibujos: tinte y contorno
const LUZ={boda:[[.94,.90,1.10,.34],[1,.52,.60,.50]],camino:[[1,.97,.90,.22],[1,.88,.66,.42]],costa:[[1,.93,.88,.25],[1,.72,.52,.50]],puerto:[[.90,.94,1.06,.25],[1,.78,.50,.45]],isla:[[.86,1.02,.96,.35],[.55,1,.80,.45]],torre:[[.92,.94,1.08,.30],[.66,.78,1,.45]],asedio:[[1.02,.93,.88,.30],[1,.62,.40,.55]],planar:[[1.03,.96,1.02,.20],[1,.80,.88,.50]],noche:[[1.04,.92,.80,.45],[1,.58,.26,.70]]};
const JEFES=[[/Podador/,'El Podador'],[/Flor Negra/,'La Flor Negra'],[/Kaela/,'Kaela'],[/Sena/,'Sena']];
export class Conversa{
  constructor(g){this.g=g;this.l=[];this.c=new V();this.la=new V();this.t=0;this.k=0;this.viv=new Vivos($('#viv'),VD,f=>(window.RUTA||(q=>q))('./'+f));this.vis=0;this.sg=1;this.ej=0;}
  get vivos(){return this.l.length>0;}
  async prepara(ns){await Promise.all(['Reena',...ns].map(n=>QUIEN[n]&&QUIEN[n].v?this.viv.trae(QUIEN[n].v).catch(e=>console.warn('dibujo',n,e)):0));}
  luz(th){const L=LUZ[th]||LUZ.camino,a=this.viv.amb;a.t=L[0];a.rim=L[1];}
  retrato(w){const q=QUIEN[w];if(!q)return null;const n=!this.viv.l.has(q.v),p=this.viv.pon(q.v);if(n&&p){p.nu=1;p.al=0;p.pose.al=0;}return p;}
  entra(w){let x=this.l.find(e=>e.w===w);if(x)return x;const q=QUIEN[w];if(!q||q.r)return null;x={w,q,s:this.l.length};const p=x.p=this.retrato(w);p.al=0;p.pose.al=0;p.gesto(q.g);p.nu=1;this.l.push(x);return x;}
  sale(w){const i=this.l.findIndex(e=>e.w===w);if(i<0)return;this.l[i].p.pose.al=0;this.l[i].p.pose.x+=80;this.l.splice(i,1);if(this.ha&&this.ha.w===w)this.ha=null;if(this.ult&&this.ult.w===w)this.ult=this.l[0]||null;}
  suelta(){this.re=0;this.l=[];this.ha=null;this.ult=null;this.vis=0;this.banda();for(const p of this.viv.l.values()){p.pose.al=0;p.habla(null);}}
  vacia(){this.l=[];this.ha=null;this.ult=null;this.vis=0;this.re=0;this.sq=null;this.sg_=null;this.jef=0;this.banda();this.viv.limpia();this.em=null;$('#emo').className='';$('#rot').classList.remove('on');}
  // alguien toma la palabra; w vacío = narración
  habla(w,m,k){const g=this.g,q=QUIEN[w];this.luz(g.fue&&g.fue.on?'noche':g.world.th);for(const p of this.viv.l.values())p.habla(null);const ant=this.ha;
    if(!q){this.ha=null;this.plano='narra';if(this.l.length||this.re)this.vis=1;this.t=0;return null;}
    this.vis=1;this.k++;const x=q.r?{w,q,p:this.retrato('Reena'),r:1}:this.entra(w);if(q.r)this.re=1;this.sm=!m;x.p.gesto(m||q.g||'neutral',m?(k??.75):.6);if(!ant||ant.w!==w){this.t=0;this.sg=q.r?-1:1;}this.ha=x;if(!q.r)this.ult=x;
    const V_=g.G.vi=g.G.vi||{};if(!q.r&&q.ap&&!V_[w]){V_[w]=1;this.plano='entrada';this.t=0;this.rotulo(x);this.banda(q.c);}else{if(this.plano==='entrada')this.banda();this.plano='habla';}return x;}
  di(t,dur,niv){const x=this.ha;if(!x)return;x.p.habla(t,dur,niv);if(this.sm&&!dur){const b=x.q.g||'neutral',d=['firme','angry'].includes(b);x.p.gesto(/^¡|¡[^!]+!$/.test(t)?(d?'grito':'joy'):/\?$/.test(t)?(d?'firme':'duda'):b,.6);}}
  banda(c){const e=$('#ban');if(!c){e.classList.remove('on');return;}e.style.setProperty('--c',c);e.classList.remove('on');void e.offsetWidth;e.classList.add('on');}
  // dónde va cada uno
  coloca(){const g=this.g,w=g.w,h=g.h,pr=w<h,S=pr?w*.186:Math.min(h*.143,w*.083),Y=pr?h*.315:h*.405,ha=this.ha,R=this.viv.l.get('reena'),pos=(p,x,y,s,al,osc,z,vel=7)=>{const P=p.pose;if(p.nu){p.nu=0;p.x=x+(x>w*.5?w*.10:-w*.10);p.y=y;p.s=s*.96;}P.x=x;P.y=y;P.s=s;P.al=al;P.osc=osc;p.z=z;p.vel=vel;};
    const sm=(q,s,y)=>{const z=S*s*(q.es||1);if(!pr)return[z,h*(q.y||.405)+(y||0)];const d=VD[q.v],b=(d.h-d.F[1])/d.F[2]*z;return[z,Math.max(Y,h*.76-b)];};
    if(this.plano==='entrada'&&ha){const u=cl(this.t/3.2),e=1-Math.pow(1-u,3),[s,y]=sm(ha.q,pr?1.10:1.30-.10*e);pos(ha.p,w*(pr?.5:.335+.02*e),y+h*(pr?0:.035),s,1,0,9,this.t<.1?30:5);if(R)pos(R,-w*.1,Y,S,0,0,1);for(const x of this.l)if(x!==ha)pos(x.p,w*1.1,Y,S,0,0,1);return;}
    const n=!ha,solo=!this.l.length;
    if(R){const a=ha&&ha.r,[s,y]=sm(QUIEN.Reena,a?1.05:.95);if(pr)pos(R,a||(solo&&this.re)?w*.5:-w*.12,y,s,a||(solo&&this.re)?1:0,n?.55:0,a?6:1);else pos(R,w*(solo?.36:.275),y+(a?0:h*.022),s,this.re?1:0,a?0:.52,a?6:2);const o=this.ult||this.l[0];R.mir=a?[solo?.05:.35,0]:[o&&!solo?.75:0,0];}
    const fr=this.ha&&!this.ha.r?this.ha:this.ult||this.l[0];let j=0;for(const x of this.l){const a=x===ha,q=x.q,f=x===fr;if(q.esp)x.p.y+=Math.sin(g.time*1.2)*.25;
      if(pr){const[s,y]=sm(q,1.05);pos(x.p,a||(n&&f)?w*.5:w*1.12,y,s,a||(n&&f)?1:0,n?.55:0,a?6:1);}
      else if(f){const[s,y]=sm(q,a?1.05:.95);pos(x.p,w*((this.re||this.l.length>1?.695:.60)+(q.dx||0)),y+(a?0:h*.022),s,1,a?0:.52,a?6:3);}
      else{j++;const[s,y]=sm(q,.80);pos(x.p,w*(j===1?.905:.50),y+h*.03,s,1,.62,0);}
      x.p.mir=[a?-.30:-.70,0];}}
  // gesto de anime junto a la cabeza: ! ? … nota y enfado
  emote(w,m){const e=$('#emo'),k={surprised:'¡!',duda:'?',sad:'…',joy:'♪',fun:'♪',angry:'#'}[m];clearTimeout(this.et);e.className='';this.em=null;if(!k||this.eu===w+m||this.plano==='entrada'||('#♪'.includes(k)&&['asedio','torre','isla'].includes(this.g.world.th)))return;this.eu=w+m;if(!this.ha)return;this.em=this.ha;e.innerHTML=k==='#'?'<svg viewBox="0 0 24 24"><path d="M9 2c0 5-2 7-7 7M15 2c0 5 2 7 7 7M9 22c0-5-2-7-7-7M15 22c0-5 2-7 7-7"/></svg>':'';if(k!=='#')e.textContent=k;e.classList.add('on',m);this.et=setTimeout(()=>{this.em=null;e.className='';},1500);}
  pintaEmote(){const x=this.em;if(!x)return;const p=x.p,sg=x.r?1:-1;$('#emo').style.transform=`translate(${(p.x+sg*p.s*1.75).toFixed(1)}px,${Math.max(60,p.y-p.s*1.35).toFixed(1)}px)`;}
  rotulo(x){const e=$('#rot');e.children[0].textContent=x.w.split(',')[0];e.children[1].textContent=x.q.ap;e.style.setProperty('--c',x.q.c||'#ff7a4a');e.classList.remove('d','on');void e.offsetWidth;e.classList.add('on');clearTimeout(this.rt);this.rt=setTimeout(()=>e.classList.remove('on'),4200);this.g.sfx&&this.g.sfx.rotulo&&this.g.sfx.rotulo();}
  update(dt){this.t+=dt;}
  // cada fotograma, esté el juego como esté
  pinta(dt){const g=this.g,st=g.state;if(st==='talk'){if(this.vis)this.coloca();}else this.sola(dt,st);this.viv.dibuja(dt);}
  // fuera de los diálogos: menú, códice, resultados y derrota
  sola(dt,st){const g=this.g,w=g.w,h=g.h,pr=w<h,cod=g.cod&&g.cod.on;let q=null,jef=0,x=.70,y=.43,s=.168;if(g.ani&&g.ani.on||g.fue&&g.fue.on||g.ama&&g.ama.on||g.arr&&g.arr.on||st==='menu'&&g.cer&&($('#cerezo').classList.contains('on')||$('#comp').classList.contains('on')||$('#jar').classList.contains('on'))||st==='end'&&$('#jar').classList.contains('on')&&!$('#jar').classList.contains('re_'))q=null;else if(cod){q=g.cod.dib;x=.72;y=.41;s=.158;}else if(st==='menu')q='Reena';else if(st==='end'){q='Reena';x=.73;y=.42;}else if(st==='fail'){q='Reena';x=.73;y=.46;s=.175;}else if(st==='cine'&&g.dib){q='Reena';x=.60;y=.45;s=.21;}else if(st==='play'&&g.pres>0&&g.preE&&g.preE.boss){const f=JEFES.find(e=>e[0].test(g.cfg.bn||''));if(f){q=f[1];x=.67;y=.45;s=.205;jef=1;}}
    if(q!==this.sq){this.sq=q;for(const p of this.viv.l.values()){p.pose.al=0;p.habla(null);}this.gt=2.5;if(q)this.viv.trae(QUIEN[q].v);if(this.jef!==jef){this.jef=jef;this.banda(jef?QUIEN[q].c:null);$('#ban').classList.toggle('d',!!jef);}if(jef){const p=this.viv.pon(QUIEN[q].v),t=g.cfg.bt;if(t)setTimeout(()=>{const z=g.voz.grita(q,[t],1.05,0);p.habla(t,z||Math.max(1.4,t.length*.062));},350);}}
    if(!q){if(this.viv.l.size&&[...this.viv.l.values()].every(p=>p.al<.01))this.viv.l.clear();return;}
    const Q=QUIEN[q],n=!this.viv.l.has(Q.v),p=this.viv.pon(Q.v),k=(Q.es||1)>1?1+(Q.es-1)*.5:Q.es||1,X=pr?w*.5:w*x,Yy=pr?h*(st==='menu'?.27:cod?.25:jef||st==='cine'?.40:.23):h*(y+((Q.y||.405)-.405)*.8),S=(pr?w*.19:Math.min(h*s,w*.098))*k;
    if(n||p.al<.01){p.al=0;p.x=X+w*.05;p.y=Yy;p.s=S*.97;if(st==='end'&&!g.free)setTimeout(()=>{if(g.state==='end')p.gesto('suave',.8);},3200);}
    if(st==='cine'){if(!p.ab_){p.ab_=1;p.cerrar=1;p.gesto('firme',.9);setTimeout(()=>{p.cerrar=0;p.gol=.5;},900);}p.ma.v+=Math.sin(g.time*2.3)*dt*1.6;}if(this.sg_!==q+st+cod){this.sg_=q+st+cod;p.gesto(jef?'angry':st==='end'?'joy':st==='fail'?'dolor':cod?Q.g:st==='cine'?'firme':'suave',.8);}p.vel=jef?7:5;Object.assign(p.pose,{x:X,y:Yy,s:S,al:1,osc:st==='fail'?.25:0});p.mir=[st==='menu'?-.12:0,0];this.luz(g.world.th);
    // en el menú cambia de humor de vez en cuando
    if(st==='menu'&&!cod){this.gt-=dt;if(this.gt<0){this.gt=5+Math.random()*6;const L=['suave','firme','fun','neutral','joy','duda'];p.gesto(L[(this.gi=((this.gi||0)+1+Math.floor(Math.random()*2))%L.length)],.7);}}}
  guino(){const p=this.viv.l.get('reena');if(!p)return;p.gesto(['joy','risa','surprised','fun'][this.gn=((this.gn??-1)+1)%4],1);p.gol=1;this.gt=3.2;}
  // detrás del retrato, el 3D se queda en segundo plano
  get tapa(){return !!this.sq&&['menu','end','fail'].includes(this.g.state)||this.g.state==='menu'&&!(this.g.ama&&this.g.ama.on||this.g.arr&&this.g.arr.on);}
  // la cámara enseña el sitio, desenfocado detrás de quien habla
  camara(dt){const g=this.g,c=g.cam,h=g.hero,pr=g.w<g.h;if(!this.vis){if(g._oc){g._oc=0;h.a.root.visible=true;}return false;}
    if(g.fue&&g.fue.on){g.fue.camara(dt);g.post.focK=.9;g.post.foc=1.2;return true;}
    const r=Math.hypot(h.p.x,h.p.z);if(this._run!==g.run+'|'+g.world.th+h.p.x.toFixed(1)){this._run=g.run+'|'+g.world.th+h.p.x.toFixed(1);this.f=this.mejor(h.p,r>.6?Math.atan2(-h.p.x,-h.p.z):h.a.root.rotation.y);this.pan=0;}
    g._oc=1;h.a.root.visible=false;this.pan=damp(this.pan||0,this.sg*.16,2.2,dt);const a=this.f+this.pan+Math.sin(g.time*.13)*.035,y=1.55+Math.sin(g.time*.19)*.03;c.position.set(h.p.x-Math.sin(a)*.5,y,h.p.z-Math.cos(a)*.5);c.lookAt(h.p.x+Math.sin(a)*6,y+(pr?.1:.55),h.p.z+Math.cos(a)*6);const fv=pr?58:44;if(Math.abs(c.fov-fv)>.01){c.fov=fv;c.updateProjectionMatrix();}g.post.foc=1.1;g.post.focK=.62;g.cp.set(h.p.x,1.2,h.p.z);return true;}
  // la dirección con más aire por delante, cerca de la natural
  mejor(p,f){const T=this.g.world.tapa;if(!T)return f;let b=f,m=-1;for(let i=-4;i<=4;i++){const a=f+i*.22;let d=0;for(;d<9;d+=.5)if(T.call(this.g.world,p.x+Math.sin(a)*(d+.6),p.z+Math.cos(a)*(d+.6)))break;const s=d-Math.abs(i)*.55;if(s>m){m=s;b=a;}}return b;}
}
