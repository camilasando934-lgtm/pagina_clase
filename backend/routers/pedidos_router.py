
from fastapi import APIRouter, Depends, status
from controllers import pedidos_controller as ctrl
from core.database import get_db
from models.pedido import PedidoCrear, PedidoRespuesta
from controllers.auth_controller import _extraer_usuario_actual

router = APIRouter(prefix="/pedidos", tags=["Pedidos"])


@router.post("", response_model=PedidoRespuesta, status_code=status.HTTP_201_CREATED)
def crear_pedido(
    datos: PedidoCrear,
    usuario: dict = Depends(_extraer_usuario_actual),
):
    db = get_db()
    return ctrl.crear_pedido(db["pedidos"], db["productos"], usuario, datos)


@router.get("", response_model=list[PedidoRespuesta])
def listar_pedidos(usuario: dict = Depends(_extraer_usuario_actual)):
    return ctrl.listar_pedidos(get_db()["pedidos"], usuario)


@router.get("/{pedido_id}", response_model=PedidoRespuesta)
def obtener_pedido(
    pedido_id: str,
    usuario: dict = Depends(_extraer_usuario_actual),
):
    return ctrl.obtener_pedido(get_db()["pedidos"], pedido_id, usuario)
