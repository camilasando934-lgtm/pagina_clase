
from datetime import datetime
from typing import Literal, Optional
from pydantic import BaseModel, Field

EstadoPedido = Literal["pendiente", "confirmado", "cancelado"]


class ItemPedido(BaseModel):
    producto_id: int
    nombre: str = Field(min_length=1)
    precio: float = Field(ge=0)
    cantidad: int = Field(ge=1)


class PedidoCrear(BaseModel):
    items: list[ItemPedido] = Field(min_length=1)
    notas: Optional[str] = ""


class PedidoRespuesta(BaseModel):
    id: str
    usuario_id: str
    usuario_email: str
    items: list[ItemPedido]
    total: float
    estado: EstadoPedido
    notas: str = ""
    creado_en: datetime
