// HANAKAZE · rostro anime: gestos, habla sincronizada con el texto, parpadeo y mirada
import * as THREE from 'three';
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export const GESTO={
 neutral:{bRisa:.10},angry:{cIra:.85,ojoIra:.55,bIra:.55},joy:{cAlegre:.7,ojoAlegre:.45,bAlegre:.75},fun:{cRisa:.55,ojoAlegre:.25,bRisa:.75},surprised:{cSusto:.8,ojoSusto:.55,bSusto:.45},sad:{cPena:.85,ojoPena:.55,bPena:.6},
 firme:{cIra:.45,ojoIra:.25,bPena:.15},duda:{cPena:.35,bPena:.25},grito:{cIra:1,ojoIra:.7,A:.75,bIra:.4},dolor:{cPena:.7,blinkX:.6,I:.6,bPena:.4},suave:{cAlegre:.35,bRisa:.5},risa:{ojoRisa:1,cAlegre:.6,bAlegre:.8,A:.25}};
const VIS={a:{A:.72},e:{E:.62},i:{I:.62},o:{O:.70},u:{U:.72},m:{},s:{I:.26},l:{A:.26},r:{E:.26},j:{U:.32},_:{}};
const L2V={a:'a',á:'a',e:'e',é:'e',i:'i',í:'i',y:'i',o:'o',ó:'o',u:'u',ú:'u',ü:'u',w:'u',m:'m',b:'m',p:'m',f:'m',v:'m',s:'s',z:'s',c:'s',t:'s',d:'l',n:'l',l:'l',ñ:'l',r:'r',j:'j',g:'j',q:'j',k:'j',x:'s'};
const BOCA=/^(A|I|U|E|O|b[A-Z].*)$/;
export class Rostro{
  constructor(a,face){this.a=a;this.I=face.morphTargetInfluences;this.D=face.morphTargetDictionary;this.w={};this.g=GESTO.neutral;this.k=1;this.bT=1.4;this.txt=null;this.gy=this.gp=0;this.sT=0;this.sx=this.sy=0;this.hy=this.hp=0;this.mir=null;this.v1=new THREE.Vector3();this.v2=new THREE.Vector3();this.q=new THREE.Quaternion();this.mt=Math.random()*9;const d=a.mats&&a.mats.dientes&&a.mats.dientes.m;this.di=[];if(d)a.root.traverse(o=>{if(o.isMesh&&o.material===d)this.di.push(o);});}
  gesto(n,k=1){this.g=GESTO[n]||GESTO.neutral;this.k=k;}
  habla(t,dur,niv){this.niv=niv||null;if(!t){this.txt=null;return;}const s=[];let p=null;for(const c of t.toLowerCase()){if(/[.,;:!?…]/.test(c)){s.push(['_',c===','?.16:.30]);p=null;continue;}const v=c===' '?null:L2V[c];if(!v)continue;if(v===p){s[s.length-1][1]+=.03;continue;}s.push([v,'aeiou'.includes(v)?.110:.055]);p=v;}if(dur){const q=s.reduce((a,b)=>a+b[1],0),k=(dur-.12)/q;for(const e of s)e[1]*=k;s.unshift(['_',.06]);}this.txt=s;this.ti=0;this.tt=0;}
  mira(p){this.mir=p;}
  update(dt){const a=this.a,D=this.D,I=this.I,W=this.w;this.mt+=dt;const T={};for(const k in this.g)T[k]=(T[k]||0)+this.g[k]*this.k;
    let hab=false;if(this.txt){this.tt+=dt;while(this.txt&&this.ti<this.txt.length&&this.tt>this.txt[this.ti][1]){this.tt-=this.txt[this.ti][1];this.ti++;}if(this.ti>=this.txt.length)this.txt=null;else{hab=true;for(const k in T)if(BOCA.test(k))T[k]*=.45;const m=VIS[this.txt[this.ti][0]]||{},nv=this.niv?.30+1.05*this.niv():1;for(const k in m)T[k]=(T[k]||0)+m[k]*nv;T.cRisa=(T.cRisa||0)+.14*Math.max(0,Math.sin(this.mt*1.9));}}this.hablando=hab;
    const bx=T.blinkX||0;for(const k in D){if(k.startsWith('blink')||k[0]==='m')continue;const v=T[k]||0,r=BOCA.test(k)?(hab?26:14):13;W[k]=(W[k]||0)+(v-(W[k]||0))*(1-Math.exp(-r*dt));I[D[k]]=cl(W[k],0,1);}
    if(this.di.length){const v=(W.A||0)+(W.E||0)+(W.I||0)+(W.O||0)+(W.U||0)*.5+(W.bAlegre||0)+(W.bSusto||0)>.05;for(const o of this.di)o.visible=v;} // con la boca cerrada no asoman los dientes
    // mirada: ojos rápidos con saltos pequeños; la cabeza acompaña
    const H=a.head;let y=0,p=0;if(this.mir&&H){H.getWorldPosition(this.v1);this.v1.y+=.075*a.scale;H.parent.getWorldQuaternion(this.q).invert();this.v2.copy(this.mir).sub(this.v1).applyQuaternion(this.q).normalize();y=Math.atan2(this.v2.x,this.v2.z);p=Math.asin(cl(this.v2.y,-1,1));if(Math.abs(y)>1.75){y=0;p=0;}}
    const hk=this.cab??.6,hy=cl(y*hk,-.62,.62),hp=cl(p*hk*.7,-.30,.30);this.hy+=(hy-this.hy)*(1-Math.exp(-5*dt));this.hp+=(hp-this.hp)*(1-Math.exp(-5*dt));
    this.sT-=dt;if(this.sT<=0){this.sT=.5+Math.random()*1.8;const f=Math.random()<.2?1:.3;this.sx=(Math.random()-.5)*.14*f;this.sy=(Math.random()-.5)*.07*f;}
    const ey=cl(y-this.hy+this.sx,-.45,.45),ep=cl(p-this.hp+this.sy,-.32,.28),ek=1-Math.exp(-32*dt);this.gy+=(ey-this.gy)*ek;this.gp+=(ep-this.gp)*ek;if(D.mx!==undefined){I[D.mx]=cl(this.gy/.45,-1,1);I[D.my]=cl(this.gp/.32,-1,1);}
    this.bT-=dt;let b=0;if(this.bT<=0){const t=-this.bT;b=t<.06?t/.06:t<.10?1:1-(t-.10)/.13;if(t>.23){b=0;this.bT=Math.random()<.16?.10:1.6+Math.random()*3.8;}}b=cl(b);b=Math.max(b*b*(3-2*b),this.cerrar||0,(W.bx=(W.bx||0)+(bx-(W.bx||0))*(1-Math.exp(-14*dt))));b*=1-(W.ojoRisa||0);I[D.blinkL]=I[D.blinkR]=b;if(this.guino)I[D.blinkL]=Math.max(b,this.guino);if(D.mitadL!==undefined){I[D.mitadL]=I[D.mitadR]=4*b*(1-b);const o=a.mats.ojo;if(o)o.m.uniforms.gaze.value.set(Math.tan(this.gy),Math.tan(this.gp)-.02,.035,0);}}
}
