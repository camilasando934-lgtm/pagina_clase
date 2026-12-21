
```mermaid
flowchart TD
    A[Usuario abre pagina_clase] --> B[app-routing-module.ts + rol.guard.ts]
    B --> C{Sesion / Rol en localStorage}

    C -->|Sin sesion| D[login]
    D --> E[auth.service.ts]
    E --> F[auth.interceptor.ts]
    F --> G[auth_router.py -> auth_controller.py]
    G --> H[models/usuario.py -> MongoDB Atlas]
    H --> C

    C -->|Rol 2: Cliente| I[productos + producto-imagen.ts]
    I --> J[productos.service.ts]
    I --> K[carrito.service.ts / localStorage]
    K --> L[pedidos]
    L --> M[pedidos.service.ts]
    M --> F
    F --> N[pedidos_router.py -> pedidos_controller.py]
    N --> O[models/pedido.py -> MongoDB Atlas]

    C -->|Rol 1: Admin| P[admin-panel]
    P --> P1[admin-usuarios.ts]
    P --> P2[admin-productos.ts]
    P --> P3[admin-pedidos.ts]
    P --> P4[admin-reportes.ts]
    P1 --> E
    P2 --> J
    P3 --> M
    P4 --> J
    P4 --> M
    J --> F
    F --> Q[productos_router.py -> productos_controller.py]
    Q --> R[models/producto.py -> MongoDB Atlas]

    G -.-> S[core/database.py & db.py]
    N -.-> S
    Q -.-> S
```
