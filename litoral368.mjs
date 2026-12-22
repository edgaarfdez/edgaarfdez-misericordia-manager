// Secciones transversales compartidas por la costa y la navegación.
// El eje del mapa sigue siendo el contacto tierra/agua. El ancho se mide hacia la ría.
import bancos from './viario18.json' with {type:'json'}
import {distanciaTramo} from './atlas31.mjs'
const mezcla=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
const normal=([x,z],[u,v])=>{
 const l=Math.hypot(u-x,v-z)
 return [(z-v)/l,(u-x)/l]
}
export function ingletes(p){
 const n=p.slice(1).map((b,i)=>normal(p[i],b))
 return p.map((_,i)=>{
  const [a,c]=n[i-1]??n[0],[d,e]=n[i]??n.at(-1),k=1+a*d+c*e
  return [(a+d)/k,(c+e)/k]
 })
}
export function secciones368(p){
 const i=p.findIndex(([x])=>x===-164.94),j=p.findIndex(([x])=>x===-63.92)
 const tramo=p.slice(i,j+1),n=ingletes(tramo)
 const w=z=>1.52+.10*Math.min(1,Math.max(0,(z-299)/10))
 const perfil=(q,m,r,tipo)=>({q,m,r,tipo})
 const borde=tramo.findIndex(([x])=>x===-39.5)
 const sur=tramo.slice(0,borde+1).map((q,i)=>perfil(q,n[i],0,'MIS-003'))
 const acceso=tramo.slice(borde).map((q,i)=>perfil(q,n[i+borde],w(q[1]),'acceso'))
 // El pretil propio de la rampa sur cubre el tramo final del muelle.
 const puerto=bancos.banks.slice(1,3).map(p=>{
  const linea=p.slice()
  if(linea[0][0]===94.4549)linea.unshift([181.65,448.37],[178.12,444.72],[140.9,451.4],[141.45,455.25],[98.95,462.65],[94.69,463.4])

  const m=ingletes(linea)
  return linea.map((q,k)=>perfil(q,m[k],-.28,'puerto'))
 })
 return [sur,acceso,...puerto]
}
export function pared368(b,camino,suelo){
 const tipo=camino[0].tipo,mis=tipo==='MIS-003',acceso=tipo==='acceso'
 const perfiles=[]
 for(let i=1;i<camino.length;i++){
  const a=camino[i-1],c=camino[i]
  const l=Math.hypot(c.q[0]-a.q[0],c.q[1]-a.q[1])
  const n=Math.ceil(l/1.6)
  const cortes=new Set(Array.from({length:n},(_,k)=>k/n))
  if(i===camino.length-1)cortes.add(1)
  for(const [x,y] of [[a.q[0],c.q[0]],[a.q[1],c.q[1]],[a.q[0]+a.q[1],c.q[0]+c.q[1]]]){
   for(let h=3*Math.ceil(Math.min(x,y)/3);h<Math.max(x,y);h+=3)cortes.add((h-x)/(y-x))
  }
  for(const t of [...cortes].sort((a,b)=>a-b)){
   if(t<0||t>1)continue
   const [x,z]=mezcla(a.q,c.q,t),[dx,dz]=mezcla(a.m,c.m,t)
   if(perfiles.length&&Math.hypot(x-perfiles.at(-1).x,z-perfiles.at(-1).z)<.00001)continue
   const factor=Math.min(1,Math.max(0,(z-299)/10))
   const r=acceso?1.52+.10*factor:a.r
   // La cota del borde del MDT incluye retornos de agua. Para el puerto
   // muestrear el trasdós, sin interpolar entre extremos distantes.
   const fondo=suelo(x,z)
   const apoyo=acceso?fondo+.078+.12*factor:mis?fondo-.12:Math.max(fondo,suelo(x-dx*.28,z-dz*.28))-.12
   const cima=apoyo+(mis?.44:.32)
   const P=(u,y)=>[x+dx*u,y,z+dz*u]
   perfiles.push({x,z,r,apoyo,cima,P})
  }
 }
 const piedra=[0x9a907f,0x948978,0x8e8473,0x938878]
 const cara=(a,c,r,h,k,j,color)=>b.quad(a.P(r(a),h(a)),c.P(r(c),h(c)),c.P(k(c),j(c)),a.P(k(a),j(a)),color)
 const exterior=p=>p.r+.485,interior=p=>p.r+.075,canto=p=>p.r+.56
 const pie=()=>-4.72,corte=p=>Math.min(p.apoyo-.08,-3.87),base=p=>p.apoyo,top=p=>p.cima,r=p=>p.r
 for(let i=1;i<perfiles.length;i++){
  const a=perfiles[i-1],c=perfiles[i],color=piedra[(i*13+(i>>3))%4]
  cara(a,c,exterior,pie,exterior,corte,0x576459)
  cara(a,c,exterior,corte,exterior,base,color)
  cara(a,c,interior,pie,interior,base,0x786f61)
  cara(a,c,r,base,r,top,0x988d79)
  cara(a,c,canto,base,canto,top,0xb4a791)
  cara(a,c,canto,top,r,top,i%5?0xcac1ae:0xc2b8a5)
  cara(a,c,canto,base,exterior,base,0x857867)
  cara(a,c,interior,base,r,base,0x857867)
  if(acceso){
   cara(a,c,()=>0,base,r,base,i%4?0xbfb6a5:0xbab1a0)
   cara(a,c,()=>0,base,()=>0,pie,0x807762)
  }
 }
 for(const p of [perfiles[0],perfiles.at(-1)]){
  const {P,r,apoyo,cima}=p
  b.quad(P(r+.075,-4.72),P(r+.485,-4.72),P(r+.485,apoyo),P(r+.075,apoyo),0x897d6d)
  b.quad(P(r,apoyo),P(r+.56,apoyo),P(r+.56,cima),P(r,cima),0xb9ae98)
  if(acceso)b.quad(P(0,apoyo),P(r,apoyo),P(r,-4.72),P(0,-4.72),0x928977)
 }
 return perfiles
}
export function proteccion368(shore,muelle){
 const lineas=secciones368(shore[0]).map(tramo=>tramo.map(({q,m,r})=>q.map((v,i)=>v+m[i]*(r+.28))))
 const p=shore[3];lineas.push(p.slice(p.findIndex(q=>q[0]===-259.08),p.findIndex(q=>q[0]===-374.34)+1))
 const normales=ingletes(muelle)
 lineas.push(muelle.map((q,k)=>q.map((v,i)=>v-.2875*normales[k][i])))
 lineas.push([[-130.2,479.22],[-70.35,481.35]])
 const indices=new Map()
 for(const p of lineas)for(let i=1;i<p.length;i++){
  const a=p[i-1],b=p[i]
  for(let x=Math.floor((Math.min(a[0],b[0])-1)/12);x<=Math.floor((Math.max(a[0],b[0])+1)/12);x++)
   for(let z=Math.floor((Math.min(a[1],b[1])-1)/12);z<=Math.floor((Math.max(a[1],b[1])+1)/12);z++){
    const k=x+z*1024
    if(!indices.has(k))indices.set(k,[])
    indices.get(k).push([a,b])
   }
 }
 return (x,z)=>indices.get(Math.floor(x/12)+Math.floor(z/12)*1024)?.some(([a,b])=>distanciaTramo(x,z,a,b)<.56)??false
}

// El MDT muestrea el pie del muelle del Conservatorio, hasta 3 m bajo el paseo.
// Apoyar la cara superior en el primer perfil estable del trasdós, sin añadir
// barandillas o cerrar los retranqueos de los dos extremos.
export function cantilConservatorio(b,p,suelo){
 const a=p.findIndex(([x])=>x===-259.08),c=p.findIndex(([x])=>x===-374.34)
 if(a<0||c<=a)return ()=>false
 const linea=p.slice(a,c+1),m=ingletes(linea)
 const perfil=(i,t)=>{
  const [x,z]=mezcla(linea[i-1],linea[i],t)
  const [nx,nz]=mezcla(m[i-1],m[i],t)
  const punto=(w,y)=>[x-nx*w,y,z-nz*w]
  const h=suelo(x-nx*4.5,z-nz*4.5)
  const borde=suelo(x-nx*3.5,z-nz*3.5)
  return [punto(0,-4.72),punto(0,-3.78),punto(0,h-.19),punto(0,h+.04),
          punto(.46,h+.04),punto(3.5,borde+.04),punto(3.5,borde-.28)]
 }
 const color=[0x545e52,0x928879,0xb7ad9c,0xccc2ae,0xbeb6a7,0x918a7f]
 let prev
 for(let i=1;i<linea.length;i++){
  const n=Math.ceil(Math.hypot(...linea[i].map((v,k)=>v-linea[i-1][k]))/1.35)
  for(let j=0;j<=n;j++){
   if(i>1&&!j)continue
   const q=perfil(i,j/n)
   if(prev)for(let k=0;k<color.length;k++)b.quad(prev[k],q[k],q[k+1],prev[k+1],k===1&&j%3===1?0x8c8272:color[k])
   if(!prev||(i===linea.length-1&&j===n)){
    b.quad(q[0],q[3],q[4],[q[4][0],-4.72,q[4][2]],color[1])
    b.quad(q[4],q[5],q[6],[q[4][0],-4.72,q[4][2]],color[1])
   }
   prev=q
  }
 }
 return i=>i>a&&i<=c
}
