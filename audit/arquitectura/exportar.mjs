// GLB de la arquitectura por zona y nivel de detalle, un objeto por inmueble, en coordenadas del juego (metros, Y arriba).
//   node --max-old-space-size=5500 audit/arquitectura/exportar.mjs carpeta
import {district,mapData,extra,replaced,T} from '../escena29.mjs'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {N,VIDRIO,ESCAPARATE,LUMINARIA,HOJA,PINTURA} from '../../grafico/capas.mjs'
globalThis.FileReader=class{async readAsArrayBuffer(b){this.result=await b.arrayBuffer();this.onloadend?.()}}
const dir=process.argv[2]||'glb39';mkdirSync(dir,{recursive:true})
const filas=new Map([...mapData.buildings,...extra.models,['r2588568',[],294,560],['r8113888',[],-297.56,667.3],['r2627706',[],-158.41,623.74],['r2627707',[],-215.62,538.27]].map(r=>[r[0],r]))
const zona=new Map();for(const l of readFileSync('docs-arquitectura/INVENTARIO.csv','utf8').replace(/^\uFEFF/,'').trim().split(/\r?\n/).slice(1)){const c=l.split(',');zona.set(c[0],{z:c[3],ref:c[1],grado:l.match(/,([ABCDS]),(?:Correcto|Leve|Pendiente)/)?.[1]})}
const mats=new Map(),nombre=k=>Object.entries(N).find(([,v])=>v===k)?.[0]??({[VIDRIO]:'vidrio',[ESCAPARATE]:'escaparate',[LUMINARIA]:'luminaria',[HOJA]:'hoja',[PINTURA]:'pintura'}[k]||'capa'+k)
const material=k=>{if(!mats.has(k))mats.set(k,Object.assign(new T.MeshStandardMaterial({vertexColors:true,roughness:.85,side:T.DoubleSide}),{name:'MM_'+nombre(k)}));return mats.get(k)}
const zonas=[...new Set([...zona.values()].map(q=>q.z))].sort(),informe=[]
for(const z of zonas)for(const n of [0,1,2]){
 const s=new T.Scene();s.name=z+' LOD'+(2-n);s.userData={proyecto:'Misericordia Manager 0.39 arquitectura',nivelJuego:n,crs:'juego: x=.362e+.93218n, z=.93218e-.362n (ETRS89 UTM 29N, origen 612721.259, 4835578.943); altitud Y+4.37',fuentes:'© OpenStreetMap ODbL; Dirección General del Catastro; IGN CC BY 4.0'}
 let tri=0,c=0
 for(const [id,q] of zona){
  if(q.z!==z||!filas.has(id)||replaced.has(id))continue
  const r=filas.get(id).slice();if(extra.levels[id]){r[5]=extra.levels[id];r[4]=r[5]*3+.6}
  const g=new T.Group();g.name=id;g.userData={osm:id,parcela:q.ref,evidencia:q.grado}
  district([r],n).traverse(m=>{
   const a=m.geometry?.attributes;if(!a?.position)return
   const por=new Map();for(let t=0;t<a.position.count;t+=3){const k=a.capa38.array[t*4];if(!por.has(k))por.set(k,[]);por.get(k).push(t)}
   for(const [k,ts] of por){
    const P=new Float32Array(ts.length*9),C=new Uint8Array(ts.length*9),U=new Float32Array(ts.length*6)
    ts.forEach((t,i)=>{P.set(a.position.array.subarray(t*3,t*3+9),i*9);for(let j=0;j<9;j++)C[i*9+j]=Math.round(255*Math.min(1,a.color.array[t*3+j]));U.set(a.uv38.array.subarray(t*2,t*2+6),i*6)})
    const e=new T.BufferGeometry();e.setAttribute('position',new T.BufferAttribute(P,3));e.setAttribute('color',new T.BufferAttribute(C,3,true));e.setAttribute('uv',new T.BufferAttribute(U,2));e.computeVertexNormals()
    const o=new T.Mesh(e,material(k));o.name=id+'_'+nombre(k);g.add(o);tri+=ts.length
   }})
  if(g.children.length){s.add(g);c++}
 }
 const f=`${z.replace(/^\d /,'').normalize('NFD').replace(/[^\w ]/g,'').replace(/ /g,'-')}_LOD${2-n}.glb`
 const buf=await new Promise((ok,no)=>new GLTFExporter().parse(s,ok,no,{binary:true}));writeFileSync(dir+'/'+f,Buffer.from(buf))
 informe.push([f,c,tri,(buf.byteLength/1e6).toFixed(1)+' MB']);console.log(informe.at(-1).join(' '))
}
writeFileSync(dir+'/informe.json',JSON.stringify(informe,null,1))
