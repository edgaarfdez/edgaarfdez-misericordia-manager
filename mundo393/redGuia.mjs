import {peatonal} from '../suelo3612.mjs'
import {conectar} from '../rutas32.mjs'
import datos from './enlaces.json' with {type:'json'}
const memoria=new WeakMap()
export function redGuia(base){
 if(memoria.has(base))return memoria.get(base)
 const r=peatonal(base),nodos=new Map()
 for(const [id,q] of r.nodos)nodos.set(id,{...q,grupo:undefined,salidas:q.salidas.slice()})
 for(const q of datos.nodos||[])nodos.set(q.id,{...q,salidas:[]})
 for(const [a,b,t] of datos.enlaces){
  const u=nodos.get(a),v=nodos.get(b)
  if(!u||!v)continue
  const d=Math.hypot(u.x-v.x,u.y-v.y,u.z-v.z)
  if(d>16.6)continue
  u.salidas.push([b,d,t]);v.salidas.push([a,d,t])
 }
 const g=conectar(nodos)
 r.vincularCierres?.(g);memoria.set(base,g)
 return g
}
export function aproximacion(l,base){
 if(l.q)return l.q
 const dato=datos.ramales[l.id],n=dato&&base.nodos?.get(dato[0])
 if(n){
  if(dato.length>1)l.fin={x:dato[1],y:dato[2],z:dato[3],tipo:dato[4]}
  return n
 }
 return base.cerca(l.x,l.z,12,null)
}
export function peligro(a,b,autos){
 const x=b.x-a.x,z=b.z-a.z,l=x*x+z*z||1
 for(const c of autos||[]){
  if(!c.p||Math.abs(c.p.y-a.y)>1.8)continue
  const t=Math.max(0,Math.min(1,((c.p.x-a.x)*x+(c.p.z-a.z)*z)/l))
  if(Math.hypot(c.p.x-a.x-t*x,c.p.z-a.z-t*z)<2.35+Math.min(7,Math.abs(c.v||0)*1.3))return true
 }
 return false
}
