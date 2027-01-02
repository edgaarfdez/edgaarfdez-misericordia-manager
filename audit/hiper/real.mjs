// node audit/hiper/real.mjs juego.html resultados.json [segundos por recorrido] [vueltas]
import {interiores} from './interiores.mjs'
import {chromium} from 'playwright'
import {writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resumen} from '../../fluido/medidor.js'
const [, ,html,salida,duracion='90',vueltas='2']=process.argv
const software=process.env.SOFTWARE==='1'
const browser=await chromium.launch({
 executablePath:process.env.CHROME,channel:process.env.CHROME?undefined:'chrome',headless:software,
 args:['--enable-precise-memory-info',...(software?['--single-process','--in-process-gpu','--use-gl=angle','--use-angle=swiftshader-webgl','--enable-unsafe-swiftshader']:[])]
})
const salidaDatos={navegador:browser.version(),software,errores:[],arranques:[],recorridos:[]}
const guardar=()=>writeFileSync(salida,JSON.stringify(salidaDatos))
try{
 const p=await browser.newPage({viewport:software?{width:640,height:360}:{width:1600,height:900},deviceScaleFactor:1})
 p.setDefaultTimeout(180000)
 p.on('pageerror',e=>salidaDatos.errores.push(e.message.slice(0,200)))
 p.on('console',m=>{if(m.type()==='error')salidaDatos.errores.push(m.text().slice(0,200))})
 const cdp=await p.context().newCDPSession(p)
 await p.addInitScript(q=>{
  if(location.protocol==='about:')return
  let s=351993;Math.random=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)
  localStorage.setItem('mm.v02.settings',JSON.stringify({reduce:false,q,trafico:true,adaptable38:0}))
 },software?'low':'high')
 for(let i=0;i<2;i++){
  await p.goto(pathToFileURL(html).href+'#medir')
  await p.waitForFunction(()=>['listo','error'].includes(document.documentElement.dataset.mundo))
  const info=await p.evaluate(()=>{
   if(document.documentElement.dataset.mundo!=='listo')throw Error('Fallo al iniciar el mundo')
   const gl=__cap.renderer.getContext(),e=gl.getExtension('WEBGL_debug_renderer_info')
   return {...__marcas39,grafica:e?gl.getParameter(e.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),resolucion:[gl.drawingBufferWidth,gl.drawingBufferHeight],perfil:__cap.grafico.ajustes.q}
  })
  console.log(info);salidaDatos.arranques.push(info);guardar()
  if(!software&&/swiftshader|llvmpipe|software/i.test(info.grafica))throw Error('Sin aceleración física. Se cancela la medición del Mac.')
  if(i===0)await p.goto('about:blank')
 }
 const click=id=>p.locator('[data-id="'+id+'"]').first().click({timeout:60000})
 await click('new');await click('modo-iso');await click('empezar');await click('skip');await click('explorar41')
 await p.waitForFunction(()=>__cap.tercera?.listo&&__cap.tercera.modo==='si')
 await p.keyboard.down('w');await p.waitForTimeout(1500);await p.keyboard.up('w')
 await p.evaluate(()=>{
  const m=__nucleo.medidor.M,fin=m.fin.bind(m)
  m.activo=true
  window.muestra=null
  m.fin=function(info){
   fin(info)
   if(!muestra)return
   const ahora=performance.now(),u=m.ultimo,a=muestra
   if(a.previo!==null)a.filas.push([+(ahora-a.previo).toFixed(2),+u.cpu.toFixed(2),u.gpu===null?null:+u.gpu.toFixed(2),u.llamadas,u.triangulos,u.sectores,+u.sistemas.sectores.toFixed(2)])
   a.previo=ahora
  }
 })
 for(let i=0;i<+vueltas;i++){
  const r=await p.evaluate(async({i,ms})=>{
   const c=__cap,s=__estado(),p=c.tercera.pos,via=[[0,16],[-20,120],[-64,310],[-64,490],[-71,530],[-51,575],[-31,612],[66,605]]
   s.week=13;s.ciudad.vel=1;s.ciudad.min=i%2?1320:960;s.ciudad.clima=i%2?2:0;c.grafico.estado.min=null
   c.tercera.poner({x:0,z:16,yaw:0,pitch:.16,giro:Math.PI,dist:3.6})
   const inicio=performance.now(),a=window.muestra={filas:[],previo:null,oculta:false,ciudadanos:c.vida.contexto.gente.gente.length,min:s.ciudad.min,clima:s.ciudad.clima}
   do{
    await new Promise(requestAnimationFrame)
    if(document.hidden)a.oculta=true
    const f=Math.min(1,(performance.now()-inicio)/ms)*(via.length-1),k=Math.min(via.length-2,Math.floor(f)),d=f-k
    const x=via[k][0]*(1-d)+via[k+1][0]*d,z=via[k][1]*(1-d)+via[k+1][1]*d
    p.set(x,c.suelo(x,z),z);c.wake()
    if(c.renderer.getContext().isContextLost())throw Error('WebGL perdido')
   }while(performance.now()-inicio<ms)
   window.muestra=null
   return {...a,ms:performance.now()-inicio,recursos:{...c.renderer.info.memory},programas:c.renderer.info.programs.length,heap:performance.memory?.usedJSHeapSize}
  },{i,ms:Number(duracion)*1000})
  r.dom=await cdp.send('Memory.getDOMCounters')
  const t=r.filas.map(v=>v[0])
  r.resumen={...resumen(t),sobre:[16.7,33.3,50].map(x=>t.filter(v=>v>x).length)}
  if(software){for(const k of Object.keys(r.resumen))if(k.startsWith('fps')||k.startsWith('bajo'))delete r.resumen[k];for(const v of r.filas)v[2]=null}
  console.log(i,r.ms,t.length,r.recursos,r.dom,r.heap,r.oculta)
  salidaDatos.recorridos.push(r);guardar()
  if(i===0)await p.screenshot({path:salida+'.png',timeout:60000})
 }
 if(!software){salidaDatos.interiores=await interiores(p);guardar()}
}finally{guardar();await browser.close()}
