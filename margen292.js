// Sección de marina14. El trasdós coincide con la costa, sin invadir el asfalto.
// El inglete es común a ambos paños. No duplicar las caras en los quiebros.
export function margen(b,p){
 const inicio=p.findIndex(([x,z])=>x===-164.94&&z===44.05)
 const fin=p.findIndex(([x,z])=>x===-63.92&&z===310.4)
 if(inicio<0||fin<=inicio)return ()=>false
 const puntos=p.slice(inicio,fin+1)
 const arranque=p.findIndex(([x,z])=>x===-39.5&&z===135.17)-inicio
 const [x0,z0]=puntos.at(-2),[x1,z1]=puntos.at(-1)
 puntos.splice(-1,0,...[299,309].map(z=>[x0+(x1-x0)*(z-z0)/(z1-z0),z]))
 const normales=puntos.slice(1).map(([u,v],i)=>{
  const [x,z]=puntos[i],l=Math.hypot(u-x,v-z)
  return [(z-v)/l,(u-x)/l]
 })
 // Prolongación del pavimento de viarioP0 hasta la sección de ponte14.
 const ancho=i=>i<arranque?0:1.52+(.10*Math.min(1,Math.max(0,(puntos[i][1]-299)/10)))
 const secciones=puntos.map(([x,z],i)=>{
  const [a,c]=normales[i-1]??normales[0],[d,e]=normales[i]??normales.at(-1)
  const k=1+a*d+c*e
  const pie=-4.5,w=ancho(i)
  const y=.078+.12*Math.max(0,Math.min(1,(z-299)/10))
  if(w)return [[0,pie],[w+.41,pie],[w+.41,y],[w+.56,y],[w+.56,y+.32],[w,y+.32],[w,y],[0,y]].map(([r,h])=>
   [x+r*(a+d)/k,h,z+r*(c+e)/k])
  return [[0,pie],[.41,pie],[.41,-.12],[.56,-.12],[.56,.20],[0,.20]].map(([r,h])=>
   [x+r*(a+d)/k,h,z+r*(c+e)/k])
 })
 for(let i=1;i<secciones.length;i++){
  const a=secciones[i-1],c=secciones[i]
  if(a.length!==c.length){
   // La acera arranca en el quiebro del paseo. Cerrar el testero.
   const d=a.map((_,j)=>[0,.41,.41,.56,.56,0][j]).map((r,j)=>{
    const t=r/(ancho(i)+.56)
    return [c[0][0]+t*(c[4][0]-c[0][0]),a[j][1],c[0][2]+t*(c[4][2]-c[0][2])]
   })
   for(let j=0;j<6;j++)b.quad(a[j],a[(j+1)%6],d[(j+1)%6],d[j],j<2?0x928977:0xc6bda8)
   continue
  }
  for(let j=0;j<a.length;j++){
   const k=(j+1)%a.length
   b.quad(a[j],a[k],c[k],c[j],j<2?0x928977:j===6?0xc2baa9:j===5?0x837668:0xc6bda8)
  }
 }
 // Remate en cuña hasta el primer poste de la balaustrada del tablero.
 const final=secciones.at(-1),pie=final[5],borde=final[4]
 const ax=-64.6359,az=309.2701
 if(Math.hypot(ax-pie[0],az-pie[2])<2.8){
  const c=[ax,.518,az],d=[ax-.47,.518,az-.06],abajo=q=>[q[0],.198,q[2]]
  b.quad(pie,borde,d,c,0xc6bda8)
  b.quad(abajo(pie),pie,c,abajo(c),0x928977)
  b.quad(abajo(borde),borde,d,abajo(d),0x928977)
 }
 for(const s of [secciones[0],secciones[arranque],secciones.at(-1)]){
  if(s.length===8){
   b.quad(s[0],s[1],s[2],s[7],0x928977)
   b.quad(s[6],s[3],s[4],s[5],0xc6bda8)
   continue
  }
  b.quad(s[0],s[1],s[2],[s[0][0],-.12,s[0][2]],0x928977)
  b.quad([s[0][0],-.12,s[0][2]],s[3],s[4],s[5],0xc6bda8)
 }
 return i=>i>inicio&&i<=fin
}
