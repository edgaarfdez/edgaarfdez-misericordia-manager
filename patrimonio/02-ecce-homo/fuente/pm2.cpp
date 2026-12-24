// PatchMatch estéreo multivista (planos inclinados, NCC robusta) sobre CPU.
#include <cstdio>
#include <cmath>
#include <vector>
#include <random>
#include <algorithm>
#include <omp.h>
using namespace std; typedef float F;
struct V{int w,h; F K[4]; F R[9],t[3]; vector<F> im;};
struct P3{F x,y,z;};
static V rd(FILE*f){V v; int a=fread(&v.w,4,1,f); a+=fread(&v.h,4,1,f); a+=fread(v.K,4,4,f); a+=fread(v.R,4,9,f); a+=fread(v.t,4,3,f); v.im.resize(v.w*v.h); a+=fread(v.im.data(),4,v.w*v.h,f); return v;}
int main(int c,char**a){ FILE*f=fopen(a[1],"rb"); int n; int q=fread(&n,4,1,f); vector<V> v; for(int i=0;i<n;i++)v.push_back(rd(f)); V&r=v[0]; int W=r.w,H=r.h; vector<F> D(W*H),lo(W*H),hi(W*H); q+=fread(D.data(),4,W*H,f); q+=fread(lo.data(),4,W*H,f); q+=fread(hi.data(),4,W*H,f); vector<P3> N(W*H); q+=fread(N.data(),4,3*W*H,f); fclose(f);
 int rad=atoi(a[3]),st=atoi(a[4]),it=atoi(a[5]); int best=atoi(a[6]); F lam=atof(a[7]); vector<F> D0=D;
 // pose relativa ref->src: X_s = Rr X + tr
 vector<vector<F>> RR(n),TT(n); for(int s=1;s<n;s++){RR[s].resize(9);TT[s].resize(3); for(int i=0;i<3;i++)for(int j=0;j<3;j++){F z=0;for(int k=0;k<3;k++)z+=v[s].R[i*3+k]*r.R[j*3+k];RR[s][i*3+j]=z;} for(int i=0;i<3;i++){TT[s][i]=v[s].t[i]-(RR[s][i*3]*r.t[0]+RR[s][i*3+1]*r.t[1]+RR[s][i*3+2]*r.t[2]);}}
 auto cost=[&](int x,int y,F d,P3 m)->F{ if(!(d>0))return 2; F rx=(x-r.K[2])/r.K[0],ry=(y-r.K[3])/r.K[1]; F pd=d*(m.x*rx+m.y*ry+m.z); if(m.x*rx+m.y*ry+m.z>-.12f*sqrtf(rx*rx+ry*ry+1))return 2;
  F A[200],X[200],Y[200],Z[200]; int k=0; F c0=r.im[y*W+x]; F w[200]; for(int j=-rad;j<=rad;j+=st)for(int i=-rad;i<=rad;i+=st){int u=min(max(x+i,0),W-1),l=min(max(y+j,0),H-1); F ax=(x+i-r.K[2])/r.K[0],ay=(y+j-r.K[3])/r.K[1]; F z=pd/(m.x*ax+m.y*ay+m.z); X[k]=ax*z;Y[k]=ay*z;Z[k]=z;A[k]=r.im[l*W+u]; F df=(A[k]-c0)*2.2f; w[k]=expf(-(i*i+j*j)/(1.2f*rad*rad)-df*df); k++;}
  F sw=0,ma=0; for(int i=0;i<k;i++){sw+=w[i];ma+=w[i]*A[i];} ma/=sw; F va=0; for(int i=0;i<k;i++)va+=w[i]*(A[i]-ma)*(A[i]-ma); va/=sw; if(va<2e-6f)return 1.2f; F cs[16]; int nc=0;
  for(int s=1;s<n;s++){V&o=v[s];F B[200];F mb=0;bool ok=true;F*R=RR[s].data(),*T=TT[s].data(); for(int i=0;i<k;i++){F zz=R[6]*X[i]+R[7]*Y[i]+R[8]*Z[i]+T[2]; F u=o.K[0]*(R[0]*X[i]+R[1]*Y[i]+R[2]*Z[i]+T[0])/zz+o.K[2],l=o.K[1]*(R[3]*X[i]+R[4]*Y[i]+R[5]*Z[i]+T[1])/zz+o.K[3]; if(!(u>=0&&l>=0&&u<o.w-1.01f&&l<o.h-1.01f)){ok=false;break;} int iu=(int)u,il=(int)l;F fu=u-iu,fl=l-il;const F*p=&o.im[il*o.w+iu]; B[i]=(p[0]*(1-fu)+p[1]*fu)*(1-fl)+(p[o.w]*(1-fu)+p[o.w+1]*fu)*fl; mb+=w[i]*B[i];} if(!ok){cs[nc++]=1.4f;continue;} mb/=sw;F vb=0,ab=0;for(int i=0;i<k;i++){vb+=w[i]*(B[i]-mb)*(B[i]-mb);ab+=w[i]*(A[i]-ma)*(B[i]-mb);} vb/=sw;ab/=sw; cs[nc++]=vb<2e-6f?1.2f:1-ab/sqrtf(va*vb+1e-12f);}
  sort(cs,cs+nc); int b=min(best,nc);F z=0;for(int i=0;i<b;i++)z+=cs[i];F dv=(d-D0[y*W+x])/(hi[y*W+x]-lo[y*W+x])*2; return z/b+lam*dv*dv;};
 auto nz=[](P3 p){F l=sqrtf(p.x*p.x+p.y*p.y+p.z*p.z);return P3{p.x/l,p.y/l,p.z/l};};
 vector<F> C(W*H,2); 
 #pragma omp parallel for schedule(dynamic,4)
 for(int y=0;y<H;y++)for(int x=0;x<W;x++)if(D[y*W+x]>0)C[y*W+x]=cost(x,y,D[y*W+x],N[y*W+x]);
 for(int k=0;k<it;k++)for(int col=0;col<2;col++){
 #pragma omp parallel for schedule(dynamic,4)
 for(int y=0;y<H;y++){mt19937 g(k*7919+col*31+y);uniform_real_distribution<F>U(-1,1); for(int x=(y+col)&1;x<W;x+=2){int i=y*W+x;if(D[i]<=0)continue; F rx=(x-r.K[2])/r.K[0],ry=(y-r.K[3])/r.K[1];
   auto tr=[&](F d,P3 m){if(d<lo[i]||d>hi[i])return;F q=cost(x,y,d,m);if(q<C[i]){C[i]=q;D[i]=d;N[i]=m;}};
   static const int dx[]={-1,1,0,0,-3,3,0,0,-7,7,0,0},dy[]={0,0,-1,1,0,0,-3,3,0,0,-7,7}; for(int e=0;e<12;e++){int u=x+dx[e],l=y+dy[e];if(u<0||l<0||u>=W||l>=H)continue;int j=l*W+u;if(D[j]<=0)continue;P3 m=N[j];F ax=(u-r.K[2])/r.K[0],ay=(l-r.K[3])/r.K[1];F pd=D[j]*(m.x*ax+m.y*ay+m.z);tr(pd/(m.x*rx+m.y*ry+m.z),m);}
   F sd=(hi[i]-lo[i])*.25f*powf(.5f,k),sn=.6f*powf(.6f,k); for(int e=0;e<4;e++){tr(D[i]+U(g)*sd,nz(P3{N[i].x+U(g)*sn,N[i].y+U(g)*sn,N[i].z+U(g)*sn}));sd*=.4f;sn*=.5f;}}}}
 f=fopen(a[2],"wb");fwrite(D.data(),4,W*H,f);fwrite(N.data(),4,3*W*H,f);fwrite(C.data(),4,W*H,f);fclose(f);}
