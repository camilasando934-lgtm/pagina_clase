
from typing import Optional
from pydantic import BaseModel, Field


class ProductoCreate(BaseModel):
    nombre: str = Field(..., min_length=1)
    precio: float = Field(..., ge=0)
    descripcion: Optional[str] = ""


class ProductoUpdate(BaseModel):
    nombre: Optional[str] = None
    precio: Optional[float] = Field(default=None, ge=0)
    descripcion: Optional[str] = None
