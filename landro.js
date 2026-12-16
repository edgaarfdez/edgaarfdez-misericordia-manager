import * as T from 'three'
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
  const palette=colors.map(x=>parseInt(x,16))
  for(const [c,i,j,k] of faces){
   const a=points[i],v=points[j],w=points[k]
   // Omitir tapas de barrotes y caras interiores que no se ven en el juego.
   if(name.startsWith('Balau')&&a[1]===v[1]&&a[1]===w[1])continue
   if(name.startsWith('Bóveda')&&Math.abs(a[0]-v[0])>5&&Math.abs(a[2]-v[2])<.25&&Math.abs(a[2]-w[2])<.25)continue
   b.tri(a,v,w,palette[c])
  }
 }
 const m=masonry(b.mesh(),true);m.name='Ponte_Misericordia';return m
}
const dark={value:0},clock={value:0}
export function setTide(time,night){clock.value=time*.001;dark.value=night?1:0}
// Coordenadas ortogonales del atlas, origen E3. Máscara continua de la unión sin C3.
export function estuary(m){
 const noise=waves()
 m.material.onBeforeCompile=s=>{
  s.uniforms.ruido={value:noise}
  s.uniforms.mar=clock;s.uniforms.noche=dark
  s.vertexShader='varying vec3 localPos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocalPos=position;')
  s.fragmentShader='varying vec3 localPos;uniform float mar,noche;uniform sampler2D ruido;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
  if(localPos.y< -4.34 && localPos.y> -4.41){
   vec2 p=localPos.xz;
   vec2 d=p-vec2(-218.87468,228.39174);
   vec2 uv=vec2(dot(d,vec2(.37306,.9278))/111.65,dot(d,vec2(.9278,-.37306))/101.65);
   float edge=min(min(uv.x,uv.y),min(3.-uv.x,3.-uv.y));
   float inside14=min(edge,max(uv.x-1.,2.-uv.y));
   float fringe=texture2D(ruido,p/5100.).g;
   float mask=smoothstep(.002,.50+.32*fringe,inside14);
   if(inside14>.002){
    vec3 eye=isOrthographic?vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]):normalize(cameraPosition-localPos);
    float t=mar*.55;
    vec2 flow=vec2(p.x*.92+p.y*.38,p.y*.92-p.x*.38);
    vec3 n=texture2D(ruido,flow/vec2(690.,1230.)+vec2(.0003*t,0.)).rgb-.5;
    float big=2.*n.r+n.g;
    vec3 mid=texture2D(ruido,flow/vec2(103.,366.)+n.gb*.012+vec2(.0013*t,.0004*t)).rgb-.5;
    vec3 hi=texture2D(ruido,flow/vec2(36.,151.)+mid.rg*.009+vec2(-.002*t,.001*t)).rgb-.5;
    float w=mid.g*2.7+n.r*.55;
    float ripple=hi.r*3.1+hi.b+mid.b*.55;
    float glint=pow(max(0.,.39*ripple+.32*w),6.);
    float f=pow(1.-clamp(abs(eye.y),0.,1.),3.);
    float channel=smoothstep(12.,60.,abs(p.y-362.+.09*p.x)+big*6.);
    vec3 deep=mix(vec3(.076,.207,.185),vec3(.023,.126,.153),channel);
    vec3 sky=mix(vec3(.48,.68,.77),vec3(.026,.05,.106),noche);
    vec3 water=mix(deep*(1.-noche*.81),sky,.07+.67*f+.027*w+.033*ripple+.013*big);
    float dx=p.x+64.25;
    float shadow=(1.-smoothstep(5.,11.,abs(dx-2.)))*smoothstep(316.,328.,p.y)*(1.-smoothstep(480.,490.,p.y));
    water*=1.-shadow*.6;
    water*=1.+.11*big+.095*w;
    // Reflejo analítico de arcos y tablero sobre el plano de marea, sin otra cámara.
    float travel=(abs(dx)-3.72)/max(.001,abs(eye.x));
    float z=p.y-travel*eye.z+.16*ripple;
    float h=travel*abs(eye.y)-4.4+.12*w+.11*ripple;
    float localZ=abs(mod(z-376.35+5.94,11.88)-5.94);
    float soffit=-4.95+3.89*sqrt(max(0.,1.-pow(clamp((5.94-localZ)/4.13,0.,1.),2.)));
    float solid=step(327.,z)*step(z,484.)*step(0.,dx*eye.x)*step(0.,travel);
    float arch=solid*step(z<376.?-5.:soffit,h)*(1.-smoothstep(.15,.55,h));
    water=mix(water,vec3(.13,.109,.081)*(.74+.14*ripple)*(1.-noche*.87),arch*.78);
    float caustic=(1.-smoothstep(.0,.13,abs(abs(dx)-5.66+.07*w)))*step(localZ,1.95)*step(385.,p.y)*step(p.y,478.);
    water+=vec3(.26,.32,.32)*(glint+.2*caustic)*(1.-noche*.88);
    water+=noche*vec3(.89,.43,.105)*pow(max(0.,cos((z-411.)*.2094)),95.)*solid*step(.4,h)*step(h,6.)*(.25+.12*ripple);
    // En el perímetro se funden primero la profundidad y luego las pequeñas ondas.
    float soft=smoothstep(.002,.18+.21*fringe,inside14);
    vec3 inherited=outgoingLight*(1.+soft*(.11*big+.115*w+.136*ripple));
    outgoingLight=mix(inherited,water,mask);
   }
  }
  #include <opaque_fragment>`)
 }
 m.material.customProgramCacheKey=()=>'landro14'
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
function waves(){
 let n=7281
 const pixels=new Uint8Array(256*256*4)
 for(let i=0;i<pixels.length;i++)pixels[i]=(n=(Math.imul(n,1664525)+1013904223)>>>0)>>>24
 const tex=new T.DataTexture(pixels,256,256);tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipMapLinearFilter
 tex.generateMipmaps=true;tex.needsUpdate=true
 return tex
}
