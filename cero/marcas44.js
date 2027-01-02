// Señalización horizontal de Punto Cero (0.44): líneas de borde y eje leídas en la ortofoto, pasos que faltaban, detenciones y plazas con una
// sola línea entre contiguas. Datos: cero/fuente/marcas.py.
import D from './marcas44.json' with {type:'json'}
import {suelo} from '../altimetria.js'
import {pega} from '../fase2/suelo42.js'
import {viejo41,calzada41} from '../mise41/ambito41.js'
import {cota44} from './ambito44.js'
const COLOR=[0xf3efe0,0xc99a2e,0x3f6da8]
/** Cota de la calzada que se ve en cada zona del mapa (x, z en metros) */
export const firme44=(x,z)=>viejo41(x,z)?suelo(x,z)+calzada41(z):cota44(x,z)
// Travesía da Marina, lado de la ría: las rayas de aparcamiento son azules (Street View, agosto de 2026)
export const azul48=(x,z)=>x>-314&&x<-160&&(x<-252?z<539+(-264-x)*.587:z<520)||x>-128.6&&x<-107&&z>506.3&&z<509.75
export function marcas44(b){D.t.forEach((t,c)=>{for(let i=0;i<t.length;i+=6)pega(b,[[t[i],t[i+1]],[t[i+2],t[i+3]],[t[i+4],t[i+5]]],(x,z)=>[x/1000,firme44(x/1000,z/1000)+.018,z/1000],COLOR[c||azul48((t[i]+t[i+2]+t[i+4])/3e3,(t[i+1]+t[i+3]+t[i+5])/3e3)?c||2:0],0,.008)})}
