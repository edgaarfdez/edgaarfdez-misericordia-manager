// IK analítica de dos huesos (pierna o brazo) con vector de polo.
import * as T from 'three'
export function dosHuesos(raiz,objetivo,polo,a,b){
 const eje=objetivo.clone().sub(raiz),d=T.MathUtils.clamp(eje.length(),Math.abs(a-b)+1e-4,a+b-1e-4);eje.normalize()
 const lado=polo.clone().sub(raiz);lado.addScaledVector(eje,-lado.dot(eje)).normalize()
 const cos=(a*a+d*d-b*b)/(2*a*d),medio=raiz.clone().addScaledVector(eje,a*cos).addScaledVector(lado,a*Math.sqrt(1-cos*cos))
 return {medio,punta:raiz.clone().addScaledVector(eje,d)}
}
if(process.argv[1]===import.meta.filename){
 const V=(...v)=>new T.Vector3(...v),r=V(0,1,0),k=dosHuesos(r,V(0,.15,.1),V(0,.5,1),.45,.43)
 const e=Math.max(Math.abs(k.medio.distanceTo(r)-.45),Math.abs(k.medio.distanceTo(k.punta)-.43))
 if(e>1e-6||k.medio.z<=0)throw Error(e);const lejos=dosHuesos(r,V(0,-5,0),V(0,0,1),.45,.43)
 if(lejos.punta.distanceTo(r)>.88)throw Error('estira');console.log('OK error',e.toExponential(1),'rodilla adelante, sin estirar')
}
