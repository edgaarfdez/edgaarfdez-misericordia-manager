// Codificador propio de BC7 (modo 6) y BC1/BC3, con mipmaps calculados en luz lineal y sin que los píxeles transparentes manchen los bordes.
// Función cerrada: se copia tal cual a un Worker. BC7 y BC3 ocupan 1/4 de la memoria de una textura RGBA; BC1, 1/8. BC7 es el que se usa si la tarjeta lo tiene: no mancha los degradados de piel.
export function codificador(){
 const LIN=new Float32Array(256),SRGB=new Uint8Array(4097);for(let i=0;i<256;i++){const c=i/255;LIN[i]=c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4)}for(let i=0;i<=4096;i++){const c=i/4096;SRGB[i]=Math.round(255*(c<=.0031308?12.92*c:1.055*Math.pow(c,1/2.4)-.055))}
 /** Mitad de tamaño. El color pesa por su opacidad. */
 function mitad(s,w,h,srgb,cobertura){const W=Math.max(1,w>>1),H=Math.max(1,h>>1),d=new Uint8Array(W*H*4);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){let r=0,g=0,b=0,a=0,p=0;for(let j=0;j<2;j++)for(let i=0;i<2;i++){const k=(Math.min(h-1,y*2+j)*w+Math.min(w-1,x*2+i))*4,q=s[k+3]+.02;p+=q;a+=s[k+3];if(srgb){r+=LIN[s[k]]*q;g+=LIN[s[k+1]]*q;b+=LIN[s[k+2]]*q}else{r+=s[k]*q;g+=s[k+1]*q;b+=s[k+2]*q}}
   const o=(y*W+x)*4;if(srgb){d[o]=SRGB[r/p*4096+.5|0];d[o+1]=SRGB[g/p*4096+.5|0];d[o+2]=SRGB[b/p*4096+.5|0]}else{d[o]=r/p+.5;d[o+1]=g/p+.5;d[o+2]=b/p+.5}d[o+3]=a/4+.5}
  void cobertura;return {d,W,H}}
 const px=new Float32Array(48),al=new Uint8Array(16),ve=new Uint8Array(16)
 const a565=(r,g,b)=>{r=r<0?0:r>255?255:r;g=g<0?0:g>255?255:g;b=b<0?0:b>255?255:b;return (r*31/255+.5|0)<<11|(g*63/255+.5|0)<<5|(b*31/255+.5|0)}
 const P=new Float32Array(12);function paleta(a,b){const e=(v,i)=>{const r=v>>11,g=v>>5&63,z=v&31;P[i]=r<<3|r>>2;P[i+1]=g<<2|g>>4;P[i+2]=z<<3|z>>2};e(a,0);e(b,3);for(let k=0;k<3;k++){P[6+k]=(2*P[k]+P[3+k])/3;P[9+k]=(P[k]+2*P[3+k])/3}}
 const ix=new Uint8Array(16);function reparte(){let err=0;for(let i=0;i<16;i++){let m=1e9,q=0;for(let k=0;k<4;k++){const r=px[i*3]-P[k*3],g=px[i*3+1]-P[k*3+1],b=px[i*3+2]-P[k*3+2],e=r*r*.9+g*g*1.5+b*b*.6;if(e<m){m=e;q=k}}ix[i]=q;err+=ve[i]?m:0}return err}
 const PESO=[1,0,2/3,1/3]
 function color(out,o,alfa){let n=0,mr=0,mg=0,mb=0;for(let i=0;i<16;i++)if(ve[i]=(!alfa||al[i]>8)?1:0){n++;mr+=px[i*3];mg+=px[i*3+1];mb+=px[i*3+2]}
  if(!n){for(let i=0;i<8;i++)out[o+i]=0;return}mr/=n;mg/=n;mb/=n;for(let i=0;i<16;i++)if(!ve[i]){px[i*3]=mr;px[i*3+1]=mg;px[i*3+2]=mb}
  let xx=0,xy=0,xz=0,yy=0,yz=0,zz=0;for(let i=0;i<16;i++){const r=px[i*3]-mr,g=px[i*3+1]-mg,b=px[i*3+2]-mb;xx+=r*r;xy+=r*g;xz+=r*b;yy+=g*g;yz+=g*b;zz+=b*b}
  let vx=1,vy=1,vz=1;for(let k=0;k<5;k++){const a=xx*vx+xy*vy+xz*vz,b=xy*vx+yy*vy+yz*vz,c=xz*vx+yz*vy+zz*vz,l=Math.max(Math.abs(a),Math.abs(b),Math.abs(c))||1;vx=a/l;vy=b/l;vz=c/l}
  const L=Math.hypot(vx,vy,vz)||1;vx/=L;vy/=L;vz/=L;let lo=1e9,hi=-1e9;for(let i=0;i<16;i++){const t=(px[i*3]-mr)*vx+(px[i*3+1]-mg)*vy+(px[i*3+2]-mb)*vz;if(t<lo)lo=t;if(t>hi)hi=t}
  const m=(hi-lo)/32;let a=a565(mr+vx*(hi-m),mg+vy*(hi-m),mb+vz*(hi-m)),b=a565(mr+vx*(lo+m),mg+vy*(lo+m),mb+vz*(lo+m));paleta(a,b);let e=reparte(),mejor=ix.slice(),A=a,B=b
  // ajuste por mínimos cuadrados: extremos óptimos para el reparto obtenido
  for(let v=0;v<2&&e>0;v++){let aa=0,ab=0,bb=0,ar=0,ag=0,az=0,br=0,bg=0,bz=0;for(let i=0;i<16;i++){const s=PESO[ix[i]],t=1-s,r=px[i*3],g=px[i*3+1],z=px[i*3+2];aa+=s*s;ab+=s*t;bb+=t*t;ar+=s*r;ag+=s*g;az+=s*z;br+=t*r;bg+=t*g;bz+=t*z}const D=aa*bb-ab*ab;if(Math.abs(D)<1e-4)break
   a=a565((ar*bb-br*ab)/D,(ag*bb-bg*ab)/D,(az*bb-bz*ab)/D);b=a565((br*aa-ar*ab)/D,(bg*aa-ag*ab)/D,(bz*aa-az*ab)/D);paleta(a,b);const q=reparte();if(q<e){e=q;mejor.set(ix);A=a;B=b}else break}
  if(A<B){const t=A;A=B;B=t;for(let i=0;i<16;i++)mejor[i]^=1}else if(A===B)mejor.fill(0)
  out[o]=A&255;out[o+1]=A>>8;out[o+2]=B&255;out[o+3]=B>>8;for(let y=0;y<4;y++)out[o+4+y]=mejor[y*4]|mejor[y*4+1]<<2|mejor[y*4+2]<<4|mejor[y*4+3]<<6}
 function alfa(out,o){let lo=255,hi=0;for(let i=0;i<16;i++){if(al[i]<lo)lo=al[i];if(al[i]>hi)hi=al[i]}out[o]=hi;out[o+1]=lo;let acc=0n;if(hi>lo)for(let i=15;i>=0;i--){const t=Math.round((hi-al[i])*7/(hi-lo));acc=acc<<3n|BigInt(t===0?0:t===7?1:t+1)}for(let k=0;k<6;k++){out[o+2+k]=Number(acc&255n);acc>>=8n}}
 // --- BC7, modo 6: un segmento RGBA por bloque, extremos de 8 bits y 16 pasos
 const W4=[0,4,9,13,17,21,26,30,34,38,43,47,51,55,60,64].map(v=>v/64),q4=new Float32Array(64),E=new Uint8Array(10),F=new Uint8Array(10),i4=new Uint8Array(16),j4=new Uint8Array(16),c4=new Float32Array(8)
 function extremo(v,o,D,opaco){let m=1e9;for(let p=opaco?1:0;p<2;p++){let e=0;for(let c=0;c<4;c++){const x=v[o+c]<0?0:v[o+c]>255?255:v[o+c];let q=(x-p)/2+.5|0;if(q>127)q=127;const d=q*2+p-x;e+=d*d}if(e<m){m=e;for(let c=0;c<4;c++){const x=v[o+c]<0?0:v[o+c]>255?255:v[o+c];let q=(x-p)/2+.5|0;D[o/4*5+c]=q>127?127:q}D[o/4*5+4]=p}}}
 function reparte4(D,I){const a=[0,1,2,3].map(c=>D[c]*2+D[4]),b=[0,1,2,3].map(c=>D[5+c]*2+D[9]),d=a.map((v,c)=>b[c]-v),l=d[0]*d[0]+d[1]*d[1]+d[2]*d[2]+d[3]*d[3]||1;let err=0;for(let i=0;i<16;i++){const k=i*4,t=((q4[k]-a[0])*d[0]+(q4[k+1]-a[1])*d[1]+(q4[k+2]-a[2])*d[2]+(q4[k+3]-a[3])*d[3])/l;let n=t<=0?0:t>=1?15:t*15+.5|0,m=1e9,r=n;for(let u=n>0?n-1:0;u<=n+1&&u<16;u++){let e=0;for(let c=0;c<4;c++){const x=q4[k+c]-a[c]-d[c]*W4[u];e+=x*x}if(e<m){m=e;r=u}}I[i]=r;err+=m}return err}
 function bc7(out,o,d,w,h,X,Y){const m=[0,0,0,0];let op=true;for(let j=0;j<4;j++)for(let i=0;i<4;i++){const k=(Math.min(h-1,Y+j)*w+Math.min(w-1,X+i))*4,n=(j*4+i)*4;for(let c=0;c<4;c++)q4[n+c]=d[k+c];if(d[k+3]<255)op=false}
  // lo transparente toma el color medio de lo visible, para no gastar precisión en lo que no se ve
  let n=0;for(let i=0;i<16;i++)if(q4[i*4+3]>8){n++;for(let c=0;c<3;c++)m[c]+=q4[i*4+c]}if(n)for(let c=0;c<3;c++)m[c]/=n;for(let i=0;i<16;i++){if(q4[i*4+3]<=8)for(let c=0;c<3;c++)q4[i*4+c]=m[c];m[3]+=q4[i*4+3]/16}
  const S=new Float64Array(10);for(let i=0;i<16;i++){const k=i*4,a=q4[k]-m[0],b=q4[k+1]-m[1],c=q4[k+2]-m[2],e=q4[k+3]-m[3];S[0]+=a*a;S[1]+=a*b;S[2]+=a*c;S[3]+=a*e;S[4]+=b*b;S[5]+=b*c;S[6]+=b*e;S[7]+=c*c;S[8]+=c*e;S[9]+=e*e}
  let v=[1,1,1,op?0:1];for(let k=0;k<6;k++){const [a,b,c,e]=v,r=[S[0]*a+S[1]*b+S[2]*c+S[3]*e,S[1]*a+S[4]*b+S[5]*c+S[6]*e,S[2]*a+S[5]*b+S[7]*c+S[8]*e,S[3]*a+S[6]*b+S[8]*c+S[9]*e],l=Math.max(...r.map(Math.abs))||1;v=r.map(x=>x/l)}
  const L=Math.hypot(...v)||1;v=v.map(x=>x/L);let lo=0,hi=0;for(let i=0;i<16;i++){const k=i*4,t=(q4[k]-m[0])*v[0]+(q4[k+1]-m[1])*v[1]+(q4[k+2]-m[2])*v[2]+(q4[k+3]-m[3])*v[3];if(t<lo)lo=t;if(t>hi)hi=t}
  for(let c=0;c<4;c++){c4[c]=m[c]+v[c]*lo;c4[4+c]=m[c]+v[c]*hi}extremo(c4,0,E,op);extremo(c4,4,E,op);let e=reparte4(E,i4)
  for(let g=0;g<2&&e>2;g++){let aa=0,ab=0,bb=0;const A=[0,0,0,0],B=[0,0,0,0];for(let i=0;i<16;i++){const t=W4[i4[i]],s=1-t;aa+=s*s;ab+=s*t;bb+=t*t;for(let c=0;c<4;c++){A[c]+=s*q4[i*4+c];B[c]+=t*q4[i*4+c]}}const D=aa*bb-ab*ab;if(Math.abs(D)<1e-4)break;for(let c=0;c<4;c++){c4[c]=(A[c]*bb-B[c]*ab)/D;c4[4+c]=(B[c]*aa-A[c]*ab)/D}extremo(c4,0,F,op);extremo(c4,4,F,op);const q=reparte4(F,j4);if(q<e){e=q;E.set(F);i4.set(j4)}else break}
  let I=0,J=5;if(i4[0]>7){I=5;J=0;for(let i=0;i<16;i++)i4[i]=15-i4[i]}
  let p=o*8;const pon=(x,b)=>{for(let k=0;k<b;k++,p++)if(x>>k&1)out[p>>3]|=1<<(p&7)};pon(64,7);for(let c=0;c<4;c++){pon(E[I+c],7);pon(E[J+c],7)}pon(E[I+4],1);pon(E[J+4],1);pon(i4[0],3);for(let i=1;i<16;i++)pon(i4[i],4)}
 function nivel(d,w,h,conAlfa,siete){const bw=Math.max(1,w+3>>2),bh=Math.max(1,h+3>>2),t=conAlfa||siete?16:8,out=new Uint8Array(bw*bh*t);
  for(let y=0;y<bh;y++)for(let x=0;x<bw;x++){const o=(y*bw+x)*t;if(siete){bc7(out,o,d,w,h,x*4,y*4);continue}for(let j=0;j<4;j++)for(let i=0;i<4;i++){const k=(Math.min(h-1,y*4+j)*w+Math.min(w-1,x*4+i))*4,n=j*4+i;px[n*3]=d[k];px[n*3+1]=d[k+1];px[n*3+2]=d[k+2];al[n]=d[k+3]}if(conAlfa)alfa(out,o);color(out,conAlfa?o+8:o,conAlfa)}return out}
 /** RGBA → niveles comprimidos. conAlfa null: lo decide la imagen. siete: BC7 en vez de BC1/BC3. */
 return function(d,w,h,{srgb=true,conAlfa=null,mips=true,siete=false}={}){if(conAlfa===null){conAlfa=false;for(let i=3;i<d.length;i+=4)if(d[i]<250){conAlfa=true;break}}
  const R=[];for(;;){R.push({data:nivel(d,w,h,conAlfa,siete),width:w,height:h});if(!mips||w===1&&h===1)break;const m=mitad(d,w,h,srgb);d=m.d;w=m.W;h=m.H}return {conAlfa,siete,mipmaps:R}}
}
/** Lectura de BC7 modo 6, para las pruebas. */
export function descomprime7({data,width:w,height:h}){const o=new Uint8Array(w*h*4),bw=Math.max(1,w+3>>2),W4=[0,4,9,13,17,21,26,30,34,38,43,47,51,55,60,64];for(let y=0;y<h;y+=4)for(let x=0;x<w;x+=4){let p=((y>>2)*bw+(x>>2))*128;const lee=b=>{let v=0;for(let k=0;k<b;k++,p++)v|=(data[p>>3]>>(p&7)&1)<<k;return v};if(lee(7)!==64)throw Error('modo');const C=[];for(let c=0;c<8;c++)C.push(lee(7));const P=[lee(1),lee(1)];for(let i=0;i<16;i++){const n=lee(i?4:3),X=x+(i&3),Y=y+(i>>2);if(X>=w||Y>=h)continue;for(let c=0;c<4;c++)o[(Y*w+X)*4+c]=(64-W4[n])*(C[c*2]*2+P[0])+W4[n]*(C[c*2+1]*2+P[1])+32>>6}}return o}
/** Descompresión de un nivel, para medir el error en las pruebas. */
export function descomprime({data,width:w,height:h},conAlfa){const o=new Uint8Array(w*h*4),t=conAlfa?16:8,bw=Math.max(1,w+3>>2);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const b=((y>>2)*bw+(x>>2))*t+(conAlfa?8:0),A=data[b]|data[b+1]<<8,B=data[b+2]|data[b+3]<<8,e=v=>[(v>>11)*255/31,(v>>5&63)*255/63,(v&31)*255/31],p=e(A),q=e(B),i=data[b+4+(y&3)]>>((x&3)*2)&3,k=[1,0,2/3,1/3][i],z=(y*w+x)*4;for(let c=0;c<3;c++)o[z+c]=p[c]*k+q[c]*(1-k)+.5;o[z+3]=255;if(conAlfa){let bits=0n;for(let j=5;j>=0;j--)bits=bits<<8n|BigInt(data[b-6+j]);const n=Number(bits>>BigInt(((y&3)*4+(x&3))*3)&7n),hi=data[b-8],lo=data[b-7];o[z+3]=n===0?hi:n===1?lo:hi+(lo-hi)*(n-1)/7+.5}}return o}
