import {city,json,suelo} from './escena29.mjs'
import {validar,inicio} from '../rutas32.mjs'
import {escalinata,entradas} from '../portales36.mjs'
import {preparar,domicilio} from '../propiedades3611.mjs'
import {peatonal,superficie} from '../suelo3612.mjs'
import {destinos} from '../mundo393/lugares.mjs'
import {celda} from '../atlas31.mjs'
import {build} from 'esbuild'
import {enlazarAccesos} from '../accesosAstra2.mjs'
const b=await build({stdin:{contents:"export {puntos41} from './mise41/puntos.js'",resolveDir:process.cwd()},bundle:true,format:'esm',write:false,loader:{'.bin':'empty'}})
const {puntos41}=await import('data:text/javascript;base64,'+Buffer.from(b.outputFiles[0].contents).toString('base64'))
const base=city.redPeatonal(),r=validar(base,json('pasos32.json'))
escalinata(r,suelo)
enlazarAccesos(r,puntos41,suelo,base.bloqueo)
const red=peatonal(r),origen=red.nodos.get(inicio),casas=entradas(red,base.bloqueo).lista.map(preparar)
const u={id:0,hogar:domicilio,mundo:{permiso:true}},lista=destinos(puntos41,casas,u)
export {base,r,red,lista,origen,u,suelo,celda,superficie}
