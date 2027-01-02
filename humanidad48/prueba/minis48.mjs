// node humanidad48/prueba/minis48.mjs · retratos del probador (salto/juego/minis45.js) con los cuerpos que se juegan
import {PROTAGONISTAS} from '../../salto/gente/reparto45.mjs';import {execFileSync} from 'node:child_process';import fs from 'node:fs'
const out=[];for(const p of PROTAGONISTAS){const f=`/tmp/mini-${p.id}.png`,m=p.talla==='mujer';execFileSync('node',['humanidad48/prueba/visor48.mjs',f,JSON.stringify({L:[{...p,altura:1}],o:{fov:13.5,fondo:'#4b4840',ojo:[.3,m?1.55:1.65,2.1],mira:[0,m?1.515:1.625,0],giro:.1}}),'528','704'])
 const w=f.replace('png','webp');execFileSync('python3',['-c',`from PIL import Image;Image.open('${f}').convert('RGB').resize((198,264),3).save('${w}',quality=80)`]);out.push(`${p.id}:'data:image/webp;base64,${fs.readFileSync(w).toString('base64')}'`)}
fs.writeFileSync('salto/juego/minis45.js','// Retratos de los protagonistas: node humanidad48/prueba/minis48.mjs\nexport const minis45={'+out.join(',\n')+'}\n')
