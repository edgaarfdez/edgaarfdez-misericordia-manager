// rasteriza triángulos UV: por téxel, cara y baricéntricas (uint16)
#include <cstdio>
#include <vector>
#include <cmath>
#include <cstdint>
#include <algorithm>
using namespace std;
int main(int c,char**a){int nf,S;FILE*f=fopen(a[1],"rb");int q=fread(&nf,4,1,f);q+=fread(&S,4,1,f);vector<float>u(nf*6);q+=fread(u.data(),4,nf*6,f);fclose(f);vector<int>id((size_t)S*S,-1);vector<float>b((size_t)S*S*2);
for(int t=0;t<nf;t++){float*p=&u[t*6];double x0=p[0]*S-.5,y0=p[1]*S-.5,x1=p[2]*S-.5,y1=p[3]*S-.5,x2=p[4]*S-.5,y2=p[5]*S-.5;double d=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0);if(fabs(d)<1e-12)continue;int X0=max(0,(int)floor(min(x0,min(x1,x2)))-1),X1=min(S-1,(int)ceil(max(x0,max(x1,x2)))+1),Y0=max(0,(int)floor(min(y0,min(y1,y2)))-1),Y1=min(S-1,(int)ceil(max(y0,max(y1,y2)))+1);
 for(int y=Y0;y<=Y1;y++)for(int x=X0;x<=X1;x++){double w1=((x-x0)*(y2-y0)-(x2-x0)*(y-y0))/d,w2=((x1-x0)*(y-y0)-(x-x0)*(y1-y0))/d,w0=1-w1-w2;double e=-1e-6;if(w0>=e&&w1>=e&&w2>=e){size_t i=(size_t)y*S+x;id[i]=t;b[i*2]=w1;b[i*2+1]=w2;}}}
f=fopen(a[2],"wb");fwrite(id.data(),4,id.size(),f);fwrite(b.data(),4,b.size(),f);fclose(f);}
