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
 gotas.geometry.setDrawRange(0,level?6400:2600)
 const w=Math.min(1100,Math.max(58,v*2.7))
 gotas.position.set(x,y+5,z);gotas.scale.set(w,Math.min(110,w*.6),w)
 tiempo.value=t*.001
}
