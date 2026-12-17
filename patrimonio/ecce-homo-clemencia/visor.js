import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
const $=s=>document.querySelector(s),scene=new T.Scene,r=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true}),cam=new T.OrthographicCamera(-.5,.5,.6,-.6,.01,20)
$('#stage').prepend(r.domElement)
const controls=new OrbitControls(cam,r.domElement);controls.minZoom=.42;controls.maxZoom=10
const light=new T.DirectionalLight(0xfff3e5,2.1);light.position.set(-3,4,4);scene.add(light,new T.HemisphereLight(0xfffaff,0x948784,1.42))
let model={},active='E',mode=0
function draw(){r.render(scene,cam)}
function size(){
 const w=$('#stage').clientWidth,h=$('#stage').clientHeight
 r.setPixelRatio(Math.min(2,devicePixelRatio));r.setSize(w,h)
 const y=Math.max(.6,.5*h/w);Object.assign(cam,{top:y,bottom:-y,left:-y*w/h,right:y*w/h});cam.updateProjectionMatrix();draw()
}
function style(i){
 mode=i
 document.querySelectorAll('#materials button').forEach((el,k)=>el.classList.toggle('on',i===k))
 if(model[active])model[active].mesh.material=model[active].styles[i];draw()
}
controls.addEventListener('change',draw);controls.addEventListener('start',()=>{$('#view').selectedIndex=-1})
function pose(angle=0,zoom=1){
 cam.up.set(0,1,0);controls.target.set(0,0,0)
 cam.position.set(3*Math.sin(angle),0,3*Math.cos(angle));cam.zoom=zoom;cam.updateProjectionMatrix();controls.update();draw()
}
function fitted(v){
 const [a,b]=v.R,x=new T.Vector3(a[0],-a[1],a[2]).normalize(),y=new T.Vector3(-b[0],b[1],-b[2]).normalize()
 const front=x.clone().cross(y).normalize()
 controls.target.set(0,0,0);cam.up.copy(y);cam.position.copy(front.multiplyScalar(3))
 cam.zoom=1;cam.updateProjectionMatrix();controls.update();draw()
}
function change(n){
 const views=window.data.views[n],sel=$('#view')
 sel.replaceChildren(...views.map((v,i)=>new Option(v.photo+(i===views.length-1?' · control':''),i)))
 sel.onchange=()=>fitted(views[+sel.value])
 active=n
 for(const [id,m] of Object.entries(model))m.mesh.visible=id===n
 $('#E').classList.toggle('on',n==='E');$('#C').classList.toggle('on',n==='C')
 $('#details').textContent=(n==='E'?'Ecce-Homo  ·  56 controles':'Clemencia  ·  43 controles')+'  ·  '+(model[n].mesh.geometry.index.count/3).toLocaleString('es-ES')+' triángulos'
 $('#note').textContent=(n==='E'?'IMG_4683':'IMG_4927 2')+'  /  Color observado con sombras y reflejos de la toma.'
 style(mode);pose()
}
async function init(){
 for(const n of ['E','C']){
  const buf=Uint8Array.from(atob(window.data[n]),v=>v.charCodeAt(0))
  const gl=await new GLTFLoader().parseAsync(buf.buffer,'')
  let mesh;gl.scene.traverse(o=>{if(o.isMesh)mesh=o})
  mesh.geometry.computeBoundingBox()
  const map=mesh.material.map
  model[n]={mesh,styles:[new T.MeshBasicMaterial({map,side:T.DoubleSide}),new T.MeshStandardMaterial({color:0xc2b7a4,roughness:.89,side:T.DoubleSide}),new T.MeshBasicMaterial({color:0xc19d66,wireframe:true,side:T.DoubleSide})]}
  scene.add(mesh);mesh.visible=false
 }
 $('#E').onclick=()=>change('E');$('#C').onclick=()=>change('C')
 document.querySelectorAll('#materials button').forEach((el,i)=>el.onclick=()=>style(i))
 document.querySelectorAll('[data-a]').forEach(el=>el.onclick=()=>{$('#view').selectedIndex=Number(el.dataset.a)?-1:0;pose(Number(el.dataset.a)*Math.PI/180)})
 $('#plus').onclick=()=>{cam.zoom=Math.min(10,cam.zoom*1.5);cam.updateProjectionMatrix();draw()};$('#minus').onclick=()=>{cam.zoom=Math.max(.42,cam.zoom/1.5);cam.updateProjectionMatrix();draw()}
 size();change('E');window.addEventListener('resize',size)
 window.study={change,style,pose,model,cam,draw,r,scene,controls};document.body.dataset.ready='true'
}
init().catch(e=>{$('#details').textContent=String(e);throw e})
