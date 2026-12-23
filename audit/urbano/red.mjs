// Terreno que dibuja el juego (red de 3 m con las calles regularizadas), para scripts de Node sin montar la escena.
import {ALT0} from './mdt.mjs'
import {regularizar} from '../../calles.mjs'
import {readFileSync} from 'node:fs'
const src=readFileSync(new URL('../../altimetria.js',import.meta.url),'utf8')
if(!/ALT = regularizar\(construir\(/.test(src))throw new Error('Cambió la construcción del terreno en altimetria.js')
const {construir}=await import('../../rasantes292.mjs')
export const ALT=regularizar(construir(ALT0))
