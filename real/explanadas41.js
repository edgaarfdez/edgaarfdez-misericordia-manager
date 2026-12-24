// Aparcamiento del supermercado y dársena de la estación (0.41): pavimento donde asomaba el terreno. Ver real/fuente/explanadas.py
import D from './explanadas41.json'
import {point} from '../viarioP0'
const COLOR={asfalto:0x55595e,hormigon:0x898983,arbusto:0x7a6f5c},ALZA={asfalto:-.006,hormigon:.035,arbusto:.02}
export function explanadas41(b){
 for(const k in D)for(let i=0,v=D[k];i<v.length;i+=6)b.tri(...[0,2,4].map(j=>{const p=point(v[i+j]*1000,v[i+j+1]*1000,61);p[1]+=ALZA[k];return p}),COLOR[k])
}
