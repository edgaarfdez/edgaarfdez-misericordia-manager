import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {vestir} from '../juego/utiles.js'
const L=new GLTFLoader(),mod={},clips={},R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});document.body.append(R.domElement);R.shadowMap.enabled=true;R.toneMapping=T.ACESFilmicToneMapping
const E=new T.Scene();E.background=new T.Color(0xbcc3c8);const sol=new T.DirectionalLight(0xfff1dd,2.6);sol.castShadow=true;sol.shadow.mapSize.set(512,512);Object.assign(sol.shadow.camera,{left:-1.8,right:1.8,top:2.4,bottom:-1.8});sol.shadow.bias=-.001;sol.shadow.normalBias=.02;E.add(sol,sol.target,new T.HemisphereLight(0xdfe8f2,0x7d7264,1.9))
const suelo=new T.Mesh(new T.PlaneGeometry(80,80).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:0x9a968e}));suelo.receiveShadow=true;const rej=new T.GridHelper(40,80,0x6b655c,0x857f76);rej.position.y=.002;E.add(suelo,rej)
const C=new T.PerspectiveCamera(24,1,.05,80),g=u=>new Promise((s,e)=>L.load(u,s,undefined,e)),cv=document.createElement('canvas'),x2=cv.getContext('2d')
window.MM={
 async modelo(t,l){const k=t+l;return mod[k]??=(await g(`/01-movimiento-humano/modelos/${t}-LOD${l}.glb`)).scene},
 async clips(t,u){const q=await g(u);clips[t]??={};for(const a of q.animations)clips[t][a.name]=a},
 async lamina({celdas,cols,w,h}){const f=Math.ceil(celdas.length/cols);cv.width=cols*w;cv.height=f*h;R.setPixelRatio(1);R.setSize(w,h);C.aspect=w/h
  for(let i=0;i<celdas.length;i++){const c=celdas[i],fs=[];for(const o of c.fig){const m=clone(await MM.modelo(o.talla,o.lod??1)),n=new T.Group();n.add(m);n.position.set(o.x||0,o.y||0,o.z||0);n.rotation.y=o.giro||0;m.traverse(q=>{if(q.isMesh){q.castShadow=true;q.frustumCulled=false}});const a=clips[o.talla]?.[o.clip];if(a){const x=new T.AnimationMixer(m);x.clipAction(a).play();x.setTime(Math.min(o.t||0,a.duration-1e-4))}else console.warn('sin clip',o.clip);vestir(n,m,o.ficha||{},o.t||0);E.add(n);fs.push(n)}
   const [cx,cy,cz]=c.c||[0,.88,0],a=(c.az??35)*Math.PI/180,e=(c.el??9)*Math.PI/180,d=c.d||4.7;C.fov=24;C.updateProjectionMatrix();C.position.set(cx+d*Math.sin(a)*Math.cos(e),cy+d*Math.sin(e),cz+d*Math.cos(a)*Math.cos(e));C.lookAt(cx,cy,cz);sol.target.position.set(cx,0,cz);sol.position.set(cx+2.5,5,cz+3.5);sol.target.updateMatrixWorld();R.render(E,C);const X=(i%cols)*w,Y=Math.floor(i/cols)*h;x2.drawImage(R.domElement,X,Y);if(c.n){x2.font='bold 12px sans-serif';x2.fillStyle='#fffd';x2.fillRect(X,Y,x2.measureText(c.n).width+8,16);x2.fillStyle='#111';x2.fillText(c.n,X+4,Y+12)}for(const n of fs)E.remove(n)}
  return cv.toDataURL('image/jpeg',.86)}}
