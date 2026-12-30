import {perfilSF,medianaSF,mundoSF,caminoSF} from './accesoSF.mjs'
import data from './city.json' with {type:'json'}
import extra from './volumes.json' with {type:'json'}
import {celda} from './atlas31.mjs'
import {VILLA} from './propiedades3611.mjs'
// Accesos estimados en frentes secundarios. Excluir monumentos y edificios con nombre.
const portales=new WeakMap()
export function entradas(red,bloqueo){
 const previo=portales.get(red)
 if(previo&&previo.bloqueo===bloqueo&&previo.n===red.nodos.size)
  return {lista:previo.lista.map(p=>({...p})),atlas:structuredClone(previo.atlas)}
 const lista=[],atlas={}
 for(const l of 'ABCDEFGH')for(let j=1;j<=8;j++)atlas[l+j]={huellas:0,portales:0}
 for(const [id,p,x,z,h,f,t,nombre] of [...data.buildings,...extra.models]){
  const zona=atlas[celda(x,z)]
  if(!zona)continue
  zona.huellas++
  if(nombre||h<5||p.length<3||['151332587','151229065','151228821','151347026','768383852','186001860'].includes(id))continue
  let mejor
  for(let i=0;i<p.length;i++){
   const [u,v]=p[i],[r,s]=p[(i+1)%p.length],L=Math.hypot(u-r,v-s)
   if(L<2.6)continue
   const a=Math.atan2(s-v,r-u)
   for(let k=0,N=Math.max(1,Math.floor(L/3.2));k<N;k++){
    const X=u+(k+.5)*(r-u)/N,Z=v+(k+.5)*(s-v)/N,q=red.cerca(X,Z,9)
    if(!q||q.nivel==='tablero'||q.salidas.length<2)continue
    const d=Math.hypot(q.x-X,q.z-Z),normal=(q.z-Z)*Math.cos(a)-(q.x-X)*Math.sin(a)
    if(d<.85||Math.abs(normal)<.72*d||d>= (mejor?.d??10))continue
    let ok=true
    for(let b=.46;b<d;b+=.29)if(bloqueo?.(X+(q.x-X)*b/d,Z+(q.z-Z)*b/d,'calle')){ok=false;break}
    if(ok)mejor={id,q,d,a,area:Math.abs(p.reduce((acc,[x,z],i)=>{const [u,v]=p[(i+1)%p.length];return acc+x*v-z*u},0))*.5,x:X,z:Z,signo:Math.sign(normal)}
   }
  }
  if(mejor){lista.push(mejor);zona.portales++}
 }
 // La vivienda del presidente se añade aparte: del portón abierto a la puerta se cruza el patio en línea recta
 {const [x,z]=VILLA.puerta,q=red.cerca(VILLA.porton[0]-.2,VILLA.porton[1]+2,6);if(q)lista.push({id:VILLA.id,q,d:Math.hypot(q.x-x,q.z-z),a:VILLA.a,area:VILLA.area,x,z,signo:1})}
 portales.set(red,{bloqueo,n:red.nodos.size,lista:lista.map(p=>({...p})),atlas:structuredClone(atlas)})
 return {lista,atlas}
}

// Ramal local bidireccional, fuera del índice de búsqueda de aceras.
export function escalinata(red,suelo){
 if(red.nodos.has('sf:6'))return red.nodos.get('sf:6')
 const atrio=red.cerca(74.1,605.55,10)
 let a=red.cerca(41.85,590.11,1)
 const p=red.perfilSF=perfilSF(medianaSF(suelo),(u,v)=>suelo(...mundoSF(u,v)))
 atrio.y=p.y
 const anterior=atrio.grupo
 for(const n of red.nodos.values())if(n.grupo===anterior)n.grupo=a.grupo
 function unir(b){
  const d=Math.hypot(a.x-b.x,a.z-b.z,a.y-b.y)
  a.salidas.push([b.id,d,'steps']);b.salidas.push([a.id,d,'steps'])
  red.nodos.set(b.id,b);a=b
 }
 let k=0
 function paso(x,z,y){
  unir({x,z,y,id:'atrio36:'+k++,grupo:a.grupo,celda:celda(x,z),nivel:'acceso',salidas:[]})
 }
 for(const [x,z,y] of caminoSF(p))paso(x,z,y??suelo(x,z)+.078)   // 0.44: tres tramos
 unir(atrio)
 for(let i=0;i<=6;i++){
  const v=-2.6+i*.4,[x,z]=mundoSF(0,v)
  const b={id:'sf:'+i,x,z,y:p.y+i/6,grupo:a.grupo,celda:a.celda,nivel:'calle',salidas:[]}
  const d=Math.hypot(a.x-b.x,a.z-b.z,a.y-b.y)
  a.salidas.push([b.id,d,'steps']);b.salidas.push([a.id,d,'steps'])
  red.nodos.set(b.id,b);a=b
 }
 return a
}
