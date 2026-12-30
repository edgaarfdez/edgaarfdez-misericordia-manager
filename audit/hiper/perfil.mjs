import {abrir} from '../fluido/arnes.mjs'
import {LUGARES} from '../../fluido/escenarios.mjs'
const {b,p,errores}=await abrir(process.argv[2])
try {
 await p.pose(LUGARES.plaza);await p.asentar();await p.aPie()
 console.log(await p.evaluate(()=>[Object.keys(__cap),Object.keys(__cap.tercera),Object.keys(__estado().ciudad),__marcas39]))
 const c=await p.context().newCDPSession(p)
 await c.send('Profiler.enable');await c.send('Profiler.start')
 console.log(await p.evaluate(()=>{let a=[],C=__cap,t=0,k=C.tercera.col,f=k.preparar;k.preparar=(...x)=>{const u=performance.now();f(...x);t+=performance.now()-u}
 for(let i=0;i<1200;i++){const x=-62,z=10+i*.5;C.tercera.pos.set(x,C.suelo(x,z),z);C.wake();t=0;let u=performance.now();pintar(1);a.push([i,performance.now()-u,t])}
 return [a.reduce((s,v)=>s+v[1],0),a.reduce((s,v)=>s+v[2],0),a.sort((a,b)=>b[1]-a[1]).slice(0,8)]}))
 let {profile}=await c.send('Profiler.stop'),m={}
 for(const {hitCount:h,callFrame:f} of profile.nodes){const n=f.functionName+' '+f.lineNumber;m[n]=(m[n]||0)+h}
 console.log(Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,30),errores)
}finally{await b.close()}
