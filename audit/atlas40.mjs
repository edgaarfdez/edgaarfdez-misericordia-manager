import {readFileSync as leer,writeFileSync as escribir} from 'node:fs'
import {uv} from '../atlas31.mjs'
const [archivo,grafo,salida]=process.argv.slice(2)
const a=JSON.parse(leer(archivo)),nodos=JSON.parse(leer(grafo))
const coords=(p)=>uv(p.x,p.z).map(x=>+x.toFixed(5))
const puntos=Object.fromEntries(nodos.map(q=>[q.id,coords(q)]))
const red=a.conexiones.map(([a,b,t])=>[...puntos[a],...puntos[b],t==='cruce'?1:0])
const puertas=a.puertas.map(p=>[...coords(p),p.celda,p.id,p.uso,p.ida,p.vuelta,p.pasos])
escribir(salida,`<!doctype html><html lang="es"><meta charset=utf-8><title>Viveiro · Atlas de puertas</title><meta name=viewport content="width=device-width, initial-scale=1">
<style>
*{box-sizing:border-box}body{max-width:1220px;margin:auto;padding:3vw;background:#f6f3eb;color:#172f39;font:16px/1.5 system-ui}h1{font:normal clamp(38px,5vw,68px)/1.1 Georgia;margin:12px 0}
header,small{font-size:12px;font-weight:bold;letter-spacing:1.6px;color:#903951}
main{display:grid;grid-template-columns:58% 1fr;gap:3vw}canvas{width:100%;border-radius:8px;cursor:crosshair}aside{min-width:0}button,select{background:white;border:1px solid #ccc;padding:10px 18px;font:inherit;color:inherit;border-radius:6px;cursor:pointer}
table{width:100%;border-collapse:collapse;font:14px/1.6 system-ui}td,th{padding:7px;word-break:break-word;text-align:left;border-bottom:1px solid #d6d5ce}thead{position:sticky;top:0;background:#f6f3eb}article{overflow:auto;max-height:44vh}h2{font:28px Georgia;margin:15px 0}tr:hover{background:#e5e3d8}@media(max-width:750px){main{grid-template-columns:1fr}}
</style>
<header>MISERICORDIA MANAGER　 /　 0.39.5 α　 /　 VIVEIRO</header>
<h1>Atlas de accesos</h1>
<p>${puertas.length} puertas jugables · ${red.length.toLocaleString('es-ES')} conexiones · ${a.conexiones.filter(q=>q[4]!==q[5]).length} enlaces entre cuadrículas. Selecciona una zona del plano para ver sus puertas.</p>
<main><div><canvas width="1600" height="1600" id="plano" aria-label="Red de itinerarios de Viveiro"></canvas>
<p>Los puntos dorados indican accesos. Las líneas claras marcan recorridos y las naranjas señalan los nuevos cruces de calzada. Se conserva la orientación del atlas del juego.</p></div>
<aside><select aria-label="Cuadrícula" id="zona">${Object.keys(a.zonas).map(k=>'<option>'+k+'</option>').join('')}</select> <button id="todo">Ver todas</button>
<h2 id="titulo"></h2><p id="datos"></p>
<article><table><thead><tr><th>Puerta</th><th>Uso</th><th>Ida, m</th><th>Vuelta, m</th></tr></thead><tbody id="filas"></tbody></table></article>
<p>Distancias por la red desde el punto de inicio hasta el nodo de aproximación. Se ha probado la ida y vuelta con el caminante de la red. La comprobación de permisos y umbral se hace por separado. Estas pruebas no reproducen la colisión del avatar con cada fachada.</p></aside></main>
<script>
const puertas=${JSON.stringify(puertas)},red=${JSON.stringify(red)},zonas=${JSON.stringify(a.zonas)}
const ctx=plano.getContext('2d')
function mostrar(z){
 zona.value=z||''
 ctx.fillStyle='#153441';ctx.fillRect(0,0,1600,1600)
 for(const [x,y,a,b,t] of red){ctx.strokeStyle=t?'#f88862':'#6da4ad';ctx.lineWidth=t?3:2;ctx.beginPath();ctx.moveTo(x*200,y*200);ctx.lineTo(a*200,b*200);ctx.stroke()}
 for(const [x,y,c] of puertas){ctx.fillStyle=!z||z===c?'#ffd282':'#9ea490';ctx.beginPath();ctx.arc(x*200,y*200,z===c?6:3,0,2*Math.PI);ctx.fill()}
 for(const k in zonas){const x=(k[1]-1)*200,y=(k.charCodeAt(0)-65)*200
 ctx.strokeStyle=k===z?'#ffde92':'#ffffff33';ctx.lineWidth=k===z?5:1;ctx.strokeRect(x,y,200,200)
 ctx.font='25px system-ui';ctx.fillStyle=k===z?'#ffde92':'#f6f3eb';ctx.fillText(k,x+10,y+32)}
 const p=puertas.filter(q=>!z||q[2]===z)
 titulo.textContent=(z||'Viveiro')+' · '+p.length+' accesos'
 datos.textContent=z?zonas[z].nodos+' nodos de la red. '+(p.length?'Selecciona otra celda para comparar.':'No hay puertas jugables registradas aquí.'):'Todos los destinos de la partida.'
 filas.replaceChildren()
 for(const q of p){const row=filas.insertRow();for(const n of [q[2]+' · '+q[3],q[4],q[5],q[6]])row.insertCell().textContent=n}
}
zona.onchange=()=>mostrar(zona.value)
todo.onclick=()=>mostrar(null)
plano.onclick=e=>mostrar('ABCDEFGH'[Math.min(7,Math.floor(8*e.offsetY/plano.clientHeight))]+Math.min(8,1+Math.floor(8*e.offsetX/plano.clientWidth)))
mostrar('C1')
</script></html>`)
