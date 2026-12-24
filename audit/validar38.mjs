import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
export function auditar(r){
 const fallos=[]
 if(!r.dias?.length||!r.noches?.length||r.dias.length!==r.recargas)fallos.push('cobertura')
 for(const [key,n] of Object.entries({asfalto:r.asfalto,saltos:r.salto,parados:r.parados,perdidos:r.trafico?.perdidos,atascos:r.trafico?.atasco,huerfanos:r.trafico?.huérfanos}))if(n!==0)fallos.push(key)
 for(const d of r.dias||[]){
  if(d.total!==r.cantidad||d.activos>r.cantidad||d.sinDestino!==0)fallos.push('población')
  if(d.fallos!==0||d.bucles!==0||d.bloqueados!==0)fallos.push('navegación')
 }
 if(r.noches?.some(n=>!(n.casa>r.cantidad/2)))fallos.push('noche')
 if(!(r.bus?.vueltas>0&&r.bus.subidas>0&&r.bus.bajadas>0&&r.bus.subidas>=r.bus.bajadas))fallos.push('L1')
 if(!(r.parking?.entradas>0&&r.parking.salidas>0))fallos.push('muelle')
 return [...new Set(fallos)]
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 for(const path of process.argv.slice(2)){
  const r=JSON.parse(readFileSync(path)),errores=auditar(r)
  console.log(path,JSON.stringify(errores))
  if(errores.length)process.exitCode=1
 }
}
