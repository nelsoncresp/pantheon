---
name: pantheon-context-engineering
description: Agentic Context Engineering (ACE) para Pantheon — buzón de lecciones pendientes, curador @minerva que verifica contra el código, aprobación humana y memoria activa en Engram. Nada entra a la base sin revisión humana.
---

# Pantheon Context Engineering (ACE)

Flujo de aprendizaje con portero. Ninguna lección entra a la memoria activa sin pasar por buzón, curaduría y aprobación humana.

## Flujo

1. **Buzón (todo agente, al descubrir una corrección):** en vez de guardar directo, deja una nota pendiente en `.pantheon/learnings/pending/<slug>.md` (directorio local, ignorado por git) con: qué falló, qué se corrigió, evidencia `path:línea`, y el patrón/regla propuesto en una línea.
2. **Curaduría (@minerva):** contrasta cada nota contra el código real. Si el código no respalda la lección, la marca para descarte con la evidencia (`path:línea` que contradice). Si la respalda, la marca lista para aprobación.
3. **Aprobación humana:** el usuario revisa las notas listas. Nada se activa sin su OK explícito.
4. **Activación:** aprobada la nota, Zeus la guarda con `mem_save` (memoria activa) y mueve el archivo a `.pantheon/learnings/approved/`. Rechazada, se mueve a `rejected/` con la razón.
5. **Arranque:** cada sesión consulta Engram (`mem_context`/`mem_search`) antes de trabajar, así las lecciones aprobadas están disponibles desde el inicio y el mismo error no se repite.

## Reglas

- El buzón es local (`%USERPROFILE%` proyecto/.pantheon`): nunca se commitea; puede contener contexto sensible del proyecto.
- El curador no aprueba: solo verifica y propone. La aprobación es siempre humana.
- Una nota sin evidencia `path:línea` verificable no pasa la curaduría.
- Las notas urgentes de seguridad pueden saltar la fila del buzón solo si el usuario lo autoriza en la misma sesión; aun así quedan registradas.
