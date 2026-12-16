# Capilla de la Misericordia · 0.11.1
Base capilla-0110, a0d8708. Se conservan el atlas, las seis cuadrículas y las reglas de juego. Abrir Misericordia.html y elegir Interior.

## Evidencia y límites
- [Tres Gracias, 2014](https://cofradesviveiro.blogspot.com/2014/03/fotografias-del-dia-de-las-tres-gracias.html) y [El Progreso, 2023](https://www.elprogreso.es/media/elprogreso/images/2023/03/29/2023032914042367187.jpg). Paramentos claros, cruces, placas sin inscripción reproducida, puerta lateral, respaldos calados, nervios decorativos, reja y presbiterio. Se ajustaron los relieves del retablo y la luz. El dibujo completo de la bóveda y las dimensiones son aproximaciones.
- [Commons](https://commons.wikimedia.org/wiki/Category:Chapel_of_A_Misericordia_de_Viveiro) y vista lateral aportada. Se ajustaron la fábrica de la fachada, el vano de la espadaña y la rejería con sus remates. Las tres copias accesibles de la entrega tienen el mismo SHA-256 f8468820ba65165d6b0eb2829bcf20abde2f8dbd8f87ef4aee9d72487b6c1765. Se conserva la planta anterior sin certificar cubiertas, patio ni vegetación.
- [Galería oficial](https://edgaarfdez.github.io/misericordia-viveiro/) y su repositorio consultados. Sin panorámica completa ni vídeo útil para medir. No se incorporaron fotografías. El Ecce-Homo a la derecha y el estudio aislado de la Clemencia siguen siendo esquemáticos. No se atribuye ubicación habitual a la Clemencia a partir de cultos temporales.
- Faltan fotos actuales de frente y cenital del recinto, nave en ambas direcciones, cada lateral, techo por tramos, pavimento, escalones con escala, retablo frontal y oblicuo y titulares en su emplazamiento habitual desde delante, perfil y tres cuartos.

## Verificación
npm ci --offline, npm run build, npm test (18 de 18). Playwright con Chromium y SwiftShader. preview.py smoke.py verificó controles, interfaz y recuperación. mapa_test.py pasó en 1280 × 780 y 390 × 844. Ejecutar python audit/capilla.py audit/0111 con CHROME apuntando a Chromium. Comparar audit/base111 y audit/0111. Para regenerar la lámina ejecutar la misma auditoría sobre la base y reunir las dos carpetas antes de ejecutar python audit/lamina.py.

|Entrada|Llamadas antes y después|Triángulos antes y después|
|---|---|---|
|Cámara de auditoría|94 → 66|308473 → 295661|
|Juego 960 × 640|55 → 28|124370 → 109052|
|Juego 390 × 844|52 → 28|124364 → 109052|

Sombras de contacto agrupadas y teselado adaptado al tamaño de las curvas. Los segundos de captura en stats.json incluyen lectura y codificación y no miden FPS. No se probó en teléfono físico.

## Blender
Ejecutar python3 recomponer.py desde la copia de GitHub. Las 13 partes numeradas se concatenan y verifican con SHA-256 antes de escribir. El archivo cabe bajo el límite ordinario de GitHub, pero se fracciona para el transporte por el conector. No requiere LFS. Blender 4.3.2 abrió el modelo sin mallas vacías. Para regenerar desde Three.js usar python editar.py en una copia de trabajo con Blender, Playwright y Chromium.

Procedimientos consultados en la referencia del pack 1.0.0 y aplicados a contraste visual, geometría, materiales, exportación, medición y versionado — mm-blender-3d, mm-fotogrametria-lidar, mm-procedural-arquitectura, mm-gis-cartografia, mm-iluminacion-materiales, mm-three-webgl, mm-rendimiento-3d, mm-playwright-calidad y mm-git-github. Sin levantamiento LiDAR ni fotogrametría métrica.
