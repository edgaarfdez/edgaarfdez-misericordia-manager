// Empaqueta las piezas urbanas de Nueva Generación (MM-URB) que se colocan en el casco. Mismo formato que vehiculos43/flota43.bin.
//   node rescate44/fuente/piezas.mjs   → rescate44/piezas44.bin   (los GLB originales no se tocan)
import fs from 'node:fs'
import * as T from 'three'
import {deflateSync} from 'fflate'
const DIR='assets/nueva-generacion/urbano/glb/MM-URB-',LISTA={JARDINERA_BALCON:1,MACETA_GRANDE:1,PIZARRA_MENU:0,BARRIL_MESA:1,EXPOSITOR_FRUTA:1,FAROL_PARED:1,PORTERO_AUTOMATICO:1,ARMARIO_CONTADOR:1,CHIMENEA:1,ANTENA_TV:2,SHUNT_VENTILACION:2,TAPA_REGISTRO_RED:1,TAPA_REGISTRO_CUAD:0,TAPA_ACOMETIDA:1,SUMIDERO_REJA:1}
// Tonos corregidos tras verlos a pleno sol: barro cocido y roble, no plástico naranja
const PINTA={'JARDINERA_BALCON.CERAMICA':[.17,.078,.046],'BARRIL_MESA.MADERA_CLARA':[.115,.066,.036],'PIZARRA_MENU.MADERA_CLARA':[.16,.095,.052]}
const srgb=c=>Math.round(255*Math.min(1,Math.max(0,c<=.0031308?12.92*c:1.055*c**(1/2.4)-.055)))
const indice=[],trozos=[]
for(const [n,lod] of Object.entries(LISTA)){
 const b=fs.readFileSync(`${DIR}${n}_LOD${lod}.glb`),k=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+k)),bin=b.subarray(28+k),d={p:[],n:[],c:[],m:[],i:[]}
 const dato=i=>{const a=j.accessors[i],v=j.bufferViews[a.bufferView],o=(v.byteOffset||0)+(a.byteOffset||0),k={SCALAR:1,VEC3:3}[a.type],C={5126:[4,'readFloatLE'],5123:[2,'readUInt16LE'],5125:[4,'readUInt32LE'],5121:[1,'readUInt8']}[a.componentType],p=v.byteStride||C[0]*k,r=[];for(let e=0;e<a.count;e++)for(let c=0;c<k;c++)r.push(bin[C[1]](o+e*p+c*C[0]));return r}
 const anda=(i,M)=>{const o=j.nodes[i],W=M.clone().multiply(new T.Matrix4().compose(new T.Vector3(...o.translation||[0,0,0]),new T.Quaternion(...o.rotation||[0,0,0,1]),new T.Vector3(...o.scale||[1,1,1])))
  if(o.mesh!==undefined)for(const q of j.meshes[o.mesh].primitives){
   const m=j.materials[q.material],r=m.pbrMetallicRoughness||{},f=PINTA[n+'.'+m.name]||r.baseColorFactor||[1,1,1],b0=d.p.length/3,pos=dato(q.attributes.POSITION),nor=dato(q.attributes.NORMAL),N=new T.Matrix3().getNormalMatrix(W),v=new T.Vector3()
   // acaba: x tinte de instancia · y rugosidad · z metal · w luz propia de noche
   const tinte=m.name==='FLOR'||n==='MACETA_GRANDE'&&m.name==='CERAMICA'?255:0,luz=/^LUZ/.test(m.name)||m.name==='CRISTAL'&&n==='FAROL_PARED'?255:0
   for(let e=0;e<pos.length;e+=3){v.set(pos[e],pos[e+1],pos[e+2]).applyMatrix4(W);d.p.push(...v.toArray().map(x=>Math.round(x*4e3)));v.set(nor[e],nor[e+1],nor[e+2]).applyMatrix3(N).normalize();d.n.push(...v.toArray().map(x=>Math.round(x*127)));d.c.push(...f.slice(0,3).map(c=>srgb(c)));d.m.push(tinte,Math.round(255*(r.roughnessFactor??1)),Math.round(255*Math.min(.6,r.metallicFactor??0)),luz)}
   for(const i of dato(q.indices))d.i.push(b0+i)}
  for(const c of o.children||[])anda(c,W)}
 for(const i of j.scenes[0].nodes)anda(i,new T.Matrix4())
 const nv=d.p.length/3,o=Int16Array.from(d.p,(v,k)=>k<3?v:v-d.p[k-3]);if(nv>65535)throw Error(n)
 indice.push([n,nv,d.i.length]);trozos.push(...[o,new Int8Array(d.n),new Uint8Array(d.c),new Uint8Array(d.m),new Uint16Array(d.i)].map(a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength)));console.log(n.padEnd(20),d.i.length/3,'triángulos')
}
const cab=Buffer.from(JSON.stringify({indice})),n=Buffer.alloc(4);n.writeUInt32LE(cab.length)
const z=deflateSync(Buffer.concat([n,cab,...trozos]),{level:9});fs.writeFileSync('rescate44/piezas44.bin',z);console.log((z.length/1024).toFixed(0)+' KB')
