// HANAKAZE · quién empuña el arma: cuerpo, arma y traje propio
import {Actor} from './actor.js';import {dress} from './dress.js';import {giveSword} from './heroina.js';
export const HEROES={
 reena:{n:'Reena',t:'Caballera de la brasa',i:'ho_reena.webp',b:'y_base',w:'espada',a:'brasa',m:{},d:'La historia es suya. Equilibrada en todo.'}};
export class Elenco{
  constructor(g){this.g=g;this.L={};}
  get k(){return this.g.hero&&this.g.hero.a.quien||'reena';}
  get q(){return'reena';}      // David solo quiere manejar a Reena; las otras tres son personajes de la historia
  async trae(k){return this.L[k]=this.L[k]||(async()=>{const g=this.g,H=HEROES[k],[b,w]=await Promise.all([g.asset(H.b),g.asset(H.w)]);const a=new Actor(b,g.cl,{});a.quien=k;a.root.visible=false;g.s.add(a.root);return{a,sw:giveSword(a,w,1,null,dress)};})();}
  marca(k){const H=HEROES[k],e=document.querySelector('#rt_ i'),b=document.querySelector('#hud .tl>b');if(e){e.style.background=`center/118% url(${(globalThis.RUTA||(f=>f))(H.i)})`;}if(b&&b.firstChild)b.firstChild.textContent=H.n+' ';}
  // cambia de heroína en el sitio, sin tocar vida ni posición
  async pon(k){const g=this.g,h=g.hero;if(HEROES[k])this.marca(k);if(!HEROES[k]||this.k===k){await g.arm.pon(h.a);return h.a;}const n=this.n_=(this.n_||0)+1,x=await this.trae(k);if(n!==this.n_)return h.a;const v=h.a;v.root.visible=false;if(!this.L[v.quien])this.L[v.quien]=Promise.resolve({a:v,sw:h.sw});x.a.root.position.copy(v.root.position);x.a.root.rotation.copy(v.root.rotation);h.a=x.a;h.p=x.a.root.position;h.sw=x.sw;await g.arm.pon(x.a);x.a.rootK=v.rootK;x.a.root.visible=true;h.go('idle',{fade:0,force:true});x.a.express('firme',.5);g.arm.hk=0;g.lla&&g.lla();g.pod.recalcula();return x.a;}
}
