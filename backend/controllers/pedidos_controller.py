
from datetime import datetime, timezone
from bson import ObjectId
from bson.errors import InvalidId
from fastapi import HTTPException, status
from pymongo.collection import Collection
from models.pedido import PedidoCrear, PedidoRespuesta


def _a_respuesta(doc: dict) -> PedidoRespuesta:
    return PedidoRespuesta(
        id=str(doc["_id"]),
        usuario_id=doc["usuario_id"],
        usuario_email=doc["usuario_email"],
        items=doc["items"],
        total=doc["total"],
        estado=doc.get("estado", "confirmado"),
        notas=doc.get("notas", ""),
        creado_en=doc["creado_en"],
    )


def crear_pedido(
    col_pedidos: Collection,
    col_productos: Collection,
    usuario: dict,
    datos: PedidoCrear,
) -> PedidoRespuesta:
    total = 0.0
    items_normalizados = []

    for item in datos.items:
        filtro = {"$or": [{"id": item.producto_id}, {"id_origen": item.producto_id}]}
        prod = col_productos.find_one(filtro)
        if not prod:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Producto {item.producto_id} no encontrado",
            )

        stock_actual = prod.get("stock")
        if isinstance(stock_actual, int) and stock_actual < item.cantidad:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=f"Stock insuficiente para {prod.get('nombre', item.producto_id)}",
            )

        precio_real = float(prod.get("precio", item.precio))
        subtotal = round(precio_real * item.cantidad, 2)
        total = round(total + subtotal, 2)

        items_normalizados.append({
            "producto_id": int(prod.get("id", item.producto_id)),
            "nombre": prod.get("nombre", item.nombre),
            "precio": precio_real,
            "cantidad": item.cantidad,
        })

    # Descontar stock / incrementar vendidos tras validar todo el carrito
    for it in items_normalizados:
        filtro = {"$or": [{"id": it["producto_id"]}, {"id_origen": it["producto_id"]}]}
        actualizacion: dict = {"$inc": {"vendidos": it["cantidad"]}}
        prod = col_productos.find_one(filtro, {"stock": 1})
        if prod and isinstance(prod.get("stock"), int):
            actualizacion["$inc"]["stock"] = -it["cantidad"]
        col_productos.update_one(filtro, actualizacion)

    doc = {
        "usuario_id": str(usuario.get("sub", "")),
        "usuario_email": usuario["email"],
        "items": items_normalizados,
        "total": total,
        "estado": "confirmado",
        "notas": (datos.notas or "").strip(),
        "creado_en": datetime.now(timezone.utc),
    }
    res = col_pedidos.insert_one(doc)
    doc["_id"] = res.inserted_id
    return _a_respuesta(doc)


def listar_pedidos(col_pedidos: Collection, usuario: dict) -> list[PedidoRespuesta]:
    filtro = {} if usuario.get("rol") == 1 else {"usuario_email": usuario["email"]}
    docs = col_pedidos.find(filtro).sort("creado_en", -1)
    return [_a_respuesta(d) for d in docs]


def obtener_pedido(col_pedidos: Collection, pedido_id: str, usuario: dict) -> PedidoRespuesta:
    try:
        oid = ObjectId(pedido_id)
    except InvalidId:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="ID de pedido inválido")

    doc = col_pedidos.find_one({"_id": oid})
    if not doc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Pedido no encontrado")

    if usuario.get("rol") != 1 and doc.get("usuario_email") != usuario["email"]:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="No puedes ver este pedido")

    return _a_respuesta(doc)
