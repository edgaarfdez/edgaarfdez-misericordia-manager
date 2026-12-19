// Planta en metros de juego. Referencias y tolerancias en ANEXO-0291.md.
import {ShapeUtils,Vector2} from 'three'
export const pasos291=[
  [-60.09,5.59,Math.atan2(32.06,81.18),6],
  [-109.67,23.07,Math.atan2(2,43.36),8.3]
]
const firme=0x55595e, pintura=0xf3efe0, losa=0xcbbfac, granito=0xded6c4
const A=[-42.1,22.35],B=[-21.45,27.7], ang=Math.atan2(B[1]-A[1],B[0]-A[0])
const diametro=8.2
const anillo=r=>[A,B].flatMap(([x,z],k)=>Array.from({length:17},(_,j)=>{
 const a=ang+Math.PI*(.5+k+j/16)
 return [x+r*Math.cos(a),z+r*Math.sin(a)]
}))
const borde=anillo(diametro/2),interior=anillo(diametro/2-.34)
const jardin=interior.slice(0,17).concat([interior[17],interior.at(-1)])
const corte=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0])
// Partición convexa: conserva la superficie exterior y evita superponer pintura y asfalto.
function recorta(P,mascara,fuera){
 if(mascara.some((a,i)=>P.every(p=>corte(a,mascara[(i+1)%mascara.length],p)<=1e-9))){fuera(P);return []}
 for(let i=0;i<mascara.length&&P.length;i++){
  const a=mascara[i],b=mascara[(i+1)%mascara.length],pos=[],neg=[]
  for(let j=0;j<P.length;j++){
   const p=P[j],q=P[(j+1)%P.length],s=corte(a,b,p),t=corte(a,b,q)
   if(s>=0)pos.push(p)
   if(s<=0)neg.push(p)
   if(s*t<0){
    const c=p.map((v,k)=>v+(q[k]-v)*s/(s-t))
    pos.push(c);neg.push(c)
   }
  }
  if(neg.length>2)fuera(neg)
  P=pos
 }
 return P
}
const franjas=pasos291.flatMap(([x,z,a,w])=>{
 const c=Math.cos(a),s=Math.sin(a),n=Math.floor((w-.4)/1.52)
 return Array.from({length:2*n+1},(_,i)=>[[-1.775,-.195],[1.775,-.195],[1.775,.195],[-1.775,.195]].map(([u,v])=>{
  v+=(i-n)*.76
  return [x+u*c-v*s,z+u*s+v*c]
 }))
})
const caja=P=>[Math.min(...P.map(p=>p[0])),Math.max(...P.map(p=>p[0])),Math.min(...P.map(p=>p[1])),Math.max(...P.map(p=>p[1]))]
const mascaras=[borde,...franjas].map(p=>[p,caja(p)])
const cerca=([a,b,c,d],[x,u,z,v])=>a<u&&b>x&&c<v&&d>z
function asfaltar(b,P){
 let partes=[P]
 const ext=caja(P)
 for(const [m,lim] of mascaras){
  if(!cerca(ext,lim))continue
  const otras=[]
  for(const p of partes){
   const rec=recorta(p,m,q=>otras.push(q))
   if(m!==borde)emitir(b,rec,.04,pintura)
  }
  partes=otras
 }
 for(const p of partes)emitir(b,p,.04,firme)
}
function emitir(b,p,y,color){
 for(let j=2;j<p.length;j++){
  const [a,c,d]=[p[0],p[j-1],p[j]],s=corte(a,c,d)
  if(Math.abs(s)<1e-9)continue
  b.tri(...(s<0?[a,c,d]:[a,d,c]).map(([x,z])=>[x,y,z]),color)
 }
}
function poligono(b,p,y,color){
 const v=p.map(([x,z])=>new Vector2(x,z))
 for(const t of ShapeUtils.triangulateShape(v,[]))emitir(b,t.map(i=>p[i]),y,color)
}
// Los dos huecos de césped de la bifurcación son bucles de la propia malla de acera.
function rellenos(w){
 const next=new Map()
 for(let i=0;i<w.length;i+=6)if(w[i+4]===-160&&w[i+5]===198)next.set(w[i]+','+w[i+1],[w[i+2],w[i+3]])
 return [[-55894,3981],[-66361,19182]].map(([x,z])=>{
  let start=x+','+z,key=start,P=[]
  do{
   const q=next.get(key)
   if(!q||P.length>100)throw Error('Revisar el encuentro de Rúa Viveiro')
   P.push(q.map(v=>v/1000));key=q.join(',')
  }while(key!==start)
  return P
 })
}
const centro=(x,z)=>x>-45.6&&x<-19.4&&z>17.9&&z<29.7
const separador=(x,z)=>x>-58&&x<-54.6&&z>9.9&&z<13.8
export function ajustarEntorno(b,mesh,part){
 const sendas=part!=='Calzadas',calles=!part||part==='Calzadas'
 const excluir=new Set()
 for(const p of rellenos(mesh.walls)){
  if(sendas)poligono(b,p,.078,losa)
  for(const [x,z] of p)excluir.add(Math.round(x*1000)+','+Math.round(z*1000))
 }
 if(sendas){
  // Faldón del atrio hasta el borde interior medido de la acera, sin cubrir la calzada.
  const frente=[[-11.702,14.545],[-7.836,14.396],[-5.162,13.634],[.595,11.815],[1.429,11.551],[7.381,9.671],[7.884,9.366]]
  poligono(b,[[-11.702,9.366],...frente],.078,losa)
  poligono(b,jardin,.078,0x687d50)
  poligono(b,interior.slice(17),.078,0xaaa18f)
  for(let i=0;i<borde.length;i++){
   const k=(i+1)%borde.length,a=borde[i],c=borde[k]
   emitir(b,[a,c,interior[k],interior[i]],.078,granito)
   b.quad([a[0],.078,a[1]],[a[0],.04,a[1]],[c[0],.04,c[1]],[c[0],.078,c[1]],0xa79f8f)
  }
 }
 return {
  pared(x,z,u,v){
   return centro(x/1000,z/1000)||separador(x/1000,z/1000)||excluir.has(x+','+z)&&excluir.has(u+','+v)
  },
  trata(name,v,i){
   const x=(v[i]+v[i+2]+v[i+4])/3000,z=(v[i+1]+v[i+3]+v[i+5])/3000
   const isla=['acera','borde','verde'].includes(name)&&[0,2,4].every(j=>centro(v[i+j]/1000,v[i+j+1]/1000)||separador(v[i+j]/1000,v[i+j+1]/1000))
   const marcas=name==='pintura'&&((x>-64&&x<10&&z>13&&z<63)||(x>=9&&x<19&&z>7&&z<18)||pasos291.some(([a,c])=>Math.hypot(x-a,z-c)<6))
   if(!isla&&!marcas&&name!=='asfalto')return false
   const puntos=[0,2,4].map(j=>[v[i+j]/1000,v[i+j+1]/1000])
   if(!isla&&!marcas){
    const ext=caja(puntos)
    if(!cerca(ext,[-115,-15,0,34])||!mascaras.some(([,lim])=>cerca(ext,lim)))return false
   }
   if(calles)asfaltar(b,puntos)
   return true
  }
 }
}
