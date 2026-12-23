// Datos geométricos para la navegación (Astra). Ejecutar después de accesos.mjs.
// node --max-old-space-size=5500 audit/urbano/navegacion.mjs → resultados/navegacion.json y resultados/navegacion.geojson
import {readFileSync,writeFileSync} from 'node:fs'
import {city,suelo,transitable} from '../escena29.mjs'
import {protegido} from './ambito.mjs'
import {celda} from '../../atlas31.mjs'
import {puertasClasificadas} from './puertas.mjs'
const lee=f=>JSON.parse(readFileSync(f)),r=v=>+v.toFixed(3)
const red=city.redPeatonal(),err=new Set(lee('pasos32.json').errores)
const puertas=puertasClasificadas(lee('audit/urbano/resultados/puertas.json'))
const APARTE={'183122002':'trazado de OSM bajo el atrio elevado; el juego usa el ramal atrio36:* / sf:*','183975371':'trazado de OSM bajo el atrio elevado; el juego usa el ramal atrio36:* / sf:*'}
const porVia=new Map();red.aristas.forEach((e,i)=>{if(e.tipo!=='steps')return;if(!porVia.has(e.id))porVia.set(e.id,[]);porVia.get(e.id).push([i,e])})
const escaleras=lee('escaleras.json').map(t=>{
 const A=porVia.get(t.id)||[],e=(t.izq-t.der)/2     // desplazamiento del eje de OSM al centro real de la escalera
 const P=t.eje.map((q,i,l)=>{const a=l[Math.max(0,i-1)],b=l[Math.min(l.length-1,i+1)],L=Math.hypot(b[0]-a[0],b[1]-a[1]),u=(b[0]-a[0])/L,v=(b[1]-a[1])/L;return [r(q[0]-v*e),r(q[1]+u*e)]})
 return {id:t.id,nombre:t.nombre,celda:celda(...t.eje[0]),fuente:t.fuente,foto:t.foto,eje:t.eje,ejeCentrado:P,ancho:t.ancho,sentido:t.sube>0?'sube en el sentido del eje':'baja en el sentido del eje',cotaInferior:t.cotas[0],cotaSuperior:t.cotas[1],contrahuella:t.contrahuella,peldaños:t.e.map(([a,b,y])=>({desde:a,hasta:b,y})),barandilla:!!t.baranda,muroLateral:!!t.muro,aristasRed:A.map(([i])=>i),aristasBloqueadas:A.filter(([i])=>err.has(i)).map(([i])=>i)}
})
const muros=lee('muros_doc.json').map(m=>{
 const grosor=m.mat==='mamposteria'?.45:.3
 return {id:m.id,celda:celda(m.p[0][0],m.p[0][1]),material:m.mat,foto:m.foto,nota:m.nota,longitud:m.L,grosor,reja:!!m.reja,transitable:false,linea:m.p.map(q=>[q[0],q[1]]),pie:m.p.map(q=>r(q[3])),coronacion:m.p.map(q=>r(q[2]+(m.libre??.1))),puerta:m.puerta?{posicionRelativa:m.puerta[0],ancho:m.puerta[1],alto:m.puerta[2]}:undefined}
})
const bloqueadas=[];red.aristas.forEach((e,i)=>{if(!err.has(i))return;const a=red.nodos.get(e.a),b=red.nodos.get(e.b);if(protegido(a.x,a.z)||protegido(b.x,b.z))return;bloqueadas.push({arista:i,via:e.id,tipo:e.tipo,a:e.a,b:e.b,nota:APARTE[e.id]})})
const out={
 version:'viveiro-urbano fase 2',base:'0.36.12 (89b83f5)',
 sistema:'metros; x este-local, z sur-local, y = altitud ortométrica − 4,37. x=.362·dE+.93218·dN, z=.93218·dE−.362·dN con dE=E−612721,259 y dN=N−4835578,943 (EPSG:25829)',
 superficies:{funcion:"transitable(x,z) de altimetria.js devuelve {y,capa}; las escalinatas se registran como plataforma 'escalinata'",capas:['terreno','calzada','acera','escalinata','atrio']},
 estados:{conectada:'recorrido a pie comprobado sobre la malla hasta un nodo peatonal','sin red próxima':'se sale a terreno transitable, pero ningún nodo peatonal queda a menos de 18 m','patio o callejón cerrado':'da a un recinto cerrado por edificios','ladera sin resolver':'la pendiente impide plantarse ante la puerta','borde del mapa':'no hay terreno delante'},
 puertas,escaleras,muros,aristasBloqueadas:bloqueadas}
writeFileSync('audit/urbano/resultados/navegacion.json',JSON.stringify(out))
const F=(geometry,properties)=>({type:'Feature',geometry,properties}),geo=[
 ...puertas.map(p=>F({type:'Point',coordinates:[p.x,p.z]},{capa:'puerta',id:p.id,umbral:p.umbral,estado:p.estado})),
 ...escaleras.map(e=>F({type:'LineString',coordinates:e.ejeCentrado},{capa:'escalera',id:e.id,ancho:e.ancho,de:e.cotaInferior,a:e.cotaSuperior})),
 ...muros.map(m=>F({type:'LineString',coordinates:m.linea},{capa:'muro',id:m.id,material:m.material}))]
writeFileSync('audit/urbano/resultados/navegacion.geojson',JSON.stringify({type:'FeatureCollection',nota:'coordenadas locales del juego (x,z), no geográficas',features:geo}))
const c={};for(const p of puertas)c[p.estado]=(c[p.estado]||0)+1
console.log(c,'escaleras',escaleras.length,'muros',muros.length,'aristas bloqueadas',bloqueadas.length)
