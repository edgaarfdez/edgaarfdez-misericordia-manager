// Ejecuta las pruebas propias de cada skill. Las de GLB reciben los modelos por MM_GLB_ANIM (clips), MM_GLB_BODY (cuerpos con piel) y MM_GLB_MAT (materiales). La medición del juego necesita MM_JUEGO (ruta del HTML compilado).
import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
const S=path.resolve(import.meta.dirname,'../skills'),res=[]
const sel=['mm-performance-profiling/scripts/frame-stats.mjs','mm-architectural-reconstruction/scripts/check-evidence.mjs','mm-visual-regression/scripts/diff.mjs','mm-religious-sculpture/scripts/ratios.mjs','mm-cross-agent-integration/scripts/manifest.mjs']
const glb={'mm-motion-library/scripts/check-clips.mjs':'MM_GLB_ANIM','mm-character-rigging/scripts/check-skin.mjs':'MM_GLB_BODY','mm-pbr-materials/scripts/lint-materials.mjs':'MM_GLB_MAT','mm-performance-profiling/scripts/medir-juego.mjs':'MM_JUEGO'}
for(const sk of fs.readdirSync(S).sort()){const d=path.join(S,sk,'scripts');if(!sk.startsWith('mm-')||!fs.existsSync(d))continue
 for(const f of fs.readdirSync(d).filter(f=>/\.(mjs|py)$/.test(f))){const id=`${sk}/scripts/${f}`,env=glb[id],args=[path.join(d,f)]
  if(env){if(!process.env[env]){res.push({id,estado:'NO EJECUTADA',salida:'define '+env});continue}args.push(...process.env[env].split(':'))}
  else if(sel.includes(id))args.push('--selftest')
  try{const o=execFileSync(f.endsWith('.py')?'python3':'node',args,{encoding:'utf8',timeout:120000,stdio:['ignore','pipe','pipe']})
   res.push({id,estado:'SUPERADA',salida:o.trim().split('\n').filter(l=>!/^(Fra:|Saved|Read|\d\d:)/.test(l)).join(' | ').slice(-600)})}
  catch(e){res.push({id,estado:'FALLIDA',salida:String(e.stderr||e.stdout||e.message).slice(-500)})}}}
for(const r of res)console.log(r.estado,r.id,r.salida.slice(0,230))
fs.mkdirSync(path.join(import.meta.dirname,'out'),{recursive:true})
fs.writeFileSync(path.join(import.meta.dirname,'out/resultados.json'),JSON.stringify(res,null,1))
process.exit(res.some(r=>r.estado==='FALLIDA')?1:0)
