// Sección de marina14. El trasdós coincide con la costa, sin invadir el asfalto.
// El inglete es común a ambos paños. No duplicar las caras en los quiebros.
export function margen(b,p){
 const inicio=p.findIndex(([x,z])=>x===-164.94&&z===44.05)
 const fin=p.findIndex(([x,z])=>x===-63.92&&z===310.4)
 if(inicio<0||fin<=inicio)return ()=>false
 const puntos=p.slice(inicio,fin+1)
 const normales=puntos.slice(1).map(([u,v],i)=>{
  const [x,z]=puntos[i],l=Math.hypot(u-x,v-z)
  return [(z-v)/l,(u-x)/l]
 })
 const secciones=puntos.map(([x,z],i)=>{
  const [a,c]=normales[i-1]??normales[0],[d,e]=normales[i]??normales.at(-1)
  const k=1+a*d+c*e
  const pie=-4.5
  return [[0,pie],[.41,pie],[.41,-.12],[.56,-.12],[.56,.20],[0,.20]].map(([r,h])=>
   [x+r*(a+d)/k,h,z+r*(c+e)/k])
 })
 for(let i=1;i<secciones.length;i++){
  const a=secciones[i-1],c=secciones[i]
  for(let j=0;j<a.length;j++){
   const k=(j+1)%a.length
   b.quad(a[j],a[k],c[k],c[j],j<2?0x928977:j===5?0x837668:0xc6bda8)
  }
 }
 for(const s of [secciones[0],secciones.at(-1)]){
  b.quad(s[0],s[1],s[2],[s[0][0],-.12,s[0][2]],0x928977)
  b.quad([s[0][0],-.12,s[0][2]],s[3],s[4],s[5],0xc6bda8)
 }
 return i=>i>inicio&&i<=fin
}
