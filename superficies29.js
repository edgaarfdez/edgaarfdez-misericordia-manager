// Antes de proyectar sobre el MDT, respetar el cambio de pendiente de H en z=540.
// Si un triángulo lo cruza, interpolar H solo en sus extremos crea una cuña artificial.
export function superficie(b,H,vs,h,color){
 const emitir=p=>{for(let j=2;j<p.length;j++)
   b.tri(...[p[0],p[j-1],p[j]].map(([x,z])=>[x,H(z)+h,z]),color)}
 if(vs.every(p=>p[1]<=540)||vs.every(p=>p[1]>=540))return emitir(vs)
 const sur=[],norte=[]
 for(let i=0;i<vs.length;i++){
   const [x,z]=vs[i],[u,v]=vs[(i+1)%vs.length]
   if(z<=540)sur.push(vs[i])
   if(z>=540)norte.push(vs[i])
   if((z-540)*(v-540)<0){
     const punto=[x+(u-x)*(540-z)/(v-z),540]
     sur.push(punto);norte.push(punto)
   }
 }
 emitir(sur);emitir(norte)
}
