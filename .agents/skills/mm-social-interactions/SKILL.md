---
name: mm-social-interactions
description: 'Interacciones entre personajes: saludo, conversación, reserva de asientos y anclajes, relaciones. Usar al sincronizar dos o más personajes.'
metadata:
  category: vida
  agents: astra,claude
  version: 2.0.0
  status: nueva
---

# mm-social-interactions

## Objetivo y alcance
Encuentros coherentes sin solapes ni bloqueos. Árboles de diálogo: dialogue-systems.
## Cuándo activar
Conversar, saludar, sentarse en grupo, comer juntos, teléfono.
## Procedimiento
1. Reservar todos los huecos a la vez, con caducidad (`scripts/slots.mjs`).
2. Acercar a anclajes, orientar y entonces lanzar clips sincronizados.
3. Máquina: invitar → acercar → alinear → ejecutar → despedir, con timeout en cada fase.
4. Turnos de habla con escucha y gestos, no bucle idéntico.
5. Actualizar relación al terminar (`relaciones3611.mjs`).
6. Cancelar limpio ante obligación, lluvia o acto.
## Ejemplo en Misericordia Manager
`saludo_dos_besos` y `abrazar` existen en la biblioteca: requieren distancia y orientación exactas entre ambos.
## Errores habituales
- Dos NPC esperando al otro para siempre.
- Liberar la reserva solo en el camino feliz.
- Saludarse sin relación o con paredes en medio.
## Validación
`node scripts/slots.mjs` y 24 h simuladas sin reservas huérfanas.

## Dependencias
- Ninguna externa.

## Fuentes oficiales
- Código y decisiones del propio repositorio.

## Licencias
- Texto y scripts de esta skill: propios del proyecto Misericordia Manager (privado, sin licencia de redistribución).

## Compatibilidad por agente
- Responsable: Astra y Claude.
- Claude Code: instalar en `.claude/skills/` (`node .agents/tools/install.mjs`).
- Astra/Codex: lee `.agents/skills/` del repositorio; no probado en Astra desde este entorno.
- Claude Web: subir la carpeta como skill; los scripts necesitan ejecución de código.

## Scripts
- `scripts/slots.mjs` (dependencias: `npm ci` en `.agents/`)
