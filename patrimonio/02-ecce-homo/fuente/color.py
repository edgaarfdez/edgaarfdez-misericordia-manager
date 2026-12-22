from base import *
def taubin(V,L,w,it,l=.5,m=-.53):
    w=w[:,None]
    for _ in range(it): V=V+l*w*(L@V-V); V=V+m*w*(L@V-V)
    return V
VIS=['P1130680','P1130681','P1130619','P1130624','P1130625','P1130685','P1130684','DSC0285','DSC0286','ecce-homo-rostro','P1130668']
LIN={}
def lineal(k):
    if k not in LIN: im=foto(k).astype(np.float32)/255; LIN[k]=np.where(im<=.04045,im/12.92,((im+.055)/1.055)**2.4).astype(np.float32)
    return LIN[k]
if __name__=='__main__':
    d=np.load('mvs/h1.npz'); V,F,org=d['V'],d['F'],d['org']; L=lap(F,len(V)); Vs=taubin(V,L,np.ones(len(V)),30); N=normv(Vs,F); s=escena(Vs,F); C={}
    for k in VIS: LIN.clear(); C[k]=muestra(k,Vs,N,s,lineal(k)); print(k,C[k][2].sum(),flush=True)
    # ganancias por vista (canal a canal) respecto a 619/680, sobre piel solapada
    ref='P1130680'; G={ref:np.ones(3)}; pend=[k for k in VIS if k!=ref]
    while pend:
        b=max(pend,key=lambda k:max((C[k][2]&C[g][2]).sum() for g in G)); g=max(G,key=lambda g:(C[b][2]&C[g][2]).sum()); m=C[b][2]&C[g][2]&(C[g][0].mean(1)*G[g].mean()>.03)&(C[b][1]>.3)&(C[g][1]>.3)&(C[b][0].max(1)<.9)&(C[g][0].max(1)<.9); G[b]=np.median(C[g][0][m]*G[g]/np.maximum(C[b][0][m],1e-4),0); pend.remove(b); print(b,'<-',g,m.sum(),G[b].round(2))
    num=np.zeros((len(V),3));den=np.zeros(len(V)); mx=np.zeros(len(V))
    for k in VIS:
        c,cs,ok=C[k]; w=np.where(ok,np.clip(cs,0,1)**3*(.15 if k in('ecce-homo-rostro','P1130668') else .5 if 'DSC' in k else 1),0)*(c.max(1)<.97); num+=c*G[k]*w[:,None]; den+=w; mx=np.maximum(mx,np.where(ok,c.mean(1)*G[k].mean(),0))
    col=num/np.maximum(den,1e-6)[:,None]; np.savez('mvs/col1.npz',col=col.astype(np.float32),den=den.astype(np.float32),G=np.array([G[k] for k in VIS]),Vs=Vs); 
    show=np.clip(col/np.percentile(col[den>.1],98),0,1)**(1/2.2)*255; ver(Vs,F,'/home/claude/ref/k.jpg',C=show,W=640,H=820,sc=165,cz=-.35,az=((0,0),(45,0),(-45,0),(90,0),(-90,0),(0,-30)))
