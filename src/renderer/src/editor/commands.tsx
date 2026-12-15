import type { ReactNode } from 'react'
import {
  AlignCenterHorizontal,
  AlignCenterVertical,
  AlignEndHorizontal,
  AlignEndVertical,
  AlignHorizontalDistributeCenter,
  AlignStartHorizontal,
  AlignStartVertical,
  AlignVerticalDistributeCenter,
  ArrowDownToLine,
  ArrowUpToLine,
  BringToFront,
  Circle,
  ClipboardPaste,
  Copy,
  CopyPlus,
  Download,
  Eye,
  EyeOff,
  FilePlus2,
  FileStack,
  FolderOpen,
  Group,
  Keyboard,
  Lock,
  Maximize,
  Minus,
  Moon,
  Redo2,
  Ruler,
  Save,
  Scaling,
  SendToBack,
  Settings,
  Slash,
  Square,
  Trash2,
  Type,
  Undo2,
  Ungroup,
  ZoomIn,
  ZoomOut
} from 'lucide-react'
import type { DesignElement } from '@shared/model'
import { closeTab, cycleTab, goHome, duplicateDesign, importImageFiles, importImagesDialog, insertImage, openDesignDialog, saveDesign } from '@renderer/io/projectIo'
import { editor, editorStore, selectActivePage, selectedElements } from '@renderer/store/editorStore'
import { openDialog, requestFit, uiStore, updatePrefs, type PanelId, showPanel } from '@renderer/store/uiStore'
import { viewStore, zoomAround } from '@renderer/store/viewStore'
import { cloneElements, createLine, createShape, createText } from './elementFactory'
import { showToast } from '@renderer/components/toast'

// i18n-es: textos de la interfaz traducidos al español

/**
 * Every editor action in one list. The keyboard shortcuts, the right-click
 * menu and the command search all run these, so an action always does the
 * same thing (through the same undo history) wherever it is started.
 */

export interface Command {
  id: string
  label: string
  group: 'Editar' | 'Organizar' | 'Alinear' | 'Insertar' | 'Ver' | 'Archivo' | 'Paneles'
  icon?: ReactNode
  shortcut?: string
  keywords?: string
  enabled?: () => boolean
  run: () => void
}

let clipboard: DesignElement[] = []
let pasteCount = 0
// Fingerprint of the system clipboard when elements were copied, to notice a newer external copy.
let clipboardMark: Promise<string | null> = Promise.resolve(null)

const hasDoc = () => !!editorStore.getState().history
const hasSelection = () => editorStore.getState().selectedIds.length > 0
const selectionCount = () => editorStore.getState().selectedIds.length
const doc = () => editorStore.getState().history?.present
const brandFonts = () => {
  const brand = uiStore.getState().prefs?.brand
  return { heading: brand?.headingFont ?? 'Poppins', body: brand?.bodyFont ?? 'Inter' }
}

export function copySelection(): void {
  clipboard = structuredClone(selectedElements())
  pasteCount = 0
  clipboardMark = window.api.clipboardFingerprint().catch(() => null)
}

export function pasteElements(): void {
  if (clipboard.length === 0) return
  pasteCount++
  editor.addElements(cloneElements(clipboard, 20 * pasteCount), 'Paste')
}

export function duplicateSelection(): void {
  const copies = cloneElements(selectedElements(), 20)
  if (copies.length > 0) editor.addElements(copies, 'Duplicate')
}

function nudge(dx: number, dy: number): void {
  editor.updateSelected((el) => (el.locked ? null : { x: el.x + dx, y: el.y + dy }), 'Move', 'nudge')
}

function toggleHidden(): void {
  const items = selectedElements()
  const hide = !items.every((el) => el.hidden)
  editor.updateSelected({ hidden: hide }, hide ? 'Hide' : 'Show')
  if (hide) editor.select([])
}

export const commands: Command[] = [
  // File
  { id: 'save', label: 'Guardar', group: 'Archivo', icon: <Save size={16} />, shortcut: 'Ctrl+S', enabled: hasDoc, run: () => void saveDesign(false) },
  { id: 'save-as', label: 'Guardar como…', group: 'Archivo', icon: <Save size={16} />, shortcut: 'Ctrl+Shift+S', enabled: hasDoc, run: () => void saveDesign(true) },
  { id: 'duplicate-design', label: 'Hacer una copia de este diseño', group: 'Archivo', icon: <FileStack size={16} />, enabled: hasDoc, run: () => void duplicateDesign() },
  { id: 'open', label: 'Abrir diseño…', group: 'Archivo', icon: <FolderOpen size={16} />, shortcut: 'Ctrl+O', run: () => void openDesignDialog() },
  { id: 'export', label: 'Exportar / descargar…', group: 'Archivo', icon: <Download size={16} />, shortcut: 'Ctrl+E', enabled: hasDoc, run: () => openDialog('export') },
  { id: 'resize', label: 'Cambiar tamaño del diseño…', group: 'Archivo', icon: <Scaling size={16} />, enabled: hasDoc, run: () => openDialog('resize') },
  { id: 'import', label: 'Importar imágenes…', group: 'Archivo', icon: <FilePlus2 size={16} />, shortcut: 'Ctrl+I', enabled: hasDoc, run: () => void importImagesDialog() },
  { id: 'save-template', label: 'Guardar como plantilla…', group: 'Archivo', icon: <FileStack size={16} />, enabled: hasDoc, run: () => openDialog('save-template') },
  { id: 'home', label: 'Ir al inicio (mantiene esta pestaña abierta)', group: 'Archivo', enabled: hasDoc, run: goHome },
  { id: 'close-tab', label: 'Cerrar pestaña', group: 'Archivo', shortcut: 'Ctrl+W', enabled: hasDoc, run: () => void closeTab() },
  { id: 'next-tab', label: 'Pestaña siguiente', group: 'Archivo', shortcut: 'Ctrl+Tab', run: () => cycleTab(1) },
  { id: 'previous-tab', label: 'Pestaña anterior', group: 'Archivo', shortcut: 'Ctrl+Shift+Tab', run: () => cycleTab(-1) },
  { id: 'settings', label: 'Ajustes', group: 'Archivo', icon: <Settings size={16} />, run: () => openDialog('settings') },
  { id: 'shortcuts', label: 'Atajos de teclado', group: 'Archivo', icon: <Keyboard size={16} />, shortcut: '?', run: () => openDialog('shortcuts') },

  // Edit
  { id: 'undo', label: 'Deshacer', group: 'Editar', icon: <Undo2 size={16} />, shortcut: 'Ctrl+Z', enabled: () => (editorStore.getState().history?.past.length ?? 0) > 0, run: editor.undo },
  { id: 'redo', label: 'Rehacer', group: 'Editar', icon: <Redo2 size={16} />, shortcut: 'Ctrl+Y', enabled: () => (editorStore.getState().history?.future.length ?? 0) > 0, run: editor.redo },
  { id: 'copy', label: 'Copiar', group: 'Editar', icon: <Copy size={16} />, shortcut: 'Ctrl+C', enabled: hasSelection, run: copySelection },
  { id: 'paste', label: 'Pegar', group: 'Editar', icon: <ClipboardPaste size={16} />, shortcut: 'Ctrl+V', enabled: () => clipboard.length > 0 && hasDoc(), run: pasteElements },
  { id: 'paste-external', label: 'Pegar del portapapeles', group: 'Editar', icon: <ClipboardPaste size={16} />, shortcut: 'Ctrl+Shift+V', enabled: hasDoc, run: () => void pasteExternal() },
  { id: 'duplicate', label: 'Duplicar', group: 'Editar', icon: <CopyPlus size={16} />, shortcut: 'Ctrl+D', enabled: hasSelection, run: duplicateSelection },
  { id: 'delete', label: 'Eliminar', group: 'Editar', icon: <Trash2 size={16} />, shortcut: 'Delete', enabled: hasSelection, run: editor.deleteSelected },
  { id: 'select-all', label: 'Seleccionar todo', group: 'Editar', shortcut: 'Ctrl+A', enabled: hasDoc, run: editor.selectAll },
  { id: 'lock', label: 'Bloquear o desbloquear', group: 'Editar', icon: <Lock size={16} />, shortcut: 'Ctrl+Shift+L', enabled: hasSelection, run: editor.toggleLock },
  { id: 'hide', label: 'Ocultar o mostrar', group: 'Editar', icon: <EyeOff size={16} />, shortcut: 'Ctrl+Shift+H', enabled: hasSelection, run: toggleHidden },
  { id: 'show-all', label: 'Mostrar todos los elementos ocultos', group: 'Editar', icon: <Eye size={16} />, enabled: hasDoc, run: () => editor.changePage('Show all', (p) => p.elements.forEach((el) => (el.hidden = false))) },

  // Arrange
  { id: 'group', label: 'Agrupar', group: 'Organizar', icon: <Group size={16} />, shortcut: 'Ctrl+G', enabled: () => selectionCount() > 1, run: editor.group },
  { id: 'ungroup', label: 'Desagrupar', group: 'Organizar', icon: <Ungroup size={16} />, shortcut: 'Ctrl+Shift+G', enabled: () => selectedElements().some((el) => el.groupId), run: editor.ungroup },
  { id: 'front', label: 'Traer al frente', group: 'Organizar', icon: <BringToFront size={16} />, shortcut: 'Ctrl+Shift+]', enabled: hasSelection, run: () => editor.arrange('front') },
  { id: 'forward', label: 'Traer adelante', group: 'Organizar', icon: <ArrowUpToLine size={16} />, shortcut: 'Ctrl+]', enabled: hasSelection, run: () => editor.arrange('forward') },
  { id: 'backward', label: 'Enviar atrás', group: 'Organizar', icon: <ArrowDownToLine size={16} />, shortcut: 'Ctrl+[', enabled: hasSelection, run: () => editor.arrange('backward') },
  { id: 'back', label: 'Enviar al fondo', group: 'Organizar', icon: <SendToBack size={16} />, shortcut: 'Ctrl+Shift+[', enabled: hasSelection, run: () => editor.arrange('back') },

  // Align
  { id: 'align-left', label: 'Alinear a la izquierda', group: 'Alinear', icon: <AlignStartVertical size={16} />, enabled: hasSelection, run: () => editor.align('left') },
  { id: 'align-center', label: 'Alinear al centro', group: 'Alinear', icon: <AlignCenterVertical size={16} />, enabled: hasSelection, run: () => editor.align('center') },
  { id: 'align-right', label: 'Alinear a la derecha', group: 'Alinear', icon: <AlignEndVertical size={16} />, enabled: hasSelection, run: () => editor.align('right') },
  { id: 'align-top', label: 'Alinear arriba', group: 'Alinear', icon: <AlignStartHorizontal size={16} />, enabled: hasSelection, run: () => editor.align('top') },
  { id: 'align-middle', label: 'Alinear al medio', group: 'Alinear', icon: <AlignCenterHorizontal size={16} />, enabled: hasSelection, run: () => editor.align('middle') },
  { id: 'align-bottom', label: 'Alinear abajo', group: 'Alinear', icon: <AlignEndHorizontal size={16} />, enabled: hasSelection, run: () => editor.align('bottom') },
  { id: 'distribute-x', label: 'Distribuir horizontalmente', group: 'Alinear', icon: <AlignHorizontalDistributeCenter size={16} />, enabled: () => selectionCount() > 2, run: () => editor.distribute('x') },
  { id: 'distribute-y', label: 'Distribuir verticalmente', group: 'Alinear', icon: <AlignVerticalDistributeCenter size={16} />, enabled: () => selectionCount() > 2, run: () => editor.distribute('y') },

  // Insert
  { id: 'add-text', label: 'Añadir un cuadro de texto', group: 'Insertar', icon: <Type size={16} />, shortcut: 'T', enabled: hasDoc, run: () => editor.addElements([createText(doc()!, 'body', brandFonts())], 'Add text') },
  { id: 'add-rect', label: 'Añadir un rectángulo', group: 'Insertar', icon: <Square size={16} />, shortcut: 'R', enabled: hasDoc, run: () => editor.addElements([createShape(doc()!, 'rect')], 'Add rectangle') },
  { id: 'add-circle', label: 'Añadir un círculo', group: 'Insertar', icon: <Circle size={16} />, shortcut: 'C', enabled: hasDoc, run: () => editor.addElements([createShape(doc()!, 'ellipse')], 'Add circle') },
  { id: 'add-line', label: 'Añadir una línea', group: 'Insertar', icon: <Slash size={16} />, shortcut: 'L', enabled: hasDoc, run: () => editor.addElements([createLine(doc()!)], 'Add line') },
  { id: 'add-page', label: 'Añadir una página', group: 'Insertar', icon: <FilePlus2 size={16} />, enabled: hasDoc, run: () => editor.addPage() },
  { id: 'duplicate-page', label: 'Duplicar página', group: 'Insertar', icon: <CopyPlus size={16} />, enabled: hasDoc, run: () => editor.duplicatePage(editorStore.getState().activePageId!) },
  {
    id: 'delete-page',
    label: 'Eliminar página',
    group: 'Insertar',
    icon: <Trash2 size={16} />,
    enabled: () => (doc()?.pages.length ?? 0) > 1,
    run: () => editor.deletePage(editorStore.getState().activePageId!)
  },

  // View
  { id: 'zoom-in', label: 'Acercar', group: 'Ver', icon: <ZoomIn size={16} />, shortcut: 'Ctrl++', enabled: hasDoc, run: () => zoomAround(viewStore.getState().zoom * 1.25) },
  { id: 'zoom-out', label: 'Alejar', group: 'Ver', icon: <ZoomOut size={16} />, shortcut: 'Ctrl+-', enabled: hasDoc, run: () => zoomAround(viewStore.getState().zoom / 1.25) },
  { id: 'zoom-100', label: 'Tamaño real (100%)', group: 'Ver', enabled: hasDoc, run: () => zoomAround(1) },
  { id: 'fit', label: 'Ajustar página a la pantalla', group: 'Ver', icon: <Maximize size={16} />, shortcut: 'Ctrl+0', enabled: hasDoc, run: () => requestFit('page') },
  { id: 'fit-selection', label: 'Zoom a la selección', group: 'Ver', icon: <Minus size={16} />, shortcut: 'Shift+2', enabled: hasSelection, run: () => requestFit('selection') },
  {
    id: 'rulers',
    label: 'Mostrar u ocultar reglas',
    group: 'Ver',
    icon: <Ruler size={16} />,
    shortcut: 'Ctrl+R',
    run: () => void updatePrefs({ showRulers: !(uiStore.getState().prefs?.showRulers ?? true) })
  },
  {
    id: 'snapping',
    label: 'Activar o desactivar el ajuste',
    group: 'Ver',
    run: () => {
      const on = !(uiStore.getState().prefs?.snapping ?? true)
      void updatePrefs({ snapping: on })
      showToast(on ? 'Ajuste activado' : 'Ajuste desactivado')
    }
  },
  {
    id: 'theme',
    label: 'Cambiar entre tema claro y oscuro',
    group: 'Ver',
    icon: <Moon size={16} />,
    run: () => void updatePrefs({ theme: document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark' })
  },
  { id: 'clear-guides', label: 'Eliminar todas las guías', group: 'Ver', enabled: () => !!selectActivePage(editorStore.getState())?.guides, run: () => editor.changePage('Remove guides', (p) => delete p.guides) }
]

const panelCommands: { id: PanelId; label: string }[] = [
  { id: 'design', label: 'Plantillas' },
  { id: 'elements', label: 'Elementos' },
  { id: 'text', label: 'Texto' },
  { id: 'photos', label: 'Fotos' },
  { id: 'icons', label: 'Iconos' },
  { id: 'uploads', label: 'Subidas' },
  { id: 'backgrounds', label: 'Fondos' },
  { id: 'frames', label: 'Marcos y maquetas' },
  { id: 'charts', label: 'Gráficos y tablas' },
  { id: 'brand', label: 'Kit de marca' },
  { id: 'ai', label: 'Estudio de IA' },
  { id: 'layers', label: 'Capas' }
]

for (const p of panelCommands) {
  commands.push({ id: `panel-${p.id}`, label: `Abrir ${p.label}`, group: 'Paneles', enabled: hasDoc, run: () => showPanel(p.id) })
}

export function command(id: string): Command {
  const c = commands.find((x) => x.id === id)
  if (!c) throw new Error(`Unknown command ${id}`)
  return c
}

export function runCommand(id: string): void {
  const c = command(id)
  if (!c.enabled || c.enabled()) c.run()
}

function isTyping(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  return target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
}

/** Editor keyboard shortcuts. They are ignored while typing in a text box or field, or while a dialog is open. */
export function handleKeyDown(event: KeyboardEvent): void {
  if (isTyping(event.target)) return
  if (event.key.toLowerCase() === 'k' && (event.ctrlKey || event.metaKey)) {
    event.preventDefault()
    uiStore.setState({ palette: !uiStore.getState().palette })
    return
  }
  if (document.querySelector('.modal, .palette') || !hasDoc()) return
  const ctrl = event.ctrlKey || event.metaKey
  const shift = event.shiftKey
  const key = event.key.toLowerCase()
  const run = (id: string) => {
    event.preventDefault()
    runCommand(id)
  }

  if (ctrl && key === 'z' && !shift) return run('undo')
  if (ctrl && (key === 'y' || (key === 'z' && shift))) return run('redo')
  if (ctrl && key === 'd') return run('duplicate')
  if (ctrl && key === 'a') return run('select-all')
  if (ctrl && key === 'c') return run('copy')
  if (ctrl && shift && key === 'v') {
    event.preventDefault()
    void pasteExternal()
    return
  }
  if (ctrl && key === 'x') {
    event.preventDefault()
    copySelection()
    editor.deleteSelected()
    return
  }
  if (ctrl && key === 'g') return run(shift ? 'ungroup' : 'group')
  if (ctrl && shift && key === 'l') return run('lock')
  if (ctrl && shift && key === 'h') return run('hide')
  if (ctrl && key === 'r') return run('rulers')
  if (ctrl && (key === '=' || key === '+')) return run('zoom-in')
  if (ctrl && key === '-') return run('zoom-out')
  if (ctrl && key === '0') return run('fit')
  if (ctrl && (event.code === 'BracketRight' || key === ']')) return run(shift ? 'front' : 'forward')
  if (ctrl && (event.code === 'BracketLeft' || key === '[')) return run(shift ? 'back' : 'backward')
  if (ctrl || event.altKey) return

  if (shift && event.code === 'Digit2') return run('fit-selection')
  if (shift && event.code === 'Digit1') return run('fit')
  if (key === '?' || (shift && event.code === 'Slash')) return run('shortcuts')
  if (key === 'delete' || key === 'backspace') return run('delete')
  if (key === 'escape') {
    editor.select([])
    return
  }
  if (key.startsWith('arrow')) {
    if (!hasSelection()) return
    event.preventDefault()
    const step = shift ? 10 : 1
    nudge(key === 'arrowleft' ? -step : key === 'arrowright' ? step : 0, key === 'arrowup' ? -step : key === 'arrowdown' ? step : 0)
    return
  }
  if (key === 'enter') {
    const [only, ...rest] = selectedElements()
    if (only && rest.length === 0 && only.type === 'text' && !only.locked) {
      event.preventDefault()
      editor.setEditingText(only.id)
    }
    return
  }
  if (key === 't') return run('add-text')
  if (key === 'r') return run('add-rect')
  if (key === 'c') return run('add-circle')
  if (key === 'l') return run('add-line')
}

/** Pasting: elements copied inside the app, or whatever was copied outside since (image or text). */
export function handlePaste(event: ClipboardEvent): void {
  if (isTyping(event.target) || document.querySelector('.modal, .palette') || !hasDoc()) return
  const data = event.clipboardData
  const files = [...(data?.files ?? [])].filter((f) => f.type.startsWith('image/'))
  const text = data?.getData('text/plain')?.trim() ?? ''
  event.preventDefault()
  void (async () => {
    // If the system clipboard changed after the in-app copy, the person copied something new outside.
    const mark = clipboard.length > 0 ? await clipboardMark : null
    const current = await window.api.clipboardFingerprint().catch(() => null)
    const copiedOutside = clipboard.length === 0 || !mark || !current || mark !== current
    if (!copiedOutside) {
      pasteElements()
      return
    }
    if (files.length > 0) {
      void importImageFiles(files)
      return
    }
    const image = await window.api.readClipboardImage().catch(() => null)
    if (image && image.byteLength > 0) {
      try {
        await insertImage(image, 'image/png', 'Imagen pegada')
      } catch {
        // insertImage already tells the person what went wrong.
      }
      return
    }
    if (text) {
      addPastedText(text)
      return
    }
    if (clipboard.length > 0) pasteElements()
  })()
}

/** Pastes whatever is in the system clipboard (text or an image), ignoring the app's own clipboard. */
export async function pasteExternal(): Promise<void> {
  if (!hasDoc()) return
  const image = await window.api.readClipboardImage().catch(() => null)
  if (image && image.byteLength > 0) {
    try {
      await insertImage(image, 'image/png', 'Imagen pegada')
    } catch {
      // insertImage already tells the person what went wrong.
    }
    return
  }
  const text = (await window.api.readClipboardText().catch(() => '')).trim()
  if (text) addPastedText(text)
}

function addPastedText(text: string): void {
  const d = doc()
  if (!d) return
  editor.addElements([createText(d, 'body', brandFonts(), { text: text.slice(0, 2000), name: 'Texto pegado' })], 'Paste text')
}
