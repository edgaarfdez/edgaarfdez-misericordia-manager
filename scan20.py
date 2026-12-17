from shapely.geometry import Point
exec(open('geo/atlas.py').read().split('features=[]')[0])
zones=['G6','H5','H6']
selected={k:q for k,q in rows if owners[k] in zones}
import zipfile,re,sys
z=zipfile.ZipFile("../cat.zip")
s=z.read(z.namelist()[1]).decode('latin1')
parts=[]
for b in s.split('<bu-ext2d:BuildingPart ')[1:]:
 a=np.fromstring(re.search('posList[^>]*>([^<]+)',b)[1],sep=' ').reshape(-1,2)-[612721.259,4835578.943]
 if abs(a[0,0])>1200 or abs(a[0,1])>1200:continue
 poly=Polygon(a@np.array([[.362,.93218],[.93218,-.362]])).buffer(0)
 h=int(re.search('numberOfFloorsAboveGround>([0-9]+)',b)[1])
 if h:parts.append((b.split('BU.')[1][:14],poly,h))
tree=shapely.STRtree([a[1] for a in parts])
primary=set(selected)
matches={}
for k,q in selected.items():
 m=sorted([(round(q.intersection(parts[i][1]).area,1),parts[i][0],parts[i][2]) for i in tree.query(q)],reverse=True)
 matches[k]=m
refs=sorted({m[0][1] for m in matches.values() if m and m[0][0]>4})
if __name__=='__main__':
 for i in sorted(primary):
  m=matches[i];print(i,owners[i],round(selected[i].centroid.x),round(selected[i].centroid.y),refs.index(m[0][1]) if m and m[0][1] in refs else -1)
