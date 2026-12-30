// Vecinos con rostro y ropa de la biblioteca Nueva Generación (MM-CAR + MM-ROP), rescatados en 0.44. Solo dibuja.
// Cada persona de la simulación tiene siempre la misma cara. A menos de RETRATO.entra metros sustituye al cuerpo de baja resolución
// con el mismo clip, la misma fase y los mismos colores. Las hojas de textura se descodifican la primera vez que hacen falta.
import * as T from 'three'
import {inflateSync} from 'fflate'
import {leer} from './personas44.bin'
import {comprimida46} from '../texturas46/comprime46.js'
import {Multitud} from '../mise41/avatar/mm-animacion.js'
export const RETRATO={entra:16,sale:20,porCara:4}
let paquete
const abrir=()=>paquete??=leer().then(b=>{
 const n=new DataView(b.buffer,b.byteOffset).getUint32(0,true)
 return {fichas:JSON.parse(new TextDecoder().decode(b.subarray(4,4+n))),trozo:([o,l])=>b.slice(4+n+o,4+n+o+l)}
})
function geometria(f,z){
 const {nv,ni}=f,g=new T.BufferGeometry();let o=0
 // Diferencias por componente: ver planos() en rescate44/fuente/personas.mjs
 const b16=(C,n,k)=>{const r=new C(n*k);for(let c=0;c<k;c++){let a=0;for(let e=0;e<n;e++){const v=z[o+e]|z[o+n+e]<<8;a=a+(v>>>1^-(v&1))&65535;r[e*k+c]=a}o+=n*2}return r}
 const b8=(C,n,k)=>{const r=new C(n*k);for(let c=0;c<k;c++){let a=0;for(let e=0;e<n;e++)r[e*k+c]=a=a+z[o+e]&255;o+=n}return r}
 const pon=(k,a,n,norma)=>g.setAttribute(k,new T.BufferAttribute(a,n,norma))
 const p=b16(Int16Array,nv,3),P=new Float32Array(nv*3);for(let i=0;i<p.length;i++)P[i]=p[i]/16000
 pon('position',P,3);pon('uv',b16(Uint16Array,nv,2),2,true);g.setIndex(new T.BufferAttribute(b16(Uint16Array,ni,1),1))
 pon('normal',b8(Int8Array,nv,3),3,true);pon('skinIndex',b8(Uint8Array,nv,4),4);pon('skinWeight',b8(Uint8Array,nv,4),4,true);pon('color',b8(Uint8Array,nv,3),3,true)
 pon('aZona',Float32Array.from(b8(Uint8Array,nv,1)),1);return g
}
export {geometria as geometria44}
async function textura(b,color){
 const c=color&&await comprimida46(b,{conAlfa:true});if(c)return c
 const i=await createImageBitmap(new Blob([b],{type:'image/webp'}),{premultiplyAlpha:'none',colorSpaceConversion:'none'}),t=new T.Texture(i)
 t.flipY=false;t.colorSpace=color?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=4;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true;return t
}
/** grupo: donde cuelgan las mallas. tallas: {R,H} por talla, ya horneadas. nombres: clips disponibles. */
export async function crearRetratos(grupo,B,H,nombres){
 const {fichas,trozo}=await abrir(),porTalla={}
 fichas.forEach((f,i)=>{if(B.tallas[f.talla])(porTalla[f.talla]??=[]).push({f,i,g:null})})
 const tono=new T.Color();let reloj=0
 async function levantar(c){
  const {f}=c,[mapa,normal]=await Promise.all([textura(trozo(f.color),true),textura(trozo(f.normal),false)]),R=B.tallas[f.talla]
  const m=new Multitud(R,nombres.filter(n=>R.clips[n]),{max:RETRATO.porCara,lod:1,fps:20,colores:B.colores,horneado:H[f.talla],pieza:{geometria:geometria(f,inflateSync(trozo(f.geo))),mapa,normal}})
  m.malla.name='Retrato44_'+f.id;m.malla.visible=false;m.malla.userData.noColision=true;m.malla.userData.ids35=[];grupo.add(m.malla)
  c.tex=[mapa,normal];c.g={m,R,libres:[],por:new Map(),n:0,fino:true,max:RETRATO.porCara}
 }
 const cara=(n,t,r)=>{const l=porTalla[t];return l&&(n.__c44??=l[Math.floor(r*l.length)%l.length])}
 return {
  /** Piel y pelo de la cara que le toca, para que el cuerpo lejano tenga los mismos. */
  tintes(n,t,r){const c=cara(n,t,r);return c&&(c.tintes??={piel:'#'+tono.setRGB(...c.f.tono).getHexString(),pelo:'#'+tono.setRGB(...c.f.pelo).getHexString()})},
  /** Grupo de dibujo de la persona si está cerca y su cara ya está lista. */
  para(n,t,r,d){
   const c=cara(n,t,r);if(!c)return null;if(d<RETRATO.sale)c.visto=reloj;if(d>(c.g?.por.has(n)?RETRATO.sale:RETRATO.entra))return null
   if(!c.g){c.pide??=levantar(c).catch(e=>console.warn('Retrato:',e));return null}
   return c.g.por.has(n)||c.g.libres.length||c.g.n<RETRATO.porCara?c.g:null
  },
  /** Un rostro que nadie lleva cerca desde hace medio minuto devuelve su memoria. Se vuelve a leer si hace falta. */
  poda(dt){reloj+=dt;for(const l of Object.values(porTalla))for(const c of l)if(c.g&&!c.g.por.size&&reloj-(c.visto??reloj)>30){c.g.m.destruye();for(const t of c.tex)t.dispose();c.g=c.tex=c.pide=null}},
  get grupos(){return Object.values(porTalla).flat().map(c=>c.g).filter(Boolean)}
 }
}
