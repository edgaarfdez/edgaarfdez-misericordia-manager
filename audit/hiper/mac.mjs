// Genera una comparación de cadencia real en el navegador. No acepta series con la ventana oculta.
import {readFileSync,writeFileSync} from 'node:fs'
import {resumen} from '../../fluido/medidor.js'
import assert from 'node:assert/strict'
const [, ,antes,despues,salida]=process.argv
const series=[antes,despues].map(f=>JSON.parse(readFileSync(f)))
for(const s of series){
 assert(!s.software&&s.recorridos.length,'Se necesita un recorrido con aceleración gráfica')
 assert(!s.errores.length,JSON.stringify(s.errores))
 for(const r of s.recorridos)assert(!r.oculta&&r.filas.length>1,'Recorrido oculto o incompleto')
}
const config=s=>[s.navegador,s.arranques.at(-1).grafica,s.arranques.at(-1).perfil,s.arranques.at(-1).resolucion,s.recorridos.map(r=>[r.min,r.clima,r.ciudadanos])]
assert.deepEqual(config(series[0]),config(series[1]),'Los escenarios no coinciden')
const f=v=>v==null?'—':Number(v.toFixed(2)).toLocaleString('es-ES')
const grupos=series.map(s=>{
 const t=s.recorridos.flatMap(r=>r.filas),dt=t.map(r=>r[0]),cpu=t.map(r=>r[1]),gpu=t.map(r=>r[2]).filter(v=>v!=null)
 const a=resumen(dt)
 return {dt,m:[s.arranques[0].mundo,s.arranques[1].mundo,a.fps,a.fpsP5,a.fpsP1,a.bajo1,a.p50,a.p95,a.p99,a.max,...[16.7,33.3,50].map(x=>dt.filter(t=>t>x).length),resumen(cpu).media,resumen(gpu)?.media]}
})
const etiquetas=['Mundo en sesión nueva (ms)','Mundo al repetir (ms)','FPS medios','FPS p5','FPS p1','Media del 1 % más lento (FPS)','p50 (ms)','p95 (ms)','p99 (ms)','Máximo (ms)','Más de 16,7 ms','Más de 33,3 ms','Más de 50 ms','CPU media (ms)','GPU suavizada por el motor (ms)']
for(const [i,v] of (series[0].interiores??[]).entries()){
 etiquetas.push(v.id+' · '+v.key.toUpperCase()+' (ms)')
 series.forEach((s,j)=>{
  const e=s.interiores[i]
  assert(!e.oculta&&e.id===v.id&&e.key===v.key)
  grupos[j].m.push(e.ms)
 })
}
const tabla=etiquetas.map((k,i)=>'<tr><th>'+k+'</th>'+grupos.map(g=>'<td>'+f(g.m[i])+'</td>').join('')+'</tr>').join('')
const plots=grupos.map(({dt},i)=>{
 const s=dt.slice().sort((a,b)=>a-b)
 const p=Array.from({length:501},(_,j)=>[j*2,220-Math.min(210,s[Math.floor((s.length-1)*j/500)]*3)].join(',')).join(' ')
 return '<polyline stroke="'+['#a34731','#006b66'][i]+'" stroke-width="2" fill="none" points="'+p+'"/>'
})
writeFileSync(salida,'<!doctype html><html lang="es"><meta charset="utf-8"><title>Fluidez · Mac</title><style>body{margin:4vw auto;max-width:920px;background:#faf9f5;color:#182827;font:16px/1.5 system-ui}table{width:100%;border-collapse:collapse}td,th{padding:7px;border-bottom:1px solid #ccc;text-align:right}th:first-child{text-align:left}h1{font:40px Georgia}</style><h1>Viveiro en el Mac</h1><p>Duración de los fotogramas del motor, ordenada de menor a mayor. Líneas horizontales a 16,7 y 33,3 ms. El gráfico se recorta a 70 ms. La tabla incluye todos los picos.</p><svg viewBox="0 0 1000 230"><path d="M0 170H1000M0 120H1000" stroke="#aaa"/>'+plots.join('')+'</svg><table><tr><th>Indicador</th><th style="color:#a34731">Antes</th><th style="color:#006b66">Después</th></tr>'+tabla+'</table><p>La GPU se muestra solo si el navegador ofrece temporizador. Una raya indica que falta la medición. La cadencia del motor puede diferir de los fotogramas que llega a presentar la pantalla.</p></html>')
