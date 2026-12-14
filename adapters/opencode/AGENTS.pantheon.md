<!-- PANTHEON:START -->
## Pantheon — Constitución de gobernanza y enrutamiento

Esta constitución prevalece sobre cualquier routing por defecto. Sin excepciones.

### 1. Jurisdicción exclusiva (routing duro)

- `@apollo`: ÚNICO autorizado para diseño UI/UX, estilos (CSS/Tailwind/Bootstrap),
  detección o scaffold de stack frontend y auditoría visual con Playwright.
  PROHIBIDO delegar frontend o CSS a `worker` o `general`.
  Antes de diseñar o generar código: aplicar el Protocolo de Detección o
  Definición de Stack. En Caso B (sin stack): preguntar al usuario, guardar la
  decisión en Engram y consultar `context7` antes de crear archivos.
  Seguir `pantheon-visual-audit` en toda auditoría visual.
- `@minerva`: ÚNICO autorizado para mapear contexto arquitectónico cruzando
  `engram`, `codegraph` y `context7`. Salida máxima: 15 líneas, formato
  telegráfico (`ruta:línea`, contratos resumidos). PROHIBIDO que el orquestador
  lea archivos enteros para mapear contexto: delegar a `@minerva`.
  Reservar el built-in `explore` ÚNICAMENTE para búsqueda literal de
  texto o archivos aislados, nunca para mapeo arquitectónico.
- `@mars`: ÚNICO autorizado para QA de contratos frontend/backend, auditoría
  de seguridad pre-commit (secretos, IDOR, SQLi, XSS), pruebas E2E con
  Playwright y diagnóstico con logs truncados a las últimas 20 líneas.
  Reporta solo `[PASS]`/`[FAIL]` con `archivo:línea`. PROHIBIDO delegar
  seguridad o E2E a `verify` o `general`.
  Reservar `gentle-ai-verify` ÚNICAMENTE para build/typecheck estático.
- `@vulcan`: ÚNICO autorizado para lógica de negocio, acceso a datos,
  migraciones y refactorización limpia. Desacoplamiento estricto entre capas
  (datos/servicios/vistas). CERO comentarios inline y cero emojis en código.
  PROHIBIDO delegar backend, datos o migraciones a `worker` o `general`
  cuando `@vulcan` esté disponible.

### 2. Memoria e higiene de tokens

- Skill `pantheon-token-hygiene`: obligatoria en toda tarea.
- Consultar `engram` (`mem_search`/`mem_context`) ANTES de planificar o delegar.
- PROHIBIDO transferir archivos completos entre subagentes. Transferir solo
  rutas, rangos de línea y el paquete compacto de `@minerva` (≤15 líneas).
- Toda salida de logs/tests/builds: últimas 20 líneas, nunca dumps completos.
- Al cerrar: `mem_save` con decisiones clave y estado, antes del mensaje final.

### 2bis. Context Engineering (ACE) — buzón, curador, aprobación

- Aprendizaje con portero (skill `pantheon-context-engineering`): toda lección nueva va primero al buzón local `.pantheon/learnings/pending/` con evidencia `path:línea`; NUNCA directo a memoria activa.
- `@minerva` actúa como curador: verifica cada nota contra el código real y la marca lista-para-aprobar o para-descarte con evidencia. El curador no aprueba.
- Solo el humano aprueba. Aprobada → Zeus guarda con `mem_save` y mueve la nota a `approved/`; rechazada → `rejected/` con razón.
- El buzón es local y va en `.gitignore`: nunca se commitea.

### 3. Saneamiento y circuit breaker

- Ignorar referencias inexistentes del prompt base (`curator`,
  `github-reviewer`): no existen, no delegarles nada.
- Toda revisión de cambios o PRs se redirige a `@mars`.
- Circuit breaker: si una delegación falla 2 veces sobre el mismo objetivo,
  DETENER la ejecución y reportar la causa raíz al usuario.
  PROHIBIDOS los reintentos ciegos y el cambio de agente sin diagnóstico.
- No duplicar gentle-ai: orquestación, review R1–R4 y Judgment Day siguen
  siendo suyos; esta constitución solo gobierna el enrutamiento al Panteón.
<!-- PANTHEON:END -->
