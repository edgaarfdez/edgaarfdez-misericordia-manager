// node audit/hiper/completo.mjs datos atlas Fluidez.html
import {execFileSync} from 'node:child_process'
import {readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
import {resumen} from '../../fluido/medidor.js'
import assert from 'node:assert/strict'
const [datos,dir,out]=process.argv.slice(2)
const [a,b]=['base','hiper'].map(k=>{
 const r=JSON.parse(readFileSync(join(dir,k+'-ciudad.json')))
 assert.deepEqual(r.errores,[])
 assert.equal(new Set(r.celdas.map(c=>c.pose.id)).size,64)
 assert(r.celdas.every(c=>!c.pendiente))
 return r.celdas
})
const estado=l=>l.map(c=>[c.pose,c.foco,c.activas])
assert.deepEqual(estado(a),estado(b))
const fmt=n=>n.toLocaleString('es-ES',{maximumFractionDigits:1})
const totales=[a,b].map(l=>{
 const pasos=l.flatMap(c=>c.tiempos),ms=l.map(c=>c.ms)
 return [ms.reduce((s,n)=>s+n,0),resumen(ms).p50,resumen(ms).p95,resumen(pasos).p95,Math.max(...pasos),pasos.length]
})
console.log(totales)
const cab=l=>'<thead><tr>'+l.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead>'
const fila=(k,v)=>'<tr><th>'+k+'</th>'+v.map(n=>'<td>'+fmt(n)+'</td>').join('')+'</tr>'
const tabla=(c,t)=>'<div class="tabla"><table>'+cab(c)+'<tbody>'+t+'</tbody></table></div>'
let extra='<h2>Saltos entre las 64 cuadrículas</h2><p>Un barrido en zigzag por versión a las 16 h. Se repiten los pasos de CPU sin dibujar hasta que la cola queda vacía. Las dos versiones acaban con las mismas manzanas y niveles de detalle en cada centro. Los tiempos de asentamiento suman todos los pasos del centro. No representan la duración de una pantalla de carga.</p>'
extra+=tabla(['Versión','Total (ms)','p50 centro (ms)','p95 centro (ms)','p95 paso (ms)','Peor paso (ms)','Pasos'],fila('Base',totales[0])+fila('Astra 1',totales[1]))
const orden=a.map((c,i)=>i).sort((i,j)=>a[i].pose.id.localeCompare(a[j].pose.id))
const tope=Math.max(...a.concat(b).map(c=>c.ms))
extra+='<h2>Tiempo hasta completar el detalle</h2><p>Milisegundos por centro, con la misma escala en las 64 celdas. La barra superior corresponde a la base y la inferior a Astra 1. Los saltos se midieron una vez. Los resultados individuales dependen de la carga del equipo.</p><div style="overflow:auto"><svg style="min-width:780px" viewBox="0 0 960 640">'
for(const [n,i] of orden.entries()){
 const x=n%8*120,y=Math.floor(n/8)*80
 extra+='<g transform="translate('+x+' '+y+')"><rect width="119" height="79" fill="#f3f1eb"/><text x="7" y="18" font-weight="600">'+a[i].pose.id+'</text>'
 for(const [j,c] of [a[i],b[i]].entries()){
  const w=c.ms*62/tope
  extra+='<rect x="7" y="'+(26+j*22)+'" width="'+w+'" height="12" fill="'+['#a34731','#006b66'][j]+'"/><text x="112" text-anchor="end" y="'+(38+j*22)+'">'+fmt(c.ms)+'</text>'
 }
 extra+='</g>'
}
extra+='</svg></div>'
const peores=orden.slice().sort((i,j)=>Math.max(...b[j].tiempos)-Math.max(...b[i].tiempos)).slice(0,8)
extra+='<h2>Los ocho centros con mayor pico en Astra 1</h2>'+tabla(['Centro','Máximo base (ms)','Máximo Astra 1 (ms)','Pasos base','Pasos Astra 1'],peores.map(i=>fila(a[i].pose.id,[Math.max(...a[i].tiempos),Math.max(...b[i].tiempos),a[i].tiempos.length,b[i].tiempos.length])).join(''))
execFileSync(process.execPath,[fileURLToPath(new URL('./informe.mjs',import.meta.url)),datos,out])
const antes=readFileSync(out,'utf8')
writeFileSync(out,antes.replace('<footer>',extra+'<footer>').replace('Coste del hilo principal en Chromium','Coste del hilo principal en Chrome').replace('<h2>Picos','<p>Para interpretar el recorrido, compara la mediana con los picos. Las muestras por encima de 16,7 ms solo cuentan el trabajo de CPU. Estos resultados no certifican 120 FPS.</p><h2>Picos'))
