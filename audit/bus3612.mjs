import {linea} from '../linea3612.mjs'
import {superficie} from '../suelo3612.mjs'
const a=linea(()=>0),err=new Set()
let total=0,fuera=0
for(let d=0;d<a.bus.via.largo;d+=.15)for(let x of [-1,0,1])for(let z of [-2.9,-1.45,0,1.45,2.9]){
 const p=a.pose(d,x,z)
 total++
 if(superficie(p.x,p.z)!=='asfalto'){err.add([Math.round(p.x),Math.round(p.z)].join(','));fuera++}
}
console.log({total,fuera},[...err].slice(0,40))
for(let i=0;i<57600;i++)a.paso(.05,i/1200%24,[],[],false)
console.log(a.guardar().bus)
