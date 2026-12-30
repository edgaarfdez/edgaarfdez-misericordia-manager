// Cada acción tiene un centro y alcance en metros en la escena a la que pertenece.
const casa=[
 ['dormir','Dormir en la cama',-2.82,-.83,1.97],['sofá','Descansar en el sofá',.33,1.65,1.72],
 ['mesa','Mesa y despacho personal',.1,-.55,1.37],['aseo','Lavarse en el fregadero',2.68,-2,1.29],
 ['cocina','Preparar una ración',1.18,-2,1.32],['armario','Abrir el armario',3.46,.75,1.55]]
const capilla=[['rezar','Rezar ante el altar',0,-.55,2.4],['banco','Recogerse junto a los bancos',0,3.8,1.95]]
const local=[['caja','Atender el mostrador',0,0,1.95],['mesa','Usar la mesa o la silla',-3,0,2.04],['mesa','Usar la mesa o la silla',3,0,2.04]]
export function objeto(s){
 const tipo=s.l.uso,tienda=['panadería','súper','tienda','farmacia'].includes(tipo)
 const opciones=tipo==='museo'?museo:tipo==='capilla'?capilla:tipo==='casa'?casa:tipo==='privado'?[]:local
 const {x,z}=s.p
 let mejor=null,d=Infinity
 for(const [id,nombre,a,b,r] of opciones){
  const dist=Math.hypot(x-a,z-b)
  if(dist<r&&dist<d){
   mejor=tienda&&id==='mesa'?{id:'estante',nombre:'Mirar productos'}:{id,nombre:id==='caja'?'Hablar en el mostrador':nombre};d=dist
  }
 }
 return mejor
}
export function urbano(puntos,bancos,paradas){
 const objetos=puntos.filter(p=>['pergola','parque-juegos','muelle'].includes(p.id)).map(p=>({...p,nombre:p.id==='pergola'?'Descansar bajo la pérgola':p.id==='muelle'?'Fotografiar la ría':'Hacer ejercicio'}))
 bancos.forEach(([x,z,t],i)=>{if(i%3===1)objetos.push({id:'papelera',nombre:'Usar papelera',x:x+Math.cos(t)*1.6-Math.sin(t)*1.9,z:z+Math.sin(t)*1.6+Math.cos(t)*1.9,radio:1.55})})
 paradas.forEach(([x,z],i)=>objetos.push({id:'bus',i,nombre:'Parada L1 · '+(i?'Muelle':'Estación'),x,z,radio:5}))
 return objetos
}
const museo=[
 ['recepcion','Recepción · Museo y traslados',0,3.15,2.1],
 ['trono-ecce','Cartela · Ecce-Homo',-2.85,0,2.4],['trono-clemencia','Cartela · Clemencia',2.85,0,2.4],
 ['cruz-guia','Cartela · Cruz de guía',0,-2.36,1.52],
 ['despacho','Despacho de Presidencia',-2.35,-6.5,2.52],['reserva','Reserva · Conservación',2.4,-6.5,2.52]]
