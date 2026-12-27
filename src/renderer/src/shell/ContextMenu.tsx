import { t } from '@shared/i18n'
import { Menu, type MenuEntry } from '@renderer/components/ui'
import { command } from '@renderer/editor/commands'
import { editorStore, selectedElements } from '@renderer/store/editorStore'
import { uiStore, useUi } from '@renderer/store/uiStore'

const entry = (id: string, label?: string): MenuEntry => {
  const c = command(id)
  return { label: label ?? c.label, icon: c.icon, shortcut: c.shortcut, disabled: c.enabled ? !c.enabled() : false, onSelect: c.run }
}

/** The right-click menu on the canvas. It offers the same commands as the keyboard and the command search. */
export function ContextMenu() {
  const menu = useUi((s) => s.contextMenu)
  if (!menu) return null
  const selection = editorStore.getState().selectedIds.length > 0
  const items: (MenuEntry | 'sep')[] = selection
    ? [
        entry('copy'),
        entry('paste'),
        entry('paste-external'),
        entry('duplicate'),
        { ...entry('delete'), danger: true },
        'sep',
        entry('front'),
        entry('forward'),
        entry('backward'),
        entry('back'),
        'sep',
        selectedElements().some((el) => el.groupId) ? entry('ungroup') : entry('group'),
        entry('lock', selectedElements().every((el) => el.locked) ? t('Unlock') : t('Lock')),
        entry('hide', t('Hide')),
        'sep',
        entry('align-center', t('Align centre')),
        entry('align-middle', t('Align middle')),
        entry('fit-selection')
      ]
    : [entry('paste'), entry('paste-external'), entry('select-all'), 'sep', entry('add-text'), entry('add-rect'), entry('add-page'), 'sep', entry('show-all'), entry('clear-guides'), entry('fit')]
  return <Menu x={menu.x} y={menu.y} items={items} onClose={() => uiStore.setState({ contextMenu: null })} />
}
