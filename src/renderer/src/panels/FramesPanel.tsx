// i18n-es: textos de la interfaz traducidos al español
import type { DesignDocument, DesignElement } from '@shared/model'
import { SectionHead } from '@renderer/components/ui'
import { createFrame, grouped } from '@renderer/editor/elementFactory'
import { elementPresets } from '@renderer/library/elements'
import { presetThumb } from '@renderer/library/thumbnails'
import { frameMasks } from '@renderer/render/shapes'
import { InsertTile, PanelFrame } from './common'

type Size = { width: number; height: number }

const ratios = [
  { id: 'square', label: 'Cuadrado', aspect: 1 },
  { id: 'portrait', label: 'Vertical 4:5', aspect: 4 / 5 },
  { id: 'landscape', label: 'Horizontal 3:2', aspect: 3 / 2 },
  { id: 'wide', label: 'Ancho 16:9', aspect: 16 / 9 },
  { id: 'tall', label: 'Historia 9:16', aspect: 9 / 16 }
]

/** Photo grids: frames side by side with a small gap. */
function grid(cols: number, rows: number, spans?: [number, number, number, number][]) {
  return (d: Size): DesignElement[] => {
    const w = Math.min(d.width, d.height) * 0.8
    const h = w * (rows / cols)
    const gap = w * 0.02
    const cw = (w - gap * (cols - 1)) / cols
    const ch = (h - gap * (rows - 1)) / rows
    const x0 = (d.width - w) / 2
    const y0 = (d.height - h) / 2
    const cells = spans ?? Array.from({ length: cols * rows }, (_, i) => [i % cols, Math.floor(i / cols), 1, 1] as [number, number, number, number])
    return grouped(
      cells.map(([c, r, cs, rs], i) => ({
        ...createFrame(d, 'rect', 1, { name: `Foto ${i + 1}` }),
        x: x0 + c * (cw + gap),
        y: y0 + r * (ch + gap),
        width: cw * cs + gap * (cs - 1),
        height: ch * rs + gap * (rs - 1)
      }))
    )
  }
}

const grids = [
  { id: 'grid-2', label: 'Dos lado a lado', make: grid(2, 1) },
  { id: 'grid-3', label: 'Tres en fila', make: grid(3, 1) },
  { id: 'grid-4', label: 'Cuatro cuadrados', make: grid(2, 2) },
  { id: 'grid-1-2', label: 'Uno grande, dos pequeños', make: grid(3, 2, [[0, 0, 2, 2], [2, 0, 1, 1], [2, 1, 1, 1]]) },
  { id: 'grid-6', label: 'Seis cuadrados', make: grid(3, 2) },
  { id: 'grid-9', label: 'Nueve cuadrados', make: grid(3, 3) }
]

/** Frames that crop a photo to a shape, photo grids and device mockups. Drop a photo onto a frame to fill it. */
export function FramesPanel(_props: { doc: DesignDocument }) {
  const mockups = elementPresets.filter((p) => p.category === 'mockups')
  return (
    <PanelFrame title="Marcos y maquetas">
      <p className="muted small" style={{ margin: '0 0 4px' }}>
        Añade un marco y arrastra una foto desde Fotos o Subidos sobre él. Usa los ajustes de Recorte de la derecha para mover o ampliar la foto dentro del marco.
      </p>
      <section className="panel-section">
        <SectionHead title="Formas" />
        <div className="tile-grid cols-4">
          {frameMasks.map((m) => {
            const make = (d: Size) => [createFrame(d, m.id, 1)]
            return <InsertTile key={m.id} thumbKey={`frame:${m.id}@96`} label={`Marco ${m.label}`} make={make} render={() => presetThumb(`frame:${m.id}`, make, 96)} />
          })}
        </div>
      </section>
      <section className="panel-section">
        <SectionHead title="Tamaños" />
        <div className="tile-grid">
          {ratios.map((r) => {
            const make = (d: Size) => [createFrame(d, 'rect', r.aspect, { name: `Marco ${r.label}` })]
            return <InsertTile key={r.id} thumbKey={`ratio:${r.id}@110`} label={r.label} make={make} render={() => presetThumb(`ratio:${r.id}`, make, 110)} showLabel />
          })}
        </div>
      </section>
      <section className="panel-section">
        <SectionHead title="Cuadrículas de fotos" />
        <div className="tile-grid">
          {grids.map((g) => (
            <InsertTile key={g.id} thumbKey={`grid:${g.id}@110`} label={g.label} make={g.make} render={() => presetThumb(`grid:${g.id}`, g.make, 110)} />
          ))}
        </div>
      </section>
      <section className="panel-section">
        <SectionHead title="Maquetas" />
        <div className="tile-grid cols-2">
          {mockups.map((p) => (
            <InsertTile key={p.id} thumbKey={`el:${p.id}@160`} label={p.label} make={p.make} render={() => presetThumb(`el:${p.id}`, p.make, 160)} showLabel />
          ))}
        </div>
        <p className="muted small" style={{ marginTop: 8 }}>
          Las maquetas son dibujos lineales originales con un marco para tu captura de pantalla; no se usa ilustración de dispositivos de terceros.
        </p>
      </section>
    </PanelFrame>
  )
}
