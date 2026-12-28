// Prueba de integración de la exportación, con reloj de imágenes del arnés y sin dibujo.
// Las cifras generadas aquí nunca se publican como rendimiento.
import {abrir} from './fluido/arnes.mjs'
import assert from 'node:assert/strict'
const {b,p,errores}=await abrir(process.argv[2]??'Misericordia.html',{ancho:800,alto:480})
try{
 await p.asentar()
 await p.evaluate(()=>{
  window.antes391=localStorage.getItem('mm.v02.career')
  window.resultado391=__juego.rendimiento.probar({ruta:true})
 })
 for(let i=0;i<2000;i++){
  const fin=await p.evaluate(()=>{
   pintar(1)
   if(__r%10<2)__cap.wake()
   return !!window.__pruebaFluido
  })
  if(fin)break
  await p.waitForTimeout(35)
 }
 await p.evaluate(()=>{window.dispatchEvent(new Event('pagehide'))})
 const [descarga]=await Promise.all([p.waitForEvent('download',{timeout:10000}),p.locator('#pruebaFluido [data-id=json]').click({timeout:10000})])
 const datos=JSON.parse(await (await import('node:fs/promises')).readFile(await descarga.path(),'utf8'))
 assert.equal(datos.ruta.id,'viveiro-iso-1')
 assert.equal(datos.cancelada,false)
 assert.equal(datos.casos.length,1)
 assert.ok(datos.casos[0].muestras>0&&datos.cargaMs.mundo>datos.cargaMs.menu)
 assert.ok(Array.isArray(datos.casos[0].fin.cuadriculas))
 assert.ok(await p.evaluate(()=>antes391===localStorage.getItem('mm.v02.career')))
 assert.deepEqual(datos.errores,[]);assert.deepEqual(errores,[])
 console.log('Ruta completa, JSON descargado y partida intacta al ocultar la página')
}finally{await b.close()}
