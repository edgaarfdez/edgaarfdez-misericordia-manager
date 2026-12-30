// Recogimiento en la capilla: qué se puede hacer desde cada punto de la nave. Coordenadas de la capilla (capilla45/datos45.mjs): −z hacia el altar.
import {CAJAS} from '../capilla45/datos45.mjs'
const filas=CAJAS.filter(([x0,y0,,x1,y1])=>y0===0&&(y1===.97)&&x1-x0>1.5)
/** Plazas de los bancos: de cara al altar. x,z son los pies; vuelta, el pasillo al que se sale. */
export const PLAZAS=filas.flatMap(([x0,,z0,x1,,z1])=>{const izq=x0<-1,pas=izq?x1+.36:x0-.36,z=z1-.62;return [.42,1.0].map(d=>({x:izq?x1-d:x0+d,z,g:Math.PI,vuelta:{x:pas,z:z0-.08+(z1-z0)*.5}}))})
export function plazaCerca(x,z,ocupadas=[],max=1.75){let m=null,d=max;for(const p of PLAZAS){if(ocupadas.some(o=>Math.hypot(o.x-p.x,o.z-p.z)<.5))continue;const q=Math.min(Math.hypot(p.vuelta.x-x,p.vuelta.z-z),Math.hypot(p.x-x,p.z-z));if(q<d){d=q;m=p}}return m}
/** Lo que se contempla: punto al que mira la cámara, en coordenadas de la capilla. */
export const CONTEMPLA=[
 {id:'altar',n:'Altar mayor',x:0,y:3.5,z:-7.6,fov:50},{id:'ecce-homo',n:'Santísimo Ecce-Homo',x:3.6,y:2.62,z:-4.1,fov:27},{id:'clemencia',n:'Nuestra Señora de la Clemencia',x:3.02,y:2.3,z:-6.6,fov:27},{id:'san-antonio',n:'San Antonio de Padua',x:-3.4,y:2.65,z:-4.2,fov:30},{id:'techo',n:'Pinturas del techo',x:0,y:8.2,z:-4.5,fov:64}]
/** Rumbo y elevación de la cámara para mirar q desde p (altura de los ojos incluida). */
export function mirada(p,q,ojos=1.55){const dx=q.x-p.x,dz=q.z-p.z,d=Math.max(.6,Math.hypot(dx,dz));return {yaw:Math.atan2(-dx,-dz),pitch:-Math.atan2(q.y-ojos,d),giro:Math.atan2(dx,dz)}}
/** Ojos al contemplar: un paso adelante; junto a la reja, entre los barrotes. */
export const REJA=[-.72,1.35]
export function ojos(p,q){if(p.z<REJA[1]&&p.z>-.5&&q.z<-1)return {x:Math.max(-2.3,Math.min(2.1,p.x)),z:REJA[0]};const d=Math.hypot(q.x-p.x,q.z-p.z)||1;return {x:p.x+(q.x-p.x)/d*.25,z:p.z+(q.z-p.z)/d*.25}}
export function contempla(p,q){const o=ojos(p,q);return {...mirada(o,q),giro:Math.atan2(q.x-p.x,q.z-p.z),fov:q.fov,ojo:o}}
