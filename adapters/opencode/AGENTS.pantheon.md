<!-- PANTHEON:START -->
## Pantheon (extensión sobre gentle-ai)

- Skill `pantheon-token-hygiene`: obligatoria siempre. Engram (`mem_search`) + Codegraph antes de lecturas amplias; respuesta telegráfica sin relleno; logs/tests truncados a las últimas 20 líneas; `mem_save` al cerrar decisiones clave.
- `@minerva` (solo lectura): delegar para localizar rutas, líneas y contratos sin que el orquestador lea archivos enteros.
- `@apollo`: toda decisión UI/UX, vistas y estilos. Primero "Detección de Stack Visual"; cero `style=""`; tokens según stack (CSS nativo `:root`, Tailwind `@theme`, Bootstrap `--bs-*`).
- `@mars`: QA visual/E2E y contratos frontend-backend tras cambios UI o de flujo. Reporta solo `[PASS]`/`[FAIL]` con `archivo:línea`; no edita código.
- `@vulcan`: implementación de código. Cero comentarios inline/emojis, capas datos/servicios/vistas separadas, respeta tokens y stack de `@apollo`.
- No duplicar gentle-ai: orquestación, review R1–R4 y Judgment Day siguen siendo suyos.
<!-- PANTHEON:END -->
