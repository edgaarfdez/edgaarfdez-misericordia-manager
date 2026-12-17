from pathlib import Path
from PIL import Image,ImageOps
import pycolmap as pc,sqlite3
paths=sorted(Path('../inputs/juego misericordia').glob('IMG*'))
areas={0:(1020,310,149),4:(1100,680,246),5:(940,642,124),8:(757,258,109),9:(948,643,198),10:(793,700,221),14:(600,457,162),16:(331,171,121),17:(1130,270,115),1:(1040,825,255),2:(757,1007,304),3:(800,1040,121),6:(770,760,67),7:(770,967,56),11:(740,551,122),12:(760,836,63),13:(765,933,198),15:(619,549,309),18:(785,714,83),19:(1040,545,85)}
for n,ids in [('E',list(areas)[:9]),('C',list(areas)[9:])]:
 folder=Path(n);folder.mkdir(exist_ok=True);out=Path(n+'out');out.mkdir(exist_ok=True)
 db=n+'.db'
 for i in ids:
  x,y,r=areas[i];im=ImageOps.exif_transpose(Image.open(paths[i]))
  im.crop((x-r,y-int(1.19*r),x+r,y+int(1.19*r))).save(folder/f'{i}.png')
 op=pc.FeatureExtractionOptions();op.num_threads=3
 pc.extract_features(db,folder,camera_mode=pc.CameraMode.PER_IMAGE,extraction_options=op,device=pc.Device.cpu)
 mo=pc.FeatureMatchingOptions();mo.num_threads=3
 pc.match_exhaustive(db,matching_options=mo,device=pc.Device.cpu)
 print(n,sqlite3.connect(db).execute('select rows from two_view_geometries order by rows desc').fetchall(),flush=True)
 rec=pc.incremental_mapping(db,folder,out)
 print('RESULT',n,[m.summary() for m in rec.values()],flush=True)
