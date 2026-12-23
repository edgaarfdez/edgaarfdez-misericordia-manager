// Refinar solo las caras de fachada que pierden apoyo entre dos vértices.
// Los cortes coinciden con la cuadrícula del MDT y sus diagonales.
import {suelo,Hmodelo} from './altimetria'
export const apoyos=new Map()
export function zocalo(tri,id,a,c,d,e,k,base){
 // Solo cimientos en contacto con el suelo original. Excluir carpinterías,
 // zócalos decorativos, caras interiores de bloques y piezas bajo el agua.
 if(!Number.isFinite(base)||Math.abs(a[0]-e[0])+Math.abs(a[2]-e[2])+Math.abs(c[0]-d[0])+Math.abs(c[2]-d[2])>.002||
    Math.min(e[1]-a[1],d[1]-c[1])<1.6||Math.min(a[1],c[1])<=-3.2||
    Math.max(a[1]-Hmodelo(a[2]),c[1]-Hmodelo(c[2]))>-.14||Math.hypot(a[0]-c[0],a[2]-c[2])<.45)return false
 const ts=new Set([0,1])
 for(const [x,y] of [[a[0],c[0]],[a[2],c[2]],[a[0]+a[2],c[0]+c[2]]])
  for(let n=3*Math.ceil(Math.min(x,y)/3);n<Math.max(x,y);n+=3)ts.add((n-x)/(y-x))
 const pie=([x,y,z])=>y+Math.min(base,suelo(x,z)-Hmodelo(z))
 const A=pie(a),C=pie(c)
 const mix=(p,q,t)=>p.map((x,i)=>x+t*(q[i]-x))
 const cortes=[...ts].sort((a,b)=>a-b)
 const perfil=[]
 let hueco=0
 for(const t of cortes){
  const q=mix(a,c,t)
  // Una recta puede salvar una depresión del terreno entre extremos.
  // Recuperar la profundidad nominal solo si la desviación supera 1 cm.
  if(q[1]-Hmodelo(q[2])>-.14)return false
  const y=pie(q)
  hueco=Math.max(hueco,A+t*(C-A)-y)
  // Envolvente inferior. No subir una base que ya llega al terreno ni
  // multiplicar triángulos por cortes coplanarios.
  while(perfil.length>=2){
   const [u,h]=perfil[perfil.length-2],[v,j]=perfil[perfil.length-1]
   if((j-h)*(t-u)<(y-h)*(v-u)-1e-10)break
   perfil.pop()
  }
  perfil.push([t,y])
 }
 if(hueco<=.01)return false
 let p=a,u=e
 for(const [t] of perfil.slice(1)){
  const q=mix(a,c,t),v=mix(e,d,t)
  if(Math.hypot(q[0]-p[0],q[2]-p[2])<.0001)continue
  tri(p,q,v,k);tri(p,v,u,k)
  p=q;u=v
 }
 if(id)apoyos.set(id,Math.max(apoyos.get(id)||0,hueco))
 return true
}
// Detalle de pizarra en cubiertas inclinadas del inventario, sin añadir polígonos.
// El material conserva sombras y color original. Filtrado angular y por distancia.
export function pizarra(m){
 if(!m.material.map&&!m.material.userData.territorio38){
  m.material.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 vLocal32;varying vec3 vCara32;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvLocal32=position;vCara32=normal;')
   s.fragmentShader='varying vec3 vLocal32; varying vec3 vCara32;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 N=abs(vCara32);
   vec2 st=vec2(N.x>N.z?vLocal32.z:vLocal32.x,vLocal32.y)*vec2(2.6,6.);
   float fade=1.-smoothstep(.25,1.3,length(fwidth(st)));
   if(N.y>.34 && N.y<.999 && diffuseColor.b>diffuseColor.r && diffuseColor.r<.23){
    st.x+=mod(floor(st.y),2.)*.5;
    float seam=smoothstep(.04,.18,fract(st.y))*smoothstep(.01,.08,fract(st.x));
    diffuseColor.rgb*=1.+fade*(.085*fract(st.y)-.23*(1.-seam));
   }`)
  }
  m.material.customProgramCacheKey=()=>'cubierta32'
 }
 return m
}
