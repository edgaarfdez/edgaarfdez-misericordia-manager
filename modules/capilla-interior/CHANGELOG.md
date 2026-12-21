# Cambios — módulo capilla-interior

## 2.0.0 — 2026-12-20 · Operación Fidelidad Patrimonial

Segunda intervención, centrada en el retablo mayor y las imágenes titulares. Parte de 1.0.0
(commit 34a9afe) y conserva toda la arquitectura.

- **Santísimo Ecce-Homo de la Misericordia** reconstruido en 3D como modelo independiente
  (`dist/modelos/ecce-homo/`): figura anatómica posada (sentado sobre la peña, inclinado, antebrazos
  cruzados sobre la columna truncada), rostro alargado de gesto doliente con ojos de cristal y boca
  entreabierta, cabellera de raya al medio tallada en mechones, barba bífida, policromía por color de
  vértice (encarnación, sangre en hombro, muñecas y rodillas), perizoma blanco con galón dorado
  simulado como tela, cíngulo y ligadura de cordón dorado con borlas, columna de mármol negro veteado,
  potencias de plata sobredorada. Maestro 842 000 triángulos; optimizado 72 000.
- **Nuestra Señora de la Clemencia** reconstruida como modelo independiente (`dist/modelos/clemencia/`)
  en su presentación de capilla (2018): rostro y manos de talla, mirada elevada, lágrimas de cristal,
  toca de tul, saya y mangas de terciopelo granate, manto azul marino con orla bordada en oro (textura
  propia), pañuelo, puñal de plata, aureola de doce estrellas y peana. Maestro 409 000; optimizado 52 000.
- **Retablo mayor** rehecho en geometría real (`dist/modelos/retablo/`): columnas torneadas con éntasis,
  tercio inferior tallado con guirnalda en espiral, capiteles corintios con dos órdenes de acanto y
  volutas, netos del banco con tableros jaspeados y marcos dorados, cartelas de roleos, escudos
  cuartelados, sagrario y manifestador, hornacina de medio punto con arquivolta, resplandor, imagen
  titular sobre nubes con angelotes, cuatro imágenes de las calles sobre peanas, orejeras de roleos,
  entablamento con resaltes y friso jaspeado, ático semicircular con nubes, querubines, grupo central y
  resplandor con paloma. Maestro 663 000; optimizado 127 000.
- Nuevo `src/patrimonio.js` (`PATRIMONIO`, `attachPatrimonio`, `loadPatrimonio`): coloca las piezas,
  las hace seleccionables con su ficha (estado `reconstruido`) y oculta los volúmenes 1.0 sustituidos.
  `buildCapillaInterior()` sigue siendo síncrona y compatible.
- Peana del Ecce-Homo ampliada para recibir la imagen completa.
- Scripts de reconstrucción en `blender/` (bpy 5.3): figura humana base de MakeHuman/MPFB2 (CC0) con
  esqueleto y pesos, posado por IK analítica, mechones por marcha sobre superficie, telas simuladas,
  ornamentación barroca por código (perfiles, molduras barridas, roleos, acanto, capiteles, nubes).
- Visor con vistas «Ecce-Homo» y «Clemencia»; piezas 2.0 incrustadas (calidad optimizada).
- GLB de la capilla completa (maestro y optimizado) y `.blend` con las piezas 2.0; `.blend`, GLB maestro
  y GLB optimizado de cada pieza.
- 6 pruebas nuevas (`test/patrimonio.test.mjs`); capturas 2.0 y comparativas 1.0 | 2.0.

## 1.0.0 — 2026-12-20

Primera versión, independiente del juego (rama `claude/capilla-interior-hiperrealista`).

- Interior completo construido por código (`buildCapillaInterior`): nave de dos tramos con bóveda de
  cañón con lunetos, arco fajón, arco triunfal, presbiterio con bóveda vaída y plafón, arcosolios,
  coro alto, reja con antepechos y cancela, retablo mayor, altares, mobiliario, decoración, iluminación
  de día y de noche, y 10 puntos interactivos para funciones futuras.
- Cotas estimadas por fotogrametría manual de las dos fotoesferas (cámaras a 1,22 y 1,30 m), con la
  procedencia de cada valor en `src/params.js`.
- Imaginería, ático, plafón y lienzos como volúmenes o marcadores provisionales (`pendiente`).
- Visor autónomo `dist/capilla-preview.html`; GLB maestro y optimizado; `.blend` con colecciones;
  manifiesto de integración `dist/capilla-interior.json`.
- 14 pruebas automáticas; prueba de humo del visor; 22 renders de comparación.
- Documentación: README, INTEGRACION, INFORME-FIDELIDAD, INFORME-PRUEBAS.
