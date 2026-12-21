
from bson import ObjectId
from fastapi import HTTPException
from core.database import get_db


def _serializar(doc: dict) -> dict:
    doc["id"] = str(doc.pop("_id"))
    return doc


async def listar_productos() -> list[dict]:
    db = get_db()
    docs = await db["productos"].find().to_list(length=200)
    return [_serializar(d) for d in docs]


async def crear_producto(payload: dict) -> dict:
    db = get_db()
    res = await db["productos"].insert_one(payload)
    creado = await db["productos"].find_one({"_id": res.inserted_id})
    return _serializar(creado)


async def actualizar_producto(producto_id: str, payload: dict) -> dict:
    if not ObjectId.is_valid(producto_id):
        raise HTTPException(status_code=400, detail="ID inválido")

    db = get_db()
    limpio = {k: v for k, v in payload.items() if v is not None}
    await db["productos"].update_one({"_id": ObjectId(producto_id)}, {"$set": limpio})
    doc = await db["productos"].find_one({"_id": ObjectId(producto_id)})
    if not doc:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    return _serializar(doc)


async def eliminar_producto(producto_id: str) -> dict:
    if not ObjectId.is_valid(producto_id):
        raise HTTPException(status_code=400, detail="ID inválido")

    db = get_db()
    res = await db["productos"].delete_one({"_id": ObjectId(producto_id)})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    return {"eliminado": True, "id": producto_id}
