// Validador oficial de Khronos sobre todos los GLB. node valida.mjs carpeta
import v from 'gltf-validator';import fs from 'node:fs';import path from 'node:path'
const R={};let e=0,w=0;const anda=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(f=>f.isDirectory()?anda(path.join(d,f.name)):f.name.endsWith('.glb')?[path.join(d,f.name)]:[])
const tipos={};for(const f of anda(process.argv[2])){const r=await v.validateBytes(new Uint8Array(fs.readFileSync(f)),{maxIssues:2000});e+=r.issues.numErrors;w+=r.issues.numWarnings;for(const m of r.issues.messages)tipos[m.severity+' '+m.code]=(tipos[m.severity+' '+m.code]||0)+1;R[path.relative(process.argv[2],f)]={errores:r.issues.numErrors,avisos:r.issues.numWarnings,animaciones:r.info.animationCount,triangulos:r.info.totalTriangleCount}}
console.log(Object.keys(R).length,'archivos · errores',e,'· avisos',w,tipos);if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(R,null,1))
