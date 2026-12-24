// Empaqueta los cuerpos y clips que usa la vista en tercera persona en un único binario comprimido.
// Origen: rama claude/assets/animaciones-humanas (personajes/01-movimiento-humano). No modifica los originales.
//   GT=/ruta/con/@gltf-transform node mise41/avatar/empaquetar.mjs <carpeta 01-movimiento-humano>
import {createRequire} from 'node:module';import fs from 'node:fs';import path from 'node:path';import {deflateSync} from 'fflate'
const r=createRequire(path.resolve(process.env.GT||'.','x.js')),{NodeIO}=r('@gltf-transform/core'),{prune,resample,dedup}=r('@gltf-transform/functions'),{ALL_EXTENSIONS}=r('@gltf-transform/extensions')
const raiz=process.argv[2],io=new NodeIO().registerExtensions(ALL_EXTENSIONS)
const cat=JSON.parse(fs.readFileSync(raiz+'/animaciones/catalogo.json')),colores=JSON.parse(fs.readFileSync(raiz+'/modelos/colores.json'))
const JUG=['andar','andar_deprisa','correr','esprintar','subir_escaleras','bajar_escaleras','espera','espera_b','espera_c']
const VEC=['andar','andar_b','andar_deprisa','correr','andar_mayor','andar_nino','espera','espera_b','conversar_a','escuchar_a']
const PLAN={hombre:{lods:[0,1],clips:[...new Set([...JUG,...VEC])]},mujer:{lods:[1],clips:VEC},mayor:{lods:[1],clips:VEC},mayora:{lods:[1],clips:VEC},nino:{lods:[1],clips:VEC},robusto:{lods:[1],clips:VEC}}
const partes=[],indice=[],clips={}
const mete=(ruta,b)=>{indice.push([ruta,b.length]);partes.push(b)}
for(const [t,{lods,clips:C}] of Object.entries(PLAN)){
 for(const l of lods)mete(`modelos/${t}-LOD${l}.glb`,fs.readFileSync(`${raiz}/modelos/${t}-LOD${l}.glb`))
 for(const f of ['desplazamiento','vida','social']){
  const quiero=C.filter(c=>cat.clips[c]?.familia===f&&cat.clips[c].tallas[t]);if(!quiero.length)continue
  const d=await io.read(`${raiz}/animaciones/${t}/${f}.glb`)
  for(const a of d.getRoot().listAnimations())if(!quiero.includes(a.getName())){a.listChannels().forEach(c=>c.dispose());a.listSamplers().forEach(c=>c.dispose());a.dispose()}
  await d.transform(resample(),dedup(),prune({keepLeaves:true}))
  mete(`animaciones/${t}/${f}.glb`,await io.writeBinary(d))
  for(const c of quiero){clips[c]??={...cat.clips[c],tallas:{}};clips[c].tallas[t]=cat.clips[c].tallas[t]}
 }
}
const enc=s=>new TextEncoder().encode(s)
mete('animaciones/catalogo.json',enc(JSON.stringify({...cat,clips})));mete('modelos/colores.json',enc(JSON.stringify(colores)))
const cab=enc(JSON.stringify(indice)),n=4+cab.length+partes.reduce((a,b)=>a+b.length,0),o=new Uint8Array(n)
new DataView(o.buffer).setUint32(0,cab.length,true);o.set(cab,4);let k=4+cab.length;for(const p of partes){o.set(p,k);k+=p.length}
const z=deflateSync(o,{level:9});fs.writeFileSync(new URL('humanos41.bin',import.meta.url),z)
console.log(indice.map(([a,b])=>a+' '+(b/1024|0)+'K').join('\n'),'\ntotal',n/1024|0,'K → comprimido',z.length/1024|0,'K')
