// Modelo de inspección para Blender. Conserva cotas y colores de vértice, sin sombreadores del juego.
import {scene,city,T,district,mapData,extra,groups,replaced,cells} from './escena29.mjs'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
globalThis.FileReader=class {
 async readAsArrayBuffer(blob){this.result=await blob.arrayBuffer();this.onloadend?.()}
}
const out=new T.Scene()
out.name='Viveiro 0.33.0'
out.userData={crs:'ETRS89 / UTM 29N',altitud:'Y + 4.37 m',fuentes:'IGN MDT50cm-cob3 y MDT02-cob2 CC BY 4.0 scne.es, © OpenStreetMap ODbL, DGC'}
const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:1})
// Colores base de materials.js y model.js cuando la textura procede de Canvas.
const paleta={stone:0xbea588,roof:0x31373e,walk:0xb1a99d,floor:0x9e9388,road:0x666770,grass:0x759152}
const owners=new Map()
for(const c of cells){
 const g=new T.Group();g.name=c.id;out.add(g)
 for(const id of c.edificios)owners.set(id,g)
}
let count=0,ntri=0
function guardar(o,group,name){
 if(!o.isMesh||o.isInstancedMesh||o.material.transparent&&(!o.material.depthWrite||o.material.opacity<.45))return
 // La ría se dibuja en un lote. Para edición conservar las piezas por celda.
 if(o.name==='Landro'&&o.userData.rangos){
   for(const {id,start,count} of o.userData.rangos){
     const piece=new T.BufferGeometry()
     for(const k of ['position','color'])piece.setAttribute(k,new T.BufferAttribute(o.geometry.attributes[k].array.slice(3*start,3*(start+count)),3))
     guardar(new T.Mesh(piece,o.material),out.getObjectByName(id),'Landro_'+id)
   }
   return
 }
 const g=o.geometry,attr=g.attributes,p=attr.position
 if(!p?.count)return
 const geo=new T.BufferGeometry()
 const xyz=p.clone().applyMatrix4(o.matrixWorld)
 assert(xyz.array.every(Number.isFinite),name)
 geo.setAttribute('position',xyz)
 const rgb=new Uint8Array(3*p.count),c=new T.Color(),base=paleta[o.material.name] ? new T.Color(paleta[o.material.name]) : o.material.color||new T.Color()
 for(let i=0;i<p.count;i++){
   c.copy(base)
   if(attr.color){c.r*=attr.color.getX(i);c.g*=attr.color.getY(i);c.b*=attr.color.getZ(i)}
   rgb[3*i]=Math.max(0,Math.min(255,Math.round(c.r*255)))
   rgb[3*i+1]=Math.max(0,Math.min(255,Math.round(c.g*255)))
   rgb[3*i+2]=Math.max(0,Math.min(255,Math.round(c.b*255)))
 }
 geo.setAttribute('color',new T.BufferAttribute(rgb,3,true))
 if(g.index&&!g.index.array.every((n,i)=>n===i))geo.setIndex(g.index)
 const mesh=new T.Mesh(geo,mat)
 mesh.name=name; group.add(mesh);count++;ntri+=(g.index?.count??p.count)/3
}
city.update(-64,406,80,2,1300)
for(const o of city.active.values())scene.remove(o)
for(const k of ['ceiling','Clemencia','nave','inside','ribs','grille','EcceHomo'])if(groups[k])groups[k].visible=false
scene.updateMatrixWorld(true)
for(const o of scene.children){
 if(!o.visible)continue
 const root=new T.Group()
 root.name=o.name||o.userData.suelo||'Conjunto_'+count
 o.traverseVisible(m=>guardar(m,root,m.name||m.userData.suelo||root.name+'_'+count))
 if(root.children.length)out.add(root)
}
const seen=new Set()
for(const original of [...mapData.buildings,...extra.models,['r2588568',[],294,560],['r8113888',[],-297.56,667.3],['r2627706',[],-158.41,623.74],['r2627707',[],-215.62,538.27]]){
 const row=original.slice(),id=row[0]
 if(replaced.has(id)||['151332587','151229065','151228821'].includes(id))continue
 assert(!seen.has(id),id);seen.add(id)
 if(extra.levels[id]){row[5]=extra.levels[id];row[4]=row[5]*3+.6}
 const g=owners.get(id)||out
 guardar(district([row],true),g,(g.name||'Urbano')+'_'+id)
}
// Instantánea editable de los agentes. El mapa base permanece intacto.
const {persona,turismo}=await import('../figuras33.mjs')
const {validar,caminante}=await import('../rutas32.mjs')
const {poblacion,circulacion}=await import('../movilidad33.mjs')
const red=validar(city.redPeatonal(),JSON.parse((await import('node:fs')).readFileSync('pasos32.json')))
const vida=new T.Group();vida.name='Vida_urbana_0330';out.add(vida)
function incluir(g,p,nombre,a=0){
 const r=new T.Group();r.name=nombre;vida.add(r)
 g.position.copy(p);g.rotation.y=a;g.updateMatrixWorld(true)
 g.traverse(o=>guardar(o,r,o.name))
}
incluir(persona().root,caminante(red).punto,'Presidente',-.45)
for(const n of poblacion(red).gente)incluir(persona(n.aspecto).root,n.a.punto,n.rol)
for(const a of circulacion().autos){
 const q=a.via.en(a.s+1)
 incluir(turismo(a.color),a.p,'Turismo_'+a.via.id,Math.atan2(q.x-a.p.x,q.z-a.p.z))
}
const data=await new GLTFExporter().parseAsync(out,{binary:true,onlyVisible:false})
writeFileSync(process.argv[2]||'Viveiro-0.33.0.glb',Buffer.from(data))
console.log(count,'mallas',ntri,'triángulos',data.byteLength,'bytes')
