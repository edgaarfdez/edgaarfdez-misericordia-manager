import {city,cells,transitable,suelo,mapData} from './escena29.mjs'
import {validar,inicio,destinos} from '../rutas32.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {celda,sectoresAgua} from '../atlas31.mjs'
const leer=f=>JSON.parse(fs.readFileSync(f))
const red=city.redPeatonal(),d=leer('pasos32.json'),v=validar(red,d),b=leer('Barrido-0320.json')
const centro=v.nodos.get(inicio).grupo
const pruebas=destinos.map(([name,x,z])=>{
 const q=v.cerca(x,z,3),p=v.ruta(inicio,q?.id),r=v.ruta(q?.id,inicio),base=v.ruta(inicio,q?.id,false,'dijkstra')
 if(p){assert(Math.abs(p.metros-r.metros)<.001);assert(Math.abs(p.metros-base.metros)<.001)}
 return {name,x,z,nodo:q?.id??null,metros:p?.metros??null,regreso:r?.metros??null,visitas:p?.visitas,dijkstra:base?.visitas}
})
const info={},motivos={}
for(const e of v.aristas){
 const a=v.nodos.get(e.a),b=v.nodos.get(e.b)
 for(const q of [a,b]){
  const t=info[q.celda]??={m:0,principal:0,contactos:0}
  t.m+=e.longitud/2
  if(q.grupo===centro)t.principal+=e.longitud/2
 }
}
for(const [i,id,a,c,causa,x,z] of b.rechazos){
 const k=celda(x,z)
 if(info[k])info[k].contactos++
 motivos[causa]=(motivos[causa]||0)+1
}
const original={},rechazos={}
for(const q of b.descartes)original[q[5]]=(original[q[5]]||0)+1
for(const q of red.rechazos)rechazos[q.causa]=(rechazos[q.causa]||0)+1
let maxG=0
for(let x=-99;x<=-63;x+=3)for(let z=-6;z<=18;z+=3)for(const [u,w] of [[0,3],[3,0]])maxG=Math.max(maxG,Math.abs(suelo(x,z)-suelo(x+u,z+w))/3)
const resultado={candidatos:[d.n,d.e],rechazos,original,motivos,excluidos:d.errores.length,rodeos:Object.keys(d.desvíos).length,baja:v.baja,nodos:v.nodos.size,conexiones:v.aristas.length,metros:v.aristas.reduce((s,e)=>s+e.longitud,0),componentes:v.componentes.sort((a,b)=>b-a),pruebas,maxG,info}
console.log(resultado.nodos,resultado.conexiones,resultado.metros,resultado.componentes.length,resultado.maxG,original)
fs.writeFileSync('Movilidad-0320.json',JSON.stringify(resultado,null,2)+'\n')
const agua=sectoresAgua(mapData.tide),rows=fs.readFileSync('Atlas-0310.csv','utf8').trimEnd().split(/\r?\n/).map(s=>s.split(';'))
const atlas=[['Celda','Estado previo','Tipo','IDs','Fidelidad','Contraste fotográfico','Segundo pulido','Apoyos revisados','Cambios 0320','Altimetría','Cilindro · muestras','Contactos de arista','Red verificada m','Red de la capilla m','Agua m²','Rendimiento','Errores conocidos y tareas','Referencias','Visual','Estado 0320']]
const cambios={C1:'Bifurcación y acceso',D1:'Talud y calle alta',E1:'219485064 · cubierta y huecos',E5:'Travesía y estribo',F5:'Paseo y despiece',E6:'Arco y paso de la plaza'}
const extra={}
for(const [x,z,t] of [[-71,494,'Vuelo y pretil'],[-60.5,491,'Retorno norte'],[-79,4,'Rasante'],[-151,500,'Pavimento de Noriega'],[-210,500,'Pavimento de Noriega'],[-244,506,'Pavimento de Noriega'],[-70,519,'Gálibo del arco'],[-51,575,'Cruces de plaza'],[-54,310,'Apoyo peatonal']]){
 const k=celda(x,z);(extra[k]??=[]).push(t)
}
for(const r of rows.slice(1)){
 const [k,estado]=r,c=cells.find(o=>o.id===k),area=agua.find(g=>g.id===k)?.area||0
 assert(Math.abs(c.agua-area)<1)
 const ids=c.edificios.filter(id=>b.apoyos[id]),tipo=area>11349?'Agua':area>0?'Mixta':'Terrestre'
 const mod=[ids.length?'Cimentaciones':'',k==='E1'?cambios.E1:'',...(extra[k]||[])].filter(Boolean)
 const s=info[k]
 const aguaSolo=tipo==='Agua'
 atlas.push([k,estado,tipo,c.edificios.length,aguaSolo?'No aplica':c.edificios.length?'Parcial':'Sin edificios asignados','Pendiente',estado==='Perfeccionada'?'Heredado · revisado':mod.length?'En curso':'Pendiente',ids.join(' '),[...new Set(mod)].join(' · ')||'Sin edición localizada',aguaSolo?'Marea visual':'MDT heredado · control de sector',b.resumen[k]||0,s?.contactos||0,(s?.m||0).toFixed(2),(s?.principal||0).toFixed(2),area.toFixed(2),'Descarte espacial · sin FPS individual',aguaSolo?'Contrastar mareas y reflejo':r[10],r[11], 'Sin validación definitiva',mod.length?'En segundo pulido':'Pendiente de contraste documental'])
}
assert.equal(atlas.length,65)
const csv=(p,q)=>fs.writeFileSync(p,'\ufeff'+q.map(r=>r.map(t=>String(t).replaceAll(';',',')).join(';')).join('\n')+'\n')
csv('Atlas-0320.csv',atlas)
const detalle=[['Eje','Origen','Final','Estado 0310','Estado 0320','Diagnóstico','Celda'],...b.descartes]
for(const [i,id,a,c,causa,x,z] of b.rechazos)detalle.push([id,a,c,'Candidato',d.desvíos[i]?'Rodeo comprobado':'Bloqueado',causa+' · '+x+', '+z,celda(x,z)])
csv('Validacion-0320.csv',detalle)
console.log('celdas con edición',atlas.slice(1).filter(t=>t[8]!=='Sin edición localizada').map(t=>t[0]),'apoyos',Object.keys(b.apoyos).length)
