import {aUTM} from './altimetria_nucleo.mjs'
import {distanciaTramo} from './atlas31.mjs'
// Delimitación visual conservadora de sedimento expuesto en PNOA-MA.
// Referencia de lectura 1000 x 916 px sobre el mismo BBOX de costa368.py.
// No inferir profundidades del canal a partir de retornos sobre agua.
const bancos=[
 [[65,786],[54,719],[80,552],[93,490],[128,433],[183,410],[241,372],[315,414],[393,450],[463,484],[470,523],[523,529],[483,643],[440,724],[338,788],[202,810],[140,810]],
 [[425,427],[433,346],[406,258],[420,209],[464,147],[492,119],[504,150],[489,261],[507,410],[478,457]],
 [[580,346],[588,260],[607,247],[624,258],[604,342]],
 [[259,902],[279,851],[380,807],[482,761],[492,851],[467,896]]
]
export function sedimento(x,z,altitud){
 const [e,n]=aUTM(x,z),u=(e-612600)*1000/955,v=(4835835-n)*1000/955
 for(const p of bancos){
  let dentro=false,d=20
  for(let i=0;i<p.length;i++){
   const a=p[i],b=p[(i+1)%p.length]
   if((v<a[1])!==(v<b[1])&&u<a[0]+(b[0]-a[0])*(v-a[1])/(b[1]-a[1]))dentro=!dentro
   d=Math.min(d,distanciaTramo(u,v,a,b))
  }
  if(dentro){
   const h=altitud(x,z)
   if(h>=0&&h<1.12)return (h+.18)*Math.min(1,d/12)-.18
  }
 }
 return -.18
}
// Escenarios visuales en metros REDNAP. No son un pronóstico de mareas.
export const nivel368=(modo,min)=>modo==='alta'?1.15:modo==='baja'?-.025:.5625+.5875*Math.sin(min*Math.PI/372.5)
