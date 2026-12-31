# Pruebas de interfaz · 31 de diciembre de 2026

## Comprobaciones

- 49 de 49 pruebas seleccionadas de Node superadas. Se ejecutaron los grupos de mundo393, guardado del museo, guardado3611, gestion37, test y vertical. Al probar los interiores directamente en Node se registraron avisos de extensión .bin en humanos41.bin. En el HTML los binarios se sirven mediante el empaquetador.
- 30 de 30 comprobaciones en Chromium. Se verificaron nueva partida, preferencias, pausa, reanudación, perfil, desplazamiento, inventarios, continuidad entre vistas y persistencia tras recargar. Sin errores de página o consola en los recorridos controlados.
- Se comprobó la recuperación de una partida 0.46 y la importación de una copia JSON de esa versión en un perfil temporal vacío. Ambas conservaron la compra de ornamentación floral. La copia mantuvo el asiento de −90 €.
- Se probaron búsqueda de «tunica» sin acento, inexistencia de resultados, categoría, orden, cancelación sin cargo y compra de un farol por 120 €. Se comprobó el encargo de una túnica por 85 € sin entrega anticipada y la compra de ocho por 340 € con su propio contador.
- Se situó al personaje junto al supermercado a mediodía para aislar el recorrido. Con teclado y ratón se entró, se abrió el mostrador y se compró agua. El saldo personal pasó de 85 a 84 €, las existencias de 6 a 5 y la mochila de 2 a 3. Se salió a la calle, se caminó y se comprobó la persistencia tras recargar.
- El catálogo se comprobó a 1024 × 600, 800 × 600, 390 × 844, 844 × 390 y 1440 × 900. También se abrió el HTML autónomo sin parámetros de diagnóstico a 960 × 540 hasta seleccionar el farol.
- El visor contiene 50 comparaciones y una confirmación nueva a 1280 × 720. Se validó la decodificación de las 101 capturas. Se usó un reloj controlado, omitiendo dibujos intermedios de WebGL y solicitando un fotograma al cambiar de escena. Hay diferencias en el estado de carga de la ciudad y la iluminación. No se cubren todas las situaciones emergentes ni todas las combinaciones de partidas históricas.

## Coste de abrir y cerrar un panel

Milisegundos en Chromium sobre macOS a 1280 × 720, con movimiento reducido y perfil bajo. Cuatro recorridos de 100 ciclos por panel y versión, tras 10 de calentamiento. Se informa la mediana de los cuatro valores obtenidos para cada percentil. Se fuerza el cálculo de disposición y se excluyen el dibujo del mundo, la composición de pantalla y la decodificación asíncrona de imágenes.

| Vista | Antes p50 | Ahora p50 | Antes p95 | Ahora p95 |
|---|---:|---:|---:|---:|
| Cofradía | 1,90 | 1,15 | 2,35 | 1,55 |
| Economía | 1,70 | 1,00 | 2,00 | 1,25 |
| Calendario | 1,60 | 1,00 | 2,10 | 1,30 |
| Patrimonio | 1,50 | 0,90 | 1,80 | 1,10 |
| Mercado | 1,50 | 1,40 | 1,85 | 2,05 |

Durante la tercera ronda coincidió otra prueba de navegador. Se ha conservado esa medida. El p95 de Cofradía llegó a 24,9 ms en esa pasada. El p95 del mercado ilustrado subió 0,20 ms en el agregado. No se ha medido la GPU física ni probado Windows. No se pueden inferir los FPS del juego.

El archivo entregado ocupa 92.743.191 bytes. El HTML 0.46 de comparación ocupa 92.411.722 bytes. La diferencia es de 331.469 bytes (+0,36 %). Respecto de la recompilación local sin la intervención (92.312.850 bytes), son 430.341 bytes adicionales. Los bloques de arte siguen formando parte del peso de descarga. No se añaden dependencias de ejecución.

Para la compilación local se usó esbuild 0.25.12 en vez del 0.25.11 fijado en el repositorio. Se reutilizaron los bloques públicos del HTML 0.46 local, incluido el bloque de humanos ya empaquetado. Antes de intervenir, se cotejó el código del mundo descomprimido con la recompilación de referencia y coincidió. La rama mantiene las comprobaciones normales del compilador, sin alterar el bloqueo de versiones.
