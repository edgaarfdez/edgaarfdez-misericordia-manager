# Núcleo estable · rama técnica de Viveiro

Base recuperable `c0fb7fe65678bb6708bc61a2de07151e2b5c566a` (Punto Cero y Rescate 0.44, paquete 0.39.4-alpha.1). Se integraron selectivamente mejoras de `aa20b95` y `98716ab`. La numeración se conserva. El HTML histórico de la raíz sigue en su estado anterior. Generar el de esta rama con `npm ci` y `node build.mjs NucleoEstable.html`.

## Cambios que conviene vigilar

- `rescate44/retratos44.js`, `mise41/avatar/humanos.js`, `vecinos35.mjs`, `store.js`, `start.js`. Los retratos y las promesas quedan fuera de la partida. Se conserva el último texto validado para el respaldo y se detecta el cambio de otra pestaña. Se actualiza la firma de store.js en integracion29 junto a pruebas de conflicto, cuota y recuperación.
- `rutas32.mjs`, `suelo3612.mjs`, `vecinos35.mjs`. Cola reutilizable de A*, cierres propagados con referencias débiles y reorientación a pie sin trasladar la posición de golpe. Los cierres y los controles de cada pisada siguen activos.
- `trafico35.mjs`, `conducir/coche41.mjs`, `paseo32.js`. Los vehículos dentro de un corte pueden evacuar. Se reinicia la señal al cambiar de vía. La búsqueda de aparcamiento reutiliza muestras y tangentes de carril. El suelo y los ocupantes se comprueban en cada búsqueda.
- `urban.js`, `fluido/sectores.js`, `grafico/rejilla.mjs`, `mise41/colision.js`. El ajuste al terreno, los materiales y las UV de mallas grandes se reanudan entre fotogramas. Se anticipa una manzana con hasta 0,85 ms de margen. La cobertura tiene prioridad, el refinamiento recibe hasta 2,4 ms como presupuesto blando y la reserva reutiliza geometrías. Las cuatro luces por celda y los bloques de colisión se actualizan sin reconstruir todo el índice.
- `mundo393/libre.js`, `salas.js`, `proximidad.mjs`. Índice de puertas, agrupación selectiva de elementos fijos, cancelación de la precarga y comprobación del acceso al completar el cambio.

## Integración de Claude

Objetivos por vista en Alto. Mantener el presupuesto anterior de 300 llamadas y 1,3 M de triángulos a pie o 1,5 M en panorámica, incluyendo sombras y reflejos. El objetivo inicial son 16,67 ms por fotograma. 8,33 ms requieren equipo y pantalla compatibles. Estas cifras son criterios de revisión.

| Recurso | Condición de entrada propuesta |
|---|---|
| Geometría | Tres LOD. Personaje 12 000 / 4 000 / 800 triángulos, coche 25 000 / 8 000 / 1 500, mobiliario 2 000 / 600 / 100. Fachadas por manzana con colisión simplificada separada. |
| Material y textura | Hasta 3 materiales por fachada corriente. Atlas compartidos de 1 024 o 2 048 px con mipmaps. Revisar cualquier 4K. Máximo 1 MB de subidas por fotograma en reposo. |
| Luces y sombras | Reutilizar la rejilla de 8 m, cuatro contribuciones por celda. Una luz principal con sombra. Invalidar la caché al cambiar geometría, luz o emisores móviles. |
| Animación y simulación | 1,5 ms de dibujo de ciudadanos y coches, 3 ms de simulación. Compartir clips y limitar frecuencia a distancia, conservando agenda y colisión. Repetir con 172/60 y estrés 240/110 como censo y objetivo de tráfico. |
| Memoria | Revisar al superar 800 MB de heap JS, 30 bloques de colisión o crecimiento sostenido después de GC. Medir aparte GPU y texturas. En Alto, 20 variantes de sector en reserva. |

Instanciar lo repetido y fusionar solo superficies opacas fijas con material y visibilidad compatibles. Conservar pivotes, identificadores, alturas, puertas móviles y límites de recorte. No cambiar oclusión, resolución adaptativa, texturas o sombras para hacer pasar una prueba. La oclusión avanzada y la compresión adicional quedan por validar en GPU.

## Pruebas y recuperación

Con Node moderno, Playwright y Chromium disponibles, indicar la ruta del ejecutable en CHROME si hace falta. Para los ensayos de navegador, instalar Playwright sin cambiar el manifiesto con `npm install --no-save --package-lock=false playwright`. Usar ventanas de prueba independientes.

```sh
npm test
npm run test:nucleo
npm run test:jornadas
node ia394/regresion.mjs ia.json
node audit/nucleo/partida.mjs NucleoEstable.html partida.json
node audit/hiper/ciudad.mjs Anterior.html NucleoEstable.html atlas
node audit/hiper/visual.mjs Anterior.html NucleoEstable.html vistas
node audit/nucleo/aparcar.mjs aparcar.json
node audit/nucleo/rutas.mjs rutas.json
node audit/hiper/real.mjs NucleoEstable.html gpu.json 90 2
```

Para comparar CPU, ejecutar `node audit/hiper/cpu.mjs ARCHIVO.html DIRECTORIO/run1.json` tres veces por versión, con run1, run2 y run3 en carpetas separadas por versión. Ejecutar `node audit/nucleo/comparar.mjs antes despues`. El reloj está controlado y WebGL omite el dibujo. El medidor real usa intervalos entre fotogramas con la ventana visible y rechaza los FPS de renderizado por software. Exige 100 y 1 000 muestras para los dos mínimos. Las pruebas de aparcamiento aíslan la búsqueda con suelo plano y cerrado. Para comparar, pasar el JSON de referencia como segundo argumento.

Recuperación sin cambiar la rama actual ni borrar partidas, desde un clon del repositorio completo con el commit base disponible.

```sh
git worktree add --detach ../viveiro-anterior c0fb7fe65678bb6708bc61a2de07151e2b5c566a
cd ../viveiro-anterior
npm ci
node build.mjs Anterior.html
```

Conservar el HTML anterior y su perfil. Al abrir un archivo local con otra ruta, el navegador puede usar otro almacén. Probar en un perfil temporal antes de usar una partida habitual.

## Repositorio

Imprescindibles los módulos de ejecución, binarios del empaquetador, atlas y colisiones. Reutilizables las pruebas, LOD y fuentes de arte. Históricos los informes y exportaciones de versiones anteriores. Hay 193 grupos de archivos con contenido repetido en la base, entre ellos rostros compartidos entre el visor y la carpeta de modelos. Los duplicados de exportación son candidatos a revisión, las referencias de herramientas externas quedan por confirmar. El histórico, maestros, fotos y otros archivos ajenos al empaquetado ocupan disco sin añadir trabajo a cada fotograma. No se ha eliminado ningún archivo ni dependencia.
