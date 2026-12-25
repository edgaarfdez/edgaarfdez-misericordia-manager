import sys
sys.exit('BLOQUEADO: este script genera comparativas con fotografías de origen no confirmado. No ejecutar hasta confirmar autoría y permisos de las fotos IMG_ (ver ART_SOURCES.md).')
import subprocess,cv2,numpy as np
J=[('6163',2000,'0,1,.05,1','frente','v'),('6148',2000,'0,1,.1,1','lado-izquierdo',''),('6154',1600,'0,1,.1,1','lado-derecho',''),('6158',2400,'0,1,.35,1','primer-plano-rafaga',''),('6157',2400,'0,1,0,.62','primer-plano-remate',''),('6166',3200,'.3,.7,.28,.62','canasto','')]
for v,rx,b,n,o in J:
    subprocess.run(['python3','-W','ignore','cmpr.py',v,str(rx),'40',b],capture_output=True); subprocess.run(['python3','lado.py',v,'0',f'out/comparativas/{n}_IMG_{v}.jpg',b]+([o] if o else [])); a=cv2.imread(f'view/r_{v}_0.png',-1); cv2.imwrite(f'out/renders/{n}.png',a); print(n,flush=True)
