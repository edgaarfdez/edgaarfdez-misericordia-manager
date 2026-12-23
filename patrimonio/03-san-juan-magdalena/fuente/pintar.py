# Policromia pintada en el plano de la foto frontal: curvas medidas + colores medidos. No contiene pixeles de la fotografia.
import numpy as np, cv2
from scipy.interpolate import RBFInterpolator, splprep, splev
from lm import *
S=4
PAL={'mag':dict(base=(230,212,186),lip1=(158,76,78),lip2=(218,130,132),lash=(26,16,16),brow=(74,38,25),orb=(126,64,44),lid=(226,178,154),bag=(178,120,104),
  pts=[((280,250),(229,211,188)),((400,230),(228,209,186)),((340,300),(232,213,190)),((270,415),(230,210,189)),((198,392),(238,184,164)),((185,440),(236,196,175)),((455,425),(236,182,164)),((475,400),(234,186,168)),((345,420),(238,216,193)),((343,462),(243,203,184)),((308,475),(240,200,182)),((380,475),(236,196,178)),((330,512),(226,200,178)),((230,520),(226,207,181)),((250,590),(222,201,174)),((410,560),(224,202,176)),((320,600),(222,194,170)),((325,645),(236,186,168)),((290,655),(232,184,166)),((180,560),(220,198,172)),((300,720),(220,194,168)),((300,850),(224,200,174)),((150,500),(226,190,170))]),
 'sj':dict(base=(208,184,152),lip1=(104,42,46),lip2=(170,74,84),lash=(24,18,18),brow=(50,31,21),orb=(94,62,50),lid=(190,160,146),bag=(160,126,112),
  pts=[((850,240),(212,195,177)),((980,230),(208,190,170)),((915,290),(214,192,176)),((850,455),(212,194,180)),((795,472),(206,152,140)),((800,505),(200,146,132)),((1055,430),(200,152,142)),((1060,480),(202,160,148)),((935,430),(218,196,182)),((957,475),(212,166,158)),((908,490),(208,160,152)),((993,480),(206,162,154)),((880,540),(204,182,164)),((830,570),(202,178,156)),((1040,560),(198,176,154)),((880,630),(198,172,150)),((965,650),(150,112,92)),((830,650),(204,184,162)),((900,760),(204,176,154)),((900,900),(206,184,160)),((760,520),(212,170,156)),((875,315),(208,166,154)),((950,300),(208,170,156))])}
def paint(who,box):
    x0,y0,x1,y1=box; W,H=int((x1-x0)*S),int((y1-y0)*S); V={'mag':M,'sj':J}[who]['a']; p=PAL[who]; rng=np.random.default_rng(3)
    q=lambda c:np.array([((x-x0)*S,(y-y0)*S) for x,y in c],float)
    def sm(c,n=80):
        c=q(c); t,_=splprep(c.T,s=len(c)*2.,k=min(3,len(c)-1)); return np.array(splev(np.linspace(0,1,n),t)).T
    pp=np.array([a for a,_ in p['pts']],float); cc=np.array([b for _,b in p['pts']],float)
    gx,gy=np.meshgrid(np.linspace(x0,x1,W//32),np.linspace(y0,y1,H//32)); G=np.stack([gx.ravel(),gy.ravel()],1)
    im=RBFInterpolator(pp,cc-np.array(p['base']),kernel='gaussian',epsilon=1/38.,smoothing=.15)(G).reshape(H//32,W//32,3)+p['base']; im=cv2.resize(im.astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC)
    f=cv2.imread('/home/claude/ref/rostros.jpg')[...,::-1]; lb=cv2.cvtColor(f,cv2.COLOR_RGB2LAB).astype(np.float32); fx=f.astype(np.float32); ok=(lb[...,0]>118)&(lb[...,0]<228)&(lb[...,2]>131); ok=cv2.erode(ok.astype(np.uint8),np.ones((5,5),np.uint8)); exc=np.zeros(ok.shape,np.uint8)
    for s_ in 'RL':
        cv2.polylines(exc,[np.array(V['brow'][s_]).astype(np.int32)],False,1,20); cv2.fillPoly(exc,[np.array(list(V['CR_'+s_])+list(V['EL_'+s_])[::-1]).astype(np.int32)],1); cv2.polylines(exc,[np.array(V['EL_'+s_]).astype(np.int32)],False,1,16)
    cv2.fillPoly(exc,[np.array(list(V['OU'][0])+list(V['OU'][1])+list(V['OL'][1])[::-1]+list(V['OL'][0])[::-1]).astype(np.int32)],1); exc=cv2.dilate(exc,np.ones((9,9),np.uint8))
    for tx,ty in V['tears']: cv2.circle(exc,(int(tx),int(ty)),11,1,-1)
    if who=='sj': cv2.fillPoly(exc,[np.array([(858,575),(890,512),(930,488),(960,502),(995,484),(1066,535),(1060,566),(1050,700),(985,745),(900,690)])],1)
    wk=(ok*(1-exc)).astype(np.float32); num=cv2.GaussianBlur(fx*wk[...,None],(0,0),7); den=cv2.GaussianBlur(wk,(0,0),7); far=cv2.GaussianBlur(fx*wk[...,None],(0,0),30)/np.maximum(cv2.GaussianBlur(wk,(0,0),30),1e-3)[...,None]; cn=np.clip(den/.35,0,1)[...,None]; low=num/np.maximum(den,1e-3)[...,None]*cn+far*(1-cn); lum=low@np.array([.3,.59,.11],np.float32); gl=cv2.GaussianBlur(lum,(0,0),45); rf=np.array(p['base'],np.float32)@np.array([.3,.59,.11],np.float32); low=low*(np.clip(rf/np.maximum(gl,60),.8,1.6)**.75)[...,None]; mp=cv2.resize(low[y0:y1,x0:x1],(W,H),interpolation=cv2.INTER_CUBIC); im=im*.15+mp*.85; im=cv2.GaussianBlur(im,(0,0),6).astype(np.float32)
    def mix(mask,col,a=1.): im[:]=im*(1-mask[...,None]*a)+np.array(col,np.float32)*mask[...,None]*a
    def poly(P,bl): m=np.zeros((H,W),np.float32); cv2.fillPoly(m,[(P*16).astype(np.int32)],1.,cv2.LINE_AA,4); return cv2.GaussianBlur(m,(0,0),bl*S) if bl else m
    def line(P,w,bl=0):
        m=np.zeros((H,W),np.float32); w=np.broadcast_to(w,len(P))
        for a,b,t in zip(P[:-1],P[1:],w): cv2.line(m,tuple((a*16).astype(int)),tuple((b*16).astype(int)),1.,max(1,int(round(t*S))),cv2.LINE_AA,4)
        return cv2.GaussianBlur(m,(0,0),bl*S) if bl else m
    for s in 'RL':
        br=sm(V['brow'][s]); cr=sm(V['CR_'+s]); eu=sm(V['EU_'+s]); el=sm(V['EL_'+s])
        # cuenca: entre ceja y pliegue
        ou=np.vstack([br,cr[::-1]]); mk=poly(ou,3.2); X=np.arange(W)[None]; ins=(br[:,0].max() if s=='R' else br[:,0].min()); out=(br[:,0].min() if s=='R' else br[:,0].max()); g=np.clip((X-out)/(ins-out),0,1)
        mix(mk*(.26+.70*g**1.2),p['orb'],1. if who=='mag' else .95)
        i=-1; c=(br[i]*.25+cr[i]*.45+eu[-1]*.3); d=np.hypot((np.arange(W)[None]-c[0])/1.0,(np.arange(H)[:,None]-c[1])/1.7); mix(np.exp(-(d/(15*S))**2),p['orb'],.85)
        lid=np.vstack([cr,eu[::-1]]); mix(poly(lid,3.2),p['lid'],.8); mix(line(cr,3.2,2.0),p['orb'],.62)
        mix(np.clip(line(eu-[0,3*S],7,3.5)*1.25,0,1),p['orb'],.62); mix(np.clip(line(el+[0,3*S],8,5)*1.3,0,1),p['orb'],.50 if who=='mag' else .42); ic=eu[-1]*.5+el[-1]*.5; mix(np.exp(-(np.hypot(np.arange(W)[None]-ic[0],np.arange(H)[:,None]-ic[1])/(9*S))**2).astype(np.float32),p['orb'],.55)
        bag=el+np.array([0,6*S]); mix(np.clip(line(bag,9,5)*1.2,0,1),p['bag'],.62)
        mix(line(el+[0,1.2*S],3.6,1.5),(84,42,34) if who=='mag' else (84,54,46),.80)
        w=np.interp(np.linspace(0,1,80),[0,.15,.6,1],[1.6,3.4,3.2,1.6] if who=='mag' else [1.8,3.4,3.2,1.8]); mix(np.clip(line(eu-[0,.8*S],w,.9),0,1),p['lash'],.92)
        if who=='mag': t=eu[0]+(eu[0]-eu[4])/np.linalg.norm(eu[0]-eu[4])*np.array([6*S,6*S]); mix(line(np.linspace(eu[0],t,8),np.linspace(3,.6,8),.5),p['lash'],.9)
        for k in range(34 if who=='sj' else 26):
            a=el[int(rng.uniform(8,72))]+[0,1.0*S]; v=np.array([(a[0]-el[:,0].mean())*.18+rng.normal(0,2),rng.uniform(3.2,6.5)*S*.8]); mix(line(np.array([a,a+v*.5+[0,0],a+v]),.55,.25),p['lash'],.55)
        # ceja: base difusa y peleteado
        n=len(br); tp=np.linspace(0,1,n); wd=np.interp(tp,[0,.35,.8,1],[3,14,21,20] if who=='mag' else [4,15,21,17]); mix(np.clip(line(br,wd*.8,3.0),0,1),p['brow'],.88 if who=='mag' else .84)
        T=np.gradient(br,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]; N=np.stack([-T[:,1],T[:,0]],1)
        hs=np.zeros((H,W),np.float32)
        for k in range(420):
            j=int(rng.uniform(0,n-1)); a=br[j]+N[j]*rng.uniform(-.36,.36)*wd[j]*S; L=rng.uniform(7,14)*S; v=-T[j]*L+N[j]*np.sign(N[j][1])*-1*rng.uniform(.0,.22)*L*(tp[j]**2); mm=a+v*.5+N[j]*rng.normal(0,1.); cv2.polylines(hs,[(np.array([a,mm,a+v])*16).astype(np.int32)],False,1.,1,cv2.LINE_AA,4)
        mix(cv2.GaussianBlur(hs,(0,0),1.1),p['brow'],.72 if who=='mag' else .62)
    # labios
    U=np.vstack([sm(V['OU'][0],40),sm(V['OU'][1],40)]); Ui=np.vstack([sm(V['IU'][0],40),sm(V['IU'][1],40)]); Li=np.vstack([sm(V['IL'][0],40),sm(V['IL'][1],40)]); L=np.vstack([sm(V['OL'][0],40),sm(V['OL'][1],40)])
    c0=np.vstack([U,L]).mean(0); hw=np.ptp(U[:,0])/2; ux=np.clip(np.abs(np.arange(W)[None]-c0[0])/hw,0,1)*np.ones((H,1)); nz=cv2.resize(rng.normal(0,1,(24,24)).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC)
    mix(poly(np.vstack([U,L[::-1]]),4.0),(196,140,126),.40); mu=poly(np.vstack([U,Ui[::-1]+[0,3*S]]),2.0); mix(mu,p['lip1'],.80); mix(mu*np.clip(1.1-ux*1.6,0,1)*.5,p['lip2'],.75); mix(np.clip(line(Ui-[0,1.5*S],5,2.4),0,1),(92,34,36),.75)
    ml=poly(np.vstack([Li-[0,2*S],L[::-1]]),2.2); mix(ml,p['lip2'],.88); mix(ml*np.clip(ux*1.7-.75,0,1),p['lip1'],.7); mix(ml*np.clip(nz*.22,0,.3),p['lip1'],1.); mix(np.clip(line(L,3.2,3.),0,1),(152,84,80),.42); mix(poly(np.vstack([Ui,Li[::-1]]),.9),(38,16,16),.97); mix(line(Li,3.0,1.8),(116,46,48),.65)
    # narinas
    if who=='mag': nar=[((325,483),11,4.6),((376.5,489),7,3.6)]
    else: nar=[((931,504),10,6),((984,491.7),8,5)]
    for (x,y),a,b in nar:
        m=np.zeros((H,W),np.float32); cv2.ellipse(m,(int((x-x0)*S),int((y-y0)*S)),(int(a*S),int(b*S)),0,0,360,1.,-1,cv2.LINE_AA); mix(cv2.GaussianBlur(m,(0,0),1.4*S),(52,24,20),.92); m=cv2.dilate(m,np.ones((3*S,3*S),np.uint8)); mix(cv2.GaussianBlur(m,(0,0),4.*S),(170,96,84),.45)
    # peleteado del nacimiento del pelo
    P={'mag':[((235,170),(262,222)),((225,180),(248,214)),((385,150),(398,215)),((392,140),(404,220)),((362,165),(352,205)),((372,160),(362,200)),((455,215),(472,262)),((462,212),(478,255))],'sj':[((775,214),(838,232)),((772,220),(812,246)),((770,206),(840,218)),((765,226),(800,250)),((925,186),(960,222)),((935,186),(972,214)),((948,188),(985,210)),((915,186),(945,218)),((1000,205),(1012,232)),((745,300),(757,316)),((742,310),(756,330))]}[who]
    hs=np.zeros((H,W),np.float32)
    for a,b in P:
        for k in range(5):
            a1=q([a])[0]+rng.normal(0,5,2)*S*.6; b1=q([b])[0]+rng.normal(0,5,2)*S*.6; c=(a1+b1)/2+rng.normal(0,4,2)*S; t=np.linspace(0,1,14)[:,None]; cur=(1-t)**2*a1+2*t*(1-t)*c+t*t*b1
            for i in range(13): cv2.line(hs,tuple((cur[i]*16).astype(int)),tuple((cur[i+1]*16).astype(int)),float(1-i/14),2 if i<7 else 1,cv2.LINE_AA,4)
    mix(cv2.GaussianBlur(hs,(0,0),1.2),(150,98,58),.55)
    if who=='sj':   # sombra pintada bajo bigote y perilla
        mix(poly(q([(905,520),(930,508),(960,512),(990,498),(1010,505),(1035,540),(1020,548),(990,528),(965,538),(940,540),(912,570),(885,585)]),4),(120,84,68),.7); mix(poly(q([(910,618),(960,605),(1010,606),(1035,630),(1038,665),(1000,700),(950,695),(915,670)]),6),(112,78,62),.85)
    return np.clip(im,0,255)
