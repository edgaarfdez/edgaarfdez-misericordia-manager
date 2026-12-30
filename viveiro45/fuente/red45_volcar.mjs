// Vuelca la red peatonal de la versión en curso (se ejecuta desde la raíz de cada versión): node red45_volcar.mjs salida.json
import {pathToFileURL} from 'node:url';import path from 'node:path';import {writeFileSync} from 'node:fs'
const {city}=await import(pathToFileURL(path.join(process.cwd(),'audit/escena29.mjs'))),r=city.redPeatonal()
writeFileSync(process.argv[2],JSON.stringify({nodos:[...r.nodos].map(([id,n])=>[id,+n.x.toFixed(3),+n.z.toFixed(3),+n.y.toFixed(3)]),aristas:r.aristas.map(e=>[e.a,e.b,e.id,e.tipo])}))
