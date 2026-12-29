// Ejecutar contra las dos compilaciones con Chrome y Playwright en la misma máquina.
import {chromium} from 'playwright'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {mkdirSync,writeFileSync} from 'node:fs'
import {cpus} from 'node:os'
import assert from 'node:assert/strict'
const [html='Misericordia.html',dir='evidencia394']=process.argv.slice(2)
mkdirSync(dir,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--enable-precise-memory-info']})
const p=await b.newPage({viewport:{width:1280,height:720}})
p.setDefaultTimeout(480000)
const errores=[],r={cpu:cpus()[0].model,chrome:b.version(),errores}
p.on('pageerror',e=>{errores.push(e.message);console.log(String(e.stack).slice(0,320))})
p.on('console',m=>{if(m.type()==='error'&&!/ERR_|SwiftShader/i.test(m.text()))errores.push(m.text().slice(0,200))})
await p.addInitScript(()=>{
 let s=351993
 Math.random=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)
 localStorage.setItem('mm.v02.settings',JSON.stringify({reduce:false,q:'low',trafico:true,densidad:172,traficoMeta:60,adaptable38:0}))
 window.raf=requestAnimationFrame.bind(window)
 const cola=[]
 window.requestAnimationFrame=f=>cola.push(f)
 let t=1000
 window.tick=(ms=50)=>{t+=ms;cola.splice(0).forEach(f=>f(t))}
})
async function listo(){
 await p.waitForFunction(()=>document.documentElement.dataset.mundo==='listo'&&document.querySelector('[data-id=new]'),null,{polling:100})
 await p.evaluate(()=>tick())
}
const snap=async nombre=>{
 await p.evaluate(()=>{const gl=__cap.renderer.getContext();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))})
 const img=await p.screenshot({path:dir+'/'+nombre+'.jpg',type:'jpeg',quality:84})
 if(process.env.CI)console.log('IMG394 '+nombre+' '+img.toString('base64'))
}
try{
 await p.goto(pathToFileURL(resolve(html)).href+'#captura')
 await listo()
 await p.evaluate(()=>{for(const id of ['new','skip'])document.querySelector('[data-id='+id+']').click();tick()})
 const pose=([x,z,a,elev,v])=>p.evaluate(({x,z,a,elev,v})=>{
  const c=__cap;c.modo('iso');c.pose({x,z,a,elev,v,y:c.suelo(x,z)+1.2})
  for(let i=0;i<2;i++){c.wake();tick(100)}
 },{x,z,a,elev,v})
 await pose([0,13,-.37,.54,23])
 await snap('capilla')
 await pose([-54,576,2.88,.59,28])
 r.inicio=await p.evaluate(()=>{const g=__cap.vida.contexto.gente;return {n:g.gente.length,t:g.reloj,hash:location.hash}})
 const comportamiento=await p.evaluate(()=>{
  const g=__cap.vida.contexto.gente,estados=new Set(),hablan=new Set(),terminan=new Set(),sillas=new Set(),dentro=new Set()
  let andan=0
  for(let i=0;i<9;i++){
   __cap.wake();tick(2400)
   for(const n of g.gente){
    estados.add(n.estado)
    if(n.social)hablan.add(n.id);else if(hablan.has(n.id))terminan.add(n.id)
    if(n.sentado)sillas.add(n.id)
    if(n.interior)dentro.add(n.id)
   }
  }
  andan=g.gente.filter(n=>!n.dentro&&n.v>.1).length
  return {estados:[...estados],andan,charlan:hablan.size,terminan:terminan.size,sillas:sillas.size,interior:dentro.size}
 })
 r.escena=comportamiento
 await snap('plaza')
 const pareja=await p.evaluate(()=>{
  const g=__cap.vida.contexto.gente
  for(let i=0;i<6;i++){
   const n=g.gente.find(n=>n.social&&!n.sentado)
   if(n)return [n.a.punto.x,n.a.punto.z,-.5,.57,9]
   tick(1300)
  }
 })
 if(pareja){await pose(pareja);await snap('charla')}
 console.log('ESCENA',JSON.stringify(comportamiento))
 for(const [k,v] of Object.entries({puente:[-64,399,1.08,.44,86],francisco:[79,645,2.3,.77,86],estacion:[44,475,1.3,.96,62]})){await pose(v);await snap(k)}
 const guardado=await p.evaluate(()=>{
  const v=__cap.vida,g=v.contexto.gente
  v.visor.mostrar(g.gente.find(n=>n.social)||g.gente[0]);tick(0)
  v.guardarPos()
  const copia=JSON.parse(localStorage.getItem('mm.v02.career')).ciudad.vecinos
  return [copia.tiempo,copia.gente.map(n=>[n.id,n.hogar,n.estado,n.ia?.saldo])]
 })
 await snap('ficha')
 await p.reload();await listo()
 const despues=await p.evaluate(()=>{
  document.querySelector('[data-id=continue]').click()
  const g=__cap.vida.contexto.gente
  return [g.reloj,g.gente.map(n=>[n.id,n.hogar,n.estado,n.ia?.saldo])]
 })
 assert.deepEqual(despues,guardado)
 r.recarga=true
 if(process.env.MEDIR){
 await p.setViewportSize({width:640,height:360})
 await pose([-54,576,2.88,.59,28])
 r.medicion=await p.evaluate(async()=>{
  const c=__cap,gl=c.renderer.getContext(),t=[]
  for(let i=0;i<105;i++){
   await new Promise(resolve=>raf(resolve))
   c.wake();tick(50);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
   if(i>=4)t.push(performance.now())
  }
  const d=t.slice(1).map((v,i)=>v-t[i]).sort((a,b)=>a-b),q=x=>d[Math.ceil(d.length*x)-1],media=a=>a.reduce((s,x)=>s+x,0)/a.length
  return {muestras:d.length,ms:media(d),p50:q(.5),p95:q(.95),p99:q(.99),fps:1000/media(d),bajo1:1000/media(d.slice(-Math.ceil(.01*d.length))),heap:performance.memory?.usedJSHeapSize,
   render:gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),llamadas:c.renderer.info.render.calls,triangulos:c.renderer.info.render.triangles,...c.vida.datosFluido()}
 })
 console.log('MEDICION',JSON.stringify(r))
 }

 if(process.env.PANEL){
  await p.setViewportSize({width:1280,height:720})
  await p.evaluate(()=>{location.hash='captura-debug38'})
  await p.reload();await listo()
  await p.evaluate(()=>document.querySelector('[data-id=continue]').click())
  await pose([-54,576,2.88,.59,28])
  r.panel=await p.evaluate(()=>{
   viveiro38.seguir(2);__cap.wake();tick(450)
   const d=viveiro38.registro()
   return {personas:d.censo.gente.length,eventos:d.eventos.length,vehiculos:!!d.trafico}
  })
  await snap('panel')
  const download=p.waitForEvent('download',{timeout:15000})
  await p.evaluate(()=>Array.from(document.querySelectorAll('button')).find(b=>b.textContent==='Exportar diagnóstico').click())
  await (await download).saveAs(dir+'/exportacion.json')
  assert.equal(r.panel.personas,172)
 }
 assert.ok(comportamiento.andan&&comportamiento.charlan&&comportamiento.sillas&&comportamiento.interior)
 assert.deepEqual(errores,[])
}finally{
 console.log('RESULTADO394 '+JSON.stringify(r))
 writeFileSync(dir+'/navegador.json',JSON.stringify(r,null,2))
 await b.close()
}
