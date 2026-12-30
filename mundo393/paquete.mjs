import fs from 'node:fs'
import {inflateRawSync,deflateRawSync} from 'node:zlib'
import {gestos} from '../vida391/acciones.mjs'
const archivo='mise41/avatar/humanos41.bin',z=inflateRawSync(fs.readFileSync(archivo))
const n=z.readUInt32LE(),ind=JSON.parse(z.subarray(4,4+n)),map=new Map()
let k=4+n
for(const [r,l] of ind){map.set(r,z.subarray(k,k+l));k+=l}
const ruta='animaciones/catalogo.json',cat=JSON.parse(map.get(ruta))
const fuente=JSON.parse(fs.readFileSync('personajes/02-viveiro-humano/'+ruta)).clips
const audit=JSON.parse(fs.readFileSync('vida391/inventario.json'))
const extras=[...gestos.map(a=>a[2]),'dormir_boca_arriba','pagar','coger_estante','abrir_puerta_empujar','cerrar_puerta','comer_de_pie','beber_de_pie','teclear','recoger_suelo','abrir_llave','entrar_coche','salir_coche','llamar_puerta','elegir_producto','tirar_papelera']
for(const c of extras){
 const f=fuente[c],r=audit.find(x=>x.c===c)
 if(!f.tallas.hombre||f.raiz||r.errores.length)throw Error(c)
 cat.clips[c]={familia:f.familia,ciclo:f.ciclo,raiz:false,tallas:{hombre:f.tallas.hombre}}
}
for(const fam of new Set(extras.map(c=>fuente[c].familia))){
 const path='animaciones/hombre/'+fam+'.glb',b=fs.readFileSync('personajes/'+(['vida','social'].includes(fam)?'01-movimiento-humano':'02-viveiro-humano')+'/'+path)
 const end=20+b.readUInt32LE(12),g=JSON.parse(b.subarray(20,end))
 g.animations=g.animations.filter(a=>cat.clips[a.name]?.tallas.hombre)
 for(const c of extras.filter(c=>fuente[c].familia===fam))if(!g.animations.some(a=>a.name===c))throw Error(c)
 const s=JSON.stringify(g),js=Buffer.from(s+' '.repeat((4-Buffer.byteLength(s)%4)%4))
 const out=Buffer.concat([b.subarray(0,20),js,b.subarray(end)])
 out.writeUInt32LE(out.length,8);out.writeUInt32LE(js.length,12);map.set(path,out)
}
map.set(ruta,Buffer.from(JSON.stringify(cat)))
const header=Buffer.from(JSON.stringify([...map].map(([r,v])=>[r,v.length]))),len=Buffer.alloc(4)
len.writeUInt32LE(header.length)
export const humanos=deflateRawSync(Buffer.concat([len,header,...map.values()]))
