import {readFileSync as read, writeFileSync as write} from 'node:fs'
import {sectoresAgua} from '../atlas31.mjs'
const data=JSON.parse(read('city.json')),nav=JSON.parse(read(process.argv[2]||'Movilidad-0310.json'))
const agua=Object.fromEntries(sectoresAgua(data.tide).map(q=>[q.id,q]))
const filas=read('Atlas-0300.csv','utf8').trimEnd().split(/\r?\n/).map(x=>x.split(';'))
const tit=filas.shift()
if(filas.length!==64||filas.some(r=>r.length!==tit.length))throw Error('Número incorrecto de campos')
const novedades={
 A5:'Lodeiro · talud, coronación y franja verde',B5:'Lodeiro · continuidad del talud y borde verde',
 D1:'Bifurcación, jardín y senda de Ameixoá',E1:'Ameixoá · huella 219485064, senda y ribera',
 F1:'Acera y frente fluvial de la senda 849734279',G1:'Remate de la senda y borde del Landro',H1:'Talud en la esquina sur del atlas',
 E5:'Recorte del vuelo sobre la pista, arco y rampa norte',F5:'Quiosco, fuente, continuidad del pavimento y rampa sur',
 C1:'Transición de la casa granate y control de apoyo'
}
const num=n=>n.toFixed(2).replace('.',',')
const salida=[[...tit,'Estado 0.30.0','Trabajo 0.31.0','Agua m² del modelo','Triángulos de agua','Grafo peatonal parcial','Longitud de grafo m','Celdas conectadas por el grafo']]
for(const r of filas){
 const [id,prev]=r,w=agua[id],n=nav.info[id]
 const detalle=[novedades[id],w&&'Malla recortada de la ría, gradiente de costa y marea visual'].filter(Boolean).join(' · ')
 if(prev==='Pendiente'){
  if(!w?.tri.length)throw Error(id)
  r[1]='Intervenida';r[2]='0.31.0';r[3]='Intervenida · 0.31.0'
  r[8]=detalle;r[9]='Primera intervención sobre cartografía del proyecto'
  r[10]=novedades[id]?'Contrastar ribera y rasantes con observación local':'Validar transiciones de color, luz y marea'
  r[11]='city.json, atlas.geojson, viario20.json, IGN MDT';r[13]='Sí'
  r[14]='Área del modelo y continuidad parcial';r[15]='Pendiente'
 }
 salida.push([...r,prev,detalle,num(w?.area||0),w?.tri.length||0,n?'Sí':'Sin tramos',num(n?.metros||0),n?.vecinas.join(' ')||''])
}
write('Atlas-0310.csv',salida.map(q=>q.join(';')).join('\n')+'\n')
console.log('Atlas',filas.length,'primeras',salida.filter(q=>q[tit.length]==='Pendiente').length)
