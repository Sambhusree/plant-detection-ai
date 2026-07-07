"""Integration tests for auth API."""
import pytest


def test_auth_module_imports():
    from app.api.v1.auth import router
    assert router is not None
    assert router.prefix == "/auth"
