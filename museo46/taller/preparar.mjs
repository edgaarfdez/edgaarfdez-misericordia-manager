// Paso 1 de 3 · Toma cada pieza del repositorio, quita lo que no se expone, une por material y saca dos niveles de detalle.
// PK=ruta/node_modules node museo46/taller/preparar.mjs carpeta_trabajo   → <pieza>-a.glb (cerca) y <pieza>-b.glb (lejos), sin comprimir
import fs from 'node:fs';import {createRequire} from 'node:module'
const r=createRequire(process.env.PK+'/x.js'),{NodeIO}=r('@gltf-transform/core'),{ALL_EXTENSIONS}=r('@gltf-transform/extensions'),{prune,dedup,weld,simplify,flatten,join,dequantize,unpartition,transformMesh}=r('@gltf-transform/functions'),{MeshoptDecoder,MeshoptSimplifier}=r('meshoptimizer'),draco=r('draco3dgltf')
await MeshoptDecoder.ready;await MeshoptSimplifier.ready
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'draco3d.decoder':await draco.createDecoderModule()})
const sal=process.argv[2],P='patrimonio/',T=P+'03-tunicas-cofradia/modelos/',solo=process.argv[3]?.split(',')
const FUERA_TUNICA=/^MM_(piel|piel_sombra|ojo|zapato|guante|pantalon|cera|llama|mecha)$/
// a: nivel de cerca [archivo, razón]. b: nivel de lejos, solo para lo que se ve desde el otro extremo de la gran sala
const PIEZAS={
 ecce:{a:['assets/ecce-homo-v4/ecce-homo-v4-LOD0.glb',.52],b:['assets/ecce-homo-v4/ecce-homo-v4-LOD2.glb',1]},
 clemencia:{a:['modules/capilla-interior/modelos/capilla-fase4.bin',1],raiz:/^C4_Clemencia$/},
 trono_ecce:{a:[P+'02-trono-ecce-homo/modelos/trono-LOD0.glb',.42,.0011],b:[P+'02-trono-ecce-homo/modelos/trono-LOD2.glb',1],fuera:/^(Modulo_)?Flores|_Llamas|^ANCLA|Luz/},
 trono_clemencia:{a:[P+'02-trono-clemencia/modelos/trono-clemencia-LOD0.glb',1],b:[P+'02-trono-clemencia/modelos/trono-clemencia-LOD2.glb',1],fuera:/Llama|^ANCLA|^PORTADOR/i},
 corona:{a:[P+'03-corona-clemencia/modelos/corona-clemencia-LOD1.glb',1]}}
if(process.env.SAN_JUAN)PIEZAS.san_juan={a:[process.env.SAN_JUAN,1]};if(process.env.MAGDALENA)PIEZAS.magdalena={a:[process.env.MAGDALENA,1]}
/** Deja la malla en la postura en la que está el esqueleto: una prenda en un maniquí no necesita huesos. */
function congela(d){
 const m=(a,b)=>{const o=Array(16).fill(0);for(let c=0;c<4;c++)for(let i=0;i<4;i++)for(let k=0;k<4;k++)o[c*4+i]+=a[k*4+i]*b[c*4+k];return o}
 for(const n of d.getRoot().listNodes()){const s=n.getSkin(),M=n.getMesh();if(!s||!M)continue
  const J=s.listJoints(),ib=s.getInverseBindMatrices(),B=J.map((j,i)=>m(j.getWorldMatrix(),ib.getElement(i,[])))
  for(const p of M.listPrimitives()){const P=p.getAttribute('POSITION').clone(),N=p.getAttribute('NORMAL').clone(),j=p.getAttribute('JOINTS_0'),w=p.getAttribute('WEIGHTS_0'),v=[],q=[],a=[],b=[]
   for(let i=0;i<P.getCount();i++){P.getElement(i,v);N.getElement(i,q);j.getElement(i,a);w.getElement(i,b);const x=[0,0,0],y=[0,0,0];let S=0
    for(let k=0;k<4;k++){const W=b[k];if(!W)continue;S+=W;const A=B[a[k]];for(let c=0;c<3;c++){x[c]+=W*(A[c]*v[0]+A[4+c]*v[1]+A[8+c]*v[2]+A[12+c]);y[c]+=W*(A[c]*q[0]+A[4+c]*q[1]+A[8+c]*q[2])}}
    const l=Math.hypot(...y)||1;P.setElement(i,x.map(t=>t/S));N.setElement(i,y.map(t=>t/l))}
   p.setAttribute('POSITION',P).setAttribute('NORMAL',N).setAttribute('JOINTS_0',null).setAttribute('WEIGHTS_0',null);for(const t of p.listTargets())p.removeTarget(t)}
  n.setSkin(null);d.getRoot().getDefaultScene()?.addChild(n);n.setMatrix([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1])}
 for(const a of d.getRoot().listAnimations())a.dispose();for(const s of d.getRoot().listSkins())s.dispose()
}
const quita=n=>{for(const c of n.listChildren())quita(c);n.dispose()}
async function lee(f){const d=await io.readBinary(new Uint8Array(fs.readFileSync(f)));for(const e of d.getRoot().listExtensionsUsed())if(/meshopt|draco|quantiz/i.test(e.extensionName))e.dispose();await d.transform(dequantize());if(!d.getRoot().getDefaultScene())d.getRoot().setDefaultScene(d.getRoot().listScenes()[0]);return d}
const caras=d=>d.getRoot().listMeshes().reduce((s,m)=>s+m.listPrimitives().reduce((a,p)=>a+(p.getIndices()?.getCount()??p.getAttribute('POSITION').getCount())/3,0),0)
async function saca(d,k,n,razon,error=.0004){
 await d.transform(prune({keepAttributes:false,keepLeaves:false}),weld(),...(razon<1?[simplify({simplifier:MeshoptSimplifier,ratio:razon,error,lockBorder:false})]:[]),prune(),dedup(),unpartition())
 // Las normales de las piezas pequeñas se conservan; el color por vértice lleva policromía y se guarda
 await io.write(`${sal}/${k}-${n}.glb`,d);console.log(k,n,caras(d)|0,'caras',d.getRoot().listMeshes().length,'mallas')
}
for(const [k,o] of Object.entries(PIEZAS)){if(solo&&!solo.includes(k))continue
 for(const n of ['a','b']){if(!o[n])continue;const d=await lee(o[n][0]),R=d.getRoot(),S=R.getDefaultScene()
  if(o.raiz)for(const c of S.listChildren()){const hay=c=>o.raiz.test(c.getName())||c.listChildren().some(hay);if(!hay(c))quita(c)}
  if(o.fuera)for(const x of R.listNodes())if(!x.isDisposed()&&o.fuera.test(x.getName()))quita(x)
  for(const t of R.listTextures())if(!t.getName())t.setName('t'+R.listTextures().indexOf(t))
  await d.transform(flatten(),join({keepNamed:false}));await saca(d,k,n,...o[n].slice(1))}
}
if(!solo||solo.includes('tunicas'))for(const n of ['a']){
 const {mergeDocuments}=r('@gltf-transform/functions'),D=[['penitente','capuz-negro',/^(Tunica|Cingulo|Vivos|Botones)/,'penitente',/^(Capuz_|Cordon_Cap|Escudo|Medalla)/],['portador','capuz-negro',/^(Tunica|Cingulo|Vivos|Botones)/,'portador',/^(Capuz_|Cordon_Ca|Escudo)/],['capuz_negro','capuz-negro',/./],['cruz_guia','cruz-de-guia',/./]]
 let base=null
 for(const [id,f1,r1,f2,r2] of D)for(const [f,re] of [[f1,r1],[f2,r2]]){if(!f)continue
  const d=await lee(T+'suelto-'+f+'.glb');congela(d);for(const x of d.getRoot().listNodes()){const M=x.getMesh();if(!M)continue;if(!re.test(x.getName())){x.setMesh(null);continue}for(const p of M.listPrimitives())if(FUERA_TUNICA.test(p.getMaterial()?.getName()))M.removePrimitive(p);if(!M.listPrimitives().length)x.setMesh(null)}
  const S=d.getRoot().getDefaultScene(),L=d.getRoot().listNodes().filter(x=>x.getMesh()).map(x=>x.getMesh());for(const c of S.listChildren())quita(c);const g=d.createNode(id);S.addChild(g);for(const M of L)g.addChild(d.createNode('').setMesh(M))
  if(!base)base=d;else{const A=base.getRoot().listScenes()[0];mergeDocuments(base,d);for(const s of base.getRoot().listScenes().slice(1)){for(const c of s.listChildren())A.addChild(c);s.dispose()}}}
 const R=base.getRoot(),A=R.listScenes()[0];R.setDefaultScene(A);const por={};for(const g of A.listChildren()){const p=por[g.getName()];if(p){for(const c of g.listChildren())p.addChild(c);g.dispose()}else por[g.getName()]=g}
 await base.transform(prune({keepLeaves:false}),dedup(),unpartition());await base.transform(join({keepNamed:false}))
 await saca(base,'tunicas',n,.62)
}
