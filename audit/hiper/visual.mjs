// Compara dos HTML con el mismo reloj, poses y semilla. Dibujo real desde el inicio.
import {abrir} from '../fluido/arnes.mjs'
import {LUGARES} from '../../fluido/escenarios.mjs'
import {writeFileSync,mkdirSync} from 'node:fs'
const [, ,antes,despues,out]=process.argv
mkdirSync(out,{recursive:true})
const resumen={}
for(const [nombre,html] of [['antes',antes],['despues',despues]]){
 const {b,p,errores}=await abrir(html,{hash:'captura',ancho:640,alto:360,dibujo:true,prefs:{reduce:true}})
 try{
  for(const [k,min,clima] of [['capilla',960,0],['puente',960,0],['plaza',1290,0],['casco',750,5],['francisco',960,0],['estacion',960,0]]){
   await p.pose(LUGARES[k],{min,clima,vel:0})
   const r=await p.evaluate(()=>{
    const c=__cap,g=c.renderer.getContext()
    const img=()=>{
     c.wake();pintar(1,1500)
     const w=g.drawingBufferWidth,h=g.drawingBufferHeight,v=new Uint8Array(w*h*4)
     g.bindFramebuffer(g.FRAMEBUFFER,null);g.readPixels(0,0,w,h,g.RGBA,g.UNSIGNED_BYTE,v)
     const a=new Float64Array(32*18*3),n=new Uint32Array(32*18)
     for(let i=0;i<w*h;i++){
      const j=Math.floor((i%w)*32/w)+32*Math.floor((i/w|0)*18/h)
      n[j]++;for(let k=0;k<3;k++)a[j*3+k]+=v[i*4+k]
     }
     return Array.from(a,(x,i)=>Math.round(x/n[i/3|0]))
    }
    c.grafico.ensuciar();c.wake();pintar(1,1500)
    const a=img(),b=img()
    return {a,b,png:c.renderer.domElement.toDataURL(),perdido:g.isContextLost()}
   })
   const dif=(x,y)=>x.reduce((s,v,i)=>s+Math.abs(v-y[i]),0)/x.length
   writeFileSync(out+'/'+nombre+'-'+k+'.png',Buffer.from(r.png.split(',')[1],'base64'))
   const fila=resumen[k]??={}
   fila[nombre]={mini:r.b,media:r.b.reduce((a,b)=>a+b)/r.b.length,cambio:dif(r.a,r.b),perdido:r.perdido}
   if(nombre==='despues')fila.dif=dif(fila.antes.mini,r.b)
   console.log(nombre,k,fila[nombre].media,fila[nombre].cambio,fila.dif,errores.length)
   resumen['errores_'+nombre]=errores;writeFileSync(out+'/visual.json',JSON.stringify(resumen))
  }
 }finally{await b.close()}
}
