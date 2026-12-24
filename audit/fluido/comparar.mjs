// node audit/fluido/comparar.mjs antes.html después.html carpeta [--q=high] → misma vista, mismo instante, dibujada por las dos versiones; diferencia píxel a píxel
import {abrir} from './arnes.mjs';import {LUGARES,PANORAMICA} from './escenarios.mjs';import fs from 'node:fs'
const [A,B,dir,...o]=process.argv.slice(2),q=o.find(a=>a.startsWith('--q='))?.slice(4)??'high';fs.mkdirSync(dir,{recursive:true})
async function serie(html){
 const {b,p,errores}=await abrir(html,{q,dibujo:true,ancho:960,alto:540,hash:'captura',prefs:{reduce:true}}),r={}
 const toma=()=>p.evaluate(()=>{let g;for(let i=0;i<3;i++){__cap.wake();pintar(1,700)}g=__cap.renderer.getContext();const W=g.drawingBufferWidth,H=g.drawingBufferHeight,x=new Uint8Array(W*H*4);__cap.wake();pintar(1,16);g.bindFramebuffer(g.FRAMEBUFFER,null);g.readPixels(0,0,W,H,g.RGBA,g.UNSIGNED_BYTE,x);let s='';for(let i=0;i<x.length;i+=32768)s+=String.fromCharCode(...x.subarray(i,i+32768));return {W,H,s:btoa(s),j:__cap.renderer.domElement.toDataURL('image/jpeg',.9)}})
 const M={dia:[960,0],noche:[1290,0],lluvia:[750,5]}
 for(const [k,l] of [...Object.entries(LUGARES),['panoramica',PANORAMICA]])for(const m of k==='plaza'||k==='puente'||k==='capilla'?['dia','noche','lluvia']:['dia']){await p.pose(l,{min:M[m][0],clima:M[m][1],vel:0});r['iso-'+k+'-'+m]=await toma()}
 await p.pose(LUGARES.plaza,{vel:0});await p.aPie()
 for(const [k,l] of Object.entries(LUGARES)){await p.pose(l,{modo:'pie',vel:0});r['pie-'+k]=await toma()}
 await b.close();if(errores.length)console.log(html,errores);return r}
const a=await serie(A),b=await serie(B);let peor=0
for(const k in a){const x=Buffer.from(a[k].s,'base64'),y=Buffer.from(b[k].s,'base64');let s=0,n=0,g=0;for(let i=0;i<x.length;i++){if(i%4===3)continue;const d=Math.abs(x[i]-y[i]);s+=d;n++;if(d>12)g++}
 const t=s/n;peor=Math.max(peor,t);console.log(k.padEnd(24),'dif media',t.toFixed(3),'| canales con >12 niveles',(g/n*100).toFixed(3)+' %')
 for(const [w,z] of [['A',a],['B',b]])fs.writeFileSync(`${dir}/${k}-${w}.jpg`,Buffer.from(z[k].j.split(',')[1],'base64'))}
console.log('peor media',peor.toFixed(3))
