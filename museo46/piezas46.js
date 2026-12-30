// Piezas del museo dentro del juego: se leen al acercarse, cambian de detalle con la distancia y solo se dibujan las que se pueden ver.
// Los focos no son luces de la escena: van en el propio material, con la sombra calculada de antemano por vértice (taller/sombras.py).
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {PIEZAS46,PRIVADAS46,FICHAS46,sitio46} from './colocacion46.mjs'
import * as publico from './patrimonio46.bin.js'
const abre=b=>{const n=new DataView(b.buffer,b.byteOffset).getUint32(0,true),o=4+n+(4-(4+n)%4)%4;return [JSON.parse(new TextDecoder().decode(b.subarray(4,4+n))),([p,l])=>b.slice(o+p,o+p+l).buffer]}
let paquetes
/** Paquete público y, si la copia es privada, también el de San Juan y la Magdalena. */
const abrir=()=>paquetes??=(async()=>{await MeshoptDecoder.ready;const L=[abre(await publico.leer())];if(typeof document!=='undefined'&&document.getElementById('b39-privado46')){const N=globalThis.__nucleo;L.push(abre(await N.leer('privado46')));N.soltar('privado46')}
 const l=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),hecho={};return {tiene:k=>L.some(([i])=>i[k]),glb:k=>hecho[k]??=(async()=>{const P=L.find(([i])=>i[k]);const g=(await l.parseAsync(P[1](P[0][k]),'')).scene;P[0][k]=null;g.updateMatrixWorld(true);return g})()}})().catch(e=>{paquetes=null;throw e})
export const precargar46=()=>abrir()
const FOCO=/* glsl */`
 {float o46=vSom46.x;for(int i=0;i<3;i++){vec3 d46=foco46[i].xyz-vMun46;float l46=length(d46);d46/=l46;IncidentLight q46;q46.color=tono46*(foco46[i].w*vSom46[i+1]*1./(l46*l46));q46.direction=normalize((viewMatrix*vec4(d46,0.)).xyz);q46.visible=true;
  RE_Direct(q46,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);}
  vec3 n46=(vec4(geometryNormal,0.)*viewMatrix).xyz;reflectedLight.indirectDiffuse+=material.diffuseColor*mix(bajo46,alto46,.5+.5*n46.y);}
 #include <lights_fragment_end>`
function viste(m,U){
 const q=m.clone();q.name=m.name;q.userData={...m.userData,g38:true};q.defines={...m.defines}
 if(/^(CC_oro|CC_plata|MM_EcceHomo_(Cordon|Galon|Fleco|Potencia)|TR_Oro|TR_Metal|TR_Plata|TR_Bronce|Orfebreria|Plata)/i.test(m.name))q.roughness=Math.max(.24,q.roughness)
 q.onBeforeCompile=s=>{Object.assign(s.uniforms,U)
  s.vertexShader=s.vertexShader.replace('void main() {','attribute vec4 _som;varying vec4 vSom46;varying vec3 vMun46;\nvoid main() {').replace('#include <project_vertex>','#include <project_vertex>\nvSom46=_som;vMun46=(modelMatrix*vec4(transformed,1.)).xyz;')
  s.fragmentShader=s.fragmentShader.replace('void main() {','varying vec4 vSom46;varying vec3 vMun46;uniform vec4 foco46[3];uniform vec3 tono46,alto46,bajo46;\nvoid main() {').replace('#include <lights_fragment_end>',FOCO)
   .replace('#include <aomap_fragment>','#include <aomap_fragment>\n{float a46=mix(.22,1.,vSom46.x);reflectedLight.indirectDiffuse*=a46;reflectedLight.indirectSpecular*=mix(a46,1.,.25);}')}
 q.customProgramCacheKey=()=>'pieza46';return q
}
const PASO={tronos:['tronos1','tronos2'],galeria:['imagenes','habitos','orfebreria']}
/** scene: la del interior. renderer llega en cada fotograma. Devuelve {avanza,refleja,oculta,fichas,ver,destruir}. */
export function piezas46({scene,noche,dia,sondea,nueva}){
 const grupo=new T.Group();grupo.name='Patrimonio46';scene.add(grupo)
 const lista=[],luz=nueva();let vivo=true,lee=null,cola=Promise.resolve(),entornos={},pmrem=null
 for(const d of [...PIEZAS46,...PRIVADAS46]){
  const s=sitio46(d),g=new T.Group(),U={foco46:{value:[0,1,2].map(i=>{const [x,y,h,f]=d.focos[i]??[0,0,9,0];const r=Math.hypot(x-d.pos[0],y-d.pos[1],h-d.pos[2]-d.mira);return new T.Vector4(x,h,-y,f*r*r)})},tono46:{value:new T.Vector3()},alto46:{value:new T.Vector3()},bajo46:{value:new T.Vector3()}}
  g.name='P46_'+d.id;g.position.set(...s.pos);g.rotation.y=s.giro;g.visible=false;grupo.add(g)
  const p={...d,ficha:FICHAS46[d.id],g,U,s,nivel:{},mats:new Map(),pide:{},centro:new T.Vector3(d.pos[0],d.pos[2]+d.mira,-d.pos[1]),hay:null,fuerza:d.focos.map(f=>f[3])}
  sondea(d.pos[0]+Math.sin(d.giro*Math.PI/180)*1.2,-d.pos[1]+Math.cos(d.giro*Math.PI/180)*1.2,0,luz);p.sonda={ad:luz.ad.clone(),an:luz.an.clone(),bd:luz.bd.clone(),bn:luz.bn.clone()};lista.push(p)
 }
 async function carga(p,n){
  if(p.pide[n])return p.pide[n];return p.pide[n]=cola=cola.then(async()=>{
   if(!vivo)return;const P=await(lee??=abrir());p.hay=P.tiene(p.glb+'/a')||!!P.glb&&p.hay!==false&&P.tiene(p.glb+'/'+n);const k=p.glb+'/'+n
   let e;try{e=await P.glb(k)}catch{p.hay=false;return}if(!vivo)return
   const raiz=p.nodo?e.getObjectByName(p.nodo):e;if(!raiz)throw Error('Falta '+p.nodo);const G=new T.Group(),c=p.s.centro,M0=new T.Matrix4().makeTranslation(-c[0],-c[1],-c[2])
   raiz.traverse(o=>{if(!o.isMesh)return;if(!p.mats.has(o.material))p.mats.set(o.material,viste(o.material,p.U));const m=new T.Mesh(o.geometry,p.mats.get(o.material));m.matrixAutoUpdate=false;m.matrix.multiplyMatrices(M0,o.matrixWorld);m.name=o.material.name;if(m.material.transparent)m.renderOrder=2;G.add(m)})
   G.visible=false;p.g.add(G);p.nivel[n]=G;p.hay=true
  }).catch(e=>{console.warn('Pieza '+p.id+':',e)})
 }
 const existe=p=>!PRIVADAS46.includes(PRIVADAS46.find(q=>q.id===p.id))||p.hay===true
 const zona=s=>PASO.tronos.includes(s?.id)?'tronos':PASO.galeria.includes(s?.id)?'galeria':s?.id
 return {grupo,lista,
  /** sala: donde está quien mira. Las piezas de la galería se ven desde la gran sala solo a través de sus huecos. */
  avanza(sala,ojo,observa){
   const z=zona(sala),n=noche.value,d=dia.value
   for(const p of lista){
    if(p.hay===false){p.g.visible=false;continue}
    const l=Math.hypot(ojo.x-p.centro.x,ojo.z-p.centro.z),sig=p.sala===z&&(z!=='galeria'||l<9.5)||p.sala==='tronos'&&z==='recepcion'&&l<16||p.sala==='tronos'&&z==='galeria'&&l<13||p.sala==='galeria'&&z==='tronos'&&l<11
    p.g.visible=sig;if(!sig)continue
    const quiere=observa===p||l<8.5||!TIENE_LEJOS.has(p.glb)?'a':'b';carga(p,quiere);const hay=p.nivel[quiere]?quiere:p.nivel.a?'a':p.nivel.b?'b':null;for(const k in p.nivel)p.nivel[k].visible=k===hay
    p.U.tono46.value.set(1,.93,.82).multiplyScalar(1.95*n.y);const S=p.sonda;p.U.alto46.value.copy(S.ad).multiply(d).addScaledVector(v1.copy(S.an).multiply(n),1).multiplyScalar(1.05);p.U.bajo46.value.copy(S.bd).multiply(d).add(v1.copy(S.bn).multiply(n)).multiplyScalar(.95)
   }
  },
  /** El reflejo de la sala, filtrado por rugosidad, para la plata y el oro. Se hace una vez por sala y momento. */
  refleja(renderer,sala,cubo,momento){
   const k=zona(sala)+momento;if(!cubo||globalThis.__gl?.mudo||!lista.some(p=>p.sala===zona(sala)))return
   if(!entornos[k]){pmrem??=new T.PMREMGenerator(renderer);const L=Object.keys(entornos);if(L.length>3){entornos[L[0]].dispose();delete entornos[L[0]]}const tm=renderer.toneMapping,rt=renderer.getRenderTarget();renderer.toneMapping=T.NoToneMapping;entornos[k]=pmrem.fromCubemap(cubo);renderer.toneMapping=tm;renderer.setRenderTarget(rt)}
   for(const p of lista)if(p.sala===zona(sala))for(const m of p.mats.values())if(m.envMap!==entornos[k].texture){const nuevo=!m.envMap;m.envMap=entornos[k].texture;m.envMapIntensity=m.metalness>.5?/plata|orfebreria/i.test(m.name)?2.3:1.55:.55;if(nuevo)m.needsUpdate=true}
  },
  ver:id=>lista.find(p=>p.id===id),existe,espera:id=>{const p=lista.find(q=>q.id===id);return carga(p,'a')},todas:()=>Promise.all(lista.map(p=>carga(p,'a'))),
  /** Al salir se libera la memoria gráfica; los datos quedan para la próxima visita. */
  destruir(){vivo=false;grupo.removeFromParent();for(const p of lista){for(const m of p.mats.values()){for(const c of ['map','normalMap','roughnessMap','metalnessMap','aoMap'])m[c]?.dispose();m.dispose()}for(const n in p.nivel)p.nivel[n].traverse(o=>o.geometry?.dispose())}for(const k in entornos)entornos[k].dispose();pmrem?.dispose();entornos={}}
 }
}
const v1=new T.Vector3(),TIENE_LEJOS=new Set(['ecce','trono_ecce','trono_clemencia'])
