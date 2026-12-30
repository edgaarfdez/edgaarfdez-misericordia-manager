import {base,red,lista,suelo,superficie} from './base40.mjs'
import {writeFileSync} from 'node:fs'
// Sólo conexiones de la guía a pie. El grafo de la simulación mantiene sus restricciones.
const d=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const cercanos=new Map(),pos=(x,z)=>Math.floor(x/16)+Math.floor(z/16)*4096
const candidatos=[],enlaces=[],ramales={}
for(const q of red.nodos.values()){
 if(q.nivel!=='calle'||!Number.isFinite(q.y))continue
 const k=pos(q.x,q.z)
 for(const i of [k-4096,k,k+4096])for(const j of [i-1,i,i+1])for(const b of cercanos.get(j)||[]){
  if(q.grupo===b.grupo)continue
  const l=d(q,b)
  if(l<.12||l>16||Math.abs(q.y-b.y)>l*.25)continue
  candidatos.push([q,b,l])
 }
 if(!cercanos.has(k))cercanos.set(k,[])
 cercanos.get(k).push(q)
}
function comprueba(a,b,l){
 let asfalto=0,prev=a.y
 const n=Math.ceil(l/.22)
 for(let i=0;i<=n;i++){
  const t=i/n,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t
  if(base.bloqueo(x,z,'calle'))return
  const y=suelo(x,z)+.078
  if(!Number.isFinite(y)||Math.abs(y-prev)>.23||Math.abs(y-(a.y+t*(b.y-a.y)))>.38)return
  prev=y
  if(superficie(x,z)==='asfalto')asfalto+=l/n
 }
 if(asfalto<=8.4)return asfalto>0?'cruce':'acera'
}
const raiz=red.componentes.map((_,i)=>i),grupo=i=>raiz[i]===i?i:raiz[i]=grupo(raiz[i])
candidatos.sort((a,b)=>a[2]-b[2])
for(const fase of ['acera','cruce'])for(const [a,b,l] of candidatos){
 const x=grupo(a.grupo),y=grupo(b.grupo)
 if(x===y||comprueba(a,b,l)!==fase)continue
 raiz[x]=y
 enlaces.push([a.id,b.id,fase])
}
for(const l of lista){
 if(l.q)continue
 const opciones=[...red.nodos.values()].filter(q=>q.nivel==='calle'&&d(q,l)<45).sort((a,b)=>d(a,l)-d(b,l))
 for(const q of opciones){
  const dist=d(l,q)
  if(dist<l.radio-.35){ramales[l.id]=[q.id];break}
  const t=1-(l.radio-.48)/dist,x=q.x+(l.x-q.x)*t,z=q.z+(l.z-q.z)*t,y=suelo(x,z)+.078
  const tipo=comprueba(q,{x,z,y},dist*t)
  if(tipo&&Math.abs(q.y-y)<.25*dist*t){ramales[l.id]=[q.id,x,y,z,tipo];break}
 }
}
console.log(enlaces.length,Object.keys(ramales).length,lista.filter(l=>!l.q&&!ramales[l.id]).map(l=>l.id))
writeFileSync('mundo393/enlaces.json',JSON.stringify({enlaces,ramales})+'\n')
