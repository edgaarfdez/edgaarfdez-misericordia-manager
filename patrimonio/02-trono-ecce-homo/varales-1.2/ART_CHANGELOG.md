# Cambios

## 1.2 · 24-12-2026

- Varales: ancho de 0,23 a 0,13 m. Estimado sobre `img/galeria/ecce-homo-paso.jpg` de la web de la Cofradía (grosor de la cara superior frente a la separación entre varales). No es una medida tomada en el trono real.
- Ejes de los varales, alto, largo y anclajes de portadores sin cambios.
- Bastidor metálico alargado de ±1,02 a ±1,075 m para que siga unido a los varales exteriores.
- Actualizados LOD0-2, colisiones, maestro de andas y `trono-edicion.blend`. Los modelos 1.1 siguen en el commit 390afdf.

## 1.1 · 23-12-2026

Indicado por el responsable:

- Varales forrados y acolchados, totalmente negros. Se quitan la cara superior marrón y los remates metálicos de las puntas.
- Varales 5 cm más altos: de 0,20 a 0,25 m. Crecen hacia abajo; el trono no se mueve respecto a ellos.
- Eliminadas las cuatro ruedas, sus patas y sus colisiones.

Consecuencias para la integración:

- El origen pasa a la cara inferior de los varales. Para llevarlo al hombro, subir 1,45 m (antes, 1,00 m).
- Los 70 anclajes de portador ya van también dentro de los GLB y del `.blend`; en la 1.0 solo se habían actualizado en `anclajes.json`.
- Los GLB de esta rama se generan enteros con cartelas propias, relieve incluido.

## 1.0 · 22-12-2026

- Primera reconstrucción completa, configuración 2026.
- Ciclos de corrección contra foto: ángeles, forma de hojas y volutas, tono del oro, remates de esquina, greca del moldurón, candelabros, fractura de la columna y flores.
- Corregida la orientación de caras, detectada al probar en three.js.
