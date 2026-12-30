// Paso 3 de 3 · Une malla, sombra y texturas y comprime. PK=ruta/node_modules node museo46/taller/empaquetar.mjs carpeta [--privado]
// → museo46/patrimonio46.bin (público) o museo46/privado/privado46.bin (solo san_juan y magdalena; no se sube)
import fs from 'node:fs';import {createRequire} from 'node:module'
const r=createRequire(process.env.PK+'/x.js'),{NodeIO}=r('@gltf-transform/core'),{ALL_EXTENSIONS,EXTMeshoptCompression,EXTTextureWebP}=r('@gltf-transform/extensions'),{prune,dedup,reorder,quantize}=r('@gltf-transform/functions'),{MeshoptEncoder}=r('meshoptimizer'),sharp=r('sharp')
await MeshoptEncoder.ready;const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder}),dir=process.argv[2],priv=process.argv.includes('--privado')
// Lado máximo por pieza: color y relieve de cerca. El de lejos baja a 512.
const LADO={ecce:[2048,1024],clemencia:[1024,512],trono_ecce:[1024,512],trono_clemencia:[2048,1024],corona:[2048,1024],tunicas:[1024,512],san_juan:[2048,1024],magdalena:[2048,1024]}
const L=priv?['san_juan','magdalena']:['ecce','clemencia','trono_ecce','trono_clemencia','corona','tunicas'],partes=[],ind={};let pos=0
const mete=(k,b,extra)=>{ind[k]=[pos,b.length];partes.push(Buffer.from(b));pos+=b.length;const s=(4-pos%4)%4;partes.push(Buffer.alloc(s));pos+=s;console.log(k.padEnd(20),(b.length/1024|0)+' KB',extra??'')}
for(const k of L)for(const n of ['b','a']){
 const f=`${dir}/${k}-${n}.glb`;if(!fs.existsSync(f)){if(n==='a')console.warn('falta',f);continue}
 const d=await io.read(f),R=d.getRoot(),som=JSON.parse(fs.readFileSync(`${dir}/${k}-${n}.som.json`)),B=R.listBuffers()[0]
 R.listMeshes().forEach((m,i)=>m.listPrimitives().forEach((p,j)=>{const s=som[i+'_'+j];if(!s)throw Error('sin sombra '+k+i+'_'+j);p.setAttribute('_SOM',d.createAccessor().setType('VEC4').setArray(new Uint8Array(s.flat())).setNormalized(true).setBuffer(B));for(const c of ['TANGENT','TEXCOORD_1'])p.setAttribute(c,null)
  const M=p.getMaterial();if(M){for(const e of ['KHR_materials_specular','KHR_materials_emissive_strength','KHR_materials_clearcoat','KHR_materials_sheen'])M.setExtension(e,null);M.setEmissiveFactor([0,0,0]).setEmissiveTexture(null)}}))
 const normales=new Set(R.listMaterials().map(m=>m.getNormalTexture()).filter(Boolean)),color=new Set(R.listMaterials().map(m=>m.getBaseColorTexture()).filter(Boolean))
 for(const t of R.listTextures()){const [w,h]=t.getSize(),mx=n==='b'?512:color.has(t)?LADO[k][0]:normales.has(t)?LADO[k][0]:LADO[k][1],e=Math.min(1,mx/Math.max(w,h));t.setImage(await sharp(t.getImage()).resize(Math.round(w*e),Math.round(h*e),{kernel:'lanczos3'}).webp({quality:normales.has(t)?78:80,alphaQuality:90,effort:6,smartSubsample:true}).toBuffer()).setMimeType('image/webp')}
 for(const e of R.listExtensionsUsed())if(/specular|emissive|clearcoat|sheen/.test(e.extensionName))e.dispose()
 d.createExtension(EXTTextureWebP).setRequired(true)
 await d.transform(dedup(),prune({keepLeaves:true,keepAttributes:true}),reorder({encoder:MeshoptEncoder}),quantize({quantizePosition:14,quantizeNormal:8,quantizeTexcoord:12,quantizeColor:8,pattern:/^(POSITION|NORMAL|TEXCOORD|COLOR)/}))
 d.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.QUANTIZE});mete(k+'/'+n,await io.writeBinary(d),'texturas '+(R.listTextures().reduce((s,t)=>s+t.getImage().length,0)/1024|0)+' KB')
}
const j=Buffer.from(JSON.stringify(ind)),c=Buffer.alloc(4);c.writeUInt32LE(j.length);const sal=priv?'museo46/privado/privado46.bin':'museo46/patrimonio46.bin';fs.writeFileSync(sal,Buffer.concat([c,j,Buffer.alloc((4-(4+j.length)%4)%4),...partes]));console.log(sal,(fs.statSync(sal).size/1048576).toFixed(2)+' MB')
