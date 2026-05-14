from datetime import date, timedelta

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.food_item import FoodItem
from app.schemas.food_item import FoodItemCreate, FoodItemUpdate


def get_all(db: Session, include_expired: bool = True, user_id: int | None = None) -> list[FoodItem]:
    stmt = select(FoodItem)
    if user_id is not None:
        stmt = stmt.where(FoodItem.user_id == user_id)
    if not include_expired:
        stmt = stmt.where(FoodItem.expiry_date >= date.today())
    stmt = stmt.order_by(FoodItem.expiry_date)
    return list(db.execute(stmt).scalars().all())


def get_by_id(db: Session, item_id: int, user_id: int | None = None) -> FoodItem | None:
    stmt = select(FoodItem).where(FoodItem.id == item_id)
    if user_id is not None:
        stmt = stmt.where(FoodItem.user_id == user_id)
    return db.execute(stmt).scalar_one_or_none()


def get_expiring_soon(db: Session, days: int = 3, user_id: int | None = None) -> list[FoodItem]:
    cutoff = date.today() + timedelta(days=days)
    stmt = (
        select(FoodItem)
        .where(FoodItem.expiry_date >= date.today())
        .where(FoodItem.expiry_date <= cutoff)
        .order_by(FoodItem.expiry_date)
    )
    if user_id is not None:
        stmt = stmt.where(FoodItem.user_id == user_id)
    return list(db.execute(stmt).scalars().all())


def create(db: Session, payload: FoodItemCreate, user_id: int | None = None) -> FoodItem:
    item = FoodItem(**payload.model_dump(), user_id=user_id)
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


def update(db: Session, item: FoodItem, payload: FoodItemUpdate) -> FoodItem:
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(item, field, value)
    db.commit()
    db.refresh(item)
    return item


def delete(db: Session, item: FoodItem) -> None:
    db.delete(item)
    db.commit()
