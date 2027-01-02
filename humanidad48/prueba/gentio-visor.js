// Lámina del gentío fuera del juego: los cuatro niveles de detalle. Ver visor48.mjs (último argumento: gentio-visor.js)
import * as T from 'three'
import {crearGente} from '../../mise41/avatar/humanos.js'
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(innerWidth,innerHeight);document.body.append(r.domElement);r.toneMapping=T.ACESFilmicToneMapping
const s=new T.Scene();s.background=new T.Color(0x8d99a1);s.add(new T.HemisphereLight(0xffffff,0x8a8274,1.5));const l=new T.DirectionalLight(0xfff0dc,2.4);l.position.set(3,5,6);s.add(l)
window.lamina=async(L,{temp=17,px=400,n=10,filas=3,v=0,fov=26,ojo=[0,2.2,13],mira=[0,1.9,0],giro=0,t=1.2,edad=null,social=false,dx=.72}={})=>{
 const g=await crearGente(s,{temperatura:()=>temp}),c=new T.PerspectiveCamera(fov,innerWidth/innerHeight,.05,90);c.position.set(...ojo);c.lookAt(...mira)
 const E=[30,44,70,22,8,15,52,80,35,61,27,11,67,40,16,73],P=[];for(let f=0;f<filas;f++)for(let i=0;i<n;i++)P.push([{id:f*n+i+1,edad:edad??E[(f*n+i)%16],nombre:'',ocupacion:['Docencia','Comercio','Hostelería','Transporte','Administración'][(f*n+i)%5],rol:(f*n+i)%7===1?'turista':'vecino',grupo:(f*n+i)%9===4?'deporte':null,social},{x:(i-(n-1)/2)*dx,y:f*2.05,z:0}])
 for(let k=0;k<40;k++){g.abrir();for(const [q,p] of P)g.emitir(q,p,giro,v,t/40);g.cerrar(t/40,()=>px)}
 await new Promise(r=>setTimeout(r,2500));r.render(s,c);r.render(s,c);console.log(JSON.stringify(g.G.cuenta),r.info.render.calls,'llamadas');window.g=g;return r.info.render.triangles}
