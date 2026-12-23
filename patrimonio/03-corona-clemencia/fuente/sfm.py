import pycolmap,os,shutil,glob,cv2
os.makedirs('sfm/img',exist_ok=True)
# escala unica 0.5 (24MP -> normalizar a 3024 largo corto) : todas a 1512x2016 / 2016x1512 *1.5
for f in glob.glob('jpg/*.jpg'):
    im=cv2.imread(f); h,w=im.shape[:2]; s=3000/max(h,w)
    im=cv2.resize(im,None,fx=s,fy=s,interpolation=cv2.INTER_AREA)
    lab=cv2.cvtColor(im,cv2.COLOR_BGR2LAB); lab[:,:,0]=cv2.createCLAHE(2.0,(12,12)).apply(lab[:,:,0]); im=cv2.cvtColor(lab,cv2.COLOR_LAB2BGR)
    cv2.imwrite('sfm/img/'+os.path.basename(f),im,[1,95])
db='sfm/db.db'
if os.path.exists(db): os.remove(db)
ro=pycolmap.ImageReaderOptions(); ro.camera_model='SIMPLE_RADIAL'
eo=pycolmap.FeatureExtractionOptions(); eo.num_threads=2; eo.max_image_size=3000; eo.sift.max_num_features=14000; eo.sift.peak_threshold=0.004
pycolmap.extract_features(db,'sfm/img',camera_mode=pycolmap.CameraMode.PER_IMAGE,reader_options=ro,extraction_options=eo,device=pycolmap.Device.cpu)
pycolmap.match_exhaustive(db,device=pycolmap.Device.cpu)
os.makedirs('sfm/out',exist_ok=True)
m=pycolmap.incremental_mapping(db,'sfm/img','sfm/out')
for k,r in m.items(): print(k,r.summary()); 
