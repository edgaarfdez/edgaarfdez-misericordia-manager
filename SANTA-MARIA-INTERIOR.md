# Santa María do Campo · Interior (intervención interiores/02)

- **Rama:** `interiores/02-santa-maria-interior`, creada desde `exterior/02-santa-maria-del-campo` (`3f9f686`).
- **Recuperación:** la rama exterior queda intacta como punto de recuperación.
- **Fuera de alcance:** no se tocan la capilla de la Misericordia, `main` ni el resto del mapa.

## Fotografías y referencias, ordenadas por zona

Las coordenadas son locales, como en `santamaria.js`: u hacia el norte, v hacia la cabecera.

| Foto | Zona y dirección de cámara | Qué muestra |
|---|---|---|
| Terán, abril de 2019 (Google Maps) | Nave, desde los pies hacia el este | Columnas cilíndricas muy altas que soportan una armadura de madera vista, sin arcos de piedra entre ellas. Bancos en la nave central y en las laterales. Lámparas de forja en las columnas. Arco triunfal de medio punto con rosetón encima. Ábside iluminado con pintura dorada y retablo pequeño. Ventanas altas de medio punto en los muros laterales |
| IMG_3743 | Capilla del Calvario, frontal (mirando al muro del altar) | Crucificado sobre cruz de madera, en un marco tallado en forma de cruz con fondo de damasco rojo. Dolorosa vestida a la izquierda. Imagen joven de túnica naranja y manto azul a la derecha. Figura femenina de túnica verde sobre peana propia. Mesa de altar con urna. Basamento tallado con los instrumentos de la Pasión |
| IMG_6680 | La misma capilla, en oblicuo desde la izquierda y abajo | Techo plano de madera pintado de azul con marcos dorados. Ventana abocinada a la izquierda de la cruz. Borde de un retablo dorado a la izquierda. Muro de cantería |
| IMG_6682 | La misma capilla, de cerca | Dolorosa con manto negro de terciopelo, encaje blanco, resplandor plateado y pañuelo, bajo la ventana abocinada |
| IMG_6681 | La misma capilla, de cerca | Urna acristalada con Cristo yacente bajo la mesa de altar, mantel de encaje, candeleros de latón y pavimento gris |
| IMG_6684 | La misma capilla | Figura femenina de talla policromada con túnica verde, manto marrón, aureola dorada y un objeto entre las manos |
| IMG_6679 | Desde la capilla hacia la nave | Virgen arrodillada al pie de una cruz de madera, sobre peñasco. A la derecha, un arco con arquivolta y columnas por el que se ven la nave, las columnas, los bancos y el altar |
| IMG_6685 | Sin contexto (muro de sillería) | Virgen de vestir con manto rojo adamascado, saya marfil, corona plateada con ráfaga y brazos abiertos. **Emplazamiento desconocido: no se ha situado** |
| A Mariña Lucense: https://amarinalucense.gal/gl/igrexa-de-santa-maria-do-campo | Texto | Tres naves con columnas de altura y grosor poco frecuentes. Ábside con bóveda de cañón. Capilla de San Gregorio (s. XV) y del Rosario (s. XVIII, retablo barroco). Piedad (s. XVI) en el tímpano interior de la fachada norte. Altar del «Amor Hermoso» |
| Wikipedia: https://es.wikipedia.org/wiki/Iglesia_de_Santa_Mar%C3%ADa_del_Campo_(Vivero) | Texto | Nave central de 6 m y laterales de 3 m. Tres columnas por lado. Ábside con bóveda de cañón. Capilla de los Dolores, adonde se trasladó la Cofradía del Rosario |

El plano de referencia con la posición de cada elemento está en `audit/sm-interior/plano_referencia.png`.

## Elementos comprobados

- **Distribución de tres naves, columnas y cubierta.** Tres naves con tres columnas exentas por lado y medias columnas en los extremos. Las columnas son altas y cilíndricas, con basa y capitel, y sostienen directamente la armadura de madera. Coincide con la foto de Terán y con los textos. La cubierta de madera vista sigue la forma del tejado exterior, a dos aguas sobre las tres naves.
- **Coherencia con el exterior:**
  - portada occidental y portada norte en los mismos sitios que por fuera;
  - ventanas del muro norte, del ábside (tres) y de la capilla alineadas con los vanos exteriores;
  - rosetón occidental y rosetón oriental sobre el arco triunfal, visibles desde dentro como en la foto de la nave;
  - la bóveda del presbiterio y la del ábside quedan por debajo de sus cubiertas exteriores;
  - ningún elemento atraviesa muros ni tapa ventanas.

  Para que encajase, ajusté el exterior en tres puntos: añadí dos vanos altos en el muro sur sobre el anexo, subí el anexo a 5,3 m y abrí la ventana de la capilla en el muro sur.
- **Capilla del Calvario:**
  - techo plano pintado;
  - ventana abocinada a la izquierda de la cruz;
  - marco en forma de cruz con fondo rojo;
  - basamento tallado, sin reproducir el relieve;
  - mesa de altar con urna y mantel;
  - peana de la figura verde;
  - retablo dorado visto parcialmente;
  - cruz y peñasco de la Virgen arrodillada junto al paso con arquivolta hacia la nave.

  La disposición relativa coincide con las cuatro fotos de la capilla.
- **Uso en el juego:**
  - botón «Entrar en Santa María» cuando la cámara está cerca del templo;
  - recorrido con arrastre (girar y avanzar), rueda o pellizco para el campo de visión, y clic derecho o mayúsculas para mirar arriba y abajo;
  - límites que impiden atravesar muros, columnas y altares;
  - vistas Nave, Desde el altar, Capilla del Calvario y Planta sin cubierta, también en el menú de vistas;
  - «Salir al exterior» devuelve exactamente la cámara anterior y no toca el estado de la partida.

## Aproximaciones identificadas

- **Medidas:** todas las cotas interiores son estimadas (muros de 0,9–1,0 m, columnas de 8,1 m, arco triunfal, desnivel del presbiterio de 0,35 m) y no hay ninguna medida tomada. En la foto, el rosetón queda algo más cerca del arco triunfal que en el modelo; no he subido el arco para no superar la cubierta exterior del presbiterio.
- **Capilla del Calvario:**
  - La sitúo en el anexo sur por deducción: es el único espacio lateral de la huella y la foto IMG_6679 muestra la nave a través de un arco desde ella. Su orientación y su tamaño no están confirmados.
  - El color del damasco y de la madera es un valor medio.
  - El relieve de los instrumentos de la Pasión, el monograma de la peana y la cartela INRI no se reproducen.
- **Sin documentar, con volúmenes discretos:**
  - el retablo del ábside;
  - el resto del anexo sur (capillas de San Gregorio y del Rosario, sacristía), que no he visto;
  - las puertas de las torres;
  - el posible coro alto, que no se ha modelado.
- **Imágenes religiosas:** son **volúmenes provisionales**, siluetas grises sin rostro, manos ni vestiduras, con un aro amarillo en la base. No son tallas y no se dan por terminadas.
  - Cristo crucificado.
  - Dolorosa.
  - Imagen joven de túnica naranja, identificada solo por la iconografía como «¿San Juan?», sin confirmar.
  - Figura femenina de túnica verde, sin advocación.
  - Cristo yacente.
  - Virgen arrodillada al pie de la cruz, sin advocación.
  - La Virgen de manto rojo no se ha colocado porque no se sabe dónde está.

## Fotos que faltan

| Imagen o zona | Necesario |
|---|---|
| Cada una de las seis imágenes del Calvario y la Virgen de manto rojo | Frontal, ambos laterales, posterior si es accesible, detalle de rostro y manos con luz difusa, y una referencia de escala: cinta métrica vertical junto a la peana o una medida de la mesa de altar |
| Cristo yacente | Serie a lo largo de la urna, desde ambos extremos y en cenital si se puede abrir. Medida de la urna |
| Virgen de manto rojo | Dónde está (capilla y muro) y una vista de conjunto de su altar |
| Capilla del Calvario | Foto desde el arco hacia el altar y desde el altar hacia el arco. Muro oeste y retablo dorado completo. Medidas de ancho, fondo y altura del techo |
| Anexo sur | Capillas de San Gregorio, del Rosario y de los Dolores, y la sacristía: una vista general de cada una y de sus accesos |
| Nave | Desde el altar hacia los pies, para ver el coro, la puerta oeste y el rosetón. Muros norte y sur con los altares laterales. Detalle de una columna con escala. Cenital de la armadura |
| Presbiterio y ábside | Frontal del retablo mayor, pintura del ábside y altar |

## Pruebas (17-12-2026, Chrome + SwiftShader)

- `npm test`: 18/18.
- `python preview.py smoke.py`: correcto (HUD, controles, guardado, exportación, recuperación).
- `audit/sm_interior.py`:
  - el botón de entrada aparece cerca del templo;
  - el arrastre avanza 5,2 m;
  - el límite detiene la cámara dentro del ábside;
  - el giro y el zoom funcionan;
  - al salir, la cámara se restaura exactamente (diferencia de imagen 0,0);
  - sin errores JavaScript.
- Interior: 4 llamadas de dibujo y unos 6.200 triángulos; el interior solo se crea al entrar.
- Móvil (390 × 844, táctil): botonera dentro de la pantalla, entrada y salida correctas.
- `editar_sm.py`: genera `Santa-Maria-0220.glb` y `Santa-Maria-0220.blend`, con exterior, interior y las imágenes provisionales en un objeto aparte.

Las fotos del usuario y las de terceros no se publican en el repositorio, que es público. Las comparativas se entregan aparte.
