# Colocacion medida (cabezas trianguladas en cuatro fotos del trono, abril de 2026). Ejes de Blender del trono: X derecha del espectador, -Y frente.
POS={'ANCLA_Magdalena':((-.72,-.25,.671),38.),'ANCLA_San_Juan':((.71,-.28,.671),-50.)}   # base de la peana propia
PEANA={'Peana_Magdalena':'ANCLA_Magdalena','Peana_San_Juan':'ANCLA_San_Juan'}
def coloca(objs):   # mueve las anclas y sus calzos solo en la escena de prueba
    import math; from mathutils import Matrix,Vector
    old={o.name.split('.')[0]:o.matrix_world.translation.copy() for o in objs if o.name.startswith('ANCLA')}
    for o in objs:
        for p,a in PEANA.items():
            if o.name.startswith(p): d=Vector(POS[a][0])-old[a]; o.matrix_world=Matrix.Translation(d)@o.matrix_world
        n=o.name.split('.')[0]
        if n in POS: o.matrix_world=Matrix.Translation(POS[n][0])@Matrix.Rotation(math.radians(POS[n][1]),4,'Z')
