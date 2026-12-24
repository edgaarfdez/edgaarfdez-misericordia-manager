// Construye cada inmueble con el detalle completo y comprueba su geometría.
//   node --max-old-space-size=5500 audit/arquitectura/nivel2.mjs [salida.json]
// Salida: triángulos por nivel, locales comerciales dibujados y errores (coordenadas no finitas, caras fuera de la huella).
import {district,mapData,extra,replaced,escaparates,portales,suelo} from '../escena29.mjs'
import {writeFileSync} from 'node:fs'
const filas=[...mapData.buildings,...extra.models,['r2588568',[],294,560],['r8113888',[],-297.56,667.3],['r2627706',[],-158.41,623.74],['r2627707',[],-215.62,538.27]]
const r={inmuebles:0,n0:0,n1:0,n2:0,errores:[],max:[]}
for(const o of filas){
 const row=o.slice(),id=row[0]
 if(replaced.has(id)||['151332587','151229065','151228821'].includes(id))continue
 if(extra.levels[id]){row[5]=extra.levels[id];row[4]=row[5]*3+.6}
 r.inmuebles++;const t=[]
 for(const n of [0,1,2]){
  const m=district([row],n);let c=0,mal=0,xs=[1e9,-1e9,1e9,-1e9,1e9,-1e9]
  m.traverse(q=>{const p=q.geometry?.attributes.position;if(!p)return;c+=p.count/3
   const a=p.array;for(let i=0;i<a.length;i+=3){if(!Number.isFinite(a[i]+a[i+1]+a[i+2])){mal++;continue}
    xs[0]=Math.min(xs[0],a[i]);xs[1]=Math.max(xs[1],a[i]);xs[2]=Math.min(xs[2],a[i+2]);xs[3]=Math.max(xs[3],a[i+2]);xs[4]=Math.min(xs[4],a[i+1]);xs[5]=Math.max(xs[5],a[i+1])}
   q.geometry.dispose()})
  t.push([c,mal,xs]);r['n'+n]+=c
 }
 if(t.some(q=>q[1]))r.errores.push([id,'coordenadas no finitas'])
 const [a,b]=[t[0][2],t[2][2]];for(let k=0;k<4;k++)if(Math.abs(a[k]-b[k])>2.2)r.errores.push([id,'sale de la huella',k,+(b[k]-a[k]).toFixed(2)])
 if(Math.abs(a[5]-b[5])>2.6)r.errores.push([id,'altura distinta',+(b[5]-a[5]).toFixed(2)])
 r.max.push([t[2][0],id])
}
r.max=r.max.sort((a,b)=>b[0]-a[0]).slice(0,12)
console.log(JSON.stringify(r))
if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify({escaparates:Object.fromEntries(escaparates),portales:Object.fromEntries(portales)}))
