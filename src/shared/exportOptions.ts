// i18n-es: textos de la interfaz traducidos al español
/** Export settings and the rules that keep exports correct. Pure, so it can be unit tested. */

export type ExportFormat = 'png' | 'jpeg' | 'webp' | 'svg' | 'pdf'
export type FitMode = 'contain' | 'cover'

export interface ExportOptions {
  format: ExportFormat
  width: number
  height: number
  /** When the output ratio differs from the design: show all of it with margins, or fill and crop. */
  fit: FitMode
  /** 0..1, used by JPEG and WebP. */
  quality: number
  transparent: boolean
  /** PDF only: pixels per inch, which sets the printed page size. */
  dpi: number
}

export const exportFormats: { id: ExportFormat; label: string; extension: string; mime: string; note: string }[] = [
  { id: 'png', label: 'PNG', extension: 'png', mime: 'image/png', note: 'Ideal para gráficos y texto. Admite transparencia.' },
  { id: 'jpeg', label: 'JPG', extension: 'jpg', mime: 'image/jpeg', note: 'Archivos más pequeños, ideal para fotos. Sin transparencia.' },
  { id: 'webp', label: 'WebP', extension: 'webp', mime: 'image/webp', note: 'Formato web moderno y ligero. Admite transparencia.' },
  { id: 'svg', label: 'SVG', extension: 'svg', mime: 'image/svg+xml', note: 'Vector escalable. Las formas y el texto se mantienen nítidos en cualquier tamaño.' },
  {
    id: 'pdf',
    label: 'PDF',
    extension: 'pdf',
    mime: 'application/pdf',
    note: 'Para imprimir y compartir. En esta versión cada página es una imagen de alta calidad, así que el texto no se puede seleccionar.'
  }
]

export const MAX_SIDE = 16384
export const MAX_PIXELS = 120_000_000

export function supportsTransparency(format: ExportFormat): boolean {
  return format === 'png' || format === 'webp' || format === 'svg'
}

export function supportsQuality(format: ExportFormat): boolean {
  return format === 'jpeg' || format === 'webp'
}

/** Returns a message explaining why these options can't be exported, or null when they're fine. */
export function validateExport(options: Pick<ExportOptions, 'width' | 'height'>): string | null {
  const { width, height } = options
  if (!Number.isFinite(width) || !Number.isFinite(height) || width < 1 || height < 1) return 'El ancho y el alto deben ser al menos 1 píxel.'
  if (width > MAX_SIDE || height > MAX_SIDE) return `El ancho y el alto pueden ser como máximo ${MAX_SIDE.toLocaleString()} píxeles.`
  if (width * height > MAX_PIXELS) return 'Este tamaño es demasiado grande para exportar. Prueba con un ancho o un alto menor.'
  return null
}

/**
 * Where the design sits inside the output image. The design is always scaled
 * by the same amount in both directions, so it is never stretched.
 */
export function placement(designWidth: number, designHeight: number, outWidth: number, outHeight: number, fit: FitMode) {
  const sx = outWidth / designWidth
  const sy = outHeight / designHeight
  const scale = fit === 'contain' ? Math.min(sx, sy) : Math.max(sx, sy)
  return {
    scale,
    x: (outWidth - designWidth * scale) / 2,
    y: (outHeight - designHeight * scale) / 2
  }
}

/** Printed page size in points (1/72 inch) for a raster of the given size at the given DPI. */
export function pdfPageSize(width: number, height: number, dpi: number) {
  return { width: (width / dpi) * 72, height: (height / dpi) * 72 }
}

export function fileNameFor(title: string, format: ExportFormat): string {
  const ext = exportFormats.find((f) => f.id === format)!.extension
  const base = title.replace(/[<>:"/\\|?*]+/g, ' ').replace(/\s+/g, ' ').trim() || 'Design'
  return `${base}.${ext}`
}
