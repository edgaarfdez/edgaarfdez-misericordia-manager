import sys,cv2;from views import *;from shade import ncam
def sheet(X,out,eyes=True):
    ws=[]
    A=[('frente',0,0),('izq',90,0),('der',-90,0),('3/4 izq',42,0),('3/4 der',-42,0),('inferior',0,-55),('superior',0,55),('baja',0,-28)]
    for n_,y,p in A:
        c=ncam(y,p,X,s=4.2,w=700,h=860,cz=np.array([float(np.median(X[:,0])),20,0.]));g=clay(X,c,700,860,light=tuple(np.array([0,-.8,.75])@np.linalg.inv(np.eye(3))) if y==0 else (np.sign(-y)*-.5 if 0 else (-.6 if y<0 else .6),-.7,.6));cv2.putText(g,n_,(8,28),0,.8,(80,255,255),2);ws.append(g)
    cv2.imwrite(out,np.vstack([np.hstack(ws[:4]),np.hstack(ws[4:])]))
if __name__=='__main__': sheet((lambda z:z['X'].astype(float) if 'X' in z else S@z['V'])(np.load(sys.argv[1])),sys.argv[2])
