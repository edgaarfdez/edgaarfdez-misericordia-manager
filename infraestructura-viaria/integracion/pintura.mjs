// Retira de viario20.json la pintura que sustituye la capa nueva. Función pura: devuelve una copia, no modifica el original.
// import viario from './viario20.json'; import retirar from './infraestructura-viaria/catalogo/pintura_a_retirar.json'
// const limpio=retirarPintura(viario,retirar)
const dentro=(p,x,z)=>{let r=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[i],[c,d]=p[j];if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)r=!r}return r}
const cajas=l=>l.flatMap(q=>q.contornos).map(p=>({p,x0:Math.min(...p.map(k=>k[0])),x1:Math.max(...p.map(k=>k[0])),z0:Math.min(...p.map(k=>k[1])),z1:Math.max(...p.map(k=>k[1]))}))
const cae=(zonas,x,z)=>zonas.some(q=>x>=q.x0&&x<=q.x1&&z>=q.z0&&z<=q.z1&&dentro(q.p,x,z))
export function retirarPintura(viario,{pintura,plazas},{plazasMuelle=true}={}){
 const Z={pintura:cajas(pintura),plazas:plazasMuelle?cajas(plazas):[]},base={pintura:'asfalto',plazas:'parking'},out=[],extra=[]
 for(const s of viario.surfaces){
  const [tipo,,h,t]=s,zonas=Z[tipo]
  if(!zonas?.length){out.push(s);continue}
  const queda=[],pasa=[]
  for(let i=0;i<t.length;i+=6){
   const x=(t[i]+t[i+2]+t[i+4])/3000,z=(t[i+1]+t[i+3]+t[i+5])/3000,k=cae(zonas,x,z)
   ;(k?pasa:queda).push(...t.slice(i,i+6))
  }
  out.push([tipo,s[1],h,queda]);if(pasa.length)extra.push([base[tipo],viario.surfaces.find(q=>q[0]===base[tipo])[1],h,pasa])
 }
 return {...viario,surfaces:[...out,...extra]}
}
// este27.json y lodeiro28.json guardan su pintura en «green»: [color, altura, polígono]
const TINTA=new Set([0xefe9d4,0xe9e8d7])
export function retirarPinturaEste(datos,{pintura}){
 const zonas=cajas(pintura)
 return {...datos,green:datos.green.map(g=>{if(!TINTA.has(g[0]))return g;const n=g[2].length,x=g[2].reduce((a,q)=>a+q[0],0)/n,z=g[2].reduce((a,q)=>a+q[1],0)/n;return cae(zonas,x,z)?[0x55595e,g[1],g[2]]:g})}
}
