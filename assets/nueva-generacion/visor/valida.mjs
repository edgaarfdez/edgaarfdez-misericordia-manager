import v from 'gltf-validator'; import fs from 'fs'; import path from 'path'
const R={};let e=0,w=0,n=0;const cod={}
for(const d of ['../vehiculos/glb','../urbano/glb','../personas/glb/rostros','../personas/glb/conjuntos','../personas/glb/protagonista'])for(const f of fs.readdirSync(d)){const r=await v.validateBytes(new Uint8Array(fs.readFileSync(path.join(d,f))),{maxIssues:50});n++;e+=r.issues.numErrors;w+=r.issues.numWarnings;R[f]={errores:r.issues.numErrors,avisos:r.issues.numWarnings,tri:r.info.totalTriangleCount,draw:r.info.drawCallCount};r.issues.messages.forEach(m=>m.severity<2&&(cod[m.code]=(cod[m.code]||0)+1))}
fs.writeFileSync('../registro/validacion.json',JSON.stringify(R,null,1));console.log({archivos:n,errores:e,avisos:w,cod})
