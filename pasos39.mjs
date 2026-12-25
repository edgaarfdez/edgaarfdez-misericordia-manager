// Trabajo largo repartido en turnos. Un generador cede con `yield`; aquí se decide cuándo soltar el hilo de verdad.
//  agotar(gen)          lo termina de una vez (pruebas en Node, exportadores y código que espera un resultado inmediato)
//  porPasos(gen,plazo)  lo termina sin retener el hilo más de `plazo` ms seguidos entre dos cesiones
const espera=[]
let canal
// Un mensaje abre siempre una tarea nueva: entre medias entran los clics y el dibujo de la interfaz
const turno=()=>new Promise(r=>{
 if(typeof window==='undefined'||typeof MessageChannel==='undefined')return setTimeout(r)   // en Node un canal abierto impediría terminar
 if(!canal){canal=new MessageChannel();canal.port1.onmessage=()=>espera.shift()?.()}
 espera.push(r);canal.port2.postMessage(0)})
let desde=0
export async function cede(plazo=8){if(performance.now()-desde>=plazo){await turno();desde=performance.now()}}
export function agotar(g){let r;do r=g.next();while(!r.done);return r.value}
export async function porPasos(g,plazo=8){let r;for(;;){r=g.next();if(r.done)return r.value;await cede(plazo)}}
