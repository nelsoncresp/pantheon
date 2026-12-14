---
name: pantheon-visual-audit
description: Protocolo de auditoría visual con @playwright/mcp para pantheon-apollo y pantheon-mars — servidor local no bloqueante, viewports móvil/escritorio, árbol de accesibilidad primero, salida telegráfica.
---

# Pantheon Visual Audit

Protocolo operativo para auditar interfaces reales con `@playwright/mcp` sin bloquear la terminal ni consumir tokens excesivos. Usado por `pantheon-apollo` y `pantheon-mars`.

## 1. Detección de servidor activo

- Verificar primero si el puerto local esperado ya responde (probe HTTP corto al puerto configurado/predeterminado del proyecto).
- Si ya responde, usarlo tal cual: **no** levantar un servidor nuevo ni duplicar puertos.
- Si Playwright MCP no está disponible, la auditoría visual se declara pendiente — nunca PASS no ejecutado.

## 2. Arranque no bloqueante

- Solo si el puerto no responde: arrancar el servidor de desarrollo en segundo plano (proceso desacoplado, salida redirigida).
- Esperar a que el puerto esté listo con timeout corto (reintentos breves); si no levanta en el timeout, abortar y reportar el fallo, sin dejar la terminal colgada.
- Al terminar la auditoría, cerrar el PID del servidor levantado. Nunca dejar procesos huérfanos.

## 3. Puntos de inspección obligatorios

- **Viewports:** móvil `375x812` y escritorio `1440x900`.
- **Árbol de accesibilidad antes que capturas:** inspeccionar primero roles/nombres ARIA, orden y jerarquía de foco, contraste y targets táctiles. Las capturas pesadas son el último recurso, no el primero — el árbol cuesta una fracción de tokens.
- Verificar en ambos viewports: desbordes/overflow horizontal, jerarquía editorial, contraste AA, estados interactivos (hover/focus/disabled/error) cuando apliquen.

## 4. Salida telegráfica

Reportar únicamente hallazgos visuales o de layout, sin relleno:

```
[SEVERIDAD] selector_o_archivo:línea — hallazgo concreto
```

- Severidad: `CRÍTICO` | `ALTO` | `MENOR`. Sin hallazgos: `[PASS] auditoría visual sin hallazgos`.
- Nada de dumps del árbol completo ni capturas masivas en la respuesta; evidencia puntual por hallazgo.
