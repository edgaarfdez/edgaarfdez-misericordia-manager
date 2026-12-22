import * as T from 'three'
import {simple35,actividad35,superficieLote,acabados35,entorno35,estacion35} from './fachadas35.js'
// Controles de inspección visual. Sin efecto sobre calendario ni carrera.
export const ambiente={lluvia:false,vegetacion:1,reflejos:1}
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
export function superficie34(mat,g){
 if(!g)return mat
 superficieLote(g)
 mat.onBeforeCompile=s=>acabados35(s,meteo)
 mat.customProgramCacheKey=()=>'viveiro35'
 return mat
}
const hojas=[[.94,.83,.76],[1.06,1.12,.93],[.96,1.03,.96],[1.43,.85,.58]]
const intensidad=v=>T.MathUtils.clamp(Number(v??1),0,1)
let brillo=1,cubierto=.1,niebla=0,tiempo34=0
ambiente.humedad=0
const tono=new T.Color()
export function ambiente34(scene,sky,sun,dt,range,radius,reduce,level){
 simple35.value=level===0&&radius>28?1:0
 const j=ambiente.objetivo
 if(!j)return
 const k=1-Math.exp(-dt*3.1)
 brillo+=(j.luz*(1-.14*j.nubes)-brillo)*k;cubierto+=(j.nubes-cubierto)*k
 niebla+=((j.clima===2?1:j.lluvia*.51)-niebla)*k
 ambiente.humedad+=(j.lluvia-ambiente.humedad)*k
 if(!reduce)tiempo34+=dt
 const oro=4*brillo*(1-brillo)
 sky.intensity=.48+brillo*(1.0+cubierto*.18)
 sky.color.set(0x8ba9e8).lerp(tono.set(0xfffaf3),brillo)
 sky.groundColor.set(0x4c5076).lerp(tono.set(0xdac6af),brillo)
 sun.color.set(0xaac6ff).lerp(tono.set(0xffeccf),brillo).lerp(tono.set(0xffaa61),oro*.85)
 sun.intensity=.32+brillo*2.20*(1-cubierto*.75)
 scene.background.set(0x0e182d).lerp(tono.set(0xbad6e5),brillo).lerp(tono.set(0xf4bc8e),oro*.7)
 scene.background.lerp(tono.set(0x92a6af),cubierto*.57*brillo)
 scene.fog.color.copy(scene.background)
 scene.fog.near=range+radius*(.75-niebla*1.14)
 scene.fog.far=range+radius*(2.5-niebla*.94)
 meteo.value.set(ambiente.humedad,1-brillo,reduce?0:j.viento,tiempo34)
 entorno35.value.set(j.hora??12,intensidad(ambiente.vegetacion),intensidad(ambiente.reflejos),1-T.MathUtils.smoothstep(radius,20,60))
 actividad35(ambiente.vecinos,ambiente.min??j.min??0)
 estacion35.value.fromArray(hojas[j.estacion]??hojas[2])
 ambiente.oscuridad=1-brillo
}
