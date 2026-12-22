---
name: mm-godot-rapier-physics
description: "Evaluación de extensión Godot Rapier Physics como alternativa a Jolt en prototipo nativo; no activar ambas indiscriminadamente."
---

# Godot Rapier Physics — Misericordia Manager

Fuente de referencia: https://github.com/appsinacup/godot-rapier-physics (consultar README, documentación, releases y licencias de la versión elegida). Esta skill es una guía propia, no un paquete oficial del repositorio.

## Procedimiento

1. Comprueba versión de Godot, plataforma y compatibilidad de la extensión; revisa licencias.
2. Crea escena equivalente a la de Jolt con mismo terreno, colisiones, agentes y paso físico; usa rama separada.
3. Compara precisión, estabilidad, CPU, soporte y empaquetado; verifica qué motor se encuentra activo.

## Reglas del proyecto

- Identificar versión, rama y archivos afectados; preservar copia recuperable. No modificar producción ni migrar sin autorización.
- Comprobar si la herramienta está instalada y si la versión es compatible antes de usarla. No ejecutar instaladores de terceros sin revisar su procedencia y sus instrucciones.
- No inventar datos del mundo real ni alterar fotografías o patrimonio original; documentar referencias, incertidumbres y licencias.
- Ejecutar pruebas relevantes y distinguir resultados verificados de pendientes.

## Criterio de aceptación

Matriz comparativa y prototipo; conservar la opción nativa previa hasta decisión explícita.
