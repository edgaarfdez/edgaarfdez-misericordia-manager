// Lectura de la geometría final de cada inmueble (la misma que dibuja el juego) y extracción de huecos.
// No depende de los generadores: reconoce puertas y ventanas por el material con que se dibujan.
import * as T from 'three'
import {readFileSync} from 'node:fs'
const hex=c=>{const k=new T.Color(c);return [k.r,k.g,k.b].map(v=>Math.round(v*4095)).join()}
const mapa=(l,t,m)=>l.forEach(c=>m.set(hex(c),t))
export const TIPOS=new Map()
mapa([0x35444a,0x456175,0x50687a,0x475159,0x35434d,0x69808a,0x536670,0x283544,0x465b62,0x3e5361,0x33404a,0x53636b,0x435969,0x6a7981,
 0x426073,0x829398,0x384551,0x5d727e,0x657785,0x65818b,0x475865,0x82959a,0x344653,0x4c6069,0x40515f,0x556b77,0x384653,0x596875,0x455662,
 0x647883,0x52636c,0x47535d,0x526879,0x344651,0x45535d,0x444d4c,0x546974,0x344953,0x77919a,0x889aa5,0x536976,0x60717b,0x382d35,0x7d919e,0x607473,0x455b59],'ventana',TIPOS)
mapa([0x5b453a,0x513f36,0x52483f,0x503b31,0x4c4039,0x553928,0x322c25,0x633922,0x564135,0x70472e,0x49443e,0x4c3021,0x345f51,0x6a7075,
 0x776a5d,0x959b99,0x253741,0x363838,0x777e81,0x766c62,0x71665d,0x3f4a4c],'puerta',TIPOS)
mapa([0x40525b,0x344954,0x303a3e,0x777b79,0x958f83],'bajo',TIPOS)
// Puertas y contraventanas con el color real de la foto (fachadas_doc.json reserva para ellas un tono que ningún muro usa).
for(const d of Object.values(JSON.parse(readFileSync(new URL('../../fachadas_doc.json',import.meta.url)))))for(const q of d.l){
 if(q.puerta!=null)mapa([q.puerta],'puerta',TIPOS)
}
export function triangulos(obj){
 const out=[]
 obj.updateMatrixWorld(true)
 const v=new T.Vector3()
 obj.traverse(o=>{
  if(!o.isMesh)return
  const p=o.geometry.attributes.position,c=o.geometry.attributes.color,n=p.count
  for(let i=0;i<n;i+=3){
   const t=[0,1,2].map(k=>v.fromBufferAttribute(p,i+k).applyMatrix4(o.matrixWorld).toArray())
   out.push({t,k:c?[c.getX(i),c.getY(i),c.getZ(i)].map(q=>Math.round(q*4095)).join():''})
  }
 })
 return out
}
export function normal([a,b,c]){
 const u=b.map((q,i)=>q-a[i]),v=c.map((q,i)=>q-a[i])
 const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)
 return [n.map(q=>q/(l||1)),l/2]
}
// Rectángulos verticales de puerta, ventana o bajo comercial. dentroHuella descarta las caras interiores de las cajas.
export function huecos(tris,dentroHuella){
 const caras=[]
 for(let i=0;i<tris.length;i++){
  const tipo=TIPOS.get(tris[i].k)
  if(!tipo)continue
  const [n,ar]=normal(tris[i].t)
  if(ar<.02||Math.abs(n[1])>.05)continue
  let pts=tris[i].t
  if(tris[i+1]?.k===tris[i].k){
   const [m]=normal(tris[i+1].t),comun=tris[i+1].t.filter(q=>pts.some(p=>Math.hypot(...p.map((w,j)=>w-q[j]))<1e-3)).length
   if(comun>=2&&Math.abs(m[0]*n[0]+m[2]*n[2])>.999){pts=[...pts,...tris[i+1].t];i++}
  }
  const dir=[-n[2],n[0]],s=pts.map(p=>p[0]*dir[0]+p[2]*dir[1]),y=pts.map(p=>p[1])
  const ancho=Math.max(...s)-Math.min(...s),alto=Math.max(...y)-Math.min(...y)
  if(ancho<.42||alto<.42)continue
  const x=(Math.min(...pts.map(p=>p[0]))+Math.max(...pts.map(p=>p[0])))/2,z=(Math.min(...pts.map(p=>p[2]))+Math.max(...pts.map(p=>p[2])))/2
  const fuera=[-n[0],-n[2]]
  if(dentroHuella(x+fuera[0]*.45,z+fuera[1]*.45))continue
  caras.push({tipo,x,z,ancho,y0:Math.min(...y),y1:Math.max(...y),fuera,dir})
 }
 // Agrupar piezas del mismo vano (hoja, montantes y vidrio) en un único hueco.
 caras.sort((a,b)=>b.ancho*(b.y1-b.y0)-a.ancho*(a.y1-a.y0))
 const res=[]
 for(const c of caras){
  const m=res.find(r=>Math.abs((c.x-r.x)*r.dir[0]+(c.z-r.z)*r.dir[1])<(r.ancho+c.ancho)/2-.08&&Math.abs((c.x-r.x)*r.fuera[0]+(c.z-r.z)*r.fuera[1])<.75&&
    r.fuera[0]*c.fuera[0]+r.fuera[1]*c.fuera[1]>.95&&Math.min(c.y1,r.y1)-Math.max(c.y0,r.y0)>-.02&&Math.min(c.y1,r.y1)-Math.max(c.y0,r.y0)>.25*(c.y1-c.y0))
  if(!m){res.push(c);continue}
  if(c.tipo==='puerta'&&c.y1-c.y0>1.7)m.tipo='puerta'
 }
 return res
}
