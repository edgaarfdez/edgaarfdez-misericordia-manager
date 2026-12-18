import subprocess
url='https://www.ign.es/wms-inspire/pnoa-ma?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=OI.OrthoimageCoverage&STYLES=&CRS=EPSG:25829&BBOX=613145,4835550,613445,4835850&WIDTH=1500&HEIGHT=1500&FORMAT=image/jpeg'
subprocess.run(['curl','-LsS',url,'-o','../orto28.jpg'])
