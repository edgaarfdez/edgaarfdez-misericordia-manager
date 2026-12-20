import {city,suelo} from './escena29.mjs'
import {malla} from './huella32.mjs'
import {validar} from '../rutas32.mjs'
import {recorrido} from '../ciudad34.mjs'
import fs from 'node:fs'
const f=malla(),red=validar(city.redPeatonal(),JSON.parse(fs.readFileSync('pasos32.json'))),r=recorrido(red)
console.log(r.largo,r.plaza)
const datos=[]
for(let s=0;s<=r.largo;s+=.4){
 const p=r.en(s)
 let ancho=0
 for(let w of [0,.28,.46,.64,.85,1.1,1.35,1.6,1.85]){
  if([-1,1].some(sign=>{const q=r.en(s,w*sign),g=f(q.x,q.z,p.y,.24);return g.error||Math.abs(g.piso-p.y)>.16}))break
  ancho=w
 }
 datos.push(ancho)
}
console.log('estrechos',datos.filter(v=>v<.46).length,datos.length)
fs.writeFileSync('anchos34.json',JSON.stringify(datos))
for(let [x,z,n,inc] of [[-1.49,13.55,17,-.25],[1.49,12.25,12,-.25],[-87.75,673.18,30,.25],[74.1,605,30,.35],[1,-16,10,-.4]]){
 let y=suelo(x,z)
 for(let i=0;i<n;i++,z+=inc){
  const q=f(x,z,y+.09,.21);y=q.piso??suelo(x,z)
  console.log(x,z.toFixed(2),y.toFixed(2),q.error||'ok')
 }
}
