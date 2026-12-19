// Cribado longitudinal y transversal sobre el trazado histórico. No certifica un trono.
import {malla} from './huella32.mjs'
import {transitable} from './escena29.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
const f=malla(),p=JSON.parse(readFileSync('sectores/itinerario.json')).points
let anterior,angulo=0,distancia=0,tramos=[],acum=0
for(let i=1;i<p.length;i++){
 const [x,z]=p[i-1],[u,v]=p[i],d=Math.hypot(u-x,v-z),dx=(u-x)/d,dz=(v-z)/d
 const n=Math.ceil(d/.5),giro=anterior?Math.acos(Math.min(1,Math.max(-1,anterior[0]*dx+anterior[1]*dz)))*180/Math.PI:0
 anterior=[dx,dz];angulo=Math.max(angulo,giro)
 let ultimo,pendiente=0,fallos=0,limite=4,primero
 for(let j=0;j<=n;j++){
  const X=x+(u-x)*j/n,Z=z+(v-z)*j/n,Y=transitable(X,Z).y+.04
  if(j)pendiente=Math.max(pendiente,Math.abs(ultimo-Y)*n/d)
  ultimo=Y
  let libre=0
  for(let k=0;k<=8;k++){
   let causa
   for(const s of [-1,1]){
    const q=f(X+s*dz*k*.25,Z-s*dx*k*.25,Y,.30)
    if(q.error){causa=q.error;break}
   }
   if(causa){
    if(k===0){fallos++;primero??=[X.toFixed(2),Z.toFixed(2),causa]}
    break
   }
   libre=k*.5
  }
  limite=Math.min(limite,libre)
 }
 tramos.push([i,x,z,u,v,d.toFixed(2),giro.toFixed(2),(pendiente*100).toFixed(2),limite,fallos,primero?.join(' ')||''])
 acum+=fallos;distancia+=d
}
console.log('Tramos',tramos.length,'Longitud',distancia,'Giro',angulo,'Fallos de eje',acum,'por examinar bajo 2m',tramos.filter(t=>t[8]<2).length)
writeFileSync('Itinerario4-0320.csv','\ufeffTramo;x;z;x2;z2;Longitud m;Giro grados;Pendiente máx %;Separación transversal libre entre centros m (tope 4);Alertas en el eje;Primer aviso x z y motivo\n'+tramos.map(r=>r.join(';')).join('\n')+'\n')
