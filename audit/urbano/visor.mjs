// Visor de inspección a pie de calle. node audit/urbano/visor.mjs <raíz del juego> <salida.html>
import {createRequire} from 'node:module'
import {writeFileSync} from 'node:fs'
import path from 'node:path'
const raiz=path.resolve(process.argv[2]||'.'),{build}=createRequire(raiz+'/package.json')('esbuild')
const src=`
import * as T from 'three'
import {urban} from './urban'
import {build} from './model'
import {suelo,transitable,adaptarEscena,rigidoHuella} from './altimetria'
const c=document.querySelector('canvas'),r=new T.WebGLRenderer({canvas:c,antialias:true,preserveDrawingBuffer:true})
r.outputColorSpace=T.SRGBColorSpace;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.shadowMap.autoUpdate=false
const s=new T.Scene();s.background=new T.Color(0xbfd3de)
const sky=new T.HemisphereLight(0xfffaff,0xd9c6ae,1.45),sun=new T.DirectionalLight(0xffe6c5,2.2)
sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-70,right:70,top:70,bottom:-70,near:-120,far:220});sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.05
s.add(sky,sun,sun.target)
const city=urban(s),groups=build(s)
const y0=rigidoHuella([[-10,-10],[10,-10],[10,10],[-10,10]],0,'media')
for(const [k,g] of Object.entries(groups))if(k!=='town'&&g?.isObject3D)g.userData.rigido=y0
for(const k of ['ceiling','Clemencia','nave','inside','ribs','grille','EcceHomo'])if(groups[k])groups[k].visible=false
adaptarEscena(s,T)
window.foto=(o)=>{
 const [w,h]=o.tam||[1200,760];r.setPixelRatio(1);r.setSize(w,h,false)
 const cam=o.orto?new T.OrthographicCamera(-o.orto*w/h/2,o.orto*w/h/2,o.orto/2,-o.orto/2,-300,1500):new T.PerspectiveCamera(o.fov||62,w/h,.1,1500)
 const Y=(x,z,d)=>transitable(x,z).y+d
 cam.position.set(o.de[0],o.alt!=null?o.alt:Y(o.de[0],o.de[1],o.ojo??1.65),o.de[1])
 const t=new T.Vector3(o.a[0],o.ay!=null?o.ay:Y(o.a[0],o.a[1],o.mira??2.2),o.a[1]);cam.lookAt(t)
 const k=o.carga||t;city.update(o.a[0],o.a[1],o.v||50,2,o.radio||70)
 sun.target.position.copy(t);sun.position.copy(t).add(new T.Vector3(...(o.sol||[-35,60,-30])));r.shadowMap.needsUpdate=true
 r.render(s,cam);return r.info.render.triangles
}
window.listo=true`
const out=await build({stdin:{contents:src,resolveDir:raiz},loader:{'.bin':'binary'},bundle:true,write:false,format:'iife',define:{TEXTURAS_3612:'""'},target:'es2021'})
writeFileSync(process.argv[3],'<!doctype html><meta charset=utf8><body style="margin:0"><canvas></canvas><script>'+out.outputFiles[0].text.replaceAll('</script','<\\/script')+'</script>')
