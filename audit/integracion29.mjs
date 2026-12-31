import {readFileSync as read} from 'node:fs'
import {enHuella47,enTemplo47,peldano47,DATOS47} from '../santamaria47/cota47.mjs'
import assert from 'node:assert/strict'
import {test} from 'node:test'
import {singular40,scene,city,T,suelo,district,mapData,extra,groups,roofs,cells,modelos,json,batch,H,rigidoEdificio,niveles,transitable,este,lodeiro} from './escena29.mjs'
test('64 cuadrículas, 752 registros y seis zonas integradas sin duplicados',()=>{
 assert.equal(cells.length,64)
 assert.equal(cells.filter(c=>c.estado==='Pendiente').length,21)
 const ids=cells.flatMap(c=>c.edificios)
 assert.equal(new Set(ids).size,752)
 assert.equal(ids.length,752)
 const nuevos=modelos.flatMap(d=>Object.keys(d.models))
 assert.equal(new Set(nuevos).size,48)
 for(const d of modelos)for(const [id,m] of Object.entries(d.models))
   assert(cells.find(c=>c.id===m.cell).edificios.includes(id),id)
})
test('48 edificios en dos niveles de detalle, desplazamiento y malla coincidentes',()=>{
 const rows=[...mapData.buildings,...extra.models]
 for(const [i,d] of modelos.entries())for(const id in d.models){
   const row=rows.find(r=>r[0]===id)?.slice()
   assert(row,id)
   if(extra.levels[id])row[4]=extra.levels[id]*3+.6
   const dy=rigidoEdificio(row[1],row[3],row[4])
   for(const fine of [true,false]){
     const actual=district([row],fine).geometry.attributes.position
     const b=batch({ancla:dy})
     if(id==='129208828'){b.anchor(0);assert(singular40(b,id,fine));b.exacto(false)}   // 0.39: supermercado reconstruido (real/singular40.js)
     else assert([este,lodeiro][i](b,id,H,fine))
     const expected=b.mesh().geometry.attributes.position
     assert(actual.count>0 && actual.array.every(Number.isFinite),id)
     assert.equal(actual.count,expected.count,id)
     // sectorizar puede reordenar las caras.
     const bounds=arr=>new T.Box3().setFromBufferAttribute(arr)
     assert(bounds(actual).equals(bounds(expected)),id)
   }
 }
})
test('Patrimonio, huerta, colegio, parque y jardines conservados',()=>{
 for(const n of ['Concepcionistas_estructura','Concepcionistas_gruta','Cierre_CEIP_Lois_Tobio','Paso_inferior_Ponte','Parque_infantil_Misericordia','Viveiro_fase2','Huerta_Concepcionistas','Ponte_Misericordia','Porta_Carlos_V','Santa_Maria_estructura','Santa_Maria_cubierta'])assert(scene.getObjectByName(n),n)
 assert(city.santaInterior().children.length>=5)
})
test('Túnel sin obstáculos en seis trayectorias y con dos niveles transitables',()=>{
 scene.updateMatrixWorld(true)
 const rc=new T.Raycaster(new T.Vector3(-65.7,20,488.45),new T.Vector3(0,-1,0))
 const floor=rc.intersectObject(scene.getObjectByName('Paso_inferior_Ponte')).at(-1).point.y
 assert(Math.abs(floor+4.37-2.73)<.05)
 assert.equal(niveles(-65.7,488.45).length,2)
 assert.match(transitable(-100,486).superficie,/Rampa/)
 for(const dz of [-.9,0,.9])for(const dy of [.6,1.2]){
   rc.set(new T.Vector3(-74,floor+dy,488.45+dz),new T.Vector3(1,0,0));rc.far=16
   const hit=rc.intersectObjects(scene.children,true).find(i=>i.object.visible&&!i.object.isInstancedMesh&&!/Ponte_Misericordia/.test(i.object.name))
   assert(!hit,hit?.object.name)
 }
})
test('Cada cubierta desmontable recupera su cota sin mover los claustros',()=>{
 const targets=[groups.cubierta,city.part('151228821','cubierta'),city.part('151229065','cubierta'),city.part('r3394133','cubierta')]
 const y=targets.map(o=>o.position.y)
 for(const [i,id] of ['capilla','santa-maria','san-francisco'].entries()){
   for(const on of [true,false,true,false]){
    roofs.toggle(id,on)
    roofs.update(.21,{a:1,elev:.8})
    assert(Math.abs(targets[i].position.y-y[i]-2.75)<1e-6,id)
    roofs.update(.3,{a:1,elev:.8})
    assert.equal(roofs.progreso(id),Number(on))
    targets.forEach((o,j)=>assert.equal(o.visible,!on||j!==i,id))
   }
   assert.equal(targets[i].position.y,y[i],id)
   assert.equal(targets[3].position.y,y[3],'claustros fijos')
 }
})

// Mismo muestreo de caras que en audit/altimetria/validar.py, semilla 280 y coordenadas previas al redondeo del CSV.
// 0.39: pavimentos rehechos (real/). La calzada de la villa queda 13,7 cm bajo la acera; antes, 3,8 cm.
const NUEVAS=['aceras40','explanada40','praza40','enlosado40','fase2','cero44'] // 0.44: suelo de Punto Cero, contrastado con el MDT igual que los demás // 0.42: suelo de la fase II (calzada, aceras, jardín y explanadas)
test('Control de la superficie integrada en 367 puntos del archivo altimétrico',()=>{
 const __T=T,__scene=scene,__suelo=suelo
 const medir=(pts)=>{
  const T=__T,suelo=[];__scene.updateMatrixWorld(true)
  __scene.traverse(o=>{if(o.isMesh&&['base','paseo12','ribeira','atrio','Paso_inferior_Ponte','mise41',...NUEVAS].includes(o.userData.suelo)&&o.geometry?.attributes?.position)suelo.push(o)})
  const C=6,bins=new Map(),key=(i,j)=>i*100003+j
  for(const o of suelo){const p=o.geometry.attributes.position,a=p.array,mw=o.matrixWorld,ident=mw.equals(new T.Matrix4())
    const v=new T.Vector3()
    for(let t=0;t<p.count;t+=3){const tri=[]
      for(let k=0;k<3;k++){v.fromBufferAttribute(p,t+k);if(!ident)v.applyMatrix4(mw);tri.push(v.x,v.y,v.z)}
      if(tri[1]<-4.3&&tri[4]<-4.3&&tri[7]<-4.3)continue
      const nx=(tri[4]-tri[1])*(tri[8]-tri[2])-(tri[5]-tri[2])*(tri[7]-tri[1]),ny=(tri[5]-tri[2])*(tri[6]-tri[0])-(tri[3]-tri[0])*(tri[8]-tri[2]),nz=(tri[3]-tri[0])*(tri[7]-tri[1])-(tri[4]-tri[1])*(tri[6]-tri[0])
      if(Math.abs(ny)/Math.hypot(nx,ny,nz)<.3)continue
      const x0=Math.min(tri[0],tri[3],tri[6]),x1=Math.max(tri[0],tri[3],tri[6]),z0=Math.min(tri[2],tri[5],tri[8]),z1=Math.max(tri[2],tri[5],tri[8])
      for(let i=Math.floor(x0/C);i<=Math.floor(x1/C);i++)for(let j=Math.floor(z0/C);j<=Math.floor(z1/C);j++){const k=key(i,j);if(!bins.has(k))bins.set(k,[]);bins.get(k).push([tri,o.userData.suelo])}}}
  return pts.map(([x,z])=>{let best=null,capa=null
    for(const [t,n] of bins.get(key(Math.floor(x/C),Math.floor(z/C)))||[]){
      const d=(t[5]-t[8])*(t[0]-t[6])+(t[6]-t[3])*(t[2]-t[8]);if(Math.abs(d)<1e-12)continue
      const l1=((t[5]-t[8])*(x-t[6])+(t[6]-t[3])*(z-t[8]))/d,l2=((t[8]-t[2])*(x-t[6])+(t[0]-t[6])*(z-t[8]))/d,l3=1-l1-l2
      if(l1<-1e-6||l2<-1e-6||l3<-1e-6)continue
      const y=l1*t[1]+l2*t[4]+l3*t[7];if(best===null||y>best){best=y;capa=n}}
    return [best,capa,__suelo(x,z)]})
}
 const filas=read('altimetria/puntos_control.csv','utf8').trim().split(/\r?\n/).slice(1).map(l=>l.split(','))
 const puntos=json('audit/coordenadas29.json')
 const m=medir(filas.map(f=>puntos[f[0]]))
 assert.equal(m.length,367)
 const vacios=m.flatMap(([y],i)=>Number.isFinite(y)?[]:[[filas[i][0],...puntos[filas[i][0]]]]);assert.deepEqual(vacios.map(v=>v[0]),['M133','Z528'])   // 0.41: quedan sobre la escollera, por fuera del pretil real del paseo
 const dif=m.map(([y],i)=>{if(y===null)return 0;return Math.abs(y+4.37-Number(filas[i][14]))})
 // Las zonas verdes y pistas pasan a ser la cara superior. Verificar su espesor
 // con la huella de cada triángulo, y el resto contra las cotas archivadas.
 let cambios=0,rehechos=0,orilla=0
 for(const [i,d] of dif.entries()){
   const f=filas[i],id=f[0],[x,z]=puntos[id]
   if(m[i][0]===null)continue
   // 0.47: el entorno de Santa María se levanta con el MDT50cm sin pasar por la rejilla de 3 m. La red a pie y la cara vista deben coincidir y quedar junto al MDT.
   if(enHuella47(x,z)&&!enTemplo47(x,z)){
    assert.equal(m[i][1],'atrio',id);assert(Math.abs(m[i][0]-transitable(x,z).y-DATOS47.capa)<.02,[id,m[i][0],transitable(x,z).y].join())
    if(id!=='Z465')assert(Math.abs(transitable(x,z).y+4.37-Number(f[12]))<(peldano47(x,z)?.25:.15),id)
    continue
   }
   assert(Math.abs(transitable(x,z).y+4.37-Number(f[15]))<.001,id)
   // San Francisco 0.36.7. Comprobar la capa expuesta y su espesor
   // respecto al MDT sin cambiar la medición histórica ni la red de control.
   // 0.44: M330 queda ahora bajo el enlosado de la Avenida de Cervantes (cero44) y se contrasta abajo con el MDT, como el resto.
   const sf={M330:['atrio',.05]}[id]
   if(sf&&m[i][1]!=='cero44'){
    assert.equal(m[i][1],sf[0])
    assert(Math.abs(m[i][0]-suelo(x,z)-sf[1])<.001,id)
    assert(Math.abs(m[i][0]+4.37-Number(f[12]))<.35,id)
    continue
   }
   // El control M231 cae en la albardilla del puerto. Exigir acuerdo
   // con el MDT50cm independiente y apoyo por encima del terreno local.
   if(id==='M231'){
    assert(['ribeira','fase2'].includes(m[i][1]),m[i][1])   // 0.42: enlosado del muelle, con la cota tomada 5,8 m tierra adentro y los 7,8 cm de la acera
    assert(Math.abs(m[i][0]+4.37-Number(f[12]))<(m[i][1]==='fase2'?.12:.075),[id,m[i][0]+4.37,f[12]].join())
    assert(m[i][0]>suelo(x,z)&&m[i][0]-suelo(x,z)<.40,[id,m[i][0],suelo(x,z)].join())
    continue
   }
   // 0.41: orilla de la Misericordia. La rasante sigue el mismo MDT: calzada a −5,9 cm y acera a +7,8 cm.
   if(m[i][1]==='mise41'){orilla++;assert(m[i][0]-suelo(x,z)>-.09&&m[i][0]-suelo(x,z)<.17,[id,m[i][0]-suelo(x,z)].join());continue}
   // 0.39: aceras, calzada, explanada y plaza de la villa. Se exige acuerdo con el MDT independiente, no con el espesor antiguo.
   // Z445, Z447 y Z450 caen sobre un banco y dos parasoles de la plaza; M273 ya difería 6,8 m del MDT archivado.
   if((d>=.001||id==='Z473'||id==='Z474')&&(z>474||['fase2','cero44'].includes(m[i][1]))&&(NUEVAS.includes(m[i][1])||m[i][1]==='base')&&Math.abs(m[i][0]-suelo(x,z))<.205){
    rehechos++
    if(id!=='M273')assert(Math.abs(m[i][0]+4.37-Number(f[12]))<.2,id)
    continue
   }
   if(['Z445','Z447','Z450'].includes(id)){assert.equal(m[i][1],'praza40');continue}
   // M251 antes intersectaba el techo de una plaza estática a 5,716 m.
   // 0.42: M251 queda ahora sobre el aparcamiento del puerto rehecho y se comprueba arriba contra el MDT.
   if(id==="M251"){
    assert.equal(m[i][1],'base')
    assert(Math.abs(m[i][0]-suelo(x,z)-.061)<.001,id)
    continue
   }
   if(d<.001)continue
   const espesores=modelos.flatMap(o=>o.green).filter(([,h,vs])=>{
     const signos=vs.map(([a,b],k)=>{const [u,v]=vs[(k+1)%3];return (u-a)*(z-b)-(v-b)*(x-a)})
     return signos.every(v=>v>=0)||signos.every(v=>v<=0)
   }).map(([,h])=>h)
   assert(espesores.length>0,[id,x,z,m[i][1],m[i][0]-suelo(x,z),d,f[12]-4.37-m[i][0]].join())
   assert(Math.abs(m[i][0]-suelo(x,z)-Math.max(...espesores))<.001,id)
   cambios++
 }
 console.log('Puntos con superficie urbana añadida:',cambios)
 console.log('Puntos sobre la orilla de la Misericordia:',orilla);assert(orilla>20)
 console.log('Puntos sobre pavimento rehecho:',rehechos);assert(rehechos>40)
 assert.equal(cambios,4)   // 9 hasta 0.38; los otros cinco son ahora pavimento rehecho
})

test('El terreno queda bajo el pavimento de los claustros de San Francisco', () => {
 const patio = scene.getObjectByName('Convento_San_Francisco_patios')
 const estructura = scene.getObjectByName('Convento_San_Francisco_estructura')
 const angulo = -.23
 for (const [u, v] of [[15, 14], [18, 21], [46, 20], [60, 30], [35, 20], [24, 32]]) {
   const x = 74.22 + Math.cos(angulo) * u - Math.sin(angulo) * v
   const z = 616.82 + Math.sin(angulo) * u + Math.cos(angulo) * v
   const ray = new T.Raycaster(new T.Vector3(x, 80, z), new T.Vector3(0, -1, 0))
   const pavimento = ray.intersectObjects([patio, estructura]).at(-1)?.point.y
   assert(pavimento > suelo(x, z), `El terreno invade el conjunto en u=${u}, v=${v}`)
 }
})

test('Batería de la capilla: 20 apoyos sobre el asfalto junto al muro y tierra por debajo',()=>{
 // 0.41: la batería pasa a su sitio real (ortofoto PNOA) y el firme lo pone mise41/suelo41.js, 5,9 cm bajo la rasante.
 scene.updateMatrixWorld(true)
 const bases=[],ray=new T.Raycaster()
 scene.traverse(o=>{if(o.isMesh&&o.name==='Orilla_suelo')bases.push(o)})
 assert.equal(bases.length,1)
 const zs=[1,3,4,7,8].map(i=>-28.8-2.52*i),X=z=>30+(z+28.8)*.146
 const v=new T.Vector3(),ruedas=[]
 for(const m of groups.streets.children){
  const pos=m.geometry.attributes.position
  for(let i=0;i<pos.count;i++){
   v.fromBufferAttribute(pos,i).applyMatrix4(m.matrixWorld)
   assert(zs.some(z=>Math.abs(v.z-z)<1.21&&Math.abs(v.x-X(z))<2.7))
   if(v.y-suelo(v.x,v.z)<0)ruedas.push(v.clone())
  }
 }
 let max=0
 for(const z of zs)for(const x of [X(z)-1.3,X(z)+1.3])for(const w of [z-.82,z+.82]){
  ray.set(new T.Vector3(x,25,w),new T.Vector3(0,-1,0))
  const y=ray.intersectObjects(bases,false)[0].point.y
  assert(Math.abs(y-suelo(x,w)+.059)<.03,[x,w,y-suelo(x,w)].join())
  assert(y-ray.intersectObject(groups.terrain,true)[0].point.y>.03)
  const pts=ruedas.filter(p=>Math.abs(p.x-x)<.2&&Math.abs(p.z-w)<.15)
  max=Math.max(max,Math.abs(Math.min(...pts.map(p=>p.y-suelo(p.x,p.z)))+.059))
 }
 console.log('Desviación máxima neumático/pavimento (m)',max)
 assert(max<.03)
})
test('Cubiertas: pendientes positivas, sin caras duplicadas ni degeneradas',()=>{
 for(const g of [groups.cubierta,groups.Sacristia,groups.Casa_Hermandad_y_ensayo]){
  const m=g.children.find(o=>o.material.name==='roof'),p=m.geometry.attributes.position
  const keys=new Set()
  for(let i=0;i<p.count;i+=3){
   const pts=[0,1,2].map(j=>new T.Vector3().fromBufferAttribute(p,i+j))
   const t=new T.Triangle(...pts)
   assert(t.getArea()>1e-6,g.name)
   const key=pts.map(v=>v.toArray().join(',')).sort().join(';')
   assert(!keys.has(key),g.name);keys.add(key)
   if(g===groups.Casa_Hermandad_y_ensayo)assert(t.getNormal(new T.Vector3()).y>0)
  }
  assert(!m.material.transparent)
 }
})
test('La sombra de perímetro no atraviesa el patio',()=>{
 assert.equal(scene.getObjectByName('Oclusión en el perímetro'),undefined)
})
test('Cierre escolar continuo con apoyos cada 25 cm de muestreo',()=>{
 // 0.41: el cierre sigue la alineación real del Paseo (zócalo de ladrillo y malla) desde la Cruz Roja hasta las cancelas.
 const grupo=scene.getObjectByName('Orilla_cierres')
 grupo.updateWorldMatrix(true,true)
 const L=[[1.2,200],[6.7,197.2],[13.3,190],[23.3,180],[33.3,171.7],[38.3,168.3],[50,159.2],[63.3,148.3],[79.4,137.9]]
 for(let k=1;k<L.length;k++){const [a,b]=[L[k-1],L[k]],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.25)
  for(let i=1;i<n;i++){const x=a[0]+(b[0]-a[0])*i/n,z=a[1]+(b[1]-a[1])*i/n
   const r=new T.Raycaster(new T.Vector3(x,30,z),new T.Vector3(0,-1,0));assert(r.intersectObject(grupo,true).length>0,'hueco '+k+'.'+i)}}
})
import {ajustarEntorno,pasos291} from '../entorno291.js'
test('Dos pasos en los nodos peatonales y caras horizontales sin degeneración',()=>{
 const mesh=JSON.parse(read(new URL('../viario20.json',import.meta.url)))
 const areas=[0,0]
 const b={quad(){},tri(a,c,d,color){
  const area=((d[0]-a[0])*(c[2]-a[2])-(d[2]-a[2])*(c[0]-a[0]))/2
  assert(area>0)
  if(color!==0xf3efe0)return
  const i=pasos291.findIndex(([x,z])=>Math.hypot(x-a[0],z-a[2])<5)
  assert(i>=0)
  areas[i]+=area
 }}
 const ajuste=ajustarEntorno(b,mesh)
 for(const [name,,,v] of mesh.surfaces)
  for(let i=0;i<v.length;i+=6)ajuste.trata(name,v,i)
 console.log('Pintura por paso en m²',areas)
 for(const [i,n] of [7,11].entries())assert(Math.abs(areas[i]-n*3.55*.39)<.1)
})
