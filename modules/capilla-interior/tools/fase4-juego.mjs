import {NodeIO} from '@gltf-transform/core'
import {ALL_EXTENSIONS,EXTMeshoptCompression,KHRMeshQuantization} from '@gltf-transform/extensions'
import {dedup,weld,prune,simplifyPrimitive,weldPrimitive,transformMesh,textureCompress,joinPrimitives,flatten,quantize,reorder,unpartition} from '@gltf-transform/functions'
import {MeshoptSimplifier,MeshoptEncoder,MeshoptDecoder} from 'meshoptimizer'
import sharp from 'sharp'
import fs from 'node:fs'
await MeshoptSimplifier.ready;await MeshoptEncoder.ready;await MeshoptDecoder.ready
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder})
const doc=await io.read('/home/claude/opt/in.glb')
const root=doc.getRoot(),scene=root.getDefaultScene()||root.listScenes()[0]
const DX=-.12,DZ=.15,LX=4.3,ZA=-9.53,ZB=9.53
// Fuera: lo que cuelga del tejado (la vista del juego es siempre con la cubierta retirada)
const fuera=/^ARQ_(Cubierta|Derrames|Fronton|Pechinas|Reja_Ventana|Sillares_Altos)|^CM16_/
const muros=/^ARQ_(Muros|Arcos|Pilares|Portada|Sillares|Cornisa|Hornacina|Venera|Marco|Zocalo)|^CM19_|^CM1[2345]_|^CM2[1-6]/
// proporción de triángulos que se conserva y error relativo máximo
const R=[[/^Pestanas/,.03,.2],[/^Talla_Cabeza/,.2,.004],[/^Talla_Manos/,.08,.01],[/^(Toca_Tul|Pechera|Cofia|Toca_Galon)/,.1,.04],[/^(RAFAGA|IMPERIALES|CANASTO|REMATE)/,.17,.02],[/^CONTEXTO/,.3,.01],[/^(Lagrima|Ojo_)/,.2,.05],
 [/^(Cabeza_Malla)/,.5,.003],[/^(Cuerpo|Melena|Mano_)/,.4,.005],[/^(Potencia|Flecos)/,.3,.02],[/^(Sagrario|Atico|Arquitectura|Retablito|Orejeras|Asuncion|Angeles|Columnas|Querubines|Mesa_del)/,.38,.006],[/^Candeleros|^CM30|^CM29/,.3,.02],[/^(CM19_Coro_Bar|CM12|CM13)/,.4,.004],[/^ARQ_(Sillares|Pavimento)/,.35,.0013],[/^ARQ_/,.45,.003],[/./,.5,.004]]
const nodos=[];scene.traverse(n=>{if(n.getMesh())nodos.push(n)})
const grupo=n=>{const N=n.getName(),M=n.getMesh().listPrimitives().map(p=>p.getMaterial()?.getName()||'').join()
 if(/^(Sagrario|Atico|Arquitectura|Retablito|Orejeras|Asuncion|Angeles|Columnas|Querubines|Mesa|Altar_Ex|Candeleros|Lampara)/.test(N))return 'Altar'
 if(muros.test(N))return 'Muros';if(/^(ARQ_|CM24)/.test(N))return 'Suelo';if(/^CM2[78]|^CM18/.test(N))return 'Mobiliario'
 if(/MM_EcceHomo/.test(M))return 'EcceHomo'
 if(/CC_|Talla_Enc|Encarnacion_Ma|Tul_|Pestanas|Ojos_Cristal|Lagrimas|Cofia|Galon|MM_Clemencia|MM_Terciopelo/.test(M))return 'Clemencia'
 return 'Altar'}
const T=p=>p.getIndices().getCount()/3, cuenta={},listo={}
for(const n of nodos){
 const N=n.getName();if(fuera.test(N))continue
 const g=grupo(n),m=n.getWorldMatrix(),mesh=n.getMesh()
 const r=R.find(r=>r[0].test(N))
 for(const p0 of mesh.listPrimitives()){
  const p=p0.clone();for(const s of p.listSemantics())p.setAttribute(s,p.getAttribute(s).clone());p.setIndices(p.getIndices().clone())
  for(const s of p.listSemantics())if(/TANGENT|TEXCOORD_[2-9]|COLOR_[1-9]/.test(s))p.setAttribute(s,null)
  const t0=T(p),usa=(p.getMaterial()?JSON.stringify([p.getMaterial().getBaseColorTextureInfo()?.getTexCoord(),p.getMaterial().getNormalTextureInfo()?.getTexCoord()]):'')
  // posición a coordenadas del juego
  const P=p.getAttribute('POSITION'),Q=p.getAttribute('NORMAL'),v=[0,0,0],q=[0,0,0]
  const a=P.getArray().slice(),b=Q.getArray().slice()
  for(let i=0;i<P.getCount();i++){P.getElement(i,v);const [x,y,z]=v
   let X=m[0]*x+m[4]*y+m[8]*z+m[12]+DX,Y=m[1]*x+m[5]*y+m[9]*z+m[13],Z=m[2]*x+m[6]*y+m[10]*z+m[14]+DZ
   if(g==='Muros'||g==='Suelo'){X=Math.min(LX,Math.max(-LX,X));Z=Math.min(ZB,Math.max(ZA,Z))
    if(/^ARQ_Muros/.test(N)){Y=Math.max(-.05,Y);if(/Presb/.test(N)&&Z>.09)Z=.09}}
   a[i*3]=X;a[i*3+1]=Y;a[i*3+2]=Z
   Q.getElement(i,q);let nx=m[0]*q[0]+m[4]*q[1]+m[8]*q[2],ny=m[1]*q[0]+m[5]*q[1]+m[9]*q[2],nz=m[2]*q[0]+m[6]*q[1]+m[10]*q[2],l=Math.hypot(nx,ny,nz)||1;b[i*3]=nx/l;b[i*3+1]=ny/l;b[i*3+2]=nz/l}
  P.setArray(a);Q.setArray(b)
  weldPrimitive(p,{})
  simplifyPrimitive(p,{simplifier:MeshoptSimplifier,ratio:r[1],error:r[2],lockBorder:false})
  const t=T(p);(cuenta[g]??=[0,0]);cuenta[g][0]+=t0;cuenta[g][1]+=t
  if(process.env.V&&t>4000)console.log(g,N,t0,'→',t)
  const mat=p.getMaterial();((listo[g]??=new Map()).get(mat)??listo[g].set(mat,[]).get(mat)).push(p)
 }}
console.log(cuenta,Object.values(cuenta).reduce((s,c)=>s+c[1],0))
for(const n of [...scene.listChildren()])scene.removeChild(n)
for(const n of root.listNodes())n.dispose()
for(const [g,mm] of Object.entries(listo)){
 const me=doc.createMesh('C4_'+g)
 for(const [mat,ps] of mm){
  const sem=new Set(ps.flatMap(p=>p.listSemantics()))
  // igualar atributos para poder unir
  for(const p of ps){const n=p.getAttribute('POSITION').getCount()
   for(const s of sem)if(!p.getAttribute(s)){const k=s.startsWith('COLOR')?4:s.startsWith('TEX')?2:3;p.setAttribute(s,doc.createAccessor().setType('VEC'+k).setArray(new Float32Array(n*k).fill(s.startsWith('COLOR')?1:0)))}
   for(const s of sem){const A=p.getAttribute(s),k=s.startsWith('COLOR')?4:A.getElementSize(),o=new Float32Array(n*k).fill(1),e=[];for(let i=0;i<n;i++){A.getElement(i,e);for(let j=0;j<Math.min(k,e.length);j++)o[i*k+j]=e[j]}
    p.setAttribute(s,doc.createAccessor().setType('VEC'+k).setArray(o))}
   p.setIndices(doc.createAccessor().setType('SCALAR').setArray(new Uint32Array(p.getIndices().getArray())))}
  me.addPrimitive(ps.length>1?joinPrimitives(ps):ps[0])}
 scene.addChild(doc.createNode('C4_'+g).setMesh(me).setExtras({id:'capilla-'+g.toLowerCase(),estado:'provisional, pendiente de aprobacion'}))}
// correcciones de color frente a las fotos: hierro, jaspe rojo y bancos salían demasiado claros o vivos
for(const mat of root.listMaterials()){const n=mat.getName(),f=mat.getBaseColorFactor(),k=/^F4_hierro/.test(n)?[.42,.42,.44]:/JaspeRojo/.test(n)?[.72,.86,.86]:/^F4_madera_roja/.test(n)?[.74,.92,.72]:null
 if(k)mat.setBaseColorFactor([f[0]*k[0],f[1]*k[1],f[2]*k[2],f[3]])}
// materiales caros en tiempo real fuera
for(const mat of root.listMaterials())for(const e of mat.listExtensions())if(!/unlit|emissive_strength/i.test(e.extensionName))mat.setExtension(e.extensionName,null)
await doc.transform(prune({keepAttributes:false}),dedup())
if(process.env.V)for(const m of root.listMaterials())console.log('M',m.getName(),m.getAlphaMode(),m.getBaseColorTexture()?.getSize()?.join('x')||m.getBaseColorFactor().map(x=>x.toFixed(2)).join(),m.getMetallicFactor(),m.getRoughnessFactor(),m.getMetallicRoughnessTexture()?'mr':'',m.getNormalTexture()?'n':'',m.getOcclusionTexture()?'o':'')
const GR=/piedra|losa|Talla_Enc|CabezaMelena|Talla_atlas|Escudo_|Policromia|Ovalo/
const tam=new Map()
for(const m of root.listMaterials()){const g=GR.test(m.getName());for(const [t,n] of [[m.getBaseColorTexture(),g?1024:512],[m.getEmissiveTexture(),256],[m.getNormalTexture(),g?512:256],[m.getMetallicRoughnessTexture(),g?512:256],[m.getOcclusionTexture(),256]])if(t)tam.set(t,Math.max(tam.get(t)||0,n))}
let vram=0
for(const [t,n] of tam){const s=sharp(Buffer.from(t.getImage())).resize(n,n,{fit:'inside',withoutEnlargement:true});const {data,info}=await s.webp({quality:n>512?86:84}).toBuffer({resolveWithObject:true});t.setImage(data).setMimeType('image/webp');vram+=info.width*info.height*4*1.33}
console.log('VRAM texturas MB',(vram/1e6).toFixed(0));(await import('@gltf-transform/extensions')).EXTTextureWebP&&doc.createExtension((await import('@gltf-transform/extensions')).EXTTextureWebP).setRequired(true)
for(const e of root.listExtensionsUsed())if(/clearcoat|ior|sheen|specular|transmission/.test(e.extensionName))e.dispose()
await doc.transform(reorder({encoder:MeshoptEncoder}),quantize({quantizePosition:16,quantizeTexcoord:14,quantizationVolume:'scene',quantizeNormal:10}))
doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:'filter'===''?0:EXTMeshoptCompression.EncoderMethod.QUANTIZE})
await io.write(process.argv[2],doc)
console.log('MB',fs.statSync(process.argv[2]).size/1e6,'mats',root.listMaterials().length,'tex',root.listTextures().length,'prims',root.listMeshes().reduce((s,m)=>s+m.listPrimitives().length,0),root.listExtensionsUsed().map(e=>e.extensionName).join())
