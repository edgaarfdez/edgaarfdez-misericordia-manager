// Prueba guiada: recorre los diez lugares en isométrica y a pie, de día, de noche y con lluvia, con giro de cámara y una
// travesía entre sectores. Mide con el reloj real del navegador y la gráfica del equipo. No guarda la partida mientras corre.
import {M,SISTEMAS,resumen} from './medidor.js'
import {bajar} from './panel.js'
import {LUGARES,PANORAMICA} from './escenarios.mjs'
import {ruta391,posicion391} from './ruta391.mjs'
const VIA=[[0,16],[-20,120],[-64,310],[-64,490],[-71,530],[-51,575],[-31,612],[60,620]]
export function crearPrueba(j){
 const espera=ms=>new Promise(r=>setTimeout(r,ms)),fotograma=()=>new Promise(r=>requestAnimationFrame(r))
 return async function probar({segundos=5,corta=false,ruta=false}={}){
  if(M.prueba)return
  M.prueba=M.activo=true;let parar=false
  M.incidencias.length=0
  let oculta=document.hidden
  const vigilar=()=>{oculta||=document.hidden}
  document.addEventListener('visibilitychange',vigilar)
  const v=document.createElement('section');v.id='pruebaFluido';v.innerHTML='<p role="status"></p><button>Cancelar</button>';document.body.append(v)
  const dice=v.firstChild;v.lastChild.onclick=()=>{parar=true}
  const casos=[],r={version:document.title,fecha:new Date().toISOString(),equipo:j.leer().equipo,perfil:j.leer().perfil,segundos,tipo:/swiftshader|llvmpipe|software/i.test(j.leer().equipo.grafica)?'renderizado por software':'adaptador sin verificar',casos}
  const L=Object.entries(LUGARES).filter((_,i)=>!corta||i%3===0)
  if(ruta)r.ruta=ruta391
  const plan=ruta?[['Capilla → Puente → Carlos V',{x:0,z:0,...ruta391},'iso',ruta391.min,ruta391.clima]]:[...L.map(([k,l])=>['iso · '+k,l,'iso',960,0]),['iso · panorámica',PANORAMICA,'iso',960,0],['iso · plaza · noche',LUGARES.plaza,'iso',1290,0],['iso · puente · lluvia',LUGARES.puente,'iso',750,5],
   ...L.map(([k,l])=>['a pie · '+k,l,'pie',960,0]),['a pie · plaza · noche',LUGARES.plaza,'pie',1290,0],['a pie · puente · lluvia',LUGARES.puente,'pie',750,5],['a pie · travesía',null,'via',960,0]]
  for(const [i,[nombre,l,modo,min,clima]] of plan.entries()){
   if(parar)break
   dice.textContent=`Prueba ${i+1} de ${plan.length} · ${nombre}. No toques el juego ni cambies de pestaña.`
   await j.colocar(l??{pie:[0,16,0]},modo,min,clima)
   for(let t=performance.now();performance.now()-t<(modo==='via'?4000:1500)||j.pendiente()&&performance.now()-t<9000;){j.despertar();await fotograma()}
   const inicio=j.leer(),dt=[],cpu=[],gpu=[],sis=Object.fromEntries(SISTEMAS.map(k=>[k,0]));let ll=0,tr=0,n=0,previo=null
   const dura=ruta?ruta391.duracionMs:(modo==='via'?6:1)*segundos*1000,t0=performance.now()
   for(let f=0;f<1&&!parar;){
    const t=await fotograma();f=(performance.now()-t0)/dura;if(ruta)j.recorrer(...posicion391(f))
    else j.mover(modo,l,f,VIA)
    if(previo!==null)dt.push(t-previo);previo=t
    const u=M.ultimo;if(u){cpu.push(u.cpu);if(u.gpu!==null)gpu.push(u.gpu);ll+=u.llamadas;tr+=u.triangulos;n++;for(const k of SISTEMAS)sis[k]+=u.sistemas[k]}
   }
   if(dt.length)casos.push({nombre,inicio,fin:j.leer(),...resumen(dt),cpu:resumen(cpu),gpu:gpu.length?resumen(gpu):null,llamadas:Math.round(ll/n),triangulos:Math.round(tr/n),memoriaMB:j.leer().memoria,oculta,sistemas:Object.fromEntries(SISTEMAS.map(k=>[k,+(sis[k]/n).toFixed(2)]))})
  }
  document.removeEventListener('visibilitychange',vigilar)
  Object.assign(r,{oculta,cancelada:parar,cargaMs:M.carga,errores:[...M.errores],tareasLargas:[...M.largas],tirones:[...M.incidencias]})
  window.__pruebaFluido=r
  const c=x=>x===null||x===undefined?'–':x
  v.innerHTML='<h2>Resultados</h2><p>'+r.equipo.grafica.replace(/</g,'')+' · '+r.equipo.lienzo+' · perfil '+r.perfil+' · '+r.tipo+(parar?' · incompleta':'')+'</p><div><table><thead><tr><th>Lugar<th>FPS<th>1 % bajo<th>P95 ms<th>P99 ms<th>CPU ms<th>GPU ms<th>Llamadas<th>Triángulos</tr></thead><tbody>'+casos.map(a=>`<tr><td>${a.nombre}<td>${a.fps}<td>${c(a.bajo1)}<td>${a.p95}<td>${a.p99}<td>${a.cpu.media}<td>${c(a.gpu?.media)}<td>${a.llamadas}<td>${(a.triangulos/1000).toFixed(0)} k</tr>`).join('')+'</tbody></table></div><button data-id="json">Descargar JSON</button><button data-id="csv">Descargar CSV</button><button data-id="fin">Volver al juego</button>'
  const b=k=>v.querySelector('[data-id="'+k+'"]')
  b('json').onclick=()=>bajar('prueba-viveiro.json',JSON.stringify(r,null,1),'application/json')
  b('csv').onclick=()=>bajar('prueba-viveiro.csv',['lugar,fps,1%bajo,0.1%bajo,media_ms,p95_ms,p99_ms,max_ms,cpu_ms,gpu_ms,llamadas,triangulos,memoria_MB',...casos.map(a=>[a.nombre,a.fps,a.bajo1,a.bajo01,a.media,a.p95,a.p99,a.max,a.cpu.media,a.gpu?.media,a.llamadas,a.triangulos,a.memoriaMB].map(x=>x??'').join(','))].join('\n'),'text/csv')
  b('fin').onclick=()=>location.reload()   // la partida se relee del guardado: la prueba no deja rastro
  return r
 }
}
