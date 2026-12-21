import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {superficie34,ambiente34,ambiente} from '../ambiente31.js'
import {entorno35,estacion35} from '../fachadas35.js'
import {profiles} from '../optimize.js'

function paneles(){
 const g=new T.BufferGeometry(),p=[],c=[]
 for(const [x,w,h,k] of [[0,1.3,1.76,0x35444a],[2,.08,1.76,0x35444a],[4,2.1,2.78,0x344651],[7,.34,.45,0xffefbf],[9,.3,2.12,0x765741],[11,1.15,1.76,0x35444a]]){
  for(const [s,t] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
   p.push(x+w*s*.8,h*t,4+w*s*.6)
   c.push(...new T.Color(k).toArray())
  }
 }
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('color',new T.Float32BufferAttribute(c,3))
 g.computeVertexNormals()
 return g
}
function preparar(g){
 const mat=superficie34(new T.MeshLambertMaterial({vertexColors:true}),g)
 const s={...T.ShaderLib.lambert,uniforms:{}}
 mat.onBeforeCompile(s)
 return s
}
test('Cada vano tiene un turno único para las dos caras y queda separado de barandillas y faroles',()=>{
 const g=paneles(),p=g.attributes.position.array.slice(),c=g.attributes.color.array.slice()
 const s=preparar(g),a=g.attributes.acabado35
 assert.equal(a.array.byteLength,2*g.attributes.position.count)
 assert.deepEqual(g.attributes.position.array,p)
 assert.deepEqual(g.attributes.color.array,c)
 assert.deepEqual([0,6,12,18,24,30].map(i=>a.getX(i)>>2),[1,0,2,3,0,1])
 for(const base of [0,12,30]){
  assert.deepEqual(Array.from({length:6},(_,j)=>a.getX(base+j)%4),[0,1,3,0,3,2])
  for(let i=1;i<6;i++)assert.equal(a.getY(base+i),a.getY(base))
 }
 assert.notEqual(a.getY(0),a.getY(30))
 assert.deepEqual(a.array,prepararOtraVez())
 function prepararOtraVez(){preparar(g);return g.attributes.acabado35.array}
 assert.match(s.fragmentShader,/texture2D\(suelo35/)
 assert.match(s.vertexShader,/attribute vec2 acabado35/)
})
test('Iluminación del pavimento y contacto del arbolado compartidos entre lotes',()=>{
 const a=preparar(paneles()),b=preparar(paneles())
 for(const k of ['suelo35','detalle35'])assert.equal(a.uniforms[k].value,b.uniforms[k].value)
 const t=a.uniforms.suelo35.value
 const valor=(x,z,c)=>t.image.data[2*(1024*Math.floor((z+240)*.8)+Math.floor((x+640)*.8))+c]
 assert.ok(valor(7.1,4,0)>180)
 assert.ok(valor(9.1,4,1)>90)
 assert.equal(valor(42,4,0),0)
 assert.equal(valor(42,4,1),0)
 const v=t.version
 preparar(paneles())
 assert.equal(t.version,v,'No volver a subir un campo de luces idéntico')
})
test('Viento, lluvia, reflejos, estación y movimiento reducido responden al reloj y a los controles',()=>{
 const s=preparar(paneles()),scene=new T.Scene(),sky=new T.HemisphereLight(),sun=new T.DirectionalLight()
 scene.background=new T.Color();scene.fog=new T.Fog(0)
 ambiente.objetivo={hora:22.3,luz:0,nubes:.8,clima:5,lluvia:.9,viento:.8,estacion:3}
 ambiente.vegetacion=.24;ambiente.reflejos=false
 ambiente34(scene,sky,sun,2,100,14,true)
 const m=s.uniforms.meteo34.value
 assert.deepEqual(entorno35.value.toArray(),[22.3,.24,0,1])
 assert.equal(m.z,0);assert.ok(m.x>.88&&m.y>.99)
 const otoño=estacion35.value.clone()
 Object.assign(ambiente.objetivo,{hora:12,luz:1,estacion:1})
 ambiente.reflejos=true
 ambiente34(scene,sky,sun,2,120,100,false)
 assert.ok(m.y<.01);assert.equal(m.z,.8)
 assert.equal(entorno35.value.w,0);assert.equal(entorno35.value.z,1)
 assert.notDeepEqual(estacion35.value,otoño)
})
test('Los perfiles conservan la intensidad del relieve específica de cada material',()=>{
 const m=new T.MeshStandardMaterial({bumpMap:new T.Texture(),bumpScale:.043})
 const grupo=new T.Group(),objeto=new T.Mesh(new T.BoxGeometry(),m)
 grupo.add(objeto)
 const aplicar=profiles({grupo})
 aplicar(0);assert.ok(objeto.material.isMeshLambertMaterial)
 aplicar(2);assert.equal(objeto.material,m);assert.equal(m.bumpScale,.043)
})
test('La piedra y pizarra aprovechan el mismo mapa para altura y rugosidad sin cambiar el pavimento interior',async()=>{
 const {finishes}=await import('../materials.js')
 const original=globalThis.document
 // Muestras representativas de junta y piedra en los mismos canales del lienzo.
 const ctx={
  fillRect(){},
  createLinearGradient(){return {addColorStop(){}}},
  getImageData(){return {data:new Uint8ClampedArray(128).fill(170).fill(80,0,4)}},
  putImageData(im){this.pix=im.data}
 }
 globalThis.document={createElement(){const c=Object.create(ctx);return {getContext:()=>c}}}
 try{
  const mats={}
  finishes(mats,()=>.5)
  for(const k of ['stone','walk','roof']){
   assert.equal(mats[k].roughnessMap,mats[k].bumpMap)
   const pix=mats[k].bumpMap.image.getContext('2d').pix
   assert.equal(pix[1],255)
   assert.ok(pix[5]<pix[1]&&pix[5]!==pix[4])
  }
  assert.equal(mats.floor.roughnessMap,null)
 }finally{
  if(original===undefined)delete globalThis.document
  else globalThis.document=original
 }
})
test('La influencia de hogares y compras responde a llegadas y salidas y no depende de la cámara',async()=>{
 const {actividad35}=await import('../fachadas35.js')
 const a=preparar(paneles()),t=a.uniforms.actividad35.value
 const p={x:-55,z:575},n={dentro:'casa',a:{punto:p}},gente=[n]
 const i=2*(81*128+58)
 actividad35(gente,1370)
 assert.equal(t.image.data[i],162)
 const v=t.version
 actividad35(gente,1371)
 assert.equal(t.version,v)
 n.dentro='compra'
 actividad35(gente,1372)
 assert.equal(t.image.data[i],0)
 assert.equal(t.image.data[i+1],162)
 n.dentro=null
 actividad35(gente,1373)
 assert.equal(t.image.data[i+1],0)
})
