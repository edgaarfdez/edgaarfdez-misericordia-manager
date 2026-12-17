# San Francisco de Viveiro · Exterior (intervención exterior/03)

- **Rama:** `exterior/03-san-francisco`, creada desde `interiores/02-santa-maria-interior` (`f3682de`).
- **Punto de recuperación:** la rama `interiores/02-santa-maria-interior`, sin cambios.
- **Intacto:** el interior de Santa María, la capilla de la Misericordia, `main` y la rasante global.
- **Cambio común:** `frame()` de `santamaria.js` acepta ahora un origen. El de Santa María es el mismo de antes, así que su resultado no varía.

## Qué cambia

- `sanfrancisco.js` sustituye a `temple()` solo para la huella OSM 151229065. Se integra en `urban.js` y `editar_sm.js`.
- **Volumen:** antes era un bloque extruido a 8,9 m sobre toda la huella. Ahora tiene:
  - nave única a 12 m de alero, con cubierta a dos aguas;
  - crucero a la misma altura, con brazos norte y sur y hastiales;
  - capillas meridionales bajas con tejado a un agua.
- **Cabecera:**
  - ábside poligonal alto con contrafuertes escalonados en los vértices;
  - ventanales apuntados muy altos, con parteluz y óculo;
  - cornisa y zócalo;
  - cubierta en faldones hacia un vértice.
- **Fachada occidental:**
  - muro de 13,5 m con piñón bajo, cruz y pináculos de esquina;
  - portada de medio punto con tres arquivoltas y columnas, flanqueada por dos arcos menores (el norte con puerta y el sur ciego);
  - imposta, y ventana con marco barroco y remate;
  - escalinata corrida ante la fachada y el convento.
- **Torre-campanario:** al sur de la fachada, sobre la huella, con un cuerpo de campanas encalado y remate.
- **Entorno:**
  - enlosado de la plaza oeste, de la Avenida Cervantes y de la plaza este (antes, una pradera que no existe en la ortofoto);
  - pretil al norte de la plaza este.

  Los árboles de la avenida y los edificios vecinos ya coincidían con la ortofoto y no cambian.
- **Interior:** se deja preparada la entrada (`SF_ENTRY` en `sanfrancisco.js`, por la portada occidental). No se construye interior ni se colocan imágenes.

## Respaldo de cada parte

| Parte | Estado | Fuente |
|---|---|---|
| Planta, orientación (fachada al oeste, rumbo de unos 98°), crucero, brazo norte, capillas sur, ábside, bloque de la torre | Verificado | OSM 151229065 y PNOA-MA, coincidentes en la vista aérea |
| Convento con dos claustros adosado al norte, calle sur con arbolado, plaza oeste y plaza este pavimentada | Verificado | PNOA-MA y foto de la cabecera (Nemio, 2026) |
| Fachada con piñón bajo, cruz, pináculos, portada de arquivoltas con dos arcos menores, ventana con marco, escalinata | Verificado en forma; medidas aproximadas | Foto de Fernando Patacona (Google Maps, abr. 2026); texto de Wikipedia sobre la portada |
| Ábside poligonal alto con ventanales apuntados muy altos y contrafuertes | Verificado en forma; número de lados según la huella OSM (6 tramos), aunque los textos dicen pentagonal con cinco ventanales | Foto de Nemio (Google Maps, jul. 2026); Wikipedia; Lonely Planet |
| Nave única y planta de cruz latina | Texto | Wikipedia, escapadarural |
| Torre-campanario | Aproximado: solo se ve parcialmente en la foto de la fachada | Foto de Patacona; huella |

- **Aproximado:**
  - todas las alturas (alero de la nave 12 m, fachada 13,5/15,6 m, ábside 13/16,4 m, torre unos 17,7 m);
  - las pendientes de los tejados;
  - la altura y los huecos de las capillas sur;
  - el número de vanos del ábside, que sigue la huella;
  - los tramos del pretil;
  - los colores.
- **Pendiente:**
  - alzado sur completo de las capillas;
  - remate exacto de la torre;
  - fachada encalada del convento junto a la iglesia: en el mapa sigue de color piedra porque pertenece a otro edificio del sector;
  - posibles ábsides laterales de la «triple cabecera» que cita una fuente secundaria (Wanderlog), sin confirmar con fotos.
- **Limitación conocida:** la rasante global del juego sube unos 4 m a lo largo del templo. Por eso la escalinata de la fachada tiene más peldaños que la real y el zócalo del ábside queda en parte enterrado.

## Referencias (consultadas el 17-12-2026)

- IGN PNOA-MA, WMS, EPSG:25829, bbox 613290,4835360,613410,4835480 (CC BY 4.0 scne.es): https://www.ign.es/wms-inspire/pnoa-ma
- OpenStreetMap, edificio 151229065 (ODbL): https://www.openstreetmap.org/way/151229065
- Wikipedia: https://es.wikipedia.org/wiki/Iglesia_de_San_Francisco_(Vivero). Ábside pentagonal con cinco ventanales ojivales, portada de medio punto con dos arcos menores, s. XIV, BIC.
- Google Maps, fotos de usuarios de la ficha: fachada oeste de Fernando Patacona (abr. 2026) y cabecera desde el este de Nemio (jul. 2026). https://www.google.com/maps/place/Iglesia+de+San+Francisco+de+Viveiro/
- Lonely Planet: https://www.lonelyplanet.com/spain/viveiro/attractions/igrexa-de-santiago-san-francisco/a/poi-sig/1481790/1315861. Cinco ventanas apuntadas en el ábside.
- Escapada Rural: https://www.escapadarural.com/que-hacer/viveiro/iglesia-de-san-francisco. Nave única, s. XIV.

Las fotos de terceros solo se usaron para medir y no se publican en el repositorio.

## Pruebas (17-12-2026)

- `npm test`: 18/18 superadas.
- `audit/sm_pruebas.py`: carga en 8,9 s; arrastre, rueda y teclado funcionan; sin errores JavaScript.
- Cámara del juego: los límites no se han modificado, y no se ha tocado ningún otro edificio ni el viario.
- `audit/sm_interior.py`: Santa María sigue funcionando. La entrada aparece, el recorrido respeta los límites y al salir la cámara se restaura exactamente.
- Coste: San Francisco añade unas 2.900 caras.
- `editar_sm.py` genera `Patrimonio-Viveiro-0230.glb` y `Patrimonio-Viveiro-0230.blend`, con Santa María (exterior e interior) y San Francisco.

## Fotos que faltan

- Alzado sur completo desde la Avenida Cervantes: las capillas y su altura.
- La torre de frente y de lado, con su remate.
- Los brazos del crucero, el norte desde el convento.
- La cabecera desde el noreste y el sureste.
- Una vista elevada o un dron.
- Para la fase interior: nave hacia el altar, hacia los pies, crucero, ábside y capillas, con alguna referencia de escala.
