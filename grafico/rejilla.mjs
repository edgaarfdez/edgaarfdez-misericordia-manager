// Cuatro luces por celda. La propia textura guarda los índices (+1, 0 vacío).
// Solo se calcula la distancia de los candidatos que comparten celda.
export function llenarRejilla(lista,c){
 const CEL=Math.sqrt(c.length/4)
 c.fill(0)
 for(let i=0;i<lista.length;i++){
  const l=lista[i],r=l[3],x0=Math.floor((l[0]-r+640)/8),x1=Math.floor((l[0]+r+640)/8),z0=Math.floor((l[2]-r+240)/8),z1=Math.floor((l[2]+r+240)/8)
  for(let z=Math.max(0,z0);z<=Math.min(CEL-1,z1);z++)for(let x=Math.max(0,x0);x<=Math.min(CEL-1,x1);x++){
   const cx=Math.max(x*8-640,Math.min(l[0],x*8-632)),cz=Math.max(z*8-240,Math.min(l[2],z*8-232))
   if(Math.hypot(cx-l[0],cz-l[2])>=r)continue
   const k=(z*CEL+x)*4
   if(!c[k]){c[k]=i+1;continue}
   const d=prioridad(l,x,z)
   let j=k
   while(j<k+4&&c[j]&&prioridad(lista[c[j]-1],x,z)<=d)j++
   if(j===k+4)continue
   for(let h=k+3;h>j;h--)c[h]=c[h-1]
   c[j]=i+1
  }
 }
}
function prioridad(l,x,z){
 return (l[7]<0?-6:l[7]>1?5:0)+Math.hypot(x*8-636-l[0],z*8-236-l[2])
}
