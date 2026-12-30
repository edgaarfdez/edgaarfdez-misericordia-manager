# python empaquetar.py casa carpeta_horno carpeta_tmp · mapas de luz a WebP (curva cúbica, sin pérdida; el tramado lo pone el sombreador) y sondas; después: node empaquetar.mjs
import sys,json,numpy as np
from PIL import Image
nom,h,t=sys.argv[1:4];R=6.;r=np.random.default_rng(1);d=json.load(open(f'{h}/{nom}.json'));S={}
for p in sorted({q['planta'] for q in d['piezas']}):
    for m in('dia','noche'):
        a=np.load(f'{h}/{nom}_{p}_{m}.npy').astype(np.float32)[::-1];c=(np.clip(a/R,0,1)**(1/3))*255;c=np.clip(c+.5,0,255).astype(np.uint8);Image.fromarray(c).save(f'{t}/{nom}_{p}_{m}.webp',lossless=True,method=6)
        S[f'{p}_{m}']=np.round(np.load(f'{h}/{nom}_{p}_{m}_sonda.npy').astype(float),4).tolist()
json.dump(S,open(f'{t}/{nom}_sonda.json','w'));print(nom,'luz lista')
