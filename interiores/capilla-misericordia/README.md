# Operación Interiores 01 — Capilla de la Misericordia

Primera versión del interior de la Capilla de la Misericordia para Misericordia Manager. Es un módulo independiente: no modifica el mapa exterior, los materiales globales, el motor ni `main`.

Rama: `interiores/01-capilla-misericordia` · Fecha: 17/12/2026 · Herramienta: Blender (bpy 5.3, archivo compatible con 4.3+).

## Versión 2 (17/12/2026, tarde)

La versión 1 se conserva en la rama `interiores/01-capilla-misericordia-v1` como punto de recuperación. El proxy no deja subir etiquetas.

**Visor probado de verdad.** `pruebas_visor/viewer_test.py` abre el visor en Chrome con WebGL y comprueba once puntos: carga, render no vacío, rotación con ratón, zoom con rueda, mostrar y ocultar la cubierta, mostrar y ocultar los muros, vistas del presbiterio y del retablo, cambio de vestimenta de la Dolorosa, selección de elementos patrimoniales y ausencia de errores de JavaScript. Resultado: 11 de 11 (`pruebas_visor/resultado.json` y capturas). three.js va incluido en `visor/lib`, sin depender de ningún CDN. Los materiales metálicos llevan mapa de entorno.

**Retablo mayor rehecho** a partir de la foto frontal. La escala sale de la mesa (1,0 m) y de la gloria (unos 7,6 m), a 158 px/m: retablo de unos 3,7 m de ancho, banco hasta 2,36 m, capiteles hasta 4,54 m y cornisa hasta 5,11 m.
- Banco: paneles marfil con resaltes de jaspe, cartelas rococó en barrido (escudo a la izquierda y medallón a la derecha) y manifestador con dosel de gallones.
- Cuerpo: hornacina de medio punto con cielo pintado, intradós, querubines en la clave y las enjutas (provisionales) y festón; cuatro columnas de jaspe liso con tercio inferior dorado, basa ática y capitel corintio de dos órdenes de hojas con volutas; ménsulas talladas para las imágenes de las entrecalles; talla plana de las entrecalles y grandes roleos en C a los lados.
- Entablamento quebrado, con el tramo central adelantado y más alto, y festones dorados en el friso.
- Ático rebajado con arco dorado doble, masa de nubes en voluta (95 rizos con luces) y gloria de 36 rayos en lámina.
- Aletas de silueta apuntada con marco de roleos y remate.

**Segunda revisión arquitectónica:**
- Reja sobre antepechos de granito con ménsulas de voluta y lápida de 1800 (texto transcrito), balaustres de hierro torneados, lanzas alternas, roleos en S y puerta hasta el suelo con anillos concéntricos y cruz central.
- Altar mayor con frontal abombado, tarima de dos peldaños de madera oscura y atril de águila (provisional).
- Mesa del Ecce Homo jaspeada, con velas blancas.
- Ventana alta en la pared este del presbiterio y credencia de piedra.
- Puerta de la sacristía desplazada (centro en y = 1,8) con la lápida de 1826 (texto transcrito) al norte y otra lápida al sur, pendiente de transcribir; sillón tallado debajo.
- Lampadarios eléctricos detrás de los antepechos.
- Bancos con calados de arco.
- Granito del interior algo más cálido.
- Superficies suavizadas por ángulo.

**Imaginería: sin cambios de criterio.** Siguen siendo marcadores provisionales (siluetas grises sin rostro, en `IMG_*`). No se ha esculpido nada ni se han modificado vestimentas.

Cifras de la v2: modelo maestro de unas 208 000 caras; `Interior-Misericordia-juego.glb` de unas 144 000 caras.

### Pendiente tras la v2
- La talla figurativa del retablo (Coronación, ángeles, querubines y Virgen titular) necesita fotogrametría o escultura digital con fotos de detalle.
- Faltan fotos frontales de cada calle a la altura del retablo para afinar la hojarasca de los paneles y el banco. Los roleos actuales siguen la disposición de la foto, pero no su dibujo exacto.
- La lápida izquierda del antepecho y la lápida sur de la sacristía no se leen en las fotos disponibles.
- No se han revisado las ramas `capilla-0110` y `capilla-0111` del repositorio, que podrían contener reconstrucciones anteriores.
- La foto frontal del retablo procede del blog «Galicia pueblo a pueblo». Se ha usado solo para medir, no como textura.

## Contenido

| Archivo | Qué es |
|---|---|
| `Interior-Misericordia.blend` | Modelo maestro editable, con las texturas empaquetadas |
| `Interior-Misericordia.glb` | Exportación completa (v2: unas 208 000 caras) |
| `Interior-Misericordia-juego.glb` | Versión optimizada para el juego (v2: unas 144 000 caras, texturas a 512 px salvo las pinturas) |
| `comparativas/` | Foto real frente a modelo desde cámaras equivalentes (`00_resumen.jpg` las reúne todas) |
| `renders/` | Vistas de validación, incluida la isométrica sin cubierta ni muros |
| `texturas/` | Texturas propias (generadas) y recortes de pinturas planas de fotos propias |
| `scripts/` | `texturas.py` → `build.py` → `render.py` → `export.py`: reproducen todo desde cero |
| `visor/index.html` | Visor Three.js para revisar el interior antes de aprobarlo |

## Referencias utilizadas

- **Fotografías propias de Edgar**, unas 30, entregadas el 17/12/2026: nave hacia el altar y hacia el coro, presbiterio, cúpula, retablo de cerca, Ecce Homo (varias vistas), Dolorosa con las dos vestimentas, puerta de la sacristía, cuadro de la Divina Misericordia y vista nocturna. Son la autoridad arquitectónica de este trabajo.
- **Modelo general `Misericordia-0190.blend`**: marco de coordenadas, huella de la nave (8,2 × 13,2 m), situación del presbiterio, de la sacristía y de las hornacinas.
- **`materials.js`**: algoritmo y paleta de las texturas de cantería y pavimento.
- No se han usado las panorámicas de Google ni fotos de terceros como textura o recurso. Tampoco otras iglesias ni imágenes generadas por IA.

## Estado de cada elemento

**Observado en las fotos y modelado** (las medidas son estimaciones por perspectiva, salvo la huella heredada):
nave encalada de dos tramos más el tramo del coro; bóveda con lunetos pintados y estrella ocre de ocho brazos; cornisa y pilastras de granito; arco fajón del coro; arco triunfal con machones e impostas; reja con puerta central de anillos, remates de lanza y crestería; escalón del presbiterio; muros de cantería; arcos formeros laterales; arco del testero que enmarca el retablo; bóveda de pechinas con anillo y cúpula pintada; hornacinas con venera (Ecce Homo al este, fraile al oeste) con arquivolta, imposta y ménsula; ventanas altas de nave, presbiterio y coro; coro alto de madera con balaustres y galería lateral sobre la pared este; puertas de los pies (portón grande al este y puerta con jambas de granito al oeste, como en la fachada); puerta de la sacristía con recercado y lápidas; cruces de hierro; apliques; cuadro de la Divina Misericordia; bancos (rojizos a la izquierda y oscuros a la derecha); altar mayor exento sobre tarima; mesas de altar laterales; columna y peana de mármol negro del Ecce Homo; peana jaspeada de la Dolorosa; candeleros.

**Retablo mayor**: estructura reconocible, con banco con sagrario y escudos pintados, tres calles, cuatro columnas de jaspe rojo con capiteles dorados, hornacina central con manifestador y dosel, repisas con veneras, entablamento, ático semicircular con nubes policromadas, gloria con rayos y aletas rococó con óvalos pintados. **La talla ornamental (hojarasca, roleos, querubines) está simplificada** y necesita una pasada de detalle.

**Imaginería: marcadores provisionales**, en gris o con su vestimenta, sin rostros. Están en la posición, escala, postura y con los atributos documentados. Van en los grupos `IMG_*` y su nombre lleva `PROVISIONAL`:
- Santísimo Ecce-Homo: recostado sobre la columna, con paño de pureza y fleco dorado, potencias de tres haces y cordón con borla.
- Dolorosa (Ntra. Sra. de la Clemencia, **identificación por confirmar**): corona de ráfaga con estrellas y cruz, puñal, toca de encaje, fajín y manto. Tiene **dos vestimentas intercambiables**: roja con saya marfil (visible) y negra (oculta), en línea con la decisión de elegir vestiduras desde el inventario.
- Virgen titular del retablo, Virgen del manifestador, cuatro imágenes de las calles laterales, grupo de la Coronación y ángeles del ático, fraile con el Niño (por identificar) y obispo de la aleta.

No se ha esculpido ningún rostro ni se ha generado ninguna talla: lo prohíbe el encargo y no hay datos suficientes para hacerlo con fidelidad.

## Texturas

- **Cantería y pavimento**: mismo generador que `materials.js`. `stone` conserva la paleta exacta del juego; `stone_int` es la variante gris del granito interior, porque la paleta exterior salía demasiado rosada frente a las fotos. Es un material aislado (`INT_canteria_granito_interior`) y no modifica `stone`.
- **Pinturas planas** (cúpula, Divina Misericordia, óvalos de las aletas y escudos del banco): recortes de fotos propias de Edgar, aplicados solo a superficies que en la realidad son pintura plana. No se han usado fotos para simular volúmenes ni esculturas. Los escudos llevan visibles parte de los candeleros que los tapaban en la foto; habría que repetir esas tomas.
- Todos los materiales del interior llevan el prefijo `INT_`.

## Integración en el juego (instrucciones para ChatGPT)

1. **Coordenadas**: el mismo origen que el vacío `Misericordia C1 C2 B1` del modelo general. En Blender, +Y apunta hacia el retablo (norte), +X hacia la sacristía (este) y Z hacia arriba, en metros. El GLB está en Y-up (Three.js: `x = X`, `y = Z`, `z = −Y`). Debería encajar sin transformación; comprobadlo con el exterior.
2. **Cargar** `Interior-Misericordia-juego.glb` con `GLTFLoader` como hijo del edificio de la capilla. No contiene luces ni cámaras: el motor pone la iluminación.
3. **Grupos para la cámara del juego**, todos colgando de `INT_Capilla_Misericordia`:
   - Retirada de la cubierta: ocultar `INT_Cubiertas`.
   - Ocultación reversible de muros: `INT_Muros_Oeste`, `INT_Muros_Sur`, `INT_Muros_Este` y `INT_Muros_Presbiterio`. Cada uno incluye lo que va colgado en su pared. En la vista isométrica conviene ocultar también `muro_presbiterio_oeste`, `arco_formero_oeste`, `arco_fajon_coro` e `INT_Coro_Alto`.
   - Patrimonio identificable: los grupos `IMG_*` y los `INT_Retablo_Mayor`, `INT_Altar_Mayor`, `INT_Altar_Ecce_Homo` e `INT_Altar_Hornacina_Oeste`, para futuras interacciones.
   - Vestimenta de la Dolorosa: alternar `IMG_Dolorosa_vestimenta_roja` e `IMG_Dolorosa_vestimenta_negra`.
4. Los materiales son de doble cara en el GLB. Las superficies `llama`, `bombilla` y `vidrio_ventana` son emisivas.
5. No modifica materiales globales, shaders, luces exteriores, fachada ni perímetro.

## Discrepancias con el modelo exterior (para revisar al integrar)

- La bóveda de pechinas del presbiterio llega a 7,6 m en el anillo y unos 8,35 m en la clave de la cúpula, y la bóveda de la nave a 7,6 m. En el modelo general el techo interior estaba a unos 7,5 m. Hay que comprobar que la cubierta exterior no queda por debajo.
- Los muros interiores se han tomado de 0,6 m. Si la fábrica real es más gruesa, el interior no cambia, pero las hornacinas podrían ser más profundas.
- En la cámara de auditoría, el `ArcoEntrada` del modelo general (y ≈ −2,6) no corresponde a nada visible en las fotos. El arco fajón real está sobre el frente del coro (y ≈ −6,8).

## Pendiente de verificar y fotografías que hacen falta

1. **Medidas reales**: ancho y largo de la nave y del presbiterio, altura de la reja y de la bóveda. Basta con una cinta métrica y cuatro medidas.
2. **Imágenes titulares**: sesión de fotogrametría del Ecce Homo y de la Dolorosa, con 100–200 fotos por imagen alrededor de ella, luz difusa y sin flash, o encargo a un escultor digital. Sin esto, los marcadores siguen siendo provisionales.
3. **Retablo**: fotos frontales de cerca, calle por calle y de banco a ático, para modelar la talla. Fotos de los escudos sin candeleros delante.
4. **Identificación**: confirmar si la Dolorosa es Ntra. Sra. de la Clemencia, quién es el fraile con el Niño de la hornacina oeste y quién es el obispo de la aleta derecha.
5. **Zonas sin foto**: escalera de acceso al coro, cara oeste del presbiterio junto a la reja, interior de la sacristía (fuera de alcance por decisión de Edgar: solo la puerta) y suelo del presbiterio bajo la tarima.
6. Los lunetos de la nave están pintados en la textura, no modelados en volumen.
7. La galería lateral del coro tiene longitud estimada (unos 2,4 m).

## Reproducir

```sh
pip install bpy numpy pillow
python scripts/texturas.py      # texturas en /home/claude/cap/tex (ajustar rutas)
python scripts/build.py         # genera Interior-Misericordia.blend
python scripts/render.py -- Interior-Misericordia.blend renders 768 40 01_entrada_altar,09_isometrica
python scripts/export.py        # GLB maestro y GLB del juego
```
