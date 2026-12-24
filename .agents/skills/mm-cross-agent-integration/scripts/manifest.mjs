// Genera o verifica un manifiesto SHA-256 de entrega. Uso: node manifest.mjs crear|verificar dir manifiesto.json
import fs from 'node:fs'
import path from 'node:path'
import {createHash} from 'node:crypto'
import os from 'node:os'
const sha=f=>createHash('sha256').update(fs.readFileSync(f)).digest('hex')
const lista=d=>fs.readdirSync(d,{recursive:true,withFileTypes:true}).filter(e=>e.isFile()).map(e=>path.relative(d,path.join(e.parentPath,e.name))).sort()
export const crear=(d,out)=>fs.writeFileSync(out,JSON.stringify(Object.fromEntries(lista(d).map(f=>[f,sha(path.join(d,f))])),null,1))
export function verificar(d,m){const x=JSON.parse(fs.readFileSync(m));return Object.entries(x).filter(([f,h])=>!fs.existsSync(path.join(d,f))||sha(path.join(d,f))!==h).map(([f])=>f)}
const [op,d,m]=process.argv.slice(2)
if(op==='--selftest'){const t=fs.mkdtempSync(os.tmpdir()+'/mm-'),mf=t+'.json';fs.writeFileSync(t+'/a.glb','x');crear(t,mf);if(verificar(t,mf).length)throw Error();fs.writeFileSync(t+'/a.glb','y');if(verificar(t,mf)[0]!=='a.glb')throw Error();console.log('OK detecta archivo alterado')}
else if(op==='crear')crear(d,m);else if(op==='verificar'){const e=verificar(d,m);console.log(e.length?'DIFIEREN: '+e:'OK');process.exit(e.length?1:0)}
