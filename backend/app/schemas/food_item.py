from datetime import date, datetime

from pydantic import BaseModel, computed_field


class FoodItemCreate(BaseModel):
    name: str
    barcode: str | None = None
    brand: str | None = None
    image_url: str | None = None
    category: str | None = None
    expiry_date: date
    quantity: int = 1
    notes: str | None = None
    notification_id: str | None = None


class FoodItemUpdate(BaseModel):
    name: str | None = None
    brand: str | None = None
    expiry_date: date | None = None
    quantity: int | None = None
    notes: str | None = None
    notification_id: str | None = None


class FoodItemResponse(BaseModel):
    id: int
    user_id: int | None
    barcode: str | None
    name: str
    brand: str | None
    image_url: str | None
    category: str | None
    expiry_date: date
    quantity: int
    notes: str | None
    notification_id: str | None
    created_at: datetime
    updated_at: datetime

    @computed_field
    @property
    def days_until_expiry(self) -> int:
        return (self.expiry_date - date.today()).days

    model_config = {"from_attributes": True}


class BarcodeResult(BaseModel):
    found: bool
    barcode: str
    name: str | None = None
    brand: str | None = None
    image_url: str | None = None
    category: str | None = None
