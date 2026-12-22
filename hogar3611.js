import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
// Corte interior ilustrativo independiente de la envolvente cartográfica.
export function estancia(host,elegir){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true})
 renderer.setSize(800,445,false)
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 const canvas=renderer.domElement
 host.append(canvas)
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-6,6,3.35,-3.35,.1,60)
 camera.position.set(6,10,14);camera.lookAt(0,.92,0)
 const sol=new T.DirectionalLight(0xffe6c1,2.4)
 sol.position.set(4,8,2);sol.castShadow=true
 Object.assign(sol.shadow.camera,{left:-6,right:6,top:6,bottom:-6})
 sol.shadow.mapSize.set(1024,1024);sol.shadow.bias=-.0006
 scene.add(sol,new T.HemisphereLight(0xfff9ed,0xd4beb2,1.8))
 const mats=new Map(),geos=new Map(),objetos=[]
 function caja(c,x,y,z,w,h,d,id,r=.02){
  const k=[w,h,d,r].join()
  if(!geos.has(k))geos.set(k,new RoundedBoxGeometry(w,h,d,2,r))
  if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.78}))
  const o=new T.Mesh(geos.get(k),mats.get(c))
  o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;scene.add(o)
  if(id){o.name=id;objetos.push(o)}
  return o
 }
 const madera=0x875738,lino=0xffeed2
 caja(0x482f23,0,-.17,0,8.35,.25,5.4)
 for(let i=0;i<20;i++)caja([0xc89260,0xc18959,0xcf9864][i%3],0,-.04,-2.47+i*.26,8.1,.08,.255)
 caja(0x8db0a6,0,1.3,-2.56,8.25,2.6,.15)
 caja(0xe4cfad,-4,1.3,0,.15,2.6,5.2)
 caja(0x593b2a,0,.1,-2.45,8,.2,.08)
 for(let i=0;i<2;i++){
  const x=-1.24+i*1.14
  caja(lino,x,1.73,-2.42,1.11,1.43,.12)
  caja(0x83bac9,x,1.73,-2.34,.92,1.26,.05)
  caja(lino,x,1.73,-2.29,.04,1.28,.05)
  caja(lino,x,1.78,-2.29,1,.05,.05)
 }
 caja(madera,-2.82,.22,-.83,1.81,.42,2.72,'dormir')
 caja(lino,-2.82,.55,-.83,1.8,.29,2.66,'dormir',.11)
 caja(0x215061,-2.82,.71,-.32,1.82,.17,1.74,'dormir',.075)
 for(const x of [-3.24,-2.42])caja(0xfff8e9,x,.79,-1.73,.74,.18,.58,'dormir',.085)
 caja(0x953e43,.35,.022,.7,3.28,.036,2.45)
 caja(0xe1b678,.35,.049,.7,3.09,.025,2.25)
 caja(0xb05943,.35,.069,.7,2.94,.016,2.1)
 caja(0x256156,.33,.32,1.65,2.4,.51,.86,'descanso',.13)
 caja(0x28645b,.33,.71,2,2.45,.82,.22,'descanso',.09)
 for(const x of [-.65,1.31])caja(0xe7a857,x,.78,1.65,.32,.4,.46,'descanso',.08)
 for(const x of [1.01,1.92,2.83])caja(0x355963,x,.49,-1.98,.89,.98,.85,'comer')
 caja(0xe9dcc9,1.92,1,-1.98,2.8,.11,.92,'comer')
 caja(0x627b7c,2.68,1.06,-2,.75,.05,.5,'aseo')
 caja(0xa6bcb5,2.68,1.28,-2.22,.066,.45,.06,'aseo')
 caja(0xbcc9c0,2.68,1.5,-2.06,.07,.07,.38,'aseo')
 caja(madera,.1,.76,-.55,1.77,.13,1.04,'comer')
 for(const x of [-.56,.76]){
  for(const z of [-.9,-.2])caja(madera,x,.37,z,.09,.75,.09,'comer')
  caja(lino,x,.85,-.54,.36,.045,.36,'comer',.1)
 }
 for(const z of [.29,1.18]){
  caja(0x805034,3.46,1.01,z,.9,2.02,.87,'guardar')
  caja(0xeec786,2.98,1.01,z,.07,.13,.09,'guardar')
 }
 const ray=new T.Raycaster()
 canvas.onclick=e=>{
  const r=canvas.getBoundingClientRect()
  ray.setFromCamera(new T.Vector2((e.clientX-r.left)*2/r.width-1,1-(e.clientY-r.top)*2/r.height),camera)
  const hit=ray.intersectObjects(objetos,false)[0]
  if(hit)elegir(hit.object.name)
 }
 renderer.render(scene,camera)
 return ()=>{for(const a of [...geos.values(),...mats.values()])a.dispose();sol.shadow.dispose();renderer.dispose();renderer.forceContextLoss();canvas.remove()}
}
