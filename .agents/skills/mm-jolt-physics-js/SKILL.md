---
name: mm-jolt-physics-js
description: "Evaluar Jolt Physics JS/WebAssembly en el juego web; alternativa a Rapier, no instalar ambos como requisito."
---

# Jolt Physics JS — Misericordia Manager

Fuente de referencia: https://github.com/jrouwe/JoltPhysics.js (consultar README, documentación, releases y licencias de la versión elegida). Esta skill es una guía propia, no un paquete oficial del repositorio.

## Procedimiento

1. Revisa versión, soporte WASM, carga de módulos y compatibilidad del navegador objetivo.
2. Prueba una escena acotada con cápsula, suelo, escaleras y coches; documenta sincronización entre física y escena.
3. Mide CPU, memoria, peso y estabilidad comparando con Rapier o sistema actual; comprueba carga offline si aplica.

## Reglas del proyecto

- Identificar versión, rama y archivos afectados; preservar copia recuperable. No modificar producción ni migrar sin autorización.
- Comprobar si la herramienta está instalada y si la versión es compatible antes de usarla. No ejecutar instaladores de terceros sin revisar su procedencia y sus instrucciones.
- No inventar datos del mundo real ni alterar fotografías o patrimonio original; documentar referencias, incertidumbres y licencias.
- Ejecutar pruebas relevantes y distinguir resultados verificados de pendientes.

## Criterio de aceptación

Informe comparativo y prototipo reproducible; preservar mecanismo de física anterior.
