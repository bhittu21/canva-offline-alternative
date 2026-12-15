import { useEffect, useMemo, useRef, useState } from 'react'
import {
  FileImage,
  FileText,
  FolderOpen,
  Home,
  Image,
  MonitorPlay,
  LayoutTemplate,
  Monitor,
  Plus,
  Presentation,
  RotateCcw,
  Settings,
  Smartphone,
  Trash2
} from 'lucide-react'
import type { RecentFile, RecoveryItem, TemplateItem } from '@shared/ipc'
import { canvasPresets } from '@shared/presets'
import { Empty, LoadMore, Menu, NumberField, SearchInput } from './components/ui'
import { showError } from './components/toast'
import { useTabs } from './io/tabs'
import { openAsNewDesign, openDesignDialog, openDesignPath, openRecovered, openUserTemplate } from './io/projectIo'
import { builtInTemplates, searchTemplates, templateCategories, templateDocument, type BuiltInTemplate, type TemplateCategory } from './library/templates'
import { useNearView, usePaged, useTemplateThumb } from './library/templateThumbs'
import { loadFonts } from './fonts/fontList'
import { PopularMemes } from './PopularMemes'
import { hasRealPictures, realMemesOn, withRealPictures } from './library/realMemes'
import { BrandMark } from './shell/BrandMark'
import { timeAgo } from './panels/ProjectsPanel'
import { bumpLibrary, useLibraryVersion } from './store/libraryStore'
import { confirmAction, openDialog } from './store/uiStore'

const MAX_SIDE = 10000

type View = 'home' | 'templates' | 'projects'

// i18n-es: pantalla de inicio traducida al español
const quick = [
  { id: 'instagram-post', label: 'Publicación social', icon: <Image size={22} />, color: '#e1306c' },
  { id: 'instagram-story', label: 'Historia', icon: <Smartphone size={22} />, color: '#c026d3' },
  { id: 'presentation', label: 'Presentación', icon: <Presentation size={22} />, color: '#ff7a59' },
  { id: 'youtube-thumbnail', label: 'Miniatura de vídeo', icon: <MonitorPlay size={22} />, color: '#e62117' },
  { id: 'a4-portrait', label: 'Documento A4', icon: <FileText size={22} />, color: '#2856d8' },
  { id: 'poster', label: 'Póster', icon: <FileImage size={22} />, color: '#12a37f' },
  { id: 'facebook-post', label: 'Banner', icon: <Monitor size={22} />, color: '#0f172a' }
]

function TemplateCard({ template }: { template: BuiltInTemplate }) {
  const ref = useRef<HTMLButtonElement>(null)
  const url = useTemplateThumb(template, 320, useNearView(ref))
  const open = async () => {
    await loadFonts()
    const doc = templateDocument(template)
    if (hasRealPictures(template) && realMemesOn()) {
      const real = await withRealPictures(doc)
      await openAsNewDesign(real.doc, real.bytes)
    } else await openAsNewDesign(doc)
  }
  return (
    <button ref={ref} className="design-card" onClick={() => void open()} title={`Empezar con “${template.title}”`}>
      <span className="thumb">{url ? <img src={url} alt="" /> : <span className="skeleton" style={{ width: '70%', height: '70%' }} />}</span>
      <span className="title">{template.title}</span>
      <span className="meta">
        {template.width} × {template.height}
        {(template.pageCount ?? 1) > 1 ? ` · ${template.pageCount} páginas` : ''}
      </span>
    </button>
  )
}

/** The start screen: create, start from a template, reopen recent work or recover unsaved work. */
export function HomeScreen({ onCreate }: { onCreate: (width: number, height: number, title?: string) => void }) {
  const [view, setView] = useState<View>('home')
  const [recent, setRecent] = useState<RecentFile[] | null>(null)
  const [recovery, setRecovery] = useState<RecoveryItem[]>([])
  const [mine, setMine] = useState<TemplateItem[]>([])
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<TemplateCategory | 'all'>('all')
  const [custom, setCustom] = useState({ width: 1080, height: 1080 })
  const [menu, setMenu] = useState<{ x: number; y: number; file: RecentFile } | null>(null)
  const version = useLibraryVersion()
  // Unsaved work of open tabs is in the tab bar already; only older copies are offered here.
  const tabIds = useTabs((s) => s.tabs.map((t) => t.id).join(' '))
  const openTabIds = useMemo(() => new Set(tabIds.split(' ')), [tabIds])

  const loadRecent = () => window.api.listRecentFiles().then(setRecent).catch(() => setRecent([]))
  useEffect(() => {
    void loadRecent()
    window.api.recovery.list().then(setRecovery).catch(() => setRecovery([]))
  }, [])
  useEffect(() => {
    window.api.templates.list().then(setMine).catch(() => setMine([]))
  }, [version])

  const templates = useMemo(() => searchTemplates(query, category), [query, category])
  const listed = useMemo(() => (view === 'home' && !query ? templates.slice(0, 8) : templates), [view, query, templates])
  const paged = usePaged(listed, 48)
  const validCustom = custom.width >= 1 && custom.height >= 1 && custom.width <= MAX_SIDE && custom.height <= MAX_SIDE
  const presetById = (id: string) => canvasPresets.find((p) => p.id === id)!

  const discardRecovery = async (item: RecoveryItem) => {
    if ((await confirmAction({ title: '¿Descartar el diseño recuperado?', message: `Se eliminará la copia sin guardar de “${item.title}”.`, confirmLabel: 'Descartar', danger: true })) !== 'confirm') return
    await window.api.recovery.remove(item.id)
    setRecovery((r) => r.filter((x) => x.id !== item.id))
  }

  const removeMine = async (t: TemplateItem) => {
    if ((await confirmAction({ title: '¿Eliminar plantilla?', message: `“${t.title}” se quitará de Mis plantillas.`, confirmLabel: 'Eliminar', danger: true })) !== 'confirm') return
    await window.api.templates.remove(t.id)
    bumpLibrary()
  }

  const nav = (id: View, label: string, icon: React.ReactNode) => (
    <button className={`nav${view === id ? ' on' : ''}`} onClick={() => setView(id)} aria-current={view === id}>
      {icon}
      <span className="label">{label}</span>
    </button>
  )

  const recentGrid = (limit?: number) =>
    recent === null ? (
      <span className="spinner" />
    ) : recent.length === 0 ? (
      <Empty icon={<FolderOpen size={28} />} title="No hay diseños recientes">
        Los diseños que guardes o abras aparecerán aquí.
      </Empty>
    ) : (
      <div className="card-grid small">
        {recent.slice(0, limit).map((r) => (
          <div key={r.path} style={{ position: 'relative' }}>
            <button
              className="design-card"
              style={{ width: '100%' }}
              title={r.path}
              onClick={() => void openDesignPath(r.path)}
              onContextMenu={(e) => {
                e.preventDefault()
                setMenu({ x: e.clientX, y: e.clientY, file: r })
              }}
            >
              <span className="thumb">{r.thumbnail ? <img src={r.thumbnail} alt="" /> : <LayoutTemplate size={26} />}</span>
              <span className="title">{r.title || 'Diseño sin título'}</span>
              <span className="meta">Abierto {timeAgo(r.openedAt)}</span>
            </button>
          </div>
        ))}
      </div>
    )

  const templateSection = (
    <section className="home-section">
      <div className="home-section-head">
        <h2>{query ? `Plantillas de “${query}”` : 'Empezar con una plantilla'}</h2>
        {view === 'home' && (
          <button className="btn sm ghost" onClick={() => setView('templates')}>
            Ver las {builtInTemplates.length}
          </button>
        )}
      </div>
      {view === 'templates' && (
        <div className="chips" style={{ marginBottom: 12, flexWrap: 'wrap' }}>
          <button className={`chip${category === 'all' ? ' on' : ''}`} onClick={() => setCategory('all')}>
            Todas
          </button>
          {templateCategories.map((c) => (
            <button key={c.id} className={`chip${category === c.id ? ' on' : ''}`} onClick={() => setCategory(c.id)}>
              {c.label}
            </button>
          ))}
        </div>
      )}
      {view === 'templates' && category === 'memes' && <PopularMemes query={query} />}
      {templates.length === 0 ? (
        <Empty icon={<LayoutTemplate size={28} />} title="Ninguna plantilla coincide">
          Prueba otra palabra o empieza con un diseño en blanco arriba.
        </Empty>
      ) : (
        <div className="card-grid">
          {paged.shown.map((t) => (
            <TemplateCard key={t.id} template={t} />
          ))}
        </div>
      )}
      <LoadMore remaining={paged.more} onMore={paged.showMore} label="Ver más plantillas" />
      {view === 'templates' && mine.length > 0 && (
        <>
          <div className="home-section-head" style={{ marginTop: 24 }}>
            <h2>Mis plantillas</h2>
          </div>
          <div className="card-grid">
            {mine.map((t) => (
              <div key={t.id} style={{ position: 'relative' }}>
                <button className="design-card" style={{ width: '100%' }} onClick={() => void openUserTemplate(t.id, t.title)}>
                  <span className="thumb">{t.thumbnail ? <img src={t.thumbnail} alt="" /> : <LayoutTemplate size={26} />}</span>
                  <span className="title">{t.title}</span>
                  <span className="meta">
                    {t.width} × {t.height}
                  </span>
                </button>
                <button className="icon-btn sm card-menu" style={{ position: 'absolute', top: 6, right: 6, background: 'var(--surface)' }} title="Eliminar plantilla" onClick={() => void removeMine(t)}>
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  )

  return (
    <div className="home">
      <nav className="home-nav" aria-label="Navegación de inicio">
        <div className="brand">
          <BrandMark />
          <span className="brand-name">Design Studio</span>
        </div>
        {nav('home', 'Inicio', <Home size={18} />)}
        {nav('templates', 'Plantillas', <LayoutTemplate size={18} />)}
        {nav('projects', 'Mis proyectos', <FolderOpen size={18} />)}
        <div className="bottom">
          <button className="nav" onClick={() => void openDesignDialog()}>
            <FolderOpen size={18} />
            <span className="label">Abrir un archivo…</span>
          </button>
          <button className="nav" onClick={() => openDialog('settings')}>
            <Settings size={18} />
            <span className="label">Ajustes</span>
          </button>
        </div>
      </nav>

      <main className="home-main">
        <div className="home-inner">
          {recovery.filter((item) => !openTabIds.has(item.id)).map((item) => (
            <div key={item.id} className="recovery-banner" role="alert">
              {item.thumbnail && <img src={item.thumbnail} alt="" />}
              <div className="grow">
                <strong>Se recuperó trabajo sin guardar: “{item.title}”</strong>
                <div className="small muted">
                  Desde {new Date(item.savedAt).toLocaleString()}
                  {item.filePath ? ` · ${item.filePath}` : ' · nunca guardado en un archivo'}
                </div>
              </div>
              <button className="btn primary sm" onClick={() => void openRecovered(item.id, item.filePath).catch((e) => showError(e))}>
                <RotateCcw size={14} /> Restaurar
              </button>
              <button className="btn sm ghost" onClick={() => void discardRecovery(item)}>
                Descartar
              </button>
            </div>
          ))}

          {view !== 'projects' && (
            <div className="hero">
              <h1>¿Qué vas a diseñar hoy?</h1>
              <p>Todo se queda en este PC. No hace falta cuenta.</p>
              <SearchInput
                value={query}
                onChange={(v) => {
                  setQuery(v)
                  if (v && view === 'home') setView('templates')
                }}
                placeholder="Buscar plantillas, p. ej. “menú”, “oferta”, “currículum”"
              />
              <div className="quick-create">
                {quick.map((q) => {
                  const p = presetById(q.id)
                  return (
                    <button key={q.id} className="quick-item" title={`${p.label}: ${p.width} × ${p.height} px`} onClick={() => onCreate(p.width, p.height, p.label)}>
                      <span className="qi-icon" style={{ background: q.color }}>
                        {q.icon}
                      </span>
                      {q.label}
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {view === 'home' && (
            <section className="home-section">
              <div className="home-section-head">
                <h2>Diseños en blanco</h2>
              </div>
              <div className="preset-row">
                {canvasPresets.map((p) => {
                  const s = 26 / Math.max(p.width, p.height)
                  return (
                    <button key={p.id} className="preset" onClick={() => onCreate(p.width, p.height, p.label)}>
                      <span className="preset-thumb">
                        <span style={{ width: p.width * s, height: p.height * s }} />
                      </span>
                      <span style={{ minWidth: 0 }}>
                        <span className="preset-label">{p.label}</span>
                        <span className="preset-size">
                          {p.width} × {p.height}
                        </span>
                      </span>
                    </button>
                  )
                })}
                <div className="preset" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
                  <span className="preset-label">Tamaño personalizado</span>
                  <div className="row" style={{ gap: 6 }}>
                    <NumberField label="An" value={custom.width} min={1} max={MAX_SIDE} onChange={(width) => setCustom((c) => ({ ...c, width: Math.round(width) }))} />
                    <NumberField label="Al" value={custom.height} min={1} max={MAX_SIDE} onChange={(height) => setCustom((c) => ({ ...c, height: Math.round(height) }))} />
                  </div>
                  <button className="btn sm primary" disabled={!validCustom} onClick={() => onCreate(custom.width, custom.height, 'Diseño sin título')}>
                    <Plus size={14} /> Crear
                  </button>
                </div>
              </div>
            </section>
          )}

          {view !== 'projects' && templateSection}

          {(view === 'home' || view === 'projects') && (
            <section className="home-section">
              <div className="home-section-head">
                <h2>{view === 'projects' ? 'Mis proyectos' : 'Diseños recientes'}</h2>
                {view === 'home' && (recent?.length ?? 0) > 8 && (
                  <button className="btn sm ghost" onClick={() => setView('projects')}>
                    Ver todos
                  </button>
                )}
              </div>
              {recentGrid(view === 'home' ? 8 : undefined)}
            </section>
          )}
        </div>
      </main>
      {menu && (
        <Menu
          x={menu.x}
          y={menu.y}
          onClose={() => setMenu(null)}
          items={[
            { label: 'Abrir', onSelect: () => void openDesignPath(menu.file.path) },
            { label: 'Mostrar en la carpeta', onSelect: () => window.api.showInFolder(menu.file.path) },
            'sep',
            { label: 'Quitar de recientes', danger: true, onSelect: () => void window.api.removeRecentFile(menu.file.path).then(loadRecent) }
          ]}
        />
      )}
    </div>
  )
}
