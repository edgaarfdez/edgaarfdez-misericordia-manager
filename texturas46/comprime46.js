// Texturas comprimidas en la tarjeta (BC7 o S3TC) hechas al vuelo a partir de los WebP del juego: el archivo no crece y la memoria baja a 1/4.
// La codificación va en un Worker. Sin soporte (la mayoría de los móviles) o si algo falla, se usa la textura de siempre.
import * as T from 'three'
import {codificador} from './bloques46.mjs'
let hay=null,siete=false,obrero=null,n=0;const espera=new Map(),cuenta={texturas:0,MB:0,antesMB:0}
export const iniciar46=r=>{const e=n=>r.extensions.has(n);siete=e('EXT_texture_compression_bptc');hay=(siete||e('WEBGL_compressed_texture_s3tc')&&e('WEBGL_compressed_texture_s3tc_srgb'))&&typeof Worker!=='undefined'&&typeof OffscreenCanvas!=='undefined';return hay}
export const informe46=()=>({activa:!!hay,formato:hay?siete?'BC7':'S3TC':'sin comprimir',...cuenta})
function taller(){if(obrero)return obrero
 const f=`const codifica=(${codificador.toString()})();onmessage=async({data:{id,blob,op}})=>{try{const b=blob instanceof ImageBitmap?blob:await createImageBitmap(blob,{premultiplyAlpha:'none',colorSpaceConversion:'none'}),w=b.width,h=b.height,g=new OffscreenCanvas(w,h).getContext('2d',{willReadFrequently:true,colorSpace:'srgb'});g.drawImage(b,0,0);b.close();const d=g.getImageData(0,0,w,h).data,r=codifica(d,w,h,op);postMessage({id,r},r.mipmaps.map(m=>m.data.buffer))}catch(e){postMessage({id,error:String(e)})}}`
 const u=URL.createObjectURL(new Blob([f],{type:'text/javascript'}));obrero=new Worker(u);URL.revokeObjectURL(u);obrero.onmessage=({data})=>{const p=espera.get(data.id);espera.delete(data.id);data.error?p.no(Error(data.error)):p.si(data.r)};obrero.onerror=e=>{hay=false;for(const p of espera.values())p.no(Error(e.message||'Worker'));espera.clear()};return obrero}
/** bytes de un WebP, o ImageBitmap ya leído → T.CompressedTexture, o null si aquí no se puede. Lados múltiplos de 4. */
export async function comprimida46(bytes,{srgb=true,conAlfa=null,repite=false,anisotropia=4}={}){
 if(!hay)return null
 try{const r=await new Promise((si,no)=>{const id=++n;espera.set(id,{si,no});taller().postMessage({id,blob:bytes instanceof Blob||bytes instanceof ImageBitmap?bytes:new Blob([bytes],{type:'image/webp'}),op:{srgb,conAlfa,siete}})}),m=r.mipmaps[0];if(m.width%4||m.height%4)return null
  const t=new T.CompressedTexture(r.mipmaps,m.width,m.height,r.siete?T.RGBA_BPTC_Format:r.conAlfa?T.RGBA_S3TC_DXT5_Format:T.RGB_S3TC_DXT1_Format,T.UnsignedByteType);t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=repite?T.RepeatWrapping:T.ClampToEdgeWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=anisotropia;t.generateMipmaps=false;t.needsUpdate=true
  cuenta.texturas++;cuenta.MB+=r.mipmaps.reduce((s,m)=>s+m.data.length,0)/1048576;cuenta.antesMB+=m.width*m.height*4*1.333/1048576;return t
 }catch(e){console.warn('Textura comprimida:',e);return null}
}
