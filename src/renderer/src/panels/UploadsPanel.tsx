// i18n-es: textos de la interfaz traducidos al español
import { useEffect, useState } from 'react'
import { ImagePlus, Trash2, Upload } from 'lucide-react'
import type { LibraryItem } from '@shared/ipc'
import type { DesignDocument } from '@shared/model'
import { Empty, SearchInput, SectionHead } from '@renderer/components/ui'
import { showError } from '@renderer/components/toast'
import { createImage } from '@renderer/editor/elementFactory'
import { endPanelDrag, startPanelDrag } from '@renderer/editor/dnd'
import { importImagesDialog, insertImage } from '@renderer/io/projectIo'
import { assets, useAssetVersion } from '@renderer/store/assets'
import { bumpLibrary, useLibraryVersion } from '@renderer/store/libraryStore'
import { confirmAction } from '@renderer/store/uiStore'
import { insertElements, PanelFrame } from './common'

export async function addLibraryItem(item: LibraryItem, point?: { x: number; y: number }, targetId?: string | null): Promise<void> {
  try {
    const { bytes, mime } = await window.api.library.read(item.id)
    await insertImage(bytes, mime, item.name, { point, targetId })
  } catch (error) {
    showError(error, 'No se pudo leer esa imagen.')
  }
}

/** Your images: ones in this design, and every image you have imported before (kept on this PC). */
export function UploadsPanel({ doc }: { doc: DesignDocument }) {
  const version = useLibraryVersion()
  const assetVersion = useAssetVersion()
  const [items, setItems] = useState<LibraryItem[] | null>(null)
  const [query, setQuery] = useState('')

  useEffect(() => {
    window.api.library.list().then(setItems).catch(() => setItems([]))
  }, [version])

  const q = query.toLowerCase().trim()
  const shown = (items ?? []).filter((i) => !q || i.name.toLowerCase().includes(q))
  const inDesign = doc.assets.filter((a) => a.mime.startsWith('image/') && (!q || a.name.toLowerCase().includes(q)))

  const remove = async (item: LibraryItem) => {
    const choice = await confirmAction({
      title: '¿Quitar de subidos?',
      message: `«${item.name}» se quitará de tu biblioteca de subidos. Los diseños que ya lo usan conservan su copia.`,
      confirmLabel: 'Quitar',
      danger: true
    })
    if (choice !== 'confirm') return
    await window.api.library.remove(item.id)
    bumpLibrary()
  }

  return (
    <PanelFrame
      title="Subidos"
      head={
        <>
          <button className="btn primary block" onClick={() => void importImagesDialog()}>
            <Upload size={16} /> Subir imágenes
          </button>
          {(items?.length ?? 0) > 6 && <SearchInput value={query} onChange={setQuery} placeholder="Buscar en tus subidos" />}
        </>
      }
    >
      <p className="muted small" style={{ margin: '0 0 6px' }}>
        PNG, JPG, WebP, GIF o SVG. También puedes arrastrar archivos desde Windows a la página o pegar con Ctrl+V. Todo permanece en este equipo.
      </p>

      {inDesign.length > 0 && (
        <section className="panel-section" key={assetVersion}>
          <SectionHead title="En este diseño" />
          <div className="tile-grid">
            {inDesign.map((a) => {
              const url = assets.url(a.id)
              return (
                url && (
                  <button
                    key={a.id}
                    className="tile"
                    title={`Añadir ${a.name} de nuevo`}
                    onClick={async () => {
                      const img = await assets.load(a.id).catch(() => null)
                      if (img) insertElements([createImage(doc, a.id, a.name, img.width, img.height)], 'Add image')
                    }}
                  >
                    <img src={url} alt={a.name} />
                  </button>
                )
              )
            })}
          </div>
        </section>
      )}

      <section className="panel-section">
        <SectionHead title="Tus subidos" />
        {items === null ? (
          <span className="spinner" />
        ) : shown.length === 0 ? (
          <Empty icon={<ImagePlus size={28} />} title={q ? 'Ningún subido coincide' : 'Aún no hay subidos'}>
            {q ? 'Prueba otro nombre.' : 'Las imágenes que importas se guardan aquí para reutilizarlas en cualquier diseño.'}
          </Empty>
        ) : (
          <div className="tile-grid">
            {shown.map((item) => (
              <button
                key={item.id}
                className="tile"
                title={`${item.name} · ${item.width}×${item.height}`}
                draggable
                onDragStart={(e) => startPanelDrag(e, (point, targetId) => void addLibraryItem(item, point, targetId))}
                onDragEnd={endPanelDrag}
                onClick={() => void addLibraryItem(item)}
              >
                <img src={item.thumbnail} alt={item.name} draggable={false} />
                <span
                  className="fav"
                  role="button"
                  title="Quitar de subidos"
                  onClick={(e) => {
                    e.stopPropagation()
                    void remove(item)
                  }}
                >
                  <Trash2 size={12} />
                </span>
              </button>
            ))}
          </div>
        )}
      </section>
    </PanelFrame>
  )
}
