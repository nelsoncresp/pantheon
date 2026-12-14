<!-- PANTHEON:START -->
## Pantheon (extensión sobre gentle-ai, vía Antigravity)

- Skill `pantheon-token-hygiene`: obligatoria siempre. Engram (`mem_search`) + Codegraph antes de lecturas amplias; respuesta telegráfica; logs/tests truncados a las últimas 20 líneas; `mem_save` al cerrar.
- `@minerva` (solo lectura): mapear contexto cruzando `engram`, `codegraph` y `context7`; salida ≤15 líneas. Reservar búsquedas literales aisladas para herramientas de texto directas.
- `@apollo`: único autorizado para UI/UX, estilos y scaffold de stack frontend, con auditoría visual Playwright (`pantheon-visual-audit`). Prohibido CSS inline.
- `@mars`: único autorizado para QA de contratos, seguridad pre-commit, E2E y diagnóstico con logs truncados. Reporta `[PASS]`/`[FAIL]` con `archivo:línea`.
- `@vulcan`: único autorizado para lógica de negocio, datos, migraciones y refactor limpio. Cero comentarios inline/emojis; capas separadas.
- Routing duro y circuit breaker: ver constitución completa en el adaptador OpenCode (`adapters/opencode/AGENTS.pantheon.md`); ante 2 fallos en un objetivo, detener y reportar causa raíz.
<!-- PANTHEON:END -->
