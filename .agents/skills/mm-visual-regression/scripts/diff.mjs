// Compara dos PNG. Uso: node diff.mjs base.png nuevo.png [salida.png] [ratioMax]
import fs from 'node:fs'
import {PNG} from 'pngjs'
import pixelmatch from 'pixelmatch'
export function comparar(a,b){
 if(a.width!==b.width||a.height!==b.height)throw Error('tamaños distintos')
 const out=new PNG({width:a.width,height:a.height}),n=pixelmatch(a.data,b.data,out.data,a.width,a.height,{threshold:.1})
 return {pixeles:n,ratio:n/(a.width*a.height),out}
}
if(process.argv[1]===import.meta.filename){
 if(process.argv[2]==='--selftest'){const a=new PNG({width:20,height:20}),b=new PNG({width:20,height:20});a.data.fill(255);b.data.fill(255)
  if(comparar(a,b).pixeles!==0)throw Error();for(let i=0;i<40;i+=4)b.data[i]=b.data[i+1]=0;const r=comparar(a,b);if(r.pixeles!==10)throw Error(r.pixeles);console.log('OK 0 y 10 píxeles distintos')}
 else{const [x,y,o,max=.002]=process.argv.slice(2),r=comparar(PNG.sync.read(fs.readFileSync(x)),PNG.sync.read(fs.readFileSync(y)));if(o)fs.writeFileSync(o,PNG.sync.write(r.out));console.log(r.pixeles,r.ratio.toFixed(5));process.exit(r.ratio>+max?1:0)}
}
