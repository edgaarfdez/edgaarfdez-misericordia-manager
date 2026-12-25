// Tramos ya cartografiados. Seleccionar fachadas por distancia a ejes y
// perímetro de la Praza, sin rectificar la planta de OSM ni la de Catastro.
import mapa from './city.json' with {type:'json'}
const ejes=new Set(['104364736','414777300','902673923','91248154','190507973'])
const tramos=mapa.roads.filter(([id])=>ejes.has(id)).flatMap(([, ,ancho,p])=>
 p.slice(1).map(([x,z],i)=>{
  const [a,b]=p[i],u=x-a,v=z-b
  return {a,b,u,v,q:u*u+v*v,r:ancho/2}
 }))
export function fachadaCentro(x,z){
 if(x< -230.08||x> -22||z<500||z>606)return false
 return tramos.some(({a,b,u,v,q,r})=>{
  const t=q?Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/q)):0
  return (x-a-u*t)**2+(z-b-v*t)**2<(r+4)**2
 })
}

// Pasamanos laterales cerrados. No cambiar el vuelo de los balcones del inventario.
export function retorno(pt,b,l,bw,y,d,color){
 const centro=(d+.12)/2
 for(const signo of [-1,1]){
  const x=l+signo*(bw/2-.022)
  b.quad(pt(x,y,.12),pt(x,y,d),pt(x,y+.046,d),pt(x,y+.046,.12),color)
  for(const z of [centro,d-.05]){
   b.quad(pt(x,y-.8,z-.022),pt(x,y-.8,z+.022),pt(x,y,z+.022),pt(x,y,z-.022),color)
  }
 }
}

// Cerrar los vidrios de retorno sobre las caras ya existentes de la galería.
export function lateralGaleria(pt,b,L,y,step,wood,glass){
 for(const l of [.045,L-.045]){
  const panel=(a,z,w,h,color)=>b.quad(pt(l,z,a),pt(l,z,a+w),pt(l,z+h,a+w),pt(l,z+h,a),color)
  panel(.09,y+.42,.48,step-.77,glass)
  for(const dy of [.92,step-1.04]){
   const x=l<.05?l-.007:l+.007
   b.quad(pt(x,y+dy,.085),pt(x,y+dy,.58),pt(x,y+dy+.079,.58),pt(x,y+dy+.079,.085),wood)
  }
 }
}

// La malla de praza15.json ya está cortada por juntas (lousas.json).
// Variar el tono dentro de una misma losa siempre de forma coherente.
const piedra=[0xc4bdac,0xccc6b9,0xcac1b1,0xc1baad,0xd1c9b9,0xc5c0b5]
export function losa(v,i,j){
 if(j===2)return 0x938d80
 const x=(v[i]+v[i+2]+v[i+4])/3000,z=(v[i+1]+v[i+3]+v[i+5])/3000
 const a=Math.floor((x+40.8)/1.6),c=Math.floor((z-547.38)/1.22)
 return piedra[Math.abs((a*97)^(c*31))%piedra.length]
}
