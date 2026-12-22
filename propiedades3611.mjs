// Capacidad conservadora por superficie estimada, sin atribuir usos reales.
export const domicilio='204520319'
export function preparar(p){
 p.residentes=[]
 if(['204520320','204520318'].includes(p.id)){p.uso='nave';p.capacidad=0;return p}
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
