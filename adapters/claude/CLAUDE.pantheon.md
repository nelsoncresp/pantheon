<!-- PANTHEON:START -->
## Pantheon (extensión sobre gentle-ai, vía Claude Code)

- Skill `pantheon-token-hygiene`: obligatoria siempre. Engram (`mem_search`) + Codegraph antes de lecturas amplias; respuesta telegráfica sin relleno; logs/tests truncados a las últimas 20 líneas; `mem_save` al cerrar decisiones clave.
- Subagent `minerva` (solo lectura): delegar para localizar rutas, líneas y contratos sin que el orquestador lea archivos enteros.
- Subagent `apollo`: toda decisión UI/UX, vistas y estilos. Protocolo de stack: detectar el existente (framework JS + sistema CSS) o, en carpeta vacía, preguntar, guardar en Engram y consultar `context7`. Cero `style=""`.
- Subagent `mars`: QA visual/E2E y contratos frontend-backend tras cambios UI o de flujo. Reporta solo `[PASS]`/`[FAIL]` con `archivo:línea`; no edita código.
- Subagent `vulcan`: implementación de código. Mismo protocolo de stack que `apollo`. Cero comentarios inline/emojis, capas datos/servicios/vistas separadas.
- No duplicar gentle-ai: orquestación, review R1–R4 y Judgment Day siguen siendo suyos.
<!-- PANTHEON:END -->
