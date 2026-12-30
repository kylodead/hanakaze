// HANAKAZE · escenas animadas en el motor: cada plano mueve cámara, actores y foco
import * as THREE from 'three';
const V=THREE.Vector3,L=(a,b,t)=>a+(b-a)*t,E=t=>t*t*(3-2*t),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),v=(x,y,z)=>new V(x,y,z);
const hand=(c,t,k)=>{c.x+=(Math.sin(t*1.7)*.6+Math.sin(t*3.1+1)*.4)*k;c.y+=(Math.sin(t*2.3+2)*.6+Math.sin(t*4.1)*.3)*k;return c;};
// p posición, l mira, f campo de visión, d distancia de foco, k desenfoque
export const CINE={
 llegada:g=>{const h=g.hero,V_=1.42;const walk=(z0)=>(t,dt)=>{h.p.set(0,0,z0-t*V_);};
  return[
   {d:5.2,on(){h.a.root.visible=false;},cam(t,u){const k=E(cl(u));return{p:hand(v(L(-46,-19.5,k),L(-3,7.5,k),L(33,17,k)),t,.05),l:v(L(-14,-1,k),L(1,4.6,k),L(-12,-16,k)),f:L(40,46,k),k:0};}},
   {d:3.6,on(){h.a.root.visible=true;h.f=Math.PI;h.a.root.rotation.y=Math.PI;h.go('walk',{fade:0,force:true});},up:walk(8.2),cam(t,u){const z=h.p.z;return{p:hand(v(-.50,.20+.05*u,z+1.25-.30*u),t,.004),l:v(.06,.30+.14*u,z-1.0),f:36,d:1.3,k:.8};}},
   {d:4.4,up:walk(12.6),cam(t,u){const z=h.p.z;return{p:hand(v(L(.95,.55,E(u)),L(.55,1.62,E(u)),z+L(2.5,2.9,u)),t,.008),l:v(L(0,.1,u),L(.95,1.9,E(u)),z-L(.6,5,E(u))),f:L(40,48,E(u)),d:2.8,k:.12};}},
   {d:3.6,fuera:1,up:walk(6.4),cam(t,u){const z=h.p.z;return{p:hand(v(L(-.55,-.15,u),1.42,z-2.15),t,.006),l:v(.05,1.34,z),f:30,d:2.1,k:.95};}},
   {d:3.7,on(){h.p.set(0,0,2.4);h.go('mira',{fade:0,loop:false,force:true});g.wind=1;g.dib=1;h.a.root.visible=false;},cam(t,u){const H=v(0,1.55,2.4);return{p:hand(v(H.x+L(-.30,-.20,u),H.y+.07,H.z-L(1.12,.92,E(u))),t,.003),l:v(H.x+.02,H.y+.045,H.z),f:26,d:1.0,k:1};}}];},
 jurados:g=>{const h=g.hero;const F=g.pool,S=[[0,-16.6],[-1.15,-17.9],[1.25,-18.2]];const put=()=>{S.forEach((s,i)=>{const e=F[i];e.pose(s[0],s[1],g.cfgc);e.a.play('wlarge',{fade:0,force:true,speed:.92});});};const adv=(a,b)=>t=>{S.forEach((s,i)=>{const e=F[i];e.p.set(s[0]*L(1,1.6,cl(t/6)),0,s[1]+a+t*b);});};
  return[
   {d:3.4,on(){put();h.p.set(0,0,2.4);h.f=Math.PI;h.a.root.rotation.y=Math.PI;h.go('mira',{fade:0,loop:false,force:true,from:2.4});h.a.cur.timeScale=.3;},up:adv(0,.95),cam(t,u){return{p:hand(v(L(.78,.58,u),1.52,L(4.6,4.2,u)),t,.006),l:v(-.1,L(1.9,1.65,u),-12),f:L(34,30,u),d:L(1.9,17,E(cl(u*1.8-.15))),k:.75};}},
   {d:2.4,up:t=>adv(3.2,1.0)(t),cam(t,u){const z=F[0].p.z;return{p:hand(v(L(-.9,-.55,u),.42,z+L(3.3,2.6,u)),t,.008),l:v(.1,1.35,z-.4),f:38,d:2.9,k:.6};}},
   {d:1.9,on(){h.go('saca',{fade:0,loop:false,force:true});g.sfx.swing(1);h.a.express('angry',.8);},tr:[.3,.85],up:t=>adv(5.6,1.0)(t),cam(t,u){return{p:hand(v(L(-1.55,-1.15,E(u)),L(.55,.85,u),h.p.z-L(2.5,2.1,E(u))),t,.006),l:v(0,1.18,h.p.z),f:40,d:2.5,k:.55};}},
   {d:1.0,up:t=>adv(7.4,1.4)(t),cam(t,u){const k=E(u);return{p:v(L(-.4,0,k),L(1.35,1.75,k),h.p.z+L(1.6,3.25,k)),l:v(0,1.2,h.p.z-L(1.4,.1,k)),f:L(40,48,k),d:3.2,k:.3*(1-k)};}}];}
};
// el desayuno: dos personas a contraluz. Las cabezas se inclinan a mano, encima de la postura que tengan
CINE.beso=g=>{const h=g.hero,a=h.a,b=g.gente.c.voz,W=g.world.are?g.world.are.h:[0,0],C=v(W[0]+2.2,0,W[1]);let sd=g.world.sd?g.world.sd.clone():v(.5,.5,.5);sd.y=0;sd.normalize();const lx=v(sd.z,0,-sd.x);if(!b)return[];
  const D=t=>L(.62,.208,E(cl(t)));const q=new THREE.Quaternion(),ax=v(1,0,0),az=v(0,0,1);
  const gira=(A,n,x,z)=>{const o=A.bone(n);if(!o)return;q.setFromAxisAngle(ax,x);o.quaternion.multiply(q);q.setFromAxisAngle(az,z);o.quaternion.multiply(q);};
  const pon=(d,k)=>{const f=Math.atan2(lx.x,lx.z);h.p.copy(C).addScaledVector(lx,-d/2);h.f=f;a.root.position.copy(h.p);a.root.rotation.y=f;b.root.position.copy(C).addScaledVector(lx,d/2);b.root.rotation.y=f+Math.PI;b.root.visible=true;a.root.visible=true;for(const A of[a,b])if(A.rostro)A.rostro.cerrar=E(cl((k-.55)/.35));
   gira(a,'C_UpperChest',.04*k,0);gira(a,'C_Neck',.04*k,.08*k);gira(a,'C_Head',-.20*k,.24*k);gira(b,'C_UpperChest',.04*k,0);gira(b,'C_Neck',.10*k,.08*k);gira(b,'C_Head',.04*k,.22*k);};
  const cie=()=>{g.sfx.tone(2.4,523,523,.05,'sine');g.sfx.tone(2.6,784,784,.04,'sine',.1);g.arm.pe.echa(v(C.x,1.5,C.z).addScaledVector(sd,.4),46,{c:'#ffc0cc',v:1.6,up:1.4,r:.9,g:.35,vida:5,fl:5});};
  return[
   {d:3.6,on(){a.play('idle',{fade:0,force:true});b.play('idle',{fade:0,force:true});a.express('suave',.9);b.express('suave',.9);g.wind=.6;},up(t){pon(D((t-.6)/3.4),E(cl((t-.6)/3)));},cam(t,u){const M=v(C.x,1.5,C.z).addScaledVector(lx,.34).addScaledVector(sd,-.30);const T=v(C.x,1.545,C.z).addScaledVector(lx,-.16);return{p:hand(M,t,.003),l:T,f:L(30,26,E(u)),d:.62,k:.9};}},
   {d:6.2,on(){a.express('suave',1);b.express('suave',1);},up(t,dt){pon(D(.72+t/2.2),E(cl(.75+t/3)));if(t>1.0&&!g._bs){g._bs=1;cie();}},cam(t,u){const k=E(u),p=v(C.x,L(1.42,1.50,k),C.z).addScaledVector(sd,-L(1.55,2.35,k)).addScaledVector(lx,L(-.10,.12,k));return{p:hand(p,t,.004),l:v(C.x,1.50,C.z),f:L(27,34,k),d:L(1.55,2.35,k),k:.55};}},
   {d:2.6,on(){g._bs=0;setTimeout(()=>{for(const A of[a,b])if(A.rostro)A.rostro.cerrar=0;},2700);},up(t){pon(.208,1);},cam(t,u){const k=E(u),p=v(C.x,L(1.7,3.4,k),C.z).addScaledVector(sd,-L(3.2,6.4,k));return{p:hand(p,t,.01),l:v(C.x,L(1.35,1.9,k),C.z).addScaledVector(sd,2*k),f:40,d:5,k:.1};}}];};
const vista=(a,b,l0,l1,f0,f1,d=5)=>({d,on(g){g.hero.a.root.visible=false;},cam(t,u){const k=E(cl(u));return{p:hand(v(L(a[0],b[0],k),L(a[1],b[1],k),L(a[2],b[2],k)),t,.03),l:v(L(l0[0],l1[0],k),L(l0[1],l1[1],k),L(l0[2],l1[2],k)),f:L(f0,f1,k),k:0};}});
const andar=(g,q)=>{const s=CINE.llegada(g);return q.map(i=>s[i]);};
CINE.camino=g=>[vista([-13,8.5,27],[-4.5,4,16],[3,1,-4],[1.5,3.2,-20],44,50,5.4),...andar(g,[1,2,4])];
CINE.jardin=g=>[vista([-17,1.7,17.5],[-6.5,2.4,11.5],[3,4.2,-10],[1.5,4.6,-14],50,54,6.4),...andar(g,[4])];
CINE.puerto=g=>[vista([-31,8.5,20],[-13.5,4.4,14.5],[-4,2,-6],[2,4,-14],42,50,5.4),...andar(g,[2,4])];
CINE.boda=g=>[vista([7.5,12.2,9.5],[2.6,6.4,4.5],[-1,9.4,-20.4],[0,7.6,-20.4],46,40,5.2),{d:3.4,on(){g.hero.a.root.visible=false;},cam(t,u){const k=E(cl(u));return{p:hand(v(L(4.4,2.2,k),L(.30,.55,k),L(9.0,6.8,k)),t,.012),l:v(L(3.6,-.6,k),L(.5,1.9,k),L(6.0,-14,k)),f:L(34,44,k),d:L(3.2,16,k),k:.55};}},...andar(g,[1,2,4])];
CINE.isla=g=>[vista([12.5,6.2,17.5],[-.4,2.6,13.2],[-8,1.4,3],[-1.2,2.9,-10],46,52,5.4),...andar(g,[1,2,4])];
CINE.torre=g=>[vista([8.2,6.0,6.6],[4.2,2.1,8.4],[-3,6.2,-5],[-.5,2.6,-8],56,52,5),...andar(g,[4])];
export async function cine(g,n){const list=CINE[n](g).filter(x=>!x.fuera);g.dib=0;g.state='cine';g.conv.prepara([]);g.cineT=0;document.body.classList.add('cine');const T=document.querySelector('#talk');T.classList.remove('on');document.querySelector('#hud').classList.remove('on');let skip=false;const sk=()=>{skip=true;};const z=document.querySelector('#saltar');z.classList.add('on');z.onclick=sk;g._skip=sk;
 for(const s of list){if(skip||g.fast)break;g.cut=1;s.on&&s.on(g);await new Promise(res=>{g.shotC={s,t:0,done:res};});}
 g.shotC=null;g.post.focK=0;g._skip=null;z.classList.remove('on');document.body.classList.remove('cine');const h=g.hero;h.a.root.visible=true;g.wind=0;return skip;}
export function cineStep(g,dt){const c=g.shotC,k=g.cam;if(!c)return;const s=c.s;c.t=Math.min(c.t+dt,s.d);g.cineT+=dt;s.up&&s.up(c.t,dt);const q=s.cam(c.t,c.t/s.d);k.position.copy(q.p);if(k.position.y<.12&&q.p.x>-13)k.position.y=.12;k.fov=q.f*(g.w<g.h?1.45:1);k.updateProjectionMatrix();k.lookAt(q.l);if(q.r)k.rotateZ(q.r);g.post.foc=q.d||10;g.post.focK=q.k||0;g.cineTr=s.tr&&c.t>s.tr[0]&&c.t<s.tr[1]?1:0;if(c.t>=s.d&&!c.f){c.f=1;c.done();}}
