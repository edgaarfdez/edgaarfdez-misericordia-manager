#include <math.h>
#include <string.h>
// rellena atributos por triangulos: xy (n*3*2 px), at (n*3*k), z opcional -> out h*w*k, cov
void ras(int n,const float*xy,const float*at,int k,int w,int h,float*out,float*zb,int usez){
 for(int t=0;t<n;t++){const float*p=xy+6*t,*a=at+3*k*t;float x0=p[0],y0=p[1],x1=p[2],y1=p[3],x2=p[4],y2=p[5];
  float d=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0); if(fabsf(d)<1e-9f)continue;
  int xa=floorf(fminf(x0,fminf(x1,x2))-.5f),xb=ceilf(fmaxf(x0,fmaxf(x1,x2))+.5f),ya=floorf(fminf(y0,fminf(y1,y2))-.5f),yb=ceilf(fmaxf(y0,fmaxf(y1,y2))+.5f);
  if(xa<0)xa=0;if(ya<0)ya=0;if(xb>w-1)xb=w-1;if(yb>h-1)yb=h-1;
  for(int y=ya;y<=yb;y++)for(int x=xa;x<=xb;x++){float X=x+.5f,Y=y+.5f;
   float b=((X-x0)*(y2-y0)-(x2-x0)*(Y-y0))/d,c=((x1-x0)*(Y-y0)-(X-x0)*(y1-y0))/d,a0=1-b-c; float e=usez?-1e-4f:-.02f;
   if(a0<e||b<e||c<e)continue; long i=(long)y*w+x;
   if(usez){float z=a0*a[0]+b*a[k]+c*a[2*k]; if(z>=zb[i])continue; zb[i]=z;} else zb[i]=1;
   for(int j=0;j<k;j++)out[i*k+j]=a0*a[j]+b*a[k+j]+c*a[2*k+j];}}
}
