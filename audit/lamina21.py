from PIL import Image,ImageDraw,ImageFont
for group,views in [('Aereas',[('H7','H7  /  Hortas'),('H8','H8  /  Rúa do Chamorro'),('Finca','H8  /  Volúmenes y cubiertas')]),('Calle',[('Pedra','H7  /  Caseta de piedra'),('Casa','H8  /  Fachada y escalera'),('Chamorro','H8  /  Enlace con las sendas')])]:
 im=Image.new('RGB',(2192,2370),'#11242b');d=ImageDraw.Draw(im)
 def label(x,y,t,size,color='white'):d.text((x,y),t,font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',size),fill=color)
 label(28,16,'VIVEIRO   /   0.20.0',36);label(1104,16,'ASTRA   /   0.21.0',36,'#98dfbd')
 for j,(k,title) in enumerate(views):
  y=84+j*755;label(28,y,title,29,'#e3cf9d')
  for i,s in enumerate(['pre','post']):im.paste(Image.open('audit/'+s+'21/'+k+'.png'),(28+i*1076,y+48))
 im.save('Astra-'+group+'-0210.jpg',quality=93)
