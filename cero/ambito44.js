// Operación Punto Cero (0.44). Zonas cuyo dibujo antiguo se sustituye y cota de la calzada dibujada.
import {dentroPoligono} from '../real/ambito40.js'
import {point} from '../viarioP0.js'
import {suelo} from '../altimetria.js'
import PAV from './pavimentos44.json' with {type:'json'}
import {enFase2,suelo42,rampa42,cota42,CALZADA42} from '../fase2/ambito42.js'
const caja=p=>[Math.min(...p.map(a=>a[0])),Math.max(...p.map(a=>a[0])),Math.min(...p.map(a=>a[1])),Math.max(...p.map(a=>a[1]))]
const en=p=>{const [a,b,c,d]=caja(p);return (x,z)=>x>a&&x<b&&z>c&&z<d&&dentroPoligono(p,x,z)}
// Explanada del muelle viejo, de la Casa do Guardamuelles a la estación
export const enMuelle44=en([[-26,478],[74.2,428.5],[93,463.5],[95.2,466.3],[91.4,472.6],[96.4,472.5],[115.4,510.4],[108.2,524.6],[99.5,530.5],[80.6,523],[59.3,513.4],[38,510.5],[-15.5,508.2],[-21,494]])
// Avenida de Cervantes ante San Francisco: sin tiras de acera ni bordillos (los sustituye cero/pavimentos44.js)
export const enCervantes44=en([[58.3,596],[84,596],[84,622.8],[60.4,622.8],[59.5,612]])
const plataformas=PAV.plataformas.map(en)
export const enPlataforma44=(x,z)=>plataformas.some(f=>f(x,z))   // calles de plataforma única: peatón y pavimento a la misma cota
export const sinBordillo44=(x,z)=>enCervantes44(x,z)||enPlataforma44(x,z)
/** Recorte de un polígono simple contra una celda alineada con los ejes */
export function recorta44(P,x0,x1,z0,z1){
 const c=(p,f)=>{const o=[];for(let i=0;i<p.length;i++){const a=p[i],d=p[(i+1)%p.length],u=f(a),v=f(d);if(u<=0)o.push(a);if(u*v<0){const t=u/(u-v);o.push([a[0]+(d[0]-a[0])*t,a[1]+(d[1]-a[1])*t])}}return o}
 let p=P;for(const f of [([x])=>x0-x,([x])=>x-x1,([,z])=>z0-z,([,z])=>z-z1]){p=c(p,f);if(p.length<3)return []}return p
}
const PASO8=en([[98.5,532.5],[103.2,524.2],[111,528.5],[106,536]])
// Marcas de plaza de la versión anterior: se retiran todas menos las del paso de peatones de la salida
export const marcaVieja44=(x,z)=>enMuelle44(x,z)&&!PASO8(x,z)
// Altura absoluta de la calzada (h=61) o de la acera (h=198) ya asentada en el terreno
export const franja44=(x,z)=>z>505&&x>-14.8&&x<103.5&&enFase2(x,z)
export const cota44=(x,z,h=61)=>enFase2(x,z)?(h===61?suelo42(x,z)+rampa42(x,z)+CALZADA42:cota42(x,z)):suelo(x,z)+point(x*1000,z*1000,h)[1]-Math.max(0,z-540)*.08
// Hoyo local del modelo del terreno en la embocadura de la Avenida de Cervantes (hasta 50 cm): el pavimento pasa recto por encima
export const relleno44=(x,z)=>{if(!(x>50&&x<66&&z>527.6&&z<536))return 0;const a=cota44(x,527.6,198),b=cota44(x,536,198);return Math.max(0,a+(b-a)*(z-527.6)/8.4-cota44(x,z,198))}
export const acera44=(x,z)=>cota44(x,z,198)+relleno44(x,z)
