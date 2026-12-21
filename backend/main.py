
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import auth_router, pedidos_router, productos_router

app = FastAPI(title="API Tienda")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:4200", "http://127.0.0.1:4200"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router.router)
app.include_router(productos_router.router)
app.include_router(pedidos_router.router)