// i18n-es: textos de la interfaz traducidos al español
import { useEffect, useState } from 'react'
import { SectionHead } from '@renderer/components/ui'
import { SvgPreview } from '@renderer/components/SvgPreview'
import { endPanelDrag, startPanelDrag } from '@renderer/editor/dnd'
import { loadIcons } from '@renderer/library/iconifyLoader'
import { svgToElements, type ParsedSvg } from '@renderer/library/svgImport'
import { expandForApi } from '@renderer/library/searchTerms'
import type { IconifySearchResult } from '@shared/ipc'
import { t } from '@shared/i18n'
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
            setError(t('Could not reach Iconify. Check your connection or try again in a moment.'))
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
        if (live) setIconsError(t('Iconify is rate limiting requests. Wait a few seconds and try again.'))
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
      .catch(() => setError(t('Could not reach Iconify. Check your connection or try again in a moment.')))
      .finally(() => setBusy(false))
  }

  if (!query.trim()) return null

  return (
    <section className="panel-section">
      <SectionHead title={t('More icons online')} action={<span className="small muted">Iconify</span>} />
      {busy && !online && <span className="spinner" />}
      {error && <div className="notice error">{error}</div>}
      {iconsError && (
        <div className="notice error">
          {iconsError}{' '}
          <button className="btn sm" onClick={() => setAttempt((a) => a + 1)}>
            {t('Retry')}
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
        <p className="muted small">{t('No online icons for “{query}”. Try another word or its English name.', { query })}</p>
      )}
      {loadingIcons && <span className="small muted">{t('Loading icons…')}</span>}
      {online && online.total > online.icons.length && (
        <button className="btn block" style={{ marginTop: 10 }} disabled={busy} onClick={more}>
          {t('Show more')} ({online.total.toLocaleString()})
        </button>
      )}
      <p className="muted small" style={{ marginTop: 8 }}>
        {t('Results from Iconify (api.iconify.design). Your search is sent; each collection has its own licence.')}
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
      aria-label={t('Add icon {name}', { name })}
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
