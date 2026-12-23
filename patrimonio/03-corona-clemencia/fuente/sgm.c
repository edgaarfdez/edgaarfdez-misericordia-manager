// agregacion semi-global sobre volumen score (H,W,Z) float -> suma ; gcc -O3 -march=native -ffast-math -fopenmp -shared -fPIC
#include <stdlib.h>
#include <string.h>
void sgm(const float*C,int H,int W,int Z,float P1,float P2,float*S){ // C = coste (menor mejor)
  static const int D[8][2]={{1,0},{-1,0},{0,1},{0,-1},{1,1},{-1,-1},{1,-1},{-1,1}};
  memset(S,0,sizeof(float)*H*W*Z); float*L=malloc(sizeof(float)*(size_t)H*W*Z);
  for(int k=0;k<8;k++){int dy=D[k][0],dx=D[k][1];
    int ys=dy>=0?0:H-1,ye=dy>=0?H:-1,yi=dy>=0?1:-1,xs=dx>=0?0:W-1,xe=dx>=0?W:-1,xi=dx>=0?1:-1;
    for(int y=ys;y!=ye;y+=yi)for(int x=xs;x!=xe;x+=xi){const float*c=C+((size_t)y*W+x)*Z;float*l=L+((size_t)y*W+x)*Z;float*s=S+((size_t)y*W+x)*Z;int py=y-dy,px=x-dx;
      if(py<0||py>=H||px<0||px>=W){for(int z=0;z<Z;z++){l[z]=c[z];s[z]+=l[z];}continue;}
      const float*q=L+((size_t)py*W+px)*Z;float m=1e9;for(int z=0;z<Z;z++)if(q[z]<m)m=q[z];
      for(int z=0;z<Z;z++){float a=q[z],b;if(z>0&&(b=q[z-1]+P1)<a)a=b;if(z<Z-1&&(b=q[z+1]+P1)<a)a=b;if(m+P2<a)a=m+P2;l[z]=c[z]+a-m;s[z]+=l[z];}}}
  free(L);}
