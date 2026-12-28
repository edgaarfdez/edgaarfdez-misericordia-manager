// Ejecutar en una copia de trabajo aislada. El paquete original se restaura incluso si falla el build.
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
const run=(...args)=>execFileSync(process.execPath,args,{stdio:'inherit'})
run('vida391/auditar.mjs')
run('vida391/paquete.mjs')
run('vida391/probar.mjs')
const path='mise41/avatar/humanos41.bin'
const old=fs.readFileSync(path)
try{
 fs.copyFileSync('vida391/humanos.bin',path)
 run('build.mjs','VidaReal-0391.html')
}finally{
 fs.writeFileSync(path,old)
}
