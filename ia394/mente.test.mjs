import test from 'node:test'
import assert from 'node:assert/strict'
import {iniciales} from '../necesidades3611.mjs'
import {valorar,experiencia,recuerdo,iniciarMente,enlace,conversar,pagar,nivel} from './mente.mjs'
import {cajaNegra,escuchar} from './caja.mjs'
import {circulacion35} from '../trafico35.mjs'
import {obstaculos} from '../autonomia38.mjs'
import {fresh} from '../simulation.mjs'
import {commit,recover} from '../store.js'
const persona=id=>{
 const n={id,ritmo:1,necesidades:iniciales(id),a:{punto:{x:1,y:0,z:0}}}
 iniciarMente(n,0);return n
}
const j={hora:12,min:720,lluvia:0,fecha:new Date(Date.UTC(2027,0,1))}
const local={tipo:'terraza',d:20,cierre:1260,id:'a',cola:0,disponible:true,exterior:true}
test('El coste, la disponibilidad, la lluvia y el tiempo de llegada condicionan el plan',()=>{
 const n=persona(1)
 Object.assign(n.necesidades,{Saciedad:25,Social:18,Diversión:36})
 assert.equal(valorar(n,j,5,[local]).id,'a')
 for(const patch of [{disponible:false},{lleno:true},{cierre:740},{cola:10}])assert.equal(valorar(n,j,5,[{...local,...patch}]),null)
 assert.equal(valorar(n,{...j,lluvia:1},5,[local]),null)
 n.ia.saldo=165;assert(pagar(n,'terraza'));assert(!pagar(n,'terraza'));assert.equal(n.ia.saldo,0)
 assert.equal(valorar(n,j,5,[local]),null)
})
test('Evita una mala experiencia, vuelve a considerar el local y prefiere la compañía',()=>{
 const n=persona(12),b={...local,id:'b',d:31}
 n.necesidades.Social=4;n.necesidades.Saciedad=22
 assert.equal(valorar(n,j,1,[local,b]).id,'a')
 experiencia(n,'a',-45,1)
 assert.equal(valorar(n,j,3,[local,b]).id,'b')
 assert.equal(recuerdo(n,'a',390),0)
 assert.equal(valorar(n,j,390,[local,{...b,amigo:{nombre:'Xoán'}}]).id,'b')
})
test('Propiedades del selector y memoria bajo 20.000 cambios con semilla fija',()=>{
 let semilla=47
 const azar=()=>((semilla=Math.imul(1664525,semilla)+1013904223>>>0)/4294967296)
 const n=persona(13)
 for(let i=0;i<20000;i++){
  const id='p'+(i%47)
  experiencia(n,id,azar()*100-50,i)
  n.ia.saldo=Math.floor(azar()*700)
  const o={...local,id,d:azar()*300,cola:azar()*4,lleno:azar()<.1,disponible:azar()<.8}
  n.necesidades.Saciedad=azar()*100;n.necesidades.Social=azar()*100
  const p=valorar(n,j,i,[o])
  if(p)assert(n.ia.saldo>=165&&!o.lleno&&o.disponible&&p.d<=260&&Number.isFinite(p.prioridad))
  assert(n.ia.lugares.length<=6)
 }
})
test('Dos vecinos de igual paridad alternan turnos, se despiden y cancelan si el otro se marcha',()=>{
 const a=persona(2),b=persona(6);enlace(a,b,0,9)
 for(let t=0;t<9;t+=.25){
  conversar(a,b,t);conversar(b,a,t)
  assert.notEqual(a.habla,b.habla)
 }
 assert.equal(conversar(a,b,9),false)
 assert(!a.social&&!b.social)
 enlace(a,b,10,9);conversar(a,b,11,true)
 assert(!a.interlocutor&&!b.interlocutor)
})
test('La atención respeta distancia, seguimiento, acceso e interiores',()=>{
 const a=persona(2)
 assert.deepEqual([0,60,400].map(x=>nivel(a,{x,z:0})),[1,2,3])
 assert.equal(nivel(a,{x:900,z:500},2),1)
 a.dentro='casa';assert.equal(nivel(a,{x:0,z:0}),4)
})
test('La caja es circular, las copias no cambian y se retiran los listeners',()=>{
 const c=cajaNegra(3),w=new EventTarget(),fin=escuchar(c,w)
 c.registrar('uno');c.registrar('dos');const antes=c.leer()
 c.pico(128,500);c.pico(200,510);w.dispatchEvent(new Event('error'));fin();w.dispatchEvent(new Event('error'))
 assert.deepEqual(c.leer().map(e=>e.tipo),['dos','fotograma','carga'])
 assert.equal(antes[0].tipo,'uno')
})
test('Un coche con pose inválida recupera su carril y el índice ignora coordenadas no finitas',()=>{
 const c=circulacion35(null,5),a=c.autos[1],s=a.s
 a.p.x=Infinity;a.v=NaN
 const indice=obstaculos();assert.equal(indice.incluir(a),false)
 c.paso(.05,12)
 assert(Number.isFinite(a.p.x+a.v)&&Math.abs(s-a.s)<.1)
 assert.equal(c.diagnostico.alertas,1)
 const t=c.guardar().t;c.paso(Infinity,12);assert.equal(c.guardar().t,t)
})
test('Una carrera grande se recupera íntegra tras perder el principal o agotarse la cuota',t=>{
 const old=Object.getOwnPropertyDescriptor(globalThis,'localStorage'),almacen=new Map()
 let cuota=false
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>almacen.get(k)??null,setItem:(k,v)=>{if(cuota)throw Error('cuota');almacen.set(k,v)}}})
 t.after(()=>{if(old)Object.defineProperty(globalThis,'localStorage',old);else delete globalThis.localStorage})
 const s=fresh(),key='mm.v02.career'
 s.prueba='A Coruña · Viveiro '.repeat(80000)
 recover();commit(s,null,true)
 assert(almacen.get(key).length<50000);assert.deepEqual(recover(),s)
 cuota=true;assert.throws(()=>commit(fresh(),s),/cuota/);assert.deepEqual(recover(),s)
 almacen.delete(key);assert.deepEqual(recover(),s)
})
