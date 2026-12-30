// Capacidad conservadora por superficie estimada, sin atribuir usos reales.
// Vivienda del presidente: la casa blanca situada a la izquierda de la capilla de la Misericordia, junto a las naves (Edgar, 30-12-2026).
// Hasta la 0.44 era la casa de la cuña (204520319). El edificio no tiene ficha catastral en city.json: lleva un número interno.
export const domicilio='9045000001'
export const VILLA={id:domicilio,p0:[-25.05,-.61],p1:[-14.35,3.66],puerta:[-19.66,1.54],porton:[-26.25,10.85],a:Math.atan2(4.27,10.7),area:121}
const ANTERIOR='204520319'
export function preparar(p){
 p.residentes=[]
 if(['204520320','204520318'].includes(p.id)){p.uso='nave';p.capacidad=0;return p}
 if(p.id===ANTERIOR){p.uso='vivienda';p.capacidad=0;return p}
 p.uso=p.id===domicilio?'vivienda del jugador':'vivienda'
 p.capacidad=p.id===domicilio?1:Math.max(2,Math.min(6,Math.floor(p.area/32)||3))
 if(p.id===domicilio)p.residentes.push(0)
 return p
}
export function ocupar(p,n){
 if(!p||p.residentes.length>=p.capacidad)throw Error('Sin plaza residencial '+n.id)
 p.residentes.push(n.id)
 n.hogar=p.id;n.casa=p.q.id;n.familia??='F-'+n.id
}
