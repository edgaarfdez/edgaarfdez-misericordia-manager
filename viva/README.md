# Semana Santa Viva · 0.39.2-alpha.1

## Primera salida

1. Abre el HTML descargado en Chrome o Chromium con WebGL 2 y almacenamiento local. Entra en «Nueva partida» y pulsa «Organizar procesión». En una partida abierta usa «Procesiones».
2. Conserva la práctica de 248 m para familiarizarte con los mandos. Para el recorrido largo elige «Viveiro · dos pasos» y 8 portadores por turno y paso. Revisa hora, acompañantes, separación y banda. Al aumentar a 12 comprueba antes las túnicas disponibles.
3. Pulsa «Asignar participantes». Desplázate por el panel para revisar el responsable, los dos turnos, alturas y suplentes. Ajusta las plazas y pulsa «Concentrar e iniciar». Si eliges otra semana, guarda la convocatoria y vuelve a Procesiones en esa semana. Solo puede quedar una procesión reservada.
4. Prueba «Tras el paso» para seguir la formación o la vista de gestión para vigilar el conjunto. Acelera hasta ×12 para acortar el trayecto. Atiende las paradas, sustituye las bajas y da descanso a la cuadrilla con «Relevar». Para continuar tras una parada normal pulsa «Reanudar».
5. En la llegada pulsa «Finalizar y guardar». Revisa la última salida, caja, satisfacción y conservación. Usa el mismo archivo, ubicación y perfil de navegador para conservar el acceso al guardado local. La navegación privada puede borrarlo.

## Recorridos de la simulación

El trazado proviene de `sectores/itinerario.json`. El recorrido completo divide la línea del juego en siete tramos operativos. Las dos prácticas son recorridos parciales de ida y vuelta. El atlas mantiene los 64 polígonos y añade metros aproximados por celda en `semana_santa_viva_m`. No se han modificado edificios, relieve ni modelos de patrimonio.

| Recorrido | Metros aproximados en el atlas | Cuadrículas |
| --- | ---: | --- |
| Capilla | 248,3 | C1, C2 |
| Puente | 672,3 | C1, C2, D2, D3, D4 |
| Viveiro | 1.347,4 | C1, C2, D2, D3, D4, D6, E4, E5, E6 |

[Programa de Semana Santa de Viveiro de 2026](https://www.semanasantaviveiro.com/pdf/2026/librodeactos/librodemano26.pdf#page=11) como referencia para la capilla y los pasos. Los cortes de tramo, distancias, horarios elegibles, formación, turnos, identidades, importes y actividades programables son simulaciones. Las andas son provisionales y no incorporan imágenes religiosas. Los portadores utilizan las animaciones de carga del proyecto. La banda ocupa plazas sin reproducir audio. La cámara sigue al cortejo. Las restricciones del tráfico y la representación de ciudadanos son aproximadas.

## Compilación y pruebas

Desde la raíz del código, con Node.js 24 y npm, ejecuta cada línea por separado.

```sh
npm ci
node build.mjs Semana-Santa-Viva.html
node --test viva/*.test.mjs
```

El paquete descargable incluye los insumos de compilación y las pruebas específicas. La batería general de `npm test` requiere el repositorio completo. Con Playwright y Chromium disponibles se puede probar el recorrido de dos pasos con `node viva/navegador.mjs Semana-Santa-Viva.html`. El arnés permite indicar las rutas con CHROME y PLAYWRIGHT_DIR. Controla el reloj y omite el dibujo en esa prueba. Las capturas del paquete proceden de una comprobación separada en Chromium con WebGL por software. No miden el rendimiento en una GPU real.

Para regenerar el atlas usa `python3 viva/atlas.py` desde la raíz con pyproj y Shapely. El motor de marcha, las rutas, la temporada y los desvíos se mantienen separados de la interfaz y del dibujo 3D.
