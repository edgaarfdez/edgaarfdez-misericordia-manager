import assert from 'node:assert/strict'

// Los anillos de origen pueden venir cerrados o abiertos. La salida usa cierre implícito.
function anillo(p,id){
 assert(Array.isArray(p)&&p.length>=3,'Anillo incompleto '+id)
 for(const v of p)assert(Array.isArray(v)&&v.length===2&&v.every(Number.isFinite),'Coordenada inválida '+id)
 const [x,z]=p[0],ultimo=p.at(-1)
 const r=x===ultimo[0]&&z===ultimo[1]?p.slice(0,-1):p
 assert(r.length>=3&&area(r)>0,'Anillo degenerado '+id)
 return r
}
function area(r){
 return Math.abs(r.reduce((a,[x,z],i)=>{
  const [u,v]=r[(i+1)%r.length]
  return a+x*v-z*u
 },0))/2
}
export function completar(edificios,modelos,patios,planta){
 const indice=new Map()
 function agregar(id,fuente,anillos,triangulos){
  id=String(id)
  assert(!indice.has(id),'Origen duplicado '+id)
  const [huellaXZ_m,...huecosXZ_m]=anillos.map(p=>anillo(p,id))
  if(triangulos){
   const neta=area(huellaXZ_m)-huecosXZ_m.reduce((a,p)=>a+area(p),0)
   const cubierta=triangulos.reduce((a,t)=>a+area(anillo(t,id)),0)
   assert(neta>0&&Math.abs(neta-cubierta)<1e-5,'Superficie incompatible '+id)
  }
  indice.set(id,{fuente,huellaXZ_m,huecosXZ_m})
 }
 for(const {id,huellaXZ_m:p} of edificios)if(p!=null)agregar(id,'city.buildings',[p])
 for(const [id,p] of modelos)agregar(id,'volumes.models',[p])
 for(const [id,,,,r,t] of patios){
  assert(Array.isArray(t)&&t.length,'Sin triangulación '+id)
  agregar(id,'city.courts',r,t)
 }
 // El plano también contiene vías y límites que no son edificios.
 for(const {id} of edificios)if(Object.hasOwn(planta,id))agregar(id,'planta',[planta[id]])
 const resultado=edificios.map(({id,celda})=>{
  assert(indice.has(id),'Falta huella '+id)
  return {id,celda,...indice.get(id)}
 })
 assert.equal(indice.size,resultado.length,'Geometría fuera del atlas')
 return resultado
}
