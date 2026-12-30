// Asiento visual de vehículos y peatones sobre la calzada rebajada de la villa. La simulación (rutas, tráfico, cotas
// La elevación de las aceras del puente ya forma parte de la red.
import {superficie} from '../suelo3612.mjs'
import {CAIDA} from './ambito40.js'
import {enPlataforma44,relleno44} from '../cero/plataforma44.mjs'
import {toca43,asiento43} from '../fase2/estribo43.mjs'
const apron=z=>Math.max(0,1-Math.max(0,309-z,z-491)/10)
export const descenso=z=>{if(z<=491)return 0;const a=apron(z);return .04+.021*a-(.078+.12*a-.026*Math.min(1,Math.max(0,(z-540)/5))-CAIDA)}
export function asiento40(n,x,z){
 // Las cotas del tablero se resuelven al construir la red peatonal.
 const vehiculo=n&&(n.v!==undefined||n.plaza!==undefined||n.s!==undefined)&&!n.ritmo
 // La red peatonal ya incorpora la elevación de la acera.
 if(!vehiculo&&toca43(x,z))return asiento43(x,z)
 if(z<=491)return 0
 if(n&&(n.v!==undefined||n.plaza!==undefined||n.s!==undefined)&&!n.ritmo)return descenso(z)   // vehículo
 if(enPlataforma44(x,z))return .012+relleno44(x,z)   // 0.44: enlosado enrasado, a la cota de las aceras
 const t=superficie(x,z)
 return t==='asfalto'||t==='parking'?descenso(z)+.038:0
}
