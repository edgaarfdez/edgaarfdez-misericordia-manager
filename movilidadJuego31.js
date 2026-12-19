import {movilidad} from './movilidad31.mjs'
import data from './city.json'
import extra from './volumes.json'
import planta from './planta.json'
import {transitable,suelo,anclaPuente} from './altimetria'
import {pasos291 as pasos} from './entorno291'
import {SM} from './santamaria'
import {SF} from './sanfrancisco'
let grafo
export function redPeatonal(){
 return grafo??=movilidad({data,extra,planta,transitable,terreno:suelo,puente:anclaPuente(),pasos,SM,SF})
}
