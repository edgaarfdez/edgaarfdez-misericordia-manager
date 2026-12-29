import trazado from '../sectores/itinerario.json' with {type:'json'}

// Distancias en metros de la polilínea del juego. Índices operativos, no límites litúrgicos.
export const itinerarios={
 completo:['Viveiro · dos pasos',null],
 puente:['Puente · ida y vuelta',21],
 breve:['Práctica junto a la capilla',10]
}
function construir(fin){
 const pts=trazado.points
 const puntos=fin?pts.slice(0,fin+1).concat(pts.slice(0,fin).reverse()):pts
 const dist=[0]
 for(let i=1;i<puntos.length;i++)dist.push(dist[i-1]+Math.hypot(...puntos[i].map((x,k)=>x-puntos[i-1][k])))
 const cortes=fin?[0,5,9,fin,2*fin-9,2*fin-5,2*fin]:[0,16,30,49,62,67,79,puntos.length-1]
 const nombres=fin?['Salida','Formación','Ida','Retorno','Acceso','Recogida']:
 ['Capilla','Puente · ida','Fachada marítima','Casco histórico','Carlos V','Puente · vuelta','Regreso']
 const tramos=nombres.map((nombre,i)=>({nombre,desde:dist[cortes[i]],hasta:dist[cortes[i+1]]}))
 function en(m,lateral=0){
  m=Math.min(dist.at(-1),Math.max(0,m))
  // Los recorridos de práctica vuelven por la misma vía. Separa los sentidos
  // y redondea el giro para que el paso no pivote sobre la fila de delante.
  if(fin){
   const centro=dist[fin],radio=1.7,arco=radio*Math.PI/2,delta=m-centro
   if(Math.abs(delta)<=arco){
    const [x,z]=puntos[fin],[u,v]=puntos[fin-1],a=Math.atan2(x-u,z-v)
    const giro=a-(delta+arco)/radio
    return {x:x-Math.sin(a)*arco+Math.cos(giro)*(radio+lateral),
     z:z-Math.cos(a)*arco-Math.sin(giro)*(radio+lateral),a:giro}
   }
   lateral+=radio*Math.min(1,Math.max(0,(45-Math.abs(delta))/15))
  }
  let i=1
  while(i<dist.length-1&&dist[i]<m)i++
  const [x,z]=puntos[i-1],dx=puntos[i][0]-x,dz=puntos[i][1]-z
  const a=Math.atan2(dx,dz),u=(m-dist[i-1])/(dist[i]-dist[i-1])
  return {x:x+dx*u+Math.cos(a)*lateral,z:z+dz*u-Math.sin(a)*lateral,a}
 }
 return {en,tramos,largo:dist.at(-1),giro:fin?dist[fin]:null,puerta:fin?null:dist[64]}
}
export const rutas=Object.fromEntries(Object.entries(itinerarios).map(([k,[,fin]])=>[k,construir(fin)]))
