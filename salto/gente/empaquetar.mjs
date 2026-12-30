// PK=ruta/node_modules node salto/gente/empaquetar.mjs → salto/gente/gente45.bin
import fs from 'node:fs';import {createRequire} from 'node:module';import {ROSTROS,ROPAS,CLIPS,PROTAGONISTAS} from './reparto45.mjs'
const r=createRequire(process.env.PK+'/x.js'),{NodeIO}=r('@gltf-transform/core'),{ALL_EXTENSIONS,EXTMeshoptCompression,EXTTextureWebP}=r('@gltf-transform/extensions'),{prune,dedup,resample,quantize,textureCompress,reorder}=r('@gltf-transform/functions'),{MeshoptEncoder,MeshoptDecoder}=r('meshoptimizer'),sharp=r('sharp')
await MeshoptEncoder.ready;await MeshoptDecoder.ready
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder})
const CAR='personajes/02-viveiro-humano/modelos/',ROP='assets/nueva-generacion/personas/glb/conjuntos/',cat=JSON.parse(fs.readFileSync('personajes/02-viveiro-humano/animaciones/catalogo.json')).clips
const partes=[],ind={};let pos=0;const mete=(k,b)=>{ind[k]=[pos,b.length];partes.push(Buffer.from(b));pos+=b.length;const s=(4-pos%4)%4;partes.push(Buffer.alloc(s));pos+=s;console.log(k,(b.length/1024|0)+' KB')}
import {createHash} from 'node:crypto'
const comunes=new Map()
async function modelo(f,l,cara){
 const d=await io.read(f)
 for(const t of d.getRoot().listTextures()){const n=(t.getName()+t.getURI()),im=sharp(t.getImage()),m=await im.metadata(),pelo=m.hasAlpha&&t.getMimeType()==='image/png',lado=Math.min(m.width,l);const normal=d.getRoot().listMaterials().some(x=>x.getNormalTexture()===t);t.setImage(await sharp(t.getImage()).resize(lado,lado).webp({quality:normal?82:80,alphaQuality:85,effort:6,smartSubsample:normal}).toBuffer()).setMimeType('image/webp');void n;void pelo}
 d.createExtension(EXTTextureWebP).setRequired(true)
 // El pelo es la misma hoja en todas las cabezas: se guarda una vez y el juego la vuelve a poner
 for(const t of d.getRoot().listTextures()){const b=t.getImage(),h=createHash('md5').update(b).digest('hex').slice(0,8);(comunes.get(h)??comunes.set(h,{n:0,b}).get(h)).n++;t.setName('h'+h)}
 await d.transform(dedup(),prune({keepLeaves:true}),reorder({encoder:MeshoptEncoder}),quantize({quantizePosition:14,quantizeNormal:9,quantizeTexcoord:13,quantizeWeight:8,pattern:/^(POSITION|NORMAL|TEXCOORD|COLOR|WEIGHTS)/,patternTargets:/^POSITION$/}))
 d.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.QUANTIZE});return d
}
const L=[];for(const t in ROSTROS)for(const c of ROSTROS[t])L.push(['cara/'+c,await modelo(`${CAR}MM-CAR-${c}_LOD1.glb`,512,true)])
const ropas=new Set(Object.values(ROPAS).flat());for(const c of ropas)L.push(['ropa/'+c,await modelo(`${ROP}MM-ROP-${c}_LOD1.glb`,512)])
const punto=await sharp({create:{width:1,height:1,channels:3,background:'#fff'}}).webp().toBuffer()
for(const [h,c] of comunes)if(c.n>3)mete('comun/h'+h,c.b)
for(const [k,d] of L){for(const t of d.getRoot().listTextures())if(comunes.get(t.getName().slice(1)).n>3)t.setImage(punto);mete(k,await io.writeBinary(d))}
void PROTAGONISTAS
const fichas={}
for(const t in CLIPS){
 const por={};for(const c of new Set(CLIPS[t])){const f=cat[c];if(!f?.tallas[t]||f.raiz){console.warn('sin clip',t,c);continue}(por[f.familia]??=[]).push(c)}
 let d=null
 for(const fam in por){const ru=['01-movimiento-humano','02-viveiro-humano'].map(q=>`personajes/${q}/animaciones/${t}/${fam}.glb`).filter(fs.existsSync);let hecho=[]
  for(const f of ru){const e=await io.read(f);for(const a of e.getRoot().listAnimations())if(!por[fam].includes(a.getName())||hecho.includes(a.getName())){a.listChannels().forEach(c=>c.dispose());a.listSamplers().forEach(c=>c.dispose());a.dispose()}else hecho.push(a.getName())
   if(!e.getRoot().listAnimations().length)continue;await e.transform(resample({tolerance:2e-4}),dedup(),prune({keepLeaves:true}));for(const b of e.getRoot().listAccessors())void b
   e.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.FILTER});mete(`anim/${t}/${fam}/${ru.indexOf(f)}`,await io.writeBinary(e))}
  const falta=por[fam].filter(c=>!hecho.includes(c));if(falta.length)console.warn('faltan',t,fam,falta)
  for(const c of hecho)(fichas[c]??={familia:cat[c].familia,ciclo:cat[c].ciclo,raiz:cat[c].raiz,tallas:{}}).tallas[t]=cat[c].tallas[t]}
 void d
}
const j=Buffer.from(JSON.stringify({ind,fichas})),n=Buffer.alloc(4);n.writeUInt32LE(j.length);fs.writeFileSync('salto/gente/gente45.bin',Buffer.concat([n,j,...partes]));console.log((fs.statSync('salto/gente/gente45.bin').size/1048576).toFixed(2)+' MB')
