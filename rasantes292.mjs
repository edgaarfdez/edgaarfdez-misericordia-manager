// Ejes de city.json. Sección común en los nodos de la red, sin modificar el MDT.
export function construir(A){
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
  seccion(x,z,z,x-centro(z),x>centro(z)?4:6,suave((z-117)/18)*suave((321-z)/15),s=>[centro(s),s])
 for(let x=-153;x<=-48;x+=3)for(let z=-42;z<=36;z+=3){
  for(const [a,b,m,r,fin] of [[-60.09,5.59,32.06/81.18,7,-51],[-109.67,23.07,2/43.36,6,-57]]){
   // Proteger la planta de granate (manzanas.json) en la ladera.
   if(a===-60.09&&x>=-87&&x<=-72&&z>=6+(x+75)*.39)continue
   const linea=s=>[s,b+(s-a)*m]
   seccion(x,z,x,z-linea(x)[1],r,suave((x+153)/15)*suave((fin-x)/12),linea)
  }
 }
 const y=(x,z)=>cambios.get(clave(x,z))??A.suelo(x,z)
 function suelo(x,z){
  if(!zona(x,z))return A.suelo(x,z)
  const i=Math.floor(x/3)*3,j=Math.floor(z/3)*3,u=(x-i)/3,v=(z-j)/3
  return u+v<=1?(1-u-v)*y(i,j)+u*y(i+3,j)+v*y(i,j+3):
   (u+v-1)*y(i+3,j+3)+(1-u)*y(i,j+3)+(1-v)*y(i+3,j)
 }
 function zona(x,z){return x>=-168&&x<=-36&&z>=-54&&z<=48||x>=-90&&x<=0&&z>=102&&z<=333}
 return {...A,suelo,correccion:(x,z)=>zona(x,z)?suelo(x,z):A.correccion(x,z),
  esLlano:(x,z)=>!zona(x,z)&&A.esLlano(x,z)}
}
