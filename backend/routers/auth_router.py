
from fastapi import APIRouter, Depends
from models.usuario import UsuarioLogin, UsuarioRegistro
from controllers import auth_controller

router = APIRouter(prefix="/auth", tags=["Auth"])


@router.post("/register", status_code=201)
async def register(payload: UsuarioRegistro):
    return await auth_controller.registrar_usuario(payload.model_dump())


@router.post("/login")
async def login(payload: UsuarioLogin):
    return await auth_controller.login_usuario(payload.email, payload.password)


@router.get("/me")
async def me(auth: dict = Depends(auth_controller._extraer_usuario_actual)):
    return await auth_controller.obtener_usuario_actual(auth["token"])
