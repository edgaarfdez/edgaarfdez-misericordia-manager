# Base anatomica CC0 (MakeHuman HM08 / MPFB2) en numpy: vertices en metros, Z arriba, frente hacia -Y.
import numpy as np, gzip, os, json, sys
DATA=os.environ.get("MH_DATA","/home/claude/ext/mpfb2/src/mpfb/data"); sys.path.insert(0,'/home/claude/prev/patrimonio/01-altar-mayor/fuente')
class B:
    def __init__(s):
        v=[];s.vt=[];s.F=[];g=None
        for l in open(DATA+'/3dobjs/base.obj'):
            p=l.split()
            if not p: continue
            if p[0]=='v': v.append([float(x) for x in p[1:4]])
            elif p[0]=='vt': s.vt.append([float(x) for x in p[1:3]])
            elif p[0]=='g': g=p[1]
            elif p[0]=='f':
                a=[q.split('/') for q in p[1:]]; s.F.append((g,[int(q[0])-1 for q in a],[int(q[1])-1 for q in a]))
        s.v=np.array(v); s.d=np.zeros_like(s.v); s.vt=np.array(s.vt); s.G=json.load(open(DATA+'/mesh_metadata/basemesh_vertex_groups.json'))
    def t(s,rel,w):
        if abs(w)<1e-4: return s
        for l in gzip.open(f'{DATA}/targets/{rel}.target.gz','rt'):
            p=l.split()
            if len(p)>=4 and l[0]!='#': s.d[int(p[0])]+=np.array([float(x) for x in p[1:4]])*w
        return s
    def macro(s,**k):
        import types
        try: import mh
        except Exception: raise
        class P: pass
        P.target=lambda self,rel,w: s.t(rel,w); mh.Base.macro(P(),**k); return s
    def P(s): q=(s.v+s.d)*.1; return np.stack([q[:,0],-q[:,2],q[:,1]],1)
    def gi(s,n): return np.array([p for r in s.G[n] for p in (range(r[0],r[1]+1) if isinstance(r,list) else [r])])
def faces(b,g): return [(a,t) for n,a,t in b.F if n==g]
