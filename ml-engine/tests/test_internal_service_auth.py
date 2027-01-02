import pytest
from fastapi import HTTPException

from app.api.security import require_internal_service_key
from app.main import validate_production_settings


def test_internal_key_is_optional_only_in_development(monkeypatch):
    monkeypatch.setenv("APP_ENV", "development")
    monkeypatch.delenv("ML_INTERNAL_SERVICE_KEY", raising=False)
    require_internal_service_key(None)


def test_configured_internal_key_is_required(monkeypatch):
    monkeypatch.setenv("APP_ENV", "development")
    monkeypatch.setenv("ML_INTERNAL_SERVICE_KEY", "a" * 32)
    with pytest.raises(HTTPException) as error:
        require_internal_service_key(None)
    assert error.value.status_code == 403
    require_internal_service_key("a" * 32)


def test_production_requires_a_strong_internal_key(monkeypatch):
    monkeypatch.setenv("APP_ENV", "production")
    monkeypatch.delenv("ML_INTERNAL_SERVICE_KEY", raising=False)
    with pytest.raises(RuntimeError, match="ML_INTERNAL_SERVICE_KEY"):
        validate_production_settings()
    with pytest.raises(HTTPException) as error:
        require_internal_service_key(None)
    assert error.value.status_code == 503


def test_production_rejects_short_internal_key(monkeypatch):
    monkeypatch.setenv("APP_ENV", "production")
    monkeypatch.setenv("ML_INTERNAL_SERVICE_KEY", "short")
    with pytest.raises(RuntimeError, match="at least 32 bytes"):
        validate_production_settings()
