// node salto/prueba/animaciones.mjs → docs-salto-generacional/ANIMACIONES.csv · clasifica los clips de la biblioteca según lo que de verdad hace el juego
import fs from 'node:fs'
import {execSync} from 'node:child_process'
const c1=JSON.parse(fs.readFileSync('personajes/02-viveiro-humano/animaciones/catalogo.json')).clips,c0=JSON.parse(fs.readFileSync('personajes/01-movimiento-humano/animaciones/catalogo.json')).clips,cat={...c0,...c1}
const inv=new Map(JSON.parse(fs.readFileSync('vida391/inventario.json')).map(r=>[r.c,r]))
const b=fs.readFileSync('salto/gente/gente45.bin'),nuevos=new Set(Object.keys(JSON.parse(b.subarray(4,4+b.readUInt32LE(0))).fichas))
const {humanos}=await import('../../mundo393/paquete.mjs'),{inflateRawSync}=await import('node:zlib'),z=inflateRawSync(humanos),n=z.readUInt32LE(),ind=JSON.parse(z.subarray(4,4+n));let k=4+n,antes;for(const [r,l] of ind){if(r==='animaciones/catalogo.json')antes=JSON.parse(z.subarray(k,k+l));k+=l}
const viejos=new Set(Object.keys(antes.clips)),codigo=execSync("cat mise41/*.js mise41/avatar/*.js mundo393/*.js mundo393/*.mjs vida391/*.mjs rescate44/*.js salto/juego/*.js salto/interior/*.js salto/interior/*.mjs salto/gente/*.js",{maxBuffer:3e8}).toString()
const F=['clip;familia;ciclo;desplaza;tallas;estado;motivo'],R={}
for(const c of Object.keys(cat).sort()){
 const f=cat[c],en=viejos.has(c)||nuevos.has(c),usa=new RegExp("['\"`]"+c+"['\"`]|clip:"+c+"\\b").test(codigo),e=inv.get(c)?.errores??[];let s,m=''
 if(en&&usa){s='integrada';m=nuevos.has(c)&&!viejos.has(c)?'nueva en esta operación':viejos.has(c)?'ya estaba':''}
 else if(e.length){s='defectuosa';m=e.join(' / ')}else if(f.raiz){s='incompatible';m='mueve la raíz: el juego desplaza el cuerpo por código'}
 else if(en){s='disponible sin integrar';m='va en el paquete; ninguna acción la llama'}else if(/proce|trono|port|relig|cirio|music|banda/i.test(f.familia)){s='pendiente';m='espera a los sistemas procesionales: fuera de este encargo'}else{s='disponible sin integrar';m='en la biblioteca'}
 R[s]=(R[s]??0)+1;F.push([c,f.familia,f.ciclo?'sí':'no',f.raiz?'sí':'no',Object.keys(f.tallas).join(' '),s,m].join(';'))
}
fs.writeFileSync('docs-salto-generacional/ANIMACIONES.csv','\ufeff'+F.join('\n')+'\n');console.log(F.length-1,R,'nuevas integradas',F.filter(l=>/nueva en esta/.test(l)).length,F.filter(l=>/nueva en esta/.test(l)).map(l=>l.split(';')[0]).join(' '))
