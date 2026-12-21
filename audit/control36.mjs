import {city,json,suelo,extra,mapData} from './escena29.mjs'
import {validar} from '../rutas32.mjs'
import {vias35} from '../trafico35.mjs'
const red=validar(city.redPeatonal(),json('pasos32.json'))
for(let z of [330,380,410,460])console.log(z,[...red.nodos.values()].filter(q=>q.x>-77&&q.x< -50&&Math.abs(q.z-z)<1).map(q=>[q.x,q.nivel]))
for(let v of vias35.slice(0,2))console.log(v.puntos.filter((p,i)=>p.x>40&&p.z>410&&!(i%80)).slice(0,6))
for(let [x,z] of [[69,455],[35,475],[97,475],[140,491],[74,615]]){let q=red.cerca(x,z,50);console.log(x,z,suelo(x,z),q?.x,q?.z,q?.y)}
console.log(extra.models.length)
import {entradas} from '../portales36.mjs'
let {lista,atlas}=entradas(red,city.redPeatonal().bloqueo)
console.log(lista.length,JSON.stringify(atlas))
