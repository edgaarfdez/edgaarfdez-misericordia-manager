from PIL import Image,ImageStat
import numpy as np
from pathlib import Path
def img(k):
 im=Image.open('audit/movP0/f%02d.png'%k)
 assert im.size==(820,540) and max(ImageStat.Stat(im).stddev)>9
 return np.array(im)
# Ventana interior del paso de D4. Evitar el agua animada.
for i in range(8):
 x=img(i)[230:300,375:442]
 y=img(16-i)[230:300,375:442]
 assert np.array_equal(x,y),i
print('D4 · 8 posiciones repetidas de ida y vuelta sin diferencias de píxeles en la ventana central de 67 × 70.')
for d in ['baseP0','finalP0']:
 files=list(Path('audit',d).glob('*.png'))
 assert len(files)==21
 for f in files:
  im=Image.open(f)
  assert im.size==((390,844) if f.stem.startswith('movil') else (1060,680)) and max(ImageStat.Stat(im).stddev)>9
print('42 capturas con contenido y dimensiones correctas.')
