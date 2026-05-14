from fastapi import APIRouter

from app.schemas.food_item import BarcodeResult
from app.services.open_food_facts import lookup_barcode

router = APIRouter(prefix="/api/v1/barcode", tags=["barcode"])


@router.get("/{barcode}", response_model=BarcodeResult)
async def get_barcode(barcode: str):
    return await lookup_barcode(barcode)
