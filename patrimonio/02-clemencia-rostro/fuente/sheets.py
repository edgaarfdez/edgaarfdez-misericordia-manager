import cv2,numpy as np
O='/home/claude/out/comparativas/';F=cv2.FONT_HERSHEY_SIMPLEX
def T(im,t,s=.6): im=im.copy();cv2.rectangle(im,(0,0),(im.shape[1],26),(25,25,25),-1);cv2.putText(im,t,(8,18),F,s,(240,240,240),1,16);return im
NM=dict(A='tres cuartos (2013)',B='tres cuartos girado (2013)',C='desde abajo (2010)',D='perfil derecho (2012)',G='frente (2010)',H='frente, media luz (2010)',R='tres cuartos opuesto (web oficial)')
for v in NM:
    n=cv2.imread(f'cp_{v}_new.png');o=cv2.imread(f'cp_{v}_old.png');h,w=n.shape[:2];p=cv2.resize(cv2.imread(f'v/{v}.jpg'),(w,h),interpolation=3);cv2.imwrite(O+f'foto-anterior-nuevo_{v}.jpg',np.hstack([T(p,'FOTO '+NM[v],.5),T(o,'MODELO ANTERIOR',.5),T(n,'MODELO NUEVO',.5)]),[1,92])
R=[]
for k,t in dict(frente='Frente',tres_cuartos_dcho='3/4 lado derecho de la talla',tres_cuartos_izdo='3/4 lado izquierdo de la talla',perfil_dcho='Perfil derecho',perfil_izdo='Perfil izquierdo',superior='Superior',inferior='Inferior').items():
    R.append(np.vstack([T(cv2.imread(f'n_{k}_old.png'),'ANTERIOR '+t,.45),T(cv2.imread(f'n_{k}_new.png'),'NUEVO '+t,.45),T(cv2.imread(f'n_{k}_clay.png'),'GEOMETRIA '+t,.45)]))
cv2.imwrite(O+'vistas-normalizadas.jpg',np.hstack(R),[1,90])
