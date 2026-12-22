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
const edificios=[]
for(const [id,p,x,z] of [...d.buildings,...json('volumes.json').models]){
 const sector=celda(x,z),f=fichas[sector]
 if(!f)continue
 f.edificios++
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
assert(ahora.salto<.01&&ahora.min>3.287-4.37-.075)
assert.equal(atlas.features.length,64)
for(const f of Object.values(fichas))assert(f.muestras&&!f.fallosNumericos)
console.log({antes,ahora,edificios:edificios.length,alertas:Object.values(fichas).reduce((n,f)=>n+f.revisarAhora.length,0),sectores:Object.entries(fichas).filter(([k,f])=>f.modificadas).map(([k,f])=>[k,f.modificadas])})
write('Atlas-0369-H1.geojson',JSON.stringify(atlas))
write('audit/h369/aparcamientos.json',JSON.stringify(park,null,2))
write('audit/h369/huellas.csv',['id,sector,desnivel368_m,desnivel369_m',...edificios.map(a=>a.join(','))].join('\n'))
