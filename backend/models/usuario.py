
from typing import Optional
from pydantic import BaseModel, EmailStr, Field


class UsuarioRegistro(BaseModel):
    nombre: str = Field(..., min_length=1)
    apellido: str = Field(..., min_length=1)
    email: EmailStr
    password: str = Field(..., min_length=4)
    edad: int = 18
    rol: int = 2  # 1 = admin, 2 = cliente


class UsuarioLogin(BaseModel):
    email: EmailStr
    password: str   


class UsuarioUpdate(BaseModel):
    nombre: Optional[str] = None
    apellido: Optional[str] = None
    rol: Optional[int] = None
    