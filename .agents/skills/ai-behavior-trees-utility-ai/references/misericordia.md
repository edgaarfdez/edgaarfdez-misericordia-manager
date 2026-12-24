# Utility AI y GOAP aplicados a Misericordia Manager (referencia añadida; el SKILL.md original no se modifica)

- Candidatas: la tabla `tareas` de `vida3611.js`. Puntuación = urgencia de la necesidad (curva) × disponibilidad (`abierto()`) × coste de ruta.
- Histéresis: la tarea en curso recibe +15 % para no cambiar cada evaluación.
- Evaluar cada 1–5 s de juego y escalonado por id (ver `mm-crowd-rendering`).
- GOAP solo para cadenas reales (comprar → cocinar → comer); plan máximo de 4 pasos y plan alternativo si un paso falla.
- Registrar el motivo de cada decisión para depurar NPC inmóviles.
