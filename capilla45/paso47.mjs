// Por dónde entran, dónde se sientan y por dónde salen los vecinos en la capilla. Mismas cotas que la colisión del interior (datos45.mjs).
// Antes se quedaban de pie dentro del hueco del portón, 15 cm por encima del suelo y sobre el paso del presidente. Sin three.js: se prueba en Node.
export const SUELO47=-1.872
const NUDOS=[[9.62,.735],[9.08,.735],[9.00,.5175],[8.88,.5175],[8.80,.345],[8.62,.345],[8.54,.1725],[8.35,.1725],[8.27,.0]]
/** Cota del suelo que se pisa en el recorrido, con cada peldaño como una rampa corta. */
export function cota47(z){let a=NUDOS[0];if(z>=a[0])return SUELO47+a[1];for(const b of NUDOS){if(z>=b[0]){const t=(a[0]-z)/(a[0]-b[0]||1);return SUELO47+a[1]+(b[1]-a[1])*t}a=b}return SUELO47}
// Bancos: [x0, x1, z del asiento]. Se llenan salteados, de la mitad hacia atrás y hacia delante, como se ocupa una nave medio vacía
const IZQ=[[3.36],[2.58],[1.60],[6.26],[5.26],[.62]],DER=[[3.60],[2.48],[4.60],[1.42],[5.68]],SITIOS=[]
for(const x of [[-1.42,.58],[-2.62,1.98],[-2.02,1.28]])for(let i=0;i<6;i++){if(IZQ[i])SITIOS.push([x[0],IZQ[i][0]]);if(DER[i])SITIOS.push([x[1],DER[i][0]])}
export const PLAZAS47=SITIOS.length
/** Recorrido desde el umbral hasta el banco. puerta: 0 izquierda, 1 derecha. Puntos {x,y,z}. */
export function camino47(puerta,sitio){
 const [sx,sz]=SITIOS[sitio%SITIOS.length],E=puerta?[[1.47,9.72],[1.47,9.05],[1.12,8.66],[.60,8.26],[.43,7.72],[-.25,7.10]]:[[-1.576,9.72],[-1.576,9.05],[-1.40,8.55],[-1.05,8.0],[-.60,7.35]]
 return [...E,[-.44,Math.min(6.7,sz+.4)],[-.44,sz],[sx,sz]].map(([x,z])=>({x,y:cota47(z),z}))
}
/** Punto hasta el que se vuelve antes de pedir la puerta: el pie de los peldaños. */
export const ANTE47=puerta=>puerta?4:3
/** Paso del cancel, para que se abra también con ellos. */
export const enCancel47=p=>Math.hypot(p.x-.45,p.z-8.0)<.95
