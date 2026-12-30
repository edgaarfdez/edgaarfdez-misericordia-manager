// Matriz de texturas PBR generada en la tarjeta gráfica al arrancar. Sin fotografías ni descargas:
// 16 materiales con color relativo + altura (A) y normal + rugosidad + oclusión (B), con mipmaps y sin costura.
import * as T from 'three'
import {CAPAS} from './capas.mjs'
import {U} from './comun.js'
const RUIDO=/* glsl */`
 uint h32(uvec2 p){p=1103515245U*((p>>1U)^(p.yx));uint n=1103515245U*(p.x^(p.y>>3U));return n^(n>>16);}
 float azar(vec2 p,float s){return float(h32(uvec2(ivec2(p)+ivec2(4096))+uvec2(uint(s*131.)))&0xffffffU)/16777215.;}
 float vr(vec2 p,float n,float s){ // ruido de valor periódico, n celdas por repetición
  p*=n;vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
  #define Q(a,b) azar(mod(i+vec2(a,b),n),s)
  return mix(mix(Q(0,0),Q(1,0),f.x),mix(Q(0,1),Q(1,1),f.x),f.y);}
 float vr2(vec2 p,vec2 n,float s){p*=n;vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  #define Q2(a,b) azar(mod(i+vec2(a,b),n),s)
  return mix(mix(Q2(0,0),Q2(1,0),f.x),mix(Q2(0,1),Q2(1,1),f.x),f.y);}
 float fbm(vec2 p,float n,float s){float a=.5,r=0.;for(int i=0;i<5;i++){r+=a*vr(p,n,s+float(i)*7.);n*=2.;a*=.5;}return r/.96875;}
 vec3 celdas(vec2 p,vec2 n,float s,float des){ // F1, F2, id
  p*=n;vec2 i=floor(p),f=fract(p);float a=9.,b=9.,id=0.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),c=mod(i+g,n);
   vec2 o=g+.5+des*(vec2(azar(c,s),azar(c,s+3.))-.5)-f;float d=dot(o,o);
   if(d<a){b=a;a=d;id=azar(c,s+9.);}else if(d<b)b=d;}
  return vec3(sqrt(a),sqrt(b),id);}
`
const MATERIAL=/* glsl */`
 // Aparejo: devuelve distancia a la junta (m), identidad de la pieza y coordenada local
 vec4 aparejo(vec2 m,vec2 per,float hilada,float largo,float irreg,float s,out vec2 loc){
  float nf=floor(per.y/hilada+.5),fila=floor(m.y/hilada),fy=m.y-fila*hilada,f=mod(fila,nf);
  float nc=floor(per.x/largo+.5),x=m.x+largo*(.5*mod(f,2.)+irreg*.35*(azar(vec2(f,3.),s)-.5));
  float c=floor(x/largo);
  float a=largo*(c+irreg*.42*(azar(vec2(mod(c,nc),f),s+1.)-.5)),b=largo*(c+1.+irreg*.42*(azar(vec2(mod(c+1.,nc),f),s+1.)-.5));
  if(x<a){b=a;c-=1.;a=largo*(c+irreg*.42*(azar(vec2(mod(c,nc),f),s+1.)-.5));}
  else if(x>=b){a=b;c+=1.;b=largo*(c+1.+irreg*.42*(azar(vec2(mod(c+1.,nc),f),s+1.)-.5));}
  loc=vec2((x-a)/(b-a),fy/hilada);
  float d=min(min(x-a,b-x),min(fy,hilada-fy));
  return vec4(d,azar(vec2(mod(c,nc),f),s+2.),azar(vec2(mod(c,nc),f),s+5.),b-a);}
 vec3 granito(vec2 u,float k,float s){ // feldespato claro, cuarzo gris, mica negra
  // 0.44: el grano medía entre 1 y 2 cm y a pie de calle parecían gusanos. Ahora ronda los 6 mm, lo más fino que resuelve la matriz.
  k=floor(k*2.3+.5);float g=vr(u,k*96.,s),q=vr(u,k*150.,s+2.),m=vr(u,k*128.,s+4.),nube=vr(u,floor(k*9.),s+6.);
  vec3 c=vec3(1.)+.12*(g-.5)+.10*(nube-.5);
  c=mix(c,vec3(.82,.82,.84),smoothstep(.60,.8,q)*.42);
  c=mix(c,vec3(1.13,1.11,1.06),smoothstep(.66,.84,g)*.42);
  c=mix(c,vec3(.50,.49,.49),smoothstep(.76,.88,m)*.52);return c;}
 void material(int capa,vec2 u,out vec3 c,out float h,out float r){
  float P=periodos[capa];vec2 m=u*P,loc;c=vec3(1.);h=.5;r=0.;
  float n0=fbm(u,4.,1.),n1=fbm(u,16.,2.),fino=vr(u,floor(P*170.),3.);
  if(capa==0){ // revoco a llana: aguas suaves, poro y fisura capilar
   float llana=fbm(u+.03*vec2(n1,n0),9.,4.),poro=smoothstep(.80,.95,vr(u,P*150.,5.));
   vec3 g=celdas(u+.05*vec2(fbm(u,7.,6.),fbm(u,7.,8.)),vec2(3.),7.,.9);
   float fis=(1.-smoothstep(.0,.004,g.y-g.x))*smoothstep(.60,.76,n0);   // 0.44: fisura solo en zonas sueltas, no en todos los paños
   h=.5+.34*(llana-.5)+.10*(fino-.5)-.08*poro-.18*fis;
   c=vec3(1.)+.08*(llana-.5)+.07*(n0-.5)-.05*poro-vec3(.15,.155,.165)*fis;r=.06*(llana-.5);
  }else if(capa==1){ // sillería: hiladas de 0,40 m, sillar abujardado y junta rehundida
   vec4 a=aparejo(m,vec2(P),.4,.8,1.,11.,loc);float bor=a.x+.006*(vr(u,120.,12.)-.5);
   float j=smoothstep(.004,.016,bor),bis=smoothstep(.0,.045,bor);
   vec3 g=granito(u,P*.55,13.);float ond=fbm(u,20.,14.);
   h=.26+j*(.28+.22*bis+.10*(a.z-.5)+.22*(ond-.5)+.12*(fino-.5));
   float tono=.84+.30*a.y;vec3 t=mix(vec3(1.05,.99,.90),vec3(.95,.98,1.02),a.z);
   c=mix(vec3(.76,.73,.67)*(1.+.2*(n1-.5)),g*tono*t*(1.+.16*(n0-.5)),j);
   c*=1.-.14*smoothstep(.6,.8,fbm(u,6.,15.));r=mix(.08,-.02,j)+.1*(ond-.5);
  }else if(capa==2){ // granito labrado fino
   vec3 g=granito(u,P*.6,17.);h=.5+.22*(fbm(u,24.,18.)-.5)+.24*(fino-.5);
   c=g*(1.+.12*(n0-.5));r=.12*(n1-.5);
  }else if(capa==3){ // pizarra: hiladas de 0,16 m, borde inferior levantado y tono por pieza
   vec4 a=aparejo(m,vec2(P),.16,.2,1.,21.,loc);float bor=smoothstep(.001,.007,a.x);
   float sol=1.-loc.y;h=.18+.52*sol*bor+.12*(a.z-.5)+.12*(vr2(u,vec2(60.,20.),22.)-.5);
   float lam=vr2(u+.02*n1,vec2(24.,150.),23.);
   c=vec3(1.)*(.74+.5*a.y)*mix(vec3(.94,.99,1.08),vec3(1.08,1.,.93),a.z);
   c*=mix(.42,1.,bor)*(.93+.14*lam);c=mix(c,vec3(1.05,1.06,.78),.30*smoothstep(.70,.84,fbm(u,12.,24.)));r=-.14*a.z+.16*(lam-.5);
  }else if(capa==4){ // teja curva: canal y cobija
   float nx=P/.2,ny=P/.4,x=u.x*nx,f=floor(x),fx=fract(x),y=u.y*ny+.06*azar(vec2(f,1.),31.),fy=fract(y),id=azar(vec2(f,mod(floor(y),ny)),32.);
   float cob=mod(f,2.),arco=sqrt(max(0.,1.-pow(2.*fx-1.,2.)));
   h=cob>.5?.42+.5*arco:.40-.32*arco;h+=.10*(1.-fy)*step(.5,cob)-.10*smoothstep(.93,1.,fy);
   c=vec3(1.)*(.72+.5*id)*mix(vec3(1.08,.96,.88),vec3(.9,.98,1.05),azar(vec2(f,mod(floor(y),ny)),34.));
   c*=.86+.2*n1;c=mix(c,vec3(.62,.70,.45),.4*smoothstep(.62,.80,fbm(u,10.,35.)));c*=mix(.5,1.,smoothstep(.0,.14,min(fx,1.-fx)));r=.05;
  }else if(capa==5){ // asfalto: árido visto, bacheado y fisuras selladas
   vec3 g=celdas(u,vec2(P*78.),41.,.95);float ar=1.-smoothstep(.18,.62,g.x);
   // 0.46: árido suelto claro y oscuro sobre mástico fino. El relieve ya no sigue las manchas grandes, que de cerca parecían cuero.
   float a2=vr(u,floor(P*118.),47.),sal=smoothstep(.70,.86,a2),pim=smoothstep(.30,.14,a2);
   h=.34+.30*ar*(.45+.75*g.z)+.16*(a2-.5)+.05*(n0-.5);
   c=vec3(.82+.34*g.z*ar)+.09*(n1-.5)+.24*sal*vec3(1.02,1.,.96)-.20*pim+.10*(fino-.5);c*=1.+.14*(fbm(u,5.,42.)-.5);
   vec3 k=celdas(u+.06*vec2(fbm(u,6.,43.),fbm(u,6.,44.)),vec2(2.),45.,1.);
   float fis=(1.-smoothstep(.0,.007,k.y-k.x))*smoothstep(.57,.68,fbm(u,4.,46.));
   c*=1.-.42*fis;h-=.20*fis;r=-.10*ar*g.z-.05*sal;
  }else if(capa==6){ // losa de granito 0,90 × 0,60 a junta corrida
   vec4 a=aparejo(m,vec2(P),.6,.9,.55,51.,loc);float bor=a.x+.004*(vr(u,150.,52.)-.5),j=smoothstep(.003,.011,bor);
   vec3 g=granito(u,P*.55,53.);h=.14+j*(.55+.05*smoothstep(0.,.03,bor)+.10*(a.z-.5)+.10*(n1-.5)+.12*(fino-.5));
   c=mix(vec3(.56,.54,.49),g*(.87+.25*a.y)*mix(vec3(1.03,1.,.95),vec3(.97,.99,1.02),a.z),j);
   c*=1.-.10*smoothstep(.58,.8,fbm(u,7.,54.));r=mix(.08,-.05*a.z,j);
  }else if(capa==7){ // adoquín 0,20 × 0,125
   vec4 a=aparejo(m,vec2(P),.125,.2,.8,61.,loc);float bor=a.x+.006*(vr(u,60.,62.)-.5),j=smoothstep(.002,.016,bor);
   float com=smoothstep(.0,.05,bor);h=.10+j*(.34+.40*com+.14*(a.z-.5)+.12*(fino-.5));
   c=mix(vec3(.44,.42,.37),granito(u,P*.6,63.)*(.80+.38*a.y),j);r=mix(.08,-.08,j);
  }else if(capa==8){ // césped: mata sobre mata
   float br=vr2(u+.02*vec2(n1,n0),vec2(P*85.,P*42.),71.),b2=vr2(u.yx+.02*n1,vec2(P*70.,P*46.),72.),mt=fbm(u,12.,73.);
   h=.22+.42*max(br,b2)*(.6+.6*mt)+.2*(mt-.5);
   c=mix(vec3(.62,.70,.52),vec3(1.20,1.18,1.02),smoothstep(.2,.9,h+.15*(br-.5)));c*=.90+.24*mt;
   c=mix(c,vec3(1.32,1.16,.74),.34*smoothstep(.62,.82,fbm(u,8.,74.)));r=0.;
  }else if(capa==9){ // tierra apisonada con grava
   vec3 g=celdas(u,vec2(P*34.),81.,.95);float ch=(1.-smoothstep(.12,.42,g.x))*step(.62,g.z);
   h=.4+.34*(n1-.5)+.34*ch+.12*(fino-.5);c=vec3(1.)+.26*(n0-.5)+.14*(n1-.5)+.10*(fino-.5);
   c=mix(c,vec3(1.18,1.15,1.10)*(.7+.55*g.z),ch*.7);r=0.;
  }else if(capa==10){ // hormigón: tabla de encofrado, coquera y escorrentía
   float t=floor(m.y/.425),d=fract(m.y/.425);float jn=smoothstep(.0,.02,min(d,1.-d));
   float coq=smoothstep(.84,.93,vr(u,P*40.,91.));h=.5+.06*(azar(vec2(mod(t,8.),1.),92.)-.5)+.14*(n1-.5)-.3*coq-.10*(1.-jn)+.08*(fino-.5);
   c=vec3(1.)+.15*(n0-.5)+.10*(n1-.5)+.05*(azar(vec2(mod(t,8.),1.),93.)-.5)-.2*coq;c*=mix(.86,1.,jn);r=.08*(n1-.5);
  }else if(capa==11){ // madera: tabla de 0,12 m con veta
   float nt=P/.12,x=u.x*nt,t=floor(x),fx=fract(x),id=azar(vec2(t,2.),101.);
   float vet=vr2(u+vec2(.012*fbm(u,6.,102.),id),vec2(120.,5.),103.),an=.5+.5*sin(60.*(u.x*1.2+.05*fbm(u*vec2(1.,1.),3.,104.)+id));
   float j=smoothstep(.0,.05,min(fx,1.-fx));h=.2+j*(.5+.18*vet+.08*an);
   c=vec3(1.)*(.84+.28*id)*(.80+.34*vet+.08*an)*mix(.42,1.,j);r=.14*(vet-.5);
  }else if(capa==12){ // mampostería irregular con mortero
   vec3 g=celdas(u+.03*vec2(fbm(u,9.,111.),fbm(u,9.,112.)),vec2(P/.40,P/.27),113.,.86);float d=g.y-g.x,j=smoothstep(.04,.15,d);
   h=.10+j*(.34+.34*smoothstep(.1,.5,d)+.2*(fbm(u,22.,114.)-.5)+.14*(g.z-.5));
   c=mix(vec3(.72,.69,.62)*(.9+.3*n1),granito(u,P*.5,115.)*(.74+.46*g.z)*mix(vec3(1.10,.99,.86),vec3(.93,.98,1.03),fract(g.z*7.)),j);r=.05;
  }else if(capa==13){ // metal pintado
   h=.5+.12*(n1-.5)+.06*(fino-.5);c=vec3(1.)+.10*(n0-.5)-vec3(.05,.12,.17)*smoothstep(.70,.86,fbm(u,14.,121.));r=.34*smoothstep(.60,.85,fbm(u,14.,121.));
  }else if(capa==14){ // ladrillo 0,25 × 0,07
   vec4 a=aparejo(m,vec2(P),.07692,.25,.25,131.,loc);float j=smoothstep(.003,.009,a.x);
   h=.15+j*(.55+.14*(a.z-.5)+.12*(fino-.5));c=mix(vec3(1.18,1.2,1.2)*(.8+.2*n1),vec3(1.)*(.76+.46*a.y)*mix(vec3(1.06,.96,.92),vec3(.92,1.,1.04),a.z),j);r=.04;
  }else if(capa==16){ // losa de granito gris, hiladas de 0,60 atravesadas a la calle
   vec4 a=aparejo(m,vec2(P),.6,1.,.5,151.,loc);float bor=a.x+.004*(vr(u,140.,152.)-.5),j=smoothstep(.003,.012,bor);
   vec3 g=granito(u,P*.6,153.);h=.12+j*(.56+.05*smoothstep(0.,.04,bor)+.14*(a.z-.5)+.08*(n1-.5)+.12*(fino-.5));
   c=mix(vec3(.50,.49,.45),g*(.84+.30*a.y)*mix(vec3(1.03,1.,.96),vec3(.97,.99,1.03),a.z),j);
   c*=1.-.16*smoothstep(.56,.8,fbm(u,6.,154.));r=mix(.08,-.04*a.z,j);
  }else if(capa==17){ // baldosa bicolor a rompejunta
   vec4 a=aparejo(m,vec2(P),.4,.6,.0,161.,loc);float j=smoothstep(.002,.008,a.x);
   vec3 t=a.y>.56?vec3(1.10,.97,.90):vec3(.97,1.,1.);
   h=.2+j*(.5+.08*(a.z-.5)+.12*(fino-.5));c=mix(vec3(.60,.58,.55),t*(.88+.22*a.z)*(1.+.16*(vr(u,P*90.,162.)-.5)),j);
   c*=1.-.12*smoothstep(.56,.8,fbm(u,7.,163.));r=.03;
  }else if(capa==18){ // baldosa hidráulica de cuatro pastillas
   vec2 q=m/.2,f=fract(q),i=mod(floor(q),floor(P/.2+.5)),b=min(f,1.-f)*.2;float d=min(b.x,b.y),id=azar(i,171.);
   vec2 f2=fract(q*2.),b2=min(f2,1.-f2)*.1;float d2=min(b2.x,b2.y),j=smoothstep(.001,.005,d),k=smoothstep(.002,.012,d2);
   h=.2+j*(.28+.34*k+.08*(id-.5));c=vec3(1.)*(.86+.24*id)*mix(.62,1.,j)*mix(.82,1.,k)*(1.+.14*(fino-.5));
   c*=1.-.18*smoothstep(.54,.8,fbm(u,5.,172.));r=.02;
  }else{ // corteza
   float s=vr2(u+vec2(.05*fbm(u,8.,141.),0.),vec2(22.,5.),142.),p=vr2(u,vec2(44.,10.),143.);
   h=.2+.6*smoothstep(.2,.8,.65*s+.35*p);c=vec3(.66+.62*h)*mix(vec3(1.),vec3(.86,1.06,.78),.4*smoothstep(.55,.8,n0));r=0.;
  }
  h=clamp(h,0.,1.);
 }
`
const vert='out vec2 vu;void main(){vu=uv;gl_Position=vec4(position.xy,0.,1.);}'
function material(fragment,uniforms){
 return new T.ShaderMaterial({glslVersion:T.GLSL3,depthTest:false,depthWrite:false,uniforms,vertexShader:vert,
  fragmentShader:'precision highp float;precision highp int;precision highp sampler2DArray;in vec2 vu;out vec4 sal;uniform int capa;uniform float periodos['+CAPAS.length+'],relieves['+CAPAS.length+'],rugos['+CAPAS.length+'];\n'+fragment})
}
const objetivo=(n,capas)=>{
 const t=new T.WebGLArrayRenderTarget(n,n,capas,{depthBuffer:false,format:T.RGBAFormat,type:T.UnsignedByteType})
 Object.assign(t.texture,{wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,anisotropy:ANISO,generateMipmaps:false,colorSpace:T.NoColorSpace})
 return t
}
let actual,ANISO=4
export const TAMANOS=[256,512,512,1024]
export function hornearTexturas(renderer,nivel=2){
 const n=TAMANOS[nivel],t0=performance.now();ANISO=[1,2,4,8][nivel]
 if(actual?.n===n)return actual
 const A=objetivo(n,CAPAS.length),B=objetivo(n,CAPAS.length)
 const comunes={capa:{value:0},periodos:{value:CAPAS.map(c=>c.periodo)},relieves:{value:CAPAS.map(c=>c.normal)},rugos:{value:CAPAS.map(c=>c.rug)}}
 // El color relativo se guarda a la mitad: 0,5 equivale a no modificar el color documentado.
 const mA=material(RUIDO+MATERIAL+'void main(){vec3 c;float h,r;material(capa,vu,c,h,r);sal=vec4(clamp(c*.5,0.,1.),h);}',comunes)
 const mB=material('uniform sampler2DArray alt;uniform float paso;'+`
  float H(vec2 d){return textureLod(alt,vec3(vu+d,float(capa)),0.).a;}
  void main(){vec4 q0=textureLod(alt,vec3(vu,float(capa)),0.);float r=.22*(.5-q0.a)+.12*(.5-dot(q0.rgb,vec3(.333)));
   float e=paso,k=relieves[capa]*.045/(periodos[capa]*2.*e);
   vec2 g=vec2(H(vec2(e,0.))-H(vec2(-e,0.)),H(vec2(0.,e))-H(vec2(0.,-e)))*k*.32;
   vec3 N=normalize(vec3(-g,1.));
   float m=0.;for(int i=0;i<12;i++){float a=float(i)*2.39996,q=(1.+float(i))*.0018*2.4/periodos[capa];m+=max(0.,H(q*vec2(cos(a),sin(a)))-H(vec2(0.)));}
   sal=vec4(N.xy*.5+.5,clamp(rugos[capa]+r,.04,1.),clamp(1.-m*.30*relieves[capa],.25,1.));}`,{...comunes,alt:{value:A.texture},paso:{value:1/n}})
 const escena=new T.Scene(),cam=new T.Camera(),tri=new T.Mesh(new T.PlaneGeometry(2,2),mA);tri.frustumCulled=false;escena.add(tri)
 const previo=renderer.getRenderTarget(),tono=renderer.toneMapping,limpia=renderer.autoClear;renderer.toneMapping=T.NoToneMapping
 for(const [t,m] of [[A,mA],[B,mB]]){
  tri.material=m
  for(let i=0;i<CAPAS.length;i++){
   comunes.capa.value=i;t.texture.generateMipmaps=i===CAPAS.length-1
   renderer.setRenderTarget(t,i);renderer.render(escena,cam)
  }
 }
 // Media de cada capa: se usa para que la textura no cambie el color medio de ninguna fachada.
 const nm=Math.round(Math.log2(n)),pix=new Uint8Array(16),medias=[]
 const mM=material('uniform sampler2DArray alt;void main(){int c=int(gl_FragCoord.x);sal=vec4(textureLod(alt,vec3(.5,.5,float(c)),float(textureSize(alt,0).x>0?'+nm+':0)).rgb,1.);}',{...comunes,alt:{value:A.texture}})
 const rm=new T.WebGLRenderTarget(CAPAS.length,1,{depthBuffer:false}),px=new Uint8Array(CAPAS.length*4)
 tri.material=mM;renderer.setRenderTarget(rm);renderer.render(escena,cam);renderer.readRenderTargetPixels(rm,0,0,CAPAS.length,1,px)
 for(let i=0;i<CAPAS.length;i++)medias.push(new T.Vector3(px[i*4],px[i*4+1],px[i*4+2]).divideScalar(255).max(new T.Vector3(.05,.05,.05)))
 renderer.setRenderTarget(previo);renderer.toneMapping=tono;renderer.autoClear=limpia
 for(const m of [mA,mB,mM])m.dispose();tri.geometry.dispose();rm.dispose()
 actual?.A.dispose();actual?.B.dispose()
 U.texA38.value=A.texture;U.texB38.value=B.texture
 medias38.value=medias
 return actual={n,A,B,medias,ms:performance.now()-t0,bytes:Math.round(n*n*4*CAPAS.length*2*4/3)}
}
export const medias38={value:CAPAS.map(()=>new T.Vector3(.5,.5,.5))}
export const texturasActuales=()=>actual
// Ruido de valor repetible 256², cuatro octavas independientes. Un único acceso da cuatro escalas.
export function ruidoBase(){
 const n=256,a=new Uint8Array(n*n*4);let s=90121
 const azar=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)
 for(const [canal,cel] of [[0,8],[1,16],[2,32],[3,64]]){
  const oct=[1,2,4].map(k=>{const m=Math.min(n,cel*k);return {m,v:Float32Array.from({length:m*m},azar),p:1/k}})
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   let t=0,w=0
   for(const {m,v,p} of oct){
    const u=x*m/n,q=y*m/n,i=Math.floor(u),j=Math.floor(q);let fx=u-i,fy=q-j;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy)
    const g=(a,b)=>v[((j+b)%m)*m+(i+a)%m]
    t+=p*((g(0,0)*(1-fx)+g(1,0)*fx)*(1-fy)+(g(0,1)*(1-fx)+g(1,1)*fx)*fy);w+=p
   }
   a[(y*n+x)*4+canal]=Math.max(0,Math.min(255,255*(.5+1.35*(t/w-.5))))
  }
 }
 const t=new T.DataTexture(a,n,n);Object.assign(t,{wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,magFilter:T.LinearFilter,minFilter:T.LinearMipmapLinearFilter,generateMipmaps:true,needsUpdate:true})
 return U.ruido38.value=t
}
