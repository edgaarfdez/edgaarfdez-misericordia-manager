import {city,json,suelo} from '../audit/escena29.mjs'
import {validar} from '../rutas32.mjs'
import {escalinata} from '../portales36.mjs'
import {vecinos} from '../vecinos35.mjs'
import {jornada} from '../ciudad34.mjs'
import {fresh} from '../simulation.mjs'
import {validarVida} from '../validar3611.mjs'
import {writeFileSync} from 'node:fs'
import {peatonal} from '../suelo3612.mjs'
const base=city.redPeatonal(),r=validar(base,json('pasos32.json'))
escalinata(r,suelo)
const inicial=vecinos(r,null,150,base.bloqueo).guardar(),crear=(s=inicial)=>vecinos(r,structuredClone(s),150,base.bloqueo)
const j=jornada(fresh()),fallos=[]
function comprobar(nombre,ok){if(!ok)fallos.push(nombre);console.log(ok?'OK':'FALLO',nombre)}
const a=crear(),copia=a.guardar(),antes=JSON.stringify(copia)
for(let i=0;i<100;i++)a.paso(.05,j)
comprobar('Instantánea aislada del mundo vivo',antes===JSON.stringify(copia))
const s=structuredClone(inicial)
s.gente[0].asiento=s.gente[9].asiento
let rechazo=false
try{validarVida({vecinos:s})}catch{rechazo=true}
comprobar('Rechazar reserva duplicada',rechazo)
const viejo=structuredClone(inicial)
viejo.puertas[1]=[149,1]
const b=crear(viejo)
b.paso(.05,j)
comprobar('Liberar puerta sin titular presente',b.guardar().puertas[1][0]!==149)
const c=crear(),cliente=c.gente[19]
Object.assign(cliente,{fase:'cola',puerta:4,estado:'Esperando acceso',inicioCola:0})
for(let i=0;i<120;i++)c.paso(.05,{...j,hora:15.01,min:900.6})
comprobar('Cierre con cliente esperando',cliente.dentro!=='mercado'&&cliente.puerta!==4)
const d=crear(),dt=d.reloj
d.paso(NaN,j)
comprobar('Reloj finito',d.reloj===dt)
const e=crear()
for(let i=0;i<10;i++)e.paso(.05,j)
const primera=e.gente[0],proxima=primera.ruta[primera.indice],red=peatonal(r)
red.cerrar(proxima)
try{
 for(let i=0;i<100;i++)e.paso(.05,j)
 comprobar('Revalidar el siguiente nodo al cerrar',primera.nodo!==proxima&&primera.ruta[primera.indice]!==proxima&&primera.anterior!==proxima&&(!primera.ruta.includes(proxima)||primera.indice===0))
}finally{red.cerrar(proxima,false)}
const f=crear()
let par=false
for(let i=0;i<250;i++){
 f.paso(.05,j)
 for(const n of f.gente)if(n.social&&n.interlocutor&&f.gente[n.interlocutor-1].habla!==n.habla)par=true
}
comprobar('Conversación con turnos complementarios',par)
const h=crear(),peaton=h.gente[0],actor={punto:{...peaton.a.punto}}
actor.punto.x+=.12
for(let i=0;i<30;i++)h.paso(.05,j,actor)
comprobar('Actor próximo sin identificador de peatón',Number.isFinite(peaton.a.punto.x+peaton.a.punto.z)&&h.reloj>0)
const x=peaton.a.punto.x
peaton.a.punto.x=NaN
h.paso(.05,j,actor)
comprobar('Recuperar coordenada peatonal no finita',Number.isFinite(peaton.a.punto.x)&&Math.abs(peaton.a.punto.x-x)<.4)
writeFileSync(process.argv[2]||'resultado394.json',JSON.stringify({fallos}))
if(fallos.length)process.exitCode=1
