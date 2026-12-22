# Entrega a Astra · integración

No se ha tocado el código del juego, las pruebas ni los recursos anteriores. Lo que sigue son propuestas.

## Convenciones

- Metros, escala real: **usar escala 1**. El valor 0,92 que `patrimonio.js` aplica al Ecce-Homo ya no procede.
- glTF con Y hacia arriba y frente hacia +Z. Origen a nivel de suelo o de apoyo.
- Los nodos raíz llevan nombre estable y datos `extras` con patrimonio, autoría, estado y nivel. En LOD1 y LOD2 los nombres terminan en `_LOD1` y `_LOD2`.

## Colocación

Coordenadas glTF relativas al origen del retablo, que está en el eje de la capilla, en el plano del muro y a nivel del suelo del presbiterio.

| Pieza | x | y | z | Giro en Y |
|---|---|---|---|---|
| `retablo`, `retablo-imagineria`, `altar` | 0 | 0 | 0 | 0° |
| `peana-clemencia` | 2,25 | 0 | 1,95 | −20° |
| `clemencia` | 2,25 | 0,965 | 1,95 | −20° |
| `peana-ecce-homo` | 2,62 | 0,92 | 3,75 | −55° |
| `ecce-homo` | 2,62 | 1,36 | 3,75 | −55° |

Para el retablo se propone el origen actual del módulo, `[0, 0.15, -5.3]`. El Ecce-Homo va en su arcosolio: ajustar x y z al hueco que ya existe en el juego.

## Cambios necesarios en el código de Astra

1. **Registro.** El retablo pasa a ser dos archivos para respetar el máximo de 140.000 triángulos por pieza. `altar` y las dos peanas son piezas nuevas.
2. **Elementos sustituidos.** Ocultar el altar, los candeleros y la peana provisionales de `presbiterio.js`, además de los nodos `replaces` actuales.
3. **`audit/retablo35.test.mjs`.** Hay que actualizar:
   - las huellas, que están en `docs/SHA1SUMS`;
   - la comprobación de texturas PNG, porque ahora casi todas son JPEG;
   - el límite inferior de la caja del retablo: empieza a 0,947 m, sobre la mesa del altar.
4. **Materiales.** Respetar `doubleSided`. Si se fuerza una sola cara desaparecen escudos, óvalos y flecos.
5. **Color por vértice.** `COLOR_0` contiene policromía y oclusión ambiental: mantener `vertexColors`.
6. **Extensiones.** Los LOD usan `KHR_mesh_quantization`, que `GLTFLoader` admite sin añadir nada. Draco aparece solo en los maestros.

## Niveles de detalle

Distancias de partida, por ajustar en el juego: LOD0 hasta 7 m, LOD1 de 7 a 16 m, LOD2 desde 16 m. En móvil, empezar en LOD1.

Conjunto completo en three.js: LOD0, 604.370 triángulos y 108 llamadas de dibujo; LOD1, 236.974 y 107; LOD2, 83.501 y 107. Las llamadas apenas bajan con la distancia. Si pesan en móvil, puedo preparar un LOD2 con atlas de materiales.

## Piezas separables

- Ecce-Homo: `Talla`, `Perizoma`, `Cordones`, `Potencias`, `Columna`.
- Clemencia: `Talla`, `Saya`, `Manto`, `Toca_y_Pechera`, `Corona`, `Aro_de_Estrellas`, `Corazon_y_Punal`, `Panuelo`, `Rosario`.
- Altar: `Mesa_del_Retablo`, `Altar_Exento`, `Cruz`, `Candeleros_Laton`, `Candeleros_Plata`, `Retablito_Izquierdo`, `Retablito_Derecho`, `Lampara`, `Atril_Aguila`.

Bajo la saya no hay cuerpo modelado: al retirarla se verá el hueco del candelero. No se entregan mallas de colisión; basta una caja por altar y por peana.
