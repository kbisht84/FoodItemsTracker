from datetime import date, timedelta


def _item_payload(**kwargs):
    base = {
        "name": "Test Milk",
        "expiry_date": str(date.today() + timedelta(days=5)),
        "quantity": 2,
    }
    base.update(kwargs)
    return base


def test_health(client):
    resp = client.get("/health")
    assert resp.status_code == 200
    assert resp.json() == {"status": "ok"}


def test_create_and_list(client):
    resp = client.post("/api/v1/items", json=_item_payload())
    assert resp.status_code == 201
    data = resp.json()
    assert data["name"] == "Test Milk"
    assert data["days_until_expiry"] == 5

    resp = client.get("/api/v1/items")
    assert len(resp.json()) == 1


def test_get_item(client):
    created = client.post("/api/v1/items", json=_item_payload()).json()
    resp = client.get(f"/api/v1/items/{created['id']}")
    assert resp.status_code == 200
    assert resp.json()["id"] == created["id"]


def test_get_item_not_found(client):
    resp = client.get("/api/v1/items/9999")
    assert resp.status_code == 404


def test_update_item(client):
    created = client.post("/api/v1/items", json=_item_payload()).json()
    resp = client.patch(f"/api/v1/items/{created['id']}", json={"quantity": 5, "notes": "fridge"})
    assert resp.status_code == 200
    assert resp.json()["quantity"] == 5
    assert resp.json()["notes"] == "fridge"


def test_delete_item(client):
    created = client.post("/api/v1/items", json=_item_payload()).json()
    resp = client.delete(f"/api/v1/items/{created['id']}")
    assert resp.status_code == 204
    resp = client.get(f"/api/v1/items/{created['id']}")
    assert resp.status_code == 404


def test_exclude_expired(client):
    client.post("/api/v1/items", json=_item_payload(expiry_date=str(date.today() - timedelta(days=1))))
    client.post("/api/v1/items", json=_item_payload(expiry_date=str(date.today() + timedelta(days=3))))

    all_items = client.get("/api/v1/items?expired=true").json()
    fresh_only = client.get("/api/v1/items?expired=false").json()
    assert len(all_items) == 2
    assert len(fresh_only) == 1


def test_expiring_soon(client):
    client.post("/api/v1/items", json=_item_payload(name="Soon", expiry_date=str(date.today() + timedelta(days=2))))
    client.post("/api/v1/items", json=_item_payload(name="Later", expiry_date=str(date.today() + timedelta(days=10))))

    resp = client.get("/api/v1/items/expiring-soon?days=3")
    assert resp.status_code == 200
    names = [i["name"] for i in resp.json()]
    assert "Soon" in names
    assert "Later" not in names
