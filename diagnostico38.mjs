import {exportar} from './ia394/caja.mjs'
// Vista cenital en coordenadas mundiales. Sólo se crea con #debug38.
export function diagnostico(red,g,c,datos,entorno){
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
 canvas.width=680;canvas.height=700
 canvas.style.cssText='position:fixed;right:0;top:0;width:min(680px,65vw);z-index:99999;background:#10202bea;pointer-events:none'
 const control=document.createElement('div')
 control.style.cssText='position:fixed;right:6px;top:6px;display:flex;gap:6px;z-index:100000'
 const selector=document.createElement('select')
 selector.setAttribute('aria-label','Vecino en diagnóstico')
 for(const n of g.gente)selector.add(new Option('N'+n.id+' · '+n.nombre,n.id))
 selector.onchange=()=>{seleccion=Number(selector.value);ultimo=-Infinity}
 const boton=document.createElement('button')
 boton.textContent='Exportar diagnóstico';boton.onclick=()=>exportar(api.registro())
 control.append(selector,boton);document.body.append(canvas,control)
 const frames=[]
 let anterior=0,ultimo=-Infinity,seleccion=1
 const api=window.viveiro38={datos,frames,seguir(id){if(g.gente[id-1]){seleccion=id;selector.value=id;ultimo=-Infinity}},
  registro:()=>({version:'0.39.4-alpha.1',alcance:'Reproducción parcial del censo y tráfico. Sin partida personal ni entradas de teclado.',eventos:g.caja.leer(),entorno:entorno?.(),censo:g.guardar(),trafico:c.guardar(),coste:{...g.coste},frames:[...frames]}),historial:()=>g.datos().causas,
  ruta:id=>g.gente.find(n=>n.id===id)?.ruta,plazas:()=>c.plazas.map(p=>[p.id,p.estado,p.auto])}
 function dibujar(t){
  if(anterior&&t>anterior){frames.push(t-anterior);if(frames.length>300)frames.shift()}
  anterior=t
  if(t-ultimo<350||canvas.hidden)return
  ultimo=t
  const n=g.gente.find(n=>n.id===seleccion)||g.gente[0],p=n.a.punto
  const X=x=>330+(x-p.x)*4,Z=z=>225+(z-p.z)*4
  ctx.clearRect(0,0,680,700)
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
  ctx.fillStyle='#10202b';ctx.fillRect(0,440,680,260)
  ctx.font='14px monospace';ctx.fillStyle='white'
  const ms=frames.reduce((a,b)=>a+b,0)/Math.max(frames.length,1)
  const info=[
   '#'+n.id+' '+n.nombre+' · '+n.estado+' → '+n.destino+' · '+n.meta,
   (n.incidencia?.causa||'Sin incidencia')+' · '+(n.incidencia?.accion||n.plan),
   d.vecinos.activos+' fuera · '+d.vecinos.bloqueados+' bloqueos · '+d.vecinos.proximidad+' contactos <52 cm',
   c.plazas.filter(p=>p.auto!=null).length+'/'+c.plazas.length+' plazas · '+bus.estado+' · '+(bus.darsena||'en tránsito'),
   (1000/ms||0).toFixed(1)+' FPS · '+ms.toFixed(2)+' ms · motor '+(d.simMs/(d.pasos||1)).toFixed(2)+' ms/paso',
   'Heap '+(performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576)+' MiB':'n/d')+' · '+c.autos.length+' vehículos en red',
   'Nivel '+(n.nivelIA??'—')+' · '+n.fase+' · prioridad '+n.ia.prioridad+' · '+n.ia.motivo,
   'Antes '+(n.ultimo??'—')+' · después '+n.proxima+' · sin avanzar '+(n.sinAvance||0).toFixed(1)+' s',
   Object.entries(n.necesidades).map(([k,v])=>k.slice(0,4)+' '+Math.round(v)).join('  '),
   'IA '+(g.coste.ms/(g.coste.pasos||1)).toFixed(2)+' ms/paso · '+g.coste.decisiones+' decisiones · '+g.coste.aplazadas+' aplazadas',
   'Siguiente nodo '+(n.ruta[n.indice]||'—')+' · '+(n.interlocutor?'Con N'+n.interlocutor:'Sin diálogo'),
   'Blanco: ruta   Rojo: recuperación   Naranja: tráfico   Alt+D: ocultar']
  info.forEach((s,i)=>ctx.fillText(s,10,461+i*21,660))
 }
 const tecla=e=>{if(e.code==='KeyD'&&e.altKey)control.style.display=(canvas.hidden=!canvas.hidden)?'none':'flex'}
 window.addEventListener('keydown',tecla)
 return {dibujar,fin(){canvas.remove();control.remove();window.removeEventListener('keydown',tecla);if(window.viveiro38===api)delete window.viveiro38}}
}
