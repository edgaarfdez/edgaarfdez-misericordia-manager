import {UTILES} from '../juego/utiles-prueba.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
const L=new GLTFLoader(),mod={},clips={},R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
document.body.append(R.domElement);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.05
const E=new T.Scene();E.background=new T.Color(0xb9c0c6)
const sol=new T.DirectionalLight(0xfff1dd,2.6);sol.position.set(2.5,5,3.5);sol.castShadow=true;sol.shadow.mapSize.set(1024,1024);Object.assign(sol.shadow.camera,{left:-3,right:3,top:3,bottom:-3});sol.shadow.bias=-.0006;sol.shadow.normalBias=.015
E.add(sol,sol.target,new T.HemisphereLight(0xdfe8f2,0x7d7264,1.9))
window.escal=(r,t,n,y,z)=>{const g=new T.Group();for(let i=0;i<n;i++){const b=new T.Mesh(new T.BoxGeometry(1.4,Math.abs(r)*n+.4,t),new T.MeshStandardMaterial({color:0xa9a49a}));b.position.set(0,y+i*r-(Math.abs(r)*n+.4)/2,z+i*t);b.receiveShadow=true;b.castShadow=true;g.add(b)}return g}
const suelo=new T.Mesh(new T.PlaneGeometry(60,60).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:0x9a968e,roughness:1}));suelo.receiveShadow=true;E.add(suelo)
const rej=new T.GridHelper(20,40,0x5b5750,0x7f7a72);rej.position.y=.002;E.add(rej)
export const C=new T.PerspectiveCamera(28,1,.05,60)
window.THREE=T
const g=u=>new Promise((s,e)=>L.load(u,s,undefined,e))
window.MM={
 async modelo(t,l){const k=t+l;if(!mod[k]){const q=await g(t.startsWith('tunica-')?`/tunicas/ref/tunicas-${t.slice(7)}-LOD${l}.glb`:`/modelos/${t}-LOD${l}.glb`);q.scene.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;o.frustumCulled=false}});mod[k]=q.scene}return mod[k]},
 async clips(t,u){const q=await g(u||`/animaciones/${t}.glb`);clips[t]??={};for(const a of q.animations)clips[t][a.name]=a;return q.animations.map(a=>[a.name,a.duration])},
 nombres:t=>Object.keys(clips[t]||{}),
 figuras:[],
 async pon(o){ // {talla,lod,clip,t,x,z,giro,esc}
  const m=clone(await MM.modelo(o.talla,o.lod??0)),n=new T.Group();n.add(m);n.position.set(o.x||0,o.y||0,o.z||0);n.rotation.y=o.giro||0;n.scale.setScalar(o.esc||1)
  if(o.modulos)m.traverse(q=>{if(q.isMesh||q.isGroup||q.isObject3D&&/_LOD\d$|^[A-Z][a-z]+/.test(q.name)){let p=q;while(p&&!/^(Tunica|Vivos|Botones|Cingulo|Capuz|Cordon|Escudo|Guantes|Munecas|Zapatos|Pantalon|Rostro|Ojos|Hachon|Llama|Mecha|Capa|Medalla)/.test(p.name))p=p.parent;if(p&&q.isMesh)q.visible=o.modulos.includes(p.name.replace(/_LOD\d.*$/,'').replace(/_\d+$/,''))}})
  if(o.clip){const c=clips[o.talla][o.clip];if(!c)throw Error('sin clip '+o.clip+' '+o.talla);const x=new T.AnimationMixer(m);x.clipAction(c).play();x.setTime(Math.min(o.t||0,c.duration-1e-4))}
  if(o.util||o.meta)await UTILES(m,o.util,1,o.meta);if(o.hueso){const h=new T.SkeletonHelper(m);h.userData.fig=1;E.add(h);MM.figuras.push(h);m.traverse(q=>{if(q.isMesh)q.visible=false})}
  n.updateMatrixWorld(true);E.add(n);MM.figuras.push(n);return n},
 limpia(){for(const f of MM.figuras)E.remove(f);MM.figuras=[]},
 async lamina(celdas,cols,w,h){const f=Math.ceil(celdas.length/cols);R.setPixelRatio(1);R.setSize(cols*w,f*h);R.setScissorTest(true)
  for(let i=0;i<celdas.length;i++){const c=celdas[i];MM.limpia();for(const o of c.fig)await MM.pon(o);suelo.visible=rej.visible=!c.esc;if(c.esc){const g=escal(...c.esc);E.add(g);MM.figuras.push(g)}const x=(i%cols)*w,y=(f-1-Math.floor(i/cols))*h;R.setViewport(x,y,w,h);R.setScissor(x,y,w,h);C.aspect=w/h;C.fov=c.fov||24;C.updateProjectionMatrix();const [cx,cy,cz]=c.c||[0,.9,0],a=(c.az??35)*Math.PI/180,e=(c.el??12)*Math.PI/180,d=c.d||4.9;C.position.set(cx+d*Math.sin(a)*Math.cos(e),cy+d*Math.sin(e),cz+d*Math.cos(a)*Math.cos(e));C.lookAt(cx,cy,cz);sol.target.position.set(cx,0,cz);sol.position.set(cx+2.5,5,cz+3.5);sol.target.updateMatrixWorld();R.render(E,C)}
  MM.limpia();return R.domElement.toDataURL('image/jpeg',.88)},
 E,R,C,sol
}
