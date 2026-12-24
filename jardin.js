import {viejo41} from './mise41/ambito41'
import {anotarCopa} from './grafico/copas.mjs'
import {suelo} from './altimetria'
import * as T from 'three'

export function jardin(group,batch,local,rand,materialize){
 const b=batch({omite:viejo41}),slate=0x5c6066,walk=0xc6bfb1,grass=0x819251,paint=0xedece2,iron=0x343936
 const path=a=>Array.from({length:a.length/2},(_,i)=>local(a.slice(i*2,i*2+2)))

 function line(p,y,t,w,k){
  for(let i=1;i<p.length;i++){
   let [x,z]=p[i-1],[u,v]=p[i]
   b.block((x+u)/2,y,(z+v)/2,Math.hypot(u-x,v-z)+.03,t,w,k,Math.atan2(v-z,u-x))
  }
 }
 for(let [u,v] of [[152,464],[185,474],[55,628],[89,625],[388,644]]){
  for(let j=0;j<4;j++)line(path([u,v+j*.4,u+5,v+j*.4]),.49,.08,.096,0xa4784d)
  for(let j=0;j<3;j++)line(path([u,v,u+5,v]),.64+j*.14,.11,.08,0x92613b)
  for(let j of [1,4])line(path([u+j,v,u+j,v+1.4]),0,.49,.09,iron)
 }
 for(let a of [[10,443,25,576,77,640,130,658],[434,359,520,364,510,705],[352,586,351,618,417,619,425,475],[517,734,526,528,695,532],[439,373,430,665]]){
  const p=path(a)
  if(a.at(-2)===695){
   // Intersección de la directriz del patio con la cara interior del zócalo de ladrillo.
   const [x,z]=p.at(-2),[u,v]=p.at(-1),dx=u-x,dz=v-z
   const normal=(X,Z)=>(X-50.2)*17.33+(Z-152.66)*32.23
   const t=(-.13*Math.hypot(17.33,32.23)-normal(x,z))/(normal(u,v)-normal(x,z))
   p[p.length-1]=[x+t*dx,z+t*dz]
  }
  line(p,0,.81,.26,0xdbd3bc);line(p,.81,.1,.34,0xab9d80)
  for(let y of [1,1.71])line(p,y,.05,.05,iron)
  for(let i=1;i<p.length;i++){
   let [x,z]=p[i-1],[u,v]=p[i],n=Math.ceil(Math.hypot(u-x,v-z)/.31)
   for(let j=0;j<n;j++)b.block(x+(u-x)*j/n,.89,z+(v-z)*j/n,.036,.96,.036,iron)
  }
 }
 // La finca mantiene la huella de la villa. Las dos caras a la calle y a la capilla
 // siguen las alineaciones del inventario y se cierran con fábrica continua.
 const finca=path([195,609,176,633,212,671,233,678,267,638])
 function muro(P,h,t){
  for(let i=1;i<P.length;i++){
   const [x,z]=P[i-1],[u,v]=P[i],L=Math.hypot(u-x,v-z),a=Math.atan2(v-z,u-x)
   b.block((x+u)/2,-.34,(z+v)/2,L,h+.34,t,0xdbd3bc,a)
   b.block((x+u)/2,h,(z+v)/2,L,.085,t+.05,0xab9d80,a)
  }
 }
 muro(finca,1.71,.26)
 // No cruzar el fondo de saco 571714418. El muro termina por el lado del parque.
 muro([local([-8,426]),[13.85,-67.44],[15.4,-64.1],local([61,450]),local([187,478])],1.71,.26)
 // 0.25.0: se retiran las doce plazas oblicuas pintadas y sus ocho coches. Duplicaban la batería
 // perpendicular de viarioP0 (marcas de ribeira14.json), invadían el césped y la acera, y los coches
 // (girados 0,69 rad sobre plazas de 2,62 m) se atravesaban entre sí y con los de district.js.
 for(let [x,z] of path([550,416,536,595,521,705,286,407,125,410,655,691])){
  b.block(x,.03,z,.11,5.25,.11,iron);b.block(x,5.25,z,.67,.13,.59,0xebe4ce)
 }
 // Farolas antes situadas sobre el eje y el acceso de servicio. Anclaje al margen interior.
 for(const [x,z] of [[-13.84,84.14],[-4.2,56.15]]){
  b.block(x,-.12,z,.11,5.4,.11,iron);b.block(x,5.25,z,.67,.13,.59,0xebe4ce)
 }
 // 0.25.0: se retira el árbol [281,611] delante de la fachada de la capilla, a petición del usuario.
 // Árboles medidos por copas. Ramas y grupos de follaje con profundidad y luz.
 let cards=[],branches=[],shadows=[]
 function tree(x,z,R,H){
  shadows.push([x,z,R*1.6])
  branches.push([[x,0,z],[x,H*.61,z],R*.066])
  for(let i=0;i<10;i++){
   let a=i*2.4,r=R*(.31+.46*rand()),u=x+Math.sin(a)*r,v=z+Math.cos(a)*r,y=H*(.51+i*.041)
   branches.push([[x,H*(.22+i*.025),z],[u,y,v],R*.031])
   for(let j=0;j<11;j++){
    let t=j*2.4,k=rand()*.45*R
    cards.push([u+Math.sin(t)*k,y+(rand()-.49)*R*.77,v+Math.cos(t)*k,R*(.37+rand()*.44),a+j,(y/H-.5)])
   }
  }
 }
 for(let [u,v,r] of [[271,506,6.1],[291,412,4],[283,384,4],[280,344,4],[296,313,2.7],[361,482,3],[396,515,3],[396,485,3.8],[147,638,4.5],[88,663,3],[43,701,5],[6,642,4],[21,589,5],[12,504,4],[58,579,3],[493,678,4.6],[472,676,4.5],[544,412,5],[526,483,3],[523,534,3.7],[747,610,3.6],[686,618,2.6],[186,491,1.9],[379,649,1.6],[404,657,1.9],[202,475,2.5]]){const p=local([u,v]);if(!viejo41(...p))tree(...p,r,2.1+r*1.72)}
 let branch=new T.InstancedMesh(new T.CylinderGeometry(.42,1,1,7),new T.MeshLambertMaterial({color:0x594637}),branches.length),o=new T.Object3D()
 branches.forEach(([a,b,r],i)=>{
  let A=new T.Vector3(...a),B=new T.Vector3(...b)
  o.position.lerpVectors(A,B,.5);o.scale.set(r,A.distanceTo(B),r);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize());o.updateMatrix();branch.setMatrixAt(i,o.matrix)
 })
 branch.castShadow=true;group.add(branch)
 let c=document.createElement('canvas');c.width=c.height=128
 let ctx=c.getContext('2d')
 for(let i=0;i<375;i++){
  let t=i*2.39,r=rand()**.63*59
  ctx.fillStyle='hsl(80,10%,'+(56+rand()*43)+'%)';ctx.beginPath();ctx.ellipse(64+r*Math.cos(t),64+r*Math.sin(t),2.1,4.2,t,0,Math.PI*2);ctx.fill()
 }
 let leaves=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial(),cards.length) // solo consume la secuencia de azar original
 cards.forEach(([x,y,z,r,a,k],i)=>{
  o.position.set(x,y,z);o.rotation.set(-rand()*3,a,rand()*3);o.scale.setScalar(r);o.updateMatrix();leaves.setMatrixAt(i,o.matrix)
  leaves.setColorAt(i,new T.Color().setHSL(.21+rand()*.065,.29+rand()*.14,.09+k*.37+rand()*.085))
 })
 // 0.38: cada racimo de hojas pasa al follaje instanciado común, en su posición original
 for(let i=0;i<cards.length;i+=11){const l=cards.slice(i,i+11),m=k=>l.reduce((s,c)=>s+c[k],0)/l.length,x=m(0),z=m(2),r=Math.max(...l.map(c=>c[3]))*.86;anotarCopa(x,m(1)+suelo(x,z),z,r,r*.86,r,l[0][5]>.05?0x64813f:0x4c6a35)}
 let sh=document.createElement('canvas');sh.width=sh.height=96
 let cx=sh.getContext('2d'),gr=cx.createRadialGradient(48,48,0,48,48,48)
 gr.addColorStop(0,'#1c1c19aa');gr.addColorStop(1,'#191a1800');cx.fillStyle=gr;cx.fillRect(0,0,96,96)
 let shade=new T.InstancedMesh(new T.PlaneGeometry(2,2).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:new T.CanvasTexture(sh),transparent:true,depthWrite:false}),shadows.length)
 shadows.forEach(([x,z,r],i)=>{o.position.set(x,.12,z);o.rotation.set(0,0,0);o.scale.setScalar(r);o.updateMatrix();shade.setMatrixAt(i,o.matrix)})
 materialize(b,'Cierres y viario',0)
}
