import {entrada} from './museo.mjs'
import datos from '../comercios39.json' with {type:'json'}
const grupos={pharmacy:'farmacia',bank:'oficina',insurance:'oficina',restaurant:'restaurante',bar:'bar',pub:'bar',cafe:'café',bakery:'panadería',pastry:'panadería',supermarket:'súper'}
export {horarios,acceso} from './permisos.mjs'
const marcas=['Bruma','O Candil','Mar de Lúa','A Cunca','Salseiro','Lume','O Miradoiro','Faro','Area','Orballo','Linde','A Dorna','Xabre','Nacar','Ronsel','A Vela','Serea','Solpor','A Fiestra','Albor']
export const locales=datos.map(([,tipo,,x,,z,nx,nz],i)=>{
 const uso=grupos[tipo]||'tienda',nombre=uso[0].toUpperCase()+uso.slice(1)+' '+marcas[i%20]+' '+(1+Math.floor(i/20))
 return {id:'local'+i,uso,nombre,x:x+nx*.8,z:z+nz*.8,nx,nz,radio:2.55}
})
export function destinos(puntos,casas,u){
 const sitios={'capilla-puerta':['capilla','Capilla de la Misericordia'],'cine-entrada':['cine','Cine Arume'],'ceip-puerta':['colegio','Colegio · Aula abierta'],'aulas-puerta':['colegio','Aulas del paseo'],'ies-porton':['colegio','Instituto · Formación'],'estacion-acceso':['estación','Estación de autobuses'],'estacion-cafeteria':['café','Café Billete'],'supermercado-acceso':['súper','Súper A Cesta']}
 const lista=puntos.filter(p=>sitios[p.id]).map(p=>({...p,x:p.x??0,radio:p.radio||2.6,uso:sitios[p.id][0],nombre:sitios[p.id][1]}))
 if(puntos.some(p=>p.id==='capilla-puerta'))lista.push({...entrada})
 for(const p of casas)if(p.capacidad){
  const mia=u.hogar===p.id
  lista.push({id:'c'+p.id,uso:mia?'casa':'privado',nombre:mia?'Mi vivienda':'Vivienda privada',x:p.x,z:p.z,nx:-Math.sin(p.a)*p.signo,nz:Math.cos(p.a)*p.signo,q:p.q,residentes:p.residentes,radio:mia?3:1.55})
 }
 return lista.concat(locales)
}
export function limites(tipo){
 if(tipo==='museo')return {ancho:4.6,fondo:5.1,inicio:4.2,min:-7.35,topes:[[0,3.15,1.3,.46],[-2.85,0,.91,1.58],[2.85,0,.91,1.58],[0,-2.36,.45,.45],[0,-5.7,.1,1.95],[-2.35,-6.5,1.28,.5],[2.4,-6.5,1.2,.52],[-4,-3.8,.85,.1],[0,-3.8,1.44,.1],[4,-3.8,.85,.1]]}
 if(tipo==='capilla')return {ancho:2.52,fondo:7.7,inicio:5.7,min:-.55,topes:[[-1.85,3.35,1.3,3],[1.85,3.35,1.3,3]]}
 if(['casa','privado'].includes(tipo))return {ancho:3.58,fondo:2.2,inicio:1.64,x:2.23,min:-2.1,topes:[[-2.82,-.83,1,1.44],[.33,1.65,1.27,.47],[.1,-.55,.93,.56],[1.91,-2,1.45,.49],[3.46,.75,.53,.98]]}
 return {ancho:4.15,fondo:3.6,inicio:1.75,min:-3.35,topes:[[0,-1.7,2.1,2],[-3,0,.72,1.38],[3,0,.73,1.4]]}
}
export function mover(p,l,dx,dz){
 const libre=(x,z)=>Math.abs(x)<=l.ancho&&z>=l.min&&z<=l.fondo&&!l.topes.some(([a,b,w,h])=>Math.abs(x-a)<w+.22&&Math.abs(z-b)<h+.22)
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.1))
 for(let i=0;i<n;i++){
  if(libre(p.x+dx/n,p.z))p.x+=dx/n
  if(libre(p.x,p.z+dz/n))p.z+=dz/n
 }
}
