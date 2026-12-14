# Pantheon — SPEC

Extensión modular sobre gentle-ai. Primero OpenCode; preparada para portarse a Claude Code. No duplica lo que gentle-ai ya provee (orquestador, explore/verify/worker, review R1–R4, Judgment Day, instalador base).

## 1. Alcance y Panteón

Cuatro agentes nuevos, complementarios — no reemplazan a los de gentle-ai:

| Agente | Rol | Reglas distintivas |
|---|---|---|
| `pantheon-apollo` | Especialista UI/UX | Minimalismo editorial, alto contraste. CSS desacoplado del markup, tokens en `:root`. Sin estilos inline ni presentacionales en componentes. |
| `pantheon-minerva` | Optimización de contexto / ahorro de tokens | Consulta obligatoria a engram y codegraph **antes** de leer archivos. Devuelve referencias `path:line`, no vuelca contenido. |
| `pantheon-mars` | QA visual y funcional | Complementa a `gentle-ai-verify` y Judgment Day (no los sustituye). Salidas de test truncadas a 20 líneas. Inspección visual vía Playwright MCP cuando aplique. |
| `pantheon-vulcan` | Implementador estricto | Cero comentarios inline. Separación estricta de capas (presentación / dominio / persistencia). Alcance acotado por tarea, sin refactors fuera de alcance. |

Fuera de alcance: orquestación general, code review genérico, fixes de Judgment Day — eso sigue siendo de gentle-ai.

## 2. Arquitectura Multi-CLI (Core agnóstico + Adaptadores)

```
core/
  agents/pantheon-{apollo,minerva,mars,vulcan}.md   # Markdown puro, portable
  skills/pantheon-*/SKILL.md                        # prefijo pantheon-*
adapters/
  opencode/                                          # fase actual
  claude/                                            # reservado, fase futura
```

- **`core/`**: fuente de verdad agnóstica al CLI. Markdown puro reutilizable, sin sintaxis propietaria de OpenCode ni de Claude Code. Prefijo `pantheon-*` en agentes y skills para no colisionar con gentle-ai.
- **`adapters/opencode/`**: traduce el core a OpenCode.
  - Inyecta los agentes dentro del bloque `"agent"` de `opencode.json` (mismo mecanismo que gentle-ai; **no** una carpeta `agents/` separada).
  - Enlaza (symlink/junction) las skills en `~/.config/opencode/skills/`.
- **`adapters/claude/`**: reservado para fase futura. Sin implementación todavía; solo garantiza que `core/` no dependa de APIs de OpenCode.

## 3. Estrategia MCP y Corrección de Bugs

- **Reutilizar** de gentle-ai: `engram` (memoria persistente) y `context7` (docs de librerías). Pantheon no redefine esos servidores.
- **Corregir codegraph**: hoy está anidado erróneamente en `mcp.servers.codegraph`; debe quedar como entrada directa `mcp.codegraph` (`command: ["codegraph", "serve", "--mcp"]`, `disabled: false`).
- **Agregar** `@playwright/mcp` — opcional, habilitado por defecto — para inspección visual real de `pantheon-apollo` (UI) y `pantheon-mars` (QA visual).

## 4. Instalador y Seguridad

- Script de merge **no destructivo** sobre `opencode.json`: fusiona solo las claves de Pantheon (`agent.pantheon-*`, `mcp.codegraph`, `mcp.playwright`) sin sobrescribir el resto.
- **Respeta las llaves de entorno existentes**: nunca elimina ni rota claves, tokens ni bloques `permission` ya presentes.
- **Idempotente y sobrevive a actualizaciones de gentle-ai**: re-ejecutar tras un update de gentle-ai re-aplica el merge sin duplicar entradas ni pisar cambios del usuario.
- Sin secretos en el repo: rutas locales y credenciales quedan fuera de `core/` y de los adaptadores versionados.
