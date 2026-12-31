// HANAKAZE · guarda en el teléfono lo que ya se ha descargado: abre antes y se puede jugar sin cobertura.
// ficheros.json dice el tamaño y la huella de cada archivo; al abrir se compara con la copia y solo se vuelve a bajar lo que ha cambiado
const C='hanakaze-1',M='ficheros.json',S=self.registration.scope,abs=f=>new URL(f,S).href;let man=null;
const lee=async c=>{try{const r=await c.match(abs(M));return r?await r.json():null;}catch(e){return null;}};
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('hanakaze-')&&k!==C)await caches.delete(k);await self.clients.claim();if(!man)await sync();})()));
async function sync(){const c=await caches.open(C),O=await lee(c);let N=null;const ab=new AbortController(),t=setTimeout(()=>ab.abort(),O?2500:9000);try{const r=await fetch(abs(M),{cache:'no-store',signal:ab.signal});if(r.ok)N=await r.json();}catch(e){}clearTimeout(t);
  if(!N)return man=O;if(N._fuera){man=null;await caches.delete(C);await self.registration.unregister();return null;}
  if(O)for(const f in O)if(!N[f]||N[f][1]!==O[f][1])await c.delete(abs(f));await c.put(abs(M),new Response(JSON.stringify(N),{headers:{'content-type':'application/json'}}));return man=N;}
const huella=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].slice(0,6).map(x=>x.toString(16).padStart(2,'0')).join('');
// solo se guarda lo que coincide con su huella: nunca se queda dentro una versión a medias
async function guarda(c,k,r,m){try{const b=await r.arrayBuffer();if(b.byteLength!==m[0]||await huella(b)!==m[1])return;await c.put(k,new Response(b,{headers:{'content-type':r.headers.get('content-type')||'application/octet-stream','content-length':String(b.byteLength),'cache-control':'no-cache'}}));}catch(e){}}
async function da(e,f){const c=await caches.open(C);if(e.request.mode==='navigate')await sync();else if(!man)man=await lee(c);const k=abs(f),h=await c.match(k);if(h)return h;const r=await fetch(k,{cache:'no-cache',credentials:'same-origin'});if(r.status===200&&man&&man[f])e.waitUntil(guarda(c,k,r.clone(),man[f]));return r;}
// three.js viene de fuera, con la versión en la dirección: no cambia nunca
async function fuera(e){const c=await caches.open(C),h=await c.match(e.request.url);if(h)return h;const r=await fetch(e.request);if(r.status===200)e.waitUntil(c.put(e.request.url,r.clone()).catch(()=>{}));return r;}
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET'||q.headers.has('range'))return;const u=new URL(q.url);
  if(u.href.startsWith('https://cdn.jsdelivr.net/npm/three@')){e.respondWith(fuera(e).catch(()=>fetch(q)));return;}
  if(!u.href.startsWith(S))return;let f=decodeURIComponent(u.pathname.slice(new URL(S).pathname.length));if(f==='')f='index.html';if(f===M||f==='sw.js')return;
  e.respondWith(da(e,f).catch(()=>fetch(q)));});
