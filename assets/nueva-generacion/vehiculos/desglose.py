import sys; sys.path[:0]=['/home/claude/mm/ng/lib','/home/claude/mm/ng/vehiculos']
from fichas import *
F=FICHAS[sys.argv[1]](); P=(F.get('constructor') or construye)(F,int(sys.argv[2])); 
r=[(sum(len(t) for _,_,t in l),n,m) for n in P.g for m,l in P.g[n].items()]
for x in sorted(r)[::-1][:22]: print(*x)
