import { showError, showToast } from '@renderer/components/toast'
import { confirmAction } from '@renderer/store/uiStore'
import { refreshFonts } from './fontList'

// i18n-es: textos de la interfaz traducidos al español

/** Lets the user pick font files (.ttf, .otf, .woff, .woff2) and adds them to the app. Returns the families added. */
export async function addFontFiles(): Promise<string[]> {
  try {
    const result = await window.api.fonts.addDialog()
    if (!result) return []
    await refreshFonts()
    const families = [...new Set(result.added.map((f) => f.family))]
    if (families.length) showToast(families.length === 1 ? `Se añadió la fuente “${families[0]}”` : `Se añadieron ${families.length} fuentes: ${families.join(', ')}`)
    if (result.skipped.length) showToast(`No se añadieron: ${result.skipped.map((s) => `${s.name} (${s.reason})`).join('; ')}`, 'error')
    return families
  } catch (error) {
    showError(error, 'No se pudieron añadir las fuentes.')
    return []
  }
}

/** Removes a font the user added. Designs that use it fall back to another font. */
export async function removeFontFamily(family: string): Promise<void> {
  const choice = await confirmAction({ title: `¿Eliminar “${family}”?`, message: 'Los diseños que usan esta fuente mostrarán otra hasta que la vuelvas a añadir.', confirmLabel: 'Eliminar', danger: true })
  if (choice !== 'confirm') return
  try {
    await window.api.fonts.remove(family)
    await refreshFonts()
    showToast(`Se eliminó “${family}”`)
  } catch (error) {
    showError(error, 'No se pudo eliminar la fuente.')
  }
}
