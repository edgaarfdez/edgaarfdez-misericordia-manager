// Efectos secundarios del asiento: muro ciego entre la calle y el primer hueco en TODOS los lados libres, y alineación de huecos por planta.
// node --max-old-space-size=5500 audit/urbano/cimientos.mjs → resultados/cimientos.json
import {suelo,asientos} from '../escena29.mjs'
import {auditarTodo,ocupante,huellas,todos} from './auditar.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
const lista=auditarTodo(),out=[],lados=JSON.parse(readFileSync('lados.json')),L0={}
for(const f of ['tramos','siete','centro15','f6','fg17','fg18','fg19','fg20'])for(const [i,v] of Object.entries(JSON.parse(readFileSync(f+'.json'))))L0[i]=[v].flat()
let n=0,desal=0
for(const r of lista){
 if(r.protegido)continue
 const hs=todos.get(r.id)||[]
 ;(huellas.get(r.id)||[]).forEach((p,k)=>p.forEach(([x,z],j)=>{
  const [u,v]=p[(j+1)%p.length],l=Math.hypot(u-x,v-z);if(l<3)return
  const C=(u-x)/l,S=(v-z)/l,sg=[1,-1].find(q=>[.2,.5,.8].filter(t=>!ocupante(x+C*l*t+q*S*.7,z+S*l*t-q*C*.7)).length>=2&&ocupante(x+C*l/2-q*S*.4,z+S*l/2+q*C*.4)===r.id)
  if(!sg)return
  // El paso libre debe tener al menos 2 m: las rendijas entre medianeras no son fachada.
  if([.2,.5,.8].some(t=>ocupante(x+C*l*t+sg*S*2,z+S*l*t-sg*C*2)))return
  n++
  const g=[.1,.3,.5,.7,.9].map(t=>suelo(x+C*l*t+sg*S*.6,z+S*l*t-sg*C*.6)),en=hs.filter(h=>{const d=(h.x-x)*C+(h.z-z)*S,e=Math.abs(-(h.x-x)*S+(h.z-z)*C);return d>-.2&&d<l+.2&&e<.9})
  const med=g.slice().sort((a,b)=>a-b)[2],bajo=en.length?Math.min(...en.map(h=>h.y0-suelo(h.x+h.fuera[0]*.5,h.z+h.fuera[1]*.5))):null
  const s=lados[r.id]?.[k]?.[j]??L0[r.id]?.[k]?.s?.[j]
  out.push({id:r.id,celda:r.celda,n:k,j,L:+l.toFixed(1),x:+((x+u)/2).toFixed(1),z:+((z+v)/2).toFixed(1),nx:+(sg*S).toFixed(3),nz:+(-sg*C).toFixed(3),suelo:+med.toFixed(2),cae:+(Math.max(...g)-Math.min(...g)).toFixed(1),huecos:en.length,ciego:bajo==null?null:+bajo.toFixed(2),alto:+(r.cima-med).toFixed(1),s,tri:r.triangulos})
 }))
}
writeFileSync('audit/urbano/resultados/cimientos.json',JSON.stringify(out))
const c=f=>out.filter(f).length
console.log({ladosLibres:n,conHuecos:c(q=>q.huecos),ciego_2a3:c(q=>q.ciego>2&&q.ciego<=3),ciego_mas3:c(q=>q.ciego>3),sinHuecos:c(q=>!q.huecos),sinHuecos_fachada:c(q=>!q.huecos&&q.s)})
