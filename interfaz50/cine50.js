// Portada: planos reales de Viveiro tomados por el motor. Cada plano es un movimiento lento entre dos posiciones; el cambio se hace en negro.
// [ojo de salida, ojo de llegada, mira de salida, mira de llegada, campo de visión, hora]
export const PLANOS=[
 {n:'Puente de la Misericordia',a:[-156,21,372],b:[-144,18,386],m:[-42,6,478],w:[-43,6.5,482],fov:42,h:19.75},
 {n:'Capilla de la Misericordia',a:[11.5,2.3,27],b:[8.8,2.7,23.6],m:[-5,5,10],w:[-4.4,5.5,9.6],fov:46,h:20},
 {n:'Porta de Carlos V',a:[-79,3.5,498.5],b:[-75.5,3.8,501],m:[-64,7.6,516],w:[-64.6,8.2,516],fov:60,h:20.2},
 {n:'Praza Maior',a:[-73,11,558],b:[-69,13,561],m:[-42,8,580],w:[-41,7.6,581],fov:55,h:20.1},
 {n:'Viveiro y la ría',a:[46,42,372],b:[32,37,386],m:[-90,8,520],w:[-88,8,524],fov:44,h:20}]
const DURA=15000,CORTE=900,mezcla=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k)
export function crearCine({velo,rotulo,abre}){
 let i=0,t0=null,espera=0,oscuro=1,cartel=true,primero=false   // cartel: aún se ve el fotograma guardado; el primer plano funde con él, sin pasar por negro
 const pon=v=>{if(Math.abs(v-oscuro)>.004||v===0||v===1){if(v!==oscuro){oscuro=v;velo?.(v)}}}
 return {
  get plano(){return PLANOS[i]},total:PLANOS.length,
  /** Plano del instante t. pendiente: todavía se están levantando manzanas de la zona. */
  toma(t,{pendiente=false,reducido=false}={}){
   if(t0===null){t0=t;espera=t;rotulo?.(PLANOS[i].n)}
   // El plano no se descubre hasta que la zona está entera (con un tope, por si el equipo no llega)
   if(pendiente&&t-t0<9000&&oscuro>.99){t0=Math.max(t0,t-1);if(t-espera<9000)return this.pose(0,reducido)}
   const f=t-t0;if(cartel&&f>120){cartel=false;primero=true;abre?.()}
   if(!reducido&&f>DURA){i=(i+1)%PLANOS.length;t0=t;espera=t;primero=false;pon(1);rotulo?.(PLANOS[i].n);return this.pose(0,false)}
   pon(f<CORTE?(primero?0:1-f/CORTE):!reducido&&f>DURA-CORTE?(f-DURA+CORTE)/CORTE:0)
   return this.pose(reducido?.5:f/DURA,reducido)
  },
  pose(k){const p=PLANOS[i],s=k*k*(3-2*k)*.35+k*.65,o=mezcla(p.a,p.b,s),m=mezcla(p.m,p.w,s);return {ojo:{x:o[0],y:o[1],z:o[2],u:m[0],k:m[1],w:m[2],fov:p.fov},foco:{x:(o[0]+m[0])/2,z:(o[2]+m[2])/2,y:m[1],v:Math.max(60,Math.hypot(o[0]-m[0],o[2]-m[2])*1.15),a:Math.atan2(o[0]-m[0],o[2]-m[2]),elev:.5},hora:p.h}},
  ir(n){if(typeof n==='object'){PLANOS[0]=n;n=0}i=n%PLANOS.length;t0=null;oscuro=1},reinicia(){t0=null;oscuro=1;cartel=true;velo?.(1)}
 }
}
