// Coste de generar una manzana por nivel de detalle: node audit/arquitectura/tiempo.mjs
import {district,mapData} from '../escena29.mjs'
const lotes=new Map()
for(const r of mapData.buildings){const [x,z]=[r[2],r[3]];if(!Number.isFinite(x)||!Number.isFinite(z))continue;const k=Math.floor(x/60)+','+Math.floor(z/60);if(!lotes.has(k))lotes.set(k,[]);lotes.get(k).push(r)}
const l=[...lotes.values()].filter(q=>q.length>3).sort((a,b)=>b.length-a.length).slice(0,40),o={}
for(const n of [1,2]){for(const q of l.slice(0,12))district(q,n);const t=l.map(q=>{const a=performance.now();district(q,n);return performance.now()-a}).sort((a,b)=>a-b);o['nivel'+n]={manzanas:t.length,mediana:+t[t.length>>1].toFixed(1),p95:+t[Math.floor(t.length*.95)].toFixed(1),maximo:+t.at(-1).toFixed(1)}}
console.log(JSON.stringify(o))
