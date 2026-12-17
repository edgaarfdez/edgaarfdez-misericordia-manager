import json,subprocess,concurrent.futures
from scan15 import refs
from pathlib import Path
Path("../photos").mkdir(exist_ok=True)
def dl(r):
 subprocess.run(['curl','-kLs','--max-time','12','https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral='+r,'-o','../photos/'+r])
with concurrent.futures.ThreadPoolExecutor(5) as pool:list(pool.map(dl,refs))
