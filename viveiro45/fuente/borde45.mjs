// Se empaqueta con esbuild (loader json) y se ejecuta: borde45.mjs salida.json · cota del terreno del juego a lo largo del límite del mapa, cada 6 m
import {writeFileSync} from 'node:fs'
import {suelo} from '../../altimetria.js'
import {BORDE} from '../limites45.mjs'
const o=[];BORDE.forEach((a,i)=>{const b=BORDE[(i+1)%4],n=Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/6);for(let k=0;k<n;k++){const x=a[0]+(b[0]-a[0])*k/n,z=a[1]+(b[1]-a[1])*k/n;o.push([x,z,suelo(x,z)])}})
writeFileSync(process.argv[2],JSON.stringify(o));console.log(o.length,'puntos, cota',Math.min(...o.map(q=>q[2])),Math.max(...o.map(q=>q[2])))
