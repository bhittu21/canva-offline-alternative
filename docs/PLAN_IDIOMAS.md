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
