// Monolito de los Xardíns de Noriega Varela: prisma de granito gris con el nombre hacia la avenida y busto y placa hacia la ría.
// Fotografías de Xosema (CC BY-SA 4.0, Wikimedia Commons); posición: ortofoto PNOA. El busto es un volumen simplificado, no un retrato,
// y la placa queda sin texto.
import * as T from 'three'
import {caja,prisma} from '../real/kit40'
import {Y} from './taller42'
import {F42} from './materiales42'
const X=-224.6,Z=507.8,W=.74,H=2.12,D=.42,G=-.12,BR=0x3a3430,c=Math.cos(G),s=Math.sin(G)
export function monolito42(b){
 const y=Y(X,Z),P=(u,v)=>[X+u*c-v*s,Z+u*s+v*c]
 caja(b,X,y-.05,Z,W,H,D,F42.marmolC,G);{const q=(u,v,h)=>{const [x,z]=P(u,v);return [x,y+h,z]},t=H-.05,e=H+.02,w=W/2,d=D/2,i=.06;for(const [m,n] of [[[-w,-d],[w,-d]],[[w,-d],[w,d]],[[w,d],[-w,d]],[[-w,d],[-w,-d]]]){const r=o=>[o[0]-Math.sign(o[0])*i,o[1]-Math.sign(o[1])*i];b.quad(q(...m,t),q(...n,t),q(...r(n),e),q(...r(m),e),F42.marmolC)}b.quad(q(-w+i,-d+i,e),q(w-i,-d+i,e),q(w-i,d-i,e),q(-w+i,d-i,e),F42.marmolC)}
 const [x,z]=P(0,-D/2-.05),[u,w]=P(0,-D/2-.012);caja(b,u,y+.78,w,.42,.3,.03,0x4a3a2c,G);caja(b,u,y+.8,w-.012,.37,.26,.02,0x2a2624,G)
 prisma(b,x,z,[[y+1.2,.1],[y+1.24,.15],[y+1.31,.13],[y+1.35,.075],[y+1.4,.075],[y+1.44,.095],[y+1.53,.112],[y+1.61,.1],[y+1.67,.05]],BR,10)
}
export function letrasMonolito42(){
 const cv=document.createElement('canvas');cv.width=256;cv.height=512;const g=cv.getContext('2d');g.fillStyle='#1d1b1c';g.textAlign='center'
 g.font='bold 40px Arial';[...'XARDÍNS'].forEach((l,i)=>g.fillText(l,60,46+i*42));g.font='italic bold 44px Georgia';[...'Noriega'].forEach((l,i)=>g.fillText(l,140,46+i*42));[...'Varela'].forEach((l,i)=>g.fillText(l,205,46+i*42))
 const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 const m=new T.Mesh(new T.PlaneGeometry(.62,1.24),new T.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,roughness:.5,polygonOffset:true,polygonOffsetFactor:-2}));const v=D/2+.006
 m.position.set(X-v*s,Y(X,Z)+1.3,Z+v*c);m.rotation.y=-G;m.name='F2_monolito_letras_mobiliario';m.userData.altimetria=true;m.userData.noColision=true;return m
}
