// Límites del generador viarioP0.py. Recortar antes de aplicar el MDT.
export const limites=[ [0,29,1],[0,34.3,-1],[2,-37.25,1],[2,-11.35,-1] ]
export function fuera(p,emit){
 if(limites.some(([axis,k,s])=>p.every(a=>s*(a[axis]-k)<=0))){emit(p);return}
 for(const [axis,k,s] of limites){
  const d=a=>s*(a[axis]-k)
  if(p.every(a=>d(a)<=0)){emit(p);return}
  if(p.every(a=>d(a)>=0))continue
  const dentro=[],resto=[]
  for(let i=0;i<p.length;i++){
   const a=p[i],b=p[(i+1)%p.length]
   if(d(a)>=0)dentro.push(a)
   if(d(a)<=0)resto.push(a)
   if(d(a)*d(b)<0){
    const c=a.map((v,j)=>v+(b[j]-v)*d(a)/(d(a)-d(b)))
    c[axis]=k;dentro.push(c);resto.push(c)
   }
  }
  emit(resto);p=dentro
 }
}
export function bateria(b){
 const cortes=[-37.25]
 for(let i=9;i>=0;i--)cortes.push(-13-i*2.52-.045,-13-i*2.52+.045)
 cortes.push(-11.35)
 for(let i=1;i<cortes.length;i++){
  const z=cortes[i-1],w=cortes[i]
  b.quad([29,.04,z],[29,.04,w],[34.3,.04,w],[34.3,.04,z],i%2?0x898983:0xe8e5d7)
 }
}
