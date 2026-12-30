// Operación Punto Cero (0.44). Zonas cuyo dibujo antiguo se sustituye y cota de la calzada dibujada.
import {dentroPoligono} from '../real/ambito40.js'
import {point} from '../viarioP0.js'
import {suelo} from '../altimetria.js'
import {enFase2,suelo42,rampa42,cota42,CALZADA42} from '../fase2/ambito42.js'
const caja=p=>[Math.min(...p.map(a=>a[0])),Math.max(...p.map(a=>a[0])),Math.min(...p.map(a=>a[1])),Math.max(...p.map(a=>a[1]))]
const en=p=>{const [a,b,c,d]=caja(p);return (x,z)=>x>a&&x<b&&z>c&&z<d&&dentroPoligono(p,x,z)}
// Explanada del muelle viejo, de la Casa do Guardamuelles a la estación
export const enMuelle44=en([[-26,478],[74.2,428.5],[93,463.5],[95.2,466.3],[91.4,472.6],[96.4,472.5],[115.4,510.4],[108.2,524.6],[99.5,530.5],[80.6,523],[59.3,513.4],[38,510.5],[-15.5,508.2],[-21,494]])
const PASO8=en([[98.5,532.5],[103.2,524.2],[111,528.5],[106,536]])
// Marcas de plaza de la versión anterior: se retiran todas menos las del paso de peatones de la salida
export const marcaVieja44=(x,z)=>enMuelle44(x,z)&&!PASO8(x,z)
// Altura absoluta de la calzada (h=61) o de la acera (h=198) ya asentada en el terreno
export const franja44=(x,z)=>z>505&&x>-14.8&&x<103.5&&enFase2(x,z)
export const cota44=(x,z,h=61)=>enFase2(x,z)?(h===61?suelo42(x,z)+rampa42(x,z)+CALZADA42:cota42(x,z)):suelo(x,z)+point(x*1000,z*1000,h)[1]-Math.max(0,z-540)*.08
