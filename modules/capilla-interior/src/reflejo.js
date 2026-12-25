// Entorno de reflejos de los metales del interior. Aparte de carga35.js para no arrastrar el interior anterior.
import {DataTexture, EquirectangularReflectionMapping, LinearFilter} from 'three'
// El oro y la plata del GLB tienen metalicidad 1 y, por tanto, no
// reciben luz difusa. Proporcionarles un entorno de iluminación interior
// evita que reflejen negro entre los reflejos directos. Sin alterar albedo,
// policromía ni el entorno de la ciudad. Una textura común para los tres GLB.
let reflejo
export function entorno(){
  if(reflejo)return reflejo
  const w=128,h=64,datos=new Uint8Array(w*h*4)
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const lat=Math.PI*((j+.5)/h-.5),lon=2*Math.PI*(i+.5)/w
    const altura=Math.sin(lat)
    const lateral=Math.abs(Math.cos(lon)*Math.cos(lat))
    const rebote=.26+.12*altura+.6*Math.pow(lateral,22)
    const offset=(j*w+i)*4
    datos.set([255*rebote,227*rebote,194*rebote,255],offset)
  }
  reflejo=new DataTexture(datos,w,h)
  reflejo.mapping=EquirectangularReflectionMapping
  reflejo.magFilter=reflejo.minFilter=LinearFilter
  reflejo.needsUpdate=true
  return reflejo
}

