// Punto de contacto entre la vista a pie y el dibujo de vecinos: escena35 consulta aquí si hay cuerpos con esqueleto.
export const enlace41={vecinos:null,x:0,z:0,radio:38,extra:[],gente:null,adelante:false,camara:null,alto:900,temperatura:17,pie:null}   // gente (0.48): todos los vecinos, también en la vista de gestión
// 0.44: público, visitantes de iglesias y acompañantes del cortejo (calle34) que a pie se dibujan con cuerpo articulado.
export function cuerpo44(n,p,giro,v){
 if(enlace41.gente){enlace41.extra.push([n,{x:p.x,y:p.y,z:p.z},giro,v]);return true}
 if(!enlace41.vecinos||Math.hypot(p.x-enlace41.x,p.z-enlace41.z)>enlace41.radio-2)return false
 enlace41.extra.push([n,{x:p.x,y:p.y,z:p.z},giro,v]);return true
}
