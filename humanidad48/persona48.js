// Persona completa de primer plano: protagonista, familia, interiores y conductores. Mismo esqueleto y mismos clips de siempre; cambian el cuerpo,
// la piel, el pelo y la ropa. Los rostros conservan la ficha que ya tenían (misma persona), con piel fotográfica y pelo por mechones.
import * as T from 'three'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {abrir48,base48,ajusta48,textura48,mapaBits,CORTE,irisDe,pielDe,multPiel,TONO,Z,GRIS} from './cuerpo48.js'
import {comprimida46} from '../texturas46/comprime46.js'
// Los conjuntos de siempre, con su mismo número, más los nuevos (13 en adelante)
export const CONJUNTOS={
 '01':{arriba:'chaqueta',abajo:'vaquero',pies:'zapato',a:'#2b3a4a',s:'#c9ccce',b:'#33475f'},'02':{arriba:'camisa',abajo:'pantalon',pies:'zapato',a:'#dfe3e6',b:'#8a7a60'},'03':{arriba:'jersey',abajo:'pantalon',pies:'vestir',a:'#5d2a2e',b:'#3a3c40'},
 '04':{arriba:'camisa',abajo:'vaquero',pies:'zapato',a:'#c9c2b0',b:'#2d4159',patron:3,t:'#7a3b32'},'05':{arriba:'chaqueta',abajo:'pantalon',pies:'zapato',a:'#3f4638',s:'#b9b3a4',b:'#5b5344'},
 '06':{arriba:'blusa',abajo:'pitillo',pies:'deportiva',a:'#c9d3dc',b:'#8a7a60',patron:3,t:'#46648a',p:'#dcdad4'},'07':{arriba:'jersey',abajo:'pitillo',pies:'zapato',a:'#a4492f',b:'#33506f'},'08':{arriba:'jersey',abajo:'pitillo',pies:'vestir',a:'#8a6f55',b:'#26272b'},
 '09':{arriba:'chaqueta',abajo:'pantalon',pies:'vestir',a:'#4a4239',s:'#cfd3d6',b:'#2f3136'},'10':{arriba:'jersey',abajo:'falda',pies:'vestir',a:'#5a4a6b',b:'#33323a'},'11':{arriba:'jersey',abajo:'vaquero',pies:'deportiva',a:'#59616b',b:'#3c5577',p:'#c4c0b6'},'12':{arriba:'jersey',abajo:'vaquero',pies:'deportiva',a:'#b0532f',b:'#3c5577',p:'#c4c0b6'},
 '13':{arriba:'camiseta',abajo:'vaquero',pies:'deportiva',a:'#e4e2dc',b:'#3a4d6b',p:'#d8d6d0'},'14':{arriba:'traje',abajo:'pantalon',pies:'vestir',a:'#22262e',b:'#22262e'},'15':{arriba:'remetida',pies:'zapato',a:'#7f97ad',b:'#2b3442'},'16':{arriba:'peto',pies:'zapato',a:'#3f5f86',s:'#e6e3da'},
 '17':{arriba:'camiseta_f',abajo:'pitillo',pies:'deportiva',a:'#d9c9c0',b:'#3a4d6b',p:'#dcdad4'},'18':{arriba:'blusa',abajo:'falda',pies:'vestir',a:'#ece8e0',b:'#2b3038'},'19':{arriba:'vestido',pies:'zapato',a:'#7c3b45'},'20':{arriba:'chaqueta',abajo:'pitillo',pies:'zapato',a:'#5c5344',s:'#e6e0d4',b:'#33475f'},'21':{arriba:'camiseta',abajo:'bermuda',pies:'deportiva',a:'#5b7486',b:'#8a7a60',p:'#d8d6d0'}}
const sube=(lineal)=>new T.Color().set(lineal)
/** Dibujo de la tela en función del punto del cuerpo: 1 rayas, 2 raya fina, 3 cuadros. Igual que en el gentío (gentio48.js). */
const PATRON=`float patron48(vec3 p,float k){if(k<.5)return 0.;if(k<1.5)return step(.55,fract(p.y*17.));if(k<2.5)return smoothstep(.30,.42,abs(fract(p.x*46.)-.5));vec2 q=vec2(p.x,p.y)*15.;vec2 a=step(.72,fract(q)),b=step(.90,fract(q+.28))*.6;return clamp(a.x*.5+a.y*.5+b.x*.35+b.y*.35,0.,1.);}`
export {PATRON}
const lienzos=new Map()
/** Piel de 2048 con cejas, barba y cuero cabelludo de la persona ya puestos. */
async function piel48(A,f,pelo,barba){
 const k=[f.id,pelo,barba].join('|');if(lienzos.has(k))return lienzos.get(k)
 const p=(async()=>{
  const c=document.createElement('canvas');c.width=c.height=2048;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(await mapaBits(A.imagen('piel2_'+pielDe(f))),0,0,2048,2048)
  const [cx,cy,cw,ch]=A.c.celda.map(v=>Math.round(v*2048)),v=document.createElement('canvas');v.width=cw*2;v.height=ch;const y=v.getContext('2d',{willReadFrequently:true});y.drawImage(await mapaBits(A.imagen('vello')),0,0,cw*2,ch)
  const V=y.getImageData(0,0,cw*2,ch).data,I=x.getImageData(cx,cy,cw,ch),D=I.data,h=new T.Color(pelo),H=[h.r,h.g,h.b].map(q=>Math.round((q*.55)**(1/2.2)*255)),ceja=f.genero<.5?0:f.id.charCodeAt(5)%2?2:0,b=barba>.5?1:barba>.42?2:0,kb=f.genero<.5?0:barba>0?Math.min(.95,.45+barba*.5):f.edad>.45?.22:0
  for(let j=0;j<ch;j++)for(let i=0;i<cw;i++){const o=(j*cw+i)*4,q=(j*cw*2+i)*4,a=Math.min(.95,V[q+ceja]/255*1.05),g=Math.min(.92,V[(j*cw*2+i+cw)*4+b]/255*kb);for(let n=0;n<3;n++){const s=D[o+n];D[o+n]=s+(H[n]-s)*(1-(1-a)*(1-g))}}
  x.putImageData(I,cx,cy);const m=await createImageBitmap(c),t=await comprimida46(m,{conAlfa:false})??(()=>{const t=new T.CanvasTexture(c);t.flipY=false;return t})();t.flipY=false;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.needsUpdate=true;return t})()
 lienzos.set(k,p);if(lienzos.size>10){const [v,q]=lienzos.entries().next().value;lienzos.delete(v);q.then(t=>{if(!t.userData.uso48)t.dispose()},()=>{})}return p
}
const GIROS={mira_izq:[0,1,28],mira_der:[0,1,-28],mira_arriba:[1,0,-20],mira_abajo:[1,0,24]}
/** Mallas con esqueleto de una persona. H: huesos por nombre; inversas: matrices de atado, en el orden del cuerpo del juego. */
export async function mallas48(datos,{huesos,inversas}){
 const A=await abrir48(),f=A.cara.get(datos.propio&&!datos.cara?datos.propio.slice(-6):'CAR-'+(datos.cara??'04'))??A.c.caras[0],cj={...CONJUNTOS[datos.ropa??(datos.propio?'01':'02')]},talla=datos.talla??'hombre'
 if(datos.arriba)cj.a=datos.arriba;if(datos.abajo)cj.b=datos.abajo;if(datos.patron!=null)cj.patron=datos.patron
 const pelo=datos.pelo??f.pelo,corte=datos.peinado===undefined?CORTE[f.corte]:datos.peinado==='nada'?null:datos.peinado,L=[],mp=multPiel(A,f),col=(h,k=GRIS)=>{const c=sube(h);return [c.r/k,c.g/k,c.b/k]}
 const P0=base48(A,null,talla),P1=base48(A,f),piel=await piel48(A,f,pelo,datos.barba??f.barba??0),pn=await textura48(A,'pieln_'+(f.edad>.78?'ha':f.edad>.6?'hm':'hj'),{srgb:false})
 piel.userData.uso48=true
 const malla=(nombre,pieza,zonas,mat,colores,P,formas)=>{
  const q=A.c.piezas[pieza],{V,N}=ajusta48(A,pieza,P,q.n),t=A.dato(`p/${pieza}/t0`),z=A.dato(`p/${pieza}/z`),u=A.dato(`p/${pieza}/u`),h=A.dato(`p/${pieza}/h`),p=A.dato(`p/${pieza}/p`),r=new Int32Array(q.n).fill(-1),O=[],ix=[]
  for(let i=0;i<t.length;i+=3)if(zonas.includes(z[t[i]*2]))for(let j=0;j<3;j++){const v=t[i+j];if(r[v]<0){r[v]=O.length;O.push(v)}ix.push(r[v])}
  if(!ix.length)return null;const n=O.length,g=new T.BufferGeometry(),F=(a,k,C=Float32Array)=>{const o=new C(n*k);for(let i=0;i<n;i++)for(let j=0;j<k;j++)o[i*k+j]=a[O[i]*k+j];return o},uv=F(u,2);for(let i=0;i<uv.length;i++)uv[i]/=16384
  if(nombre==='OJOS'){const k=irisDe(f);for(let i=0;i<n;i++){uv[i*2]=(uv[i*2]+k%4)/4;uv[i*2+1]=(uv[i*2+1]+(k>>2))/2}}
  const pos=F(V,3);g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(F(N,3),3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setAttribute('skinIndex',new T.BufferAttribute(F(h,4,Uint8Array),4));g.setAttribute('skinWeight',new T.BufferAttribute(F(p,4,Uint8Array),4,true));g.setIndex(ix)
  const c=new Float32Array(n*3);for(let i=0;i<n;i++){const k=colores(z[O[i]*2],z[O[i]*2+1]/255);c.set(k,i*3)}g.setAttribute('color',new T.BufferAttribute(c,3))
  const m=new T.SkinnedMesh(g,mat);mat.vertexColors=true;mat.name=nombre;m.name=nombre
  if(formas)gestos(A,f,pieza,g,O,pos,nombre,m)
  m.bind(esqueleto,new T.Matrix4());m.castShadow=m.receiveShadow=true;m.frustumCulled=false;L.push(m);return m}
 const esqueleto=new T.Skeleton(huesos,inversas),M=o=>new T.MeshStandardMaterial({metalness:0,...o}),un=()=>[1,1,1],pl=sube(pelo),med=A.c.medias[pielDe(f)],raso=corte?.85:f.corte==='rapado'?.58:f.corte==='corona'?.34:.05,cuero=s=>{const k=s*raso;return mp.map((v,i)=>v*(1-k)+[pl.r,pl.g,pl.b][i]/med[i]*.8*k)}
 malla('PIEL_ROSTRO','cabeza',[Z.PIEL],M({map:piel,normalMap:pn,roughness:.56,normalScale:new T.Vector2(.55,.55)}),(z,s)=>cuero(s),P1,true)
 malla('OJOS','cabeza',[Z.OJO],M({map:await textura48(A,'ojos'),roughness:.1}),un,P1,true)
 const pe=await textura48(A,'pestana',{srgb:false,comprime:false});malla('PESTANAS','cabeza',[Z.PEST],M({color:0x120c09,alphaMap:pe,alphaTest:.35,side:T.DoubleSide,roughness:.9}),un,P1,true)
 malla('BOCA','boca',[Z.PIEL],M({color:0x3a1512,roughness:.55}),un,P1,true);malla('DIENTES','boca',[Z.DIENTE],M({map:await textura48(A,'dientes'),roughness:.32}),()=>[.78,.76,.72],P1,true)
 if(corte)malla('PELO','pelo_'+corte,[Z.PELO],M({map:await textura48(A,'pelo_'+corte,{alfa:true}),roughness:.52,alphaTest:.34,side:T.DoubleSide}),()=>col(pelo),P1)
 const tela=async(pieza,nombre,zs)=>{if(!pieza)return;const t=A.c.piezas[pieza].tex,nm=A.hay(t+'_n')?await textura48(A,t+'_n',{srgb:false}):null,a=col(cj.a),b=col(cj.b??cj.a),s=col(cj.s??'#dedad0'),fijo=[1,1,1],media=col(cj.abajo==='falda'||cj.arriba==='vestido'?TONO[f.piel]:cj.pies==='deportiva'?'#cfcdc6':'#2a2c31'),p=col(cj.p??(pieza==='vestir'?'#1d1a18':pieza==='zapato'?'#4a3222':'#d8d6d0'))
  const mat=M({map:await textura48(A,t),normalMap:nm,roughness:nombre==='CALZADO'?.55:.9,side:T.DoubleSide});if(nm)mat.normalScale.setScalar(.9)
  if(cj.patron&&nombre==='PRENDA_SUPERIOR'){const u={uTrama:{value:sube(cj.t??'#2b3038')},uPat:{value:cj.patron}};mat.onBeforeCompile=h=>{Object.assign(h.uniforms,u);h.vertexShader='varying vec3 vRep48;\n'+h.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRep48=position;');h.fragmentShader=h.fragmentShader.replace('void main() {','varying vec3 vRep48;uniform vec3 uTrama;uniform float uPat;\n'+PATRON+'\nvoid main() {').replace('#include <color_fragment>',`float lu48=diffuseColor.g/${GRIS.toFixed(5)};\n#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,uTrama*lu48,patron48(vRep48,uPat)*.85);`)};mat.customProgramCacheKey=()=>'trama48'}
  malla(nombre,pieza,zs,mat,z=>z===Z.SUP?a:z===Z.INF?b:z===Z.SEG?(nombre==='CALZADO'?media:s):z===Z.CALZ?p:fijo,P0);malla('PIEL_CUERPO',pieza,[Z.PIEL],M({map:piel,roughness:.6}),()=>mp,P0)}
 await tela(cj.arriba,'PRENDA_SUPERIOR',cj.abajo?[Z.SUP,Z.SEG,Z.FIJO]:[Z.SUP,Z.SEG,Z.FIJO]);if(!cj.abajo&&cj.arriba==='remetida')await (async()=>{const t='remetida',b=col(cj.b);malla('PRENDA_INFERIOR',t,[Z.INF],M({map:await textura48(A,t),normalMap:await textura48(A,t+'_n',{srgb:false}),roughness:.9,side:T.DoubleSide}),()=>b,P0)})()
 await tela(cj.abajo,'PRENDA_INFERIOR',[Z.INF]);await tela(cj.pies,'CALZADO',[Z.CALZ,Z.SEG,Z.FIJO]);return {mallas:L,ficha:f,conjunto:cj,corte}
}
function gestos(A,f,pieza,g,O,pos,nombre,m){
 const r=A.dato(`p/${pieza}/r`),w=A.dato(`p/${pieza}/w`),e=A.c.escala[f.talla]/30000/4096,n=O.length,lista=[],D={},nombres=['parpado_izq','parpado_der','ojos_abiertos','ojos_entornados','ceja_izq_sube','ceja_der_sube','cejas_centro_sube','cejas_bajan','boca_abre','sonrisa','boca_triste','labios_aprietan','labios_redondos','labios_separan','boca_ancha','labio_sube','nariz_arruga','mira_izq','mira_der','mira_arriba','mira_abajo']
 let ce=null;if(nombre==='OJOS'){ce={l:[1e9,-1e9,1e9,-1e9,1e9,-1e9],r:[1e9,-1e9,1e9,-1e9,1e9,-1e9]};for(let i=0;i<n;i++){const c=pos[i*3]>0?ce.l:ce.r;for(let j=0;j<3;j++){c[j*2]=Math.min(c[j*2],pos[i*3+j]);c[j*2+1]=Math.max(c[j*2+1],pos[i*3+j])}}for(const k in ce){const c=ce[k];ce[k]=[0,1,2].map(j=>(c[j*2]+c[j*2+1])/2)}}
 const tabla=new Int16Array(A.c.ind['base/'+f.talla][1]*3)
 for(const k of nombres){
  const d=new Float32Array(n*3)
  if(ce){const G=GIROS[k];if(G){const a=G[2]*Math.PI/180,s=Math.sin(a),c=Math.cos(a);for(let i=0;i<n;i++){const o=pos[i*3]>0?ce.l:ce.r,x=pos[i*3]-o[0],y=pos[i*3+1]-o[1],z=pos[i*3+2]-o[2];if(G[1]){d[i*3]=x*c+z*s-x;d[i*3+2]=-x*s+z*c-z}else{d[i*3+1]=y*c-z*s-y;d[i*3+2]=y*s+z*c-z}}}}
  else if(A.c.ind[`gesto/${k}/i`]){const ii=A.dato(`gesto/${k}/i`),dd=A.dato(`gesto/${k}/d`);tabla.fill(0);for(let i=0;i<ii.length;i++){const j=ii[i]*3;tabla[j]=dd[i*3];tabla[j+1]=dd[i*3+1];tabla[j+2]=dd[i*3+2]}
   for(let i=0;i<n;i++){const v=O[i]*3;let x=0,y=0,z=0;for(let j=0;j<3;j++){const q=r[v+j]*3,p=w[v+j];x+=tabla[q]*p;y+=tabla[q+1]*p;z+=tabla[q+2]*p}d[i*3]=x*e;d[i*3+1]=z*e;d[i*3+2]=-y*e}}
  D[k]=lista.length;lista.push(new T.BufferAttribute(d,3))}
 g.morphAttributes.position=lista;g.morphTargetsRelative=true;m.updateMorphTargets();m.morphTargetDictionary=D
}
/** Cuerpo del juego sin su malla antigua, con las nuevas colgadas del mismo esqueleto. */
export async function modelo48(R,datos){
 const m=clone(R.modelos[1]);let sk;m.traverse(o=>{if(o.isSkinnedMesh)sk??=o});const padre=sk.parent,viejas=[];m.traverse(o=>{if(o.isSkinnedMesh)viejas.push(o)});for(const o of viejas)o.removeFromParent()
 const r=await mallas48(datos,{huesos:sk.skeleton.bones,inversas:sk.skeleton.boneInverses});for(const o of r.mallas)padre.add(o);return {modelo:m,...r}
}
/** La misma persona, para el gentío: el presidente en la vista de gestión se reconoce por su ropa y su pelo. */
export function aspecto48(d,caras){
 const id=d.propio&&!d.cara?d.propio.slice(-6):'CAR-'+(d.cara??'04'),f=caras.get(id)??[...caras.values()][0],c=CONJUNTOS[d.ropa??(d.propio?'01':'02')]
 return {talla:d.talla??'hombre',cara:f.id,peinado:d.peinado===undefined?CORTE[f.corte]:d.peinado==='nada'?null:d.peinado,arriba:c.arriba,abajo:c.abajo??null,pies:c.pies,patron:d.patron??c.patron??0,escala:d.altura??1,ancho:d.complexion??1,
  col:{pelo:d.pelo??f.pelo,a:d.arriba??c.a,b:d.abajo??c.b??c.a,s:c.s??'#c9c6bd',p:c.p??(c.pies==='vestir'?'#1d1a18':'#4a3222'),t:c.t??'#2b3038',m:'#2a2c31'}}
}
