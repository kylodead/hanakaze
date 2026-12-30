// HANAKAZE · poder: suma lo que dan nivel, forja, armadura, cerezo, compañía y dones, y reparte sus efectos en combate
import * as THREE from 'three';
import {nivel} from './nivel.js';import {ARM} from './arm.js';import {HEROES} from './heroes.js';import {GENTE,fuerza,cara,CORO,GRITO} from './reparto.js';import {CEREZO} from './cerezo.js';
const V=THREE.Vector3,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),$=s=>document.querySelector(s);
const K=['dm','li','pe','ai','sk','ul','vm','en','cr','cd','ve','re','ar','cu','ro','pf','ct','al','asc','pol','fr','quema','hiela','rayo','bomba','sed','esp','acecha','exec','lleno','filo','seg','pie','pet','onr','orb','est','eco','este','lig','rem','car','furia','coro'];
export const nada=()=>{const M={};for(const k of K)M[k]=0;return M;};
export const suma=(M,o,k=1)=>{for(const q in o)M[q]=(M[q]||0)+o[q]*k;return M;};
const p=v=>Math.round(v*100)+' %';
// cómo se cuenta cada cosa
export const DICE={dm:v=>`+${p(v)} de daño`,li:v=>`+${p(v)} con ataques ligeros`,pe:v=>`+${p(v)} con ataques fuertes`,ai:v=>`+${p(v)} en el aire`,sk:v=>`+${p(v)} con la habilidad`,ul:v=>`+${p(v)} con la definitiva`,vm:v=>`+${p(v)} de vida`,en:v=>`+${p(v)} de energía`,cr:v=>`+${p(v)} de críticos`,cd:v=>`+${p(v)} de daño crítico`,ve:v=>`+${p(v)} de velocidad`,re:v=>`-${p(v)} de daño recibido`,ar:v=>`Armadura un ${p(v)} más dura`,cu:v=>`+${p(v)} de curación`,ro:v=>`+${p(v)} de rotura`,pf:v=>`+${p(v)} tras una esquiva perfecta`,ct:v=>`+${p(v)} tras una parada`,al:v=>`Aliados un ${p(v)} antes`,asc:v=>`+${p(v)} de ascuas`,pol:v=>`+${p(v)} de polen`,fr:v=>`${Math.round(v)} frasco${v>1?'s':''} más`,quema:v=>`${p(cl(v*.35))} de prender al golpear`,hiela:v=>`${p(cl(v))} de helar al golpear`,rayo:v=>`${p(cl(v*.14))} de soltar un rayo`,bomba:v=>`${p(cl(v))} de que estallen al caer`,sed:v=>`Curas un ${(v*100).toFixed(1).replace('.',',')} % del daño`,esp:v=>`Devuelves un ${p(v)} del daño`,exec:v=>`+${p(v)} contra enemigos malheridos`,lleno:v=>`+${p(v)} con la vida llena`,filo:v=>`+${p(v)} con poca vida`,seg:v=>`${p(cl(v))} de levantarte al caer`,orb:v=>`Los orbes curan un ${p(v)} más`,est:v=>`+${p(v)} de estilo`,rem:v=>`+${p(v)} en los remates`};
export const cuenta=o=>Object.entries(o).map(([k,v])=>DICE[k]?DICE[k](v):'').filter(Boolean);
export class Poder{
  constructor(g){this.g=g;this.M=nada();this.zero();}
  zero(){this.tp=0;this.tc=0;this.tf=0;this.hil=0;this.seg=0;this.cg=0;}
  // quién la acompaña
  comp(){const G=this.g.G||{};return(G.com||[]).filter(k=>GENTE[k]&&(G.gen||{})[k]!==undefined);}
  recalcula(){const g=this.g,G=g.G||{},M=nada(),A=g.arm?g.arm.D:ARM.brasa,gr=((G.arm||{})[g.arm?g.arm.id:'brasa'])||0,f=G.f||[0,0,0];
    this.nv=nivel(G.xp).n;suma(M,A.m,1+gr*.12);{const H=HEROES[g.arm?g.arm.quien:'reena'];if(H)suma(M,H.m);}M.ar+=gr*.12;M.vm+=gr*.03;M.dm+=f[0]*.05;M.vm+=f[1]*.05;M.en+=f[2]*.06;
    for(const k in G.cer||{}){const n=CEREZO.find(x=>x.id===k);if(n)suma(M,n.m,G.cer[k]);}
    const F=(g.mis&&g.F&&g.F.m)||(G.F&&G.F.m);if(F)suma(M,F);for(const k of this.comp())suma(M,GENTE[k].lz,fuerza(G.gen[k]));
    if(g.arr)g.arr.suma(M);if(g.jar&&g.jar.on)g.jar.suma(M);this.M=M;return M;}
  // al empezar un combate
  empieza(){this.zero();const s=this.M.seg;this.seg=Math.floor(s)+(Math.random()<s%1?1:0);}
  // multiplicador de un golpe
  dano(A,e,cr){const g=this.g,M=this.M,h=g.hero,n=A.n||'';let k=1+M.dm;if(/^a[1-4]$/.test(n))k+=M.li;else if(/^(alza|estocada|torbellino|brasero|ola)$/.test(n))k+=M.pe;else if(/^(aire|picado)/.test(n))k+=M.ai;else if(n==='embate'||A.sk)k+=M.sk;else if(A.ul)k+=M.ul;else if(A.fin)k+=M.rem;if(n==='ola')k+=M.car;
    const v=h.hp/h.max;if(v>.9)k+=M.lleno;if(v<.4)k+=M.filo;if(e.max&&e.hp<e.max*.3)k+=M.exec;if(this.tp>0)k+=M.pf;if(this.tc>0)k+=M.ct;if(this.tf>0)k+=M.furia;if(e.hl>0)k+=.10;k*=1+g.arm.fal*(M.lig?.03:.015);return k;}
  crit(){const M=this.M;if(M.acecha&&this.cg){this.cg=0;return 1;}return M.cr;}
  // al acertar
  alGolpe(e,A,d,cr){const M=this.M,g=this.g,h=g.hero;if(M.sed&&h.hp>0)h.hp=Math.min(h.max,h.hp+d*M.sed*.6);if(e.fijo||e.dead)return;const fu=A.big?1.6:1;if(M.quema&&Math.random()<M.quema*.35*fu)this.prende(e,3);if(M.hiela&&Math.random()<M.hiela*.5*fu)this.hiela(e,2.2);if(M.rayo&&Math.random()<M.rayo*.14*fu)this.rayo(e,70*h.dm);}
  prende(e,t){if(e.fijo)return;e.qm=Math.max(e.qm||0,t);e.qd=(11+this.g.hero.dm*13)*(1+this.M.quema*.35);}
  hiela(e,t){if(e.fijo)return;if(!(e.hl>0)){this.g.sfx.tone(.18,2400,3200,.05,'triangle');this.g.rg.add('ring',e.p.clone().setY(1),{s:1.6,d:.3,c:'#a8e4ff',cam:this.g.cam});}e.hl=Math.max(e.hl||0,e.boss?t*.5:t);}
  rayo(e,d){const g=this.g,L=g.en.filter(x=>x!==e&&!x.dead&&!x.gone&&!(x.sp>0)&&x.p.distanceTo(e.p)<6).slice(0,2);for(const x of[e,...L]){g.rg.add('pillar',x.p.clone().setY(2.6),{s:.5,sy:3.4,d:.3,c:'#a9c8ff',cam:g.cam});g.sp.emit(x.p.clone().setY(1.2),14,{sp:6,up:2,c:[1.4,1.8,3.2],life:.35});this.hiere(x,d,'#a9c8ff');}g.sfx.tone(.12,1800,300,.14,'sawtooth');}
  // daño que no es un tajo: no interrumpe
  hiere(e,d,c){if(e.dead||e.gone||e.fijo||e.sp>0)return;const g=this.g;d=Math.round(d*(1+this.M.dm*.5));e.hp-=d;g.num.add(e.p.clone().setY(1.9+(e.p.y||0)),d,'ef');if(e.hp<=0){e.hp=1;e.hit(2,g.hero,false,false,{n:'eco',rot:0});}}
  onda(p,r,d,c,o={}){const g=this.g;g.rg.add('ring',p.clone().setY(.06),{s:r*1.35,d:.5,c,flat:true});g.sp.emit(p.clone().setY(.6),30,{sp:7,up:2.5,c:o.sp||[2.4,1.2,.5],life:.6});for(const e of g.en){if(e.dead||e.gone||e.sp>0||Math.hypot(e.p.x-p.x,e.p.z-p.z)>r+(e.rad||0))continue;if(o.hiela)this.hiela(e,o.hiela);if(o.prende)this.prende(e,o.prende);if(d)this.hiere(e,d*(.9+Math.random()*.2),c);if(o.emp&&!e.boss&&!e.dead){const x=e.p.x-p.x,z=e.p.z-p.z,l=Math.hypot(x,z)||1;e.kb=new V(x/l*o.emp,0,z/l*o.emp);}}}
  alMatar(e){const M=this.M,g=this.g;if(M.bomba&&Math.random()<M.bomba){this.onda(e.p,3,120*g.hero.dm,'#ff8a4a',{prende:M.quema?2:0});g.sfx.boom();}if(M.pet){this.hil+=M.pet*(e.boss?4:1);while(this.hil>=1){this.hil--;g.arm.cose(1);}}}
  alEsquivar(){const M=this.M,g=this.g;this.tp=4;this.cg=1;if(M.este)this.onda(g.hero.p,3,90*M.este*g.hero.dm,'#a9f0d8',{sp:[.8,2.2,1.6],emp:4});}
  alParar(){const M=this.M,g=this.g;this.tc=5;if(M.eco)this.onda(g.hero.p,3.4,130*M.eco*g.hero.dm,'#ffd890',{sp:[2.6,2.,1.],emp:6});}
  alRomper(q,p){const M=this.M,g=this.g;this.tf=5;if(!g.pas)for(const e of g.en){if(e.dead||e.gone||e.boss)continue;const x=e.p.x-g.hero.p.x,z=e.p.z-g.hero.p.z,l=Math.hypot(x,z)||1;if(l<2.4)e.kb=new V(x/l*4.5,0,z/l*4.5);}if(M.onr){this.onda(g.hero.p,3.6,150*M.onr*g.hero.dm,g.arm.D.c,{emp:6});g.sfx.boom();}}
  alRematar(e){const M=this.M,g=this.g;this.nr=(this.nr||0)+1;g.arm.cose((e.boss||e.el||this.nr%2===0?1:0)+Math.floor(M.pie+Math.random()*.999*(M.pie%1?1:0)));if(M.cu&&g.arm.id==='marea')this.cura(g.hero.max*.05);}
  cura(v){const g=this.g,h=g.hero;v=Math.round(v*(1+this.M.cu));if(h.hp<=0||v<1)return;h.hp=Math.min(h.max,h.hp+v);g.num.add(h.p.clone().setY(1.95),'+'+v,'cu');}
  // devuelve lo que de verdad duele
  alHerir(d,e){const M=this.M,g=this.g;const t=g.arm.i<g.arm.ord.length?1-g.arm.lig:0;const q=d*(1-cl(M.re,0,.6))*(1-.24*t);g.arm.golpe(d);if(M.esp&&e&&!e.dead)this.hiere(e,d*M.esp*2.2,'#9fd07a');return q;}
  // la definitiva: cada acompañante hace lo suyo
  coro(){const g=this.g,h=g.hero,L=this.comp();L.forEach((k,i)=>setTimeout(()=>{if(g.state!=='play'||h.hp<=0)return;const x=GENTE[k],f=fuerza(g.G.gen[k])*(1+this.M.coro),p=h.p;g.ani&&g.ani.franja(cara(k),x.n,CORO[x.co],x.c,!!GENTE[k].m);g.voz.grita(x.n,[GRITO[k]],1,0);switch(x.co){
      case'filo':for(let j=0;j<5;j++)setTimeout(()=>{const T=g.en.filter(e=>!e.dead&&!e.gone&&!(e.sp>0));const e=T[j%Math.max(1,T.length)];if(e){g.rg.add('cut',e.p.clone().setY(1.2),{s:2.6,sy:.6,d:.25,c:x.c,cam:g.cam,rot:Math.random()*3});this.hiere(e,75*f*h.dm,x.c);g.sfx.hit();}},j*90);break;
      case'cura':this.cura(h.max*.12*f);g.sfx.heal();break;case'muro':h.esc=Math.max(h.esc||0,1+Math.round(f));g.num.add(p.clone().setY(2),'ESCUDO','pr');break;
      case'orbes':g.orb.suelta(p.clone().setY(1.2),Math.round(6*f),'a');g.orb.suelta(p.clone().setY(1.2),3,'v');break;case'cose':g.arm.cose(1+Math.round(f));break;case'brio':h.en=Math.min(100,h.en+18*f);break;
      case'brasa':this.onda(p,8,70*f*h.dm,'#ff7a3a',{prende:3+f});g.sfx.boom();break;case'hielo':this.onda(p,9,40*f*h.dm,'#a8e4ff',{hiela:2+f,sp:[.8,1.8,3]});break;case'ola':this.onda(p,7,95*f*h.dm,'#5ac8ff',{emp:9,sp:[.5,1.6,2.8]});g.sfx.boom();break;
      case'rayo':g.en.filter(e=>!e.dead&&!e.gone&&!(e.sp>0)).slice(0,5).forEach((e,j)=>setTimeout(()=>this.rayo(e,60*f*h.dm),j*110));break;}},1250+i*520));}
  update(dt){const g=this.g;if(this.tp>0)this.tp-=dt;if(this.tc>0)this.tc-=dt;if(this.tf>0)this.tf-=dt;for(const e of g.en){if(e.dead||e.gone||e.fijo)continue;if(e.hl>0){e.hl-=dt;if(Math.random()<.25)g.sp.emit(e.p.clone().setY(1+Math.random()),1,{sp:.4,up:.2,c:[.9,1.7,2.6],life:.6,grav:0,r:.4});}if(e.qm>0){e.qm-=dt;e.qt=(e.qt||0)+dt;if(Math.random()<.5)g.sp.emit(e.p.clone().setY(.6+Math.random()*.9+(e.p.y||0)),1,{sp:.5,up:2,c:[2.8,1.,.25],life:.5,grav:-1.5,r:.35});if(e.qt>.5){e.qt=0;this.hiere(e,e.qd,'#ff8a3a');}}}}
}
