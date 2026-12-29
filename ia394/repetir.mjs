// Desde un registro de #debug38, repetir los próximos pasos sin gráficos.
// El actor y el foco se mantienen en el punto capturado. Las órdenes son opcionales.
import {city,json,suelo} from '../audit/escena29.mjs'
import {validar} from '../rutas32.mjs'
import {peatonal} from '../suelo3612.mjs'
import {escalinata} from '../portales36.mjs'
import {vecinos} from '../vecinos35.mjs'
import {fresh} from '../simulation.mjs'
import {validarVida} from '../validar3611.mjs'
import {avanzar,recorrido,procesion} from '../ciudad34.mjs'
import {circulacion35} from '../trafico35.mjs'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const [archivo,destino='repeticion.json',duracion='400',acciones]=process.argv.slice(2)
const base=city.redPeatonal(),r=validar(base,json('pasos32.json'))
escalinata(r,suelo)
const red=peatonal(r),ruta=recorrido(r)
const pasos=Number(duracion)
assert(Number.isSafeInteger(pasos)&&pasos>0&&pasos<=28800)
const entrada=archivo&&archivo!=='demo'?json(archivo):null
const ordenes=acciones?json(acciones):[]
const accionesPorPaso=new Map()
for(const x of ordenes){
 assert(Number.isInteger(x.paso)&&x.paso>=0&&x.paso<pasos)
 if(!accionesPorPaso.has(x.paso))accionesPorPaso.set(x.paso,[])
 accionesPorPaso.get(x.paso).push(x)
}
function ejecutar(){
 const s=fresh(),e=entrada?.entorno??{year:2027,week:1,min:720,clima:0,flota:60,trafico:true}
 if(entrada)validarVida({vecinos:entrada.censo})
 s.year=e.year;s.week=e.week;Object.assign(s.ciudad,{min:e.min,clima:e.clima,ensayo:e.ensayo??null,vel:1})
 const g=vecinos(r,entrada?.censo,172,base.bloqueo),c=circulacion35(structuredClone(entrada?.trafico),e.flota,[],suelo,r)
 const cortes=new Set()
 try{
  for(let i=0;i<pasos&&s.ciudad.vel;i++){
   for(const a of accionesPorPaso.get(i)??[]){
    if(a.tipo==='clima'){assert(Number.isInteger(a.valor)&&a.valor>=0&&a.valor<=6);s.ciudad.clima=a.valor}
    else{
     assert(red.nodos.has(a.nodo)&&['cortar','abrir'].includes(a.tipo))
     red.cerrar(a.nodo,a.tipo==='cortar');cortes.add(a.nodo)
    }
   }
   const j=avanzar(s,.05),acto=procesion(s,j,ruta),evento=acto?.activa?acto:null
   const vial={luz:j.luzVial,lluvia:j.lluvia,corte:evento?.corte,evento,festivo:j.festivo,verano:j.verano,
    foco:e.foco,seguido:e.seguido,vecinos:g.gente,traficoMeta:e.flota,transporte:e.trafico?c.servicioBus.bus:null,muelle:e.trafico?c.parking.lista:null}
   g.paso(.05,j,e.actor,e.trafico?c.autos:[],entrada?.censo.objetivo??172,vial)
   const gente=g.gente.filter(n=>!n.dentro).map(n=>n.a)
   if(e.actor)gente.push(e.actor)
   c.paso(.05,j.hora,gente,null,e.trafico,vial)
  }
  return JSON.stringify({censo:g.guardar(),trafico:c.guardar(),eventos:g.caja.leer()})
 }finally{for(const id of cortes)red.cerrar(id,false)}
}
const a=ejecutar(),b=ejecutar()
assert(a===b,'Las dos trayectorias discrepan')
writeFileSync(destino,a)
console.log('Dos ejecuciones iguales de peatones y tráfico. Límite de pasos',pasos)
