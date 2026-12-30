// Rasante continua en el corredor de las calles autorizadas (nodos en calles.json, audit/urbano/calles.mjs).
// Suaviza a lo largo del eje los resaltes del MDT; fuera de los bloques afectados la red es exactamente la anterior.
import {Hmodelo} from './altimetria_nucleo.mjs'
import previos from './calles.json' with {type:'json'}
import secciones from './viveiro45/secciones45.json' with {type:'json'}
// 0.45: sección transversal nivelada en calles de ladera (viveiro45/fuente/secciones45.mjs); en su corredor mandan sobre los nodos anteriores
const nodos=[...previos,...secciones]
const X0=-624,Z0=-204,BLOQUE=12
export function regularizar(A){
 const y=new Map(nodos.map(([x,z,h])=>[x+4096*z,h])),zona=new Set()
 for(const [x,z] of nodos)for(const dx of [-1,1])for(const dz of [-1,1])
  zona.add(Math.floor((x+dx-X0)/BLOQUE)+4096*Math.floor((z+dz-Z0)/BLOQUE))
 const en=(x,z)=>zona.has(Math.floor((x-X0)/BLOQUE)+4096*Math.floor((z-Z0)/BLOQUE))
 const n=(x,z)=>y.get(x+4096*z)??A.suelo(x,z)
 function suelo(x,z){
  if(!en(x,z))return A.suelo(x,z)
  const i=Math.floor(x/3)*3,j=Math.floor(z/3)*3,u=(x-i)/3,v=(z-j)/3
  return u+v<=1?(1-u-v)*n(i,j)+u*n(i+3,j)+v*n(i,j+3):(u+v-1)*n(i+3,j+3)+(1-u)*n(i,j+3)+(1-v)*n(i+3,j)
 }
 return {...A,suelo,correccion:(x,z)=>en(x,z)?suelo(x,z)-Hmodelo(z):A.correccion(x,z),esLlano:(x,z)=>!en(x,z)&&A.esLlano(x,z)}
}
