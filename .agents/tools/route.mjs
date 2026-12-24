// Selector por tarea. Uso: node tools/route.mjs "tirones al abrir la capilla" [claude|astra] [máx=4]
import fs from 'node:fs'
import path from 'node:path'
const reg=JSON.parse(fs.readFileSync(path.resolve(import.meta.dirname,'../../skills-120/SKILLS_REGISTRY.json'))).skills
export const REGLAS=[
 [/fps|tiron|lent|rendimiento|fluidez/,['mm-performance-profiling','mm-adaptive-quality','mm-gpu-optimization']],
 [/draw call|instanc|gpu|sombra|reflejo/,['mm-gpu-optimization','mm-performance-profiling']],
 [/memoria|fuga|heap|cierra el navegador/,['mm-memory-management','mm-performance-profiling']],
 [/lod|occlusion|oclusion|culling|lejan/,['mm-hlod-occlusion','mm-meshoptimizer-assets']],
 [/streaming|carga de (zona|celda|cuadricula)|ktx2|draco/,['mm-asset-streaming','mm-gltf-transform']],
 [/worker|hilo/,['mm-web-workers','mm-worker-ecs-simulation']],
 [/ecs|arquitectura de (la )?simulacion/,['mm-worker-ecs-simulation']],
 [/tercera persona|controlador/,['mm-third-person-controller','mm-third-person-camera','mm-rapier-physics']],
 [/camara/,['mm-third-person-camera','camera-systems']],
 [/retarget|mocap|mixamo|rokoko/,['mm-animation-retargeting','mm-motion-library']],
 [/animaci|caminar|clip|saludar|rezar/,['mm-motion-library','mm-character-ik','mm-animation-retargeting']],
 [/pies|peldano|manos|cinematica inversa|\bik\b/,['mm-character-ik']],
 [/motion matching/,['mm-motion-matching','mm-motion-library']],
 [/rig|peso de piel|skinning|deforma/,['mm-character-rigging','mm-mpfb2-characters']],
 [/ragdoll|caida/,['mm-ragdoll-physics','mm-rapier-physics']],
 [/fisica|colision|rapier|jolt/,['mm-rapier-physics','mm-jolt-physics-js','physics-tuning']],
 [/multitud|publico|muchos (npc|vecinos|ciudadanos)/,['mm-crowd-rendering','mm-npc-routines']],
 [/npc|vecino|ciudadano|rutina|inmovil|peaton/,['mm-npc-routines','mm-recast-navigation-js','mm-crowd-rendering']],
 [/utility|goap|decision/,['ai-behavior-trees-utility-ai','game-ai']],
 [/necesidad|familia|empleo|vida cotidiana|ocio|comercio/,['mm-life-simulation','mm-npc-routines']],
 [/conversa|social|relacion/,['mm-social-interactions','mm-life-simulation','dialogue-systems']],
 [/trafico|coche|autobus|aparcamiento|paso de peatones/,['mm-traffic-integration','mm-sumo-traffic']],
 [/guardad|guardar|partida|indexeddb|persisten/,['mm-web-save-migrations','save-systems']],
 [/procesion|trono|cortejo|cofrade/,['mm-procession-simulation','mm-heritage-provenance']],
 [/econom|junta|presupuesto|asamblea/,['mm-cofradia-economy']],
 [/ecce|clemencia|escultura|policrom|imagen religiosa|san juan|magdalena|retablo/,['mm-religious-sculpture','mm-heritage-provenance','mm-pbr-materials']],
 [/bordad|manto|tunica|tejido|capuz/,['mm-textile-embroidery','mm-heritage-provenance']],
 [/fachada|edificio|arquitect|reconstru|claustro/,['mm-architectural-reconstruction','mm-terrain-building-qa','mm-heritage-provenance']],
 [/interior|capilla por dentro|sacristia/,['mm-photorealistic-interiors','mm-interior-streaming','mm-lighting-baking']],
 [/material|textura|pbr|granito|dorado|madera/,['mm-pbr-materials']],
 [/ilumina|lightmap|hornea|bake|vela/,['mm-lighting-baking','mm-pbr-materials','threejs-materials-lighting']],
 [/lluvia|dia y noche|noche|sol|meteorolog|niebla/,['mm-weather-daynight']],
 [/mapa|cartograf|altimetr|terreno|ortofoto|qgis|mdt/,['mm-blendergis-cartography','mm-terrain-building-qa','gis-data','qgis']],
 [/fotogrametr|colmap/,['mm-colmap-photogrammetry','mm-heritage-provenance']],
 [/regresion|captura|comparar/,['mm-visual-regression','mm-simulation-regression']],
 [/prueba|test|calidad/,['mm-simulation-regression','mm-visual-regression','web-game-playtest']],
 [/glb|gltf|entrega|integrar|astra|manifiesto|rama/,['mm-cross-agent-integration','mm-gltf-transform']],
]
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
export function elegir(tarea,agente,max=4){
 const t=norm(tarea),p=new Map()
 for(const [re,sk] of REGLAS)if(re.test(t))sk.forEach((s,i)=>p.set(s,(p.get(s)||0)+10-i*2))
 const otro=agente==='claude'?'astra':agente==='astra'?'claude':null
 return [...p].map(([s,v])=>({s,v:v-(reg.find(r=>r.name===s).agent===otro?1:0)})).sort((a,b)=>b.v-a.v).slice(0,max).map(x=>x.s)
}
if(process.argv[1]===import.meta.filename){const [t,a,m]=process.argv.slice(2);const r=elegir(t||'',a,+m||4)
 console.log(r.length?r.join('\n'):'Sin coincidencia: consultar la categoría en skills-120/SKILLS_INDEX.md')}
