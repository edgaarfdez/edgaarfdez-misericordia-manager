#include <math.h>
#include <stdlib.h>
#include <string.h>
// I: P x O (log lum), val: P x O (0/1 pesos), Et: O x K tabla, pr: P x K? prior por gradiente: g0x,g0y; cand cx,cy
void nsearch(const float*I,const float*wt,int P,int O,const float*Et,int K,const float*g0,const float*cg,float lam,float shr,float tau,int*best,float*bc){
  #pragma omp parallel for schedule(dynamic,64)
  for(int p=0;p<P;p++){ float*c=calloc(K,4),*m=calloc(K,4);const float*i=I+(size_t)p*O,*w=wt+(size_t)p*O;float sw=1e-6;
    for(int o=0;o<O;o++)if(w[o]>0){sw+=w[o];const float*e=Et+(size_t)o*K;float a=w[o],b=i[o];for(int k=0;k<K;k++)m[k]+=a*(b-e[k]);}
    for(int k=0;k<K;k++)m[k]=m[k]/sw*shr;
    for(int o=0;o<O;o++)if(w[o]>0){const float*e=Et+(size_t)o*K;float a=w[o],b=i[o];for(int k=0;k<K;k++){float d=b-e[k]-m[k];d=d*d;c[k]+=a*d/(d+tau);}}
    float bv=1e9;int bk=0;for(int k=0;k<K;k++){float dx=cg[2*k]-g0[2*p],dy=cg[2*k+1]-g0[2*p+1];float d2=dx*dx+dy*dy;float v=c[k]/sw+lam*d2/(1+d2*.25f)+.3f*m[k]*m[k]*0.1f;if(v<bv){bv=v;bk=k;}}
    best[p]=bk;bc[p]=bv;free(c);free(m);}
}
