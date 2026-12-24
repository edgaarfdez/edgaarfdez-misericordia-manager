# Entrega para Astra · Clemencia procesional, versión 5
**No integrar hasta que Edgar la apruebe.** Los GLB privados llevan color derivado de fotografías: no subirlos al repositorio público.

| Archivo | Triángulos | Materiales | Llamadas de dibujo | Texturas |
|---|---|---|---|---|
| LOD0 | 106.224 | 10 | 16 | hasta 2048 |
| LOD1 | 33.265 | 10 | 16 | hasta 1024 |
| LOD2 | 17.965 | 10 | 16 | hasta 512 |
| Máxima calidad | 665.355 | 21 | 37 | hasta 2048, con corona |

- Metros, eje Y arriba, mismo origen, escala y orientación que `02-clemencia-rostro`.
- Sustituye a Talla, Toca_y_Pechera, Corona y Aro_de_Estrellas. Se mantienen Saya, Manto, Panuelo y Rosario.
- Los LOD no llevan corona: colgar `corona-clemencia-LODn.glb` de `ANCLA_CORONA`, sin desplazamiento ni giro.
- El manto de altar roza el tocado: en los renders se abrió un 17 % por encima de 1 m.
- Oro, ojos y lágrimas necesitan mapa de entorno. Las lágrimas usan KHR_materials_transmission; sin soporte, mezcla alfa.
- No recalcular las normales de LOD1 y LOD2. Sin compresión Draco, Meshopt ni KTX2.
- **Falta fusionar:** la decisión de Edgar es montar este rostro sobre la vestimenta procesional del 23-12 (manto, saya y corazón). Ese paquete no está en el repositorio ni en este trabajo. Esta entrega cubre cabeza, tocado, pechera y manos.
