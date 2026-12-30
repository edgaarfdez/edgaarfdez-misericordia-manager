import {base,r,red,lista,suelo,superficie,celda} from './base40.mjs'
import {redGuia} from '../mundo393/redGuia.mjs'
import datos from '../mundo393/enlaces.json' with {type:'json'}
import {writeFileSync} from 'node:fs'
// Buscar rodeos por tierra para componentes aislados en el borde del atlas.
// Cada nuevo tramo se muestrea cada 20 cm. Se prefieren aceras a calzadas.
const g=redGuia(r),inicio=g.nodos.get('calle:-1355:13533').grupo
const cine=lista.find(l=>l.uso==='cine')
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const guardar=()=>writeFileSync('mundo393/enlaces.json',JSON.stringify(datos)+'\n')
datos.nodos??=[]
const mas=(x,z)=>({x,z,y:suelo(x,z)+.078,nivel:'calle',celda:celda(x,z)})
function libre(a,b){
 const d=dist(a,b),n=Math.ceil(d/.2)
 if(!d||!Number.isFinite(b.y)||Math.abs(b.y-a.y)>.25*d+.025)return false
 let h=a.y,cruce=false
 for(let k=0;k<=n;k++){
  const t=k/n,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t
  if(base.bloqueo(x,z,'calle'))return false
  const y=suelo(x,z)+.078
  if(Math.abs(y-h)>.21||Math.abs(y-(a.y+t*(b.y-a.y)))>.27)return false
  h=y;cruce||=superficie(x,z)==='asfalto'
 }
 return cruce?'cruce':'acera'
}
const rutas=new Map()
for(const l of lista){
 const q=l.q||g.nodos.get(datos.ramales[l.id]?.[0])
 if(!q||g.nodos.get(q.id).grupo!==inicio)rutas.set(q?g.nodos.get(q.id).grupo:'cine',l)
}
for(const [grupo,l] of rutas){
 const origenes=grupo==='cine'?Array.from({length:24},(_,i)=>mas(cine.x+1.9*Math.cos(i*.262),cine.z+1.9*Math.sin(i*.262))):[...g.nodos.values()].filter(q=>q.grupo===grupo&&q.nivel==='calle')
 const opciones=origenes.map(q=>[q,g.cerca(q.x,q.z,90,null,inicio)]).filter(a=>a[1]).sort(([a,b],[c,d])=>dist(a,b)-dist(c,d))
 const abiertos=[],costes=new Map()
 function insertar(p,anterior,coste,tipo,meta){
  const k=Math.round(p.x)+','+Math.round(p.z)
  if((costes.get(k)??Infinity)<=coste)return
  costes.set(k,coste)
  const f=coste+dist(p,meta)
  let a=0,b=abiertos.length
  while(a<b){const m=(a+b)>>1;if(abiertos[m].f>f)a=m+1;else b=m}
  abiertos.splice(a,0,{p,anterior,coste,tipo,meta,f,k})
 }
 for(const [a,b] of opciones.slice(0,100))insertar(a,null,0,null,b)
 let final
 for(let i=0;i<35000&&abiertos.length;i++){
  const n=abiertos.pop(),a=n.p
  if(n.coste>costes.get(n.k))continue
  const q=g.cerca(a.x,a.z,3.8,null,inicio)
  if(q&&libre(a,q)){final={p:q,anterior:n,tipo:libre(a,q)};break}
  for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){
   if(!dx&&!dz)continue
   const x=Math.round(a.x)+dx,z=Math.round(a.z)+dz
   if((costes.get(x+','+z)??Infinity)<=n.coste+.5)continue
   const b=mas(x,z),tipo=libre(a,b)
   if(tipo)insertar(b,n,n.coste+dist(a,b)*(tipo==='cruce'?3:1),tipo,n.meta)
  }
 }
 if(!final){console.log('Sin acceso',grupo,l.id);continue}
 const camino=[]
 for(let a=final;a;a=a.anterior)camino.unshift(a.p)
 let previo,metros=0
 for(let k=0;k<camino.length;){
  const p=camino[k]
  if(!p.id){p.id='via40:'+datos.nodos.length;datos.nodos.push(p)}
  if(previo){datos.enlaces.push([previo.id,p.id,libre(previo,p)]);metros+=dist(previo,p)}
  else if(grupo==='cine')datos.ramales[cine.id]=[p.id]
  previo=p
  let j=Math.min(k+4,camino.length-1)
  while(j>k+1&&!libre(p,camino[j]))j--
  k=Math.max(k+1,j)
 }
 console.log(l.id,camino[0].id,camino.at(-1).id,metros)
 guardar()
}
