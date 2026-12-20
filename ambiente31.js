import * as T from 'three'
// Controles de inspección visual. Sin efecto sobre calendario ni carrera.
export const ambiente={lluvia:false,marea:'auto'}
let gotas,tiempo={value:0}
export function atmosfera(scene,x,y,z,v,t,level,visible){
 if(!ambiente.lluvia||!visible){if(gotas)gotas.visible=false;return}
 if(!gotas){
  const pos=[]
  let seed=119
  const azar=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  for(let i=0;i<3200;i++){
   const a=azar()-.5,b=azar(),c=azar()-.5
   pos.push(a,b,c,a,b+1,c)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{tiempo},
   vertexShader:`
    uniform float tiempo;
    varying float op;
    void main(){
     float y=fract(position.y-tiempo*.43);
     vec3 p=vec3(position.x+.055*(1.-y),y-.5,position.z);
     float fin=step(1.,position.y);
     p+=fin*vec3(.001,-.017,0.);
     op=mix(.07,.37,fin);
     gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`,
   fragmentShader:`varying float op;void main(){gl_FragColor=vec4(.76,.85,.9,op);}`})
  gotas=new T.LineSegments(geo,mat)
  gotas.frustumCulled=false;gotas.name='Lluvia';scene.add(gotas)
 }
 gotas.visible=true
 gotas.geometry.setDrawRange(0,2*Math.floor((level?3200:1300)*Math.max(.14,ambiente.humedad)))
 const w=Math.min(1100,Math.max(58,v*2.7))
 gotas.position.set(x,y+5,z);gotas.scale.set(w,Math.min(110,w*.6),w)
 tiempo.value=t*.001
}

// Estado compartido por los materiales territoriales y la ría.
const meteo={value:new T.Vector4(0,0,0,0)}
export function superficie34(mat){
 mat.onBeforeCompile=s=>{
  s.uniforms.meteo34=meteo
  s.vertexShader='varying vec3 lugar34; varying vec3 normal34; uniform vec4 meteo34;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   lugar34=position;normal34=normal;
   #ifdef USE_COLOR
    if(color.g>color.r*1.14 && color.g>color.b*1.32 && position.y>1.){
     transformed.x+=.048*meteo34.z*sin(meteo34.w*2.+position.x*.42+position.z*.24);
    }
   #endif`)
  s.fragmentShader='varying vec3 lugar34; varying vec3 normal34; uniform vec4 meteo34;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 base34=diffuseColor.rgb;
   float gris34=1.-smoothstep(.032,.16,max(abs(base34.r-base34.g),abs(base34.g-base34.b)));
   float piso34=smoothstep(.88,.995,abs(normal34.y))*gris34;
   vec2 p34=lugar34.xz;
   float grano34=sin(19.*p34.x+cos(p34.y*13.))*sin(17.*p34.y+sin(p34.x*12.));
   float huella34=sin(.96*p34.x+sin(2.1*p34.y))+cos(p34.y*1.74+cos(p34.x*1.9))+.16*grano34;
   float agua34=smoothstep(1.7-meteo34.x,2.1-meteo34.x,huella34)*meteo34.x*piso34;
   outgoingLight*=1.+piso34*(.034*grano34-.17*meteo34.x);
   outgoingLight=mix(outgoingLight,vec3(.39,.5,.61)*(1.-.81*meteo34.y),.46*agua34);
   float luz34=step(base34.r,.085)*step(base34.r*1.04,base34.b)*step(.88,1.-abs(normal34.y));
   float zona34=fract(sin(dot(floor(lugar34.xz*.26),vec2(16.2,32.4)))*626.11);
   outgoingLight+=vec3(.71,.34,.087)*luz34*step(.61,zona34)*meteo34.y;
   #include <opaque_fragment>`)
 }
 mat.customProgramCacheKey=()=>'viveiro34'
 return mat
}
let brillo=1,cubierto=.1,niebla=0,tiempo34=0
ambiente.humedad=0
const tono=new T.Color()
export function ambiente34(scene,sky,sun,dt,range,radius,reduce){
 const j=ambiente.objetivo
 if(!j)return
 const k=1-Math.exp(-dt*3.1)
 brillo+=(j.luz-brillo)*k;cubierto+=(j.nubes-cubierto)*k
 niebla+=((j.clima===2?1:j.lluvia*.51)-niebla)*k
 ambiente.humedad+=(j.lluvia-ambiente.humedad)*k
 if(!reduce)tiempo34+=dt
 const oro=4*brillo*(1-brillo)
 sky.intensity=.7+brillo*(.78+cubierto*.18)
 sky.color.set(0xa6c7f5).lerp(tono.set(0xfffaf3),brillo)
 sky.groundColor.set(0x646790).lerp(tono.set(0xdac6af),brillo)
 sun.color.set(0xaac6ff).lerp(tono.set(0xffeccf),brillo).lerp(tono.set(0xffaa61),oro*.85)
 sun.intensity=.49+brillo*2.03*(1-cubierto*.75)
 scene.background.set(0x142038).lerp(tono.set(0xbad6e5),brillo).lerp(tono.set(0xf4bc8e),oro*.7)
 scene.background.lerp(tono.set(0x92a6af),cubierto*.57*brillo)
 scene.fog.color.copy(scene.background)
 scene.fog.near=range+radius*(.75-niebla*1.14)
 scene.fog.far=range+radius*(2.5-niebla*.94)
 meteo.value.set(ambiente.humedad,1-brillo,j.viento,tiempo34)
 ambiente.oscuridad=1-brillo
}
