// Cruz de guía y farol de escolta para el museo. No rehace las demás piezas: añade «enseres/a» a museo46/patrimonio46.bin.
// 1) PK=… node museo46/taller/enseres47.mjs prepara carpeta   2) python3 museo46/taller/sombras.py carpeta   3) PK=… node museo46/taller/enseres47.mjs une carpeta
import fs from 'node:fs';import {createRequire} from 'node:module'
const r=createRequire(process.env.PK+'/x.js'),{NodeIO}=r('@gltf-transform/core'),{ALL_EXTENSIONS,EXTMeshoptCompression,EXTTextureWebP}=r('@gltf-transform/extensions'),{prune,dedup,weld,simplify,join,flatten,unpartition,mergeDocuments,reorder,quantize}=r('@gltf-transform/functions'),{MeshoptEncoder,MeshoptSimplifier}=r('meshoptimizer'),sharp=r('sharp')
await MeshoptEncoder.ready;await MeshoptSimplifier.ready;const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder}),[modo,dir]=process.argv.slice(2),P='patrimonio/05-enseres-cortejo/modelos/',SAL='museo46/patrimonio46.bin'
if(modo==='prepara'){
 const base=await io.read(P+'cruz-de-guia.glb'),otro=await io.read(P+'farol-de-escolta.glb');mergeDocuments(base,otro);const R=base.getRoot(),[A,B]=R.listScenes();R.setDefaultScene(A)
 for(const [s,n] of [[A,'cruz'],[B,'farol']]){const g=base.createNode(n);for(const c of s.listChildren()){s.removeChild(c);g.addChild(c)}A.addChild(g)}B.dispose()
 for(const n of R.listNodes())if(/^ANCLA/.test(n.getName()))n.dispose()
 await base.transform(prune(),dedup(),weld(),simplify({simplifier:MeshoptSimplifier,ratio:.6,error:.0008}),unpartition())
 // Una malla por material dentro de cada pieza
 for(const g of A.listChildren()){const por=new Map();const anda=n=>{const m=n.getMesh(),W=n.getWorldMatrix();if(m)for(const p of m.listPrimitives()){const k=p.getMaterial();(por.get(k)??por.set(k,[]).get(k)).push([p,W])}for(const c of n.listChildren())anda(c)};anda(g);const mal=base.createMesh(g.getName())
  const buf=R.listBuffers()[0];for(const [m,L] of por){const pos=[],nor=[],uv=[],ix=[];let b=0;for(const [p,W] of L){const X=p.getAttribute('POSITION'),N=p.getAttribute('NORMAL'),U=p.getAttribute('TEXCOORD_0'),v=[],I=p.getIndices();for(let i=0;i<X.getCount();i++){X.getElement(i,v);pos.push(W[0]*v[0]+W[4]*v[1]+W[8]*v[2]+W[12],W[1]*v[0]+W[5]*v[1]+W[9]*v[2]+W[13],W[2]*v[0]+W[6]*v[1]+W[10]*v[2]+W[14]);N.getElement(i,v);const q=[W[0]*v[0]+W[4]*v[1]+W[8]*v[2],W[1]*v[0]+W[5]*v[1]+W[9]*v[2],W[2]*v[0]+W[6]*v[1]+W[10]*v[2]],l=Math.hypot(...q)||1;nor.push(...q.map(t=>t/l));const w=[0,0];U?.getElement(i,w);uv.push(...w)}for(let i=0;i<I.getCount();i++)ix.push(I.getScalar(i)+b);b+=X.getCount()}
   const ac=(t,a)=>base.createAccessor().setType(t).setArray(a).setBuffer(buf);mal.addPrimitive(base.createPrimitive().setMaterial(m).setAttribute('POSITION',ac('VEC3',new Float32Array(pos))).setAttribute('NORMAL',ac('VEC3',new Float32Array(nor))).setAttribute('TEXCOORD_0',ac('VEC2',new Float32Array(uv))).setIndices(ac('SCALAR',new Uint32Array(ix))));console.log(g.getName(),m.getName(),ix.length/3,'triángulos')}
  const quita=n=>{for(const c of n.listChildren())quita(c);n.dispose()};for(const c of g.listChildren())quita(c);g.setMesh(mal)}
 await base.transform(prune({keepAttributes:true}),unpartition());fs.mkdirSync(dir,{recursive:true});await io.write(dir+'/enseres-a.glb',base)
}else{
 const d=await io.read(dir+'/enseres-a.glb'),R=d.getRoot(),B=R.listBuffers()[0],som=JSON.parse(fs.readFileSync(dir+'/enseres-a.som.json'))
 R.listMeshes().forEach((m,i)=>m.listPrimitives().forEach((p,j)=>{const s=som[i+'_'+j];if(!s)throw Error('sin sombra '+i+'_'+j);p.setAttribute('_SOM',d.createAccessor().setType('VEC4').setArray(new Uint8Array(s.flat())).setNormalized(true).setBuffer(B));p.getMaterial().setEmissiveFactor([0,0,0]).setEmissiveTexture(null)}))
 for(const t of R.listTextures())t.setImage(await sharp(t.getImage()).resize(1024,1024,{fit:'inside',withoutEnlargement:true}).webp({quality:80,effort:6}).toBuffer()).setMimeType('image/webp')
 if(R.listTextures().length)d.createExtension(EXTTextureWebP).setRequired(true)
 await d.transform(reorder({encoder:MeshoptEncoder}),quantize({quantizePosition:14,quantizeNormal:8,quantizeTexcoord:12,pattern:/^(POSITION|NORMAL|TEXCOORD)/}));d.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.QUANTIZE});const nuevo=Buffer.from(await io.writeBinary(d))
 const v=fs.readFileSync(SAL),n=v.readUInt32LE(0),ind=JSON.parse(v.subarray(4,4+n)),o=4+n+(4-(4+n)%4)%4;let D=v.subarray(o);if(ind['enseres/a'])D=D.subarray(0,ind['enseres/a'][0]);else D=Buffer.concat([D,Buffer.alloc((4-D.length%4)%4)])
 ind['enseres/a']=[D.length,nuevo.length];const j=Buffer.from(JSON.stringify(ind)),c=Buffer.alloc(4);c.writeUInt32LE(j.length);fs.writeFileSync(SAL,Buffer.concat([c,j,Buffer.alloc((4-(4+j.length)%4)%4),D,nuevo]));console.log('enseres/a',nuevo.length>>10,'KB ·',SAL,(fs.statSync(SAL).size/1048576).toFixed(2),'MB')
}
