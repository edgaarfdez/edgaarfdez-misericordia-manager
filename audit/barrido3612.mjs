import {circulacion35} from '../trafico35.mjs'
import {superficie} from '../suelo3612.mjs'
const c=circulacion35(null,60,[],()=>0)
for(const tipo of ['ruta','salida']){
 let malas=0,fuera=0,ejemplos=new Set(),total=0
 for(const plaza of c.parking.plazas){
  let error=false
  const v=plaza[tipo]
  for(let s=0;s<v.largo;s+=.2){
   const {x,z}=v.en(s),a=v.en(s-.8),b=v.en(s+.8),ang=Math.atan2(b.x-a.x,b.z-a.z)
   for(const u of [-.9,0,.9])for(const w of [-2,0,2]){
    const X=x+Math.cos(ang)*u+Math.sin(ang)*w,Z=z-Math.sin(ang)*u+Math.cos(ang)*w
    total++
    if(!['asfalto','parking'].includes(superficie(X,Z))){
     error=true;fuera++;ejemplos.add([Math.round(X),Math.round(Z)].join(','))
    }
   }
  }
  if(error)malas++
 }
 console.log(tipo,{malas,fuera,total},[...ejemplos].slice(0,30))
}
