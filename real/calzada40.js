// Asiento visual de vehículos y peatones sobre la calzada rebajada de la villa. La simulación (rutas, tráfico, cotas
// de nodos) no cambia: se corrige solo al dibujar. Astra puede retirarlo cuando adopte estas cotas en la red.
import {superficie} from '../suelo3612.mjs'
import {CAIDA} from './ambito40.js'
import {alza42} from '../fase2/rasante42.mjs'
const apron=z=>Math.max(0,1-Math.max(0,309-z,z-491)/10)
export const descenso=z=>{if(z<=491)return 0;const a=apron(z);return .04+.021*a-(.078+.12*a-.026*Math.min(1,Math.max(0,(z-540)/5))-CAIDA)}
export function asiento40(n,x,z){
 // Aceras elevadas del puente (0.42): la simulación las lleva a 19,8 cm; se dibujan a 46
 const vehiculo=n&&(n.v!==undefined||n.plaza!==undefined||n.s!==undefined)&&!n.ritmo
 if(z<=491)return vehiculo?0:-alza42(x,z)
 if(n&&(n.v!==undefined||n.plaza!==undefined||n.s!==undefined)&&!n.ritmo)return descenso(z)   // vehículo
 const t=superficie(x,z)
 return t==='asfalto'||t==='parking'?descenso(z)+.038:0
}
