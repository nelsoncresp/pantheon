<div align="center">

# Pantheon

[![Español ](https://img.shields.io/badge/_Español-README.md-blue?style=for-the-badge)](README.md)
[![English ](https://img.shields.io/badge/_English-README.en.md-lightgrey?style=for-the-badge)](README.en.md)

![Version](https://img.shields.io/badge/version-1.0.0-2ea44f?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-blue?style=flat-square)
![Node](https://img.shields.io/badge/node-%3E%3D20-339933?style=flat-square&logo=node.js)
![Agents](https://img.shields.io/badge/agentes-5%20%7C%20zeus%20%2B%204-gold?style=flat-square)

</div>

<p align="center">
  <img src="assets/bannersvg.svg" alt="Pantheon — Zeus, Apollo, Minerva, Mars, Vulcan" width="100%">
</p>

Extensión modular construida **sobre gentle-ai** para OpenCode, Claude Code y Antigravity. Pantheon no reemplaza a gentle-ai — agrega un orquestador primario (`zeus`) más cuatro agentes especializados (`apollo`, `minerva`, `mars`, `vulcan`) y tres skills (`pantheon-token-hygiene`, `pantheon-visual-audit`, `pantheon-context-engineering`) para diseño visual, mapeo de contexto, QA e implementación estricta.

Este repositorio no contiene ninguna aplicación ni frontend. Es un paquete de configuración: pequeños instaladores en Node que fusionan los agentes, skills y servidores MCP de Pantheon en la config del CLI que ya usás (OpenCode y Claude Code). Antigravity es una ruta manual sin instalador Pantheon soportado: ver «Antigravity» abajo.

## Agentes

| Agente | Invocar cuando | Notas |
|---|---|---|
| `@apollo` | Cualquier decisión de UI/UX, vista o estilo | Detección de stack primero (tokens CSS `:root` / Tailwind `@theme` / Bootstrap `--bs-*`); cero estilos inline; alto contraste; mobile-first; auditoría visual con Playwright cuando esté disponible. En OpenCode su permiso de edición está acotado por extensión (solo archivos de estilo/template, nunca lógica como `.ts`/`.js`) |
| `@minerva` | Localizar archivos, símbolos o contratos antes de leer | Solo lectura (`write`/`edit`/`bash` denegados); Engram + Codegraph primero; devuelve solo `path:line` y contratos resumidos |
| `@mars` | QA tras cambios de UI/flujos, E2E o chequeos visuales | Solo lectura sobre código de producción; reporta solo `[PASS]`/`[FAIL]` con `archivo:línea`, logs truncados a 20 líneas. En OpenCode su `bash` es una allowlist (`npx playwright*`, `npm test*`, `npm run test*`, `node --test*`), no irrestricto |
| `@vulcan` | Implementar código | Lectura/edición/escritura; cero comentarios inline y cero emojis; separación estricta datos/servicios/vistas; respeta los tokens visuales de Apollo y el stack detectado |

Skills:

- `pantheon-token-hygiene` (obligatoria) — consultar Engram (`mem_search`) y Codegraph antes de lecturas amplias, responder en estilo telegráfico, truncar logs/tests a las últimas 20 líneas y guardar las decisiones clave en Engram al cerrar.
- `pantheon-visual-audit` — protocolo de auditoría con Playwright MCP usado por `@apollo` y `@mars`: reutilizar un servidor de desarrollo ya activo o arrancar uno no bloqueante, inspeccionar viewports 375x812 y 1440x900, árbol de accesibilidad antes que capturas, hallazgos telegráficos.

## ¿Qué adapter uso?

| Tu CLI | Ruta | ¿gentle-ai primero? |
|---|---|---|
| OpenCode | `adapters/opencode/install.mjs` | Sí — crea `opencode.json` |
| Claude Code | `adapters/claude/install.mjs` | No |
| Antigravity | Manual — fusionar `adapters/antigravity/mcp.overlay.json` en `~/.gemini/config/mcp_config.json` (sin instalador Pantheon, sin instalaciones extras) | No |

Los instaladores de OpenCode y Claude Code son Node puro (>= 20), sin dependencias externas. Su estado difiere: OpenCode está verificado de punta a punta; el instalador de Claude Code existe, pero no fue verificado con un CLI de Claude en vivo durante la auditoría. Antigravity no tiene ruta de instalador soportada — `adapters/antigravity/install.mjs` existe en el repo pero es experimental y no soportado; usá los pasos manuales siguientes.

Requisitos comunes: una copia de este repositorio en disco para cada ruta. Las rutas de instalador de OpenCode y Claude Code también necesitan Node.js >= 20. La ruta manual de Antigravity no necesita ni Node ni el CLI `agy`.

## Requisito previo: gentle-ai

Pantheon **no reemplaza** a gentle-ai — se construye encima. Para la ruta OpenCode, gentle-ai es obligatorio primero: provee `~/.config/opencode/opencode.json`, el orquestador, las lentes de revisión, los agentes nativos y el registro de los MCPs `engram`, `context7` y `codegraph` que los agentes Pantheon usan. Sin gentle-ai, Pantheon no instala nada en OpenCode (el instalador sale con error y no escribe).

**Manual de instalación (resumen fiel al sitio oficial):**

- **Sitio oficial:** <https://gentlemanprogramming.com/> — el stack completo (Gentle AI, Engram, Gentle Shell, Guardian Angel) y su documentación.
- **Repositorio:** <https://github.com/Gentleman-Programming/gentle-ai> — código fuente MIT y pasos detallados por sistema operativo.
- **macOS (Homebrew):** `brew install gentleman-programming/tap/gentle-ai`
- **macOS / Linux (curl):** `curl -fsSL https://raw.githubusercontent.com/Gentleman-Programming/gentle-ai/main/scripts/install.sh | bash` — instala la release estable y agrega el directorio al `PATH` de tu shell si hace falta.
- **Windows (PowerShell, desde fuente):** `go install github.com/gentleman-programming/gentle-ai/v5/cmd/gentle-ai@v5.2.0` — los binarios oficiales de Windows y Scoop están temporalmente no disponibles hasta aplicar firma Authenticode pública de confianza; en Windows se instala (y actualiza) desde fuente con Go. `go install` no modifica tu `PATH`: si `gentle-ai` no se encuentra después, agregá `$(go env GOPATH)/bin` (o tu `GOBIN`) una vez y abrí una terminal nueva.
- **Canal beta (cualquier SO con Go):** `curl -fsSL https://raw.githubusercontent.com/Gentleman-Programming/gentle-ai/main/scripts/install.sh | bash -s -- --channel beta` en macOS/Linux, o el `go install` equivalente en Windows.
- **Requisitos generales:** Node.js 18+ y npm, Git 2.38+, tu agente de código (OpenCode, Claude Code, etc.) ya en el `PATH`, y en Windows además Go 1.25.10+.
- **Después de instalar**, ejecutá `gentle-ai` y elegí tus agentes y preset: gentle-ai configura los agentes que ya tenés, nunca instala uno por vos.

> Si ya tenés gentle-ai funcionando en OpenCode — como es el caso tras una instalación normal — no necesitás hacer nada más: pasá directo al inicio rápido de tu adapter.

## Inicio rápido

### OpenCode

Requisitos: gentle-ai instalado primero (provee `~/.config/opencode/opencode.json`, el orquestador, lentes de revisión y agentes nativos — Pantheon nunca los sobrescribe). Si falta `opencode.json`, el instalador sale con error diciéndolo y no escribe nada.

Windows PowerShell:

```powershell
cd C:\path\to\Agents-nel
node adapters/opencode/install.mjs --dry-run
node adapters/opencode/install.mjs
```

macOS / Linux:

```bash
cd ~/path/to/Agents-nel
node adapters/opencode/install.mjs --dry-run
node adapters/opencode/install.mjs
```

Verificación:

1. `~/.config/opencode/opencode.json` ahora contiene `agent.apollo`, `agent.minerva`, `agent.mars` y `agent.vulcan`, más un backup `opencode.json.bak-<timestamp>` al lado.
2. `~/.config/opencode/skills/` contiene las skills enlazadas `pantheon-token-hygiene` y `pantheon-visual-audit`.
3. `~/.config/opencode/AGENTS.md` contiene el bloque `<!-- PANTHEON:START -->`.

Paso siguiente: en OpenCode ejecutá `/reload` — recarga la config en la sesión activa. **No** reinicies OpenCode. Después pedile al orquestador que delegue en `@minerva`, `@apollo`, `@mars` o `@vulcan`.

### Claude Code

Requisitos: Claude Code instalado. El instalador funciona global (default, `~/.claude`) o por proyecto con `--local` (`./.claude` en el directorio actual).

Windows PowerShell:

```powershell
cd C:\path\to\Agents-nel
node adapters/claude/install.mjs --dry-run
node adapters/claude/install.mjs # global: ~/.claude
# o, dentro de tu proyecto:
node adapters/claude/install.mjs --local # local: ./.claude + ./.mcp.json
```

macOS / Linux:

```bash
cd ~/path/to/Agents-nel
node adapters/claude/install.mjs --dry-run
node adapters/claude/install.mjs # global: ~/.claude
# o, dentro de tu proyecto:
node adapters/claude/install.mjs --local # local: ./.claude + ./.mcp.json
```

Verificación:

1. `agents/apollo.md`, `agents/minerva.md`, `agents/mars.md` y `agents/vulcan.md` existen en la carpeta `.claude/agents/` destino.
2. La config MCP (`~/.claude.json` global, `./.mcp.json` con `--local`) contiene entradas `mcpServers` para `engram`, `context7`, `codegraph` y `playwright`.
3. `.claude/CLAUDE.md` contiene el bloque `<!-- PANTHEON:START -->`, y se crearon backups fechados `.bak-<timestamp>` de cada archivo preexistente reemplazado.

Paso siguiente: iniciá una sesión nueva de Claude Code (instalación global: desde cualquier directorio; local: desde el directorio del proyecto) y pedile delegar en los subagentes Pantheon.

### Antigravity

Ruta manual, en 4 pasos — sin instalador Pantheon y sin instalaciones extras. No uses `adapters/antigravity/install.mjs` como ruta soportada: ese instalador existe en el repo pero es experimental y no soportado. El CLI de Antigravity (`agy`) tampoco es requisito: sin él, editar el JSON a mano alcanza.

1. **Fusioná el overlay MCP (ruta verificada).** Abrí o creá `~/.gemini/config/mcp_config.json` (Windows: `%USERPROFILE%\.gemini\config\mcp_config.json`). Fusioná el contenido de `adapters/antigravity/mcp.overlay.json` — las entradas `mcpServers` de `engram`, `context7`, `codegraph` y `playwright` — en el objeto `mcpServers` existente de ese archivo (creá `mcpServers` si está ausente). Fusionar, no sobrescribir: los servidores ya configurados ahí quedan intactos. Esta ubicación `config/` es la única ruta MCP verificada en la auditoría.
2. **Verificá los servidores MCP.** Si ya tenés `agy`, ejecutá `agy mcp list` y confirmá que los servidores fusionados aparecen habilitados. Si no, abrí Antigravity y revisá sus servidores MCP ahí.
3. **Copiá agentes y skills.** Copiá `core/agents/*.md` (`apollo.md`, `minerva.md`, `mars.md`, `vulcan.md`) y `core/skills/pantheon-*` donde tu instalación de Antigravity lea agentes y skills, según su propia documentación. Ninguna ruta de agentes está confirmada acá: en la auditoría, `agy agents` no listó agentes desde ninguna de las ubicaciones candidatas probadas.
4. **Tratá los agentes ausentes como esperado, no como tu error.** Si tu Antigravity no lista los agentes copiados, eso coincide con el resultado de la auditoría descripto arriba; no es un error en tu copia. Hoy lo único verificado de esta ruta es la fusión MCP del paso 1.

Aclaración — frontmatter `permission:`: los archivos de `core/agents/` llevan un bloque `permission:` estilo OpenCode. En esta ruta se copia verbatim: Antigravity no lo aplica ni lo traduce, así que esas restricciones de permisos no aplican acá.

## Qué hacen los instaladores

Los instaladores de OpenCode y Claude Code siguen el mismo contrato:

1. **Dry-run primero.** `--dry-run` imprime cada cambio previsto y no escribe nada — no crea archivos ni directorios.
2. **Backup fechado antes de tocar nada.** Cada archivo a sobrescribir o borrar (configs, agentes, skills, archivos de instrucciones) se copia primero a `<nombre>.bak-<timestamp ISO>` junto al original.
3. **Fusión no destructiva.** Las claves ajenas, agentes nativos, providers y claves API ya presentes en tu config se preservan. Para servidores MCP, el overlay solo completa lo que falta: un `command`, `args` o `url` personalizado por vos siempre gana sobre el overlay. En OpenCode, los permisos de agentes se fusionan en profundidad, así que las claves de permisos existentes no se pierden.
4. **Idempotente.** Reejecutar un instalador (por ejemplo tras actualizar gentle-ai) actualiza solo las entradas propias de Pantheon y nunca duplica bloques de instrucciones.
5. **Solo OpenCode:** el anidamiento defectuoso `mcp.servers.codegraph` se migra a una entrada directa `mcp.codegraph` con `disabled: false`.

Un JSON inválido en una config existente es un fallo limpio para los instaladores de OpenCode y Claude Code: el instalador imprime `ERROR: Invalid JSON in <path>. Fix the file and re-run.` y sale con código 1, sin stack trace. Corregí el JSON y volvé a ejecutar; repetir la instalación es seguro. La ruta manual de Antigravity no tiene instalador que haga este chequeo — si tu JSON fusionado es inválido, corregilo a mano antes de verificar la lista MCP.

## Desinstalar

Los adapters de OpenCode y Claude Code traen un `uninstall.mjs` simétrico junto a su instalador. Remueve solo las entradas propias de Pantheon — los agentes Pantheon, los servidores MCP del overlay de ese adapter, las skills `pantheon-*` enlazadas y el bloque `<!-- PANTHEON:START -->` — mientras claves ajenas, agentes, providers y credenciales de tu config quedan intactos. Cada archivo se respalda a una copia fechada `.bak-<timestamp>` antes de modificarlo o borrarlo, y `--dry-run` imprime cada cambio previsto escribiendo nada. Usá la misma bandera que al instalar (`--local` para instalaciones por proyecto). La ruta manual de Antigravity no tiene comando de desinstalación soportado; removelo a mano como se describe en «Antigravity» arriba.

OpenCode:

```powershell
node adapters/opencode/uninstall.mjs --dry-run
node adapters/opencode/uninstall.mjs
```

Después ejecutá `/reload` en OpenCode (no lo reinicies).

Claude Code:

```powershell
node adapters/claude/uninstall.mjs --dry-run
node adapters/claude/uninstall.mjs # global: ~/.claude
node adapters/claude/uninstall.mjs --local # local: ./.claude + ./.mcp.json
```

Antigravity (ruta manual):

Remové las entradas Pantheon a mano: borrá las entradas `mcpServers` que fusionaste desde `adapters/antigravity/mcp.overlay.json` (`engram`, `context7`, `codegraph`, `playwright`) de `~/.gemini/config/mcp_config.json` — salvo que uses esos servidores para otra cosa — y borrá las copias de `core/agents/*.md` y `core/skills/pantheon-*` que pusiste en el paso 3. El `adapters/antigravity/uninstall.mjs` del repo es experimental y no soportado, igual que su instalador; no es una ruta documentada acá.

Un JSON inválido en una config existente hace fallar igual de limpio a los desinstaladores de OpenCode y Claude Code que a sus instaladores (`ERROR: Invalid JSON in <path>. Fix the file and re-run.`, código de salida 1, nada modificado) — corregí el archivo y volvé a ejecutar.

## Verificar (doctor)

```powershell
node scripts/doctor.mjs
```

El doctor es de solo lectura — no escribe nada. Imprime `[PASS]`/`[FAIL]` por chequeo y sale con código 1 si alguno falla: Node >= 20, `node --check` sobre los scripts de instalación/desinstalación de cada adapter y sobre sí mismo, Playwright pinneado (y sin default anthropic pago) en cada overlay, el modelo free por defecto de OpenCode, las skills y agentes `pantheon-*` presentes en `core/`, y una guarda de drift del README. Ejecutalo después de clonar, y de nuevo tras editar un overlay o instalador. Que la sintaxis de los scripts experimentales de Antigravity pase no los convierte en ruta soportada.

## Dónde viven las configs

| Ruta | Alcance | Archivos |
|---|---|---|
| OpenCode | Global | `%USERPROFILE%\.config\opencode\opencode.json` y `AGENTS.md` en Windows; `~/.config/opencode/opencode.json` y `AGENTS.md` en macOS/Linux |
| Claude Code | Global | `%USERPROFILE%\.claude\` (`agents/`, `skills/`, `CLAUDE.md`) y `%USERPROFILE%\.claude.json` en Windows; `~/.claude/` y `~/.claude.json` en macOS/Linux |
| Claude Code | `--local` | `./.claude/` (`agents/`, `skills/`, `CLAUDE.md`) y `./.mcp.json` en el directorio actual |
| Antigravity | Manual (MCP, verificado) | `~/.gemini/config/mcp_config.json` — fusionar `adapters/antigravity/mcp.overlay.json` ahí; no sobrescribir servidores existentes |
| Antigravity | Manual (agentes/skills) | Copiar `core/agents/*.md` y `core/skills/pantheon-*` donde Antigravity los lea, según su documentación; ninguna ruta confirmada en la auditoría (`agy agents` no listó ninguno desde las ubicaciones probadas) |

El MCP de Playwright corre pinneado vía `npx -y @playwright/mcp@0.0.87` en los overlays de OpenCode y Claude Code y en el overlay de Antigravity usado por la fusión manual. El primer lanzamiento descarga esa versión exacta del registro npm; para pasar a una versión más nueva, editá el string de versión en el overlay del adapter y volvé a ejecutar el instalador (OpenCode/Claude Code) o re-fusioná a mano en `~/.gemini/config/mcp_config.json` (Antigravity).

## Solución de problemas

- **`ERROR: ...opencode.json not found. Install gentle-ai first`** — solo OpenCode. Instalá gentle-ai primero y volvé a ejecutar el instalador Pantheon.
- **`ERROR: Invalid JSON in <path>. Fix the file and re-run.`** — tu archivo de config tiene un error de sintaxis JSON (una coma final es la causa habitual). Para los instaladores de OpenCode y Claude Code, corregilo y volvé a ejecutar: nada de la fusión queda a medias ahí, porque el instalador se detiene limpio con código 1 antes de escribir. En la ruta manual de Antigravity no hay chequeo de instalador — corregí el JSON en `~/.gemini/config/mcp_config.json` a mano y verificá la lista MCP de nuevo.
- **Los agentes no aparecen** — en OpenCode, ejecutá `/reload` (no reinicies). Después verificá que las claves de agentes existan en la config en la ruta de tu SO (ver tabla arriba) y volvé a ejecutar el instalador. Para Claude Code, iniciá una sesión nueva desde el directorio donde instalaste (directorio del proyecto para instalaciones `--local`). Para Antigravity, que los agentes no se listen es el resultado esperado de la auditoría hoy (ver paso 4 arriba), no señal de que copiaste mal; la parte verificada de esa ruta es la fusión MCP.
- **Errores de modelo / créditos en OpenCode** — por defecto los cinco agentes Pantheon usan el modelo gratuito `opencode/muse-ember-1.1-free` (ver `"model"` por agente en `adapters/opencode/overlay.json`). Los modelos free pueden chocar con límites de crédito o velocidad. Para usar otro modelo, cambiá el valor `"model"` en ese overlay antes de reejecutar el instalador. Las rutas de Claude Code y Antigravity usan los modelos y la auth de tu propio CLI, que este paquete no configura.
- **`WARN: symlink failed ... copied instead`** — solo instaladores de OpenCode y Claude Code. Windows sin Modo Desarrollador o sin permisos de administrador no puede crear enlaces simbólicos. Es normal: el instalador cae a copiar archivos, y reejecutar refresca las copias (con backups fechados de las anteriores).
- **El MCP de Playwright no arranca** — se descarga en el primer lanzamiento con `npx -y @playwright/mcp@0.0.87`, que necesita acceso a red al registro npm una vez. Verificá que `node --version` sea >= 20 y que `npx` funcione, después iniciá una sesión nueva.

## FAQ

**¿Necesito una cuenta paga?**

No para instalar Pantheon: los instaladores de OpenCode y Claude Code son scripts Node puros sin dependencias, y la ruta de Antigravity es una edición manual de archivos (Node y `agy` no son requisito ahí). La ruta de OpenCode usa por defecto el modelo gratuito `opencode/muse-ember-1.1-free` (cambiable en `adapters/opencode/overlay.json`). Las rutas de Claude Code y Antigravity usan los modelos y la autenticación que provea tu propia instalación de Claude Code / Antigravity; gentle-ai (requerido para la ruta de OpenCode) tiene sus propios requisitos — ver su documentación.

**¿Va a sobrescribir mi config existente?**

No. Los instaladores de OpenCode y Claude Code respaldan cada archivo a punto de modificar o reemplazar a una copia fechada `.bak-<timestamp>` primero, fusionan sin destruir (tus valores personalizados de MCP `command`/`args`/`url` y todas las claves ajenas sobreviven), y solo actualizan entradas propias de Pantheon; `--dry-run` muestra cada cambio antes de que se escriba nada. La ruta manual de Antigravity no tiene instalador ni backup automático: fusionar el overlay a mano como se indica (agregar las entradas `mcpServers` que faltan, nunca sobrescribir servidores existentes) es lo que mantiene intacta tu config de Antigravity.

**¿Cómo sé que funcionó?**

Ejecutá los pasos de verificación de tu ruta arriba. Para OpenCode y Claude Code: existen las cinco definiciones de agentes, la config MCP lista `playwright`, el markdown de instrucciones contiene el bloque `PANTHEON:START` y se crearon backups fechados. Para Antigravity: los servidores fusionados aparecen en `agy mcp list` (si tenés `agy`) o en la vista MCP de Antigravity — que los agentes aún no se listen es lo esperado hoy, como se describe en los pasos manuales. En OpenCode, ejecutá `/reload` y delegá una tarea chica de solo lectura a `@minerva` (por ejemplo: «localizá dónde está definido X») para verlo responder solo con referencias `path:line`.

## Aprendizaje entre sesiones (Context Engineering)

Los agentes aprenden con portero, inspirado en **Agentic Context Engineering**: cuando un agente corrige algo, no guarda la lección directo en memoria — la deja en un buzón local (`.pantheon/learnings/pending/`, ignorado por git). @minerva actúa de curador: verifica cada nota contra el código real (`path:línea`) y la marca lista o para descarte. Solo tras tu aprobación explícita la nota entra a la memoria activa de Engram, así que cada sesión nueva arranca sabiendo lo ya corregido — y ningún agente puede contaminar la base con una regla mala sin tu visto bueno. Detalle completo en la skill `pantheon-context-engineering`.

## Créditos

Pantheon existe sobre una base que no es nuestra: **[gentle-ai](https://github.com/Gentleman-Programming/gentle-ai)** y su ecosistema **[Gentleman Programming](https://gentlemanprogramming.com/)**, creado por **Alan Buscaglia** y una comunidad de miles de desarrolladores. De ellos vienen el flujo ODD, el consumo de memoria con Engram, las skills curadas y la revisión basada en evidencia sobre los que Zeus y los demás dioses de Pantheon se apoyan. Gracias por abrir el camino — este proyecto es una extensión respetuosa de ese trabajo, no un reemplazo.

## Licencia y distribución

Pantheon se publica bajo la Licencia MIT — ver [LICENSE](LICENSE). La versión actual está registrada en [VERSION](VERSION) (ver [CHANGELOG.md](CHANGELOG.md) para lo que cambió en cada release). La distribución es el repositorio mismo: clonalo o copialo, ejecutá `node scripts/doctor.mjs` para verificar tu copia y después corré el instalador para OpenCode o Claude Code — o seguí los pasos manuales de Antigravity. Nada se publica en un registro de paquetes; el string de versión vive en `VERSION` y en el changelog, no en un tag de registro.

## Arquitectura del repositorio

```
core/ # Fuente de verdad agnóstica al CLI (Markdown puro)
 agents/ # zeus.md, apollo.md, minerva.md, mars.md, vulcan.md (sin prefijo pantheon-)
 skills/
 pantheon-token-hygiene/ # SKILL.md
 pantheon-visual-audit/ # SKILL.md
adapters/
 opencode/ # overlay.json, AGENTS.pantheon.md, install.mjs, uninstall.mjs
 claude/ # mcp.overlay.json, CLAUDE.pantheon.md, install.mjs, uninstall.mjs
 antigravity/ # mcp.overlay.json (ruta manual), AGENTS.pantheon.md, install.mjs + uninstall.mjs (experimental, no soportado)
scripts/
 doctor.mjs # Verificación read-only (node scripts/doctor.mjs)
SPEC.md # Spec de diseño
README.md # Esta guía (español)
README.en.md # English version
CHANGELOG.md # Notas de release
LICENSE # MIT
VERSION # Versión actual
```

- **`core/`** es Markdown (con una salvedad de OpenCode, abajo). Los archivos de agente no llevan prefijo `pantheon-` (`apollo.md` pelado); las skills conservan el prefijo `pantheon-` para no colisionar con las skills de gentle-ai. Los archivos de agente incluyen un bloque frontmatter `permission:` estilo OpenCode, copiado verbatim a los otros CLI: Claude Code y Antigravity no lo traducen ni lo aplican.
- **`adapters/opencode/`** inyecta los agentes en el bloque `"agent"` de `opencode.json`, enlaza las skills y escribe el bloque de constitución Pantheon en `AGENTS.md`.
- **`adapters/claude/`** copia los agentes y enlaza las skills bajo `.claude/`, fusiona los servidores MCP y escribe el bloque en `CLAUDE.md`.
- **`adapters/antigravity/`** provee `mcp.overlay.json` para la ruta manual: fusionarlo a mano en `~/.gemini/config/mcp_config.json`, la única ruta MCP verificada en la auditoría. Sus `install.mjs`/`uninstall.mjs` son experimentales y no soportados, y ninguna ruta de agentes/skills está confirmada (`agy agents` no listó ninguno desde las ubicaciones probadas).

Ver [SPEC.md](SPEC.md) para el diseño completo.
