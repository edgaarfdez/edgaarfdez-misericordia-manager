import {abrir} from '../audit/fluido/arnes.mjs'
import assert from 'node:assert/strict'
const {b,p,errores}=await abrir(process.argv[2],{q:'low',ancho:1000,alto:640,prefs:{reduce:true}})
try{
 const pulsar=k=>p.evaluate(k=>window.pulsar(k),k)
 const estado=()=>p.evaluate(()=>{const a=__estado().hermandad.salida;return a&&[a.fase,a.metros,a.falta,a.relevos,a.motivo]})
 const pintar=async n=>p.evaluate(n=>{for(let i=0;i<n;i++){__cap.wake();window.pintar(1,500)}document.dispatchEvent(new Event('marchaViva'))},n)
 await pulsar('plan')
 await p.locator('[data-id=rutaViva]').selectOption('completo',{force:true})
 await pulsar('asignarViva');await pulsar('salirViva')
 console.log('inicio',await estado(),errores)
 await pintar(29)
 console.log('avance',await estado(),errores)
 if((await estado())[0]==='marcha')await pulsar('pararViva')
 await pulsar('relevoViva')
 await pintar(12)
 assert.equal((await estado())[3],1)
 await p.evaluate(()=>{let o=document.querySelector('.mandoAcciones select');o.value='12';o.onchange()})
 for(let i=0;i<32;i++){
  await pintar(10)
  const [fase,d,falta]=await estado()
  console.log(fase,d)
  if(fase==='llegada')break
  if(fase==='parada'){
   if(falta)await pulsar('suplirViva')
   const cansado=await p.evaluate(()=>{let a=__estado().hermandad.salida;return a.fatiga[a.turno]>=72})
   await pulsar(cansado?'relevoViva':'seguirViva')
  }
 }
 assert.equal((await estado())[0],'llegada')
 await pulsar('cerrarViva')
 const datos=await p.evaluate(()=>JSON.parse(localStorage.getItem('mm.v02.career')))
 assert.equal(datos.hermandad.salidas[0].exito,true)
 assert.equal(datos.ledger.filter(a=>a.id.startsWith('salida')).length,1)
 assert.equal(datos.hermandad.salida,null)
 assert.deepEqual(errores,[])
 console.log('Cierre correcto',datos.hermandad.salidas[0])
}finally{console.log(errores.slice(-3));await b.close()}
