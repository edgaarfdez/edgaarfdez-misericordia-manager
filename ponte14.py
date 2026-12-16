"""Blender 4.3.2. X,-Z,Y en Blender. Distancias en metros a lo largo del eje OSM."""
import bpy,bmesh,json,math,random
from math import sin,cos,pi,hypot
from pathlib import Path
axis=json.load(open('city.json'))['bridge']
S=[0]
for p,q in zip(axis,axis[1:]):S.append(S[-1]+math.dist(p,q))
L=S[-1]
# Lectura aproximada en PNOA, píxel de la imagen rectificada (8 px/m, origen 32).
stations=[(x-32)/8 for x in [566,659,755,850,943,1039,1136,1231,1326,1421]]
half=[1.93,1.79,1.82,1.74,1.65,1.72,1.82,1.79,1.87,1.82]
crowns=[-1.42,-1.23,-1.11,-1.08,-1.02,-1.05,-1.09,-1.12,-1.21]
def point(s,r,h):
 i=next((i for i in range(len(S)-1) if s<=S[i+1]),len(S)-2)
 x,z=axis[i];dx,dz=axis[i+1][0]-x,axis[i+1][1]-z
 a=math.atan2(dx,dz)
 def ang(j):
  return math.atan2(axis[j+1][0]-axis[j][0],axis[j+1][1]-axis[j][1])
 t=(s-S[i])/(S[i+1]-S[i])
 u=(a+ang(max(0,i-1)))*(1-t)*.5+(a+ang(min(len(S)-2,i+1)))*t*.5
 return (x+t*dx+r*cos(u),-z-t*dz+r*sin(u),h)
mats={}
def material(h):
 if h not in mats:
  m=bpy.data.materials.new('Ponte · '+h)
  c=tuple((int(h[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)
  m.diffuse_color=c;m.use_nodes=True
  bs=m.node_tree.nodes.get('Principled BSDF');bs.inputs['Base Color'].default_value=c
  bs.inputs['Roughness'].default_value=.79 if h!='243436' else .42
  if h=='ffdd92':
   bs.inputs['Emission Color'].default_value=c;bs.inputs['Emission Strength'].default_value=1.6
  if h in stones:
   nodes=m.node_tree.nodes;l=m.node_tree.links
   tex=nodes.new('ShaderNodeTexNoise');tex.inputs['Scale'].default_value=19
   tc=nodes.new('ShaderNodeTexCoord');l.new(tc.outputs['Object'],tex.inputs['Vector'])
   bump=nodes.new('ShaderNodeBump');bump.inputs['Distance'].default_value=.035;bump.inputs['Strength'].default_value=.45
   l.new(tex.outputs['Fac'],bump.inputs['Height']);l.new(bump.outputs['Normal'],bs.inputs['Normal'])
  mats[h]=m
 return mats[h]
stones=['b5aa94','a39883','968f80','bdb19a','a89b84','998975','c2b9a5','847b6b']
iron='243436';cap='c9bca4'
def addbridge(fine):
 rng=random.Random(1414);groups={};out=[]
 def solid(poly,other,c):
  vs,fs,ms=groups.setdefault(name,([],[],[]));n=len(poly);j=len(vs)
  vs.extend(point(*p) for p in poly+other)
  faces=[list(range(n)),list(range(n,2*n))[::-1]]+[[i,i+n,(i+1)%n+n,(i+1)%n] for i in range(n)]
  fs.extend([[j+x for x in f] for f in faces]);ms.extend([c]*len(faces))
 def span(a,b,r,R,y,h,c):
  def side(u):return [(a,u,y),(b,u,y),(b,u,h),(a,u,h)]
  solid(side(r),side(R),c)
 def post(s,r,y,h,d,D,c,n=6):
  def ring(y,d):return [(s+d*cos(i*2*pi/n+pi/4),r+d*sin(i*2*pi/n+pi/4),y) for i in range(n)]
  solid(ring(y,d),ring(h,D),c)
 for k,(A,B) in enumerate(zip(stations,stations[1:])):
  name='Bóveda %02d'%(k+1);a=A+half[k];b=B-half[k+1];mid=(a+b)/2;radius=(b-a)/2
  N=20 if fine else 10
  def arc(j,e=0):
   t=pi*(j/N-.5);v=.21+.022*(k%4)
   return mid+(radius+e)*sin(t),-5.02+(5.02+crowns[k]+e)*((1-v)*cos(t)+v*(1-abs(sin(t))))
  for j in range(N):
   def body(r):
    x,y=arc(j);u,v=arc(j+1)
    return [(x,r,y),(u,r,v),(u,r,-.46),(x,r,-.46)]
   solid(body(-3.64),body(3.64),'a39883')
   if fine:
    for side in (-1,1):
     def ring(r):
      return [(x,side*r,y) for x,y in (arc(j+.018),arc(j+.982),arc(j+.982,.43),arc(j+.018,.43))]
     solid(ring(3.635),ring(3.76),rng.choice(stones))
 for i,s in enumerate(stations):
  name='Pila %02d · tajamar'%i;w=half[i]
  span(s-w,s+w,-3.64,3.64,-5.45,-.46,'968f80')
  if i in (0,9):continue
  for sign in (-1,1):
   # Tajamar aguas arriba y espolón rectangular visto desde la ría.
   pts=[(-w,3.64),(w,3.64),(w,5.63)]+([(0,7.68)] if sign<0 else [])+[(-w,5.63)]
   def at(h,scale):return [(s+x*scale,sign*(3.64+(r-3.64)*scale),h) for x,r in pts]
   solid(at(-5.46,1),at(-1.85,1),'b5aa94')
   solid(at(-1.85,1.044),at(-1.68,1.044),cap)
   if fine:
    solid(at(-4.94,1.031),at(-3.87,1.023),'625e4c')
    solid(at(-3.87,1.018),at(-3.67,1.014),'78705c')
   span(s-.23,s+.23,sign*3.64,sign*5.44,-1.68,-.46,'5b554b')
 name='Estribos y calzada histórica'
 for a,b in [(0,stations[0]-half[0]),(stations[-1]+half[-1],L)]:
  cuts=[a]+[s for s in S if a<s<b]+[b]
  for p,q in zip(cuts,cuts[1:]):span(p,q,-4.42,4.42,-5.28,-.46,'a89b84')
 name='Tablero · voladizos y aceras'
 cuts=sorted(set(S+[i*L/32 for i in range(1,32)]))
 for a,b in zip(cuts,cuts[1:]):
  span(a,b,-5.79,5.79,-.46,.036,'81796c')
  span(a,b,-4.15,4.15,.036,.061,'505456')
  for sign in (-1,1):
   span(a,b,4.15*sign,5.77*sign,.036,.198,'c2baa9')
   span(a,b,5.73*sign,5.9*sign,-.46,.232,'a99e8d')
   span(a,b,5.35*sign,5.68*sign,-.62,-.46,'454641')
   span(a,b,4.15*sign,4.36*sign,.197,.224,cap)
   span(a,b,3.94*sign,4.04*sign,.062,.066,'dedcca')
   for y in ([.32,1.22,1.28] if fine else [1.21]):
    span(a,b,5.64*sign,5.72*sign,y,y+.056,iron)
 for i in range(0,177,6):span(i,i+2.86,-.055,.055,.062,.066,'dddcd2')
 name='Balaustrada de hierro'
 for sign in [-1,1]:
  r=5.68*sign
  for i in range(109):
   s=.12+(L-.24)*i/108;span(s-.044,s+.044,r-.049,r+.049,.198,1.29,iron)
   if fine and i<108:
    for j in range(1,7):
     u=s+j*(L-.24)/756
     span(u-.014,u+.014,r-.014,r+.014,.32,1.22,iron)
  name='Faroles · fundición'
  for i in range(6):
   s=(12 if sign>0 else 2)+i*30
   r=sign*5.47
   post(s,r,.19,.4,.23,.205,iron);post(s,r,.4,1.21,.158,.099,iron)
   post(s,r,1.21,4.43,.079,.049,iron)
   post(s,r,4.43,4.59,.094,.245,iron,4)
   post(s,r,4.59,5.17,.236,.34,'ffdd92',4)
   post(s,r,5.17,5.47,.405,.056,iron,4)
   if fine:
    for a in [-1,1]:
     for b in [-1,1]:span(s+a*.195-.018,s+a*.195+.018,r+b*.195-.018,r+b*.195+.018,4.57,5.19,iron)
    post(s,r,5.47,5.65,.048,.014,iron)
  name='Balaustrada de hierro'
 collection=bpy.data.collections.new('Ponte da Misericordia · '+('detalle' if fine else 'distancia'))
 bpy.context.scene.collection.children.link(collection)
 for key,(verts,faces,colors) in groups.items():
  mesh=bpy.data.meshes.new(key);mesh.from_pydata(verts,[],faces);mesh.update()
  obj=bpy.data.objects.new(key,mesh);collection.objects.link(obj)
  palette=sorted(set(colors))
  for col in palette:mesh.materials.append(material(col))
  for f,c in zip(mesh.polygons,colors):f.material_index=palette.index(c)
  bm=bmesh.new();bm.from_mesh(mesh);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(mesh);bm.free()
  assert all(f.area>1e-9 for f in mesh.polygons),key
  mesh.calc_loop_triangles()
  out.append([key,palette,[[round(v.co.x,4),round(v.co.z,4),round(-v.co.y,4)] for v in mesh.vertices],[[t.material_index,*t.vertices] for t in mesh.loop_triangles]])
 return out
if __name__=='__main__':
 bpy.ops.wm.read_factory_settings(use_empty=True)
 for lod in (0,1):
  data=addbridge(lod);print(lod,sum(len(m[3]) for m in data))
  Path('ponte%d.json'%lod).write_text(json.dumps(data,separators=(',',':'),ensure_ascii=False))
