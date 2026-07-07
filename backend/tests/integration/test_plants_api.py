"""Integration tests for plants API."""
import pytest


def test_plants_module_imports():
    from app.api.v1.plants import router
    assert router is not None
    assert router.prefix == "/plants"
