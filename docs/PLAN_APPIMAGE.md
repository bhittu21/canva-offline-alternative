# Plan: compilar un AppImage

Entorno: Linux x86_64, Node v22.22.1, npm 9.2.0.

1. **Respaldo**: copiar `package.json` a `package.json.bak` (no hay git en el proyecto).
2. **Dependencias**: instalar con `npm ci` usando `package-lock.json`.
3. **Compilación**: `npm run build` (electron-vite) para generar `out/`.
4. **Empaquetado**: añadir el script `dist:linux` y ejecutar
   `electron-builder --linux AppImage --x64 --publish never`.
5. **Verificación**: comprobar el `.AppImage` generado en `dist/` y documentar aquí el resultado.

Marcas de búsqueda usadas: `dist:linux` en `package.json`.

## Resultado

- `package.json`: añadido el script `dist:linux` (búsqueda: `dist:linux`).
  Respaldo previo en `package.json.bak`.
- `out/`: generado con `npm run build`.
- `dist/Design Studio-1.2.0.AppImage` (125 MB, x86-64) generado con
  `npx electron-builder --linux AppImage --x64 --publish never`.
- No se ejecutó el AppImage: falta la prueba del usuario.
  Para probarlo: `chmod +x "dist/Design Studio-1.2.0.AppImage"` y ejecutarlo;
  si el sistema no tiene FUSE, usar `--appimage-extract-and-run`.
