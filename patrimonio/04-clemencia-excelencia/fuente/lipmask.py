from fit import *
import collections
# vértices finos encerrados entre el bermellón (RV) y el anillo de contacto (RI), más todo lo interior
a=fine(RV);adj=[[] for _ in range(S.shape[0])]
for f in Q:
    for i in range(4): adj[f[i]].append(f[(i+1)%4]);adj[f[(i+1)%4]].append(f[i])
st=set(a.tolist());q=collections.deque(fine(RI).tolist());s=set(q)
while q:
    x=q.popleft()
    for y in adj[x]:
        if y not in s and y not in st: s.add(y);q.append(y)
print(len(s),len(st));m=np.zeros(S.shape[0],np.float32);m[list(s)]=1;m[list(st)]=.5;np.save('lipmask.npy',m)
