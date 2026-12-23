// Simulador de tela XPBD (pasos pequeños) con colisión contra campo de distancias y autocolisión por celdas.
// gcc -O3 -march=native -ffast-math -shared -fPIC tela.c -o tela.so -lm
#include <math.h>
#include <stdlib.h>
#include <string.h>
typedef struct{float o[3],h;int n[3];const float*d;}Campo;
static inline float muestra(const Campo*c,const float*p,float*g){
 float f[3];int i[3];for(int k=0;k<3;k++){f[k]=(p[k]-c->o[k])/c->h;if(f[k]<0||f[k]>=c->n[k]-1.001f)return 1e3f;i[k]=(int)f[k];f[k]-=i[k];}
 int sx=c->n[1]*c->n[2],sy=c->n[2];const float*q=c->d+i[0]*sx+i[1]*sy+i[2];
 float a=q[0],b=q[1],e=q[sy],d=q[sy+1],A=q[sx],B=q[sx+1],E=q[sx+sy],D=q[sx+sy+1];float x=f[0],y=f[1],z=f[2];
 float v0=a+(b-a)*z,v1=e+(d-e)*z,w0=A+(B-A)*z,w1=E+(D-E)*z;float p0=v0+(v1-v0)*y,p1=w0+(w1-w0)*y;
 if(g){g[0]=p1-p0;g[1]=(v1-v0)*(1-x)+(w1-w0)*x;g[2]=((b-a)*(1-y)+(d-e)*y)*(1-x)+((B-A)*(1-y)+(D-E)*y)*x;float l=sqrtf(g[0]*g[0]+g[1]*g[1]+g[2]*g[2])+1e-9f;for(int k=0;k<3;k++)g[k]/=l;}
 return p0+(p1-p0)*x;}
// w: inversa de masa (0 = fijo). C: pares (i,j), L reposo, K compliancia, kc: factor a compresión.
void simula(int n,float*x,const float*w,const float*xr,int m,const int*C,const float*L,const float*K,const float*kc,
  const float*O,float h,const int*N,const float*D,int pasos,int sub,float dt,float grav,float amort,float gros,float mu,float rs,float suelo){
 Campo cm={{O[0],O[1],O[2]},h,{N[0],N[1],N[2]},D};float*p=malloc(12*n),*v=calloc(n,12);float ds=dt/sub;
 float cel=rs*1.05f;int H=1<<17;int*cab=malloc(4*H),*sig=malloc(4*n);int maxv=40;int*vec=malloc(4L*n*maxv);int*nv=malloc(4*n);
 for(int t=0;t<pasos;t++){
  if(rs>0){float R=rs*1.6f;float cc=R;memset(cab,-1,4*H);
   #define HH(a,b,c) ((((unsigned)(a)*73856093u)^((unsigned)(b)*19349663u)^((unsigned)(c)*83492791u))&(H-1))
   for(int i=0;i<n;i++){int a=floorf(x[3*i]/cc),b=floorf(x[3*i+1]/cc),c=floorf(x[3*i+2]/cc);int k=HH(a,b,c);sig[i]=cab[k];cab[k]=i;}
   #pragma omp parallel for schedule(dynamic,256)
   for(int i=0;i<n;i++){nv[i]=0;int a=floorf(x[3*i]/cc),b=floorf(x[3*i+1]/cc),c=floorf(x[3*i+2]/cc);
    for(int A=a-1;A<=a+1;A++)for(int B=b-1;B<=b+1;B++)for(int E=c-1;E<=c+1;E++)for(int j=cab[HH(A,B,E)];j>=0;j=sig[j])if(j>i&&nv[i]<maxv){
     float d=0,r=0;for(int q=0;q<3;q++){float u=x[3*i+q]-x[3*j+q];d+=u*u;u=xr[3*i+q]-xr[3*j+q];r+=u*u;}
     if(d<R*R&&r>rs*rs*2.6f){int rep=0;for(int q=0;q<nv[i];q++)if(vec[i*(long)maxv+q]==j)rep=1;if(!rep)vec[i*(long)maxv+nv[i]++]=j;}}}}
  for(int s=0;s<sub;s++){
   for(int i=0;i<n;i++){for(int k=0;k<3;k++){p[3*i+k]=x[3*i+k];}if(w[i]>0){v[3*i+2]-=grav*ds;for(int k=0;k<3;k++){v[3*i+k]*=1-amort*ds;x[3*i+k]+=v[3*i+k]*ds;}}}
   float ia=1/(ds*ds);
   for(int c=0;c<m;c++){int i=C[2*c],j=C[2*c+1];float W=w[i]+w[j];if(W==0)continue;float d[3],l=0;for(int k=0;k<3;k++){d[k]=x[3*i+k]-x[3*j+k];l+=d[k]*d[k];}l=sqrtf(l)+1e-9f;
    float e=l-L[c];float q=-e/(W+K[c]*(e<0?kc[c]:1.f)*ia)/l;for(int k=0;k<3;k++){x[3*i+k]+=w[i]*q*d[k];x[3*j+k]-=w[j]*q*d[k];}}
   if(rs>0)for(int i=0;i<n;i++)for(int a=0;a<nv[i];a++){int j=vec[i*(long)maxv+a];float d[3],l=0;for(int k=0;k<3;k++){d[k]=x[3*i+k]-x[3*j+k];l+=d[k]*d[k];}if(l>=rs*rs)continue;l=sqrtf(l)+1e-9f;float W=w[i]+w[j];if(W==0)continue;
     float q=(rs-l)/l/W*.6f;for(int k=0;k<3;k++){x[3*i+k]+=w[i]*q*d[k];x[3*j+k]-=w[j]*q*d[k];}
     for(int k=0;k<3;k++){float r=((x[3*i+k]-p[3*i+k])-(x[3*j+k]-p[3*j+k]))*.15f;x[3*i+k]-=w[i]/W*r;x[3*j+k]+=w[j]/W*r;}}
   #pragma omp parallel for
   for(int i=0;i<n;i++)if(w[i]>0){float g[3];float d=muestra(&cm,x+3*i,g);if(d<gros){float c=gros-d;if(c>.02f)c=.02f;for(int k=0;k<3;k++)x[3*i+k]+=g[k]*c;
      float u[3],un=0,ut=0;for(int k=0;k<3;k++){u[k]=x[3*i+k]-p[3*i+k];un+=u[k]*g[k];}for(int k=0;k<3;k++){u[k]-=un*g[k];ut+=u[k]*u[k];}ut=sqrtf(ut)+1e-12f;float f=mu*c/ut;if(f>1)f=1;for(int k=0;k<3;k++)x[3*i+k]-=u[k]*f;}
     if(x[3*i+2]<suelo)x[3*i+2]=suelo;}
   for(int i=0;i<n;i++)for(int k=0;k<3;k++){float u=(x[3*i+k]-p[3*i+k])/ds;if(u>6)u=6;if(u<-6)u=-6;v[3*i+k]=w[i]>0?u:0;}
  }}
 free(p);free(v);free(cab);free(sig);free(vec);free(nv);}
