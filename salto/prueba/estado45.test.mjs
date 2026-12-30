import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {circulacion35} from '../../trafico35.mjs'
import {VILLA,domicilio} from '../../propiedades3611.mjs'
import {rutina,enCasa45,validarFamilia,PARENTESCOS} from '../interior/familia45.mjs'
import {PROTAGONISTAS,ROSTROS,ROPAS,validarAspecto} from '../gente/reparto45.mjs'
import {plano,ESCALERA_CASA} from '../interior/plano45.mjs'
import {PUNTOS45,SALAS45} from '../interior/puntos45.mjs'
import {acceso,destinos} from '../../mundo393/lugares.mjs'
import {validarMundo} from '../../mundo393/vida.mjs'
const abre=n=>{const b=fs.readFileSync(`salto/interior/${n}45.bin`),k=b.readUInt32LE(0);return JSON.parse(b.subarray(4,4+k))}
test('Los 94 coches fijos del muelle ocupan su sitio y no pisan las plazas autónomas',()=>{
 const F=JSON.parse(fs.readFileSync('cero/fijos44.json')),t=circulacion35(null,60,[],()=>0);let pisadas=[]
 for(const p of t.parking.plazas){const q=p.ruta.en(p.ruta.largo);for(const [x,z] of F.muelle)if(Math.hypot(q.x-x,q.z-z)<1.7)pisadas.push(p.id)}
 assert.equal(F.muelle.length,94);assert.deepEqual(pisadas,[])
})
for(const n of ['casa','museo'])test('Interior · '+n+': todo lo usable se alcanza andando',()=>{
 const d=abre(n),P=plano({...d,techo:n==='casa'?2.72:4.2},{escalera:n==='casa'?ESCALERA_CASA:null}),ini=n==='casa'?{x:6.35,z:-1.75,planta:0}:{x:25.76,z:-1.9,planta:0};assert(P.libre(ini.x,ini.z,0,.2),'la entrada está libre')
 for(const q of PUNTOS45[n]){let ok=false;for(let a=0;a<16&&!ok;a++)for(const r of [.05,.3,.6,.85]){const x=q.x+Math.cos(a/8*Math.PI)*r*q.r,z=-q.y+Math.sin(a/8*Math.PI)*r*q.r;if(P.libre(x,z,q.p,.2)&&P.ruta(ini,{x,z,planta:q.p})){ok=true;break}}assert(ok,'no se llega a '+q.id)}
 for(const s of SALAS45[n]){let ok=false;for(let x=s.x0+.3;x<s.x1&&!ok;x+=.35)for(let y=s.y0+.3;y<s.y1;y+=.35)if(P.libre(x,-y,s.p,.2)&&P.ruta(ini,{x,z:-y,planta:s.p})){ok=true;break}assert(ok,'no se entra en '+s.id)}
})
test('Rutinas: cada familiar tiene sitio a cualquier hora y nadie comparte asiento',()=>{
 const d=abre('casa');for(let dia=0;dia<9;dia++)for(const finde of [false,true])for(let h=0;h<24;h+=.25){const usados=new Map();for(const par in PARENTESCOS){if(!enCasa45(par,h,finde))continue;const a=rutina(par,h,dia,finde);assert(a.n&&a.clip);if(a.tipo==='pie')continue;const s=d.sitios.filter(s=>s.tipo===a.tipo&&s.planta===a.p).sort((u,v)=>Math.hypot(u.x-a.x,u.y-a.y)-Math.hypot(v.x-a.x,v.y-a.y))[0];assert(s&&Math.hypot(s.x-a.x,s.y-a.y)<.6,`${par} ${h}: ${a.tipo} ${a.x},${a.y}`);const k=d.sitios.indexOf(s);if(a.tipo!=='cama')assert(!usados.has(k),`${par} y ${usados.get(k)} a las ${h} (día ${dia})`);usados.set(k,par)}}
})
test('Vivienda, museo y horarios',()=>{
 const casa={id:domicilio,capacidad:5,a:VILLA.a,signo:1,x:VILLA.puerta[0],z:VILLA.puerta[1],q:{},residentes:[]},u={hogar:domicilio,mundo:{}},L=destinos([],[casa],u),c=L.find(l=>l.uso==='casa'),m=L.find(l=>l.uso==='museo');assert(c&&m);assert(c.nz>.9)
 const capilla=[0,0],nave=[m.x,m.z];assert(nave[0]<c.x&&c.x<capilla[0],'de izquierda a derecha: naves, vivienda, capilla')
 assert.equal(acceso(m,{hora:3},{hogar:1,mundo:{}}),acceso(m,{hora:3},u));validarMundo({dinero:1,agua:3,bolsa:{},locales:{},contactos:{},planes:[],pos:{x:25,z:-20,yaw:0,giro:0,v:45},museo45:{abre:9,cierra:21}});assert.throws(()=>validarMundo({dinero:1,agua:3,bolsa:{},locales:{},contactos:{},planes:[],museo45:{abre:21,cierra:9}}))
})
test('Protagonistas y familia: datos válidos y ficticios',()=>{
 assert(PROTAGONISTAS.length>=8);for(const p of PROTAGONISTAS)if(!p.propio)assert(ROSTROS[p.talla].includes(p.cara)&&ROPAS[p.talla].includes(p.ropa),p.id)
 validarAspecto({base:'p5',altura:1.05,complexion:.95,gafas:'vista',arriba:'#aabbcc'});assert.throws(()=>validarAspecto({base:'p5',altura:3}));assert.throws(()=>validarAspecto({arriba:'red"><'}));assert.throws(()=>validarFamilia({v:1,miembros:[{n:1,par:'rey'}]}));validarFamilia({v:1,miembros:[]})
})
test('Las carrocerías nuevas se dibujan con el ancho y el largo que usa el tráfico',async()=>{
 const {vehiculo35}=await import('../../figuras35.js'),{enlace43}=await import('../../vehiculos43/enlace.js'),{inflateSync}=await import('fflate'),z=inflateSync(fs.readFileSync('vehiculos43/flota43.bin')),n=new DataView(z.buffer,z.byteOffset).getUint32(0,true),cab=JSON.parse(new TextDecoder().decode(z.subarray(4,4+n))),via={en:s=>({x:0,y:0,z:s})},vistos=new Set()
 for(const [tipo,id,w,l] of [['turismo',1,1.64,4.08],['turismo',2,1.64,4.08],['turismo',3,1.64,4.08],['suv',4,1.72,4.11],['familiar',5,1.68,4.17],['taxi',7,1.65,4.08],['turismo','coche41',1.64,4.08]]){const L=[];enlace43.flota={ruedas:cab.ruedas,medidas:cab.medidas,radios:cab.radios};vehiculo35({situar(){},poner:(...a)=>L.push(a),unir(){}},{id,tipo,via,s:9,v:5,p:{x:0,y:0,z:9}},{luz:1,lluvia:0},10,0,{});enlace43.flota=null
  const c=L.find(a=>/_cuerpo/.test(a[0])),m=c[0].slice(3,6);vistos.add(m);assert(Math.abs(c[5]*cab.medidas[m][0]-w)<1e-9&&Math.abs(c[7]*cab.medidas[m][2]-l)<1e-9,m)}
 assert.deepEqual([...vistos].sort(),['T01','T02','T03','T04'])
})
