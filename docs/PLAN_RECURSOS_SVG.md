# Plan: más recursos para Elementos

Objetivo: que el panel de Elementos tenga más contenido que la pequeña
biblioteca integrada, con búsqueda que entienda español.

1. **Carpeta local de SVG** (esta entrega): elegir una carpeta del disco,
   listar sus `.svg`, previsualizarlos e insertarlos como formas editables.
   Funciona sin conexión.
2. **Iconify con caché**: buscar en la API gratuita de Iconify, traducir la
   búsqueda español→inglés y guardar los SVG descargados en disco.
3. **Fotos e ilustraciones**: ampliar el panel de fotos con Openverse/Pixabay.

## Parte 1 entregada: carpeta local de SVG

Archivos nuevos:
- `src/main/svgFolder.ts`: diálogo de carpeta, escaneo recursivo con límites
  (500 archivos, 5 niveles, 2 MB) y lectura validada.
- `src/renderer/src/library/searchTerms.ts`: búsqueda sin acentos y
  sinónimos español→inglés.
- `src/renderer/src/library/svgImport.ts`: lector seguro de SVG (solo
  geometría y colores simples; ignora scripts, estilos, texto e imágenes).
- `src/renderer/src/panels/SvgFolderSection.tsx`: sección «Mis SVG» dentro
  del panel de Elementos, con carga perezosa de vista previa.

Archivos modificados:
- `src/shared/ipc.ts`: tipo `SvgFileInfo`, preferencia `svgFolder` y API.
- `src/main/prefs.ts`: guarda la carpeta elegida.
- `src/main/index.ts`: canales IPC `svg-folder-*`.
- `src/preload/index.ts`: expone `window.api.svgFolder`.
- `src/renderer/src/panels/ElementsPanel.tsx`: incluye la sección.
- `src/renderer/src/library/elements.ts`: búsqueda con sinónimos en español.

Marcas de búsqueda: `i18n-es` y `svgFolder`.

Verificado: `npm run typecheck` y `npm run build` sin errores.
Pendiente: prueba del usuario.

## Parte 2 entregada: Iconify con caché

Archivos nuevos:
- `src/main/iconify.ts`: búsqueda en api.iconify.design, descarga de SVG y caché
  en disco en `<datos de la app>/iconify-cache`, con validación de nombres.
- `src/renderer/src/components/SvgPreview.tsx`: vista previa compartida de SVG
  ya parseados (nunca inyecta el XML original).

Archivos modificados:
- `src/shared/ipc.ts`: tipos `IconifySearchResult` e `IconifyCollection` y API.
- `src/main/index.ts` y `src/preload/index.ts`: canales `iconify-*`.
- `src/renderer/src/library/searchTerms.ts`: `expandForApi`, que traduce la
  búsqueda español→inglés para servicios que indexan en inglés.
- `src/renderer/src/panels/IconsPanel.tsx`: sección «Más iconos en línea» al
  buscar, con carga perezosa, paginación y nota de licencias.
- `src/renderer/src/panels/SvgFolderSection.tsx`: usa `SvgPreview`.

Marcas: `i18n-es`, `iconify`.

Verificado: `npm run typecheck` y `npm run build` sin errores.
Pendiente: prueba del usuario.

## Corrección tras la primera prueba

- `searchTerms.ts` (`expandForApi`): se usaba `wing wings` para «alas»; la API
  de Iconify exige todas las palabras y devolvía cero. Ahora se usa solo el
  primer sinónimo (`wing`).
- `panels/IconifySection.tsx` (nuevo): la búsqueda en línea se extrajo a un
  componente reutilizable y ahora aparece tanto en **Iconos** como en
  **Elementos**, que es donde el usuario la buscaba.
- `panels/IconsPanel.tsx`: usa el componente nuevo.
- `panels/ElementsPanel.tsx`: añade la sección en línea.

AppImage regenerado. Para ver los cambios hay que cerrar y volver a abrir la app.

## Corrección tras la segunda prueba (límite de peticiones)

- Síntoma: las miniaturas en línea se quedaban como esqueletos.
- Causa: se lanzaba una descarga por icono a la vez; Iconify respondió 429
  (límite de peticiones) y los fallos se mostraban como esqueletos eternos.
- `main/iconify.ts`: ahora descarga varios iconos de una colección en una sola
  petición (`<prefix>.json?icons=...`), con caché en disco y soporte de alias.
- `library/iconifyLoader.ts` (nuevo): agrupa por colección, espacia las
  peticiones 600 ms y cancela el trabajo obsoleto al cambiar la búsqueda.
- `panels/IconifySection.tsx`: muestra «Cargando iconos…», avisa si hay límite
  y ofrece «Reintentar» en vez de esqueletos infinitos.

Verificado: `npm run typecheck` y `npm run build` sin errores.



