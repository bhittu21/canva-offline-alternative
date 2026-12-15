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
import { t } from '@shared/i18n'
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
  group: string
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
  { id: 'save', label: t('Save'), group: t('File'), icon: <Save size={16} />, shortcut: 'Ctrl+S', enabled: hasDoc, run: () => void saveDesign(false) },
  { id: 'save-as', label: t('Save as…'), group: t('File'), icon: <Save size={16} />, shortcut: 'Ctrl+Shift+S', enabled: hasDoc, run: () => void saveDesign(true) },
  { id: 'duplicate-design', label: t('Make a copy of this design'), group: t('File'), icon: <FileStack size={16} />, enabled: hasDoc, run: () => void duplicateDesign() },
  { id: 'open', label: t('Open design…'), group: t('File'), icon: <FolderOpen size={16} />, shortcut: 'Ctrl+O', run: () => void openDesignDialog() },
  { id: 'export', label: t('Export / download…'), group: t('File'), icon: <Download size={16} />, shortcut: 'Ctrl+E', enabled: hasDoc, run: () => openDialog('export') },
  { id: 'resize', label: t('Resize design…'), group: t('File'), icon: <Scaling size={16} />, enabled: hasDoc, run: () => openDialog('resize') },
  { id: 'import', label: t('Import images…'), group: t('File'), icon: <FilePlus2 size={16} />, shortcut: 'Ctrl+I', enabled: hasDoc, run: () => void importImagesDialog() },
  { id: 'save-template', label: t('Save as template…'), group: t('File'), icon: <FileStack size={16} />, enabled: hasDoc, run: () => openDialog('save-template') },
  { id: 'home', label: t('Go to home (keeps this tab open)'), group: t('File'), enabled: hasDoc, run: goHome },
  { id: 'close-tab', label: t('Close tab'), group: t('File'), shortcut: 'Ctrl+W', enabled: hasDoc, run: () => void closeTab() },
  { id: 'next-tab', label: t('Next tab'), group: t('File'), shortcut: 'Ctrl+Tab', run: () => cycleTab(1) },
  { id: 'previous-tab', label: t('Previous tab'), group: t('File'), shortcut: 'Ctrl+Shift+Tab', run: () => cycleTab(-1) },
  { id: 'settings', label: t('Settings'), group: t('File'), icon: <Settings size={16} />, run: () => openDialog('settings') },
  { id: 'shortcuts', label: t('Keyboard shortcuts'), group: t('File'), icon: <Keyboard size={16} />, shortcut: '?', run: () => openDialog('shortcuts') },

  // Edit
  { id: 'undo', label: t('Undo'), group: t('Edit'), icon: <Undo2 size={16} />, shortcut: 'Ctrl+Z', enabled: () => (editorStore.getState().history?.past.length ?? 0) > 0, run: editor.undo },
  { id: 'redo', label: t('Redo'), group: t('Edit'), icon: <Redo2 size={16} />, shortcut: 'Ctrl+Y', enabled: () => (editorStore.getState().history?.future.length ?? 0) > 0, run: editor.redo },
  { id: 'copy', label: t('Copy'), group: t('Edit'), icon: <Copy size={16} />, shortcut: 'Ctrl+C', enabled: hasSelection, run: copySelection },
  { id: 'paste', label: t('Paste'), group: t('Edit'), icon: <ClipboardPaste size={16} />, shortcut: 'Ctrl+V', enabled: () => clipboard.length > 0 && hasDoc(), run: pasteElements },
  { id: 'paste-external', label: t('Paste from clipboard'), group: t('Edit'), icon: <ClipboardPaste size={16} />, shortcut: 'Ctrl+Shift+V', enabled: hasDoc, run: () => void pasteExternal() },
  { id: 'duplicate', label: t('Duplicate'), group: t('Edit'), icon: <CopyPlus size={16} />, shortcut: 'Ctrl+D', enabled: hasSelection, run: duplicateSelection },
  { id: 'delete', label: t('Delete'), group: t('Edit'), icon: <Trash2 size={16} />, shortcut: 'Delete', enabled: hasSelection, run: editor.deleteSelected },
  { id: 'select-all', label: t('Select all'), group: t('Edit'), shortcut: 'Ctrl+A', enabled: hasDoc, run: editor.selectAll },
  { id: 'lock', label: t('Lock or unlock'), group: t('Edit'), icon: <Lock size={16} />, shortcut: 'Ctrl+Shift+L', enabled: hasSelection, run: editor.toggleLock },
  { id: 'hide', label: t('Hide or show'), group: t('Edit'), icon: <EyeOff size={16} />, shortcut: 'Ctrl+Shift+H', enabled: hasSelection, run: toggleHidden },
  { id: 'show-all', label: t('Show all hidden elements'), group: t('Edit'), icon: <Eye size={16} />, enabled: hasDoc, run: () => editor.changePage('Show all', (p) => p.elements.forEach((el) => (el.hidden = false))) },

  // Arrange
  { id: 'group', label: t('Group elements'), group: t('Arrange'), icon: <Group size={16} />, shortcut: 'Ctrl+G', enabled: () => selectionCount() > 1, run: editor.group },
  { id: 'ungroup', label: t('Ungroup'), group: t('Arrange'), icon: <Ungroup size={16} />, shortcut: 'Ctrl+Shift+G', enabled: () => selectedElements().some((el) => el.groupId), run: editor.ungroup },
  { id: 'front', label: t('Bring to front'), group: t('Arrange'), icon: <BringToFront size={16} />, shortcut: 'Ctrl+Shift+]', enabled: hasSelection, run: () => editor.arrange('front') },
  { id: 'forward', label: t('Bring forward'), group: t('Arrange'), icon: <ArrowUpToLine size={16} />, shortcut: 'Ctrl+]', enabled: hasSelection, run: () => editor.arrange('forward') },
  { id: 'backward', label: t('Send backward'), group: t('Arrange'), icon: <ArrowDownToLine size={16} />, shortcut: 'Ctrl+[', enabled: hasSelection, run: () => editor.arrange('backward') },
  { id: 'back', label: t('Send to back'), group: t('Arrange'), icon: <SendToBack size={16} />, shortcut: 'Ctrl+Shift+[', enabled: hasSelection, run: () => editor.arrange('back') },

  // Align
  { id: 'align-left', label: t('Align left'), group: t('Align'), icon: <AlignStartVertical size={16} />, enabled: hasSelection, run: () => editor.align('left') },
  { id: 'align-center', label: t('Align centre'), group: t('Align'), icon: <AlignCenterVertical size={16} />, enabled: hasSelection, run: () => editor.align('center') },
  { id: 'align-right', label: t('Align right'), group: t('Align'), icon: <AlignEndVertical size={16} />, enabled: hasSelection, run: () => editor.align('right') },
  { id: 'align-top', label: t('Align top'), group: t('Align'), icon: <AlignStartHorizontal size={16} />, enabled: hasSelection, run: () => editor.align('top') },
  { id: 'align-middle', label: t('Align middle'), group: t('Align'), icon: <AlignCenterHorizontal size={16} />, enabled: hasSelection, run: () => editor.align('middle') },
  { id: 'align-bottom', label: t('Align bottom'), group: t('Align'), icon: <AlignEndHorizontal size={16} />, enabled: hasSelection, run: () => editor.align('bottom') },
  { id: 'distribute-x', label: t('Space evenly across'), group: t('Align'), icon: <AlignHorizontalDistributeCenter size={16} />, enabled: () => selectionCount() > 2, run: () => editor.distribute('x') },
  { id: 'distribute-y', label: t('Space evenly down'), group: t('Align'), icon: <AlignVerticalDistributeCenter size={16} />, enabled: () => selectionCount() > 2, run: () => editor.distribute('y') },

  // Insert
  { id: 'add-text', label: t('Add a text box'), group: t('Insert'), icon: <Type size={16} />, shortcut: 'T', enabled: hasDoc, run: () => editor.addElements([createText(doc()!, 'body', brandFonts())], 'Add text') },
  { id: 'add-rect', label: t('Add a rectangle'), group: t('Insert'), icon: <Square size={16} />, shortcut: 'R', enabled: hasDoc, run: () => editor.addElements([createShape(doc()!, 'rect')], 'Add rectangle') },
  { id: 'add-circle', label: t('Add a circle'), group: t('Insert'), icon: <Circle size={16} />, shortcut: 'C', enabled: hasDoc, run: () => editor.addElements([createShape(doc()!, 'ellipse')], 'Add circle') },
  { id: 'add-line', label: t('Add a line'), group: t('Insert'), icon: <Slash size={16} />, shortcut: 'L', enabled: hasDoc, run: () => editor.addElements([createLine(doc()!)], 'Add line') },
  { id: 'add-page', label: t('Add a page'), group: t('Insert'), icon: <FilePlus2 size={16} />, enabled: hasDoc, run: () => editor.addPage() },
  { id: 'duplicate-page', label: t('Duplicate page'), group: t('Insert'), icon: <CopyPlus size={16} />, enabled: hasDoc, run: () => editor.duplicatePage(editorStore.getState().activePageId!) },
  {
    id: 'delete-page',
    label: t('Delete page'),
    group: t('Insert'),
    icon: <Trash2 size={16} />,
    enabled: () => (doc()?.pages.length ?? 0) > 1,
    run: () => editor.deletePage(editorStore.getState().activePageId!)
  },

  // View
  { id: 'zoom-in', label: t('Zoom in'), group: t('View'), icon: <ZoomIn size={16} />, shortcut: 'Ctrl++', enabled: hasDoc, run: () => zoomAround(viewStore.getState().zoom * 1.25) },
  { id: 'zoom-out', label: t('Zoom out'), group: t('View'), icon: <ZoomOut size={16} />, shortcut: 'Ctrl+-', enabled: hasDoc, run: () => zoomAround(viewStore.getState().zoom / 1.25) },
  { id: 'zoom-100', label: t('Actual size (100%)'), group: t('View'), enabled: hasDoc, run: () => zoomAround(1) },
  { id: 'fit', label: t('Fit page to screen'), group: t('View'), icon: <Maximize size={16} />, shortcut: 'Ctrl+0', enabled: hasDoc, run: () => requestFit('page') },
  { id: 'fit-selection', label: t('Zoom to selection'), group: t('View'), icon: <Minus size={16} />, shortcut: 'Shift+2', enabled: hasSelection, run: () => requestFit('selection') },
  {
    id: 'rulers',
    label: t('Show or hide rulers'),
    group: t('View'),
    icon: <Ruler size={16} />,
    shortcut: 'Ctrl+R',
    run: () => void updatePrefs({ showRulers: !(uiStore.getState().prefs?.showRulers ?? true) })
  },
  {
    id: 'snapping',
    label: t('Turn snapping on or off'),
    group: t('View'),
    run: () => {
      const on = !(uiStore.getState().prefs?.snapping ?? true)
      void updatePrefs({ snapping: on })
      showToast(on ? t('Snapping on') : t('Snapping off'))
    }
  },
  {
    id: 'theme',
    label: t('Switch light or dark theme'),
    group: t('View'),
    icon: <Moon size={16} />,
    run: () => void updatePrefs({ theme: document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark' })
  },
  { id: 'clear-guides', label: t('Remove all guides'), group: t('View'), enabled: () => !!selectActivePage(editorStore.getState())?.guides, run: () => editor.changePage('Remove guides', (p) => delete p.guides) }
]

const panelCommands: { id: PanelId; label: string }[] = [
  { id: 'design', label: t('Templates') },
  { id: 'elements', label: t('Elements') },
  { id: 'text', label: t('Text') },
  { id: 'photos', label: t('Photos') },
  { id: 'icons', label: t('Icons') },
  { id: 'uploads', label: t('Uploads') },
  { id: 'backgrounds', label: t('Backgrounds') },
  { id: 'frames', label: t('Frames and mockups') },
  { id: 'charts', label: t('Charts and tables') },
  { id: 'brand', label: t('Brand kit') },
  { id: 'ai', label: t('AI Studio') },
  { id: 'layers', label: t('Layers') }
]

for (const p of panelCommands) {
  commands.push({ id: `panel-${p.id}`, label: t('Open {panel}', { panel: p.label }), group: t('Panels'), enabled: hasDoc, run: () => showPanel(p.id) })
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
        await insertImage(image, 'image/png', t('Pasted image'))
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
      await insertImage(image, 'image/png', t('Pasted image'))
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
  editor.addElements([createText(d, 'body', brandFonts(), { text: text.slice(0, 2000), name: t('Pasted text') })], 'Paste text')
}
