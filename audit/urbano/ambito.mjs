// Ámbito territorial de la validación urbana. Todo lo que cae en PROTEGIDO se inspecciona
// pero nunca se modifica: orilla de la Misericordia completa y puente con estribos y paso inferior.
import {readFileSync} from 'node:fs'
const mapa=JSON.parse(readFileSync(new URL('../../city.json',import.meta.url)))
export function dentro(x,z,p){
 let ok=false
 for(let i=0,j=p.length-1;i<p.length;j=i++){
  const [a,b]=p[i],[c,d]=p[j]
  if(b>z!==d>z&&x<(c-a)*(z-b)/(d-b)+a)ok=!ok
 }
 return ok
}
export const ORILLA=mapa.land[0]
// Corredor del puente, bocas del paso inferior y estribo norte (m locales).
export const PUENTE=[[-135,300],[-28,300],[-28,497],[-135,497]]
const cerca=(x,z,p,r)=>p.some(([a,b],i)=>{
 const [c,d]=p[(i+1)%p.length],u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v||1)))
 return (x-a-u*t)**2+(z-b-v*t)**2<r*r
})
export function protegido(x,z){
 return z<330||dentro(x,z,ORILLA)||cerca(x,z,ORILLA,6)&&z<330||dentro(x,z,PUENTE)
}
export const mapaBase=mapa
