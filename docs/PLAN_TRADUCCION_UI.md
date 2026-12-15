# Plan: traducir la interfaz al español

Alcance acordado: solo la interfaz (menús, botones, diálogos, paneles, inspector,
mensajes). Se reemplaza el inglés por español, sin selector de idioma.
No se traduce: contenido de plantillas, datos de ejemplo, identificadores,
claves internas ni comentarios del código.

1. **Estructura y pantalla de inicio**: `Editor.tsx`, `shell/*`,
   `HomeScreen.tsx`, `PopularMemes.tsx`.
2. **Paneles laterales**: `panels/*` y etiquetas visibles de
   `library/elements.ts`, `library/textCombos.ts`.
3. **Inspector y lienzo**: `inspector/*`, `editor/commands.tsx`,
   `editor/CanvasArea.tsx`, `editor/TextEditor.tsx`, `editor/Rulers.tsx`,
   `components/*`, `fonts/fontActions.ts`.
4. **Diálogos, exportación y mensajes**: `dialogs/*`, `export/*`,
   `io/projectIo.ts`, `shared/exportOptions.ts`, `ai/useAi.ts`,
   `main/menu.ts`, `main/index.ts`.

Marcas de búsqueda: `i18n-es` (comentario junto a los bloques traducidos).

Respaldo del original: `src.bak/`.

## Parte 1 entregada: estructura y pantalla de inicio

Archivos tocados (marca `i18n-es`):
`renderer/index.html`, `Editor.tsx`, `shell/TopBar.tsx`, `shell/BottomBar.tsx`,
`shell/TabBar.tsx`, `shell/CommandPalette.tsx`, `shell/ContextMenu.tsx`,
`shell/ConfirmHost.tsx`, `HomeScreen.tsx`, `PopularMemes.tsx`,
`panels/ProjectsPanel.tsx` (solo `timeAgo`), `library/templates.ts`
(solo categorías) y `shared/presets.ts`.

Verificado: `npm run typecheck` sin errores.
Pendiente: prueba del usuario con `npm run dev`.

## Partes 2–4 entregadas: resto de la interfaz

Traducido todo el resto de la interfaz:
paneles laterales (`panels/*`), inspector (`inspector/*`), editor y comandos
(`editor/*`, `fonts/fontActions.ts`, `store/assets.ts`), componentes comunes
(`components/*`), diálogos (`dialogs/*`), exportación (`export/*`),
importación/guardado (`io/*`), mensajes compartidos (`shared/exportOptions.ts`,
`shared/projectFile.ts`, `shared/resize.ts`, `shared/aiLayout.ts`,
`shared/presets.ts`, `shared/aiPresets.ts`), proceso principal (`main/*`) y
errores de IA (`ai/useAi.ts`).

Correcciones adicionales detectadas en la revisión final:
`dialogs/ShortcutsDialog.tsx` (descripciones de ratón),
`render/icons.ts` (categorías de iconos), `render/shapes.ts` (máscaras de marco),
`shared/model.ts` (título por defecto), `dialogs/SettingsDialog.tsx` ("Estudio IA")
y `shell/PanelResizer.tsx`.

No se tradujo: contenido de plantillas y datos de ejemplo, identificadores,
claves internas, nombres propios ni comentarios de código.

Verificado: `npm run typecheck` sin errores y AppImage regenerado en
`dist/Design Studio-1.2.0.AppImage`.
Pendiente: prueba del usuario.

## Corrección: textos de ejemplo visibles

El usuario señaló que el panel de Texto seguía mostrando «Add a heading» y
muestras en inglés. Se tradujeron los textos de ejemplo que sí se ven:
- `editor/elementFactory.ts`: presets de texto (`Añade un título`…), datos de
  ejemplo de los gráficos y filas de la tabla.
- `library/textCombos.ts`: todo el contenido de muestra de las combinaciones.
- `library/elements.ts`: rótulos de los elementos (`NUEVO`, `Comprar ya`,
  `Inicio`, `Proceso`, `¿Sí?`, `Hito`, listas de pasos y ventajas, polaroid).
- `panels/ChartsPanel.tsx`: tablas de ejemplo (precios, horario).

Marca de búsqueda: `i18n-es`. AppImage regenerado. El contenido interno de las
1.408 plantillas de la galería sigue en inglés (es contenido de los diseños,
no interfaz); pendiente de decidir si se traduce también.



