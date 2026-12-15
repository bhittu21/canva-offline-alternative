// i18n-es: textos de la interfaz traducidos al español
import { Menu, type BrowserWindow, type MenuItemConstructorOptions } from 'electron'
import type { MenuCommand } from '@shared/ipc'
import { t } from '@shared/i18n'

export function buildMenu(getWindow: () => BrowserWindow | null, isDev: boolean): Menu {
  const send = (command: MenuCommand) => () => getWindow()?.webContents.send('menu-command', command)

  // Undo and redo are handled by the editor itself so that text boxes keep their
  // own undo while typing. The menu only shows the shortcut.
  const template: MenuItemConstructorOptions[] = [
    {
      label: t('&File'),
      submenu: [
        { label: t('New design'), accelerator: 'CmdOrCtrl+N', click: send('new') },
        { label: t('Open...'), accelerator: 'CmdOrCtrl+O', click: send('open') },
        { type: 'separator' },
        { label: t('Save'), accelerator: 'CmdOrCtrl+S', click: send('save') },
        { label: t('Save as...'), accelerator: 'CmdOrCtrl+Shift+S', click: send('save-as') },
        { label: t('Make a copy'), click: send('duplicate') },
        { type: 'separator' },
        { label: t('Export...'), accelerator: 'CmdOrCtrl+E', click: send('export') },
        { label: t('Import image...'), accelerator: 'CmdOrCtrl+I', click: send('import-image') },
        { type: 'separator' },
        { label: t('Settings...'), click: send('settings') },
        { type: 'separator' },
        { label: t('Close tab'), accelerator: 'CmdOrCtrl+W', click: send('close-design') },
        { role: 'quit', label: t('Exit') }
      ]
    },
    {
      label: t('&Edit'),
      submenu: [
        { label: t('Undo'), accelerator: 'CmdOrCtrl+Z', registerAccelerator: false, click: send('undo') },
        { label: t('Redo'), accelerator: 'CmdOrCtrl+Y', registerAccelerator: false, click: send('redo') },
        { type: 'separator' },
        // The editor handles Ctrl+C / Ctrl+V itself (elements and images), so these
        // menu items must not swallow the shortcuts.
        { role: 'cut', label: t('Cut'), registerAccelerator: false },
        { role: 'copy', label: t('Copy'), registerAccelerator: false },
        { role: 'paste', label: t('Paste'), registerAccelerator: false },
        { type: 'separator' },
        { label: t('Search commands...'), accelerator: 'CmdOrCtrl+K', registerAccelerator: false, click: send('command-palette') }
      ]
    },
    {
      label: t('&View'),
      submenu: [
        { role: 'togglefullscreen', label: t('Full screen') },
        ...(isDev ? ([{ type: 'separator' }, { role: 'reload', label: t('Reload') }, { role: 'toggleDevTools', label: t('Developer tools') }] as const) : [])
      ]
    }
  ]
  return Menu.buildFromTemplate(template)
}
