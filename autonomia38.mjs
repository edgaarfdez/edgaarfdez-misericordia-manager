// Índice de huellas reutilizable. Se insertan en todas las celdas que
// toca el rectángulo con holgura. La prueba final sigue siendo orientada.
const clave=(x,z)=>Math.floor(x/8)+4096*Math.floor(z/8)
export function obstaculos(){
 const m=new Map(),grupos=[],todos=[],poses=new WeakMap()
 let usados=0
 function iniciar(){
  m.clear();usados=0;todos.length=0
 }
 function incluir(car){
  if(!car?.p||!Number.isFinite(car.s)||!Number.isFinite(car.p.x)||!Number.isFinite(car.p.z)||
    Math.max(Math.abs(car.p.x),Math.abs(car.p.z))>1e6||!car.via?.en)return false
  const {p,tipo}=car
  let b=poses.get(car)
  if(!b||b.tipo!==tipo){
   const ligera=['moto','bicicleta','ciclomotor'].includes(tipo),bus=tipo==='autobús'
   const largo=bus?5.4:ligera?1.44:2.79,ancho=bus?1.57:ligera?.7:1.2
   b={car,tipo,largo,ancho,r:Math.hypot(largo,ancho)+.2,s:NaN,via:null,x:0,z:0}
   poses.set(car,b)
  }
  todos.push(b)
  const r=b.r
  for(let i=Math.floor((p.x-r)/8);i<=Math.floor((p.x+r)/8);i++)
   for(let j=Math.floor((p.z-r)/8);j<=Math.floor((p.z+r)/8);j++){
    const k=i+4096*j
    let a=m.get(k)
    if(!a){a=grupos[usados++]??=[];a.length=0;m.set(k,a)}
    a.push(b)
   }
 }
 const vacio=[]
 function en(x,z){
  const lista=m.get(clave(x,z))
  if(!lista)return vacio
  for(const b of lista){
   const {s,via}=b.car
   if(b.s===s&&b.via===via)continue
   const u=via.en(s-.75),v=via.en(s+.75),d=Math.hypot(v.x-u.x,v.z-u.z)||1
   b.s=s;b.via=via;b.x=(v.x-u.x)/d;b.z=(v.z-u.z)/d
  }
  return lista
 }
 return {iniciar,incluir,todos,en}
}
export function registrar(n,t,metricas,causa,accion){
 const evento={id:n.id,t,nodo:n.nodo,meta:n.meta,causa,accion,x:n.a.punto.x,z:n.a.punto.z}
 const cola=metricas.causas??=[]
 if(cola.length>=128)cola.shift()
 cola.push(evento)
 n.incidencia=evento
}
export function seguimiento(n,t,metricas){
 const e=n.incidencia
 if(!e)return
 if(Math.hypot(n.a.punto.x-e.x,n.a.punto.z-e.z)<.65&&n.fase==='viaje'&&n.nodo===e.nodo)return
 e.resolucion=n.fase==='viaje'?'avance':n.fase
 e.segundos=t-e.t
 metricas.resueltas=(metricas.resueltas||0)+1
 metricas.maxRecuperacion=Math.max(metricas.maxRecuperacion||0,e.segundos)
 n.incidencia=null
}
// Preferencias estables según tramo horario, distancia y necesidad social.
export function agenda(n,h,locales,distancia){
 const minuto=h*60-(n.id*17%51)
 const comida=minuto>=840&&minuto<935
 const tarde=minuto>=970&&minuto<1160
 const compra=minuto>=555&&minuto<790
 const vuelta=minuto>=1200&&minuto<1320
 if(vuelta&&n.hogar&&n.rol!=='turista')return 'casa'
 if(comida&&n.necesidades.Saciedad<74&&n.hogar)return 'casa'
 if(compra&&n.necesidades.Saciedad<82&&locales.some(p=>p.tipo==='mercado'))return 'mercado'
 if(tarde&&n.necesidades.Social<64&&distancia<180)return 'plaza'
 return null
}
