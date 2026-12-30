// HANAKAZE · melena por distancia: los mechones se barajan una vez y de lejos (o en la sombra) se dibujan menos
import * as THREE from 'three';
export const LOD={k:1};const _p=new THREE.Vector3();
export function baraja(m){const g=m.geometry,ix=g.index;if(!ix||m.userData.nt)return;const n=ix.count;m.userData.nt=n;
  if(!g.userData.bar){g.userData.bar=1;const I=ix.array,V=g.attributes.position.count,P=new Uint32Array(V);for(let i=0;i<V;i++)P[i]=i;const f=x=>{while(P[x]!==x){P[x]=P[P[x]];x=P[x];}return x;};
    for(let i=0;i<n;i+=3){const a=f(I[i]),b=f(I[i+1]);if(a!==b)P[b]=a;const c=f(I[i+2]),d=f(I[i]);if(c!==d)P[c]=d;}
    const C=new Map();for(let i=0;i<n;i+=3){const r=f(I[i]);let c=C.get(r);if(!c)C.set(r,c=[]);c.push(i);}
    let s=7;const az=()=>(s=(s*16807)%2147483647)/2147483647;const L=[...C.values()].map(c=>[c.length>900?-1:az(),c]).sort((a,b)=>a[0]-b[0]);const N=new I.constructor(n);let k=0;for(const[,c]of L)for(const i of c){N[k++]=I[i];N[k++]=I[i+1];N[k++]=I[i+2];}ix.array=N;ix.needsUpdate=true;m.userData.isl=L.length;}
  const pon=q=>g.setDrawRange(0,Math.floor(n*q/3)*3);
  m.onBeforeRender=(r,s,c)=>{if(!c.isPerspectiveCamera){pon(1);return;}_p.setFromMatrixPosition(m.skeleton&&m.skeleton.bones[5]?m.skeleton.bones[5].matrixWorld:m.matrixWorld);const d=_p.distanceTo(c.getWorldPosition(_q))*Math.tan(c.fov*.00873)/.445;pon((d<4.3?Math.min(1,1.62-d*.30):Math.max(.14,.33-(d-4.3)*.06))*LOD.k*(m.userData.lk??1));};
  m.onBeforeShadow=()=>pon(.20);m.onAfterShadow=()=>pon(1);}
const _q=new THREE.Vector3();
