// Carga la compilación del juego en Chromium y anota tiempo de carga, renderer.info (#perfil37) y heap.
// Uso: node medir-juego.mjs ruta/Misericordia.html [captura.png]. Con SwiftShader los FPS NO son representativos.
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import path from 'node:path'
const [file,shot]=process.argv.slice(2)
const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-precise-memory-info']})
const p=await b.newPage({viewport:{width:1280,height:720}}),errores=[];p.on('pageerror',e=>errores.push(e.message))
const t=Date.now()
await p.goto(pathToFileURL(path.resolve(file)).href+'#perfil37',{timeout:180000,waitUntil:'load'})
await p.waitForFunction(()=>window.perfil37&&window.perfil37().calls>0,null,{timeout:180000,polling:500})
const carga=Date.now()-t
await p.waitForTimeout(4000)
const info=await p.evaluate(()=>({...window.perfil37(),heapMB:Math.round(performance.memory.usedJSHeapSize/1e6)}))
if(shot)await p.screenshot({path:shot,timeout:120000})
console.log(JSON.stringify({archivo:path.basename(file),primerFotogramaMs:carga,...info,errores}));await b.close()
