import {ocupante} from '../auditar.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
const todo={};for(const f of ['siete','centro15','f6','fg17','fg18','fg19','fg20'])Object.assign(todo,JSON.parse(readFileSync(f+'.json')))
globalThis.H=new Map(Object.entries(todo).map(([k,v])=>[k,[v].flat().map(r=>r.p)]))
const doc=JSON.parse(readFileSync('fachadas_doc.json')),out=[]
const [,,sal,...refs]=process.argv
for(const id of Object.keys(doc)){
 const d=doc[id];if(!refs.some(r=>d.ref.startsWith(r)))continue
 for(const q of d.l){
  const p=globalThis.H.get(id)[q.n],[x,z]=p[q.j],[u,v]=p[(q.j+1)%p.length],L=Math.hypot(u-x,v-z),C=(u-x)/L,S=(v-z)/L,n=[S,-C]
  if(L<2.2)continue
  const mx=(x+u)/2,mz=(z+v)/2;let D=0;while(D<16&&!ocupante(mx+n[0]*(D+1),mz+n[1]*(D+1)))D+=.5
  D=Math.max(1.6,D-.5);let best=null
  for(const s of [-1,1])for(let l=Math.min(9,L*.5+5);l>=0;l-=.5){const X=mx+n[0]*D+C*l*s,Z=mz+n[1]*D+S*l*s;if(ocupante(X,Z)||ocupante(X+.6,Z)||ocupante(X-.6,Z)||ocupante(X,Z+.6)||ocupante(X,Z-.6))continue
   let ok=true;for(let t=.1;t<.92;t+=.04)if(ocupante(X+(mx-X)*t+n[0]*.3,Z+(mz-Z)*t+n[1]*.3))ok=false
   if(ok){if(!best||l>best.l)best={l,X,Z};break}}
  if(best)out.push({id:d.ref+'_'+q.n+'.'+q.j,de:[best.X,best.Z],a:[mx,mz],fov:D<5?88:70,mira:q.f.length*1.45,tam:[520,560],v:40,radio:45})
 }
}
writeFileSync(sal,JSON.stringify(out));console.log(out.length)
