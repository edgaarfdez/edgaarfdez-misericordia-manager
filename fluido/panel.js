// Panel de rendimiento. F3 lo muestra u oculta; apagado no mide nada.
import {M,SISTEMAS,resumen} from './medidor.js'
const NOMBRE={simulacion:'Simulación (vecinos y tráfico)',personas:'Dibujo de personas y coches',camara:'Cámara y colisión a pie',sectores:'Carga de sectores',luz:'Luz, sombras y clima',reflejo:'Reflejo de la ría',dibujo:'Envío del dibujo',resto:'Interfaz y resto'}
const COLUMNAS=['t_ms','frametime_ms','cpu_ms','gpu_ms','llamadas','triangulos','sectores',...SISTEMAS.map(k=>k+'_ms'),'x','z']
export function bajar(nombre,texto,tipo){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([texto],{type:tipo}));a.download=nombre;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
export const aCSV=f=>[COLUMNAS.join(','),...f.map(l=>l.map(v=>v??'').join(','))].join('\n')
export function crearPanel(leer,{alCambiar}={}){
 let caja,texto,lienzo,ctx,boton,ultimo=0
 function crear(){
  caja=document.createElement('section');caja.id='panelFluido';caja.setAttribute('aria-label','Panel de rendimiento')
  caja.innerHTML='<header><b>Rendimiento</b><button data-id="grabar">Grabar</button><button data-id="json">JSON</button><button data-id="csv">CSV</button><button data-id="cerrar" aria-label="Cerrar">×</button></header><canvas width="600" height="112"></canvas><pre></pre>'
  document.body.append(caja);lienzo=caja.querySelector('canvas');ctx=lienzo.getContext('2d');texto=caja.querySelector('pre')
  const b=k=>caja.querySelector('[data-id="'+k+'"]');boton=b('grabar')
  boton.onclick=()=>{if(M.registro){M.fin_registro=M.registro;M.registro=null;boton.textContent='Grabar'}else{M.registro=[];boton.textContent='Parar'}}
  const datos=()=>M.registro?.length?M.registro:M.fin_registro??[]
  b('json').onclick=()=>bajar('rendimiento.json',JSON.stringify({version:document.title,fecha:new Date().toISOString(),equipo:leer().equipo,estado:{...leer(),equipo:undefined},cargaMs:M.carga,errores:M.errores,tareasLargas:M.largas,incidencias:M.incidencias,resumen:resumen(datos().length?datos().map(l=>l[1]):serie(M.anillo)),columnas:COLUMNAS,fotogramas:datos()}),'application/json')
  b('csv').onclick=()=>bajar('rendimiento.csv',aCSV(datos()),'text/csv')
  b('cerrar').onclick=()=>api.mostrar(false)
 }
 const serie=a=>M.llenos<a.length?[...a.subarray(0,M.llenos)]:[...a.subarray(M.i),...a.subarray(0,M.i)]
 function pintar(){
  const u=M.ultimo;if(!u)return
  const d=leer(),l=serie(M.anillo),r=resumen(l),c=resumen(serie(M.cpu)),W=600,H=112,k=H/50
  ctx.fillStyle='#10161b';ctx.fillRect(0,0,W,H)
  for(const [ms,col] of [[16.7,'#3d6b52'],[33.3,'#7a5a34']]){ctx.fillStyle=col;ctx.fillRect(0,H-ms*k,W,1)}
  l.forEach((v,i)=>{ctx.fillStyle=v>50?'#ff6b5e':v>33.4?'#ffb35c':v>17.5?'#e8dc8a':'#86d6a3';const h=Math.min(H,v*k);ctx.fillRect(i,H-h,1,h)})
  const avisos=[];if(r&&r.p95>33.4)avisos.push('P95 por encima de 33 ms');if(u.cpu>16.7)avisos.push('CPU por encima de 16,7 ms: '+NOMBRE[SISTEMAS.reduce((a,b)=>u.sistemas[a]>u.sistemas[b]?a:b)])
  if(u.gpu>16.7)avisos.push('GPU por encima de 16,7 ms');if(u.llamadas>600)avisos.push('Más de 600 llamadas de dibujo');if(d.memoria>1500)avisos.push('Memoria JS por encima de 1,5 GB')
  const f=(a,b)=>a.padEnd(46)+b
  texto.textContent=[
   r?f('FPS ahora / media',(1000/u.dt).toFixed(0)+' / '+r.fps+(r.bajo1?'   1 % bajo '+r.bajo1:'')+(r.bajo01?'   0,1 % bajo '+r.bajo01:'')):'Muévete para medir: el juego solo dibuja cuando hace falta',
   r?f('Fotograma media · P95 · P99',r.media+' · '+r.p95+' · '+r.p99+' ms'):'',
   f('CPU ahora · P95',u.cpu.toFixed(1)+' · '+(c?.p95??'–')+' ms'),f('GPU',u.gpu===null?'no disponible en este navegador':u.gpu.toFixed(1)+' ms'),
   f('Pantalla · límite · objetivo',d.hercios+' Hz · '+(d.limite||'sin límite')+' · '+d.objetivo.toFixed(1)+' ms'),
   f('Llamadas · triángulos',u.llamadas+' · '+(u.triangulos/1000).toFixed(0)+' k'),
   f('Geometrías · texturas · programas',d.geometrias+' · '+d.texturas+' · '+d.programas),
   f('Memoria JS',d.memoria?d.memoria+' MB':'no disponible'),
   f('Objetos a la vista · descartados',d.vistos+' · '+d.descartados),
   f('Cuadrícula · cargadas',(d.celda??'fuera')+' · '+d.celdas),
   f('Manzanas · en precarga · tareas',u.sectores+' · '+d.precarga+' · '+(d.tareas||'ninguna')),
   f('Vecinos · fuera · con esqueleto',d.vecinos+' · '+d.fuera+' · '+d.esqueleto),
   f('Vecinos cerca · medio · lejos · no visibles',d.niveles.join(' · ')),
   f('Vehículos · a la vista',d.vehiculos+' · '+d.cochesVistos),
   f('Animación del protagonista',d.animacion),f('Rutas pedidas · triángulos de colisión',d.rutas+' · '+d.colision),
   f('Perfil · resolución',d.perfil+' · '+Math.round(d.escala*100)+' %'),'',
   ...SISTEMAS.map(s=>f(NOMBRE[s],u.sistemas[s].toFixed(2)+' ms')),...avisos.map(a=>'⚠ '+a),...M.incidencias.slice(-3).map(i=>'⚠ '+i.ms+' ms · '+(NOMBRE[i.sistema]??i.sistema)+' · '+i.x+', '+i.z)
  ].join('\n')
 }
 const api={
  get visible(){return !!caja&&!caja.hidden},
  mostrar(si=!this.visible){if(si&&!caja)crear();if(caja)caja.hidden=!si;M.activo=si||M.prueba;M.limpiar();alCambiar?.(si)},
  actualizar(){const a=performance.now();if(this.visible&&a-ultimo>250){ultimo=a;pintar()}}
 }
 return api
}
