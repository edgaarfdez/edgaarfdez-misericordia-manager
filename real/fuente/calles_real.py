"""Pavimento de cada calle: (material, certeza, tiene rigola). Lectura a ojo de Google Street View (jun–ago 2026), un punto por calle.
A = visto en esa calle · B = visto en parte o en foto antigua · C = sin foto: se asigna el de las calles vecinas."""
CALLES={
 'Travesía da Marina':('losa_gris','A',True),      # losa de granito gris 1,0×0,6 atravesada, rigola de hormigón (ago 2026)
 'Avenida de Galicia':('losa_gris','A',True),      # ídem frente a los soportales (ago 2026)
 'Avenida de Ramón Canosa':('bicolor','A',False),  # baldosa 0,6×0,4 gris y rosada; bordillo amarillo a tramos (jun 2026)
 'Avenida Benito Galcerán':('losa_vial','A',False),
 'Rúa Rego das Flores':('losa_vial','A',False),
 'Avenida de García Dóriga':('hidraulica','A',False),
 'Avenida Nicolás Cora Montenegro':('losa_vial','A',False),
 'Praza de Lugo':('adoquin','A',False),            # isleta y aparcamiento de adoquín (ago 2026)
 'Praza Juan Donapetry':('losa_vial','B',False),   # foto de nov 2013
 'Rúa Jesús Noya':('losa_vial','B',False),
 'Avenida de Cervantes':('losa_casco','A',False),  # plataforma única de losa clara (ago 2026)
 'Praza Maior':('losa_casco','A',False),
 'Rúa Lodeiro':('losa_vial','C',False),'Rúa Río dos Foles':('losa_vial','C',False),'Camiño Matadoiro':('hidraulica','C',False),
 'Rúa Antonio Bas':('losa_vial','C',False),'Rúa Campo de Urraca':('hidraulica','C',False),'Rúa Alonso Pérez':('hidraulica','C',False),
 'Praza de Lannion':('losa_vial','C',False),'Avenida Juan Garcia Navia Castrillón':('losa_vial','C',False),
 'Rúa do Chamorro':('hidraulica','C',False),'Camiño ao Real':('hidraulica','C',False),
 'tertiary':('losa_vial','C',False),'residential':('hidraulica','C',False),'primary':('losa_gris','B',True),'unclassified':('hidraulica','C',False),
 '*':('losa_casco','B',False)}                     # rúas peatonales del casco
# Borde real de la explanada junto al puente, medido en la ortofoto PNOA (±0,3 m)
ARCO=[(-145.5,506.0),(-120,505.75),(-100.6,505.75),(-92,505.95),(-88.5,505.85),(-85.2,505.5),(-82.4,504.8),(-79.9,503.75),(-77.6,502.4),(-75.5,500.75),(-73.7,498.75),(-72.2,496.5),(-71.1,494.1),(-70.45,491.6)]
EXPLANADA=[(-145.5,474),(-70.45,474)]+ARCO[::-1]
CALZADA_EXTRA=[ARCO+[(-60,491.6),(-60,512),(-133,511.6),(-145.5,509)]]
EXCLUIR=[[(-76.4,556.1),(-30.9,556.1),(-30.9,598.6),(-76.4,598.6)]]   # Praza Maior: real/praza40.js
