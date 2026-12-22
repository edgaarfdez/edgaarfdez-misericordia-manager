import pycolmap as pc,cv2,json,numpy as np,sqlite3,os,sys
L=json.load(open('lm.json'));V=list(L)
oval=[10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109]
for v in V:
    im=cv2.imread(f'v/{v}.jpg');p=np.array(L[v])[:,:2];h=cv2.convexHull(p.astype(np.float32))[:,0];c=h.mean(0);h=c+(h-c)*1.06
    m=np.zeros(im.shape[:2],np.uint8);cv2.fillPoly(m,[h.astype(np.int32)],255)
    g=cv2.createCLAHE(3,(8,8)).apply(cv2.cvtColor(im,6)); cv2.imwrite(f'cm/img/{v}.jpg',g,[1,97]);cv2.imwrite(f'cm/mask/{v}.jpg.png',m)
if os.path.exists('cm/d.db'):os.remove('cm/d.db')
ro=pc.ImageReaderOptions();ro.mask_path='cm/mask'
eo=pc.FeatureExtractionOptions();eo.sift.peak_threshold=.002;eo.sift.max_num_features=8192
pc.extract_features('cm/d.db','cm/img',camera_mode=pc.CameraMode.PER_IMAGE,reader_options=ro,extraction_options=eo,device=pc.Device.cpu)
mo=pc.FeatureMatchingOptions();mo.sift.max_ratio=.85
pc.match_exhaustive('cm/d.db',matching_options=mo,device=pc.Device.cpu)
db=sqlite3.connect('cm/d.db');N=dict(db.execute('select image_id,name from images'));K=dict(db.execute('select image_id,rows from keypoints'));out=['puntos: '+str({N[i][:-4]:n for i,n in K.items()})]
for pid,r in db.execute('select pair_id,rows from two_view_geometries order by rows desc limit 25'): b=pid%2147483647;a=(pid-b)//2147483647;out.append(f'{N[a][:-4]}-{N[b][:-4]} {r}')
os.makedirs('cm/out',exist_ok=True)
rec=pc.incremental_mapping('cm/d.db','cm/img','cm/out');out+=[m.summary() for m in rec.values()] or ['sin reconstruccion']
open('cm/res.txt','w').write('\n'.join(out))
