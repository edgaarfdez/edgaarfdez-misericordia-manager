import {sectoresAgua,celda} from '../atlas31.mjs'
import fs from 'node:fs'
import d from '../mapa368.mjs'
const atlas=JSON.parse(fs.readFileSync('atlas.geojson'))
const ids=new Map()
for(const p of d.shore)for(let i=1;i<p.length;i++){
 const [x,z]=p[i-1],[u,v]=p[i],l=Math.hypot(u-x,v-z),n=Math.ceil(l*10)
 for(let j=0;j<n;j++){
  const t=(j+.5)/n,id=celda(x+(u-x)*t,z+(v-z)*t)
  ids.set(id,(ids.get(id)||0)+l/n)
 }
}
for(const {id,area,tri} of sectoresAgua(d.tide)){
 const v=atlas.features.find(f=>f.properties.id===id).properties
 v.agua=+area.toFixed(3)
 for(const t of tri)if(celda(...[0,1].map(k=>t.reduce((s,p)=>s+p[k]/3,0)))!==id)console.log('fuera',id,t[0])
}
for(const f of atlas.features)if(ids.has(f.properties.id))f.properties.litoral368=+ids.get(f.properties.id).toFixed(2)
fs.writeFileSync('Atlas-0368.geojson',JSON.stringify(atlas))
console.log([...ids.keys()])
