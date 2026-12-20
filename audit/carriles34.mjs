// Reconstruye únicamente el corredor con ejes y firme en el modelo, en metros.
// Las muestras se usan también para los apoyos de cada turismo en ejecución.
import {malla} from './huella32.mjs'
import {mapData,T,transitable,suelo} from './escena29.mjs'
import fs from 'node:fs'
const pisos=malla()
const eje=id=>mapData.roads.find(a=>a[0]==id)[3]
const unir=(...ids)=>ids.flatMap((id,i)=>eje(id).slice(i?1:0))
const camino=unir(72230548,104365462,151485355,783473701,413171950,413171951,395907284,347190255)
const este=eje(72230576).slice(0,5)
function carril(line,w){
 return line.map(([x,z],i)=>{
  const [u,v]=line[Math.max(0,i-1)], [a,b]=line[Math.min(line.length-1,i+1)]
  const k=(w===1.65&&b>v&&z>100&&z<291?.92:w)/Math.hypot(a-u,b-v)
  return [x-(b-v)*k,z+(a-u)*k]
 })
}
const curvas=[
 [...carril(este.slice().reverse(),1.19).slice(0,-1),[5.1,15.92],[-6.9,18.75],[-12.6,19.1],
 ...unir(232569902,783473703,783473704,869896462).slice(10,-1),[-11.9,39.8],...carril(camino.slice().reverse(),1.65).slice(2)],
 [...carril(camino,1.65).slice(0,-2),[-8.23,38.85],[-6.42,33.42],[-3.65,29.61],[-1.1,26.8],[6.88,18.6],...carril(este,1.33).slice(1)],
 // Plaza libre 2 de district.js, desde Calexón do Ecce Homo.
 [[35.5,.5],[35.42,-6],[35.42,-11],[35.28,-14.92],[34.46,-16.37],[32.8,-16.78],[31.65,-16.78]]
]
const res=[]
for(let j=0;j<curvas.length;j++){
 const line=curvas[j], curve=new T.CatmullRomCurve3(line.map(([x,z])=>new T.Vector3(x,0,z)))
 curve.arcLengthDivisions=1600
 // Retirar el extremo oriental antes del primer bordillo y la última junta del puente.
 const pts=curve.getSpacedPoints(Math.ceil(curve.getLength()/.48)).filter(p=>j===2||p.x<18.4)
 let prev='',bad=0,all=[],names={},max=0
 for(const [i,p] of pts.entries()){
  const {x,z}=p,t=pts[Math.min(pts.length-1,i+1)].clone().sub(pts[Math.max(0,i-1)]).normalize()
  const y=i?all.at(-1)[1]/1000:transitable(x,z).y
  const apoyo=(x,z)=>pisos(x,z,y+.02,.21)
  const f=apoyo(x,z)
  names[f.obj]=(names[f.obj]||0)+1
  let error=f.error||''
  for(const w of [-.78,-.39,.39,.78]){
   const g=apoyo(x+w*t.z,z-w*t.x)
   if(g.error||Math.abs(g.piso-f.piso)>.098)error=g.error||'bordillo'
  }
  if(error)bad++
  if(error&&prev!==error)console.log(j,i,x.toFixed(2),z.toFixed(2),y.toFixed(2),f.piso?.toFixed(2),error)
  prev=error
  if(i)max=Math.max(max,Math.abs(all.at(-1)[1]/1000-f.piso))
  all.push([x,f.piso??y,z].map(a=>Math.round(a*1000)))
 }
 console.log(j,bad,pts.length,max,names)
 if(bad||max>.06)throw Error("Firme sin validar")
 res.push(all)
}
fs.writeFileSync('carriles34.json',JSON.stringify(res))
