import { useRef, useState } from 'react'
import {
  ChevronDown,
  Cloud,
  Download,
  FileStack,
  FilePlus2,
  FolderOpen,
  ImagePlus,
  Link2,
  Mail,
  Menu as MenuIcon,
  Redo2,
  Save,
  Scaling,
  Search,
  Settings,
  Share2,
  Sparkles,
  Undo2,
  Users
} from 'lucide-react'
import type { DesignDocument } from '@shared/model'
import { Menu, type MenuEntry } from '@renderer/components/ui'
import { runCommand } from '@renderer/editor/commands'
import { closeTab, goHome, newDesign, useSaveStatus } from '@renderer/io/projectIo'
import { editor, selectIsDirty, useEditor } from '@renderer/store/editorStore'
import { openDialog, uiStore, usePrefs } from '@renderer/store/uiStore'
import { BrandMark } from './BrandMark'

export function TopBar({ doc }: { doc: DesignDocument }) {
  const canUndo = useEditor((s) => (s.history?.past.length ?? 0) > 0)
  const canRedo = useEditor((s) => (s.history?.future.length ?? 0) > 0)
  const dirty = useEditor(selectIsDirty)
  const filePath = useEditor((s) => s.filePath)
  const save = useSaveStatus()
  const prefs = usePrefs()
  const [menu, setMenu] = useState<{ kind: 'file' | 'share'; x: number; y: number } | null>(null)
  const fileRef = useRef<HTMLButtonElement>(null)
  const shareRef = useRef<HTMLButtonElement>(null)

  const open = (kind: 'file' | 'share', el: HTMLElement | null) => {
    const r = el?.getBoundingClientRect()
    if (r) setMenu({ kind, x: kind === 'share' ? r.right - 260 : r.left, y: r.bottom + 6 })
  }

  // i18n-es: estados de guardado y menús de la barra superior en español
  let status: string
  if (save.status === 'saving') status = 'Guardando…'
  else if (dirty && save.status === 'draft') status = 'Sin guardar · protegido en la app'
  else if (dirty) status = filePath ? 'Cambios sin guardar' : 'Aún sin guardar'
  else if (save.status === 'autosaved') status = 'Todos los cambios guardados automáticamente'
  else status = filePath ? 'Todos los cambios guardados' : 'Guardado'

  const fileItems: (MenuEntry | 'sep')[] = [
    { label: 'Nuevo diseño', icon: <FilePlus2 size={16} />, shortcut: 'Ctrl+N', onSelect: () => void newDesign(doc.width, doc.height, 'Diseño sin título') },
    { label: 'Abrir…', icon: <FolderOpen size={16} />, shortcut: 'Ctrl+O', onSelect: () => runCommand('open') },
    'sep',
    { label: 'Guardar', icon: <Save size={16} />, shortcut: 'Ctrl+S', onSelect: () => runCommand('save') },
    { label: 'Guardar como…', shortcut: 'Ctrl+Shift+S', onSelect: () => runCommand('save-as') },
    { label: 'Hacer una copia', icon: <FileStack size={16} />, onSelect: () => runCommand('duplicate-design') },
    { label: 'Guardar como plantilla…', onSelect: () => runCommand('save-template') },
    'sep',
    { label: 'Importar imágenes…', icon: <ImagePlus size={16} />, shortcut: 'Ctrl+I', onSelect: () => runCommand('import') },
    { label: 'Redimensionar diseño…', icon: <Scaling size={16} />, onSelect: () => runCommand('resize') },
    { label: 'Exportar / descargar…', icon: <Download size={16} />, shortcut: 'Ctrl+E', onSelect: () => runCommand('export') },
    'sep',
    { label: 'Buscar comandos…', icon: <Search size={16} />, shortcut: 'Ctrl+K', onSelect: () => uiStore.setState({ palette: true }) },
    { label: 'Ajustes', icon: <Settings size={16} />, onSelect: () => openDialog('settings') },
    { label: 'Cerrar pestaña', shortcut: 'Ctrl+W', onSelect: () => void closeTab() }
  ]

  const shareItems: (MenuEntry | 'sep')[] = [
    { label: 'Descargar (PNG, JPG, PDF, SVG…)', icon: <Download size={16} />, onSelect: () => openDialog('export') },
    { label: 'Guardar archivo de proyecto', icon: <Save size={16} />, onSelect: () => runCommand('save') },
    'sep',
    { label: 'Enlace para compartir (necesita nube; no está en esta app sin conexión)', icon: <Link2 size={16} />, disabled: true, onSelect: () => {} },
    { label: 'Invitar personas (no disponible sin conexión)', icon: <Users size={16} />, disabled: true, onSelect: () => {} },
    { label: 'Correo (no disponible)', icon: <Mail size={16} />, disabled: true, onSelect: () => {} },
    { label: 'Sincronización en la nube (prevista)', icon: <Cloud size={16} />, disabled: true, onSelect: () => {} }
  ]

  return (
    <header className="topbar">
      <button className="brand" title="Inicio" onClick={goHome} data-tip="Inicio (este diseño sigue abierto en su pestaña)">
        <BrandMark />
        <span className="brand-name">Design Studio</span>
      </button>
      <button ref={fileRef} className="btn ghost sm" onClick={() => open('file', fileRef.current)}>
        <MenuIcon size={15} /> Archivo
      </button>
      <span className="topbar-sep" />
      <button className="icon-btn" data-tip="Deshacer (Ctrl+Z)" aria-label="Deshacer" disabled={!canUndo} onClick={editor.undo}>
        <Undo2 size={18} />
      </button>
      <button className="icon-btn" data-tip="Rehacer (Ctrl+Y)" aria-label="Rehacer" disabled={!canRedo} onClick={editor.redo}>
        <Redo2 size={18} />
      </button>
      <span className="topbar-sep" />
      <div className="doc-title">
        <input
          aria-label="Título del diseño"
          value={doc.title}
          spellCheck={false}
          onChange={(e) =>
            editor.change(
              'Renombrar diseño',
              (d) => {
                d.title = e.target.value
              },
              { mergeKey: 'title' }
            )
          }
          onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
        />
        <span className={`save-state${dirty ? ' dirty' : ''}`}>
          <span className="dot" />
          {status}
          {prefs?.autosave && filePath ? ' · Guardado automático activado' : ''}
        </span>
      </div>
      <span className="topbar-spacer" />
      <button className="dims-chip" data-tip="Redimensionar o crear una versión en otro tamaño" onClick={() => openDialog('resize')}>
        <Scaling size={14} />
        <span className="dims-text">
          {doc.width} × {doc.height} px
        </span>
      </button>
      <button className="icon-btn" data-tip="Buscar comandos (Ctrl+K)" aria-label="Buscar comandos" onClick={() => uiStore.setState({ palette: true })}>
        <Search size={18} />
      </button>
      <button className="icon-btn" data-tip="Ajustes" aria-label="Ajustes" onClick={() => openDialog('settings')}>
        <Settings size={18} />
      </button>
      <button className="btn soft" onClick={() => uiStore.setState({ panel: 'ai', panelOpen: true })}>
        <Sparkles size={16} /> Estudio IA
      </button>
      <button ref={shareRef} className="btn" onClick={() => open('share', shareRef.current)}>
        <Share2 size={16} /> Compartir <ChevronDown size={14} />
      </button>
      <button className="btn primary" onClick={() => openDialog('export')}>
        <Download size={16} /> Exportar
      </button>
      {menu && <Menu x={menu.x} y={menu.y} items={menu.kind === 'file' ? fileItems : shareItems} onClose={() => setMenu(null)} />}
    </header>
  )
}
