"""Integration tests for scan API."""
import pytest


def test_scan_module_imports():
    from app.api.v1.scan import router
    assert router is not None
    assert router.prefix == "/scan"
