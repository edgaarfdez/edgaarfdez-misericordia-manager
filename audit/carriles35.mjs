// Prolongaciones del corredor 0340. Coordenadas de juego y OSM de city.json.
// Los ajustes laterales respetan los obstáculos reales de la malla jugable.
// La posición de los carriles y los giros son aproximaciones para el juego.
import {malla} from './huella32.mjs'
import {mapData,T,transitable,scene} from './escena29.mjs'
import {vias} from '../movilidad33.mjs'
import fs from 'node:fs'
// El decal transparente de sombra de jardin.js no forma parte del firme.
scene.traverse(o=>{if(o.isInstancedMesh&&o.material?.transparent&&!o.material.depthWrite&&o.geometry.type==='PlaneGeometry')o.visible=false})
const pisos=malla()
const eje=id=>mapData.roads.find(a=>a[0]==id)[3]
function desplazar(line,w){
 return line.map(([x,z],i)=>{
  const [u,v]=line[Math.max(0,i-1)], [a,b]=line[Math.min(line.length-1,i+1)]
  const k=(typeof w==='function'?w(x):w)/Math.hypot(a-u,b-v)
  return [x-(b-v)*k,z+(a-u)*k]
 })
}
const extremo=(i,fin=false)=>{const a=vias[i].en(fin?vias[i].largo:0);return [a.x,a.z]}
const este=eje(72230576).slice(2),galicia=[...eje(129208830),...eje(395907658).slice(1)]
const rotonda=eje(1545396436),canosa=eje(192004810).map(([x,z])=>x>443?[442.6,514.85]:[x,z])
const local=[[18.069,9.429],[20.7,9.2],[24.6,8.6],[30,7.27],[35.71,5.08],[42,3.2],[48,.95],[54,-.58],[59,-2.36],[65,-4.26],[70,-6.05],[78,-9.3],[91,-14.23]]
const curvas=[
 [...desplazar(este.slice(3).reverse(),.49),...local.slice().reverse()],
 [extremo(1,true),...desplazar(este.slice(0,3),x=>x<24?2.1:3.16),[44,5.1],[53,2.58],[65,-1.33],[76,-5.08],[87,-9.52],...desplazar(este.slice(3),2.13)],
 [extremo(0,true),...desplazar(galicia.slice().reverse(),1.63).slice(1),...eje(129208829).slice(1),...rotonda.slice(37,51),...eje(129208825).slice(1,-1),[216.5,553.72],...desplazar(canosa.slice().reverse(),1.6)],
 [...desplazar(canosa,1.53),...eje(129208826).slice(1),...rotonda.slice(5,17),...eje(91248207).slice(1,-1),...desplazar(galicia,1.63).slice(0,-1),extremo(1)],
 [[42,3.2],[39.5,3.75],[37.6,3.59],[36.3,2.4],extremo(2)],
 [[35.5,-21.5],[35.45,-11.5],[35.45,-4],[35.75,.5],[36.7,3.8],[38.1,5.28],[40,5.75],[43.9,5.13]],
 [[35.5,-21.5],[35.5,-19.8],[34.9,-18.05],[33.7,-17],[31.65,-16.78]]
]
const res=[]
let total=0
for(const [j,line] of curvas.entries()){
 const curve=new T.CatmullRomCurve3(line.map(([x,z])=>new T.Vector3(x,0,z)))
 curve.arcLengthDivisions=4000
 const pts=curve.getSpacedPoints(Math.ceil(curve.getLength()/.42))
 let prev='',bad=0,all=[],names={},max=0
 for(const [i,p] of pts.entries()){
  const {x,z}=p,t=pts[Math.min(pts.length-1,i+1)].clone().sub(pts[Math.max(0,i-1)]).normalize()
  const y=transitable(x,z).y
  const apoyo=(x,z)=>pisos(x,z,y+.02,.21)
  const f=apoyo(x,z)
  names[f.obj]=(names[f.obj]||0)+1
  let error=f.error||''
  for(const w of [-.78,-.39,.39,.78]){
   const g=apoyo(x+w*t.z,z-w*t.x)
   if(g.error||Math.abs(g.piso-f.piso)>.098)error=g.error||'bordillo'
  }
  if(i&&Math.abs(all.at(-1)[1]/1000-f.piso)>.06)error='salto'
  if(error)bad++
  if(error&&prev!==error)console.log(j,i,x.toFixed(2),z.toFixed(2),y.toFixed(2),f.piso?.toFixed(2),error)
  prev=error
  if(i)max=Math.max(max,Math.abs(all.at(-1)[1]/1000-f.piso))
  all.push([x,f.piso??y,z].map(a=>Math.round(a*1000)))
 }
 console.log(j,bad,pts.length,max,names)
 total+=bad
 res.push(all)
}
if(total)throw Error('Muestras conflictivas '+total)
fs.writeFileSync('carriles35.json',JSON.stringify(res))
