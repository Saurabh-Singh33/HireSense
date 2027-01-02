import os
from pathlib import Path

import uvicorn
from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parents[1] / ".env")

if __name__ == "__main__":
    production = os.getenv("APP_ENV", "development").lower() == "production"
    host = os.getenv("ML_SERVICE_HOST", "0.0.0.0" if production else "127.0.0.1")
    port = int(os.getenv("PORT", os.getenv("ML_SERVICE_PORT", "8000")))
    if not 1 <= port <= 65535:
        raise ValueError("PORT or ML_SERVICE_PORT must be between 1 and 65535.")

    uvicorn.run(
        "app.main:app",
        host=host,
        port=port,
        reload=not production,
    )
