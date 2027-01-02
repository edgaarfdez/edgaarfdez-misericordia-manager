// Colisión a escala humana calculada sobre la geometría que se está dibujando: lo que se ve es lo que frena.
// El territorio cercano se reparte en bloques de 16 m con celdas de 2 m. Se consulta el suelo pisable, los
// obstáculos a la altura del cuerpo y los rayos de la cámara. No toca la red peatonal ni la simulación.
import * as T from 'three'
export const BLOQUE=16,CELDA=2,N=BLOQUE/CELDA
export const ESCALON=.42            // desnivel que se sube andando
const FUERA=/landro|agua|contacto|cielo|lluvia|reflejo|marca_|puntos_de_control|letrero|rotulo/i
export function crearColision(scene,{fuera=()=>[]}={}){
 const bloques=new Map(),caja=new T.Box3(),v=new T.Vector3(),cache=new WeakMap();let revision=0,censo=0;let mallas=[],turno=0
 // Mallas sólidas visibles. Los personajes, el agua y los planos transparentes no cuentan.
 function censar(){
  scene.updateWorldMatrix(true,false)
  const lista=[],excluidos=new Set(fuera().filter(Boolean))
  const baja=o=>{
   if(!o.visible||excluidos.has(o)||o.userData.noColision)return
   o.updateWorldMatrix(false,false)
   if(o.isMesh&&!o.isInstancedMesh&&!o.isSkinnedMesh&&o.geometry?.attributes.position&&!FUERA.test(o.name)){
    const m=o.material
    if(!(m&&!Array.isArray(m)&&m.transparent&&m.opacity<.6)&&!(m?.isShaderMaterial)){
     let c=cache.get(o)
     const g=o.geometry,p=g.attributes.position,version=p.version??p.data?.version
     const cambia=!c||c.g!==g||c.p!==p||c.version!==version
     if(cambia||!c.m.equals(o.matrixWorld)||c.index!==g.index||c.iv!==g.index?.version){
      if(!g.boundingBox||cambia&&c?.g===g)g.computeBoundingBox()
      c={g,p,version,index:g.index,iv:g.index?.version,m:o.matrixWorld.clone(),
       b:g.boundingBox.clone().applyMatrix4(o.matrixWorld),revision:++revision}
      c.entrada=[o,c.b,c.revision];cache.set(o,c)
     }
     lista.push(c.entrada)
    }
   }
   for(const h of o.children)baja(h)
  }
  for(const h of scene.children)baja(h)
  // También invalidar al ocultar, quitar o reordenar una malla ya conocida.
  if(lista.length!==mallas.length||lista.some((e,i)=>e!==mallas[i]))censo++
  mallas=lista
 }
 const tocan=(i,j)=>{const x=i*BLOQUE,z=j*BLOQUE;return mallas.filter(([,b])=>b.max.x>=x&&b.min.x<=x+BLOQUE&&b.max.z>=z&&b.min.z<=z+BLOQUE)}
 const firma=l=>{let s=l.length+'';for(const [,,id] of l)s+='|'+id;return s}
 // Temporal común. Cada bloque conserva únicamente una copia del tramo usado.
 let tris=new Float32Array(9216)
 function construir(i,j,l){
  const x0=i*BLOQUE,z0=j*BLOQUE,x1=x0+BLOQUE,z1=z0+BLOQUE,sin=[];let usados=0
  for(const [o] of l){
   const desde=usados,p=o.geometry.attributes.position,A=p.array,simple=p.isBufferAttribute&&A instanceof Float32Array&&p.itemSize===3,M=o.matrixWorld,id=esIdentidad(M),sect=o.userData.sectores
   const ind=o.geometry.index
   const toma=(a,b,c)=>{
    let ax,ay,az,bx,by,bz,cx,cy,cz
    if(simple){a*=3;b*=3;c*=3;ax=A[a];ay=A[a+1];az=A[a+2];bx=A[b];by=A[b+1];bz=A[b+2];cx=A[c];cy=A[c+1];cz=A[c+2]}
    else{v.fromBufferAttribute(p,a);ax=v.x;ay=v.y;az=v.z;v.fromBufferAttribute(p,b);bx=v.x;by=v.y;bz=v.z;v.fromBufferAttribute(p,c);cx=v.x;cy=v.y;cz=v.z}
    if(!id){v.set(ax,ay,az).applyMatrix4(M);ax=v.x;ay=v.y;az=v.z;v.set(bx,by,bz).applyMatrix4(M);bx=v.x;by=v.y;bz=v.z;v.set(cx,cy,cz).applyMatrix4(M);cx=v.x;cy=v.y;cz=v.z}
    if(Math.max(ax,bx,cx)<x0||Math.min(ax,bx,cx)>x1||Math.max(az,bz,cz)<z0||Math.min(az,bz,cz)>z1)return
    if(usados===tris.length){
     const mayor=new Float32Array(usados*2)
     mayor.set(tris);tris=mayor
    }
    tris[usados++]=ax;tris[usados++]=ay;tris[usados++]=az
    tris[usados++]=bx;tris[usados++]=by;tris[usados++]=bz
    tris[usados++]=cx;tris[usados++]=cy;tris[usados++]=cz
   }
   if(sect){const I=ind.array;for(const s of sect)if(id?s.bounds.max.x>=x0&&s.bounds.min.x<=x1&&s.bounds.max.z>=z0&&s.bounds.min.z<=z1:true)for(let k=s.inicio,f=k+s.cuenta;k<f;k+=3)toma(I[k],I[k+1],I[k+2])}
   else if(ind)for(let k=0;k+2<ind.count;k+=3)toma(ind.getX(k),ind.getX(k+1),ind.getX(k+2))
   else for(let k=0;k+2<p.count;k+=3)toma(k,k+1,k+2)
   if(o.userData.sinCamara&&usados>desde)sin.push([desde/9,usados/9])   // frena el cuerpo pero no la cámara
  }
  const t=tris.slice(0,usados),n=t.length/9,ny=new Float32Array(n),fino=new Uint8Array(n),celdas=Array.from({length:N*N},()=>[])
  if(tris.length>36864)tris=new Float32Array(9216)
  for(let k=0;k<n;k++){
   const q=k*9,ux=t[q+3]-t[q],uy=t[q+4]-t[q+1],uz=t[q+5]-t[q+2],wx=t[q+6]-t[q],wy=t[q+7]-t[q+1],wz=t[q+8]-t[q+2]
   const nx=uy*wz-uz*wy,yy=uz*wx-ux*wz,nz=ux*wy-uy*wx,L=Math.hypot(nx,yy,nz);if(L<1e-9){ny[k]=0;fino[k]=1;continue}
   ny[k]=Math.abs(yy)/L
   const lado=Math.max(Math.hypot(ux,uy,uz),Math.hypot(wx,wy,wz),Math.hypot(ux-wx,uy-wy,uz-wz));fino[k]=L/lado<.16?1:0 // barrotes, molduras y tubos no estorban a la cámara
   const a0=Math.max(0,Math.floor((Math.min(t[q],t[q+3],t[q+6])-x0-.02)/CELDA)),a1=Math.min(N-1,Math.floor((Math.max(t[q],t[q+3],t[q+6])-x0+.02)/CELDA)),b0=Math.max(0,Math.floor((Math.min(t[q+2],t[q+5],t[q+8])-z0-.02)/CELDA)),b1=Math.min(N-1,Math.floor((Math.max(t[q+2],t[q+5],t[q+8])-z0+.02)/CELDA))
   for(let b=b0;b<=b1;b++)for(let a=a0;a<=a1;a++)celdas[b*N+a].push(k)
  }
  for(const [a,b] of sin)fino.fill(1,a,b)
  const Indice=n<=65536?Uint16Array:Uint32Array
  return {t,ny,fino,celdas:celdas.map(c=>Indice.from(c)),n}
 }
 const clave=(i,j)=>i+','+j
 // Prepara los bloques alrededor de (x,z). Con prisa=true los termina todos; si no, uno por llamada.
 let ultimoI,ultimoJ,completa=-1
 function preparar(x,z,prisa=false,dx=0,dz=0){
  if(prisa||turno++%24===0)censar()
  const ci=Math.floor(x/BLOQUE),cj=Math.floor(z/BLOQUE)
  // Solo omitir trabajo tras validar los nueve bloques de la misma revisión.
  if(ci===ultimoI&&cj===ultimoJ&&completa===censo)return
  completa=-1
  const pend=[]
  for(let j=cj-1;j<=cj+1;j++)for(let i=ci-1;i<=ci+1;i++){
   const cx=(i+.5)*BLOQUE-x,cz=(j+.5)*BLOQUE-z;pend.push([Math.hypot(cx-dx*8,cz-dz*8),i,j])
  }
  pend.sort((a,b)=>a[0]-b[0])
  for(const [,i,j] of pend){
   const k=clave(i,j),b=bloques.get(k)
   if(b){bloques.delete(k);bloques.set(k,b)}
   if(b?.censo===censo)continue
   const l=tocan(i,j),f=firma(l)
   if(b?.f===f){b.censo=censo;continue}
   bloques.set(k,{...construir(i,j,l),f,censo})
   if(!prisa){while(bloques.size>30)bloques.delete(bloques.keys().next().value);return}
  }
  ultimoI=ci;ultimoJ=cj;completa=censo
  while(bloques.size>30)bloques.delete(bloques.keys().next().value)
 }
 const celda=(x,z)=>{const b=bloques.get(clave(Math.floor(x/BLOQUE),Math.floor(z/BLOQUE)));if(!b)return null;const a=Math.floor((x-Math.floor(x/BLOQUE)*BLOQUE)/CELDA),c=Math.floor((z-Math.floor(z/BLOQUE)*BLOQUE)/CELDA);return [b,b.celdas[Math.min(N-1,c)*N+Math.min(N-1,a)]]}
 // Cota pisable más alta que no supere yMax. null = aún sin geometría o sin suelo.
 function suelo(x,z,yMax){
  const q=celda(x,z);if(!q)return null
  const [{t,ny},c]=q;let r=null
  for(const k of c){
   if(ny[k]<.42)continue
   const o=k*9,ax=t[o],az=t[o+2],bx=t[o+3],bz=t[o+5],cx=t[o+6],cz=t[o+8],d=(bz-cz)*(ax-cx)+(cx-bx)*(az-cz)
   const u=((bz-cz)*(x-cx)+(cx-bx)*(z-cz))/d,w=((cz-az)*(x-cx)+(ax-cx)*(z-cz))/d
   if(u<-1e-4||w<-1e-4||u+w>1.0001)continue
   const y=u*t[o+1]+w*t[o+4]+(1-u-w)*t[o+7]
   if(y<=yMax&&(r===null||y>r))r=y
  }
  return r
 }
 // Aparta un cilindro de radio r de todo lo que corta a las alturas dadas. Devuelve la posición corregida.
 let marca=0
 function apartar(x,z,y,r,alturas=[.5,.95,1.45]){
  let choque=false
  for(let paso=0;paso<4;paso++){
   let peor=0,ex=0,ez=0
   for(let i=Math.floor((x-r)/CELDA);i<=Math.floor((x+r)/CELDA);i++)for(let j=Math.floor((z-r)/CELDA);j<=Math.floor((z+r)/CELDA);j++){
    const q=celda((i+.5)*CELDA,(j+.5)*CELDA);if(!q)continue
    const [{t,ny},c]=q
    for(const k of c){
     if(ny[k]>.72)continue
     const o=k*9,y0=t[o+1],y1=t[o+4],y2=t[o+7],lo=Math.min(y0,y1,y2),hi=Math.max(y0,y1,y2)
     if(hi<y+alturas[0]||lo>y+alturas[2])continue
     for(const a of alturas){
      const h=y+a;if(h<lo||h>hi)continue
      let px,pz,qx,qz,n=0
      for(let e=0;e<3;e++){
       const m=o+e*3,s=o+(e+1)%3*3,ya=t[m+1],yb=t[s+1]
       if((ya<=h)===(yb<=h))continue
       const f=(h-ya)/(yb-ya),X=t[m]+(t[s]-t[m])*f,Z=t[m+2]+(t[s+2]-t[m+2])*f
       if(n++)qx=X,qz=Z;else px=X,pz=Z
      }
      if(n<2)continue
      const dx=qx-px,dz=qz-pz,l=dx*dx+dz*dz,f=l?Math.max(0,Math.min(1,((x-px)*dx+(z-pz)*dz)/l)):0,gx=x-px-dx*f,gz=z-pz-dz*f,d=Math.hypot(gx,gz)
      if(d<r&&r-d>peor){peor=r-d;if(d>1e-5){ex=gx/d;ez=gz/d}else{const L=Math.sqrt(l)||1;ex=-dz/L;ez=dx/L}}
     }
    }
   }
   if(peor<1e-4)break
   choque=true;x+=ex*(peor+.001);z+=ez*(peor+.001)
  }
  return {x,z,choque}
 }
 // Distancia libre de un rayo. Los barrotes y piezas finas no cuentan (delgados=true para incluirlos).
 function rayo(ox,oy,oz,dx,dy,dz,max,delgados=false){
  let r=max;const h=Math.hypot(dx,dz),visto=++marca,pasos=Math.ceil(max*h/1)+1;let previa=null
  for(let s=0;s<=pasos;s++){
   const d=Math.min(max,s/Math.max(h,1e-4)*1);if(d-1.5>r)break
   const x=ox+dx*d,z=oz+dz*d
   for(const [ax,az] of s?[[0,0],[-dz*.4,dx*.4],[dz*.4,-dx*.4]]:[[0,0]]){
    const q=celda(x+ax,z+az);if(!q||q[1]===previa)continue
    if(!ax&&!az)previa=q[1]
    const [{t,fino},c]=q
    for(const k of c){
     if(fino[k]&&!delgados)continue
     const o=k*9,e1x=t[o+3]-t[o],e1y=t[o+4]-t[o+1],e1z=t[o+5]-t[o+2],e2x=t[o+6]-t[o],e2y=t[o+7]-t[o+1],e2z=t[o+8]-t[o+2]
     const px=dy*e2z-dz*e2y,py=dz*e2x-dx*e2z,pz=dx*e2y-dy*e2x,det=e1x*px+e1y*py+e1z*pz
     if(Math.abs(det)<1e-9)continue
     const inv=1/det,tx=ox-t[o],ty=oy-t[o+1],tz=oz-t[o+2],u=(tx*px+ty*py+tz*pz)*inv;if(u<0||u>1)continue
     const qx=ty*e1z-tz*e1y,qy=tz*e1x-tx*e1z,qz=tx*e1y-ty*e1x,w=(dx*qx+dy*qy+dz*qz)*inv;if(w<0||u+w>1)continue
     const g=(e2x*qx+e2y*qy+e2z*qz)*inv
     if(g>.01&&g<r)r=g
    }
   }
   if(d>=max)break
  }
  return r
 }
 return {preparar,suelo,apartar,rayo,censar,get bloques(){return bloques},datos:()=>({bloques:bloques.size,mallas:mallas.length,triangulos:[...bloques.values()].reduce((a,b)=>a+b.n,0)})}
}
const I=new T.Matrix4()
const esIdentidad=m=>m.equals(I)
