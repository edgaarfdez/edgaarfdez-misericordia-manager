import * as T from 'three'
import {expositores,ubicacion,museo} from './museo.mjs'
import {acceso} from './permisos.mjs'
const laton=0xd6ac60,nogal=0x613829,marfil=0xf5ebd7,granate=0x712238,pizarra=0x183a40
export function construirCasa(scene,pieza,modelo,estado,u,j,lim){
 const caja=(...args)=>pieza(scene,...args)
 for(let i=0;i<32;i++)caja(i%2?0xa57a52:0xb18961,0,-.055,-7.55+i*.42,9.8,.11,.418)
 caja(marfil,0,2,-7.76,10,4,.2)
 for(const lado of [-1,1]){
  const x=lado*4.86
  caja(marfil,x,2,-1,.19,4,13.7);caja(nogal,x*.975,.42,-1,.1,.84,13.7);caja(laton,x*.968,.9,-1,.07,.07,13.7)
  for(const z of [-6,-2.8,0,2.8,5.4]){
   caja(nogal,x*.96,1.96,z,.26,3.98,.22);caja(laton,x*.948,3.48,z,.32,.11,.34)
  }
  for(const z of [-1.22,1.22]){
   caja(laton,x*.966,2.06,z,.13,1.95,1.72);caja(granate,x*.95,2.06,z,.09,1.82,1.58)
   caja(laton,x*.93,2.1,z,.05,1.13,.07);caja(laton,x*.93,2.33,z,.05,.07,.68)
  }
  const a=lado*2.35
  caja(nogal,a,.41,-6.5,2.5,.82,1);caja(laton,a,.84,-6.5,2.64,.045,1.08)
  caja(0xf7edd7,a-.5,.893,-6.4,.51,.035,.43);caja(pizarra,a+.55,1.1,-6.66,.68,.39,.09)
  for(let i=0;i<15;i++)caja([granate,pizarra,nogal][i%3],a-1.6+i*.22,1.55,-7.51,.19,.56+.1*(i%2),.34)
  caja(nogal,a,1.2,-7.49,3.8,.11,.44)
  const zona=lado<0?'despacho':'reserva'
  if(acceso(museo,j,u,zona)){
   lim.topes.push([a,-3.8,.95,.1]);caja(nogal,a,1.23,-3.8,1.8,2.46,.18)
  }
  caja(pizarra,a,2.96,-3.8,2.02,.92,.16);caja(laton,a,2.5,-3.8,2.04,.05,.2)
 }
 for(const [x,w] of [[-4,.85],[0,1.44],[4,.85]])caja(pizarra,x,1.83,-3.8,2*w,3.66,.2)
 caja(pizarra,0,1.8,-5.78,.2,3.6,3.96)
 caja(pizarra,0,.47,3.15,2.6,.94,.92);caja(laton,0,.97,3.15,2.75,.06,1)
 for(let i=-6;i<=6;i++)caja(nogal,i*.19,.45,3.625,.07,.85,.045)
 for(let i=-3;i<=3;i++){
  const z=i*1.85
  caja(nogal,0,3.83,z,9.72,.26,.23)
  for(const x of [-2.9,2.9])caja(0xffdf96,x,3.63,z,1.55,.09,.19)
 }
 const piezas=[]
 for(const [id,x,z] of expositores){
  const cruz=id==='cruz-guia',w=cruz?.85:1.75,d=cruz?.82:3.1
  caja(nogal,x,.13,z,w,.26,d);caja(laton,x,.28,z,w+.03,.045,d+.03)
  const g=representacion(id,modelo,pieza)
  g.position.set(x,cruz?.32:-.56,z);if(!cruz)g.scale.setScalar(.64)
  scene.add(g);piezas.push([id,g]);caja(marfil,x,.46,z+d/2,.67,.26,.045)
 }
 const actualizar=()=>{for(const [id,g] of piezas)g.visible=ubicacion(estado(),id)?.lugar==='museo'}
 actualizar()
 return actualizar
}
export function representacion(id,modelo,pieza){
 const g=new T.Group();g.name=id
 if(id==='cruz-guia'){
  pieza(g,laton,0,1.19,0,.082,2.38,.082);pieza(g,laton,0,1.92,0,.97,.081,.082)
 }else{
  if(modelo){const copia=modelo.clone();copia.position.set(0,0,0);copia.rotation.set(0,0,0);copia.visible=true;g.add(copia)}
  else pieza(g,nogal,0,1.45,0,1.27,.25,2.4)
  pieza(g,id==='trono-ecce'?granate:pizarra,0,1.26,0,1.23,.18,2.39)
 }
 return g
}
