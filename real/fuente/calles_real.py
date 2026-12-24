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
# Entorno de la estación y del supermercado, digitalizado sobre la ortofoto PNOA (±0,4 m). Era césped en el juego y es firme en la realidad.
_VERDE=[[(170.3,535),(175.6,535.2),(174,541.6)],[(168.5,531.8),(177,528.2),(177,532.8)]]
CALZADA_EXTRA+=[
 [(109,474.5),(104,480),(103.3,486),(117,511.5),(123,512),(126,505),(150,494),(166,530),(176.5,528.3),(189,531),(183,519),(166,474),(160,470.5),(125,470.5)],   # patio de maniobra
 [(98,488),(103.3,486),(117,511.5),(117.5,522),(111,525.5),(104,530),(97,528)],                                                     # carril y aparcamiento al oeste
 [(112,526.5),(119,524),(130,527),(139,531.5),(146.5,538.5),(148,541.5),(133,540),(118,534.5)],                                     # batería delantera
 [(150.5,539.2),(166,533.4),(178,535),(181,547),(165,541),(153,542.5)],                                                             # zona pintada al sur
 [(166,470),(187.5,464),(189.5,476),(196.5,514),(195,517),(184,521),(165.5,474)],                                                             # carril entre estación y supermercado
 [(201,474.5),(204,466.5),(224,462.3),(245,463),(252,469),(262,497),(263,507.5),(255,508.5),(250,500),(243,467),(224.5,469)],     # norte y este del supermercado
 [(195,516),(212,515.5),(222,516),(231,515),(240,511),(262,505),(262,516),(200,527)]]                                             # borde del aparcamiento
QUITA=_VERDE
# Pavimento peatonal que faltaba: (material, certeza, polígono)
PLATAFORMAS=[('losa_vial','B',[(123,503.4),(151.9,490),(168.8,528.8),(164.5,532.6),(150.5,539),(149.3,540),(145,536),(139,531),(130,526.8),(121,524),(116.5,511.5)]),   # andenes y plazoleta de la estación
 ('losa_vial','B',[(189.7,476),(195.3,516.5),(199,519.5),(212,518.8),(222,519.8),(231,518.3),(240,513.4),(254.5,510.5),(252,506),(199.5,514),(193,475)])]                 # acera perimetral del supermercado
