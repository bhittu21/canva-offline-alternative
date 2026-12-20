# Plan: selector de idiomas (i18n)

Estado: pendiente de confirmar alcance. La interfaz ya está en español; lo que
queda en inglés es contenido de plantillas, textos de ejemplo y etiquetas
internas, no interfaz.

Objetivo propuesto: mantener inglés y español, con español por defecto, y un
selector en Ajustes.

1. **Infraestructura**: preferencia `language` ('es' | 'en'), diccionario
   tipado `t('English source')` → español, hook de React y selector en
   Ajustes → General.
2. **Estructura**: pantalla de inicio, pestañas, barras superior e inferior,
   menús y paleta de comandos.
3. **Paneles laterales**: Elementos, Texto, Fotos, Iconos, Subidos, Fondo,
   Marcos, Gráficos, Marca, IA, Proyectos y Capas.
4. **Inspector y lienzo**: inspector, comandos de teclado y menú contextual.
5. **Diálogos y mensajes**: exportar, redimensionar, ajustes, atajos,
   importación/guardado, errores y menú nativo.
6. **Revisión**: buscar textos sin migrar, `npm run typecheck`, build y prueba
   del usuario.

Convención: la clave es el texto original en inglés (legible y ya existente en
`src.bak`); el español vive en el diccionario. Los textos dinámicos usan
plantillas con parámetros (`{n}`, `{total}`).

No incluido: contenido de las plantillas (1.408 diseños), datos de ejemplo,
nombres de fuentes/iconos, prompts de IA ni textos internos de historial.

Respaldo: `src.bak` (original) y `src.bak.parte1` (tras la primera parte de
recursos).

## Entregado

- `src/shared/i18n/index.ts`: `t('English text', vars)` y `setLanguage`.
- `src/shared/i18n/es/{shell,panels,inspector,editor,dialogs,main}.ts`: 1.320
  entradas en total.
- Preferencia `language` (`es` por defecto), selector en Ajustes →
  Apariencia y recarga de la ventana al cambiarla. El menú nativo se
  reconstruye en el proceso principal.
- `src/renderer/src/main.tsx`: el idioma se aplica antes de importar la
  interfaz, para que las constantes de módulo se construyan en el idioma
  correcto.
- `scripts/check-i18n.mjs`: comprueba claves sin traducir y traducciones
  contradictorias entre diccionarios.

Marcas de búsqueda: `setLanguage`, `from '@shared/i18n'`.

Verificado: `npm run typecheck`, `node scripts/check-i18n.mjs` (1.314 claves
usadas, todas traducidas) y `npm run build`. AppImage regenerado.
Pendiente: prueba del usuario cambiando el idioma en ambos sentidos.

## Corrección: el cambio de idioma no se aplicaba

- `src/main/index.ts`: el manejador `will-navigate` bloqueaba también la
  recarga de la misma página que hace el selector. Ahora solo bloquea
  navegaciones a otra URL.
- `src/renderer/src/dialogs/SettingsDialog.tsx` y el diccionario: la opción de
  tema «Igual que Windows» pasa a «Sistema» (`System`).

Probado en una instancia aparte (perfil de configuración propio y puerto de
depuración): cambiar a Español y volver a English recarga la ventana y aplica
el idioma en ambos sentidos.

## Detección del sistema y destello al recargar

- `src/main/prefs.ts`: si no hay idioma guardado, se usa el del sistema
  (`app.getLocale()`): español si empieza por `es`, inglés en el resto.
  Después manda siempre la elección guardada en Ajustes.
- `src/main/index.ts`: el fondo de la ventana sigue al tema
  (`#f3f4f8` claro, `#0b0d14` oscuro), también al cambiarlo, así que la recarga
  ya no enseña un destello blanco en tema oscuro.

Nota: el cambio de idioma sigue siendo una recarga de la ventana. Un cambio
«en sitio» exigiría hacer reactivo todo el texto (muchas etiquetas se calculan
una sola vez al cargar el módulo); es una refactorización aparte.

### Cambio sin recarga ni parpadeo (en sitio)

- `dialogs/SettingsDialog.tsx`: al cambiar de idioma se llama a `setLanguage`,
  se reescribe el texto visible y se guarda la preferencia. No hay recarga ni
  remontaje de React.
- `i18n/domTranslate.ts` (nuevo): recorre los nodos de texto y los atributos
  visibles (`title`, `placeholder`, `aria-label`, `data-tip`, `alt`) y los
  traduce con el diccionario, incluidas las frases con valores (`Página {n} de
  {total}`) mediante patrones. Se saltan campos de formulario y contenido
  editable.
- Todas las etiquetas que se calculaban al cargar los módulos se hicieron
  perezosas: `getters` en objetos (615 propiedades) y funciones en Arrays
  (`styles()`, `extra()`, `chartSamples()`, `pathShape`…). La comprobación con
  el AST de TypeScript da 0 llamadas a `t()` evaluadas al cargar.

Probado con una instancia y depuración remotas: al cambiar de idioma el
`timeOrigin` no cambia, el nodo raíz de la app es el mismo (no se remonta) y
el texto pasa de inglés a español y vuelta sin restos.

