#include <math.h>
#include <stdlib.h>
// V: x,y (pix), z (mayor = más cerca). id -1 vacío. bary u,v (peso de v1,v2)
void raster(const double*V,int nf,const int*F,int w,int h,int*id,float*zb,float*bu,float*bv){
 for(int i=0;i<w*h;i++){id[i]=-1;zb[i]=-1e30f;}
 for(int f=0;f<nf;f++){const double*a=V+3*F[3*f],*b=V+3*F[3*f+1],*c=V+3*F[3*f+2];
  double d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]);if(fabs(d)<1e-12)continue;
  int x0=(int)ceil(fmin(a[0],fmin(b[0],c[0]))-.5),x1=(int)floor(fmax(a[0],fmax(b[0],c[0]))-.5),y0=(int)ceil(fmin(a[1],fmin(b[1],c[1]))-.5),y1=(int)floor(fmax(a[1],fmax(b[1],c[1]))-.5);
  if(x0<0)x0=0;if(y0<0)y0=0;if(x1>=w)x1=w-1;if(y1>=h)y1=h-1;
  for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){double px=x+.5,py=y+.5;double u=((px-a[0])*(c[1]-a[1])-(c[0]-a[0])*(py-a[1]))/d,v=((b[0]-a[0])*(py-a[1])-(px-a[0])*(b[1]-a[1]))/d;
   if(u<-1e-9||v<-1e-9||u+v>1+1e-9)continue;float z=(float)(a[2]+u*(b[2]-a[2])+v*(c[2]-a[2]));int i=y*w+x;if(z>zb[i]){zb[i]=z;id[i]=f;bu[i]=(float)u;bv[i]=(float)v;}}}}
