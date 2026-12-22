import {city,json,mapData} from './escena29.mjs'
import {validar} from '../rutas32.mjs'
import {celda} from '../atlas31.mjs'
import {readFileSync} from 'node:fs'
const src=readFileSync('urbano25.js','utf8')
const parte=(a,b)=>src.split(a)[1].split(b)[0].trim().replace(/,$/,'').replace(/,\s*\]/g,']')
const p=JSON.parse(parte('export const NORIEGA = {','muelle:').split('parque:')[1])
const jardines=JSON.parse(parte('export const NORIEGA = {','quiosco:').split('cesped:')[1])
function dentro(x,z,p){
 let ok=false
 for(let i=0,j=p.length-1;i<p.length;j=i++){
  const [a,b]=p[i],[u,v]=p[j]
  if((b>z)!=(v>z)&&x<a+(z-b)*(u-a)/(v-b))ok=!ok
 }
 return ok
}
const trees=mapData.trees.filter(([x,z])=>dentro(x,z,p))
const red=validar(city.redPeatonal(),json('pasos32.json'))
let muestras=0
const choques=new Set(),ids=new Set()
for(const e of red.aristas){
 const a=red.nodos.get(e.a),b=red.nodos.get(e.b)
 if(Math.max(a.z,b.z)<476||Math.min(a.z,b.z)>525)continue
 const n=Math.ceil(e.longitud/.1)
 for(let i=0;i<=n;i++){
  const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n
  if(!dentro(x,z,p))continue
  muestras++;ids.add(celda(x,z))
  const motivo=jardines.some(poly=>dentro(x,z,poly))?'parterre':trees.some(([u,v])=>Math.hypot(u-x,v-z)<.34)?'árbol':Math.hypot(x+207.5,z-498)<2.9?'fuente':''
  if(motivo)choques.add(motivo+' '+e.a+' / '+e.b)
 }
}
console.log(jardines.length,trees.length,muestras,[...ids],choques.size,[...choques])
