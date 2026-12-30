# HireSense architecture

HireSense is organized as three independently runnable services:

- **`client/`** is a React single-page application served by Vite. Auth screens and role-specific dashboards use React Context for client state. Axios sends credential cookies and the CSRF header to the API; Vite proxies `/api` to Express during local development.
- **`server/`** is an Express API. It configures Helmet, exact-origin credentialed CORS, request logging, JSON/cookie parsing, CSRF checks, centralized validation/errors, auth and profile routes, plus `/api/health`. MongoDB connectivity is isolated in `src/config/database.js`; the server connects before listening.
- **Authentication** uses a Mongoose `User` model, bcryptjs password hashes, and seven-day signed JWTs in an HTTP-only `SameSite=Strict` cookie. `requireAuth` loads the user from the cookie and `requireRole` applies backend candidate/recruiter authorization. No JWT is returned to or persisted by browser storage.
- **CSRF**: every unsafe API method requires the configured frontend `Origin` and `X-CSRF-Protection: 1`. CORS permits credentials only for that frontend origin; browser forms cannot set the custom header. Postman writes must include both headers.
- **`ml-engine/`** is a FastAPI service with its own API router and `/health` endpoint. NLP and model code can be added under `app/` in later phases.
- The root npm scripts coordinate the three development processes with `concurrently`; each service can also be started on its own.

The client and API communicate over HTTP in development; the API connects to MongoDB at startup. The ML service remains standalone and is not called by the API. Email delivery/password reset, resume processing, and ML inference are not implemented.
