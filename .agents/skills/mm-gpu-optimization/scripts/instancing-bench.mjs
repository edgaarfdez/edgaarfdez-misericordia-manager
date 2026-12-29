// Compara llamadas de dibujo: N mallas sueltas frente a un InstancedMesh, en Chromium sin GPU.
// Mide llamadas y triángulos (deterministas). NO mide FPS reales.
import {chromium} from 'playwright'
import fs from 'node:fs'
import {createRequire} from 'node:module'
const require=createRequire(import.meta.url),dir=require.resolve('three').replace(/build.*$/,'build/')
const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
const p=await b.newPage()
await p.route('http://mm.test/**',r=>{const f=new URL(r.request().url()).pathname.slice(1)
 r.fulfill(f?{contentType:'text/javascript',body:fs.readFileSync(dir+f)}:{contentType:'text/html',body:'<canvas></canvas>'})})
await p.goto('http://mm.test/')
const out=await p.evaluate(async()=>{
 const T=await import('/three.module.js'),r=new T.WebGLRenderer({canvas:document.querySelector('canvas')})
 const cam=new T.OrthographicCamera(-30,30,30,-30,.1,100);cam.position.z=50
 const g=new T.BoxGeometry(),m=new T.MeshBasicMaterial(),N=500,pos=i=>[(i%25)*2-24,Math.floor(i/25)*2-19,0]
 const a=new T.Scene();for(let i=0;i<N;i++){const o=new T.Mesh(g,m);o.position.set(...pos(i));a.add(o)}
 const s=new T.Scene(),im=new T.InstancedMesh(g,m,N),x=new T.Matrix4()
 for(let i=0;i<N;i++)im.setMatrixAt(i,x.makeTranslation(...pos(i)));s.add(im)
 const res={};for(const [k,sc] of [['sueltas',a],['instanciadas',s]]){r.render(sc,cam);res[k]={calls:r.info.render.calls,triangulos:r.info.render.triangles}}
 return res
})
await b.close();console.log('OK',JSON.stringify(out))
if(out.sueltas.calls!==500||out.instanciadas.calls!==1||out.sueltas.triangulos!==out.instanciadas.triangulos)process.exit(1)
