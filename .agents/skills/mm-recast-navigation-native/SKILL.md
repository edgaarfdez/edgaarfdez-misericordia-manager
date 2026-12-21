---
name: mm-recast-navigation-native
description: "Navegación nativa con Recast Navigation para prototipos; usar navegación integrada de Godot primero si cubre el caso."
---

# Recast Navigation — Misericordia Manager

Fuente de referencia: https://github.com/recastnavigation/recastnavigation (consultar README, documentación, releases y licencias de la versión elegida). Esta skill es una guía propia, no un paquete oficial del repositorio.

## Procedimiento

1. Define agentes, polígonos transitables y obstáculos; comprueba si el motor ya incorpora solución equivalente.
2. Configura construcción y consulta de navmesh, conexiones especiales y simulación de grupos con geometría de prueba.
3. Valida recorridos, cambios de obstáculos, callejones, escaleras y puertas; los horarios y semáforos requieren lógica propia.

## Reglas del proyecto

- Identificar versión, rama y archivos afectados; preservar copia recuperable. No modificar producción ni migrar sin autorización.
- Comprobar si la herramienta está instalada y si la versión es compatible antes de usarla. No ejecutar instaladores de terceros sin revisar su procedencia y sus instrucciones.
- No inventar datos del mundo real ni alterar fotografías o patrimonio original; documentar referencias, incertidumbres y licencias.
- Ejecutar pruebas relevantes y distinguir resultados verificados de pendientes.

## Criterio de aceptación

Prototipo nativo aislado y pruebas de rutas; no añadir dependencia redundante.
