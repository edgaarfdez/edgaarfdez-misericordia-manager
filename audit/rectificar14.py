from PIL import Image,ImageDraw
exec(open('geo/atlas.py').read().split('features=[]')[0])
im=Image.open('../ref/aerial.jpg')
def pixel(x,z):
 e,n=612721.259+(.362*x+.93218*z)/(.362**2+.93218**2),4835578.943+(.93218*x-.362*z)/(.362**2+.93218**2);return (e-612820)*8,(4835510-n)*8
t=Image.new('RGB',(1520,290));g=ImageDraw.Draw(t)
for i in range(1520):
 s=i/8-4
 q=b.interpolate(max(0,min(s,b.length)));x,z=q.x,q.y+min(0,s)+max(0,s-b.length)
 for j in range(264):
  a,c=pixel(x+(132-j)/8,z);t.putpixel((i,j),im.getpixel((round(a),round(c))))
 if i%40==32:g.text((i,267),str(int(s)),fill='white');g.line((i,246,i,264),fill='red')
t.save('banda-pnoa.jpg',quality=95)
