// i18n-es: textos de la interfaz traducidos al español
import { useEffect, useMemo, useRef, useState } from 'react'
import { FileDown, LayoutTemplate, Save, Trash2 } from 'lucide-react'
import type { TemplateItem } from '@shared/ipc'
import type { DesignDocument } from '@shared/model'
import { Empty, LoadMore, SearchInput, SectionHead } from '@renderer/components/ui'
import { showError, showToast } from '@renderer/components/toast'
import { addTemplatePages, loadUserTemplate } from '@renderer/io/projectIo'
import { builtInTemplates, searchTemplates, templateCategories, templateDocument, type BuiltInTemplate, type TemplateCategory } from '@renderer/library/templates'
import { useNearView, usePaged, useTemplateThumb } from '@renderer/library/templateThumbs'
import { loadFonts } from '@renderer/fonts/fontList'
import { hasRealPictures, realMemesOn, withRealPictures } from '@renderer/library/realMemes'
import { assets } from '@renderer/store/assets'
import { editorStore, selectActivePage } from '@renderer/store/editorStore'
import { bumpLibrary, useLibraryVersion } from '@renderer/store/libraryStore'
import { confirmAction, openDialog, uiStore, updatePrefs, usePrefs } from '@renderer/store/uiStore'
import { Chips, PanelFrame } from './common'

function rememberTemplate(key: string): void {
  const prefs = uiStore.getState().prefs
  if (prefs) void updatePrefs({ recentTemplates: [key, ...prefs.recentTemplates.filter((k) => k !== key)].slice(0, 8) })
}

/** Puts a template into the open design: replaces an empty page, otherwise asks whether to replace or add. */
export async function applyTemplate(template: DesignDocument, key: string): Promise<void> {
  const state = editorStore.getState()
  const doc = state.history?.present
  const page = selectActivePage(state)
  if (!doc || !page) return
  let replace = page.elements.length === 0 && !page.backgroundAssetId
  if (!replace) {
    const sizeNote =
      Math.abs(template.width / template.height - doc.width / doc.height) > 0.01
        ? `\n\nLa plantilla es de ${template.width} × ${template.height}; se escalará para ajustarse a tu diseño de ${doc.width} × ${doc.height}.`
        : ''
    const choice = await confirmAction({
      title: `¿Usar «${template.title}»?`,
      message: `Esta página ya tiene contenido. ¿Añadir la plantilla como ${template.pages.length === 1 ? 'una página nueva' : `${template.pages.length} páginas nuevas`} o reemplazar la página actual?${sizeNote}`,
      confirmLabel: template.pages.length === 1 ? 'Añadir como página nueva' : 'Añadir como páginas nuevas',
      alternateLabel: 'Reemplazar esta página'
    })
    if (choice === 'cancel') return
    replace = choice === 'alternate'
  }
  addTemplatePages(template, replace)
  rememberTemplate(key)
}

function BuiltInCard({ template }: { template: BuiltInTemplate }) {
  const ref = useRef<HTMLButtonElement>(null)
  const url = useTemplateThumb(template, 240, useNearView(ref))
  const use = async () => {
    await loadFonts()
    let doc = templateDocument(template)
    if (hasRealPictures(template) && realMemesOn()) {
      const real = await withRealPictures(doc)
      for (const [id, a] of real.bytes) assets.add(a.bytes, a.mime, id)
      doc = real.doc
    }
    await applyTemplate(doc, `builtin:${template.id}`)
  }
  return (
    <button ref={ref} className="thumb-card" title={template.title} onClick={() => void use()}>
      <span className="thumb" style={{ aspectRatio: template.width / template.height > 1.2 ? '16 / 10' : '1' }}>
        {url ? <img src={url} alt="" /> : <span className="skeleton" style={{ width: '80%', height: '80%' }} />}
      </span>
      <span className="thumb-title">{template.title}</span>
      <span className="thumb-meta">
        {template.width} × {template.height}
        {(template.pageCount ?? 1) > 1 ? ` · ${template.pageCount} páginas` : ''}
      </span>
    </button>
  )
}

/** Templates: the built-in library, templates you saved, and recently used ones. */
export function DesignPanel(_props: { doc: DesignDocument }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<TemplateCategory | 'all' | 'mine'>('all')
  const [mine, setMine] = useState<TemplateItem[]>([])
  const version = useLibraryVersion()
  const prefs = usePrefs()

  useEffect(() => {
    window.api.templates.list().then(setMine).catch(() => setMine([]))
  }, [version])

  const results = useMemo(() => (category === 'mine' ? [] : searchTemplates(query, category)), [query, category])
  const paged = usePaged(results, 40)
  const mineShown = mine.filter((t) => !query || t.title.toLowerCase().includes(query.toLowerCase()))
  const recent = (prefs?.recentTemplates ?? [])
    .map((k) => (k.startsWith('builtin:') ? builtInTemplates.find((t) => `builtin:${t.id}` === k) : undefined))
    .filter((t): t is BuiltInTemplate => !!t)
    .slice(0, 4)

  const applyMine = async (item: TemplateItem) => {
    try {
      const doc = await loadUserTemplate(item.id)
      await applyTemplate({ ...doc, title: item.title }, `user:${item.id}`)
    } catch (error) {
      showError(error, 'No se pudo abrir la plantilla.')
    }
  }

  const importTemplate = async () => {
    try {
      const picked = await window.api.templates.importDialog()
      if (!picked) return
      bumpLibrary()
      showToast(`Se añadió «${picked.name}» a Mis plantillas`)
    } catch (error) {
      showError(error, 'Ese archivo no se pudo añadir como plantilla.')
    }
  }

  const removeMine = async (item: TemplateItem) => {
    if ((await confirmAction({ title: '¿Eliminar plantilla?', message: `«${item.title}» se quitará de Mis plantillas.`, confirmLabel: 'Eliminar', danger: true })) !== 'confirm') return
    await window.api.templates.remove(item.id)
    bumpLibrary()
  }

  const mineGrid = (
    <div className="tile-grid cols-2">
      {mineShown.map((t) => (
        <div key={t.id} style={{ position: 'relative' }}>
          <button className="thumb-card" style={{ width: '100%' }} onClick={() => void applyMine(t)} title={t.title}>
            <span className="thumb">{t.thumbnail ? <img src={t.thumbnail} alt="" /> : <LayoutTemplate size={22} />}</span>
            <span className="thumb-title">{t.title}</span>
            <span className="thumb-meta">
              {t.width} × {t.height}
              {t.pages > 1 ? ` · ${t.pages} páginas` : ''}
            </span>
          </button>
          <button className="icon-btn sm" style={{ position: 'absolute', top: 4, right: 4, background: 'var(--surface)' }} title="Eliminar plantilla" onClick={() => void removeMine(t)}>
            <Trash2 size={13} />
          </button>
        </div>
      ))}
    </div>
  )

  return (
    <PanelFrame
      title="Plantillas"
      head={
        <>
          <SearchInput value={query} onChange={setQuery} placeholder="Buscar plantillas, p. ej. «rebajas», «menú»" autoFocus />
          <Chips
            value={category}
            onChange={setCategory}
            options={[{ id: 'all', label: 'Todas' }, { id: 'mine', label: 'Mis plantillas' }, ...templateCategories.map((c) => ({ id: c.id, label: c.label }))]}
          />
        </>
      }
    >
      <div className="tool-row" style={{ marginTop: 4 }}>
        <button className="btn sm" onClick={() => openDialog('save-template')}>
          <Save size={14} /> Guardar diseño como plantilla
        </button>
        <button className="btn sm ghost" onClick={() => void importTemplate()}>
          <FileDown size={14} /> Importar
        </button>
      </div>

      {category === 'all' && !query && recent.length > 0 && (
        <section className="panel-section">
          <SectionHead title="Usadas recientemente" />
          <div className="tile-grid cols-2">
            {recent.map((t) => (
              <BuiltInCard key={t.id} template={t} />
            ))}
          </div>
        </section>
      )}

      {(category === 'mine' || (category === 'all' && mineShown.length > 0)) && (
        <section className="panel-section">
          <SectionHead title="Mis plantillas" />
          {mineShown.length === 0 ? (
            <Empty icon={<LayoutTemplate size={28} />} title="Aún no hay plantillas guardadas">
              Guarda cualquier diseño como plantilla para reutilizar su composición, o importa un archivo .odesign.
            </Empty>
          ) : (
            mineGrid
          )}
        </section>
      )}

      {category !== 'mine' && (
        <section className="panel-section">
          <SectionHead title={query ? `${results.length} plantilla${results.length === 1 ? '' : 's'}` : category === 'all' ? 'Todas las plantillas' : (templateCategories.find((c) => c.id === category)?.label ?? '')} />
          {results.length === 0 ? (
            <Empty icon={<LayoutTemplate size={28} />} title="No se encontraron plantillas">
              Prueba otra palabra o empieza desde una página en blanco.
            </Empty>
          ) : (
            <div className="tile-grid cols-2">
              {paged.shown.map((t) => (
                <BuiltInCard key={t.id} template={t} />
              ))}
            </div>
          )}
          <LoadMore remaining={paged.more} onMore={paged.showMore} />
        </section>
      )}
      <p className="muted small" style={{ marginTop: 14 }}>
        Todas las plantillas son originales y de uso libre. Los marcos de foto vacíos esperan tus imágenes: arrastra una foto sobre ellos.
      </p>
    </PanelFrame>
  )
}
