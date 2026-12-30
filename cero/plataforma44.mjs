// Calles de plataforma única (0.44), sin dependencias del terreno: lo usan también las pruebas sin navegador.
import PAV from './pavimentos44.json' with {type:'json'}
import R from './relleno44.json' with {type:'json'}
import {dentroPoligono} from '../real/ambito40.js'
const caja=p=>[Math.min(...p.map(a=>a[0])),Math.max(...p.map(a=>a[0])),Math.min(...p.map(a=>a[1])),Math.max(...p.map(a=>a[1]))]
export const en=p=>{const [a,b,c,d]=caja(p);return (x,z)=>x>a&&x<b&&z>c&&z<d&&dentroPoligono(p,x,z)}
const plataformas=PAV.plataformas.map(en)
export const enPlataforma44=(x,z)=>plataformas.some(f=>f(x,z))   // peatón y pavimento a la misma cota
const llanas=PAV.llanas.map(en)
export const enLlana44=(x,z)=>llanas.some(f=>f(x,z))            // isletas que en la realidad son pintura sobre la calzada
export const cubierto44=(x,z)=>enPlataforma44(x,z)||enLlana44(x,z)
/** Hoyo local del modelo del terreno en la embocadura de la Avenida de Cervantes (hasta 50 cm): el pavimento pasa recto por encima.
 *  Malla de cero/fuente/relleno.mjs, en metros. */
export function relleno44(x,z){
 const u=(x-R.x0)/R.p,v=(z-R.z0)/R.p,i=Math.floor(u),j=Math.floor(v);if(!(i>=0&&j>=0&&i<R.nx-1&&j<R.nz-1))return 0
 const a=u-i,b=v-j,q=(m,n)=>R.h[n*R.nx+m];return (q(i,j)*(1-a)+q(i+1,j)*a)*(1-b)+(q(i,j+1)*(1-a)+q(i+1,j+1)*a)*b
}

export const FUERA44=new Set(PAV.fuera)   // cantos del viario antiguo que ya no se dibujan
export const RESTOS44=PAV.restos,FALDAS44=PAV.faldas
