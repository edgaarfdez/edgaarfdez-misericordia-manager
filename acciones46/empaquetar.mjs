// PK=ruta/node_modules node acciones46/empaquetar.mjs → clips46.bin (movimientos) y bus46.bin (autobús B01 con interior)
import fs from 'node:fs';import {createRequire} from 'node:module';import {CLIPS46} from './reparto46.mjs'
const r=createRequire(process.env.PK+'/x.js'),{NodeIO}=r('@gltf-transform/core'),{ALL_EXTENSIONS,EXTMeshoptCompression}=r('@gltf-transform/extensions'),{prune,dedup,resample,quantize,reorder,flatten,join,weld}=r('@gltf-transform/functions'),{MeshoptEncoder,MeshoptDecoder}=r('meshoptimizer')
await MeshoptEncoder.ready;await MeshoptDecoder.ready
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder})
const cat=JSON.parse(fs.readFileSync('personajes/02-viveiro-humano/animaciones/catalogo.json')).clips
const partes=[],ind={},fichas={};let pos=0
const mete=(k,b)=>{ind[k]=[pos,b.length];partes.push(Buffer.from(b));pos+=b.length;const s=(4-pos%4)%4;partes.push(Buffer.alloc(s));pos+=s;console.log(k,(b.length/1024|0)+' KB')}
for(const t in CLIPS46){
 const por={};for(const c of CLIPS46[t]){const f=cat[c];if(!f?.tallas[t])throw Error(`${t} no tiene ${c}`);(por[f.familia]??=[]).push(c)}
 for(const fam in por){const falta=new Set(por[fam])
  for(const q of ['01-movimiento-humano','02-viveiro-humano']){const f=`personajes/${q}/animaciones/${t}/${fam}.glb`;if(!falta.size||!fs.existsSync(f))continue
   const e=await io.read(f),van=[];for(const a of e.getRoot().listAnimations())if(falta.has(a.getName())){falta.delete(a.getName());van.push(a.getName())}else{a.listChannels().forEach(c=>c.dispose());a.listSamplers().forEach(c=>c.dispose());a.dispose()}
   if(!van.length)continue;await e.transform(resample({tolerance:2e-4}),dedup(),prune({keepLeaves:true}));e.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.FILTER});mete(`anim/${t}/${fam}/${q.slice(0,2)}`,await io.writeBinary(e))}
  if(falta.size)throw Error('Faltan '+[...falta])
  for(const c of por[fam]){const {tallas,procedencia,descripcion,captura_base,esqueleto,biblioteca,...f}=cat[c];(fichas[c]??={...f,tallas:{}}).tallas[t]=tallas[t]}}
}
const escribe=(f)=>{const j=Buffer.from(JSON.stringify({ind,fichas})),l=(4-j.length%4)%4,c=Buffer.concat([j,Buffer.alloc(l,32)]),n=Buffer.alloc(4);n.writeUInt32LE(c.length);fs.writeFileSync(f,Buffer.concat([n,c,...partes]));console.log(f,(fs.statSync(f).size/1048576).toFixed(2)+' MB')}
escribe('acciones46/clips46.bin')
// Coche del presidente con habitáculo: la misma berlina T02 de la flota (T01 deformada), con asientos, volante y cristal translúcido
{const {VARIANTE}=await import('../vehiculos43/variantes.mjs'),f=VARIANTE.T02.f,c=await io.read('assets/nueva-generacion/vehiculos/glb/MM-VEH-T01_LOD1.glb');for(const n of c.getRoot().listNodes())if(/^(ANCLA_|RUEDA_|PATA)/.test(n.getName()))n.dispose()
 await c.transform(flatten(),dedup(),join({keepNamed:false}));const {clearNodeTransform}=r('@gltf-transform/functions');for(const n of c.getRoot().listNodes())if(n.getMesh())clearNodeTransform(n)
 const listo=new Set();for(const m of c.getRoot().listMeshes())for(const p of m.listPrimitives()){const P=p.getAttribute('POSITION'),N=p.getAttribute('NORMAL');if(listo.has(P))continue;listo.add(P);const a=[],n=[],e=2e-3;for(let i=0;i<P.getCount();i++){P.getElement(i,a);const o=f(...a),J=[0,1,2].map(k=>{const w=a.slice();w[k]+=e;return f(...w).map((v,j)=>(v-o[j])/e)});P.setElement(i,o)
   // normal con la inversa traspuesta: cofactores del jacobiano
   if(N&&!listo.has(N)){N.getElement(i,n);const [A,B,C]=J,x=(u,v)=>[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],q=[x(B,C),x(C,A),x(A,B)],g=[0,1,2].map(k=>q[0][k]*n[0]+q[1][k]*n[1]+q[2][k]*n[2]),h=Math.hypot(...g)||1;N.setElement(i,g.map(v=>v/h))}}
  if(N)listo.add(N)}
 await c.transform(join(),weld(),prune(),reorder({encoder:MeshoptEncoder}),quantize({quantizePosition:14,quantizeNormal:8}));c.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.QUANTIZE})
 fs.writeFileSync('acciones46/coche46.bin',await io.writeBinary(c));console.log('coche46',(fs.statSync('acciones46/coche46.bin').size/1024|0)+' KB',c.getRoot().listNodes().filter(n=>n.getMesh()).length,'nodos',c.getRoot().listMaterials().map(m=>m.getName()).join(' '))}
const d=await io.read('assets/nueva-generacion/vehiculos/glb/MM-VEH-B01_LOD1.glb');for(const n of d.getRoot().listNodes())if(/^(LUZ_|ANCLA_)/.test(n.getName()))n.dispose()
await d.transform(flatten(),dedup(),join(),weld(),prune(),reorder({encoder:MeshoptEncoder}),quantize({quantizePosition:14,quantizeNormal:8}));d.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.QUANTIZE})
fs.writeFileSync('acciones46/bus46.bin',await io.writeBinary(d));console.log('bus46',(fs.statSync('acciones46/bus46.bin').size/1024|0)+' KB',d.getRoot().listMeshes().length,'mallas',d.getRoot().listMaterials().map(m=>m.getName()+(m.getAlphaMode()!=='OPAQUE'?'*':'')).join(' '))
