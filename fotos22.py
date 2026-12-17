import json,subprocess,concurrent.futures
from scan22 import refs
from pathlib import Path
Path("../photos").mkdir(exist_ok=True)
def dl(r):
 if Path("../photos/"+r).exists():return
 subprocess.run(['curl','-kLs','--max-time','30','https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral='+r,'-o','../photos/'+r])
with concurrent.futures.ThreadPoolExecutor(5) as pool:list(pool.map(dl,refs))
