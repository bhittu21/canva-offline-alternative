/** Spanish for the main process: native menu, system dialogs and errors. */
export const main: Record<string, string> = {
  // -- AI (ai.ts, useAi.ts) --
  'Enter the service address, for example https://api.example.com/v1.': 'Introduce la dirección del servicio, por ejemplo https://api.example.com/v1.',
  'The address must start with https:// (http:// is allowed only for services on this computer).': 'La dirección debe empezar por https:// (http:// solo se permite para servicios en este equipo).',
  'These provider settings are not valid.': 'Estos ajustes del proveedor no son válidos.',
  'That does not look like an API key.': 'Eso no parece una clave de API.',
  'This AI provider is not set up. Add it in AI settings.': 'Este proveedor de IA no está configurado. Añádelo en los ajustes de IA.',
  'Add your {provider} API key in AI settings first.': 'Añade primero tu clave de API de {provider} en los ajustes de IA.',
  'Invalid AI request.': 'Solicitud de IA no válida.',
  'Nothing to send.': 'No hay nada que enviar.',
  '{provider} is turned off in AI settings.': '{provider} está desactivado en los ajustes de IA.',
  'Please agree to send this request to {provider} first.': 'Acepta primero enviar esta solicitud a {provider}.',
  'Choose a model for {provider} in AI settings.': 'Elige un modelo para {provider} en los ajustes de IA.',
  '{provider} returned an empty answer.': '{provider} devolvió una respuesta vacía.',
  '{provider} returned no text{reason}.': '{provider} no devolvió texto{reason}.',
  'Connection test': 'Prueba de conexión',
  '{provider} is not set up for text-to-image. Choose an image model in AI settings (for OpenAI: gpt-image-1).': '{provider} no está configurado para texto a imagen. Elige un modelo de imagen en los ajustes de IA (para OpenAI: gpt-image-1).',
  'Describe the image you want.': 'Describe la imagen que quieres.',
  '{provider} did not return an image.': '{provider} no devolvió una imagen.',
  'Image generation': 'Generación de imágenes',
  'Set up an AI provider in Settings first.': 'Configura primero un proveedor de IA en Ajustes.',
  'Cancelled. Nothing was sent.': 'Cancelado. No se envió nada.',
  'The AI request failed.': 'La solicitud de IA falló.',

  // -- Files (files.ts) --
  '{name} is not a supported image type.': '{name} no es un tipo de imagen compatible.',
  '{name} is larger than 50 MB.': '{name} supera los 50 MB.',

  // -- Fonts (fonts.ts) --
  'the file is larger than 40 MB': 'el archivo supera los 40 MB',
  'it is not a font file': 'no es un archivo de fuente',
  'it is already added': 'ya está añadida',
  'it could not be read': 'no se pudo leer',
  'Invalid font.': 'Fuente no válida.',
  'Font not found.': 'No se encontró la fuente.',

  // -- Window, dialogs and IPC (index.ts) --
  'Design project': 'Proyecto de diseño',
  'PNG image': 'Imagen PNG',
  'JPEG image': 'Imagen JPEG',
  'WebP image': 'Imagen WebP',
  'SVG vector image': 'Imagen vectorial SVG',
  'PDF document': 'Documento PDF',
  'ZIP archive (one image per page)': 'Archivo ZIP (una imagen por página)',
  'Close without saving': 'Cerrar sin guardar',
  'Cancel': 'Cancelar',
  'Unsaved changes': 'Cambios sin guardar',
  '"{title}" has unsaved changes.': '"{title}" tiene cambios sin guardar.',
  'Untitled design': 'Diseño sin título',
  'If you close now, your latest changes will be lost.': 'Si cierras ahora, perderás los últimos cambios.',
  'Open design': 'Abrir diseño',
  'That is not a design project file.': 'Ese no es un archivo de proyecto de diseño.',
  'Save design': 'Guardar diseño',
  'Designs can only be saved as .{extension} files.': 'Los diseños solo se pueden guardar como archivos .{extension}.',
  'Nothing to save.': 'No hay nada que guardar.',
  'Import images': 'Importar imágenes',
  'Images': 'Imágenes',
  'Unsupported export format.': 'Formato de exportación no compatible.',
  'Nothing to export.': 'No hay nada que exportar.',
  'Export design': 'Exportar diseño',
  'Invalid settings.': 'Ajustes no válidos.',
  'Unknown meme.': 'Meme desconocido.',
  'Unknown photo provider.': 'Proveedor de fotos desconocido.',
  'That does not look like an access key.': 'Eso no parece una clave de acceso.',
  'Type something to search for.': 'Escribe algo que buscar.',
  'Unknown photo.': 'Foto desconocida.',
  'Import template': 'Importar plantilla',
  'Add fonts': 'Añadir fuentes',
  'Fonts': 'Fuentes',
  'That does not look like a remove.bg API key.': 'Eso no parece una clave de API de remove.bg.',
  'No image to process.': 'No hay imagen que procesar.',
  'Please agree to send the image to remove.bg first.': 'Acepta primero enviar la imagen a remove.bg.',

  // -- Memes (memes.ts) --
  'Turn on real meme pictures in the Memes gallery first.': 'Activa primero las imágenes reales de memes en la galería de memes.',
  '{service} sent an empty list.': '{service} envió una lista vacía.',

  // -- Native menu (menu.ts) --
  '&File': '&Archivo',
  'New design': 'Nuevo diseño',
  'Open...': 'Abrir...',
  'Save': 'Guardar',
  'Save as...': 'Guardar como...',
  'Make a copy': 'Hacer una copia',
  'Export...': 'Exportar...',
  'Import image...': 'Importar imagen...',
  'Settings...': 'Ajustes...',
  'Close tab': 'Cerrar pestaña',
  'Exit': 'Salir',
  '&Edit': '&Editar',
  'Undo': 'Deshacer',
  'Redo': 'Rehacer',
  'Cut': 'Cortar',
  'Copy': 'Copiar',
  'Paste': 'Pegar',
  'Search commands...': 'Buscar comandos...',
  '&View': '&Ver',
  'Full screen': 'Pantalla completa',
  'Reload': 'Recargar',
  'Developer tools': 'Herramientas de desarrollo',

  // -- Network (net.ts) --
  '{service} took too long to answer. Please try again.': '{service} tardó demasiado en responder. Inténtalo de nuevo.',
  'Could not reach {service}. Check your internet connection. (Everything else in the editor works offline.)': 'No se pudo conectar con {service}. Comprueba tu conexión a internet. (El resto del editor funciona sin conexión.)',
  '{service} could not handle the request{suffix}.': '{service} no pudo procesar la solicitud{suffix}.',
  '{service} rejected the API key. Check it in Settings{suffix}.': '{service} rechazó la clave de API. Compruébala en Ajustes{suffix}.',
  'Your {service} account has no credit left{suffix}.': 'Tu cuenta de {service} no tiene crédito{suffix}.',
  '{service} could not find that model or address{suffix}.': '{service} no encontró ese modelo o dirección{suffix}.',
  '{service} rate limit or quota reached. Wait a little and try again{suffix}.': '{service} alcanzó el límite de peticiones o la cuota. Espera un poco e inténtalo de nuevo{suffix}.',
  '{service} is having problems right now ({status}). Try again later.': '{service} tiene problemas ahora mismo ({status}). Inténtalo más tarde.',
  '{service} returned an error ({status}){suffix}.': '{service} devolvió un error ({status}){suffix}.',
  '{service} did not return an image.': '{service} no devolvió una imagen.',
  'The image is too large.': 'La imagen es demasiado grande.',

  // -- Photos (photos.ts) --
  'That photo link is not valid.': 'Ese enlace de foto no es válido.',
  'That photo link is not from the photo provider.': 'Ese enlace de foto no proviene del proveedor de fotos.',
  'Add your {provider} access key in Settings first.': 'Añade primero tu clave de acceso de {provider} en Ajustes.',

  // -- Preferences (prefs.ts) --
  'My brand': 'Mi marca',

  // -- remove.bg (removeBg.ts) --
  'Add your remove.bg API key in Settings first.': 'Añade primero tu clave de API de remove.bg en Ajustes.',
  'This image is larger than 22 MB, the remove.bg upload limit.': 'Esta imagen supera los 22 MB, el límite de subida de remove.bg.',
  'No remove.bg API key is saved.': 'No hay ninguna clave de API de remove.bg guardada.',
  'remove.bg took too long to answer. Please try again.': 'remove.bg tardó demasiado en responder. Inténtalo de nuevo.',
  'Could not reach remove.bg. Check your internet connection. (The rest of the editor works offline.)': 'No se pudo conectar con remove.bg. Comprueba tu conexión a internet. (El resto del editor funciona sin conexión.)',
  'remove.bg could not process this image{detail}': 'remove.bg no pudo procesar esta imagen{detail}',
  'Your remove.bg account has no free calls or credits left.': 'Tu cuenta de remove.bg no tiene llamadas gratuitas ni créditos.',
  'remove.bg rejected the API key. Check it in Settings.': 'remove.bg rechazó la clave de API. Compruébala en Ajustes.',
  'Too many requests to remove.bg. Wait a minute and try again (no credits were charged).': 'Demasiadas solicitudes a remove.bg. Espera un minuto e inténtalo de nuevo (no se cobraron créditos).',
  'remove.bg returned an error ({status}){detail}': 'remove.bg devolvió un error ({status}){detail}',

  // -- Secrets (secrets.ts) --
  'Secure storage is not available on this computer, so the key cannot be saved.': 'El almacenamiento seguro no está disponible en este equipo, así que la clave no se puede guardar.',

  // -- Storage (storage.ts) --
  'Invalid id.': 'Identificador no válido.',
  'Only images can be added to your uploads.': 'Solo se pueden añadir imágenes a tus subidas.',
  'This image is too large for your uploads.': 'Esta imagen es demasiado grande para tus subidas.',
  'This upload no longer exists.': 'Esta subida ya no existe.',
  'This design cannot be saved as a template.': 'Este diseño no se puede guardar como plantilla.',
  'My template': 'Mi plantilla',

  // -- Iconify (iconify.ts) --
  'Invalid icon name.': 'Nombre de icono no válido.',
  'Invalid collection name.': 'Nombre de colección no válido.',

  // -- SVG folder (svgFolder.ts) --
  'Choose SVG folder': 'Elegir carpeta de SVG',
  'Use this folder': 'Usar esta carpeta',
  'That file is not an SVG.': 'Ese archivo no es un SVG.',
  'That SVG is too large.': 'Ese SVG es demasiado grande.'
}
