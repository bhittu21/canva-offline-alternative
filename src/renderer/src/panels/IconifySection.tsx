// i18n-es: textos de la interfaz traducidos al español
import { useEffect, useState } from 'react'
import { SectionHead } from '@renderer/components/ui'
import { SvgPreview } from '@renderer/components/SvgPreview'
import { endPanelDrag, startPanelDrag } from '@renderer/editor/dnd'
import { loadIcons } from '@renderer/library/iconifyLoader'
import { svgToElements, type ParsedSvg } from '@renderer/library/svgImport'
import { expandForApi } from '@renderer/library/searchTerms'
import type { IconifySearchResult } from '@shared/ipc'
import { currentDoc, insertElements } from './common'

/**
 * Online icon results from Iconify for a search query. Icons are downloaded
 * in batches per collection and cached on disk (see the main process), so
 * they keep working offline once used.
 */
export function IconifySection({ query }: { query: string }) {
  const [online, setOnline] = useState<IconifySearchResult | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [icons, setIcons] = useState<Map<string, ParsedSvg>>(new Map())
  const [loadingIcons, setLoadingIcons] = useState(false)
  const [iconsError, setIconsError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const q = query.trim()
    if (!q) {
      setOnline(null)
      setError('')
      return
    }
    let live = true
    const timer = setTimeout(() => {
      setBusy(true)
      setError('')
      window.api.iconify
        .search(expandForApi(q), 0)
        .then((result) => {
          if (live) setOnline(result)
        })
        .catch(() => {
          if (live) {
            setOnline(null)
            setError('No se pudo conectar con Iconify. Revisa tu conexión o espera un momento.')
          }
        })
        .finally(() => {
          if (live) setBusy(false)
        })
    }, 450)
    return () => {
      live = false
      clearTimeout(timer)
    }
  }, [query])

  useEffect(() => {
    if (!online || online.icons.length === 0) return
    let live = true
    setIconsError('')
    setLoadingIcons(true)
    loadIcons(
      online.icons,
      (icon, svg) => {
        if (live) setIcons((prev) => new Map(prev).set(icon, svg))
      },
      () => !live
    )
      .catch(() => {
        if (live) setIconsError('Iconify está limitando las peticiones. Espera unos segundos y reinténtalo.')
      })
      .finally(() => {
        if (live) setLoadingIcons(false)
      })
    return () => {
      live = false
    }
  }, [online, attempt])

  const more = (): void => {
    if (!online || busy) return
    setBusy(true)
    window.api.iconify
      .search(expandForApi(query), online.icons.length)
      .then((result) => setOnline((prev) => (prev ? { ...result, icons: [...prev.icons, ...result.icons.filter((i) => !prev.icons.includes(i))] } : result)))
      .catch(() => setError('No se pudo conectar con Iconify. Revisa tu conexión o espera un momento.'))
      .finally(() => setBusy(false))
  }

  if (!query.trim()) return null

  return (
    <section className="panel-section">
      <SectionHead title="Más iconos en línea" action={<span className="small muted">Iconify</span>} />
      {busy && !online && <span className="spinner" />}
      {error && <div className="notice error">{error}</div>}
      {iconsError && (
        <div className="notice error">
          {iconsError}{' '}
          <button className="btn sm" onClick={() => setAttempt((a) => a + 1)}>
            Reintentar
          </button>
        </div>
      )}
      {online && online.icons.length > 0 && (
        <div className="tile-grid cols-5">
          {online.icons.map((icon) => (
            <IconifyTile key={icon} icon={icon} svg={icons.get(icon)} />
          ))}
        </div>
      )}
      {online && online.icons.length === 0 && !busy && (
        <p className="muted small">No hay iconos en línea para «{query}». Prueba con otra palabra o con su nombre en inglés.</p>
      )}
      {loadingIcons && <span className="small muted">Cargando iconos…</span>}
      {online && online.total > online.icons.length && (
        <button className="btn block" style={{ marginTop: 10 }} disabled={busy} onClick={more}>
          Mostrar más ({online.total.toLocaleString()})
        </button>
      )}
      <p className="muted small" style={{ marginTop: 8 }}>
        Resultados de Iconify (api.iconify.design). Se envía tu búsqueda; cada colección tiene su propia licencia.
      </p>
    </section>
  )
}

function IconifyTile({ icon, svg }: { icon: string; svg?: ParsedSvg }) {
  const [prefix, name] = icon.split(':')
  const add = (point?: { x: number; y: number }): void => {
    if (!svg) return
    insertElements(svgToElements(currentDoc(), svg, name), `Añadir icono ${name}`, point)
  }
  return (
    <button
      className="tile"
      title={`${name} · ${prefix}`}
      aria-label={`Añadir icono ${name}`}
      draggable={!!svg}
      onDragStart={(e) => {
        if (svg) startPanelDrag(e, (point) => add(point))
      }}
      onDragEnd={endPanelDrag}
      onClick={() => add()}
    >
      {svg ? <SvgPreview parsed={svg} /> : <span className="skeleton" style={{ width: '70%', height: '70%' }} />}
    </button>
  )
}
