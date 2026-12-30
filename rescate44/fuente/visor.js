// Visor aislado de los vecinos con rostro: compila con visor.mjs y saca una lámina. No entra en el juego.
import * as T from 'three'
import {prepararHumanos} from '../../mise41/avatar/humanos.js'
import {crearRetratos} from '../retratos44.js'
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(innerWidth,innerHeight);document.body.append(r.domElement);r.shadowMap.enabled=true;r.toneMapping=T.ACESFilmicToneMapping
const s=new T.Scene();s.background=new T.Color(0x9fb0bd);s.add(new T.HemisphereLight(0xffffff,0x8a8274,1.6));const l=new T.DirectionalLight(0xfff0dc,2.6);l.position.set(3,6,5);l.castShadow=true;l.shadow.normalBias=.03;l.shadow.mapSize.set(2048,2048);Object.assign(l.shadow.camera,{left:-4,right:4,top:3,bottom:-3});s.add(l)
window.lamina=async(clip='espera',caso='todas',giro=0,fase=.2)=>{
 const {B,H}=await prepararHumanos(),noms=[clip],R=await crearRetratos(s,B,H,noms);window.R=R;const c=new T.PerspectiveCamera(30,innerWidth/innerHeight,.05,60)
 const G=[];const listas=['hombre','robusto','mujer','mayor','mayora','nino'];let k=0
 for(const t of listas)for(let i=0;i<8;i++){const n={id:k};const a=R.para(n,t,i/8+.01,1);if(n.__c44?.pide)await n.__c44.pide;const g=R.para(n,t,i/8+.01,1);if(!g||G.includes(g))continue;G.push(g)}
 const filas=caso==='todas'?2:1;G.forEach((g,i)=>{const x=(i%8-3.5)*.78,y=caso==='todas'?(i<8?0:-2.15):0;g.m.crea({x,y,z:0,giro,clip,fase,tintes:{superior:['#2f4a66','#8c2f45','#4d5b3f','#d8d2c4','#c08a2d','#2c7a74'][i%6],inferior:['#3b3d44','#26304a','#4a4238'][i%3],calzado:'#2b221d',piel:'#c48a6a',...R.tintes({id:0,__c44:{f:{tono:[1,1,1],pelo:[.05,.03,.02]}}},'hombre',0),pelo:'#'+new T.Color().setRGB(...pelos[i]).getHexString()}});g.m.malla.visible=true})
 c.position.set(0,.1,9.4);c.lookAt(0,-.2,0);if(caso==='cara'){c.fov=12;c.position.set(-1.2,1.6,6);c.lookAt(-1.2,1.58,0);c.updateProjectionMatrix()}
 r.render(s,c);r.render(s,c);return G.length}
let pelos=[];window.pon=p=>pelos=p;window.listo=true
