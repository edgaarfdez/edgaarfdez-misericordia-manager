import {movilidad} from './movilidad31.mjs'
import data from './mapa368.mjs'
import extra from './volumes.json' with {type:'json'}
import planta from './planta.json'
import {transitable,suelo,anclaPuente} from './altimetria'
import {pasos291 as pasos} from './entorno291'
import {SM} from './santamaria'
import {SF} from './sanfrancisco'
import {proteccion368} from './litoral368.mjs'
import {NORIEGA} from './urbano25'
let grafo
export function redPeatonal(){
 if(grafo)return grafo
 grafo=movilidad({data,extra,planta,transitable,terreno:suelo,puente:anclaPuente(),pasos,SM,SF})
 const muro=proteccion368(data.shore,NORIEGA.muelle),base=grafo.bloqueo
 grafo.muro=muro
 grafo.cotaPaseo=(x,z)=>suelo(x,z)+.078
 grafo.bloqueo=(x,z,nivel)=>base(x,z,nivel) || (nivel==='calle'&&muro(x,z)?'pretil':null)
 return grafo
}
