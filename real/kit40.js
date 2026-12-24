// Piezas comunes de la reconstrucción 0.39. Trabajan en cotas absolutas: b debe ser batch({modelo:true}).
export const T2=Math.PI*2
export function prisma(b,x,z,filas,k,n=8,giro=0){            // cuerpo de revolución por secciones [alto, radio]
 const p=(f,i)=>[x+f[1]*Math.cos(giro+i*T2/n),f[0],z+f[1]*Math.sin(giro+i*T2/n)]
 for(let j=1;j<filas.length;j++)for(let i=0;i<n;i++)b.quad(p(filas[j-1],i),p(filas[j],i),p(filas[j],i+1),p(filas[j-1],i+1),Array.isArray(k)?k[j-1]:k)
 const f=filas.at(-1);if(f[1]>.01)for(let i=1;i<n-1;i++)b.tri(p(f,0),p(f,i+1),p(f,i),Array.isArray(k)?k.at(-1):k)
}
export function caja(b,x,y,z,w,h,d,k,a=0,sinBase=true){       // caja con origen en su base; a = giro en planta (dirección del ancho)
 const c=Math.cos(a),s=Math.sin(a),q=(i,j,Y)=>[x+c*w*i/2-s*d*j/2,Y,z+s*w*i/2+c*d*j/2]
 const A=[q(-1,-1,y),q(1,-1,y),q(1,1,y),q(-1,1,y)],B=[q(-1,-1,y+h),q(1,-1,y+h),q(1,1,y+h),q(-1,1,y+h)]
 b.quad(B[3],B[2],B[1],B[0],k)
 if(!sinBase)b.quad(A[0],A[1],A[2],A[3],k)
 for(let i=0;i<4;i++){const j=(i+1)%4;b.quad(A[i],B[i],B[j],A[j],k)}
}
export function plano(b,p,y,k){                                // polígono convexo horizontal mirando arriba; y número o función
 const Y=typeof y==='function'?y:()=>y,v=p.map(([x,z])=>[x,Y(x,z),z])
 for(let i=2;i<v.length;i++){const [A,B,C]=[v[0],v[i-1],v[i]];((B[2]-A[2])*(C[0]-A[0])-(B[0]-A[0])*(C[2]-A[2])>0)?b.tri(A,B,C,k):b.tri(A,C,B,k)}
}
export function muro(b,p,y0,y1,k,ida=true){                    // paño vertical a lo largo de una polilínea; y0,y1 números o funciones(i)
 const f=typeof y0==='function'?y0:()=>y0,g=typeof y1==='function'?y1:()=>y1
 for(let i=1;i<p.length;i++){const a=p[i-1],c=p[i],q=[[a[0],f(i-1),a[1]],[a[0],g(i-1),a[1]],[c[0],g(i),c[1]],[c[0],f(i),c[1]]];ida?b.quad(...q,k):b.quad(...q.reverse(),k)}
}
export function paralela(p,d){                                 // polilínea desplazada a su izquierda, a inglete
 const n=(a,c)=>{const l=Math.hypot(c[0]-a[0],c[1]-a[1])||1;return [-(c[1]-a[1])/l,(c[0]-a[0])/l]}
 return p.map((q,i)=>{const u=i?n(p[i-1],q):n(q,p[1]),v=i<p.length-1?n(q,p[i+1]):u;let m=[u[0]+v[0],u[1]+v[1]];const l=Math.hypot(...m)||1;m=[m[0]/l,m[1]/l];const f=d/Math.max(.4,m[0]*v[0]+m[1]*v[1]);return [q[0]+m[0]*f,q[1]+m[1]*f]})
}
export function albardilla(b,p,ancho,y0,y1,k){                  // muro con grueso y coronación; y0,y1 por vértice
 const I=paralela(p,ancho/2),D=paralela(p,-ancho/2)
 muro(b,I,y0,y1,k,false);muro(b,D,y0,y1,k,true);const g=typeof y1==='function'?y1:()=>y1
 for(let i=1;i<p.length;i++)b.quad([D[i-1][0],g(i-1),D[i-1][1]],[I[i-1][0],g(i-1),I[i-1][1]],[I[i][0],g(i),I[i][1]],[D[i][0],g(i),D[i][1]],k)
 for(const i of [0,p.length-1]){const q=[[I[i][0],y0 instanceof Function?y0(i):y0,I[i][1]],[I[i][0],g(i),I[i][1]],[D[i][0],g(i),D[i][1]],[D[i][0],y0 instanceof Function?y0(i):y0,D[i][1]]];b.quad(...(i?q:q.reverse()),k)}
}
// Banco bajo de la explanada: losa de granito y tablones oscuros (Street View, ago 2026)
export function bancoLosa(b,x,y,z,a=0){
 caja(b,x,y,z,3.2,.17,1.15,0xb7b3aa,a)
 for(const d of [-.5,.5])caja(b,x+Math.cos(a)*d,y+.17,z+Math.sin(a)*d,.16,.1,.5,0x3b3a38,a)
 for(let i=0;i<5;i++)caja(b,x-Math.sin(a)*(i-2)*.13,y+.27,z+Math.cos(a)*(i-2)*.13,1.8,.16,.115,i%2?0x5a4334:0x523c2f,a)
}
export function mata(b,x,y,z,w,h,d,n,tonos=[0x3f5a30,0x4d6b38,0x5c7c42]){ // seto irregular: ramilletes cruzados
 let s=Math.round(x*31+z*57)|0;const r=()=>((s=(s*9301+49297)%233280+233280)%233280)/233280
 for(let i=0;i<n;i++){
  const u=x+(r()-.5)*w,v=z+(r()-.5)*d,H=h*(.6+.5*r()),t=r()*6.3,q=.16+.16*r(),k=tonos[i%tonos.length]
  for(const g of [t,t+2.1,t+4.2]){const c=Math.cos(g)*q,m=Math.sin(g)*q;b.tri([u-c,y+H*.25,v-m],[u+c,y+H*.35,v+m],[u+m*.8,y+H,v-c*.8],k);b.tri([u+c,y+H*.35,v+m],[u-c,y+H*.25,v-m],[u+m*.8,y+H,v-c*.8],k)}
 }
}
// Balaustrada de piedra artificial: zócalo, balaustres torneados, pasamanos y pilastras
export function balaustrada(b,p,base,{alto=.92,paso=.3,pilastra=4.6,k=0xc9bfa9,fino=true}={}){
 for(let i=1;i<p.length;i++){
  const a=p[i-1],c=p[i],L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(L<.05)continue
  const g=Math.atan2(c[1]-a[1],c[0]-a[0]),q=s=>[a[0]+(c[0]-a[0])*s/L,a[1]+(c[1]-a[1])*s/L],n=Math.max(1,Math.round(L/pilastra))
  for(let j=0;j<n;j++){
   const s0=L*j/n,s1=L*(j+1)/n,m=q((s0+s1)/2),y=base(...m),w=s1-s0
   caja(b,m[0],y-.05,m[1],w,.19,.30,k,g);caja(b,m[0],y+alto-.13,m[1],w,.13,.32,k,g,false)
   const nb=Math.max(1,Math.round((w-.45)/paso))
   for(let i2=0;i2<nb;i2++){const [x,z]=q(s0+.32+(w-.64)*(i2+.5)/nb);prisma(b,x,z,[[y+.14,.075],[y+.2,.05],[y+.36,.088],[y+.62,.045],[y+.74,.07],[y+alto-.13,.075]],k,fino?6:4)}
   const [x,z]=q(s0),Y=base(x,z);caja(b,x,Y-.05,z,.42,alto+.03,.42,k,g);caja(b,x,Y+alto-.02,z,.5,.09,.5,0xd3cab5,g)
  }
 }
 const [x,z]=p.at(-1),Y=base(x,z);caja(b,x,Y-.05,z,.42,alto+.03,.42,k);caja(b,x,Y+alto-.02,z,.5,.09,.5,0xd3cab5)
}
export function barandillaHierro(b,p,base,{alto=.98,k=0x2f3633,paso=.13}={}){
 for(let i=1;i<p.length;i++){
  const a=p[i-1],c=p[i],L=Math.hypot(c[0]-a[0],c[1]-a[1]),g=Math.atan2(c[1]-a[1],c[0]-a[0]),n=Math.max(1,Math.round(L/1.5))
  for(let j=0;j<n;j++){
   const f=t=>[a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t],[x,z]=f((j+.5)/n),y=base(x,z),w=L/n
   caja(b,x,y+alto-.05,z,w,.05,.06,k,g,false);caja(b,x,y+.1,z,w,.035,.04,k,g,false)
   const m=Math.round(w/paso);for(let i2=0;i2<m;i2++){const [u,v]=f((j+(i2+.5)/m)/n);caja(b,u,y+.12,v,.018,alto-.16,.018,k,g)}
   const [u,v]=f(j/n);caja(b,u,base(u,v),v,.055,alto,.055,k,g)
  }
  const [u,v]=c;caja(b,u,base(u,v),v,.055,alto,.055,k,g)
 }
}
// Báculo municipal: caña de fundición oscura abajo y tubo gris arriba (Street View)
export function posteAlto(b,x,y,z,{alto=9.5,focos=0,a=0}={}){
 prisma(b,x,z,[[y,.2],[y+.12,.17],[y+4.4,.115],[y+4.45,.075],[y+alto,.05]],[0x34373b,0x34373b,0x34373b,0x8e9494],8)
 const c=Math.cos(a),s=Math.sin(a)
 for(let i=0;i<focos;i++){const d=(i-(focos-1)/2)*.7;caja(b,x+c*d,y+alto-.2,z+s*d,.42,.34,.3,0x3a3e42,a+.4*(i?1:-1),false)}
 if(!focos){caja(b,x+c*.75,y+alto-.06,z+s*.75,1.5,.06,.06,0x8e9494,a,false);caja(b,x+c*1.6,y+alto-.12,z+s*1.6,.62,.12,.24,0x565c60,a,false);caja(b,x+c*1.6,y+alto-.135,z+s*1.6,.5,.015,.18,0xffe6bc,a,false)}
}
