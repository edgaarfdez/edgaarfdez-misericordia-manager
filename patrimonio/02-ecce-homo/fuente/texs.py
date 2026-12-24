import cv2,os,shutil
D='/home/claude/pat01/patrimonio/02-ecce-homo/texturas'
for n in ('BaseColor','Normal','ORM','Desplazamiento','Mascaras'): shutil.copy(f'tex8/EcceHomo_Cabeza_{n}.png',f'{D}/8192/')
for px,src in ((4096,'8192'),(2048,'4096'),(1024,'2048'),(512,'1024')):
    for n in ('BaseColor','Normal','ORM'):
        p=f'{D}/{src}/EcceHomo_Cabeza_{n}'; p+='.png' if src=='8192' else '.jpg'; im=cv2.resize(cv2.imread(p),(px,px),interpolation=cv2.INTER_AREA); cv2.imwrite(f'{D}/{px}/EcceHomo_Cabeza_{n}.jpg',im,[cv2.IMWRITE_JPEG_QUALITY,95 if n=='Normal' else 92])
