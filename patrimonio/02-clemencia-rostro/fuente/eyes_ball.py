import numpy as np
def ball(c,R,n,k=48):
    a=n/np.linalg.norm(n);x=np.cross([0,0,1.],a);x/=np.linalg.norm(x);z=np.cross(a,x);P_=[];Q=[]
    for i in range(k+1):
        t=np.pi*i/k
        for j in range(2*k): p=np.pi*j/k;P_.append(c+R*(np.cos(t)*a+np.sin(t)*(np.cos(p)*x+np.sin(p)*z)))
    for i in range(k):
        for j in range(2*k): Q.append((i*2*k+j,i*2*k+(j+1)%(2*k),(i+1)*2*k+(j+1)%(2*k),(i+1)*2*k+j))
    return np.array(P_),np.array(Q)
