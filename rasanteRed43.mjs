import {alza42} from './fase2/rasante42.mjs'

// La cota peatonal del puente comparte rasante con la acera dibujada.
// Se aplica al crear la red, manteniendo los identificadores y las cotas originales de entrada.
export function nodoConRasante(q){
 return {...q,y:q.y+(q.nivel==='tablero'?alza42(q.x,q.z):0),salidas:[]}
}
