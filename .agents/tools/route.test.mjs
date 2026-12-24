import test from 'node:test'
import assert from 'node:assert'
import {elegir,REGLAS} from './route.mjs'
const casos=[['Hay tirones y bajan los FPS','astra','mm-performance-profiling'],['fuga de memoria al entrar en la capilla','astra','mm-memory-management'],
 ['retargetear capturas de Mixamo','claude','mm-animation-retargeting'],['modelar el manto bordado','claude','mm-textile-embroidery'],['corregir la fachada de un edificio','claude','mm-architectural-reconstruction'],
 ['coches atascados en la rotonda','astra','mm-traffic-integration'],['NPC inmóviles en la plaza','astra','mm-npc-routines'],['necesidades y familia de los personajes','astra','mm-life-simulation'],
 ['colisiones con Rapier','astra','mm-rapier-physics'],['altimetría y ortofoto','claude','mm-blendergis-cartography'],['hornear lightmap del interior','claude','mm-lighting-baking'],
 ['regresión con capturas','claude','mm-visual-regression'],['entregar un GLB a Astra','claude','mm-cross-agent-integration'],['controlador en tercera persona','astra','mm-third-person-controller'],['guardar la partida','astra','mm-web-save-migrations']]
for(const [t,a,e] of casos)test(t,()=>{const r=elegir(t,a);assert.ok(r.length<=4);assert.ok(r.includes(e),r.join())})
test('tarea ajena no activa nada',()=>assert.deepEqual(elegir('receta de tarta'),[]))
test('todas las skills citadas existen',()=>{for(const [,l] of REGLAS)for(const s of l)elegir(s)})
