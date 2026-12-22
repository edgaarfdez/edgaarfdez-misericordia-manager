---
name: mm-simulation-regression
description: "Pruebas reproducibles de la simulación, regresiones jugables, rendimiento y criterios de aceptación de Misericordia Manager."
---

# mm-simulation-regression — Misericordia Manager

Guía propia del proyecto. Aplicar las reglas de AGENTS.md y las decisiones aprobadas. No instalar paquetes, publicar ni modificar el motor sin comprobar necesidad y compatibilidad.

## Procedimiento

1. Identificar el commit y versión visibles, conservar una base recuperable, registrar semilla, fecha virtual, dispositivo y escenario. Revisar pruebas existentes; no sustituir una prueba jugable por verificaciones estáticas.
2. Ejecutar pruebas unitarias de lógica, integración de mundo y Playwright en navegador real. Simular 24 horas virtuales con varias semillas, medir NPC sin actividad, cruces indebidos, atascos, colisiones, reinicios, desapariciones injustificadas y entradas a domicilios. Probar inicio en frío, cámara, guardado y cambios de hora; incluir puente, San Francisco y Plaza Mayor.
3. Registrar capturas y telemetría reproducibles, tiempo de fotograma p50/p95 y errores de consola; comparar con la base. Clasificar incidencias con ubicación, pasos, gravedad y evidencia. Una prueba fallida no se elimina ni se considera aprobada.

## Evidencia y aceptación

Informe con versión, commit, comandos, resultados reales, pruebas no realizadas e incidencias abiertas. No afirmar que una compilación equivale a jugabilidad verificada.
