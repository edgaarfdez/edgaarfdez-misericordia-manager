// Reparte actualizaciones de NPC por distancia sin perder tiempo simulado.
export function planificador(niveles=[[25,1],[80,4],[250,15],[Infinity,60]]){
 let tick=0
 return (npcs,foco,dt,actualizar)=>{tick++;let n=0
  for(const p of npcs){p.pend=(p.pend||0)+dt;const d=Math.hypot(p.x-foco.x,p.z-foco.z),cada=niveles.find(l=>d<l[0])[1]
   if((tick+p.id)%cada===0){actualizar(p,p.pend,d);p.pend=0;n++}}
  return n}
}
if(process.argv[1]===import.meta.filename){
 const s=planificador(),npcs=Array.from({length:600},(_,id)=>({id,x:id,z:0,t:0}));let n=0
 for(let i=0;i<600;i++)n+=s(npcs,{x:0,z:0},1/60,(p,d)=>p.t+=d)
 const e=Math.max(...npcs.map(p=>Math.abs(p.t+p.pend-10)));if(e>1e-6||n>600*600*.2)throw Error(`${e} ${n}`)
 console.log('OK actualizaciones',n,'de',600*600,'(',(100*n/360000).toFixed(1),'% ) sin perder tiempo')
}
