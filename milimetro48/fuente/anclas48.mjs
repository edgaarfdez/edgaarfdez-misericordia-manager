// Saca de los generadores de fachada los puntos donde se apoya el microdetalle: muros, hojas de puerta, bajantes, locales y cornisas.
//   node --max-old-space-size=5500 milimetro48/fuente/anclas48.mjs /tmp/anclas48.json
// Los generadores no se modifican: los avisos se inyectan solo en esta compilación de trabajo (misma técnica que rescate44/fuente/anclas.mjs).
import fs from 'node:fs'
globalThis.__a48=[]
const antes=fs.readFileSync('audit/escena29.mjs','utf8'),inyecta=`
 api.onLoad({filter:/[/]constructivo\\.js$/},args=>{let s=read(args.path,'utf8')
  const pon=(a,b)=>{if(!s.includes(a))throw Error('Cambió constructivo.js: '+a);s=s.replace(a,b)}
  pon(" zocalo();remate()"," zocalo();remate();{const W=[];for(let x=.02;x<=L;x+=Math.min(.6,Math.max(.1,L-.04)))W.push([...pt(Math.min(x,L-.02),F.g(Math.min(x,L-.02)),0)].map(v=>+v.toFixed(3)).concat(+Math.min(x,L-.02).toFixed(2)));__a48.push({t:'muro',id,k:b.cota,L,top,h,step,y0,viejo,piedra,ano:ano(id),n:n+':'+j,q0:pt(0,0,0),u:pt(1,0,0),v:pt(0,0,1),huecos:huecos.map(v=>v.map(z=>+z.toFixed(2))),vuelo:filas.map((f,r)=>/[GgBb^]/.test(f)?base+r:-1).filter(r=>r>0),base,W,color:muro})}")
  pon("function puerta(l,w,e,ht,p,medio,hr){","function puerta(l,w,e,ht,p,medio,hr){__a48.push({t:'hoja',id,k:b.cota,madera:viejo||q.puerta!=null,doble:w>1.25,w,alto:ht>2.25?ht-.42:ht,p:pt(l,e,p),q:pt(l,e,p+1),l});")
  pon("function escaparate(l,w,e,ht,entra,modulo,r){","function escaparate(l,w,e,ht,entra,modulo,r){__a48.push({t:'local',id,k:b.cota,w,ht,entra,p:pt(l,e,0),q:pt(l,e,1),l});")
  pon("const o=.045,y1=top-.62","const o=.045,y1=top-.62;__a48.push({t:'bajante',k:b.cota,y1,y0:F.g(l)+.02,p:pt(l,F.g(l)+.02,0),q:pt(l,F.g(l)+.02,1)})")
  return {contents:s}})
`
const s=antes.replace("api.onLoad({filter:/[/]urban\\.js$/}",inyecta+" api.onLoad({filter:/[/]urban\\.js$/}")
if(s===antes)throw Error('Cambió audit/escena29.mjs')
fs.writeFileSync('audit/.escena48.mjs',s)
let m;try{m=await import('../../audit/.escena48.mjs')}finally{fs.unlinkSync('audit/.escena48.mjs')}
const {district,mapData,extra,replaced}=m;__a48.length=0
for(const o of [...mapData.buildings,...extra.models,['r2588568',[],294,560],['r8113888',[],-297.56,667.3],['r2627706',[],-158.41,623.74],['r2627707',[],-215.62,538.27]]){
 const row=o.slice(),id=row[0];if(replaced.has(id)||['151332587','151229065','151228821'].includes(id))continue
 if(extra.levels[id]){row[5]=extra.levels[id];row[4]=row[5]*3+.6}
 district([row],2).traverse(q=>q.geometry?.dispose())
}
// Cada fachada se levanta dos veces en la compilación de trabajo: se queda una
const vistos=new Set(),sale=__a48.filter(a=>{const k=[a.t,...(a.p??a.q0).map(v=>Math.round(v*50)),a.n??''].join();if(vistos.has(k)||!Number.isFinite(a.k))return false;vistos.add(k);return true})
fs.writeFileSync(process.argv[2],JSON.stringify(sale));const c={};for(const a of sale)c[a.t]=(c[a.t]||0)+1;console.log(c)
process.exit(0)
