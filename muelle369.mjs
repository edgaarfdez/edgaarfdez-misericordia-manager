// Coordenadas del cantil de viario18. Distancias positivas hacia tierra.
// El vértice NE requiere separar las dos caras, no promediar alturas del agua.
const frente=x=>x<7.31?459.79+(7.31-x)*27.58/61.95:429.87+(74.18-x)*29.92/66.87
const lateral=z=>z<430.68?74.18+(z-429.87)*.41/.81:74.59+(z-430.68)*17.24/33.22
export const zonaMuelle=(x,z)=>x>=-60&&x<=189&&z>=420&&z<=498
export function ajustarMuelle(A,set){
 for(let x=-57;x<=96;x+=3)for(let z=423;z<=495;z+=3){
  const a=(z-frente(x))*.913,b=(lateral(z)-x)*.888
  const d=Math.min(a,b)
  if(d< -5||d>6||z>487.37+(x+54.64)*.365+5||z>463.9+(91.83-x)*.175+5)continue
  // Proyectar sobre las dos paralelas interiores, conservando el gradiente transversal.
  function muestra(r){
   let u=x,v=z
   for(let j=0;j<3;j++){
    const f=Math.max(0,r-(v-frente(u))*.913)
    u+=f*.408;v+=f*.913
    const l=Math.max(0,r-(lateral(v)-u)*.888)
    u-=l*.888;v+=l*.461
   }
   return A.suelo(u,v)
  }
  const h=muestra(6),g=Math.max(-.025,Math.min(.025,(muestra(10)-h)/4))
  const t=Math.max(0,Math.min(1,(6-d)/3)),w=t*t*(3-2*t) 
  set(x,z,A.suelo(x,z)*(1-w)+w*(h+(d-6)*g))
 }
 // Enlace al estribo. Conservar la rasante independiente de la bóveda.
 const enlace=A.suelo(-51,489)
 for(const z of [483,486,489])set(-57,z,enlace-.06)
 // Retorno hacia los edificios. No invadir el entrante de la esquina de 140.9.
 const costa=[[91.83,463.9],[98.95,462.65],[141.45,455.25],[140.9,451.4],[178.12,444.72],[181.65,448.37]]
 for(let x=93;x<=183;x+=3)for(let z=441;z<=468;z+=3){
  let dist=Infinity
  for(let i=1;i<costa.length;i++){
   const [u,v]=costa[i-1],[r,s]=costa[i],a=r-u,b=s-v
   const t=Math.max(0,Math.min(1,((x-u)*a+(z-v)*b)/(a*a+b*b)))
   dist=Math.min(dist,Math.hypot(x-u-t*a,z-v-t*b))
  }
  if(dist>5)continue
  const borde=x<141?463.9-(x-91.83)*.1745:451.4-(x-140.9)*.1795
  const h=A.suelo(x,borde+6),actual=A.suelo(x,z)
  if(actual<h-.09)set(x,z,h-.025)
 }
}
