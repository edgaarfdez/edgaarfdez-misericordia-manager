// Marco del levantamiento OSM 151229065 y del exterior/03. Metros de juego.
export const marcoSF={X0:74.22,Z0:616.82,A:-.23}
export const plazaSF={y:-1,u0:-10.5,u1:17,v0:-14}
const c=Math.cos(marcoSF.A),s=Math.sin(marcoSF.A)
export function mundoSF(u,v){
 return [marcoSF.X0+c*u-s*v,marcoSF.Z0+s*u+c*v]
}
export function localSF(x,z){
 x-=marcoSF.X0;z-=marcoSF.Z0
 return [c*x+s*z,-s*x+c*z]
}
export function medianaSF(suelo){
 const h=[]
 for(let u=plazaSF.u0;u<=plazaSF.u1;u+=1.5)
  for(let v=plazaSF.v0;v<=-.5;v+=1.5)h.push(suelo(...mundoSF(u,v)))
 return h.sort((a,b)=>a-b)[h.length>>1]
}
export const eje=-10.8, huella=.34, losa=.05
// Resolver la cota en la salida de la última huella. Conservar la planta
// de la escalera existente incluso si cambia la resolución del MDT.
export function perfilSF(y,G){
 const n=19, pie=plazaSF.u0-n*huella
 const calle=G(pie,eje)+losa
 return {n,pie,calle,y,rise:(y-calle)/n}
}
export function pisadaSF(p,x,z){
 const [u,v]=localSF(x,z)
 if(u>=p.pie&&u<plazaSF.u0&&Math.abs(v-eje)<1.6)
  return p.calle+p.rise*Math.min(p.n,1+Math.floor((u-p.pie)/huella))
 if(u>=plazaSF.u0&&u<=17&&v>=-14&&v<=-.01)
  return p.y+(Math.abs(u)<6.3&&v>=-2.4?Math.min(6,1+Math.floor((v+2.4)/.4))/6:0)
}
// Radio de paso de 30 cm más el semiancho del pasamanos o pretil.
export function barreraSF(p,x,z){
 const [u,v]=localSF(x,z),d=Math.abs(v-eje)
 if(u>=p.pie-.52&&u<=-10.05&&Math.abs(d-1.6)<.52)return true
 if(Math.abs(u+10.3)<.46&&v>=-14&&v<=3.5&&d>=1.14)return true
 return (Math.abs(v+13.8)<.53&&u>=-10.5&&u<=17)||
  (Math.abs(u-16.8)<.53&&v>=-14&&v<0)
}
