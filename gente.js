// HANAKAZE · la gente de Candelar en 3D: se cargan cuando hacen falta y conversan plano contra plano
import * as THREE from 'three';import {Actor} from './actor.js';
const V=THREE.Vector3;
// postura quieta y gesto al hablar de cada cual: nadie se planta con las piernas abiertas ni sujeta una espada que no lleva
const PORTE={kess:['n_fem','t_fem'],amara:['n_fem','t_fem'],brisa:['n_cruz','t_fem'],veshra:['n_cruz','t_fem'],lina:['n_fem','t_fem'],ilyra:['n_dulce','t_dulce'],edra:['n_dulce','t_dulce'],voz:['n_voz','n_voz'],yunt:['n_cruzm','t_mas'],orla:['n_merca','t_fem'],galvia:['n_dulce','t_fem'],ssilka:['n_dulce','t_dulce']};
export const porte=(a,n)=>{const p=PORTE[n];if(!p||!a.a[p[0]])return;for(const k of['idle','g_oye','g_calma','g_brazos','g_a'])a.a[k]=a.a[p[0]];a.a.g_habla=a.a[p[1]];};
// tres salen de los modelos de David: Nima (Linde), Pía (Nara, con su pelo turquesa) y Maren (Vega, sin cuernos)
const MIAS={kess:['c_linde','espino','linde'],lina:['c_pia','azahar','nara'],voz:['c_maren','noche','vega']};
export class Gente{
  constructor(g){this.g=g;this.c={};this.p={};}
  trae(n){return this.p[n]=this.p[n]||(async()=>{const X=MIAS[n],g=this.g,[gl,ro]=await Promise.all([g.asset(X?X[0]:'p_'+n),X?g.asset('y_'+X[1]):null]);const a=new Actor(gl,g.cl,{gente:n});if(X){a.quien=X[2];a.viste(ro);a.arId=X[1];g.arm.cajas(a);g.arm.tine(a,X[1],0);g.arm.entera(a);g.arm.tiras(a);a.viento=.45;}a.root.visible=false;a.n=n;porte(a,n);this.g.s.add(a.root);a.play('idle');this.c[n]=a;return a;})();}
  pon(n,x,z,f){const a=this.c[n];if(!a)return null;a.root.position.set(x,0,z);a.root.rotation.y=f;a.root.visible=true;return a;}
  quita(){for(const n in this.c)this.c[n].root.visible=false;}
  update(dt){for(const n in this.c){const a=this.c[n];if(a.root.visible)a.update(dt);}}
}
