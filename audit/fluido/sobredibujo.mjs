// node audit/fluido/sobredibujo.mjs juego.html → veces que se sombrea cada píxel en la pasada principal y tiempo de dibujo por software (comparativo, no FPS)
import {abrir} from './arnes.mjs';import {LUGARES} from '../../fluido/escenarios.mjs'
const {b,p,errores}=await abrir(process.argv[2],{dibujo:true,ancho:960,alto:540}),S=['plaza','capilla','puente','estacion','francisco']
const mide=()=>p.evaluate(()=>{const c=__cap,r=c.renderer,T=c.T,gl=r.getContext();__gl.mudo=false;c.grafico.ensuciar();c.wake();pintar(1);const px=new Uint8Array(4),fin=()=>{gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)};fin();const t=[];for(let i=0;i<4;i++){c.wake();const a=performance.now();pintar(1);fin();t.push(performance.now()-a)}
 const m=window.__od??=new T.MeshBasicMaterial({color:new T.Color(1/64,0,0),blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneFactor,transparent:false,depthWrite:true,toneMapped:false,side:T.DoubleSide}),W=480,H=270,rt=window.__rt??=new T.WebGLRenderTarget(W,H,{type:T.FloatType}),bg=c.scene.background,am=r.shadowMap.needsUpdate;r.shadowMap.needsUpdate=false
 c.scene.overrideMaterial=m;c.scene.background=null;const ac=r.autoClear;r.setRenderTarget(rt);r.setClearColor(0,0);r.clear();r.render(c.scene,c.activa);const q=new Float32Array(W*H*4);r.readRenderTargetPixels(rt,0,0,W,H,q);r.setRenderTarget(null);c.scene.overrideMaterial=null;c.scene.background=bg
 let s=0,n=0;for(let i=0;i<q.length;i+=4){if(q[i]>0){s+=q[i]*64;n++}}t.sort((a,b)=>a-b);__gl.mudo=true;return {sobredibujo:+(s/n).toFixed(2),softwareMs:Math.round(t[1])}})
for(const k of S){await p.evaluate('__gl.mudo=true');await p.pose(LUGARES[k],{vel:0});await p.asentar();console.log('iso',k,JSON.stringify(await mide()))}
await p.aPie();for(const k of S){await p.pose(LUGARES[k],{modo:'pie',vel:0});await p.asentar();console.log('pie',k,JSON.stringify(await mide()))}
console.log(errores.slice(0,2));await b.close()
