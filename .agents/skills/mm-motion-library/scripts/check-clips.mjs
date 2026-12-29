// Audita los clips de un GLB: duración, costura del bucle y canales. Uso: node check-clips.mjs a.glb [...]
import {NodeIO} from '@gltf-transform/core'
import {ALL_EXTENSIONS} from '@gltf-transform/extensions'
import {MeshoptDecoder,MeshoptEncoder} from 'meshoptimizer'
await MeshoptDecoder.ready
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder})
for(const f of process.argv.slice(2)){
 const root=(await io.read(f)).getRoot(),out=[]
 for(const a of root.listAnimations()){let dur=0,peor=0,mal=0
  for(const c of a.listChannels()){const s=c.getSampler(),t=s.getInput(),v=s.getOutput(),n=t.getCount();dur=Math.max(dur,t.getScalar(n-1))
   if(c.getTargetPath()==='rotation'){const p=v.getElement(0,[]),q=v.getElement(v.getCount()-1,[]);peor=Math.max(peor,2*Math.acos(Math.min(1,Math.abs(p.reduce((x,y,i)=>x+y*q[i],0))))*180/Math.PI)}
   for(let i=1;i<n;i++)if(t.getScalar(i)<=t.getScalar(i-1))mal++}
  out.push({clip:a.getName(),s:+dur.toFixed(2),canales:a.listChannels().length,costuraGrados:+peor.toFixed(1),tiemposMal:mal})}
 console.log(JSON.stringify({archivo:f.split('/').pop(),huesos:root.listSkins()[0]?.listJoints().length??0,clips:out.length,detalle:out}))
}
