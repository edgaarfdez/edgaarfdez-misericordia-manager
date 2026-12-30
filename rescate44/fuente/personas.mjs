// Une rostros MM-CAR y conjuntos MM-ROP (biblioteca Nueva Generación / Viveiro Humano) en vecinos completos de una sola llamada.
//   NODE_PATH=$(npm root -g) node rescate44/fuente/personas.mjs      → rescate44/personas44.bin
// No modifica los originales. Pelo y prendas se guardan en gris de media 0,5: el color lo pone el mismo tinte que ya usa cada vecino,
// así nadie cambia de ropa al acercarse. Esqueleto, orden de huesos y matrices inversas: comprobados aquí contra el cuerpo del juego.
import fs from 'node:fs'
import {createRequire} from 'node:module'
import {deflateRawSync} from 'node:zlib'
const sharp=createRequire(import.meta.url)(process.env.SHARP||'sharp')
const CAR='personajes/02-viveiro-humano/modelos/',ROP='assets/nueva-generacion/personas/glb/conjuntos/',BASE='personajes/01-movimiento-humano/modelos/'
// talla, rostro, conjunto
export const REPARTO=[['hombre','01','01'],['hombre','04','02'],['hombre','07','03'],['hombre','09','01'],['robusto','10','04'],['robusto','11','05'],
 ['mujer','13','06'],['mujer','14','07'],['mujer','16','08'],['mujer','18','06'],['mayor','26','09'],['mayor','25','09'],['mayora','30','10'],['mayora','31','10'],['nino','38','12'],['nino','40','12'],
 // 0.46: rostros de la biblioteca que no se usaban
 ['hombre','02','03'],['hombre','05','02'],['hombre','06','02'],['hombre','08','01'],['robusto','12','04'],['mujer','15','07'],['mujer','17','06'],['mujer','20','08'],['mujer','21','07'],['mayor','28','09'],['mayora','32','10'],['mayora','33','10'],['nino','39','12']]
const Z={propia:6,ojos:7,pelo:2,superior:3,inferior:4,calzado:5}
const ZONA={PIEL_ROSTRO:Z.propia,BOCA:Z.propia,OJOS:Z.ojos,PESTANAS:Z.propia,PELO:Z.pelo,PIEL_MANOS:Z.propia,PRENDA_INFERIOR:Z.inferior,PRENDA_SUPERIOR:Z.superior,CUELLO:Z.superior,CALZADO:Z.calzado}
// Hoja de 1024 px: [x,y,lado]
const HOJA={PIEL_ROSTRO:[0,0,512],PELO:[512,0,512],PRENDA_SUPERIOR:[0,512,512],PRENDA_INFERIOR:[512,512,384],OJOS:[896,512,128],PESTANAS:[896,640,128],UNO:[904,904,24],MEDIO:[952,904,24]}
const L=c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4,S=c=>c<=.0031308?12.92*c:1.055*c**(1/2.4)-.055,lum=(r,g,b)=>.2126*r+.7152*g+.0722*b
function abre(f){
 const b=fs.readFileSync(f),n=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+n)),B=b.subarray(28+n),K={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16},C={5126:[4,'readFloatLE',1],5123:[2,'readUInt16LE',65535],5125:[4,'readUInt32LE',1],5121:[1,'readUInt8',255]}
 const dato=(i,norma)=>{const a=j.accessors[i],v=j.bufferViews[a.bufferView],[t,f,m]=C[a.componentType],k=K[a.type],o=(v.byteOffset||0)+(a.byteOffset||0),p=v.byteStride||t*k,r=new Float64Array(a.count*k);for(let e=0;e<a.count;e++)for(let c=0;c<k;c++)r[e*k+c]=B[f](o+e*p+c*t)/(a.normalized||norma?m:1);return r}
 const imagen=i=>{const v=j.bufferViews[j.images[j.textures[i].source].bufferView];return B.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength)}
 return {j,dato,imagen}
}
function mismosHuesos(a,b,q){
 const h=x=>x.j.skins[0].joints.map(i=>x.j.nodes[i].name).join(),m=x=>x.dato(x.j.skins[0].inverseBindMatrices),A=m(a),B=m(b)
 if(h(a)!==h(b)||A.some((v,i)=>Math.abs(v-B[i])>1e-4))throw Error('Esqueleto distinto: '+q)
}
// 0.46: cada componente por separado y en diferencias (los de 16 bits, byte bajo y alto aparte). Mismos datos, un tercio menos.
const planos=(geo,nv,ni)=>{let o=0;const sale=[],b16=(n,k)=>{for(let c=0;c<k;c++){const lo=Buffer.alloc(n),hi=Buffer.alloc(n);let a=0;for(let e=0;e<n;e++){const v=geo.readUInt16LE(o+(e*k+c)*2),d=(v-a)<<16>>16,z=(d<<1^d>>31)&65535;a=v;lo[e]=z&255;hi[e]=z>>8}sale.push(lo,hi)}o+=n*k*2},b8=(n,k)=>{for(let c=0;c<k;c++){const x=Buffer.alloc(n);let a=0;for(let e=0;e<n;e++){const v=geo[o+e*k+c];x[e]=v-a;a=v}sale.push(x)}o+=n*k};b16(nv,3);b16(nv,2);b16(ni,1);if(ni%2)o+=2;for(const k of [3,4,4,3,1])b8(nv,k);return Buffer.concat(sale)}
const partes=[],ficha=[];let pos=0
const mete=b=>{const r=[pos,b.length];partes.push(b);pos+=b.length;return r}
for(const [talla,c,r] of REPARTO){
 const base=abre(`${BASE}${talla}-LOD1.glb`),cara=abre(`${CAR}MM-CAR-${c}_LOD1.glb`),ropa=abre(`${ROP}MM-ROP-${r}_LOD1.glb`)
 mismosHuesos(base,cara,c);mismosHuesos(base,ropa,r)
 const tono=cara.j.nodes.find(n=>n.extras?.tono_piel).extras.tono_piel
 const V={p:[],n:[],u:[],h:[],w:[],c:[],z:[],i:[]},capas=[],normales=[],medias={},hechas=new Set()
 for(const g of [cara,ropa])for(const nodo of g.j.nodes){if(nodo.mesh===undefined)continue
  for(const q of g.j.meshes[nodo.mesh].primitives){
   const mat=g.j.materials[q.material],n=mat.name;if(!(n in ZONA))continue     // dientes, lengua y fondo: la boca va cerrada
   const pbr=mat.pbrMetallicRoughness,t=pbr.baseColorTexture,A=q.attributes,o=V.p.length/3,P=g.dato(A.POSITION),N=g.dato(A.NORMAL),U=t&&g.dato(A.TEXCOORD_0),H=g.dato(A.JOINTS_0),W=g.dato(A.WEIGHTS_0),col=A.COLOR_0!==undefined?g.dato(A.COLOR_0):null,kc=col?col.length/(P.length/3):0
   if(t&&!hechas.has(n)){hechas.add(n)
    const [x,y,l]=HOJA[n],teñido=[Z.pelo,Z.superior,Z.inferior].includes(ZONA[n]),im=await sharp(g.imagen(t.index)).resize(l,l,{kernel:'lanczos3'}).ensureAlpha().raw().toBuffer()
    if(teñido){let s=0,k=0;for(let e=0;e<im.length;e+=4)if(im[e+3]>100){s+=lum(L(im[e]/255),L(im[e+1]/255),L(im[e+2]/255));k++}s/=k;medias[n]=s
     for(let e=0;e<im.length;e+=4){const v=Math.min(255,Math.round(255*S(Math.min(1,.5*lum(L(im[e]/255),L(im[e+1]/255),L(im[e+2]/255))/s))));im[e]=im[e+1]=im[e+2]=v}}
    capas.push({input:im,raw:{width:l,height:l,channels:4},left:x,top:y})
    if(mat.normalTexture)normales.push({input:await sharp(g.imagen(mat.normalTexture.index)).resize(l/2,l/2).removeAlpha().raw().toBuffer(),raw:{width:l/2,height:l/2,channels:3},left:x/2,top:y/2})
   }
   const z=ZONA[n],[hx,hy,hl]=t?HOJA[n]:HOJA[z>=6?'UNO':'MEDIO'],f=pbr.baseColorFactor||[1,1,1]
   let media=1;if(z===Z.calzado){media=0;for(let e=0;e<col.length;e+=kc)media+=lum(col[e],col[e+1],col[e+2])/(col.length/kc)}
   for(let e=0;e<P.length/3;e++){
    V.p.push(P[e*3],P[e*3+1],P[e*3+2]);V.n.push(N[e*3],N[e*3+1],N[e*3+2]);for(let k=0;k<4;k++){V.h.push(H[e*4+k]);V.w.push(W[e*4+k])}V.z.push(z)
    if(t){const a=U[e*2],b=U[e*2+1],m=1.5/hl,q=v=>Math.min(1-m,Math.max(m,v>1?v-Math.floor(v-1e-9)*(n==='PIEL_ROSTRO'?0:1):v));V.u.push((hx+q(a)*hl)/1024,(hy+q(b)*hl)/1024)}else V.u.push((hx+hl/2)/1024,(hy+hl/2)/1024)
    // color de vértice en sRGB: sombreado del pelo, piel de las manos igual al rostro, suela y empeine
    let k=[1,1,1];if(n==='PELO'&&col)k=[0,1,2].map(i=>Math.min(1,col[e*kc+i]));else if(n==='PIEL_MANOS'){k=tono.map((v,i)=>v*(col?Math.min(1.1,col[e*kc+i]):1))}else if(z===Z.calzado){const v=Math.min(1,.4*lum(col[e*kc],col[e*kc+1],col[e*kc+2])/media);k=[v,v,v]}else if(!t&&z>=6)k=f.slice(0,3)
    V.c.push(...k)
   }
   for(const i of g.dato(q.indices))V.i.push(o+i)
  }
 }
 const mp=cara.j.materials.find(m=>m.name==='PELO')?.pbrMetallicRoughness.baseColorFactor,pelo=mp?mp.slice(0,3).map(v=>+(v*medias.PELO).toFixed(4)):[.02,.014,.01]   // sin melena: tono de las cejas
 const nv=V.p.length/3;if(nv>65535)throw Error('demasiados vértices')
 const claro=v=>({input:Buffer.alloc(24*24*4,Buffer.from([v,v,v,255])),raw:{width:24,height:24,channels:4}})
 capas.push({...claro(255),left:HOJA.UNO[0],top:HOJA.UNO[1]},{...claro(Math.round(255*S(.5))),left:HOJA.MEDIO[0],top:HOJA.MEDIO[1]})
 const lienzo=(n,ch,fondo,capas)=>{const o=Buffer.alloc(n*n*ch,Buffer.from(fondo));for(const c of capas)for(let y=0;y<c.raw.height;y++)c.input.copy(o,((c.top+y)*n+c.left)*ch,y*c.raw.width*ch,(y+1)*c.raw.width*ch);return o}
 const tex=await sharp(lienzo(1024,4,[128,128,128,255],capas),{raw:{width:1024,height:1024,channels:4}}).webp({quality:80,alphaQuality:75,effort:6}).toBuffer()
 const nor=await sharp(lienzo(512,3,[128,128,255],normales),{raw:{width:512,height:512,channels:3}}).webp({quality:86,effort:6}).toBuffer()
 const por=(T,a,f)=>Buffer.from(T.from(a,f).buffer),lim=v=>Math.max(0,Math.min(255,Math.round(v)))
 const pes=[];for(let e=0;e<nv;e++){const w=V.w.slice(e*4,e*4+4),s=w.reduce((a,b)=>a+b,0)||1,k=w.map(v=>Math.round(255*v/s));k[k.indexOf(Math.max(...k))]+=255-k.reduce((a,b)=>a+b,0);pes.push(...k)}
 const geo=Buffer.concat([por(Int16Array,V.p,v=>Math.round(v*16000)),por(Uint16Array,V.u,v=>Math.round(v*65535)),por(Uint16Array,V.i,v=>v),...(V.i.length%2?[Buffer.alloc(2)]:[]),por(Int8Array,V.n,v=>Math.round(v*127)),por(Uint8Array,V.h,v=>v),por(Uint8Array,pes,v=>v),por(Uint8Array,V.c,v=>lim(255*S(Math.max(0,Math.min(1,v))))),por(Uint8Array,V.z,v=>v)]),gz=deflateRawSync(planos(geo,nv,V.i.length),{level:9})
 ficha.push({id:`MM-CAR-${c}+MM-ROP-${r}`,talla,tono:tono.map(v=>+v.toFixed(4)),pelo,nv,ni:V.i.length,geo:mete(gz),color:mete(tex),normal:mete(nor)})
 console.log(ficha.at(-1).id,talla,'vért',nv,'tri',V.i.length/3,'geo',gz.length>>10,'KB color',tex.length>>10,'KB normal',nor.length>>10,'KB')
 if(process.env.MIRAR)fs.writeFileSync(process.env.MIRAR+'/'+c+'.png',await sharp(tex).png().toBuffer())
}
const cab=Buffer.from(JSON.stringify(ficha)),n=Buffer.alloc(4);n.writeUInt32LE(cab.length)
fs.writeFileSync('rescate44/personas44.bin',Buffer.concat([n,cab,...partes]));console.log('total',(pos/1048576).toFixed(2),'MB')
