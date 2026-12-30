// HANAKAZE · opciones: una fila por ajuste, se cambian pulsando (también con el mando)
const $=s=>document.querySelector(s);
const F=[['dif','Dificultad',['historia','normal','dificil'],['Historia','Normal','Difícil'],'normal','En Historia recibes la mitad de daño. En Difícil atacan más y pegan más.'],
 ['rot','La armadura se rompe',[2,1,0],['Toda','Solo las placas','No'],2,'Al recibir golpes. Debajo queda siempre la ropa de combate.'],
 ['mus','Música',[0,.25,.5,.8,1],['No','25 %','50 %','80 %','100 %'],.8],['voz','Voces',[0,.4,.7,1],['No','40 %','70 %','100 %'],1],['efe','Efectos',[0,.3,.55,.8,1],['No','30 %','55 %','80 %','100 %'],.8],
 ['cam','Velocidad de cámara',[.5,.75,1,1.4,1.9],['Muy lenta','Lenta','Normal','Rápida','Muy rápida'],1],['inv','Eje vertical',[0,1],['Normal','Invertido'],0],['vib','Vibración del mando',[1,0],['Sí','No'],1],['ayu','Botones en pantalla',[1,0],['Sí','No'],1],
 ['cal','Calidad gráfica',['auto','alta','ahorro'],['Automática','Siempre alta','Ahorro'],'auto','Ahorro dibuja menos píxeles. Úsalo si el iPhone va a tirones.']];
export class Ajustes{
  constructor(g){this.g=g;this.e=$('#ajustes');this.e.querySelector('.cer').onclick=()=>{g.sfx.ui();this.cierra();};}
  get on(){return this.e.classList.contains('on');}
  op(){const g=this.g;g.G.op=g.G.op||{};for(const f of F)if(g.G.op[f[0]]===undefined)g.G.op[f[0]]=f[4];return g.G.op;}
  abre(){this.pinta();this.e.classList.add('on');}
  cierra(){this.e.classList.remove('on');this.g.mando.foc=null;}
  pinta(){const o=this.op(),L=$('#al_');L.innerHTML='';for(const[k,t,v,n,,d]of F){const b=document.createElement('button');b.className='aj';b.innerHTML='<span></span><b></b>'+(d?'<em></em>':'');b.children[0].textContent=t;if(d)b.children[2].textContent=d;const f=()=>{b.children[1].textContent=n[Math.max(0,v.indexOf(o[k]))];};f();b.onclick=()=>{o[k]=v[(v.indexOf(o[k])+1)%v.length];f();this.g.save();this.aplica();this.g.sfx.ui();};L.append(b);}
    for(const[t,d,f]of[['Ver la apertura','La presentación con todo el reparto',()=>this.g.ani.apertura()],['Ver los créditos','Quién y qué hay detrás de Hanakaze',()=>this.g.ani.creditos()]]){const b=document.createElement('button');b.className='aj';b.innerHTML='<span></span><b></b><em></em>';b.children[0].textContent=t;b.children[2].textContent=d;b.onclick=()=>{this.g.sfx.ui();if(this.g.state==='menu'){this.cierra();f();}};if(this.g.state==='menu')L.append(b);}}
  aplica(){const g=this.g,o=this.op(),s=g.sfx;s.vm=o.mus;s.v=o.efe;if(s.mu)s.mu.gain.value=window.Music&&Music.on?o.mus:0;if(s.g)s.g.gain.value=window.Music&&!Music.on?0:o.efe;g.voz.vol=o.voz;if(g.voz.g)g.voz.g.gain.value=1.15*o.voz;document.body.classList.toggle('sinay',!o.ayu);const q=o.cal==='alta'?1:o.cal==='ahorro'?.62:null;g.fija_q=q;if(q&&g.q!==q){g.q=q;g.size();}}
}
