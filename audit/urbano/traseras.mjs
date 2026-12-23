// Lados que dan a un patio libre (≥ 3 m de fondo y ≥ 2,4 m de ancho) y que el inventario trataba como medianera ciega.
// Se clasifican como fachada posterior (ventanas de la tipología del edificio, sin balcones). node audit/urbano/traseras.mjs → lados.json
import {ocupante} from './auditar.mjs'
import {protegido} from './ambito.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
const lee=f=>JSON.parse(readFileSync(f)),L=lee('lados.json'),doc=lee('fachadas_doc.json'),c={patios:0,edificios:new Set(),vistos:0}
const reg=[]
for(const f of ['siete','centro15','f6','fg17','fg18','fg19','fg20'])for(const [id,v] of Object.entries(lee(f+'.json')))[v].flat().forEach((r,n)=>{
 if(!r.s||/muralla|anexo|mercado|concello|biblioteca|musica|nave|porton/.test(r.t)||r.h<2)return
 r.p.forEach(([x,z],j)=>{
  const s=L[id]?.[n]?.[j]??r.s[j],[u,v]=r.p[(j+1)%r.p.length],l=Math.hypot(u-x,v-z);if(s||l<2.4||protegido(x,z))return
  const C=(u-x)/l,S=(v-z)/l;let ok=true
  for(const t of [.2,.5,.8])for(const d of [.6,1.2,2,3])if(ocupante(x+C*l*t+S*d,z+S*l*t-C*d))ok=false
  if(!ok)return
  c.patios++;c.edificios.add(id);((L[id]??={})[n]??={})[j]=1;reg.push({id,n,j,L:+l.toFixed(1),x:+((x+u)/2).toFixed(1),z:+((z+v)/2).toFixed(1)})
 })
})
writeFileSync('lados.json',JSON.stringify(L));writeFileSync('audit/urbano/resultados/fachadas_posteriores.json',JSON.stringify(reg))
console.log('fachadas posteriores abiertas a patio',c.patios,'en',c.edificios.size,'edificios')
