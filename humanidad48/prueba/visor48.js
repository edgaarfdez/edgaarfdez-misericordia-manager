// Lámina de personas fuera del juego, para revisar cuerpos y ropa. No entra en el juego. Ver visor48.mjs
import * as T from 'three'
import {persona45} from '../../salto/gente/persona45.js'
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(innerWidth,innerHeight);document.body.append(r.domElement);r.shadowMap.enabled=true;r.toneMapping=T.ACESFilmicToneMapping
const s=new T.Scene();s.background=new T.Color(0x8d99a1);s.add(new T.HemisphereLight(0xffffff,0x8a8274,1.5));const l=new T.DirectionalLight(0xfff0dc,2.4);l.position.set(3,5,6);l.castShadow=true;l.shadow.normalBias=.02;l.shadow.mapSize.set(4096,4096);Object.assign(l.shadow.camera,{left:-5,right:5,top:4,bottom:-4});s.add(l)
window.lamina=async(L,{clip='espera',fase=.8,giro=0,fov=26,ojo=[0,1,9],mira=[0,.9,0],paso=.8,emo,fondo}={})=>{
 if(fondo)s.background.set(fondo)
 const c=new T.PerspectiveCamera(fov,innerWidth/innerHeight,.05,60);for(let i=0;i<L.length;i++){const p=await persona45(L[i],{semilla:7+i});p.pon(p.R.clips[clip]?clip:'espera',{fundido:0,inicio:fase});p.grupo.rotation.y=giro;p.avanza(.02,false);p.grupo.position.set((i-(L.length-1)/2)*paso,0,0);if(emo&&p.cara)p.cara.aplica(emo);s.add(p.grupo)}
 c.position.set(...ojo);c.lookAt(...mira);r.render(s,c);r.render(s,c);return r.info.render.triangles}
