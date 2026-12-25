// Movimiento continuo de vecinos y vehículos. La simulación avanza a 20 pasos por segundo; antes se dibujaba la última
// posición calculada y todo el mundo se movía a saltos de 50 ms, fuera cual fuera el ritmo de imagen. Ahora se dibuja un
// punto intermedio entre los dos últimos pasos. No cambia ninguna decisión de la simulación. Módulo puro, con pruebas.
const SALTO=2.2          // metros en un paso: más que eso es un traslado (salir de un portal, cargar), no un movimiento
const corto=a=>Math.atan2(Math.sin(a),Math.cos(a))
export function crearSuave(){
 const P=new WeakMap(),V=new WeakMap();let alfa=1
 return {
  /** Fracción del paso en curso ya transcurrida, 0..1 */
  set alfa(v){alfa=v<0?0:v>1?1:v},get alfa(){return alfa},
  /** Se llama justo antes de cada paso de simulación. */
  antes(gente,autos=[]){
   for(const n of gente){const p=n.a.punto;let e=P.get(n);if(!e)P.set(n,e={x:0,y:0,z:0,g:0,o:{x:0,y:0,z:0}});e.x=p.x;e.y=p.y;e.z=p.z;e.g=n.giro||0}
   for(const a of autos){if(!a?.p)continue;let e=V.get(a);if(!e)V.set(a,e={s:0,via:null,x:0,y:0,z:0});e.s=a.s;e.via=a.via;e.x=a.p.x;e.y=a.p.y;e.z=a.p.z;if(a.peaton?.a?.punto)this.antes([a.peaton])}
  },
  /** Posición y giro de un vecino en este fotograma. Devuelve un objeto propio de cada vecino: no se crea nada. */
  persona(n){
   const p=n.a.punto,e=P.get(n);if(!e)return {p,giro:n.giro||0}
   const dx=p.x-e.x,dy=p.y-e.y,dz=p.z-e.z
   if(dx*dx+dz*dz>SALTO*SALTO||alfa>=1){e.o.x=p.x;e.o.y=p.y;e.o.z=p.z;e.giro=n.giro||0}
   else{e.o.x=e.x+dx*alfa;e.o.y=e.y+dy*alfa;e.o.z=e.z+dz*alfa;e.giro=e.g+corto((n.giro||0)-e.g)*alfa}
   e.p=e.o;return e
  },
  /** Ejecuta f con el vehículo colocado en su punto intermedio y lo deja como estaba. */
  vehiculo(a,f){
   const e=V.get(a),ds=e?a.s-e.s:0
   if(!e||e.via!==a.via||!a.via||alfa>=1||Math.abs(ds)>SALTO*1.6||!ds)return f(a)
   const s=a.s,p=a.p;a.s=e.s+ds*alfa;a.p=a.via.en(a.s)
   try{return f(a)}finally{a.s=s;a.p=p}
  }
 }
}
