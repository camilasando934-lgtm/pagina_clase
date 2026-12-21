
from fastapi import APIRouter
from models.producto import ProductoCreate, ProductoUpdate
from controllers import productos_controller

router = APIRouter(prefix="/productos", tags=["Productos"])


@router.get("")
async def get_productos():
    return await productos_controller.listar_productos()


@router.post("", status_code=201)
async def post_producto(data: ProductoCreate):
    return await productos_controller.crear_producto(data.model_dump())


@router.put("/{producto_id}")
async def put_producto(producto_id: str, data: ProductoUpdate):
    return await productos_controller.actualizar_producto(producto_id, data.model_dump())


@router.delete("/{producto_id}")
async def delete_producto(producto_id: str):
    return await productos_controller.eliminar_producto(producto_id)
