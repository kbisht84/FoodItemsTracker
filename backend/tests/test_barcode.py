from unittest.mock import AsyncMock, patch

import pytest

from app.schemas.food_item import BarcodeResult
from app.services import open_food_facts


@pytest.mark.asyncio
async def test_lookup_barcode_found():
    mock_result = BarcodeResult(
        found=True,
        barcode="3017620422003",
        name="Nutella",
        brand="Ferrero",
        image_url="https://example.com/nutella.jpg",
        category="Spreads",
    )
    with patch.object(open_food_facts, "lookup_barcode", new=AsyncMock(return_value=mock_result)):
        result = await open_food_facts.lookup_barcode("3017620422003")
    assert result.found is True
    assert result.name == "Nutella"
    assert result.brand == "Ferrero"


@pytest.mark.asyncio
async def test_lookup_barcode_not_found():
    mock_result = BarcodeResult(found=False, barcode="0000000000000")
    with patch.object(open_food_facts, "lookup_barcode", new=AsyncMock(return_value=mock_result)):
        result = await open_food_facts.lookup_barcode("0000000000000")
    assert result.found is False


def test_barcode_endpoint_found(client):
    mock_result = BarcodeResult(
        found=True,
        barcode="3017620422003",
        name="Nutella",
        brand="Ferrero",
    )
    with patch("app.routers.barcode.lookup_barcode", new=AsyncMock(return_value=mock_result)):
        resp = client.get("/api/v1/barcode/3017620422003")
    assert resp.status_code == 200
    data = resp.json()
    assert data["found"] is True
    assert data["name"] == "Nutella"


def test_barcode_endpoint_not_found(client):
    mock_result = BarcodeResult(found=False, barcode="0000000000000")
    with patch("app.routers.barcode.lookup_barcode", new=AsyncMock(return_value=mock_result)):
        resp = client.get("/api/v1/barcode/0000000000000")
    assert resp.status_code == 200
    assert resp.json()["found"] is False
