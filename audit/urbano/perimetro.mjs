// Perímetro completo de cada inmueble: cuánto muro ciego queda entre el terreno y la primera planta en cada lado,
// cuánto sobresale la cimentación y si el terreno tapa plantas. node audit/urbano/perimetro.mjs salida.json
import {suelo,asientos} from '../escena29.mjs'
import {auditarTodo,ocupante} from './auditar.mjs'
import {protegido} from './ambito.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
const lista=auditarTodo(),out=[],lee=f=>JSON.parse(readFileSync(f))
const cuerpos={};for(const f of ['tramos','siete','centro15','f6','fg17','fg18','fg19','fg20'])for(const [i,v] of Object.entries(lee(f+'.json')))cuerpos[i]=[v].flat()
for(const f of ['este27','norte22','lodeiro28'])for(const [i,m] of Object.entries(lee(f+'.json').models))cuerpos[i]=m.b.map(r=>({p:r.s.map(([x,z])=>[x,z]),h:r.h}))
for(const r of lista){
 if(r.protegido)continue
 const A=asientos.get(r.id);if(!A)continue
 for(const [n,a] of A){
  const p=cuerpos[r.id]?.[n]?.p;if(!p)continue
  p.forEach(([x,z],j)=>{
   const [u,v]=p[(j+1)%p.length],L=Math.hypot(u-x,v-z);if(L<1.2)return
   const C=(u-x)/L,S=(v-z)/L,g=[]
   let libre=0
   for(let k=0;k<=4;k++){const l=L*(.06+.22*k),X=x+C*l+S*.6,Z=z+S*l-C*.6;if(!ocupante(X,Z,r.id))libre++;g.push(suelo(X,Z))}
   const lo=Math.min(...g),hi=Math.max(...g)
   out.push({id:r.id,celda:r.celda,n,j,L:+L.toFixed(1),x:+((x+u)/2).toFixed(1),z:+((z+v)/2).toFixed(1),nx:+S.toFixed(3),nz:+(-C).toFixed(3),libre:libre/5,bajo:+(a.forjado-lo).toFixed(2),sobre:+(hi-a.forjado).toFixed(2),h:a.plantas,paso:a.paso,pr:j===a.lado})
  })
 }
}
writeFileSync(process.argv[2],JSON.stringify(out))
const e=out.filter(q=>q.libre>.5),c=(f)=>e.filter(f).length
console.log({lados:e.length,cimiento_1a2:c(q=>q.bajo>1&&q.bajo<=2),cimiento_2a3:c(q=>q.bajo>2&&q.bajo<=3),cimiento_mas3:c(q=>q.bajo>3),tierra_1a2:c(q=>q.sobre>1&&q.sobre<=2),tierra_mas2:c(q=>q.sobre>2)})
