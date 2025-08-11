# NeuroTouch — App Completa (PWA)
Incluye TODO lo necesario: index, estilos, JS, tonos, iconos, manifest y service worker.
- Botón "Habilitar modo offline" (registro manual del SW).
- Archivo `unregister-sw.html` para limpiar SW antiguo si fuese necesario.

## Publicación (GitHub Pages)
1) Sube **todo el contenido** a la raíz del repositorio (no subas la carpeta, sino sus archivos).
2) Settings → Pages → Deploy from a branch → `main` / `/ (root)` → Save.
3) Abre con `?v=app` para forzar actualización.

## Instalar en iPhone
- Abre la URL en Safari → Compartir → **Agregar a pantalla de inicio**.
- (Opcional) Dentro de la app, pulsa **Habilitar modo offline**.

## Actualizar versión
- Edita `sw.js` y cambia `CACHE='nt-v2-core-v2'` para invalidar la caché.
- Publica y abre la URL con `?v=update`.
