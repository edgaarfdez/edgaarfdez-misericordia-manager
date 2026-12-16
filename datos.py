exec(open('geo/atlas.py').read().split('features=[]')[0])
import zipfile,re,sys
z=zipfile.ZipFile(sys.argv[1])
s=z.read(z.namelist()[1]).decode('latin1')
parts=[]
for b in s.split('<bu-ext2d:BuildingPart ')[1:]:
 a=np.fromstring(re.search('posList[^>]*>([^<]+)',b)[1],sep=' ').reshape(-1,2)-[612721.259,4835578.943]
 if abs(a[0,0])>170 or abs(a[0,1])>200:continue
 poly=Polygon(a@np.array([[.362,.93218],[.93218,-.362]])).buffer(0)
 h=int(re.search('numberOfFloorsAboveGround>([0-9]+)',b)[1])
 if h:parts.append((b.split('BU.')[1][:14],poly,h))
chosen={i:q for i,q in rows if owners[i] in ('C1','C2','B1') or i in ['204520324','186005457','186038294']}
for i,q in chosen.items():
 print(i,[(r,h,round(g.area)) for r,g,h in parts if g.intersection(q).area>max(5,g.area*.25)])
