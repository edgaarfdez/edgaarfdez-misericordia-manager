// Genera cero/relleno44.json. Necesita empaquetarse (altimetria usa .bin):
// npx esbuild cero/fuente/relleno.mjs --bundle --platform=node --format=esm --loader:.bin=binary --outfile=/tmp/r.mjs && node /tmp/r.mjs
import {writeFileSync} from 'node:fs'
import {suelo} from '../../altimetria.js'
const x0=50,z0=527.5,p=.5,nx=33,nz=18,h=[]
for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=x0+i*p,z=z0+j*p,a=suelo(x,z0),b=suelo(x,z0+(nz-1)*p);h.push(i&&i<nx-1?+Math.max(0,a+(b-a)*j/(nz-1)-suelo(x,z)).toFixed(3):0)}
writeFileSync('cero/relleno44.json',JSON.stringify({x0,z0,p,nx,nz,h}));console.log('máximo',Math.max(...h))
