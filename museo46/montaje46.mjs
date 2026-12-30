// Lo que cambia en la sala al montar las piezas: rótulos con su nombre, zócalos, obstáculos y baldas que sobran. Sin three.js: se prueba en Node.
import {PIEZAS46,FICHAS46} from './colocacion46.mjs'
const X=12.83
// [planta, x0, y0, x1, y1, alto]
export const TOPES46=[
 [0,X-3.35,8.05,X+3.35,10.35,1.5],[0,X-2.95,14.5,X+2.95,16.7,1.5],   // los varales sobresalen de la peana
 [0,12.05,21.1,13.3,22.9,2.3]]
export const ZOCALOS46=[
 {x:12.68,z:-20.9,mat:'granito',luz:1.0,tono:[.62,.60,.57],caja:[1.24,.55,1.76,12.68,.42+.275,-22.0]},          // peana del Ecce-Homo
 {x:3.3,z:-19.9,mat:'terciopelo',luz:1.7,tono:[.30,.075,.085],caja:[.40,.09,.40,3.3,.915,-20.6]}]              // cojín de la corona
const T={ // rótulo original → rótulo con pieza. Clave: x,y
 '12.83,9.2':['Trono del Santísimo Ecce-Homo'],'12.83,15.6':['Trono de Nuestra Señora de la Clemencia'],'12.83,22':['Santísimo Ecce-Homo de la Misericordia'],
 '0.95,2.1':['San Juan Evangelista · espacio reservado'],'0.95,4.5':['Nuestra Señora de la Clemencia'],'0.95,6.9':['Santa María Magdalena · espacio reservado'],
 '1.53,12.45':['Vestimenta procesional de la Cofradía'],'3.3,20.6':['Corona de Nuestra Señora de la Clemencia'],
 '19.13,9.2':['La sala de tronos','Los dos pasos del Jueves Santo'],'19.13,15.6':['Llevar un trono','Taller de porte · pulsa E'],'19.13,22':['Santísimo Ecce-Homo','Titular de la Cofradía. Siglo XVII'],
 '3.4,0.3':['Sacra Conversación','La Clemencia, San Juan y la Magdalena'],'5,26.3':['Orfebrería','Corona de 2023 · vitrinas reservadas']}
export function rotulo46(r){const t=T[r.x+','+r.y];return t?{...r,texto:t[0],...(r.panel?{sub:t[1]??''}:{})}:r}
/** Quita lo que estorba a las piezas: baldas y cojines de muestra de la vitrina de la corona, y los bustos que llevaban los maniquíes. V: vértices empaquetados; p: su caja. */
export function sobra46(p,V,idx){
 const R={cristal:(x,y,h)=>Math.abs(x-3.3)<.59&&Math.abs(y-20.6)<.44&&h>1.2&&h<1.75,terciopelo:(x,y,h)=>Math.abs(x-3.3)<.46&&Math.abs(y-20.6)<.165&&h>.866,lino:(x,y)=>Math.abs(x-.95)<.4&&y>9.8&&y<15.1,nogal:(x,y,h)=>Math.abs(x-.95)<.1&&y>9.8&&y<15.1&&h>1.5}[p.mat];if(!R)return idx
 const u=new Uint16Array(V.buffer,V.byteOffset,V.byteLength/2),fuera=i=>{const q=k=>u[i*16+k]/65535*p.ex[k]+p.min[k];return R(q(0),-q(2),q(1))}
 const o=[];for(let i=0;i<idx.length;i+=3)if(!(fuera(idx[i])&&fuera(idx[i+1])&&fuera(idx[i+2])))o.push(idx[i],idx[i+1],idx[i+2]);return Uint32Array.from(o)
}
/** Puntos de observación, con el formato de puntos45.mjs */
export const PUNTOS46=[{id:'porte46',n:'Taller de porte',p:0,x:18.2,y:15.6,r:1.5,m:[19.1,15.6],op:[['Taller de porte','porte']]},...PIEZAS46.flatMap(p=>[p.punto,...(p.id.startsWith('trono_')?[[12.83,p.pos[1]-2.75,1.35],[12.83,p.pos[1]+2.75,1.35],[8.9,p.pos[1],1.5]]:p.id==='ecce'?[[12.83,24.75,1.5]]:[])].map(([x,y,r],i)=>({id:'obs_'+p.id+(i||''),n:FICHAS46[p.id].n,p:0,x,y,r,m:[p.pos[0],p.pos[1]],op:[['Observar · '+FICHAS46[p.id].n,'observar:'+p.id]]})))]
