import json,subprocess,time,sys
from playwright.sync_api import sync_playwright
import numpy as np,cv2
srv=subprocess.Popen(['python3','-m','http.server','8123'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
V='A B C D E F G H I R P1 P2 P3 P4 P5'.split();out={}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=b.new_page();pg.on('console',lambda m:None)
    pg.goto('http://localhost:8123/lm.html')
    for v in V:
        r=None
        for rot in (0,.2,-.2,.4,-.4):
            try:r=pg.evaluate(f"go('v/{v}.jpg',{rot})")
            except Exception as e: print(v,str(e)[:200]);break
            if r:break
        print(v,bool(r),rot if r else '',flush=True)
        if r: out[v]=r
    b.close()
srv.terminate();json.dump(out,open('lm.json','w'))
tiles=[]
for v in V:
    im=cv2.imread(f'v/{v}.jpg')
    if v in out:
        for x,y,_ in out[v]: cv2.circle(im,(int(x),int(y)),3,(0,255,0),-1,cv2.LINE_AA)
    s=600/im.shape[0];im=cv2.resize(im,None,fx=s,fy=s,interpolation=3);im=cv2.copyMakeBorder(im,0,0,0,max(0,455-im.shape[1]),0)[:, :455];cv2.putText(im,v,(5,30),0,1,(0,0,255),2);tiles.append(im)
while len(tiles)%5: tiles.append(np.zeros_like(tiles[0]))
cv2.imwrite('lm.jpg',np.vstack([np.hstack(tiles[i:i+5]) for i in range(0,len(tiles),5)]))
