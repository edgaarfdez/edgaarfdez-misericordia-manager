// Bordillos virtuales del paso 396237307. Esperar en los nodos de acera,
// un enlace ANTES de la primera posición compartida con vehículos.
export const oeste='calle:-59935:302480',este='calle:-56463:303057'
export function sentido(origen,destino){
 if(origen==='calle:-61500:302340'&&destino===oeste)return 1
 if(origen==='calle:-54557:303493'&&destino===este)return -1
 return 0
}
export function calzada(id){return id===oeste||id===este||id.startsWith('costa368:cruce:')}
