from scan22 import *
from PIL import Image,ImageDraw,ImageFile
ImageFile.LOAD_TRUNCATED_IMAGES=True
grid=Image.new('RGB',(960,760))
for i,r in enumerate(refs):
 try:
  im=Image.open('../photos/'+r);im.thumbnail((190,188));x=i%5*192;y=i//5*190;grid.paste(im,(x,y));ImageDraw.Draw(grid).text((x,y),str(i),stroke_width=2,stroke_fill='black')
 except: print('ausente',i)
grid.save('/tmp/photos.jpg')
im=Image.open('../ortho22').resize((1160,1040));dr=ImageDraw.Draw(im)
def xy(x,y):
 a,b=fwd.transform(*gps(x,y));return ((a-613260)*4,(4835740-b)*4)
for n in zones:dr.line([xy(*v) for v in tiles[n].exterior.coords],'yellow',2)
for k,q in selected.items():
 dr.line([xy(*v) for v in q.exterior.coords],'red',1)
 dr.text(xy(*q.centroid.coords[0]),str(refs.index(matches[k][0][1])),stroke_width=2,stroke_fill='black')
for i,g,n in road:
 if any(g.intersects(tiles[k]) for k in zones):dr.line([xy(*v) for v in g.coords],'cyan')
im.save('/tmp/ref.jpg',quality=95)
