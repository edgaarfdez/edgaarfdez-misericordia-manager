// Línea de base del validador: incidencias abiertas y documentadas. Solo se rehace cuando se revisan a mano.
import {readFileSync,writeFileSync} from 'node:fs'
import {estado,clave} from './puertas.mjs'
const lee=f=>JSON.parse(readFileSync(f)),N=lee('audit/urbano/resultados/navegacion.json')
writeFileSync('audit/urbano/conocidos.json',JSON.stringify({
 nota:'Incidencias abiertas conocidas. El validador falla si aparece alguna que no esté aquí.',
 muestra:['196523801','195272504','195034707','194787248'],
 aristasEscalera:N.escaleras.flatMap(e=>e.aristasBloqueadas),
 puertas:lee('audit/urbano/resultados/puertas.json').filter(p=>estado(p)!=='conectada').map(clave),
 muroCiego:lee('audit/urbano/resultados/cimientos.json').filter(q=>q.ciego>3).map(q=>q.id+':'+q.n+':'+q.j)
},null,1))
