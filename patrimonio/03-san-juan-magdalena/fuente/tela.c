#include <math.h>
#include <stdlib.h>
#include <string.h>
// XPBD: aristas, flexion, costuras, anclajes, contacto con SDF (friccion) y consigo misma
typedef float R;
static inline R samp(const R*g,const int*n,const R*o,R h,const R*p,R*G){R q[3];int i[3];for(int k=0;k<3;k++){q[k]=(p[k]-o[k])/h;if(q[k]<1||q[k]>n[k]-3)return 1;i[k]=(int)q[k];q[k]-=i[k];}
 #define A(a,b,c) g[((long)(i[0]+a)*n[1]+(i[1]+b))*n[2]+(i[2]+c)]
 R c000=A(0,0,0),c001=A(0,0,1),c010=A(0,1,0),c011=A(0,1,1),c100=A(1,0,0),c101=A(1,0,1),c110=A(1,1,0),c111=A(1,1,1);R x=q[0],y=q[1],z=q[2];
 R a00=c000+(c100-c000)*x,a01=c001+(c101-c001)*x,a10=c010+(c110-c010)*x,a11=c011+(c111-c011)*x,b0=a00+(a10-a00)*y,b1=a01+(a11-a01)*y;
 G[0]=((c100-c000)*(1-y)*(1-z)+(c110-c010)*y*(1-z)+(c101-c001)*(1-y)*z+(c111-c011)*y*z);G[1]=(a10-a00)*(1-z)+(a11-a01)*z;G[2]=b1-b0;R l=sqrtf(G[0]*G[0]+G[1]*G[1]+G[2]*G[2])+1e-9f;for(int k=0;k<3;k++)G[k]/=l;return b0+(b1-b0)*z;}
void sim(int n,R*x,R*v,const R*w,int ne,const int*e,const R*rest,const R*comp,const R*g,const int*gn,const R*go,R gh,R thick,R mu,int steps,int sub,R dt,R damp,R grav,R self,int selfev,int np,const int*pi,const R*pt,const R*pc,R floorz){
 R h=dt/sub;R*p=malloc(12*n);int H=1<<17;int*head=malloc(4*H),*nx=malloc(4*n);R*x0=malloc(12*n);memcpy(x0,x,12*n);R s2=self*self;
 for(int s=0;s<steps*sub;s++){R ramp=fminf(1.f,(s+1)/(R)(sub*20));
  for(int i=0;i<n;i++){R*a=x+3*i,*b=p+3*i,*c=v+3*i;memcpy(b,a,12);if(w[i]==0)continue;c[2]-=grav*h*ramp;for(int k=0;k<3;k++){c[k]*=1-damp*h;a[k]+=c[k]*h;}}
  for(int j=0;j<ne;j++){int a=e[2*j],b=e[2*j+1];R wa=w[a],wb=w[b];if(wa+wb==0)continue;R*A_=x+3*a,*B_=x+3*b;R d[3]={A_[0]-B_[0],A_[1]-B_[1],A_[2]-B_[2]};R l=sqrtf(d[0]*d[0]+d[1]*d[1]+d[2]*d[2])+1e-9f;R C=l-rest[j];R al=comp[j]/(h*h);R lam=-C/(wa+wb+al)/l;for(int k=0;k<3;k++){A_[k]+=wa*lam*d[k];B_[k]-=wb*lam*d[k];}}
  for(int j=0;j<np;j++){int i=pi[j];R al=pc[j]/(h*h);R q=1/(1+al);for(int k=0;k<3;k++)x[3*i+k]+=(pt[3*j+k]-x[3*i+k])*q;}
  if(self>0&&s%selfev==0){memset(head,-1,4*H);R ic=1/self;for(int i=0;i<n;i++){int a=(int)floorf(x[3*i]*ic),b=(int)floorf(x[3*i+1]*ic),c=(int)floorf(x[3*i+2]*ic);unsigned k=((unsigned)a*73856093u^(unsigned)b*19349663u^(unsigned)c*83492791u)&(H-1);nx[i]=head[k];head[k]=i;}
   for(int i=0;i<n;i++){int a=(int)floorf(x[3*i]*ic),b=(int)floorf(x[3*i+1]*ic),c=(int)floorf(x[3*i+2]*ic);for(int da=-1;da<2;da++)for(int db=-1;db<2;db++)for(int dc=-1;dc<2;dc++){unsigned k=((unsigned)(a+da)*73856093u^(unsigned)(b+db)*19349663u^(unsigned)(c+dc)*83492791u)&(H-1);for(int j=head[k];j>=0;j=nx[j]){if(j<=i)continue;R d[3]={x[3*i]-x[3*j],x[3*i+1]-x[3*j+1],x[3*i+2]-x[3*j+2]};R l2=d[0]*d[0]+d[1]*d[1]+d[2]*d[2];if(l2>=s2||l2<1e-14f)continue;R r[3]={x0[3*i]-x0[3*j],x0[3*i+1]-x0[3*j+1],x0[3*i+2]-x0[3*j+2]};R r2=r[0]*r[0]+r[1]*r[1]+r[2]*r[2];R lim=self;if(r2<s2*2.2f)continue;R ww=w[i]+w[j];if(ww==0)continue;R l=sqrtf(l2);R m=.5f*(lim-l)/l/ww;for(int q=0;q<3;q++){x[3*i+q]+=w[i]*m*d[q];x[3*j+q]-=w[j]*m*d[q];}}}}}
  for(int i=0;i<n;i++){if(w[i]==0)continue;R G[3];R d=samp(g,gn,go,gh,x+3*i,G);if(d<thick){R c=thick-d;if(c>.02f)c=.02f;R*a=x+3*i,*b=p+3*i;for(int k=0;k<3;k++)a[k]+=c*G[k];R t[3],dn=0;for(int k=0;k<3;k++){t[k]=a[k]-b[k];dn+=t[k]*G[k];}R tl=0;for(int k=0;k<3;k++){t[k]-=dn*G[k];tl+=t[k]*t[k];}tl=sqrtf(tl)+1e-12f;R f=fminf(1.f,mu*c/tl);for(int k=0;k<3;k++)a[k]-=f*t[k];}
   if(x[3*i+2]<floorz+thick){x[3*i+2]=floorz+thick;for(int k=0;k<2;k++)x[3*i+k]=p[3*i+k]+(x[3*i+k]-p[3*i+k])*.2f;}}
  for(int i=0;i<3*n;i++){v[i]=(x[i]-p[i])/h;if(v[i]>3)v[i]=3;if(v[i]<-3)v[i]=-3;}
 }free(p);free(head);free(nx);free(x0);}
