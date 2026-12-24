# 01 · Movimiento humano

Biblioteca de animaciones humanas para Misericordia Manager: 143 clips, 7 cuerpos con esqueleto común, reproductor para three.js y demostración.

**Estado: modelado, optimizado, exportado y validado. Pendiente de la aprobación de Edgar. No integrado ni probado dentro del juego. FPS en GPU real sin medir.**

- Ver el resultado: abrir `demo/demo.html` con doble clic (no necesita servidor).
- Integrarlo: [docs/ART_HANDOFF.md](docs/ART_HANDOFF.md)
- Clips, duraciones y velocidades: [docs/CATALOGO.md](docs/CATALOGO.md)
- Esqueleto y anclajes: [docs/ESQUELETO.md](docs/ESQUELETO.md)
- Auditoría de los vecinos actuales: [docs/AUDITORIA.md](docs/AUDITORIA.md)
- Registro, pruebas y cifras: [docs/ASSET_REGISTRY.md](docs/ASSET_REGISTRY.md)
- Fuentes y licencias: [docs/ART_SOURCES.md](docs/ART_SOURCES.md)
- Errores y limitaciones: [docs/ART_KNOWN_ISSUES.md](docs/ART_KNOWN_ISSUES.md)
- Cambios: [docs/ART_CHANGELOG.md](docs/ART_CHANGELOG.md)

| Carpeta | Contenido |
|---|---|
| `modelos/` | 7 cuerpos × 3 niveles de detalle (GLB) y `colores.json` |
| `animaciones/` | 4 GLB de clips por cuerpo y `catalogo.json` |
| `tunicas/` | 37 clips procesionales con la tela de la túnica resuelta, 6 tallas |
| `maestros/` | Un `.blend` editable por cuerpo con todos los clips como acciones |
| `juego/` | `mm-animacion.js` (reproductor) y `utiles-prueba.js` (objetos neutros de prueba) |
| `demo/` | Demostración y su código |
| `pruebas/` | Medidas, validaciones, rendimiento y láminas de los 143 clips |
| `fuente/`, `herramientas/` | Todo lo necesario para regenerar y revisar |

No contiene fotografías, texturas ni recursos de otros juegos. Los objetos de la demo (trono, cruz, farol, estandarte, instrumentos) son volúmenes neutros de prueba y **no reproducen el patrimonio real**.
