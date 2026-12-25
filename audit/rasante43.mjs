// Error entre la rasante interpolada por la red (rectas entre nodos) y la superficie continua del puente.
//   node audit/rasante43.mjs [salida.json]
import {city,suelo} from './escena29.mjs'
import {validar} from '../rutas32.mjs'
import {alza42,eje,LARGO42} from '../fase2/rasante42.mjs'
import fs from 'node:fs'
const data=JSON.parse(fs.readFileSync('pasos32.json')),v=validar(city.redPeatonal(),data),N=v.nodos,get=id=>N.get?.(id)??N[id]
const base=new Map(city.redPeatonal().nodos.map?.(q=>[q.id,q])??[]),R=[]
let n=0
for(const a of v.aristas){
 const p=get(a.a??a.de??a[0]),q=get(a.b??a.hasta??a[1]);if(!p||!q)continue
 if(p.nivel!=='tablero'&&q.nivel!=='tablero')continue
 const L=Math.hypot(p.x-q.x,p.z-q.z),k=Math.max(2,Math.ceil(L/.05));let m=0,en=0
 const yb=o=>o.y-(o.nivel==='tablero'?alza42(o.x,o.z):0)
 for(let i=0;i<=k;i++){const t=i/k,x=p.x+(q.x-p.x)*t,z=p.z+(q.z-p.z)*t
  const red=p.y+(q.y-p.y)*t,cont=yb(p)+(yb(q)-yb(p))*t+alza42(x,z),e=red-cont;if(Math.abs(e)>Math.abs(m)){m=e;en=[+x.toFixed(2),+z.toFixed(2)]}}
 n++;R.push({a:p.id,b:q.id,tipo:a.tipo,L:+L.toFixed(2),err:+m.toFixed(4),en,s:+(((p.z+q.z)/2)-eje[0][1]).toFixed(1),dy:+(q.y-p.y).toFixed(3),pend:+(Math.abs(q.y-p.y)/L).toFixed(3)})
}
const E=R.map(r=>Math.abs(r.err)).sort((a,b)=>a-b),pc=p=>E[Math.floor((E.length-1)*p)]
const g=(f)=>{const l=R.filter(f);return {tramos:l.length,max:Math.max(0,...l.map(r=>Math.abs(r.err))),pendiente:Math.max(0,...l.map(r=>r.pend))}}
const res={largo:LARGO42,tramos:n,p50:pc(.5),p95:pc(.95),p99:pc(.99),max:E.at(-1),mas2cm:E.filter(e=>e>.02).length,mas5cm:E.filter(e=>e>.05).length,oeste:g(r=>r.s<12),centro:g(r=>r.s>=12&&r.s<=LARGO42-10),este:g(r=>r.s>LARGO42-10),peores:R.sort((a,b)=>Math.abs(b.err)-Math.abs(a.err)).slice(0,14)}
console.log(JSON.stringify(res,null,1));if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(res,null,1))
