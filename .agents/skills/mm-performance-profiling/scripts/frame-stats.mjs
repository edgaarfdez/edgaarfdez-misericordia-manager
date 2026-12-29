// Estadística de tiempos de fotograma (ms). Uso: node frame-stats.mjs muestras.json
import fs from 'node:fs'
export function stats(ms,objetivo=1000/60){
 if(!ms.length)throw Error('sin muestras')
 const s=[...ms].sort((a,b)=>a-b),q=p=>s[Math.min(s.length-1,Math.ceil(p*s.length)-1)],media=ms.reduce((a,b)=>a+b)/ms.length
 return {n:ms.length,media,p50:q(.5),p95:q(.95),p99:q(.99),max:s.at(-1),fps:1000/media,tirones:ms.filter(v=>v>2*objetivo).length}
}
if(process.argv[1]===import.meta.filename){
 if(process.argv[2]==='--selftest'){const r=stats([...Array(99).fill(16),100]);if(r.p50!==16||r.p99!==16||r.max!==100||r.tirones!==1)throw Error(JSON.stringify(r));console.log('OK',JSON.stringify(r))}
 else{const d=JSON.parse(fs.readFileSync(process.argv[2]));console.log(stats(d.map(v=>v.dtMs??v)))}
}
