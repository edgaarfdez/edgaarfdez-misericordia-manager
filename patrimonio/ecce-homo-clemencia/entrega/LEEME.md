# Misericordia Manager · Estudios faciales 01

**Solo para revisión privada.** Descarga y abre Visor-Patrimonio.html con WebGL 2. Elige la talla, una cámara y «Relieve». Compara después con «Color» y «Malla». Las cámaras reproducen direcciones estimadas, sin calibración de objetivo. En el reverso se ve el interior del fragmento. Los controles de cada .blend están en la segunda colección, oculta de inicio.

El Ecce-Homo conserva la zona central desde la raya hasta parte de la barba. La Clemencia abarca desde las cejas al mentón. La superficie interpola profundidad en las regiones con referencias, con incertidumbre especialmente alta hacia los bordes. Los ojos, la boca entreabierta, los surcos de la barba y las lágrimas dependen en gran parte de la textura. El parecido frontal con la foto que aporta el color no acredita la forma. Falta resolver el relieve de los párpados, labios, mejillas, nariz y mentón. No se ha modelado anatomía oculta ni se ha cerrado el contorno.

Los materiales incorporan muestras de los archivos aportados, con la iluminación de la toma. La rugosidad de prueba no es una medición. No usar como albedo calibrado ni distribuir los recursos fotográficos sin autorización. No hay texturas de terceros, cambios globales ni animaciones. Se aplazan el maestro, los modelos de juego y la optimización hasta validar rasgos y proporciones.

## Siguiente captura · primero el Ecce-Homo

Solo si se permite y desde posiciones autorizadas y estables. Mantener intactos talla, ajuar y entorno. Si una posición es inaccesible, dejarla pendiente. No subirse al altar ni colocar referencias sobre la obra.

1. Empezar por el lado contrario a IMG_4682, con la nariz hacia la izquierda del encuadre. A unos 1,5–3 m si el espacio lo permite, tomar un arco continuo de frente a tres cuartos y perfil, y repetir por el otro lado. Incluir la raya, ambas sienes cuando sean visibles, orejas, mechones, barbilla y fin de la barba. Priorizar tomas lo más cercanas posible a la altura de los ojos, además de las bajas. Incluir nuca y unión al cuello únicamente desde accesos permitidos.
2. Una foto cada 5–10° con al menos un 80 % de solape, desplazando la cámara. Misma óptica, sin zoom digital, retrato ni filtros. Luz difusa estable, sin flash, sin cambios de iluminación. Bloquear exposición, balance de blancos y enfoque por serie. Entregar originales sin mensajería, con EXIF, 12 MP o más y al menos 1200 px de alto para la cabeza si es posible. Comprobar pestañas y borde de labios al ampliar.
3. Con ese mismo montaje, hacer un arco de conjunto a 3–5 m que incluya desde potencias hasta peana y ambos pies. A 1,5–3 m, series de las muñecas cruzadas desde ambos lados, puntas y separación de los dedos, cuerda, unión con columna, hombros, costado, pliegues, talones y apoyo. Incluir transiciones entre regiones. Para escala, sirve una dimensión ya documentada del soporte identificable en varias fotos.
4. Para la Clemencia, repetir el arco facial con un solo conjunto, de perfil a perfil. Incluir línea del tocado, mentón, cuello, pestañas y las lágrimas en ambas mejillas sin quemar los reflejos. A 1,5–3 m, dos arcos de manos, puños y atributos y un recorrido por bordados y uniones. A 3–5 m, cobertura entera de corona o aro, laterales, caída posterior y apoyo. Mantener cada serie separada por fecha y vestimenta. No es necesario cambiarla.

## Vestimentas documentadas

Referencias.csv conserva las veinte tomas por separado. Distancias y focales de captura sin calibrar. Las direcciones describen el encuadre. En el Ecce-Homo se distingue el paño liso de los rematados en oro y varían los cordones y potencias. En la Clemencia se distinguen el conjunto oscuro con granate y espinas, el claro con corazón y aro, el rojo con cenefa y puñal, el oscuro con saya clara y corazón, y el oscuro con saya negra y puñal. IMG_5504 no acredita por sí sola el conjunto completo. No se han mezclado ni exportado prendas.

## Para Claude y ChatGPT

Integracion.json registra el marco provisional de la capilla. No sustituir aún los marcadores. Las coordenadas de la escena antigua del juego no sirven para situar las tallas en este interior. Los centros de cabeza son controles de posición, no pivotes de montaje. El encaje de hornacinas, alturas libres y contactos queda pendiente de medición y prueba en una copia.

- Ecce-Homo. El cuerpo provisional se inclina hacia −Y. Mantener fuera del reemplazo la peana y la columna del altar. Una vez aprobada la figura completa y a escala, comprobar por separado pies y apoyo de antebrazos. Evitar duplicar la columna en otros montajes.
- Clemencia. Conservar la peana incluida en el grupo principal. El tablero termina en Z 0,99 m y la base provisional está en Z 0,98 m. Resolver ese centímetro al comprobar el contacto. Conservar el giro del grupo sin aplicarlo dos veces. Las dos ramas de ropa de Claude son provisionales.
- Comprobar escala independiente, origen de apoyo, contacto y holgura de atributos antes de ocultar cada marcador. Usar una única talla estática por titular y grupos independientes solo para piezas documentadas como desmontables. No reutilizar estas superficies como cabezas finales.

## Continuación técnica

El ZIP contiene controles, cámaras, geometría, residuos, registros y fuentes. E y C identifican los dos estudios. Para volver a crear las mallas con los originales, situar solo los 20 archivos IMG en ../inputs/juego misericordia respecto al directorio de trabajo, en el orden de Referencias.csv. Usar una carpeta de trabajo nueva con subcarpeta entrega. Instalar los paquetes de requirements.txt y ejecutar npm install --no-save three@0.180.0 esbuild@0.25.11. Se necesita Blender 4.3.2 en PATH y Chromium para Playwright con CHROME apuntando a su ejecutable. Ejecutar por orden en la raíz del código.

```sh
python registro.py
python sfm.py
python cuerpo.py
bash build.sh
python holdout.py
python viewer.py
python test.py
```

Para reanudar, añadir nuevas vistas mediante índices explícitos sin desplazar los actuales, medir los controles y repetir primero la orientación del Ecce-Homo. Mantener IMG_6940 2 e IMG_3601 fuera del ajuste de geometría. Comparar residuos y relieve sin color antes de sustituir esta revisión. Las bases de datos de PyCOLMAP se generan de nuevo en una carpeta limpia.

Se revisaron la base del juego 0.20.0, el paquete de trabajo 1.0.0 y los scripts del interior. No se localizaron DISENO.md ni las 110 respuestas completas ni todas las encuestas posteriores. No se presupone su conformidad. La búsqueda adicional no aportó una secuencia calibrable de perfiles o espalda. No se extrajo geometría de mapas, redes ni vídeos.

## Fuentes de contraste visual y técnico

Consulta de la Cofradía, solo como referencia visual.

- https://misericordiaviveiro.com/img/clemencia.jpg
- https://misericordiaviveiro.com/img/ecce-homo.jpg
- https://misericordiaviveiro.com/img/galeria/clemencia-luna.jpg
- https://misericordiaviveiro.com/img/galeria/clemencia-paso.jpg
- https://misericordiaviveiro.com/img/galeria/clemencia-puerta-carlos-v.jpg
- https://misericordiaviveiro.com/img/galeria/clemencia-rostro.jpg
- https://misericordiaviveiro.com/img/galeria/clemencia-vertical.jpg
- https://misericordiaviveiro.com/img/galeria/ecce-homo-balcones.jpg
- https://misericordiaviveiro.com/img/galeria/ecce-homo-columna.jpg
- https://misericordiaviveiro.com/img/galeria/ecce-homo-frente.jpg
- https://misericordiaviveiro.com/img/galeria/ecce-homo-noche.jpg
- https://misericordiaviveiro.com/img/galeria/ecce-homo-paso.jpg
- https://misericordiaviveiro.com/img/galeria/ecce-homo-puerta-carlos-v.jpg
- https://misericordiaviveiro.com/img/galeria/ecce-homo-rostro.jpg

- https://github.com/edgaarfdez/misericordia-viveiro
- https://github.com/edgaarfdez/edgaarfdez-misericordia-manager
- https://colmap.github.io/tutorial.html
- https://github.com/cdcseacave/openMVS
