import banda from './banda33.json' with {type:'json'}
import {caminante,inicio,validar} from './rutas32.mjs'
import {motorVial} from './trafico34.mjs'
import carriles from './carriles34.json' with {type:'json'}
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
export function circulacion(){return motorVial(vias)}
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
 const gente=[],nodos=[...red.nodos.values()],barrios=new Map()
 for(const q of nodos){
  if(!barrios.has(q.grupo))barrios.set(q.grupo,[])
  barrios.get(q.grupo).push(q)
 }
 let contexto,horaLocal=12
 let ronda=0,reloj=0,semilla=37
 const azar=()=>((semilla=Math.imul(1664525,semilla)+1013904223>>>0)/4294967296)
 function crear(q,rol,aspecto){
  // La gente ambiental admite componentes locales, incluso si el presidente
  // no puede llegar desde el atrio. Comparte las mismas aristas y validación.
  const a=caminante(red,{origen:q.id,extremo:q.id,t:0},q.id)
  const n={a,rol,aspecto,v:0,clase:rol==='secretaria'?'secundario':'ambiental',espera:0,giro:0,bloqueo:0,
   ritmo:aspecto===3||aspecto===8?.83:1.04+azar()*.45}
  n.casa=q;n.id=++ronda;n.edad=aspecto===3||aspecto===8?68:20+(n.id*13)%43;gente.push(n);siguiente(n)
 }
 function siguiente(n,evitar){
  let q=n.a.nodo,anterior=evitar||n.anterior
  if(contexto){
   const b=barrios.get(q.grupo),noche=horaLocal<8||horaLocal>=21
   const h=horaLocal,alActo=contexto.evento&&['cofrade','visitante'].includes(n.rol)
   const refugio=noche||contexto.lluvia>.7&&n.rol!=='cofrade'
   const destino=refugio?n.casa:alActo?contexto.evento.foco:
    n.rol==='turista'?{x:-71,z:519}:n.rol==='secretaria'?{x:2,z:-13}:
    n.rol==='cofrade'?{x:-1,z:12}:h<14?{x:-51,z:575}:{x:-179,z:499}
   n.plan=refugio?'regreso':alActo?'acto':n.rol==='turista'?'visita':n.rol==='cofrade'?'culto':n.rol==='secretaria'?'reunión':'paseo'
   let fin=b.reduce((a,v)=>dist(v,destino)<dist(a,destino)?v:a)
   if(fin===q||fin.id===evitar||n.volver){
    fin=n.casa===q||evitar?b.reduce((a,v)=>dist(v,q)>dist(a,q)?v:a):n.casa
    n.plan=fin===n.casa?'regreso':'paseo'
   }
   n.volver=fin!==n.casa&&!n.volver
   if(fin!==q&&n.a.ir(fin.id))return
   if(b.length<2){n.espera=3;return}
  }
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
 function paso(dt,cam,hora,limite,visible,presidente,autos,salto=false,mundo){
  contexto=mundo;horaLocal=hora
  if(mundo)limite*=mundo.evento?1.42:mundo.lluvia>.7?.64:mundo.festivo?1.18:1
  if(salto||(reloj-=dt)<=0){reloj=.65;ajustar(cam,hora,limite,salto?()=>false:visible,presidente)}
  for(const n of gente){
   const a=n.a,p=a.punto
   n.v=0
   if((n.espera-=dt)>0)continue
   if(contexto&&n.ultimoPlan!==Math.floor(hora/3)+Number(!!contexto.evento)*10){
    n.ultimoPlan=Math.floor(hora/3)+Number(!!contexto.evento)*10
    siguiente(n)
   }
   if(contexto&&n.bloqueo===0&&n.id%3===0&&(n.charla=(n.charla??0)-dt)<=0){
    n.charla=18
    const amigo=gente.find(b=>b!==n&&dist(p,b.a.punto)<1.9&&Math.abs(p.y-b.a.punto.y)<.45&&b.espera<=0)
    if(amigo&&contexto.lluvia<.6){
     amigo.espera=n.espera=3.6;n.giro=Math.atan2(amigo.a.punto.x-p.x,amigo.a.punto.z-p.z)
     amigo.giro=n.giro+Math.PI;amigo.social=n.social=true;continue
    }
   }
   n.social=false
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
   n.bloqueo=0;n.v=n.ritmo*(1+.18*(contexto?.lluvia||0))
   a.avanzar(dt*n.v)
   if(!a.cola.length)n.espera=(n.rol==='turista'?3:1.4)+azar()*4
  }
 }
 return {gente,paso,semillaInicial}
}
