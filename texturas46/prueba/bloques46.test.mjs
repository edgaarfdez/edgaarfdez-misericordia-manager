import test from 'node:test'
import assert from 'node:assert/strict'
import {codificador,descomprime,descomprime7} from '../bloques46.mjs'
const cod=codificador(),psnr=(a,b,canal)=>{let s=0,n=0;for(let i=0;i<a.length;i+=4)for(const c of canal){s+=(a[i+c]-b[i+c])**2;n++}return 10*Math.log10(65025/(s/n||1e-9))}
const dibuja=(n,f)=>{const d=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++)d.set(f(x/n,y/n),(y*n+x)*4);return d}
test('BC1: un degradado de piel conserva el color',()=>{const d=dibuja(64,(x,y)=>[200+40*x,150+30*y,120+20*x*y,255]),r=cod(d,64,64);assert.equal(r.conAlfa,false);assert.equal(r.mipmaps.length,7);assert.equal(r.mipmaps[0].data.length,2048);assert.ok(psnr(d,descomprime(r.mipmaps[0],false),[0,1,2])>40)})
test('BC1: bordes de dos colores',()=>{const d=dibuja(64,(x,y)=>x+y>1?[30,60,120,255]:[230,220,200,255]);assert.ok(psnr(d,descomprime(cod(d,64,64).mipmaps[0],false),[0,1,2])>38)})
test('BC3: alfa y color de los píxeles visibles',()=>{const d=dibuja(64,(x,y)=>Math.sin(x*40)>0?[90,60,40,255]:[0,0,0,0]),r=cod(d,64,64),q=descomprime(r.mipmaps[0],true);assert.equal(r.conAlfa,true);assert.ok(psnr(d,q,[3])>45);for(let i=0;i<d.length;i+=4)if(d[i+3]===255)assert.ok(Math.abs(q[i]-90)<9&&Math.abs(q[i+2]-40)<9)
 const m=descomprime(r.mipmaps[3],true);for(let i=0;i<m.length;i+=4)assert.ok(m[i]>75,'los niveles lejanos no se oscurecen en el borde')})
test('Una imagen de un solo color sale exacta en 5:6:5',()=>{const d=dibuja(16,()=>[255,255,255,255]);assert.ok(descomprime(cod(d,16,16).mipmaps[0],false).every(v=>v>=254))})
test('BC7: degradado, alfa y borde por encima de 42 dB',()=>{for(const f of [(x,y)=>[200+40*x,150+30*y,120+20*x*y,255],(x,y)=>x+y>1?[30,60,120,255]:[230,220,200,255],(x,y)=>[90,60,40,Math.round(255*x)]]){const d=dibuja(64,f),r=cod(d,64,64,{siete:true});assert.equal(r.mipmaps[0].data.length,4096);assert.ok(psnr(d,descomprime7(r.mipmaps[0]),[0,1,2,3])>42)}})
test('BC7: lo opaco sigue siendo opaco',()=>{const d=dibuja(32,(x,y)=>[255*x,255*y,128,255]),q=descomprime7(cod(d,32,32,{siete:true}).mipmaps[0]);for(let i=3;i<q.length;i+=4)assert.equal(q[i],255)})
