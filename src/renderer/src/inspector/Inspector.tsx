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
import { t } from '@shared/i18n'

const typeInfo: Record<DesignElement['type'], { label: string; icon: ReactNode }> = {
  text: { get label() { return t('Text') }, icon: <Type size={15} /> },
  shape: { get label() { return t('Shape') }, icon: <Shapes size={15} /> },
  line: { get label() { return t('Line') }, icon: <Slash size={15} /> },
  image: { get label() { return t('Image') }, icon: <Image size={15} /> },
  icon: { get label() { return t('Icon') }, icon: <Smile size={15} /> },
  chart: { get label() { return t('Chart') }, icon: <BarChart3 size={15} /> },
  table: { get label() { return t('Table') }, icon: <Table2 size={15} /> }
}

/** The panel on the right. It shows the settings that make sense for what is selected. */
export function Inspector({ doc, page }: { doc: DesignDocument; page: Page }) {
  const selectedIds = useEditor((s) => s.selectedIds)
  const selection = page.elements.filter((el) => selectedIds.includes(el.id))

  let title: ReactNode
  let icon: ReactNode
  let body: ReactNode
  if (selection.length === 0) {
    title = t('Page')
    icon = <FileText size={15} />
    body = <PageSections doc={doc} page={page} />
  } else if (selection.length === 1) {
    const el = selection[0]
    const info = el.type === 'image' && !el.assetId ? { get label() { return t('Frame') }, icon: <Frame size={15} /> } : typeInfo[el.type]
    title = el.name || info.label
    icon = info.icon
    body = <ElementSections el={el} doc={doc} />
  } else {
    const groupIds = new Set(selection.map((el) => el.groupId))
    const isGroup = groupIds.size === 1 && !groupIds.has(undefined)
    title = isGroup ? t('Group of {count}', { count: selection.length }) : t('{count} selected', { count: selection.length })
    icon = isGroup ? <Group size={15} /> : <MousePointer2 size={15} />
    body = <MultiSections selection={selection} isGroup={isGroup} />
  }

  return (
    <aside className="inspector" aria-label={t('Properties')}>
      <PanelResizer cssVar="--inspector-w" edge="left" min={240} max={520} label={t('Resize properties panel')} />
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
      <Section title={t('Page {page} of {total}', { page: index + 1, total: doc.pages.length })}>
        <div className="stack" style={{ gap: 10 }}>
          <label className="field">
            <span className="field-label">{t('Page name')}</span>
            <input
              className="input"
              value={page.name}
              placeholder={t('Page {page}', { page: index + 1 })}
              onChange={(e) => editor.changePage('Rename page', (p) => void (p.name = e.target.value), { mergeKey: `page-name-${page.id}` })}
            />
          </label>
          <ColorField
            label={t('Background')}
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
              {t('Remove background photo')}
            </button>
          )}
          <div className="tool-row">
            <button className="btn sm" onClick={() => editor.addPage(page.id)}>
              {t('Add page')}
            </button>
            <button className="btn sm" onClick={() => editor.duplicatePage(page.id)}>
              {t('Duplicate')}
            </button>
            <button className="btn sm danger" disabled={doc.pages.length < 2} onClick={() => editor.deletePage(page.id)}>
              {t('Delete')}
            </button>
          </div>
        </div>
      </Section>
      <Section title={t('Design size')}>
        <p className="muted small" style={{ margin: '0 0 8px' }}>
          {doc.width} × {doc.height} px · {t('{count} page{plural}', { count: doc.pages.length, plural: doc.pages.length === 1 ? '' : 's' })}
        </p>
        <button className="btn sm block" onClick={() => openDialog('resize')}>
          {t('Resize or make a copy in another size…')}
        </button>
      </Section>
      <Section title={t('Canvas')}>
        <div className="stack" style={{ gap: 10 }}>
          <Switch label={t('Show rulers')} checked={prefs?.showRulers ?? true} onChange={(v) => void updatePrefs({ showRulers: v })} />
          <Switch label={t('Snap to edges and centres')} checked={prefs?.snapping ?? true} onChange={(v) => void updatePrefs({ snapping: v })} />
          {page.guides && (page.guides.x.length > 0 || page.guides.y.length > 0) && (
            <button className="btn sm" onClick={() => editor.changePage('Remove guides', (p) => delete p.guides)}>
              {t('Remove {count} guide{plural}', { count: page.guides.x.length + page.guides.y.length, plural: page.guides.x.length + page.guides.y.length === 1 ? '' : 's' })}
            </button>
          )}
        </div>
        <p className="muted small" style={{ marginTop: 10 }}>
          {t('Drag from a ruler to add a guide. Hold Space and drag to pan; Ctrl + scroll to zoom. Press Ctrl+K to search every command.')}
        </p>
      </Section>
    </>
  )
}

// ---------------------------------------------------------------- One element

function ArrangeRow({ locked }: { locked: boolean }) {
  return (
    <div className="tool-row spread">
      <button className="icon-btn" data-tip={t('Bring to front')} aria-label={t('Bring to front')} onClick={() => editor.arrange('front')}>
        <BringToFront size={17} />
      </button>
      <button className="icon-btn" data-tip={t('Bring forward')} aria-label={t('Bring forward')} onClick={() => editor.arrange('forward')}>
        <ArrowUpToLine size={17} />
      </button>
      <button className="icon-btn" data-tip={t('Send backward')} aria-label={t('Send backward')} onClick={() => editor.arrange('backward')}>
        <ArrowDownToLine size={17} />
      </button>
      <button className="icon-btn" data-tip={t('Send to back')} aria-label={t('Send to back')} onClick={() => editor.arrange('back')}>
        <SendToBack size={17} />
      </button>
      <ToggleButton on={locked} title={locked ? t('Unlock') : t('Lock')} onClick={editor.toggleLock}>
        {locked ? <Lock size={17} /> : <Unlock size={17} />}
      </ToggleButton>
      <button className="icon-btn" data-tip={t('Duplicate (Ctrl+D)')} aria-label={t('Duplicate')} onClick={duplicateSelection}>
        <CopyPlus size={17} />
      </button>
      <button className="icon-btn" data-tip={t('Delete')} aria-label={t('Delete')} onClick={editor.deleteSelected}>
        <Trash2 size={17} />
      </button>
    </div>
  )
}

function AlignRow({ distribute }: { distribute?: boolean }) {
  const items: [string, ReactNode, () => void][] = [
    [t('Align left'), <AlignStartVertical size={17} key="l" />, () => editor.align('left')],
    [t('Align centre'), <AlignCenterVertical size={17} key="c" />, () => editor.align('center')],
    [t('Align right'), <AlignEndVertical size={17} key="r" />, () => editor.align('right')],
    [t('Align top'), <AlignStartHorizontal size={17} key="t" />, () => editor.align('top')],
    [t('Align middle'), <AlignCenterHorizontal size={17} key="m" />, () => editor.align('middle')],
    [t('Align bottom'), <AlignEndHorizontal size={17} key="b" />, () => editor.align('bottom')]
  ]
  if (distribute) {
    items.push([t('Space evenly across'), <AlignHorizontalDistributeCenter size={17} key="dx" />, () => editor.distribute('x')])
    items.push([t('Space evenly down'), <AlignVerticalDistributeCenter size={17} key="dy" />, () => editor.distribute('y')])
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
            <Lock size={14} /> {t('Locked. Unlock it to make changes.')}
          </div>
          <button className="btn sm" style={{ marginTop: 8 }} onClick={editor.toggleLock}>
            <Unlock size={14} /> {t('Unlock')}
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

      <Section title={t('Position and size')}>
        <div className="prop-grid">
          <NumberField label="X" value={el.x} onChange={(x) => update({ x }, 'Move')} suffix="px" />
          <NumberField label="Y" value={el.y} onChange={(y) => update({ y }, 'Move')} suffix="px" />
          <NumberField label={t('Width')} value={el.width} min={1} onChange={(width) => update(el.type === 'text' ? { width, autoWidth: false } : { width }, 'Resize')} suffix="px" />
          <NumberField
            label={t('Height')}
            value={el.height}
            min={1}
            onChange={(height) => update({ height }, 'Resize')}
            suffix="px"
            disabled={el.type === 'text' || el.type === 'table' || el.type === 'line'}
          />
          <NumberField label={t('Rotation')} value={el.rotation} min={-360} max={360} onChange={(rotation) => update({ rotation }, 'Rotate')} suffix="°" />
        </div>
        <div style={{ marginTop: 10 }}>
          <SliderField label={t('Transparency')} value={el.opacity} min={0} max={1} step={0.01} onChange={(opacity) => update({ opacity }, 'Opacity')} display={{ scale: 100, suffix: '%' }} />
        </div>
      </Section>
      <Section title={t('Align to page')}>
        <AlignRow />
      </Section>
      </fieldset>
      <Section title={t('Arrange')}>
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
      <Section title={t('Group')}>
        <div className="tool-row">
          {isGroup ? (
            <button className="btn sm" onClick={editor.ungroup}>
              <Ungroup size={15} /> {t('Ungroup')}
            </button>
          ) : (
            <button className="btn sm" onClick={editor.group}>
              <Group size={15} /> {t('Group (Ctrl+G)')}
            </button>
          )}
        </div>
        <p className="muted small" style={{ marginTop: 8 }}>
          {isGroup ? t('Grouped elements move and resize together. Ungroup to edit them one by one.') : t('Shift-click on the page or in Layers to add or remove elements from the selection.')}
        </p>
      </Section>
      <Section title={isGroup ? t('Align to page') : selection.length > 2 ? t('Align and space') : t('Align')}>
        <AlignRow distribute={!isGroup && selection.length > 2} />
        <p className="muted small" style={{ marginTop: 8 }}>
          {isGroup ? t('Moves the whole group.') : t('Aligns the selected elements to each other.')}
        </p>
      </Section>
      <Section title={t('Transparency')}>
        <SliderField
          label={t('All selected')}
          value={opacity}
          min={0}
          max={1}
          step={0.01}
          onChange={(v) => editor.updateSelected({ opacity: v }, 'Opacity', 'multi-opacity')}
          display={{ scale: 100, suffix: '%' }}
        />
      </Section>
      <Section title={t('Arrange')}>
        <ArrangeRow locked={allLocked} />
      </Section>
    </>
  )
}
