---
name: mm-godot-engine
description: "Prototipo nativo Godot, escenas, rendimiento y evaluación de migración desde el juego web; no migrar producción automáticamente."
---

# Godot — Misericordia Manager

Fuente de referencia: https://github.com/godotengine/godot (consultar README, documentación, releases y licencias de la versión elegida). Esta skill es una guía propia, no un paquete oficial del repositorio.

## Procedimiento

1. Inventaría arquitectura y funcionalidades existentes; fija versión de Godot y objetivos medibles del prototipo.
2. Reproduce en rama separada una zona con personaje, navegación, terreno y reloj; usa capacidades nativas antes de añadir extensiones.
3. Mide rendimiento, memoria, tiempos de carga y fidelidad en dispositivos objetivo; compara con el juego web.

## Reglas del proyecto

- Identificar versión, rama y archivos afectados; preservar copia recuperable. No modificar producción ni migrar sin autorización.
- Comprobar si la herramienta está instalada y si la versión es compatible antes de usarla. No ejecutar instaladores de terceros sin revisar su procedencia y sus instrucciones.
- No inventar datos del mundo real ni alterar fotografías o patrimonio original; documentar referencias, incertidumbres y licencias.
- Ejecutar pruebas relevantes y distinguir resultados verificados de pendientes.

## Criterio de aceptación

Prototipo ejecutable, matriz de equivalencias y decisión documentada; preservar la versión web.
