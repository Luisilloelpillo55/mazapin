# Mazapin

Mazapin es un proyecto de tienda inteligente para mazapanes con frontend React, backend en microservicios Node.js y una integración de wearable para Wear OS. El sistema simula una experiencia de comercio digital con catálogo, autenticación, gestión de usuarios, reservas, dashboard administrativo y notificaciones de nuevos productos.

## Arquitectura

- Frontend: React + CRA en `frontend/`
- Gateway API: Express en `backend/api-gateway/`
- Usuarios y autenticación: `backend/users-service/`
- Productos y eventos de negocio: `backend/products-service/`
- Wearable service: `backend/wearable-service/`
- Base de datos: MySQL + SQL schema en `backend/schema.sql`

## Flujo principal

1. El frontend consume la API a través del gateway en `http://localhost:4000/api`.
2. Los microservicios gestionan usuarios, productos, inventario y eventos.
3. Cuando se crea un producto nuevo, el backend emite un evento de producto disponible.
4. El usuario o wearable conectado recibe la notificación correspondiente.
5. El dashboard y la vista administrativa permiten gestionar inventario, usuarios y operaciones del negocio.

## Requisitos y ejecución

### Backend

```bash
cd mazapin/backend
npm install
npm start
```

### Frontend

```bash
cd mazapin/frontend
npm install
npm start
```

### Validación de tests

```bash
cd mazapin/frontend
npm run test:ci -- --watch=false
```

### Build de producción

```bash
cd mazapin/frontend
npm run build
```

## Rubric compliance

### 1. Framework y arquitectura
- Frontend React para la experiencia de usuario.
- Backend con microservicios Node.js y gateway centralizado.
- Separación por dominios funcionales: usuarios, productos, wearable y gateway.

### 2. Interfaz web / Smart TV
- Shell principal con navegación tipo smart TV.
- Menú lateral para acceso rápido.
- Layout oscuro y visual identificable para pantalla grande.

### 3. Catálogo y comercio
- Búsqueda, filtros y visualización de productos.
- Añadir al carrito y reservar productos.
- Gestión de cantidades y flujo de compra.

### 4. Dashboard y administración
- Vista de administración para usuarios y gestión.
- Vista de dashboard para métricas y operaciones del negocio.
- Creación de productos desde el panel administrativo.

### 5. Usuarios y autenticación
- Login y registro.
- Roles con permisos diferenciados.
- Aprobación de estado de usuarios habilitados/deshabilitados.

### 6. Wearable / notificaciones
- Integración con eventos del backend para notificaciones de nuevo producto.
- Emisión de eventos y consumo por wearable.
- Notificaciones tipo Wear OS con mensaje visible en el área de notificaciones.

### 7. Eventos y sincronización
- Eventos de cambio de stock, producto nuevo y carritos.
- El frontend recibe actualizaciones en tiempo real vía EventSource.
- Los servicios reaccionan ante eventos de negocio.

### 8. Verificación ejecutada
- Test de render principal de la aplicación: correcto.
- Build de producción: compilación exitosa.
- Se validó la corrección del bloqueo en la creación de producto por un problema en el proxy del gateway.

## Estado validado

La solución actual quedó operativa en los puntos clave del proyecto: UI principal, creación de producto, notificación de evento y compilación del frontend.

## Notas de implementación

- El problema del gateway se corrigió al terminar adecuadamente el cuerpo de la solicitud proxyada.
- El flujo de eventos de producto nuevo se conecta con la vista de usuarios y con el wearable.
- La notificación visible en Wear OS usa un canal de notificación y una intención de servicio compatible con la experiencia del dispositivo.
