// i18n-es: textos de la interfaz traducidos al español
import type { ChartType, DesignDocument, TableElement } from '@shared/model'
import { t } from '@shared/i18n'
import { SectionHead } from '@renderer/components/ui'
import { createChart, createTable } from '@renderer/editor/elementFactory'
import { elementPresets } from '@renderer/library/elements'
import { presetThumb } from '@renderer/library/thumbnails'
import { InsertTile, PanelFrame } from './common'

type Size = { width: number; height: number }

const charts: { type: ChartType; label: string }[] = [
  { type: 'column', get label() { return t('Column chart') } },
  { type: 'bar', get label() { return t('Bar chart') } },
  { type: 'line', get label() { return t('Line chart') } },
  { type: 'area', get label() { return t('Area chart') } },
  { type: 'pie', get label() { return t('Pie chart') } },
  { type: 'donut', get label() { return t('Donut chart') } }
]

const tables: { id: string; label: string; rows: number; cols: number; style: Partial<TableElement> }[] = [
  { id: 'simple', get label() { return t('Simple table') }, rows: 4, cols: 3, style: {} },
  { id: 'minimal', get label() { return t('Minimal') }, rows: 4, cols: 3, style: { headerFill: '#ffffff', headerTextColor: '#1f2329', stripeFill: undefined, borderColor: '#1f2329', borderWidth: 1 } },
  { id: 'accent', get label() { return t('Accent header') }, rows: 5, cols: 4, style: { headerFill: '#7c5cff', stripeFill: '#f3f0ff', borderColor: '#e2dcff' } },
  { id: 'warm', get label() { return t('Warm') }, rows: 4, cols: 2, style: { headerFill: '#ff7a59', stripeFill: '#fff3ee', borderColor: '#ffd9cc', fontFamily: 'Poppins' } },
  {
    id: 'pricing',
    get label() { return t('Pricing') },
    rows: 4,
    cols: 4,
    style: {
      get rows() {
        return [
          [t('Feature'), t('Basic'), 'Pro', t('Team')],
          [t('Projects'), '3', t('Unlimited'), t('Unlimited')],
          [t('Storage'), '1 GB', '50 GB', '1 TB'],
          [t('Price'), '$0', '$9', '$29']
        ]
      },
      headerFill: '#0f172a',
      stripeFill: '#f1f5f9',
      align: 'center'
    }
  },
  {
    id: 'schedule',
    get label() { return t('Schedule') },
    rows: 5,
    cols: 2,
    style: {
      get rows() {
        return [
          [t('Time'), t('Session')],
          ['09:00', t('Welcome and coffee')],
          ['10:00', t('Keynote')],
          ['12:30', t('Lunch')],
          ['14:00', t('Workshops')]
        ]
      },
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
    <PanelFrame title={t('Charts and tables')}>
      <section className="panel-section">
        <SectionHead title={t('Charts')} />
        <div className="tile-grid">
          {charts.map((c) => {
            const make = (d: Size) => [createChart(d, c.type)]
            return <InsertTile key={c.type} thumbKey={`chart:${c.type}@120`} label={c.label} make={make} render={() => presetThumb(`chart:${c.type}`, make)} showLabel />
          })}
        </div>
        <p className="muted small" style={{ marginTop: 8 }}>
          {t('Select a chart to type in your own labels and numbers, change colours or switch the chart type.')}
        </p>
      </section>
      <section className="panel-section">
        <SectionHead title={t('Tables')} />
        <div className="tile-grid cols-2">
          {tables.map((t) => {
            const make = (d: Size) => [createTable(d, t.rows, t.cols, t.style)]
            return <InsertTile key={t.id} thumbKey={`table:${t.id}@160`} label={t.label} make={make} render={() => presetThumb(`table:${t.id}`, make, 160)} showLabel />
          })}
        </div>
      </section>
      <section className="panel-section">
        <SectionHead title={t('Diagrams and infographics')} />
        <div className="tile-grid cols-2">
          {diagrams.map((p) => (
            <InsertTile key={p.id} thumbKey={`el:${p.id}@160`} label={p.label} make={p.make} render={() => presetThumb(`el:${p.id}`, p.make, 160)} showLabel />
          ))}
        </div>
      </section>
    </PanelFrame>
  )
}
