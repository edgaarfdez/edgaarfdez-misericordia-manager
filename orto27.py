import subprocess
url='https://www.ign.es/wms-inspire/pnoa-ma?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=OI.OrthoimageCoverage&STYLES=&CRS=EPSG:25829&BBOX=613360,4835250,613570,4835860&WIDTH=1050&HEIGHT=3050&FORMAT=image/jpeg'
subprocess.run(['curl','-LsS',url,'-o','../orto.jpg'])
