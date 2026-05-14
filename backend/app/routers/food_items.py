from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.food_item import FoodItemCreate, FoodItemResponse, FoodItemUpdate
from app.services import food_item_service

router = APIRouter(prefix="/api/v1/items", tags=["items"])


@router.get("/expiring-soon", response_model=list[FoodItemResponse])
def list_expiring_soon(days: int = Query(default=3, ge=1, le=365), db: Session = Depends(get_db)):
    return food_item_service.get_expiring_soon(db, days=days)


@router.get("", response_model=list[FoodItemResponse])
def list_items(expired: bool = Query(default=True), db: Session = Depends(get_db)):
    return food_item_service.get_all(db, include_expired=expired)


@router.post("", response_model=FoodItemResponse, status_code=201)
def create_item(payload: FoodItemCreate, db: Session = Depends(get_db)):
    return food_item_service.create(db, payload)


@router.get("/{item_id}", response_model=FoodItemResponse)
def get_item(item_id: int, db: Session = Depends(get_db)):
    item = food_item_service.get_by_id(db, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    return item


@router.patch("/{item_id}", response_model=FoodItemResponse)
def update_item(item_id: int, payload: FoodItemUpdate, db: Session = Depends(get_db)):
    item = food_item_service.get_by_id(db, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    return food_item_service.update(db, item, payload)


@router.delete("/{item_id}", status_code=204)
def delete_item(item_id: int, db: Session = Depends(get_db)):
    item = food_item_service.get_by_id(db, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    food_item_service.delete(db, item)
