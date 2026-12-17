# Ecce-Homo de la Misericordia · Estudio facial 02

Superficie abierta sin escala métrica. Uso privado de estudio. Instalación descartada por ahora. Partida en patrimonio/ecce-homo-clemencia, commit 5e528b89103cc990957e6d47e462e8bec092a744. No se localizaron DISENO.md ni las encuestas completas. El PNG fue el único adjunto nuevo disponible.

## Evidencia

- image(5).png, 316 × 632. Vista oblicua opuesta a IMG_4682. Coinciden la raya, las ondas laterales, la barba partida, la expresión y el apoyo en la columna. Se usaron posición de rasgos e intensidad relativa en zonas no saturadas. Se excluyó como fuente de color por las altas luces y la dominante. La fecha y la distancia son desconocidas.
- Ajuste conjunto con IMG_4683, 4682, 3488, 3602, 5506, 3711 y 4512. Se preservó el encuadre normalizado del estudio 01. Color de IMG_4683 con compensación parcial de iluminación estimada en varias vistas. Persisten brillos y sombras. No se ha medido la policromía.
- [Procesión de 2026](https://www.youtube.com/watch?v=kQmdxAGVvzc) y [recogida de 2019](https://www.youtube.com/watch?v=ciovV61NM7s). Inspección de secuencias de miniaturas públicas cada cinco segundos, no de vídeo original a resolución completa. En 2026, hacia 4 min 45 s–5 min 10 s, se ve el cambio de ángulo al pasar el trono. La noche y la distancia impiden medir el rostro. En 2019 predominan vistas generales y oclusiones.
- [Galería oficial](https://misericordiaviveiro.com/), [repositorio](https://github.com/edgaarfdez/misericordia-viveiro), [Instagram](https://www.instagram.com/cofradiamisericordiaviveiro/), [Facebook](https://www.facebook.com/coframisericordia), [ficha de imaginería](https://www.cofradiasyhermandades.es/fichaimagineriaytallas.php?ii=64260801) y búsquedas de imágenes y mapas. La galería reutiliza las referencias ya identificadas. Los perfiles públicos, la vista procesional de prensa y los mapas no aportaron perfiles faciales medibles. Los PDF históricos localizados no se pudieron abrir. Ningún archivo externo se usó como textura o para inferir la anatomía.

## Validación

Frente a la escasa nube de puntos de la primera revisión se ajustaron 93 controles y cámaras ortográficas escaladas. Se aplicó búsqueda estereoscópica multiescala con correlación local, alineación óptica y ajuste fotométrico de normales con integración de gradientes. El grupo de vértices «Apoyo estereo fino» identifica 23 320 posiciones con apoyo local de dos o más vistas en el último paso. La superficie restante depende de la interpolación y del modelo de iluminación. La forma «Antes del ajuste de normales» permite comparar el cambio en Blender. No es un escaneo.

Se descartó una primera variante por falsos relieves. La luz alta muestra mejor los pliegues y surcos. La frontal revela que los ojos parecen cerrados. Las comisuras, el labio inferior y la proyección nasal siguen siendo inciertos. Boca y fosas tienen huecos deliberados por falta de profundidad fiable. El perímetro recorta la zona estudiada, no reproduce la silueta completa del cráneo. Faltan orejas, parte del cabello, mandíbula lateral y nuca. La inclinación respecto al cuerpo queda sin validar.

Mediana de distancia en píxeles a seis puntos de nariz, boca y mentón, sobre 400 × 480. Cada pose se orientó con otros puntos. Se excluyeron estas dos vistas del cálculo de la malla, aunque la primera ya se había usado para evaluar la revisión 01.

| Control | 01 | 02 |
|---|---:|---:|
| IMG_6940 2 | 7,84 | 5,81 |
| IMG_5304 | 4,80 | 4,20 |

En 264 observaciones comunes de ajuste, la mediana pasa de 3,62 a 3,49 px y el percentil 90 empeora de 7,22 a 7,26 px. En IMG_6940 2 una comisura sigue a 9,9 px. No son errores métricos ni una validación de identidad.

Blender 4.3.2 reabrió el archivo con textura integrada, dos formas, 75 002 vértices y 148 519 triángulos. Comprobados valores finitos, áreas positivas y orientación. GLB estático sin Draco. Visor local con Three.js y Playwright sobre Chromium con SwiftShader a 390 × 844 y 1150 × 760. Probados ambos estudios, Clemencia, controles de cámara, zoom, materiales y luces. Las copias GLB de 01 y Clemencia son idénticas a los originales. Las 18 pruebas de la base pasaron. Sin integración en el juego.
