import {circulacion35,vias35} from '../trafico35.mjs'
import {superficie} from '../suelo3612.mjs'
import {city,json,suelo} from './escena29.mjs'
import {validar} from '../rutas32.mjs'
import {escalinata} from '../portales36.mjs'
const red=validar(city.redPeatonal(),json('pasos32.json'))
escalinata(red,suelo)
const c=circulacion35(null,60,[],suelo,red)
function contar(vias,paso,radio){
 const recuento={}
 for(const v of vias)for(let s=0;s<v.largo;s+=paso){
  const a=v.en(s-radio),b=v.en(s+radio),p=v.en(s)
  const g=Math.atan2(b.x-a.x,b.z-a.z)
  for(const x of radio?[-.9,0,.9]:[0])for(const z of radio?[-2,0,2]:[0]){
   const k=superficie(p.x+x*Math.cos(g)+z*Math.sin(g),p.z-x*Math.sin(g)+z*Math.cos(g))||'sin clasificar'
   recuento[k]=(recuento[k]||0)+1
  }
 }
 return recuento
}
console.log('Otros carriles · sin descontar el tablero, solapes o rectificaciones locales',contar(vias35,.2,1.28))
console.log('Conductor a pie · trayecto completo desde la plaza, incluidos desembarque y viales interiores',contar(c.parking.plazas.map(p=>p.pie),.2,0))
for(const tipo of ['ruta','salida'])console.log('Parking · tangente visual de turismo · '+tipo,contar(c.parking.plazas.map(p=>p[tipo]),.2,1.28))
