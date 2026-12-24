import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {build} from 'esbuild'
import {crearAutomatico} from '../fluido/automatico.mjs'
import {resumen} from '../fluido/medidor.js'
import {resolver,PERFILES,AJUSTES} from '../grafico/presets.mjs'
globalThis.WebGL2RenderingContext??=class{}   // la compactación solo actúa donde hay gráfica
const {outputFiles:[{text}]}=await build({entryPoints:['fluido/sectores.js'],bundle:true,write:false,format:'esm',external:['three']})
import fs from 'node:fs'
fs.writeFileSync('.fluido-sectores.tmp.mjs',text);const {sectorizar}=await import('../.fluido-sectores.tmp.mjs');fs.unlinkSync('.fluido-sectores.tmp.mjs')
function malla(n=3000){
 const p=[],c=[];let s=7;const az=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)
 for(let i=0;i<n;i++){const x=az()*400-200,z=az()*400-200,y=az()*20,w=1+az()*6,h=1+az()*4,k=[az(),az(),az()];for(const [a,b] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){p.push(x+a*w,y+b*h,z);c.push(...k)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals()
 const v=p.length/3;g.setAttribute('capa38',new T.BufferAttribute(new Uint8Array(v*4).map((_,i)=>(i/24|0)%200),4));g.setAttribute('uv38',new T.BufferAttribute(Float32Array.from({length:v*2},(_,i)=>p[(i>>1)*3+(i&1)]),2));g.setAttribute('acabado35',new T.BufferAttribute(new Uint8Array(v*2),2))
 return new T.Mesh(g)
}
const firma=(g,color=false)=>{const p=g.attributes.position,c=g.attributes.color,ix=g.index,n=(ix?ix.count:p.count)/3,l=[];for(let t=0;t<n;t++)l.push([0,1,2].map(j=>{const i=ix?ix.getX(t*3+j):t*3+j;return [p.getX(i),p.getY(i),p.getZ(i),...(color?[c.getX(i),c.getY(i),c.getZ(i)].map(v=>v.toFixed(3)):[])].join()}).join('|'));return l.sort()}
test('Repartir por cajas y compactar conserva todos los triángulos, posiciones y colores',()=>{
 const m=malla(),a=firma(m.geometry),v=m.geometry.attributes.position.count;sectorizar(m,24)
 assert.deepEqual(firma(m.geometry),a);assert.ok(m.geometry.attributes.position.count<=v*.67,'une los vértices repetidos de cada paño')
 {const o=malla(),c=o.geometry.attributes.color,q=m.geometry.attributes.color,p=o.geometry.attributes.position,r=m.geometry.attributes.position,k=new Map();for(let i=0;i<p.count;i++)k.set([p.getX(i),p.getY(i),p.getZ(i)].join(),i);for(let i=0;i<r.count;i++){const j=k.get([r.getX(i),r.getY(i),r.getZ(i)].join());for(const e of ['getX','getY','getZ'])assert.ok(Math.abs(c[e](j)-q[e](i))<4e-5)}}
 let suma=0,fin=0;for(const s of m.userData.sectores){assert.equal(s.inicio,fin);fin+=s.cuenta;suma+=s.cuenta}assert.equal(suma,m.geometry.index.count)
})
test('Cada cámara dibuja todas las cajas que toca y ninguna que no toque; el índice no se reenvía',()=>{
 const m=malla();sectorizar(m,24);m.updateMatrixWorld();const version=m.geometry.index.version
 for(const cam of [new T.PerspectiveCamera(60,1.6,.1,500),new T.OrthographicCamera(-60,60,40,-40,.1,900)])for(let i=0;i<24;i++){
  cam.position.set(Math.sin(i)*120,30,Math.cos(i*1.7)*120);cam.lookAt(0,5,0);cam.updateProjectionMatrix();cam.updateMatrixWorld()
  const f=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)),debe=m.userData.sectores.filter(s=>f.intersectsBox(s.bounds)).reduce((a,s)=>a+s.cuenta,0)
  m.onBeforeRender(null,null,cam);assert.equal(m.geometry.drawRange.count,debe)
 }
 assert.equal(m.geometry.index.version,version)
})
test('La selección por rayo encuentra lo mismo que la malla original',()=>{
 const a=malla(),b=malla();sectorizar(b,24);for(const m of [a,b]){m.updateMatrixWorld();m.material.side=T.DoubleSide}
 for(let i=0;i<40;i++){const r=new T.Raycaster(new T.Vector3(-150+i*8,10+i%9,300),new T.Vector3(.02*(i%5),-.01,-1).normalize()),x=r.intersectObject(a)[0],y=r.intersectObject(b)[0];assert.equal(!!x,!!y);if(x)assert.ok(Math.abs(x.distance-y.distance)<1e-6)}
})
test('Perfil automático: baja si falta tiempo de forma sostenida, no por un tirón, y no oscila',()=>{
 const a=crearAutomatico();let t=0,n=2,cambios=0
 for(let i=0;i<3000;i++){const ms=i%50===0?140:16.7;t+=ms;assert.equal(a.medir(t,ms,true,{escala:1,gpu:12,nivel:n}),0)}
 for(let i=0;i<2000&&n>0;i++){t+=40;n+=a.medir(t,40,true,{escala:.62,gpu:35,nivel:n})}
 assert.equal(n,0)
 // Equipo que solo sostiene el nivel 1: los intentos de subir se espacian
 n=1;const b=crearAutomatico();for(t=0;t<3.6e6;){const lento=n>1,ms=lento?40:16.7;t+=ms;const s=b.medir(t,ms,true,{escala:lento?.62:1,gpu:lento?30:4,nivel:n});if(s){n+=s;cambios++}}
 assert.ok(cambios<=10,'cambios en una hora: '+cambios)
 // Sin medida de GPU no se atreve a subir
 const c=crearAutomatico();for(t=0;t<6e5;t+=16.7)assert.equal(c.medir(t,16.7,true,{escala:1,gpu:null,nivel:1}),0)
})
test('Muy bajo conserva la ciudad: mismo alcance de edificios que Bajo y sin tocar población ni tráfico',()=>{
 const m=resolver('minimal'),l=resolver('low');assert.deepEqual(m.fino,l.fino);assert.equal(m.alcance,l.alcance);assert.ok(m.escala<l.escala)
 for(const q in PERFILES)for(const k in AJUSTES)assert.ok(AJUSTES[k][1][PERFILES[q][k]]!==undefined,q+' '+k)
})
test('Estadística de fotogramas: 1 % bajo, percentiles y muestras insuficientes',()=>{
 const l=[...Array(990).fill(16),...Array(10).fill(100)],r=resumen(l);assert.equal(r.bajo1,10);assert.equal(r.p95,16);assert.equal(r.p99,100);assert.equal(r.tirones,10);assert.equal(resumen(l.slice(0,50)).bajo1,null)
})

test('La vía rápida de desplazamiento da exactamente lo mismo que el núcleo altimétrico',async()=>{
 const {ALT}=await (async()=>{const {outputFiles:[{text}]}=await build({stdin:{contents:"export {ALT} from './altimetria.js';export {desplazar as rapido} from './fluido/desplazar.js';export {desplazar as nucleo} from './altimetria_nucleo.mjs'",resolveDir:process.cwd()},bundle:true,write:false,format:'esm',platform:'node',loader:{'.bin':'binary'}});fs.writeFileSync('.fluido-alt.tmp.mjs',text);const m=await import('../.fluido-alt.tmp.mjs');fs.unlinkSync('.fluido-alt.tmp.mjs');globalThis.__alt=m;return m})()
 const {rapido,nucleo}=globalThis.__alt;let s=11;const az=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296),pos=[],rgb=[],anc=[]
 for(let i=0;i<6000;i++){const x=az()*300-150,z=az()*800-50,k=az()*4-1;for(let j=0;j<3;j++){pos.push(x+az()*5,az()*12-6,z+az()*5);rgb.push(az(),az(),az());anc.push(k)}}
 assert.deepEqual(rapido(pos,rgb,anc,ALT),nucleo(pos,rgb,anc,ALT));anc[3]=NaN;assert.deepEqual(rapido(pos,rgb,anc,ALT),nucleo(pos,rgb,anc,ALT))
})
