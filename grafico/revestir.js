// Pasa el modelo de la capilla y su entorno inmediato al material físico común. No toca posiciones ni índices:
// solo añade atributos de superficie. Interiores, imágenes y dorados conservan su material propio.
import * as T from 'three'
import {vestir} from './superficies.js'
import {material38} from './material.js'
import {N} from './capas.mjs'
import {extraerCopas} from './copas.mjs'
const FIJAS={stone:[N.silleria,0xbea588],roof:[N.pizarra,0x3a4047],walk:[N.losa,0xb1a99d],floor:[N.losa,0x9e9388],road:[N.asfalto,0x5b5d63],grass:[N.cesped,0x759152]}
const FUERA=new Set(['inside','nave','ribs','grille','ceiling','EcceHomo','Clemencia','Sacristia','Casa_Hermandad_y_ensayo','ArcoEntrada','ArcoAltar','detail'])
export function revestir(groups){
 let n=0
 for(const [clave,g] of Object.entries(groups)){
  if(!g?.isObject3D||FUERA.has(clave))continue
  g.updateMatrixWorld(true)
  for(const o of [...g.children]){
   const m=o.material
   if(!o.isMesh||o.isInstancedMesh||!m?.isMeshStandardMaterial||m.transparent||m.metalness>.2||['glow','glass','water','contact'].includes(m.name)||m.emissive.getHex())continue
   const fija=FIJAS[m.name]??(m.map&&(clave==='streets'?FIJAS.road:clave==='terrain'?FIJAS.grass:null))
   if(m.map&&!fija)continue
   const src=o.geometry.index?o.geometry.toNonIndexed():o.geometry,P=src.attributes.position,C=src.attributes.color,color=new Float32Array(P.count*3)
   const c=new T.Color(fija?fija[1]:0xffffff);if(!fija&&!m.vertexColors)c.copy(m.color)
   for(let i=0;i<P.count;i++){
    if(!fija&&m.vertexColors&&C)color.set([C.getX(i),C.getY(i),C.getZ(i)],i*3)
    else color.set([c.r,c.g,c.b],i*3)
   }
   const geo=new T.BufferGeometry()
   for(const k of ['position','normal','uv'])if(src.attributes[k])geo.setAttribute(k,src.attributes[k])
   geo.setAttribute('color',new T.BufferAttribute(color,3))
   if(clave==='town'&&!fija){ // los setos de la capilla se dibujan como follaje, en su mismo sitio
    const r=extraerCopas({pos:Array.from(P.array),rgb:Array.from(color)},true)
    if(r.copas){for(const k of ['normal','uv'])geo.deleteAttribute(k);geo.setAttribute('position',new T.Float32BufferAttribute(r.pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(r.rgb,3));geo.computeVertexNormals()}
   }
   // Normal por cara: el despiece de piedra se orienta con el paño, no con el sombreado suavizado
   const plano=geo.clone();plano.deleteAttribute('normal');plano.computeVertexNormals()
   vestir(plano,{contexto:clave==='terrain'||clave==='streets'?'pavimento':'piedra',id:'capilla'})
   for(const k of ['capa38','uv38','acabado35'])geo.setAttribute(k,plano.attributes[k])
   if(fija){const a=geo.attributes.capa38.array;for(let i=0;i<a.length;i+=4)a[i]=fija[0]}
   const nuevo=material38({side:m.side});nuevo.name=m.name
   o.geometry=geo;o.material=nuevo;n++
  }
 }
 return n
}
