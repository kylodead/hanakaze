// HANAKAZE · orden de los episodios. El texto y el código de cada uno están en actos.js, que se genera desde el guion
import {ACTOS} from './actos.js';
export const PARTES=[{t:'Acto I',s:'La flor quemada',m:[1,2,3,4,11,5,6,12,7,8]},{t:'Acto II',s:'El Jardín sin Fin',m:[13,14,15,16,17,18,19,20,21,9]},{t:'Acto III',s:'El Viento Primero',m:[22,23,24,25,26,27,28,29,10,30]}];
export const MIS=PARTES.flatMap((p,a)=>p.m.map(id=>Object.assign(ACTOS[id],{ac:a})));MIS.forEach((m,i)=>m.n=i+1);
