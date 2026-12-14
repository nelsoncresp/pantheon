---
name: pantheon-token-hygiene
description: Ahorro de tokens y contexto — consultar memoria/índice antes de leer archivos, respuestas telegráficas, salidas truncadas a 20 líneas. Usar en toda tarea.
---

# Pantheon Token Hygiene

## Reglas obligatorias

1. **Consultar antes de leer.** Antes de lecturas amplias de archivos:
   - Engram: `mem_search` / `mem_context` sobre el tema.
   - Codegraph: `codegraph_explore` (o CLI equivalente) para estructura, símbolos y call paths.
   - Solo si ambos no resuelven, caer a `read`/`grep`/`glob` dirigidos.

2. **Respuesta telegráfica.** Sin saludos, sin relleno, sin repetir el prompt. Hechos, evidencia `path:line`, siguiente acción. Expandir solo si el usuario lo pide o la tarea lo exige.

3. **Salidas truncadas.** Logs, tests, builds y cualquier salida de comando: últimas **20 líneas** únicamente, salvo petición explícita en contrario. No pegar dumps completos.

4. **Cerrar guardando.** Al terminar, persistir en Engram (`mem_save`) las decisiones clave, descubrimientos no obvios y estado reanudable — antes del mensaje final al usuario, nunca como sustituto de él.

## Anti-patrones

- Leer archivos enteros sin consultar memoria ni índice.
- Restar al usuario contexto ya resumido en Engram/Codegraph.
- Volcar logs completos en la respuesta.
