# rumbo-web

Frontend de **Rumbo**: portal del estudiante, portal de universidades y panel de administración.

| | |
|---|---|
| **Stack** | Next.js (App Router) · TypeScript · Tailwind CSS · ESLint + Prettier · Vitest + Testing Library |
| **Equipo** | `node` — ND-1 (portal estudiante, UI base, test vocacional), ND-2 (auth, portal universidad, admin) |
| **Puerto local** | 3000 |
| **Despliegue** | Azure App Service, Next.js `standalone` (`.github/workflows/deploy.yml`) |
| **Organización** | Por funcionalidades: `src/features/*`, `src/shared/*` ([detalle](https://github.com/rumbo-edu/rumbo-docs/blob/develop/03-arquitectura-hexagonal.md#rumbo-web-nextjs)) |
| **Diseño** | Figma: _pegar enlace_ |

## Mapa de rutas
```
/                         inicio + buscador
/buscar                   resultados con filtros
/carreras/[slug]          detalle de carrera y universidades que la ofrecen
/programas/[id]           detalle de programa + solicitar información
/universidades/[id]       perfil de universidad
/test                     test vocacional y resultados
/favoritos                favoritos y comparador
/login  /registro
/universidad/*            portal de la universidad (rol University)
/admin/*                  panel admin (rol Admin)
```

## Correr en local
```bash
cp .env.example .env.local
npm install
npm run dev
```

## Scripts
`npm run dev` · `npm run build` · `npm run lint` · `npm test`

Antes de contribuir lee [CONTRIBUTING.md](CONTRIBUTING.md).
