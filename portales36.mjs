import data from './city.json' with {type:'json'}
import extra from './volumes.json' with {type:'json'}
import {celda} from './atlas31.mjs'
// Accesos estimados en frentes secundarios. Excluir monumentos y edificios con nombre.
export function entradas(red,bloqueo){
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
    if(ok)mejor={id,q,d,a,x:X,z:Z,signo:Math.sign(normal)}
   }
  }
  if(mejor){lista.push(mejor);zona.portales++}
 }
 return {lista,atlas}
}
