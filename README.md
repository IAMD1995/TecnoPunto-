# TecnoPunto — Tienda en línea con panel de administración

Proyecto Final de **Programación Web — Full Stack**

Tienda en línea de tecnología y accesorios. Los clientes ven el catálogo con fotos, arman un carrito y hacen pedidos; el administrador gestiona los productos y cambia el estado de los pedidos desde un panel.

- **Backend:** Node.js, Express, MongoDB con Mongoose, arquitectura MVC, autenticación con JWT.
- **Frontend:** HTML, CSS y JavaScript puro, con estilos propios.
- **Fotos de productos:** Opción A (subida de archivos con `multer` a la carpeta `backend/uploads/`).

## Integrantes y división del trabajo

| # | Nombre | Matrícula | Área desarrollada |
|---|--------|-----------|-------------------|
| 1 | Moises Martin Laciel Volquez | 20252540 | Autenticación y usuarios: modelo Usuario, registro, login, JWT, roles y middlewares; pantallas de registro e inicio de sesión. Script de siembra (seed), README e informe |
| 2 | Julier Dario Perdomo Beltre | 20250920 | Productos y catálogo: modelo Producto, CRUD, foto, búsqueda y filtro; pantallas de catálogo y detalle. Gestión de productos en el panel de administración |
| 3 | Ivan Alberto Minllete Diroche | 20242686 | Carrito y pedidos: modelo Pedido, creación de pedidos, stock e historial; pantallas de carrito y mis pedidos. Lista de pedidos y cambio de estado en el panel de administración |

## Requisitos

- Node.js 18 o superior.
- MongoDB instalado en la computadora, o una cuenta de MongoDB Atlas.

## Instalación y ejecución

1. Entrar a la carpeta del backend e instalar las dependencias:

   ```bash
   cd backend
   npm install
   ```

2. Crear el archivo `.env` dentro de `backend/` copiando `.env.example` y completar los valores. Ejemplo con MongoDB local:

   ```
   MONGODB_URI=mongodb://127.0.0.1:27017/tecnopunto
   PORT=3000
   JWT_SECRET=escribe_aqui_una_clave_larga_y_secreta
   ```

3. Cargar los datos de prueba (productos, un administrador y un cliente):

   ```bash
   npm run seed
   ```

4. Iniciar el servidor:

   ```bash
   npm run dev
   ```

5. Abrir **http://localhost:3000** en el navegador. El mismo servidor entrega la API y el frontend, así que no hay que iniciar nada más.

> Si se cambia el valor de `PORT`, hay que poner el mismo puerto en `frontend/js/config.js`.

## Credenciales de prueba

| Rol | Email | Contraseña |
|-----|-------|------------|
| Administrador | admin@tienda.com | admin123 |
| Cliente | cliente@tienda.com | cliente123 |

## Variables de entorno

| Variable | Descripción |
|----------|-------------|
| `MONGODB_URI` | Cadena de conexión a MongoDB (local o Atlas) |
| `PORT` | Puerto del servidor (3000) |
| `JWT_SECRET` | Clave secreta para firmar los tokens JWT |

## Endpoints de la API

| Método | Ruta | Acción | Acceso |
|--------|------|--------|--------|
| POST | `/auth/registro` | Registrar un cliente | Público |
| POST | `/auth/login` | Iniciar sesión (devuelve el token) | Público |
| GET | `/productos` | Listar; acepta `?buscar=` y `?categoria=` | Público |
| GET | `/productos/categorias` | Lista de categorías para el filtro | Público |
| GET | `/productos/:id` | Detalle de un producto | Público |
| POST | `/productos` | Crear un producto con foto (`multipart/form-data`, campo `imagen`) | Admin |
| PUT | `/productos/:id` | Actualizar un producto (la foto es opcional) | Admin |
| DELETE | `/productos/:id` | Eliminar un producto | Admin |
| POST | `/pedidos` | Crear un pedido desde el carrito | Cliente |
| GET | `/pedidos/mis-pedidos` | Historial de pedidos del cliente | Cliente |
| GET | `/pedidos` | Listar todos los pedidos | Admin |
| PUT | `/pedidos/:id/estado` | Cambiar el estado de un pedido | Admin |

Ejemplo: `GET /productos?buscar=mouse&categoria=accesorios`

Las rutas protegidas reciben el token en la cabecera `Authorization: Bearer <token>`.

Cuerpo para crear un pedido (el total lo calcula el backend con los precios de la base de datos):

```json
{ "items": [ { "producto": "ID_DEL_PRODUCTO", "cantidad": 2 } ] }
```

Códigos de estado: 200 y 201 (correcto), 400 (datos inválidos o stock insuficiente), 401 (sin token o token inválido), 403 (rol sin permiso), 404 (no encontrado), 409 (email ya registrado).

## Reglas de negocio

- El backend recalcula el total del pedido con los precios guardados en la base de datos.
- Al crear un pedido se descuenta el stock; si no alcanza, el pedido se rechaza con 400 y no se descuenta nada.
- Un cliente solo ve sus propios pedidos; solo el administrador ve todos.
- Las rutas de administración se protegen en el backend con los middlewares de JWT y de rol.
- Las contraseñas se guardan encriptadas con bcryptjs y nunca se devuelven en las respuestas.

## Estructura del proyecto

```
proyecto-final/
├── README.md
├── backend/
│   ├── package.json        scripts: start, dev y seed
│   ├── .env.example
│   ├── app.js
│   ├── seed.js             crea 8 productos con foto, un admin y un cliente
│   ├── models/             Usuario, Producto, Pedido
│   ├── controllers/        authController, productoController, pedidoController
│   ├── routes/             authRoutes, productoRoutes, pedidoRoutes
│   ├── middlewares/        auth (JWT y rol), upload (multer), errores
│   └── uploads/            fotos de los productos
└── frontend/
    ├── index.html          catálogo
    ├── producto.html       detalle del producto
    ├── carrito.html        carrito
    ├── login.html          inicio de sesión
    ├── registro.html       registro
    ├── mis-pedidos.html    historial del cliente
    ├── admin.html          panel de administración
    ├── css/estilos.css
    └── js/                 config, comun y un archivo por pantalla
```

## Enlaces

- Repositorio de GitHub: https://github.com/MoisesLaciel-oss/tienda-tecnopunto
- Video de YouTube: https://youtu.be/GcjkpTED0bc
