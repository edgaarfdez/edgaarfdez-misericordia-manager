# Informe de fidelidad — interior de la Capilla de la Misericordia

Versión del módulo 1.0.0. Este informe no da porcentajes de fidelidad: no hay planos ni mediciones
directas con los que calcularlos. Cada elemento se clasifica según lo que las fuentes permiten afirmar.

## 1. Fuentes consultadas y acceso real

| Fuente | Acceso | Uso |
|---|---|---|
| Fotoesfera 1 de Google Maps (enlace del encargo) | **Completo**: equirectangular original de 8192 × 4096 px, analizada en los 360º | Fuente principal de forma, disposición, materiales y cotas |
| Fotoesfera 2 de Google Maps (enlace del encargo) | **Completo**: equirectangular original de 8192 × 4096 px, analizada en los 360º | Contraste cruzado (presbiterio, reja, retablo, arcosolios) y segunda estimación de cotas |
| Repositorio: `planta.json`, `model.js`, `world.js`, `siete.js`, `FUENTES.md` | Completo | Envolvente (planta OSM 186001860), anclaje y altura del pavimento, ejes de las portadas, georreferenciación, grupos de visibilidad |
| misericordiaviveiro.com y edgaarfdez.github.io/misericordia-viveiro | Completo (misma web) | Titulares: Santísimo Ecce-Homo (talla anónima del siglo XVII) y Nuestra Señora de la Clemencia (desde 2010); la capilla «guarda imágenes y enseres». Sin descripción arquitectónica del interior |
| Libro de mano 2026 (semanasantaviveiro.com, PDF) | **No disponible**: el dominio no resolvía desde el entorno | No utilizado |
| Wikimedia Commons | Parcial: la búsqueda funcionó (66 resultados de «Misericordia Viveiro»), pero no se pudo leer la ficha de licencia de las fotos candidatas | No se usó ninguna imagen |
| Xunta de Galicia / catálogos de patrimonio | No consultados con resultado útil para el interior | — |
| Google Maps (ficha, otras fotos) | Solo las dos fotoesferas del encargo | — |

**Derechos.** Las fotoesferas de Google no se usan como texturas ni se incluyen en el repositorio. Todas
las texturas del modelo se generan por procedimiento (`src/textures.js`). Las comparativas lado a lado
foto/render se guardan solo en `referencias-privadas/` (excluida de git y del ZIP). No se ha usado ninguna
imagen generada por IA.

## 2. Método

1. Proyección de la equirectangular a vistas rectilíneas (guiñada 0 = altar) con rejilla angular
   superpuesta, para leer ángulos sin confundir la distorsión esférica con la geometría.
2. Altura de cámara deducida de elementos de cota conocida: la base de la reja y la de los muros quedan
   1,22 m bajo el horizonte en la fotoesfera 1 y 1,30 m en la 2.
3. Cotas por triangulación: con la distancia horizontal *d* a un plano conocido,
   `altura = h_cámara + d · tan(ángulo)`; anchuras con `px/m = f/d`, `f = W / (2·tan(hfov/2))`.
4. Cada cota se fija con una vista y se contrasta con otra (fotoesfera 1 frente a 2, o dos vistas de la 1).
   Error típico estimado: ±0,3 m (mayor en los elementos lejanos y en la zona del coro).
5. Se renderiza el modelo desde la posición estimada de cada cámara (vistas rectilíneas y una
   equirectangular completa) y se compara con la foto. Las discrepancias corregidas se listan en el punto 5.

Posiciones estimadas de las cámaras (coordenadas del módulo): fotoesfera 1 (−0,25; 1,22; 3,0) y
fotoesfera 2 (−0,17; 1,30; 1,48).

## 3. Cotas principales (todas estimadas)

| Elemento | Valor | Procedencia |
|---|---|---|
| Anchura interior de la nave | 6,8 m | Cornisas izquierda y derecha y umbral de la puerta de la sacristía |
| Nave: del arco triunfal al hastial | −0,35 → 7,95 (8,3 m) | Vista trasera de la fotoesfera 1; muro de portada de ≈1,0 m hasta la fachada de `model.js` |
| Arco fajón (eje) | z = 4,0 | Pilastras con apliques |
| Cornisa (cara superior) | 4,5 m | Rejilla, fotoesfera 1 (arranque inferior medido a 4,17–4,20 m) |
| Bóveda de la nave: clave / formeros | ≈7,55 m / ≈6,4 m | Cañón con lunetos ajustado a las vistas |
| Arco triunfal: luz / imposta / clave | 5,0 / 4,5 / ≈7,0 m | Vistas frontales de ambas fotoesferas |
| Presbiterio: anchura / profundidad | 5,3 m / 3,95 m | Muros con arcosolios; fondo en el muro del retablo |
| Peldaño del presbiterio | 0,15 m | Línea de la reja |
| Reja: parapeto / pasamanos / remates (desde la nave) | ≈0,7 / 2,25 / 2,55 m | Fotoesfera 1, contrastado con la 2 (0,69 / 2,24) |
| Cancela | 1,3 m (dos hojas) | Fotoesfera 2 |
| Retablo: anchura | 3,6 m | Vista frontal con rejilla, fotoesfera 1 |
| Coro alto: piso / frente | 4,25 m / z ≈ 6,1 | Vistas trasera y laterales; cielo raso a ≈3,8–4,15 m |
| Cruces de forja | 14, a ≈2,8 m | 8 en el muro derecho y 6 en el izquierdo |
| Puerta de la sacristía | 1,02 × 2,23 m en z = 1,87 | Muro derecho |
| Bancos | 16 (2 × 8), pasillo central de ≈1 m | Ambas fotoesferas |

La longitud interior medida, del hastial al muro del retablo, es ≈13,25 m. Descontando el muro de
portada (≈1,6 m con el hueco rehundido) y un muro del retablo de grosor supuesto 1,0 m, quedan ≈3,3 m
hasta el testero de la envolvente exterior (19,1 m). Ese espacio tras el retablo (z −6,3 → −9,57) no aparece en ninguna fuente: se marca
como `Zona_no_documentada` (volumen gris, estado pendiente) y no se inventa su contenido.

## 4. Clasificación

- **Verificado** (existencia, número y disposición visibles con claridad en ambas fotoesferas, o en una y
  confirmados por la otra): planta de nave con dos tramos y presbiterio más estrecho tras arco triunfal;
  bóveda vaída con plafón pintado; dos arcosolios; reja con antepechos de granito, lápidas y cancela de
  dos hojas; retablo de tres calles con columnas jaspeadas y ático; mesa de altar exenta; 16 bancos;
  dos escaños y un sillón; coro alto de madera; puerta de la sacristía; portada izquierda en hueco
  adintelado y entablado de la derecha; 14 cruces; tres lápidas murales; cuadro de la Divina
  Misericordia; dos apliques de forja; altavoces. **Ninguna pieza lleva el estado `verificado`** en el
  modelo, porque en todas las dimensiones son estimadas: el estado de cada pieza describe su geometría.
- **Estimado** (58 piezas): presencia segura; forma y cotas estimadas (tabla del punto 6).
- **Pendiente** (12 piezas): presentes, pero su forma no se puede reconstruir con fidelidad. Se representan
  con volúmenes o marcadores provisionales: toda la imaginería (8), el ático del retablo, el plafón
  pintado (escenas y anillo epigráfico), los óvalos del presbiterio y la zona no documentada.
- **Preparado** (10): puntos interactivos para funciones futuras; no representan patrimonio.

**Identificaciones.** Que la figura sentada del arcosolio derecho sea el Santísimo Ecce-Homo y la
Dolorosa a la derecha del retablo Nuestra Señora de la Clemencia es una **identificación probable**
(iconografía y lugar), no confirmada; así consta en sus fichas. Las demás advocaciones (titular del
retablo, imágenes de las calles, santo del arcosolio izquierdo) no se han identificado y no se nombran.

**Inscripciones.** Las lápidas de la reja y de los muros se leen solo en parte (fechas 1824 y 18?0, el
patronato de la familia Bermúdez de Castro, un regidor Pedro de Posada…). No se reproduce texto: las
lápidas llevan líneas genéricas ilegibles y la lectura parcial va en la nota de la pieza.

## 5. Comparativa con las fotoesferas

Renders del modelo real desde la posición de cada cámara (`dist/capturas/modelo/`): general, altar,
trasera, izquierda, derecha, techo, suelo y coro (fotoesfera 1); reja, retablo, imaginería izquierda y
derecha y mobiliario (fotoesfera 2); equirectangulares completas `p1_360` y `p2_360`; tres isométricas
sin tejado (sección, sin bóvedas, completo) y tres nocturnas. Las parejas foto | render están en
`referencias-privadas/cmp_*.jpg` (privadas).

Discrepancias encontradas y corregidas durante el proceso:

| Discrepancia | Corrección |
|---|---|
| Altura de cámara supuesta de 0,96 m: cornisa, reja y coro salían bajos | Cámara recalculada (1,22 / 1,30 m); cornisa a 4,5, coro a 4,25, ventanas y reja reajustadas |
| Hastial a z = 8,6: la nave era 0,65 m más larga que en la vista trasera | z = 7,95 (muro de portada de ≈1,0 m, coherente con el exterior) |
| Retablo demasiado ancho | 3,6 m medidos |
| La equirectangular del render salía en espejo respecto a la foto | Corregido el shader del arnés; la disposición coincide con la foto |
| Reja negra (en la foto es hierro gris envejecido) y policromía del retablo sobreexpuesta | Material del hierro y potencia de los focos ajustados |
| Bancos: las filas con respaldo de listones | Tres primeras filas de listones, el resto con arquería |
| Moteado claro en la madera de los bancos | Textura de veta sin motas; tono de caoba más oscuro |

Discrepancias que siguen abiertas (limitaciones):

- Imaginería, ático del retablo, plafón y lienzos: volúmenes o marcadores provisionales (véase el punto 4).
- Retablo: estructura, columnas y talla simplificadas; la talla dorada real es mucho más densa.
- Bancos, escaños y sillón: talla simplificada; los bancos reales tienen patas y travesaños más finos.
- Despiece del pavimento y de la sillería: procedimental, no reproduce losa a losa ni sillar a sillar.
- Pintura de la bóveda (despiece blanco y ocre-gris): patrón aproximado; el monograma del medallón no se reproduce.
- Iluminación: aproximada; el render es más uniforme y cálido que la foto (sin luz global real).
- Coro: acceso (escalera) no visible en las fotos; no se modela.
- Sacristía y espacio tras el retablo: sin documentación; no se modelan.

## 6. Fotografías o datos que harían falta

1. **Imaginería** (cada imagen): serie fotogramétrica de 40–80 fotos alrededor de la pieza, con luz
   difusa y una escala de referencia; o un escaneo. Es lo único que permitiría sustituir los volúmenes.
2. **Retablo**: frontal ortogonal en alta resolución + 4–6 tomas oblicuas; medida de la anchura total y
   de la altura del banco.
3. **Plafón y bóveda**: tomas cenitales de cada escena y del anillo epigráfico; lectura del texto.
4. **Lápidas**: fotos frontales de cada una para su transcripción (si se quiere reproducir el texto).
5. **Sacristía y espacio tras el retablo**: fotos de los cuatro muros, techo y suelo; o acceso a planos.
6. **Coro**: fotos desde el propio coro y de su acceso.
7. **Cotas de control**: anchura interior, altura de la cornisa y longitud de la nave con un medidor
   láser. Con tres medidas el error típico bajaría de ±0,3 m a centímetros.
8. Confirmación por la cofradía de las advocaciones y de la ubicación habitual de cada imagen.

## 7. Fichas de todas las piezas

Generada desde `dist/capilla-interior.json`. Grupo, estado y nota de procedencia de cada pieza.

<!-- fichas -->
| Pieza | Colección / grupo | Estado | Triángulos | Nota |
|---|---|---|---:|---|
| Muros_nave_bajos | Arquitectura / MurosBajos | estimado | 72 | Muros enlucidos y encalados. Anchura interior estimada 6,8 m. |
| Pilastras_fajon | Arquitectura / MurosBajos | estimado | 168 | Pilastras de sillería que reciben el arco fajón entre los dos tramos. |
| Arco_triunfal_machones | Arquitectura / MurosBajos | estimado | 120 | Machones del arco triunfal, sillería de granito con pilastras escalonadas. |
| Muro_fachada_bajo | Arquitectura / MurosBajos | estimado | 208 | Cara interior del hastial. Portada izquierda en hueco adintelado de sillería con peldaños; la portada derecha queda tras el entablado de madera. Ejes de las portadas tomados de model.js. |
| Muros_presbiterio_bajos | Arquitectura / MurosBajos | estimado | 376 | Muros de sillería con un arcosolio de medio punto en cada lado. |
| Muro_testero | Arquitectura / MurosBajos | estimado | 12 | Muro del retablo. Profundidad del presbiterio estimada ≈3,95 m. |
| Muros_nave_altos | Arquitectura / MurosAltos | estimado | 64 |  |
| Pilastras_fajon_altas | Arquitectura / MurosAltos | estimado | 24 |  |
| Cornisa | Arquitectura / MurosAltos | estimado | 416 | Cornisa/imposta de granito corrida; cara superior a ≈4,5 m (medida con la rejilla de la fotoesfera 1, altura de cámara 1,22 m). |
| Muro_fachada_alto | Arquitectura / MurosAltos | estimado | 112 |  |
| Muros_presbiterio_altos | Arquitectura / MurosAltos | estimado | 656 | Ventana de medio punto abocinada (lado izquierdo) y vano alto rectangular (lado derecho, función no documentada). |
| Muro_testero_alto | Arquitectura / MurosAltos | estimado | 12 |  |
| Arco_fajon | Arquitectura / ArcoFajon | estimado | 244 | Arco fajón de sillería de granito, ligeramente rebajado. |
| Arco_triunfal | Arquitectura / ArcoTriunfal | estimado | 560 | Arco de medio punto, luz ≈5,0 m, imposta ≈4,5 m, clave ≈7,0 m. Tímpano de sillería hasta la bóveda. |
| Vanos_presbiterio | Arquitectura / Vanos | estimado | 88 |  |
| Vanos_nave | Arquitectura / Vanos | estimado | 72 |  |
| Corte_seccion | Arquitectura / CortesSeccion | estimado | 24 |  |
| Zona_no_documentada | Arquitectura / ZonaNoDocumentada | pendiente | 12 | Entre el muro del retablo (grosor supuesto 1,0 m) y el testero de la envolvente exterior (19,1 m) quedan ≈3,3 m sin documentación visual. Probable dependencia tras el retablo (¿camarín?); la sacristía del juego está en el edificio anexo del lado +X. No se modela. |
| Pavimento_nave | Pavimento / Pavimento | estimado | 24 | Grandes losas irregulares de granito, con una losa alargada rosácea en el pasillo central. Despiece procedimental basado en las fotos: no reproduce losa a losa. |
| Pavimento_presbiterio | Pavimento / Pavimento | estimado | 80 | Presbiterio elevado un peldaño (≈0,15 m) desde la línea de la reja; tarima del altar estimada. |
| Boveda_tramo_1_presbiterio | Bovedas / Bovedas | estimado | 8640 | Cañón con lunetos (forma deducida de las claves estimadas: ≈7,55 m en el eje y ≈6,4 m en los formeros). Decoración pintada de despiece en blanco y ocre-gris; el monograma del medallón no se reproduce (pendiente de lectura). |
| Formeros_tramo_front | Bovedas / Bovedas | estimado | 328 |  |
| Boveda_tramo_2_coro | Bovedas / Bovedas | estimado | 8640 | Cañón con lunetos (forma deducida de las claves estimadas: ≈7,55 m en el eje y ≈6,4 m en los formeros). Decoración pintada de despiece en blanco y ocre-gris; el monograma del medallón no se reproduce (pendiente de lectura). |
| Formeros_tramo_rear | Bovedas / Bovedas | estimado | 328 |  |
| Banda_muro_fachada | Bovedas / Bovedas | estimado | 228 |  |
| Boveda_vaida_presbiterio | Bovedas / Bovedas | estimado | 4484 | Bóveda vaída de sillería con hiladas concéntricas (clave ≈7,6 m). |
| Plafon_pintado | Bovedas / Bovedas | pendiente | 3072 | Plafón circular (Ø≈2,5 m) con ocho escenas pintadas entre nervios verde agua, medallón central y anillo epigráfico latino. Se reproduce la estructura; las escenas y la inscripción quedan PENDIENTES de fotografía con derechos y transcripción. |
| Coro_estructura | Coro / Coro | estimado | 360 | Coro alto de madera oscura, piso a ≈4,25 m (cielo raso a ≈3,8 m). Planta en L con cuerpo volado junto al muro de la sacristía. |
| Coro_canecillos | Coro / Coro | estimado | 144 | Canecillos escalonados de madera bajo la jácena y el cuerpo volado. |
| Coro_balaustrada | Coro / Coro | estimado | 14068 | Antepecho de balaustres torneados con pasamanos moldurado, separación ≈0,13 m. |
| Reja_hierro | Rejeria / Reja | estimado | 11568 | Reja de hierro forjado: balaustres torneados con nudos, pasamanos y remates de lanza y bola. Cotas estimadas sobre el peldaño del presbiterio (parapeto ≈0,58 m, pasamanos ≈2,1 m, remates ≈2,4 m; desde la nave ≈0,7 / 2,25 / 2,55 m). |
| Reja_antepechos | Rejeria / Reja | estimado | 1240 | Antepechos de granito con lápidas inscritas flanqueadas por ménsulas de voluta. Los textos se leen parcialmente en las panorámicas y no se reproducen. |
| Reja_cancela | Rejeria / Reja | estimado | 10048 | Cancela de dos hojas con paneles inferiores de círculos concéntricos, cruz y roleos; crestería con medallón central. |
| Retablo_estructura | Retablo / Retablo | estimado | 2080 | Retablo mayor policromado y dorado de tres calles y ático. Advocación de la imagen titular no identificada en las fuentes consultadas. |
| Retablo_columnas | Retablo / Retablo | estimado | 5488 | Cuatro columnas de fuste liso jaspeado rojo con tercio inferior tallado y capitel corintio dorados. |
| Retablo_talla | Retablo / Retablo | estimado | 4288 | Talla dorada: orejeras de roleos, cartelas del banco (con escudos sin identificar), peanas de las imágenes laterales. |
| Retablo_sagrario | Retablo / Retablo | estimado | 344 | Sagrario central del banco con portezuela y pequeña hornacina de exposición. Detalle de la portezuela no legible en las panorámicas. |
| Retablo_atico | Retablo / Retablo | pendiente | 7928 | Ático semicircular con nubes azuladas, querubines y grupo central (posible Coronación), rematado por resplandor dorado con paloma. Figuras como volúmenes provisionales. |
| Altar_mayor | Altar / Altar | estimado | 72 | Altar adosado al retablo, cubierto con mantel blanco. Frontal no visible. |
| Altar_mesa_celebracion | Altar / Altar | estimado | 60 | Mesa de altar exenta, cara a la nave, con mantel y frontal de encaje. |
| Altar_candeleros | Altar / Altar | estimado | 1600 | Candeleros dorados con velas y cruz de altar. |
| Altar_sillas | Altar / Altar | estimado | 544 | Sillas de madera oscura con respaldo de silueta recortada (tallado). Posición y orientación estimadas. |
| Altares_arcosolios | Altar / Altar | estimado | 72 | Mesas de altar con mantel blanco dentro de los dos arcosolios. |
| Consola_santo | Altar / Altar | estimado | 636 | Ménsula de talla blanca y dorada con querubines y guirnaldas, soporte de la imagen del arcosolio izquierdo. |
| Peana_eccehomo | Altar / Altar | estimado | 24 | Peana de madera oscura sobre el altar del arcosolio derecho. |
| Peana_dolorosa | Altar / Altar | estimado | 424 | Peana troncocónica clara (aspecto de mármol) bajo la Dolorosa, a la derecha del retablo. |
| Ovalos_presbiterio | Altar / Altar | pendiente | 1680 | Dos lienzos ovalados (Sagrado Corazón de Jesús a la izquierda; figura femenina con corazón, probable Inmaculado Corazón de María, a la derecha) en marcos rococó dorados y blancos. El lienzo se representa con un marcador cromático, no es una reproducción. |
| Lampadarios | Altar / Altar | estimado | 2580 | Lampadarios votivos: vasos rojos en urna transparente sobre base de madera (arcosolio izquierdo) y velas eléctricas blancas en gradas (ambos arcosolios). Elemento de uso devocional cambiante. |
| Flores_presbiterio | Altar / Altar | estimado | 2432 | Ramos de flores naturales (variables según el culto). Marcador simplificado. |
| Imagen_Ecce_Homo | Imagineria / Imagineria | pendiente | 588 | Figura de Cristo sentado, con manto pardo rojizo, en el arcosolio derecho. Identificación probable con el Santísimo Ecce-Homo de la Misericordia (talla anónima del siglo XVII según la web de la cofradía) por su iconografía y su lugar preferente; pendiente de confirmación por la cofradía. Volumen provisional abstracto (silueta, escala y colores dominantes); no es una reproducción de la talla. Pendiente de fotogrametría. |
| Imagen_Clemencia | Imagineria / Imagineria | pendiente | 672 | Dolorosa con manto oscuro de galón claro, saya roja y toca blanca, a la derecha del retablo. Identificación probable con Nuestra Señora de la Clemencia (titular desde 2010 según la cofradía); pendiente de confirmación. Volumen provisional abstracto (silueta, escala y colores dominantes); no es una reproducción de la talla. Pendiente de fotogrametría. |
| Imagen_arcosolio_izquierdo | Imagineria / Imagineria | pendiente | 456 | Imagen de santo con hábito oscuro sobre ménsula dorada en el arcosolio izquierdo. Advocación no identificada en las fuentes consultadas. Volumen provisional abstracto (silueta, escala y colores dominantes); no es una reproducción de la talla. Pendiente de fotogrametría. |
| Imagen_titular_retablo | Imagineria / Imagineria | pendiente | 2424 | Imagen mariana de túnica blanca sobre trono de nubes con querubines en la hornacina central. Advocación no confirmada en las fuentes consultadas. Volumen provisional abstracto (silueta, escala y colores dominantes); no es una reproducción de la talla. Pendiente de fotogrametría. |
| Imagen_retablo_izq_baja | Imagineria / Imagineria | pendiente | 504 | Imagen de la calle izquierda, nivel inferior (policromía azul y dorada). Advocación no identificada. Volumen provisional abstracto (silueta, escala y colores dominantes); no es una reproducción de la talla. Pendiente de fotogrametría. |
| Imagen_retablo_izq_alta | Imagineria / Imagineria | pendiente | 504 | Imagen de la calle izquierda, nivel superior. Advocación no identificada. Volumen provisional abstracto (silueta, escala y colores dominantes); no es una reproducción de la talla. Pendiente de fotogrametría. |
| Imagen_retablo_der_baja | Imagineria / Imagineria | pendiente | 504 | Imagen de la calle derecha, nivel inferior (figura con palma). Advocación no identificada. Volumen provisional abstracto (silueta, escala y colores dominantes); no es una reproducción de la talla. Pendiente de fotogrametría. |
| Imagen_retablo_der_alta | Imagineria / Imagineria | pendiente | 504 | Imagen de la calle derecha, nivel superior. Advocación no identificada. Volumen provisional abstracto (silueta, escala y colores dominantes); no es una reproducción de la talla. Pendiente de fotogrametría. |
| Bancos_nave | Mobiliario / Mobiliario | estimado | 11052 | 16 bancos de caoba barnizada en dos filas de ocho; pasillo central de ≈1 m. Las tres primeras filas tienen respaldo de listones; las demás, arquería de arcos lobulados. Geometría instanciada. |
| Escanos_barrocos | Mobiliario / Mobiliario | estimado | 1056 | Dos escaños de respaldo alto con copete de perfil sinuoso y venera central, madera oscura, contra el muro izquierdo. Talla simplificada. |
| Sillon_tallado | Mobiliario / Mobiliario | estimado | 192 | Sillón de brazos con respaldo de copete calado, madera oscura, junto al muro derecho cerca de la reja. |
| Puerta_sacristia | Mobiliario / Mobiliario | estimado | 168 | Puerta de la sacristía: marco adintelado de granito y hoja de cuarterones (2×4) pintada en verde muy oscuro. La sacristía no está documentada y no se modela. |
| Entablado_portada_derecha | Mobiliario / Mobiliario | estimado | 456 | Gran cierre de madera de cuarterones (dos hojas de 2×6 tableros) que cubre por dentro la portada derecha (eje x = 1,49 según model.js), bajo el coro. |
| Tirante_forja | Mobiliario / Mobiliario | estimado | 24 | Varilla de hierro entre el muro derecho y el entablado (función de retenida; estimada). |
| Puerta_portada_izquierda | Mobiliario / Mobiliario | estimado | 108 | Puerta de la portada izquierda (eje x = −1,49 según model.js), dos hojas oscuras con herrajes, en hueco adintelado con peldaños. |
| Altavoces | Mobiliario / Mobiliario | estimado | 36 | Altavoces de columna blancos (megafonía) junto al arco triunfal y en la pilastra intermedia izquierda. |
| Lapidas | Decoracion / Decoracion | estimado | 72 | Lápida a la izquierda de la puerta de la sacristía: texto conmemorativo de una reedificación y adorno del templo en 1824 bajo el patronato de la familia Bermúdez de Castro (lectura parcial). Lápida a la derecha de la puerta: relación de títulos y jurisdicciones del patrono (lectura parcial). Lápida del muro izquierdo: restauraciones del templo en el siglo XX bajo el patronato de los Bermúdez de Castro (lectura parcial). Los textos se señalan con trazos neutros ilegibles. |
| Cruces_forja | Decoracion / Decoracion | estimado | 1176 | Catorce cruces potenzadas de forja dispuestas en hilera a ≈2,8 m (8 en el muro derecho, 6 en el izquierdo): probable Vía Crucis. Dibujo de los brazos simplificado. |
| Cuadro_Divina_Misericordia | Decoracion / Decoracion | estimado | 60 | Lienzo devocional moderno de Jesús de la Divina Misericordia con la leyenda «Jesús en ti confío», con marco dorado fino. Marcador cromático, no reproducción. |
| Aplique_forja_1 | Iluminacion / Iluminacion | estimado | 996 | Aplique de forja con brazos y portavelas eléctricos, sobre la pilastra del arco fajón. |
| Aplique_forja_2 | Iluminacion / Iluminacion | estimado | 996 | Aplique de forja con brazos y portavelas eléctricos, sobre la pilastra del arco fajón. |
| Punto_sacristia | ElementosInteractivos / Interactivos | preparado | 0 | Acceso a la sacristía (inventario, ornamentos) — pendiente de documentación. |
| Punto_portada | ElementosInteractivos / Interactivos | preparado | 0 | Entrada de fieles y salida procesional. |
| Punto_culto-altar | ElementosInteractivos / Interactivos | preparado | 0 | Celebrante ante la mesa de altar (cultos). |
| Punto_flores-altar | ElementosInteractivos / Interactivos | preparado | 0 | Ofrendas florales sobre el altar. |
| Punto_flores-dolorosa | ElementosInteractivos / Interactivos | preparado | 0 | Flores ante la Dolorosa (probable Nuestra Señora de la Clemencia). |
| Punto_velas-izq | ElementosInteractivos / Interactivos | preparado | 0 | Lampadario de vasos rojos (velas votivas). |
| Punto_velas-der | ElementosInteractivos / Interactivos | preparado | 0 | Lampadario de velas eléctricas. |
| Punto_iluminacion | ElementosInteractivos / Interactivos | preparado | 0 | Cuadro de luces (posición supuesta, no documentada). |
| Punto_cancela-reja | ElementosInteractivos / Interactivos | preparado | 0 | Apertura de la cancela de la reja. |
| Punto_coro | ElementosInteractivos / Interactivos | preparado | 0 | Coro alto (cantores, música). Acceso no documentado. |
<!-- /fichas -->
