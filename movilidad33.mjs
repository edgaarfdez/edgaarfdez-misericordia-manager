import banda from './banda33.json' with {type:'json'}
import {caminante,inicio,validar} from './rutas32.mjs'
import carriles from './carriles33.json' with {type:'json'}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export const roles=['secretaria','vecino','turista','cofrade','visitante']
export const vias=carriles.map((pts,i)=>{
 const puntos=pts.map(([x,y,z])=>({x:x/1000,y:y/1000,z:z/1000}))
 let largo=0
 puntos.forEach((p,k)=>{if(k)largo+=dist(p,puntos[k-1]);p.s=largo})
 function en(s){
  s=Math.min(largo,Math.max(0,s))
  let k=Math.min(puntos.length-2,Math.floor(s/largo*(puntos.length-1)))
  while(k>0&&s<puntos[k].s)k--
  while(k<puntos.length-2&&s>puntos[k+1].s)k++
  const a=puntos[k],b=puntos[k+1],t=(s-a.s)/(b.s-a.s)
  return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,z:a.z+(b.z-a.z)*t}
 }
 return {id:['hacia-centro','hacia-capilla','plaza-2'][i],largo,en,puntos}
})
export function circulacion(){
 const autos=[]
 let turno=0
 function entrada(i,s,color){
  const via=vias[i],p=via.en(s)
  if(autos.some(a=>dist(a.p,p)<7))return
  autos.push({via,p,s,color,v:i===2?1.5:4.7,espera:0,atras:false})
 }
 for(const i of [0,1])for(let s=i===0?16:vias[i].largo-41;s>=0&&s<vias[i].largo;s+=i?-59:62)entrada(i,s,autos.length%6)
 entrada(2,2,2)
 let reloj=0
 function paso(dt,hora,personas,visible,activo=true){
  if(!activo)return
  reloj-=dt
  if(reloj<=0){
   const i=turno++%2
   if(!visible(vias[i].en(0),4))entrada(i,0,turno%6)
   reloj=hora<7||hora>=21?8:3.85
  }
  for(const a of autos){
   const parking=a.via===vias[2],signo=a.atras?-1:1,resto=a.atras?a.s:a.via.largo-a.s
   if(resto<.01){
    a.v=0
    if(parking){if((a.espera+=dt)> (a.atras?4:14)){a.atras=!a.atras;a.espera=0}}
    else if(!visible(a.p,3))a.fin=true
    continue
   }
   const q=a.via.en(a.s+signo*2.7),d=dist(q,a.p)||1
   let libre=resto
   for(const b of autos)if(a!==b&&a.via===b.via&&b.s>a.s)libre=Math.min(libre,b.s-a.s-6)
   for(const b of personas){
    const p=b.punto,dx=p.x-a.p.x,dz=p.z-a.p.z
    if(Math.abs(p.y-a.p.y)>1.9||Math.abs(dx)+Math.abs(dz)>27)continue
    const delante=(dx*(q.x-a.p.x)+dz*(q.z-a.p.z))/d
    if(delante>0&&Math.abs(dx*(q.z-a.p.z)-dz*(q.x-a.p.x))/d<1.25)libre=Math.min(libre,delante-3.1)
   }
   const limite=parking?1.55:a.p.z<48?4.7:8.1
   const objetivo=Math.min(limite,Math.sqrt(Math.max(0,5.6*libre)))
   a.v+=Math.min(1.9*dt,Math.max(-4*dt,objetivo-a.v))
   const next=a.s+signo*Math.min(Math.max(0,libre),a.v*dt)
   const pos=a.via.en(next)
   if(autos.some(b=>a!==b&&b.via!==a.via&&dist(pos,b.p)<2.06)||personas.some(b=>dist(pos,b.punto)<1.27&&Math.abs(pos.y-b.punto.y)<1.85)){a.v=0;continue}
   a.s=next;a.p=pos
  }
  for(let i=autos.length-1;i>=0;i--)if(autos[i].fin)autos.splice(i,1)
 }
 return {autos,paso}
}
let auxiliar
export function bandaPeatonal(base){
 if(auxiliar)return auxiliar
 const nodos=new Map([...base.nodos].map(([id,q],i)=>{
  const [x,y,z]=banda.puntos[i]||[0,0,0]
  return [id,{...q,grupo:undefined,x:q.x+x/1000,y:q.y+y/1000,z:q.z+z/1000}]
 }))
 return auxiliar=validar({nodos,aristas:base.aristas},{n:nodos.size,e:base.aristas.length,errores:banda.excluir,desvíos:{},cotas:{}})
}
export function poblacion(base){
 const red=bandaPeatonal(base)
 const gente=[],nodos=[...red.nodos.values()]
 let ronda=0,reloj=0,semilla=37
 const azar=()=>((semilla=Math.imul(1664525,semilla)+1013904223>>>0)/4294967296)
 function crear(q,rol,aspecto){
  // La gente ambiental admite componentes locales, incluso si el presidente
  // no puede llegar desde el atrio. Comparte las mismas aristas y validación.
  const a=caminante(red,{origen:q.id,extremo:q.id,t:0},q.id)
  const n={a,rol,aspecto,clase:rol==='secretaria'?'secundario':'ambiental',espera:0,giro:0,bloqueo:0,
   ritmo:aspecto===3||aspecto===8?.83:1.04+azar()*.45}
  gente.push(n);siguiente(n)
 }
 function siguiente(n,evitar){
  let q=n.a.nodo,anterior=evitar||n.anterior
  const cuantos=6+Math.floor(azar()*20)
  for(let i=0;i<cuantos;i++){
   const opciones=q.salidas.filter(([id])=>id!==anterior)
   if(!opciones.length)break
   anterior=q.id;q=red.nodos.get(opciones[Math.floor(azar()*opciones.length)][0])
  }
  if(q===n.a.nodo){n.anterior=null;n.espera=.9;return}
  n.a.ir(q.id);n.anterior=anterior
 }
 for(const [x,z,r,i] of [[-6.26,15,'secretaria',5],[-13.7,15,'vecino',1],[1.11,12.18,'cofrade',4],[7.4,10.76,'visitante',7],[11.8,19,'turista',2],[5,25,'vecino',3],[-21,13,'turista',6],[-32,11,'visitante',9]]){
  const q=red.cerca(x,z);if(q&&red.componentes[q.grupo]>1)crear(q,r,i)
 }
 const semillaInicial=gente.length
 function ajustar(cam,hora,limite,visible,presidente){
  const meta=Math.max(2,Math.round(limite*(hora<7||hora>=21?.32:hora<10?.68:1)))
  // Solo reciclar fuera del campo de visión. El secundario mantiene su posición.
  for(let i=gente.length-1;i>=1;i--){
   const q=gente[i].a.punto
   if((dist(q,cam)>Math.max(75,cam.v*1.6)||gente.length>meta)&&!visible(q,3))gente.splice(i,1)
  }
  if(gente.length>=meta)return
  const candidatos=nodos.filter(q=>red.componentes[q.grupo]>=10&&dist(q,cam)<Math.max(37,cam.v*.98)&&!visible(q,2))
  for(let i=0;i<18&&candidatos.length&&gente.length<meta;i++){
   const q=candidatos[Math.floor(azar()*candidatos.length)]
   if(dist(q,presidente.punto)<3||gente.some(n=>dist(q,n.a.punto)<5))continue
   const j=++ronda
   crear(q,roles[1+j%4],1+j%11)
  }
 }
 function paso(dt,cam,hora,limite,visible,presidente,autos,salto=false){
  if(salto||(reloj-=dt)<=0){reloj=.65;ajustar(cam,hora,limite,salto?()=>false:visible,presidente)}
  for(const n of gente){
   const a=n.a,p=a.punto
   n.v=0
   if((n.espera-=dt)>0)continue
   if(!a.cola.length){siguiente(n);continue}
   const q=a.cola[0],d=dist(q,p)||1
   n.giro=Math.atan2(q.x-p.x,q.z-p.z)
   const cerca=b=>{
    const v=b.punto,l=dist(p,v)
    return l<.91&&Math.abs(v.y-p.y)<1.65&&((v.x-p.x)*(q.x-p.x)+(v.z-p.z)*(q.z-p.z))>0
   }
   const ocupado=cerca(presidente)||gente.some(u=>u!==n&&cerca(u.a))||autos.some(c=>dist(c.p,p)<3.15&&Math.abs(c.p.y-p.y)<1.9&&dist(c.p,q)<dist(c.p,p))
   if(ocupado){
    n.bloqueo+=dt
    if(n.bloqueo>1.3+azar()*.4){a.cancelar();siguiente(n,q.id);n.bloqueo=0;n.espera=azar()*.6}
    continue
   }
   n.bloqueo=0;n.v=n.ritmo
   a.avanzar(dt*n.v)
   if(!a.cola.length)n.espera=(n.rol==='turista'?3:1.4)+azar()*4
  }
 }
 return {gente,paso,semillaInicial}
}
