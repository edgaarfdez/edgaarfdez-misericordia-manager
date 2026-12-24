# Siguientes pasos

1. **Medir en más equipos**: un PC con gráfica media, uno modesto y un móvil.
2. **Unir Viveiro Humano** y repetir mediciones. Sus 373 animaciones y 41 rostros no están en esta rama.
3. **Separar los modelos del HTML.** Pesa 32,9 MB (15,3 MB comprimido); el retablo solo son 7,7 MB. Propuesta: conservar el HTML autónomo y añadir una distribución en carpeta con GLB Meshopt y KTX2 bajo demanda. La carpeta necesita un servidor, aunque sea local. Requiere decisión de Edgar.
4. **Quitar datos repetidos**: `viario20.json` entra dos veces en el HTML, 1 MB.
5. **Animaciones por familias**: cargar solo las necesarias y soltarlas al no usarse. `Biblioteca.talla()` ya admite familias.
6. **Pasada previa de profundidad**, solo si una gráfica de PC demuestra que compensa.
7. **Transición gradual entre niveles de detalle.** Hoy hay histéresis y el tono ya no salta, pero la forma cambia en un fotograma.
