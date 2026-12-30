// Plaza del presidente en el patio de su vivienda: se sale de frente por el portón y se vuelve a entrar marcha atrás desde la calle.
import {curva,conRumbo,cerca,en} from './circuito45.mjs'
export const PLAZA_CASA={id:'casa',x:-26.85,z:5.3,r:.09,y:0}
const PORTON={x:-26.3,z:11.6,r:.10}
/** Del patio al carril. */
export function salidaCasa(){
 const S=cerca(-33.5,15.6).S,f={...en(S)},y=f.y,A=[],a={...PLAZA_CASA,y},n=10;for(let i=0;i<n;i++)A.push({x:a.x+(PORTON.x-a.x)*i/n,z:a.z+(PORTON.z-a.z)*i/n,y})
 const c=curva({...PORTON,y},f,{ka:4.6,kb:4.2});return {S,P:conRumbo([...A,...c.map(({x,z,y})=>({x,z,y}))])}
}
export const paseoCasa=()=>salidaCasa().P
