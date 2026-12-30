// PK=carpeta_con_node_modules TRONO=trono-LOD1.glb ENS=enseres COR=cortejo node empaquetar.mjs salida.bin
// Reúne las piezas aprobadas para exposición provisional: pose fija, materiales agrupados, WebP y meshopt. Los maestros no se tocan.
import fs from 'node:fs';import {createRequire} from 'node:module';import {pathToFileURL} from 'node:url'
const r=createRequire(process.env.PK+'/x.js'),imp=n=>import(pathToFileURL(r.resolve(n)).href),{NodeIO,Document,getBounds}=await imp('@gltf-transform/core'),{ALL_EXTENSIONS}=await imp('@gltf-transform/extensions'),F=await imp('@gltf-transform/functions'),{MeshoptDecoder,MeshoptEncoder,MeshoptSimplifier}=await imp('meshoptimizer'),draco=(await imp('draco3dgltf')).default,sharp=(await imp('sharp')).default
await Promise.all([MeshoptDecoder.ready,MeshoptEncoder.ready,MeshoptSimplifier.ready]);const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder,'draco3d.decoder':await draco.createDecoderModule()})
const P='patrimonio/',mul=(a,b)=>{const o=Array(16).fill(0);for(let c=0;c<4;c++)for(let f=0;f<4;f++)for(let k=0;k<4;k++)o[c*4+f]+=a[k*4+f]*b[c*4+k];return o}
const trs=(t,q,s)=>{const [x,y,z,w]=q,[a,b,c]=s;return [(1-2*(y*y+z*z))*a,2*(x*y+z*w)*a,2*(x*z-y*w)*a,0,2*(x*y-z*w)*b,(1-2*(x*x+z*z))*b,2*(y*z+x*w)*b,0,2*(x*z+y*w)*c,2*(y*z-x*w)*c,(1-2*(x*x+y*y))*c,0,...t,1]}
/** Fija la pose de un clip en la malla y retira esqueleto y animaciones. */
function fija(d,clip,frac=.3){
 const R=d.getRoot(),T=new Map();for(const n of R.listNodes())T.set(n,[n.getTranslation(),n.getRotation(),n.getScale()])
 const A=clip&&R.listAnimations().find(a=>a.getName()===clip);if(clip&&!A)throw Error('sin clip '+clip+': '+R.listAnimations().map(a=>a.getName()))
 if(A)for(const c of A.listChannels()){const s=c.getSampler(),t=s.getInput().getArray(),o=s.getOutput(),m=frac*t[t.length-1];let k=0;t.forEach((v,i)=>{if(Math.abs(v-m)<Math.abs(t[k]-m))k=i});const e=o.getElement(s.getInterpolation()==='CUBICSPLINE'?k*3+1:k,[]),q=T.get(c.getTargetNode());q[{translation:0,rotation:1,scale:2}[c.getTargetPath()]]=e}
 const W=new Map(),padre=new Map();for(const n of R.listNodes())for(const h of n.listChildren())padre.set(h,n);const w=n=>{if(!W.has(n)){const l=trs(...T.get(n)),p=padre.get(n);W.set(n,p?mul(w(p),l):l)}return W.get(n)}
 for(const n of R.listNodes()){const sk=n.getSkin(),m=n.getMesh();if(!m||!sk)continue;const ib=sk.getInverseBindMatrices(),J=sk.listJoints().map((j,i)=>mul(w(j),ib.getElement(i,[])))
  for(const p of m.listPrimitives()){const o=p.getAttribute('POSITION'),N=p.getAttribute('NORMAL'),pos=new Float32Array(o.getCount()*3),nor=N&&new Float32Array(o.getCount()*3)
   for(let i=0;i<o.getCount();i++){const M=Array(16).fill(0);let s=0;for(const x of ['0','1']){const a=p.getAttribute('JOINTS_'+x),b=p.getAttribute('WEIGHTS_'+x);if(!a)continue;const j=a.getElement(i,[]),v=b.getElement(i,[]);for(let k=0;k<4;k++)if(v[k]>0){s+=v[k];for(let q=0;q<16;q++)M[q]+=J[j[k]][q]*v[k]}}
    const [x,y,z]=o.getElement(i,[]);for(let k=0;k<3;k++)pos[i*3+k]=(M[k]*x+M[4+k]*y+M[8+k]*z+M[12+k])/s;if(N){const [a,b,c]=N.getElement(i,[]),v=[0,1,2].map(k=>M[k]*a+M[4+k]*b+M[8+k]*c),l=Math.hypot(...v)||1;v.forEach((e,k)=>nor[i*3+k]=e/l)}}
   p.setAttribute('POSITION',d.createAccessor().setType('VEC3').setArray(pos).setBuffer(R.listBuffers()[0]));if(N)p.setAttribute('NORMAL',d.createAccessor().setType('VEC3').setArray(nor).setBuffer(R.listBuffers()[0]));for(const k of ['JOINTS_0','WEIGHTS_0','JOINTS_1','WEIGHTS_1','TANGENT'])p.setAttribute(k,null)}
  n.setSkin(null).setTranslation([0,0,0]).setRotation([0,0,0,1]).setScale([1,1,1]);const e=R.listScenes()[0];padre.get(n)?.removeChild(n);e.addChild(n)}
 for(const a of R.listAnimations())a.dispose();for(const s of R.listSkins())s.dispose()
}
const quita=(d,re)=>{for(const n of d.getRoot().listNodes())if(n.getMesh()&&re.test(n.getName()))n.dispose()},deja=(d,re)=>{for(const n of d.getRoot().listNodes())if(n.getMesh()&&!re.test(n.getName()))n.dispose()}
async function pieza(f,{q=80,lado=1024,ratio=1,err=.0004,antes,texturas}={}){
 const d=await io.read(f);if(antes)await antes(d);await d.transform(F.prune({keepLeaves:true}));for(const m of d.getRoot().listMaterials()){if(/encaje/i.test(m.getName()))m.setAlphaMode('BLEND');else if(/peineta/i.test(m.getName()))m.setAlphaMode('MASK').setAlphaCutoff(.42)}
 await d.transform(F.dedup(),F.dequantize(),F.flatten(),F.join({keepNamed:false}),F.weld());if(ratio<1)await d.transform(F.simplify({simplifier:MeshoptSimplifier,ratio,error:err}))
 await d.transform(F.prune({keepLeaves:true}),F.textureCompress({encoder:sharp,targetFormat:'webp',quality:q,effort:6,resize:[lado,lado]}))
 for(const t of d.getRoot().listTextures()){const s=t.getSize();if(texturas&&s&&Math.max(...s)>texturas(t.getName(),t))await F.compressTexture(t,{encoder:sharp,targetFormat:'webp',quality:q,resize:[texturas(t.getName(),t),texturas(t.getName(),t)]})}
 await d.transform(F.meshopt({encoder:MeshoptEncoder,level:'high'}));let tri=0,pr=0;for(const m of d.getRoot().listMeshes())for(const p of m.listPrimitives()){tri+=p.getIndices().getCount()/3;pr++}
 const b=await io.writeBinary(d),g=getBounds(d.getRoot().listScenes()[0]);return {b,tri:Math.round(tri),pr,dim:g.max.map((v,i)=>+(v-g.min[i]).toFixed(3)),min:g.min.map(v=>+v.toFixed(3))}
}
const T=P+'03-tunicas-cofradia/modelos/',E=process.env.ENS,C=process.env.COR,cab={},partes=[];let pos=0
const L={
 'trono-ecce':[process.env.TRONO,{q:82,antes:d=>quita(d,/flor|llama/i)}],
 'trono-clemencia':[P+'02-trono-clemencia/modelos/trono-clemencia-LOD0.glb',{q:84,lado:2048,ratio:.8,err:.0003,antes:d=>quita(d,/llama/i)}],
 'corona-clemencia':[P+'03-corona-clemencia/modelos/corona-clemencia-LOD1.glb',{q:82,lado:1024}],
 'habito-penitente':[T+'suelto-penitente.glb',{ratio:.5,lado:768,q:76,antes:d=>fija(d,'parado_hachon_izq')}],
 'habito-portador':[T+'suelto-portador.glb',{ratio:.5,lado:768,q:76,antes:d=>fija(d,'parado')}],
 'habito-capa':[T+'suelto-cruz-de-guia.glb',{ratio:.5,lado:768,q:76,antes:d=>fija(d,'parado')}],
 'habito-capuz-negro':[T+'suelto-capuz-negro.glb',{ratio:.5,lado:768,q:76,antes:d=>fija(d,'parado')}],
 'cortejo-1':[C+'/cortejo_1.glb',{lado:1024}],'cortejo-2':[C+'/cortejo_2.glb',{lado:1024}],'cortejo-3':[C+'/cortejo_3.glb',{lado:1024}],
 'cruz-guia':[E+'/cruz-de-guia.glb',{q:88}],'farol':[E+'/farol-de-escolta.glb',{ratio:.7}],
 'capirote':[T+'suelto-penitente.glb',{ratio:.6,lado:768,q:76,antes:d=>{fija(d,null);deja(d,/^(Capuz|Cordon|Escudo)_Capirote/)}}],
 'hachon':[T+'suelto-penitente.glb',{antes:d=>{fija(d,null);deja(d,/^(Hachon|Mecha)/)}}],
 'medalla':[T+'suelto-penitente.glb',{antes:d=>{fija(d,null);deja(d,/^Medalla/)}}],
 'escudo':[T+'suelto-portador.glb',{lado:512,q:86,antes:d=>{fija(d,null);deja(d,/^Escudo/)}}]}
for(const k in L){const o=await pieza(...L[k]);cab[k]={p:[pos,o.b.length],tri:o.tri,dibujos:o.pr,dim:o.dim,min:o.min};partes.push(Buffer.from(o.b));pos+=o.b.length;const s=(4-pos%4)%4;if(s){partes.push(Buffer.alloc(s));pos+=s}console.log(k,o.tri,'tri',o.pr,'dibujos',(o.b.length/1024).toFixed(0)+' KB',o.dim.join('×'),'min',o.min.join())}
const j=Buffer.from(JSON.stringify(cab)),n=Buffer.alloc(4),rell=Buffer.alloc((4-(4+j.length)%4)%4,32);n.writeUInt32LE(j.length+rell.length);fs.writeFileSync(process.argv[2],Buffer.concat([n,j,rell,...partes]));console.log((fs.statSync(process.argv[2]).size/1048576).toFixed(2)+' MB')
