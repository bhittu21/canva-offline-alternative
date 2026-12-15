import { useEffect, useMemo, useRef, useState } from 'react'
import { Globe, Laugh } from 'lucide-react'
import type { MemeTemplateInfo } from '@shared/ipc'
import { LoadMore } from './components/ui'
import { showError, showToast } from './components/toast'
import { openAsNewDesign } from './io/projectIo'
import { loadFonts } from './fonts/fontList'
import { useNearView, usePaged } from './library/templateThumbs'
import { clearTemplateThumbs } from './library/templateThumbs'
import { loadMemeList, memePicture, popularMemeDocument, setRealMemes, useMemes, useRealMemesOn } from './library/realMemes'

/**
 * The top of the Memes gallery: the switch for real meme pictures
 * (memegen.link, online, off by default) and, when it is on, memegen's
 * popular meme templates.
 */
export function PopularMemes({ query }: { query: string }) {
  const on = useRealMemesOn()
  const list = useMemes((s) => s.list)
  const loading = useMemes((s) => s.loading)
  const error = useMemes((s) => s.error)

  useEffect(() => {
    if (on && !list) void loadMemeList()
  }, [on, list])

  const shown = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean)
    return (list ?? []).filter((t) => words.every((w) => `${t.name} ${t.id} ${t.keywords.join(' ')}`.toLowerCase().includes(w)))
  }, [list, query])
  const paged = usePaged(shown, 24)

  const toggle = async (next: boolean) => {
    await setRealMemes(next)
    clearTemplateThumbs()
  }

  if (!on)
    return (
      <div className="notice info meme-optin">
        <Laugh size={18} />
        <div>
          <strong>¿Quieres las fotos clásicas de memes?</strong> Design Studio puede descargar imágenes reales de memes (Drake, This is fine, Novio distraído y 200 más) de{' '}
          <b>memegen.link</b>, un servicio gratuito de memes. Sustituyen a los dibujos de estas plantillas y añaden una galería de memes populares.
          <div className="small" style={{ marginTop: 6 }}>
            Esto contacta con api.memegen.link por internet. Solo se envía el nombre de la imagen del meme, nunca tus diseños ni tus textos. Las imágenes descargadas se
            guardan en este PC, así que también funcionan sin conexión más tarde. Las fotos pertenecen a sus dueños; úsalas para memes personales de uso justo.
          </div>
          <button className="btn primary sm" style={{ marginTop: 10 }} onClick={() => void toggle(true)}>
            <Globe size={14} /> Activar imágenes reales de memes
          </button>
        </div>
      </div>
    )

  return (
    <div className="popular-memes">
      <div className="home-section-head">
        <h2>Memes populares</h2>
        <span className="small muted">Imágenes reales de memes de memegen.link. Haz clic en una y escribe tus textos.</span>
        <button className="btn sm ghost" style={{ marginLeft: 'auto' }} onClick={() => void toggle(false)}>
          Desactivar imágenes reales
        </button>
        <button
          className="btn sm ghost"
          title="Elimina las imágenes de memes guardadas en este PC. Los diseños que ya usen una conservan su copia."
          onClick={() =>
            void window.api.memes
              .clearCache()
              .then(() => showToast('Imágenes de memes descargadas eliminadas.'))
              .catch((e) => showError(e, 'No se pudieron eliminar las imágenes.'))
          }
        >
          Eliminar imágenes descargadas
        </button>
      </div>
      {error && (
        <div className="notice error" style={{ marginBottom: 12 }}>
          {error}{' '}
          <button className="btn sm" onClick={() => void loadMemeList()}>
            Reintentar
          </button>
        </div>
      )}
      {loading && !list && <div className="small muted">Cargando memes…</div>}
      {list && shown.length === 0 && <div className="small muted">Ningún meme popular coincide con “{query}”.</div>}
      <div className="card-grid">
        {paged.shown.map((t) => (
          <PopularMemeCard key={t.id} meme={t} />
        ))}
      </div>
      <LoadMore remaining={paged.more} onMore={paged.showMore} label="Ver más memes populares" />
      <div className="home-section-head" style={{ marginTop: 24 }}>
        <h2>Plantillas de memes</h2>
      </div>
    </div>
  )
}

function PopularMemeCard({ meme }: { meme: MemeTemplateInfo }) {
  const ref = useRef<HTMLButtonElement>(null)
  const near = useNearView(ref)
  const [url, setUrl] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    if (!near || url) return
    let live = true
    memePicture(meme.id)
      .then((d) => live && setUrl(d.url))
      .catch(() => undefined)
    return () => {
      live = false
    }
  }, [near, url, meme.id])

  const open = async () => {
    setBusy(true)
    try {
      await loadFonts()
      const { doc, bytes } = await popularMemeDocument(meme)
      await openAsNewDesign(doc, bytes)
    } catch (e) {
      showError(e, 'No se pudo descargar ese meme.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <button ref={ref} className="design-card" disabled={busy} onClick={() => void open()} title={`Crear un meme “${meme.name}”`}>
      <span className="thumb">{url ? <img src={url} alt="" /> : <span className="skeleton" style={{ width: '70%', height: '70%' }} />}</span>
      <span className="title">{meme.name}</span>
      <span className="meta">
        {meme.lines} {meme.lines === 1 ? 'texto' : 'textos'} · memegen.link
      </span>
    </button>
  )
}
