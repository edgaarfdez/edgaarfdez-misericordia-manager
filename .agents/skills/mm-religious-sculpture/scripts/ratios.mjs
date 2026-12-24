// Compara proporciones entre puntos anatómicos de foto y render (independiente de la escala).
import fs from 'node:fs'
export function desviacion(ref,mod,base=['ojoI','ojoD']){
 const d=(p,a,b)=>Math.hypot(...p[a].map((v,i)=>v-p[b][i])),k=Object.keys(ref).filter(x=>mod[x]),out=[]
 for(let i=0;i<k.length;i++)for(let j=i+1;j<k.length;j++){const r=d(ref,k[i],k[j])/d(ref,...base),m=d(mod,k[i],k[j])/d(mod,...base);out.push({par:`${k[i]}-${k[j]}`,error:Math.abs(m-r)/r})}
 return out.sort((a,b)=>b.error-a.error)
}
if(process.argv[1]===import.meta.filename){
 if(process.argv[2]==='--selftest'){const r={ojoI:[0,0],ojoD:[60,0],nariz:[30,40],menton:[30,100]},m=Object.fromEntries(Object.entries(r).map(([k,v])=>[k,v.map(x=>x*2)]))
  if(desviacion(r,m)[0].error>1e-9)throw Error('escala');m.menton=[60,220];const w=desviacion(r,m)[0];if(!w.par.includes('menton')||w.error<.05)throw Error();console.log('OK peor par',w.par,(w.error*100).toFixed(1)+'%')}
 else console.log(desviacion(...process.argv.slice(2,4).map(f=>JSON.parse(fs.readFileSync(f)))).slice(0,10))
}
