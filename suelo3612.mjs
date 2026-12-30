import {vado} from './rebajes3612.mjs'
import datos from './viario20.json' with {type:'json'}
const indice=new Map(),clave=(x,z)=>Math.floor(x/5)+4096*Math.floor(z/5)
for(const [tipo,,,p] of datos.surfaces){
 if(!['asfalto','acera','borde','parking','pintura','plazas'].includes(tipo))continue
 const capa=tipo==='pintura'?'asfalto':tipo==='plazas'?'parking':tipo
 for(let i=0;i<p.length;i+=6){
  const [x,z,u,v,a,b]=p.slice(i,i+6).map(k=>k/1000)
  const det=(u-x)*(b-z)-(v-z)*(a-x)
  if(!det)continue
  const t={tipo:tipo==='borde'&&vado(p,i)?'parking':capa,x,z,A:(b-z)/det,B:(x-a)/det,C:(z-v)/det,D:(u-x)/det}
  for(let m=Math.floor(Math.min(x,u,a)/5);m<=Math.floor(Math.max(x,u,a)/5);m++)
   for(let n=Math.floor(Math.min(z,v,b)/5);n<=Math.floor(Math.max(z,v,b)/5);n++){
    const k=m+4096*n
    if(!indice.has(k))indice.set(k,[])
    indice.get(k).push(t)
   }
 }
}
export function superficie(x,z){
 if(z>295&&z<304&&x>-64.6&&x<-59.9-.2*(z-292))return 'acera'   // 0.44: acera oeste real en el arranque norte del puente (mise41)
 const lista=indice.get(clave(x,z))
 if(!lista)return
 for(const t of lista){
  const dx=x-t.x,dz=z-t.z,s=t.A*dx+t.B*dz
  if(s<0||s>1)continue
  const r=t.C*dx+t.D*dz
  if(r>=0&&s+r<=1){
   // Vado de la plaza P2 compartido por la entrada y la marcha atrás.
   if(t.tipo==='borde'&&Math.abs(x-32.36)<.25&&Math.abs(z+16.8)<1.15)return 'parking'
   return t.tipo
  }
 }
}
export function invade(a,b){
 if(a.nivel!=='calle'||b.nivel!=='calle')return false
 const n=Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)*5)
 for(let i=0;i<=n;i++)if(superficie(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n)==='asfalto')return true
 return false
}
import {conectar} from './rutas32.mjs'
import {calzada,NODOS44,ENLACES44} from './cruce3611.mjs'
const cache=new WeakMap()
export const pasoP2=q=>Math.abs(q.x-108.7)<2.4&&Math.abs(q.z+18.28)<5
export function peatonal(base){
 if(cache.has(base))return cache.get(base)
 const nodos=new Map(),baja=[]
 // Los identificadores históricos apuntaban al interior del carril.
 // Conservar los ID y la cota, situar el punto de detención sobre losa.
 const origenes=new Map(base.nodos)
 for(const [id,x,z,y] of NODOS44){const q=origenes.get(id);if(q)origenes.set(id,{...q,x,z,y})}
 for(const [a,b] of ENLACES44){const p=origenes.get(a),q=origenes.get(b);if(p&&q&&!p.salidas.some(([d])=>d===b)){origenes.set(a,{...p,salidas:[...p.salidas,[b,0,'acera']]});origenes.set(b,{...q,salidas:[...q.salidas,[a,0,'acera']]})}}
 for(const [id,q] of origenes){
  const salidas=[]
  for(const [dest,l,t] of q.salidas){
   const b=origenes.get(dest)
   const paso=t==='paso'||calzada(id)||calzada(dest)||pasoP2(q)&&pasoP2(b)
   if(!paso&&invade(q,b)){baja.push([id,dest]);continue}
   salidas.push([dest,Math.hypot(q.x-b.x,q.y-b.y,q.z-b.z),paso?'paso':t])
  }
  nodos.set(id,{...q,grupo:undefined,salidas})
 }
 const red=conectar(nodos,[],new Map(),baja)
 base.vincularCierres?.(red)
 red.perfilSF=base.perfilSF
 cache.set(base,red)
 return red
}
