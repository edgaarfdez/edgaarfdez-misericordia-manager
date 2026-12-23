// Segunda comprobación, con otro método: una persona de 1,84 m y 28 cm de radio se coloca ante cada puerta sobre la malla real
// y camina hasta el nodo peatonal más próximo. node audit/urbano/accesos.mjs salida.json
import {malla} from '../huella32.mjs'
import {city,suelo,mapData,extra,cells} from '../escena29.mjs'
import {validar} from '../../rutas32.mjs'
import {auditarTodo,ocupante} from './auditar.mjs'
import {portales} from '../escena29.mjs'
import {protegido} from './ambito.mjs'
import {celda} from '../../atlas31.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
auditarTodo()
const f=malla(),red=validar(city.redPeatonal(),JSON.parse(readFileSync('pasos32.json')))
const out=[],c={puertas:0,plantado:0,umbral:0,conectada:0}
for(const [id,l] of portales)for(const p of l){
 if(protegido(p.x,p.z))continue
 c.puertas++
 const r={id,celda:celda(p.x,p.z),x:p.x,z:p.z,y:p.y,nx:p.nx,nz:p.nz,ancho:p.ancho}
 let base=null
 // probar varias estaciones a lo ancho de la puerta: en cuesta se entra por el extremo alto
 for(const d of [.72,.95,1.25])for(const k of [0,.3,-.3]){
  const X=p.x+p.nx*d-p.nz*k*p.ancho,Z=p.z+p.nz*d+p.nx*k*p.ancho,m=f(X,Z,suelo(X,Z)+.09,.28)
  if(m.error){r.error??=m.error;continue}
  if(!base||Math.abs(p.y-m.piso)<Math.abs(p.y-base.y))base={x:X,z:Z,y:m.piso}
 }
 if(base){
  delete r.error;c.plantado++;r.salto=+(p.y-base.y).toFixed(3)
  if(r.salto<.45&&r.salto>-.35){c.umbral++;r.umbral=true}
  const cand=[...red.nodos.values()].filter(q=>q.nivel!=='tablero'&&Math.hypot(q.x-base.x,q.z-base.z)<14&&Math.abs(q.y-base.y)<2.5).sort((a,b)=>Math.hypot(a.x-base.x,a.z-base.z)-Math.hypot(b.x-base.x,b.z-base.z)).slice(0,8)
  for(const q of cand){
   const L=Math.hypot(q.x-base.x,q.z-base.z),n=Math.ceil(L/.2);let y=base.y,ok=true
   for(let i=1;i<=n&&ok;i++){const t=i/n,m=f(base.x+(q.x-base.x)*t,base.z+(q.z-base.z)*t,y+.05,.26);if(m.error||Math.abs(m.piso-y)>.2)ok=false;else y=m.piso}
   if(ok){r.nodo=q.id;r.distancia=+L.toFixed(2);c.conectada++;break}
  }
 }
 out.push(r)
}
console.log(c);const e={};for(const r of out)if(r.error)e[r.error]=(e[r.error]||0)+1;console.log(e,'umbral fuera de tolerancia',out.filter(r=>r.salto!=null&&!r.umbral).length)
writeFileSync(process.argv[2]||'puertas.json',JSON.stringify(out))
