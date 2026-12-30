// Une los pilotos NG-1.0 en mallas ligeras para instanciar. Uso: node vehiculos43/empaquetar.mjs
// Entrada: assets/nueva-generacion/vehiculos/glb (maestros sin tocar). Salida: vehiculos43/flota43.bin
import fs from 'node:fs'
import * as T from 'three'
import {deflateSync} from 'fflate'
const DIR='assets/nueva-generacion/vehiculos/glb/MM-VEH-',NIVEL={a:1,b:2,c:3}
// El habitáculo no se ve: el cristal se dibuja opaco. El reflector del faro queda a la vista sin su tulipa.
const FUERA=/^(SALPICADERO|TAPICERIA|INTERIOR|PANTALLA|VIDRIO_FARO)/,NODOS_FUERA=/^(INTERIOR|ANCLA|PATA_CABRA|VOLANTE)/
const lineal=c=>Math.round(255*Math.min(1,Math.max(0,c<=.0031308?12.92*c:1.055*c**(1/2.4)-.055)))
function lee(f){
 const b=fs.readFileSync(f),n=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+n)),bin=b.subarray(28+n)
 const dato=i=>{const a=j.accessors[i],v=j.bufferViews[a.bufferView],o=(v.byteOffset||0)+(a.byteOffset||0),k={SCALAR:1,VEC2:2,VEC3:3}[a.type],C={5126:[4,'readFloatLE'],5123:[2,'readUInt16LE'],5125:[4,'readUInt32LE'],5121:[1,'readUInt8']}[a.componentType],p=v.byteStride||C[0]*k,r=[]
  for(let e=0;e<a.count;e++)for(let c=0;c<k;c++)r.push(bin[C[1]](o+e*p+c*C[0]));return r}
 return {j,dato}
}
// 0.45 · Tres carrocerías más a partir del turismo NG-1.0 (T01), deformando la malla con funciones suaves: berlina, familiar y todocamino.
// Las normales se corrigen con el jacobiano de la deformación. f(x,y,z) → [x,y,z] en metros, frente en +z.
const S=(a,b,v)=>{const t=Math.min(1,Math.max(0,(v-a)/(b-a)));return t*t*(3-2*t)}
const VARIANTE={
 T02:{base:'T01',rueda:1,f:(x,y,z)=>{const at=S(-1.05,-1.95,z),alto=S(.965,1.03,y),luna=S(1.0,1.40,y)*S(-.75,-1.75,z);return [x*(1-.03*luna),y-.045*luna*S(1.1,1.4,y)-.01*S(1.2,1.46,y),z-.47*at*(1-alto)+.20*luna+.10*S(1.4,2.05,z)*(1-S(.7,1,y))]}},
 T03:{base:'T01',rueda:1,f:(x,y,z)=>{const at=S(-.70,-1.80,z),alto=S(.95,1.38,y);return [x*(1+.012*alto*at),y+.035*S(1.2,1.46,y)*S(-.2,-1.5,z),z-.40*at-.13*at*alto+.06*S(1.4,2.05,z)]}},
 T04:{base:'T01',rueda:1.13,f:(x,y,z)=>{const alza=.075*S(.16,.40,y),techo=.115*S(.95,1.42,y);return [x*(1.04+.015*S(1.0,1.4,y)),y+alza+techo,z*1.035-.10*S(-1.0,-1.8,z)*S(.95,1.35,y)+.05*S(1.5,2.05,z)*S(.35,.8,y)]}}}
let deforma=null
const vacia=()=>({p:[],n:[],c:[],m:[],i:[]})
function suma(d,pos,nor,ind,M,color,extra){
 const b=d.p.length/3,v=new T.Vector3(),N=new T.Matrix3().getNormalMatrix(M)
 for(let k=0;k<pos.length;k+=3){v.set(pos[k],pos[k+1],pos[k+2]).applyMatrix4(M);const q=deforma&&[v.x,v.y,v.z];if(q)v.set(...deforma(...q));d.p.push(Math.round(v.x*4e3),Math.round(v.y*4e3),Math.round(v.z*4e3));v.set(nor[k],nor[k+1],nor[k+2]).applyMatrix3(N).normalize();if(q){const e=2e-3,o=deforma(...q),J=[0,1,2].map(i=>{const w=q.slice();w[i]+=e;return deforma(...w).map((a,j)=>(a-o[j])/e)});v.applyMatrix3(new T.Matrix3().set(J[0][0],J[1][0],J[2][0],J[0][1],J[1][1],J[2][1],J[0][2],J[1][2],J[2][2]).invert().transpose()).normalize()}d.n.push(Math.round(v.x*127),Math.round(v.y*127),Math.round(v.z*127));d.c.push(...color);d.m.push(...extra)}
 for(const i of ind)d.i.push(b+i)
}
const indice=[],trozos=[];let total=0
const guarda=(id,d)=>{
 if(!d.i.length)return;const nv=d.p.length/3
 if(nv>65535)throw Error(id+' supera 65.535 vértices')
 // posiciones con diferencia respecto al vértice anterior: comprimen mucho mejor
 const p=new Int32Array(d.p),o=new Int16Array(p.length);for(let k=0;k<p.length;k++){const q=k<3?p[k]:p[k]-p[k-3];if(Math.abs(q)>32767)throw Error(id+': diferencia fuera de rango');o[k]=q}
 const partes=[o,new Int8Array(d.n),new Uint8Array(d.c),new Uint8Array(d.m),new Uint16Array(d.i)].map(a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength))
 indice.push([id,nv,d.i.length]);trozos.push(...partes);total+=d.i.length/3;console.log(id.padEnd(16),String(d.i.length/3).padStart(6),'triángulos')
}
const ruedas={}
for(const modelo of ['T01','T02','T03','T04','F01','M01'])for(const [k,lod] of Object.entries(NIVEL)){
 const V=VARIANTE[modelo],{j,dato}=lee(`${DIR}${V?.base??modelo}_LOD${lod}.glb`),D={cuerpo:vacia(),cruce:vacia(),trasera:vacia(),inter_I:vacia(),inter_D:vacia()},R={}
 const anda=(i,M,rueda)=>{
  const o=j.nodes[i],nombre=o.name||'';if(NODOS_FUERA.test(nombre))return
  const L=new T.Matrix4();if(o.matrix)L.fromArray(o.matrix);else L.compose(new T.Vector3(...o.translation||[0,0,0]),new T.Quaternion(...o.rotation||[0,0,0,1]),new T.Vector3(...o.scale||[1,1,1]))
  let W=M.clone().multiply(L)
  if(/^RUEDA_/.test(nombre)){const p=new T.Vector3().setFromMatrixPosition(W);if(V){const y=p.y;p.set(...V.f(p.x,p.y,p.z));p.y=y*V.rueda}(ruedas[modelo]??={})[nombre]=p.toArray().map(v=>+v.toFixed(4));rueda=nombre;R[nombre]=vacia();W=W.clone().setPosition(0,0,0)}
  if(o.mesh!==undefined)for(const q of j.meshes[o.mesh].primitives){
   const m=j.materials[q.material],n=m.name;if(FUERA.test(n))continue
   const r=m.pbrMetallicRoughness,f=n.startsWith('VIDRIO')?[.012,.018,.022]:r.baseColorFactor||[1,1,1],tinte=n==='PINTURA'?255:0
   const color=n==='MATRICULA'?[205,206,200]:f.slice(0,3).map(lineal),extra=[tinte,Math.round(255*(n.startsWith('VIDRIO')?.09:r.roughnessFactor??1)),Math.round(255*Math.min(.6,r.metallicFactor??1)),0]
   const pos=dato(q.attributes.POSITION),nor=dato(q.attributes.NORMAL),ind=q.indices===undefined?[...Array(pos.length/3).keys()]:dato(q.indices)
   deforma=V&&!rueda?V.f:null;const WR=V&&rueda?W.clone().premultiply(new T.Matrix4().makeScale(V.rueda,V.rueda,V.rueda)):W
   suma(rueda?R[rueda]:D.cuerpo,pos,nor,ind,WR,color,extra)
   if(!rueda&&/^LUZ_/.test(n)){const s=/CRUCE|DIURNA/.test(n)?'cruce':/POSICION|FRENO/.test(n)?'trasera':/INTERMITENTE/.test(n)?'inter_'+(new T.Vector3(...pos.slice(0,3)).applyMatrix4(W).x<0?'D':'I'):null;if(s)suma(D[s],pos,nor,ind,W,[255,255,255],[0,255,0,0])}
   deforma=null
  }
  for(const c of o.children||[])anda(c,W,rueda)
 }
 for(const i of j.scenes[j.scene||0].nodes)anda(i,new T.Matrix4(),null)
 for(const s in D)guarda(`${modelo}${k}_${s}`,D[s])
 if(modelo==='M01'){guarda(`M01${k}_rd`,R.RUEDA_D);guarda(`M01${k}_rt`,R.RUEDA_T)}else guarda(`${modelo}${k}_rueda`,R.RUEDA_DI)
}
// Piezas del kit de infraestructura viaria que coloca infra43.js
for(const n of ['SEM_VEHICULO','SEM_PEATON','FAROLA_BACULO','CONTENEDOR_VERDE','CONTENEDOR_AMARILLO','REGISTRO']){
 const {j,dato}=lee(`infraestructura-viaria/glb/kit/${n}.glb`),fijo=vacia(),luces={}
 const anda=(i,M)=>{const o=j.nodes[i],W=M.clone().multiply(new T.Matrix4().compose(new T.Vector3(...o.translation||[0,0,0]),new T.Quaternion(...o.rotation||[0,0,0,1]),new T.Vector3(...o.scale||[1,1,1])))
  if(o.mesh!==undefined)for(const q of j.meshes[o.mesh].primitives){const m=j.materials[q.material],r=m.pbrMetallicRoughness||{},f=r.baseColorFactor||[1,1,1],pos=dato(q.attributes.POSITION),nor=dato(q.attributes.NORMAL),ind=dato(q.indices)
   suma(fijo,pos,nor,ind,W,f.slice(0,3).map(lineal),[0,Math.round(255*(r.roughnessFactor??1)),Math.round(255*Math.min(.6,r.metallicFactor??1)),0])
   if(/^LUZ_/.test(m.name))suma(luces[m.name]??=vacia(),pos,nor,ind,W,[255,255,255],[0,255,0,0])}
  for(const c of o.children||[])anda(c,W)}
 for(const i of j.scenes[0].nodes)anda(i,new T.Matrix4());guarda('K'+n,fijo);for(const l in luces)guarda(`K${n}_${l}`,luces[l])
}
const cab=Buffer.from(JSON.stringify({indice,ruedas,medidas:{T01:[1.77,1.46,4.083],T02:[1.77,1.45,4.65],T03:[1.79,1.495,4.62],T04:[1.86,1.65,4.33],F01:[1.93,1.97,5.094],M01:[.8,1.284,2.05]},radios:{T01:.317,T02:.317,T03:.317,T04:.358,F01:.338}})),n=Buffer.alloc(4);n.writeUInt32LE(cab.length)
const z=deflateSync(Buffer.concat([n,cab,...trozos]),{level:9});fs.writeFileSync('vehiculos43/flota43.bin',z);console.log('total',total,'triángulos ·',(z.length/1024).toFixed(0),'KB')
