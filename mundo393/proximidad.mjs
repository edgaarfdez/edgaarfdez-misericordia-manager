// Inserción en orden original para conservar empates y prioridad de accesos.
// Sólo para posiciones estáticas. El círculo exacto se comprueba al consultar.
export function indice(lista){
 const filas=new Map(),vacio=[]
 for(const a of lista){
  const r=a.radio
  if(!Number.isFinite(r)||r<=0)continue
  for(let i=Math.floor((a.x-r)/8);i<=Math.floor((a.x+r)/8);i++){
   if(!filas.has(i))filas.set(i,new Map())
   const fila=filas.get(i)
   for(let j=Math.floor((a.z-r)/8);j<=Math.floor((a.z+r)/8);j++){
    if(!fila.has(j))fila.set(j,[])
    fila.get(j).push(a)
   }
  }
 }
 return p=>filas.get(Math.floor(p.x/8))?.get(Math.floor(p.z/8))||vacio
}
export function puertaCercana(lista,pos){
 let l,d=Infinity
 for(const a of lista){
  const r=Math.hypot(pos.x-a.x,pos.z-a.z)
  if(r<a.radio&&r<d&&(a.uso!=='privado'||!l)){l=a;d=r}
 }
 return l
}
