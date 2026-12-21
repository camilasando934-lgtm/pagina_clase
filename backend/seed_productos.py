
import asyncio
import os
from pathlib import Path

from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient

load_dotenv(Path(__file__).resolve().parent / ".env")

PRODUCTOS = [
    {"nombre": "Cuaderno Universitario", "precio": 4.5, "stock": 25},
    {"nombre": "Agenda Semanal", "precio": 7.0, "stock": 15},
    {"nombre": "Set de Resaltadores", "precio": 5.5, "stock": 40},
    {"nombre": "Lámpara de Escritorio", "precio": 18.0, "stock": 10},
]


async def main():
    uri = os.getenv("MONGO_URI")
    if not uri:
        raise RuntimeError("Falta MONGO_URI en backend/.env")

    db_name = os.getenv("MONGO_DB", "tienda")
    client = AsyncIOMotorClient(uri)
    col = client[db_name]["productos"]

    for prod in PRODUCTOS:
        await col.update_one(
            {"nombre": prod["nombre"]},
            {"$setOnInsert": prod},
            upsert=True,
        )

    total = await col.count_documents({})
    print(f"Listo. Productos en '{db_name}.productos': {total}")
    client.close()


if __name__ == "__main__":
    asyncio.run(main())
