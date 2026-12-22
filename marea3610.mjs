// Modelo escénico semidiurno. Sin fase astronómica local ni datum hidrográfico.
export function nivel(min,modo='auto'){
 if(modo==='alta')return 1.035
 if(modo==='baja')return .09
 if(modo==='media')return .5625
 return .5625+.36*Math.cos(2*Math.PI*min/745.236)+.1125*Math.cos(2*Math.PI*min/720)
}
export function transicion(actual,objetivo,dt){
 return actual+(objetivo-actual)*(-Math.expm1(-Math.min(.1,dt)*1.6))
}
