# Correcciones: pegado y campos de texto

## 1. Pegar texto e imágenes

- `src/main/index.ts`: canales `clipboard-read-text` y `clipboard-read-image`
  (API async del portapapeles de Electron; devuelve PNG).
- `src/shared/ipc.ts` y `src/preload/index.ts`: se expone la lectura del
  portapapeles del sistema al renderer.
- `src/renderer/src/editor/commands.tsx`:
  - `handlePaste`: decide solo con `Ctrl+V`. Al copiar dentro de la app se guarda
    una huella del portapapeles del sistema (`clipboardMark`); si no cambió,
    pega los elementos internos; si cambió, pega la imagen o el texto nuevos.
  - Nuevo `addPastedText` (crea un cuadro de texto con lo pegado).
  Marca de búsqueda: `clipboardMark`.
- `src/main/index.ts`: `clipboardFingerprint` (texto + tipos y tamaños de imagen).
- `src/renderer/src/shell/ContextMenu.tsx`: añade «Pegar del portapapeles»
  como opción secundaria.

## 2. El texto se perdía al salir del campo

- `src/renderer/src/editor/TextEditor.tsx`: además de guardar al perder el
  foco, ahora se actualiza el elemento mientras se escribe, con `mergeKey`
  `text-<id>` para que sea un solo paso de deshacer.

## 3. La caja de texto tapaba otros elementos

- `src/renderer/src/render/text.ts`: `hitFunc` del nodo de texto limitado al
  texto realmente dibujado (`getTextWidth`/`getTextHeight`). El espacio vacío
  de una caja ancha ya no captura clics de elementos que están detrás.
- La altura del texto sigue calculándose del contenido (el campo «Alto» sigue
  desactivado para texto). Si se quiere altura manual habría que cambiarlo en
  el modelo y en el render.

### Ampliación: la caja se ajusta sola al texto

- `shared/model.ts`: campo opcional `autoWidth` en el texto.
- `render/text.ts`: `measureTextWidth` (ancho de la línea más larga).
- `editor/elementFactory.ts`: el texto nuevo nace con el ancho de su contenido
  y `autoWidth: true`.
- `editor/TextEditor.tsx`: al escribir se recalcula ancho (hasta el ancho de la
  página) y alto.
- `editor/CanvasArea.tsx` e `inspector/Inspector.tsx`: redimensionar a mano
  desactiva `autoWidth`, para poder envolver el texto a un ancho fijo.


Verificado: `npm run typecheck` y `npm run build` sin errores.
AppImage regenerado. Pendiente: prueba del usuario.
