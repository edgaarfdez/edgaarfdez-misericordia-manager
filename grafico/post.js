// Cadena de imagen: escena HDR con MSAA → oclusión ambiental → reflejos en suelo mojado → destello contenido
// → exposición, mapa de tonos neutro, gradación y suavizado. Trabaja con cámara ortográfica y en perspectiva.
import * as T from 'three'
import {U,calidad} from './comun.js'
import {COMUN38} from './global.js'
const V='varying vec2 vu;void main(){vu=uv;gl_Position=vec4(position.xy,0.,1.);}'
const pase=(f,u,d={})=>new T.ShaderMaterial({vertexShader:V,fragmentShader:'varying vec2 vu;\n'+f,uniforms:u,defines:d,depthTest:false,depthWrite:false,toneMapped:false})
const POS=/* glsl */`
 uniform sampler2D prof;uniform mat4 invP;uniform float orto;uniform vec2 tam;
 vec3 posV(vec2 q){float z=texture2D(prof,q).r;vec4 p=invP*vec4(q*2.-1.,z*2.-1.,1.);return p.xyz/p.w;}
`
export function crearPost(renderer){
 const escena=new T.Scene(),cam=new T.Camera(),tri=new T.Mesh(new T.PlaneGeometry(2,2));tri.frustumCulled=false;escena.add(tri)
 let hdr,aoZ,aoA,aoB,ssr,ldr,b=[],ancho=0,alto=0,firma=''
 const invP={value:new T.Matrix4()},P={value:new T.Matrix4()},orto={value:1},tam={value:new T.Vector2()},prof={value:null}
 const t={value:null},t2={value:null},t3={value:null},t4={value:null},dirc={value:new T.Vector2()}
 const radio={value:1},fAO={value:1},exposicion={value:.7},destello={value:.03},noche={value:0},vMundo={value:new T.Matrix4()},ms={value:0},nitidez={value:.25}
 // Oclusión: 3 direcciones × 4 pasos (6×5 en Ultra) sobre el horizonte de cada píxel, media resolución
 const mAO=pase(`uniform sampler2D zeta;uniform mat4 invP;uniform float orto;uniform vec2 tam;
  vec3 posV(vec2 q){float z=texture2D(zeta,q).r;vec2 n=q*2.-1.;return vec3((vec2(invP[0][0],invP[1][1])*n+vec2(invP[3][0],invP[3][1])*orto)*(orto>.5?1.:-z),z);}
  uniform float radio;uniform float ms,fuerza;
  float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
  void main(){
   vec3 p=posV(vu);if(p.z<-2400.){gl_FragColor=vec4(1.);return;}vec2 e=1./tam;
   vec3 px=posV(vu+vec2(e.x,0.))-p,mx=p-posV(vu-vec2(e.x,0.)),py=posV(vu+vec2(0.,e.y))-p,my=p-posV(vu-vec2(0.,e.y));
   vec3 n=normalize(cross(abs(px.z)<abs(mx.z)?px:mx,abs(py.z)<abs(my.z)?py:my));
   vec3 v=orto>.5?vec3(0.,0.,1.):normalize(-p);
   float g=ign(gl_FragCoord.xy),s=0.,R=radio*(orto>.5?1.:clamp(-p.z*.06,.35,3.));
   vec4 q=vec4(R,0.,0.,0.);float esc=orto>.5?radio*.5*(1./invP[0][0]):R*.5/(-p.z*invP[0][0]);esc=min(esc,.09);
   for(int i=0;i<DIRS;i++){
    float a=(float(i)+g)*3.14159265/float(DIRS);vec2 d=vec2(cos(a),sin(a)*tam.x/tam.y);
    float h1=0.,h2=0.;
    for(int j=1;j<=PASOS;j++){
     float r=(float(j)-.5*fract(g*7.+float(i)*.37))/float(PASOS);r*=r;vec2 o=d*esc*r;
     vec3 A=posV(vu+o)-p,B=posV(vu-o)-p;float la=length(A),lb=length(B);
     h1=max(h1,(dot(A,n)/max(la,1e-4)-.06)*smoothstep(1.,.25,la/R));h2=max(h2,(dot(B,n)/max(lb,1e-4)-.06)*smoothstep(1.,.25,lb/R));
    }
    s+=max(0.,h1)+max(0.,h2);
   }
   float ao=1.-s/(2.*float(DIRS));gl_FragColor=vec4(pow(clamp(ao,0.,1.),fuerza),p.z,0.,1.);}`,{zeta:{value:null},invP,orto,tam,radio,ms,fuerza:{value:1}},{DIRS:3,PASOS:3})
 // Profundidad lineal a media resolución: la oclusión lee de aquí y no del búfer completo
 const mZ=pase(POS+'void main(){gl_FragColor=vec4(posV(vu).z,0.,0.,1.);}',{prof,invP,orto,tam})
 const mDes=pase(`uniform sampler2D t;uniform vec2 dirc;uniform float radio;
  void main(){vec2 c=texture2D(t,vu).rg;float s=c.r,w=1.;for(int i=-3;i<=3;i++){if(i==0)continue;vec2 q=texture2D(t,vu+dirc*float(i)).rg;
   float k=exp(-float(i*i)*.12)*step(abs(q.g-c.g),.35*radio+abs(c.g)*.004);s+=q.r*k;w+=k;}gl_FragColor=vec4(s/w,c.g,0.,1.);}`,{t,dirc,radio})
 // Reflejo en pantalla: solo donde el material ha marcado agua sobre el suelo (alfa < 1)
 const mSSR=pase(POS+COMUN38+`uniform sampler2D t;uniform mat4 P,vMundo;
  void main(){
   vec4 c=texture2D(t,vu);float w=clamp((1.-c.a)*2.,0.,1.);if(w<.03||c.a<.45){gl_FragColor=vec4(0.);return;}
   vec3 p=posV(vu),v=orto>.5?vec3(0.,0.,-1.):normalize(p);
   vec3 pm=(vMundo*vec4(p,1.)).xyz;vec2 rz=(texture2D(ruido38,pm.xz*.9+tiempo38*.05).rg-.5)*(.03+.05*clima38.z)*(2.-w);
   vec3 n=normalize((vec4(rz.x,1.,rz.y,0.)*vMundo).xyz),r=reflect(v,n);
   float g=ign38(gl_FragCoord.xy),L=.35;vec3 q=p+n*.05;vec4 hit=vec4(0.);
   for(int i=0;i<PASOS;i++){
    q+=r*L*(i==0?.3+.7*g:1.);L*=1.17;
    vec4 k=P*vec4(q,1.);vec2 s=k.xy/k.w*.5+.5;if(any(lessThan(s,vec2(0.)))||any(greaterThan(s,vec2(1.))))break;
    float z=posV(s).z,dz=z-q.z;
    if(dz>0.&&dz<L*2.4+.4){
     vec3 a=q-r*L,b=q;for(int j=0;j<4;j++){vec3 m=(a+b)*.5;vec4 u=P*vec4(m,1.);vec2 e=u.xy/u.w*.5+.5;if(posV(e).z>m.z)b=m;else a=m;s=e;}
     vec2 e=smoothstep(vec2(0.),vec2(.07),s)*smoothstep(vec2(0.),vec2(.07),1.-s);
     hit=vec4(min(texture2D(t,s).rgb,vec3(9.)),e.x*e.y);break;}
   }
   float F=.05+.95*pow(1.-clamp(dot(-v,n),0.,1.),5.);
   gl_FragColor=vec4(hit.rgb,hit.a*w*clamp(F*1.9+.09,0.,1.));}`,{...U,t,prof,invP,P,orto,tam,vMundo},{PASOS:18})
 const mBaja=pase(`uniform sampler2D t;uniform vec2 dirc;uniform float radio;
  void main(){vec3 s=vec3(0.);for(int x=-1;x<=1;x+=2)for(int y=-1;y<=1;y+=2)s+=min(texture2D(t,vu+vec2(x,y)*dirc*.5).rgb,vec3(14.));s*=.25;
   float l=max(s.r,max(s.g,s.b));s*=radio>.5?smoothstep(1.3,3.2,l):1.;gl_FragColor=vec4(s,1.);}`,{t,dirc,radio:ms})
 const mSube=pase(`uniform sampler2D t,t2;uniform vec2 dirc;
  void main(){vec3 s=texture2D(t,vu).rgb*4.;for(int i=0;i<4;i++){vec2 o=i==0?vec2(1.,0.):i==1?vec2(-1.,0.):i==2?vec2(0.,1.):vec2(0.,-1.);s+=texture2D(t,vu+o*dirc).rgb*2.;s+=texture2D(t,vu+vec2(o.x-o.y,o.x+o.y)*dirc).rgb;}
   gl_FragColor=vec4(s/16.*.62+texture2D(t2,vu).rgb*.5,1.);}`,{t,t2,dirc})
 const mFin=pase(`uniform sampler2D t,t2,t3,t4;uniform float exposicion,destello,noche,fAO;uniform vec2 tam;
  vec3 neutro(vec3 c){float a=.80-.04,d=.15,x=min(c.r,min(c.g,c.b)),o=x<.08?x-6.25*x*x:.04;c-=o;float p=max(c.r,max(c.g,c.b));if(p<a)return c;
   float e=1.-a,q=1.-e*e/(p+e-a);c*=q/p;float g=1.-1./(d*(p-q)+1.);return mix(c,vec3(q),g);}
  void main(){
   vec4 h=texture2D(t,vu);vec3 c=h.rgb;
   #ifdef CON_SSR
    vec4 s=texture2D(t4,vu);c=mix(c,s.rgb,s.a);
   #endif
   #ifdef CON_AO
    float ao=texture2D(t2,vu).r;float l=dot(c,vec3(.25,.6,.15))*exposicion;ao=mix(ao,1.,smoothstep(.5,1.6,l)*.45);c*=mix(vec3(1.),mix(vec3(ao),vec3(1.),c/(c+vec3(1.2))*.25),fAO);
   #endif
   #ifdef CON_DESTELLO
    c+=texture2D(t3,vu).rgb*destello;
   #endif
   c*=exposicion;
   // Visión nocturna: menos croma en lo muy oscuro, sin teñir
   float Y=dot(c,vec3(.2126,.7152,.0722));c=mix(c,vec3(Y)*vec3(.90,.98,1.14),noche*.38*(1.-smoothstep(.0,.11,Y)));
   c=neutro(c);c=pow(max(c,vec3(0.)),vec3(.965));
   vec2 q=vu-.5;c*=1.-.16*dot(q,q);
   c=mix(c*12.92,1.055*pow(max(c,vec3(1e-6)),vec3(1./2.4))-.055,step(vec3(.0031308),c));
   float d=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));c+=(d-.5)/255.;
   gl_FragColor=vec4(c,dot(c,vec3(.299,.587,.114)));}`,{t,t2,t3,t4,exposicion,destello,noche,tam,fAO})
 // Suavizado morfológico final + nitidez adaptativa: cubre brillos y texturas que el MSAA no alcanza
 const mAA=pase(`uniform sampler2D t;uniform vec2 tam;uniform float nitidez;
  void main(){vec2 e=1./tam;vec4 M=texture2D(t,vu);
   float n=texture2D(t,vu+vec2(0.,e.y)).a,s=texture2D(t,vu-vec2(0.,e.y)).a,o=texture2D(t,vu-vec2(e.x,0.)).a,x=texture2D(t,vu+vec2(e.x,0.)).a;
   float a=min(M.a,min(min(n,s),min(o,x))),b=max(M.a,max(max(n,s),max(o,x))),c=b-a;
   vec3 col=M.rgb;
   if(c>max(.045,b*.11)){
    float nw=texture2D(t,vu+vec2(-e.x,e.y)).a,ne=texture2D(t,vu+e).a,sw=texture2D(t,vu-e).a,se=texture2D(t,vu+vec2(e.x,-e.y)).a;
    vec2 d=vec2(-((nw+ne)-(sw+se)),(nw+sw)-(ne+se));float r=max((nw+ne+sw+se)*.03125,.0078);
    d=clamp(d/(min(abs(d.x),abs(d.y))+r),-6.,6.)*e;
    vec4 A=.5*(texture2D(t,vu+d*(1./3.-.5))+texture2D(t,vu+d*(2./3.-.5)));
    vec4 B=A*.5+.25*(texture2D(t,vu-d*.5)+texture2D(t,vu+d*.5));col=(B.a<a||B.a>b)?A.rgb:B.rgb;
   }else{
    vec3 m=(texture2D(t,vu+vec2(0.,e.y)).rgb+texture2D(t,vu-vec2(0.,e.y)).rgb+texture2D(t,vu+vec2(e.x,0.)).rgb+texture2D(t,vu-vec2(e.x,0.)).rgb)*.25;
    col=clamp(col+(col-m)*nitidez,0.,1.);}
   gl_FragColor=vec4(col,1.);}`,{t,tam,nitidez})
 const todos=[mZ,mAO,mDes,mSSR,mBaja,mSube,mFin,mAA]
 const rt=(w,h,o={})=>new T.WebGLRenderTarget(Math.max(1,w),Math.max(1,h),{depthBuffer:false,type:T.HalfFloatType,...o})
 function liberar(){for(const r of [hdr,aoZ,aoA,aoB,ssr,ldr,...b])r?.dispose();hdr?.depthTexture?.dispose();b=[];hdr=aoZ=aoA=aoB=ssr=ldr=null}
 function preparar(w,h){
  const q=calidad.post,ms=calidad.msaa===4&&w*h>=5e6?2:calidad.msaa??2,f=[w,h,q,calidad.nivel,ms].join();if(f===firma)return
  firma=f;liberar();ancho=w;alto=h
  hdr=rt(w,h,{depthBuffer:true,samples:ms}) // resolver cuatro muestras HDR cuesta más que sombrear media escena: dos y suavizado final salvo en Ultra
  hdr.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType)
  ldr=rt(w,h,{type:T.UnsignedByteType})
  if(q>=2){const k=.5;const o={format:T.RGFormat};aoA=rt(w*k|0,h*k|0,o);aoB=rt(w*k|0,h*k|0,o);aoZ=rt(w*k|0,h*k|0,{format:T.RedFormat,type:T.FloatType,minFilter:T.NearestFilter,magFilter:T.NearestFilter})}
  if(calidad.reflejos>=2)ssr=rt(w/2|0,h/2|0)
  if(q>=2){let x=w>>1,y=h>>1;for(let i=0;i<(q>2?6:5)&&x>8&&y>8;i++){b.push(rt(x,y));x>>=1;y>>=1}}
  mAO.defines.DIRS=q>2?5:3;mAO.defines.PASOS=q>2?5:3;mSSR.defines.PASOS=q>2?30:18;mAO.needsUpdate=mSSR.needsUpdate=true
  for(const [k,v] of [['CON_SSR',ssr],['CON_AO',aoA],['CON_DESTELLO',b.length]]){if(v)mFin.defines[k]='';else delete mFin.defines[k]}
  mFin.needsUpdate=true
 }
 const dib=(m,d)=>{tri.material=m;renderer.setRenderTarget(d);renderer.render(escena,cam)}
 function pintar(scene,camera,{exp=.7,night=0,destino=null,metros=60,escala=1}={}){
  const w=Math.round(renderer.domElement.width*escala),h=Math.round(renderer.domElement.height*escala)
  preparar(w,h)
  const tono=renderer.toneMapping,sombra=renderer.shadowMap.enabled;renderer.toneMapping=T.NoToneMapping
  renderer.setRenderTarget(hdr);renderer.render(scene,camera)
  const info={calls:renderer.info.render.calls,triangles:renderer.info.render.triangles}
  prof.value=hdr.depthTexture;invP.value.copy(camera.projectionMatrixInverse);P.value.copy(camera.projectionMatrix);orto.value=camera.isOrthographicCamera?1:0
  vMundo.value.copy(camera.matrixWorld);renderer.shadowMap.enabled=false
  if(aoA){
   tam.value.set(aoA.width,aoA.height);radio.value=camera.isOrthographicCamera?T.MathUtils.clamp(metros*.035,.9,7):1.6
   dib(mZ,aoZ);mAO.uniforms.zeta.value=aoZ.texture;mAO.uniforms.fuerza.value=1+.9*(1-T.MathUtils.smoothstep(metros,14,80)) // de cerca, molduras y escudos en sombra necesitan más contacto
   dib(mAO,aoA);t.value=aoA.texture;dirc.value.set(1/aoA.width,0);dib(mDes,aoB);t.value=aoB.texture;dirc.value.set(0,1/aoA.height);dib(mDes,aoA)
  }
  const mojado=U.clima38.value.x>.02||U.clima38.value.y>.02
  if(ssr&&mojado){tam.value.set(ssr.width,ssr.height);t.value=hdr.texture;dib(mSSR,ssr)}
  else if(ssr){renderer.setRenderTarget(ssr);renderer.setClearColor(0,0);renderer.clear()}
  if(b.length){
   let a=hdr;for(const [i,r] of b.entries()){t.value=a.texture;dirc.value.set(1/a.width,1/a.height);ms.value=i?0:1;dib(mBaja,r);a=r}
   for(let i=b.length-2;i>=0;i--){const r=b[i];t.value=b[i+1].texture;t2.value=r.texture;dirc.value.set(1/b[i+1].width,1/b[i+1].height)
    // la mezcla lee y escribe en destinos distintos: se usa el nivel auxiliar intercambiable
    const aux=(r.aux??=rt(r.width,r.height));dib(mSube,aux);b[i]=aux;aux.aux=r}
  }
  tam.value.set(w,h);t.value=hdr.texture;t2.value=aoA?.texture??null;t3.value=b[0]?.texture??null;t4.value=ssr?.texture??null
  exposicion.value=exp;noche.value=night;destello.value=.022+.05*night;fAO.value=.92
  dib(mFin,ldr)
  t.value=ldr.texture;nitidez.value=calidad.post?.20:.05;dib(mAA,destino) // el suavizado final se mantiene también en Bajo
  renderer.setRenderTarget(null);renderer.toneMapping=tono;renderer.shadowMap.enabled=sombra
  Object.assign(renderer.info.render,info)
  return info
 }
 return {pintar,liberar,get bytes(){const q=(r,n)=>r?r.width*r.height*n:0;return q(hdr,8*(1+(hdr?.samples||0))+4*(1+(hdr?.samples||0)))+q(ldr,4)+q(aoA,16)+q(ssr,8)+b.reduce((s,r)=>s+q(r,16),0)},dispose(){liberar();for(const m of todos)m.dispose()}}
}
