import {celda} from './atlas31.mjs'
// Conectar solo extremos identificados sobre los paseos existentes. El cruce
// sigue los ejes OSM 396237307 y 573152743 rodeando el poste del semáforo.
export function cerrarPaseos(red,nodos,incluir){
 if(!red.cotaPaseo)return
 function unir(nombre,desde,hasta,via=[]){
  const a=nodos.get(desde),b=nodos.get(hasta)
  if(!a||!b)return
  const polilinea=[[a.x,a.z],...via,[b.x,b.z]],ruta=[a]
  for(let i=1;i<polilinea.length;i++){
   const [x,z]=polilinea[i-1],[u,v]=polilinea[i],n=Math.ceil(Math.hypot(u-x,v-z)/1.45)
   for(let j=1;j<=n;j++){
    const X=x+(u-x)*j/n,Z=z+(v-z)*j/n
    ruta.push(j===n&&i===polilinea.length-1?b:{x:X,z:Z,y:red.cotaPaseo(X,Z),nivel:'calle',
     id:'costa368:'+nombre+':'+ruta.length,celda:celda(X,Z),salidas:[]})
   }
  }
  for(let i=1;i<ruta.length;i++){
   const p=ruta[i-1],q=ruta[i]
   if(Math.abs(q.y-p.y)>.25*Math.hypot(q.x-p.x,q.z-p.z))return
   for(let j=0;j<=12;j++)if(red.bloqueo(p.x+(q.x-p.x)*j/12,p.z+(q.z-p.z)*j/12,'calle'))return
  }
  for(let i=1;i<ruta.length;i++)incluir(ruta[i-1],ruta[i],{id:'litoral:'+nombre,tipo:nombre==='cruce'?'paso':'footway',ancho:1.2})
 }
 unir('cruce','calle:-59935:302480','calle:-56463:303057',[[-58.37,301.76]])
 unir('rampa','calle:-166270:481920','inferior:-130190:488450',[[-135,482.6]])
 unir('ameixoa','calle:-455320:82930','calle:-442200:77660')
 unir('frente','calle:-396345:572830','calle:-401860:572523')
}
