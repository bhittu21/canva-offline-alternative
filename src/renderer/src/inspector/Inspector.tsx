// i18n-es: textos de la interfaz traducidos al español
import type { ReactNode } from 'react'
import {
  AlignCenterHorizontal,
  AlignCenterVertical,
  AlignEndHorizontal,
  AlignEndVertical,
  AlignHorizontalDistributeCenter,
  AlignStartHorizontal,
  AlignStartVertical,
  AlignVerticalDistributeCenter,
  ArrowDownToLine,
  ArrowUpToLine,
  BarChart3,
  BringToFront,
  CopyPlus,
  FileText,
  Frame,
  Group,
  Image,
  Lock,
  MousePointer2,
  SendToBack,
  Shapes,
  Slash,
  Smile,
  Table2,
  Trash2,
  Type,
  Ungroup,
  Unlock
} from 'lucide-react'
import type { DesignDocument, DesignElement, Page } from '@shared/model'
import { ColorField } from '@renderer/components/ColorPicker'
import { NumberField, SliderField, Switch } from '@renderer/components/ui'
import { duplicateSelection } from '@renderer/editor/commands'
import { editor, useEditor } from '@renderer/store/editorStore'
import { openDialog, updatePrefs, usePrefs } from '@renderer/store/uiStore'
import { Section, ToggleButton, updater } from './common'
import { TextSections } from './TextSections'
import { ImageSections } from './ImageSections'
import { IconSection, LineSection, ShadowSection, ShapeSection } from './StyleSections'
import { PanelResizer } from '@renderer/shell/PanelResizer'
import { ChartSections, TableSections } from './DataSections'

const typeInfo: Record<DesignElement['type'], { label: string; icon: ReactNode }> = {
  text: { label: 'Texto', icon: <Type size={15} /> },
  shape: { label: 'Forma', icon: <Shapes size={15} /> },
  line: { label: 'Línea', icon: <Slash size={15} /> },
  image: { label: 'Imagen', icon: <Image size={15} /> },
  icon: { label: 'Icono', icon: <Smile size={15} /> },
  chart: { label: 'Gráfico', icon: <BarChart3 size={15} /> },
  table: { label: 'Tabla', icon: <Table2 size={15} /> }
}

/** The panel on the right. It shows the settings that make sense for what is selected. */
export function Inspector({ doc, page }: { doc: DesignDocument; page: Page }) {
  const selectedIds = useEditor((s) => s.selectedIds)
  const selection = page.elements.filter((el) => selectedIds.includes(el.id))

  let title: ReactNode
  let icon: ReactNode
  let body: ReactNode
  if (selection.length === 0) {
    title = 'Página'
    icon = <FileText size={15} />
    body = <PageSections doc={doc} page={page} />
  } else if (selection.length === 1) {
    const el = selection[0]
    const info = el.type === 'image' && !el.assetId ? { label: 'Marco', icon: <Frame size={15} /> } : typeInfo[el.type]
    title = el.name || info.label
    icon = info.icon
    body = <ElementSections el={el} doc={doc} />
  } else {
    const groupIds = new Set(selection.map((el) => el.groupId))
    const isGroup = groupIds.size === 1 && !groupIds.has(undefined)
    title = isGroup ? `Grupo de ${selection.length}` : `${selection.length} seleccionados`
    icon = isGroup ? <Group size={15} /> : <MousePointer2 size={15} />
    body = <MultiSections selection={selection} isGroup={isGroup} />
  }

  return (
    <aside className="inspector" aria-label="Propiedades">
      <PanelResizer cssVar="--inspector-w" edge="left" min={240} max={520} label="Cambiar el tamaño del panel de propiedades" />
      <header className="inspector-head">
        <span className="type-icon">{icon}</span>
        <h2>{title}</h2>
      </header>
      <div className="inspector-body">{body}</div>
    </aside>
  )
}

// ---------------------------------------------------------------- Nothing selected

function PageSections({ doc, page }: { doc: DesignDocument; page: Page }) {
  const prefs = usePrefs()
  const index = doc.pages.findIndex((p) => p.id === page.id)
  return (
    <>
      <Section title={`Página ${index + 1} de ${doc.pages.length}`}>
        <div className="stack" style={{ gap: 10 }}>
          <label className="field">
            <span className="field-label">Nombre de la página</span>
            <input
              className="input"
              value={page.name}
              placeholder={`Página ${index + 1}`}
              onChange={(e) => editor.changePage('Rename page', (p) => void (p.name = e.target.value), { mergeKey: `page-name-${page.id}` })}
            />
          </label>
          <ColorField
            label="Fondo"
            value={page.background}
            gradient={page.backgroundGradient}
            onChange={(c) =>
              editor.changePage(
                'Background colour',
                (p) => {
                  p.background = c
                  delete p.backgroundGradient
                },
                { mergeKey: `bg-${page.id}` }
              )
            }
            onGradient={(g) => editor.changePage('Background gradient', (p) => (g ? (p.backgroundGradient = g) : delete p.backgroundGradient), { mergeKey: `bg-${page.id}` })}
          />
          {page.backgroundAssetId && (
            <button className="btn sm" onClick={() => editor.changePage('Remove background image', (p) => delete p.backgroundAssetId)}>
              Quitar foto de fondo
            </button>
          )}
          <div className="tool-row">
            <button className="btn sm" onClick={() => editor.addPage(page.id)}>
              Añadir página
            </button>
            <button className="btn sm" onClick={() => editor.duplicatePage(page.id)}>
              Duplicar
            </button>
            <button className="btn sm danger" disabled={doc.pages.length < 2} onClick={() => editor.deletePage(page.id)}>
              Eliminar
            </button>
          </div>
        </div>
      </Section>
      <Section title="Tamaño del diseño">
        <p className="muted small" style={{ margin: '0 0 8px' }}>
          {doc.width} × {doc.height} px · {doc.pages.length} página{doc.pages.length === 1 ? '' : 's'}
        </p>
        <button className="btn sm block" onClick={() => openDialog('resize')}>
          Cambiar el tamaño o hacer una copia en otro tamaño…
        </button>
      </Section>
      <Section title="Lienzo">
        <div className="stack" style={{ gap: 10 }}>
          <Switch label="Mostrar reglas" checked={prefs?.showRulers ?? true} onChange={(v) => void updatePrefs({ showRulers: v })} />
          <Switch label="Ajustar a bordes y centros" checked={prefs?.snapping ?? true} onChange={(v) => void updatePrefs({ snapping: v })} />
          {page.guides && (page.guides.x.length > 0 || page.guides.y.length > 0) && (
            <button className="btn sm" onClick={() => editor.changePage('Remove guides', (p) => delete p.guides)}>
              Quitar {page.guides.x.length + page.guides.y.length} guía{page.guides.x.length + page.guides.y.length === 1 ? '' : 's'}
            </button>
          )}
        </div>
        <p className="muted small" style={{ marginTop: 10 }}>
          Arrastra desde una regla para añadir una guía. Mantén Espacio y arrastra para desplazarte; Ctrl + rueda para hacer zoom. Pulsa Ctrl+K para buscar cualquier comando.
        </p>
      </Section>
    </>
  )
}

// ---------------------------------------------------------------- One element

function ArrangeRow({ locked }: { locked: boolean }) {
  return (
    <div className="tool-row spread">
      <button className="icon-btn" data-tip="Traer al frente" aria-label="Traer al frente" onClick={() => editor.arrange('front')}>
        <BringToFront size={17} />
      </button>
      <button className="icon-btn" data-tip="Traer adelante" aria-label="Traer adelante" onClick={() => editor.arrange('forward')}>
        <ArrowUpToLine size={17} />
      </button>
      <button className="icon-btn" data-tip="Enviar atrás" aria-label="Enviar atrás" onClick={() => editor.arrange('backward')}>
        <ArrowDownToLine size={17} />
      </button>
      <button className="icon-btn" data-tip="Enviar al fondo" aria-label="Enviar al fondo" onClick={() => editor.arrange('back')}>
        <SendToBack size={17} />
      </button>
      <ToggleButton on={locked} title={locked ? 'Desbloquear' : 'Bloquear'} onClick={editor.toggleLock}>
        {locked ? <Lock size={17} /> : <Unlock size={17} />}
      </ToggleButton>
      <button className="icon-btn" data-tip="Duplicar (Ctrl+D)" aria-label="Duplicar" onClick={duplicateSelection}>
        <CopyPlus size={17} />
      </button>
      <button className="icon-btn" data-tip="Eliminar" aria-label="Eliminar" onClick={editor.deleteSelected}>
        <Trash2 size={17} />
      </button>
    </div>
  )
}

function AlignRow({ distribute }: { distribute?: boolean }) {
  const items: [string, ReactNode, () => void][] = [
    ['Alinear a la izquierda', <AlignStartVertical size={17} key="l" />, () => editor.align('left')],
    ['Alinear al centro', <AlignCenterVertical size={17} key="c" />, () => editor.align('center')],
    ['Alinear a la derecha', <AlignEndVertical size={17} key="r" />, () => editor.align('right')],
    ['Alinear arriba', <AlignStartHorizontal size={17} key="t" />, () => editor.align('top')],
    ['Alinear al medio', <AlignCenterHorizontal size={17} key="m" />, () => editor.align('middle')],
    ['Alinear abajo', <AlignEndHorizontal size={17} key="b" />, () => editor.align('bottom')]
  ]
  if (distribute) {
    items.push(['Distribuir horizontalmente', <AlignHorizontalDistributeCenter size={17} key="dx" />, () => editor.distribute('x')])
    items.push(['Distribuir verticalmente', <AlignVerticalDistributeCenter size={17} key="dy" />, () => editor.distribute('y')])
  }
  return (
    <div className="tool-row spread">
      {items.map(([label, icon, run]) => (
        <button key={label} className="icon-btn" data-tip={label} aria-label={label} onClick={run}>
          {icon}
        </button>
      ))}
    </div>
  )
}

function ElementSections({ el, doc }: { el: DesignElement; doc: DesignDocument }) {
  const update = updater(el)
  return (
    <>
      {el.locked && (
        <div className="insp-section">
          <div className="notice info">
            <Lock size={14} /> Bloqueado. Desbloquéalo para hacer cambios.
          </div>
          <button className="btn sm" style={{ marginTop: 8 }} onClick={editor.toggleLock}>
            <Unlock size={14} /> Desbloquear
          </button>
        </div>
      )}
      <fieldset disabled={el.locked} style={{ border: 'none', margin: 0, padding: 0, minWidth: 0 }}>
      {el.type === 'text' && <TextSections el={el} />}
      {el.type === 'shape' && <ShapeSection el={el} />}
      {el.type === 'line' && <LineSection el={el} />}
      {el.type === 'icon' && <IconSection el={el} />}
      {el.type === 'image' && <ImageSections el={el} doc={doc} />}
      {el.type === 'chart' && <ChartSections el={el} />}
      {el.type === 'table' && <TableSections el={el} />}

      {el.type !== 'line' && <ShadowSection el={el} />}

      <Section title="Posición y tamaño">
        <div className="prop-grid">
          <NumberField label="X" value={el.x} onChange={(x) => update({ x }, 'Move')} suffix="px" />
          <NumberField label="Y" value={el.y} onChange={(y) => update({ y }, 'Move')} suffix="px" />
          <NumberField label="Ancho" value={el.width} min={1} onChange={(width) => update(el.type === 'text' ? { width, autoWidth: false } : { width }, 'Resize')} suffix="px" />
          <NumberField
            label="Alto"
            value={el.height}
            min={1}
            onChange={(height) => update({ height }, 'Resize')}
            suffix="px"
            disabled={el.type === 'text' || el.type === 'table' || el.type === 'line'}
          />
          <NumberField label="Rotación" value={el.rotation} min={-360} max={360} onChange={(rotation) => update({ rotation }, 'Rotate')} suffix="°" />
        </div>
        <div style={{ marginTop: 10 }}>
          <SliderField label="Transparencia" value={el.opacity} min={0} max={1} step={0.01} onChange={(opacity) => update({ opacity }, 'Opacity')} display={{ scale: 100, suffix: '%' }} />
        </div>
      </Section>
      <Section title="Alinear con la página">
        <AlignRow />
      </Section>
      </fieldset>
      <Section title="Organizar">
        <ArrangeRow locked={el.locked} />
      </Section>
    </>
  )
}

// ---------------------------------------------------------------- Several elements

function MultiSections({ selection, isGroup }: { selection: DesignElement[]; isGroup: boolean }) {
  const opacity = selection.reduce((sum, el) => sum + el.opacity, 0) / selection.length
  const allLocked = selection.every((el) => el.locked)
  return (
    <>
      <Section title="Grupo">
        <div className="tool-row">
          {isGroup ? (
            <button className="btn sm" onClick={editor.ungroup}>
              <Ungroup size={15} /> Desagrupar
            </button>
          ) : (
            <button className="btn sm" onClick={editor.group}>
              <Group size={15} /> Agrupar (Ctrl+G)
            </button>
          )}
        </div>
        <p className="muted small" style={{ marginTop: 8 }}>
          {isGroup ? 'Los elementos agrupados se mueven y cambian de tamaño juntos. Desagrupa para editarlos uno a uno.' : 'Mayús + clic en la página o en Capas para añadir o quitar elementos de la selección.'}
        </p>
      </Section>
      <Section title={isGroup ? 'Alinear con la página' : selection.length > 2 ? 'Alinear y distribuir' : 'Alinear'}>
        <AlignRow distribute={!isGroup && selection.length > 2} />
        <p className="muted small" style={{ marginTop: 8 }}>
          {isGroup ? 'Mueve todo el grupo.' : 'Alinea los elementos seleccionados entre sí.'}
        </p>
      </Section>
      <Section title="Transparencia">
        <SliderField
          label="Toda la selección"
          value={opacity}
          min={0}
          max={1}
          step={0.01}
          onChange={(v) => editor.updateSelected({ opacity: v }, 'Opacity', 'multi-opacity')}
          display={{ scale: 100, suffix: '%' }}
        />
      </Section>
      <Section title="Organizar">
        <ArrangeRow locked={allLocked} />
      </Section>
    </>
  )
}
