import {malla} from './huella32.mjs'
import {city,suelo,mapData,transitable,apoyos,cells} from './escena29.mjs'
import {writeFileSync as guardar,readFileSync as leer} from 'node:fs'
import {celda} from '../atlas31.mjs'
const f=malla(),r=city.redPeatonal(),errores=[],rechazos=[],cotas={},resumen={},puntos=new Map()
let num=0
function barrer(a,b,tipo){
 const n=Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.15)
 let ant,causa
 for(let j=0;j<=n;j++){
  const t=j/n,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t,y=a.y+(b.y-a.y)*t
  const p=f(x,z,y,.30)
  num++
  const k=celda(x,z)
  if(k)resumen[k]=(resumen[k]||0)+1
  if(p.error)causa=p.error
  else if(j&&Math.abs(p.piso-ant)>(tipo==='steps'?.19:.16))causa='escalón'
  if(causa)return [causa,+x.toFixed(3),+z.toFixed(3)]
  if(!j||j===n)puntos.set(j?b.id:a.id,Math.round(p.piso*1000))
  ant=p.piso
 }
}
for(const [i,e] of r.aristas.entries()){
 const a=r.nodos.get(e.a),b=r.nodos.get(e.b),m=barrer(a,b,e.tipo)
 if(m){errores.push(i);rechazos.push([i,e.id,e.a,e.b,...m])}
}
for(const [i,q] of [...r.nodos.values()].entries()){
 const h=puntos.get(q.id)
 if(h!==undefined&&Math.abs(h-1000*q.y)>3)cotas[i]=h
}
const base=JSON.parse(leer('audit/descartes31.json'))
const inventario=base.map(([id,a,b,causa])=>{
 const index=r.aristas.findIndex(o=>o.a===a&&o.b===b)
 const rechazo=r.rechazos.find(o=>o.a===a&&o.b===b)
 let estado=causa==='agua'?'agua cartografiada':causa==='pendiente'?'revisar rasante':'obstáculo de inventario'
 if(causa==='obstáculo'&&index<0){
  const pos=k=>{const [x,z]=k.split(':').slice(1).map(n=>n/1000);return {x,z,y:transitable(x,z).y+.078,id:'descartado'}}
  const m=barrer(pos(a),pos(b),'pie')
  estado=m?'obstáculo o desnivel · '+m[0]:'sin contacto en la malla · verificar inventario'
 }
 if(index>=0)estado=errores.includes(index)?'bloqueado en malla':'recuperado y barrido'
 const [x,z]=a.split(':').slice(1).map(v=>+v/1000)
 return [id,a,b,causa,rechazo?.causa||'-',estado,celda(x,z)]
})
const desvíos={}
for(const [i,id,ai,bi] of rechazos){
 const e=r.aristas[i],a=r.nodos.get(ai),b=r.nodos.get(bi)
 if(a.nivel!=='calle'||b.nivel!=='calle'||e.tipo==='steps'||e.longitud<1)continue
 const dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)
 for(const d of [.3,-.3,.55,-.55,.8,-.8]){
  if(Math.abs(d)+.33>e.ancho/2)continue
  const x=(a.x+b.x)/2+d*dz/l,z=(a.z+b.z)/2-d*dx/l,y=transitable(x,z).y+.078
  const q={x,z,y,id:'lateral:'+i}
  if(Math.max(Math.abs(a.y-y),Math.abs(y-b.y))>Math.hypot(d,l*.5)*.24)continue
  if([a,b].some(u=>Array.from({length:13},(_,j)=>j/12).some(t=>r.bloqueo(u.x+t*(x-u.x),u.z+t*(z-u.z),'calle'))))continue
  if(!barrer(a,q,'paso')&&!barrer(q,b,'paso')){
   desvíos[i]=[Math.round(x*1000),Math.round(z*1000),puntos.get(q.id)]
   break
  }
 }
}
const out=process.argv[2]||'.'
guardar(out+'/pasos32.json',JSON.stringify({n:r.nodos.size,e:r.aristas.length,errores,cotas,desvíos}))
guardar(out+'/Barrido-0320.json',JSON.stringify({num,resumen,apoyos:Object.fromEntries(apoyos),rechazos,descartes:inventario}))
console.log('barrido',r.nodos.size,r.aristas.length,num,errores.length,'cotas',Object.keys(cotas).length,'apoyos',apoyos.size)
console.log(rechazos.filter(q=>q[1].startsWith('plaza')||q[2].startsWith('tablero')||q[2].startsWith('inferior')||q[1]==='414777300').slice(0,12))
