// Planta del atlas. Luz y despiece interpretados a partir de las dos vistas OVC.
export function valado(b,H,fine){
 const y=H(795), top=y+9.6, stone=0x938776
 const pos=(u,h,d)=>[-67.14+u-.81*d,h,791.805+.105*u+d*(5.99+.055*u)]
 const side=(u,h,d)=>pos(u,h,d)
 const quad=(a,c,e,f,col)=>b.quad(a,c,e,f,col)
 const n=fine?20:10
 for(const d of [0,1]){
  const R=(l,r,a,z,col,o=d)=>quad(pos(l,a,o),pos(r,a,o),pos(r,z,o),pos(l,z,o),col)
  const l=d?-4.61:-4.36,r=d?4.22:4.43
  R(l,-1.47,y-.7,top,stone);R(1.47,r,y-.7,top,stone)
  for(let j=0;j<n;j++){
   const arc=(k,r,t)=>pos(r*Math.cos(k*Math.PI/n),y+1.78+r*Math.sin(k*Math.PI/n),t)
   const a=arc(j,1.47,d),c=arc(j+1,1.47,d)
   quad(a,c,[c[0],top,c[2]],[a[0],top,a[2]],stone)
   if(!d)quad(a,c,arc(j+1,1.47,1),arc(j,1.47,1),0x726856)
   const t=d?1.014:-.014
   quad(arc(j,1.47,t),arc(j+1,1.47,t),arc(j+1,1.82,t),arc(j,1.82,t),[0xae9e87,0xbaa98f,0xa49580][j%3])
  }
  for(const s of [-1,1]){
   const u=s*1.47
   if(!d)quad(pos(u,y-.7,0),pos(u,y-.7,1),pos(u,y+1.78,1),pos(u,y+1.78,0),0x736957)
   for(let j=0;j<6;j++)R(u,u+s*.35,y-.6+j*.4,y-.22+j*.4,0xb09e85,d?1.014:-.014)
   const x=s*1.26
   R(x-.46,x+.46,y+6.78,y+8.38,0x554f43,d?1.008:-.008)
   R(x-.61,x+.61,y+8.38,y+8.58,0xb9a890,d?1.02:-.02)
  }
  if(fine)for(let j=0;j<22;j++){
   const h=y+j*.43
   for(let x=l;x<r-.15;x+=1.17){
    if(h<y+3.7&&Math.abs(x+.55)<2.45)continue
    R(x,Math.min(x+1.14,r),h,h+.398,[0x948777,0x897d6d,0x9b9080,0x9f9383][Math.abs(Math.floor(x*7)+j*13)%4],d?1.002:-.002)
   }
  }
 }
 for(const [a,c] of [[-4.36,-4.61],[4.43,4.22]])quad(side(a,y-.7,0),side(c,y-.7,1),side(c,top,1),side(a,top,0),stone)
 quad(pos(-4.36,top,0),pos(4.43,top,0),pos(4.22,top,1),pos(-4.61,top,1),0x716b60)
}
// Centros aproximados de grupos de copa visibles en PNOA, sin asignar especie.
export function prado(b,H){
 for(const [x,z] of [[-149.3,831],[-131.7,834.6],[-121.8,840.4],[-105.7,840.1],[-95.9,842.4],[-122.8,872.2],[-136.2,872],[-98.7,886.7],[-109.5,883.6],[-141.8,861.8],[-120.4,829.3]]){
  const y=H(z),r=3.3+Math.sin(x)
  b.block(x,y-.22,z,.4,r,.4,0x695949)
  const p=(j,k)=>[x+r*Math.cos(j*Math.PI/4)*Math.sin(k*Math.PI/4),y+1.47*r-r*1.17*Math.cos(k*Math.PI/4),z+r*Math.sin(j*Math.PI/4)*Math.sin(k*Math.PI/4)]
  for(let j=0;j<8;j++)for(let k=0;k<4;k++){
   const col=[0x354f35,0x41633b,0x567947,0x71914f][k]
   if(k)b.tri(p(j,k),p(j+1,k),p(j+1,k+1),col)
   if(k<3)b.tri(p(j,k),p(j+1,k+1),p(j,k+1),col)
  }
 }
}
