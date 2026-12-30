// Vía rápida de desplazar() para cuerpos rígidos, que son casi toda la ciudad: mismas cuentas que altimetria_nucleo.mjs, sin crear
// una decena de listas por triángulo. El núcleo altimétrico no se toca; lo que no es rígido sigue pasando por él.
import {AGUA,Hmodelo,desplazar as completo} from '../altimetria_nucleo.mjs'
// Cuerpo rígido: cambia solo la altura y el color no cambia. En vez de ir añadiendo vértice a vértice a dos listas
// nuevas (que crecen y se copian varias veces), se copia la de posiciones una sola vez, a su tamaño exacto, y se corrige encima.
export const rigidos=(anc,desde,hasta)=>{for(let t=desde;t<hasta;t++)if(Number.isNaN(anc[3*t])||anc[3*t]===undefined)return false;return true}
export function alzar(P,pos,anc,A,desde,hasta){
 const {suelo}=A
 for(let t=desde;t<hasta;t++){
  const k=anc[3*t],o=9*t,ax=pos[o],ay=pos[o+1],az=pos[o+2],bx=pos[o+3],by=pos[o+4],bz=pos[o+5],cx=pos[o+6],cy=pos[o+7],cz=pos[o+8]
  const nx=(by-ay)*(cz-az)-(bz-az)*(cy-ay),ny=(bz-az)*(cx-ax)-(bx-ax)*(cz-az),nz=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax)
  const plano=Math.abs(ny)/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1)>.35   // Math.hypot reserva memoria en cada llamada
  const muro=!plano&&(ay>Hmodelo(az)+.02||by>Hmodelo(bz)+.02||cy>Hmodelo(cz)+.02)
  for(let i=o;i<o+9;i+=3){
   const x=pos[i],y0=pos[i+1],z=pos[i+2];let y=y0<=AGUA?y0:y0+k
   if(muro&&y0>AGUA&&y0<=Hmodelo(z)+.02)y=Math.min(y,suelo(x,z)+y0-Hmodelo(z))
   P[i+1]=y
  }
 }
}
// El color devuelto es la misma lista de entrada: quien vaya a modificarla debe copiarla antes.
export function desplazar(pos,rgb,anc,A,huecos){
 const n=pos.length/9|0
 if(!rigidos(anc,0,n))return completo(pos,rgb,anc,A,huecos)
 const P=pos.slice(0,n*9);alzar(P,pos,anc,A,0,n)
 return {pos:P,rgb:rgb.length===n*9?rgb:rgb.slice(0,n*9)}
}
