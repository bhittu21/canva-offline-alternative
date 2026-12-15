export interface CanvasPreset {
  id: string
  label: string
  group: string
  width: number
  height: number
}

/** Common design sizes, in pixels. Print sizes assume 300 DPI. */
// i18n-es: etiquetas de tamaños predefinidos traducidas al español
export const canvasPresets: CanvasPreset[] = [
  { id: 'instagram-post', label: 'Publicación de Instagram', group: 'Redes sociales', width: 1080, height: 1080 },
  { id: 'instagram-portrait', label: 'Retrato de Instagram', group: 'Redes sociales', width: 1080, height: 1350 },
  { id: 'instagram-story', label: 'Historia / Reel', group: 'Redes sociales', width: 1080, height: 1920 },
  { id: 'facebook-post', label: 'Publicación de Facebook', group: 'Redes sociales', width: 1200, height: 630 },
  { id: 'youtube-thumbnail', label: 'Miniatura de YouTube', group: 'Redes sociales', width: 1280, height: 720 },
  { id: 'presentation', label: 'Presentación 16:9', group: 'Presentaciones', width: 1920, height: 1080 },
  { id: 'presentation-4-3', label: 'Presentación 4:3', group: 'Presentaciones', width: 1024, height: 768 },
  { id: 'a4-portrait', label: 'A4 vertical', group: 'Impresión', width: 2480, height: 3508 },
  { id: 'a4-landscape', label: 'A4 horizontal', group: 'Impresión', width: 3508, height: 2480 },
  { id: 'letter-portrait', label: 'Carta US', group: 'Impresión', width: 2550, height: 3300 },
  { id: 'poster', label: 'Póster 18×24 in', group: 'Impresión', width: 5400, height: 7200 },
  { id: 'business-card', label: 'Tarjeta de visita', group: 'Impresión', width: 1050, height: 600 }
]
