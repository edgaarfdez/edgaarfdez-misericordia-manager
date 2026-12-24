from escena import *; import sys
CAJ={'P1130619':(1700,980,3150,3150),'P1130680':(250,450,3456,4180),'P1130624':(1350,1000,3000,3000),'ecce-homo-rostro':(440,560,860,1020),'DSC0285':(1600,860,2160,1660),'P1130668':(1350,1550,2550,2500)}
def monta(q='A'):
    limpia(); A=np.load('mvs/lodA.npz'); d=np.load('mvs/h5.npz'); m=mat_tex('MM_EH_Cabeza','tex/EcceHomo_Cabeza_BaseColor.png','tex/EcceHomo_Cabeza_Normal.png','tex/EcceHomo_Cabeza_ORM.png'); o=malla('EH_Cabeza',A['V'],A['F'],A['uv'],m); interior(d,2); return o
def comp(vs,sal,n=40,ancho=700):
    l=np.load('mvs/luz.npz')['l']; F=foco(l,5200); R=[]
    for k in vs:
        b=CAJ[k]; camara(k,b,ancho); rinde('/tmp/c.png',n,fa=.16); a=cv2.imread('/tmp/c.png'); f=cv2.imread(f'ref/{k}.jpg')[b[1]:b[3],b[0]:b[2]].astype(np.float32)/255; f=cv2.resize(f,(a.shape[1],a.shape[0]),interpolation=cv2.INTER_AREA); f=np.clip(f/np.percentile(f,98.5)*.93,0,1)**(1/1.25); R.append(np.vstack([np.uint8(f*255),a]))
    h=max(r.shape[0] for r in R); cv2.imwrite(sal,np.hstack([np.pad(r,((0,h-r.shape[0]),(0,6),(0,0))) for r in R]),[1,92])
if __name__=='__main__': monta(); comp(sys.argv[1].split(','),'/home/claude/ref/k.jpg')
