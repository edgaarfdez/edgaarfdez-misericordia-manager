from scan21 import *
from PIL import Image,ImageDraw
im=Image.open('../ortho').resize((1080,600));dr=ImageDraw.Draw(im)
def xy(x,y):
 a,b=fwd.transform(*gps(x,y));return ((a-613280)*4,(4835120-b)*4)
for n in zones:dr.line([xy(*v) for v in tiles[n].exterior.coords],'yellow',2)
for k,q in selected.items():
 dr.line([xy(*v) for v in q.exterior.coords],'red',2)
 for j,v in enumerate(q.exterior.coords):dr.text(xy(*v),str(j))
for i,g,n in road:
 if g.intersects(tiles['H8']):dr.line([xy(*v) for v in g.coords],'cyan',2)
for ref,q,h in parts:
 if ref in refs:print(ref,h,round(q.area),np.round(q.simplify(.3).exterior.coords,1).tolist()[:8]);dr.line([xy(*v) for v in q.exterior.coords],'orange')
im.save('/tmp/ref.jpg',quality=94)
