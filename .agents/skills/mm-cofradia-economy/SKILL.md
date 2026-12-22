---
name: mm-cofradia-economy
description: "Economía, gobierno, calendario y progresión de la gestión de cofradía; usar para diseñar presupuestos, decisiones y eventos del simulador."
---

# mm-cofradia-economy — Misericordia Manager

Guía propia del proyecto. Aplicar las reglas de AGENTS.md y las decisiones aprobadas. No instalar paquetes, publicar ni modificar el motor sin comprobar necesidad y compatibilidad.

## Procedimiento

1. Revisar decisiones aprobadas sobre Junta, Asamblea, elecciones, ingresos, gastos, satisfacción y progresión. Diferenciar cifras reales con fuente de parámetros de equilibrio ficticios; no usar información privada ni presentar simulación como contabilidad real.
2. Diseñar libro de movimientos auditable con presupuesto por áreas, reglas de disponibilidad y estados de acuerdos. No aplicar el límite semanal de acciones eliminado. Simular escenarios, conservar partidas reproducibles y evitar bucles de dinero o progresión ilimitada por error.
3. Probar invariantes de saldos, eventos repetidos, transición de ejercicio, guardado y restauración. Documentar supuestos de equilibrio y solicitar aprobación de cambios de diseño no decididos.

## Evidencia y aceptación

Modelo documentado, pruebas de invariantes y escenarios, decisiones de diseño separadas de hechos oficiales.
