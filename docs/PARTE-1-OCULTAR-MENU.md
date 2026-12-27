# PARTE 1 — Ocultar la barra de menú de Design Studio

Fecha: 2026-12-13
Origen: el autor quiere que desaparezca la barra «Archivo / Editar / Ver».
Decisión: **ocultarla**, no eliminarla, para conservar los atajos del menú.

## Plan

### 1.1 Ventana principal
- `src/main/index.ts`: añadir `autoHideMenuBar: true` a las opciones de
  `BrowserWindow`.
- Tras crear la ventana, `window.setMenuBarVisibility(false)`.
- **No** se toca `Menu.setApplicationMenu(buildMenu(...))`: el menú sigue
  existiendo (atajos Ctrl+N/O/S/E/I/W) pero la barra no se dibuja. `Alt` la
  muestra temporalmente.

### 1.2 Documentación
- Este archivo: qué se cambió y marcas de búsqueda.

## Archivos

- `src/main/index.ts` (1.1)
- `docs/PARTE-1-OCULTAR-MENU.md` (1.2)

## Marcas de búsqueda

`PARTE 1`, `autoHideMenuBar`, `setMenuBarVisibility`.

## Pruebas

`npm run dev`:
1. La barra «Archivo / Editar / Ver» no se ve al abrir.
2. `Alt` la muestra y se vuelve a ocultar.
3. Ctrl+K abre la paleta; Ctrl+S/Ctrl+N siguen funcionando.

## Pendiente

Reconstruir el AppImage (`npm run build` + `npm run dist:linux`) como PARTE 2
cuando el autor lo pida.

## PARTE 2 — Reconstrucción del AppImage (hecha)

- Respaldo del AppImage anterior: `backup/PARTE-2-2026-12-13/design_studio.appimage`.
- `npm run dist:linux` -> `dist/Design Studio-1.2.0.AppImage`.
- Copiado sobre `/home/rodalvis/AppImages/design_studio.appimage` (mismo tamaño
  que el construido, 130 157 527 bytes).

Marcas: `PARTE 1`, `autoHideMenuBar`, `setMenuBarVisibility`.

