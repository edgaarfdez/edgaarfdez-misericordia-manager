#include <math.h>
/* z-buffer ortográfico: guarda la altura máxima por píxel */
void rast(const float*v,const int*t,int nt,float*b,int W,int H){
 for(int i=0;i<nt;i++){const float*a=v+3*t[3*i],*c=v+3*t[3*i+1],*d=v+3*t[3*i+2];
  float D=(c[0]-a[0])*(d[1]-a[1])-(d[0]-a[0])*(c[1]-a[1]);if(fabsf(D)<1e-9f)continue;
  int x0=fmaxf(0,ceilf(fminf(a[0],fminf(c[0],d[0])))),x1=fminf(W-1,floorf(fmaxf(a[0],fmaxf(c[0],d[0]))));
  int y0=fmaxf(0,ceilf(fminf(a[1],fminf(c[1],d[1])))),y1=fminf(H-1,floorf(fmaxf(a[1],fmaxf(c[1],d[1]))));
  for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){
   float u=((x-a[0])*(d[1]-a[1])-(d[0]-a[0])*(y-a[1]))/D,w=((c[0]-a[0])*(y-a[1])-(x-a[0])*(c[1]-a[1]))/D;
   if(u<-1e-4f||w<-1e-4f||u+w>1.0001f)continue;float z=a[2]+u*(c[2]-a[2])+w*(d[2]-a[2]);if(z>b[y*W+x])b[y*W+x]=z;}}}
