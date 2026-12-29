import {rutas} from './ruta.mjs'
// Los conductores que estarían en el tramo cortado durante la convocatoria
// se contabilizan como salidas por desvío al saltar a la hora del acto.
const cache=new Map()
export function limites(ruta,vias){
 if(!cache.has(ruta)){
  const r=rutas[ruta],celdas=new Map()
  for(let m=0;m<r.largo;m+=2){
   const p=r.en(m),k=Math.floor(p.z/10)
   if(!celdas.has(k))celdas.set(k,[])
   celdas.get(k).push(p)
  }
  cache.set(ruta,vias.slice(0,2).map(v=>{
   let inicio=Infinity,fin=-1
   for(let s=0;s<v.largo;s+=2){
    const p=v.en(s),k=Math.floor(p.z/10)
    for(let i=k-1;i<=k+1;i++)if(celdas.get(i)?.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<6)){
     inicio=Math.min(inicio,Math.max(0,s-8));fin=s+8
    }
   }
   return {inicio,fin}
  }))
 }
 return cache.get(ruta)
}
