// node audit/fluido/memoria.mjs juego.html → memoria JS viva tras recolectar y bytes de geometría enviados, en tres momentos
import {abrir} from './arnes.mjs';import {LUGARES} from './escenarios.mjs'
const {b,p,arranque}=await abrir(process.argv[2],{}),c=await p.context().newCDPSession(p)
const foto=async k=>{await c.send('HeapProfiler.collectGarbage');console.log(k.padEnd(12),JSON.stringify(await p.evaluate(()=>{const v=new Set();let g=0;__cap.scene.traverse(o=>{for(const t of [...Object.values(o.geometry?.attributes??{}),o.geometry?.index]){if(!t)continue;const a=(t.data??t).array;if(!v.has(a)){v.add(a);g+=a.byteLength}}});return {heapMB:Math.round(performance.memory.usedJSHeapSize/1048576),geometriaMB:Math.round(g/1048576),geometrias:__cap.renderer.info.memory.geometries,texturas:__cap.renderer.info.memory.textures}})))}
console.log('arranque',arranque);await p.waitForTimeout(6000);await p.pose(LUGARES.capilla);await p.asentar();await foto('capilla');await p.pose(LUGARES.plaza);await p.asentar();await foto('plaza');for(const k of ['estacion','cines','francisco','ria','casco','plaza']){await p.pose(LUGARES[k]);await p.asentar()}await foto('tras vuelta')
await b.close()
