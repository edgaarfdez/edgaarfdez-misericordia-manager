// La máscara que abre el paso bajo el puente no debe recortar la cubierta.
// Separar la superficie superior de viario20, sin duplicar la calzada original.
export function tableroUrbano(p){
 return p.every(([x,,z])=>z>=489.95&&z<=510&&x>-90&&x< -43)&&
 p.some(([x,,z])=>z<=496.21&&x>=-73&&x<=-59.7)
}
// Despiece de la acera existente en D2 en la dirección del paseo 849734279.
// Cortes coplanares sin cambiar el límite de la zona verde ni su altitud.
export function paseoD2(b,p){
 if(!p.every(([x,,z])=>x>-123&&x< -36&&z>52&&z<120))return false
 const s=([x,,z])=>.8*x+.6*z
 let a=p
 for(let k=Math.floor(Math.min(...p.map(s))/1.2);a.length&&k<=Math.floor(Math.max(...p.map(s))/1.2);k++){
  const fin=(k+1)*1.2,iz=[],de=[]
  for(let i=0;i<a.length;i++){
   const u=a[i],v=a[(i+1)%a.length],x=s(u)-fin,y=s(v)-fin
   if(x<=0)iz.push(u)
   if(x>=0)de.push(u)
   if(x*y<0){
    const t=u.map((q,j)=>q+(v[j]-q)*x/(x-y))
    iz.push(t);de.push(t)
   }
  }
  for(let i=2;i<iz.length;i++)b.tri(iz[0],iz[i-1],iz[i],k%2?0xc6bfb1:0xbdb6a8)
  a=de
 }
 return true
}

// El triángulo completo de 0300 dejaba una cuña en el aire sobre la pista.
// Preservar el ancho de 5,79 m a cada lado del eje del tablero en la junta
// y restar únicamente la parte de los dos huecos que queda fuera de ella.
import {recorta} from './atlas31.mjs'
export function recortaEstribo(b,p,color){
 const emitir=v=>{
  for(let i=2;i<v.length;i++){
   const [a,c,d]=[v[0],v[i-1],v[i]]
   if(Math.abs((c[0]-a[0])*(d[2]-a[2])-(d[0]-a[0])*(c[2]-a[2]))>1e-10)b.tri(a,c,d,color)
  }
 }
 const sur=([x])=>x+71.76,norte=([x])=>-60.14-x
 emitir(recorta(recorta(p,sur),norte))
 emitir(recorta(recorta(p,q=>-sur(q)),q=>q[2]-496.2))
 emitir(recorta(recorta(p,q=>-norte(q)),q=>q[2]-491.6))
}
