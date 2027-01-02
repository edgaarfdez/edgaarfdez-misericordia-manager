// Lo que cambia en la sala al montar las piezas: obstáculos y puntos de observación. Sin three.js: se prueba en Node.
import {PIEZAS46,FICHAS46} from './colocacion46.mjs'
const X=12.83
// [planta, x0, y0, x1, y1, alto]
export const TOPES46=[
 [0,X-3.35,8.05,X+3.35,10.35,1.5],[0,X-2.95,14.5,X+2.95,16.7,1.5]]   // los varales sobresalen de la peana
/** Puntos de observación, con el formato de puntos45.mjs */
export const PUNTOS46=[{id:'porte46',n:'Taller de porte',p:0,x:18.2,y:15.6,r:1.5,m:[19.1,15.6],op:[['Taller de porte','porte']]},...PIEZAS46.flatMap(p=>[p.punto,...(p.id.startsWith('trono_')?[[12.83,p.pos[1]-2.75,1.35],[12.83,p.pos[1]+2.75,1.35],[8.9,p.pos[1],1.5]]:p.id==='ecce'?[[12.83,24.75,1.5]]:[])].map(([x,y,r],i)=>({id:'obs_'+p.id+(i||''),n:FICHAS46[p.id].n,p:0,x,y,r,m:[p.pos[0],p.pos[1]],op:[['Observar · '+FICHAS46[p.id].n,'observar:'+p.id]]})))]
