// node santamaria47/fuente/volcar_mdt.mjs salida.json · MDT50 del IGN remuestreado y rasante dibujada, en coordenadas de juego (paso 0,5 m)
import fs from 'node:fs'
import {unzlibSync} from 'fflate'
import {crearAltimetria} from '../../altimetria_nucleo.mjs'
import {construir} from '../../rasantes292.mjs'
import {regularizar} from '../../calles.mjs'
const A=crearAltimetria(new Uint8Array(fs.readFileSync('altimetria/terreno.bin')),JSON.parse(fs.readFileSync('altimetria/terreno.json')),unzlibSync),R=regularizar(construir(A))
const X0=-115,Z0=658,P=.5,NX=113,NZ=129,mdt=[],red=[]
for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const x=X0+i*P,z=Z0+j*P;mdt.push(+(A.altitud(x,z)-A.Y0).toFixed(3));red.push(+R.suelo(x,z).toFixed(3))}
fs.writeFileSync(process.argv[2],JSON.stringify({X0,Z0,P,NX,NZ,mdt,red}))
