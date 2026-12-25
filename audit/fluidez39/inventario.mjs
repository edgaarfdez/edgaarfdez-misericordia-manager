// Inventario de animaciones: clasifica los clips de la biblioteca según su estado real EN EL JUEGO.
//   GT=/ruta/con/@gltf-transform node audit/fluidez39/inventario.mjs docs-0390
// Integrada: está en humanos41.bin y el código del juego la nombra.  Empaquetada sin uso: está en el binario y nadie la nombra.
import fs from 'node:fs';import path from 'node:path';import {createRequire} from 'node:module';import {createHash} from 'node:crypto';import {inflateSync} from 'fflate'
const r=createRequire(path.resolve(process.env.GT||'.','x.js')),{NodeIO}=r('@gltf-transform/core'),{ALL_EXTENSIONS}=r('@gltf-transform/extensions'),io=new NodeIO().registerExtensions(ALL_EXTENSIONS)
const D=new URL('../../personajes/',import.meta.url).pathname,M=new URL('../../mise41/',import.meta.url).pathname,sal=process.argv[2]
const cat=JSON.parse(fs.readFileSync(D+'02-viveiro-humano/animaciones/catalogo.json')).clips
const doc=Object.fromEntries([...fs.readFileSync(D+'02-viveiro-humano/docs/CATALOGO.md','utf8').matchAll(/^\| ([A-Z]+-\d+) \| `([^`]+)` \|.*\| ([^|]+) \|$/gm)].map(m=>[m[2],m[3].trim()]))
const bin=Buffer.from(inflateSync(fs.readFileSync(M+'avatar/humanos41.bin'))),n=bin.readUInt32LE(0),ind=JSON.parse(bin.subarray(4,4+n));let k=4+n,pack
for(const [ruta,l] of ind){if(ruta==='animaciones/catalogo.json')pack=JSON.parse(bin.subarray(k,k+l)).clips;k+=l}
const codigo=['tercera.js','taller41.js','ajustes.js','avatar/humanos.js','avatar/paso39.js','avatar/hornear39.js','avatar/mm-humano.js','avatar/mm-animacion.js'].map(f=>fs.readFileSync(M+f,'utf8')).join('\n')
const usa=c=>new RegExp(`(['"\`])${c}\\1|\\b${c}\\s*:`).test(codigo)
// Huesos y contenido de cada clip del cuerpo de referencia: esqueleto común y duplicados exactos
const huesos=new Map(),huella=new Map(),rep=[]
for(const b of ['01-movimiento-humano','02-viveiro-humano'])for(const f of fs.readdirSync(D+b+'/animaciones/hombre').filter(f=>f.endsWith('.glb'))){
 const d=await io.read(D+b+'/animaciones/hombre/'+f);huesos.set(b[1]+'/'+f,d.getRoot().listNodes().map(q=>q.getName()).filter(Boolean).sort().join())
 for(const a of d.getRoot().listAnimations()){const h=createHash('md5');for(const c of a.listChannels()){h.update(c.getTargetNode().getName()+c.getTargetPath());h.update(Buffer.from(c.getSampler().getOutput().getArray().slice().buffer))}const x=h.digest('hex');if(huella.has(x)&&huella.get(x)!==a.getName())rep.push([huella.get(x),a.getName()]);huella.set(x,a.getName())}}
const esq=new Set(huesos.values()),dup=new Map(rep.map(([a,b])=>[b,a]))
const filas=Object.entries(cat).map(([c,v])=>{const e=doc[c]??'',t=Object.keys(v.tallas).length
 const estado=pack[c]&&usa(c)?'Integrada':dup.has(c)?'Duplicada':/con reserva|sin contrastar/.test(e)?'Necesita correcciones':v.util||v.familia==='transporte'||/baston|movil|paraguas|bolsa|caja|bici|moto|coche/.test(c)?'Incompleta':pack[c]?'Empaquetada sin uso':t<7?'Compatible':'Disponible sin integrar'
 return {id:v.id,c,familia:v.familia,desc:v.descripcion,tallas:t,estado,nota:/con reserva|sin contrastar/.test(e)?e:v.util?'necesita '+v.util:dup.has(c)?'igual que '+dup.get(c):''}})
const cu={},fa={};for(const f of filas){cu[f.estado]=(cu[f.estado]??0)+1;(fa[f.familia]??={})[f.estado]=(fa[f.familia][f.estado]??0)+1}
console.log(cu,'esqueletos distintos',esq.size,'duplicados',rep,'empaquetadas',Object.keys(pack).length);console.table(fa)
console.log('sin uso',filas.filter(f=>f.estado==='Empaquetada sin uso').map(f=>f.c).join())
if(sal)fs.writeFileSync(sal+'/datos/animaciones.json',JSON.stringify({resumen:cu,familias:fa,esqueletos:esq.size,filas},null,1))
if(sal)fs.writeFileSync(sal+'/INVENTARIO-ANIMACIONES.tabla.md',Object.keys(fa).map(F=>`### ${F[0].toUpperCase()+F.slice(1)}\n\n| Id | Clip | Qué hace | Cuerpos | Estado | Nota |\n|---|---|---|---|---|---|\n`+filas.filter(f=>f.familia===F).map(f=>`| ${f.id.replace('MM-ANI-','')} | \`${f.c}\` | ${f.desc} | ${f.tallas} | ${f.estado} | ${f.nota} |`).join('\n')).join('\n\n')+'\n')
