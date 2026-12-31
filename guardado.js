// HANAKAZE · lo que ya está en el aparato: cuánto ocupa, bajarlo todo para jugar sin cobertura y vaciarlo
const C='hanakaze-1',M='ficheros.json',abs=f=>new URL('./'+f,location.href.split(/[?#]/)[0]).href,LIG=matchMedia('(pointer:coarse)').matches;
export const HAY='serviceWorker'in navigator&&'caches'in window&&(location.protocol==='https:'||/sw/.test(location.search));
if(HAY)addEventListener('load',()=>navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(e=>console.warn(e)));
// el teléfono usa las texturas a mitad de tamaño; el ordenador, las enteras
const MIT=/^l_(ciudad|valle)_(mkc|cosas|cosas_n)(_2)?\.webp$/,falta=f=>f[0]!=='_'&&!/^(icon|favicon|CREDITOS|app\.|sw\.js|LEEME|README|LICENSE)/.test(f)&&!(MIT.test(f)&&(/_2\./.test(f)!==LIG)&&f!=='l_valle_cosas_n.webp');
export const Guardado={baja:0,
  async lista(){const r=await fetch('./'+M,{cache:'no-store'}).catch(()=>null);if(r&&r.ok)return r.json();const c=await(await caches.open(C)).match(abs(M));return c?c.json():null;},
  // [guardado, total] en bytes
  async mide(){const L=await this.lista();if(!L)return null;this.L=L;const c=await caches.open(C),K=new Set((await c.keys()).map(q=>q.url));let a=0,t=0;for(const f in L){const q=K.has(abs(f));if(!q&&!falta(f))continue;t+=L[f][0];if(q)a+=L[f][0];}return[a,t];},
  async todo(pinta){if(this.baja){this.baja=0;return;}this.baja=1;let q=await this.mide();if(!q){this.baja=0;return'red';}let[a,t]=q,mal=0;pinta(a,t);const c=await caches.open(C),K=new Set((await c.keys()).map(q=>q.url)),P=Object.keys(this.L).filter(f=>falta(f)&&!K.has(abs(f)));
    const uno=async()=>{while(this.baja&&P.length&&mal<4){const f=P.shift();try{const r=await fetch(abs(f));if(!r.ok)throw 0;await r.arrayBuffer();a+=this.L[f][0];pinta(a,t);}catch(e){mal++;}}};await Promise.all([uno(),uno(),uno()]);const par=!this.baja;this.baja=0;await new Promise(r=>setTimeout(r,900));return par?'parado':mal?'red':'bien';},
  async vacia(){const c=await caches.open(C);for(const k of await c.keys())if(!k.url.endsWith(M))await c.delete(k);}
};
