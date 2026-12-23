# Cabello tallado: mechones trazados sobre la foto frontal y llevados a 3D; la parte trasera sigue el video y el perfil.
from cabeza import *
from mathutils.bvhtree import BVHTree
def L(s,x0,y0,t): return [([(x0+a/s,y0+b/s) for a,b in p],w/s,lift) for p,w,lift in t]
SJ=L(2.4,590,50,[
 ([(390,240),(330,260),(270,310),(230,370),(215,430)],62,0),([(390,290),(340,330),(290,390),(240,430),(200,470),(170,540),(172,610)],60,2),([(420,200),(380,260),(385,330),(400,400),(395,445),(365,485),(315,490),(298,455),(335,420),(385,415)],46,5),([(390,330),(340,380),(300,440),(278,500),(310,545),(370,540),(400,490)],44,3),
 ([(200,440),(172,520),(180,590),(230,625),(295,600),(340,540)],50,3),([(170,500),(152,560),(180,628),(260,655),(330,640),(365,595)],48,4),([(155,580),(155,660),(200,715),(270,735),(340,712),(375,655)],50,5),([(150,640),(165,725),(220,775),(285,805),(345,780),(385,720)],52,6),
 ([(215,800),(250,855),(300,880),(350,855),(390,800)],48,4),([(255,840),(200,870),(140,905),(142,950),(200,992),(280,1002),(355,980),(395,930)],50,7),([(140,960),(185,1015),(255,1025),(330,1005),(390,950)],46,8),
 ([(230,1010),(170,1060),(168,1120),(215,1180),(280,1205),(350,1200)],52,4),([(330,1040),(295,1100),(305,1165),(370,1205),(420,1250),(430,1310)],50,3),([(170,1095),(225,1175),(300,1195),(360,1235),(370,1300),(330,1350),(265,1345),(238,1385),(295,1432),(360,1425)],52,6),
 ([(235,1250),(285,1300),(345,1295),(392,1335),(380,1400),(310,1440),(243,1420),(236,1460),(285,1505),(350,1500)],50,8),([(430,1200),(415,1290),(440,1370),(400,1440),(340,1480),(280,1490)],50,3),([(243,1440),(265,1520),(290,1590),(285,1660)],48,4),([(450,1250),(480,1330),(470,1430),(420,1520),(350,1600),(295,1650)],56,1),([(515,1220),(540,1320),(530,1440),(480,1530),(410,1590)],54,0),([(480,1190),(500,1300),(490,1400),(440,1480),(380,1540)],50,2),
 ([(760,290),(680,320),(600,335),(520,330),(440,290),(395,230)],54,4),([(720,320),(640,352),(560,368),(470,368),(410,330),(385,260)],50,2),([(740,250),(690,290),(610,305),(520,295),(440,260),(400,200),(400,150)],50,6),
 ([(730,170),(700,225),(620,255),(520,250),(430,215),(398,165),(410,108),(460,65),(540,44),(630,46),(690,78),(702,135),(660,190),(590,202),(520,182),(495,132),(530,92),(600,80),(650,105),(640,150),(595,158),(568,130),(592,112)],40,10),
 ([(765,300),(810,240),(820,170),(790,115),(735,95)],52,4),([(770,300),(835,255),(873,190),(886,122),(870,72),(835,60),(818,88)],44,9),([(790,305),(880,290),(932,240),(942,190),(915,150)],46,6),([(860,300),(950,300),(1015,262),(1048,205),(1056,155),(1035,138)],44,8),([(900,310),(985,330),(1045,300),(1075,250),(1060,200)],44,4),
 ([(1055,250),(1130,280),(1180,330),(1222,390),(1240,450)],56,1),([(1062,310),(1110,370),(1175,405),(1232,425)],48,4),([(1068,380),(1100,430),(1150,450),(1200,440)],44,3),
 ([(1090,500),(1125,442),(1190,430),(1245,470),(1266,540),(1240,610),(1180,627),(1130,592),(1122,530),(1160,490),(1215,497),(1236,540),(1210,570),(1190,545)],32,9),
 ([(1105,560),(1130,640),(1200,692),(1270,688),(1312,702),(1308,742),(1250,762),(1170,742),(1130,695)],46,7),([(1135,730),(1195,780),(1265,785),(1314,812),(1310,880),(1258,932),(1200,920),(1160,880)],50,5),([(1145,830),(1195,880),(1238,950),(1230,1010),(1290,1032),(1326,1062),(1308,1110),(1250,1120),(1190,1080)],50,7),
 ([(1155,950),(1185,1050),(1230,1130),(1288,1190),(1300,1222),(1268,1250),(1200,1232),(1160,1180)],50,6),([(1148,1080),(1178,1180),(1220,1270),(1250,1332),(1218,1380),(1160,1370),(1125,1320)],50,5),([(1135,1240),(1112,1340),(1112,1420),(1155,1452),(1162,1405)],48,3)])
MG=L(2,0,40,[
 ([(735,60),(640,38),(540,45),(430,90),(330,150),(250,240),(190,340),(158,440),(165,540),(155,620)],66,0),([(740,75),(650,72),(560,90),(470,150),(400,200),(330,280),(290,370),(240,450),(200,540),(170,610),(110,660)],56,2),
 ([(745,85),(655,92),(575,112),(500,170),(430,205),(370,285),(335,370),(280,450),(260,540),(215,620),(150,690),(110,770)],50,4),([(750,95),(670,110),(590,130),(520,190),(440,220),(390,290),(370,370),(310,450),(290,540),(240,620),(150,640),(80,652)],48,5),
 ([(755,112),(680,150),(610,180),(560,240),(500,262),(440,330),(420,400),(375,470),(340,560),(275,630),(240,700)],50,6),([(757,122),(700,165),(640,190),(590,245),(530,262),(470,300),(445,360),(410,430),(370,500),(345,580)],42,8),
 ([(760,135),(700,182),(655,218),(630,268),(560,284),(505,276),(492,318),(520,342)],36,9),([(765,152),(722,202),(702,262),(690,320),(642,352),(592,346),(602,312),(640,295)],42,11),([(768,165),(745,200),(700,235),(660,255),(625,262)],36,8),
 ([(775,150),(800,220),(808,300),(830,370),(878,430),(912,460)],36,10),([(790,130),(850,180),(880,250),(868,330),(898,400),(942,475)],44,8),([(785,110),(845,140),(905,200),(935,280),(925,360),(945,440),(960,510)],46,6),([(780,90),(860,110),(940,170),(990,250),(1010,340),(998,420),(990,500),(970,570)],52,4),
 ([(770,75),(880,100),(970,170),(1040,270),(1060,370),(1040,460),(1030,560),(1060,650),(1110,730),(1125,820),(1118,920),(1085,1000)],56,2),([(760,60),(860,75),(950,130),(1030,220),(1080,320),(1095,430),(1080,520),(1085,620),(1110,700)],60,0),
 ([(985,480),(975,560),(1005,640),(1055,700),(1080,790),(1060,880),(1010,960),(1000,1040)],56,3),([(990,580),(955,690),(958,800),(1000,880),(1040,940),(1050,1010),(1010,1060),(960,1100)],54,2),([(960,560),(930,680),(925,800),(950,900),(980,980),(960,1060),(920,1120)],50,0),([(1040,560),(1070,660),(1100,760),(1090,870),(1100,950),(1060,1030),(1000,1080)],50,4),
 ([(1005,1010),(940,1100),(915,1180),(930,1260),(925,1320),(890,1380),(880,1440),(910,1490),(975,1525),(1020,1575),(1005,1635),(950,1670),(935,1710)],56,5),([(1085,980),(1060,1050),(985,1098),(942,1150),(952,1220),(1008,1280),(1026,1340),(985,1400),(925,1440),(910,1490),(960,1530),(1038,1560),(1074,1612),(1040,1660),(972,1690),(945,1730),(970,1770),(1020,1776)],58,9),
 ([(255,520),(228,600),(180,680),(130,740),(112,820),(80,900),(92,980),(52,1080),(42,1150),(72,1200)],58,3),([(155,600),(82,650),(66,710),(102,770),(92,860),(68,900),(80,980),(50,1100),(36,1140),(62,1190),(72,1260),(40,1340)],56,1),([(300,560),(290,660),(310,770),(275,870),(222,950),(172,1030),(160,1130),(190,1220),(245,1290)],54,3),([(320,700),(335,850),(300,960),(255,1040),(252,1130),(290,1190),(272,1262)],52,1),([(190,640),(170,740),(180,840),(130,920),(100,1010),(105,1110),(80,1200),(90,1280)],52,3),
 ([(135,1150),(185,1270),(238,1345),(228,1430),(160,1490),(95,1550),(88,1620),(140,1670),(188,1720),(188,1790),(150,1835)],58,5),([(330,560),(290,640),(270,720),(212,790),(172,870),(122,950),(110,1050),(112,1150),(150,1240),(228,1300),(280,1360),(270,1440),(200,1500),(130,1525),(98,1580),(115,1640),(182,1680),(230,1730),(232,1790),(192,1850),(160,1842)],62,9)])
SJ_B=L(2.4,590,50,[([(832,1092),(775,1110),(735,1160),(718,1222),(692,1272),(664,1262)],46,3.5),([(832,1100),(790,1130),(755,1180),(735,1235),(700,1285),(676,1290)],34,2.),([(946,1088),(1008,1100),(1056,1138),(1080,1184),(1115,1186),(1126,1164)],42,3.5),([(946,1098),(1000,1122),(1040,1165),(1075,1200),(1108,1196)],30,2.),
 ([(800,1345),(765,1420),(790,1510),(860,1580),(930,1620),(960,1652)],62,4),([(845,1340),(815,1430),(835,1520),(890,1590),(955,1648)],60,7.5),([(890,1338),(870,1440),(880,1530),(920,1600),(960,1650)],58,10),([(930,1338),(925,1440),(930,1530),(950,1600),(965,1652)],56,11.5),([(975,1345),(985,1440),(975,1530),(970,1600),(968,1650)],56,11),([(1015,1355),(1042,1440),(1025,1520),(990,1590),(970,1645)],58,8.5),([(1045,1370),(1078,1440),(1060,1520),(1010,1590),(975,1640)],60,5)])
def sup(c,n):
    c=np.asarray(c,float); k=min(3,len(c)-1); t,_=splprep(c.T,s=0,k=k); return np.array(splev(np.linspace(0,1,n),t)).T
from scipy.interpolate import splprep,splev
FACE={'mag':[(232,150),(385,118),(470,215),(485,300),(480,420),(462,520),(410,600),(395,680),(480,900),(130,900),(165,640),(160,500),(150,400),(175,290)],'sj':[(770,215),(900,190),(1030,200),(1062,310),(1078,430),(1070,560),(1048,650),(1100,900),(760,900),(815,650),(790,560),(745,470),(745,300)]}
EAR={'mag':[(125,390),(165,395),(172,505),(135,500)],'sj':[(728,470),(775,475),(806,560),(770,560),(745,545)]}
def th0(who,dz,r=.084):   # limite delantero del pelo (grados; -90 frente, 0 lado, 90 nuca) segun altura sobre los ojos
    zz=[-.30,-.03,-.012,.006,.020,.036,.050,.060,.066] if who=='sj' else [-.30,-.03,-.012,.002,.016,.034,.052,.066,.078]
    yy=np.array([.090,.090,.088,.076,.056,.046,.040,.030,-.2])-.100
    return float(np.degrees(np.arcsin(np.clip(np.interp(dz,zz,yy)/r,-1,1))))
def casco(who,D,P,FB):
    e=D['eyes']; T=BVHTree.FromPolygons([tuple(p) for p in P],[tuple(int(i) for i in f) for f in FB]); yc=e[1]+.100; cen=Vector((0,yc,e[2]+.02)); low=(.185 if who=='mag' else .165); nt,nr=84,56; g=np.zeros((nr,nt+1,3)); lx,lb=(.086,.080) if who=='mag' else (.084,.078)
    for j in range(nr):
        ph=(j+.15)/26*math.pi/2 if j<26 else None; zc=(e[2]+.02+.115*math.cos(ph)) if ph else e[2]+.02-(j-25)/(nr-26)*low; t0=math.radians(float(th0(who,zc-e[2])))
        for i in range(nt+1):
            th=t0+(math.pi-2*t0)*i/nt; ct,st=math.cos(th),math.sin(th)
            if ph: d=Vector((ct*math.sin(ph),st*math.sin(ph),math.cos(ph))); c0=cen
            else: d=Vector((ct,st,0)); c0=Vector((0,yc,zc))
            h=T.ray_cast(c0+d*.35,-d,.35); r=(h[0]-c0).length if h[0] else .07; r=min(r,.125)+.0055
            if j>=16:
                q=min(1,(j-16)/14); rr=1/math.sqrt((ct/lx)**2+(st/lb)**2)*(1+.10*max(0,(j-26)/(nr-26))); rr=rr/(max(math.sin(ph),.5) if ph else 1); r=max(r,rr*q) if j<30 else max(min(r,.105),rr)
            g[j,i]=c0+d*r
    for _ in range(5): a=g.copy(); a[1:-1,1:-1]=.4*g[1:-1,1:-1]+.15*(g[1:-1,:-2]+g[1:-1,2:]+g[:-2,1:-1]+g[2:,1:-1]); g=a
    F=[(j*(nt+1)+i,j*(nt+1)+i+1,(j+1)*(nt+1)+i+1,(j+1)*(nt+1)+i) for j in range(nr-1) for i in range(nt)]; return g.reshape(-1,3),F,T,cen,nt+1,nr
def mechon(C,N,w,h,K=5,seg=None,tw=0.,rng=None,tip=.25,root=.75):
    n=len(C); T=np.gradient(C,axis=0); T/=np.maximum(np.linalg.norm(T,axis=1),1e-9)[:,None]; Bn=np.cross(N,T); Bn/=np.maximum(np.linalg.norm(Bn,axis=1),1e-9)[:,None]; Nn_=np.cross(T,Bn); t=np.linspace(0,1,n); env=np.interp(t,[0,.10,.55,.85,1],[root,1,1,.72,tip])
    rng=rng or np.random.default_rng(1); ph=rng.uniform(0,6.28); m=5*K+1; a=np.linspace(-1,1,m); ang=a*math.pi/2*1.15
    # bordes de veta irregulares: anchos y profundidades distintas, que derivan a lo largo del mechon
    ed=np.cumsum(np.r_[0,rng.uniform(.55,1.5,K)]); ed=ed/ed[-1]*2-1; dp=rng.uniform(.10,.30,K+1); dr=rng.uniform(-1,1,K+1); fr=rng.uniform(3,8,K+1); V3=[];G=[]
    for i in range(n):
        e=ed.copy(); e[1:-1]+=.055*np.sin(fr[1:-1]*t[i]+ph*dr[1:-1]*3)+.035*np.sin(fr[1:-1]*2.7*t[i]+dr[1:-1]*9); e=np.maximum.accumulate(e+np.arange(K+1)*1e-6); k=np.clip(np.searchsorted(e,a,'right')-1,0,K-1); u=np.clip((a-e[k])/np.maximum(e[k+1]-e[k],1e-3),0,1); cr=np.sqrt(np.clip(1-(2*u-1)**2,0,1)); d=dp[k]*(1-u)+dp[k+1]*u; r=1-d*(1-cr)**1.2; r*=1+.05*np.sin(a*3.1+t[i]*6+ph)
        sx=np.sin(ang)*r; sz=np.cos(ang)*r; V3.append(C[i]+Bn[i]*(sx*w*env[i])[:,None]+Nn_[i]*(sz*h*env[i])[:,None]); G.append(cr**.75*np.clip(1.08*np.cos(a*1.2),0,1)*(.82+.18*math.sin(t[i]*9+ph)))
    V3=np.array(V3).reshape(-1,3); F=[(i*m+j,(i+1)*m+j,(i+1)*m+j+1,i*m+j+1) for i in range(n-1) for j in range(m-1)]; c0=len(V3); V3=np.vstack([V3,C[-1]+T[-1]*w*.25,C[0]-T[0]*w*.15]); F+=[((n-1)*m+j,c0,(n-1)*m+j+1) for j in range(m-1)]+[(j,j+1,c0+1) for j in range(m-1)]
    return V3,F,np.r_[np.concatenate(G),.3,.2]
def pelo(who,D,E,P,FB,q=1.,vox=.00105):
    WM=1.75 if who=='mag' else 1.80
    c=D['c']['a']; e=D['eyes']; Rm=Ro.from_rotvec(c[:3]).as_matrix(); d0=1/c[6]; cp=e+Rm.T@np.array([0,-d0,0]); Vc,Fc,T,cen,nt,nr=casco(who,D,P,FB); TC=BVHTree.FromPolygons([tuple(p) for p in Vc],[tuple(f) for f in Fc]); rng=np.random.default_rng(11); mm=c[3]/1000.
    AV=[];AF=[];AG=[];RL=[];RF=[]
    fpg=np.array(FACE[who],np.float32).reshape(-1,1,2)
    def tubo(C,R):   # relleno liso bajo los mechones
        k=sum(len(a) for a in RL); n=len(C); T_=np.gradient(C,axis=0); T_/=np.linalg.norm(T_,axis=1)[:,None]; u=np.cross(T_,[.3,.5,.8]); u/=np.linalg.norm(u,axis=1)[:,None]; w_=np.cross(T_,u); m=10; an=np.arange(m)*2*math.pi/m; V3=(C[:,None]+R[:,None,None]*(u[:,None]*np.cos(an)[None,:,None]+w_[:,None]*np.sin(an)[None,:,None])).reshape(-1,3); RL.append(np.vstack([V3,C[0],C[-1]])); q=n*m
        RF.extend([(k+i*m+a,k+i*m+(a+1)%m,k+(i+1)*m+(a+1)%m,k+(i+1)*m+a) for i in range(n-1) for a in range(m)]+[(k+q,k+(a+1)%m,k+a) for a in range(m)]+[(k+q+1,k+(n-1)*m+a,k+(n-1)*m+(a+1)%m) for a in range(m)])
    def add(x): V3,F,g=x; k=sum(len(a) for a in AV); AV.append(V3); AF.extend([tuple(i+k for i in f) for f in F]); AG.append(g)
    fw=Rm.T@np.array([0,1.,0])
    def near(p):
        a=TC.find_nearest(Vector(p)); b_=T.find_nearest(Vector(p)); return a if a[3]<b_[3] else b_
    def lift(px,off,only=None):
        n=len(px); O=[];Nm=[]; dep=[]; hit=[]
        v_=[b_ for a,b_ in px]; eg=np.array(EAR[who],np.float32).reshape(-1,1,2); er=np.array([cv2.pointPolygonTest(eg,(float(a),float(b_)),True) for a,b_ in px])
        rays=np.array([Rm.T@np.array([(u-c[4])/c[3],d0,-(v-c[5])/c[3]]) for u,v in px]); rays/=np.linalg.norm(rays,axis=1)[:,None]
        for r in rays:
            hs=[]
            fr_=(v_[len(dep)]<400 or v_[len(dep)]>640) if who=='mag' else (v_[len(dep)]<262 and 768<px[len(dep)][0]<1050)
            for tr in(((T,TC) if fr_ else (TC,)) if only is None else (only,)):
                h=tr.ray_cast(Vector(cp),Vector(r),d0+.25)
                if h[0]: hs.append(h[3])
            if hs: dep.append(min(hs)); hit.append(1.)
            else:   # fuera de la silueta: punto del rayo mas proximo a la envolvente
                ts=np.linspace(d0-.10,d0+.10,41); q=[TC.find_nearest(Vector(cp+r*t))[3] for t in ts]; dep.append(ts[int(np.argmin(q))]); hit.append(.6)
        dep=np.array(dep); hit=np.array(hit)
        if only is None: dep=dep+.022*np.clip((er+10)/14,0,1)
        for _ in range(30): dep[1:-1]=.5*dep[1:-1]+.25*(dep[:-2]+dep[2:])
        P3=cp+rays*dep[:,None]
        for i in range(n):
            q=near(P3[i]) if only is None else only.find_nearest(Vector(P3[i])); nm=np.array(P3[i]-np.array(q[0])); nm=np.array(q[1]) if np.linalg.norm(nm)<.004 else nm/np.linalg.norm(nm); nm=nm if nm@(-rays[i])>-.2 else -rays[i]; nm=.65*nm-.35*rays[i]; Nm.append(nm/np.linalg.norm(nm))
        Nm=np.array(Nm)
        for _ in range(12): Nm[1:-1]=Nm[1:-1]*.5+.25*(Nm[:-2]+Nm[2:])
        Nm/=np.linalg.norm(Nm,axis=1)[:,None]; return P3+(-rays)*(off*.001)[:,None],Nm
    for pth,w,l in (MG if who=='mag' else SJ):
        ln=np.sum(np.linalg.norm(np.diff(np.array(pth),axis=0),axis=1))/mm; n=int(max(10,min(110,ln/3.0*q))); px=sup(pth,n); C,Nm=lift(px,np.full(n,1.+l*.62)); W=w/mm/1000/2; add(mechon(C,Nm,W*WM,W*1.05,K=int(round(np.clip(w/mm*1.05,6,11))),rng=rng,tip=.22))
        q3=[TC.find_nearest(Vector(x)) for x in C]; dq=np.array([x[3] for x in q3]); nq=np.array([np.array(x[0]) for x in q3]); ds=np.array([cv2.pointPolygonTest(fpg,(float(a),float(b_)),True) for a,b_ in px]); k_=np.where((dq>.006)&(dq<.05)&(ds<-4*mm))[0]
        if len(k_)>8:
            k_=np.arange(k_.min(),k_.max()+1); cc_=(C*.55+nq*.45)[k_]
            for _ in range(8): cc_[1:-1]=.5*cc_[1:-1]+.25*(cc_[:-2]+cc_[2:])
            x=mechon(cc_,Nm[k_],W*2.0,W*1.3,K=9,rng=rng,tip=.2,root=.3); add((x[0],x[1],x[2]*.35))
    nf=len(AV)
    # parte trasera y laterales no visibles: ondas que siguen el mismo ritmo, del vertice a la nuca
    zb=(.185 if who=='mag' else .165); nk=17 if who=='mag' else 15
    for lay in (0,1,2):
        for sd in (1,-1):
            for k in range(nk+1):
                u=(k+(.5 if lay==1 else .25*lay))/nk; ts=-84+u*174; n=int(64*q); t=np.linspace(0,1,n); A_=(.05 if who=='mag' else .085)*rng.uniform(.8,1.25); fq=(3.4 if who=='mag' else 4.3)*rng.uniform(.9,1.1); p0=rng.uniform(0,6.28); C=[];Nm=[]; end=rng.uniform(.90,1.06)
                te=ts if ts>14 else np.interp(ts,[-84,14],[3,20])
                for i in range(n):
                    ph=.10+t[i]*2.86*end; s_=np.clip((ph-.45)/1.15,0,1); s_=s_*s_*(3-2*s_); zc=(e[2]+.02+.115*math.cos(ph)) if ph<math.pi/2 else e[2]+.02-(ph-math.pi/2)/(2.96-math.pi/2)*zb; dl=ts+(te-ts)*s_; dl=max(dl,float(th0(who,zc-e[2]))+5+3*lay); th=math.radians(dl)+A_*math.sin(t[i]*math.pi*2*fq+p0)*min(1,t[i]*2.5)
                    if sd<0: th=math.pi-th
                    if ph<math.pi/2: d=Vector((math.cos(th)*math.sin(ph),math.sin(th)*math.sin(ph),math.cos(ph))); o_=cen
                    else: d=Vector((math.cos(th),math.sin(th),0)); o_=Vector((0,cen[1],zc))
                    h=TC.ray_cast(o_+d*.35,-d,.34)
                    if not h[0]:
                        if C: break
                        continue
                    C.append(np.array(h[0])+np.array(d)*(.0008+.0020*lay+.0012*math.sin(t[i]*math.pi*2*fq+p0+1))); Nm.append(np.array(d))
                if len(C)<20: continue
                C=np.array(C); 
                for _ in range(3): C[1:-1]=.5*C[1:-1]+.25*(C[:-2]+C[2:])
                add(mechon(C,np.array(Nm),(.0125,.0100,.0085)[lay],.0062,K=(8,7,6)[lay],rng=rng,tip=.40,root=.35))
    def paint(o,c_): a=o.data.color_attributes.new('Col','FLOAT_COLOR','POINT'); x=np.ones((len(c_),4),np.float32); x[:,:3]=np.where(c_/255<=.04045,c_/255/12.92,((c_/255+.055)/1.055)**2.4); a.data.foreach_set('color',x.ravel()); o.data.color_attributes.active_color=a
    def fundir(nm,V3,F3,vx,it):   # union voxelizada + suavizado + color por relieve
        o=mesh(nm,V3,F3); md=o.modifiers.new('r','REMESH'); md.mode='VOXEL'; md.voxel_size=vx; md.use_smooth_shade=True; md=o.modifiers.new('s','SMOOTH'); md.factor=.5; md.iterations=it; apply(o); o.data.polygons.foreach_set('use_smooth',np.ones(len(o.data.polygons),bool))
        v=V(o); n=Nn(o); ed=np.empty(len(o.data.edges)*2,np.int32); o.data.edges.foreach_get('vertices',ed); ed=ed.reshape(-1,2); import scipy.sparse as sp; A=sp.coo_matrix((np.ones(2*len(ed)),(np.r_[ed[:,0],ed[:,1]],np.r_[ed[:,1],ed[:,0]])),shape=(len(v),)*2).tocsr(); dg=np.asarray(A.sum(1)).ravel(); A=sp.diags(1/np.maximum(dg,1))@A
        cv=np.zeros(len(v)); m=v.copy()
        for k in range(7):
            m=A@m; cv+=((v-m)*n).sum(1)*(1 if k in(1,3,6) else 0)
        cv=A@cv; s_=np.percentile(np.abs(cv),80); g=np.clip(.5+cv/s_*.42,0,1); lo=np.array((20,13,12.)); md_=np.array((50,33,28.)); hi=np.array((112,78,66.)); col=np.where((g<.5)[:,None],lo+(md_-lo)*(g*2)[:,None],md_+(hi-md_)*np.clip(g*2-1,0,1)[:,None]**1.4); paint(o,col); return o
    def colorea(g): g=np.clip(g,0,1); lo=np.array((15,10,9.)); md_=np.array((44,29,24.)); hi=np.array((98,68,57.)); return np.where((g<.6)[:,None],lo+(md_-lo)*(g/.6)[:,None],md_+(hi-md_)*(np.clip((g-.6)/.4,0,1)[:,None]**1.7))
    m=mat('Cabello_'+who,vcol='Col',rough=.34,coat=.3,coatr=.18); o=mesh('Cabello_'+who,np.vstack(AV),AF); paint(o,colorea(np.concatenate(AG))); setmat(o,m); cn=np.vstack([Vc,*RL]); k=len(Vc); base=mesh('Cabello_base_'+who,cn,list(Fc)+[tuple(i+k for i in f) for f in RF]); paint(base,np.tile(np.array([[17,11,10.]]),(len(cn),1))); setmat(base,m); R=[o,base]; print('cabello tris',sum(len(f)-2 for f in AF))
    if who=='sj':
        k0=len(AV); AV2=[];AF2=[];AG2=[]
        for pth,w,l in SJ_B:
            n=int(30*q); px=sup(pth,n); C,Nm=lift(px,np.full(n,.4)+l*np.sin(np.linspace(-.05,math.pi*.86,n)),only=T); W=w/mm/1000/2; x=mechon(C,Nm,W*(1.0 if len(pth)==6 and pth[0][1]<1200 else 1.25),W*.80,K=7,rng=rng,tip=.16,root=.15); k=sum(len(a) for a in AV2); AV2.append(x[0]); AF2+=[tuple(i+k for i in f) for f in x[1]]; AG2.append(x[2])
        b_=mesh('Barba_sj',np.vstack(AV2),AF2); paint(b_,colorea(np.concatenate(AG2))*1.12+np.array((6,3,2))); setmat(b_,m); R.append(b_)
    print(who,'mechones',len(AV),'tris pelo',sum(len(f)-2 for f in AF)); return R
def lagrimas(who,D,o):
    c=D['c']['a']; e=D['eyes']; Rm=Ro.from_rotvec(c[:3]).as_matrix(); d0=1/c[6]; cp=e+Rm.T@np.array([0,-d0,0]); v=V(o); T=BVHTree.FromPolygons([tuple(p) for p in v],[tuple(p.vertices) for p in o.data.polygons]); Vv=[];Fc=[]
    for u in {'mag':M,'sj':J}[who]['a']['tears']:
        r=Rm.T@np.array([(u[0]-c[4])/c[3],d0,-(u[1]-c[5])/c[3]]); r/=np.linalg.norm(r); h=T.ray_cast(Vector(cp),Vector(r),d0+.2); n=np.array(h[1]); n=n if n@r<0 else -n; p=np.array(h[0]); dn=np.array([0,0,-1.]); dn-=n*(dn@n); dn/=np.linalg.norm(dn); sd=np.cross(n,dn); L_=.0046 if who=='mag' else .0060; k=len(Vv); nu=12
        for i in range(9):
            s=i/8; w=(.0019 if who=='mag' else .0017)*math.sin(math.pi*min(1,s**1.5*1.02))**.8 if i<8 else 0; z=p+dn*(s-.6)*L_
            for a in range(nu): an=2*math.pi*a/nu; Vv.append(z+sd*w*math.cos(an)+n*(w*.75*math.sin(an)+.0002))
        Fc+=[(k+i*nu+a,k+i*nu+(a+1)%nu,k+(i+1)*nu+(a+1)%nu,k+(i+1)*nu+a) for i in range(8) for a in range(nu)]
    x=mesh('Lagrimas_'+who,np.array(Vv),Fc); setmat(x,mat('Lagrima_'+who,(116,104,84) if who=='mag' else (188,176,156),.06,coat=1,coatr=.02)); return x
def luz(e,Rm,k=1.):
    Lp=lambda p:tuple(e+Rm.T@np.array(p)); world(s=.16); light(Lp([-.55,-1.0,.75]),tuple(e),.28,11*k); light(Lp([.75,-.9,.35]),tuple(e),.35,5*k); light(Lp([.2,-1.3,1.2]),tuple(e),.9,7*k)
def todo(who,lev=2,res=2048,q=1.,tex='/home/claude/sjm/tex'):
    o,D,E,V_,P,b,lh=build(who,lev); bake(o,D,who,lh,res,tex); setmat(o,mat('Policromia_'+who,tex=f'{tex}/{who}_rostro_col.png',rough=.36,coat=.28,coatr=.12)); tex_ojo(who,f'{tex}/{who}_ojo_col.png'); ob=[o]
    g=globo(who,E,D,V_); [setmat(x,mat('Ojo_'+who,tex=f'{tex}/{who}_ojo_col.png',rough=.08,coat=1,coatr=.02)) for x in g]; ob+=g; x=pestanas(who,o,D,E); setmat(x,mat('Pestanas',(22,14,12),.5)); ob.append(x); ob+=dientes(who,D,b); v=V(o); FB=[tuple(p.vertices) for p in o.data.polygons]; T_=tris(o)[0]; mh_=mat('Cabello_'+who,vcol='Col',rough=.38,coat=.25,coatr=.2); import vol; ob.append(vol.objeto('Cabello_'+who,*vol.cabello(who,v,T_,D),mh_)); ob+=([vol.objeto('Barba_sj',*vol.barba(D,v,T_),mh_)] if who=='sj' else []); ob.append(lagrimas(who,D,o)); return ob,D
if __name__=='__main__':
    who=sys.argv[1]; reset(); ob,D=todo(who); e=D['eyes']; c=D['c']['a']; Rm=Ro.from_rotvec(c[:3]).as_matrix(); luz(e,Rm)
    bx={'mag':(0,40,590,985),'sj':(640,50,1179,850)}[who]; cm,W,H=head_cam(c,e,bx,1.3 if who=='mag' else 1.4); render(f't/r_{who}.png',W,H,36); f=cv2.imread('/home/claude/ref/rostros.jpg')[bx[1]:bx[3],bx[0]:bx[2]]; f=cv2.resize(f,(W,H)); cv2.imwrite(f't/cmp_{who}.jpg',np.hstack([f,cv2.imread(f't/r_{who}.png')[...,:3]]))
    ims=[]
    for dx,dy in ((-1,0),(-.4,1),(1,0)): look(tuple(e+np.array([dx*1.25,dy*1.25,0])),tuple(e+[0,.02,-.05]),85,480,640); render('t/k.png',480,640,16); ims.append(cv2.imread('t/k.png')[...,:3])
    cv2.imwrite(f't/lados_{who}.jpg',np.hstack(ims))
