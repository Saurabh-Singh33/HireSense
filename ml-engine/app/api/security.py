import hmac
import os

from fastapi import HTTPException


def require_internal_service_key(provided_key: str | None) -> None:
    configured_key = os.getenv("ML_INTERNAL_SERVICE_KEY", "")
    if not configured_key:
        if os.getenv("APP_ENV", "development").lower() == "production":
            raise HTTPException(
                status_code=503,
                detail={"message": "Internal service authentication is not configured."},
            )
        return

    if not provided_key or not hmac.compare_digest(
        provided_key.encode("utf-8"),
        configured_key.encode("utf-8"),
    ):
        raise HTTPException(
            status_code=403,
            detail={"message": "Internal service access is required."},
        )
