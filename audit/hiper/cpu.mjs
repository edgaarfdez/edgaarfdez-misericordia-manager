import {abrir} from '../fluido/arnes.mjs'
import {LUGARES} from '../../fluido/escenarios.mjs'
import {writeFileSync} from 'node:fs'
const [, ,html,salida]=process.argv
const {b,p,arranque,errores}=await abrir(html)
const data={arranque,errores,casos:{}}
try{
 data.inicio=await p.evaluate(()=>__marcas39)
 const cdp=await p.context().newCDPSession(p)
 const medir=async(nombre,n,via=false)=>{
  const fila=await p.evaluate(({n,via})=>{
   const c=__cap,g=__gl,camino=[[0,16],[-20,120],[-64,310],[-64,490],[-71,530],[-51,575],[-31,612],[60,620]]
   const tiempos=[],sectores=[],pendientes=[],luces=[],objetos=[]
   let trabajo=0,sombras=0,antes=0,vacios=0
   const actualizar=c.city.update
   c.city.update=function(...args){const u=performance.now();const r=actualizar.apply(this,args);trabajo=performance.now()-u;return r}
   globalThis.gc?.();const m0=performance.memory.usedJSHeapSize;__cero()
   try{
    for(let i=0;i<n;i++){
     if(via){
      const f=i/n*(camino.length-1),k=Math.floor(f),d=f-k,[a,q]=camino[k],[b,w]=camino[k+1],x=a+(b-a)*d,z=q+(w-q)*d
      c.tercera.pos.set(x,c.suelo(x,z),z)
     }
     c.wake();trabajo=0;const t=performance.now();pintar(1);tiempos.push(+(performance.now()-t).toFixed(3))
     sectores.push(+trabajo.toFixed(3));pendientes.push(c.city.enCola||0)
     if(c.city.vacio)vacios++
     const v=g.porPase.get('sombra')?.[0]||0;if(v>antes)sombras++;antes=v
     if(i%30===0){let a=0,b=0;c.scene.traverseVisible(o=>{if(o.isMesh)a++;if(o.isLight&&o.intensity>0)b++});objetos.push(a);luces.push(b)}
    }
   }finally{c.city.update=actualizar}
   const pendienteFinal=c.city.enCola
   const m1=performance.memory.usedJSHeapSize
   const mem={...c.renderer.info.memory};globalThis.gc?.()
   return {tiempos,sectores,pendientes,pendienteFinal,vacios,luces,objetos,sombras,mem,m0,m1,m2:performance.memory.usedJSHeapSize,
    bytes:g.bytes/n,subidas:g.subidas/n,pases:Object.fromEntries(g.porPase),llamadas:g.llamadas/n,tri:g.tri/n,poblacion:c.vida.contexto.gente.gente.length}
  },{n,via})
  data.casos[nombre]=fila
  const l=fila.tiempos.slice().sort((x,y)=>x-y)
  console.log(nombre,l[Math.floor(.95*n)],l[Math.floor(.99*n)],l.at(-1),fila.vacios,fila.pendienteFinal)
  writeFileSync(salida,JSON.stringify(data))
 }
 await p.pose(LUGARES.plaza);await p.asentar();await p.aPie()
 if(!await p.evaluate('__cap.tercera.listo'))throw Error('Personaje no listo')
 await p.pose(LUGARES.capilla,{modo:'pie'});await p.asentar()
 for(let i=0;i<2;i++){
  if(i){await p.pose(LUGARES.capilla,{modo:'pie'});await p.asentar()}
  await medir('ruta'+i,1200,true)
  data['dom'+i]=await cdp.send('Memory.getDOMCounters')
 }
 for(const [k,min,clima] of [['capilla',960,0],['puente',960,0],['plaza',960,0],['casco',1320,2],['francisco',1200,1],['estacion',780,0]]){
  await p.pose(LUGARES[k],{modo:'pie',min,clima});await p.asentar();await medir(k,180)
 }
 for(const [k,x,z] of [['cine',-118.3,-20.6],['capillaDentro',0,11.6]]){
  await p.pose({pie:[x,z,0]},{modo:'pie'});await p.asentar()
  const t=performance.now()
  await p.keyboard.press('e')
  for(let i=0;i<80;i++){
   const id=await p.evaluate(()=>{pintar(2);return __cap.vida.personal.u.mundo.interior})
   if(id){data[k]={id,ms:performance.now()-t,ticks:2*(i+1)};break}
   if(i>16)await p.waitForTimeout(50)
  }
  if(data[k]){
   await p.asentar();await medir(k,120);await p.keyboard.press('q')
   data[k].salida=await p.evaluate(()=>{pintar(70);return !__cap.vida.personal.u.mundo.interior})
   if(!data[k].salida)errores.push('No se pudo salir de '+k)
  }
  else errores.push('No se pudo entrar en '+k)
 }
 data.domFin=await cdp.send('Memory.getDOMCounters');console.log(data.cine,data.capillaDentro,errores)
}finally{writeFileSync(salida,JSON.stringify(data));await b.close()}
