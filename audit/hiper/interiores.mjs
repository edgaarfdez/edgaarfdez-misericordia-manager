// Desde la orden de teclado hasta el primer envío del destino, incluida la transición.
export async function interiores(p){
 const resultados=[]
 for(const [id,x,z] of [['cine-entrada',-118.3,-20.6],['capilla-puerta',0,11.6]]){
  await p.evaluate(({x,z})=>{
   const s=__estado();s.ciudad.min=960;s.ciudad.clima=0;s.ciudad.vel=1
   __cap.grafico.estado.min=null;__cap.tercera.poner({x,z,yaw:0,pitch:.16,giro:Math.PI,dist:3.6})
  },{x,z})
  await p.waitForTimeout(1400)
  for(const key of ['e','q']){
   await p.evaluate(({id,key})=>{
    const m=__nucleo.medidor.M,fin=m.fin
    const a=window.entradaA1={id,key,fotogramas:0,t:performance.now(),ms:null}
    m.fin=function(info){
     fin.call(this,info)
     a.fotogramas++
     const destino=__cap.vida.personal.u.mundo.interior
     if(key==='e'?destino===id:!destino){
      a.ms=performance.now()-a.t;a.oculta=document.hidden;m.fin=fin
     }
    }
   },{id,key})
   await p.keyboard.press(key)
   await p.waitForFunction(()=>entradaA1.ms!=null,null,{polling:100,timeout:18000})
   resultados.push(await p.evaluate(()=>entradaA1))
   await p.waitForTimeout(1200)
  }
 }
 return resultados
}
