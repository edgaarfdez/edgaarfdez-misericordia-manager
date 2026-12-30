import {scene,city} from './escena29.mjs'
import {r,origen,lista} from './base40.mjs'
import {crearColision,ESCALON} from '../mise41/colision.js'
import {guia} from '../mundo393/guia.mjs'
import {redGuia,aproximacion} from '../mundo393/redGuia.mjs'
import assert from 'node:assert/strict'
// Integración sin renderer. Cápsula, mallas de la ciudad y guía, sin tráfico ni personajes.
const col=crearColision(scene),pos={x:origen.x,y:origen.y,z:origen.z}
city.update(pos.x,pos.z,12,0,200)
col.preparar(pos.x,pos.z,true)
const g=redGuia(r),guiaPie=guia(r,pos,console.log,l=>console.log('Llegada',l.id))
for(const uso of ['capilla','museo','capilla']){
 const l=lista.find(l=>l.uso===uso)
 const q=aproximacion(l,g)
 assert.equal(guiaPie.iniciar(l,q),'')
 const dt=.05
 for(let i=0;i<500&&guiaPie.destino;i++){
  const a=guiaPie.avanzar(dt,{luzVial:'peatones'})
  if(!a)continue
  const dx=a.x*1.55*dt,dz=a.z*1.55*dt
  for(const [x,z] of [[dx,dz],[dx,0],[0,dz]]){
   const b=col.apartar(pos.x+x,pos.z+z,pos.y,.27)
   const h=col.suelo(b.x,b.z,pos.y+ESCALON)
   if(h==null||h<=pos.y-.65||h<=-3.45)continue
   Object.assign(pos,{x:b.x,z:b.z,y:h})
   break
  }
 }
 console.log(l.id,pos,Math.hypot(pos.x-l.x,pos.z-l.z))
 assert(!guiaPie.destino&&Math.hypot(pos.x-l.x,pos.z-l.z)<l.radio)
}
