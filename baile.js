// HANAKAZE · bailar agarradas: dos personas frente a frente, con las manos cogidas y un brazo en la cintura
import * as THREE from 'three';
const V=THREE.Vector3,a=new V(),b=new V(),c=new V(),q=new THREE.Quaternion(),qp=new THREE.Quaternion(),qw=new THREE.Quaternion(),PI=Math.PI;
// lleva la mano a un punto doblando codo y hombro
const mano=(A,l,T,codo)=>{const H=A.bone(l+'_Hand'),L=A.bone(l+'_LowerArm'),U=A.bone(l+'_UpperArm');if(!H||!L||!U)return;
  const gira=(o,k=1)=>{o.getWorldPosition(a);H.getWorldPosition(b).sub(a).normalize();c.copy(T).sub(a).normalize();q.setFromUnitVectors(b,c);if(k<1)q.slerp(new THREE.Quaternion(),1-k);o.getWorldQuaternion(qw);o.parent.getWorldQuaternion(qp);o.quaternion.copy(qp.invert().multiply(q.multiply(qw)));o.updateMatrixWorld(true);};
  // el codo, doblado lo justo para que el brazo llegue sin estirarse del todo
  U.getWorldPosition(a);const d=a.distanceTo(T);L.getWorldPosition(b);const u=a.distanceTo(b);H.getWorldPosition(c);const w=b.distanceTo(c),D=Math.min(u+w-.012,Math.max(.12,d));const co=(u*u+w*w-D*D)/(2*u*w),an=PI-Math.acos(Math.max(-1,Math.min(1,co)));
  // recto primero, y luego se dobla alrededor del eje que saca el codo hacia fuera y abajo
  {const x=new V().subVectors(b,a).normalize(),y=new V().subVectors(c,b).normalize();q.setFromUnitVectors(y,x);L.getWorldQuaternion(qw);L.parent.getWorldQuaternion(qp);L.quaternion.copy(qp.clone().invert().multiply(q.multiply(qw)));L.updateMatrixWorld(true);const eje=new V().crossVectors(codo,x).normalize();if(eje.lengthSq()>.1){q.setFromAxisAngle(eje,-an);L.getWorldQuaternion(qw);L.quaternion.copy(qp.invert().multiply(q.multiply(qw)));L.updateMatrixWorld(true);}}
  for(let i=0;i<2;i++)gira(U);
  // el codo cuelga: se gira todo el brazo alrededor de la línea hombro-mano hasta que mira a donde debe
  U.getWorldPosition(a);L.getWorldPosition(b);const n=new V().copy(T).sub(a).normalize(),e=b.clone().sub(a);e.addScaledVector(n,-e.dot(n)).normalize();const f=codo.clone().addScaledVector(n,-codo.dot(n)).normalize();const s=Math.atan2(new V().crossVectors(e,f).dot(n),e.dot(f));q.setFromAxisAngle(n,s);U.getWorldQuaternion(qw);U.parent.getWorldQuaternion(qp);U.quaternion.copy(qp.invert().multiply(q.multiply(qw)));U.updateMatrixWorld(true);};
const AX=new V(1,0,0),AZ=new V(0,0,1),tuerce=(A,n,x,z)=>{const o=A.bone(n);if(!o)return;q.setFromAxisAngle(AX,x);o.quaternion.multiply(q);q.setFromAxisAngle(AZ,z);o.quaternion.multiply(q);};
// A lleva, B se deja llevar. C = centro, f = hacia dónde mira A, t = tiempo de baile (en pulsos)
export const agarra=(A,B,C,f,t=0,sep=.50)=>{const d=new V(Math.sin(f),0,Math.cos(f)),iz=new V(d.z,0,-d.x),ba=Math.sin(t*PI),y=.012*Math.abs(Math.sin(t*PI));
  A.root.visible=B.root.visible=true;A.root.position.copy(C).addScaledVector(d,-sep/2);B.root.position.copy(C).addScaledVector(d,sep/2);A.root.position.y+=y;B.root.position.y+=y;A.root.rotation.y=f;B.root.rotation.y=f+PI;
  tuerce(A,'C_UpperChest',0,.035*ba);tuerce(B,'C_UpperChest',0,-.035*ba);tuerce(A,'C_Head',.05,.10+.03*ba);tuerce(B,'C_Head',.02,.12-.03*ba);A.root.updateMatrixWorld(true);B.root.updateMatrixWorld(true);
  const h=A.bone('L_UpperArm').getWorldPosition(new V()).y,hb=B.bone('R_UpperArm').getWorldPosition(new V()).y,M=C.clone().addScaledVector(iz,.47).setY((h+hb)/2-.04+.02*ba),ab=new V(0,-1,0);
  mano(A,'L',M.clone().addScaledVector(d,-.025),ab.clone().addScaledVector(d,-.35));mano(B,'R',M.clone().addScaledVector(d,.045).setY(M.y+.03),ab.clone().addScaledVector(d,.35));
  mano(A,'R',B.root.position.clone().addScaledVector(iz,-.150).addScaledVector(d,.075).setY(C.y+hb-.24),ab.clone().addScaledVector(iz,-.9));
  mano(B,'L',A.root.position.clone().addScaledVector(iz,-.165).addScaledVector(d,.02).setY(C.y+h+.045),ab.clone().addScaledVector(iz,-1.2));};
