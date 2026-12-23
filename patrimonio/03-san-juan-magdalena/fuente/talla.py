# Talla fina: relieve en mm dibujado sobre el plano de la foto frontal (curvas medidas) y aplicado a la malla.
import numpy as np, cv2
from lm import *
S=3
def relief(who,box):
    x0,y0,x1,y1=box; W,H=int((x1-x0)*S),int((y1-y0)*S); Z=np.zeros((H,W),np.float32); V={'mag':M,'sj':J}[who]['a']
    if who=='mag': c=lambda t:[(130+a/4,230+b/4) for a,b in t]
    else: c=lambda t:[(720+a/3.6,250+b/3.6) for a,b in t]
    P=lambda p:(np.array([((x-x0)*S,(y-y0)*S) for x,y in p])*16).astype(np.int32)
    def ln(p,h,w,bl):
        m=np.zeros((H,W),np.float32); cv2.polylines(m,[P(p)],False,1.,max(1,int(w*S)),cv2.LINE_AA,4); m=cv2.GaussianBlur(m,(0,0),bl*S); Z[:]+=h*m/max(m.max(),1e-6)
    def pl(p,h,bl): m=np.zeros((H,W),np.float32); cv2.fillPoly(m,[P(p)],1.,cv2.LINE_AA,4); m=cv2.GaussianBlur(m,(0,0),bl*S); Z[:]+=h*m
    def bl(p,h,rx,ry,ang=0):
        Y,X=np.mgrid[0:H,0:W]; x,y=(p[0]-x0)*S,(p[1]-y0)*S; a=np.radians(ang); u=(X-x)*np.cos(a)+(Y-y)*np.sin(a); v=-(X-x)*np.sin(a)+(Y-y)*np.cos(a); Z[:]+=h*np.exp(-(u/(rx*S))**2-(v/(ry*S))**2)
    for s in 'RL':
        ln(V['CR_'+s],-.55,1.5,1.4); b=np.array(V['brow'][s]); ln(b-[0,3],.55,5,3.5)
    if who=='mag':
        ln(c([(700,1010),(668,960),(690,900),(735,880)]),-.8,2,3); ln(c([(1030,1000),(1040,960),(1020,915)]),-.5,1.5,2.6)
        pl(c([(790,560),(845,620),(835,860),(790,890),(720,870),(700,800),(745,650)]),-2.1,5.); pl(c([(925,560),(960,620),(1000,800),(1010,880),(960,880),(925,800)]),-1.6,4.)
        bl(c([(785,890)])[0],-.9,9,6); bl(c([(850,1130)])[0],-.7,4.5,9); ln(c([(620,1505),(760,1500),(880,1490)]),-1.0,3,5); bl(c([(850,945)])[0],.8,12,10); ln(c([(560,1230),(610,1140),(650,1050)]),-.5,2,4)
        nar=[(c([(780,1012)])[0],10.5,4.2,8),(c([(987,1036)])[0],7,3.4,-20)]
    else:
        ln(c([(690,945),(648,890),(655,820),(700,775)]),-.9,2,3); ln(c([(1000,880),(1012,835),(1000,790)]),-.6,1.5,2.6)
        pl(c([(660,470),(720,530),(775,680),(790,790),(735,830),(672,800),(650,700),(655,560)]),-3.0,6.); pl(c([(800,470),(850,560),(930,700),(985,780),(930,800),(880,730),(820,600)]),-2.2,5.)
        bl(c([(745,850)])[0],-1.0,9,8,60); bl(c([(850,850)])[0],1.0,14,12)
        bl(c([(505,250)])[0],.8,11,8,-30); bl(c([(850,155)])[0],.8,12,7,20); ln(c([(570,190),(575,260),(610,310)]),-.6,3,4.5); ln(c([(800,170),(790,250)]),-.6,2,3)
        bl(c([(875,1000)])[0],-1.0,5,8); ln(c([(760,1290),(860,1300),(980,1270)]),-1.0,3,5)
        nar=[(c([(762,912)])[0],9.5,4.6,-8),(c([(948,872)])[0],7,4,-28)]
    N=np.zeros((H,W),np.float32)
    for p,a,b,g in nar: cv2.ellipse(N,(int((p[0]-x0)*S),int((p[1]-y0)*S)),(int(a*S),int(b*S)),g,0,360,1.,-1,cv2.LINE_AA)
    return Z,cv2.GaussianBlur(N,(0,0),1.8*S)
