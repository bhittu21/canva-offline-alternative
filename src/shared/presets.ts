import { t } from '@shared/i18n'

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
  { id: 'instagram-post', get label() { return t('Instagram post') }, group: 'Redes sociales', width: 1080, height: 1080 },
  { id: 'instagram-portrait', get label() { return t('Instagram portrait') }, group: 'Redes sociales', width: 1080, height: 1350 },
  { id: 'instagram-story', get label() { return t('Story / Reel') }, group: 'Redes sociales', width: 1080, height: 1920 },
  { id: 'facebook-post', get label() { return t('Facebook post') }, group: 'Redes sociales', width: 1200, height: 630 },
  { id: 'youtube-thumbnail', get label() { return t('YouTube thumbnail') }, group: 'Redes sociales', width: 1280, height: 720 },
  { id: 'presentation', get label() { return t('Presentation 16:9') }, group: 'Presentaciones', width: 1920, height: 1080 },
  { id: 'presentation-4-3', get label() { return t('Presentation 4:3') }, group: 'Presentaciones', width: 1024, height: 768 },
  { id: 'a4-portrait', get label() { return t('A4 portrait') }, group: 'Impresión', width: 2480, height: 3508 },
  { id: 'a4-landscape', get label() { return t('A4 landscape') }, group: 'Impresión', width: 3508, height: 2480 },
  { id: 'letter-portrait', get label() { return t('US Letter') }, group: 'Impresión', width: 2550, height: 3300 },
  { id: 'poster', get label() { return t('Poster 18x24 in') }, group: 'Impresión', width: 5400, height: 7200 },
  { id: 'business-card', get label() { return t('Business card') }, group: 'Impresión', width: 1050, height: 600 }
]
