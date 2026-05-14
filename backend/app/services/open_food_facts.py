from collections import OrderedDict

import httpx

from app.config import settings
from app.schemas.food_item import BarcodeResult

_cache: OrderedDict[str, BarcodeResult] = OrderedDict()
_CACHE_MAX = 500

_NAME_FIELDS = ["product_name_en", "product_name", "generic_name"]
_BRAND_FIELDS = ["brands"]
_IMAGE_FIELDS = ["image_front_display_url", "image_url"]
_CATEGORY_FIELDS = ["main_category_en", "categories"]


def _first_nonempty(product: dict, fields: list[str]) -> str | None:
    for f in fields:
        val = product.get(f)
        if val and str(val).strip():
            return str(val).strip()
    return None


async def lookup_barcode(barcode: str) -> BarcodeResult:
    if barcode in _cache:
        return _cache[barcode]

    url = f"{settings.OFF_BASE_URL}/product/{barcode}.json"
    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            for attempt in range(2):
                try:
                    resp = await client.get(url)
                    break
                except httpx.TransportError:
                    if attempt == 1:
                        raise
    except Exception:
        return BarcodeResult(found=False, barcode=barcode)

    if resp.status_code == 404:
        return BarcodeResult(found=False, barcode=barcode)

    data = resp.json()
    if data.get("status") != 1 or "product" not in data:
        return BarcodeResult(found=False, barcode=barcode)

    product = data["product"]
    result = BarcodeResult(
        found=True,
        barcode=barcode,
        name=_first_nonempty(product, _NAME_FIELDS),
        brand=_first_nonempty(product, _BRAND_FIELDS),
        image_url=_first_nonempty(product, _IMAGE_FIELDS),
        category=_first_nonempty(product, _CATEGORY_FIELDS),
    )

    if len(_cache) >= _CACHE_MAX:
        _cache.popitem(last=False)
    _cache[barcode] = result
    return result
