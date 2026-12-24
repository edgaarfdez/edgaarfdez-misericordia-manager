import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import * as T from 'three'
import {sol,luna,desfase,paleta,alumbrado,mojar} from '../grafico/astro.mjs'
import {CAPAS,N,VIDRIO,ESCAPARATE,LUMINARIA,PINTURA} from '../grafico/capas.mjs'
import {capaDe,vestir} from '../grafico/superficies.js'
import {AJUSTES,PERFILES,resolver} from '../grafico/presets.mjs'
import {extraerCopas,copas,troncos} from '../grafico/copas.mjs'
import {superficie34} from '../ambiente31.js'
const dia=s=>new Date(s+'T00:00:00Z')
const lin=hex=>{const c=new T.Color(hex);return {r:c.r,g:c.g,b:c.b}}
test('El sol sigue la efeméride de Viveiro y la hora oficial española',()=>{
 // Altura de culminación = 90 − latitud ± oblicuidad
 for(const [f,esperada] of [['2026-06-21',69.78],['2026-12-21',22.9],['2027-03-20',46.3]]){
  let m=-90;for(let h=11;h<16;h+=.05)m=Math.max(m,sol(dia(f),h).alt)
  assert.ok(Math.abs(m-esperada)<.35,f+' '+m)
 }
 assert.equal(desfase(Date.UTC(2027,2,28,0,59)),1);assert.equal(desfase(Date.UTC(2027,2,28,1,1)),2)
 assert.equal(desfase(Date.UTC(2027,9,31,0,59)),2);assert.equal(desfase(Date.UTC(2027,9,31,1,1)),1)
 // Sale por el este, culmina al sur y se pone por el oeste
 assert.ok(sol(dia('2027-03-25'),8).az<100);assert.ok(Math.abs(sol(dia('2027-03-25'),13.6).az-180)<3);assert.ok(sol(dia('2027-03-25'),19).az>255)
 const l=luna(dia('2027-03-25'),23);assert.ok(l.fase>=0&&l.fase<=1&&Math.abs(l.alt)<=90)
})
test('La luz cambia sin saltos a lo largo de las 24 horas',()=>{
 let p
 for(let h=0;h<=24;h+=1/30){
  const q=paleta(sol(dia('2027-03-25'),h).alt)
  // Paso de dos minutos. Cielo en radiancia; el sol va en irradiancia y se compara por la radiancia que deja en un blanco (E/π)
  if(p)for(const k of ['cenit','horizonte','halo','sol'])for(let i=0;i<3;i++)assert.ok(Math.abs(q[k][i]-p[k][i])/(k==='sol'?Math.PI:1)<.14,k+' '+h)
  if(p)assert.ok(Math.abs(Math.log(q.exposicion/p.exposicion))<.1,'exposición '+h)
  p=q
 }
 assert.equal(alumbrado(40,.1),0);assert.equal(alumbrado(-10,.1),1)
})
test('El pavimento se moja en minutos y se seca en horas; los charcos duran más que la película',()=>{
 const e={pelicula:0,charco:0}
 for(let i=0;i<12;i++)mojar(e,{lluvia:.86,nubes:.9,viento:.9,alt:30},1)
 assert.ok(e.pelicula>.95&&e.charco>.3&&e.charco<=1)
 let antes=e.pelicula
 for(let i=0;i<20;i++){mojar(e,{lluvia:0,nubes:.2,viento:.2,alt:40},1);assert.ok(e.pelicula<=antes);antes=e.pelicula}
 assert.ok(e.pelicula>.05,'no puede secarse en 20 minutos');assert.ok(e.charco>0)
 const noche={pelicula:1,charco:.8},sol2={...noche}
 for(let i=0;i<30;i++){mojar(noche,{lluvia:0,nubes:.8,viento:.1,alt:-20},1);mojar(sol2,{lluvia:0,nubes:.1,viento:.1,alt:45},1)}
 assert.ok(noche.pelicula>sol2.pelicula)
 for(let i=0;i<600;i++)mojar(e,{lluvia:0,nubes:.2,viento:.3,alt:40},1)
 assert.deepEqual([e.pelicula,e.charco],[0,0])
})
test('Cada superficie recibe el material que le corresponde',()=>{
 const c=(hex,o)=>capaDe({...lin(hex),area:4,ny:0,sobre:4,contexto:'edificio',tipo:0,...o})
 assert.equal(c(0x55595e,{ny:1,contexto:'suelo'}),N.asfalto);assert.equal(c(0xcbbfac,{ny:1,contexto:'suelo'}),N.losa)
 assert.equal(c(0xded6c4,{ny:1,contexto:'suelo'}),N.granito);assert.equal(c(0xf3efe0,{ny:1,contexto:'suelo'}),PINTURA)
 assert.equal(c(0x729459,{ny:1,contexto:'suelo'}),N.cesped);assert.equal(c(0x434a52,{ny:.9,tipo:5}),N.pizarra)
 assert.equal(c(0x464d5a,{ny:.92}),N.pizarra);assert.equal(c(0xf0e2c0),N.revoco);assert.equal(c(0xf2eee3),N.revoco)
 assert.equal(c(0xaf9575,{contexto:'piedra'}),N.silleria);assert.equal(c(0xaf9575,{contexto:'piedra',area:.3}),N.granito)
 assert.equal(c(0xa79f8f,{contexto:'muro'}),N.mamposteria);assert.equal(c(0x9e4a30,{ny:.9}),N.teja)
 assert.equal(c(0x35444a,{tipo:1}),VIDRIO);assert.equal(c(0x344651,{tipo:2}),ESCAPARATE);assert.equal(c(0xffefbf,{tipo:3}),LUMINARIA)
 assert.equal(CAPAS.length,19);assert.equal(new Set(CAPAS.map(c=>c.id)).size,19)   // 0.39: losagris, bicolor e hidraulica
})
function pared(x0,z0,w,h,ang,hex){
 const p=[],c=[],k=new T.Color(hex)
 for(const [s,t] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){p.push(x0+Math.cos(ang)*w*s,h*t,z0+Math.sin(ang)*w*s);c.push(k.r,k.g,k.b)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();return g
}
test('Vestir una malla no mueve vértices ni cambia colores, y la junta no se parte en la diagonal',()=>{
 for(const ang of [.3,1.2,2.9,-.7]){
  const g=pared(480,640,9,6,ang,0xaf9575),p=g.attributes.position.array.slice(),c=g.attributes.color.array.slice(),n=g.attributes.normal.array.slice()
  vestir(g,{contexto:'piedra',id:'x'})
  assert.deepEqual(g.attributes.position.array,p);assert.deepEqual(g.attributes.color.array,c);assert.deepEqual(g.attributes.normal.array,n)
  const u=g.attributes.uv38
  // Vértices compartidos por los dos triángulos: misma coordenada de textura (tolerancia 1 mm)
  for(const [i,j] of [[0,3],[2,4]])assert.ok(Math.hypot(u.getX(i)-u.getX(j),u.getY(i)-u.getY(j))<.001)
  // La textura está en metros: el ancho en UV es el ancho real
  assert.ok(Math.abs(Math.abs(u.getX(1)-u.getX(0))-9)<.002);assert.ok(Math.abs(u.getY(5)-u.getY(0)-6)<.002)
 }
 const v=pared(0,0,1.2,1.8,.4,0x35444a);vestir(v);const k=v.attributes.capa38
 assert.equal(k.getX(0),VIDRIO);assert.equal(k.getW(0),k.getW(5),'una sola estancia por ventana');assert.ok(Math.abs(k.getY(0)/20-1.2)<.06)
})
test('Las copas salen de la malla sin perder ningún otro triángulo y conservan sitio y tamaño',()=>{
 const pos=[],rgb=[],v=new T.Color(0x547743),m=new T.Color(0x765741),s=new T.SphereGeometry(1.7,8,5).toNonIndexed().attributes.position,poner=(q,c)=>{pos.push(...q);rgb.push(c.r,c.g,c.b)}
 for(let i=0;i<s.count;i++)poner([40+s.getX(i),4.2+s.getY(i),50+s.getZ(i)],v)
 const t=new T.BoxGeometry(.24,3.8,.24).toNonIndexed().attributes.position;for(let i=0;i<t.count;i++)poner([40+t.getX(i),1.9+t.getY(i),50+t.getZ(i)],m)
 const suelo=[0,0,0,9,0,0,9,0,9];for(let i=0;i<3;i++)poner(suelo.slice(i*3,i*3+3),v)
 const a=copas.length,b=troncos.length,r=extraerCopas({pos,rgb})
 assert.equal(copas.length,a+1);assert.equal(troncos.length,b+1);assert.deepEqual(r.pos,suelo)
 const c=copas.at(-1);assert.ok(Math.hypot(c.x-40,c.y-4.2,c.z-50)<.2&&Math.abs(c.rx-1.7)<.15)
 assert.ok(Math.hypot(troncos.at(-1).x-40,troncos.at(-1).z-50)<.01)
})
test('Los cuatro perfiles son coherentes y cada ajuste se puede cambiar por separado',()=>{
 const o=['low','medium','high','ultra'].map(q=>resolver(q))
 for(let i=1;i<4;i++){assert.ok(o[i].tope>o[i-1].tope&&o[i].fino[0]>o[i-1].fino[0]);for(const k in AJUSTES)assert.ok(o[i][k]>=o[i-1][k])}
 assert.deepEqual(o.map(x=>x.nivel),[0,1,2,3])
 for(const k in AJUSTES){const r=resolver('high',{perfil38:'custom',...PERFILES.high,[k]:0});assert.equal(r[k],0);for(const j in AJUSTES)if(j!==k)assert.equal(r[j],2)}
 assert.equal(resolver('high',{sombras38:0}).sombras38,2,'fuera de «Personalizado» manda el perfil')
 assert.equal(resolver('nada').q,'nada');assert.equal(resolver('nada').nivel,2)
})
test('Los mapas estáticos corresponden al terreno y a la cartografía actuales',async()=>{
 const {inflateSync}=await import('fflate'),z=inflateSync(new Uint8Array(fs.readFileSync(new URL('../grafico/mapas.bin',import.meta.url)))),M=1024
 assert.equal(z.length,M*M*9)
 const leer=(p,x,y)=>{const j=Math.floor((y+240)*.8),i=Math.floor((x+640)*.8);let v=0;for(let k=0;k<=i;k++)v=v+z[p*M*M+j*M+k]&255;return v}
 const edif=(x,y)=>z[8*M*M+Math.floor((y+240)*.8)*M+Math.floor((x+640)*.8)]
 assert.ok(leer(0,-51,575)>leer(0,-31,640),'la Plaza Mayor ve más cielo que una calle del casco')
 assert.equal(edif(-51,575),0);assert.equal(edif(-64,399),0,'el puente no es un edificio')
 assert.ok(leer(0,-250,300)>245,'la ría tiene el cielo despejado')
})
test('Los materiales anteriores siguen disponibles para las herramientas de auditoría',()=>{
 const g=pared(0,0,2,2,0,0xf0e2c0);assert.ok(superficie34(new T.MeshLambertMaterial({vertexColors:true}),g).isMeshLambertMaterial)
})
