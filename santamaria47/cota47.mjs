// Santa María Real (0.47) · cotas del entorno. Módulo puro: lo usan el dibujo, la red a pie y las pruebas de Node.
// Datos de santamaria47/fuente/entorno47.py (MDT del IGN + trazas de la ortofoto PNOA).
import D from './entorno47.json' with {type:'json'}
export {D as DATOS47}
export const SUSTITUYE47=new Set(['172224252','186218510','186218514'])   // escalinatas esquemáticas de escaleras.json que aquí se rehacen
const dentro=(p,x,z)=>{let o=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[i],[c,d]=p[j];if(b>z!==d>z&&x<(c-a)*(z-b)/(d-b)+a)o=!o}return o}
const caja=p=>{const x=p.map(q=>q[0]),z=p.map(q=>q[1]);return [Math.min(...x),Math.max(...x),Math.min(...z),Math.max(...z)]}
const HB=caja(D.huella)
export const enHuella47=(x,z)=>x>HB[0]&&x<HB[1]&&z>HB[2]&&z<HB[3]&&dentro(D.huella,x,z)
export const enTemplo47=(x,z)=>dentro(D.templo,x,z)
const zonas=D.zonas.map(q=>({...q,caja:caja(q.borde)})),por=Object.fromEntries(zonas.map(q=>[q.id,q]))
export function campo47(id,x,z){
 const {x0,z0,p,nx,nz,h}=por[id].campo,u=(x-x0)/p,v=(z-z0)/p,i=Math.min(nx-2,Math.max(0,Math.floor(u))),j=Math.min(nz-2,Math.max(0,Math.floor(v))),a=u-i,b=v-j,k=j*nx+i
 return ((h[k]*(1-a)+h[k+1]*a)*(1-b)+(h[k+nx]*(1-a)+h[k+nx+1]*a)*b)/1000+D.capa
}
// Escaleras entre dos líneas: s=0 en la alta, s=1 en la baja; t a lo ancho
export const ESCALERAS47=Object.entries(D.escaleras).map(([id,e])=>{
 const P=[...e.alta,...[...e.baja].reverse()]
 return {id,...e,P,caja:caja(P),en:(s,t)=>{const m=(A,B,k)=>[A[0]+(B[0]-A[0])*k,A[1]+(B[1]-A[1])*k];return m(m(e.alta[0],e.alta[1],t),m(e.baja[0],e.baja[1],t),s)},
  y:(i,t)=>{const a=e.ya[0]+(e.ya[1]-e.ya[0])*t,b=e.yb[0]+(e.yb[1]-e.yb[0])*t;return a+(b-a)*i/e.n}}})   // cota tras bajar i contrahuellas
const recta=([a,b],[c,d],x,z)=>Math.abs((c-a)*(z-b)-(d-b)*(x-a))/Math.hypot(c-a,d-b)
export function peldano47(x,z){
 for(const e of ESCALERAS47){const c=e.caja;if(x<c[0]||x>c[1]||z<c[2]||z>c[3]||!dentro(e.P,x,z))continue
  const p=recta(...e.alta,x,z),q=recta(...e.baja,x,z),s=p/(p+q||1),i=Math.min(e.n-1,Math.floor(s*(e.n-1))+1),[A,B]=e.alta,L=(B[0]-A[0])**2+(B[1]-A[1])**2,t=Math.max(0,Math.min(1,((x-A[0])*(B[0]-A[0])+(z-A[1])*(B[1]-A[1]))/L))
  return {y:e.y(i,t),e}}
 return null
}
/** Cota del pavimento dibujado, o null fuera del ámbito */
export function cota47(x,z){
 if(!enHuella47(x,z))return null
 const p=peldano47(x,z);let y=p?p.y:-1e9
 for(const q of zonas){const c=q.caja;if(x>=c[0]&&x<=c[1]&&z>=c[2]&&z<=c[3]&&dentro(q.borde,x,z)){const h=campo47(q.id,x,z);if(h>y)y=h}}
 if(y>-1e8)return y
 // Franja del muro y costuras de milímetros: la superficie más próxima
 let m=null;for(const q of zonas)for(const [dx,dz] of [[.12,0],[-.12,0],[0,.12],[0,-.12],[.35,0],[-.35,0],[0,.35],[0,-.35]])if(dentro(q.borde,x+dx,z+dz)){const h=campo47(q.id,x,z);if(m===null||h>m)m=h}
 return m
}
