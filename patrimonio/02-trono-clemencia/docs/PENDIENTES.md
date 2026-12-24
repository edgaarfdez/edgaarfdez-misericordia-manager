# Pendiente de verificar

## Diferencias que siguen viéndose frente a la foto

- Los cirios de las filas traseras quedan algo más bajos que en la foto frontal.
- El acanto original es más fluido y variado que el modelado, sobre todo en las volutas pequeñas.
- La masa floral de las esquinas es más irregular en la realidad.

## Datos que faltan

Por orden de lo que más mejoraría el modelo.

1. **Una medida real.** El ancho del frente de la canastilla basta para corregir la escala completa.
2. **Trasera.** En el vídeo de 2023 se ve oscura bajo el manto. Se ha dejado lisa y negra; no se ha inventado ornamentación.
3. **Emblema de los escudos laterales.** No se lee en ninguna imagen. El óvalo está liso.
4. **Dibujo del friso lateral.** Repite el módulo del frente. Hace falta una foto de cerca de un costado.
5. **Llamador.** Se ve su posición, pero no las figuras.
6. **Número de candeleros.** Se compraron 40 en 2011; en 2026 se cuentan unos 24. Falta confirmar si el resto se conserva.
7. **Peana de la Virgen** y peana de la Magdalena, casi ocultas por cirios y flores.
8. **Unión de los varales con la mesa** y posible travesaño. No se ha inventado estructura.
9. **Altura de la Virgen.** En la foto frontal parece algo mayor respecto al trono que en el vídeo lateral. Puede que el modelo de 1,60 m a la coronilla se quede corto.
10. **Rasgos de la imagen de plata.** Mide unos 20 cm y solo se distingue la silueta.
11. **Número y colocación de los portadores.** En 2011 se pedían 50. El reparto de los nodos `PORTADOR_*` es una propuesta.

## Limitaciones técnicas

- No se ha probado en el juego ni se han medido FPS.
- El atlas es de 8192 px. El detalle del grano y del cincelado fino es propio, no está copiado de la foto.
- El maestro GLB usa el color a 4096 px para no pasar de 50 MB por archivo; el `.blend` usa los 8192.
- El validador glTF da 0 errores. Avisa de tangentes no incluidas, que el motor calcula al cargar.
