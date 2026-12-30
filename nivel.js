// HANAKAZE · experiencia y niveles: cada nivel da un 2,5 % más de vida y de daño y un punto para el cerezo
export const TOPE=80;export const pide=n=>Math.round(80+38*n+(n>25?(n-25)*22:0));export const nivel=x=>{let n=1;x=x||0;while(n<TOPE&&x>=pide(n)){x-=pide(n);n++;}return{n,x,p:n<TOPE?x/pide(n):1,f:n<TOPE?pide(n)-x:0};};
