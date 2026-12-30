// Techo de la capilla: bóveda pintada de la nave (dos tramos), bóveda de sillería de la cabecera y cúpula con sus ocho lienzos.
// Los lienzos (atribuidos a Camilo Díaz Baliño, 1916–1917) son las fotografías originales rectificadas, sin retoque de contenido. El archivo
// es privado: si no va en el juego, los paños salen lisos y marcados como pendientes. Nada se genera ni se inventa.
import * as T from 'three'
import TX from './texturas45.json' with {type:'json'}
import {CX} from './datos45.mjs'
export const CUPULA={x:.06,z:-4.62,r:3.3,y:8.33,flecha:1.12}
const A=3.35,Y0=4.88,ALTO=3.24,N=3,cap=(t,n)=>Math.max(0,1-Math.abs(t)**n)**(1/n)
const imagen=(src,srgb=true)=>{if(typeof Image==='undefined'||typeof document==='undefined')return null;const t=new T.TextureLoader().load(src);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
function malla(nombre,mat,P,U,I){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals()
 const m=new T.Mesh(g,mat);m.name=nombre;m.castShadow=true;m.receiveShadow=true;return m}
const rejilla=(nu,nv,f,vuelta=false)=>{const P=[],U=[],I=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const q=f(i/nu,j/nv);P.push(q[0],q[1],q[2]);U.push(q[3],q[4])}
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;vuelta?I.push(a,c,b,b,c,d):I.push(a,b,c,b,d,c)}return [P,U,I]}
// Panel vertical con contorno y huecos. eje 'z': plano z=k mirando a signo; eje 'x': plano x=k
function panel(nombre,mat,eje,k,signo,cont,huecos=[],e=.25){
 const s=new T.Shape(cont.map(p=>new T.Vector2(...p)));for(const h of huecos)s.holes.push(new T.Path(h.map(p=>new T.Vector2(...p))))
 const g=new T.ShapeGeometry(s),p=g.attributes.position,u=g.attributes.uv,I=g.index
 for(let i=0;i<p.count;i++){const a=p.getX(i),y=p.getY(i);u.setXY(i,a*e,y*e);eje==='z'?p.setXYZ(i,a,y,k):p.setXYZ(i,k,y,a)}
 if((eje==='z')!==(signo>0))for(let i=0;i<I.count;i+=3){const t=I.getX(i+1);I.setX(i+1,I.getX(i+2));I.setX(i+2,t)}
 g.computeVertexNormals();const m=new T.Mesh(g,mat);m.name=nombre;m.castShadow=m.receiveShadow=true;return m}
const arco=(c,r,y,a0,a1,n=28)=>Array.from({length:n+1},(_,i)=>{const t=a0+(a1-a0)*i/n;return [c+r*Math.cos(t),y+r*Math.sin(t)]})
const rect=(x,y,w,h)=>[[x-w/2,y],[x+w/2,y],[x+w/2,y+h],[x-w/2,y+h]]
const medio=(x,y,w,h)=>[[x-w/2,y],[x+w/2,y],...arco(x,w/2,y+h-w/2,0,Math.PI,12)]
export function techo45(lienzos){
 const g=new T.Group();g.name='Techo45'
 const M=(o)=>new T.MeshStandardMaterial({roughness:.92,metalness:0,side:T.DoubleSide,...o})
 const pintura=M({map:imagen(TX.boveda)}),piedra=M({map:imagen(TX.silleria)}),cal=M({color:0xe3dfd4}),luz=new T.MeshBasicMaterial({color:0xf4f2ea});luz.name='Ventana45'
 if(piedra.map)piedra.map.wrapS=piedra.map.wrapT=T.RepeatWrapping
 // Dos tramos: cañón rebajado con lunetos laterales
 const tramos=[[.24,3.99,0],[4.73,8.42,1]]
 const alto=(u,v)=>{const l=1.62+1.58*(1-Math.abs(u))**.85;return Math.max(ALTO*cap(u,N),l*cap(v,2.5))}
 for(const [z0,z1,k] of tramos){
  const c=(z0+z1)/2,b=(z1-z0)/2
  g.add(malla('Boveda45_'+(k+1),pintura,...rejilla(56,40,(s,t)=>{const u=Math.sin((s-.5)*Math.PI),v=t*2-1;return [CX+u*A,Y0+alto(u*.9995,v*.9995),c+v*b,1-(u+1)/2,1-(k+t)/2]})))
  // Muros de los lunetos: los del Evangelio llevan ventana
  for(const l of [-1,1]){
   const w=l<0?rect(c-.05,Y0+.1,1.2,1.12):null,cont=[[z0,Y0-.02],[z1,Y0-.02],...Array.from({length:25},(_,i)=>{const v=1-i/12;return [c+v*b,Y0+Math.max(.0,1.64*cap(v,2.5))]})]
   g.add(panel('Luneto45',cal,'x',CX+l*(A-.012),-l,cont,w?[w]:[]))
   if(w){const m=panel('Vidriera45',luz,'x',CX+l*(A+.35),-l,w);m.castShadow=false;g.add(m)
    const [p,q]=[w[0],w[2]],P=[],U=[],I=[];[[p,[q[0],p[1]]],[[q[0],p[1]],q],[q,[p[0],q[1]]],[[p[0],q[1]],p]].forEach(([a,d],i)=>{for(const [e,f] of [[a,0],[d,0],[d,1],[a,1]]){P.push(CX+l*(A-.012+f*.37),e[1],e[0]);U.push(e[0]*.25,f*.1)}I.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3)});g.add(malla('Derrame45',piedra,P,U,I))}
  }
 }
 // Hastial sobre el coro, con la ventana de la fachada, y muro del arco triunfal
 const curva=(m=0)=>Array.from({length:41},(_,i)=>{const u=1-i/20;return [CX+u*A,Y0+ALTO*cap(u,N)+m]})
 const vf=rect(CX,5.35,1.0,1.45);g.add(panel('Hastial45',cal,'z',8.385,-1,[[CX-A,Y0-.02],[CX+A,Y0-.02],...curva(.03)],[vf]));{const m=panel('Vidriera45',luz,'z',8.75,-1,vf);m.castShadow=false;g.add(m)}
 const hueco=[...arco(CX,2.86,4.96,0,Math.PI,36)];for(const [z,s,mat] of [[.262,1,piedra],[-1.03,-1,piedra]])g.add(panel('Arco45',mat,'z',z,s,s>0?[[CX-A,Y0-.02],[CX-2.86,Y0-.02],...hueco.slice().reverse(),[CX+2.86,Y0-.02],[CX+A,Y0-.02],...curva(.03)]:[[-3.72,5.02],[CX-2.86,5.02],...hueco.slice().reverse(),[CX+2.86,5.02],[3.8,5.02],...arco(.04,3.74,5.05,0,Math.PI,30).map(([x,y])=>[x,5.05+(y-5.05)*.84])]))
 // Cabecera: pechinas de sillería entre los muros y el anillo
 const {x:cx,z:cz,r:R,y:YA,flecha:F}=CUPULA,W=[-3.7,3.8,-8.24,-1.03],mx=(W[0]+W[1])/2,mz=(W[2]+W[3])/2,ax=(W[1]-W[0])/2,az=(W[3]-W[2])/2
 const formero=t=>5.04+3.02*Math.sqrt(Math.max(0,1-t*t))
 g.add(malla('Pechinas45',piedra,...rejilla(192,14,(s,t)=>{
  const a=s*Math.PI*2,dx=Math.cos(a),dz=Math.sin(a),k=Math.min(ax/Math.max(1e-6,Math.abs(dx)),az/Math.max(1e-6,Math.abs(dz))),bx=mx+dx*k,bz=mz+dz*k
  const h=k*Math.abs(dx)>ax-1e-4?formero((bz-mz)/az):formero((bx-mx)/ax),px=cx+dx*R,pz=cz+dz*R,q=Math.sin(t*Math.PI/2),y=YA-(YA-h)*(1-Math.cos(t*Math.PI/2))
  return [px+(bx-px)*q,y,pz+(bz-pz)*q,s*6,(YA-y+q*Math.hypot(bx-px,bz-pz))*.25]},true)))
 const muro=(e,k,s,a,b,h=[])=>g.add(panel('Formero45',piedra,e,k,s,[[a,5.0],[b,5.0],...Array.from({length:31},(_,i)=>{const t=1-i/15;return [(a+b)/2+t*(b-a)/2,formero(t)+.02]})],h))
 muro('z',W[2]+.01,1,W[0],W[1]);muro('x',W[1]-.01,-1,W[2],W[3]);const vp=medio(-4.3,5.35,.8,1.6);muro('x',W[0]+.01,1,W[2],W[3],[vp]);{const m=panel('Vidriera45',luz,'x',W[0]-.4,1,vp);m.castShadow=false;g.add(m)}
 // Cúpula: casquete muy rebajado. Mapa en planta, con el altar arriba: visto desde abajo, la derecha es el Evangelio (−x)
 const RC=(R*R+F*F)/(2*F),RT=R*3.22/3.18,RI=R*1.006
 const mat=M({color:lienzos?0xffffff:0x9fc4a4,roughness:.8});mat.name='Cupula45'
 g.add(malla('Cupula45',mat,...rejilla(128,28,(s,t)=>{const a=s*Math.PI*2,r=RI*Math.sqrt(t),x=r*Math.cos(a),z=r*Math.sin(a);return [cx+x,YA+Math.sqrt(Math.max(0,RC*RC-r*r))-(RC-F),cz+z,.5-x/RT/2,.5-z/RT/2]},true)))
 g.userData={lienzos:!!lienzos,pendiente:lienzos?'Tramo tapado por los rayos del retablo (1,8 % del disco)':'Ocho lienzos, medallón e inscripción',materiales:[pintura,piedra,cal,mat],luz}
 if(lienzos&&typeof document!=='undefined'){const url=URL.createObjectURL(new Blob([lienzos],{type:'image/webp'})),t=new T.TextureLoader().load(url,()=>URL.revokeObjectURL(url));t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;mat.map=t}
 return g
}
