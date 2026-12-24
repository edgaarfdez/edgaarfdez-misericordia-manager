// node audit/fluido/comparar.mjs capturar juego.html carpeta [--q=high]   → guarda las vistas fijas de una versión
// node audit/fluido/comparar.mjs comparar carpetaAntes carpetaDespués       → diferencia píxel a píxel
import {abrir} from './arnes.mjs';import {LUGARES,PANORAMICA} from '../../fluido/escenarios.mjs';import fs from 'node:fs'
const [orden,A,B,...o]=process.argv.slice(2),q=o.find(a=>a.startsWith('--q='))?.slice(4)??'high'
async function serie(html){
 const {b,p,errores}=await abrir(html,{q,dibujo:true,ancho:640,alto:360,hash:'captura',prefs:{reduce:true}}),r={}
 const toma=()=>p.evaluate(()=>{let g;__gl.mudo=true;for(let i=0;i<8;i++){__cap.wake();pintar(1,700)}__gl.mudo=false;__cap.grafico.ensuciar();__cap.wake();pintar(1,700);g=__cap.renderer.getContext();const W=g.drawingBufferWidth,H=g.drawingBufferHeight,x=new Uint8Array(W*H*4);__cap.wake();pintar(1,16);g.bindFramebuffer(g.FRAMEBUFFER,null);g.readPixels(0,0,W,H,g.RGBA,g.UNSIGNED_BYTE,x);let s='';for(let i=0;i<x.length;i+=32768)s+=String.fromCharCode(...x.subarray(i,i+32768));return {W,H,s:btoa(s),j:__cap.renderer.domElement.toDataURL('image/jpeg',.9)}})
 const M={dia:[960,0],noche:[1290,0],lluvia:[750,5]}
 for(const [k,l] of [...Object.entries(LUGARES),['panoramica',PANORAMICA]])for(const m of k==='plaza'||k==='puente'||k==='capilla'?['dia','noche','lluvia']:['dia']){await p.pose(l,{min:M[m][0],clima:M[m][1],vel:0});r['iso-'+k+'-'+m]=await toma()}
 await p.pose(LUGARES.plaza,{vel:0});await p.evaluate('__gl.mudo=true');await p.aPie()
 for(const [k,l] of Object.entries(LUGARES)){await p.pose(l,{modo:'pie',vel:0});r['pie-'+k]=await toma()}
 await b.close();if(errores.length)console.log(html,errores);return r}
if(orden==='capturar'){fs.mkdirSync(B,{recursive:true});const r=await serie(A);for(const k in r){fs.writeFileSync(`${B}/${k}.raw`,Buffer.from(r[k].s,'base64'));fs.writeFileSync(`${B}/${k}.jpg`,Buffer.from(r[k].j.split(',')[1],'base64'))}console.log(Object.keys(r).length,'vistas');process.exit()}
let peor=0
for(const f of fs.readdirSync(A).filter(f=>f.endsWith('.raw'))){const x=fs.readFileSync(A+'/'+f),y=fs.readFileSync(B+'/'+f);let s=0,n=0,g=0;for(let i=0;i<x.length;i++){if(i%4===3)continue;const d=Math.abs(x[i]-y[i]);s+=d;n++;if(d>12)g++}
 const t=s/n;peor=Math.max(peor,t);console.log(f.slice(0,-4).padEnd(24),'dif media',t.toFixed(3),'| canales con >12 niveles',(g/n*100).toFixed(3)+' %')}
console.log('peor media',peor.toFixed(3))
