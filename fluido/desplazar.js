// Vía rápida de desplazar() para cuerpos rígidos, que son casi toda la ciudad: mismas cuentas que altimetria_nucleo.mjs, sin crear
// una decena de listas por triángulo. El núcleo altimétrico no se toca; lo que no es rígido sigue pasando por él.
import {AGUA,Hmodelo,desplazar as completo} from '../altimetria_nucleo.mjs'
export function desplazar(pos,rgb,anc,A,huecos){
 const n=pos.length/9|0
 for(let t=0;t<n;t++)if(Number.isNaN(anc[3*t])||anc[3*t]===undefined)return completo(pos,rgb,anc,A,huecos)
 const P=[],C=[],{suelo}=A
 for(let t=0;t<n;t++){
  const k=anc[3*t],o=9*t,ax=pos[o],ay=pos[o+1],az=pos[o+2],bx=pos[o+3],by=pos[o+4],bz=pos[o+5],cx=pos[o+6],cy=pos[o+7],cz=pos[o+8]
  const nx=(by-ay)*(cz-az)-(bz-az)*(cy-ay),ny=(bz-az)*(cx-ax)-(bx-ax)*(cz-az),nz=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax)
  const plano=Math.abs(ny)/(Math.hypot(nx,ny,nz)||1)>.35
  const muro=!plano&&(ay>Hmodelo(az)+.02||by>Hmodelo(bz)+.02||cy>Hmodelo(cz)+.02)
  for(let i=o;i<o+9;i+=3){
   const x=pos[i],y0=pos[i+1],z=pos[i+2];let y=y0<=AGUA?y0:y0+k
   if(muro&&y0>AGUA&&y0<=Hmodelo(z)+.02)y=Math.min(y,suelo(x,z)+y0-Hmodelo(z))
   P.push(x,y,z);C.push(rgb[i],rgb[i+1],rgb[i+2])
  }
 }
 return {pos:P,rgb:C}
}
