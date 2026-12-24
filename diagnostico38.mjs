// Vista cenital en coordenadas mundiales. Sólo se crea con #debug38.
export function diagnostico(red,g,c,datos){
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
 canvas.width=680;canvas.height=600
 canvas.style.cssText='position:fixed;right:0;top:0;width:min(680px,65vw);z-index:99999;background:#10202bea;pointer-events:none'
 document.body.append(canvas)
 const frames=[]
 let anterior=0,ultimo=-Infinity,seleccion=1
 const api=window.viveiro38={datos,frames,seguir(id){seleccion=id},historial:()=>g.datos().causas,
  ruta:id=>g.gente.find(n=>n.id===id)?.ruta,plazas:()=>c.plazas.map(p=>[p.id,p.estado,p.auto])}
 function dibujar(t){
  if(anterior&&t>anterior){frames.push(t-anterior);if(frames.length>300)frames.shift()}
  anterior=t
  if(t-ultimo<350||canvas.hidden)return
  ultimo=t
  const n=g.gente.find(n=>n.id===seleccion)||g.gente[0],p=n.a.punto
  const X=x=>330+(x-p.x)*4,Z=z=>225+(z-p.z)*4
  ctx.clearRect(0,0,680,600)
  const punto=(q,color,r=3)=>{ctx.fillStyle=color;ctx.fillRect(X(q.x)-r,Z(q.z)-r,2*r,2*r)}
  const linea=(ps,color)=>{
   ctx.strokeStyle=color;ctx.beginPath()
   for(const q of ps)if(q)ctx.lineTo(X(q.x),Z(q.z))
   ctx.stroke()
  }
  for(const via of c.vias)linea(via.puntos,'#e6915c')
  for(const b of g.gente)if(!b.dentro){
   if(b.fase==='viaje'&&Math.hypot(b.a.punto.x-p.x,b.a.punto.z-p.z)<100)
    linea([b.a.punto,...b.ruta.slice(b.indice).map(id=>red.nodos.get(id))],b===n?'white':'#437580')
   punto(b.a.punto,b.incidencia?'red':b===n?'white':'cyan')
  }
  for(const a of [...c.autos,...c.parking.lista,c.servicioBus.bus])punto(a.p,a.v?'orange':'#d18bdb',5)
  const d=datos(),bus=c.servicioBus.bus
  ctx.fillStyle='#10202b';ctx.fillRect(0,440,680,160)
  ctx.font='14px monospace';ctx.fillStyle='white'
  const ms=frames.reduce((a,b)=>a+b,0)/Math.max(frames.length,1)
  const info=[
   '#'+n.id+' '+n.nombre+' · '+n.estado+' → '+n.destino+' · '+n.meta,
   (n.incidencia?.causa||'Sin incidencia')+' · '+(n.incidencia?.accion||n.plan),
   d.vecinos.activos+' fuera · '+d.vecinos.bloqueados+' bloqueos · '+d.vecinos.proximidad+' contactos <52 cm',
   c.plazas.filter(p=>p.auto!=null).length+'/'+c.plazas.length+' plazas · '+bus.estado+' · '+(bus.darsena||'en tránsito'),
   (1000/ms||0).toFixed(1)+' FPS · '+ms.toFixed(2)+' ms · motor '+(d.simMs/(d.pasos||1)).toFixed(2)+' ms/paso',
   'Heap '+(performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576)+' MiB':'n/d')+' · '+c.autos.length+' vehículos en red',
   'Blanco: ruta elegida   Rojo: recuperación   Naranja: tráfico   Alt+D: ocultar']
  info.forEach((s,i)=>ctx.fillText(s,10,461+i*21))
 }
 const tecla=e=>{if(e.code==='KeyD'&&e.altKey)canvas.hidden=!canvas.hidden}
 window.addEventListener('keydown',tecla)
 return {dibujar,fin(){canvas.remove();window.removeEventListener('keydown',tecla);if(window.viveiro38===api)delete window.viveiro38}}
}
