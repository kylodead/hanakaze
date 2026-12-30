// HANAKAZE · actor: esqueleto, mezcla de animaciones, física secundaria, expresiones
import * as THREE from 'three';import {clone as skClone} from 'three/addons/utils/SkeletonUtils.js';import {dress} from './dress.js';import {Rostro} from './rostro.js';
const Q=THREE.Quaternion,V=THREE.Vector3;const _q=new Q(),_q2=new Q(),_v=new V(),_v2=new V(),_v3=new V(),ID=new Q();const B=n=>'J_Bip_'+n;
const OWN=new Set(['idle','guard','run','walk','gwalk','a1','a2','a3','slam','lunge','dash','dodgeB','burst','victory','entra','mira','saca','g_habla','g_oye','g_calma','g_brazos','g_a','n_fem']);
class Spring{ // cadena tipo VRM en espacio de mundo
  constructor(js,o){this.j=js;this.o=o;this.t=js.slice(0,-1).map((b,i)=>{const c=js[i+1];return{b,rest:c.position.clone(),len:c.position.length(),dir:c.position.clone().normalize(),cur:new V(),prev:new V(),ok:false};});}
  step(dt,cols,wind,scale,tt=0){const o=this.o;let ji=0;let P=this.j[0].parent;P.matrixWorld.decompose(_v,_q,_v2);const pq=_q.clone();const pos=this.j[0].getWorldPosition(new V());
    for(const s of this.t){const L=s.len*scale;const tgt=_v.copy(s.dir).applyQuaternion(pq);if(!s.ok||s.cur.distanceTo(pos)>L*4+.6){s.cur.copy(tgt).multiplyScalar(L).add(pos);s.prev.copy(s.cur);s.ok=true;}
      const nx=_v2.copy(s.cur).sub(s.prev).multiplyScalar(1-o.drag).add(s.cur);nx.addScaledVector(tgt,o.stiff*dt);nx.y-=o.grav*dt;nx.addScaledVector(wind,o.wind*dt*(1+(o.ola||0)*Math.sin(tt*(o.fre||6)-ji*1.35+(o.fa||0))));ji++;
      _v3.copy(nx).sub(pos).normalize();if(o.lim){const d0=_v2.copy(tgt).normalize(),c=_v3.dot(d0);if(c<o.lim){_v3.addScaledVector(d0,-c).normalize().multiplyScalar(Math.sqrt(1-o.lim*o.lim)).addScaledVector(d0,o.lim);}}_v3.multiplyScalar(L).add(pos);
      for(let ci=0;ci<cols.length;ci++){const c=cols[ci];if(!(c.m&o.mask))continue;let q=c.a;if(c.b){const ab=c._ab.copy(c.b).sub(c.a);const k=Math.max(0,Math.min(1,c._p.copy(_v3).sub(c.a).dot(ab)/ab.lengthSq()));q=c._q.copy(c.a).addScaledVector(ab,k);}
        const d=_v3.distanceTo(q),r=s.hol?Math.min(c.r+o.rad*scale,s.hol[ci]*scale-.003):c.r+o.rad;if(d<r&&d>1e-5){_v3.sub(q).multiplyScalar(r/d).add(q).sub(pos).normalize().multiplyScalar(L).add(pos);}}
      s.prev.copy(s.cur);s.cur.copy(_v3);
      const inv=_q2.copy(pq).invert();const d=_v3.sub(pos).normalize().applyQuaternion(inv);s.b.quaternion.setFromUnitVectors(s.dir,d);
      pq.multiply(s.b.quaternion);pos.copy(s.cur);
    }}
}
export class Actor{
  constructor(gltf,clips,o={}){this.o=o;this.root=new THREE.Group();this.m=skClone(gltf.scene);this.root.add(this.m);this.mats=dress(this.m,o);this.scale=o.scale||1;this.root.scale.setScalar(this.scale);
    this.b={};this.m.traverse(n=>{if(n.isBone||/^(J_|Hair_|Sk|Pauld|Lame|Knee|Tass|Weapon|Cape|Hood|Ear|Tail)/.test(n.name))this.b[n.name]=n;if(n.morphTargetDictionary&&!this.face)this.face=n;});
    const g=n=>this.b[B(n)];this.hips=g('C_Hips');this.head=g('C_Head');this.m.updateMatrixWorld(true);{const iv=this.m.matrixWorld.clone().invert();this.R0=new Map();for(const n in this.b)if(this.b[n])this.R0.set(this.b[n],iv.clone().multiply(this.b[n].matrixWorld));this.m.traverse(n=>{if(!n.isSkinnedMesh)return;const i=n.skeleton.bones.indexOf(this.head);if(i<0)return;for(const m of[].concat(n.material))if(m.uniforms&&m.uniforms.rest)m.uniforms.rest.value.copy(iv).multiply(this.head.matrixWorld).multiply(n.skeleton.boneInverses[i]).multiply(n.bindMatrix);});}this.hip0=this.hips.position.clone();
    const ch={};for(const n in this.b){const m=n.match(/^((?:Hair|Sk|Cape|Hood|Ear|Tail).*)_(\d+)$/);if(m)(ch[m[1]]=ch[m[1]]||[])[+m[2]]=this.b[n];}
    this.springs=Object.entries(ch).map(([k,js])=>{const h=k[0]==='H'&&k.startsWith('Hair');const js2=js.filter(Boolean);const cp=k.startsWith('Cape'),nk=+(k.match(/(\d+)$/)||[0,0])[1];return new Spring(js2,h?{stiff:o.hairStiff??.95,drag:.20,grav:o.hairGrav??.16,wind:.62,rad:.018,mask:1,ola:.75,fre:6.4,fa:nk*.9}:k.startsWith('Ear')?{stiff:3,drag:.35,grav:0,wind:.02,rad:.0,mask:0}:cp?{stiff:.55,drag:.15,grav:.70,wind:.95,rad:.060,mask:6,lim:.55,ola:.60,fre:5.2,fa:nk*.75}:{stiff:o.skStiff??.62,drag:.18,grav:.70,wind:.26,rad:.055,mask:2,lim:.40,ola:.5,fre:5,fa:nk*.8});});
    const cap=(a,b,r,m)=>({A:a,B:b,r,m,a:new V(),b:b?new V():null,_ab:new V(),_p:new V(),_q:new V()});
    this.cols=[cap(this.head,null,.098,1),cap(g('C_Neck'),null,.055,1),cap(g('C_UpperChest'),null,.115,1),cap(g('L_UpperLeg'),g('L_LowerLeg'),o.thigh??.102,2),cap(g('R_UpperLeg'),g('R_LowerLeg'),o.thigh??.102,2),cap(g('L_LowerLeg'),g('L_Foot'),.058,2),cap(g('R_LowerLeg'),g('R_Foot'),.058,2),cap(this.hips,null,.165,4),cap(g('C_Chest'),null,.14,4)];this.cols[0].off=new V(0,.095,0);this.cols[2].off=new V(0,.05,-.01);
    if(this.springs.length){this.root.updateMatrixWorld(true);const K=1/this.scale,cw=this.cols.map(c=>{if(!c.A)return null;const a=c.A.getWorldPosition(new V());if(c.off)a.add(_v.copy(c.off).multiplyScalar(this.scale).applyQuaternion(c.A.getWorldQuaternion(new Q())));return[a,c.B?c.B.getWorldPosition(new V()):null];});for(const S of this.springs)S.t.forEach((t,i)=>{const p=S.j[i+1].getWorldPosition(new V());t.hol=cw.map(c=>{if(!c)return 9;let q=c[0];if(c[1]){const ab=c[1].clone().sub(c[0]),k=Math.max(0,Math.min(1,p.clone().sub(c[0]).dot(ab)/ab.lengthSq()));q=c[0].clone().addScaledVector(ab,k);}return p.distanceTo(q)*K;});});}
    this.mx=new THREE.AnimationMixer(this.m);this.a={};if(clips){const k=this.hip0.y/clips.hipY;for(const c of clips.list){let d=c;if(Math.abs(k-1)>.002){d=c.clone();const t=d.tracks.find(t=>t.name.endsWith('.position'));if(t){t.values=t.values.slice();for(let i=0;i<t.values.length;i++)t.values[i]*=k;}}this.a[c.name]=this.mx.clipAction(d);}}
    this.cur=null;this.t=0;this.blinkT=2;this.exp={};this.tgtExp={};this.acc=0;this.wind=new V();this.help=[['Pauldron_L','L_UpperArm',.46],['Pauldron_R','R_UpperArm',.46],['Lame_L','L_UpperArm',.8],['Lame_R','R_UpperArm',.8],['Knee_L','L_LowerLeg',.5],['Knee_R','R_LowerLeg',.5],['Tasset_L','L_UpperLeg',.7],['Tasset_R','R_UpperLeg',.7]].filter(h=>this.b[h[0]]&&g(h[1])).map(h=>[this.b[h[0]],g(h[1]),h[2]]);
    if(this.face){this.look=new V();const f=this.face;this.m.traverse(n=>{if(n.morphTargetInfluences&&n.morphTargetInfluences.length===f.morphTargetInfluences.length)n.morphTargetInfluences=f.morphTargetInfluences;});if(f.morphTargetDictionary.blinkL!==undefined)this.rostro=new Rostro(this,f);}
  }
  // cose encima una prenda hecha para este mismo esqueleto; devuelve sus materiales, un grupo por pieza
  viste(gltf){this.desviste();const G=this.ropa=new THREE.Group();G.name='ropa';const src=[];gltf.scene.updateMatrixWorld(true);gltf.scene.traverse(o=>{if(o.isSkinnedMesh&&o.material.name!=='nada')src.push(o);});
    for(const o of src){const q=new THREE.SkinnedMesh(o.geometry,o.material);q.name='ropa';const sk=new THREE.Skeleton(o.skeleton.bones.map(b=>this.b[b.name]||this.m.getObjectByName(b.name)||this.hips),o.skeleton.boneInverses);q.bind(sk,o.bindMatrix);G.add(q);}
    this.m.add(G);this.mr=dress(G,{});this.gr={};for(const k in this.mr){const[,,,g,c]=k.split(':');const m=this.mr[k];m.gr=g||'';m.pal=(c||'')[0]||'';this.mats['r:'+k]=m;(this.gr[m.gr]=this.gr[m.gr]||[]).push(m);}
    G.traverse(o=>{if(o.isMesh)o.userData.gr=(o.material.userData&&o.material.userData.gr)||'';if(o.isSkinnedMesh&&o.material.uniforms&&o.material.uniforms.arM){const i=o.skeleton.bones.indexOf(this.head);if(i>=0)o.material.uniforms.rest.value.copy(this.R0.get(this.head)).multiply(o.skeleton.boneInverses[i]).multiply(o.bindMatrix);}});return this.mr;}
  desviste(){if(!this.ropa)return;this.m.remove(this.ropa);for(const k in this.mats)if(k.startsWith('r:')){this.mats[k].m.dispose();delete this.mats[k];}this.ropa=null;this.gr={};}
  play(n,{fade=.14,speed=1,loop=true,from=0,force=false}={}){const a=this.a[n];this.own=OWN.has(n);if(!a){console.warn('clip?',n);return 0;}if(this.cur===a&&loop&&!force){a.timeScale=speed;return a.getClip().duration/speed;}
    a.reset();a.setLoop(loop?THREE.LoopRepeat:THREE.LoopOnce,loop?Infinity:1);a.clampWhenFinished=true;a.timeScale=speed;a.time=from;a.setEffectiveWeight(1);a.play();if(this.cur&&this.cur!==a){if(fade>0)this.cur.crossFadeTo(a,fade,false);else this.cur.stop();}this.cur=a;this.name=n;return (a.getClip().duration-from)/speed;}
  express(e,k=1){this.tgtExp=e?{[e]:k}:{};if(this.rostro)this.rostro.gesto(e||'neutral',k);}
  update(dt){this.t+=dt;
    // el mezclador no reescribe los huesos cuando la pose no cambia: se parte siempre de la pose limpia para no acumular giros
    if(this._hq){this.head.quaternion.copy(this._hq);this.hips.position.copy(this._hp);}this.mx.update(dt);if(this.head){(this._hq=this._hq||new Q()).copy(this.head.quaternion);(this._hp=this._hp||new V()).copy(this.hips.position);}
    if(this.o.inPlace!==false){const rk=this.own?1:this.rootK??1;this.hips.position.x*=rk;this.hips.position.z*=rk;}
    for(const[h,s,k]of this.help)h.quaternion.copy(ID).slerp(s.quaternion,k);
    if(this.rostro&&this.head){const r=this.rostro;_q.setFromEuler(new THREE.Euler(-r.hp,r.hy,0,'YXZ'));this.head.quaternion.multiply(_q);}
    if(this.lookYaw!==undefined&&this.head){_q.setFromEuler(new THREE.Euler(this.lookPitch||0,this.lookYaw,0));this.head.quaternion.multiply(_q);}
    this.root.updateMatrixWorld(true);
    if(this.springs.length){for(const c of this.cols){if(!c.A)continue;c.A.getWorldPosition(c.a);if(c.off){c.A.getWorldQuaternion(_q);c.a.add(_v.copy(c.off).multiplyScalar(this.scale).applyQuaternion(_q));}if(c.B)c.B.getWorldPosition(c.b);}
      const cs=this.scale===1?this.cols:this.cols.map(c=>Object.assign(Object.create(c),{r:c.r*this.scale}));
      this.acc=Math.min(this.acc+dt,.05);let n=0;while(this.acc>=1/60&&n++<3){this.acc-=1/60;const w=this.wind;const T=this.t,gu=(this.viento??1)*(.62+.38*Math.sin(T*.9)+.20*Math.sin(T*2.3+1)),th=.45*Math.sin(T*.35)+.22*Math.sin(T*1.3);w.set(Math.sin(th)*gu,.10+.12*Math.sin(T*1.9),-Math.cos(th)*gu).applyQuaternion(this.root.quaternion);for(const s of this.springs)s.step(1/60,cs,w,this.scale,T);}
    }
    {const hm=this.mats.melena||this.mats.pelo||this.mats.arthair||this.mats.aihair;if(hm&&this.head){const q=this.head.getWorldQuaternion(_q);hm.m.uniforms.modelRot.value.makeRotationFromQuaternion(q);if(this.mats.cara)this.mats.cara.m.uniforms.modelRot.value.copy(hm.m.uniforms.modelRot.value);if(this.mats.ojo)this.mats.ojo.m.uniforms.modelRot.value.copy(hm.m.uniforms.modelRot.value);}}
    if(this.rostro)this.rostro.update(dt);else if(this.face){const I=this.face.morphTargetInfluences,D=this.face.morphTargetDictionary;this.blinkT-=dt;let bl=0;if(this.blinkT<.14){bl=Math.sin(Math.max(0,this.blinkT)/.14*Math.PI);if(this.blinkT<=0)this.blinkT=1.6+Math.random()*3.6;}
      const tk=this.talk?Math.max(0,Math.sin(this.t*15.7)*.55+Math.sin(this.t*9.1+1.3)*.45+.12):0,ts=Math.sin(this.t*3.7);
      for(const k in D){if(k==='blink')continue;let t=this.tgtExp[k]||0;if(tk){if(k==='a')t+=tk*(ts>0?.62:.2);else if(k==='o')t+=tk*(ts>0?0:.42);else if(k==='i')t+=tk*.18;}this.exp[k]=(this.exp[k]||0)+(t-(this.exp[k]||0))*Math.min(1,dt*(k.length===1?26:12));I[D[k]]=this.exp[k];}
      if(D.blink!==undefined)I[D.blink]=Math.max(this.tgtExp.blink||0,bl*(1-(this.exp.joy||0)));}
  }
  set(k,v){for(const n in this.mats){const m=this.mats[n];if(m.m.uniforms[k])m.m.uniforms[k].value=v;if(m.ol&&m.ol.uniforms[k])m.ol.uniforms[k].value=v;}}
  mat(n){return this.mats[n]&&this.mats[n].m;}
  bone(n){return this.b[n]||this.b[B(n)];}
  dispose(){this.mx.stopAllAction();for(const n in this.mats){this.mats[n].m.dispose();this.mats[n].ol&&this.mats[n].ol.dispose();}}
}
