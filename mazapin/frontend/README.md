# Mazapin Smart TV Store

Mazapin es una PWA React para una experiencia de compra de mazapanes con catálogo, dashboard y navegación tipo Smart TV.

## Características implementadas

- Tema oscuro azul/negro con diseño moderno.
- Menú de cajón superior derecho con navegación de botones.
- PWA instalable con `manifest.json` actualizado y service worker personalizado.
- Soporte offline con caché de recursos estáticos y datos.
- D-pad / navegación por teclado con flechas, Escape y Enter.
- Estado online/offline y reloj en tiempo real en la cabecera.

## Estructura clave

- `public/manifest.json` — metadatos PWA, orientación `landscape`, iconos `maskable`.
- `public/service-worker.js` — caché offline para recursos y peticiones de datos.
- `src/serviceWorkerRegistration.js` — registro del service worker.
- `src/App.js` — shell de la app, menú de cajón y navegación.
- `src/App.css` — tema visual y layout responsivo.

## Cómo ejecutar

```bash
cd "c:\\Users\\Luis\\Desktop\\Proyecto final dispositivos inteligentes\\mazapin"
npm install
npm start
```

Abre `http://localhost:3000` en el navegador.

## Cómo probar el modo PWA / offline

1. Abre DevTools en Chrome o Edge.
2. Ve a la pestaña `Application`.
3. Verifica que `manifest.json` se carga correctamente.
4. Verifica que `service-worker.js` está registrado.
5. Activa `Offline` en `Service Workers` y recarga la página.
6. Comprueba que la UI sigue disponible y que puedes navegar con teclado.
7. Prueba abrir el menú con `ArrowRight`, seleccionar con `Enter` y cerrar con `Escape`.

## Build de producción

```bash
npm run build
```

Los artefactos de producción se generan en la carpeta `build/`.

## Notas importantes

- El título se actualizó a `Mazapin Smart TV Store` en `public/index.html`.
- El service worker está registrado desde `src/index.js`.
- El app shell usa `menuOpen` y `menuFocusIndex` para navegación con teclado.
- `manifest.json` declara `display: fullscreen`, `orientation: landscape`, y `theme_color`/`background_color` oscuros.
- Para validar el servicio offline, comprueba la consola de DevTools y el panel `Application > Service Workers`.
