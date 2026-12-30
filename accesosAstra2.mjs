import {celda} from './atlas31.mjs'
import {superficie} from './suelo3612.mjs'

// El punto de referencia del supermercado está dentro, a 3,4 m de la
// línea de fachada. El plano curvo sobresale otros 1,9 m hacia el sur.
export function umbralSupermercado([x,,z]){
 const a=Math.atan2(-8.2,52.2),nx=-Math.sin(a),nz=Math.cos(a)
 return {x:x+7.6*nx,z:z+7.6*nz,nx,nz}
}

// Añadir después de aplicar los índices de pasos32 y antes de derivar la
// red NPC. Un acceso incompleto no deja callejones ni aristas sueltas.
export function enlazarAccesos(red,puntos,suelo,bloqueo){
 for(const p of puntos){
  if(!['estacion-acceso','estacion-cafeteria','supermercado-acceso'].includes(p.id))continue
  const id='umbral:'+p.id
  if(red.nodos.has(id))continue
  const a=red.cerca(p.x,p.z,9)
  if(!a||a.nivel!=='calle'||red.cerrado(a.id))continue
  const d=Math.hypot(p.x-a.x,p.z-a.z)
  if(d<1)continue
  const n=Math.ceil((d-.65)/.1)
  let fin
  for(let i=1;i<=n;i++){
   const t=i*(d-.65)/(d*n),x=a.x+(p.x-a.x)*t,z=a.z+(p.z-a.z)*t
   const y=suelo(x,z)+.078,tipo=superficie(x,z)
   if(!Number.isFinite(y)||!celda(x,z)||bloqueo(x,z,'calle')||tipo==='asfalto'||tipo==='borde'||Math.abs(y-a.y)>.25*d*t+.045){fin=null;break}
   fin={x,y,z}
  }
  if(!fin)continue
  const longitud=Math.hypot(fin.x-a.x,fin.z-a.z,fin.y-a.y)
  const b={...fin,id,nivel:'calle',celda:celda(fin.x,fin.z),grupo:a.grupo,salidas:[[a.id,longitud,'footway']]}
  red.agregarAcceso(b)
  a.salidas.push([id,longitud,'footway'])
  red.aristas.push({id,tipo:'footway',ancho:1.2,a:a.id,b:id,longitud,pendiente:Math.abs(fin.y-a.y)/(d-.65)})
 }
}
