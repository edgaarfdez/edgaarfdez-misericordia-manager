// Puntos de interacción a pie y nombre del lugar. «accion» abre una ficha que ya existe en el juego; «aviso» marca
// un sitio preparado para una función futura. Las coordenadas también se publican en puntos_interaccion.json.
import data from '../mapa368.mjs'
import lista from './puntos.json' with {type:'json'}
export const puntos41=lista
const vias=data.roads.filter(r=>r[4]&&!/^\d/.test(r[4])).map(r=>{const p=r[3];return [r[4],p,Math.min(...p.map(a=>a[0]))-16,Math.max(...p.map(a=>a[0]))+16,Math.min(...p.map(a=>a[1]))-16,Math.max(...p.map(a=>a[1]))+16]})
export function lugar41(x,z){
 for(const q of lista)if(q.zona&&Math.hypot(q.x-x,q.z-z)<q.zona)return q.lugar
 let r='',m=15
 for(const [n,p,a,b,c,d] of vias){
  if(x<a||x>b||z<c||z>d)continue
  for(let i=1;i<p.length;i++){const [u,v]=p[i-1],[s,t]=p[i],e=s-u,f=t-v,l=e*e+f*f,k=l?Math.max(0,Math.min(1,((x-u)*e+(z-v)*f)/l)):0,g=Math.hypot(x-u-k*e,z-v-k*f);if(g<m){m=g;r=n}}
 }
 return r
}
