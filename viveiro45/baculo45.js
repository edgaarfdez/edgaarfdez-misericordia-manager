// Semáforo de báculo del acceso sur al puente (Street View, ago 2026, solo consulta): poste a la derecha del que viene de la villa,
// brazo curvo sobre la calzada con la cabeza en la punta y otra repetida a media altura en el poste. Certeza A en forma y lado; medidas ±20 cm.
import * as T from 'three'
const LUZ={ROJO:0xff1c14,AMBAR:0xffa412,VERDE:0x14ffa0}
export const BACULO={x:-52.25,z:302.04,y:-1.353,giro:-.1425,alto:6.1,vuelo:3.7}
export function baculo45(semaforos){
 const {x,z,y,giro,alto,vuelo}=BACULO,g=new T.Group();g.name='Baculo45';g.position.set(x,y,z);g.rotation.y=giro
 const poste=new T.MeshStandardMaterial({color:0x4d4a35,roughness:.55,metalness:.55}),caja=new T.MeshStandardMaterial({color:0x15181a,roughness:.6}),visera=new T.MeshStandardMaterial({color:0x0c0e0f,roughness:.8,side:T.DoubleSide})
 const c=new T.CatmullRomCurve3([[0,0,0],[0,1.5,0],[0,3.5,0],[-.12,4.5,0],[-.62,5.45,0],[-1.6,alto-.12,0],[-vuelo+.2,alto,0]].map(p=>new T.Vector3(...p)))
 g.add(new T.Mesh(new T.TubeGeometry(c,40,.062,10),poste));const pie=new T.Mesh(new T.CylinderGeometry(.095,.11,1.1,12),poste);pie.position.y=.55;g.add(pie)
 const cabeza=(X,Y,e,brazo)=>{const h=new T.Group();h.position.set(X,Y,brazo?.02:.14);g.add(h)
  const b=new T.Mesh(new T.BoxGeometry(.32*e,.96*e,.2),caja);h.add(b);if(brazo){const p=new T.Mesh(new T.BoxGeometry(.5,1.16,.03),caja);p.position.z=-.1;h.add(p)}
  Object.entries(LUZ).forEach(([k,color],i)=>{const Y=(1-i)*.3*e,v=new T.Mesh(new T.CylinderGeometry(.125*e,.125*e,.16,16,1,true,Math.PI*.5,Math.PI),visera);v.rotation.x=Math.PI/2;v.rotation.y=Math.PI;v.position.set(0,Y,.17);h.add(v)
   const f=new T.Mesh(new T.CircleGeometry(.1*e,18),new T.MeshStandardMaterial({color:new T.Color(color).multiplyScalar(.16),roughness:.4}));f.position.set(0,Y,.104);h.add(f)
   const o=new T.Mesh(new T.CircleGeometry(.1*e,18),new T.MeshBasicMaterial({color,toneMapped:false}));o.position.set(0,Y,.109);o.visible=false;o.userData.noColision=true;h.add(o);semaforos.push({o,c:k,peaton:false})})}
 cabeza(-vuelo,alto-.42,1,true);cabeza(0,2.75,.72,false)
 g.traverse(o=>{if(o.isMesh&&!o.material.isMeshBasicMaterial)o.castShadow=true});g.updateMatrixWorld(true);return g
}
