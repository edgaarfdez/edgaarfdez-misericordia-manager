import fs from 'node:fs'
import {linea} from '../linea3612.mjs'
import {superficie} from '../suelo3612.mjs'
const json=p=>JSON.parse(fs.readFileSync(p))
const filas=json('docs-0390/datos/animaciones.json').filas
const cat=json('personajes/02-viveiro-humano/animaciones/catalogo.json').clips
const resultados=new Map()
for(const carpeta of ['01-movimiento-humano','02-viveiro-humano']){
 const dir='personajes/'+carpeta+'/animaciones'
 for(const t of fs.readdirSync(dir).filter(t=>fs.statSync(dir+'/'+t).isDirectory())){
 for(const f of fs.readdirSync(dir+'/'+t).filter(f=>f.endsWith('.glb'))){
 const b=fs.readFileSync(dir+'/'+t+'/'+f),end=20+b.readUInt32LE(12),g=JSON.parse(b.subarray(20,end))
 for(const a of g.animations){
 const errores=new Set()
 for(const c of a.channels){
 const s=a.samplers[c.sampler],i=g.accessors[s.input],o=g.accessors[s.output]
 if(!g.nodes[c.target.node]||i.count!==o.count||!i.count)errores.add('estructura')
 for(const v of [i,o]){
 const view=g.bufferViews[v.bufferView],offset=end+8+(view.byteOffset||0)+(v.byteOffset||0)
 const n={SCALAR:1,VEC3:3,VEC4:4}[v.type],size={5126:4,5122:2}[v.componentType]
 if(!n||!size){errores.add('formato');continue}
 let prev=-Infinity
 for(let k=0;k<v.count;k++){
 let norm=0
 for(let d=0;d<n;d++){
 const p=offset+k*(view.byteStride||n*size)+d*size
 const x=size===4?b.readFloatLE(p):b.readInt16LE(p)/32767
 if(!Number.isFinite(x))errores.add('NaN')
 if(v===i&&x<=prev)errores.add('tiempo')
 prev=x;norm+=x*x
 }
 if(n===4&&Math.abs(norm-1)>.01)errores.add('rotación')
 }
 }
 }
 if(!a.channels.length)errores.add('vacío')
 if(!resultados.has(a.name))resultados.set(a.name,{})
 resultados.get(a.name)[t]=[...errores]
 }
 }
 }
}
for(const r of filas){
 const tallas=resultados.get(r.c)||{}
 r.errores=Object.keys(cat[r.c].tallas).flatMap(t=>(tallas[t]??['ausente']).map(e=>t+' '+e))
 r.comprobadas=Object.keys(tallas).length
}
console.log(filas.length,filas.filter(r=>r.errores.length).length,filas.reduce((n,r)=>n+r.comprobadas,0))
fs.writeFileSync('vida391/inventario.json',JSON.stringify(filas,null,1))
const l=linea(()=>0),datos=[]
for(const largo of [5.8,10.5]){
 let total=0,fuera=0,tramos=[]
 for(let d=0;d<l.bus.via.largo;d+=.1){
 let fallo=false
 for(const x of [-1,0,1])for(let i=-10;i<=10;i++){
 const p=l.pose(d,x,i*largo/20)
 total++
 if(superficie(p.x,p.z)!=='asfalto'){fuera++;fallo=true}
 }
 if(fallo){
 let t=tramos.at(-1)
 if(!t||d-t.fin>.15)tramos.push(t={inicio:+d.toFixed(1),...l.pose(d,0,0)})
 t.fin=+d.toFixed(1)
 }
 }
 datos.push({largo,total,fuera,tramos})
}
console.log(datos.map(d=>[d.largo,d.fuera,d.total,d.tramos.length]))
fs.writeFileSync('vida391/bus.json',JSON.stringify(datos,null,1))
