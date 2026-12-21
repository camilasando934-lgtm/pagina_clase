
import hashlib
import hmac

from fastapi import Header, HTTPException

from core.database import get_db

from bson import ObjectId


async def obtener_usuario_actual(token: str) -> dict:
    if not token.startswith("token-"):
        raise HTTPException(status_code=401, detail="Token inválido")

    user_id = token.removeprefix("token-").strip()
    if not ObjectId.is_valid(user_id):
        raise HTTPException(status_code=401, detail="Token inválido")

    db = get_db()
    user = await db["usuarios"].find_one({"_id": ObjectId(user_id)})
    if not user:
        raise HTTPException(status_code=401, detail="Usuario no encontrado")

    correo = user.get("correo electrónico") or user.get("email", "")
    rol = normalizar_rol(user.get("rol", 2))
    return {
        "usuario": {
            "id": str(user["_id"]),
            "nombre": user.get("nombre", ""),
            "apellido": user.get("apellido", ""),
            "email": correo,
            "rol": rol,
        }
    }

async def _extraer_usuario_actual(authorization: str | None = Header(default=None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Token faltante")
    token = authorization.replace("Bearer ", "", 1).strip()
    return {"token": token}


def normalizar_rol(rol) -> int:
    if rol in (1, "1", "admin", "Admin"):
        return 1
    return 2


def _verificar_password(password: str, user: dict) -> bool:
    stored_hash = user.get("password_hash")
    if stored_hash and "$" in stored_hash:
        salt, digest = stored_hash.split("$", 1)
        pwd_bytes = password.encode("utf-8")

        candidatos = [
            hashlib.sha256(f"{salt}{password}".encode("utf-8")).hexdigest(),
            hashlib.sha256(f"{password}{salt}".encode("utf-8")).hexdigest(),
        ]
        for iteraciones in (100_000, 200_000, 600_000):
            for salt_bytes in (salt.encode("utf-8"), bytes.fromhex(salt) if _es_hex(salt) else salt.encode("utf-8")):
                try:
                    dk = hashlib.pbkdf2_hmac("sha256", pwd_bytes, salt_bytes, iteraciones)
                    candidatos.append(dk.hex())
                except ValueError:
                    pass

        if any(hmac.compare_digest(c, digest) for c in candidatos):
            return True

    if stored_hash and hmac.compare_digest(stored_hash, password):
        return True

    return user.get("password") == password


def _es_hex(valor: str) -> bool:
    try:
        bytes.fromhex(valor)
        return len(valor) % 2 == 0
    except ValueError:
        return False


async def registrar_usuario(data: dict) -> dict:
    db = get_db()
    email = data["email"]
    existe = await db["usuarios"].find_one(
        {"$or": [{"email": email}, {"correo electrónico": email}]}
    )
    if existe:
        raise HTTPException(status_code=400, detail="El correo ya está registrado")

    doc = {
        "nombre": data["nombre"],
        "apellido": data["apellido"],
        "email": email,
        "password": data["password"],
        "edad": data.get("edad", 18),
        "rol": normalizar_rol(data.get("rol", 2)),
    }
    res = await db["usuarios"].insert_one(doc)
    return {"id": str(res.inserted_id), "email": doc["email"], "rol": doc["rol"]}


async def login_usuario(email: str, password: str) -> dict:
    db = get_db()
    user = await db["usuarios"].find_one(
        {"$or": [{"correo electrónico": email}, {"email": email}]}
    )
    if not user or not _verificar_password(password, user):
        print("DEBUG email:", repr(email), "user_found:", bool(user))
        if user:
            print("DEBUG has_hash:", bool(user.get("password_hash")), "keys:", list(user.keys()))
        raise HTTPException(status_code=401, detail="Credenciales inválidas")

    correo = user.get("correo electrónico") or user.get("email", email)
    rol = normalizar_rol(user.get("rol", 2))
    return {
        "access_token": f"token-{str(user['_id'])}",
        "usuario": {
            "id": str(user["_id"]),
            "nombre": user.get("nombre", ""),
            "apellido": user.get("apellido", ""),
            "email": correo,
            "rol": rol,
        },
    }
