// Conducción del turismo del jugador: modelo de bicicleta sobre el plano X/Z (Y arriba).
// Sin geometría ni three.js: quien conduce entrega choca(x,z,rumbo) y aquí solo se decide el movimiento.
// rumbo 0 mira a +z; con ese rumbo la derecha del conductor es -x, así que girar a la derecha resta rumbo.
export const COCHE=Object.freeze({
 largo:4.08,ancho:1.64,batalla:2.55,
 vmax:13.9,vatras:4,          // 50 km/h hacia delante, 14 km/h marcha atrás
 motor:4.2,pedal:8.5,mano:6.5,rodadura:.7,aire:.004,
 giro:.52,vgiro:2.6,lateral:6  // ángulo máximo de rueda, rapidez del volante y aceleración lateral admitida
})
export const crearCoche=({x,z,rumbo=0,y=0})=>({x,y,z,rumbo,v:0,volante:0,freno:false,atras:false})
const hacia=(v,meta,paso)=>v<meta?Math.min(meta,v+paso):Math.max(meta,v-paso)

export function huella(x,z,rumbo,margen=0){
 const s=Math.sin(rumbo),c=Math.cos(rumbo),a=COCHE.ancho/2-margen,l=COCHE.largo/2-margen,p=[]
 const pon=(d,f)=>p.push([x+s*f-c*d,z+c*f+s*d])   // d: a la derecha; f: hacia delante
 for(let i=0;i<=10;i++){const f=-l+i*l/5;pon(a,f);pon(-a,f)}
 for(const d of [-a/2,0,a/2]){pon(d,l);pon(d,-l)}
 return p
}

export function conducir(c,{avance=0,giro=0,mano=false}={},dt,choca){
 let golpe=null
 const pasos=Math.max(1,Math.ceil(dt*COCHE.vmax/.12)),h=dt/pasos
 for(let i=0;i<pasos;i++){
  const contra=avance*c.v<0
  c.freno=contra;c.atras=!mano&&!contra&&avance<0&&c.v<=0
  if(mano)c.v=hacia(c.v,0,(COCHE.mano+COCHE.rodadura)*h)
  else if(contra)c.v=hacia(c.v,0,COCHE.pedal*Math.abs(avance)*h)
  else if(avance>0)c.v=Math.min(COCHE.vmax,c.v+COCHE.motor*avance*(1-.55*c.v/COCHE.vmax)*h)
  else if(avance<0)c.v=Math.max(-COCHE.vatras,c.v+COCHE.motor*.6*avance*h)
  else c.v=hacia(c.v,0,(COCHE.rodadura+COCHE.aire*c.v*c.v)*h)
  // Cuanto más deprisa, menos se cierra la rueda: así no hay giros imposibles
  const tope=Math.min(COCHE.giro,Math.atan(COCHE.lateral*COCHE.batalla/Math.max(1,c.v*c.v)))
  c.volante=hacia(c.volante,Math.max(-1,Math.min(1,giro))*tope,COCHE.vgiro*h)
  if(!c.v)continue
  const rumbo=c.rumbo-c.v/COCHE.batalla*Math.tan(c.volante)*h,medio=(c.rumbo+rumbo)/2
  const x=c.x+Math.sin(medio)*c.v*h,z=c.z+Math.cos(medio)*c.v*h
  // choca puede devolver sí/no o cuántos puntos tocan: un coche ya solapado puede salir, pero no hundirse más
  const n=+(choca?.(x,z,rumbo)??0),antes=n?+choca(c.x,c.z,c.rumbo):0
  if(n>antes){
   const rx=c.x+Math.sin(c.rumbo)*c.v*h,rz=c.z+Math.cos(c.rumbo)*c.v*h
   if(+choca(rx,rz,c.rumbo)<=antes){c.x=rx;c.z=rz;continue}   // el giro rozaba: sigue recto
   if(Math.abs(c.v)>.8)golpe={fuerza:Math.abs(c.v)}
   c.v=0;break
  }
  c.x=x;c.z=z;c.rumbo=rumbo
 }
 return {golpe}
}
