
```mermaid
flowchart TD
    A[Usuario abre pagina_clase] --> B{Sesion / Rol en localStorage}
    B -->|Sin sesion| C[Registro / Login]
    C --> D[FastAPI Auth Router]
    D --> E[(MongoDB Atlas: usuarios)]
    E --> B

    B -->|Rol 2: Cliente| F[Productos / Catalogo Angular]
    F --> G[Carrito en localStorage]
    G --> H[Checkout / Crear Pedido]
    H --> I[FastAPI Pedidos Router]
    I --> J[(MongoDB Atlas: pedidos)]
    J --> K[Vista Pedidos]

    B -->|Rol 1: Admin| L[Panel Admin + children]
    L --> M[Tabla CRUD / Reportes]
    M --> N[FastAPI Productos y Pedidos Router]
    N --> O[(MongoDB Atlas)]
```