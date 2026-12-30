// node viveiro45/fuente/generar_secciones.mjs · crea viveiro45/secciones45.json (hay que partir de un secciones45.json vacío)
import {build} from 'esbuild';import {execFileSync} from 'node:child_process';import {writeFileSync} from 'node:fs'
writeFileSync('viveiro45/secciones45.json','[]')
await build({entryPoints:['viveiro45/fuente/secciones45.mjs'],bundle:true,platform:'node',format:'esm',outfile:'/tmp/secciones45.build.mjs',logLevel:'error',loader:{'.bin':'binary'}})
execFileSync('node',['/tmp/secciones45.build.mjs','viveiro45/secciones45.json'],{stdio:'inherit'})
