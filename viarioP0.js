import {vado,rebaje} from './rebajes3612.mjs'
import {paseo31} from './ribera31'
import {tableroUrbano,paseoD2,recortaEstribo} from './enlace30'
import {ajustarEntorno} from './entorno291'
import {fuera,bateria} from './apoyo291'
import mesh from './viario20.json'
import {dentroNoriega,dentroHuerta} from './urbano25'
import {viejo41,toca41,resto41,antiguo41,restos41} from './mise41/ambito41'
import {enFase2,antiguo42,restos42} from './fase2/ambito42'
import {resto40,fueraExplanada,enFrente,enPatio,CAIDA} from './real/ambito40'
const losa=[0xbdb6a8,0xb7b0a2]
// Posiciones milimétricas compartidas. Las dos salidas usan la misma rasante.
// Transición de la sección de tablero (ponte14.py) a la calle del municipio.
export function point(x,z,h){
 x/=1000;z/=1000
 const apron=Math.max(0,1-Math.max(0,309-z,z-491)/10)
 const y=h===198?.078+.120*apron-.026*Math.min(1,Math.max(0,(z-540)/5)):h===61?z<309?.04+.021*apron:.078+.120*apron-.026*Math.min(1,Math.max(0,(z-540)/5))-CAIDA:h/1000
 return [x,Math.max(0,z-540)*.08+y,z]
}
const z40=(v,i)=>Math.max(v[i+1],v[i+3],v[i+5])/1000
export function viario(b,part,salida){
 const ajuste=ajustarEntorno(b,mesh,part)
 if(!part||part==='Calzadas')bateria(b)
 for(const [orden,[name,c,h,v]] of [...mesh.surfaces,...restos41,...restos42].entries()){
  if(name==="grada" && part!=="Calzadas"){
   for(let i=0;i<v.length;i+=6){
    const a=[0,2,4].map(j=>point(v[i+j],v[i+j+1],h)),y=(Math.floor(((a[0][2]+a[1][2]+a[2][2])/3-652)/1.5)*1.5+652.75-540)*.08+.052
    b.tri(...a.map(([x,_,z])=>[x,y,z]),c)
    a.forEach(([x,_,z],j)=>{const [u,,w]=a[(j+1)%3];if(z===w&&z>652&&Math.abs((z-652)%1.5)<.001&&z<a[(j+2)%3][2])b.quad([x,y,z],[u,y,w],[u,y-.12,w],[x,y-.12,z],0x928979)})
   }continue
  }
  if(part && part!==(h===61?'Calzadas':'Sendas'))continue
  const park=name==='zona'||name==='jardin'||name==='acera'
  for(let i=0;i<v.length;i+=6){
   if(antiguo42.has(orden+':'+i))continue
   let k=c===0x55595e?0x767470:c,hh=h   // 0.42: el firme de la villa toma el tono gris medido en la orilla y en la ortofoto
   if(name==='borde'&&vado(v,i)){k=0x898983;hh=61}
   // Orilla de la Misericordia: el suelo lo dibuja mise41/suelo41.js; solo se conserva lo que cae fuera del ámbito
   {const q=[0,2,4].map(j=>[v[i+j]/1000,v[i+j+1]/1000]);const pon=antiguo41.has(orden+':'+i);if(toca41(q)){
    const c=[(q[0][0]+q[1][0]+q[2][0])/3,(q[0][1]+q[1][1]+q[2][1])/3];if(!(c[1]<299&&c[0]>-135&&!viejo41(...c))){for(const r of resto41(q,pon))for(let j=2;j<r.length;j++)b.tri(point(r[0][0]*1000,r[0][1]*1000,hh),point(r[j-1][0]*1000,r[j-1][1]*1000,hh),point(r[j][0]*1000,r[j][1]*1000,hh),k)
    continue}
   }if(pon)continue}
   if(ajuste.trata(name,v,i))continue
   // 0.39: las aceras de la villa vienen de real/aceras40.js y la explanada del puente, de real/explanada40.js
   if((name==='acera'||name==='borde'||name==='rua'||name==='praza')&&z40(v,i)>330){
    for(const q of resto40([0,2,4].map(j=>[v[i+j]/1000,v[i+j+1]/1000])))for(let j=2;j<q.length;j++)b.tri(point(q[0][0]*1000,q[0][1]*1000,hh),point(q[j-1][0]*1000,q[j-1][1]*1000,hh),point(q[j][0]*1000,q[j][1]*1000,hh),k)
    continue
   }
   if(name!=='asfalto'&&enFrente((v[i]+v[i+2]+v[i+4])/3000,(v[i+1]+v[i+3]+v[i+5])/3000))continue
   if(name!=='asfalto'&&!fueraExplanada((v[i]+v[i+2]+v[i+4])/3000,(v[i+1]+v[i+3]+v[i+5])/3000))continue
   if((name==='zona'||name==='jardin'||name==='verde')&&enPatio((v[i]+v[i+2]+v[i+4])/3000,(v[i+1]+v[i+3]+v[i+5])/3000))continue
   if(name==='pintura'&&z40(v,i)>497)k=0x767470
   // 0.25.0b: huerta de las Concepcionistas sin el bucle de servicio (césped).
   if(name!=='zona'&&name!=='jardin'&&dentroHuerta((v[i]+v[i+2]+v[i+4])/3000,(v[i+1]+v[i+3]+v[i+5])/3000)){
    if(name==='pintura')continue
    k=0x729459;hh=-85
   }
   // 0.25.0: Xardíns de Noriega Varela enlosados en granito (el césped va en franjas, urbano25.js).
   if(park&&dentroNoriega((v[i]+v[i+2]+v[i+4])/3000,(v[i+1]+v[i+3]+v[i+5])/3000))k=losa[(i/6)%2|0]
   const p=[0,2,4].map(j=>point(v[i+j],v[i+j+1],hh))
   if(paseo31(b,p,name))continue
   if(name==='acera'&&paseoD2(b,p))continue
   if(salida&&['acera','borde','pintura','asfalto'].includes(name)&&tableroUrbano(p)){
    recortaEstribo(salida,p,k)
    continue
   }
   fuera(p,q=>{for(let j=2;j<q.length;j++)b.tri(q[0],q[j-1],q[j],k)})
  }
 }
 if(part==='Calzadas')return
 const w=mesh.walls
 for(let i=0;i<w.length;i+=6){
  const [x,z,u,v,lo,hi]=w.slice(i,i+6)
  if(viejo41((x+u)/2000,(z+v)/2000)||enFase2((x+u)/2000,(z+v)/2000)||rebaje((x+u)/2000,(z+v)/2000))continue
  if(!fueraExplanada((x+u)/2000,(z+v)/2000)||enFrente((x+u)/2000,(z+v)/2000))continue
  if(enPatio((x+u)/2000,(z+v)/2000))continue
  if(ajuste.pared(x,z,u,v))continue
  if(lo===61&&hi===198&&!resto40.dentro((x+u)/2000,(z+v)/2000))continue
  if(dentroHuerta((x+u)/2000,(z+v)/2000))continue
  fuera([point(x,z,hi),point(x,z,lo),point(u,v,lo),point(u,v,hi)],q=>{
    for(let j=2;j<q.length;j++)b.tri(q[0],q[j-1],q[j],0xa79f8f)
  })
 }
}

// Cada caja contiene los tres vértices completos de sus triángulos, incluso en los
// límites entre celdas. Se envían en un solo lote las cajas que tocan el frustum.
import * as T from 'three'
export function sectorizar(m,size=52){
 const g=m.geometry,p=g.attributes.position,map=new Map(),v=new T.Vector3()
 for(let i=0;i<p.count;i+=3){
  const key=Math.floor(p.getX(i)/size)+1024*Math.floor(p.getZ(i)/size)
  if(!map.has(key))map.set(key,{bounds:new T.Box3(),idx:[],active:true})
  const group=map.get(key)
  for(let j=i;j<i+3;j++){
   group.bounds.expandByPoint(v.fromBufferAttribute(p,j))
   group.idx.push(j)
  }
 }
 for(const s of map.values()){s.idx=Uint32Array.from(s.idx);if(m.name==='Landro')s.bounds.expandByScalar(1.2)}
 m.userData.sectores=map   // colisión a escala humana (mise41/colision.js)
 const index=new T.BufferAttribute(Uint32Array.from({length:p.count},(_,i)=>i),1).setUsage(T.DynamicDrawUsage)
 g.setIndex(index)
 const frustum=new T.Frustum(),matrix=new T.Matrix4()
 if(m.castShadow)m.onBeforeShadow=()=>{if(g.drawRange.count===p.count)return;for(const s of map.values())s.active=true;let n=0;for(const s of map.values()){index.array.set(s.idx,n);n+=s.idx.length}g.setDrawRange(0,n);index.clearUpdateRanges();index.needsUpdate=true}
 m.onBeforeRender=(renderer,scene,camera)=>{
  matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(m.matrixWorld)
  frustum.setFromProjectionMatrix(matrix)
  let changed=false
  for(const s of map.values()){
   const active=frustum.intersectsBox(s.bounds)
   if(s.active!==active)changed=true
   s.active=active
  }
  if(!changed)return
  let n=0
  for(const s of map.values())if(s.active){index.array.set(s.idx,n);n+=s.idx.length}
  g.setDrawRange(0,n)
  index.clearUpdateRanges();if(n)index.addUpdateRange(0,n);index.needsUpdate=true
 }
 return m
}
