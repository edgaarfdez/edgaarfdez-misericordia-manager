// La L1 por dentro mientras dura el trayecto: autobús B01 de la flota Nueva Generación sobre el recorrido que ya usa la línea.
// Es una vista del viaje del presidente: no ocupa la calzada ni cambia el servicio.
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {equipar} from '../grafico/global.js'
import {HACER} from '../personajes/02-viveiro-humano/juego/utiles.js'
import {VIAJE,VIAJE_FIN,velocidadBus,metrosBus} from './guion46.mjs'
import * as paquete from './bus46.bin.js'
let modelo
const leer=()=>modelo??=(async()=>{await MeshoptDecoder.ready;const b=await paquete.leer(),g=(await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(b.slice().buffer,'')).scene
 g.traverse(o=>{if(!o.isMesh)return;o.userData.noColision=true;const m=o.material;if(/^VIDRIO/.test(m.name)){m.transparent=true;m.opacity=m.name==='VIDRIO_OSCURO'?.55:.16;m.depthWrite=false;m.roughness=.08}else{o.castShadow=false;o.receiveShadow=true;m.side=T.DoubleSide;m.emissive.copy(m.color).multiplyScalar(.16)}equipar(m)});return g})().catch(e=>{modelo=null;throw e})
const DE_PIE=[.02,.40,1.9,0],SUBIDA=[-.30,.40,2.75,0],ASIENTO=[.94,.42,1.54,0]
const lim=(v,a,b)=>Math.min(b,Math.max(a,v)),v=new T.Vector3()
/** linea: servicioBus de trafico35. i: parada de origen (0 estación, 1 muelle). */
export async function crearViaje({grupo,linea,i,jugador:J,dormido=()=>false,fundido}){
 const g=new T.Group(),m=await leer(),L=linea.bus.via.largo;g.name='Bus46';g.add(m)
 let medio=0,d=1e9;for(let s=0;s<L;s+=1){const p=linea.bus.via.en(s),q=Math.hypot(p.x-133,p.z-458.89);if(q<d){d=q;medio=s}}
 const ini=i?medio:0,fin=i?L:medio,corte=metrosBus(0,11),resto=metrosBus(11,VIAJE_FIN)   // a mitad del trayecto se salta el tramo intermedio
 const barra=HACER.boli();barra.clear();const met=new T.MeshStandardMaterial({color:0xd8a21c,roughness:.4}),tubo=new T.Mesh(new T.CylinderGeometry(.017,.017,1.92,12),equipar(met)),caja=(w,h,p,c)=>new T.Mesh(new T.BoxGeometry(w,h,p),equipar(new T.MeshStandardMaterial({color:c,roughness:.5})))
 const poste=new T.Group(),valida=new T.Group(),boton=new T.Group();poste.add(tubo);const cv=caja(.11,.19,.07,0x20262c),pant=caja(.075,.055,.004,0x5fae8a);pant.position.set(0,.03,-.037);valida.add(cv,pant);const cb=caja(.05,.085,.035,0x9c2b30),bb=caja(.028,.028,.012,0xf2ead8);bb.position.z=-.022;boton.add(cb,bb)
 const hueco=new T.Group();hueco.add(poste,valida,boton);g.add(hueco);grupo.add(g)
 let t=0,s=ini,k=-1,sitio=SUBIDA,yaw0=null,salto=false,tarjeta=null,vista=null
 const sit=(q,clip)=>{sitio=q;hueco.position.set(q[0],q[1],q[2]);const f=J.R.fichas,b=clip==='asiento'?null:clip==='validar_billete'?f.validar_billete.contacto:clip==='pulsar_parada'?f.pulsar_parada.contacto:f.autobus_frenazo.barra;poste.visible=!!b;valida.visible=clip==='validar_billete';boton.visible=clip==='pulsar_parada';if(!b)return;poste.position.set(b[0],.96,b[2]+(valida.visible||boton.visible?.075:0));valida.position.set(b[0],b[1],b[2]+.02);boton.position.set(b[0],b[1],b[2]+.03)}
 const clipAsiento=()=>dormido()?'autobus_dormido':'autobus_sentado'
 function pon(n){k=n;const c=VIAJE[k][1];const q=c==='validar_billete'?SUBIDA:c==='asiento'?ASIENTO:DE_PIE;sit(q,c);if(c==='asiento')vista=-.95;else if(k===0||c==='pulsar_parada')vista=2.75;const clip=c==='asiento'?clipAsiento():c;J.pon(clip,{prioridad:'forzado',fundido:k===0||c==='asiento'||c==='pulsar_parada'?0:.3});tarjeta?.removeFromParent();tarjeta=null;if(c==='validar_billete'){tarjeta=HACER.billete();J.malla.getObjectByName('ancla_mano_r')?.add(tarjeta)}}
 return {grupo:g,get t(){return t},get clip(){return J.nombre},get p(){return g.position},get acabado(){return t>=VIAJE_FIN},
  paso(dt){
   t=Math.min(VIAJE_FIN,t+dt)
   if(t>10.6&&t<11.3||t>19.1&&t<19.8)fundido?.(1-Math.min(1,Math.abs(t-(t<15?11:19.5))/.35));else fundido?.(0)
   if(t>=11&&!salto){salto=true;s=Math.max(ini+corte,fin-resto)}
   s=Math.min(fin,s+velocidadBus(t)*dt)
   while(k+1<VIAJE.length&&t>=VIAJE[k+1][0])pon(k+1)
   if(VIAJE[k][1]==='asiento'){const c=clipAsiento();if(J.nombre!==c)J.pon(c,{prioridad:'forzado',fundido:.8})}
   const q=linea.pose(s,0,0),r=g.rotation.y,a=(velocidadBus(t+.05)-velocidadBus(t-.05))/.1,u=linea.bus.via.en(s-2.6),w=linea.bus.via.en(s+2.6)
   g.position.set(q.x,q.y-.05,q.z);g.rotation.set(-Math.atan2(w.y-u.y,5.2)+a*.004,q.g,Math.sin(t*2.1)*.0025*Math.min(1,velocidadBus(t)/4),'YXZ')
   const gira=yaw0===null?0:Math.atan2(Math.sin(q.g-yaw0),Math.cos(q.g-yaw0));yaw0=q.g;g.updateMatrixWorld(true);return Math.abs(gira)>.5?0:gira},
  /** Giro de cámara que pide un cambio de sitio, una sola vez. */
  get encuadre(){const q=vista;vista=null;return q===null?null:g.rotation.y+q},
  /** Sitio del viajero en el mundo. */
  sitio(o){o.position.copy(g.localToWorld(v.set(sitio[0],sitio[1],sitio[2])));o.rotation.y=g.rotation.y+sitio[3];return o},
  /** Cámara dentro del habitáculo: detrás del viajero sin salirse de las paredes. */
  camara(yaw,pitch,ojo,mira){const alto=VIAJE[k]?.[1]==='asiento'?1.12:1.5,r=yaw-g.rotation.y,e=lim(pitch,-.4,.7);mira.set(sitio[0],sitio[1]+alto,sitio[2]);let R=2.1;const dx=Math.sin(r)*Math.cos(e),dy=Math.sin(e),dz=Math.cos(r)*Math.cos(e)
   for(const [p,q,a,b] of [[mira.x,dx,-1.0,1.0],[mira.y,dy,.75,2.42],[mira.z,dz,-4.7,4.5]])if(Math.abs(q)>1e-4)R=Math.min(R,Math.max(.25,((q>0?b:a)-p)/q))
   ojo.set(mira.x+dx*R,mira.y+dy*R,mira.z+dz*R);mira.x-=dx*4;mira.y-=dy*4;mira.z-=dz*4;g.localToWorld(ojo);g.localToWorld(mira)},
  destruir(){tarjeta?.removeFromParent();fundido?.(0);g.remove(m);g.removeFromParent()}}
}
