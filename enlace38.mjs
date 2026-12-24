// Progresivas de las polilíneas simuladas, en metros. Límites comprobados
// por audit/enlace38.test.mjs. El ramal se recorre en ambos sentidos.
export function arbitrar(bus,maniobra,retorno){
 if(!bus)return {}
 const s=bus.s
 const zona=s<55||s>=375
 const solicita=s>=375&&s<=405&&!maniobra
 // Un vehículo que ya ha rebasado la línea debe poder despejar el cruce.
 const despejado=!retorno.some(a=>a.s>243.1&&a.s<281)
 return {
  cerrado:zona,
  limiteBus:s<=405&&(maniobra||solicita&&!despejado)?405:Infinity,
  ceder:solicita||s>405&&s<441,
  titular:maniobra?'muelle':zona?'L1':null
 }
}
