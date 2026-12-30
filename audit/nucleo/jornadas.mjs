// Ejecutar los dos escenarios incluso si el primero detecta una incidencia.
import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
const prueba=fileURLToPath(new URL('./jornada.mjs',import.meta.url))
for(const args of [[7331,1,240,110,'--laborable'],[351993,2,172,60]]){
 const q=spawnSync(process.execPath,['--expose-gc',prueba,...args.map(String),'--estricto'],{stdio:'inherit'})
 if(q.error)throw q.error
 if(q.status!==0)process.exitCode=1
}
