<div align="center">

<img src="docs/images/logo.png" alt="Logotipo de Design Studio" width="120" />

# Design Studio: la mejor alternativa a Canva, gratuita y sin conexión

**Español** · [English](README.en.md)

**Haz publicaciones para redes, presentaciones, pósteres, menús y currículums en tu PC. Sin internet, sin cuenta y sin suscripción.**

<img src="https://img.shields.io/badge/Linux-AppImage-6b4dff?style=for-the-badge&logo=linux&logoColor=white" alt="AppImage para Linux" />

<img src="https://img.shields.io/badge/idioma-espa%C3%B1ol%20%7C%20english-2fa8ff" alt="Español e inglés" />
<img src="https://img.shields.io/badge/funciona-100%25%20sin%20conexi%C3%B3n-7b5cff" alt="Funciona 100% sin conexión" />
<img src="https://img.shields.io/badge/inicio%20de%20sesi%C3%B3n-no%20hace%20falta-ff5757" alt="No hace falta iniciar sesión" />

**[🌐 Sitio del proyecto original](https://bhittu21.github.io/canva-offline-alternative/)**

<img src="docs/images/screenshots/03-editor.png" alt="Editor de Design Studio en modo oscuro con una publicación de Instagram de rebajas de verano abierta y el panel de ajustes de texto a la derecha" width="100%" />

</div>

> **Nota / Créditos:** Este repositorio es un *fork* no oficial de **[Design Studio](https://github.com/bhittu21/canva-offline-alternative)**, creado originalmente por **[@bhittu21](https://github.com/bhittu21)**.  
> Esta versión incluye traducción completa al español, soporte de compilación para Linux (`AppImage`), integración con Iconify y carpetas locales de SVG, y correcciones de errores. *(Los binarios precompilados se publicarán una vez que el repositorio original defina su archivo de licencia).*

**Design Studio es una app de diseño gráfico gratuita que funciona completamente sin conexión.** Está pensada para quien quiere una herramienta de diseño sencilla y de arrastrar y soltar como Canva, pero con su trabajo guardado en su propio ordenador. Incluye **1.408 plantillas listas para usar**, todas editables. No hay inicio de sesión y nada se sube a internet. Los diseños se guardan como archivos en tu PC. Las herramientas de IA son opcionales: puedes usar una IA gratuita que se ejecuta en tu PC o tu propia clave de API.

Esta versión (el fork en español) añade además:

- Interfaz **en español e inglés**, con selector en Ajustes.
- Binario **AppImage para Linux**.
- Búsqueda de iconos en línea con **Iconify**, con búsqueda en español y caché local.
- **Carpeta local de SVG**: elige una carpeta de tu disco y usa sus archivos vectoriales desde el panel de Elementos.

## Descargar y ejecutar en Linux

El binario de esta versión es un **AppImage**:

1. Descarga `Design Studio-1.2.0.AppImage` desde la sección de [Releases](https://github.com/rodalvis-sys/design-studio-linux-es/releases) cuando esté publicada.
2. Dale permiso de ejecución:

   ```bash
   chmod +x "Design Studio-1.2.0.AppImage"
   ```

3. Ejecútalo:

   ```bash
   ./"Design Studio-1.2.0.AppImage"
   ```

No hace falta instalarlo ni tener permisos de administrador. Para desinstalarlo, borra el archivo.

> Si tu sistema no tiene FUSE: `./"Design Studio-1.2.0.AppImage" --appimage-extract-and-run`.
> En distribuciones que bloquean el sandbox de Electron (por ejemplo, Ubuntu 24.04 con AppArmor), puede hacer falta añadir `--no-sandbox`.

## Por qué la gente elige Design Studio

| | |
| --- | --- |
| 🔒 **100% privado** | Tus diseños no salen de tu PC salvo que elijas una función en línea y lo aceptes. |
| ✈️ **Funciona sin conexión** | Diseña en un avión, en clase o donde no haya Wi-Fi. |
| 🙅 **Sin inicio de sesión** | Sin cuenta, sin suscripción, sin anuncios y sin marca de agua. |
| 🎨 **1.408 plantillas** | Publicaciones sociales, historias, diapositivas, pósteres, menús, currículums, certificados, calendarios, 218 memes y más. |
| ✏️ **Todo es editable** | Cambia cualquier texto, color, fuente, foto, forma o distribución. |
| 🗂️ **Pestañas** | Trabaja en varios diseños a la vez, como en un navegador. |
| 💾 **Nunca pierdes el trabajo** | Lo no guardado se conserva y vuelve al abrir la app, incluso tras un cierre inesperado. |
| 🌐 **En tu idioma** | Interfaz en español e inglés, se cambia al instante desde Ajustes. |
| 🤖 **IA opcional** | Ayuda para escribir, diseñar y maquetar. Usa una IA local gratuita o tu propia clave. |
| 🌙 **Modo oscuro** | Cómodo de día y de noche. |

## Recorrido por las funciones

### Empieza en segundos
Elige un tamaño (publicación de Instagram, historia, miniatura de YouTube, A4, presentación, póster, tarjeta de visita) o escribe lo que necesitas, como «menú» o «currículum», para encontrar una plantilla.

<img src="docs/images/screenshots/01-home.png" alt="Pantalla de inicio de Design Studio en modo oscuro con tamaños rápidos, diseños en blanco y búsqueda de plantillas" width="100%" />

### 1.408 plantillas listas para usar
Cada plantilla es original y se comprobó que todos sus textos y formas se pueden editar. Hay categorías de publicaciones para redes, historias de Instagram y Facebook, miniaturas y banners de YouTube, folletos y pósteres, invitaciones y tarjetas, tarjetas de visita, membretes, facturas, certificados, currículums y cartas de presentación, planificadores, calendarios, hojas de ejercicios, presentaciones, menús y listas de precios.

### 218 plantillas de memes
Texto clásico arriba y abajo, leyendas POV, dos opciones, cerebro expandiéndose, nadie / yo, packs de iniciación, listas por niveles, gráficos de alineación, diagramas de Venn, gráficos graciosos, cómics de cuatro viñetas y más. Cada meme incluye un dibujo original de reacción acorde con el chiste, y todas las palabras son originales. Cambia el texto o borra el dibujo y pon tu propia foto.

**¿Quieres las fotos reales de los memes?** Activa *Imágenes reales de memes* en la galería de Memes. La app descarga entonces las imágenes clásicas (Drake, This is fine, Cerebro galaxia, Novio distraído, Change my mind, Success kid y 200 más) del servicio gratuito [memegen.link](https://memegen.link): las plantillas pasan a usar las fotos reales y se abre una galería de *Memes populares* con textos editables. Está desactivado hasta que lo actives; solo se envía el nombre del meme y las imágenes se guardan en tu PC para que funcionen después sin conexión.

<img src="docs/images/screenshots/18-memes.png" alt="Plantillas de memes en Design Studio con caras de reacción de dibujos, gatos y perros" width="100%" />

<img src="docs/images/screenshots/02-templates.png" alt="Galería de plantillas con categorías como publicaciones sociales, presentaciones, empresa, documentos, planificadores y educación" width="100%" />

### Edita cualquier cosa
Haz clic en cualquier texto para cambiarlo. Elige fuentes y colores, añade contornos, resaltados o texto curvo. Mueve, redimensiona, gira, alinea, agrupa, bloquea y ordena capas de cualquier elemento.

<img src="docs/images/screenshots/05-text-fonts.png" alt="Panel de texto con títulos, combinaciones de texto y fuentes junto a un diseño en edición" width="100%" />

### Varios diseños a la vez
Cada diseño se abre en su propia pestaña arriba, con su propio historial de deshacer. Cambia con un clic o con **Ctrl+Tab**. Cierra la app cuando quieras: tus pestañas y lo no guardado estarán ahí la próxima vez.

<img src="docs/images/screenshots/16-slides-pages.png" alt="Varios diseños abiertos en pestañas con una presentación de varias páginas y sus miniaturas" width="100%" />

### Elementos, iconos, gráficos y tablas
Formas, líneas y flechas, insignias, marcos para fotos, unos 1.900 iconos integrados, y gráficos y tablas en los que puedes escribir tus propios números.

Además, en esta versión:

- Búsqueda de iconos en línea con **Iconify** (más de 200.000 iconos de código abierto) con búsqueda en español, p. ej. «alas» busca «wing».
- **Carpeta local de SVG**: elige una carpeta con tus archivos `.svg` y úsalos sin conexión desde Elementos.

<p>
<img src="docs/images/screenshots/06-elements.png" alt="Panel de elementos con formas, líneas y flechas junto a un diseño de menú de cafetería" width="49%" />
<img src="docs/images/screenshots/07-charts.png" alt="Panel de gráficos y tablas con gráficos de barras, líneas, sectores y anillos" width="49%" />
</p>

### Kit de marca y tus propias fuentes
Guarda los colores, las fuentes y el logotipo de tu marca y aplícalos con un clic. Las fuentes instaladas en el sistema aparecen automáticamente, y puedes añadir archivos `.ttf`, `.otf`, `.woff` o `.woff2`.

<img src="docs/images/screenshots/09-brand-kit.png" alt="Panel del kit de marca con colores, fuentes de título y cuerpo y carga de logotipo" width="100%" />

### Estudio IA (opcional)
Describe un diseño y obtén una página editable. Deja que la IA escriba o reescriba texto, lo traduzca, sugiera titulares u ordene la maquetación («haz el título más grande»). Siempre revisas el resultado antes de que cambie tu diseño.

<img src="docs/images/screenshots/10-ai-studio.png" alt="Panel del Estudio IA con asistentes de diseño, escritura, maquetación y fotos junto a un currículum" width="100%" />

### Descarga tu diseño
Guarda como **PNG, JPG, WebP, SVG o PDF** en cualquier tamaño. Los diseños de varias páginas se pueden descargar como un PDF o como imágenes separadas en un ZIP. ¿Necesitas otro tamaño? **Redimensionar** crea una copia para otro formato en un clic.

<p>
<img src="docs/images/screenshots/12-export.png" alt="Diálogo de descarga con opciones PNG, JPG, WebP, SVG y PDF y una vista previa" width="49%" />
<img src="docs/images/screenshots/13-resize.png" alt="Diálogo de redimensionado que adapta un diseño a un nuevo tamaño" width="49%" />
</p>

<details>
<summary><b>Más capturas</b></summary>

<img src="docs/images/screenshots/04-design-panel.png" alt="Plantillas dentro del editor" width="100%" />
<img src="docs/images/screenshots/17-icons.png" alt="Biblioteca de iconos con búsqueda y categorías" width="100%" />
<img src="docs/images/screenshots/08-photos.png" alt="Panel de fotos con búsqueda opcional en Unsplash y Pexels" width="100%" />
<img src="docs/images/screenshots/11-layers.png" alt="Panel de capas con todos los elementos del diseño" width="100%" />
<img src="docs/images/screenshots/14-settings.png" alt="Ajustes con tema claro, oscuro y del sistema, y guardado automático" width="100%" />

</details>

## Usa la IA y extras en línea con tu propia clave

Design Studio funciona del todo sin internet. Estos extras son **opcionales** y se configuran en **Ajustes**:

| Extra | Funciona con | Qué necesitas |
| --- | --- | --- |
| Ayuda de IA para diseñar, escribir y maquetar | **Ollama** o **LM Studio** (gratis, en tu PC, nada sale de ella), Google Gemini, Groq, OpenRouter, OpenAI, Anthropic Claude o cualquier servicio compatible con OpenAI | Un modelo local o tu propia clave de API |
| Generación de imágenes con IA | Proveedores con modelos de imagen | Tu propia clave de API |
| Búsqueda de fotos de stock | Unsplash, Pexels | Una clave de API gratuita |
| Quitar el fondo de una imagen | remove.bg | Tu clave de remove.bg |
| Imágenes reales de memes | memegen.link | Nada, es gratis (se activa en la galería de Memes) |
| Búsqueda de iconos en línea | Iconify | Nada, es gratis |

<img src="docs/images/screenshots/15-settings-ai.png" alt="Ajustes de proveedores de IA donde se añade un modelo local o una clave de API propia" width="100%" />

**Cómo se protegen tus claves y datos**
- Las claves se cifran con el almacén seguro del sistema y se guardan solo en tu PC. Nunca se escriben en los diseños, las exportaciones ni los registros.
- Antes de enviar nada a un servicio en línea, la app te dice a cuál y te pide permiso. Puedes retirarlo cuando quieras en Ajustes.
- Solo se envía lo que necesita cada función. Por ejemplo, la búsqueda de fotos envía tus palabras de búsqueda; la escritura con IA envía el texto que escribiste.

## Preguntas frecuentes

**¿Design Studio es gratis?**
Sí. No hay suscripción, prueba limitada ni marca de agua. Los extras en línea que conectes (como una clave de IA de pago) los cobra ese proveedor, no Design Studio.

**¿Funciona sin internet?**
Sí. Todo funciona sin conexión: plantillas, edición, fuentes, iconos, guardar y descargar. Internet solo se usa para los extras opcionales de arriba.

**¿Necesito una cuenta o iniciar sesión?**
No. Instálalo (o ejecuta el AppImage) y empieza a diseñar.

**¿Esto es Canva?**
No. Design Studio es una app independiente inspirada en lo fácil que resultan herramientas como Canva. No usa el código, las plantillas, las imágenes ni los servidores de Canva, y no está conectada a Canva. Las plantillas de Canva no se pueden abrir aquí.

**¿Dónde se guardan mis diseños?**
En tu PC, como archivos `.odesign` donde tú elijas. Haz doble clic en un archivo para abrirlo. Los diseños recientes también aparecen en la pantalla de inicio.

**¿Y si la app o mi PC se cierran de golpe?**
Lo no guardado se guarda en segundo plano cada pocos segundos. Al volver a abrir Design Studio, tus pestañas regresan.

**¿Puedo usar mis propias fuentes y fotos?**
Sí. Las fuentes instaladas en el sistema aparecen automáticamente y puedes añadir archivos de fuente. Arrastra fotos, pégalas o impórtalas desde tu PC.

**¿Funciona en Windows o macOS?**
El proyecto original tiene instalador para Windows. Esta versión se compila como **AppImage para Linux**, y también puedes ejecutarla desde el código fuente en otros sistemas.

**¿Es seguro? Mi sistema avisó al abrirlo.**
El aviso aparece porque el AppImage aún no está firmado digitalmente, algo que cuesta dinero en proyectos nuevos. La app se compila a partir del código de este repositorio y puedes revisarlo o compilarlo tú mismo.

## Atajos de teclado

Pulsa **?** en la app para ver la lista completa, o **Ctrl+K** para buscar cualquier comando.

| Acción | Atajo |
| --- | --- |
| Deshacer / Rehacer | Ctrl+Z / Ctrl+Y |
| Guardar / Descargar | Ctrl+S / Ctrl+E |
| Pestaña siguiente / anterior | Ctrl+Tab / Ctrl+Shift+Tab |
| Cerrar pestaña | Ctrl+W |
| Duplicar / Eliminar | Ctrl+D / Supr |
| Agrupar / Desagrupar | Ctrl+G / Ctrl+Shift+G |
| Buscar comandos | Ctrl+K |
| Zoom / Desplazar | Ctrl + rueda del ratón / mantener Espacio y arrastrar |

## Lo que aún no está

- El texto de las descargas en PDF no se puede seleccionar (en SVG el texto sigue siendo texto).
- No hay vídeo, animación, colaboración en tiempo real ni sincronización en la nube.
- El borrador mágico, el aumento de resolución y la expansión de imágenes están planificados.
- El contenido interno de las plantillas (los textos de los diseños de ejemplo) sigue en inglés; la interfaz está en español e inglés.
- El binario de esta versión es un AppImage para Linux; el instalador de Windows sigue en el proyecto original.

Consulta la [hoja de ruta](docs/ROADMAP.md) para lo que viene. Las ideas y los informes de errores son bienvenidos en [Issues](https://github.com/rodalvis-sys/design-studio-linux-es/issues). Si Design Studio te ayuda, una ⭐ ayuda a que otros lo encuentren.

<details>
<summary><b>Para desarrolladores</b></summary>

### Ejecutar desde el código

1. Instala **Node.js LTS** desde <https://nodejs.org>.
2. Instala **Git** desde <https://git-scm.com>.
3. Abre una terminal y ejecuta:

   ```
   cd ~/Documentos
   git clone https://github.com/rodalvis-sys/design-studio-linux-es.git
   cd design-studio-linux-es
   npm install
   npm run dev
   ```

   El primer `npm run dev` descarga Electron (unos 100 MB), así que necesita internet una vez. Después, la app solo se conecta para las funciones que actives.

Para actualizar más tarde: `git pull`, luego `npm install` y `npm run dev`.

Para compilar el AppImage tú mismo: `npm run dist:linux`. El `.AppImage` aparece en `dist/`.

### Comandos

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Abre la app con recarga en vivo |
| `npm test` | Ejecuta las pruebas unitarias |
| `npm run typecheck` | Comprueba los tipos de TypeScript |
| `npm run build` | Compila el paquete de producción en `out/` |
| `npm run dist` | Compila el instalador de Windows en `dist/` |
| `npm run dist:linux` | Compila el AppImage de Linux en `dist/` |
| `node scripts/check-i18n.mjs` | Comprueba que no falte ninguna traducción |

Tecnologías: Electron, React, TypeScript, Vite (electron-vite), Konva, Zustand + Immer, fflate, zod, pdf-lib, iconos de Lucide y fuentes de Fontsource. En el proyecto original, el CI en los servidores Windows de GitHub comprueba tipos, ejecuta pruebas, compila y genera el instalador.

```
src/
  main/       proceso principal de Electron: ventana, menús, diálogos, escritura segura de archivos,
              claves cifradas, peticiones de fotos/IA/remove.bg, almacenamiento de recuperación
  preload/    el único puente entre la interfaz y el ordenador (window.api)
  shared/     modelo del documento, formato de archivo, presets, contrato de maquetación con IA, i18n
  renderer/   interfaz React
    src/shell/      barra superior, paleta de comandos, menú contextual, confirmaciones
    src/editor/     lienzo Konva, elementos, ajuste magnético, reglas, comandos
    src/panels/     los paneles de la barra izquierda (diseño, elementos, texto, fotos, ...)
    src/inspector/  el panel de propiedades de la derecha
    src/dialogs/    exportar, redimensionar, ajustes, atajos, guardar plantilla
    src/library/    plantillas, elementos, combinaciones de texto, miniaturas
    src/ai/         estado del Estudio IA, consentimiento, conversión de maquetación
    src/render/     renderizador compartido por el lienzo, las exportaciones y las miniaturas
    src/io/         abrir, guardar, autoguardado, recuperación, importación de imágenes
tests/unit/   pruebas del modelo, el historial, el formato de archivo, el redimensionado y la maquetación con IA
```

### Formato de archivo del proyecto

Un archivo `.odesign` es un ZIP con `manifest.json`, `document.json` y una carpeta `assets/` con cada imagen que usa el diseño. Los archivos se escriben primero en un archivo temporal y luego se renombran, así que un fallo al guardar no puede dañar un diseño existente. Los archivos antiguos de una sola página se actualizan al abrirlos.

### Licencias del contenido incluido

- Iconos integrados: [Lucide](https://lucide.dev) (licencia ISC)
- Fuentes: paquetes de [Fontsource](https://fontsource.org) de Google Fonts (SIL Open Font Licence)
- Plantillas, combinaciones de texto y formas de elementos: originales de este proyecto
- Fotos de stock: no se incluyen; se descargan bajo demanda con la licencia de Unsplash o Pexels
- Imágenes reales de memes: no se incluyen; al activarlas se descargan de memegen.link y pertenecen a sus dueños
- Iconos de Iconify: no se incluyen; se descargan al usarlos desde api.iconify.design y cada colección tiene su propia licencia

### Publicar una versión

Sube `version` en `package.json` y ejecuta `npm run dist:linux` para generar el AppImage, o publica un tag como `v1.0.1`. En el proyecto original, el flujo **Release** de la pestaña Actions compila el instalador de Windows en los servidores de GitHub y lo publica como la última versión.

</details>

---

<sub>Design Studio es un proyecto independiente y no está afiliado, avalado ni patrocinado por Canva. Canva es una marca de Canva Pty Ltd. Iconos de Lucide (licencia ISC); fuentes de Fontsource (SIL Open Font Licence); plantillas y formas originales de este proyecto. Esta versión en español es un fork no oficial de [bhittu21/canva-offline-alternative](https://github.com/bhittu21/canva-offline-alternative). Última actualización: diciembre de 2026.</sub>
