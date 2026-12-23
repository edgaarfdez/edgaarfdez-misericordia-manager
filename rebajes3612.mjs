import gis from './ribeira14.json' with {type:'json'}
// Vados de la batería interior. Mantener el bordillo perimetral y las isletas.
export function rebaje(x,z){
 if(z<447||z>500||x<0||x>85)return false
 return gis.lines.some(([a,b,t])=>{
  const u=Math.cos(t),v=Math.sin(t)
  const d=(a-x)*u+(b-z)*v,l=(x-a)*v-(z-b)*u
  return d>1&&d<5&&l>=-7&&l<=12
 })
}
export function vado(p,i){
 return rebaje((p[i]+p[i+2]+p[i+4])/3000,(p[i+1]+p[i+3]+p[i+5])/3000)
}
