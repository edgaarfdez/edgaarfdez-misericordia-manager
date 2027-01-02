# Mercado, encargos y comercios · interfaz 0.50

Base comprobada `b553d1d`. La interfaz de Claude se conserva. Se aprovechan doce imágenes de producto de `astra2/interfaz-nueva-generacion` sin fusionar sus adaptadores de 0.46.

## Cómo probar

Con las dependencias del bloqueo instaladas, ejecutar `node build.mjs Tienda.html --publico`. Abrir **Tienda.html**. La compilación histórica Misericordia.html de la raíz es anterior a este cambio.

- En Gestión, pulsar P y entrar en Patrimonio → Mercado o Encargos. El saldo disponible excluye el dinero reservado. Cada encargo pendiente ocupa una plaza hasta la recepción. El importe se carga al recibir el bien. El mercado cobra al confirmar.
- En Tesorería → Taller y fondos, adquirir ocho túnicas. El lote se refleja en el vestuario, por separado del inventario de bienes. Máximo de ocho lotes.
- Consultar productos desde el menú de un comercio o entrar a pie y usar el mostrador. Fuera del local la confirmación solicita el desplazamiento. El pago se valida al llegar. I abre el inventario.
- Escape cierra la ficha sin comprar. La disponibilidad se comprueba de nuevo en el dominio. Si no se puede guardar en el mostrador, se revierten los cambios de dinero, existencias, ventas, mochila, actividad y despensa.

## Recursos

El empaquetador inserta cada WebP una sola vez. Las fichas y la mochila comparten los datos de imagen. El directorio es `tienda50/arte/`. Se comprobaron transparencia y correspondencia en los quince recursos sobre fondo claro y oscuro. La columna anterior describe la representación en 0.50.

|Artículo|Categoría|Anterior|WebP|Procedencia y estado|
|---|---|---|---|---|
|Cirios|Iluminación|Texto|candles|Astra · ilustración genérica|
|Túnica|Vestuario|Texto|robe|Museo · provisional|
|Farol|Iluminación|Texto|lantern|Museo · provisional|
|Ornamentación floral|Ornamentación|Texto|flowers|Astra · ilustración genérica|
|Lote de ocho túnicas|Vestuario|Texto|tunicas8|Museo · provisional|
|Agua|Bebidas|Icono o texto|agua|Astra · terminado|
|Pan|Alimentos|Icono o texto|pan|Astra · terminado|
|Café|Bebidas|Icono o texto|cafe|Astra · terminado|
|Bocadillo|Alimentos|Icono o texto|bocadillo|Astra · terminado|
|Jabón|Cuidado|Icono o texto|jabon|Astra · terminado|
|Revista|Lectura|Icono o texto|revista|Astra · terminado|
|Menú|Alimentos|Icono o texto|menu|Astra · terminado|
|Provisiones|Despensa|Icono o texto|provisiones|Astra · terminado|
|Entrada|Cine|Icono o texto|entrada|Astra · terminado|
|Taller|Formación|Icono o texto|taller|Astra · terminado|

Las tres láminas del museo se renderizaron con Three.js desde la copia pública de museo46/patrimonio46.bin. Se utilizó el farol de escolta y la prenda del penitente sin el capirote. No se modificaron los modelos. Para validar su fidelidad se necesitan vistas frontal y lateral del farol completo y de la túnica con cíngulo, botones y puños. Los cirios y la ornamentación representan suministros genéricos.

## Regresión

Ejecutar `node --test mundo393/*.test.mjs interfaz50/prueba/cola.test.mjs audit/gestion37.test.mjs audit/guardado3611.test.mjs audit/fluidez39.test.mjs viva/marcha.test.mjs test.mjs` y `node interfaz50/prueba/jugar.mjs Tienda.html`.

65 pruebas específicas superadas. La prueba general durante el desarrollo obtuvo 109/112, igual que la base sin cambios. Fallaron selección, puesta en cola y ruta de saludo a un vecino. La compra de pan en un local sí pasó. Se comprobó el rechazo de escritura en la compra al contado y en la prueba de cafetería. Se recargó el HTML con dos compras, un encargo y un lote. No se midió en GPU física.
