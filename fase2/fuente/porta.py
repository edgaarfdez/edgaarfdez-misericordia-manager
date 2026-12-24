"""Porta de Carlos V: atlas de textura a partir de dos fotografías con licencia libre de Wikimedia Commons.
 · Frente: «2025. Porta de Carlos V. Viveiro. Galiza.jpg», Lmbuga, CC BY-SA 4.0
 · Luneto de San Roque: «Porta CarlosV 11108TM.jpg», FirkinCat, CC BY-SA 3.0 ES
El atlas resultante es obra derivada y se publica bajo CC BY-SA 4.0 (véase FUENTES.md).
Uso: python3 fase2/fuente/porta.py arriba.jpg abajo.jpg luneto.jpg   → fase2/porta42_atlas.json (JPEG en base64)
arriba/abajo: recortes (434,120)+(3225×2418,75) y (434,1720)+(ídem) del original, a 1211×908. luneto: original completo a 1211 px de ancho."""
import sys,cv2,json,base64,numpy as np
A,B,L=[cv2.imread(f) for f in sys.argv[1:4]]
S=600.72;H=1508
C=np.zeros((H,1211,3),np.uint8);C[:908]=A
M=np.float32([[1,0,0],[0,1,S]]);b=cv2.warpAffine(B,M,(1211,H));C[760:]=b[760:]
# la foto está girada unas décimas: las impostas se llevan a la horizontal
G=cv2.getPerspectiveTransform(np.float32([[38,299],[1177,310],[1177,1463],[38,1463]]),np.float32([[38,299],[1177,299],[1177,1463],[38,1463]]))
C=cv2.warpPerspective(C,G,(1211,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
bol=C[1296:1484,803:863].copy()
# 1 · cadenas y marmolillos fuera del paño
chain=np.zeros((H,1211),np.uint8)
for x0,x1,ya,yb,yc in ((52,384,1374,1374,1446),(850,1172,1374,1372,1442)):
    xs=np.arange(x0,x1);t=(xs-x0)/(x1-x0);y=ya+(yb-ya)*t+(yc-(ya+yb)/2)*4*t*(1-t)
    for x,v in zip(xs,y): cv2.circle(chain,(int(x),int(v)),15,255,-1)
gr=cv2.cvtColor(C,cv2.COLOR_BGR2GRAY);osc=((gr<cv2.medianBlur(gr,31)-26)&(chain>0)).astype(np.uint8)*255   # solo los eslabones, no la banda entera
C=cv2.inpaint(C,cv2.dilate(osc,np.ones((5,5),np.uint8)),4,cv2.INPAINT_TELEA)
def copia(x0,x1,y0,y1,dx,dy):
    C[y0:y1,x0:x1]=C[y0+dy:y1+dy,x0+dx:x1+dx]
# jamba izquierda: se completa con el paño limpio de su derecha; marmolillo 2 tapa x 368…436
for y in range(1292,1470):C[y,364:440]=C[1238+(y-1292)%54 if ((y-1292)//54)%2==0 else 1291-(y-1292)%54,364:440]
for y in range(1292,1470):C[y,800:868]=C[1244+(y-1292)%48 if ((y-1292)//48)%2==0 else 1291-(y-1292)%48,800:868]
for y in range(1296,1470):C[y,30:62]=C[y,62:94][::-1]
for y in range(1296,1470):C[y,1160:1190]=C[y,1130:1160][::-1]
# 2 · fondo de cielo, monte y casas: se sustituye por el color de piedra más próximo para que no asome en los perfiles
piedra=np.zeros((H,1211),np.uint8)
def P(p): cv2.fillPoly(piedra,[np.int32(p)],255)
P([(22,300),(1196,300),(1196,470),(1174,480),(1174,1466),(40,1466),(40,470),(22,440)])
P([(22,300),(22,200),(30,190),(40,95),(44,64),(66,64),(70,95),(92,190),(96,205),(96,300)])
P([(1120,300),(1120,212),(1128,196),(1141,110),(1144,84),(1172,84),(1176,110),(1194,196),(1198,212),(1198,300)])
P([(580,300),(580,205),(585,190),(600,70),(604,26),(634,26),(640,70),(652,190),(658,205),(658,300)])
for x0,x1,s0,s1,t,k0,k1 in ((156,244,162,238,157,166,230),(297,384,302,378,157,306,372),(433,519,440,514,152,452,502),(713,800,719,794,150,730,780),(847,937,853,931,164,858,918),(981,1064,986,1060,165,990,1052)):
    P([(x0,300),(x0,284),(s0,276),(s0,214),(x0,206),(x0,196),(k0,184),((x0+x1)//2,t),(k1,184),(x1,196),(x1,206),(s1,214),(s1,276),(x1,284),(x1,300)])
for x0,x1,y0,y1 in ((190,212,226,268),(330,350,226,270),(464,485,232,272),(743,763,232,276),(881,901,230,274),(1012,1032,232,274)):piedra[y0:y1,x0:x1]=0
# hueco del arco
piedra[1178:1466,434:770]=0;cv2.circle(piedra,(602,1178),168,0,-1)
_,lab=cv2.distanceTransformWithLabels(255-cv2.erode(piedra,np.ones((3,3),np.uint8)),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)
er=cv2.erode(piedra,np.ones((3,3),np.uint8))>0;tab=np.zeros((lab.max()+1,3),np.uint8);tab[lab[er]]=C[er];F=tab[lab];C=np.where(er[...,None],C,F)
# 3 · luneto de madera con San Roque, rectificado, en el hueco del arco (px/m = 100; x 436…766, y 1186…1458)
m=[((118,780),(0,3.2)),((752,812),(3.3,3.2)),((125,570),(0,4.25)),((748,606),(3.3,4.25)),((440,300),(1.65,5.82)),((195,425),(.42,5.18)),((655,415),(2.9,5.12))]
src=np.float32([a for a,_ in m]);dst=np.float32([(436+u*100,1186+(5.9-h)*100) for _,(u,h) in m])
Q,_=cv2.findHomography(src,dst,0);W=cv2.warpPerspective(L,Q,(1211,H))
W=np.clip(255*(W/255.)**.72*1.05,0,255).astype(np.uint8);C[1186:1458,436:766]=W[1186:1458,436:766]
# 4 · marmolillo en la tira derecha
T=np.zeros((H,69,3),np.uint8);T[:]=np.median(bol.reshape(-1,3),0);g=bol.copy();T[0:188,4:64]=g
C=np.hstack([C,T]);print(C.shape)
C=cv2.copyMakeBorder(C,0,1536-H,0,0,cv2.BORDER_REPLICATE)
ok,j=cv2.imencode('.jpg',C,[cv2.IMWRITE_JPEG_QUALITY,84]);open('/tmp/porta/atlas.jpg','wb').write(j)
json.dump(dict(licencia='CC BY-SA 4.0 · derivada de fotografías de Lmbuga (CC BY-SA 4.0) y FirkinCat (CC BY-SA 3.0 ES), Wikimedia Commons',ancho=1280,alto=1536,jpg='data:image/jpeg;base64,'+base64.b64encode(j).decode()),open('fase2/porta42_atlas.json','w'))
print(len(j))
