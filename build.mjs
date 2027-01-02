import {compactar} from './compactar.mjs'
import { build } from "esbuild";
import fs from "node:fs";
import path from "node:path";
import {gzipSync} from "node:zlib";
const locked=JSON.parse(fs.readFileSync('package-lock.json','utf8')).packages
for(const name of Object.keys(locked[''].dependencies)){
  const key='node_modules/'+name
  const v=JSON.parse(fs.readFileSync(key+'/package.json','utf8')).version
  if(v!==locked[key].version)throw Error('Ejecuta npm ci. '+name+' requiere '+locked[key].version+' y se encontró '+v)
  console.log(name,v)
}
const {humanos}=await import('./mundo393/paquete.mjs')
const destino=process.argv[2]??'Misericordia.html',legible=process.argv.includes('--legible')
// Bloques binarios del HTML. Los diferidos solo se leen cuando se usan (ver nucleo39.mjs)
const BLOQUES={mapas:'grafico/mapas.bin',terreno:'altimetria/terreno.bin',flota43:'vehiculos43/flota43.bin',piezas44:'rescate44/piezas44.bin',piezas48:'milimetro48/piezas48.bin',verde48:'milimetro48/verde48.bin',humanos:'mise41/avatar/humanos41.bin',gente48:'humanidad48/gente48.bin',capilla:'modules/capilla-interior/modelos/capilla-fase4.bin',texturas45:'salto/interior/texturas45.bin',casa45:'salto/interior/casa45.bin',museo45:'salto/interior/museo45.bin',patrimonio46:'museo46/patrimonio46.bin',gente45:'salto/gente/gente45.bin',clips46:'acciones46/clips46.bin',bus46:'acciones46/bus46.bin',coche46:'acciones46/coche46.bin'}
const DIFERIDOS=new Set(['humanos','gente48','capilla','texturas45','casa45','museo45','gente45','patrimonio46','clips46','bus46','coche46'])
const porRuta=new Map(Object.entries(BLOQUES).map(([id,f])=>[path.resolve(f),id])),usados=new Set()
const comunes={bundle:true,metafile:true,write:false,minify:!legible,minifyWhitespace:true,minifySyntax:true,legalComments:'inline',target:'es2021'}
// Estado compartido entre los dos guiones: una sola copia, la del menú
const compartir={name:'compartir',setup(b){
  for(const [filtro,k] of [[/ambiente_estado\.mjs$/,'ambiente'],[/fluido\/medidor(\.js)?$|^\.\/medidor\.js$/,'medidor']])b.onResolve({filter:filtro},()=>({path:k,namespace:'nucleo'}))
  b.onLoad({filter:/.*/,namespace:'nucleo'},({path:k})=>({loader:'js',contents:k==='ambiente'?'export const ambiente=globalThis.__nucleo.ambiente.ambiente':['M','SISTEMAS','resumen','relojGPU'].map(n=>`export const ${n}=globalThis.__nucleo.medidor.${n}`).join('\n')}))
}}
const binarios={name:'binarios',setup(b){b.onLoad({filter:/\.bin$/},({path:f})=>{
  const id=porRuta.get(path.resolve(f));if(!id)throw Error('Binario sin bloque en build.mjs: '+f);usados.add(id)
  return {loader:'js',contents:DIFERIDOS.has(id)?`export const leer=()=>globalThis.__nucleo.leer('${id}').then(b=>{globalThis.__nucleo.soltar('${id}');return b})`:`export default globalThis.__nucleo.bin('${id}')`}
})}}
// Los datos grandes entran como texto para JSON.parse: el analizador de JSON es más rápido que el de código
const datos={name:'datos',setup(b){b.onLoad({filter:/\.json$/},({path:f})=>{
  if(/viario20\.json$/.test(f))return
  const t=fs.readFileSync(f,'utf8');if(t.length<20000)return
  return {loader:'js',contents:'export default JSON.parse('+JSON.stringify(JSON.stringify(JSON.parse(t)))+')'}
})}}
const menu=await build({...comunes,entryPoints:['start.js']})
const mundo=await build({...comunes,entryPoints:['mundo39.js'],plugins:[compactar,compartir,binarios,datos]})
for(const id in BLOQUES)if(!usados.has(id))throw Error('Bloque declarado y no usado: '+id)
for(const f of Object.keys(menu.metafile.inputs))if(/node_modules\/three|\.bin$|urban\.js$/.test(f))throw Error('El menú arrastra '+f)
const read=p=>fs.readFileSync(p,'utf8'),cuerpo=r=>r.outputFiles[0].text
const bloque=(id,b)=>{const z=gzipSync(b,{level:9}),gz=z.length<b.length*.97;return `<script type="text/plain" id="b39-${id}"${gz?' data-gz="1"':''}>${(gz?z:b).toString('base64')}</script>\n`}
// Cartel de la portada: fotograma del propio motor (interfaz50/prueba/cartel.mjs). Se ve mientras se levanta la villa
const cartel=()=>fs.existsSync('interfaz50/cartel.webp')?'#cartel50{background-image:url(data:image/webp;base64,'+fs.readFileSync('interfaz50/cartel.webp').toString('base64')+')}':''
const escaparate=fs.readdirSync('tienda50/arte').filter(f=>f.endsWith('.webp')).sort().map(f=>
  '<script type="text/plain" id="objeto-'+f.slice(0,-5)+'">data:image/webp;base64,'+fs.readFileSync('tienda50/arte/'+f).toString('base64')+'</script>').join('')
fs.writeFileSync(destino,
  read("template.html")
    .replace("</body>",()=>"<!--\n"+['three','lucide','fflate'].map(n=>read(`node_modules/${n}/LICENSE`)).join("\n")+"\n--></body>")
    .replace("/*css*/",()=>read("interfaz50/fuentes.css")+read("style.css")+read("interfaz50/estilo.css").replace(/\/\*[^]*?\*\//g,"").replace(/\n\s*/g,"")+read('tienda50/tienda.css')+cartel())
    .replace("/*bundle*/",()=>cuerpo(menu).replaceAll("</script","<\\/script"))
    .replace("<!--bloques-->",()=>escaparate+bloque('mapas',fs.readFileSync(BLOQUES.mapas))+bloque('terreno',fs.readFileSync(BLOQUES.terreno))+bloque('flota43',fs.readFileSync(BLOQUES.flota43))+bloque('piezas44',fs.readFileSync(BLOQUES.piezas44))+bloque('piezas48',fs.readFileSync(BLOQUES.piezas48))+bloque('verde48',fs.readFileSync(BLOQUES.verde48))+bloque('mundo',Buffer.from(cuerpo(mundo)))+bloque('humanos',humanos)+bloque('gente48',fs.readFileSync(BLOQUES.gente48))+bloque('capilla',fs.readFileSync(BLOQUES.capilla))
      +['texturas45','casa45','museo45','gente45','patrimonio46','clips46','bus46','coche46'].map(k=>bloque(k,fs.readFileSync(BLOQUES[k]))).join('')
      +(fs.existsSync('capilla45/privado/cupula45.webp')&&!process.argv.includes('--publico')?bloque('cupula45',fs.readFileSync('capilla45/privado/cupula45.webp')):'')   // lienzos de la cúpula: solo en copia privada
      +(fs.existsSync('museo46/privado/privado46.bin')&&!process.argv.includes('--publico')?bloque('privado46',fs.readFileSync('museo46/privado/privado46.bin')):'')   // San Juan y Magdalena: texturas de fotos sin licencia de publicación
      +bloque('cuerpoViva',fs.readFileSync('personajes/01-movimiento-humano/modelos/hombre-LOD1.glb'))),
);
const entradas=[...Object.keys(menu.metafile.inputs),...Object.keys(mundo.metafile.inputs)]
for(const nombre of ['three','lucide','fflate']){
 if(!entradas.some(p=>p.includes('node_modules/'+nombre+'/')))throw Error(nombre+' ausente')
}
console.log('menú',(cuerpo(menu).length/1024|0)+' KB · mundo',(cuerpo(mundo).length/1048576).toFixed(1)+' MB · HTML',(fs.statSync(destino).size/1048576).toFixed(1)+' MB')
if(process.argv.includes('--composicion'))for(const [k,v] of Object.entries(Object.values(mundo.metafile.outputs)[0].inputs).sort((a,b)=>b[1].bytesInOutput-a[1].bytesInOutput).slice(0,20))console.log((v.bytesInOutput/1024|0)+' KB',k)
