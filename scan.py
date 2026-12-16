from shapely.geometry import Point
exec(open('geo/atlas.py').read().split('features=[]')[0])
zones=['D7','C7','E7']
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
selected.update({k:q for k,q in rows if any(q.intersection(tiles[c]).area>.01 for c in zones) or q.distance(Point(54,594))<14})
matches={}
for k,q in selected.items():
 m=sorted([(round(q.intersection(parts[i][1]).area,1),parts[i][0],parts[i][2]) for i in tree.query(q)],reverse=True)
 matches[k]=m
json.dump(matches,open('matches.json','w'))
if __name__=='__main__':
 for c in zones:
  print(c,tiles[c].centroid,len([k for k in selected if owners[k]==c]))
  for k,q in selected.items():
   if owners[k]==c and (q.area>240 or c=='C7'):print(k,round(q.centroid.x),round(q.centroid.y),round(q.area),matches[k][:1])
 print([r for r in d['roads'] if 'Escalinata' in r[-1]])
