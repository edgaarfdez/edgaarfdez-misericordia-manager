// Monta la escena urbana real del juego con la capa de infraestructura encima. No toca el juego.
// node infraestructura-viaria/validacion/visor.mjs <raíz del juego> <salida.html> [--limpio]   (--limpio retira la pintura que se sustituye)
import {createRequire} from 'node:module'
import {writeFileSync,readFileSync,readdirSync} from 'node:fs'
import path from 'node:path'
const raiz=path.resolve(process.argv[2]||'.'),aq=path.resolve(import.meta.dirname,'..'),{build}=createRequire(raiz+'/package.json')('esbuild')
const cat=JSON.parse(readFileSync(aq+'/catalogo/infraestructura.json')),glb={}
for(const f of readdirSync(aq+'/glb').filter(f=>f.endsWith('.glb')))glb['glb/'+f]=readFileSync(`${aq}/glb/${f}`).toString('base64')
for(const f of readdirSync(aq+'/glb/kit').filter(f=>!f.includes('_LOD')))glb['glb/kit/'+f]=readFileSync(`${aq}/glb/kit/${f}`).toString('base64')
const src=`
import * as T from 'three'
import {urban} from './urban'
import {build} from './model'
import {pintarPasos} from './luz37.js'
import {suelo,transitable,adaptarEscena,rigidoHuella} from './altimetria'
import {infraestructura} from '${aq}/integracion/infraestructura.js'
const c=document.querySelector('canvas'),r=new T.WebGLRenderer({canvas:c,antialias:true,preserveDrawingBuffer:true})
r.outputColorSpace=T.SRGBColorSpace;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.shadowMap.autoUpdate=false
const s=new T.Scene();s.background=new T.Color(0xbfd3de)
const sky=new T.HemisphereLight(0xfffaff,0xd9c6ae,1.45),sun=new T.DirectionalLight(0xffe6c5,2.2)
sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-70,right:70,top:70,bottom:-70,near:-120,far:220});sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.05
s.add(sky,sun,sun.target)
const city=urban(s),groups=build(s)
const y0=rigidoHuella([[-10,-10],[10,-10],[10,10],[-10,10]],0,'media')
for(const [k,g] of Object.entries(groups))if(k!=='town'&&g?.isObject3D)g.userData.rigido=y0
for(const k of ['ceiling','Clemencia','nave','inside','ribs','grille','EcceHomo'])if(groups[k])groups[k].visible=false
adaptarEscena(s,T);pintarPasos(s,suelo)
const juego=s.children.filter(o=>!o.isLight)
const I=await infraestructura({catalogo:CAT,abrir:async u=>Uint8Array.from(atob(GLB[u]),c=>c.charCodeAt(0)).buffer});s.add(I.raiz)
for(const x of CAT.semaforos)for(const k of x.cabezas)I.estado(k.id,k.tipo==='semaforo_peaton'?'rojo':'verde')
window.foto=o=>{
 const [w,h]=o.tam||[1200,760];r.setPixelRatio(1);r.setSize(w,h,false);I.raiz.visible=o.capa!==false
 const cam=o.orto?new T.OrthographicCamera(-o.orto*w/h/2,o.orto*w/h/2,o.orto/2,-o.orto/2,-300,1500):new T.PerspectiveCamera(o.fov||55,w/h,.1,1500)
 const Y=(x,z,d)=>transitable(x,z).y+d,t=new T.Vector3(o.a[0],Y(o.a[0],o.a[1],o.mira??.6),o.a[1])
 cam.position.set(o.de[0],o.alt??Y(o.de[0],o.de[1],o.ojo??1.65),o.de[1])
 if(o.orto){cam.up.set(.93218,0,-.362);cam.position.set(o.a[0],300,o.a[1])}
 cam.lookAt(t);city.update(o.a[0],o.a[1],o.v||50,2,o.radio||90)
 sun.target.position.copy(t);sun.position.copy(t).add(new T.Vector3(-35,60,-30));r.shadowMap.needsUpdate=true;r.render(s,cam);return r.info.render
}
// Apoyo real: rayo vertical contra las mallas del juego en vértices de cada marca y en el pie de cada pieza
window.nombres=()=>{const l={};for(const o of juego)o.traverse(m=>{if(m.isMesh)l[m.name+"|"+m.visible+"|"+(m.isInstancedMesh?"I":"")]=(l[m.name+"|"+m.visible+"|"+(m.isInstancedMesh?"I":"")]??0)+(m.geometry.index?.count??m.geometry.attributes.position.count)/3});return l}
 // Índice de caras que miran hacia arriba (rejilla de 4 m)
 const suelos=()=>{const G=new Map(),A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3()
  for(const o of s.children)if(!o.isLight&&o!==I.raiz)o.traverseVisible(m=>{if(!m.isMesh||m.isInstancedMesh||/^(Vegetacion|Mobiliario)/.test(m.name))return
   const p=m.geometry.attributes.position,i=m.geometry.index,n=(i?i.count:p.count)/3,at=k=>i?i.getX(k):k
   for(let t=0;t<n;t++){A.fromBufferAttribute(p,at(t*3)).applyMatrix4(m.matrixWorld);B.fromBufferAttribute(p,at(t*3+1)).applyMatrix4(m.matrixWorld);C.fromBufferAttribute(p,at(t*3+2)).applyMatrix4(m.matrixWorld)
    const d=(B.x-A.x)*(C.z-A.z)-(B.z-A.z)*(C.x-A.x);if(Math.abs(d)<1e-7)continue
    const x0=Math.floor(Math.min(A.x,B.x,C.x)/4),x1=Math.floor(Math.max(A.x,B.x,C.x)/4),z0=Math.floor(Math.min(A.z,B.z,C.z)/4),z1=Math.floor(Math.max(A.z,B.z,C.z)/4)
    if((x1-x0)*(z1-z0)>2500)continue
    const q=[A.x,A.y,A.z,B.x,B.y,B.z,C.x,C.y,C.z,d,m.name]
    for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){const k=x*8192+z;let l=G.get(k);if(!l)G.set(k,l=[]);l.push(q)}}})
  return G}
 const mide=(G,x,y,z)=>{let r=null;for(const q of G.get(Math.floor(x/4)*8192+Math.floor(z/4))??[]){
   const u=((x-q[0])*(q[8]-q[2])-(z-q[2])*(q[6]-q[0]))/q[9],v=((q[3]-q[0])*(z-q[2])-(q[5]-q[2])*(x-q[0]))/q[9]
   if(u<-1e-4||v<-1e-4||u+v>1.0001)continue
   const h=q[1]+u*(q[4]-q[1])+v*(q[7]-q[1]);if(h>y+.3)continue
   if(!r||h>r[2])r=[+(y-h).toFixed(3),q[10],h]}
  return r&&r.slice(0,2)}
// Triángulos de pintura blanca a ras de suelo en la escena original (para inventariar los pasos que dibuja el juego)
window.pintura=()=>{const sal=[],col=new T.Color(),vis=new Set(),A=[0,1,2].map(()=>new T.Vector3())
 for(const c of CAT.cuadriculas){const [x,z]=c.centro;city.update(x,z,50,2,400);s.updateMatrixWorld(true)
  for(const o of s.children)if(!o.isLight&&o!==I.raiz)o.traverseVisible(m=>{if(!m.isMesh||m.isInstancedMesh||vis.has(m))return;vis.add(m)
   const p=m.geometry.attributes.position,q=m.geometry.attributes.color,i=m.geometry.index,n=(i?i.count:p.count)/3,at=k=>i?i.getX(k):k;if(!q)return
   for(let t=0;t<n;t++){const a=at(t*3);col.setRGB(q.getX(a),q.getY(a),q.getZ(a),T.LinearSRGBColorSpace);const h=col.getHex(T.SRGBColorSpace),r=h>>16,g=h>>8&255,b=h&255;if(Math.min(r,g,b)<205||r-b>40)continue
    A.forEach((v,j)=>v.fromBufferAttribute(p,at(t*3+j)).applyMatrix4(m.matrixWorld));const d=A[0].y-suelo(A[0].x,A[0].z);if(d<-.4||d>.4)continue
    const ar=Math.abs((A[1].x-A[0].x)*(A[2].z-A[0].z)-(A[1].z-A[0].z)*(A[2].x-A[0].x));if(ar<.002)continue
    sal.push(A.flatMap(v=>[+v.x.toFixed(3),+v.z.toFixed(3)]))}})}
 return sal}
// Cota de lo que dibuja el juego en una lista de [celda,x,y,z]
window.cotas=pts=>{const por={};pts.forEach((q,i)=>(por[q[0]]??=[]).push(i));const out=[]
 for(const l of Object.values(por)){const c=pts[l[0]];city.update(c[1],c[3],50,2,400);s.updateMatrixWorld(true);const G=suelos();for(const i of l){const [,x,y,z]=pts[i],h=mide(G,x,y,z);out[i]=h?+(y-h[0]).toFixed(4):null}}
 return out}
window.apoyos=()=>{
 const sal=[]
 for(const c of CAT.cuadriculas){
  const L=[];I.raiz.children.filter(g=>g.name==='Marcas_'+c.celda).forEach(g=>g.traverse(m=>{if(m.isMesh)L.push(m)}))
  const pz=[...CAT.semaforos.flatMap(s=>s.cabezas),...CAT.mobiliario.filter(q=>q.certeza!=='C'&&!q.ya_en_juego&&q.celda===c.celda)].filter(q=>q.celda===c.celda||!q.celda)
  if(!L.length&&!pz.length)continue
  let bb=new T.Box3();L.forEach(m=>bb.expandByObject(m));const k=bb.isEmpty()?new T.Vector3(...pz[0].juego):bb.getCenter(new T.Vector3())
  city.update(k.x,k.z,50,2,400);s.updateMatrixWorld(true);const l=suelos()
  for(const m of L){const p=m.geometry.attributes.position,i=m.geometry.index,n=i.count/3,paso=Math.max(1,Math.floor(n/260))
   for(let t=0;t<n;t+=paso){let x=0,y=0,z=0;for(let j=0;j<3;j++){const v=i.getX(t*3+j);x+=p.getX(v)/3;y+=p.getY(v)/3;z+=p.getZ(v)/3}
    const h=mide(l,x,y,z);sal.push([c.celda,m.name,+x.toFixed(2),+z.toFixed(2),...(h??[null,null])])}}
  for(const q of pz){if(q.celda&&q.celda!==c.celda)continue;const h=mide(l,q.juego[0],q.apoyo??q.juego[1]+.198,q.juego[2]);if(q.celda)sal.push([c.celda,q.id,q.juego[0],q.juego[2],...(h??[null,null])])}
 }
 return sal
}
// Línea de visión del conductor (ojo a 1,2 m) y del peatón (1,6 m) hasta cada cabeza semafórica
window.visibilidad=()=>{const R=new T.Raycaster(),sal=[]
 for(const S of CAT.semaforos){city.update(S.juego[0],S.juego[2],50,2,400);s.updateMatrixWorld(true)
  const l=[];for(const o of s.children)if(!o.isLight&&o!==I.raiz)o.traverseVisible(m=>{if(m.isMesh){if(!m.isInstancedMesh){m.geometry.computeBoundingSphere();m.geometry.computeBoundingBox()}l.push(m)}})
  for(const q of S.cabezas){const veh=q.tipo==='semaforo_vehiculo',D=veh?[8,15,25,40]:[S.id==='SF01'?9:12],f=new T.Vector3(Math.sin(q.giro),0,Math.cos(q.giro)),fin=new T.Vector3(q.juego[0],q.apoyo+q.altura_optica,q.juego[2]).addScaledVector(f,.35)
   const lat=veh?new T.Vector3(-f.z,0,f.x).multiplyScalar(-2.2):new T.Vector3()
   for(const d of D){const e=new T.Vector3(q.juego[0],0,q.juego[2]).addScaledVector(f,d).add(lat);e.y=suelo(e.x,e.z)+(veh?1.26:1.76)
    const v=fin.clone().sub(e);R.set(e,v.clone().normalize());R.far=v.length()-.05;const h=R.intersectObjects(l,false)[0];sal.push([q.id,d,h?'tapado por '+(h.object.name||'malla sin nombre')+' a '+h.distance.toFixed(1)+' m':'visible'])}}}
 return sal}
window.listo=true`
const {retirarPintura,retirarPinturaEste}=await import('../integracion/pintura.mjs'),retirar=JSON.parse(readFileSync(aq+'/catalogo/pintura_a_retirar.json'))
const limpiar={name:'limpiar',setup(b){if(!process.argv.includes('--limpio'))return
 b.onLoad({filter:/[/](viario20|este27|lodeiro28)\.json$/},a=>{const d=JSON.parse(readFileSync(a.path));return {contents:JSON.stringify(a.path.endsWith('viario20.json')?retirarPintura(d,retirar):retirarPinturaEste(d,retirar)),loader:'json'}})
 b.onLoad({filter:/[/]entorno291\.js$/},a=>({contents:readFileSync(a.path,'utf8').replace('const franjas=pasos291.flatMap','const franjas=[].flatMap')}))
 b.onLoad({filter:/[/]luz37\.js$/},()=>({contents:'export function pintarPasos(){}'}))}}
const out=await build({plugins:[limpiar],stdin:{contents:src,resolveDir:raiz,loader:'js'},loader:{'.bin':'binary'},nodePaths:[raiz+'/node_modules'],bundle:true,write:false,format:'esm',define:{TEXTURAS_3612:'""',CAT:'window.CAT',GLB:'window.GLB'},alias:{'three/addons':'three/examples/jsm'},target:'es2022',minify:true,logLevel:'error'})
writeFileSync(process.argv[3],'<!doctype html><meta charset=utf8><body style="margin:0"><canvas></canvas><script>window.CAT='+JSON.stringify(cat).replaceAll('</','<\\/')+';window.GLB='+JSON.stringify(glb)+'</script><script type=module>'+out.outputFiles[0].text.replaceAll('</script','<\\/script')+'</script>')
