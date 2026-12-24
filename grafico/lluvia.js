// Lluvia: gotas finas en un volumen que sigue a la vista, iluminadas por el cielo y por los faroles cercanos.
import * as T from 'three'
import {U,calidad} from './comun.js'
import {COMUN38} from './global.js'
let malla
export function lluvia(scene,{x,y,z,v,persp,ojo,visible,reducido}){
 const c=U.clima38.value.z
 if(!visible||c<.02||v>330){if(malla)malla.visible=false;return}
 if(!malla){
  const n=9000,g=new T.InstancedBufferGeometry(),a=new Float32Array(n*4);let s=119
  const az=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)
  for(let i=0;i<a.length;i++)a[i]=az()
  g.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3])
  g.setAttribute('gota',new T.InstancedBufferAttribute(a,4));g.instanceCount=n
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,uniforms:{...U,centro:{value:new T.Vector3()},caja:{value:new T.Vector3()},grosor:{value:.004},metrosPx:{value:.03},orto38:{value:1}},
   vertexShader:COMUN38+`attribute vec4 gota;uniform vec3 centro,caja;uniform float grosor,metrosPx,orto38;varying float op;varying vec3 luz;
    void main(){
     float vel=8.2+2.4*gota.w,largo=mix(.30,.62,gota.w)*(.7+.6*clima38.z);
     vec3 dir=normalize(vec3(.16*clima38.w+.05,-1.,.10*clima38.w));
     vec3 p=vec3(gota.x,fract(gota.y-tiempo38*vel/caja.y),gota.z)*caja;p.xz+=dir.xz*(1.-p.y)*.0;
     vec3 b=centro+p-caja*.5;b.xz=centro.xz+mod(b.xz-centro.xz+dir.xz*(caja.y-p.y)+caja.xz*.5,caja.xz)-caja.xz*.5;
     vec3 cam=orto38>.5?vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]):normalize(cameraPosition-b);
     float d=orto38>.5?1.:max(.4,distance(cameraPosition,b)),px=orto38>.5?metrosPx:metrosPx*d;
     float w=max(grosor,px*.55);vec3 lado=normalize(cross(dir,cam))*w;
     vec3 q=b+lado*position.x-dir*largo*position.y;
     op=min(1.,grosor/w*1.7)*mix(.55,0.,position.y)*(orto38>.5?1.:smoothstep(.5,2.,d));
     luz=mix(horizonte38,cenit38,.3)*.62+solCol38*.02;
     vec4 cel=texelFetch(celdas38,ivec2(clamp((b.xz+ORIGEN38)/8.,vec2(0.),vec2(159.))),0);
     for(int i=0;i<2;i++){int f=int(cel[i]+.5)-1;if(f<0)break;vec4 A=texelFetch(lamparas38,ivec2(f,0),0),B=texelFetch(lamparas38,ivec2(f,1),0);vec3 L=A.xyz-b;float k=dot(L,L);luz+=B.rgb*luz38.z*max(0.,1.-k/(A.w*A.w))/(k+4.)*(B.w>1.5?.10:.38);}
     luz=min(luz,vec3(.55));
     gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`,
   fragmentShader:'varying float op;varying vec3 luz;void main(){gl_FragColor=vec4(luz,op);}'})
  malla=new T.Mesh(g,m);malla.name='Lluvia';malla.frustumCulled=false;malla.renderOrder=20;scene.add(malla)
 }
 const u=malla.material.uniforms,w=persp?30:Math.max(16,Math.min(190,v*2.1)),h=persp?16:Math.max(14,Math.min(70,v*.8))
 malla.visible=true
 u.centro.value.set(persp?ojo.x*.65+x*.35:x,(persp?ojo.y*.65+y*.35:y)+h*.25,persp?ojo.z*.65+z*.35:z);u.caja.value.set(w,h,w)
 u.orto38.value=persp?0:1;u.metrosPx.value=persp?.0009:v/innerHeight;u.grosor.value=.0042
 malla.geometry.instanceCount=Math.floor(9000*[.3,.55,.85,1][calidad.clima??calidad.nivel]*(.16+.84*c))
}
