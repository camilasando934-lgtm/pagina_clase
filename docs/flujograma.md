
```mermaid
flowchart TD
    A[Usuario abre pagina_clase] --> B{Sesion / Rol en localStorage}
    B -->|Sin sesion| C[Login / Registro]
    C --> D[auth_router.py]
    D --> E[(MongoDB Atlas: usuarios)]
    E --> B

    B -->|Rol 2: Cliente| F[Productos / Catalogo Angular]
    F --> G[Carrito en localStorage]
    G --> H[Checkout / Crear Pedido]
    H --> I[pedidos_router.py]
    I --> J[(MongoDB Atlas: pedidos)]
    J --> K[Vista Pedidos]

    B -->|Rol 1: Admin| L[admin-panel]
    L --> L1[admin-pedidos.ts]
    L --> L2[admin-productos.ts]
    L --> L3[admin-reportes.ts]
    L --> L4[admin-usuarios.ts]
    L1 --> M[pedidos_router.py]
    L2 --> N[productos_router.py]
    L3 --> M
    L3 --> N
    L4 --> D
    M --> O[(MongoDB Atlas)]
    N --> O
```