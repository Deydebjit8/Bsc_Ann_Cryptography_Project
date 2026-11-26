# Frontend — React + TypeScript + Tailwind CSS

Web client for the ANN Information Security project's REST API. See the [repo root README](../README.md) for the full picture (architecture, backend, Docker, deploy).

```bash
npm install
cp .env.example .env     # set VITE_API_BASE_URL if the backend isn't on localhost:8000
npm run dev               # http://localhost:5173
npm run build              # type-checks + builds to dist/
npm run lint
```

Scaffolded with [Vite](https://vite.dev)'s `react-ts` template; linted with [oxlint](https://oxc.rs).
