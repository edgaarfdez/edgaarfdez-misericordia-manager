from relief import *; from mesher import *
from scipy.ndimage import map_coordinates
st=.2; D=np.radians(23.05/2)
def axis(L,rng=4.,st=.2,x0=None):
    H,W=L.shape; best=[]; g=cv2.GaussianBlur(L,(0,0),2)
    for s in np.arange(-rng,rng+.01,.1):
        M=np.float32([[-1,0,W-1+2*s/st],[0,1,0]]); f=cv2.warpAffine(g,M,(W,H),borderMode=cv2.BORDER_REPLICATE); w=slice(int(W*.12),int(W*.88)); a=g[:,w]-g[:,w].mean(); b=f[:,w]-f[:,w].mean(); best.append(((a*b).sum()/np.sqrt((a*a).sum()*(b*b).sum()),s))
    return max(best)
S={}
for nm,f,x0,x1,y0,y1 in(('F','F3.npz',-34,34,106,274),('Q1','Q1.npz',-27,27,118,196),('Q3','Q3.npz',-30,30,172,262)):
    z=np.load(f); L=lum(z['med']); c,s=axis(L); s=s+ (x0+x1)/2 -st/2; print(nm,'eje x=%.2f corr %.3f'%(s,c)); S[nm]=dict(h=z['h'],L=L,sat=(z['med'][...,2]-z['med'][...,0]).astype(np.float32),x0=x0,y1=y1,ax=s)
def smp(nm,k,x,y,symm=True):
    s=S[nm]; A=s[k] if isinstance(k,str) else k; f=lambda xx:map_coordinates(A.astype(np.float32),[(s['y1']-y)/st,(xx+s['ax']-s['x0'])/st],order=1,mode='nearest'); return (f(x)+f(-x))/2 if symm else f(x)
if __name__=='__main__':
    X,Y=np.meshgrid(np.arange(-58,58,st,np.float32),np.arange(276,106,-st,np.float32)); r=np.hypot(X,Y); th=np.arctan2(X,Y); s=np.where(th>=0,1,-1.)
    xq=r*np.sin(th-s*D); yq=r*np.cos(th-s*D); ax=np.abs(xq)
    fw=cv2.GaussianBlur(((Y>238)|(Y<152)).astype(np.float32),(0,0),8); 
    f=lambda k:smp('F',k,X,Y)*(1-fw)+smp('F',k,X,Y,False)*fw
    hF=f('h'); lF=cv2.GaussianBlur(f('L'),(0,0),.8)
    # Q1 con relleno bajo querubin
    q=S['Q1']; H,W=q['h'].shape; xs=q['x0']+np.arange(W)*st-q['ax']; ys=q['y1']-np.arange(H)*st; XX,YY=np.meshgrid(xs,ys)
    cher=((XX/16.5)**2+((YY-161)/16.5)**2<1); q['h']=np.where(cher,np.nan,q['h']); hf=fillm(q['h']); q['h']=np.where(cher,np.minimum(hf,.8),hf); q['L']=np.where(cher,np.where((np.abs(XX)<13.5)&(YY>151.5),120,20),q['L'])
    rb=(np.abs(XX)<3.4)&(np.abs(YY-142.6)<3); q['L']=np.where(rb,120,q['L'])
    hQ=smp('Q1','h',xq,yq); lQ=cv2.GaussianBlur(smp('Q1','L',xq,yq),(0,0),.8); h3=cv2.GaussianBlur(smp('Q3','h',xq,yq),(0,0),1.); l3=cv2.GaussianBlur(smp('Q3','L',xq,yq),(0,0),.8)
    st_=lambda a,b,v:np.clip((v-a)/(b-a),0,1)
    w1=st_(20,14,ax)*st_(196,190,yq)*st_(120,123,yq); w3=st_(26,22,ax)*st_(188,195,yq)*st_(262,258,yq)
    inF=np.abs(X)<33; w1=np.where(inF,w1,np.where(yq<192,1,0)); w3=np.where(inF,w3,np.where(yq>=192,1,w3)); wF=np.clip(1-w1-w3,0,1); t=w1+w3+wF
    h=(hF*wF+hQ*w1+h3*w3)/t; 
    TH=46.
    pF,pQ,p3=(lF-TH)/30,(lQ-TH)/30,(l3-TH)/30; phi=(pF*wF+pQ*w1+p3*w3)/t
    ray=(yq>184)&(ax<11.2+(yq-183)*.062); phi=np.where(ray,-1,phi)
    phi=np.where((yq>246)&(ax<26),-1,phi); phi=np.where((r>276)|(yq<119.5),np.where(ax<15,-1,phi),phi); phi=np.where((Y<113),-1,phi); phi=np.where((np.abs(X)>25)&(r>215)&(ax>24.5),-1,phi)
    cherm=(xq/16.5)**2+((yq-161)/16.5)**2<1
    phi=np.where(np.abs(th)<D+.02,phi,-1); phi=np.clip(cv2.GaussianBlur(np.clip(phi,-1,1).astype(np.float32),(0,0),1.),-1,1)
    from gui import guirnalda
    GL=guirnalda(); zr=cv2.GaussianBlur(GL.z,(0,0),1.1); f_=lambda A:map_coordinates(A.astype(np.float32),[(GL.y1-Y)/GL.st,(np.abs(X)-GL.x0)/GL.st],order=1,mode='constant',cval=-9); sd=f_(np.where(GL.d>-8,GL.d,-9)); sz=np.maximum(f_(zr),0)
    low=cv2.GaussianBlur(cv2.medianBlur(np.clip(h,-7,12).astype(np.float32),5),(0,0),13); on=np.clip(sd/.25,0,1); amp=np.where(Y<156,.72,np.where(Y>246,.95,1.02)); h=np.where(cherm&(on<.5),np.minimum(h,.5),low+.40*np.clip(h-low,-2.2,1.2)); h=h*(1-on)+on*np.maximum(low-1.7+sz*amp,h-.5*sz.clip(0,2))
    keep=(np.abs(th)<D+.02)&~((yq>247)&(ax<17)); phi=np.maximum(phi,np.where(keep&~(ray&(ax<10.6)),np.clip(sd/.35,-1,1),-1))
    phi=clean_mask(liso(phi,st),st,hole=4.,isl=25); h=cv2.medianBlur(h.astype(np.float32),3)
    back=back_of(fillm(np.where(phi>0,h,np.nan).astype(np.float32)),st); cm=np.abs(th)<=D+.0009
    np.savez('sector.npz',X=X,Y=Y,h=h,phi=phi,back=back,th=th,cm=cm)
    cv2.imwrite('view/s2.png',np.hstack([gg(shade(h,st)*(phi>0)*cm),np.dstack([np.clip((lF*wF+lQ*w1+l3*w3)/t,0,255)]*3).astype(np.uint8)]))
