// Relieve real que rodea el mapa (18 × 13,5 km): MDT25 y ortofoto PNOA del IGN (CC BY 4.0 scne.es), fase2/fuente/horizonte.py.
// Solo se dibuja a pie de calle y en tercera persona. Un único lote de 13.850 triángulos sin sombras ni colisión.
import * as T from 'three'
import D from './horizonte42.json'
import O from './horizonte42_orto.json'
const bytes=s=>typeof atob==='function'?Uint8Array.from(atob(s),c=>c.charCodeAt(0)):Uint8Array.from(Buffer.from(s,'base64'))
export function horizonte42(){
 const q=new Int16Array(bytes(D.p).buffer),n=q.length/3,p=new Float32Array(q.length),uv=new Float32Array(n*2)
 for(let i=0;i<n;i++){const x=q[i*3],z=q[i*3+2];p[i*3]=x;p[i*3+1]=q[i*3+1]/10;p[i*3+2]=z;uv[i*2]=D.u[0]*x+D.u[1]*z+D.u[2];uv[i*2+1]=D.v[0]*x+D.v[1]*z+D.v[2]}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(new T.BufferAttribute(new Uint16Array(bytes(D.i).buffer),1));g.computeVertexNormals()
 const m=new T.MeshStandardMaterial({color:0xffffff,roughness:1,metalness:0})
 if(typeof Image!=='undefined'&&typeof document!=='undefined'){const t=new T.TextureLoader().load(O.jpg);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;m.map=t}
 const o=new T.Mesh(g,m);o.name='Horizonte_IGN';o.userData.altimetria=true;o.userData.noColision=true;o.receiveShadow=o.castShadow=false;o.matrixAutoUpdate=false;o.visible=false
 return o
}
