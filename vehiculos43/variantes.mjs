// 0.45 · Tres carrocerías más a partir del turismo NG-1.0 (T01), deformando la malla con funciones suaves: berlina, familiar y todocamino.
// Las normales se corrigen con el jacobiano de la deformación. f(x,y,z) → [x,y,z] en metros, frente en +z.
const S=(a,b,v)=>{const t=Math.min(1,Math.max(0,(v-a)/(b-a)));return t*t*(3-2*t)}
export const VARIANTE={
 T02:{base:'T01',rueda:1,f:(x,y,z)=>{const at=S(-1.05,-1.95,z),alto=S(.965,1.03,y),luna=S(1.0,1.40,y)*S(-.75,-1.75,z);return [x*(1-.03*luna),y-.045*luna*S(1.1,1.4,y)-.01*S(1.2,1.46,y),z-.47*at*(1-alto)+.20*luna+.10*S(1.4,2.05,z)*(1-S(.7,1,y))]}},
 T03:{base:'T01',rueda:1,f:(x,y,z)=>{const at=S(-.70,-1.80,z),alto=S(.95,1.38,y);return [x*(1+.012*alto*at),y+.035*S(1.2,1.46,y)*S(-.2,-1.5,z),z-.40*at-.13*at*alto+.06*S(1.4,2.05,z)]}},
 T04:{base:'T01',rueda:1.13,f:(x,y,z)=>{const alza=.075*S(.16,.40,y),techo=.115*S(.95,1.42,y);return [x*(1.04+.015*S(1.0,1.4,y)),y+alza+techo,z*1.035-.10*S(-1.0,-1.8,z)*S(.95,1.35,y)+.05*S(1.5,2.05,z)*S(.35,.8,y)]}},
 // 0.46 · Microbús de la L1: el autobús B01 sin un tramo entre ejes y otro del voladizo trasero, para que quepa en las curvas de la línea. Se dibuja a escala .82.
 B02:{base:'B01',rueda:1,corta:[[-1.10,1.28],[-3.66,-2.56]]}}   // el segundo, ya con el primero hecho
export const mueve=(z,C)=>C.reduce((z,[a,b])=>z+(a+b)/2-(z>(a+b)/2?b:a),z)
/** Quita el tramo z∈[a,b] y junta las dos mitades. pos y nor en metros del modelo; devuelve arrays nuevos. */
export const recorta=(pos,nor,ind,C)=>C.reduce(([p,n,i],c)=>quita(p,n,i,c),[pos,nor,ind])
function quita(pos,nor,ind,[a,b]){
 const p=[],n=[],i=[],m=(a+b)/2,V=k=>[pos[k*3],pos[k*3+1],pos[k*3+2],nor[k*3],nor[k*3+1],nor[k*3+2]]
 for(let t=0;t<ind.length;t+=3)for(const [z,s] of [[b,1],[a,-1]]){let P=[V(ind[t]),V(ind[t+1]),V(ind[t+2])],Q=[];for(let k=0;k<P.length;k++){const A=P[k],B=P[(k+1)%P.length],da=s*(A[2]-z),db=s*(B[2]-z);if(da>=0)Q.push(A);if(da>=0!==db>=0){const f=da/(da-db);Q.push(A.map((v,c)=>v+(B[c]-v)*f))}}
  if(Q.length<3)continue;const o=p.length/3;for(const q of Q){p.push(q[0],q[1],q[2]-z+m);n.push(q[3],q[4],q[5])}for(let k=1;k<Q.length-1;k++)i.push(o,o+k,o+k+1)}
 return [p,n,i]
}
