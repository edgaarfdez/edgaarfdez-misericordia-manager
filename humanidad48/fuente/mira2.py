from mira import *; import re
src = open('construye.py').read(); exec(src[:src.index('if __name__')])
p = ab("male_casualsuit02"); l = p.partes(); oc = tapado(p, l == 1); c = piel_de(oc, True); p4 = ab("female_casualsuit01"); l4 = p4.partes(); c4 = piel_de(tapado(p4, l4 == 0), True); c5 = piel_de(tapado(p, l == 0), False)
g = lambda m: vista(P0, TC[m], np.full((m.sum(), 3), 220.)); Image.fromarray(np.hstack([g(c), g(c4), g(c5), g(CAB), g(BOCA)])).save('/home/claude/out/m2.png'); print(c.sum(), c4.sum(), c5.sum(), CAB.sum(), BOCA.sum())
