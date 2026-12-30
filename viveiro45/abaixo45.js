// Calle de Abaixo (rúa Pastor Díaz), Díaz Freijo e Irmáns Vilar Ponte: lo menudo que da vida a la calle (viveiro45/fuente/abaixo45.py).
import * as T from 'three'
import D from './abaixo45.json' with {type:'json'}
import {acera44} from '../cero/ambito44.js'
import {caja} from '../real/kit40.js'
import {viga} from '../mise41/taller41.js'
import {registrarFarola} from '../fachadas35.js'
const HIERRO=0x1f2223,CABLE=0x26282a,FUNDICION=0x3b3835
export function abaixo45(b){
 for(const [x,z,nx,nz] of D.faroles){const y=acera44(x+nx*.8,z+nz*.8)+3.55,a=Math.atan2(nz,nx),q=(d,h)=>[x+nx*d,y+h,z+nz*d]
  caja(b,...q(.03,-.32),.05,.75,.16,HIERRO,a);viga(b,q(.03,.28),q(.78,.34),.035,.035,HIERRO);viga(b,q(.05,-.2),q(.36,.06),.03,.03,HIERRO);viga(b,q(.36,.06),q(.62,.3),.03,.03,HIERRO)
  // Linterna fernandina: base, cuatro cristales, tejadillo y remate
  const L=q(.72,0),C=[[-1,-1],[1,-1],[1,1],[-1,1]],e=(r,h)=>C.map(([i,j])=>[L[0]+(i*nx-j*nz)*r,L[1]+h,L[2]+(i*nz+j*nx)*r]),A=e(.11,-.42),B=e(.19,.02),R=e(.24,.02),K=e(.07,.24)
  for(let i=0;i<4;i++){const j=(i+1)%4;b.quad(A[i],B[i],B[j],A[j],0xf1e3bd);b.quad(R[i],K[i],K[j],R[j],HIERRO);viga(b,A[i],B[i],.026,.026,HIERRO);viga(b,B[i],B[j],.03,.03,HIERRO)}
  b.quad(A[0],A[1],A[2],A[3],HIERRO);caja(b,L[0],L[1]+.23,L[2],.05,.12,.05,HIERRO,a);registrarFarola(L[0],L[1]-.2,L[2])}
 for(const [k,l] of D.cables.entries()){let p=null
  l.forEach(([x,z],i)=>{const h=acera44(x,z)+3.28+(k%2)*.1,q=[x,h-(i%2)*.05,z];if(p)for(const o of [0,.045])viga(b,[p[0],p[1]+o,p[2]],[q[0],q[1]+o*.8,q[2]],.022,.022,CABLE);p=q})}
}
export function registros45(b){
 for(const [x,z,g] of D.registros){const y=acera44(x,z)+.016,n=20,r=g?.36:.3;for(let i=0;i<n;i++){const a=i/n*Math.PI*2,c=(i+1)/n*Math.PI*2,P=(t,s)=>[x+Math.cos(t)*s,acera44(x+Math.cos(t)*s,z+Math.sin(t)*s)+.016,z+Math.sin(t)*s];b.tri([x,y,z],P(c,r-.05),P(a,r-.05),i%2?FUNDICION:0x444039);b.quad(P(a,r-.05),P(c,r-.05),P(c,r),P(a,r),0x57534c)}}
 for(const [x,z,a] of D.sumideros){const c=Math.cos(a),s=Math.sin(a),P=(u,v)=>{const X=x+c*u-s*v,Z=z+s*u+c*v;return [X,acera44(X,Z)+.015,Z]};b.quad(P(-.25,.15),P(.25,.15),P(.25,-.15),P(-.25,-.15),0x2a2b2b);for(let i=-3;i<=3;i++)b.quad(P(i*.07-.018,.13).map((v,k)=>k===1?v+.004:v),P(i*.07+.018,.13).map((v,k)=>k===1?v+.004:v),P(i*.07+.018,-.13).map((v,k)=>k===1?v+.004:v),P(i*.07-.018,-.13).map((v,k)=>k===1?v+.004:v),0x5a5b59)}
}
