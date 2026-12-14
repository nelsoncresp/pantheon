# Pantheon — SPEC

Extensión modular sobre gentle-ai con adaptadores para OpenCode, Claude Code y Antigravity. No duplica lo que gentle-ai ya provee (orquestador, explore/verify/worker, review R1–R4, Judgment Day, instalador base). Este repo no contiene ninguna aplicación ni frontend: es un paquete de configuración (agentes, skills y servidores MCP) que los instaladores de OpenCode y Claude Code fusionan en la configuración local de cada CLI. Antigravity no tiene instalador soportado: su ruta es manual (merge del overlay MCP), según la sección 2.

## 1. Alcance y Panteón

Cinco agentes nuevos, complementarios — no reemplazan a los de gentle-ai. `zeus` es el orquestador primario (default en OpenCode); `apollo`, `minerva`, `mars` y `vulcan` son subagentes. Los archivos en `core/agents/` no llevan prefijo `pantheon-`; las skills sí lo conservan para no colisionar con las de gentle-ai:

| Agente | Rol | Reglas distintivas |
|---|---|---|
| `apollo` | Especialista UI/UX | Minimalismo editorial, alto contraste. CSS desacoplado del markup, tokens en `:root`. Sin estilos inline ni presentacionales en componentes. En OpenCode su permiso `edit` está acotado por extensión a archivos de estilo/template, nunca a lógica (`.ts`, `.js`, `.tsx`, `.jsx`). |
| `minerva` | Optimización de contexto / ahorro de tokens | Consulta obligatoria a engram y codegraph **antes** de leer archivos. Devuelve referencias `path:line`, no vuelca contenido. Solo lectura. |
| `mars` | QA visual y funcional | Complementa a `gentle-ai-verify` y Judgment Day (no los sustituye). Salidas de test truncadas a 20 líneas. Inspección visual vía Playwright MCP cuando aplique. En OpenCode su `bash` es una allowlist mínima (`npx playwright*`, `npm test*`, `npm run test*`, `node --test*`), no un permiso irrestricto. |
| `vulcan` | Implementador estricto | Cero comentarios inline. Separación estricta de capas (presentación / dominio / persistencia). Alcance acotado por tarea, sin refactors fuera de alcance. |

Skills versionadas en `core/skills/`: `pantheon-token-hygiene` (obligatoria en toda tarea), `pantheon-visual-audit` (protocolo Playwright MCP para `apollo` y `mars`: servidor no bloqueante, viewports 375x812 y 1440x900, árbol de accesibilidad antes que capturas) y `pantheon-context-engineering` (buzón ACE: lecciones pendientes, curaduría de `@minerva` contra el código y aprobación humana antes de la memoria activa).

Fuera de alcance: orquestación general, code review genérico, fixes de Judgment Day — eso sigue siendo de gentle-ai.

## 2. Arquitectura Multi-CLI (Core agnóstico + Adaptadores)

```
core/
  agents/{zeus,apollo,minerva,mars,vulcan}.md      # Markdown puro, portable, sin prefijo pantheon-
  skills/pantheon-token-hygiene/SKILL.md
  skills/pantheon-visual-audit/SKILL.md
  skills/pantheon-context-engineering/SKILL.md
adapters/
  opencode/                                    # overlay.json, AGENTS.pantheon.md, install.mjs, uninstall.mjs
  claude/                                      # mcp.overlay.json, CLAUDE.pantheon.md, install.mjs, uninstall.mjs
  antigravity/                                 # mcp.overlay.json, AGENTS.pantheon.md, install.mjs y uninstall.mjs (experimentales, no soportados)
scripts/
  doctor.mjs                                   # verificación read-only (node scripts/doctor.mjs)
```

- **`core/`**: fuente de verdad al CLI. Markdown reutilizable, pero no libre de sintaxis propietaria: los agentes en `core/agents/*.md` traen un bloque `permission:` estilo OpenCode que se copia verbatim a Claude Code y Antigravity, donde no se traduce ni se hace enforced. Sin prefijo `pantheon-` en los agentes; con prefijo `pantheon-*` solo en las skills.
- **`adapters/opencode/`**: traduce el core a OpenCode.
  - Inyecta los agentes dentro del bloque `"agent"` de `opencode.json` (mismo mecanismo que gentle-ai; **no** una carpeta `agents/` separada). El bloque `"agent"` nativo y los permisos preexistentes se preservan: el merge de `permission` es profundo y no pierde claves existentes.
  - Enlaza (symlink/junction, con fallback a copia) las skills en `~/.config/opencode/skills/`.
  - Inserta el bloque de constitución en `~/.config/opencode/AGENTS.md`.
- **`adapters/claude/`**: copia los agentes a `<target>/agents/` y enlaza las skills en `<target>/skills/`, donde `<target>` es `~/.claude` (global, por defecto) o `./.claude` (`--local`). Fusiona los MCP en `~/.claude.json` (global) o `./.mcp.json` (`--local`) e inserta el bloque en `<target>/CLAUDE.md`.
- **`adapters/antigravity/`**: sin ruta de instalador soportada. Ruta manual verificada solo para MCP: fusionar el contenido de `mcp.overlay.json` en `~/.gemini/config/mcp_config.json` (único path MCP verificado en la auditoría; verificar con `agy mcp list` si se tiene el CLI, o abrir Antigravity y ver los MCP — `agy` no es requisito para editar el JSON). Para agentes/skills: copiar `core/agents/*.md` y `core/skills/pantheon-*` donde Antigravity los lea según su documentación; ningún path está confirmado — en la auditoría `agy agents` no listó ninguno desde las rutas probadas, y ese es hoy el comportamiento esperado, no un error del usuario. El bloque `permission:` estilo OpenCode de los agentes se copia a Antigravity sin enforced ni traducción. `install.mjs`/`uninstall.mjs` existen en el repo pero son experimentales y no soportados: no son una ruta documentada.

Estado por adaptador: OpenCode verificado end-to-end. Claude Code: el adaptador existe, sin CLI de Claude en la auditoría (sin verificación end-to-end). Antigravity: MCP manual verificado; agentes/skills sin path confirmado ni enforcement de `permission:`.

## 3. Estrategia MCP y Corrección de Bugs

- **Reutilizar** de gentle-ai: `engram` (memoria persistente) y `context7` (docs de librerías). Pantheon no redefine esos servidores; solo los incluye en los overlays de Claude Code y en el overlay de Antigravity que se fusiona a mano en `~/.gemini/config/mcp_config.json`.
- **Corregir codegraph**: hoy puede estar anidado erróneamente en `mcp.servers.codegraph`; el instalador de OpenCode lo migra a entrada directa `mcp.codegraph` (`command: ["codegraph", "serve", "--mcp"]`, `disabled: false` explícito, nunca borrando la propiedad).
- **Agregar** `@playwright/mcp` — opcional, habilitado por defecto — para inspección visual real de `apollo` (UI) y `mars` (QA visual), fijado a una versión concreta (`@playwright/mcp@0.0.87`), nunca `@latest`.
- **Merge no destructivo**: en los instaladores de OpenCode y Claude Code el overlay solo agrega las claves ausentes; un `command`, `args` o `url` personalizado por el usuario nunca es pisado. En Antigravity la misma regla aplica al merge manual del overlay en `~/.gemini/config/mcp_config.json`: se agregan los servidores ausentes sin pisar los existentes.

## 4. Instalador y Seguridad

- Scripts Node puros (>= 20, sin dependencias) de merge **no destructivo** en OpenCode y Claude Code: fusionan solo las claves de Pantheon (`agent.zeus|apollo|minerva|mars|vulcan`, `default_agent`, `mcp.codegraph`, `mcp.playwright` y equivalentes `mcpServers.*`) sin sobrescribir el resto. Los scripts de Antigravity son experimentales y no soportados; su ruta documentada es el merge manual de la sección 2. `scripts/doctor.mjs` es verificación read-only (sintaxis de scripts, overlays pinneados, skills/agentes en `core/`, drift del README); que pase la sintaxis de los scripts experimentales de Antigravity no los convierte en ruta soportada.
- **Dry-run real** (instaladores soportados de OpenCode y Claude Code): `--dry-run` no escribe archivos ni crea directorios.
- **Backup fechado antes de borrar o sobrescribir** (instaladores soportados de OpenCode y Claude Code): toda ruta que va a reemplazarse (configuraciones, agentes, skills, archivos de instrucciones) se copia antes a `<ruta>.bak-<timestamp ISO>` en el mismo directorio. La ruta manual de Antigravity no tiene backup automático: su merge a mano nunca debe pisar servidores existentes.
- **JSON inválido = fallo limpio** (instaladores soportados de OpenCode y Claude Code): ante un JSON ilegible, el instalador imprime `ERROR: Invalid JSON in <ruta>. Fix the file and re-run.` y sale con código 1, sin stack trace, sin aplicar el merge a medias. En Antigravity no hay chequeo de instalador: el JSON se corrige a mano antes de verificar la lista MCP.
- **Respeta las llaves de entorno existentes**: nunca elimina ni rota claves, tokens ni bloques `permission` ya presentes.
- **Idempotente y sobrevive a actualizaciones de gentle-ai** (instaladores soportados de OpenCode y Claude Code): re-ejecutar tras un update de gentle-ai re-aplica el merge sin duplicar entradas ni pisar cambios del usuario.
- Sin secretos en el repo: rutas locales y credenciales quedan fuera de `core/` y de los adaptadores versionados.
