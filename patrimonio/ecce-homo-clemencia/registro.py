from pathlib import Path
import csv,hashlib
from PIL import Image
notes="""Frontal baja, general |Foco lateral y fondo oscuro|Paño claro liso, soga bicolor y borlas. Velas ante los pies, rayos recortados.
Tres cuartos, nariz hacia la izquierda del encuadre, cerca|Foco duro inferior, brillos|Aro, velo de puntos, manto oscuro, manga granate, espinas, puñal y rosario. Falta la saya.
Tres cuartos contrario, busto|Luz cálida de interior|Tres lágrimas, aro, velo de puntos, puñal y espinas. Manos cortadas.
Tres cuartos, hasta cintura|Foco superior, fondo en sombra|Estrellas, manga granate, paño y fajín a cuadros. Buen gesto de manos, sin bajo.
Frontal desde muy abajo, cerca|Rostro muy claro y manos desenfocadas|Fosas nasales, barba, potencias de rejilla y cordón amarillo. Antebrazos en escorzo.
Tres cuartos hacia derecha, general|Alta luz en frente, velas rojas|Costado, columna, paño con fleco dorado, potencias de remates ornamentados, borlas doradas. Flores ante piernas.
Frontal baja, entera|Luz cenital desigual|Manto oscuro con vuelta clara, saya granate, fajín listado, aro y espinas. Poco detalle facial.
Frontal ligeramente oblicua, entera|Luz superior, reflejos en metal|Conjunto claro bordado en oro, corazón, aro de estrellas y cuentas claras. Sin espalda.
Oblicua en contrapicado, torso|Luz lateral intensa|Costillas y codos, dedos, paño sin flecos visibles, soga bicolor y borla clara. Sin pies.
Tres cuartos hacia derecha, torso|Reflejos en hombro y columna|Oreja, mechón, marcas de hombro y flanco, dedos y cordón bicolor. Parte de mano y piernas fuera.
Casi frontal baja, busto|Foco direccional y sombras nasales|Surcos de barba, ojos, potencias de rejilla, manos cruzadas y soga bicolor. Sin piernas.
Frontal muy baja, medio cuerpo|Brillo de metal, fuerte escorzo|Corona radiada con cruz, puñal, encaje, manto rojo y oro, rosario y manos abiertas. Bajo ausente.
Frontal baja, general|Luz frontal intensa|Manto rojo con cenefa dorada, saya clara bordada, corona y puñal. Bajo cortado.
Frontal baja, busto cercano|Corona muy reflectante|Tres lágrimas visibles, encaje ondulado, puñal, manto rojo y oro, dedos cortados.
Frontal baja, busto|Enfoque selectivo y sombras fuertes|Potencias, barba y soga. Manos borrosas, vista muy próxima a IMG_4683.
Tres cuartos hacia derecha, primer plano|Luz cálida, grano|Encaje ceñido en frente, corazón y corona plateada, borde rojo. Variante independiente, sin manos.
Frontal, medio cuerpo enmarcado|Luz frontal dura, resolución reducida|Raya del pelo visible sin potencias, bigote y cordón. Dedos cortados.
Casi frontal, general distante|Foco lateral y sombras profundas|Paño con banda decorada, flecos y borlas doradas. Velas ocultan apoyo y pies en parte.
Oblicua, general|Baja exposición, dominante cálida|Manto oscuro con follaje dorado, saya clara bordada, corazón y rosario. Pliegues en sombra.
Frontal baja, plano amplio|Foco superior, contraste alto|Manto oscuro con follaje, saya negra labrada, cíngulo dorado, puñal y corona. Bajo fuera.""".splitlines()
paths=sorted(Path('../inputs/juego misericordia').glob('IMG*'))
assert len(paths)==len(notes)==20
with open('entrega/Referencias.csv','w',encoding='utf-8-sig',newline='') as f:
 w=csv.writer(f);w.writerow(['Índice','Archivo','Titular','Resolución','Fecha EXIF local','Vista y encuadre','Iluminación y óptica','Observaciones','Uso tras SfM','SHA-256'])
 for i,(p,s) in enumerate(zip(paths,notes)):
  im=Image.open(p)
  w.writerow([i,p.name,'Ecce-Homo' if i in [0,4,5,8,9,10,14,16,17] else 'Clemencia','×'.join(map(str,im.size)),im.getexif().get_ifd(34665).get(36867,'Desconocida'),*s.split('|'),'Color y ajuste' if i in (10,13) else 'Control' if i in (17,3) else 'Documental' if i in (6,7,12,14,18,19) else 'Ajuste',hashlib.sha256(p.read_bytes()).hexdigest()])
