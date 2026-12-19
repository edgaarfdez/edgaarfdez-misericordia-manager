import {city} from './escena29.mjs'
import {writeFileSync} from 'node:fs'
const red=city.redPeatonal()
const info={},tipos={},pendientes={}
for(const e of red.aristas){
 const a=red.nodos.get(e.a),b=red.nodos.get(e.b)
 tipos[e.tipo]=(tipos[e.tipo]||0)+1
 for(const q of [a,b]){
  const r=info[q.celda]??={metros:0,tramos:0,vecinas:[]}
  r.metros+=e.longitud/2
  if(q===a)r.tramos++
  const otra=q===a?b:a
  if(otra.celda!==q.celda&&!r.vecinas.includes(otra.celda))r.vecinas.push(otra.celda)
 }
}
for(const {causa} of red.rechazos)pendientes[causa]=(pendientes[causa]||0)+1
const datos={info,tipos,pendientes,nodos:red.nodos.size,vehiculos:red.vehiculos.length,edificios:red.edificios.size,
 portales:red.portales,tramos:red.aristas.length}
console.log(JSON.stringify({...datos,info:Object.keys(info).length}))
if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify(datos,null,2))
