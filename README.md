# HireSense

HireSense is a production-oriented foundation for an AI-powered resume analyzer. It is structured as three independent services: a React web client, an Express API, and a Python/FastAPI ML service.

## Technology stack

- **Frontend:** React, Vite, JavaScript, Tailwind CSS, React Router DOM, Axios, Lucide React
- **Backend:** Node.js, Express, MongoDB/Mongoose, dotenv, cors, helmet, morgan, zod
- **ML service:** Python, FastAPI, Uvicorn, PyMuPDF, python-multipart, python-dotenv
- **Development:** npm workspaces are kept independent per service; `concurrently` runs all services from the root

## Architecture

- `client/` contains the single-page web application. Vite proxies `/api` to the local Express server; `VITE_API_URL` can override the Axios base URL.
- `server/` contains the REST API, middleware, health route, and a separate Mongoose connection module. The API can start without MongoDB configured; it connects when `MONGODB_URI` is set.
- `ml-engine/` contains the FastAPI application and API route modules, ready for later NLP and ML components.
- `docs/architecture.md` describes service boundaries and local communication.

See the service folders for their detailed structure.

## Requirements

- Node.js 20 or newer and npm
- Python 3.10 or newer
- MongoDB is optional for Phase 1; configure it when persistence is introduced

## Installation

From the project root:

```powershell
npm run install:all
python -m venv ml-engine\.venv
ml-engine\.venv\Scripts\python.exe -m pip install -r ml-engine\requirements.txt
```

If PowerShell blocks the venv activation script, the commands above do not require activation. The `dev:ml` launcher automatically uses `ml-engine\.venv` when it exists. Otherwise, make sure `python` (or the `PYTHON` environment variable) points to a Python installation with the ML service requirements installed.

## Environment setup

Copy the example files to `.env` in their respective service folders:

```powershell
Copy-Item client\.env.example client\.env
Copy-Item server\.env.example server\.env
Copy-Item ml-engine\.env.example ml-engine\.env
```

Set `MONGODB_URI` in `server\.env` only when you want the API to connect to MongoDB. Keep actual `.env` files and credentials out of version control; `.gitignore` excludes them.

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

## Project structure

```text
HireSense/
├── client/                 # React + Vite web app
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── components/     # common, layout, ui
│       ├── pages/          # auth, candidate, recruiter, dashboard
│       ├── routes/
│       ├── services/
│       ├── hooks/
│       ├── context/
│       ├── utils/
│       └── constants/
├── server/                 # Express API
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── models/
│       ├── routes/
│       ├── services/
│       ├── utils/
│       └── validators/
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

**Phase 1 — project initialization and architecture.** This phase provides service scaffolding, environment examples, a basic client placeholder, and health endpoints. Authentication, resume uploads/parsing, database models, NLP, and ML inference are not implemented.
