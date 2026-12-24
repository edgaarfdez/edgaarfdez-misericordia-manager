#include <math.h>
// interpola K canales por vértice sobre triángulos en UV; out[H*W*K], mask[H*W]
void raster(const float*uv,const float*at,const int*T,int nt,int K,int W,int H,float*out,unsigned char*mask){
 for(int t=0;t<nt;t++){const int*q=T+3*t;double x[3],y[3];for(int i=0;i<3;i++){x[i]=uv[2*q[i]]*W-.5;y[i]=uv[2*q[i]+1]*H-.5;}
  double d=(x[1]-x[0])*(y[2]-y[0])-(x[2]-x[0])*(y[1]-y[0]);if(fabs(d)<1e-12)continue;
  int x0=floor(fmin(x[0],fmin(x[1],x[2]))),x1=ceil(fmax(x[0],fmax(x[1],x[2]))),y0=floor(fmin(y[0],fmin(y[1],y[2]))),y1=ceil(fmax(y[0],fmax(y[1],y[2])));
  if(x0<0)x0=0;if(y0<0)y0=0;if(x1>=W)x1=W-1;if(y1>=H)y1=H-1;
  for(int j=y0;j<=y1;j++)for(int i=x0;i<=x1;i++){double b=((i-x[0])*(y[2]-y[0])-(x[2]-x[0])*(j-y[0]))/d,c=((x[1]-x[0])*(j-y[0])-(i-x[0])*(y[1]-y[0]))/d,a=1-b-c;
   if(a<-1e-6||b<-1e-6||c<-1e-6)continue;long o=(long)j*W+i;mask[o]=1;for(int k=0;k<K;k++)out[o*K+k]=a*at[q[0]*K+k]+b*at[q[1]*K+k]+c*at[q[2]*K+k];}}}
