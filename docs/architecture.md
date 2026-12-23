# HireSense architecture

HireSense is organized as three independently runnable services:

- **`client/`** is a React single-page application served by Vite. Its Axios client targets the configured API URL, and Vite proxies `/api` to the Express service during local development.
- **`server/`** is an Express API. The app configures security, request logging, JSON parsing, centralized 404/error responses, and the `/api/health` route. MongoDB connectivity is isolated in `src/config/database.js` and is only attempted when `MONGODB_URI` is configured.
- **`ml-engine/`** is a FastAPI service with its own API router and `/health` endpoint. NLP and model code can be added under `app/` in later phases.
- The root npm scripts coordinate the three development processes with `concurrently`; each service can also be started on its own.

The services communicate over local HTTP in development. Authentication, persistence models, resume processing, and ML inference are intentionally outside the Phase 1 scope.
