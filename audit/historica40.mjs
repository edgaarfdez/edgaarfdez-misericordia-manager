import {globSync,readFileSync,mkdirSync,writeFileSync,openSync,closeSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import {join} from 'node:path'
const carpeta=process.argv[2]||'../historica'
mkdirSync(carpeta,{recursive:true})
const lista=JSON.parse(readFileSync('package.json')).scripts.test.split(/\s+/).filter(p=>p.endsWith('.mjs')).flatMap(p=>globSync(p))
let pruebas=0,aprobadas=0
for(const f of lista){
 const ruta=join(carpeta,f.replaceAll('/','_'))
 if(!process.argv.includes('--leer')){
  const fd=openSync(ruta,'w')
  console.log(f)
  const r=spawnSync(process.execPath,['--test',f],{stdio:['ignore',fd,fd]})
  closeSync(fd)
  if(r.status)process.exitCode=1
 }
 const texto=readFileSync(ruta,'utf8')
 const cuenta=k=>Number(texto.match(new RegExp('(?:ℹ|#) '+k+' ([0-9]+)'))?.[1])
 const n=cuenta('tests'),pasaron=cuenta('pass')
 if(!n||pasaron!==n||cuenta('fail')!==0){console.error('Revisar',f);process.exitCode=1}
 pruebas+=n;aprobadas+=pasaron
}
const r={archivos:lista.length,pruebas,aprobadas,lista}
console.log(r.archivos,r.pruebas,r.aprobadas)
if(!process.exitCode)writeFileSync(join(carpeta,'resultado.json'),JSON.stringify(r,null,2))
