import {ajustarMuelle,zonaMuelle} from './muelle369.mjs'
// Ejes de city.json. Sección común en los nodos de la red, sin modificar el MDT.
export function construir(A,muelle=true){
 const clamp=t=>Math.max(0,Math.min(1,t))
 const suave=t=>clamp(t)**2*(3-2*clamp(t))
 const eje=[[132.47,-32.97],[154.31,-38.34],[175.57,-43.18],[202.05,-47.16],[229.78,-50.18],[247.72,-51.93],[289.88,-56.78],[302.62,-58.37],[309.89,-58.94],[320.84,-60.28]]
 function centro(z){
  const i=eje.findIndex(p=>p[0]>=z)
  const k=i<0?eje.length-1:Math.max(1,i)
  const [a,b]=eje[k-1],[c,d]=eje[k]
  return b+(d-b)*(z-a)/(c-a)
 }
 const cambios=new Map(),clave=(x,z)=>x+2048*z
 function seccion(x,z,t,d,r,peso,punto){
  const w=peso*suave((r+2-Math.abs(d))/2)
  if(!w)return
  let suma=0,total=0
  for(let i=-6;i<=6;i++){
   const [u,v]=punto(t+i*1.5)
   suma+=(7-Math.abs(i))*A.altitud(u,v)
   total+=7-Math.abs(i)
  }
  const base=A.suelo(x,z),k=clave(x,z)
  cambios.set(k,(cambios.get(k)??base)*(1-w)+w*(suma/total-A.Y0))
 }
 for(let z=117;z<=321;z+=3)for(let x=-78;x<=-15;x+=3)
  seccion(x,z,z,x-centro(z),x>centro(z)?4:10,suave((z-117)/18)*suave((321-z)/15),s=>[centro(s),s])
 for(let x=-153;x<=-48;x+=3)for(let z=-42;z<=36;z+=3){
  for(const [a,b,m,r,fin] of [[-60.09,5.59,32.06/81.18,7,-51],[-109.67,23.07,2/43.36,6,-57]]){
   // Proteger la planta de granate (manzanas.json) en la ladera.
   if(a===-60.09&&x>=-87&&x<=-72&&z>=6+(x+75)*.39)continue
   const linea=s=>[s,b+(s-a)*m]
   seccion(x,z,x,z-linea(x)[1],r,suave((x+153)/15)*suave((fin-x)/12),linea)
  }
 }
 // Interpolar entre las dos calles en lugar de recortar la ladera contra la huella.
 for(let x=-126;x<=-54;x+=3){
  const alto=3*Math.floor((5.59+(x+60.09)*32.06/81.18+4)/3)
  const bajo=18
  const get=z=>cambios.get(clave(x,z))??A.suelo(x,z)
  const a=get(alto),b=get(bajo),w=suave((x+126)/24)*suave((-54-x)/12)
  for(let z=alto+3;z<bajo;z+=3){
   // Mantener la cimentación y fundir su contorno en el talud.
   const u=(x+83.83934)*.929+(z+.227)*.371
   const v=-(x+83.83934)*.371+(z+.227)*.929
   const d=Math.max(-u,u-11.11,-v,v-11.52)
   const f=w*suave((d-1.5)/6)
   const t=(z-alto)/(bajo-alto)
   cambios.set(clave(x,z),get(z)*(1-f)+f*(a+(b-a)*t))
  }
 }
 // Relajar el salto en el talud de la casa granate. Nodos de cimentación
 // interiores fijos, límites de ambas calles de Dirichlet. No tocar el MDT.
 const banda=[]
 for(let x=-99;x<=-63;x+=3)for(let z=-3;z<=18;z+=3){
  if(z<=5.59+(x+60.09)*32.06/81.18+3.1||z>=23.07+(x+109.67)*2/43.36-4.25)continue
  const u=(x+83.83934)*.929+(z+.227)*.371
  const v=-(x+83.83934)*.371+(z+.227)*.929
  if(u>=0&&u<=11.65&&v>=0&&v<=11.52)continue
  banda.push([x,z])
 }
 const lee=(x,z)=>cambios.get(clave(x,z))??A.suelo(x,z)
 for(let iter=0;iter<16;iter++){
  const h=banda.map(([x,z])=>(lee(x+3,z)+lee(x-3,z)+lee(x,z-3)+lee(x,z+3)+2*lee(x,z))/6)
  banda.forEach(([x,z],i)=>cambios.set(clave(x,z),h[i]))
 }
 // Segunda difusión limitada a la transición de la calle alta. Mantener el
 // triángulo exacto de cimentación y la rasante de las dos calles.
 const borde=[]
 for(let x=-93;x<=-66;x+=3)for(let z=-3;z<=12;z+=3){
  if(z<=5.59+(x+60.09)*32.06/81.18+.8)continue
  if(x>=-78&&x<=-75&&z>=6&&z<=9)continue
  borde.push([x,z])
 }
 for(let k=0;k<8;k++){
  const h=borde.map(([x,z])=>(lee(x-3,z)+lee(x+3,z)+lee(x,z-3)+lee(x,z+3)+lee(x,z)*3)/7)
  borde.forEach(([x,z],i)=>cambios.set(clave(x,z),h[i]))
 }
 // Perfil común hasta la primera sección del tablero muestreada sobre el MDT.
 for(let z=285;z<=330;z+=3){
  const c=centro(z),w=suave((z-285)/18)
  for(let x=-78;x<=-42;x+=3){
   const k=clave(x,z),h=cambios.get(k)??A.suelo(x,z)
   const f=w*suave((14-Math.abs(x-c))/4)
   cambios.set(k,h+(entrada(A,z)-h)*f)
  }
 }
 // Encuentro con la Travesía. Las rampas y la bóveda conservan su propio nivel.
 const fin=mediaEje(A,490),pendiente=(fin-mediaEje(A,488))/2
 for(let z=486;z<=498;z+=3)for(let x=-78;x<=-54;x+=3){
  const a=A.suelo(x,z)
  const w=suave((11-Math.abs(x+66))/4)*suave((z-486)/3)*suave((501-z)/6)
  if(z>=495&&x>=-69&&x<=-66)continue
  const nivel=fin+(z-490)*pendiente
  cambios.set(clave(x,z),a+(nivel-a)*w)
 }
 if(muelle)ajustarMuelle(A,(x,z,h)=>cambios.set(clave(x,z),h))
 const y=(x,z)=>cambios.get(clave(x,z))??A.suelo(x,z)
 function suelo(x,z){
  if(!zona(x,z))return A.suelo(x,z)
  const i=Math.floor(x/3)*3,j=Math.floor(z/3)*3,u=(x-i)/3,v=(z-j)/3
  return u+v<=1?(1-u-v)*y(i,j)+u*y(i+3,j)+v*y(i,j+3):
   (u+v-1)*y(i+3,j+3)+(1-u)*y(i,j+3)+(1-v)*y(i+3,j)
 }
 function zona(x,z){return (muelle&&zonaMuelle(x,z))||x>=-81&&x<=-51&&z>=483&&z<=501||x>=-168&&x<=-36&&z>=-54&&z<=48||x>=-90&&x<=0&&z>=102&&z<=333}
 // M231 mide la red inferior al remate. Conservar su cota histórica
 // repartiendo el residuo en la banda del muelle, sin mover el MDT.
 if(muelle){
  const u=36.48696052131979,v=446.9701355946771
  const delta=A.suelo(u,v)-suelo(u,v)
  for(let x=21;x<=51;x+=3)for(let z=432;z<=462;z+=3){
   const k=clave(x,z)
   if(!cambios.has(k))continue
   const r=Math.hypot(x-u,z-v),w=suave((14-r)/11)
   cambios.set(k,cambios.get(k)+delta*w)
  }
 }
 return {...A,suelo,correccion:(x,z)=>zona(x,z)?suelo(x,z):A.correccion(x,z),
  esLlano:(x,z)=>!zona(x,z)&&A.esLlano(x,z)}
}

// Cotas IGN filtradas sobre el eje del acceso y primera sección estable del puente.
export function entrada(A,z){
 const media=(x,t)=>{
  let h=0
  for(let i=-4;i<=4;i++)for(let j=-1;j<=1;j++)h+=A.altitud(x+j*1.5,t+i*1.5)
  return h/27-A.Y0
 }
 const a=media(-56.78,289.88),b=mediaEje(A,336)
 const m=(media(-58.37,302.62)-a)/12.74,n=(mediaEje(A,338)-b)/2
 const L=336-289.88,t=(z-289.88)/L
 return a+(b-a)*t*t*(3-2*t)+L*t*(1-t)*(m*(1-t)-n*t)
}

// Primeros tramos curvos de city.bridge. Muestrear sobre el tablero y no en el lecho.
export function mediaEje(A,z){
 const x=z<342.12?-60.28-2.06*(z-320.84)/21.28:
  z<362.68?-62.34-1.47*(z-342.12)/20.56:
  z<384.39?-63.81-.59*(z-362.68)/21.71:-64.4
 let s=0
 for(let dz=-6;dz<=6;dz+=1.5)for(let dx=-1.5;dx<=1.5;dx+=1.5)s+=A.altitud(x+dx,z+dz)
 return s/27-A.Y0
}
