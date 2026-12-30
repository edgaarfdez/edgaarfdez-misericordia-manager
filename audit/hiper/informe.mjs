// node audit/hiper/informe.mjs datos/ informe.html
// Lee base1.json, hiper1.json, etc. procedentes de cpu.mjs.
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {join} from 'node:path'
import {resumen} from '../../fluido/medidor.js'
import assert from 'node:assert/strict'
const [dir,out]=process.argv.slice(2)
const leer=f=>JSON.parse(readFileSync(join(dir,f)))
const a=[],b=[]
for(let i=1;existsSync(join(dir,'base'+i+'.json'));i++){
 for(const [k,l] of [['base',a],['hiper',b]]){
  const r=leer(k+i+'.json')
  assert.deepEqual(r.errores,[]);assert.equal(r.cine.id,'cine-entrada');assert.equal(r.capillaDentro.id,'capilla-puerta')
  for(const z of Object.values(r.casos))assert.equal(z.poblacion,172)
  l.push(r)
 }
}
assert(a.length>0)
const med=v=>{const s=v.slice().sort((x,y)=>x-y);return (s[(s.length-1)>>1]+s[s.length>>1])/2}
const mean=v=>v.reduce((x,y)=>x+y,0)/v.length
const casos={ruta:'Travesía',capilla:'Misericordia',puente:'Puente',plaza:'Plaza Mayor',casco:'Casco histórico',francisco:'San Francisco',estacion:'Estación',cine:'Cine',capillaDentro:'Capilla · interior'}
const datos=(l,k)=>l.flatMap(r=>k==='ruta'?[r.casos.ruta0,r.casos.ruta1]:[r.casos[k]])
function grupo(l,k){
 const filas=datos(l,k),t=filas.flatMap(x=>x.tiempos),s=resumen(t)
 const sumar=f=>filas.reduce((a,r)=>a+f(r),0)
 const prom=f=>sumar(f)/filas.length
 const todo=n=>filas.flatMap(x=>x[n])
 return {n:t.length,media:s.media,p50:s.p50,p95:s.p95,p99:s.p99,max:s.max,sobre16:t.filter(v=>v>16.7).length,sobre33:t.filter(v=>v>33.3).length,sobre50:t.filter(v=>v>50).length,
  sector95:resumen(todo('sectores')).p95,vacios:sumar(r=>r.vacios),llamadas:prom(r=>r.llamadas),tri:prom(r=>r.tri),kb:prom(r=>r.bytes)/1024,
  sombras:sumar(r=>r.sombras),objetos:mean(todo('objetos')),luces:mean(todo('luces')),heap:prom(r=>r.m2)/1048576,
  geo:prom(r=>r.mem.geometries),tex:prom(r=>r.mem.textures)}
}
const resultado={pares:a.length,arranques:[a,b].map(l=>med(l.map(x=>x.inicio.mundo))),casos:{}}
for(const k in casos)resultado.casos[k]=[grupo(a,k),grupo(b,k)]
writeFileSync(out+'.json',JSON.stringify(resultado,null,2))
const fmt=(x,n=2)=>x.toLocaleString('es-ES',{maximumFractionDigits:n})
const compara=(k,m,n=2)=>resultado.casos[k].map(o=>fmt(o[m],n)).join(' → ')
const r=resultado.casos.ruta
const filas=(cols)=>'<div class="tabla"><table><thead><tr><th>Zona</th>'+cols.map(c=>'<th>'+c[0]+'</th>').join('')+'</tr></thead><tbody>'+Object.entries(casos).map(([k,n])=>'<tr><th>'+n+'</th>'+cols.map(c=>'<td>'+compara(k,c[1],c[2])+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const tramos=[a,b].map(l=>datos(l,'ruta').map(x=>x.tiempos))
const colores=['#a34731','#006b66']
function grafica(ls,lim,ref){
 const y=t=>230-Math.min(lim,t)*210/lim
 const x=(i,n)=>50+900*i/(n-1)
 const linea=v=>'<path fill="none" stroke="#cbc8be" d="M50 '+y(v)+'H950"/><text x="42" y="'+(y(v)+4)+'" text-anchor="end">'+fmt(v,1)+'</text>'
 const series=ls.map((l,i)=>'<polyline stroke="'+colores[i]+'" stroke-width="1.45" fill="none" points="'+l.map((v,j)=>x(j,l.length).toFixed(1)+','+y(v).toFixed(1)).join(' ')+'"/>')
 return '<svg viewBox="0 0 980 264">'+[0,lim/4,lim/2,lim*.75,lim].map(linea).join('')+series.join('')+ref+'</svg>'
}
const etiquetas=['Capilla','','Puente','','Carlos V','Plaza','Casco','S. Francisco'].map((l,i)=>'<text x="'+(50+900*i/7)+'" text-anchor="'+(i===7?'end':'middle')+'" y="253">'+l+'</text>').join('')
const picos=tramos.map(series=>Array.from({length:120},(_,i)=>med(series.map(s=>Math.max(...s.slice(i*10,i*10+10))))))
const hist=tramos.map(series=>{const t=series.flat().sort((x,y)=>x-y);return Array.from({length:101},(_,i)=>t[Math.floor((t.length-1)*(.9+.099*i/100))])})
const limite=s=>Math.ceil(Math.max(...s.flat())/4)*4
let html='<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Fluidez en Viveiro</title><style>body{margin:auto;max-width:1100px;padding:4vw;background:#faf9f5;color:#182827;font:16px/1.5 system-ui}h1{font:500 clamp(34px,6vw,60px)/1.1 Georgia;margin:.4em 0}h2{font:500 28px Georgia;margin:34px 0 10px}p{max-width:85ch}header{border-top:5px solid #006b66;padding-top:16px}small{letter-spacing:.1em}svg{width:100%;font-size:14px;fill:#495555;background:white}b{color:#006b66}.tabla{overflow:auto}table{width:100%;border-collapse:collapse;font-size:14px;font-variant-numeric:tabular-nums}th,td{text-align:right;border-bottom:1px solid #ddd6cf;padding:8px;white-space:nowrap}th:first-child{text-align:left}thead{background:#e8ebe6}article{display:flex;flex-wrap:wrap;gap:26px;margin:24px 0}article b{display:block;font-size:24px}footer{margin-top:30px;border-top:1px solid #888}@media print{body{padding:0}svg,table{break-inside:avoid}table{font-size:10px}th,td{padding:3px}}</style><header><small>MISERICORDIA MANAGER　 /　 ASTRA 1　 /　 0.39.4 α</small><h1>Fluidez en Viveiro</h1></header>'
html+='<p>Coste del hilo principal en Chromium con el dibujo WebGL anulado. Las cifras de CPU no permiten calcular los FPS de juego ni el tiempo de GPU. Menor tiempo indica más margen por fotograma.</p>'
html+='<article>'+[['P95 de la travesía',compara('ruta','p95')+' ms'],['P99',compara('ruta','p99')+' ms'],['Mundo listo',resultado.arranques.map(v=>fmt(v/1000)).join(' → ')+' s'],['Más de 16,7 ms',compara('ruta','sobre16',0)]].map(([k,v])=>'<div>'+k+'<b>'+v+'</b></div>').join('')+'</article>'
html+='<p><strong style="color:#a34731">Antes · dec79257</strong>　 <b>Después · bad8c9d</b>　 Las tablas mantienen este orden.</p>'
html+='<h2>Picos a lo largo del recorrido</h2><p>Milisegundos de CPU. Cada punto representa la mediana de los máximos en grupos consecutivos de diez fotogramas. Los máximos absolutos figuran en la tabla.</p>'+grafica(picos,limite(picos),etiquetas)
html+='<h2>Los fotogramas más costosos</h2><p>Percentiles de CPU desde p90 hasta p99,9. La altura de la curva muestra el coste en milisegundos.</p>'+grafica(hist,limite(hist),[90,92,94,96,98,99.9].map(v=>'<text x="'+(50+900*(v-90)/9.9)+'" y="253" text-anchor="middle">p'+fmt(v)+'</text>').join(''))
html+='<h2>Tiempos por fotograma en ms</h2>'+filas([['Media','media'],['p50','p50'],['p95','p95'],['p99','p99'],['Máximo','max']])
html+='<h2>Frecuencia de los picos</h2>'+filas([['Muestras','n',0],['>16,7 ms','sobre16',0],['>33,3 ms','sobre33',0],['>50 ms','sobre50',0],['p95 zonas, ms','sector95'],['Sin cubrir','vacios',0]])
html+='<h2>Trabajo de dibujo solicitado</h2>'+filas([['Llamadas','llamadas',0],['Triángulos','tri',0],['KiB enviados','kb',1],['Con sombra','sombras',0],['Mallas','objetos',0],['Luces','luces',1]])
html+='<h2>Memoria y recursos</h2>'+filas([['Memoria JS, MiB','heap',1],['Geometrías','geo',1],['Texturas','tex',1]])
html+='<footer><p>'+a.length+' pares de sesiones, dos travesías de 1.200 fotogramas por sesión, 180 por vista y 120 por interior. Semilla 351993, 172 ciudadanos, perfil alto fijo, 1.600 × 900. Tiempo del mundo acumulado desde el inicio de la navegación, mediana por versión.</p><p>Sin cubrir cuenta fotogramas en los que el motor indica que falta alguna manzana solicitada. El p95 de zonas mide el trabajo síncrono de city.update. Con sombra cuenta fotogramas con al menos un envío de sombra estática. Mallas y luces corresponden al árbol visible antes del recorte de cámara, muestreado cada 30 fotogramas. Las luces de la rejilla se procesan aparte. La memoria JS se lee tras solicitar GC, sin incluir una estimación de VRAM.</p></footer></html>'
writeFileSync(out,html)
console.log(resultado.arranques,r)
