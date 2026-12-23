// MDT del IGN tal como llegó al proyecto (1 m), sin la red de 3 m ni el suavizado de calles.
import {crearAltimetria,aUTM} from '../../altimetria_nucleo.mjs'
import {readFileSync} from 'node:fs'
import {inflateSync} from 'node:zlib'
const r=f=>readFileSync(new URL('../../altimetria/'+f,import.meta.url))
export const ALT0=crearAltimetria(new Uint8Array(r('terreno.bin')),JSON.parse(r('terreno.json')),b=>new Uint8Array(inflateSync(b)))
export {aUTM}
