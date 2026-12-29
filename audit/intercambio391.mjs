// Exportación local de datos públicos del juego. No abre localStorage ni lee partidas.
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {E_ORIGEN,N_ORIGEN,aUTM} from '../altimetria_nucleo.mjs'
import {ruta391} from '../fluido/ruta391.mjs'
import assert from 'node:assert/strict'
import {completar} from './huellas391.mjs'
const args=process.argv.slice(2),v2=args.includes('--v2')
const rutas=args.filter(a=>a!=='--v2')
assert(rutas.length<=1&&!rutas[0]?.startsWith('--'),'Uso: node audit/intercambio391.mjs [archivo] [--v2]')
const json=f=>JSON.parse(readFileSync(f))
const atlas=json('Atlas-0390.geojson'),ciudad=json('city.json'),mdt=json('altimetria/terreno.json')
const propietarios=new Map(),celdas=new Set()
for(const {properties:{id,edificios}} of atlas.features){
 assert.match(id,/^[A-H][1-8]$/)
 assert(!celdas.has(id),'Celda duplicada '+id)
 celdas.add(id)
 for(const ref of edificios){
  assert(!propietarios.has(String(ref)),'Inmueble repetido '+ref)
  propietarios.set(String(ref),id)
 }
}
assert.equal(celdas.size,64)
const huellas=new Map(ciudad.buildings.map(([id,p])=>[String(id),p]))
assert.equal(huellas.size,ciudad.buildings.length)
for(const id of huellas.keys())assert(propietarios.has(id),id)
const edificios=Array.from(propietarios,([id,celda])=>({id,celda,huellaXZ_m:huellas.get(id)??null}))
const recursos=[...(v2?['volumes.json','planta.json']:[]),'Atlas-0390.geojson','city.json','limite.geojson','altimetria/terreno.bin','altimetria/terreno.json','carriles35.json','viario20.json','grafico/mapas.bin','vehiculos43/flota43.bin','mise41/avatar/humanos41.bin','modules/capilla-interior/modelos/capilla-fase4.bin'].map(ruta=>{
 const bytes=readFileSync(ruta)
 return {ruta,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')}
})
const salida={schema:v2?'mm.intercambio/2':'mm.intercambio/1',version:json('package.json').version,
 referencia:{crs:mdt.crs,origenEN_m:[E_ORIGEN,N_ORIGEN],vertical:mdt.vertical,y0_m:mdt.Y0,formula:mdt.juego,ue_cm:['100*z','100*x','100*y']},
 ruta:{...ruta391,utmAproximado:ruta391.puntos.map(p=>aUTM(...p))},
 recursos,atlas,edificios,viaBase:ciudad.roads.map(([id,tipo,ancho,puntos])=>({id:String(id),tipo,ancho_m:ancho,puntosXZ_m:puntos})),
 prolongacionesXYZ_m:json('carriles35.json').map(t=>t.map(p=>p.map(x=>x/1000)))}
if(v2)salida.edificios=completar(edificios,json('volumes.json').models,ciudad.courts,json('planta.json'))
writeFileSync(rutas[0]??(v2?'intercambio391-v2.json':'intercambio391.json'),JSON.stringify(salida))
console.log({cuadriculas:celdas.size,edificios:edificios.length,huellas:salida.edificios.filter(e=>e.huellaXZ_m).length,vias:salida.viaBase.length,recursos:recursos.length})
