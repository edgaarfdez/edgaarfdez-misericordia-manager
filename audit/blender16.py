exec(open('audit/blender15.py').read())
from pathlib import Path
import json
new=[o for o in objects if o.name.startswith('F6_')]
assert len(new)==91
assert {o.name.split('_')[1] for o in new if o.name!='F6_Praza'}==set(json.load(open('f6.json')))
assert all(o.data.materials and o.data.polygons for o in new)
bad=[(o.name,sum(f.area<1e-10 for f in o.data.polygons)) for o in new if any(f.area<1e-10 for f in o.data.polygons)]
print('Centro',len(new),'objetos. Caras degeneradas',bad)
assert not bad
