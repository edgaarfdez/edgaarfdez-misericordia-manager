// Carga de interiores: precarga, activación y descarga con histéresis y cancelación.
export function interior(cargar,liberar,{pre=30,fuera=45}={}){
 let estado='fuera',res,ctl
 return {get estado(){return estado},async distancia(d){
  if(estado==='fuera'&&d<pre){estado='cargando';ctl=new AbortController();const c=ctl
   try{const r=await cargar(c.signal);if(c.signal.aborted){liberar(r);return}res=r;estado='listo'}catch(e){if(!c.signal.aborted){estado='fuera';throw e}}}
  else if(d>fuera&&estado!=='fuera'){ctl.abort();if(res)liberar(res);res=null;estado='fuera'}}}
}
if(process.argv[1]===import.meta.filename){
 let lib=0;const g=interior(()=>new Promise(r=>setTimeout(r,20,{})),()=>lib++)
 const p=g.distancia(10);await g.distancia(60);await p;if(g.estado!=='fuera'||lib!==1)throw Error(`${g.estado} ${lib}`)
 await g.distancia(10);await g.distancia(40);if(g.estado!=='listo')throw Error('sin histéresis');console.log('OK cancela, libera y no parpadea')
}
