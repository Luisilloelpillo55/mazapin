# Mazapin Backend Microservice

Este backend es un microservicio ligero para la app Mazapin. Está diseñado para soportar escalabilidad y servir datos al frontend React.

## Ejecutar

```bash
cd "c:\Users\Luis\Desktop\Proyecto final dispositivos inteligentes\mazapin\backend"
npm install
npm start
```

## Endpoints disponibles

- `GET /api/status` - Verifica que el servicio está corriendo.
- `GET /api/products` - Devuelve un listado de productos.
- `POST /api/orders` - Crea una orden simulada y devuelve los datos.

## Conexión con el frontend

En el frontend React, el backend se consume desde:

`http://localhost:4000/api`

Para entornos de desarrollo local, configura la URL del backend en `frontend/.env`.

## Configuración MySQL local

Crea la base de datos `mazapin` y las tablas usando el archivo `backend/schema.sql`.

Para que el backend se conecte a tu base de datos local, copia `backend/.env.example` a `backend/.env` y ajusta los valores de conexión.

## Conexión desde el emulador Android Studio Wearable

Para conectar el widget Flutter con este backend desde un emulador Android/ Wear OS:

- Uso recomendado desde el emulador Android:
  - `http://10.0.2.2:4000/api`
- Si usas un dispositivo físico conectado por USB, usa `adb reverse tcp:4000 tcp:4000`.

### Pasos rápidos

1. Inicia Android Studio y crea/arranca un emulador Wear OS.
2. Asegúrate de que el backend esté corriendo en `localhost:4000`.
3. En tu app Flutter wearable, consume `http://10.0.2.2:4000/api`.
4. Si necesitas depurar desde un dispositivo físico:

```bash
adb reverse tcp:4000 tcp:4000
```

5. Verifica que la app Flutter puede conectarse al backend y obtener datos.
