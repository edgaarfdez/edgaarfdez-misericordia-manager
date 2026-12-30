// node viveiro45/fuente/generar.mjs orto9.png carpeta · borde del juego → relieve, paisaje y carreteras de salida
import {build} from 'esbuild';import {execFileSync as x} from 'node:child_process';import path from 'node:path'
const [,,orto,dir]=process.argv,b=path.join(dir,'borde45.build.mjs'),j=path.join(dir,'borde45.json')
await build({entryPoints:['viveiro45/fuente/borde45.mjs'],bundle:true,platform:'node',format:'esm',outfile:b,logLevel:'error',loader:{'.bin':'binary'}})
for(const [c,...a] of [['node',b,j],['python3','viveiro45/fuente/horizonte45.py',orto,j],['python3','viveiro45/fuente/limites45.py',orto]])x(c,a,{stdio:'inherit'})
