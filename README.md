# HireSense

HireSense is a production-oriented foundation for an AI-powered resume analyzer. It is structured as three independent services: a React web client, an Express API, and a Python/FastAPI ML service. Phase 2 adds cookie-based authentication, candidate/recruiter roles, and account profile management.

## Technology stack

- **Frontend:** React, Vite, JavaScript, Tailwind CSS, React Router DOM, Axios, Lucide React
- **Backend:** Node.js, Express, MongoDB/Mongoose, bcryptjs, jsonwebtoken, cookie-parser, express-rate-limit, dotenv, cors, helmet, morgan, zod
- **ML service:** Python, FastAPI, Uvicorn, PyMuPDF, python-multipart, python-dotenv
- **Development:** npm workspaces are kept independent per service; `concurrently` runs all services from the root

## Architecture

- `client/` contains the single-page web application. React Context initializes the session from `/api/auth/me`; Axios sends the HTTP-only cookie and CSRF header. Vite proxies `/api` to the local Express server; `VITE_API_URL` can override the Axios base URL.
- `server/` contains the REST API, validation, auth services/controllers, middleware, and a Mongoose user model. The API connects to MongoDB before listening and reports the connection state from its health route.
- `ml-engine/` contains the FastAPI application and API route modules, ready for later NLP and ML components.
- `docs/architecture.md` describes service boundaries and local communication.

Registration hashes passwords before saving. Login and registration issue a signed JWT only in an HTTP-only cookie. Backend middleware verifies the cookie and enforces the candidate/recruiter role; the frontend route guards only improve navigation and are not the security boundary.

## Requirements

- Node.js 20.19 or newer and npm
- Python 3.10 or newer
- A local MongoDB server listening on `127.0.0.1:27017` for the default development configuration

## Installation

From the project root:

```powershell
npm run install:all
python -m venv ml-engine\.venv
ml-engine\.venv\Scripts\python.exe -m pip install -r ml-engine\requirements.txt
```

If PowerShell blocks the venv activation script, the commands above do not require activation. The `dev:ml` launcher automatically uses `ml-engine\.venv` when it exists. Otherwise, make sure `python` (or the `PYTHON` environment variable) points to a Python installation with the ML service requirements installed.

## Environment setup

Create local `.env` files from the examples only if they do not already exist (this preserves configured secrets):

```powershell
if (!(Test-Path client\.env)) { Copy-Item client\.env.example client\.env }
if (!(Test-Path server\.env)) { Copy-Item server\.env.example server\.env }
if (!(Test-Path ml-engine\.env)) { Copy-Item ml-engine\.env.example ml-engine\.env }
```

The server example configures the local `hiresense` database at `mongodb://127.0.0.1:27017/hiresense`. Start the MongoDB Windows service before starting the API. Set `JWT_SECRET` in `server\.env` to a random value of at least 32 bytes. Generate one with:

```powershell
node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"
```

Set `CLIENT_URL` to the exact browser origin trusted by the API (local default `http://localhost:5173`). Keep actual `.env` files and credentials out of version control; `.gitignore` excludes them. MongoDB creates the database when the application first writes data.

## Run the services

Run all three from the root:

```powershell
npm run dev
```

Or run one service:

```powershell
npm run dev:client
npm run dev:server
npm run dev:ml
```

Local URLs:

- Web client: <http://localhost:5173>
- Express health: <http://localhost:5000/api/health>
- FastAPI health: <http://localhost:8000/health>
- FastAPI OpenAPI docs: <http://localhost:8000/docs>

## Authentication and profile API

All responses use `{ "status": "success", "data": ... }` or `{ "status": "error", "message": ... }`. Validation errors may include an `errors` array. The JWT is never returned in a response body.

| Method | Path | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Validate and create a candidate/recruiter; sets the session cookie |
| `POST` | `/api/auth/login` | Public, rate-limited | Verify credentials; sets the session cookie |
| `POST` | `/api/auth/logout` | Public | Expires the session cookie |
| `GET` | `/api/auth/me` | Signed in | Get the current user, without password data |
| `GET` | `/api/users/profile` | Signed in | Read account profile |
| `PATCH` | `/api/users/profile` | Signed in | Update the full name only; role and email cannot be changed here |
| `GET` | `/api/users/candidate/dashboard` | Candidate | Example candidate-only authorization check |
| `GET` | `/api/users/recruiter/dashboard` | Recruiter | Example recruiter-only authorization check |
| `GET` | `/api/health` | Public | API and MongoDB health |

Registration JSON:

```json
{
  "name": "Alex Candidate",
  "email": "alex@example.com",
  "password": "SecurePass123",
  "confirmPassword": "SecurePass123",
  "role": "candidate",
  "termsAccepted": true
}
```

Passwords require at least 8 characters with lowercase, uppercase, and a number, and are limited to bcrypt's 72-byte input. Roles are `candidate` or `recruiter`. Duplicate email returns HTTP 409; incorrect login credentials use the same generic message.

### Postman checks

Use `http://localhost:5000` as the base URL and enable Postman's cookie jar. For every `POST` or `PATCH` request, add these headers:

```text
Origin: http://localhost:5173
X-CSRF-Protection: 1
Content-Type: application/json
```

Try these requests in order:

1. Register a candidate with the JSON above. Confirm a `hiresense_token` cookie is stored and marked `HttpOnly`; the response must not contain a password or token.
2. Register again with the same email (409), then try an invalid email (400).
3. `GET /api/auth/me` and `GET /api/users/profile` should return the signed-in user.
4. `PATCH /api/users/profile` with `{ "name": "Alex Updated" }` should succeed. Adding `"role": "recruiter"` should fail validation.
5. `GET /api/users/candidate/dashboard` succeeds. `GET /api/users/recruiter/dashboard` returns 403 for the candidate.
6. Register a recruiter and repeat those two dashboard checks; the recruiter gets the inverse result.
7. `POST /api/auth/login` with valid credentials sets a cookie. Invalid credentials return 401 with a generic message.
8. `POST /api/auth/logout` clears the cookie. Clear/disable the cookie jar and retry `/api/auth/me`; it should return 401.
9. Remove the `Origin` or `X-CSRF-Protection` header from a write request; the request should be rejected with 403.

Login is limited to 10 attempts per 15-minute window per client. Production cookies are `Secure`; local HTTP development cookies are not. Cookies are HTTP-only, `SameSite=Strict`, and scoped to `/api`.

### Security and CSRF

- Passwords use bcryptjs hashes; the Mongoose password field is excluded from default queries and public responses.
- JWTs are signed with `JWT_SECRET` and only placed in the HTTP-only cookie. They are not stored in browser storage.
- CORS allows only the configured `CLIENT_URL` and credentials. Production must use HTTPS so the cookie's `Secure` attribute is enabled.
- Unsafe requests require the exact configured `Origin` and the `X-CSRF-Protection: 1` custom header. The browser client sends that header; CORS preflight permits only the trusted origin. The cookie also uses `SameSite=Strict`. Together these prevent cross-site forms from issuing authenticated mutations. Non-browser clients such as Postman must set both headers for write requests.
- Because the cookie is `SameSite=Strict`, production client and API hosts must be same-site. A cross-site deployment needs an intentional cookie/CSRF policy change.
- The login limiter uses its default in-memory store; a multi-instance deployment should use a shared rate-limit store. Logout clears the browser cookie, but there is no token-denylist: a separately copied token remains valid until its seven-day expiry.

Forgot Password is an informational page only. There is no reset endpoint or email provider configured, and no reset email is sent.
The registration form requires terms acceptance, but legal terms/privacy documents have not been supplied or authored in this phase.

## Project structure

```text
HireSense/
├── client/                 # React + Vite web app
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── components/     # common, layout, ui
│       ├── pages/          # auth, candidate, recruiter, profile
│       ├── routes/         # public and role-protected routes
│       ├── services/       # API and auth clients
│       ├── hooks/
│       ├── context/        # cookie-backed auth state
│       ├── utils/
│       └── constants/
├── server/                 # Express API
│   └── src/
│       ├── config/
│       ├── controllers/    # auth and user handlers
│       ├── middleware/     # auth, roles, CSRF, validation, errors
│       ├── models/         # User
│       ├── routes/
│       ├── services/       # password and profile operations
│       ├── utils/
│       └── validators/     # Zod request schemas
├── ml-engine/              # FastAPI microservice
│   ├── app/
│   │   ├── api/routes/
│   │   ├── core/
│   │   ├── services/
│   │   ├── schemas/
│   │   └── utils/
│   └── tests/
└── docs/
```

## Current development phase

**Phase 2 - authentication and premium account UI.** Registration, login, logout, cookie-based sessions, current-user/profile endpoints, candidate/recruiter authorization, and responsive account dashboards are implemented. Password-reset email, resume upload/parsing, candidate matching, recruiter applicant management, and ML inference are not implemented.
