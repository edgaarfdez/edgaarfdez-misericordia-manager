# Validación de Cimientos

Compilación de 14217ab. Node 24.24.0, Linux, Chromium headless y SwiftShader. Se usaron el mismo lock y la misma versión de compilador. El SHA-256 del HTML 0.39.0 recompilado coincide con el de la rama de Claude. El de Cimientos es `ca096bfc6466198cef62dacbfa0a9326408cd988c9b64b075f76691016fc59df`. El tamaño pasa de 28,7 a 28,7 MiB redondeados. El menú pasa de 97 a 99 KiB según build.mjs.

## Pruebas ejecutadas

| Prueba | Resultado |
|---|---|
| npm test | 169 + 21 superadas, sin fallos ni omisiones. Incluye contratos históricos, gestión, cuotas, 52 semanas, portadores, citas, backup, 24 h de circulación, iluminación, animación y geometría |
| node --test audit/cimientos391.test.mjs | 4 de 4. Las tres primeras también están en la ejecución de npm test. La cuarta, de trayectoria, se añadió durante esa ejecución |
| npm run test:urbano | 10 de 10. En la clasificación de inmuebles autorizados hubo 682 correctos, 15 leves y uno pendiente de revisión manual |
| npm run test:viario | Superada después de corregir el arnés. 29.321 caras viales y barrido de ida de 234,71 m y vuelta de 233,38 m sin contactos |
| modules/capilla-interior/test/patrimonio.test.mjs | 6 de 6 |
| personajes/02-viveiro-humano, node --test pruebas/motor.test.mjs | 13 de 13 desde su directorio |
| node audit/ruta391.mjs HTML | Completó el recorrido, descargó y leyó el JSON y comprobó igualdad de la partida al recibir pagehide. Reloj controlado y dibujo suprimido, solo integración |
| audit/atlas_test.py | 64 fichas del HTML histórico 0.12.0 recuperado. El cruce del atlas vigente con el juego se comprueba por separado en intercambio391 |
| Intercambio | 64 celdas, 752 claves, 727 huellas base, 352 vías y 11 entradas de manifiesto |

La prueba de 48 horas avanza 2.880 veces el reloj urbano, serializa y verifica el estado cada hora y contrasta saldo, grupos, cita finalizada y ejecuciones con un salto equivalente. Es una prueba de simulación y persistencia. No imita dos días de GPU, tráfico y vecinos en tiempo real.

Incidencias del entorno. En el árbol parcial de referencia faltaban tres modelos binarios, con dos fallos en retablo35. Restaurados los tres desde la misma base, pasaron los tres casos de ese archivo. La batería de personajes busca su catálogo respecto al directorio actual. Se corrigió el directorio de trabajo. Se instaló Shapely para el viario. La validación experimental se ejecutó con los modelos presentes.

## Por qué cambian los arneses

La huella de store.js quedó desactualizada al separar la lectura del respaldo de la actualización de la versión esperada. Antes de cambiar la huella se comprobó principal corrupto, respaldo válido, nuevo guardado y conflicto entre pestañas. Se añadieron casos de ambas copias dañadas. Se conserva el bloqueo de escrituras concurrentes.

La prueba paso14 usaba base() como una malla cuando ahora devuelve un generador. Al agotarlo se observaron 22 contactos en el modelo histórico con cota plana, entre ellos un muro bajo el tablero a Z 483,44. El juego coloca el paso a transitable(x,z).y + 0,93. El barrido ahora usa esa rasante, las anclas del puente y las mallas hijas. Incluye la Porta actual además del arco antiguo. En ambos sentidos el paso mide 1,2 × 2,4 m en planta y 1,35 m de altura. En la Porta hubo 14 candidatos del cuadrado de giro cuya separación frente al disco de radio √(1,2² + 2,4²) / 2 se demostró por proyección. Los contactos tangentes siguen contando. La prueba exige cero contactos y verifica separación, tangencia e intersección.

## Comparativa de ingeniería

Prueba de CPU en Chromium con el arnés del proyecto. Alto, 800 × 480, semilla 351993. Tres pasadas de 300 cuadros forzados en línea recta del origen a Carlos V, sin dibujar en WebGL. Es una prueba de estrés diferente de la ruta isométrica guiada. Se comprueba también el cambio de perspectiva y la disponibilidad de la tercera persona. Los tiempos incluyen la competencia con otros procesos y no permiten atribuir causalidad. En las dos ejecuciones completas se registraron cero errores de página y tercera persona disponible.

| Medida | 0.39.0-alpha.1 | 0.39.1 experimental |
|---|---:|---:|
| Abrir HTML, esperar mundo y entrar desde el arnés | 42,294 s | 92,421 s |
| Media por pasada, ms CPU por cuadro | 26,90 / 22,65 / 24,92 | 25,41 / 21,36 / 47,44 |
| P95 por pasada, ms | 88,6 / 57,4 / 76,5 | 73,0 / 59,8 / 180,5 |
| Llamadas medias por cuadro | 96 / 98 / 97 | 96 / 98 / 96 |
| Miles de triángulos por cuadro | 223 / 238 / 246 | 224 / 236 / 234 |
| Heap JS tras GC, MiB | 459,3 / 474,2 / 468,4 | 446,2 / 473,3 / 458,3 |
| Geometrías residentes | 310 / 324 / 330 | 311 / 323 / 327 |
| Texturas residentes | 54 / 54 / 54 | 54 / 54 / 59 |

El arranque observado fue más lento y el tercer recorrido empeoró. Se necesitan pasadas aisladas en el mismo hardware para estimar la regresión. Las geometrías y texturas aumentan. Tres ciclos no permiten separar cachés y fugas. Otras dos ejecuciones concurrentes terminaron con Target crashed durante la espera del mundo y la captura. No se convirtieron en promedios. No hay medición directa de VRAM.

Microprueba de selección de tramos, dos implementaciones en el mismo proceso Node, siete series alternadas de 1.000 consultas sobre 1.640 cajas y comprobación de igualdad del total seleccionado. Cámara fija, mediana 52,58 → 0,21 ms por mil consultas. Cámara móvil, 48,65 → 52,74 ms. El beneficio se limita a matrices repetidas. La microprueba no mide la velocidad del motor completo.

Para repetir se necesita Playwright accesible desde Node, la variable CHROME si el navegador no se encuentra automáticamente y, para los scripts Python, NumPy, Shapely y Playwright. No usar la variable GPU con el arnés sin adaptador real. Ejecutar por separado.

```sh
node audit/comparar391.mjs Misericordia-0391.html resultado
node audit/comparar391.mjs Misericordia-0391.html vista --vistas
node audit/sectores391.mjs ../fuentes-0390 .
node audit/ruta391.mjs Misericordia-0391.html
npm run test:grafico -- Misericordia-0391.html
python mapa_test.py Misericordia-0391.html
```
