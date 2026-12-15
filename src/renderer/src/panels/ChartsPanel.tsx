// i18n-es: textos de la interfaz traducidos al español
import type { ChartType, DesignDocument, TableElement } from '@shared/model'
import { SectionHead } from '@renderer/components/ui'
import { createChart, createTable } from '@renderer/editor/elementFactory'
import { elementPresets } from '@renderer/library/elements'
import { presetThumb } from '@renderer/library/thumbnails'
import { InsertTile, PanelFrame } from './common'

type Size = { width: number; height: number }

const charts: { type: ChartType; label: string }[] = [
  { type: 'column', label: 'Gráfico de columnas' },
  { type: 'bar', label: 'Gráfico de barras' },
  { type: 'line', label: 'Gráfico de líneas' },
  { type: 'area', label: 'Gráfico de área' },
  { type: 'pie', label: 'Gráfico circular' },
  { type: 'donut', label: 'Gráfico de anillo' }
]

const tables: { id: string; label: string; rows: number; cols: number; style: Partial<TableElement> }[] = [
  { id: 'simple', label: 'Tabla simple', rows: 4, cols: 3, style: {} },
  { id: 'minimal', label: 'Minimalista', rows: 4, cols: 3, style: { headerFill: '#ffffff', headerTextColor: '#1f2329', stripeFill: undefined, borderColor: '#1f2329', borderWidth: 1 } },
  { id: 'accent', label: 'Encabezado de acento', rows: 5, cols: 4, style: { headerFill: '#7c5cff', stripeFill: '#f3f0ff', borderColor: '#e2dcff' } },
  { id: 'warm', label: 'Cálido', rows: 4, cols: 2, style: { headerFill: '#ff7a59', stripeFill: '#fff3ee', borderColor: '#ffd9cc', fontFamily: 'Poppins' } },
  {
    id: 'pricing',
    label: 'Precios',
    rows: 4,
    cols: 4,
    style: {
      rows: [
        ['Función', 'Básico', 'Pro', 'Equipo'],
        ['Proyectos', '3', 'Ilimitados', 'Ilimitados'],
        ['Almacenamiento', '1 GB', '50 GB', '1 TB'],
        ['Precio', '$0', '$9', '$29']
      ],
      headerFill: '#0f172a',
      stripeFill: '#f1f5f9',
      align: 'center'
    }
  },
  {
    id: 'schedule',
    label: 'Horario',
    rows: 5,
    cols: 2,
    style: {
      rows: [
        ['Hora', 'Sesión'],
        ['09:00', 'Bienvenida y café'],
        ['10:00', 'Charla principal'],
        ['12:30', 'Comida'],
        ['14:00', 'Talleres']
      ],
      headerFill: '#12a37f',
      stripeFill: '#ecfdf5',
      borderColor: '#c9eedf'
    }
  }
]

/** Editable charts and tables (data is edited in the panel on the right), and diagram templates. */
export function ChartsPanel(_props: { doc: DesignDocument }) {
  const diagrams = elementPresets.filter((p) => p.category === 'diagrams')
  return (
    <PanelFrame title="Gráficos y tablas">
      <section className="panel-section">
        <SectionHead title="Gráficos" />
        <div className="tile-grid">
          {charts.map((c) => {
            const make = (d: Size) => [createChart(d, c.type)]
            return <InsertTile key={c.type} thumbKey={`chart:${c.type}@120`} label={c.label} make={make} render={() => presetThumb(`chart:${c.type}`, make)} showLabel />
          })}
        </div>
        <p className="muted small" style={{ marginTop: 8 }}>
          Selecciona un gráfico para escribir tus propias etiquetas y números, cambiar colores o cambiar el tipo de gráfico.
        </p>
      </section>
      <section className="panel-section">
        <SectionHead title="Tablas" />
        <div className="tile-grid cols-2">
          {tables.map((t) => {
            const make = (d: Size) => [createTable(d, t.rows, t.cols, t.style)]
            return <InsertTile key={t.id} thumbKey={`table:${t.id}@160`} label={t.label} make={make} render={() => presetThumb(`table:${t.id}`, make, 160)} showLabel />
          })}
        </div>
      </section>
      <section className="panel-section">
        <SectionHead title="Diagramas e infografías" />
        <div className="tile-grid cols-2">
          {diagrams.map((p) => (
            <InsertTile key={p.id} thumbKey={`el:${p.id}@160`} label={p.label} make={p.make} render={() => presetThumb(`el:${p.id}`, p.make, 160)} showLabel />
          ))}
        </div>
      </section>
    </PanelFrame>
  )
}
