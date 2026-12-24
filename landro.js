import {nivel,transicion} from './marea3610.mjs'
import {materialAgua} from './grafico/agua'
import {U} from './grafico/comun'
import {sedimento,nivel368} from './intermareal368.mjs'
import {altitud} from './altimetria'
import {ambiente} from './ambiente31'
import * as T from 'three'
import {sectoresAgua,distanciaTramo} from './atlas31.mjs'
import {herrajes42} from './fase2/puente42.js'
import close from './ponte1.json'
import far from './ponte0.json'
// Textura propia, repetible, juntas y grano de granito. Un único atlas mipmapped.
let granite
function stone(){
 if(granite)return granite
 const c=document.createElement('canvas'),s=1024
 c.width=c.height=s
 const g=c.getContext('2d');let seed=714
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 g.fillStyle='#726f67';g.fillRect(0,0,s,s)
 for(let row=0;row<20;row++){
  let y=row*s/20,h=s/20,x=-rand()*120
  const start=x
  while(x<s+start-1){
   let w=Math.min(65+rand()*95,s+start-x)
   if(s+start-x-w<46)w=s+start-x
   let lum=181+rand()*69
   for(let u of [x,x+s]){
    g.fillStyle='rgb('+lum+','+(lum-3)+','+(lum-8)+')'
    g.fillRect(u+1,y+1,w-2,h-2)
    g.fillStyle='#ffffff88';g.fillRect(u+2,y+2,w-5,1.4)
    for(let i=0;i<36;i++){
     g.fillStyle=rand()<.5?'#5c54491a':'#ffffff21'
     g.fillRect(u+rand()*w,y+rand()*h,rand()*12,rand()*4)
    }
   }
   x+=w
  }
 }
 const im=g.getImageData(0,0,s,s)
 for(let i=0;i<im.data.length;i+=4){
  const n=rand()*65-32
  for(let k=0;k<3;k++)im.data[i+k]+=n
 }
 g.putImageData(im,0,0)
 granite=new T.CanvasTexture(c);granite.wrapS=granite.wrapT=T.RepeatWrapping;granite.anisotropy=4
 return granite
}
export function masonry(m,bridge=false){
 const mat=m.material
 if(mat.userData.territorio38)return m // 0.38: sillería, humedad de marea y faroles van en el material común
 mat.onBeforeCompile=shader=>{
  shader.uniforms.granito={value:stone()}
  shader.uniforms.oscura=dark
  shader.vertexShader='varying vec3 sitio; varying vec3 cara;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsitio=position;cara=normal;')
  shader.fragmentShader='varying vec3 sitio; varying vec3 cara;uniform sampler2D granito;uniform float oscura;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  vec3 p=sitio;
  if(${bridge?'p.y < -0.02':'true'}){
   vec3 N=abs(normalize(cara));
   vec2 st=N.y>.76?p.xz:vec2(N.x>N.z?p.z:p.x,p.y);
   vec3 tex=texture2D(granito,st/vec2(7.7,6.2)).rgb;
   float wet=1.-smoothstep(-4.21,-3.35,p.y+.065*sin(st.x*8.));
   diffuseColor.rgb*=tex*(1.08-.54*wet);
   ${bridge?'if(p.y<-.65&&abs(p.x+64.)<3.6)diffuseColor.rgb*=.66;':''}
  }`).replace('#include <opaque_fragment>',`
  if(p.y>4.5&&p.y<5.2&&diffuseColor.r>.91)outgoingLight+=vec3(1.,.61,.21)*oscura*2.;
  #include <opaque_fragment>`)
 }
 mat.customProgramCacheKey=()=>bridge?'ponte14':'porta14'
 return m
}
export function ponte(batch,fine){
 const b=batch()
 for(const [name,colors,points,faces] of fine?close:far){
  if(/^(Tablero|Balaustrada|Faroles)/.test(name))continue   // 0.42: tablero, barandilla y faroles reales en fase2/puente42.js
  const palette=colors.map(x=>parseInt(x,16))
  for(const [c,i,j,k] of faces){
   const a=points[i],v=points[j],w=points[k]
   // Omitir tapas de barrotes y caras interiores que no se ven en el juego.
   if(name.startsWith('Balau')&&a[1]===v[1]&&a[1]===w[1])continue
   if(name.startsWith('Bóveda')&&Math.abs(a[0]-v[0])>5&&Math.abs(a[2]-v[2])<.25&&Math.abs(a[2]-w[2])<.25)continue
   b.tri(a,v,w,palette[c])
  }
 }
 herrajes42(b,fine)
 const m=masonry(b.mesh(),true);m.name='Ponte_Misericordia';return m
}
const dark={value:0},clock={value:0}
const oleaje={value:0},marea={value:nivel368()+.03},calidad={value:1}
const clima={value:new T.Vector4()}
export function setTide(time,night,level=1,dt=.016){
 const j=ambiente.objetivo||{},target=nivel(ambiente.min??720,ambiente.marea)+.03
 marea.value=transicion(marea.value,target,dt)
 ambiente.transicionMar=Math.abs(target-marea.value)>.002
 clima.value.set(j.viento??.15,j.nubes??0,(j.hora??12)*Math.PI/12,marea.value)

 clock.value=time*.001;dark.value=ambiente.oscuridad??(night?1:0);oleaje.value=ambiente.humedad||0
 calidad.value=level>0?1:0
 U.mar38.value=marea.value-4.4
 return marea.value-4.4
}
export function ria31(data){
 const pos=[],rgb=[],dist=[],lecho=[],rangos=[],orilla=new Map()
 // El límite del mapa no es orilla: no debe teñir el agua de verde ni dibujar espuma
 const E=data.edge,limite=([x,z])=>E.some((p,i)=>distanciaTramo(x,z,p,E[(i+1)%E.length])<2.5)
 const bordes=data.shore.flatMap(p=>p.slice(1).map((b,i)=>[p[i],b])).filter(([a,b])=>!(limite(a)&&limite(b)))
 for(const {id,area,tri} of sectoresAgua(data.tide)){
  const start=pos.length/3
  for(const t of tri)for(const [x,z,k] of t){
   const key=Math.round(x*1e4)+':'+Math.round(z*1e4)
   if(!orilla.has(key)){
    let d=300
    for(const [a,b] of bordes)d=Math.min(d,distanciaTramo(x,z,a,b))
    orilla.set(key,[d,sedimento(x,z,altitud)+.03])
   }
   const [d,h]=orilla.get(key),bank=Math.exp(-d/18)
   dist.push(d);lecho.push(h)
   pos.push(x,-4.4,z)
   rgb.push(.017+.050*k+.078*bank,.125+.081*k+.121*bank,.158+.05*k+.041*bank)
  }
  rangos.push({id,start,count:pos.length/3-start,area})
 }
 const g=new T.BufferGeometry()
 for(const [name,v,n] of [['position',pos,3],['color',rgb,3],['ribera',dist,1],['fondo',lecho,1]])g.setAttribute(name,new T.Float32BufferAttribute(v,n))
 g.computeVertexNormals()
 // 0.38: mismo contorno, calado y sedimento; el agua se dibuja con el material físico de grafico/agua.js
 const m=new T.Mesh(g,materialAgua())
 g.computeBoundingSphere();g.boundingSphere.radius+=1.2
 m.name='Landro';m.userData={altimetria:true,rangos};m.receiveShadow=true
 return m
}
// Orden espacial estático. No descartar triángulos largos que atraviesan la zona.
export function radial(m){
 const g=m.geometry,p=g.attributes.position
 const list=[]
 for(let i=0;i<p.count;i+=3){
  let x=0,z=0
  for(const [k,v] of [['x',64],['z',-400]]){
   const a=p.array[i*3+(k==='x'?0:2)]+v,b=p.array[i*3+(k==='x'?3:5)]+v,c=p.array[i*3+(k==='x'?6:8)]+v
   const d=Math.max(0,Math.min(a,b,c),-Math.max(a,b,c))
   if(k==='x')x=d;else z=d
  }
  list.push([Math.hypot(x,z),i])
 }
 list.sort((a,b)=>a[0]-b[0])
 const idx=new Uint32Array(p.count),r=new Float32Array(list.length)
 list.forEach(([d,i],j)=>{r[j]=d;idx.set([i,i+1,i+2],j*3)})
 g.setIndex(new T.BufferAttribute(idx,1))
 m.onBeforeRender=(renderer,scene,cam)=>{
  let n=r.length
  if(cam.isOrthographicCamera&&cam.position.z>0){
   const f=new T.Vector3();cam.getWorldDirection(f)
   const hit=cam.position.clone().addScaledVector(f,-cam.position.y/f.y)
   if(f.y<-.18&&Math.hypot(hit.x+64,hit.z-400)<195){
    const limit=Math.hypot(hit.x+64,hit.z-400)+Math.hypot(cam.right,cam.top/Math.abs(f.y))+32/Math.abs(f.y)+6
    let j=0
    while(j<n){const k=(j+n)>>1;if(r[k]<=limit)j=k+1;else n=k}
   }
  }
  g.setDrawRange(0,n*3)
 }
 return m
}
