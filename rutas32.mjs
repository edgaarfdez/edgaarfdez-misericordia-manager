import {nodoConRasante} from './rasanteRed43.mjs'
import {cerrarPaseos} from "./enlaces368.mjs"
import {celda} from './atlas31.mjs'
import {inicio} from './inicio39.mjs'
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)
const caja=(x,z)=>Math.floor(x/8)+2048*Math.floor(z/8)
export const peticiones={rutas:0}
export function validar(red,datos){
 if(red.nodos.size!==datos.n||red.aristas.length!==datos.e)throw Error('Regenerar pasos32.json')
 const filtro=new Set(datos.errores),nodos=new Map(),aristas=[],indice=new Map()
 const puntos=new Map([...red.nodos].map(([id,q],i)=>[id,nodoConRasante({...q,y:i in datos.cotas?datos.cotas[i]/1000:q.y})]))
 const incluir=(a,b,e)=>{
  const longitud=dist(a,b),pendiente=Math.abs(a.y-b.y)/Math.hypot(a.x-b.x,a.z-b.z)
  if(e.tipo!=='steps'&&pendiente>.25)return false
  nodos.set(a.id,a);nodos.set(b.id,b)
  a.salidas.push([b.id,longitud,e.tipo]);b.salidas.push([a.id,longitud,e.tipo])
  aristas.push({...e,a:a.id,b:b.id,longitud,pendiente})
  return true
 }
 const baja=[]
 for(const [i,e] of red.aristas.entries()){
  const a=puntos.get(e.a),b=puntos.get(e.b)
  if(!filtro.has(i)){
   if(!incluir(a,b,e))baja.push(i)
  }else if(datos.desvíos[i]){
   const [u,v,h]=datos.desvíos[i],x=u/1000,z=v/1000
   const c={id:'rodeo:'+u+':'+v,x,z,y:h/1000,celda:celda(x,z),nivel:'calle',salidas:[]}
   if([a,b].every(q=>Math.abs(q.y-c.y)<=.25*Math.hypot(q.x-x,q.z-z))){incluir(a,c,e);incluir(c,b,e)}
  }
 }
 cerrarPaseos(red,nodos,incluir)
 return conectar(nodos,aristas,indice,baja)
}
export function conectar(nodos,aristas=[],indice=new Map(),baja=[]){
 const componentes=[]
 for(const n of nodos.values()){
  const k=caja(n.x,n.z)
  if(!indice.has(k))indice.set(k,[])
  indice.get(k).push(n)
  if(n.grupo!==undefined)continue
  const queue=[n]
  n.grupo=componentes.length
  for(const a of queue)for(const [id] of a.salidas){
   const b=nodos.get(id)
   if(b.grupo===undefined){b.grupo=n.grupo;queue.push(b)}
  }
  componentes.push(queue.length)
 }
 function cerca(x,z,r=2,y=null,grupo=null){
  let res,d=r
  for(let i=Math.floor((x-r)/8);i<=Math.floor((x+r)/8);i++)for(let j=Math.floor((z-r)/8);j<=Math.floor((z+r)/8);j++){
   for(const q of indice.get(i+2048*j)||[]){
    if(grupo!==null&&grupo!==q.grupo||y!==null&&Math.abs(q.y-y)>.45)continue
    const l=Math.hypot(x-q.x,z-q.z)
    if(l<d){res=q;d=l}
   }
  }
  return res
 }
 const cache=new Map(),cerrados=new Set(),derivadas=new Set()
 function cerrar(id,valor=true){
  if(cerrados.has(id)===!!valor)return
  for(const red of derivadas)red.cerrar(id,valor)
  if(valor)cerrados.add(id);else cerrados.delete(id)
  cache.clear()
 }
 function ruta(a,b,sinEscaleras=false,modo='cache',evitar=null){
  peticiones.rutas++
  if(evitar!==null)modo='desvio'
  const ori=nodos.get(a),fin=nodos.get(b),clave=[a,b,+sinEscaleras].join('|')
  if(!ori||!fin||ori.grupo!==fin.grupo||cerrados.has(b))return null
  if(modo==='cache'&&cache.has(clave))return cache.get(clave)
  const d=new Map([[a,0]]),prev=new Map(),q=[]
  let visitas=0
  function push(id,g){
   const row=[id,g,g+(modo==='dijkstra'?0:dist(nodos.get(id),fin))]
   let i=q.length
   while(i&&q[(i-1)>>1][2]>row[2]){q[i]=q[(i-1)>>1];i=(i-1)>>1}
   q[i]=row
  }
  push(a,0)
  while(q.length){
   const [id,g]=q[0],ultimo=q.pop()
   if(q.length){
    let i=0
    while(i*2+1<q.length){
     let j=i*2+1
     if(j+1<q.length&&q[j+1][2]<q[j][2])j++
     if(q[j][2]>=ultimo[2])break
     q[i]=q[j];i=j
    }
    q[i]=ultimo
   }
   if(d.get(id)!==g)continue
   visitas++
   if(id===b){
    const camino=[]
    for(let k=b;k;k=prev.get(k))camino.push(k)
    const result={camino:Object.freeze(camino.reverse()),metros:g,visitas}
    if(modo==='cache'){
     if(cache.size>=512)cache.delete(cache.keys().next().value)
     cache.set(clave,result)
    }
    return result
   }
   for(const [v,l,t] of nodos.get(id).salidas){
    if(v===evitar||cerrados.has(v)||sinEscaleras&&t==='steps'||(d.get(v)??Infinity)<=g+l)continue
    d.set(v,g+l);prev.set(v,id);push(v,g+l)
   }
  }
  return null
 }
 return {nodos,aristas,componentes,cerca,ruta,cerrar,agregarAcceso(n){
  const k=caja(n.x,n.z)
  if(!indice.has(k))indice.set(k,[])
  indice.get(k).push(n);nodos.set(n.id,n);componentes[n.grupo]++;cache.clear()
 },vincularCierres(red){
  derivadas.add(red)
  for(const id of cerrados)red.cerrar(id)
 },cerrado:id=>cerrados.size!==0&&cerrados.has(id),baja}
}
export {inicio}
export const destinos=[
 ['Misericordia',-1.355,13.533],['Paseo de Ameixoá',-210,32],['Acceso al puente',-61.5,302.34],
 ['Ponte da Misericordia',-69,404],['Travesía',-72.38,497.86],['Xardíns de Noriega Varela',-179,499],
 ['Porta de Carlos V',-70.68,519.365],['Praza Maior',-51,575],['Santa María · entorno',-91,674],
 ['San Francisco · Alfolíes',57.45,619.03],['Porta do Valado · entorno',-67,791],['Paso inferior',-64,488.45]
]
export function caminante(red,perfil={},origen=inicio){
 let nodo=red.nodos.get(origen),pos={x:nodo.x,y:nodo.y,z:nodo.z},cola=[],destino=null
 let extremo=nodo,fraccion=0
 const a=red.nodos.get(perfil.origen),b=red.nodos.get(perfil.extremo)
 if(a&&b&&a.grupo===nodo.grupo&&(a===b||a.salidas.some(([id])=>id===b.id))&&perfil.t>=0&&perfil.t<=1){
  nodo=a;extremo=b;fraccion=perfil.t
  for(const k of ['x','y','z'])pos[k]=a[k]+(b[k]-a[k])*perfil.t
 }
 function guardar(){
  // Conservar exactamente la fracción cargada hasta que cambie la posición.
  if(fraccion!==null)return {origen:nodo.id,extremo:extremo.id,t:fraccion}
  const l=dist(nodo,extremo)
  return {origen:nodo.id,extremo:extremo.id,t:l?Math.min(1,dist(nodo,pos)/l):0}
 }
 function ir(id){
  const ruta=red.ruta(nodo.id,id)
  if(!ruta)return false
  cola=ruta.camino.map(k=>red.nodos.get(k))
  if(dist(pos,nodo)<1e-8||cola[1]===extremo)cola.shift()
  destino=id
  return true
 }
 function avanzar(m){
  while(m>0&&cola.length){
   fraccion=null
   if(red.cerrado?.(cola[0].id)&&cola[0]!==nodo){
    if(!ir(destino)){cola=[];destino=null;break}
    continue
   }
   const q=cola[0],d=dist(pos,q)
   if(m>=d){
    nodo=extremo=q;cola.shift();m-=d
    pos={x:q.x,y:q.y,z:q.z}
   }else{
    if(q!==nodo)extremo=q
    for(const k of ['x','y','z'])pos[k]+=(q[k]-pos[k])*m/d
    break
   }
  }
  return pos
 }
 // 0.39 · tercera persona: el jugador sale de la red y se mueve libremente; el nodo más próximo queda como origen de la siguiente ruta
 function situar(x,y,z){
  pos={x,y,z};cola=[];destino=null
  if(Math.hypot(nodo.x-x,nodo.z-z)>1.6){const n=red.cerca(x,z,9,null,nodo.grupo);if(n){nodo=extremo=n}}
  fraccion=0
 }
 return {ir,avanzar,guardar,situar,cancelar(){cola=[];destino=null},get punto(){return pos},get cola(){return cola},get destino(){return destino},get nodo(){return nodo}}
}
