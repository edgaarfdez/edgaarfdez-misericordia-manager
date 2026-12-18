// Carga en Node el mismo sistema de alturas que usa el juego.
import fs from 'node:fs'
import { unzlibSync } from 'fflate'
import { crearAltimetria } from '../../altimetria_nucleo.mjs'
const raiz = new URL('../../', import.meta.url)
export const A = crearAltimetria(new Uint8Array(fs.readFileSync(new URL('altimetria/terreno.bin', raiz))),
  JSON.parse(fs.readFileSync(new URL('altimetria/terreno.json', raiz))), unzlibSync)
export { raiz }
