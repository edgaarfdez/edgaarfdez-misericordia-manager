# Cambios — módulo capilla-interior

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
