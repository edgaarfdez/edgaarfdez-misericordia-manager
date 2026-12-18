# Santa María do Campo · Intervención exterior/02

Rama `exterior/02-santa-maria-del-campo`, creada desde 0.20.0 (`cda8a6b`, rama `dev/viveiro-g6-h5-h6-0200`). No se ha tocado `main`, la capilla de la Misericordia (`interiores/01-capilla-misericordia` y su punto de recuperación `-v1`), los sistemas globales, la rasante del juego, la retícula ni los límites del mapa. El interior de la iglesia no se ha trabajado: el corte interior conserva el de 0.20.0.

## Qué cambia

- `santamaria.js` (nuevo) sustituye, solo para la huella OSM 151228821, el modelo genérico `temple()` de `patrimonio.js`, que San Francisco sigue usando. Se integra en `urban.js` y `editar.js`.
- Volumen: el bloque extruido a 8,9 m sobre toda la huella pasa a tener esta composición:
  - cuerpo de tres naves bajo una sola cubierta a dos aguas;
  - torre norte del reloj, con cuerpo encalado y remate de cantería «en campana»;
  - torre sur del campanario, con un arco por frente, pináculos de esquina y remate en campana;
  - cabecera con tramo recto y ábside semicircular más bajo que la nave, con dos semicolumnas, tres ventanas, cornisa de canecillos y cubierta cónica;
  - hastial oriental con rosetón pequeño y espadaña de un vano;
  - anexo meridional bajo con cubierta a un agua.
- Fachada occidental:
  - portada en cuerpo saliente, con cuatro arquivoltas, tres columnas acodilladas por lado y tímpano liso;
  - tornalluvias de canecillos y rosetón de doce radios;
  - piñón con cruz y escalinata corrida hasta Rúa Felipe Prieto.
- Muro norte: tres contrafuertes, saeteras, cornisa de canecillos y portada norte de tres arquivoltas.
- Entorno:
  - enlosado de granito de la plaza alrededor del templo, con textura de cantería compartida y sobre la rasante existente;
  - los ocho árboles OSM de la plaza se sustituyen por plátanos podados de mayor porte, en las mismas posiciones.

  Los edificios contiguos no cambian. Su implantación ya coincidía con la ortofoto, como muestra la comparativa aérea.
- `editar_sm.py` y `editar_sm.js` generan los editables: `Santa-Maria-0210.glb` y `Santa-Maria-0210.blend`.
- Scripts de comprobación:
  - `audit/santamaria.py`: cámaras equivalentes a las referencias;
  - `audit/sm_pruebas.py`: carga, navegación y rendimiento.

## Respaldo de cada parte

| Parte | Respaldo | Fuentes |
|---|---|---|
| Planta, orientación (fachada al oeste, cabecera al este), ábside, torres a los pies, anexo sur | Huella y foto aérea | OSM 151228821 (ODbL), DGC 3454901PJ1335S, PNOA-MA |
| Posición respecto a Rúa Felipe Prieto, plaza norte y este, convento | Foto aérea y mapa | PNOA-MA, OSM |
| Árboles de la plaza: hilera norte de 5 y 3 al este | Foto aérea y fotos | PNOA-MA, A Mariña Lucense, Freire 2019 |
| Tres naves bajo una cubierta, sin escalón entre nave y laterales | Foto aérea y foto NE | PNOA-MA, A Mariña Lucense |
| Ábside semicircular más bajo, dos semicolumnas y tres vanos, cornisa de canecillos | Fotos NE y SE; texto | A Mariña Lucense, Freire 2019, Wikipedia |
| Hastial oriental con rosetón pequeño y espadaña | Fotos NE y SE | A Mariña Lucense, Freire 2019 |
| Portada de cuatro arquivoltas, columnas, tornalluvias, rosetón, piñón con cruz | Fotos y texto | Wikipedia (portada), Freire 2019, A Mariña Lucense |
| Torre norte con reloj y cuerpo superior encalado | Fotos NO y N; texto | Freire 2019, FirkinCat 2011, Wikipedia |
| Torre sur con campanas, pináculos y remate | Fotos NO y SO; texto | Freire 2019, Wikipedia |
| Muro norte con contrafuertes y portada lateral | Foto N | FirkinCat 2011 |
| Anexo sur bajo | Foto SE (parcial) y huella | Freire 2019, OSM |

**Aproximado. Estimado por proporciones fotográficas, sin medición:**
- todas las alturas: aleros a 9,2 m, cumbrera a 13,4 m, ábside a 7,2 m, torre norte a unos 23,6 m y torre sur a unos 25 m;
- pendientes de cubierta;
- número y posición exacta de contrafuertes, saeteras y canecillos;
- diámetro del rosetón;
- número de peldaños;
- vanos del campanario: uno por frente;
- forma exacta de los remates;
- colores, que son valores medios del granito y de la pizarra de las fotos;
- huecos y cubierta del anexo sur.

**Pendiente. No visto en ninguna referencia, no inventado con detalle:**
- fachada sur completa entre la torre sur y el ábside;
- traseras del anexo;
- frente sur de la torre del reloj;
- interior del campanario y campanas;
- posición del cruceiro, visto en fotos de la plaza pero sin ubicación contrastada, por lo que no se ha colocado;
- farolas;
- cotas reales de la plaza.

**Limitación conocida.** La rasante global del juego, `H(z)`, sube unos 2,2 m entre la fachada y la cabecera. Se ha conservado por norma. Por eso la escalinata oeste resulta algo más alta que la real y el zócalo del ábside queda parcialmente enterrado.

## Referencias (consultadas el 17-12-2026)

| Fuente | Enlace | Fecha de la imagen o dato |
|---|---|---|
| IGN PNOA-MA, WMS OI.OrthoimageCoverage, EPSG:25829, bbox 613285,4835195,613385,4835295 y 613200,4835050,613450,4835350 | https://www.ign.es/wms-inspire/pnoa-ma | Cobertura vigente en la consulta (CC BY 4.0 scne.es) |
| OpenStreetMap, edificio 151228821 y viario en `city.json` | https://www.openstreetmap.org/way/151228821 | Base 0.20.0 (ODbL) |
| Catastro INSPIRE, parcela 3454901PJ1335S (registro0180.csv) | https://www.catastro.hacienda.gob.es/INSPIRE/Buildings/27/27067-VIVEIRO/A.ES.SDGC.BU.27067.zip | Base 0.18.0 |
| Wikipedia, «Iglesia de Santa María del Campo (Vivero)»: texto, foto SO de la infobox y foto de la portada | https://es.wikipedia.org/wiki/Iglesia_de_Santa_Mar%C3%ADa_del_Campo_(Vivero) | Página editada el 30-06-2026 |
| Wikimedia Commons, «Santa Maria 11060TM.jpg» (lateral norte), FirkinCat, CC BY-SA 3.0 ES | https://commons.wikimedia.org/wiki/File:Santa_Maria_11060TM.jpg | 15-09-2011 |
| A Mariña Lucense, «Igrexa de Santa María do Campo»: texto y foto de cabecera NE | https://amarinalucense.gal/gl/igrexa-de-santa-maria-do-campo | Sin fecha |
| Google Maps, fotos de usuarios de la ficha de la iglesia: fachada NO y cabecera SE (Angel Freire), cruceiro (João Garcia Conde de Pinho), foto esférica de la portada (Jorge Morcillo) | https://www.google.com/maps/place/Iglesia+de+Santa+Mar%C3%ADa+do+Campo/ | Jul 2019, sep 2022, ago 2018 |

Las fotografías de terceros se han usado solo para observar y medir proporciones. No se incorporan como texturas ni se publican en el repositorio, que es público. Las comparativas con esas fotos se entregan aparte para revisión privada. En `audit/` solo quedan los renders del modelo y la comparación con PNOA.

No se pudo acceder a Wikimedia Commons de forma continuada (error 429), ni a la vista 3D de Google o a Street View en la plaza: solo hay fotos esféricas de usuarios. La ficha de Turgalicia citada por Wikipedia no se consultó.

## Pruebas (17-12-2026, Chrome + SwiftShader, CPU)

- `npm test`: 18/18 superadas.
- `python preview.py smoke.py`: correcto. Comprueba HUD en tres tamaños, controles, cancelación, exportación JSON y recuperación.
- `audit/sm_pruebas.py`:
  - carga hasta el primer fotograma: 9,6 s (8,9 s antes; la variación es ruido de la máquina);
  - arrastre, rueda y teclado cambian la vista;
  - sin errores JavaScript.
- Coste en la vista de juego cercana: 11 → 13 llamadas y 125 418 → 128 456 triángulos (+2,4 %).
- Coste en la vista general: 18 → 20 llamadas y 173 593 → 176 631 triángulos.
- Los tiempos de fotograma de SwiftShader no equivalen a FPS reales. Están en `audit/sm-post/pruebas.json` y `audit/sm-pre/pruebas.json`.
- `editar_sm.py` exporta el GLB y reabre el `.blend` con bpy. Comprueba que no haya mallas vacías: estructura, cubierta, pavimento, arbolado e interior anterior (oculto).

## Reproducción

```sh
npm ci && npm run build
CHROME=/usr/bin/google-chrome DEST=audit/sm-post python audit/santamaria.py
CHROME=/usr/bin/google-chrome python audit/sm_pruebas.py audit/sm-post/pruebas.json
CHROME=/usr/bin/google-chrome python editar_sm.py   # requiere bpy o Blender ≥ 4.3
```

Las vistas «antes» se generan ejecutando los mismos dos scripts en una copia de `cda8a6b`.

## Referencias que faltan

- Fotos del lado sur desde la Rúa Fernández Victorio y desde el patio sur.
- Una vista frontal de cada torre a media altura.
- Medidas de altura: aleros, torres y peldaños.
- Ubicación del cruceiro.
- Cotas de la plaza.
