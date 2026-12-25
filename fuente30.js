// C6. Huellas OSM de city.json. Estación y cubierta de la dársena identificadas
// por la fotografía de la Xunta de Galicia de 20/07/2020, noticia 107208.
// La foto muestra vidrio, estructura metálica gris, dos bandas acristaladas,
// lucernario y marquesina. Alturas, módulos, luces y perfiles son aproximaciones.
import city from './city.json' with {type:'json'}
const vidrio=0x456473,marco=0x33474e,metal=0xa7afb3,blanco=0xe6e5df
function borde(b,a,c){
 const dx=c[0]-a[0],dz=c[1]-a[1],L=Math.hypot(dx,dz),ang=Math.atan2(dz,dx)
 const punto=(s,y,r=0)=>[a[0]+(dx*s-dz*r)/L,y,a[1]+(dz*s+dx*r)/L]
 const pieza=(s,y,r,w,h,d,k)=>b.block(...punto(s,y,r),w,h,d,k,ang)
 return {L,punto,pieza}
}
export function estacion30(b,id,p,fine){
 if(id!=='151347026'&&id!=='768383852')return false
 const marquesina=id==='768383852',h=marquesina?5.15:7.55
 // Cubierta plana sobre la huella no convexa. Los faldones genéricos con
 // centroide exterior atravesaban la terminal y cerraban la dársena.
 b.flat(p,()=>h,marquesina?0xa9b1b8:0x858f97)
 if(marquesina)b.flat(p,()=>h-.24,0x69757d)
 for(let i=0;i<p.length;i++){
  const a=p[i],c=p[(i+1)%p.length],{L,punto,pieza}=borde(b,a,c)
  const cara=(y,Y,k)=>b.quad(punto(0,y),punto(L,y),punto(L,Y),punto(0,Y),k)
  if(marquesina){
   cara(h-.24,h,0x666f75)
   if(i!==3&&i!==4)continue
   const n=Math.max(1,Math.round(L/7))
   for(let j=0;j<n;j++){
    const s=L*(j+.5)/n
    pieza(s,-.4,-5.75,.26,h+.16,.26,marco)
    pieza(s,h-.48,-3.15,.22,.24,6.1,marco)
    if(fine){
     pieza(s,-.4,-5.75,.42,1.08,.42,metal)
     pieza(s,h-.55,-3,.12,.07,5.9,blanco)
    }
   }
   continue
  }
  cara(-.45,.54,0x858580)
  cara(.54,h-.45,vidrio)
  cara(h-.45,h,marco)
  pieza(L/2,3.54,0,L,.54,.11,blanco)
  pieza(L/2,6.83,0,L,.32,.13,metal)
  const n=Math.max(1,Math.round(L/(fine?2.45:5)))
  for(let j=0;j<n;j++)pieza(j*L/n,.42,0,.115,h-.42,.14,marco)
  if(fine)for(const y of [1.32,2.77,4.87,6.2])pieza(L/2,y,0,L,.065,.09,marco)
 }
 if(marquesina)return true
 // Galería superior. Eje paralelo al frente largo, limitado al cuerpo principal.
 const {L,punto,pieza}=borde(b,p[0],p[1])
 const u=L*.18,v=L*.83,r=-7.55,R=2.8
 pieza((u+v)/2,h,r,v-u,.82,R*2,vidrio)
 const arco=(s,i)=>punto(s,h+.82+1.35*Math.sin(i*Math.PI/12),r+R*Math.cos(i*Math.PI/12))
 for(let i=0;i<12;i++){
  b.quad(arco(u,i),arco(v,i),arco(v,i+1),arco(u,i+1),i%2?0x94a9b0:0xa7b7bb)
  for(const s of [u,v])b.tri(punto(s,h+.82,r),arco(s,i),arco(s,i+1),vidrio)
 }
 return true
}
// Pavimento continuo en la plaza OSM 192053756, con el nivel del itinerario
// peatonal contiguo. Se respeta la superposición de aceras ya recortadas.
export function fuente30(b){
 const plaza=city.zones.find(([id])=>id==='192053756')[2]
 b.flat(plaza,z=>(z-540)*.08+.05,0xcdbb9e)
}
