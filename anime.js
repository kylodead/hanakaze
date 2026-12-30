// HANAKAZE · lenguaje de anime: apertura, ficha de episodio, avance del siguiente, corte de la definitiva y créditos
import {MIS} from './misiones.js';import {GENTE,LIBRES,cara} from './reparto.js';
const $=s=>document.querySelector(s),U=f=>(window.RUTA||(q=>q))(f);
const RO=n=>['','X','XX','XXX'][n/10|0]+['','I','II','III','IV','V','VI','VII','VIII','IX'][n%10];
export const ROMA=Array.from({length:40},(_,i)=>RO(i+1)),K='Nima',R='Reena',COM=1.579;
// el reparto, en orden de aparición
export const REP={reena:['Reena','La flor que no se arrancó','#ff6a3c'],kess:['Nima','Ladrona de cartas','#7cc45a'],ilyra:['Alba','Hermana de la Lámpara','#e8b84a'],yunt:['Tadeo','Capitán jubilado','#d2463c'],edra:['Celia','Cartógrafa del Jardín','#d0708a'],amara:['Dalia','Dueña de los Baños','#a860d8'],lina:['Pía','Cantante sin público','#f08a34'],brisa:['Jara','Capitana de «La Deuda»','#4a90e0'],galvia:['Sena','Cobra el doble','#6a7ee8'],ssilka:['Tule','Armera. Tres corazones','#2fae9e'],orla:['Rita','Faroles y motores','#c88838'],veshra:['Kaela','General de los Fieles','#3f8ae0'],voz:['Maren','La Jardinera','#2fc489']};
// avances: siempre los cuenta Nima, y nadie se lo ha pedido
export const AVANCE={
2:[[K,'En el próximo episodio, Reena llega a Candelar y la recibe una mujer encantadora, lista y modesta. Yo.','fun'],[K,'También hay una persecución. Alerta: la persecución soy yo.','fun']],
3:[[K,'En el próximo episodio, una cartógrafa, una armera con tres corazones y un mapa que se escapa andando.','joy'],[K,'Yo no salgo. Así que será un episodio bonito, pero flojo.','fun']],
4:[[K,'En el próximo episodio vamos a los Baños de Dalia. Sí, esos. Sí, con toallas.','fun'],[K,'Y alguien le esconde la armadura a Reena. No he sido yo. Esta vez no he sido yo.','duda']],
5:[[K,'En el próximo episodio, un señor mayor defiende un limonero contra un ejército entero.','fun'],[K,'Apuesto por el limonero.','joy']],
6:[[K,'En el próximo episodio nos subimos a una barca que se llama «La Deuda». ¿Qué puede salir mal?','fun'],[K,'Y si algo te habla desde el agua, no contestes. En serio. Que nos conocemos.','duda']],
7:[[K,'En el próximo episodio aparece una mercenaria que cobra el doble, pelea como Reena y la mira raro.','duda'],[K,'No estoy celosa. Estoy informando.','angry']],
8:[[K,'En el próximo episodio hay trescientos escalones y un espejo que contesta. El mío me hace gestos feos.','fun'],[K,'Y Reena va a ver una cocina que no recuerda. Esto no es un chiste.','sad']],
9:[[K,'En el próximo episodio, mil doscientos soldados vacíos y una mujer que no sabe soltarlos.','firme'],[K,'Traed pañuelos. Yo vendo. Dos ascuas la unidad.','sad']],
10:[[K,'Penúltimo episodio. Viene el viento. El de verdad.','firme'],[K,'No pienso hacer un chiste. Bueno, uno. Pero os lo cuento si volvéis.','sad']],
11:[[K,"En el próximo episodio enseño a Reena mi trabajo de verdad. Se entrega, no se roba. Casi todo.","fun"],[K,"Hay cinco cartas. La última no la había leído nunca. Qué raro, ¿no?","duda"]],
12:[[K,"En el próximo episodio, Pía canta y el público no se va. No puede. Tampoco respira.","fun"],[K,"Reena toca la guitarra con un vestido sin espalda. De nada.","joy"]],
13:[[K,"En el próximo episodio bajamos una torre. Hacia abajo. Más abajo del suelo. No preguntes.","duda"],[K,"Hay una segunda Reena. Con una ya no doy abasto.","surprised"]],
14:[[K,"En el próximo episodio nadie pega a nadie. Hay una mesa, un asado y una silla vacía.","suave"],[K,"Yo me quedé a cuadros. Bueno, lloré. Me quedé llorando a cuadros.","sad"]],
15:[[K,"En el próximo episodio hay un baile, y Dalia le cose a Reena un vestido con una abertura hasta aquí.","fun"],[K,"No, más arriba.","joy"]],
16:[[K,"En el próximo episodio, un recuerdo. Hace calor y hay un yunque. Me han dicho que no mire.","duda"],[K,"He mirado.","suave"]],
17:[[K,"En el próximo episodio juzgan a Reena unas flores. Con toga.","fun"],[K,"Y saben exactamente cuántos te has cargado. Sí, tú. El del mando.","surprised"]],
18:[[K,"En el próximo episodio hay un mar en el cielo. Jara dice que es suyo. No tengo motivos para dudarlo.","surprised"],[K,"Llevad paraguas. Del revés.","fun"]],
19:[[K,"En el próximo episodio Tule pone la armadura de Reena a hervir. Con Reena fuera. Lloviendo.","joy"],[K,"Sena lo va a contar durante años. Ya me lo ha contado cuatro veces.","angry"]],
20:[[K,"En el próximo episodio, Reena contra Reena. La otra vez ganó Reena.","firme"],[K,"Esta vez no hay que ganar. Eso se le da peor.","suave"]],
21:[[K,"En el próximo episodio…","sad"],[K,"No quiero contarlo. Salgo yo. Salgo mal.","sad"]],
22:[[K,"En el próximo episodio no pasa nada. Literalmente. A nadie.","duda"],[K,"Yo salgo saltando. Diez minutos. En el mismo sitio.","fun"]],
23:[[K,"En el próximo episodio, un monstruo del tamaño de una catedral pide perdón. Se me cayó el bocadillo.","surprised"],[K,"Rita llora. Dice que es grasa. Es Rita.","suave"]],
24:[[K,"En el próximo episodio hay que elegir con quién soltar un farol. No es un concurso.","firme"],[K,"Es un concurso.","angry"]],
25:[[K,"En el próximo episodio solo hay que andar y no mirar atrás. Parece fácil.","suave"],[K,"No lo es.","sad"]],
26:[[K,"En el próximo episodio vuelve el Podador. Quiere trabajo. Trae referencias.","duda"],[K,"Si os ofrece algo muy razonable, decid que no. O decid que sí y ya veréis.","fun"]],
27:[[K,"En el próximo episodio, una puerta. Dentro, todos nosotros. Fuera, todo lo demás.","firme"],[K,"Y alguien que ya se había ido… Ya lo veréis. Traed pañuelos de los buenos.","sad"]],
28:[[K,"En el próximo episodio Reena escribe una carta. Es el episodio más peligroso de todos.","fun"],[K,"La entrego yo. Y la entrego de verdad.","firme"]],
29:[[K,"En el próximo episodio se cae un edificio, luego otro sitio y luego otro.","surprised"],[K,"Todo lo que Maren se calló. Todo junto. Tapaos los oídos y abrid el corazón. Qué cursi. Dejadlo.","sad"]],
30:[[K,"Último episodio. No hay monstruos. Hay desayuno.","suave"],[K,"Y un recado para ti. No, no te lo cuento.","fun"]]};
export const ENTRADA=['','Cuando alguien prometía algo de verdad, le salía una flor en la piel. Hace siete años, un viento se las llevó todas.'];
export const VOCES_ANIME=()=>{const L=[ENTRADA];for(const n in AVANCE){for(const[w,t]of AVANCE[n])L.push([w,t]);L.push([R,MIS.find(m=>m.id===+n).t+'.']);}return L;};
const pet=(n,o='')=>Array.from({length:n},(_,i)=>`<i class="pt" style="left:${(i*61.8)%104-4}%;--d:${(5+(i*37%50)/10).toFixed(1)}s;--r:${-(i*73%90)/10}s;--z:${(.5+(i*29%80)/80).toFixed(2)};--g:${(i*47%200)-100}deg"></i>`).join('')+o;
const lin=()=>{let s='';for(let v=0;v<3;v++){let p='';for(let i=0;i<64;i++){const a=(i+Math.random()*.9)/64*6.2832,w=.006+Math.random()*.022,r=26+Math.random()*24,x=t=>(50+Math.cos(t)*120).toFixed(1),y=t=>(50+Math.sin(t)*120).toFixed(1);p+=`M${(50+Math.cos(a)*r).toFixed(1)} ${(50+Math.sin(a)*r*.8).toFixed(1)}L${x(a-w)} ${y(a-w)}L${x(a+w)} ${y(a+w)}Z`;}s+=`<path class="v${v}" d="${p}"/>`;}return`<svg class="vel" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${s}</svg>`;};
export class Anime{
  constructor(g){this.g=g;this.on=false;this.e=$('#ani');this.k=$('.logo svg').innerHTML.replace(/id="lg"/,'id="lgA"').replace(/#lg\b/g,'#lgA');$('#cut .vl').innerHTML=lin();$('#anx').onclick=e=>{e.stopPropagation();this.salta();};this.e.onclick=()=>this.toque&&this.toque();
    for(const n of['reena','reenac','kess','ilyra','yunt'])(new Image).src=U('o_'+n+'.webp');}
  logo(c=''){return`<div class="logo ${c}"><svg viewBox="40 -900 1960 1000" aria-hidden="true">${this.k}</svg><h1>Hanakaze</h1></div>`;}
  salta(){if(!this.on)return;this.sal=1;for(const f of this.esp||[])f();this.esp=[];}
  t(ms){if(this.sal||this.g.fast)return Promise.resolve();return new Promise(r=>{const i=setTimeout(r,ms);(this.esp=this.esp||[]).push(()=>{clearTimeout(i);r();});});}
  pon(h,c=''){if(this.sal)return;const e=$('#ani .es');e.className='es '+c;e.innerHTML=h;}
  abre(){this.on=true;this.sal=0;this.esp=[];this.e.classList.add('on');}
  cierra(){this.on=false;this.toque=null;this.e.classList.remove('on');$('#ani .es').innerHTML='';this.g.voz.calla();}
  // ---- apertura: 14 compases
  async apertura(){if(this.on)return;const g=this.g,M=window.Music;g.sfx.init();await Promise.all(Object.keys(REP).map(n=>{const i=new Image;i.src=U('a_'+n+'.webp');return i.decode().catch(()=>0);}));this.abre();if(M)M.para&&M.para();const C=COM*1000;
    this.pon(`<div class="ini">${pet(22)}<p></p></div>`);const p=$('#ani .ini p');p.textContent=ENTRADA[1];const v=g.voz.di(...ENTRADA);await this.t(v?v.dur*1000+500:3600);
    if(M)M.play('battle');
    this.pon(`<div class="oj"><div><img src="${U('o_reenac.webp')}" alt=""><img class="abr" src="${U('o_reena.webp')}" alt=""></div></div>`);await this.t(C);
    const una=(n,d,c='')=>{const[a,b,k]=REP[n];return`<div class="fi ${d?'d':''} ${c}" style="--c:${k}"><u></u><img src="${U('a_'+n+'.webp')}" alt=""><b>${a}</b><span>${b}</span></div>`;};
    this.pon(una('reena',0,'gr')+pet(14));await this.t(C*2);
    for(const[i,n]of['kess','ilyra','yunt'].entries()){this.pon(una(n,i%2===0));await this.t(C);}
    for(const[a,b]of[['edra','amara'],['lina','brisa'],['galvia','ssilka']]){this.pon(una(a,0,'me')+una(b,1,'me'));await this.t(C);}
    // la gente que espera en el Jardín
    {const L=LIBRES.filter(k=>!['fermin','muro'].includes(k)).slice(0,32);this.pon(`<div class="mu">${[0,1,2,3].map(f=>`<div style="--f:${f}">${L.slice(f*8,f*8+8).map(k=>`<i style="--c:${GENTE[k].c}"><img src="${U(cara(k))}" alt=""></i>`).join('')}</div>`).join('')}</div>`);await this.t(C*1.6);}
    this.pon(`<div class="ma"><div style="--c:#3f8ae0"><img src="${U('o_veshra.webp')}" alt=""></div><div style="--c:#2fc489"><img src="${U('o_voz.webp')}" alt=""></div></div>`);await this.t(C);
    // el reparto entero: x en %, altura de los ojos en vh, tamaño, plano
    const G=[['voz',50,23,9.5,1],['yunt',26,27,6.2,2],['galvia',9,30,6.2,2],['brisa',79,30,5.6,2],['ssilka',93,34,5.6,2],['edra',17,50,6.6,3],['amara',36,41,6.4,3],['lina',64.5,41,6.4,3],['orla',86,55,6.8,3],['kess',29,66,8.4,4],['ilyra',71,66,8.4,4],['reena',50,58,11,5]];this.pon(`<div class="gru"><u></u>${G.map(([n,x,y,z,p],i)=>`<img style="--x:${x}%;--y:${y}vh;--s:${z};--p:${p};z-index:${p};--i:${i}" src="${U('a_'+n+'.webp')}" alt="">`).join('')}</div>`+pet(20));await this.t(C*2);
    this.pon(`<div class="fl"></div><div class="cie">${this.logo('big')}</div>`+pet(26));await this.t(C*2.2);
    this.cierra();if(M&&g.state==='menu')M.play('story');}
  // ---- ficha de episodio, mientras se carga el sitio
  ficha(m){const s=typeof m.id==='number',t=$('#title');t.innerHTML=`<div class="ka"><svg viewBox="40 -900 1960 1000">${this.k}</svg></div>${pet(12)}<i></i><b></b><em></em>`;t.children[t.children.length-3].textContent=m.n?`Episodio ${ROMA[m.n-1]}`:(m.sb||'');t.children[t.children.length-2].textContent=m.t;t.lastElementChild.textContent=m.s||'';t.classList.add('on','ep');this.g.sfx.rotulo&&this.g.sfx.rotulo();}
  // ---- en el próximo episodio
  async previa(n){const A=AVANCE[n],m=MIS.find(x=>x.id===n);if(!A||this.on)return;const g=this.g;this.abre();if(window.Music)Music.play('port');
    const im=['a','b'].map(k=>U(`s_${n}${k}.webp`));await Promise.all(im.map(f=>{const i=new Image;i.src=f;return i.decode().catch(()=>0);}));
    this.pon(`<div class="pv"><div class="pi"></div><h3>En el próximo episodio</h3><div class="ps"><img src="${U('c_kess.webp')}" alt=""><p></p></div></div>`);const P=$('#ani .pi'),T=$('#ani .ps p');
    for(const[i,[w,t]]of A.entries()){if(this.sal)break;const d=document.createElement('div');d.style.backgroundImage=`url(${im[i%2]})`;d.className='k'+i;P.append(d);T.textContent=t;const v=g.voz.di(w,t);await this.t(v?v.dur*1000+420:1500+t.length*52);}
    if(!this.sal){this.pon(`<div class="pf" style="background-image:url(${im[0]})"><div><i>Episodio ${ROMA[m.n-1]}</i><b></b><em>Muy pronto, en Hanakaze</em></div></div>`+pet(12));$('#ani .pf b').textContent=m.t;const v=g.voz.di(R,m.t+'.');await this.t(v?Math.max(2600,v.dur*1000+1300):2800);}
    this.cierra();}
  // ---- final de la semana
  async creditos(){if(this.on)return;this.abre();if(window.Music)Music.play('story');const L=[['Historia','Original, escrita para este juego'],['Reparto',Object.values(REP).map(r=>r[0]).join(', ')],['La gente del Jardín',LIBRES.map(k=>GENTE[k].n).join(', ')],['Dibujos de los personajes','David'],['Las cuatro heroínas y sus trajes','Reena, Linde, Nara y Vega: modelos de David, hechos con ChatGPT. Cuerpo bajo la armadura: base de MakeHuman (CC0)'],['Modelos 3D','El resto de personas: base de MakeHuman (CC0). Bestias: base de Mesh2Motion (CC0). Huecos, jefes y escenarios, hechos para el juego'],['Movimientos','Mesh2Motion (CC0) y propios'],['Música',"’Aphelion’, ’Escape Velocity’, ’Golden Hour’, ’Goliath’, ’Juggernaut’, ’Meanwhile’, ’Penumbra’, ’Ride the Wind’, ’Rise Above’, ’Sanctuary’, ’Sentinel’, ’Simulacra’, by Scott Buckley. Released under CC-BY 4.0. www.scottbuckley.com.au. Adaptadas en bucle para el juego. El tema de la marea, con instrumentos VSCO 2 CE, VCSL y Karoryfer (CC0)"],['Voces',"En japonés, hechas por ordenador. VOICEVOX:WhiteCUL, VOICEVOX:ちび式じい, VOICEVOX:中国うさぎ, VOICEVOX:中部つるぎ, VOICEVOX:九州そら, VOICEVOX:冥鳴ひまり, VOICEVOX:剣崎雌雄, VOICEVOX:四国めたん, VOICEVOX:夜語トバリ, VOICEVOX:春日部つむぎ, VOICEVOX:暁記ミタマ, VOICEVOX:東北ずん子, VOICEVOX:東北イタコ, VOICEVOX:波音リツ, VOICEVOX:満別花丸, VOICEVOX:猫使アル, VOICEVOX:猫使ビィ, VOICEVOX:玄野武宏, VOICEVOX:里石ユカ, VOICEVOX:雀松朱司, VOICEVOX:離途, VOICEVOX:麒ヶ島宗麟"],['Letras','Marcellus, Alegreya Sans y Yuji Boku (OFL)'],['Motor','three.js y meshoptimizer (MIT)']];
    this.pon(`<div class="cr">${pet(24)}<div class="ro">${this.logo('big')}<p>Fin</p>${L.map(([a,b])=>`<h4>${a}</h4><p>${b}</p>`).join('')}<p class="u">El Jardín sigue abierto. Siempre queda otra puerta.</p></div></div>`);await this.t(27000);this.cierra();}
  // ---- corte de la definitiva: el mundo se para en su mirada
  corte(cb){const g=this.g,c=$('#cut'),n=this.nc=(this.nm===g.mis&&this.nm!==undefined?(this.nc||0):0)+1;this.nm=g.mis;const d=n<3?.95:.60;c.style.setProperty('--t',d+'s');{const I=c.querySelectorAll('.oz img');I[0].src=U('o_reenac.webp');I[1].src=U('o_reena.webp');}c.classList.remove('on');void c.offsetWidth;c.classList.add('on');g.corT=d*.86;g.corF=cb;g.cineHud(d*1000+900);g.sfx.corte&&g.sfx.corte();}
  // ---- la compañía cruza la pantalla cuando Reena lanza la definitiva
  franja(img,n,t,c,bus){const e=$('#fra_'),d=document.createElement('div');d.className=bus?'an':'';d.style.setProperty('--c',c);d.innerHTML='<img alt=""><b></b><span></span>';d.children[0].src=U(img);d.children[1].textContent=n;d.children[2].textContent=t;while(e.children.length>2)e.firstChild.remove();e.append(d);setTimeout(()=>d.remove(),1700);}
  // ---- quien acude entra también con su franja
  relevo(id,t){const e=$('#rel'),[n,,k]=REP[id];e.style.setProperty('--c',k);e.children[0].src=U('o_'+id+'.webp');e.children[1].textContent=n;e.children[2].textContent=t;e.classList.remove('on');void e.offsetWidth;e.classList.add('on');}
}
