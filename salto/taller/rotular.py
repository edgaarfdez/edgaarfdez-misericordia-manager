# python rotular.py museo horno · actualiza rótulos, muros, topes y asientos del modelo horneado sin repetir la luz (solo si no ha cambiado la geometría)
import sys,json,importlib
nom,h=sys.argv[1:3];o=getattr(importlib.import_module(nom),nom)();f=f'{h}/{nom}.json';d=json.load(open(f));d.update(rotulos=getattr(o,'rotulos',[]),muros=o.muros,topes=o.topes,sitios=o.sitios);json.dump(d,open(f,'w'));print(len(d['rotulos']),'rótulos')
