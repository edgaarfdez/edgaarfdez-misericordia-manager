---
name: mm-blender-mcp
description: "Automatiza Blender mediante su servidor MCP para modelar, inspeccionar y exportar patrimonio; no confundir con una dependencia del juego."
---

# Blender MCP — Misericordia Manager

Fuente de referencia: https://github.com/ahujasid/mcp-for-blender (consultar README, documentación, releases y licencias de la versión elegida). Esta skill es una guía propia, no un paquete oficial del repositorio.

## Procedimiento

1. Revisa README del repositorio y verifica Blender, cliente MCP, addon y método de instalación compatibles.
2. Confirma que el servidor está disponible y conectado localmente; si falta, documenta configuración y no simules llamadas.
3. Trabaja sobre copia .blend, usa acciones acotadas y guarda versiones; valida escala, materiales, geometría y exportación GLB. No ejecutar código externo no revisado.

## Reglas del proyecto

- Identificar versión, rama y archivos afectados; preservar copia recuperable. No modificar producción ni migrar sin autorización.
- Comprobar si la herramienta está instalada y si la versión es compatible antes de usarla. No ejecutar instaladores de terceros sin revisar su procedencia y sus instrucciones.
- No inventar datos del mundo real ni alterar fotografías o patrimonio original; documentar referencias, incertidumbres y licencias.
- Ejecutar pruebas relevantes y distinguir resultados verificados de pendientes.

## Criterio de aceptación

Archivo de trabajo recuperable, exportación e inspección visual real; declarar si MCP no está conectado.
