import {readFileSync as read,writeFileSync as write} from 'node:fs'
import {unzlibSync} from 'fflate'
import {crearAltimetria} from '../altimetria_nucleo.mjs'
import {construir} from '../rasantes292.mjs'
import {celda} from '../atlas31.mjs'
import assert from 'node:assert/strict'
const json=p=>JSON.parse(read(p))
const raw=crearAltimetria(read('altimetria/terreno.bin'),json('altimetria/terreno.json'),unzlibSync)
const actual=construir(raw),anterior=construir(raw,false)
const atlas=json('Atlas-0368.geojson'),d=json('city.json'),portales=json('Atlas-0366.json')
const fichas=Object.fromEntries(atlas.features.map(({properties:p})=>[p.id,p.h369={
 inicial:p.estado,fuentes:'MDT integrado, city, volumes, viario18, portales de referencia 0366',
 muestras:0,modificadas:0,fallosNumericos:0,edificios:0,portalesPrevios:portales[p.id]?.portales,
 revisarAntes:[],revisarAhora:[],aparcamientos:[],prueba:'Red de 3 m y desnivel de huella > 1,5 m',
 pendiente:'Inspección de fachadas, cimentación, colisión y acceso peatonal individual'
}]))
for(let x=-600;x<=510;x+=3)for(let z=-180;z<=975;z+=3){
 const f=fichas[celda(x,z)]
 if(!f)continue
 f.muestras++
 const h=actual.suelo(x,z)
 if(!Number.isFinite(h))f.fallosNumericos++
 if(Math.abs(h-anterior.suelo(x,z))>.001)f.modificadas++
}
// Un par de muestras a ±1 mm de cada una de las 112 juntas, cada ~1 m.
const accesos=json('audit/h369/accesos.json')
for(const [id,f] of Object.entries(fichas)){
 f.juntas=0;f.maxSaltoJuntaMm=0;f.portalesCandidatos=accesos.atlas[id].portales
 f.accesosParaRevisar=[]
}
for(let eje=0;eje<2;eje++)for(let k=1;k<8;k++)for(let j=0;j<8*112;j++){
 const t=(j+.5)/112,u=eje?t:k,v=eje?k:t
 const x=169.40477983+41.65133042*u-94.31638318*v
 const z=-168.40233455+103.59567489*u+37.92052944*v
 const dx=eje?-.000928:.000373,dz=eje?.000373:.000928
 const salto=Math.abs(actual.suelo(x+dx,z+dz)-actual.suelo(x-dx,z-dz))*1000
 for(const signo of [-1,1]){
  const f=fichas[celda(x+signo*dx,z+signo*dz)]
  f.juntas++
  f.maxSaltoJuntaMm=Math.max(f.maxSaltoJuntaMm,+salto.toFixed(3))
 }
}
console.log('Juntas, 12544 pares. Máximo mm',Math.max(...Object.values(fichas).map(f=>f.maxSaltoJuntaMm)))
const edificios=[]
for(const [id,p,x,z] of [...d.buildings,...json('volumes.json').models]){
 const sector=celda(x,z),f=fichas[sector]
 if(!f)continue
 f.edificios++
 if(accesos.pendientes.includes(id))f.accesosParaRevisar.push(id)
 const rango=A=>{const h=p.map(([u,v])=>A.suelo(u,v));return Math.max(...h)-Math.min(...h)}
 const a=rango(anterior),b=rango(actual)
 if(a>1.5)f.revisarAntes.push(id)
 if(b>1.5)f.revisarAhora.push(id)
 edificios.push([id,sector,a.toFixed(3),b.toFixed(3)])
}
const park=[]
for(const [id,t,p] of d.zones)if(t==='parking'){
 const ids=[...new Set(p.map(q=>celda(...q)).filter(Boolean))]
 for(const i of ids)fichas[i].aparcamientos.push(id)
 park.push({id,verticesEn:ids,area:Math.round(Math.abs(p.reduce((a,[x,z],i)=>a+x*p[(i+1)%p.length][1]-z*p[(i+1)%p.length][0],0))/2),estado:id==='206371438'?'75 posiciones del modelo, capacidad real pendiente':'Geometría inventariada. Contraste y simulación pendientes'})
}
for(const f of Object.values(fichas))f.final=f.modificadas?'Intervención parcial de rasante':'Solo comprobación numérica'
const linea=json('viario18.json').banks[2]
function medir(A){
 let alturas=[],saltos=[]
 for(let i=1;i<=5;i++){
  const a=linea[i-1],b=linea[i],n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])*10)
  for(let j=0;j<=n;j++){
   const h=A.suelo(...a.map((v,k)=>v+(b[k]-v)*j/n))
   if(j)saltos.push(Math.abs(h-alturas.at(-1)))
   alturas.push(h)
  }
 }
 return {min:Math.min(...alturas),max:Math.max(...alturas),salto:Math.max(...saltos),n:alturas.length}
}
const antes=medir(anterior),ahora=medir(actual)
// Cota mínima de red de M231 con margen de 75 mm. Control independiente en integracion29.
assert(ahora.salto<.01&&ahora.min>3.287-4.37-.075)
assert.equal(atlas.features.length,64)
for(const f of Object.values(fichas))assert(f.muestras&&!f.fallosNumericos)
console.log({antes,ahora,edificios:edificios.length,alertas:Object.values(fichas).reduce((n,f)=>n+f.revisarAhora.length,0),sectores:Object.entries(fichas).filter(([k,f])=>f.modificadas).map(([k,f])=>[k,f.modificadas])})
write('Atlas-0369-H1.geojson',JSON.stringify(atlas))
write('audit/h369/aparcamientos.json',JSON.stringify(park,null,2))
write('audit/h369/huellas.csv',['id,sector,desnivel368_m,desnivel369_m',...edificios.map(a=>a.join(','))].join('\n'))
