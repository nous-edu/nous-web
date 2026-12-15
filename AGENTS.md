# AGENTS.md · nous-web

Instrucciones para asistentes de IA (Claude Code, GitHub Copilot, Cursor, Codex) que trabajen en este repo.
Las personas también deberían leerlo: resume las reglas que más se rompen.

**Proyecto:** Nous, plataforma de orientación vocacional (estudiante busca carrera → ve universidades y programas).
**Este repo:** Next.js 16 (App Router) · TypeScript · Tailwind 4 · ESLint · Prettier.

## Reglas para todo el proyecto

1. **Lee antes de cambiar código:** [03-arquitectura-hexagonal.md](https://github.com/nous-edu/nous-docs/blob/develop/03-arquitectura-hexagonal.md), [04-equipo-y-responsabilidades.md](https://github.com/nous-edu/nous-docs/blob/develop/04-equipo-y-responsabilidades.md) y [07-convenciones-de-codigo.md](https://github.com/nous-edu/nous-docs/blob/develop/07-convenciones-de-codigo.md).
2. **Solo toca las carpetas del issue en el que trabajas.** Cada carpeta tiene un dueño (ver `.github/CODEOWNERS`). Si hace falta cambiar algo de otro, dilo en vez de hacerlo.
3. **Contratos de API:** respeta los ejemplos de [api/contratos](https://github.com/nous-edu/nous-docs/blob/develop/api/contratos/README.md) (nombres en `camelCase`, fechas ISO UTC, dinero como entero en COP, errores `ProblemDetails`, JWT HS256 con claim `role`). No cambies un contrato sin que el humano lo confirme.
4. **Nunca escribas secretos** (contraseñas, `JWT_SECRET`, API keys, cadenas de conexión reales) en código, pruebas, commits ni documentación. Usa variables de entorno y actualiza `.env.example` con valores falsos.
5. **No edites migraciones ya mergeadas.** Para cambiar la base de datos crea una migración nueva.
6. **Pruebas:** todo caso de uso nuevo lleva su prueba. Antes de terminar, corre los mismos comandos que el CI (abajo) y asegúrate de que pasan.
7. **Git:** rama `feature/<n>-descripcion` desde `develop`; commits con Conventional Commits en español (`feat(catalogo): filtrar programas por ciudad`); PR a `develop` con `Closes #<n>`. No hagas push a `main` ni a `develop`, ni merge de PRs.
8. **No agregues dependencias** sin que el humano lo pida (una dependencia nueva por PR).
9. **No inventes:** si un endpoint, campo o regla no está en la documentación o en el issue, pregunta.
10. Escribe en **español** los mensajes de commit, comentarios y textos de la interfaz.

## Arquitectura de este repo

```
src/app/(public)/        páginas del estudiante (ND-1)
src/app/universidad/     portal de universidades (LP)
src/app/admin/           panel de administración (LP)
src/features/<feature>/  components/, hooks/, api.ts, mocks/ de cada funcionalidad
src/shared/ui/           sistema de diseño (ND-1): botones, inputs, tarjetas...
src/shared/api/          httpClient.ts: el ÚNICO lugar que hace fetch
src/shared/config/       env.ts: el ÚNICO lugar que lee process.env
src/types/               tipos de los contratos
```

- **Ningún componente hace `fetch` directo ni lee `process.env`.** Usa `src/features/<x>/api.ts`, que llama a `http()` de `src/shared/api/httpClient.ts`.
- Mientras un endpoint no exista, `api.ts` devuelve datos de `mocks/` copiados de [api/contratos](https://github.com/nous-edu/nous-docs/blob/develop/api/contratos/README.md).
- Componentes visuales: usa los de `src/shared/ui`. Si falta uno, créalo en `src/features/<x>/components` (no en `shared/ui`, que es de ND-1).
- Estilo: colores y tipografía de [12-diseno-ui.md](https://github.com/nous-edu/nous-docs/blob/develop/12-diseno-ui.md) con clases de Tailwind; nada de colores sueltos.
- El token JWT va en cookie `httpOnly`, nunca en `localStorage`.
- `next.config.ts` debe mantener `output: "standalone"` (Azure) y la regla de `turbopack` para Tailwind.

## Comandos (los mismos del CI)

```bash
npm ci
npm run lint
npm run format:check
npm test --if-present
npm run build
```

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
