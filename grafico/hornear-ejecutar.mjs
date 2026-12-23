import {build} from 'esbuild'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
const d=fs.mkdtempSync(path.join(os.tmpdir(),'mapas-')),f=path.join(d,'h.mjs')
await build({entryPoints:['grafico/hornear.mjs'],bundle:true,platform:'node',format:'esm',outfile:f,loader:{'.bin':'binary'}})
await import(pathToFileURL(f));fs.rmSync(d,{recursive:true})
