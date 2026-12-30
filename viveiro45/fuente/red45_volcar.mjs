// Vuelca la red peatonal de la versión en curso (se ejecuta desde la raíz de cada versión): node red45_volcar.mjs salida.json [validada]
// pasos32.json va por índice de la red bruta; banda33.json, por índice de la red ya validada con pasos32.json
import {pathToFileURL} from 'node:url';import path from 'node:path';import {writeFileSync,readFileSync} from 'node:fs'
const mod=f=>import(pathToFileURL(path.join(process.cwd(),f))),{city}=await mod('audit/escena29.mjs');let r=city.redPeatonal()
if(process.argv[3])r=(await mod('rutas32.mjs')).validar(r,JSON.parse(readFileSync('pasos32.json')))
writeFileSync(process.argv[2],JSON.stringify({nodos:[...r.nodos].map(([id,n])=>[id,+n.x.toFixed(3),+n.z.toFixed(3),+n.y.toFixed(3)]),aristas:r.aristas.map(e=>[e.a,e.b,e.id,e.tipo])}))
