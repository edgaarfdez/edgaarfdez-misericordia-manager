// Cotas y superficie del juego en una lista de puntos. Lee el terreno real de la rama en la que se ejecuta.
// Uso (desde la raíz del repositorio): node infraestructura-viaria/fuente/cotas.mjs entrada.json salida.json
import {build} from 'esbuild'
import {readFileSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const r=await build({stdin:{contents:"export {suelo} from './altimetria.js'",resolveDir:process.cwd()},loader:{'.bin':'binary'},format:'esm',platform:'node',bundle:true,write:false,logLevel:'error'})
const {suelo}=await import('data:text/javascript;base64,'+Buffer.from(r.outputFiles[0].contents).toString('base64'))
const {superficie}=await import(pathToFileURL(resolve('suelo3612.mjs')))
const {puntos,buscarAcera=[]}=JSON.parse(readFileSync(process.argv[2]))
const y=puntos.map(([x,z])=>+suelo(x,z).toFixed(4)),s=puntos.map(([x,z])=>superficie(x,z)||null)
// Punto de acera más próximo (máximo 9 m) para cada consulta
const acera=buscarAcera.map(([x,z])=>{
 for(let d=0;d<=9;d+=.3)for(let k=0,n=Math.max(1,Math.ceil(d*8));k<n;k++){
  const a=2*Math.PI*k/n,u=x+d*Math.cos(a),v=z+d*Math.sin(a)
  if(superficie(u,v)==='acera')return [+u.toFixed(2),+v.toFixed(2),+d.toFixed(1)]
 }
 return null
})
writeFileSync(process.argv[3],JSON.stringify({y,s,acera}))
