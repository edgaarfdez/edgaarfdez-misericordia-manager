// Huella de la zona protegida (orilla de la Misericordia y puente). Se ejecuta DESDE la raíz de cada versión:
//   node audit/urbano/huella_protegida.mjs salida.json     y después  --comparar a.json b.json
// Reúne todos los triángulos dibujados dentro de la máscara (posición a 0,1 mm, color, material e instancias), los ordena y firma.
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import path from 'node:path'
import {protegido} from './ambito.mjs'
if(process.argv[2]==='--comparar'){
 const [a,b]=process.argv.slice(3).map(f=>JSON.parse(readFileSync(f)));let mal=0
 for(const k of new Set([...Object.keys(a.objetos),...Object.keys(b.objetos)])){
  const x=a.objetos[k],y=b.objetos[k]
  if(x?.firma!==y?.firma){mal++;console.log('DISTINTO',k,x?.triangulos,y?.triangulos)}
 }
 for(const k in a.archivos)if(a.archivos[k]!==b.archivos[k]){mal++;console.log('ARCHIVO DISTINTO',k)}
 console.log(mal?'ZONA PROTEGIDA ALTERADA: '+mal:'ZONA PROTEGIDA IDÉNTICA',a.triangulos,b.triangulos,a.firma===b.firma)
 process.exit(mal?1:0)
}
const raiz=process.cwd(),m=await import(pathToFileURL(path.join(raiz,'audit/escena29.mjs')))
const {scene,city,T,district,mapData,extra,replaced}=m
city.update(-64,406,80,2,1300)                      // puente en detalle
for(const o of city.active.values())scene.remove(o)
scene.updateMatrixWorld(true)
// 0.39: jardines de Noriega Varela, explanada junto al puente y franja de contacto de calzada. Se firman aparte: el resto debe seguir idéntico.
const Z40=JSON.parse(readFileSync(new URL('./ambito.json',import.meta.url))).autorizado40.zonas,dentro=(P,x,z)=>{let ok=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [a,b]=P[i],[c,d]=P[j];if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)ok=!ok}return ok}
const grupos=new Map(),v=new T.Vector3(),M=new T.Matrix4(),I=new T.Matrix4()
function mete(raizObj,nombre){
 raizObj.traverse(o=>{
  if(!o.isMesh)return
  const p=o.geometry.attributes.position,c=o.geometry.attributes.color,g=o.geometry.index,mat=o.material
  const N=nombre+'/'+(mat.name||mat.type)+'#'+(mat.color?.getHexString()||'')
  for(let n=0;n<(o.isInstancedMesh?o.instanceMatrix.count:1);n++){
   M.copy(o.matrixWorld);if(o.isInstancedMesh){o.getMatrixAt(n,I);M.multiply(I)}
   const total=g?g.count:p.count
   for(let i=0;i<total;i+=3){
    const q=[0,1,2].map(k=>{const j=g?g.getX(i+k):i+k;v.fromBufferAttribute(p,j).applyMatrix4(M);return [v.x,v.y,v.z,c?c.getX(j):0,c?c.getY(j):0,c?c.getZ(j):0]})
    if(!protegido((q[0][0]+q[1][0]+q[2][0])/3,(q[0][2]+q[1][2]+q[2][2])/3))continue
    const cz=(q[0][2]+q[1][2]+q[2][2])/3
    // 0.41: orilla de la Misericordia autorizada; el puente (z ≥ 303) se firma aparte y debe seguir idéntico
    const G=cz<303?'zona41/'+N:Z40.some(P=>dentro(P,(q[0][0]+q[1][0]+q[2][0])/3,(q[0][2]+q[1][2]+q[2][2])/3))?'zona40/'+N:N
    if(!grupos.has(G))grupos.set(G,[])
    grupos.get(G).push(q.map(w=>w.map(t=>Math.round(t*1e4)).join()).join(';'))
   }
  }
 })
}
for(const o of scene.children)mete(o,o.name||o.userData.suelo||Object.entries(m.groups).find(([,g])=>g===o)?.[0]||'objeto')
for(const original of [...mapData.buildings,...extra.models]){
 const row=original.slice(),id=row[0]
 if(replaced.has(id)||!protegido(row[2],row[3])||['151332587','151229065','151228821'].includes(id))continue
 if(extra.levels[id]){row[5]=extra.levels[id];row[4]=row[5]*3+.6}
 for(const fino of [true,false])mete(district([row],fino),'inmueble '+id+(fino?' detalle':' lejano'))
}
const objetos={},todo=createHash('sha256');let total=0
for(const [k,l] of [...grupos].sort((a,b)=>a[0]<b[0]?-1:1)){
 l.sort();const f=createHash('sha256').update(l.join('\n')).digest('hex');objetos[k]={triangulos:l.length,firma:f};todo.update(k+f);total+=l.length
}
const archivos={}
for(const f of ['capilla.js','model.js','barrio.js','manzanas.json','tramos.js','tramos.json','jardin.js','jardinesP0.json','landro.js','ponte0.json','ponte1.json','puente29.mjs','urbano25.js','exterior.js','paseo12.json','entorno291.js','rasantes292.mjs','margen292.js','altimetria_nucleo.mjs','altimetria/terreno.bin','tejados.js','interior33.js','litoral368.mjs'])
 archivos[f]=createHash('sha256').update(readFileSync(f)).digest('hex')
writeFileSync(process.argv[2],JSON.stringify({triangulos:total,firma:todo.digest('hex'),objetos,archivos},null,1))
console.log(total,'triángulos protegidos',Object.keys(objetos).length,'grupos')
