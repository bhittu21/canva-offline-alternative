// i18n-es: textos de la interfaz traducidos al español
import { useEffect, useMemo, useRef, useState } from 'react'
import { FolderOpen, RefreshCw, Shapes } from 'lucide-react'
import type { SvgFileInfo } from '@shared/ipc'
import { SectionHead } from '@renderer/components/ui'
import { SvgPreview } from '@renderer/components/SvgPreview'
import { endPanelDrag, startPanelDrag } from '@renderer/editor/dnd'
import { matchesQuery } from '@renderer/library/searchTerms'
import { parseSvg, svgToElements, type ParsedSvg } from '@renderer/library/svgImport'
import { useNearView } from '@renderer/library/templateThumbs'
import { updatePrefs, usePrefs } from '@renderer/store/uiStore'
import { currentDoc, insertElements } from './common'

/** Parsed files stay in memory while the app runs; failed ones are not retried. */
const cache = new Map<string, ParsedSvg>()
const failed = new Set<string>()

/** The person's own SVG folder: pick it once and use its files on the canvas. */
export function SvgFolderSection({ query }: { query: string }) {
  const folder = usePrefs()?.svgFolder ?? ''
  const [files, setFiles] = useState<SvgFileInfo[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [version, setVersion] = useState(0)

  useEffect(() => {
    if (!folder) {
      setFiles([])
      setLoading(false)
      return
    }
    let live = true
    setLoading(true)
    setError('')
    window.api.svgFolder
      .scan(folder)
      .then((list) => {
        if (live) setFiles(list)
      })
      .catch((e: unknown) => {
        if (live) setError(e instanceof Error ? e.message : String(e))
      })
      .finally(() => {
        if (live) setLoading(false)
      })
    return () => {
      live = false
    }
  }, [folder, version])

  const choose = async (): Promise<void> => {
    const picked = await window.api.svgFolder.choose()
    if (picked) await updatePrefs({ svgFolder: picked })
  }

  const shown = useMemo(() => files.filter((file) => matchesQuery(file.name, query)), [files, query])

  return (
    <section className="panel-section">
      <SectionHead
        title="Mis SVG"
        action={
          folder ? (
            <button className="link" onClick={() => void choose()}>
              Cambiar carpeta
            </button>
          ) : undefined
        }
      />
      {!folder ? (
        <div className="notice info">
          <Shapes size={18} />
          <div>
            <strong>Añade tus propios SVG.</strong> Elige una carpeta con archivos .svg y aparecerán aquí, listos para usarlos sin conexión.
            <button className="btn primary sm" style={{ marginTop: 8 }} onClick={() => void choose()}>
              <FolderOpen size={14} /> Elegir carpeta…
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="row" style={{ alignItems: 'center', gap: 8 }}>
            <span className="small muted" title={folder} style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {folder}
            </span>
            <button className="icon-btn sm" title="Actualizar la carpeta" aria-label="Actualizar la carpeta" onClick={() => setVersion((v) => v + 1)}>
              <RefreshCw size={14} />
            </button>
          </div>
          {loading && <span className="spinner" />}
          {error && <div className="notice error">{error}</div>}
          {!loading && !error && files.length === 0 && <p className="muted small">No hay archivos SVG en esa carpeta.</p>}
          {!loading && files.length > 0 && shown.length === 0 && <p className="muted small">Ningún SVG coincide con «{query}».</p>}
          <div className="tile-grid">
            {shown.map((file) => (
              <SvgTile key={file.path} file={file} />
            ))}
          </div>
        </>
      )}
    </section>
  )
}

function SvgTile({ file }: { file: SvgFileInfo }) {
  const ref = useRef<HTMLButtonElement>(null)
  const near = useNearView(ref)
  const [parsed, setParsed] = useState<ParsedSvg | null>(() => cache.get(file.path) ?? null)
  const [broken, setBroken] = useState(() => failed.has(file.path))

  useEffect(() => {
    if (!near || parsed || broken) return
    let live = true
    window.api.svgFolder
      .read(file.path)
      .then((text) => {
        const result = parseSvg(text)
        if (!live) return
        if (result) {
          cache.set(file.path, result)
          setParsed(result)
        } else {
          failed.add(file.path)
          setBroken(true)
        }
      })
      .catch(() => {
        if (live) {
          failed.add(file.path)
          setBroken(true)
        }
      })
    return () => {
      live = false
    }
  }, [near, parsed, broken, file.path])

  const label = file.name.split('/').pop() || file.name
  const add = (point?: { x: number; y: number }): void => {
    if (!parsed) return
    insertElements(svgToElements(currentDoc(), parsed, label), `Añadir ${label}`, point)
  }

  return (
    <button
      ref={ref}
      className="tile tile-art"
      title={broken ? `${label} (no se pudo leer)` : label}
      aria-label={`Añadir ${label}`}
      disabled={broken}
      draggable={!!parsed}
      onDragStart={(e) => {
        if (parsed) startPanelDrag(e, (point) => add(point))
      }}
      onDragEnd={endPanelDrag}
      onClick={() => add()}
    >
      {parsed ? (
        <SvgPreview parsed={parsed} />
      ) : (
        <span className="skeleton" style={{ width: '70%', height: '70%' }} />
      )}
    </button>
  )
}
