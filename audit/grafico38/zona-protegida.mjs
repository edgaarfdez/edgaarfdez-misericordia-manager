// Zona protegida (orilla de la Misericordia y puente): vuelca cada triángulo (posición a 0,1 mm y color) SIN el nombre del material,
// que en la 0.38.1 cambia a propósito. Se ejecuta desde la raíz de cada versión:
//   node audit/grafico38/zona-protegida.mjs salida.txt   ·   después: --comparar base.txt actual.txt
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import path from 'node:path'
if(process.argv[2]==='--comparar'){
 const [a,b]=process.argv.slice(3).map(f=>readFileSync(f,'utf8').split('\n').filter(Boolean)),m=new Map()
 for(const l of a)m.set(l,(m.get(l)||0)+1)
 let nuevos=0;const nuevo=new Map();for(const l of b){const n=m.get(l)||0;if(n)n===1?m.delete(l):m.set(l,n-1);else{nuevos++;const k=l.split('|')[0];nuevo.set(k,(nuevo.get(k)||0)+1)}}
 // Lo único que puede faltar son las copas y troncos poliédricos, que ahora dibuja el arbolado instanciado en los mismos puntos
 const falta=new Map();let ausentes=0
 for(const [l,n] of m){ausentes+=n;const [o,t]=l.split('|'),c=t.split(';')[0].split(',').slice(3).join();const k=o+' '+c;falta.set(k,(falta.get(k)||0)+n)}
 console.log(JSON.stringify({base:a.length,actual:b.length,nuevos,ausentes,nuevoPorObjeto:Object.fromEntries(nuevo),ausentePorColor:Object.fromEntries([...falta].sort((x,y)=>y[1]-x[1]))},null,1))
}else{
 const raiz=process.cwd(),{protegido}=await import(pathToFileURL(path.join(raiz,'audit/urbano/ambito.mjs'))),m=await import(pathToFileURL(path.join(raiz,'audit/escena29.mjs')))
 const {scene,city,T,district,mapData,extra,replaced}=m;city.update(-64,406,80,2,1300)
 for(const o of city.active.values())scene.remove(o)
 scene.updateMatrixWorld(true)
 const L=[],v=new T.Vector3(),M=new T.Matrix4(),I=new T.Matrix4()
 const mete=(r,nombre)=>r.traverse(o=>{if(!o.isMesh)return;const p=o.geometry.attributes.position,c=o.geometry.attributes.color,g=o.geometry.index
  for(let n=0;n<(o.isInstancedMesh?o.instanceMatrix.count:1);n++){M.copy(o.matrixWorld);if(o.isInstancedMesh){o.getMatrixAt(n,I);M.multiply(I)}
   for(let i=0;i<(g?g.count:p.count);i+=3){const q=[0,1,2].map(k=>{const j=g?g.getX(i+k):i+k;v.fromBufferAttribute(p,j).applyMatrix4(M);return [v.x,v.y,v.z,c?c.getX(j):0,c?c.getY(j):0,c?c.getZ(j):0]})
    if(protegido((q[0][0]+q[1][0]+q[2][0])/3,(q[0][2]+q[1][2]+q[2][2])/3))L.push(nombre+'|'+q.map(w=>w.map(t=>Math.round(t*1e4)).join()).join(';'))}}})
 for(const o of scene.children)mete(o,o.name||o.userData.suelo||Object.entries(m.groups).find(([,g])=>g===o)?.[0]||'objeto')
 for(const f of [...mapData.buildings,...extra.models]){const row=f.slice(),id=row[0];if(replaced.has(id)||!protegido(row[2],row[3])||['151332587','151229065','151228821'].includes(id))continue
  if(extra.levels[id]){row[5]=extra.levels[id];row[4]=row[5]*3+.6}for(const fino of [true,false])mete(district([row],fino),'inmueble '+id+(fino?' detalle':' lejano'))}
 L.sort();writeFileSync(process.argv[2],L.join('\n'));console.log(L.length,createHash('sha256').update(L.join('\n')).digest('hex'))
}
