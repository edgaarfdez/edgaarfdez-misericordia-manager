// PK=/ruta/node_modules node salto/taller/empaquetar.mjs casa horno tmp salida.bin · modelo + luz en un binario; texturas aparte con «texturas»
import fs from 'node:fs';import {createRequire} from 'node:module'
const r=createRequire(process.env.PK+'/x.js'),{MeshoptEncoder:E,MeshoptSimplifier:Q}=r('meshoptimizer'),sharp=r('sharp');await E.ready;await Q.ready
const partes=[];let pos=0;const mete=b=>{b=Buffer.from(b.buffer??b,b.byteOffset??0,b.byteLength??b.length);const k=[pos,b.length];partes.push(b);pos+=b.length;const s=(4-pos%4)%4;if(s){partes.push(Buffer.alloc(s));pos+=s}return k}
const escribe=(f,cab)=>{const j=Buffer.from(JSON.stringify(cab)),n=Buffer.alloc(4);n.writeUInt32LE(j.length);fs.writeFileSync(f,Buffer.concat([n,j,...partes]));console.log(f,(fs.statSync(f).size/1048576).toFixed(2)+' MB')}
if(process.argv[2]==='texturas'){
 const [,,,dir,sal]=process.argv,cab={};const LADO={roble_suelo:1024,piedra:1024,marmol:1024,porcelanico:1024,azulejo:1024}
 for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('_c.png'))){const n=f.slice(0,-6),l=LADO[n]??512,nm=await sharp(`${dir}/${n}_n.png`).resize(l,l).removeAlpha().raw().toBuffer(),ru=await sharp(`${dir}/${n}_r.png`).resize(l,l).removeAlpha().raw().toBuffer();for(let i=0;i<nm.length;i+=3)nm[i+2]=ru[i]
  cab[n]={c:mete(await sharp(`${dir}/${f}`).resize(l,l).webp({quality:80,effort:6}).toBuffer()),n:mete(await sharp(nm,{raw:{width:l,height:l,channels:3}}).webp({quality:86,effort:6,smartSubsample:true}).toBuffer())}}
 for(const k of ['laminas','vistas'])cab[k]={c:mete(await sharp(`${dir}/${k}.jpg`).webp({quality:80,effort:6}).toBuffer())}
 escribe(sal,cab);process.exit()
}
if(process.argv[2]==='anade'){   // node empaquetar.mjs anade nombre carpeta texturas45.bin · suma una textura sin tocar las demás
 const [,,,n,dir,sal]=process.argv,v=fs.readFileSync(sal),k=v.readUInt32LE(0),cab=JSON.parse(v.subarray(4,4+k)),D=v.subarray(4+k),l=1024;if(cab[n])throw Error(n+' ya está');mete(D)
 const nm=await sharp(`${dir}/${n}_n.png`).resize(l,l).removeAlpha().raw().toBuffer(),ru=await sharp(`${dir}/${n}_r.png`).resize(l,l).removeAlpha().raw().toBuffer();for(let i=0;i<nm.length;i+=3)nm[i+2]=ru[i]
 cab[n]={c:mete(await sharp(`${dir}/${n}_c.png`).resize(l,l).webp({quality:80,effort:6}).toBuffer()),n:mete(await sharp(nm,{raw:{width:l,height:l,channels:3}}).webp({quality:86,effort:6,smartSubsample:true}).toBuffer())};escribe(sal,cab);process.exit()
}
const [,,nom,h,t,sal]=process.argv,d=JSON.parse(fs.readFileSync(`${h}/${nom}.json`)),B=fs.readFileSync(`${h}/${nom}.bin`),S=JSON.parse(fs.readFileSync(`${t}/${nom}_sonda.json`)),F=(o,n)=>new Float32Array(B.buffer.slice(B.byteOffset+o,B.byteOffset+o+n*4)),U=(o,n)=>new Uint32Array(B.buffer.slice(B.byteOffset+o,B.byteOffset+o+n*4))
const grupos=new Map();for(const p of d.piezas){const k=p.planta+'|'+p.mat;(grupos.get(k)??grupos.set(k,[]).get(k)).push(p)}
const piezas=[];let tri=0,vert=0;const R=6,lz=v=>Math.round(255*Math.min(1,Math.max(0,v/R))**(1/3)),s8=v=>Math.max(-127,Math.min(127,Math.round(v*127)))
for(const [k,l] of grupos){
 const nv=l.reduce((s,p)=>s+p.nv,0),ni=l.reduce((s,p)=>s+p.ni,0),V=new ArrayBuffer(nv*32),D=new DataView(V),I=new Uint32Array(ni),mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];let o=0,q=0
 for(const p of l){const P=F(p.P,p.nv*3);for(let i=0;i<P.length;i++){mn[i%3]=Math.min(mn[i%3],P[i]);mx[i%3]=Math.max(mx[i%3],P[i])}}
 const ex=mx.map((v,i)=>Math.max(1e-4,v-mn[i]))
 for(const p of l){const P=F(p.P,p.nv*3),N=F(p.N,p.nv*3),u=F(p.U,p.nv*2),C=F(p.C,p.nv*3),L=p.L!=null&&F(p.L,p.nv*2),dD=p.D!=null&&F(p.D,p.nv*3),dE=p.E!=null&&F(p.E,p.nv*3)
  for(let i=0;i<p.nv;i++){const a=(o+i)*32;for(let c=0;c<3;c++){D.setUint16(a+c*2,Math.round((P[i*3+c]-mn[c])/ex[c]*65535),true);D.setInt8(a+8+c,s8(N[i*3+c]));D.setUint8(a+20+c,Math.min(255,Math.round(Math.sqrt(Math.max(0,C[i*3+c])/2)*255)))}
   D.setUint16(a+6,L?65535:dD?0:32768,true)                     // de dónde sale la luz: mapa, vértice o ninguna
   for(let c=0;c<2;c++){const e=p.mat==='lamina'||/^pantalla[TP]|^fuego/.test(p.mat)?32767:1000;D.setInt16(a+12+c*2,Math.max(-32767,Math.min(32767,Math.round(u[i*2+c]*e))),true)}
   if(L)for(let c=0;c<2;c++)D.setUint16(a+16+c*2,Math.round((c?1-L[i*2+1]:L[i*2])*65535),true)
   if(dD)for(let c=0;c<3;c++){D.setUint8(a+24+c,lz(dD[i*3+c]));D.setUint8(a+28+c,lz(dE[i*3+c]))}}
  const J=U(p.I,p.ni);for(let i=0;i<J.length;i++)I[q+i]=J[i]+o;o+=p.nv;q+=p.ni}
 // Museo: pies, cables, proyectores y perfiles llevan biseles de 3 mm que a un metro no se ven. Se aligeran hasta 1,2 mm de desvío, guardando la luz horneada
 let J2=I;if(nom==='museo'&&['metal','laton','cemento','cuero'].includes(k.split('|')[1])){const X=new Float32Array(nv*3),A=new Float32Array(nv*5);let b=0;for(const p of l){const P=F(p.P,p.nv*3),N=F(p.N,p.nv*3),dE=p.E!=null&&F(p.E,p.nv*3),C=F(p.C,p.nv*3);for(let i=0;i<p.nv;i++)for(let c=0;c<3;c++)X[(b+i)*3+c]=P[i*3+c],A[(b+i)*5+c]=N[i*3+c];for(let i=0;i<p.nv;i++)A[(b+i)*5+3]=dE?Math.cbrt(Math.max(0,dE[i*3+1])):0,A[(b+i)*5+4]=C[i*3+1];b+=p.nv}
  const [z]=Q.simplifyWithAttributes(I,X,3,A,5,[.0012,.0012,.0012,.004,.01],null,Math.floor(I.length*.25/3)*3,.0012,['ErrorAbsolute']);console.log(k,I.length/3,'→',z.length/3);J2=z}
 const nf=J2.length;const [remap,uni]=E.reorderMesh(J2,true,true),W=new Uint8Array(uni*32),src=new Uint8Array(V);for(let i=0;i<remap.length;i++)if(remap[i]!==0xffffffff)W.set(src.subarray(i*32,i*32+32),remap[i]*32)
 const [planta,mat]=k.split('|');piezas.push({planta:+planta,mat,nv:uni,ni:nf,v:mete(E.encodeVertexBufferLevel(W,uni,32,2,0)),i:mete(E.encodeIndexBuffer(new Uint8Array(J2.slice().buffer),nf,4)),min:mn.map(v=>+v.toFixed(5)),ex:ex.map(v=>+v.toFixed(5))});tri+=nf/3;vert+=uni
}
const luz={};for(const p of new Set(d.piezas.map(p=>p.planta)))for(const m of ['dia','noche'])luz[p+'_'+m]=mete(fs.readFileSync(`${t}/${nom}_${p}_${m}.webp`))
const sonda={};for(const k in S){const a=Float32Array.from(S[k].flat(3));sonda[k]=mete(a);sonda.ny=S[k].length;sonda.nx=S[k][0].length}
let rot=[];const f=`${h}/${nom}_rotulos.json`;if(fs.existsSync(f))rot=JSON.parse(fs.readFileSync(f))
escribe(sal,{nombre:nom,alto:d.alto,ancho:d.ancho,fondo:d.fondo,piezas,luz,sonda,muros:d.muros,topes:d.topes,sitios:d.sitios,puertas:d.puertas,rotulos:d.rotulos??rot});console.log(Math.round(tri),'triángulos',vert,'vértices',piezas.length,'piezas')
