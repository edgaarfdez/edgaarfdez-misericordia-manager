import sys
from PIL import Image, ImageDraw
U='/mnt/user-data/uploads/'
P={'01_entrada_altar':('f5306315-image.png','Entrada hacia el altar'),'02_altar_entrada':('af0c8eb1-image.png','Hacia el coro y los pies'),
'03_presbiterio':('d60aad54-image.png','Presbiterio'),'04_cupula':('29b1fd6b-image.png','Cupula pintada'),
'05_ecce_dolorosa':('4e439946-image.jpg','Ecce Homo y Dolorosa'),'06_bajo_coro_noche':('03d5b96b-image.jpg','Bajo el coro, de noche'),
'07_puerta_sacristia':('36837fb0-image.png','Puerta de la sacristia'),'08_retablo_frontal':('60283576-image.png','Retablo tras la reja'),
'10_retablo_frontal':('30f13408-image.png','Retablo mayor (frontal)'),'11_reja_presbiterio':('13669152-image.jpg','Reja y antepechos'),
'12_reja_dolorosa_ecce':('5f73db6a-image.jpg','Dolorosa y Ecce Homo tras la reja'),'13_presbiterio_ne':('9a86836d-image.jpg','Presbiterio hacia el nordeste'),
'14_sillon_lapida':('5afcffda-image.png','Lapida de 1826 y sillon')}
for n in sys.argv[1:]:
    ref,lab=P[n]
    a=Image.open(U+ref).convert('RGB'); b=Image.open('renders/'+n+'.jpg').convert('RGB')
    h=760; a=a.resize((int(a.width*h/a.height),h)); b=b.resize((int(b.width*h/b.height),h))
    s=Image.new('RGB',(a.width+b.width+12,h+40),'white'); s.paste(a,(0,40)); s.paste(b,(a.width+12,40))
    d=ImageDraw.Draw(s); d.text((8,14),'FOTO REAL - '+lab,fill='black'); d.text((a.width+20,14),'MODELO 3D v2',fill='black')
    s.save('comparativas/'+n+'.jpg',quality=88)
